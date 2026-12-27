/**
 * Trouver un film selon ses goûts. Ce fichier ne contient que les règles ; la
 * base de films est dans filmCatalogue.ts, chargée seulement quand on en a besoin.
 */
import { affinity, tasteProfile, type TasteEntry, type TasteItem, type TasteProfile } from './engine.ts'

export const FILM_GENRES = {
  sf: 'science-fiction', dra: 'drame', act: 'action', av: 'aventure', com: 'comédie', rom: 'romance', hor: 'horreur', thr: 'suspense',
  pol: 'enquête', anim: 'animation', hist: 'histoire', mus: 'musique', fan: 'fantastique', wes: 'western', gue: 'guerre', fam: 'famille', bio: 'histoire vraie',
} as const
export type FilmGenre = keyof typeof FILM_GENRES

/** Ce qu'on cherche ce soir : la question posée, et ce que ça dit d'un film. */
export const FILM_MOODS = {
  rire: { ask: 'Rire', label: 'fait rire' }, trembler: { ask: 'Trembler', label: 'fait peur' }, rever: { ask: 'Rêver', label: 'fait rêver' },
  reflechir: { ask: 'Réfléchir', label: 'fait réfléchir' }, pleurer: { ask: 'Pleurer', label: 'émouvant' }, vibrer: { ask: 'Vibrer', label: 'plein d’énergie' },
} as const
export type FilmMood = keyof typeof FILM_MOODS
export const isFilmMood = (value: unknown): value is FilmMood => typeof value === 'string' && Object.hasOwn(FILM_MOODS, value)

export const FILM_COUNTRIES = { fr: 'cinéma français', jp: 'cinéma japonais', kr: 'cinéma coréen' } as const
export type FilmCountry = keyof typeof FILM_COUNTRIES

export interface Film {
  /** Stable : « interstellar-2014 ». */
  id: string
  title: string
  year: number
  minutes: number
  genres: readonly FilmGenre[]
  moods: readonly FilmMood[]
  country?: FilmCountry
  director?: string
  /** De 1 (le public l'a peu aimé : presque jamais proposé) à 5 (tout le monde le connaît). */
  fame: number
  /** Interdit aux moins de 12 ou de 16 ans. À 16 ans, on peut l'aimer ou le regarder, mais l'app ne le propose pas. */
  age?: 12 | 16
  /** Le film précédent de la même histoire. */
  after?: string
}

/** Ce qu'on pense d'un film. Une seule marque par film : la dernière compte. */
export const FILM_MARKS = ['love', 'seen', 'meh', 'no', 'want'] as const
export type FilmMark = (typeof FILM_MARKS)[number]
export type FilmShelf = readonly (readonly [film: string, mark: FilmMark])[]
export const MAX_SHELF = 800

export const isFilmId = (value: unknown): value is string => typeof value === 'string' && /^[a-z0-9-]{1,100}$/.test(value)
export const isFilmMark = (value: unknown): value is FilmMark => typeof value === 'string' && (FILM_MARKS as readonly string[]).includes(value)
export const parseShelf = (value: unknown): FilmShelf => (Array.isArray(value) ? value.filter((row): row is [string, FilmMark] => Array.isArray(row) && isFilmId(row[0]) && isFilmMark(row[1])).map(([film, mark]) => [film, mark] as const).slice(-MAX_SHELF) : [])
/** Pose, remplace ou retire (`null`) une marque. La plus récente va à la fin. */
export function markFilm(shelf: FilmShelf, film: string, mark: FilmMark | null): FilmShelf {
  const rest = shelf.filter(([id]) => id !== film)
  return (mark ? [...rest, [film, mark] as const] : rest).slice(-MAX_SHELF)
}
/** La note donnée après le film devient une marque. */
export const markFromRating = (rating: number): FilmMark => (rating >= 4 ? 'love' : rating === 3 ? 'seen' : 'meh')

/* ------------------------------ Les goûts ------------------------------ */

export const filmItem = (film: Film): TasteItem => ({
  id: film.id,
  group: film.genres[0]!,
  appeal: film.fame / 5,
  traits: {
    ...Object.fromEntries(film.genres.map((genre, index) => [`genre:${genre}`, index === 0 ? 1 : 0.75])),
    ...Object.fromEntries(film.moods.map((mood) => [`ambiance:${mood}`, 0.6])),
    ...(film.country ? { [`pays:${film.country}`]: 0.6 } : {}),
    ...(film.director ? { [`real:${film.director}`]: 0.5 } : {}),
    [`epoque:${film.year < 1970 ? 'ancien' : film.year < 1995 ? 'retro' : 'recent'}`]: 0.25,
  },
})

const ITEMS = new WeakMap<readonly Film[], ReadonlyMap<string, TasteItem>>()
/** Les fiches de goût d'une base, calculées une seule fois. */
function itemsOf(catalogue: readonly Film[]): ReadonlyMap<string, TasteItem> {
  const known = ITEMS.get(catalogue)
  if (known) return known
  const items = new Map(catalogue.map((film) => [film.id, filmItem(film)]))
  ITEMS.set(catalogue, items)
  return items
}

/** Les goûts en films ne s'effacent pas en deux mois : on ne tient pas compte de l'âge des marques. */
const SIGNALS: Record<FilmMark, readonly TasteEntry[1][]> = { love: ['like'], want: ['start'], seen: [], meh: ['skip', 'skip', 'skip'], no: ['skip', 'skip', 'skip', 'skip'] }

export interface FilmTaste {
  shelf: FilmShelf
  /** Des films dont on a parlé dans les activités : vus, et plutôt aimés. */
  mentions?: readonly string[]
}
export function filmProfile(items: ReadonlyMap<string, TasteItem>, { shelf, mentions = [] }: FilmTaste): TasteProfile {
  const marked = new Set(shelf.map(([film]) => film))
  const log: TasteEntry[] = [
    ...mentions.filter((film) => !marked.has(film)).map((film): TasteEntry => [film, 'start', 0]),
    ...shelf.flatMap(([film, mark]) => SIGNALS[mark].map((signal): TasteEntry => [film, signal, 0])),
  ]
  return tasteProfile(items, [], log, 0)
}

/** Un trait en mots : « science-fiction », « fait rêver », « Hayao Miyazaki ». */
export function filmTraitText(trait: string): string | undefined {
  const cut = trait.indexOf(':'), family = trait.slice(0, cut), value = trait.slice(cut + 1)
  if (family === 'genre') return FILM_GENRES[value as FilmGenre]
  if (family === 'ambiance') return FILM_MOODS[value as FilmMood].label
  if (family === 'pays') return FILM_COUNTRIES[value as FilmCountry]
  if (family === 'real') return value
  return undefined
}

/** Ce que l'app a compris : les traits les plus aimés, de 0 à 1. */
export function understoodTastes(catalogue: readonly Film[], taste: FilmTaste, count = 5): { text: string; strength: number }[] {
  const { traits } = filmProfile(itemsOf(catalogue), taste)
  return [...traits].filter(([, value]) => value > 0.25).sort((a, b) => b[1] - a[1]).flatMap(([trait, strength]) => { const text = filmTraitText(trait); return text ? [{ text, strength }] : [] }).slice(0, count)
}

/* ---------------------------- Les propositions ---------------------------- */

export type FilmRole = 'connu' | 'gouts' | 'autre'
export const FILM_ROLES: Readonly<Record<FilmRole, string>> = { connu: 'Très aimé', gouts: 'Dans tes goûts', autre: 'Pour changer' }
export interface FilmPick { film: Film; role: FilmRole; label: string; reason: string }
export interface FilmPickOptions extends FilmTaste {
  mood?: FilmMood
  /** Déjà montrés dans cette séance. */
  avoid?: readonly string[]
  roles?: readonly FilmRole[]
  random?: () => number
}

const similarity = (a: TasteItem, b: TasteItem) => {
  let dot = 0, left = 0, right = 0
  for (const [trait, weight] of Object.entries(a.traits)) { dot += weight * (b.traits[trait] ?? 0); left += weight * weight }
  for (const weight of Object.values(b.traits)) right += weight * weight
  return dot / Math.sqrt(left * right)
}

/**
 * Trois films, trois rôles : un film très aimé qui te ressemble, un film moins
 * connu dans tes goûts, et un genre que tu regardes moins.
 */
export function pickFilms(catalogue: readonly Film[], { shelf, mentions = [], mood, avoid = [], roles = ['connu', 'gouts', 'autre'], random = Math.random }: FilmPickOptions): FilmPick[] {
  const items = itemsOf(catalogue), byId = new Map(catalogue.map((film) => [film.id, film]))
  const marks = new Map(shelf), profile = filmProfile(items, { shelf, mentions })
  const seen = (id: string) => mentions.includes(id) || ['love', 'seen', 'meh'].includes(marks.get(id) ?? '')
  const loved = [...shelf.filter(([, mark]) => mark === 'love').map(([id]) => id), ...mentions].filter((id) => items.has(id))
  const familiar = new Set(loved.flatMap((id) => byId.get(id)!.genres))
  // Un refus isolé ne dit rien d'un genre ; trois de plus que de films aimés, si.
  const balance = new Map<FilmGenre, number>()
  for (const [id, mark] of shelf) for (const genre of byId.get(id)?.genres.slice(0, 2) ?? []) balance.set(genre, (balance.get(genre) ?? 0) + (mark === 'love' ? 1 : mark === 'no' || mark === 'meh' ? -1 : 0))
  const refused = (film: Film) => film.genres.some((genre) => (balance.get(genre) ?? 0) <= -3)
  const open = catalogue.filter((film) => film.age !== 16 && !marks.has(film.id) && !mentions.includes(film.id) && !avoid.includes(film.id) && (!film.after || seen(film.after)))
  const suited = mood ? open.filter((film) => film.moods.slice(0, 2).includes(mood)) : open
  const pool = (suited.length >= 3 ? suited : open).map((film) => {
    const item = items.get(film.id)!
    return { film, item, score: affinity(item, profile).score + (mood && film.moods[0] === mood ? 0.25 : 0) - (film.fame === 1 ? 0.5 : 0) - (refused(film) ? 0.6 : 0), luck: random() }
  })
  const picks: (typeof pool)[number][] = [], result: FilmPick[] = []
  for (const role of roles) {
    let best = -Infinity, chosen: (typeof pool)[number] | undefined
    for (const candidate of pool) {
      if (picks.includes(candidate)) continue
      const { film, item, score, luck } = candidate
      const close = picks.reduce((most, other) => Math.max(most, similarity(item, other.item)), 0)
      const value = role === 'connu' ? score + film.fame * 0.12 + luck * 0.3 - close * 0.3
        : role === 'gouts' ? score - (loved.length ? Math.max(0, film.fame - 3) * 0.12 : Math.abs(film.fame - 4) * 0.25) + luck * 0.4 - close * 0.4
        // Une découverte reste un film apprécié : ni déjà rejeté, ni trop pointu.
        : film.fame * 0.09 + luck * 0.35 - close * 0.6 - film.genres.filter((genre) => familiar.has(genre)).length * 0.3 + Math.min(0, score) * 1.5
      if (value > best) { best = value; chosen = candidate }
    }
    if (!chosen) break
    picks.push(chosen)
    result.push({ film: chosen.film, role, label: role === 'gouts' && !loved.length ? 'À découvrir' : FILM_ROLES[role], reason: explain(chosen.film, role) })
  }
  return result

  function explain(film: Film, role: FilmRole): string {
    if (film.after && marks.get(film.after) === 'love') { const { title } = byId.get(film.after)!; return `La suite ${/^[aeiouyéèêâàîô]/i.test(title) ? 'd’' : 'de '}${title}` }
    if (!loved.length) return role === 'autre' ? `Un autre genre : ${FILM_GENRES[film.genres[0]!]}` : role === 'gouts' ? 'Un peu moins connu, à découvrir' : 'Un film que presque tout le monde aime'
    if (role === 'autre') { const other = film.genres.find((genre) => !familiar.has(genre)); return other ? `Un genre que tu regardes moins : ${FILM_GENRES[other]}` : 'Pour sortir de tes habitudes' }
    const item = items.get(film.id)!, near = loved.map((id) => ({ id, value: similarity(item, items.get(id)!) })).sort((a, b) => b.value - a.value)[0]!
    if (near.value < 0.25) return 'Un film que beaucoup de gens aiment'
    // Les genres se citent ensemble ; une ambiance seulement s'il n'y a pas de genre en commun.
    const other = items.get(near.id)!, common = Object.keys(item.traits).filter((trait) => other.traits[trait])
    const nouns = common.filter((trait) => !trait.startsWith('ambiance:')).flatMap((trait) => filmTraitText(trait) ?? []).slice(0, 2), shared = common.find((trait) => trait.startsWith('ambiance:'))
    return `Parce que tu as aimé ${byId.get(near.id)!.title}${nouns.length ? ` : ${nouns.join(' et ')}` : shared ? `, qui ${sameMood(shared)}` : ''}`
  }
}

const sameMood = (trait: string) => { const { label } = FILM_MOODS[trait.slice('ambiance:'.length) as FilmMood]; return label.startsWith('fait') ? `${label.replace('fait ', 'fait aussi ')}` : `est aussi ${label}` }

/** Compare des titres sans accents, majuscules, articles ni ponctuation. */
export const normalizeTitle = (title: string): string => title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(le|la|les|l|un|une|the) /, '')
/** « environ 2 h 50 » : arrondi, car les sources diffèrent d'une ou deux minutes. */
export function filmLength(minutes: number): string {
  const rounded = Math.round(minutes / 5) * 5
  return rounded < 60 ? `environ ${rounded} min` : `environ ${Math.floor(rounded / 60)} h${rounded % 60 ? ` ${String(rounded % 60).padStart(2, '0')}` : ''}`
}
