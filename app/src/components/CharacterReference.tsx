/** Un modèle à regarder : une recherche d'images, filtrée, hors de l'app. */
import { ImageIcon } from 'lucide-react'
import { getCharacter, getUniverse } from '@scroll-up/shared'
import { openExternal } from '../telegram/webApp.ts'

export function CharacterReference({ character, className }: { character: string; className?: string }) {
  const found = getCharacter(character)
  if (!found) return null
  const words = `${found.name} ${getUniverse(found.universe).name}`
  return <button type="button" className={className ?? 'character-reference'} onClick={() => openExternal(`https://www.google.com/search?tbm=isch&safe=active&q=${encodeURIComponent(words)}`)}><ImageIcon size={18} aria-hidden="true"/>Voir un modèle</button>
}
