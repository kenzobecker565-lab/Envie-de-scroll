/** Une idée film s'ouvre d'un seul toucher, sans fiche intermédiaire. */
import { useRef, useState } from 'react'
import type { Activity, PassionId } from '@scroll-up/shared'
import { api, track } from '../api/client.ts'
import { useAppState, useNavigation } from '../state/AppState.tsx'
import { haptics } from '../telegram/webApp.ts'

export function useFilmStart() {
  const { state, dispatch } = useAppState(), { push } = useNavigation()
  const [starting, setStarting] = useState<string>(), [error, setError] = useState('')
  const lock = useRef(false)
  const start = async (activity: Activity, fixedPassion?: PassionId) => {
    if (lock.current) return
    lock.current = true; setStarting(activity.id); setError(''); haptics.impact('light')
    try {
      if (!state.me.user.passions.includes('cinema')) dispatch({ type: 'user', user: (await api.updatePassions([...state.me.user.passions, 'cinema'])).user })
      const { proposal, serverTime } = await api.propose({ passion: 'cinema', duration: activity.duration, step: activity.id, external: false })
      track('time', { duration: activity.duration })
      dispatch({ type: 'flow', flow: { passion: 'cinema', duration: activity.duration, fixedStep: activity.id, selectedActivity: activity.id, proposal, external: false, scrollFlow: true, clockOffset: Date.parse(serverTime) - Date.now(), ...(fixedPassion ? { fixedPassion } : {}) } })
      dispatch({ type: 'openProposal', proposal })
      push({ name: 'creativeSession' })
    } catch (reason) { setError((reason as Error).message) } finally { lock.current = false; setStarting(undefined) }
  }
  return { start, starting, error }
}
