import { describe, expect, it } from 'vitest'
import { FILM_GENRES, FILM_MOODS, filmLength, markFilm, normalizeTitle, parseShelf, pickFilms, understoodTastes, type FilmMark, type FilmShelf } from './films.ts'
import { FILMS, filmById, searchFilms } from './filmCatalogue.ts'
import { MAX_FILM_TITLE } from '../film.ts'
import { parseTastes, readShelf, serializeTastes, writeShelf } from './state.ts'

/** Un hasard qui se répète, pour des essais stables. */
const seeded = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
const idOf = (title: string) => { const film = FILMS.find((item) => item.title === title); if (!film) throw new Error(`Absent : ${title}`); return film.id }
const shelfOf = (mark: FilmMark, ...titles: string[]): FilmShelf => titles.map((title) => [idOf(title), mark] as const)
const share = (count: number, options: Parameters<typeof pickFilms>[1], test: (pick: ReturnType<typeof pickFilms>[number]) => boolean) => {
  const all = Array.from({ length: count }, (_, i) => pickFilms(FILMS, { ...options, random: seeded(i * 97 + 11) })).flat()
  return all.filter(test).length / all.length
}

describe('la base de films', () => {
  it('est propre', () => {
    expect(new Set(FILMS.map((film) => film.id)).size).toBe(FILMS.length)
    for (const film of FILMS) {
      expect(film.id, film.title).toMatch(/^[a-z0-9-]{1,100}$/)
      expect(film.title.length, film.title).toBeLessThanOrEqual(MAX_FILM_TITLE)
      expect(film.title).not.toMatch(/\((film|animation)/i)
      expect(film.year >= 1920 && film.year <= 2026, film.title).toBe(true)
      expect(film.minutes >= 58 && film.minutes <= 250, `${film.title} ${film.minutes}`).toBe(true)
      expect(film.fame >= 1 && film.fame <= 5, film.title).toBe(true)
      expect(film.genres.length > 0 && film.genres.every((genre) => genre in FILM_GENRES), film.title).toBe(true)
      expect(film.moods.length > 0 && film.moods.every((mood) => mood in FILM_MOODS), film.title).toBe(true)
      if (film.after) expect(filmById(film.after), `${film.title} après ${film.after}`).toBeDefined()
    }
  })
  it('se cherche sans accents ni article', () => {
    expect(normalizeTitle('Le Fabuleux Destin d’Amélie Poulain')).toBe('fabuleux destin d amelie poulain')
    expect(searchFilms('amelie', 3)[0]?.title).toContain('Amélie')
    expect(searchFilms('voyage chihiro', 3)).toHaveLength(0)
    expect(searchFilms('voyage de chi', 3)[0]?.title).toBe('Le Voyage de Chihiro')
    expect(searchFilms('  ', 3)).toEqual([])
  })
  it('arrondit la durée', () => { expect([filmLength(169), filmLength(119), filmLength(62), filmLength(57)]).toEqual(['environ 2 h 50', 'environ 2 h', 'environ 1 h', 'environ 55 min']) })
})

describe('les propositions', () => {
  it('donne trois films différents, trois rôles, sans rien savoir', () => {
    for (let i = 1; i < 60; i++) {
      const picks = pickFilms(FILMS, { shelf: [], random: seeded(i) })
      expect(picks.map((pick) => pick.role)).toEqual(['connu', 'gouts', 'autre'])
      expect(new Set(picks.map((pick) => pick.film.id)).size).toBe(3)
      expect(picks.map((pick) => pick.label)).not.toContain('Dans tes goûts')
      // On ne commence pas une histoire par sa suite.
      expect(picks.some((pick) => pick.film.after)).toBe(false)
    }
  })
  it('ne propose jamais un film interdit aux moins de 16 ans', () => {
    expect(FILMS.some((film) => film.age === 16)).toBe(true)
    expect(share(200, { shelf: shelfOf('love', 'Fight Club', 'Seven') }, (pick) => pick.film.age === 16)).toBe(0)
  })
  it('respecte l’humeur demandée', () => {
    for (const mood of ['rire', 'trembler', 'rever', 'reflechir'] as const) expect(share(40, { shelf: [], mood }, (pick) => pick.film.moods.includes(mood))).toBe(1)
  })
  it('suit les films aimés, et garde une porte ouverte', () => {
    const shelf = shelfOf('love', 'Le Voyage de Chihiro', 'Mon voisin Totoro', 'Princesse Mononoké')
    const before = share(60, { shelf: [] }, (pick) => pick.role !== 'autre' && pick.film.country === 'jp'), after = share(60, { shelf }, (pick) => pick.role !== 'autre' && pick.film.country === 'jp')
    expect(after).toBeGreaterThan(before * 2)
    expect(share(60, { shelf, roles: ['autre'] }, (pick) => pick.film.genres.includes('anim'))).toBeLessThan(0.1)
    expect(pickFilms(FILMS, { shelf, random: seeded(5) })[0]!.reason).toMatch(/^Parce que tu as aimé|^La suite d/)
  })
  it('apprend de « Bof » et de « Pas pour moi »', () => {
    const scary = FILMS.filter((film) => film.genres[0] === 'hor').slice(0, 5).map((film) => [film.id, 'no'] as const)
    const horror = (shelf: FilmShelf) => share(80, { shelf, mood: 'trembler' }, (pick) => pick.film.genres.includes('hor'))
    expect(horror(scary)).toBeLessThan(horror([]) * 0.6)
  })
  it('ne repropose jamais un film vu, écarté, mis de côté ou cité', () => {
    const shelf: FilmShelf = FILMS.filter((_, i) => i % 3 === 0).map((film, i) => [film.id, (['love', 'seen', 'meh', 'no', 'want'] as const)[i % 5]!]), mentions = [FILMS[1]!.id], blocked = new Set([...shelf.map(([id]) => id), ...mentions])
    expect(share(40, { shelf, mentions }, (pick) => blocked.has(pick.film.id))).toBe(0)
  })
  it('explique ce qu’elle a compris', () => {
    const understood = understoodTastes(FILMS, { shelf: shelfOf('love', 'Le Voyage de Chihiro', 'Mon voisin Totoro', 'Princesse Mononoké') })
    expect(understood.map(({ text }) => text)).toEqual(expect.arrayContaining(['animation', 'Hayao Miyazaki']))
    expect(understoodTastes(FILMS, { shelf: [] })).toEqual([])
  })
  it('tient quand il ne reste presque rien', () => {
    const [a, b] = FILMS
    expect(pickFilms([a!, b!], { shelf: [] })).toHaveLength(2)
    expect(pickFilms([a!], { shelf: [[a!.id, 'seen']] })).toEqual([])
  })
})

describe('l’étagère', () => {
  it('garde une seule marque par film et ignore ce qui est abîmé', () => {
    const shelf = markFilm(markFilm(markFilm([], 'coco-2017', 'want'), 'shrek-2001', 'love'), 'coco-2017', 'love')
    expect(shelf).toEqual([['shrek-2001', 'love'], ['coco-2017', 'love']])
    expect(markFilm(shelf, 'coco-2017', null)).toEqual([['shrek-2001', 'love']])
    expect(parseShelf([['coco-2017', 'love'], ['x', 'zz'], 3, null])).toEqual([['coco-2017', 'love']])
    expect(parseShelf('non')).toEqual([])
  })
  it('vit à côté des goûts de dessin', () => {
    const drawing = serializeTastes({ picks: ['naruto'], log: [] }, writeShelf([['coco-2017', 'love']]))
    expect(readShelf(drawing)).toEqual([['coco-2017', 'love']])
    expect(parseTastes(writeShelf([], drawing)).picks).toEqual(['naruto'])
    expect(readShelf('{cassé')).toEqual([])
  })
})
