/** Les personnages à dessiner, branchés sur le moteur de goûts et sur les activités de l'app. */
import type { Activity, Duration } from '../types.ts'
import type { ActivityBrief } from '../activityBriefs.ts'
import { CHARACTER_TAGS, CHARACTERS, getCharacter, getUniverse, UNIVERSE_KINDS, type Character, type CharacterTag, type UniverseKind } from './characters.ts'
import { recommend, type Recommendation, type RecommendOptions, type TasteItem, type TasteReason } from './engine.ts'

export interface CharacterItem extends TasteItem { character: Character }

export const CHARACTER_ITEMS: readonly CharacterItem[] = CHARACTERS.map((character) => {
  const universe = getUniverse(character.universe)
  return {
    id: character.id,
    group: character.universe,
    character,
    // Facile et connu d'abord : la première carte doit donner envie de prendre un crayon.
    appeal: (universe.fame / 5) * 0.6 + ((3 - character.level) / 2) * 0.4,
    traits: { [`groupe:${character.universe}`]: 1, [`genre:${universe.kind}`]: 0.6, [`niveau:${character.level}`]: 0.35, ...Object.fromEntries(character.tags.map((tag) => [`style:${tag}`, 0.5])) },
  }
})

export const recommendCharacters = (options: RecommendOptions): Recommendation<CharacterItem>[] => recommend(CHARACTER_ITEMS, options)

/** Pourquoi cette carte, en une ligne. */
export function reasonText(reason: TasteReason): string {
  if (reason.kind === 'group') return `Parce que tu aimes ${getUniverse(reason.group).name}`
  if (reason.kind === 'discovery') return 'Pour te faire découvrir'
  if (reason.kind === 'trait') {
    const [family, value] = reason.trait.split(':') as [string, string]
    if (family === 'genre') return `Dans tes goûts : ${UNIVERSE_KINDS[value as UniverseKind].toLowerCase()}`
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

const list = (signs: readonly string[]) => `${signs.slice(0, -1).join(', ')} et ${signs.at(-1)}`

export function characterActivity(id: string): Activity | undefined {
  const parsed = parseCharacterActivity(id)
  if (!parsed) return undefined
  const { character, duration } = parsed
  return { id, passion: 'dessin', duration, number: 0, text: `Dessine ${character.name} (${getUniverse(character.universe).name}). Pour qu’on le reconnaisse : ${list(character.signs)}.` }
}

export function characterBrief(id: string): ActivityBrief | undefined {
  const parsed = parseCharacterActivity(id)
  if (!parsed) return undefined
  const { character, duration } = parsed
  const [prepare, draw, finish] = duration === 5 ? [1, 3, 1] : duration === 15 ? [2, 10, 3] : [3, 21, 6]
  return {
    title: character.name,
    outcome: `${getUniverse(character.universe).name} · ${list(character.signs)}.`,
    materials: 'Papier et crayon, ou la feuille de l’app.',
    steps: [
      { title: 'Poser les formes', text: 'Trace légèrement un ovale pour la tête et des formes simples pour le corps.', minutes: prepare },
      { title: 'Ajouter ses signes', text: `Dessine ce qui le rend unique : ${list(character.signs)}.`, minutes: draw },
      { title: 'Repasser et colorer', text: duration === 5 ? 'Repasse les traits importants. Un croquis suffit.' : 'Repasse au trait plus foncé, puis ajoute ses deux couleurs.', minutes: finish },
    ],
  }
}

/** La base est-elle citée dans ce choix de départ ? */
export const isUniverseId = (value: unknown): value is string => typeof value === 'string' && CHARACTERS.some((character) => character.universe === value)
