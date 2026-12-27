/** Un film en entier : le temps monte pendant qu'on regarde, puis on note et on garde son ticket. */
import { useEffect, useState } from 'react'
import { Angry, Check, Heart, Laugh, LoaderCircle, Meh, Pause, Play, Star, Zap } from 'lucide-react'
import { FILM_EMOTIONS, type FilmEmotion } from '@scroll-up/shared'
import { ActivityStage } from '../components/ActivityStage.tsx'
import { MinutonFigure } from '../components/Mascot.tsx'
import { Button } from '../components/ui/button.tsx'
import { api } from '../api/client.ts'
import { useCreativeClock } from '../lib/useCreativeClock.ts'
import { forgetFilms } from '../lib/useFilms.ts'
import { useAppState, useNavigation } from '../state/AppState.tsx'
import { haptics } from '../telegram/webApp.ts'
import '../components/Film.css'

interface Draft { phase: 'watch' | 'note'; rating: number; emotion?: FilmEmotion; text: string }
const EMOTIONS: readonly [FilmEmotion, typeof Laugh][] = [['drole', Laugh], ['touche', Heart], ['wow', Zap], ['enerve', Angry], ['bof', Meh]]
const clockText = (seconds: number) => { const total = Math.floor(seconds), hours = Math.floor(total / 3600), minutes = Math.floor(total / 60) % 60, rest = String(total % 60).padStart(2, '0'); return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}` }

export function FilmWatch() {
  const { state, dispatch } = useAppState(), { reset } = useNavigation(), proposal = state.flow.proposal!
  const title = proposal.extra?.items[0] ?? 'Mon film', key = `scroll-up:film:${state.me.user.id}:${proposal.id}`
  const [draft, setDraft] = useState<Draft>(() => { const empty: Draft = { phase: 'watch', rating: 0, text: '' }; try { return { ...empty, ...JSON.parse(localStorage.getItem(key) ?? '{}') } } catch { return empty } })
  const [saving, setSaving] = useState(false), [error, setError] = useState('')
  // On regarde ailleurs : quitter l'app n'arrête pas le temps, seule la pause le fait.
  const clock = useCreativeClock(proposal, state.flow.clockOffset, true)
  const change = (part: Partial<Draft>) => setDraft((old) => ({ ...old, ...part }))
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(draft)) } catch { /* le brouillon reste à l'écran */ } }, [draft, key])
  useEffect(() => { window.scrollTo(0, 0) }, [draft.phase])
  const clean = () => { try { localStorage.removeItem(key) } catch { /* rien à effacer */ } }

  const over = async () => { haptics.impact('light'); if (clock.paused || await clock.pause()) change({ phase: 'note' }) }
  const giveUp = async () => {
    setSaving(true); setError('')
    try { await api.session(proposal.id, 'drop'); clock.markFinished(); clean(); dispatch({ type: 'openProposal', proposal: null }); reset([{ name: 'home' }]) } catch (reason) { setError((reason as Error).message); setSaving(false) }
  }
  const finish = async () => {
    if (saving || !draft.rating) return
    setSaving(true); setError('')
    try {
      const response = await api.complete({ proposalId: proposal.id, film: { rating: draft.rating, ...(draft.emotion ? { emotion: draft.emotion } : {}), answers: draft.text.trim() ? [draft.text] : [] } })
      clock.markFinished(); clean(); forgetFilms()
      dispatch({ type: 'stats', stats: response.stats }); dispatch({ type: 'openProposal', proposal: null })
      dispatch({ type: 'done', done: { response, previousStats: state.me.stats, photoPending: false } }); dispatch({ type: 'newFlow' })
      reset([{ name: 'home' }, { name: 'done' }])
    } catch (reason) { setError((reason as Error).message); setSaving(false) }
  }

  return <ActivityStage passion="cinema"><div className="film-session">
    {draft.phase === 'watch' ? <>
      <h2>{title}</h2>
      <div className="film-clock"><output aria-label="Temps passé">{clockText(clock.elapsed)}</output><p>{clock.paused ? 'En pause.' : 'Pose ton téléphone, profite.'}</p></div>
      <div className="film-wait"><MinutonFigure pose="wait" size={150} animated={false} /></div>
      <Button className="film-main" disabled={clock.busy || saving} onClick={() => void over()}><Check />J’ai fini mon film</Button>
      <Button variant="secondary" disabled={clock.busy || saving} onClick={() => void clock.toggle()}>{clock.paused ? <Play size={20} /> : <Pause size={20} />}{clock.paused ? 'Reprendre' : 'Pause'}</Button>
      {clock.error && <p role="alert" className="film-error">{clock.error}</p>}
      <p className="film-note">Tu peux quitter l’app : ton temps continue. Tu retrouveras ton film sur l’accueil.</p>
      <button type="button" className="scroll-text-button" disabled={saving} onClick={() => void giveUp()}>Finalement, je ne le regarde pas</button>
    </> : <>
      <h2>Alors, ce film&nbsp;?</h2><p className="film-lead">{title}</p>
      <div className="film-stars" role="group" aria-label="Ta note">{[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" data-on={value <= draft.rating} aria-label={`${value} sur 5`} aria-pressed={value === draft.rating} disabled={saving} onClick={() => { haptics.selection(); change({ rating: value }) }}><Star size={36} aria-hidden="true" /></button>)}</div>
      <div className="film-emotions" role="group" aria-label="Ce que tu as ressenti">{EMOTIONS.map(([id, Icon]) => <button key={id} type="button" aria-pressed={draft.emotion === id} disabled={saving} onClick={() => { haptics.selection(); change({ emotion: draft.emotion === id ? undefined : id }) }}><Icon size={24} aria-hidden="true" />{FILM_EMOTIONS[id]}</button>)}</div>
      <div className="film-field"><label htmlFor="film-memory">Une phrase pour t’en souvenir (facultatif)</label><textarea id="film-memory" className="film-input" maxLength={300} placeholder="Ce que tu as pensé du film" value={draft.text} disabled={saving} onChange={(event) => change({ text: event.target.value })} /></div>
      <Button className="film-main" disabled={saving || !draft.rating} onClick={() => void finish()}>{saving ? <LoaderCircle className="animate-spin" /> : <Check />}{saving ? 'Enregistrement…' : draft.rating ? 'Garder mon ticket' : 'Donne d’abord une note'}</Button>
      <button type="button" className="scroll-text-button" disabled={saving || clock.busy} onClick={async () => { if (!clock.paused || await clock.resume()) change({ phase: 'watch' }) }}>Je n’ai pas fini, je continue</button>
    </>}
    {error && <p role="alert" className="film-error">{error}</p>}
  </div></ActivityStage>
}
