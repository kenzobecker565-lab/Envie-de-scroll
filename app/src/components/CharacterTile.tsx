/** La vignette d'un personnage : ses deux couleurs, et Minuton qui le dessine. */
import type { CSSProperties } from 'react'
import { getCharacter } from '@scroll-up/shared'
import { MinutonFigure } from './Mascot.tsx'
import '../screens/CharacterFeed.css'

export function CharacterTile({ character, className = '' }: { character: string; className?: string }) {
  const [color, accent] = getCharacter(character)!.colors
  return <span className={`character-tile ${className}`} aria-hidden="true" style={{ '--c': color, '--a': accent } as CSSProperties}><MinutonFigure pose="draw" size={62} animated={false}/></span>
}
