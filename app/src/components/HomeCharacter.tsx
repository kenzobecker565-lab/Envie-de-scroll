/** L'idée du moment sur l'accueil : un toucher, et la feuille s'ouvre. */
import { useMemo, type CSSProperties } from 'react'
import { ChevronRight, LoaderCircle, PencilLine } from 'lucide-react'
import { originOf, recommendCharacters } from '@scroll-up/shared'
import { readCharacterDuration, useCharacterStart } from '../lib/useCharacterStart.ts'
import { useTastes } from '../lib/useTastes.ts'
import { readableOn } from '../lib/readableOn.ts'
import { useAppState, useNavigation } from '../state/AppState.tsx'
import '../screens/CharacterFeed.css'

export function HomeCharacter() {
  const { state } = useAppState(), { push } = useNavigation()
  const { tastes } = useTastes(state.me.user.id), { start, starting, error } = useCharacterStart()
  const card = useMemo(() => tastes && recommendCharacters({ picks: tastes.picks, log: tastes.log, count: 1 })[0]?.item.character, [tastes])
  if (!card) return null
  const duration = readCharacterDuration()
  return <section aria-label="Une idée de dessin">
    <button type="button" className="home-character" disabled={starting !== undefined} style={{ '--c': card.colors[0], '--a': card.colors[1], '--on': readableOn(card.colors[0]) } as CSSProperties} onClick={() => void start(card.id, duration)}>
      <span><small>Dessine en {duration} min</small><strong>{card.name}</strong>{originOf(card) !== card.name && <small>{originOf(card)}</small>}</span>
      <i aria-hidden="true">{starting ? <LoaderCircle size={22} className="animate-spin"/> : <PencilLine size={22}/>}</i>
    </button>
    {error && <p className="character-error" role="alert">{error}</p>}
    <button type="button" className="home-character-more" onClick={() => push({ name: 'characters' })}>Voir d’autres personnages<ChevronRight size={18} aria-hidden="true"/></button>
  </section>
}
