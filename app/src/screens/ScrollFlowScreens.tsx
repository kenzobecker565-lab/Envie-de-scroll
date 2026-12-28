import { ActionIcon } from '../components/ActionIcon.tsx'
import { FlightCraft, useFlightJourney } from '../components/FlightJourney.tsx'
import { FREE_DURATION, FREE_FILM_ID, type SessionDuration, durationLabel, filmTask, ideasFor, parseCharacterActivity } from '@scroll-up/shared'
import { FilmSession } from './FilmSession.tsx'
import { FilmWatch } from './FilmWatch.tsx'
import { FilmIcon } from '../components/FilmTicket.tsx'
import { useFilmStart } from '../lib/useFilmStart.ts'
import { flushTastes, forgetTastes, useTastes } from '../lib/useTastes.ts'
import { CharacterReference } from '../components/CharacterReference.tsx'
import { CharacterTile } from '../components/CharacterTile.tsx'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowUpRight, Check, LoaderCircle, ChevronRight, Clock3, Eye, Pencil, BookOpen, Ear, Piano, Footprints, Wind, Lightbulb, ListChecks, Package, Smartphone, NotebookPen, type LucideIcon } from 'lucide-react'
import { activityBrief, type Activity, type PassionId, DURATIONS, SPORT_EXERCISES, studioConfig, sportProgram, getActivity, getPassion, guideFor, keyboardMelody } from '@scroll-up/shared'
import { StudioTaskPlayer } from './StudioSession.tsx'
import { SportInstructions } from '../components/SportMovement.tsx'
import { api, track } from '../api/client.ts'
import { Logo } from '../components/Brand.tsx'
import { MinutonFigure } from '../components/Mascot.tsx'
import { ScrollPassionIcon } from '../components/ScrollPassionIcon.tsx'
import { DrawingPad, type DrawingPadHandle } from '../components/DrawingPad.tsx'
import { Button } from '../components/ui/button.tsx'
import { Screen } from '../components/Screen.tsx'
import {ActivityStage,ActivityClock} from '../components/ActivityStage.tsx'
import {useCreativeClock} from '../lib/useCreativeClock.ts'
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription} from '../components/ui/dialog.tsx'
import {readSessionSupport,saveSessionSupport,clearSessionSupport} from '../lib/sessionSupport.ts'
import {usePhotoDraft} from '../lib/usePhotoDraft.ts'
import { prepareImage } from '../lib/image.ts'
import { useAppState, useNavigation } from '../state/AppState.tsx'
import { haptics } from '../telegram/webApp.ts'
import './ScrollFlow.css'

const MATERIALS:Record<string,string>={dessin:'Papier et crayon, ou feuille numérique',ecriture:'Un carnet, ou l’éditeur de l’app',piano:'Ton piano, ou le clavier de l’app',sport:'Un peu d’espace, sans matériel',logique:'De quoi noter, ou les outils de l’app',francais:'Un carnet, ou les exercices de l’app'}
function FlowHeader({step, duration, passion}:{step:number;duration?:SessionDuration;passion?:PassionId}) {
 const {back,canGoBack}=useNavigation()
 return <header className="scroll-flow-header">{canGoBack&&<button type="button" className="scroll-back" onClick={back} aria-label="Retour"><ArrowLeft size={23}/></button>}{passion?<span className="scroll-passion-label" data-passion={passion}>{getPassion(passion).label}</span>:<Logo height={26}/>}<span className="flow-step" aria-label={`Étape ${step} sur 3`}>{[1,2,3].map(i=><i key={i} data-active={i<=step}/>)}</span>{duration!==undefined&&<span className="scroll-duration-chip"><Clock3 size={15}/>{durationLabel(duration)}</span>}</header>
}
export function DurationScreen() {
 const {state,dispatch}=useAppState(),{push}=useNavigation()
 const [index,setIndex]=useState(()=>Math.max(0,([...DURATIONS,FREE_DURATION] as SessionDuration[]).indexOf(state.flow.duration??15)))
 // Le temps libre n'existe pour l'instant que pour le film : les autres passions suivront.
 const free=(state.flow.fixedPassion?[state.flow.fixedPassion]:state.me.user.passions).includes('cinema')
 const stops:readonly SessionDuration[]=free?[...DURATIONS,FREE_DURATION]:DURATIONS
 const duration=stops[Math.min(index,stops.length-1)]!,isFree=duration===FREE_DURATION
 const {flying}=useFlightJourney()
 return <Screen className={`scroll-flow carnet-page duration-page ${flying?'duration-in-flight':''}`}>
  <FlowHeader step={1}/>
  <h1 className="scroll-flow-heading duration-heading duration-reveal">Tu as combien<br/>de temps ?</h1>
  <div className="duration-sky" aria-hidden="true"><div className="duration-air-trail"/><div className="duration-aircraft" data-flight-landing><FlightCraft/></div></div>
  <section className="duration-choice duration-reveal" aria-label="Choisir mon temps"><output htmlFor="duration-gauge" data-free={isFree||undefined}>{isFree?<strong>Temps libre</strong>:<><strong>{duration}</strong> min</>}</output><div className="duration-gauge" data-index={index} style={{'--fill':`${index/(stops.length-1)*100}%`} as React.CSSProperties}><input id="duration-gauge" disabled={flying} type="range" min="0" max={stops.length-1} step="1" value={index} aria-label="Durée disponible" aria-valuetext={isFree?'Temps libre, plus de 30 minutes':`${duration} minutes`} onChange={e=>{setIndex(Number(e.target.value));haptics.selection()}}/><div className="duration-ticks" aria-hidden="true">{stops.map(value=><span key={value} data-active={value===duration}>{value===FREE_DURATION?'+ de 30':`${value} min`}</span>)}</div></div><p>{isFree?'Le temps d’un film en entier.':'Un moment pour toi.'}</p></section>
  <Button disabled={flying} className="scroll-primary duration-reveal" onClick={()=>{track('time',{duration});dispatch({type:'flow',flow:{duration,scrollFlow:true}});push({name:isFree?'filmFinder':'ideas'})}}>{isFree?'Trouver mon film':'Découvrir mes 3 idées'}<ArrowUpRight size={23}/></Button><p className="scroll-note duration-reveal">{isFree?'Trois films proposés selon tes goûts':'Selon tes passions enregistrées'}</p>
 </Screen>
}
export function IdeasScreen() {
 const {state,dispatch}=useAppState(),{push,back}=useNavigation(),duration=state.flow.duration===FREE_DURATION?30:state.flow.duration??15
 const preferred=state.flow.fixedPassion?[state.flow.fixedPassion]:state.me.user.passions
 const tried=state.me.stats.byPassion.flatMap(row=>row.tried)
 const [recent,setRecent]=useState<string[]>([])
 const {tastes,signal}=useTastes(state.me.user.id)
 const [ideas,setIdeas]=useState(()=>ideasFor({passions:preferred,duration,tried,tastes}))
 const [batch,setBatch]=useState(0)
 const film=useFilmStart()
 const reduced=useReducedMotion()
 const another=()=>{const nextRecent=[...recent,...ideas.map(a=>a.id)].slice(-60);setRecent(nextRecent);for(const {id} of ideas){const seen=parseCharacterActivity(id);if(seen)signal(seen.character.id,'skip')}setIdeas(ideasFor({passions:preferred,duration,tried,recent:nextRecent,tastes}));setBatch(v=>v+1);haptics.selection()}
 return <Screen className="scroll-flow carnet-page ideas-page"><FlowHeader step={2} duration={duration}/><section className="ideas-intro"><MinutonFigure pose="idea" size={90} animated={false}/><div><h1 className="scroll-flow-heading">Tes 3 idées</h1><p>Choisis ce qui te fait envie.</p></div></section>
  <AnimatePresence mode="wait" initial={false}><motion.div key={batch} className="scroll-ideas" initial={{opacity:0,y:reduced?0:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:reduced?0:-8}} transition={{duration:reduced?0:.22}}>{ideas.map((activity,index)=><motion.button type="button" className="scroll-idea" data-passion={activity.passion} key={activity.id} disabled={film.starting!==undefined} initial={{opacity:0,y:reduced?0:14}} animate={{opacity:1,y:0}} transition={{delay:reduced?0:index*.06,duration:.24}} onClick={()=>{if(filmTask(activity.id)){void film.start(activity);return}dispatch({type:'flow',flow:{selectedActivity:activity.id,passion:activity.passion,duration,scrollFlow:true,proposal:undefined,fixedStep:undefined}});push({name:'activityBrief'})}}>{parseCharacterActivity(activity.id)?<CharacterTile character={parseCharacterActivity(activity.id)!.character.id}/>:filmTask(activity.id)?<FilmIcon activityId={activity.id}/>:<ScrollPassionIcon passion={activity.passion}/>}<span className="scroll-idea-copy"><small>{getPassion(activity.passion).label}</small><strong>{activityBrief(activity)?.title??activity.text}</strong><em>{activityBrief(activity)?.outcome??MATERIALS[activity.passion]}</em></span><ChevronRight size={20} aria-hidden="true"/></motion.button>)}</motion.div></AnimatePresence>
  {film.error&&<p role="alert">{film.error}</p>}
  {!ideas.length&&<p role="status">Aucune idée pour ce temps. Choisis une autre durée.</p>}
  <Button variant="secondary" onClick={another}><ActionIcon name="shuffle" size={25}/>Trois autres idées</Button><button type="button" className="scroll-text-button" onClick={()=>{if(state.stack.at(-2)?.name==='home')push({name:'signal'});else back()}}>Modifier mon temps</button>
 </Screen>
}
export function ActivityBriefScreen() {
 const {state,dispatch}=useAppState(),{push,back}=useNavigation()
 const activity=getActivity(state.flow.selectedActivity??'')
 const [external,setExternal]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const character=parseCharacterActivity(activity?.id??'')?.character,{signal}=useTastes(state.me.user.id)
 const lock=useRef(false)
 const start=async()=>{
  if(!activity||lock.current)return;lock.current=true;setBusy(true);setError('')
  try{
   if(!state.me.user.passions.includes(activity.passion)){const response=await api.updatePassions([...state.me.user.passions,activity.passion]);dispatch({type:'user',user:response.user})}
   const response=await api.propose({passion:activity.passion,duration:activity.duration,step:activity.id,external})
   if(character){signal(character.id,'start');flushTastes()}
   dispatch({type:'flow',flow:{passion:activity.passion,duration:activity.duration,fixedStep:activity.id,proposal:response.proposal,external,scrollFlow:true,clockOffset:Date.parse(response.serverTime)-Date.now()}})
   dispatch({type:'openProposal',proposal:response.proposal});haptics.impact('light')
   push(external||['dessin','ecriture'].includes(activity.passion)?{name:'creativeSession'}:{name:'activity'})
  }catch(e){setError((e as Error).message);setBusy(false);lock.current=false}
 }
 if(!activity)return <Screen><p>Choisis d’abord une activité.</p><Button onClick={back}>Voir les idées</Button></Screen>
 const brief=activityBrief(activity)
 const support=activity.passion==='dessin'?'Sur papier':activity.passion==='piano'?'Sur mon piano':'Hors de l’app'
 return <Screen className="scroll-flow carnet-page brief-page">
  <FlowHeader step={3} duration={activity.duration} passion={activity.passion}/>
  <h1 className="scroll-flow-heading brief-heading">{brief?.title??activity.text}</h1>
  <section className="brief-objective" aria-label="Ton objectif">{character?<CharacterTile character={character.id}/>:<ScrollPassionIcon passion={activity.passion}/>}<div><h2>Ton objectif</h2><p>{brief?.outcome??activity.text}</p>{character&&<CharacterReference character={character.id}/>}</div></section>
  {brief&&<><BriefSteps activity={activity} steps={brief.steps}/><details className="brief-details"><summary>Consigne complète <ChevronRight size={16}/></summary><p>{activity.text}</p></details></>}
  <div className="brief-materials"><Package size={22} aria-hidden="true"/><p><strong>Matériel</strong><span>{brief?.materials??MATERIALS[activity.passion]}</span></p></div>
  <fieldset className="scroll-support" disabled={busy}><legend>Où veux-tu pratiquer ?</legend><div><button type="button" aria-pressed={!external} onClick={()=>setExternal(false)}><Smartphone size={17}/>Dans l’app</button><button type="button" aria-pressed={external} onClick={()=>setExternal(true)}>{activity.passion==='piano'?<Piano size={19}/>:<NotebookPen size={17}/>} {support}</button></div></fieldset>
  {state.me.openProposal&&<p className="session-task-reminder">Ta séance précédente sera gardée dans « Mes séances à reprendre » sur l’accueil.</p>}{error&&<p role="alert">{error}</p>}
  <Button className="scroll-primary" disabled={busy} onClick={()=>void start()}>{busy?<LoaderCircle className="animate-spin"/>:<ArrowUpRight/>}{busy?'On ouvre ton activité…':'Commencer'}</Button><p className="scroll-note">Tu pourras valider avec ou sans création jointe.</p><button type="button" className="scroll-text-button" disabled={busy} onClick={back}>Choisir une autre idée</button>
 </Screen>

}

const STEP_ICONS:Partial<Record<PassionId,readonly LucideIcon[]>>={dessin:[Eye,Pencil,Check],piano:[Ear,Piano,Check],ecriture:[Eye,Pencil,BookOpen],sport:[Footprints,Footprints,Wind],logique:[Eye,Lightbulb,ListChecks],francais:[BookOpen,Pencil,Check]}
function BriefSteps({activity,steps}:{activity:Activity;steps:NonNullable<ReturnType<typeof activityBrief>>['steps']}) {
 const icons=STEP_ICONS[activity.passion]??[Eye,Pencil,Check]
 return <section className="brief-program" aria-label="Comment te lancer"><ol>{steps.map((step,index)=>{const Icon=icons[index]??Check;return <li key={step.title}><span className="brief-step-number" aria-hidden="true">{index+1}</span><span className="brief-step-icon" aria-hidden="true"><Icon size={28} strokeWidth={1.8}/></span><div><h3>{step.title}{step.minutes!==undefined&&<small>{step.minutes} min</small>}</h3><p>{step.text}</p></div></li>})}</ol>{steps.some(step=>step.minutes!==undefined)&&<p className="brief-pace">Un rythme indicatif, à ton rythme.</p>}</section>
}

/** La passion film a sa propre séance : on regarde ailleurs, puis on répond. */
export function CreativeSessionScreen() {
 const {state}=useAppState()
 if(state.flow.proposal?.activityId===FREE_FILM_ID)return <FilmWatch key={state.flow.proposal.id}/>
 return filmTask(state.flow.proposal?.activityId??'')?<FilmSession key={state.flow.proposal!.id}/>:<PaperSession/>
}
function PaperSession() {
 const {state,dispatch}=useAppState(),{reset}=useNavigation(),proposal=state.flow.proposal
 const [external,setExternal]=useState(()=>readSessionSupport(state.me.user.id,proposal?.id,Boolean(state.flow.external??proposal?.external))),[hasInk,setHasInk]=useState(false),[saving,setSaving]=useState(false),[error,setError]=useState(''),[preparing,setPreparing]=useState(false)
 useEffect(()=>{if(proposal)saveSessionSupport(state.me.user.id,proposal.id,external)},[state.me.user.id,proposal?.id,external])
 const photoDraft=usePhotoDraft(state.me.user.id,proposal?.passion==='dessin'?proposal.id:undefined),{photo,preview}=photoDraft
 const clock=useCreativeClock(proposal,state.flow.clockOffset,external)
 const [stopping,setStopping]=useState(false),[draftError,setDraftError]=useState(false)
 const inkKey=`scroll-up:dessin:${state.me.user.id}:${proposal?.id}`
 const drawing=useRef<DrawingPadHandle>(null),lock=useRef(false)
 const draftKey=`scroll-up:brouillon:${proposal?.id}`
 const [text,setText]=useState(()=>{try{return localStorage.getItem(draftKey)??''}catch{return ''}})
 useEffect(()=>{try{localStorage.setItem(draftKey,text);setDraftError(false)}catch{setDraftError(true)}},[text,draftKey])
 const finish=async()=>{
  if(!proposal||lock.current||clock.busy||photoDraft.restoring)return
  if(clock.elapsed<60&&!text.trim()&&!photo&&!(hasInk&&!external)){setStopping(true);await clock.pause();return}
  lock.current=true;setSaving(true);setError('')
  try{
   const image=!external&&proposal.passion==='dessin'&&hasInk?await drawing.current?.toBlob():photo
   const response=await api.complete({proposalId:proposal.id,external:true,...(image?{photo:image}:{}),...(text.trim()?proposal.passion==='ecriture'?{text}:{exploredTitle:text}:{} )})
   clock.markFinished()
   await photoDraft.clear()
   clearSessionSupport(state.me.user.id,proposal.id)
   if(parseCharacterActivity(proposal.activityId))forgetTastes()
   dispatch({type:'stats',stats:response.stats});dispatch({type:'openProposal',proposal:null});dispatch({type:'done',done:{response,previousStats:state.me.stats,photoPending:response.completion.photoPending}});dispatch({type:'newFlow'})
   try{localStorage.removeItem(draftKey);localStorage.removeItem(inkKey)}catch{/* no-op */}reset([{name:'home'},{name:'done'}])
  }catch(e){setError((e as Error).message);setSaving(false);lock.current=false}
 }
 if(!proposal)return <Screen><p>Cette séance n’est plus ouverte.</p><Button onClick={()=>reset([{name:'home'}])}>Retour à l’accueil</Button></Screen>
 const isDrawing=proposal.passion==='dessin',isWriting=proposal.passion==='ecriture'
 const pick=async(file:File|undefined)=>{if(!file)return;setPreparing(true);setError('');try{const value=await prepareImage(file);await photoDraft.choose(value)}catch{setError('Cette image n’a pas pu être ouverte. Essaie une autre photo.')}finally{setPreparing(false)}}
 const guide=guideFor(proposal.activityId)
 const activity=getActivity(proposal.activityId)
 const melody=keyboardMelody(proposal.activityId)
 const brief=activity?activityBrief(activity):undefined
 return <ActivityStage passion={proposal.passion} clock={<ActivityClock clock={clock}/>}>
  <section className={`stage-task-heading ${parseCharacterActivity(proposal.activityId)?'has-reference':''}`}><h2>{brief?.title??getPassion(proposal.passion).label}</h2><p>{brief?.outcome??proposal.text}</p>{parseCharacterActivity(proposal.activityId)&&<CharacterReference character={parseCharacterActivity(proposal.activityId)!.character.id}/>}</section>
  {isDrawing&&<div hidden={external}><DrawingPad key={proposal.id} draftKey={inkKey} ref={drawing} onInkChange={setHasInk}/></div>}
  {isWriting&&<label className="session-writing">{external?'Un texte ou une note à conserver (facultatif)':'Ton texte'}<textarea maxLength={6000} rows={8} value={text} disabled={saving} onChange={e=>setText(e.target.value)} placeholder="Tes premières lignes…"/><small>{draftError?'Le brouillon n’a pas pu être sauvegardé. Garde cette page ouverte pour le conserver.':'Brouillon gardé sur ce téléphone.'}</small></label>}
  {external&&<ExternalReference activityId={proposal.activityId}/>}
  {external&&!isWriting&&<section className="session-external"><MinutonFigure pose="idea" size={85} animated={false}/><h2>À toi de jouer, à ta façon.</h2><p>Garde la consigne sous les yeux, puis reviens valider quand tu as terminé.</p>{!isDrawing&&<label>Une note à conserver (facultatif)<textarea maxLength={200} value={text} onChange={e=>setText(e.target.value)} rows={3}/></label>}</section>}
  {isDrawing&&external&&<label className="session-photo">{preview?<img src={preview} alt="Aperçu de mon dessin"/>:<span>Ajouter une photo (facultatif)</span>}<input type="file" accept="image/*" disabled={saving||preparing||photoDraft.restoring} onChange={e=>{void pick(e.target.files?.[0]);e.target.value=''}}/></label>}
  <details className="session-instructions" ><summary>{isWriting?'Besoin d’un début ?':'Revoir les repères'}</summary><p>{proposal.text}</p>{proposal.extra&&<p>{proposal.extra.items.join(' · ')}</p>}{guide&&<p>{guide.tips.join(' ')}</p>}{melody&&<p>Au piano : {melody.title}</p>}{activity&&<ActivityPlan activity={activity}/>}
  {(isDrawing||isWriting)&&<button type="button" className="scroll-text-button" disabled={saving} onClick={()=>{setExternal(v=>!v);dispatch({type:'flow',flow:{external:!external}})}}>{external?'Revenir à la création dans l’app':isDrawing?'Je préfère dessiner sur papier':'Je préfère écrire ailleurs'}</button>}</details>
  <footer className="stage-actions">{photoDraft.restoring&&<p className="scroll-note" role="status">On retrouve ta photo…</p>}{photoDraft.error&&<p role="alert">{photoDraft.error}</p>}{error&&<p role="alert">{error}</p>}<Button className="scroll-primary" disabled={saving||preparing||photoDraft.restoring||clock.busy} onClick={()=>void finish()}>{saving?<LoaderCircle className="animate-spin"/>:<Check/>}{saving?'Enregistrement…':'J’ai terminé'}</Button><p className="scroll-note">La création jointe est facultative. L’expérience suit les minutes de pratique enregistrées.</p>
  <button type="button" className="scroll-text-button" disabled={saving||preparing||photoDraft.restoring||clock.busy} onClick={async()=>{if(await clock.pause())reset([{name:'home'}])}}>Garder pour plus tard</button></footer>
  <Dialog open={stopping} onOpenChange={setStopping}><DialogContent className="session-stop-dialog"><DialogHeader><DialogTitle>On garde cette idée ?</DialogTitle><DialogDescription>Tu viens de commencer. Tu peux garder cette séance pour plus tard ; elle ne sera pas comptée comme une activité terminée.</DialogDescription></DialogHeader><MinutonFigure pose="idea" size={100} animated={false}/>{clock.error&&<p role="alert">{clock.error}</p>}<Button className="scroll-primary" disabled={clock.busy} onClick={async()=>{if(await clock.pause()){setStopping(false);reset([{name:'home'}])}}}>Garder pour plus tard</Button><Button variant="secondary" disabled={clock.busy} onClick={async()=>{if(await clock.resume())setStopping(false)}}>Continuer mon activité</Button></DialogContent></Dialog>
 </ActivityStage>
}

/** Keep the full exercise/reference available even when the work is done on paper. */
function ExternalReference({activityId}:{activityId:string}) {
 const studio=studioConfig(activityId),sport=sportProgram(activityId),melody=keyboardMelody(activityId)
 const [answers,setAnswers]=useState<Record<string,unknown>>({})
 if(studio)return <section className="external-reference"><h2>Les exercices de ta séance</h2><p>Tu peux répondre sur papier. Les outils ci-dessous restent disponibles pour consulter les documents.</p>{studio.tasks.map((task,index)=><details key={task.id} open={index===0}><summary>{index+1}. {task.title}</summary><StudioTaskPlayer task={task} answer={answers[task.id]} onChange={value=>setAnswers(v=>({...v,[task.id]:value}))}/></details>)}</section>
 if(sport)return <section className="external-reference"><h2>Ta séance, à emporter</h2><p>{sport.equipment} · {sport.rounds} tour{sport.rounds>1?'s':''}.</p><ol>{sport.segments.map((part,index)=><li key={index}>{part.title} · {part.seconds} s</li>)}</ol>{sport.session.exercises.map(exercise=><details key={exercise}><summary>Voir le mouvement : {SPORT_EXERCISES[exercise].title}</summary><SportInstructions exercise={exercise} easy={false}/></details>)}</section>
 if(melody)return <section className="external-reference"><h2>{melody.title}</h2><p>Les notes, phrase par phrase, pour ton piano.</p>{melody.phrases.map((phrase,index)=><p className="external-notes" key={index}>{phrase.join(' · ')}</p>)}</section>
 return null
}

/** Optional help stays available during practice without covering the creative tools. */
function ActivityPlan({activity,collapsible=false,label="Un coup de main pour avancer ?"}:{activity:Activity;collapsible?:boolean;label?:string}) {
 const brief=activityBrief(activity)
 if(!brief)return null
 const content=<><p className="scroll-note">{brief.steps.some(step=>step.minutes)?'Un rythme indicatif, sans obligation de finir au chronomètre.':'Des repères pour commencer, à ton rythme.'}</p><ol>{brief.steps.map((step,index)=><li key={step.title}><span aria-hidden="true">{index+1}</span><div><strong>{step.title}{step.minutes!==undefined&&<small> · {step.minutes} min</small>}</strong><p>{step.text}</p></div></li>)}</ol></>
 return collapsible?<details className="activity-plan"><summary>{label}</summary>{content}</details>:<section className="activity-plan" aria-label="Déroulé de l’activité"><h3>Comment te lancer</h3>{content}</section>
}
