import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useReducedMotion } from 'motion/react'
import { useNavigation } from '../state/AppState.tsx'
import './FlightJourney.css'

type Journey = { source: DOMRect; navigate: () => void }
const FlightContext = createContext<{ flying: boolean; launch: (source: HTMLElement, navigate: () => void) => void }>({flying:false,launch:(_,navigate)=>navigate()})
export const useFlightJourney = () => useContext(FlightContext)

/** A single plane travels in viewport coordinates, independent of the two screen lifetimes. */
export function FlightJourneyProvider({children}:{children:ReactNode}) {
 const reduced = useReducedMotion(), {route} = useNavigation()
 const [journey,setJourney] = useState<Journey|null>(null)
 const active = useRef(false)
 const enteredDestination=useRef(false)
 const launch=useCallback((source:HTMLElement,navigate:()=>void)=>{
  if(active.current)return
  if(reduced||window.matchMedia('(prefers-reduced-motion: reduce)').matches||!source.animate){navigate();return}
  active.current=true;enteredDestination.current=false;setJourney({source:source.getBoundingClientRect(),navigate})
 },[reduced])
 const finish=useCallback(()=>{active.current=false;setJourney(null)},[])
 useEffect(()=>{if(!journey)return;if(route.name==='signal')enteredDestination.current=true;else if(route.name!=='home'||enteredDestination.current)finish()},[journey,route.name,finish])
 return <FlightContext.Provider value={{flying:!!journey,launch}}>{children}{journey&&createPortal(<FlightOverlay journey={journey} finish={finish}/>,document.body)}</FlightContext.Provider>
}

/** Plane proportions are identical at departure, in flight and on the landing screen. */
export function FlightCraft({className=''}:{className?:string}) {
 return <div className={`journey-craft-art ${className}`} aria-hidden="true">
  <svg className="journey-ribbon" viewBox="0 0 400 280" preserveAspectRatio="none">
   <path d="M-400 319 C-120 36 -20 318 169 169 C-12 345 -165 120 -400 390Z" fill="currentColor"/>
   <path d="M-400 319 C-120 36 -20 318 169 169" fill="none" stroke="#f8c451" strokeWidth="3"/>
  </svg>
  <img className="journey-plane" src="/art/minuton-cockpit-sun.webp" alt="" draggable={false}/>
 </div>
}

function FlightOverlay({journey,finish}:{journey:Journey;finish:()=>void}) {
 const craft=useRef<HTMLDivElement>(null),overlay=useRef<HTMLDivElement>(null)
 const navigateRef=useRef(false)
 useEffect(()=>{
  const element=craft.current,layer=overlay.current
  if(!element||!layer)return
  let cancelled=false, animation:Animation|undefined
  const animations:Animation[]=[]
  const timers=new Set<ReturnType<typeof setTimeout>>()
  const delay=(ms:number)=>new Promise<void>(resolve=>{const timer=setTimeout(()=>{timers.delete(timer);resolve()},ms);timers.add(timer)})
  const animate=async(frames:Keyframe[],duration:number)=>{
   animation=element.animate(frames,{duration,easing:'linear',fill:'forwards'});animations.push(animation)
   try{await animation.finished}catch{/* Unmount cancels the flight. */}
  }
  const bounds=layer.getBoundingClientRect(),s=journey.source
  const cx=bounds.width/2,cy=bounds.height*.42
  const fromX=s.left-bounds.left,fromY=s.top-bounds.top,w=s.width,h=s.height
  const position=(x:number,y:number,scale:number,rotate:number,scaleY=scale)=>`translate3d(${x}px,${y}px,0) scale(${scale},${scaleY}) rotate(${rotate}deg)`
  const stage=(x:number,y:number,scale:number,rotate:number)=>position(x-w*scale/2,y-h*scale/2,scale,rotate)
  const run=async()=>{
   const closeUp=stage(cx-w*.17,cy+h*.20,1.85,4)
   const climb=stage(cx+bounds.width*.17,cy-bounds.height*.15,.54,-6)
   await animate([
    {transform:position(fromX,fromY,1,0),easing:'cubic-bezier(.2,.65,.3,1)'},
    {transform:closeUp}
   ],185)
   if(cancelled)return
   if(!navigateRef.current){navigateRef.current=true;journey.navigate()}
   await animate([
    {transform:closeUp,easing:'cubic-bezier(.35,.05,.22,1)'},
    {transform:climb}
   ],305)
   if(cancelled)return
   let target=document.querySelector<HTMLElement>('[data-flight-landing]')
   for(let i=0;!target&&i<8;i++){await delay(35);if(cancelled)return;target=document.querySelector<HTMLElement>('[data-flight-landing]')}
   if(!target){finish();return}
   const t=target.getBoundingClientRect(),scale=t.width/w
   const end=position(t.left-bounds.left,t.top-bounds.top,scale,0,t.height/h)
   layer.dataset.landing='true'
   await animate([{transform:climb,easing:'cubic-bezier(.2,.65,.3,1)'},{transform:end}],210)
   if(!cancelled)finish()
  }
  void run()
  return()=>{cancelled=true;animation?.cancel();animations.forEach(a=>a.cancel());timers.forEach(clearTimeout)}
 },[journey,finish])
 return <div ref={overlay} className="journey-overlay" aria-hidden="true">
  <div className="journey-world">
   <svg className="journey-wave" viewBox="0 0 400 800" preserveAspectRatio="none">
    <path d="M-10 550 C95 365 265 525 410 140 V1700 H-10Z" fill="#fffaf3" stroke="#f8c451" strokeWidth="5"/>
   </svg>
  </div>
  <div className="journey-flying-object" ref={craft} style={{width:journey.source.width,height:journey.source.height,transform:`translate3d(${journey.source.left-Math.max(0,(window.innerWidth-480)/2)}px,${journey.source.top}px,0)`}}><FlightCraft/></div>
 </div>
}
