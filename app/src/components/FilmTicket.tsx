/** Un ticket de cinéma par activité film : c'est ce qui remplit le carnet. */
import { Calendar, Camera, Clapperboard, Cloud, Dice5, Flame, Gift, Globe, Grid3X3, Headphones, Heart, Hourglass, Laugh, Languages, ListOrdered, MessageCircle, Palette, PencilLine, Play, Popcorn, Quote, Scale, Scissors, Send, Shuffle, Sparkles, Star, Swords, Ticket, Trophy, Tv, VolumeX, WandSparkles, type LucideIcon } from 'lucide-react'
import { filmLines, FREE_FILM_ID, FILM_TASKS, filmTask, type CompletionDTO } from '@scroll-up/shared'
import { creationTitle } from '../lib/gallery.ts'
import { formatDay } from '../lib/format.ts'
import './Film.css'

const ICONS: Readonly<Record<string, LucideIcon>> = { laugh: Laugh, 'message-circle': MessageCircle, send: Send, scale: Scale, flame: Flame, heart: Heart, quote: Quote, cloud: Cloud, clapperboard: Clapperboard, gift: Gift, 'list-ordered': ListOrdered, swords: Swords, popcorn: Popcorn, languages: Languages, 'volume-x': VolumeX, calendar: Calendar, headphones: Headphones, play: Play, ticket: Ticket, tv: Tv, hourglass: Hourglass, trophy: Trophy, 'wand-sparkles': WandSparkles, shuffle: Shuffle, scissors: Scissors, sparkles: Sparkles, 'pencil-line': PencilLine, camera: Camera, globe: Globe, 'dice-5': Dice5, palette: Palette, 'grid-3x3': Grid3X3 }
const TONES = ['#6a30e0', '#b51f3b', '#13707a', '#b34d08', '#35449e', '#8a2f8f'] as const
/** Des décors de l'app, sans lien avec une œuvre : jamais d'affiche ni d'image de film. */
const SCENES = ['cinema-culte', 'classiques-anime', 'series', 'ghibli', 'looney', 'pixar', 'marvel', 'comics-autres', 'dc', 'disney', 'evangelion', 'mythologie'] as const

export function CinemaArt({ cell }: { cell: number }) {
  return <i aria-hidden="true" className="cinema-art" style={{ backgroundPosition: (cell % 4) * 100 / 3 + '% ' + Math.floor(cell / 4) * 100 / 3 + '%' }}/>
}

export function FilmIcon({ activityId }: { activityId: string }) {
  const index = Math.max(0, FILM_TASKS.findIndex((task) => task.id === activityId)), Icon = ICONS[FILM_TASKS[index]!.icon] ?? Clapperboard
  const title = filmTask(activityId)?.title ?? ''
  const art = /match/i.test(title) ? 9 : /top 5/i.test(title) ? 10 : /SMS/i.test(title) ? 11 : undefined
  if (art !== undefined) return <span className="film-icon"><CinemaArt cell={art}/></span>
  return <span className="film-icon" aria-hidden="true" style={{ background: TONES[index % TONES.length] }}><Icon size={30} strokeWidth={2} /></span>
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
