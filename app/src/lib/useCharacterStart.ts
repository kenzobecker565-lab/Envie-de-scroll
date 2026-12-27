/** Un seul geste entre l'idée et la feuille : la séance s'ouvre tout de suite. */
import { useRef, useState } from 'react'
import { characterActivityId, type Duration } from '@scroll-up/shared'
import { api, track } from '../api/client.ts'
import { useAppState, useNavigation } from '../state/AppState.tsx'
import { haptics } from '../telegram/webApp.ts'
import { flushTastes, useTastes } from './useTastes.ts'

const KEY = 'scroll-up:duree-personnage'
export function readCharacterDuration(): Duration {
  try { const value = Number(localStorage.getItem(KEY)); return value === 15 || value === 30 ? value : 5 } catch { return 5 }
}
export function saveCharacterDuration(duration: Duration): void { try { localStorage.setItem(KEY, String(duration)) } catch { /* préférence facultative */ } }

export function useCharacterStart() {
  const { state, dispatch } = useAppState(), { push } = useNavigation()
  const [starting, setStarting] = useState<string>(), [error, setError] = useState('')
  const { signal } = useTastes(state.me.user.id)
  const lock = useRef(false)
  const start = async (character: string, duration: Duration) => {
    if (lock.current) return
    lock.current = true; setStarting(character); setError(''); haptics.impact('medium')
    try {
      if (!state.me.user.passions.includes('dessin')) dispatch({ type: 'user', user: (await api.updatePassions([...state.me.user.passions, 'dessin'])).user })
      const step = characterActivityId(character, duration)
      const { proposal, serverTime } = await api.propose({ passion: 'dessin', duration, step, external: false })
      track('time', { duration })
      signal(character, 'start')
      flushTastes()
      dispatch({ type: 'newFlow', flow: { passion: 'dessin', duration, fixedStep: step, selectedActivity: step, proposal, external: false, scrollFlow: true, clockOffset: Date.parse(serverTime) - Date.now() } })
      dispatch({ type: 'openProposal', proposal })
      push({ name: 'creativeSession' })
    } catch (reason) { setError((reason as Error).message) } finally { lock.current = false; setStarting(undefined) }
  }
  return { start, starting, error }
}
