/**
 * La séance film. Quand il faut regarder quelque chose : on choisit, on part
 * regarder (le temps continue), puis on revient répondre. Sinon, on écrit tout
 * de suite. Tout est gardé sur le téléphone jusqu'à l'enregistrement.
 */
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Camera, Check, Fingerprint, Landmark, Leaf, LoaderCircle, Music, PencilLine, Rocket, Trophy } from 'lucide-react'
import { filmFieldCount, filmSocial, filmSteps, filmTask, MAX_FILM_ANSWER, MAX_FILM_TITLE } from '@scroll-up/shared'
import { ActivityClock, ActivityStage } from '../components/ActivityStage.tsx'
import { SharePicker } from '../components/FilmEcho.tsx'
import { MinutonFigure } from '../components/Mascot.tsx'
import { Button } from '../components/ui/button.tsx'
import { api } from '../api/client.ts'
import { prepareImage } from '../lib/image.ts'
import { useCreativeClock } from '../lib/useCreativeClock.ts'
import { usePhotoDraft } from '../lib/usePhotoDraft.ts'
import { useAppState, useNavigation } from '../state/AppState.tsx'
import { haptics } from '../telegram/webApp.ts'
import '../components/Film.css'

type Phase = 'prepare' | 'watch' | 'answer'
interface Draft { phase: Phase; title: string; guess: string; answers: string[]; shared: boolean }
const TOPICS = [['Espace', Rocket], ['Nature', Leaf], ['Affaires criminelles', Fingerprint], ['Sport', Trophy], ['Histoire', Landmark], ['Musique', Music]] as const
const sentence = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`)

export function FilmSession() {
  const { state, dispatch } = useAppState(), { reset } = useNavigation(), proposal = state.flow.proposal!
  const task = filmTask(proposal.activityId)!, key = `scroll-up:film:${state.me.user.id}:${proposal.id}`
  const empty: Draft = { phase: task.watch ? 'prepare' : 'answer', title: '', guess: '', shared: false, answers: Array.from({ length: filmFieldCount(task) }, () => '') }
  const [draft, setDraft] = useState<Draft>(() => { try { return { ...empty, ...JSON.parse(localStorage.getItem(key) ?? '{}') } } catch { return empty } })
  const social = state.me.canShare ? filmSocial(task.id) : undefined
  const [saving, setSaving] = useState(false), [error, setError] = useState(''), [preparing, setPreparing] = useState(false)
  // Pendant qu'on regarde, l'app passe derrière : le temps doit continuer.
  const clock = useCreativeClock(proposal, state.flow.clockOffset, draft.phase === 'watch')
  const photos = usePhotoDraft(state.me.user.id, task.photo ? proposal.id : undefined)
  const change = (part: Partial<Draft>) => setDraft((old) => ({ ...old, ...part }))
  const touched = Boolean(draft.title.trim() || draft.guess.trim() || draft.answers.some((answer) => answer.trim()) || photos.photo || draft.phase === 'watch')
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(draft)) } catch { /* le brouillon reste à l'écran */ } }, [draft, key])
  useEffect(() => { window.scrollTo(0, 0) }, [draft.phase])

  // Ouverte puis refermée sans rien faire : elle ne va pas dans « Mes séances à reprendre ».
  const leave = useRef({ touched, elapsed: clock.elapsed, saved: false }); leave.current = { ...leave.current, touched, elapsed: clock.elapsed }
  const alive = useRef(false)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      window.setTimeout(() => {
        const { touched: used, elapsed, saved } = leave.current
        if (alive.current || used || saved || elapsed > 60) return
        clock.markFinished()
        try { localStorage.removeItem(key) } catch { /* rien à effacer */ }
        void api.session(proposal.id, 'drop', true).then(() => dispatch({ type: 'openProposal', proposal: null })).catch(() => {})
      }, 0)
    }
  // Au départ de l'écran seulement.
  }, [])

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return
    setPreparing(true); setError('')
    try { await photos.choose(await prepareImage(file)) } catch { setError('Cette image n’a pas pu être ouverte. Essaie une autre photo.') } finally { setPreparing(false) }
  }
  const go = (phase: Phase) => { haptics.impact('light'); change({ phase }) }
  const finish = async () => {
    if (saving) return
    if (!draft.answers.some((answer) => answer.trim())) { setError('Écris au moins un petit quelque chose.'); document.getElementById('film-answer-0')?.focus(); return }
    setSaving(true); setError('')
    try {
      const response = await api.complete({ proposalId: proposal.id, film: { title: draft.title, answers: draft.answers, ...(draft.guess.trim() ? { guess: draft.guess } : {}) }, ...(draft.shared && social ? { shared: true } : {}), ...(photos.photo ? { photo: photos.photo } : {}) })
      leave.current.saved = true
      clock.markFinished(); await photos.clear()
      try { localStorage.removeItem(key) } catch { /* déjà enregistré */ }
      dispatch({ type: 'stats', stats: response.stats }); dispatch({ type: 'openProposal', proposal: null })
      dispatch({ type: 'done', done: { response, previousStats: state.me.stats, photoPending: false } }); dispatch({ type: 'newFlow' })
      reset([{ name: 'home' }, { name: 'done' }])
    } catch (reason) { setError((reason as Error).message); setSaving(false) }
  }

  const steps = filmSteps(task)
  const list = steps.length > 0 && <ol className="film-steps">{steps.map((step) => <li key={step.text}><span>{step.text}</span>{step.minutes && <small>{step.minutes} min</small>}</li>)}</ol>
  const about = task.about && <div className="film-field"><label htmlFor="film-title">{task.about.label}</label><input id="film-title" className="film-input" autoComplete="off" maxLength={MAX_FILM_TITLE} placeholder={task.about.hint} value={draft.title} onChange={(event) => change({ title: event.target.value })} /></div>
  const later = <button type="button" className="scroll-text-button" disabled={saving || clock.busy} onClick={async () => { if (!touched || await clock.pause()) reset([{ name: 'home' }]) }}>Garder pour plus tard</button>

  return <ActivityStage passion="cinema" clock={<ActivityClock clock={clock} />}><div className="film-session">
    {draft.phase === 'prepare' && <>
      <h2>{task.title}</h2><p className="film-lead">{task.what}</p>{list}
      {task.id === 'film-30-un-court-documentaire' && <div className="film-field" role="group" aria-label="Un sujet qui te tente ?"><p style={{ fontWeight: 750 }}>Un sujet qui te tente&nbsp;?</p><div className="film-topics">{TOPICS.map(([name, Icon]) => <button key={name} type="button" aria-pressed={draft.title === name} onClick={() => { haptics.selection(); change({ title: name }) }}><Icon size={18} aria-hidden="true" />{name}</button>)}</div></div>}
      {about}
      {task.guess && <div className="film-field"><label htmlFor="film-guess">{task.guess}</label><textarea id="film-guess" className="film-input" maxLength={300} placeholder="Ils vont se disputer" value={draft.guess} onChange={(event) => change({ guess: event.target.value })} /></div>}
      <Button className="film-main" disabled={!draft.title.trim()} onClick={() => go('watch')}>{task.id === 'film-5-une-musique-de-film' ? 'Je vais écouter' : 'Je vais regarder'}<ArrowUpRight size={22} /></Button>
    </>}
    {draft.phase === 'watch' && <>
      <h2>{draft.title}</h2><p className="film-lead">{task.watch}</p>
      <div className="film-wait"><MinutonFigure pose="wait" size={150} animated={false} /></div>
      <div className="film-tip"><PencilLine size={22} aria-hidden="true" /><p><b>Au retour, tu répondras à ça</b>{sentence(task.ask)}</p></div>
      <Button className="film-main" onClick={() => go('answer')}>{task.id === 'film-5-une-musique-de-film' ? 'J’ai fini d’écouter' : 'J’ai fini de regarder'}</Button>
      <p className="film-note">Tu peux quitter l’app : ton temps continue.</p>
    </>}
    {draft.phase === 'answer' && <>
      <h2>{task.title}</h2>{!task.watch && <p className="film-lead">{task.what}</p>}{!task.watch && list}
      {!task.watch && about}
      {draft.guess && <div className="film-tip"><PencilLine size={22} aria-hidden="true" /><p><b>Ton pari</b>{draft.guess}</p></div>}
      <fieldset className="film-field"><legend className="film-ask">{task.ask}</legend><p className="film-example"><b>Exemple</b> {task.example}</p>
        {typeof task.fields === 'number' && task.fields === 1
          ? <textarea id="film-answer-0" aria-label={task.ask} className="film-input" maxLength={MAX_FILM_ANSWER} placeholder="Une phrase suffit" value={draft.answers[0] ?? ''} disabled={saving} onChange={(event) => change({ answers: [event.target.value] })} />
          : <div className="film-boxes" data-words={typeof task.fields === 'number' && task.id !== 'film-30-un-court-documentaire' ? true : undefined}>{draft.answers.map((answer, index) => {
              const label = typeof task.fields === 'number' ? `${task.id === 'film-30-un-court-documentaire' ? 'Info' : 'Mot'} ${index + 1}` : task.fields[index]!
              return <label key={label}>{label}<input id={`film-answer-${index}`} className="film-input" autoComplete="off" maxLength={MAX_FILM_ANSWER} value={answer} disabled={saving} onChange={(event) => change({ answers: draft.answers.map((old, i) => (i === index ? event.target.value : old)) })} /></label>
            })}</div>}
      </fieldset>
      {task.photo && <label className="film-photo">{photos.preview && <img src={photos.preview} alt="Aperçu de ta photo" />}<span>{preparing ? <LoaderCircle size={20} className="animate-spin" /> : <Camera size={20} aria-hidden="true" />}{photos.preview ? 'Changer la photo' : 'Ajouter une photo (facultatif)'}</span><input type="file" accept="image/*" disabled={saving || preparing} onChange={(event) => { void pickPhoto(event.target.files?.[0]); event.target.value = '' }} /></label>}
      {social && <SharePicker shared={draft.shared} note={social.note} disabled={saving} onChange={(shared) => { setError(''); change({ shared }) }} />}
      {(error || photos.error) && <p role="alert" className="film-error">{error || photos.error}</p>}
      <Button className="film-main" disabled={saving || preparing || photos.restoring} onClick={() => void finish()}>{saving ? <LoaderCircle className="animate-spin" /> : <Check />}{saving ? 'Enregistrement…' : 'J’ai terminé'}</Button>
    </>}
    {later}
  </div></ActivityStage>
}
