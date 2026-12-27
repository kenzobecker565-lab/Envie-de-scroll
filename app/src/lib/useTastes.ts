/** Les goûts de dessin, chargés une fois et partagés entre l'accueil et le fil de personnages. */
import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { dayOf, type TasteSignal, type TasteState } from '@scroll-up/shared'
import { api } from '../api/client.ts'

let state: TasteState | undefined
let owner: string | undefined
let loading: Promise<void> | undefined
let waiting: { item: string; signal: TasteSignal }[] = []
let timer: number | undefined
const listeners = new Set<() => void>()
const set = (next: TasteState | undefined) => { state = next; listeners.forEach((listener) => listener()) }

/** Les gestes partent par paquets ; en cas d'échec, ils repartent au paquet suivant. */
export function flushTastes(): void {
  window.clearTimeout(timer)
  if (!waiting.length) return
  const batch = waiting.splice(0, 50)
  void api.tasteSignals(batch).catch(() => { waiting = [...batch, ...waiting].slice(-50) })
}

export function useTastes(userId: string) {
  const tastes = useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener) }, () => state)
  useEffect(() => {
    if (owner !== userId) { owner = userId; waiting = []; loading = undefined; set(undefined) }
    loading ??= api.tastes().then(set).catch(() => { loading = undefined; set({ picks: [], log: [] }) })
  }, [userId])
  const signal = useCallback((item: string, kind: TasteSignal) => {
    if (state) set({ ...state, log: [...state.log, [item, kind, dayOf(new Date())]] })
    waiting.push({ item, signal: kind })
    window.clearTimeout(timer)
    if (waiting.length >= 8) flushTastes()
    else timer = window.setTimeout(flushTastes, 2_500)
  }, [])
  const pick = useCallback(async (picks: string[]) => { flushTastes(); set({ picks, log: state?.log ?? [] }); await api.setTastes(picks) }, [])
  return { tastes: owner === userId ? tastes : undefined, signal, pick }
}

/** À appeler après un dessin terminé ou un compte effacé : on relit tout. */
export function forgetTastes(): void { owner = undefined; loading = undefined; waiting = []; set(undefined) }
