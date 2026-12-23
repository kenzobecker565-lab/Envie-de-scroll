import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useReducedMotion } from 'motion/react'
import { MinutonFigure } from './Mascot.tsx'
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
 return <div className={`journey-craft-art ${className}`} aria-hidden="true"><img className="journey-plane" src="/art/home-takeoff.webp" alt="" draggable={false}/><span className="journey-pilot"><MinutonFigure pose="cheer" size={138} animated={false}/></span></div>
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
  const position=(x:number,y:number,scale:number,rotate:number)=>`translate3d(${x}px,${y}px,0) scale(${scale}) rotate(${rotate}deg)`
  const stage=(x:number,y:number,scale:number,rotate:number)=>position(x-w*scale/2,y-h*scale/2,scale,rotate)
  const run=async()=>{
   // First pull back, then bank sharply upward into the cloud corridor.
   const start=position(fromX,fromY,1,0)
   await animate([{transform:start,offset:0},{transform:position(fromX-10,fromY+10,.96,-5),offset:.18,easing:'cubic-bezier(.3,0,.4,1)'},{transform:stage(cx+bounds.width*.38,cy-bounds.height*.20,.68,-32),offset:.64,easing:'ease-in-out'},{transform:stage(cx+bounds.width*.12,cy-bounds.height*.10,.48,-18),offset:1}],590)
   if(cancelled)return
   if(!navigateRef.current){navigateRef.current=true;journey.navigate()}
   // Keep the plane moving while the destination mounts behind the full-screen scene.
   const last=stage(cx+bounds.width*.12,cy-bounds.height*.10,.48,-18)
   await animate([{transform:last,offset:0},{transform:stage(cx-bounds.width*.22,cy+bounds.height*.05,.70,24),offset:.55,easing:'ease-out'},{transform:stage(cx-bounds.width*.10,cy+bounds.height*.14,.83,9),offset:1}],300)
   if(cancelled)return
   let target=document.querySelector<HTMLElement>('[data-flight-landing]')
   for(let i=0;!target&&i<8;i++){await delay(35);if(cancelled)return;target=document.querySelector<HTMLElement>('[data-flight-landing]')}
   if(!target){finish();return}
   const t=target.getBoundingClientRect(),scale=t.width/w
   const end=position(t.left-bounds.left,t.top-bounds.top,scale,0)
   layer.dataset.landing='true'
   await animate([{transform:stage(cx-bounds.width*.10,cy+bounds.height*.14,.83,9),offset:0,easing:'cubic-bezier(.16,.7,.25,1)'},{transform:position(t.left-bounds.left,t.top-bounds.top-7,scale*1.025,-3),offset:.8},{transform:end,offset:1}],440)
   if(!cancelled)finish()
  }
  void run()
  return()=>{cancelled=true;animation?.cancel();animations.forEach(a=>a.cancel());timers.forEach(clearTimeout)}
 },[journey,finish])
 return <div ref={overlay} className="journey-overlay" aria-hidden="true">
  <div className="journey-world"><div className="journey-horizon"/><div className="journey-sun"/><div className="journey-clouds journey-clouds-far"/><div className="journey-clouds journey-clouds-near"/><svg className="journey-orbit" viewBox="0 0 400 800" preserveAspectRatio="none" aria-hidden="true"><path d="M -60 660 C 32 590 280 450 344 280 C 412 91 122 163 75 331 C 38 462 176 485 220 395" pathLength="1"/><path className="journey-orbit-core" d="M -60 660 C 32 590 280 450 344 280 C 412 91 122 163 75 331 C 38 462 176 485 220 395" pathLength="1"/></svg><div className="journey-speed"><i/><i/><i/><i/><i/></div><div className="journey-glints"><i/><i/><i/><i/><i/><i/></div></div>
  <div className="journey-flying-object" ref={craft} style={{width:journey.source.width,height:journey.source.height,transform:`translate3d(${journey.source.left-Math.max(0,(window.innerWidth-480)/2)}px,${journey.source.top}px,0)`}}><FlightCraft/></div>
  <div className="journey-foreground"/>
 </div>
}
