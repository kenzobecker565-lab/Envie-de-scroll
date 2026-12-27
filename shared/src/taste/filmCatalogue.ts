/**
 * La base de films, à charger à la demande : import depuis « @scroll-up/shared/filmCatalogue ».
 * Titres, années, durées, genres et réalisateurs : Wikidata (CC0), puis tri à la main.
 */
import { FILM_DATA } from './filmData.ts'
import { normalizeTitle, type Film, type FilmCountry, type FilmGenre, type FilmMood } from './films.ts'

const slug = (title: string) => title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** titre | année | minutes | genres | ambiances | notoriété | pays | réalisateur | âge | film précédent */
function parse(line: string): Film {
  const [title = '', year, minutes, genres = '', moods = '', fame, country, director, age, after] = line.split('|')
  return {
    id: `${slug(title)}-${year}`, title, year: Number(year), minutes: Number(minutes), fame: Number(fame),
    genres: genres.split(' ') as FilmGenre[], moods: moods.split(' ') as FilmMood[],
    ...(country ? { country: country as FilmCountry } : {}), ...(director ? { director } : {}), ...(age ? { age: Number(age) as 12 | 16 } : {}), ...(after ? { after } : {}),
  }
}

export const FILMS: readonly Film[] = FILM_DATA.trim().split('\n').map(parse)
const BY_ID = new Map(FILMS.map((film) => [film.id, film]))
export const filmById = (id: string): Film | undefined => BY_ID.get(id)

const NAMES = FILMS.map((film) => normalizeTitle(film.title))
/** Les films dont le titre contient ces mots : les plus proches et les plus connus d'abord. */
export function searchFilms(query: string, count: number): Film[] {
  const wanted = normalizeTitle(query)
  if (!wanted) return []
  return FILMS.flatMap((film, index) => {
    const name = NAMES[index]!, at = ` ${name}`.indexOf(` ${wanted}`)
    if (at < 0) return []
    return [{ film, rank: (name === wanted ? 100 : 0) + (at === 0 ? 10 : 0) + film.fame }]
  }).sort((a, b) => b.rank - a.rank || a.film.year - b.film.year).slice(0, count).map(({ film }) => film)
}
