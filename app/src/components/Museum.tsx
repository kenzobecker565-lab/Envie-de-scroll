import { useRef, useState } from 'react'
import { ACTIVE_PASSION_IDS, getPassion, type CompletionDTO, type PassionId } from '@scroll-up/shared'
import { creationTitle, hasCreation } from '../lib/gallery.ts'
import { ActionIcon } from './ActionIcon.tsx'
import { GalleryWorkPreview } from './LivingGallery.tsx'
import './Museum.css'

const rooms = ['dessin','ecriture','cinema','piano','sport','logique','francais'] as const
const labels = ['création','texte','ticket','morceau','séance','défi','texte']
const colors = ['#ffe47a','#dec2ff','#ffb9ab','#cedaff','#ffd49b','#c4e7df','#f6cde9']
const countLabel = (n:number, label:string, more:boolean) =>
  n + (more ? '+' : '') + ' ' + label + (n === 1 && !more ? '' : 's')

type Props = {
  items: CompletionDTO[]
  pinned: CompletionDTO[]
  more: boolean
  loading: boolean
  onPassion: (id:PassionId)=>void
  onOpen: (item:CompletionDTO)=>void
  onExhibition: ()=>void
  onArchive: ()=>void
  onStart: ()=>void
}

export function Museum({items,pinned,more,loading,onPassion,onOpen,onExhibition,onArchive,onStart}:Props) {
  const [all,setAll] = useState(false)
  const [slide,setSlide] = useState(0)
  const touch = useRef<number | null>(null)
  const works = items.filter(hasCreation)
  const featured = pinned.length ? pinned : works.slice(0,4)
  const index = slide < featured.length ? slide : 0
  const current = featured[index]
  const ids = rooms.filter(id=>ACTIVE_PASSION_IDS.some(active=>active===id))
  const pending = loading && !items.length
  return <section className="museum" aria-label="Ma galerie">
    <div className="museum-hall">
      <h1>Ma galerie</h1>
      <span className="museum-count">{pending ? '…' : countLabel(works.length,'création',more)}</span>
      <div className="museum-display" onTouchStart={e=>{touch.current=e.touches[0]?.clientX??null}}
        onTouchCancel={()=>{touch.current=null}}
        onTouchEnd={e=>{
          const delta=(e.changedTouches[0]?.clientX??0)-(touch.current??0)
          if(touch.current!==null && Math.abs(delta)>40 && featured.length>1)
            setSlide((index+(delta<0?1:-1)+featured.length)%featured.length)
          touch.current=null
        }}>
        <button type="button" className="museum-frame" disabled={pending}
          aria-label={current ? 'Ouvrir '+creationTitle(current) : 'Créer ma première œuvre'}
          onClick={()=>current ? onOpen(current) : onStart()}>
          {current ? <GalleryWorkPreview key={current.id} item={current}/> : <i className="museum-art" style={{backgroundPosition:'50% 100%'}}/>}
        </button>
        <strong aria-live="polite">{current ? creationTitle(current) : pending ? '…' : 'À toi de créer !'}</strong>
        <div className="museum-dots">{featured.length>1 && featured.map((item,n)=>
          <button type="button" key={item.id} aria-label={'Exposer '+creationTitle(item)} aria-pressed={n===index} onClick={()=>setSlide(n)}/>)}</div>
      </div>
      <img src="/art/museum-guide.webp?v=2" alt="" className="museum-guide"/>
    </div>
    <div className="museum-rooms">
      <h2>Mes univers</h2>
      {ids.slice(0,all?ids.length:3).map(id=>{
        const n = rooms.indexOf(id)
        const count = works.filter(item=>item.passion===id).length
        return <button className="museum-room" key={id} type="button" onClick={()=>onPassion(id)} style={{backgroundColor:colors[n]}}>
          <span><strong>{getPassion(id).label}</strong>
          <small>{pending?'…':more&&!count?'Explorer':countLabel(count,labels[n]!,more)}</small></span>
          <i className="museum-art" aria-hidden="true" style={{backgroundPosition:(n%3)*50+'% '+Math.floor(n/3)*50+'%'}}/>
        </button>
      })}
      <button className="museum-more" type="button" aria-expanded={all} onClick={()=>setAll(!all)}>{all?'Voir moins':'Voir les '+ids.length+' passions'} ›</button>
      <div className="museum-tools">
        <button type="button" onClick={onExhibition}><ActionIcon name="gallery"/>Mon exposition</button>
        <button type="button" onClick={onArchive}><ActionIcon name="book"/>Mes archives</button>
      </div>
    </div>
  </section>
}
