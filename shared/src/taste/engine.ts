/**
 * ============================================================================
 *  LE MOTEUR DE GOÛTS
 * ============================================================================
 *
 * Il classe un catalogue pour une personne, d'après ce qu'elle a choisi au
 * départ et ce qu'elle fait ensuite. Il ne sait rien du dessin : chaque élément
 * est décrit par des « traits » pondérés. Les films et les livres pourront s'en
 * servir avec leur propre catalogue.
 *
 * - Chaque geste renforce ou affaiblit les traits de l'élément touché, et
 *   s'oublie avec le temps : les goûts changent.
 * - Une liste n'est jamais un tunnel : on évite les répétitions du même genre,
 *   et une carte sur cinq est une découverte.
 * - Tout se calcule dans le téléphone.
 */

export const TASTE_SIGNALS = ['like', 'start', 'done', 'skip', 'hide'] as const
export type TasteSignal = (typeof TASTE_SIGNALS)[number]
export const isTasteSignal = (value: unknown): value is TasteSignal => typeof value === 'string' && (TASTE_SIGNALS as readonly string[]).includes(value)

/** Un geste : l'élément, ce qui s'est passé, et le jour (nombre de jours depuis 1970). */
export type TasteEntry = readonly [item: string, signal: TasteSignal, day: number]

export interface TasteItem {
  id: string
  /** Les groupes choisis à la main au départ (un univers, un genre…). */
  group: string
  /** Traits et importance : { 'univers:naruto': 1, 'genre:manga': 0.6 }. */
  traits: Readonly<Record<string, number>>
  /** De 0 à 1 : compte surtout quand on ne connaît pas encore la personne. */
  appeal: number
}

export type TasteReason = { kind: 'group'; group: string } | { kind: 'trait'; trait: string } | { kind: 'discovery' } | { kind: 'start' }
export interface Recommendation<T extends TasteItem> { item: T; reason: TasteReason }

const SIGNAL_WEIGHT: Record<TasteSignal, number> = { done: 3, like: 2.5, start: 1.5, skip: -0.45, hide: -4 }
const PICK_WEIGHT = 3
const HALF_LIFE_DAYS = 60
const DISCOVERY_EVERY = 5
/** Un élément passé revient après une semaine ; un élément dessiné, après deux mois. */
const REST_DAYS: Record<TasteSignal, number> = { skip: 7, start: 7, like: 0, done: 60, hide: Infinity }

export const dayOf = (date: Date): number => Math.floor(date.getTime() / 86_400_000)

export interface TasteProfile {
  /** Affinité par trait, de −1 à 1. */
  traits: ReadonlyMap<string, number>
  /** De 0 (inconnu) à 1 (bien connu). */
  confidence: number
}

export function tasteProfile(items: ReadonlyMap<string, TasteItem>, picks: readonly string[], log: readonly TasteEntry[], today: number): TasteProfile {
  const sum = new Map<string, number>()
  const add = (item: TasteItem, weight: number) => {
    for (const [trait, importance] of Object.entries(item.traits)) sum.set(trait, (sum.get(trait) ?? 0) + weight * importance)
  }
  // Un choix de départ vaut pour tout le groupe : on ajoute la moyenne de ses éléments.
  for (const group of picks) {
    const members = [...items.values()].filter((item) => item.group === group)
    for (const item of members) add(item, PICK_WEIGHT / members.length)
  }
  let evidence = picks.length * 2
  for (const [id, signal, day] of log) {
    const item = items.get(id)
    if (!item) continue
    const fade = 0.5 ** (Math.max(0, today - day) / HALF_LIFE_DAYS)
    add(item, SIGNAL_WEIGHT[signal] * fade)
    evidence += Math.abs(SIGNAL_WEIGHT[signal]) * fade
  }
  return { traits: new Map([...sum].map(([trait, value]) => [trait, Math.tanh(value / 3)])), confidence: evidence / (evidence + 6) }
}

/** Le score d'un élément et le trait qui pèse le plus dedans. */
export function affinity(item: TasteItem, profile: TasteProfile): { score: number; best: string | undefined } {
  let total = 0, weight = 0, best: string | undefined, top = 0.12
  for (const [trait, importance] of Object.entries(item.traits)) {
    const part = (profile.traits.get(trait) ?? 0) * importance
    total += part
    weight += importance
    if (part > top) { top = part; best = trait }
  }
  return { score: weight ? total / Math.sqrt(weight) : 0, best }
}

/** Écarte ce qui est masqué, déjà affiché ou trop récent. S'il ne reste pas assez, seuls les éléments masqués restent écartés. */
function available<T extends TasteItem>(items: readonly T[], log: readonly TasteEntry[], shown: ReadonlySet<string>, today: number, count: number): T[] {
  const hidden = new Set<string>(), resting = new Set<string>()
  for (const [id, signal, day] of log) {
    if (signal === 'hide') hidden.add(id)
    else if (today - day < REST_DAYS[signal]) resting.add(id)
  }
  const allowed = items.filter((item) => !hidden.has(item.id))
  const fresh = allowed.filter((item) => !resting.has(item.id) && !shown.has(item.id))
  if (fresh.length >= count) return fresh
  const unseen = allowed.filter((item) => !shown.has(item.id))
  return unseen.length >= count ? unseen : allowed
}

export interface RecommendOptions {
  picks: readonly string[]
  log: readonly TasteEntry[]
  /** Déjà affichés dans cette séance, du plus ancien au plus récent. */
  shown?: readonly string[]
  count?: number
  today?: number
  random?: () => number
}

export function recommend<T extends TasteItem>(items: readonly T[], { picks, log, shown = [], count = 10, today = dayOf(new Date()), random = Math.random }: RecommendOptions): Recommendation<T>[] {
  const byId = new Map(items.map((item) => [item.id, item]))
  const profile = tasteProfile(byId, picks, log, today)
  const pool = available(items, log, new Set(shown), today, count).map((item) => {
    const { score, best } = affinity(item, profile)
    // Moins on connaît la personne, plus la notoriété et le hasard comptent.
    return { item, best, known: score, score: score * (0.4 + profile.confidence) + item.appeal * (0.5 - 0.35 * profile.confidence) + random() * (0.35 - 0.2 * profile.confidence) }
  })
  const recent = shown.slice(-4).map((id) => byId.get(id)?.group)
  const result: Recommendation<T>[] = []
  while (result.length < count && pool.length) {
    const position = shown.length + result.length
    const discovery = profile.confidence > 0.2 && position % DISCOVERY_EVERY === DISCOVERY_EVERY - 1
    const last = [...recent, ...result.map(({ item }) => item.group)].slice(-4)
    let best = -Infinity, index = 0
    pool.forEach((candidate, i) => {
      // Le même groupe coup sur coup lasse, même quand on l'adore.
      const repeats = last.reduce((cost, group, back) => cost + (group === candidate.item.group ? 0.16 * (back + 1) : 0), 0)
      // Une découverte : ni déjà connu, ni déjà rejeté, et plutôt apprécié en général.
      const value = discovery ? -Math.abs(candidate.known) * 2 + (candidate.known < -0.1 ? -2 : 0) + candidate.item.appeal * 0.6 + random() * 0.4 - repeats : candidate.score - repeats
      if (value > best) { best = value; index = i }
    })
    const [chosen] = pool.splice(index, 1)
    const { item, best: trait } = chosen!
    result.push({ item, reason: discovery ? { kind: 'discovery' } : trait === undefined ? { kind: 'start' } : picks.includes(item.group) || trait.startsWith('groupe:') ? { kind: 'group', group: item.group } : { kind: 'trait', trait } })
  }
  return result
}
