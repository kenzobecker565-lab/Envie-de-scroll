import { UniverseArt } from '../components/UniverseArt'
import { getCharacter } from '@scroll-up/shared'
import '../screens/CharacterFeed.css'

export function CharacterTile({ character, className = '' }: { character: string; className?: string }) {
  const item=getCharacter(character)
  return item ? <div className={`character-tile ${className}`} aria-hidden="true"><UniverseArt id={item.universe}/></div> : null
}
