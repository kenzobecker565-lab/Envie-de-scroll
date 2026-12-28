/** Réagir aux réponses des autres joueurs : cinq à la suite, puis c'est ton tour. */
import { useEffect, useRef, useState } from 'react'
import { Angry, ArrowLeft, ArrowUpRight, Flag, Heart, Laugh, Meh, Zap } from 'lucide-react'
import { filmActivity, filmTask, type FilmEmotion, type FilmPostDTO, type FilmPostResult } from '@scroll-up/shared'
import { Screen } from '../components/Screen.tsx'
import { MinutonFigure } from '../components/Mascot.tsx'
import { Button } from '../components/ui/button.tsx'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog.tsx'
import { FilmBars } from '../components/FilmEcho.tsx'
import { useFilms } from '../lib/useFilms.ts'
import { useFilmStart } from '../lib/useFilmStart.ts'
import { api, track } from '../api/client.ts'
import { useAppState, useNavigation } from '../state/AppState.tsx'
import { haptics } from '../telegram/webApp.ts'
import '../components/Film.css'

const EMOTIONS: Readonly<Record<string, typeof Laugh>> = { drole: Laugh, touche: Heart, wow: Zap, enerve: Angry, bof: Meh } satisfies Record<FilmEmotion, typeof Laugh>

export function FilmPlayers() {
  const { state } = useAppState(), { back, reset } = useNavigation(), { films, mark } = useFilms(state.me.user.id), start = useFilmStart()
  const [posts, setPosts] = useState<FilmPostDTO[]>(), [index, setIndex] = useState(0), [choice, setChoice] = useState<string>(), [result, setResult] = useState<FilmPostResult>()
  const [status, setStatus] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false), [asking, setAsking] = useState(false)
  const lock = useRef(false), post = posts?.[index]
  const load = () => { setError(''); setPosts(undefined); api.filmPlayers().then((response) => { setPosts(response.posts); setIndex(0) }).catch((reason: Error) => { setPosts([]); setError(reason.message) }) }
  useEffect(() => { track('cta', { source: 'film-joueurs' }); load() }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [index])

  const next = () => { setChoice(undefined); setResult(undefined); setStatus(''); setError(''); setIndex((value) => value + 1) }
  const react = async (id: string) => {
    if (!post || lock.current) return
    lock.current = true; setBusy(true); setChoice(id); setError(''); haptics.selection()
    try {
      const answer = await api.reactToFilm(post.id, id)
      setResult(answer); haptics.impact('light')
      // Une envie de film se range toute seule dans « À voir », sans toucher à un avis déjà donné.
      if (post.kind === 'keep' && id === 'oui' && post.film && films && !films.shelf.some(([film]) => film === post.film)) { await mark(post.film, 'want').then(() => setStatus('Rangé dans « À voir ».')).catch(() => {}) }
    } catch (reason) { setChoice(undefined); setError((reason as Error).message) } finally { lock.current = false; setBusy(false) }
  }
  const report = async (block: boolean) => {
    if (!post || lock.current) return
    lock.current = true; setBusy(true)
    try { await api.reportFilm(post.id, block); setAsking(false); next(); setStatus('C’est noté. Tu ne la verras plus.') } catch (reason) { setAsking(false); setError((reason as Error).message) } finally { lock.current = false; setBusy(false) }
  }
  const same = Math.max(0, (result?.counts[choice ?? ''] ?? 0) - 1)
  const verdict = !post || !result ? '' : result.answer !== undefined
    ? choice === result.answer ? 'Bien vu !' : `Raté, c’était ${post.options.find((option) => option.id === result.answer)?.label ?? 'un autre film'}.`
    : result.total === 1 ? 'Première réaction : la tienne.' : same === 0 ? 'Personne d’autre n’a répondu comme toi.' : same === 1 ? 'Un autre joueur a répondu comme toi.' : `${same} autres joueurs ont répondu comme toi.`
  const last = filmTask([...(posts ?? [])].reverse().find((item) => item.kind === 'guess')?.activityId ?? 'film-5-mal-raconte')!

  return <Screen className="scroll-flow carnet-page film-finder cinema-players">
    <header className="scroll-flow-header"><button type="button" className="scroll-back" onClick={back} aria-label="Retour"><ArrowLeft size={23} /></button><strong>Les autres joueurs</strong>{posts && posts.length > 0 && <span className="film-progress" role="img" aria-label={`Réponse ${Math.min(index + 1, posts.length)} sur ${posts.length}`}>{posts.map((item, i) => <i key={item.id} data-on={i <= index} />)}</span>}</header>
    {!posts && <p className="film-note" role="status">Minuton cherche des réponses…</p>}
    {post && <>
      <section key={post.id} className="film-said"><div><span>{filmTask(post.activityId)?.title}</span>{post.fromApp && <small>Écrit par Minuton</small>}</div><p>{post.intro}</p>{post.title && <h1>{post.title}</h1>}
        {post.kind !== 'top' && <blockquote data-long={post.lines.reduce((sum, line) => sum + line.text.length, 0) > 150 || undefined}>{post.activityId === 'film-5-cinq-mots' ? post.lines.map((line) => line.text).join(', ') : post.lines.map((line, i) => <p key={i}>{line.label && <b>{line.label}</b>}{line.text}</p>)}</blockquote>}
        {!post.fromApp && <button type="button" aria-label="Signaler ou masquer cette réponse" onClick={() => setAsking(true)}><Flag size={19} aria-hidden="true" /></button>}</section>
      <h2 className="film-question">{post.question}</h2>
      {post.kind === 'emotion' && !result
        ? <div className="film-emotions" role="group" aria-label={post.question}>{post.options.map(({ id, label }) => { const Icon = EMOTIONS[id] ?? Laugh; return <button key={id} type="button" aria-pressed={choice === id} disabled={busy} onClick={() => void react(id)}><Icon size={24} aria-hidden="true" />{label}</button> })}</div>
        : result ? <FilmBars options={post.options.map((option) => ({ ...option, count: result.counts[option.id] ?? 0 }))} total={result.total} mine={choice} answer={result.answer} />
          : <div className="film-choices" role="group" aria-label={post.question}>{post.options.map(({ id, label }) => <button key={id} type="button" aria-pressed={choice === id} disabled={busy} onClick={() => void react(id)}>{label}</button>)}</div>}
      {result && <p className="film-verdict" role="status">{verdict}{status && <span>{status}</span>}</p>}
      {result ? <Button className="film-main" onClick={next}>Suivant<ArrowUpRight size={20} /></Button> : <button type="button" className="scroll-text-button" disabled={busy} onClick={next}>Passer</button>}
    </>}
    {posts && !post && <section className="film-turn"><MinutonFigure pose="idea" size={150} animated={false} />
      <h1>{posts.length ? 'À toi de jouer' : 'Tu as tout vu'}</h1><p className="film-lead">{posts.length ? last.what : 'Écris une réponse : les autres pourront y réagir à leur tour.'}</p>
      <Button className="film-main" disabled={start.starting !== undefined} onClick={() => void start.start(filmActivity(last.id)!, 'cinema')}>{`Écrire mon « ${last.title} »`}</Button>
      {posts.length > 0 && <Button variant="secondary" onClick={load}>Encore cinq réponses</Button>}
      <button type="button" className="scroll-text-button" onClick={() => reset([{ name: 'home' }, { name: 'passionSpace', passion: 'cinema' }])}>Revenir au cinéma</button>
      {start.error && <p role="alert" className="film-error">{start.error}</p>}
    </section>}
    {status && !result && <p className="film-status" role="status">{status}</p>}
    {error && <p role="alert" className="film-error">{error}</p>}
    <Dialog open={asking} onOpenChange={setAsking}><DialogContent className="film-report"><DialogHeader><DialogTitle>Un problème avec cette réponse&nbsp;?</DialogTitle><DialogDescription>Elle disparaît tout de suite pour toi. Le joueur ne saura pas que c’est toi.</DialogDescription></DialogHeader>
      <Button disabled={busy} onClick={() => void report(false)}><Flag size={19} />Signaler la réponse</Button><Button variant="secondary" disabled={busy} onClick={() => void report(true)}>Ne plus voir ce joueur</Button></DialogContent></Dialog>
  </Screen>
}
