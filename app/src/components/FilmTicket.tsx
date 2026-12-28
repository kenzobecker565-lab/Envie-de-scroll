/** Un ticket de cinéma par activité film : c'est ce qui remplit le carnet. */
import { Star } from 'lucide-react'
import { filmLines, FREE_FILM_ID, filmTask, type CompletionDTO } from '@scroll-up/shared'
import { creationTitle } from '../lib/gallery.ts'
import { formatDay } from '../lib/format.ts'
import './Film.css'

/** Des décors de l'app, sans lien avec une œuvre : jamais d'affiche ni d'image de film. */
const SCENES = ['cinema-culte', 'classiques-anime', 'series', 'ghibli', 'looney', 'pixar', 'marvel', 'comics-autres', 'dc', 'disney', 'evangelion', 'mythologie'] as const

export function CinemaArt({ cell }: { cell: number }) {
  return <i aria-hidden="true" className="cinema-art" style={{ backgroundPosition: (cell % 4) * 100 / 3 + '% ' + Math.floor(cell / 4) * 100 / 3 + '%' }}/>
}

// Each row of the atlas is keyed by stable activity IDs, independent of title or sorting.
const artCells = [
  'film-5-mal-raconte', 'film-5-cinq-mots', 'film-5-sms-au-personnage',
  'film-5-l-avocat-du-mechant', 'film-5-avis-qui-fache', 'film-5-la-scene-inoubliable',
  'film-5-la-replique-culte', 'film-5-film-doudou', 'film-5-le-film-de-ta-vie',
  'film-5-le-bon-conseil', 'film-5-ton-top-5', 'film-5-le-match',
  'film-5-ta-soiree-cine', 'film-5-une-scene-en-anglais', 'film-5-une-scene-sans-le-son',
  'film-5-une-scene-d-un-vieux-film', 'film-5-une-musique-de-film', 'film-5-un-generique-de-debut',
  'film-15-un-petit-film', 'film-15-un-episode-court', 'film-15-le-debut-d-un-film',
  'film-15-trois-bandes-annonces', 'film-15-les-secrets-du-tournage', 'film-15-change-la-fin',
  'film-15-la-scene-inventee', 'film-15-invente-la-suite', 'film-15-ta-critique',
  'film-15-la-photo-de-film', 'film-30-un-court-documentaire', 'film-30-un-premier-episode',
  'film-30-trois-petits-films', 'film-30-devine-l-episode', 'film-30-l-affiche',
  'film-30-la-premiere-scene', 'film-30-ta-journee-en-six-dessins',
]

export function FilmIcon({ activityId }: { activityId: string }) {
  const index = artCells.indexOf(activityId)
  const cell = index < 0 ? 35 : index
  return <span className="film-icon" aria-hidden="true">
    <i className="cinema-art" style={{
      width: '100%',
      backgroundImage: 'url(/art/film-tasks-' + Math.floor(cell / 9) + '.webp)',
      backgroundSize: '300% 300%',
      backgroundPosition: (cell % 3) * 50 + '% ' + (Math.floor(cell / 3) % 3) * 50 + '%',
    }}/>
  </span>
}

export function FilmStars({ rating }: { rating: number }) {
  return <span className="film-rating" role="img" aria-label={`${rating} sur 5`}>{[1, 2, 3, 4, 5].map((value) => <Star key={value} size={15} data-on={value <= rating} aria-hidden="true" />)}</span>
}

export function FilmTicket({ item, onOpen }: { item: CompletionDTO; onOpen?: (item: CompletionDTO) => void }) {
  const title = creationTitle(item), task = filmTask(item.activityId)
  const scene = SCENES[[...title].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % SCENES.length]!
  const text = item.film ? filmLines(item.activityId, item.film).map((line) => line.text).join(' · ') : item.text ?? ''
  const content = <>
    <span className="film-ticket-stub"><img src={item.photoUrl ?? `/art/landscapes/${scene}.webp`} alt="" loading="lazy" decoding="async" /></span>
    <span className="film-ticket-body"><strong>{title}</strong>{item.film?.rating && <FilmStars rating={item.film.rating} />}{text && <span className="film-ticket-text">{text}</span>}<small>{task && task.title !== title ? task.title : ''}{item.activityId === FREE_FILM_ID ? 'Film entier' : ''}</small></span>
    <span className="cinema-date">{formatDay(item.createdAt)}<i aria-hidden="true"/></span>
  </>
  return onOpen ? <button type="button" className="film-ticket" onClick={() => onOpen(item)}>{content}</button> : <div className="film-ticket">{content}</div>
}
