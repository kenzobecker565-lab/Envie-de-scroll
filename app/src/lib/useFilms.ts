/** L'étagère de films (aimés, vus, écartés, à voir), chargée une fois et partagée entre les écrans. */
import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { markFilm, type FilmMark, type FilmShelf } from '@scroll-up/shared'
import { api } from '../api/client.ts'

interface FilmState { shelf: FilmShelf; titles: string[]; failed?: boolean }
let state: FilmState | undefined
let owner: string | undefined
let loading: Promise<void> | undefined
const listeners = new Set<() => void>()
const set = (next: FilmState | undefined) => { state = next; listeners.forEach((listener) => listener()) }

export function useFilms(userId: string) {
  const films = useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener) }, () => state)
  useEffect(() => {
    if (owner !== userId) { owner = userId; loading = undefined; set(undefined) }
    // Sans réseau, on propose quand même : seulement sans connaître la personne.
    loading ??= api.films().then(set).catch(() => { loading = undefined; set({ shelf: [], titles: [], failed: true }) })
  }, [userId])
  /** La marque se voit tout de suite ; si l'envoi échoue, elle est retirée. */
  const mark = useCallback(async (film: string, value: FilmMark | null) => {
    const before = state?.shelf.find(([id]) => id === film)?.[1] ?? null
    if (state) set({ ...state, shelf: markFilm(state.shelf, film, value) })
    try { await api.markFilms([{ film, mark: value }]) } catch (error) { if (state) set({ ...state, shelf: markFilm(state.shelf, film, before) }); throw error }
  }, [])
  return { films: owner === userId ? films : undefined, mark }
}

/** Après un film noté ou un compte effacé : on relit tout. */
export function forgetFilms(): void { owner = undefined; loading = undefined; set(undefined) }
