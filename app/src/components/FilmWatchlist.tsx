/** « À voir » : les films mis de côté, prêts à être lancés. Chargé à part, avec la base de films. */
import { useState } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { filmLength } from '@scroll-up/shared'
import { filmById } from '@scroll-up/shared/filmCatalogue'
import { MinutonFigure } from './Mascot.tsx'
import { Button } from './ui/button.tsx'
import { filmScene } from '../lib/filmScene.ts'
import { useFilms } from '../lib/useFilms.ts'
import { useAppState, useNavigation } from '../state/AppState.tsx'
import { haptics } from '../telegram/webApp.ts'
import './Film.css'

export function FilmWatchlist() {
  const { state } = useAppState(), { push } = useNavigation(), { films, mark } = useFilms(state.me.user.id), [error, setError] = useState('')
  if (!films) return <p className="film-note" role="status">Minuton ouvre ta liste…</p>
  const list = films.shelf.filter(([, value]) => value === 'want').reverse().flatMap(([id]) => filmById(id) ?? [])
  if (!list.length) return <section className="gallery-empty"><MinutonFigure pose="wait" size={100} animated={false} /><h2>{films.failed ? 'Ta liste n’a pas pu s’ouvrir' : 'Rien pour l’instant'}</h2><p>{films.failed ? 'Vérifie ta connexion, puis reviens.' : 'Touche « Pour plus tard » sur un film : il t’attendra ici.'}</p><Button onClick={() => push({ name: 'filmFinder' })}>Trouver un film<ArrowUpRight size={19} /></Button></section>
  return <section className="film-list" aria-label="Mes films à voir">
    {error && <p role="alert" className="film-error">{error}</p>}
    {list.map((film) => <div key={film.id} className="film-later"><button type="button" className="film-ticket" onClick={() => push({ name: 'filmFinder', film: film.id })}><span className="film-ticket-stub"><img src={`/art/landscapes/${filmScene(film)}.webp`} alt="" loading="lazy" decoding="async" /></span><span className="film-ticket-body"><strong>{film.title}</strong><small>{film.year}, {filmLength(film.minutes)}</small></span></button>
      <button type="button" className="film-later-remove" aria-label={`Retirer ${film.title} de ma liste`} onClick={() => { haptics.selection(); setError(''); void mark(film.id, null).catch(() => setError('Ce film n’a pas pu être retiré. Vérifie ta connexion.')) }}><X size={18} /></button></div>)}
  </section>
}
