import { describe, expect, it } from 'vitest'
import { activityBrief, getActivity, isBaseActivity, isFixedActivityId } from '../index.ts'
import { CHARACTER_TAGS, CHARACTERS, getUniverse, UNIVERSES } from './characters.ts'
import { CHARACTER_ITEMS, characterActivityId, reasonText, recommendCharacters } from './drawing.ts'
import type { TasteEntry } from './engine.ts'
import { parseTastes, serializeTastes } from './state.ts'

/** Hasard reproductible. */
const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
const TODAY = 20_000

/** Une personne simulée fait défiler `cards` cartes : elle aime ou passe selon ses goûts. */
function scroll(likes: (id: string) => boolean, { picks = [] as string[], cards = 100, seed = 1, learn = true } = {}) {
  const random = seeded(seed), log: TasteEntry[] = [], shown: string[] = [], hits: boolean[] = []
  while (shown.length < cards) {
    for (const { item } of recommendCharacters({ picks, log: learn ? log : [], shown, count: 5, today: TODAY, random })) {
      const hit = likes(item.id)
      shown.push(item.id); hits.push(hit); log.push([item.id, hit ? 'like' : 'skip', TODAY])
    }
  }
  const rate = (from: number, to: number) => hits.slice(from, to).filter(Boolean).length / (to - from)
  return { shown, rate }
}
const kind = (id: string) => getUniverse(id.split('.')[0]!).kind
const tags = (id: string) => CHARACTERS.find((character) => character.id === id)!.tags

describe('la base de personnages', () => {
  it('est complète et sans doublon', () => {
    expect(CHARACTERS.length).toBeGreaterThanOrEqual(2_700)
    expect(new Set(CHARACTERS.map((c) => c.id)).size).toBe(CHARACTERS.length)
    for (const c of CHARACTERS) {
      expect([0, 3], c.id).toContain(c.signs.length)
      expect(c.name, c.id).not.toMatch(/[@()|:]/)
      expect([1, 2, 3]).toContain(c.level)
      expect(c.colors.every((color) => /^#[0-9A-F]{6}$/.test(color)), c.id).toBe(true)
      expect(c.tags.length > 0 && c.tags.every((tag) => tag in CHARACTER_TAGS), c.id).toBe(true)
    }
    for (const universe of UNIVERSES) expect(CHARACTERS.filter((c) => c.universe === universe.id).length, universe.id).toBeGreaterThanOrEqual(3)
  })
  it('donne une vraie activité pour chaque personnage et chaque durée', () => {
    for (const c of CHARACTERS) for (const duration of [5, 15, 30] as const) {
      const id = characterActivityId(c.id, duration), activity = getActivity(id)
      expect(activity).toMatchObject({ id, passion: 'dessin', duration })
      expect(isBaseActivity(id) && !isFixedActivityId(id)).toBe(true)
      const brief = activityBrief(activity!)!
      expect(brief.title).toBe(c.name)
      expect(brief.steps.reduce((sum, step) => sum + (step.minutes ?? 0), 0)).toBe(duration)
    }
    expect(getActivity('dessin-perso-15-inconnu.x')).toBeUndefined()
    expect(getActivity('dessin-perso-7-naruto.kakashi')).toBeUndefined()
  })
})

describe('le moteur de goûts', () => {
  it('apprend tout seul : un fan de manga voit surtout du manga, sans avoir rien déclaré', () => {
    const base = CHARACTER_ITEMS.filter((item) => kind(item.id) === 'manga').length / CHARACTER_ITEMS.length
    for (const seed of [1, 2, 3, 4, 5]) expect(scroll((id) => kind(id) === 'manga', { seed, cards: 60 }).rate(30, 60)).toBeGreaterThan(base * 2.2)
  })
  it('comprend un goût qui traverse les univers (la magie, les méchants)', () => {
    for (const tag of ['magie', 'mechant'] as const) {
      const average = (learn: boolean) => [1, 2, 3, 4, 5, 6, 7, 8].reduce((sum, seed) => sum + scroll((id) => tags(id).includes(tag), { seed: seed * 7919, cards: 30, learn }).rate(10, 30), 0) / 8
      expect(average(true), tag).toBeGreaterThan(average(false) * 2.5)
    }
  })
  it('tient compte des choix de départ dès les premières cartes', () => {
    const first = recommendCharacters({ picks: ['one-piece', 'zelda', 'marvel'], log: [], count: 10, today: TODAY, random: seeded(3) })
    expect(first.filter(({ item }) => ['one-piece', 'zelda', 'marvel'].includes(item.group)).length).toBeGreaterThanOrEqual(5)
    expect(first.some(({ reason }) => reasonText(reason) === 'Parce que tu aimes One Piece')).toBe(true)
  })
  it('n’écrit jamais « tu aimes » devant un univers qui mélange plusieurs œuvres', () => {
    expect(reasonText({ kind: 'group', group: 'naruto' })).toBe('Parce que tu aimes Naruto')
    expect(reasonText({ kind: 'group', group: 'series' })).toBe('Dans tes goûts : films et séries')
    expect(reasonText({ kind: 'group', group: 'bd-franco' })).toBe('Dans tes goûts : BD et super-héros')
    expect(reasonText({ kind: 'trait', trait: 'oeuvre:Re:Zero' })).toBe('Parce que tu aimes Re:Zero')
  })
  it('garde des découvertes et de la variété, même avec un goût très marqué', () => {
    const { shown } = scroll((id) => id.startsWith('naruto.') || id.startsWith('one-piece.'), { picks: ['naruto', 'one-piece'], cards: 50, seed: 9 })
    expect(new Set(shown.map((id) => id.split('.')[0])).size).toBeGreaterThanOrEqual(12)
    const groups = shown.map((id) => id.split('.')[0])
    expect(groups.some((group, i) => i > 1 && group === groups[i - 1] && group === groups[i - 2])).toBe(false)
  })
  it('ne montre jamais deux fois la même carte dans une séance, ni une carte masquée', () => {
    const { shown } = scroll(() => false, { cards: 200 })
    expect(new Set(shown).size).toBe(200)
    const hidden: TasteEntry[] = CHARACTERS.slice(0, 200).map((c) => [c.id, 'hide', TODAY - 300])
    const rest = recommendCharacters({ picks: [], log: hidden, count: 40, today: TODAY, random: seeded(2) })
    expect(rest).toHaveLength(40)
    expect(rest.every(({ item }) => !hidden.some(([id]) => id === item.id))).toBe(true)
  })
  it('laisse les goûts changer : un vieux goût s’efface devant un nouveau', () => {
    const old: TasteEntry[] = CHARACTERS.filter((c) => kind(c.id) === 'bd').slice(0, 12).map((c) => [c.id, 'like', TODAY - 300])
    const now: TasteEntry[] = CHARACTERS.filter((c) => kind(c.id) === 'jeu').slice(0, 12).map((c) => [c.id, 'like', TODAY - 2])
    const kinds = recommendCharacters({ picks: [], log: [...old, ...now], count: 20, today: TODAY, random: seeded(4) }).map(({ item }) => kind(item.id))
    expect(kinds.filter((k) => k === 'jeu').length).toBeGreaterThan(kinds.filter((k) => k === 'bd').length * 2)
  })
  it('commence par des personnages faciles et connus quand on ne sait rien', () => {
    const first = [1, 2, 3, 4].flatMap((seed) => recommendCharacters({ picks: [], log: [], count: 5, today: TODAY, random: seeded(seed) }))
    expect(first.filter(({ item }) => item.character.level === 1).length / first.length).toBeGreaterThan(0.7)
  })
})

describe('les goûts gardés', () => {
  it('se relisent à l’identique et ignorent ce qui est abîmé', () => {
    const state = { picks: ['naruto'], log: [['naruto.kakashi', 'like', 20_000]] as TasteEntry[] }
    expect(parseTastes(serializeTastes(state))).toEqual(state)
    expect(parseTastes('{oups')).toEqual({ picks: [], log: [] })
    expect(parseTastes(JSON.stringify({ dessin: { picks: ['rien', 'zelda'], log: [['x', 'like', 1], ['zelda.link', 'nimp', 1], ['zelda.link', 'done', 1]] } }))).toEqual({ picks: ['zelda'], log: [['zelda.link', 'done', 1]] })
  })
})
