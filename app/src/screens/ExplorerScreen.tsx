import { ActionIcon } from '../components/ActionIcon.tsx'
import { FilmSpace } from './FilmSpace.tsx'
import { FilmIcon } from '../components/FilmTicket.tsx'
import { useFilmStart } from '../lib/useFilmStart.ts'
import { HomeCharacter } from '../components/HomeCharacter.tsx'
import { CharacterTile } from '../components/CharacterTile.tsx'
import { useTastes } from '../lib/useTastes.ts'
import {MinutonFigure} from '../components/Mascot.tsx'
import {PassionIllustration} from '../components/PassionIllustration.tsx'
import {useEffect,useMemo,useState,type CSSProperties} from 'react'
import {AnimatePresence,motion,useReducedMotion} from 'motion/react'
import { Check, ChevronDown, ChevronRight, Heart } from 'lucide-react'
import {ACTIVE_PASSION_IDS,DURATIONS,FREE_DURATION,LEARNING_LESSONS,LEARNING_LEVELS,getPassion,activityBrief,ideasFor,filmTask,parseCharacterActivity,type Activity,type Duration,type PassionId,type Lesson} from '@scroll-up/shared'
import {CarnetHeader} from '../components/CarnetHeader.tsx'
import {Screen} from '../components/Screen.tsx'
import {Button} from '../components/ui/button.tsx'
import {DrawingExample} from '../learning/LearningDrawing.tsx'
import {useLearning} from '../learning/useLearning.ts'
import {useAppState,useNavigation} from '../state/AppState.tsx'
import {api} from '../api/client.ts'
import {haptics} from '../telegram/webApp.ts'
import './ExplorerScreen.css'

const LABELS:Partial<Record<PassionId,string>>={dessin:'le dessin',ecriture:'l’écriture',piano:'le piano',sport:'le sport',logique:'la logique',francais:'le français',cinema:'les films'}
const GALLERY_LABELS:Partial<Record<PassionId,string>>={dessin:'mes dessins',ecriture:'mes textes',piano:'mon répertoire',sport:'mes séances',logique:'mes énigmes',francais:'mes pages de français',cinema:'mon carnet de cinéma'}
const POSES={dessin:'gallery-drawing',ecriture:'gallery-writing',piano:'gallery-piano',sport:'gallery-sport',logique:'gallery-logic',francais:'gallery-reading',cinema:'gallery-cinema'} as const
function ExplorerArt({passion,editorial=false}:{passion:PassionId;editorial?:boolean}){return <PassionIllustration passion={passion} variant={editorial?'editorial':'classic'} className="explore-passion-art"/>}
const PASSION_COPY:Partial<Record<PassionId,{description:string;verb:string}>>={
 dessin:{description:'Donne forme à tes idées.',verb:'Dessiner'},
 piano:{description:'Fais tes premiers morceaux.',verb:'Jouer'},
 ecriture:{description:'Une page, mille histoires.',verb:'Écrire'},
 sport:{description:'Fais une place au mouvement.',verb:'Bouger'},
 logique:{description:'Suis les indices, trouve le déclic.',verb:'Résoudre'},
 francais:{description:'Trouve les mots justes.',verb:'Progresser'},
 cinema:{description:'Raconte, devine, regarde, invente.',verb:'Parler cinéma'},
}
function passionLabel(passion:PassionId){return passion==='logique'?'Logique':getPassion(passion).label}

export function ExplorerScreen({catalogue=false}:{catalogue?:boolean}){
 const {state,dispatch}=useAppState(),{push,reset}=useNavigation(),learning=useLearning()
 const [busy,setBusy]=useState<PassionId>(),[error,setError]=useState('')
 const passions=ACTIVE_PASSION_IDS
 const resume=learning.items.find(item=>!item.completed&&LEARNING_LESSONS.some(lesson=>lesson.id===item.lessonId))
 const toggle=async(passion:PassionId)=>{if(busy)return;const selected=state.me.user.passions.includes(passion),next=selected?state.me.user.passions.filter(id=>id!==passion):[...state.me.user.passions,passion];if(!next.length){setError('Garde au moins une passion pour recevoir des idées adaptées.');return}setBusy(passion);setError('');try{const result=await api.updatePassions(next);dispatch({type:'user',user:result.user})}catch(e){setError((e as Error).message)}finally{setBusy(undefined)}}
 return <Screen tabs className="carnet-page explorer-screen explorer-hub"><CarnetHeader variant="banner" title={catalogue?'Toutes les passions':'Explorer'} subtitle={catalogue?'Garde tes envies à portée de main.':'Une envie à explorer. Un moment pour toi.'} pose={catalogue?'idea':'gallery-writing'} onBack={catalogue?()=>reset([{name:'home'},{name:'passionHub'}]):undefined} backLabel="Retour à Explorer"/>
 {!catalogue&&resume&&<section className="explore-resume"><ExplorerArt passion={resume.passion}/><div><small>Reprendre ma leçon</small><strong>{resume.title}</strong><span>{getPassion(resume.passion).label} · Leçon en cours</span></div><button type="button" onClick={()=>push({name:'learningLesson',lessonId:resume.lessonId,entryId:resume.id})}>Continuer<ChevronRight size={14}/></button></section>}
 <div className="explore-section-title"><div><span className="explore-eyebrow">{catalogue?'TES FAVORIS, À TA FAÇON':'À TOI DE CHOISIR'}</span><h2>{catalogue?'Mes passions':'Quelque chose te tente ?'}</h2></div>{!catalogue&&<button type="button" aria-label="Gérer mes passions" onClick={()=>push({name:'exploreCatalogue'})}><ActionIcon name="pencil" size={22}/>Gérer</button>}</div>
 {catalogue&&<p className="explore-hub-intro">Un cœur pour retrouver une passion dans tes suggestions. Tu peux toujours toutes les explorer.</p>}
 {error&&<p className="explore-error" role="alert">{error}</p>}
 <div className="explore-passions" aria-label="Les passions">{passions.map((id,index)=>{
  const selected=state.me.user.passions.includes(id),copy=PASSION_COPY[id]
  return <article key={id} className="explore-passion-card" data-passion={id} data-selected={selected} style={{'--card-order':index} as CSSProperties}>
   <button type="button" className="explore-passion-open" aria-label={`Explorer ${getPassion(id).label}`} onClick={()=>{haptics.selection();push({name:'passionSpace',passion:id})}}>
    <span className="explore-passion-visual"><span className="explore-passion-orbit"/><MinutonFigure pose={POSES[id as keyof typeof POSES]??'idea'} size={112} animated={false}/></span>
    <span className="explore-passion-copy"><strong>{passionLabel(id)}</strong><span>{copy?.description??getPassion(id).tagline}</span></span>
    <span className="explore-passion-action">{copy?.verb??'Explorer'}<ChevronRight size={16}/></span>
   </button>
   {catalogue?<button type="button" className="explore-favorite" aria-label={`${selected?'Retirer':'Ajouter'} ${getPassion(id).label} ${selected?'de':'à'} mes passions`} aria-pressed={selected} disabled={!!busy} onClick={()=>void toggle(id)}><Heart size={17} fill={selected?'currentColor':'none'}/></button>:selected&&<span className="explore-passion-saved" aria-label="Dans mes passions"><Heart size={12} fill="currentColor"/></span>}
  </article>
 })}</div>
 {!catalogue&&<p className="explore-note explore-hub-note"><Heart size={13} fill="currentColor"/>Tes favoris inspirent les idées proposées pour toi.</p>}
 {catalogue&&<Button variant="secondary" className="explore-all" onClick={()=>reset([{name:'home'},{name:'passionHub'}])}>Revenir à Explorer<ChevronRight size={18}/></Button>}
 {!catalogue&&learning.error&&<div role="alert" className="explore-error"><p>La reprise de tes leçons n’a pas pu être chargée.</p><button type="button" onClick={()=>void learning.reload()}>Réessayer</button></div>}
 </Screen>
}
export function ExplorerPassion({passion,mode}:{passion:PassionId;mode?:'practice'|'learn'}){
 if(passion==='cinema'&&!mode)return <FilmSpace/>
 return <ExplorerPassionPage passion={passion} mode={mode}/>
}
function ExplorerPassionPage({passion,mode}:{passion:PassionId;mode?:'practice'|'learn'}){
 const {push,reset}=useNavigation(),label=LABELS[passion]??getPassion(passion).label.toLocaleLowerCase('fr')
 const title=mode==='practice'?`Pratiquer ${label}`:mode==='learn'?`Apprendre ${label}`:passionLabel(passion)
 return <Screen tabs className="carnet-page explorer-screen"><CarnetHeader variant="banner" title={title} subtitle={mode==='practice'?'Un moment pour créer à ta façon.':mode==='learn'?'Comprendre, essayer, pratiquer.':'À toi de choisir ton élan.'} pose={mode==='learn'?'gallery-reading':POSES[passion as keyof typeof POSES]??'idea'} onBack={()=>mode?push({name:'passionSpace',passion}):reset([{name:'home'},{name:'passionHub'}])} backLabel={mode?`Retour à ${getPassion(passion).label}`:'Retour à Explorer'}/>
 {mode?<><div className="explore-modes" hidden={passion==='cinema'} aria-label="Choisir entre pratiquer et apprendre"><button type="button" aria-pressed={mode==='practice'} onClick={()=>{if(mode!=='practice')push({name:'passionSpace',passion,mode:'practice'})}}><ActionIcon name="pencil" size={26}/>Pratiquer</button><button type="button" data-tour-target="learn" aria-pressed={mode==='learn'} onClick={()=>{if(mode!=='learn')push({name:'passionSpace',passion,mode:'learn'})}}><ActionIcon name="book" size={26}/>Apprendre</button></div>{mode==='practice'?<ExplorerPractice passion={passion}/>:<ExplorerLessons passion={passion}/>}</>:<><h2 className="explore-choice-title">Comment veux-tu pratiquer ?</h2>{passion==='dessin'&&<HomeCharacter/>}<button type="button" className="explore-choice" onClick={()=>push({name:'passionSpace',passion,mode:'practice'})}><div><h3><ActionIcon name="pencil" size={30}/>Pratiquer</h3><p>Choisis ton temps et reçois 3 idées {passion==='dessin'?'de dessin':`pour ${label}`}.</p><small>{passion==='dessin'?'À ta façon, dans l’app ou sur papier':'À ta façon, dans l’app ou ailleurs'}</small></div>{passion==='dessin'?<img src="/art/explorer-practice.webp" alt="" width="420" height="420"/>:<ExplorerArt passion={passion}/>}<ChevronRight size={22}/></button><button type="button" data-tour-target="learn" className="explore-choice" onClick={()=>push({name:'passionSpace',passion,mode:'learn'})}><div><h3><ActionIcon name="book" size={30}/>Apprendre</h3><p>Des leçons guidées pour progresser pas à pas.</p><small>Comprendre · Essayer · Pratiquer</small></div><img src="/art/explorer-learn.webp" alt="" width="420" height="420"/><ChevronRight size={22}/></button><button type="button" className="explore-gallery-link" onClick={()=>push({name:'gallery',passion})}><ActionIcon name="gallery" size={30}/><span>Voir {GALLERY_LABELS[passion]??'mes créations'} dans la galerie</span><ChevronRight size={20}/></button></>}
 </Screen>
}
function ExplorerPractice({passion}:{passion:PassionId}){
 const {state,dispatch}=useAppState(),{push}=useNavigation(),reduced=useReducedMotion()
 const [duration,setDuration]=useState<Duration>(state.flow.duration===FREE_DURATION?30:state.flow.duration??15),[recent,setRecent]=useState<string[]>([]),[batch,setBatch]=useState(0)
 const tried=state.me.stats.byPassion.find(item=>item.passion===passion)?.tried??[]
 const {tastes,signal}=useTastes(state.me.user.id)
 const [ideas,setIdeas]=useState(()=>ideasFor({passions:[passion],duration,tried,tastes}))
 const change=(value:Duration)=>{setDuration(value);setRecent([]);setIdeas(ideasFor({passions:[passion],duration:value,tried,tastes}));setBatch(v=>v+1);haptics.selection()}
 const another=()=>{const next=[...recent,...ideas.map(item=>item.id)].slice(-60);setRecent(next);for(const {id} of ideas){const seen=parseCharacterActivity(id);if(seen)signal(seen.character.id,'skip')}setIdeas(ideasFor({passions:[passion],duration,tried,recent:next,tastes}));setBatch(v=>v+1);haptics.selection()}
 const film=useFilmStart()
 const select=(activity:Activity)=>{if(filmTask(activity.id)){void film.start(activity,passion);return}dispatch({type:'newFlow',flow:{selectedActivity:activity.id,passion,duration,fixedPassion:passion,scrollFlow:true}});push({name:'activityBrief'})}
 return <><h2 className="explore-time-title">Combien de temps ?</h2><section className="explore-duration"><input type="range" min="0" max="2" step="1" value={DURATIONS.indexOf(duration)} aria-label="Durée de pratique" aria-valuetext={`${duration} minutes`} onChange={e=>change(DURATIONS[Number(e.target.value)]!)}/><div aria-hidden="true">{DURATIONS.map(d=><span key={d}>{d} min</span>)}</div><output>{duration} minutes</output></section><h2>3 idées pour toi</h2><AnimatePresence mode="wait" initial={false}><motion.div className="explore-ideas" key={batch} initial={{opacity:reduced?1:0,y:reduced?0:8}} animate={{opacity:1,y:0}} exit={{opacity:reduced?1:0,y:reduced?0:-6}} transition={{duration:reduced?0:.18}}>{ideas.map((activity,index)=>{const brief=activityBrief(activity);return <button type="button" className="explore-idea" key={activity.id} onClick={()=>select(activity)}>{parseCharacterActivity(activity.id)?<CharacterTile character={parseCharacterActivity(activity.id)!.character.id}/>:filmTask(activity.id)?<FilmIcon activityId={activity.id}/>:passion==='dessin'?<img src={index===2?'/art/explorer-learn.webp':'/art/explorer-practice.webp'} alt="" width="100" height="100"/>:<ExplorerArt passion={passion}/>}<span><strong>{brief?.title??activity.text}</strong><small>{brief?.outcome??activity.text}</small></span><ChevronRight size={19}/></button>})}</motion.div></AnimatePresence><Button variant="secondary" className="explore-all" onClick={another}><ActionIcon name="shuffle" size={26}/>Trois autres idées</Button><p className="explore-note">{passion==='dessin'?'Dans l’app ou sur papier, à toi de choisir.':'Dans l’app ou ailleurs, à toi de choisir.'}</p></>
}
function ExplorerLessons({passion}:{passion:PassionId}){
 const {push}=useNavigation(),{items,loading,error,reload}=useLearning()
 const lessons=useMemo(()=>LEARNING_LESSONS.filter(lesson=>lesson.passion===passion),[passion])
 const current=items.find(item=>item.passion===passion&&!item.completed&&lessons.some(lesson=>lesson.id===item.lessonId))
 const [expanded,setExpanded]=useState<Set<number>>(()=>new Set([0]))
 useEffect(()=>{const level=lessons.find(lesson=>lesson.id===current?.lessonId)?.level;if(level!==undefined)setExpanded(old=>new Set([...old,level]))},[current?.lessonId,lessons])
 const start=(lesson:Lesson)=>{const entry=items.find(item=>item.lessonId===lesson.id&&!item.completed);push({name:'learningLesson',lessonId:lesson.id,...(entry?{entryId:entry.id}:{})})}
 return <><p className="explore-note">Un ordre conseillé. Toutes les leçons restent accessibles.</p>{loading&&<p role="status">Chargement de tes leçons…</p>}{error&&<div className="explore-error" role="alert"><p>{error}</p><Button variant="secondary" onClick={()=>void reload()}>Réessayer</Button></div>}{LEARNING_LEVELS.map((label,index)=>{const group=lessons.filter(lesson=>lesson.level===index),open=expanded.has(index);return <section key={label} className="explore-chapter"><button className="explore-chapter-toggle" type="button" aria-expanded={open} aria-controls={`explore-lessons-${index}`} onClick={()=>setExpanded(old=>{const next=new Set(old);if(next.has(index))next.delete(index);else next.add(index);return next})}><ActionIcon name="book" size={28}/><h2>{label}</h2><span>{group.length} leçons</span><ChevronDown size={18} style={{rotate:open?'180deg':'0deg'}}/></button><div id={`explore-lessons-${index}`} hidden={!open} className="explore-lesson-list">{group.map(lesson=>{const ongoing=items.find(item=>item.lessonId===lesson.id&&!item.completed),done=items.some(item=>item.lessonId===lesson.id&&item.completed);return <button type="button" className="explore-lesson" data-current={!!ongoing} key={lesson.id} onClick={()=>start(lesson)}><span className="explore-lesson-number">{lesson.number}</span>{passion==='dessin'?<span className="explore-lesson-visual"><DrawingExample visual={lesson.visual}/></span>:<ExplorerArt passion={passion}/>}<span className="explore-lesson-copy"><strong>{lesson.title}</strong><small data-done={done&&!ongoing}>{loading?'Chargement…':ongoing?'◔ En cours':done?'Terminée':'À découvrir'}{done&&!ongoing&&<Check size={13}/>}</small></span>{ongoing?<span className="explore-continue">Continuer<ChevronRight size={12}/></span>:<ChevronRight size={18}/>}</button>})}</div></section>})}</>
}
