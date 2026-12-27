/** Les résultats d'une réponse, et le choix de la montrer ou non aux autres joueurs. */
import { useEffect, useState } from 'react'
import { Check, Lock, Users } from 'lucide-react'
import { filmSocial, type CompletionDTO, type FilmEcho as Echo, type FilmPostOption } from '@scroll-up/shared'
import { api } from '../api/client.ts'
import { useAppState } from '../state/AppState.tsx'
import { haptics } from '../telegram/webApp.ts'
import './Film.css'

export function FilmBars({ options, total, mine, answer }: { options: readonly (FilmPostOption & { count: number })[]; total: number; mine?: string; answer?: string }) {
  return <ul className="film-bars">{options.map(({ id, label, count }) => { const percent = total ? Math.round((count / total) * 100) : 0; return <li key={id} data-mine={mine === id || undefined} data-good={answer === id || undefined}><i style={{ width: `${percent}%` }} /><span>{(answer === undefined ? mine === id : answer === id) && <Check size={17} aria-hidden="true" />}{label}{mine === id && <em>, ta réponse</em>}</span><b>{percent}&nbsp;%</b></li> })}</ul>
}

export function SharePicker({ shared, note, disabled, onChange }: { shared: boolean; note: string; disabled?: boolean; onChange: (shared: boolean) => void }) {
  return <div className="film-share" role="group" aria-label="Qui voit ta réponse ?"><strong>Qui voit ta réponse&nbsp;?</strong><div><button type="button" aria-pressed={!shared} disabled={disabled} onClick={() => { haptics.selection(); onChange(false) }}><Lock size={17} aria-hidden="true" />Juste moi</button><button type="button" aria-pressed={shared} disabled={disabled} onClick={() => { haptics.selection(); onChange(true) }}><Users size={18} aria-hidden="true" />Les joueurs</button></div><p>{shared ? `${note} Ton nom reste caché.` : 'Elle reste dans ton carnet.'}</p></div>
}

/** Dans un ticket ouvert : qui le voit, et ce que les autres ont répondu. */
export function FilmEcho({ item }: { item: CompletionDTO }) {
  const { state } = useAppState(), social = filmSocial(item.activityId)
  const [shared, setShared] = useState(Boolean(item.shared)), [echo, setEcho] = useState<Echo>(), [busy, setBusy] = useState(false), [error, setError] = useState('')
  useEffect(() => { let alive = true; if (shared) api.filmEchoes().then(({ items }) => { if (alive) setEcho(items.find((row) => row.completionId === item.id)) }).catch(() => {}); return () => { alive = false } }, [item.id, shared])
  if (!social || (!state.me.canShare && !shared)) return null
  const change = async (value: boolean) => {
    if (busy || value === shared) return
    setBusy(true); setError('')
    try { await api.shareFilm(item.id, value); setShared(value); item.shared = value } catch (reason) { setError((reason as Error).message) } finally { setBusy(false) }
  }
  return <section className="film-echo">
    <SharePicker shared={shared} note={social.note} disabled={busy} onChange={(value) => void change(value)} />
    {error && <p role="alert" className="film-error">{error}</p>}
    {shared && echo && (echo.hidden ? <p className="film-note">Cette réponse a été signalée. Elle est cachée aux autres pour l’instant.</p> : echo.total > 0 ? <><h3>{echo.total === 1 ? 'Un joueur a réagi' : `${echo.total} joueurs ont réagi`}</h3><FilmBars options={echo.options} total={echo.total} answer={echo.answer} /></> : <p className="film-note">Pas encore de réaction. Reviens un peu plus tard.</p>)}
  </section>
}
