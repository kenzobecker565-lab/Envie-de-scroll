/**
 * Un film en entier : choisir vite, selon ses goûts, puis se lancer.
 * La base de films n'est chargée qu'ici.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Bookmark, Check, ChevronRight, Clock3, Eye, LoaderCircle, Play, Shuffle, Sparkles, X } from 'lucide-react'
import { FILM_GENRES, FREE_DURATION, FREE_FILM_ID, MAX_FILM_TITLE, filmLength, normalizeTitle, pickFilms, understoodTastes, type Film, type FilmMark, type FilmMood, type FilmPick } from '@scroll-up/shared'
import { FILMS, filmById, searchFilms } from '@scroll-up/shared/filmCatalogue'
import { Screen } from '../components/Screen.tsx'
import { CinemaArt } from '../components/FilmTicket.tsx'
import { MinutonFigure } from '../components/Mascot.tsx'
import { Button } from '../components/ui/button.tsx'
import { filmScene } from '../lib/filmScene.ts'
import { useFilms } from '../lib/useFilms.ts'
import { api, track } from '../api/client.ts'
import { useAppState, useNavigation } from '../state/AppState.tsx'
import { useBackButtonOverlay } from '../telegram/buttons.ts'
import { haptics } from '../telegram/webApp.ts'
import '../components/Film.css'

type Mode = 'mood' | 'love' | 'surprise' | 'duo'
type View = { name: 'doors' } | { name: 'moods' } | { name: 'love' } | { name: 'own' } | { name: 'picks'; mode: Mode; mood?: FilmMood } | { name: 'ready'; title: string; film?: Film }

const DOORS = [
  ['moods', 'tim-burton', 'Selon mon humeur', 'Rire, trembler, rêver, réfléchir'],
  ['love', 'cinema-culte', 'Selon mes films préférés', 'Tu donnes trois films, l’app en trouve trois'],
  ['surprise', 'creatures', 'Surprends-moi', 'Un film différent de ce que tu regardes'],
  ['duo', 'series', 'On regarde à deux', 'Trois films : chacun en enlève un'],
  ['own', 'classiques-anime', 'Je sais déjà quoi regarder', 'Tu écris le titre, et c’est parti'],
] as const
const MOODS: readonly [FilmMood, string, string][] = [['rire', 'pixar', 'Rire'], ['trembler', 'tim-burton', 'Trembler'], ['rever', 'ghibli', 'Rêver'], ['reflechir', 'evangelion', 'Réfléchir']]
const HINTS = ['Le moment où l’histoire change complètement.', 'Un objet qu’on voit plusieurs fois.', 'Le premier personnage qui ment.', 'Une phrase que tu veux retenir.', 'Une scène où la musique te donne des frissons.', 'Le moment où tu as eu le plus peur pour quelqu’un.'] as const

const facts = (film: Film) => [String(film.year), filmLength(film.minutes), film.genres.slice(0, 2).map((genre) => FILM_GENRES[genre]).join(' et '), film.age ? `dès ${film.age} ans` : ''].filter(Boolean).join(', ')
/** Quinze films que presque tout le monde connaît, de genres variés, pour commencer. */
function starters(): Film[] {
  const pool = FILMS.filter((film) => film.fame === 5 && !film.after).map((film) => ({ film, order: Math.random() })).sort((a, b) => a.order - b.order)
  const taken = new Map<string, number>(), list: Film[] = []
  for (const { film } of pool) { const genre = film.genres[0]!, count = taken.get(genre) ?? 0; if (count >= 2 || list.length >= 15) continue; taken.set(genre, count + 1); list.push(film) }
  return list
}

export function FilmFinder({ film: chosen }: { film?: string }) {
  const { state, dispatch } = useAppState(), { back, push } = useNavigation()
  const { films, mark } = useFilms(state.me.user.id)
  const [views, setViews] = useState<View[]>(() => { const film = chosen ? filmById(chosen) : undefined; return [film ? { name: 'ready', title: film.title, film } : { name: 'doors' }] }), view = views.at(-1)!
  const [expanded, setExpanded] = useState<string>()
  const [picks, setPicks] = useState<FilmPick[]>([]), [out, setOut] = useState<string[]>([]), [asking, setAsking] = useState<string>()
  const [query, setQuery] = useState(''), [status, setStatus] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false)
  const [base] = useState(starters), [hint] = useState(() => HINTS[Math.floor(Math.random() * HINTS.length)]!)
  const shown = useRef<string[]>([]), lock = useRef(false)

  const mentions = useMemo(() => { const names = new Set((films?.titles ?? []).map(normalizeTitle)); return names.size ? FILMS.filter((film) => names.has(normalizeTitle(film.title))).map((film) => film.id) : [] }, [films?.titles])
  const shelf = films?.shelf ?? [], loved = shelf.filter(([, value]) => value === 'love').map(([id]) => id)
  const taste = { shelf, mentions }
  const understood = useMemo(() => (films ? understoodTastes(FILMS, { shelf: films.shelf, mentions }) : []), [films, mentions])

  const go = (next: View) => { haptics.selection(); setError(''); setStatus(''); setQuery(''); setAsking(undefined); setViews((all) => [...all, next]) }
  const leave = () => { if (views.length > 1) { setError(''); setStatus(''); setQuery(''); setViews((all) => all.slice(0, -1)) } else back() }
  useBackButtonOverlay(views.length > 1 ? leave : undefined)
  useEffect(() => { window.scrollTo(0, 0) }, [views.length])

  const find = (mode: Mode, mood?: FilmMood) => {
    const list = pickFilms(FILMS, { ...taste, ...(mood ? { mood } : {}), avoid: shown.current, ...(mode === 'surprise' ? { roles: ['autre'] as const } : {}) })
    shown.current = [...shown.current, ...list.map(({ film }) => film.id)].slice(-60)
    setExpanded(undefined); setPicks(list); setOut([]); setAsking(undefined)
  }
  const open = (mode: Mode, mood?: FilmMood) => { find(mode, mood); track('cta', { source: `film-${mood ?? mode}` }); go({ name: 'picks', mode, ...(mood ? { mood } : {}) }) }
  /** La réponse change tout de suite la proposition : c'est comme ça qu'on voit que l'app apprend. */
  const answer = (pick: FilmPick, value: FilmMark, message: string) => {
    if (view.name !== 'picks') return
    haptics.impact('light'); setAsking(undefined); setStatus(message); setError('')
    const nextShelf = [...shelf.filter(([id]) => id !== pick.film.id), [pick.film.id, value] as const]
    const [next] = pickFilms(FILMS, { shelf: nextShelf, mentions, ...(view.mood ? { mood: view.mood } : {}), avoid: [...shown.current, ...picks.map(({ film }) => film.id)], roles: [pick.role] })
    if (next) shown.current = [...shown.current, next.film.id].slice(-60)
    setPicks((all) => all.flatMap((item) => (item !== pick ? [item] : next ? [next] : [])))
    void mark(pick.film.id, value).catch(() => { setStatus(''); setError('Ta réponse n’a pas pu être gardée. Vérifie ta connexion.') })
  }
  const toggleLoved = (film: Film) => { haptics.selection(); setError(''); void mark(film.id, loved.includes(film.id) ? null : 'love').catch(() => setError('Ce film n’a pas pu être gardé. Vérifie ta connexion.')) }

  const start = async (title: string, film?: Film) => {
    if (lock.current) return
    lock.current = true; setBusy(true); setError(''); haptics.impact('light')
    try {
      if (!state.me.user.passions.includes('cinema')) dispatch({ type: 'user', user: (await api.updatePassions([...state.me.user.passions, 'cinema'])).user })
      const { proposal, serverTime } = await api.propose({ passion: 'cinema', duration: FREE_DURATION, step: FREE_FILM_ID, external: false, film: { title, ...(film ? { id: film.id } : {}) } })
      track('time', { duration: FREE_DURATION })
      dispatch({ type: 'flow', flow: { passion: 'cinema', duration: FREE_DURATION, fixedStep: FREE_FILM_ID, selectedActivity: FREE_FILM_ID, proposal, external: false, scrollFlow: true, clockOffset: Date.parse(serverTime) - Date.now() } })
      dispatch({ type: 'openProposal', proposal })
      push({ name: 'creativeSession' })
    } catch (reason) { setError((reason as Error).message); setBusy(false); lock.current = false }
  }

  /** Deux films du même nom se distinguent par leur année. */
  const named = (film: Film, all: readonly Film[]) => (all.some((other) => other !== film && normalizeTitle(other.title) === normalizeTitle(film.title)) ? `${film.title}, ${film.year}` : film.title)
  const results = query.trim() ? searchFilms(query, 12) : [], typed = query.trim()
  const same = typed ? results.filter((film) => normalizeTitle(film.title) === normalizeTitle(typed)) : [], exact = same.length === 1 ? same[0] : undefined
  const left = view.name === 'picks' && view.mode === 'duo' ? picks.filter(({ film }) => !out.includes(film.id)) : picks

  return <Screen className="scroll-flow carnet-page film-finder">
    <header className="scroll-flow-header"><button type="button" className="scroll-back" onClick={leave} aria-label="Retour"><ArrowLeft size={23} /></button><strong>Film</strong><span className="scroll-duration-chip" style={{ marginLeft: 'auto' }}><Clock3 size={15} />{view.name === 'picks' && view.mood ? MOODS.find(([id]) => id === view.mood)?.[2] : 'Temps libre'}</span></header>

    {view.name === 'doors' && <>
      <h1 className="cinema-projector">Un film,<br/>ce soir ?</h1>
      <div className="film-doors">{DOORS.map(([id, , title, text], i) => <button key={id} type="button" className="film-door" disabled={!films} onClick={() => {
        if (id === 'moods' || id === 'own') go({ name: id })
        else if (id === 'love' && loved.length < 3) go({ name: 'love' })
        else open(id)
      }}><CinemaArt cell={4+i}/><span><strong>{title}</strong><small>{id === 'love' && loved.length >= 3 ? 'L’app connaît déjà tes goûts' : text}</small></span><ChevronRight size={20} aria-hidden="true" /></button>)}</div>
    </>}

    {view.name === 'moods' && <>
      <h1>Ce soir, tu veux…</h1>
      <div className="film-doors">{MOODS.map(([mood, scene, label]) => <button key={mood} type="button" className="film-mood" onClick={() => open('mood', mood)}><img src={`/art/landscapes/${scene}.webp`} alt="" /><strong>{label}</strong></button>)}</div>
    </>}

    {view.name === 'love' && <>
      <h1>Trois films que tu adores</h1><p className="film-lead">Dix secondes, et l’app commence à te connaître.</p>
      <div className="film-field"><label htmlFor="film-search">Chercher un film</label><input id="film-search" className="film-input" autoComplete="off" maxLength={MAX_FILM_TITLE} placeholder="Titre" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      <div className="film-topics" aria-label="Films">{(typed ? results : [...new Set([...loved.flatMap((id) => filmById(id) ?? []), ...base])]).map((film, _, all) => <button key={film.id} type="button" aria-pressed={loved.includes(film.id)} onClick={() => toggleLoved(film)}>{loved.includes(film.id) && <Check size={17} aria-hidden="true" />}{named(film, all)}</button>)}</div>
      {typed && !results.length && <p className="film-note" role="status">Ce film n’est pas dans la base. Essaie un autre titre.</p>}
      <Button className="film-main film-stay" disabled={loved.length < 3} onClick={() => open('love')}>{loved.length < 3 ? `Encore ${3 - loved.length}` : 'Trouver mes trois films'}</Button>
    </>}

    {view.name === 'own' && <>
      <h1>Quel film tu regardes&nbsp;?</h1>
      <div className="film-field"><label htmlFor="film-own">Titre</label><input id="film-own" className="film-input" autoComplete="off" maxLength={MAX_FILM_TITLE} placeholder="Ratatouille" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      {results.length > 0 && !exact && <div className="film-topics" aria-label="Films trouvés">{results.slice(0, 6).map((film) => <button key={film.id} type="button" onClick={() => go({ name: 'ready', title: film.title, film })}>{film.title}, {film.year}</button>)}</div>}
      <Button className="film-main" disabled={!typed} onClick={() => go({ name: 'ready', title: exact?.title ?? typed, ...(exact ? { film: exact } : {}) })}>Continuer</Button>
    </>}

    {view.name === 'picks' && <>
      <h1>{view.mode === 'duo' ? ['', 'Il reste celui-là', 'À l’autre : enlève un film', 'Le premier : enlève un film'][left.length] ?? 'Trois films' : view.mode === 'surprise' ? 'Ta surprise' : 'Tes trois films'}</h1>
      <p className="film-status" role="status">{status}</p>
      {left.map((pick) => { const { film, label, reason } = pick; const show = view.mode === "duo" || film.id === (left.find(p => p.film.id === expanded) ?? left[0])?.film.id; return <article key={film.id} className="film-card">
        <div className="cinema-summary">
          <button type="button" aria-expanded={show} onClick={() => {setExpanded(film.id); setAsking(undefined)}}>
            <img src={`/art/landscapes/${filmScene(film)}.webp`} alt="" />
            <span><strong>{film.title}</strong><small>{facts(film)}</small><b>{view.mode === 'surprise' ? 'Surprise' : label}</b></span>
          </button>
          {view.mode !== 'duo' && <button type="button" aria-label={'Pour plus tard : '+film.title} onClick={() => answer(pick, 'want', 'Rangé dans « Pour plus tard ».')}><Bookmark size={22}/></button>}
        </div>
        {show && <div className="film-card-body"><p className="film-why"><Sparkles size={19} aria-hidden="true" />{reason}</p>
          {view.mode === 'duo' && left.length > 1
            ? <Button variant="secondary" onClick={() => { haptics.impact('light'); setOut((all) => [...all, film.id]); window.scrollTo({ top: 0 }) }}><X size={19} />J’enlève celui-là</Button>
            : <><Button className="film-main" onClick={() => go({ name: 'ready', title: film.title, film })}><Play size={19} />Je le regarde</Button>
              {view.mode !== 'duo' && (asking === film.id
                ? <div className="film-asked"><p>Et tu avais aimé&nbsp;?</p><div className="film-answers" data-two><button type="button" onClick={() => answer(pick, 'love', 'Noté. L’app s’en sert déjà.')}>Oui, beaucoup</button><button type="button" onClick={() => answer(pick, 'meh', 'Noté. Moins de films comme ça.')}>Bof</button></div></div>
                : <div className="film-answers" data-two><button type="button" onClick={() => { haptics.selection(); setAsking(film.id) }}>Déjà vu</button><button type="button" onClick={() => answer(pick, 'no', 'Compris. Moins de films comme ça.')}>Pas pour moi</button></div>)}</>}
        </div>}
      </article> })}
      {!picks.length && <p className="film-note">Plus de film à proposer ici. Essaie une autre porte.</p>}
      <Button variant="secondary" onClick={() => { haptics.selection(); setStatus(''); find(view.mode, view.mood); window.scrollTo({ top: 0 }) }}><Shuffle size={19} />{view.mode === 'surprise' ? 'Une autre surprise' : 'Trois autres films'}</Button>
      {view.mode !== 'duo' && (understood.length > 0
        ? <section className="film-taste"><h2>Ce que l’app a compris de toi</h2>{understood.map(({ text, strength }) => <div key={text}><span>{text.charAt(0).toUpperCase() + text.slice(1)}</span><i style={{ width: `${Math.max(12, (strength / understood[0]!.strength) * 100)}%` }} /></div>)}<button type="button" className="film-link" onClick={() => go({ name: 'love' })}>Ajouter des films que j’adore</button></section>
        : <div className="film-tip"><Sparkles size={22} aria-hidden="true" /><p>L’app ne te connaît pas encore. Réponds « Déjà vu » ou « Pas pour moi », et les propositions changent.</p></div>)}
    </>}

    {view.name === 'ready' && <>
      <h1>{view.title}</h1>{view.film && <p className="film-lead">{facts(view.film)}</p>}
      <div className="film-wait"><MinutonFigure pose="wait" size={150} animated={false} /></div>
      <div className="film-tip"><Eye size={22} aria-hidden="true" /><p><b>Pendant le film, cherche ça</b>{hint}</p></div>
      <Button className="film-main" disabled={busy} onClick={() => void start(view.title, view.film)}>{busy ? <LoaderCircle className="animate-spin" /> : <Play size={20} />}{busy ? 'On ouvre ta séance…' : 'C’est parti'}</Button>
      {view.film && shelf.find(([id]) => id === view.film!.id)?.[1] !== 'want' && <button type="button" className="scroll-text-button" disabled={busy} onClick={() => { void mark(view.film!.id, 'want').then(() => setStatus('Rangé dans « Pour plus tard ».')).catch(() => setError('Ce film n’a pas pu être gardé. Vérifie ta connexion.')) }}><Bookmark size={17} aria-hidden="true" />Pour plus tard</button>}
      {status && <p className="film-status" role="status">{status}</p>}
      <p className="film-note">Prépare ton film, puis lance le temps. Une séance rapporte 60 minutons au maximum.</p>
    </>}
    {error && <p role="alert" className="film-error">{error}</p>}
  </Screen>
}
