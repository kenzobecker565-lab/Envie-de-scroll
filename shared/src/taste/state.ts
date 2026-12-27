/** Ce qu'on garde des goûts d'une personne, en JSON dans son compte. */
import { isTasteSignal, type TasteEntry } from './engine.ts'
import { getCharacter } from './characters.ts'
import { isUniverseId } from './drawing.ts'
import { parseShelf, type FilmShelf } from './films.ts'

export interface TasteState { picks: string[]; log: TasteEntry[] }
const MAX_LOG = 400
export const MAX_PICKS = 12

export function parseTastes(value: string | null | undefined): TasteState {
  try {
    const raw = JSON.parse(value || '{}')?.dessin ?? {}
    return { picks: Array.isArray(raw.picks) ? raw.picks.filter(isUniverseId).slice(0, MAX_PICKS) : [], log: Array.isArray(raw.log) ? raw.log.filter(isTasteEntry).slice(-MAX_LOG) : [] }
  } catch {
    return { picks: [], log: [] }
  }
}
/** `previous` : ce qui est déjà gardé. Les goûts des autres passions n'y bougent pas. */
export const serializeTastes = ({ picks, log }: TasteState, previous?: string | null): string => JSON.stringify({ ...readRaw(previous), dessin: { picks, log: log.slice(-MAX_LOG) } })

const readRaw = (value: string | null | undefined): Record<string, unknown> => { try { const raw: unknown = JSON.parse(value || '{}'); return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {} } catch { return {} } }
export const readShelf = (value: string | null | undefined): FilmShelf => parseShelf(readRaw(value).films)
export const writeShelf = (shelf: FilmShelf, previous?: string | null): string => JSON.stringify({ ...readRaw(previous), films: shelf })

export function isTasteEntry(value: unknown): value is TasteEntry {
  return Array.isArray(value) && value.length === 3 && typeof value[0] === 'string' && getCharacter(value[0]) !== undefined && isTasteSignal(value[1]) && Number.isInteger(value[2])
}
