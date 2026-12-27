import { BookOpen, Clapperboard, Music, type LucideIcon } from 'lucide-react'
import type { PassionId } from '@scroll-up/shared'

const cells: Partial<Record<PassionId, number>> = {dessin:0,piano:1,ecriture:2,sport:3,logique:4,francais:5}
const other: Partial<Record<PassionId, LucideIcon>> = {cinema:Clapperboard,musique:Music,rythme:Music}

/** Compact object illustrations shared by the idea cards and activity objectives. */
export function ScrollPassionIcon({passion}:{passion:PassionId}) {
 const cell=cells[passion]
 const Fallback=other[passion]??BookOpen
 return <span className="scroll-passion-icon" data-passion={passion} aria-hidden="true">{cell!==undefined?<span className="scroll-passion-icon-art" style={{backgroundPosition:`${cell%3*50}% ${Math.floor(cell/3)*100}%`}}/>:<Fallback size={32}/>}</span>
}
