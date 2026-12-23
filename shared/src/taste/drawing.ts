/** Les personnages à dessiner, branchés sur le moteur de goûts et sur les activités de l'app. */
import type { Activity, Duration } from '../types.ts'
import type { ActivityBrief } from '../activityBriefs.ts'
import { CHARACTER_TAGS, CHARACTERS, getCharacter, getUniverse, originOf, UNIVERSE_KINDS, UNIVERSES, type Character, type CharacterTag, type UniverseKind } from './characters.ts'
import { recommend, type Recommendation, type RecommendOptions, type TasteItem, type TasteReason } from './engine.ts'

export interface CharacterItem extends TasteItem { character: Character }

export const CHARACTER_ITEMS: readonly CharacterItem[] = CHARACTERS.map((character) => {
  const universe = getUniverse(character.universe)
  return {
    id: character.id,
    group: character.universe,
    character,
    // Facile et connu d'abord : la première carte doit donner envie de prendre un crayon.
    // Ceux qui ont leurs repères sont aussi les plus célèbres de leur univers.
    appeal: (universe.fame / 5) * 0.4 + ((3 - character.level) / 2) * 0.35 + (character.signs.length ? 0.25 : 0),
    traits: { [`groupe:${character.universe}`]: character.work ? 0.8 : 1, ...(character.work ? { [`oeuvre:${character.work}`]: 0.6 } : {}), [`genre:${universe.kind}`]: 0.6, [`niveau:${character.level}`]: 0.35, ...Object.fromEntries(character.tags.map((tag) => [`style:${tag}`, 0.5])) },
  }
})

export const recommendCharacters = (options: RecommendOptions): Recommendation<CharacterItem>[] => recommend(CHARACTER_ITEMS, options)

/** Les univers qui réunissent plusieurs œuvres : « tu aimes Séries cultes » ne se dit pas. */
const MIXED: ReadonlySet<string> = new Set(UNIVERSES.filter(({ id }) => { const members = CHARACTERS.filter((character) => character.universe === id); return members.filter(({ work }) => work).length > members.length / 2 }).map(({ id }) => id))
const kindText = (kind: UniverseKind) => `Dans tes goûts : ${UNIVERSE_KINDS[kind].replace(/^(?!BD)./, (letter) => letter.toLowerCase())}`

/** Pourquoi cette carte, en une ligne. */
export function reasonText(reason: TasteReason): string {
  if (reason.kind === 'group') return MIXED.has(reason.group) ? kindText(getUniverse(reason.group).kind) : `Parce que tu aimes ${getUniverse(reason.group).name}`
  if (reason.kind === 'discovery') return 'Pour te faire découvrir'
  if (reason.kind === 'trait') {
    const cut = reason.trait.indexOf(':'), family = reason.trait.slice(0, cut), value = reason.trait.slice(cut + 1)
    if (family === 'oeuvre') return `Parce que tu aimes ${value}`
    if (family === 'genre') return kindText(value as UniverseKind)
    if (family === 'style') return `Tu aimes ${CHARACTER_TAGS[value as CharacterTag]}`
    if (family === 'niveau') return value === '1' ? 'Simple, comme tu aimes' : value === '3' ? 'Un défi, comme tu aimes' : 'À ton niveau'
  }
  return 'Pour commencer'
}

/* ------------------------------ L'activité ------------------------------ */

const PREFIX = 'dessin-perso-'
/** `dessin-perso-15-naruto.kakashi` */
export const characterActivityId = (character: string, duration: Duration): string => `${PREFIX}${duration}-${character}`

export function parseCharacterActivity(id: string): { character: Character; duration: Duration } | undefined {
  if (!id.startsWith(PREFIX)) return undefined
  const match = /^(5|15|30)-(.+)$/.exec(id.slice(PREFIX.length))
  const character = match ? getCharacter(match[2]!) : undefined
  return character ? { character, duration: Number(match![1]) as Duration } : undefined
}

/** « Kakashi (Naruto) », mais pas « Naruto (Naruto) ». */
const nameWithOrigin = (character: Character) => (originOf(character) === character.name ? character.name : `${character.name} (${originOf(character)})`)
const list = (signs: readonly string[]) => `${signs.slice(0, -1).join(', ')} et ${signs.at(-1)}`

export function characterActivity(id: string): Activity | undefined {
  const parsed = parseCharacterActivity(id)
  if (!parsed) return undefined
  const { character, duration } = parsed
  return { id, passion: 'dessin', duration, number: 0, text: `Dessine ${nameWithOrigin(character)}. ${character.signs.length ? `Pour qu’on le reconnaisse : ${list(character.signs)}.` : 'Regarde un modèle, puis fais-le à ta façon.'}` }
}

export function characterBrief(id: string): ActivityBrief | undefined {
  const parsed = parseCharacterActivity(id)
  if (!parsed) return undefined
  const { character, duration } = parsed
  const [prepare, draw, finish] = duration === 5 ? [1, 3, 1] : duration === 15 ? [2, 10, 3] : [3, 21, 6]
  return {
    title: character.name,
    outcome: character.signs.length ? `${originOf(character)} · ${list(character.signs)}.` : `${originOf(character)} · à ta façon, avec un modèle sous les yeux.`,
    materials: 'Papier et crayon, ou la feuille de l’app.',
    steps: [
      { title: 'Poser les formes', text: 'Trace légèrement un ovale pour la tête et des formes simples pour le corps.', minutes: prepare },
      character.signs.length
        ? { title: 'Ajouter ses signes', text: `Dessine ce qui le rend unique : ${list(character.signs)}.`, minutes: draw }
        : { title: 'Ajouter ce qui le rend unique', text: 'Regarde le modèle et choisis trois détails qu’on remarque tout de suite. Dessine-les en premier.', minutes: draw },
      { title: 'Repasser et colorer', text: duration === 5 ? 'Repasse les traits importants. Un croquis suffit.' : 'Repasse au trait plus foncé, puis ajoute deux couleurs.', minutes: finish },
    ],
  }
}

/** La base est-elle citée dans ce choix de départ ? */
export const isUniverseId = (value: unknown): value is string => typeof value === 'string' && CHARACTERS.some((character) => character.universe === value)
