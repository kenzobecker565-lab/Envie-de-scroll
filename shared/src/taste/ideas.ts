/** Les « 3 idées pour toi » : les exercices de l'app, et des personnages choisis selon les goûts. */
import { getActivity } from '../activities.ts'
import { scrollSuggestions } from '../scrollFlow.ts'
import type { Activity, Duration, PassionId } from '../types.ts'
import { characterActivityId, parseCharacterActivity, recommendCharacters } from './drawing.ts'
import type { TasteState } from './state.ts'

export interface IdeaOptions { passions: readonly PassionId[]; duration: Duration; tried?: readonly string[]; recent?: readonly string[]; tastes?: TasteState; random?: () => number }

/**
 * Quand le dessin a plusieurs places, une seule reste un exercice ; les autres
 * deviennent des personnages. Quand il n'en a qu'une, c'est un personnage deux
 * fois sur trois.
 */
export function ideasFor({ passions, duration, tried = [], recent = [], tastes = { picks: [], log: [] }, random = Math.random }: IdeaOptions): Activity[] {
  const ideas = scrollSuggestions(passions, duration, tried, recent, random)
  const places = ideas.flatMap((idea, index) => (idea.passion === 'dessin' ? [index] : []))
  // Le premier exercice est le moins vu : c'est lui qu'on garde.
  const swapped = places.length > 1 ? places.slice(1) : places.length === 1 && random() < 2 / 3 ? places : []
  if (!swapped.length) return ideas
  const shown = recent.flatMap((id) => parseCharacterActivity(id)?.character.id ?? [])
  const characters = recommendCharacters({ ...tastes, shown, count: swapped.length, random })
  return ideas.map((idea, index) => {
    const pick = characters[swapped.indexOf(index)]
    return (pick && swapped.includes(index) && getActivity(characterActivityId(pick.item.id, duration))) || idea
  })
}
