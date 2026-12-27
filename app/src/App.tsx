import { FlightJourneyProvider } from './components/FlightJourney.tsx'
import { isDeviceMode } from './lib/device.ts'
import { TestersScreen } from './screens/TestersScreen.tsx'
import './Harmonized.css'
import { IdeasScreen, ActivityBriefScreen, CreativeSessionScreen } from './screens/ScrollFlowScreens.tsx'
import { CharacterFeed } from './screens/CharacterFeed.tsx'
import {DrawingAtelier,DrawingNotebook} from './screens/DrawingAtelier.tsx'
import {LearningLessonScreen,LearningNotebooks} from './learning/LearningScreens.tsx'
import { AnimatePresence, motion, MotionConfig, useReducedMotion, type Variants } from 'motion/react'
import { useCallback, useEffect, useState, useRef, lazy, Suspense } from 'react'
import { getMood, getPassion, getPath, LEARNING_PASSIONS, type MeResponse } from '@scroll-up/shared'
import { api, ApiError, canAuthenticate } from './api/client.ts'
import { RotateCcw, Send } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { FlowStatus } from './components/FlowStatus.tsx'
import { Logo } from './components/Brand.tsx'
import { Backdrop, type DecorTone } from './components/decor/Backdrop.tsx'
import { MinutonFigure } from './components/Mascot.tsx'
import { ShopScreen, BonusPianoScreen } from './screens/ShopScreen.tsx'
import { syncShopAmbiance } from './lib/ambient.ts'
import { suppressAmbient } from './lib/ambient.ts'
import { setShopTheme, setAppTheme } from './lib/appTheme.ts'
import { ActivityScreen } from './screens/ActivityScreen.tsx'
import { PassionPickScreen, TimeScreen } from './screens/ChoiceScreens.tsx'
import { DoneScreen } from './screens/DoneScreen.tsx'
import { SettingsScreen } from './screens/SettingsScreen.tsx'
import { ProgressScreen } from './screens/ProgressScreen.tsx'
import {ContextualGuides} from './components/ContextualGuides.tsx'
import { GuidedTour } from './components/GuidedTour.tsx'
import { tutorialSeen } from './lib/tutorial.ts'
import { TabBar } from './components/TabBar.tsx'
import { ProfileScreen } from './screens/NavigationScreens.tsx'
import { HomeScreen } from './screens/HomeScreen.tsx'
import { MomentScreen, PassionsScreen, SkillScreen, WelcomeScreen } from './screens/OnboardingScreens.tsx'
import { ProofScreen } from './screens/ProofScreen.tsx'
import { SignalScreen } from './screens/SignalScreen.tsx'
import { AppStateProvider, useAppState, useNavigation, type Flow, type Route } from './state/AppState.tsx'
import { useBackButton } from './telegram/buttons.ts'
import { syncTheme } from './telegram/theme.ts'
import { startAppearance } from './lib/appearance.ts'
import { initTelegram } from './telegram/webApp.ts'

type Boot = { status: 'loading' } | { status: 'ready'; me: MeResponse } | { status: 'error'; error: ApiError | Error }

export function App() {
  const [boot, setBoot] = useState<Boot>({ status: 'loading' })
  const [tone, setTone] = useState<DecorTone>('mixed')

  const load = useCallback(async () => {
    document.documentElement.dataset.screen = 'boot'
    setBoot({ status: 'loading' })
    try {
      const me = await api.me()
      // Legacy appearance choices are replaced by the approved automatic art direction.
      setShopTheme(undefined)
      setAppTheme('pop')
      setBoot({ status: 'ready', me })
    } catch (error) {
      document.documentElement.dataset.screen = 'boot'
      setBoot({ status: 'error', error: error as Error })
    }
  }, [])

  useEffect(() => {
    initTelegram()
    const stopTheme = syncTheme()
    const stopAppearance = startAppearance()
    void load()
    return () => { stopTheme(); stopAppearance() }
  }, [load])

  return (
    <MotionConfig reducedMotion="user">
      <Backdrop tone={tone} />
      <div className="relative z-10 mx-auto w-full max-w-[480px]">
        {boot.status === 'loading' && <BootSkeleton />}
        {boot.status === 'error' && <BootError error={boot.error} onRetry={load} />}
        {boot.status === 'ready' && (
          <AppStateProvider me={boot.me}>
            <FlightJourneyProvider><Router onTone={setTone} /></FlightJourneyProvider>
          </AppStateProvider>
        )}
      </div>
    </MotionConfig>
  )
}

/* ----------------------------- Transitions -------------------------------- */

interface TransitionContext { direction:1|-1; flight:boolean; reduced:boolean }
const ExplorerScreen=lazy(()=>import('./screens/ExplorerScreen.tsx').then(module=>({default:module.ExplorerScreen})))
const ExplorerPassion=lazy(()=>import('./screens/ExplorerScreen.tsx').then(module=>({default:module.ExplorerPassion})))
const PersonalGallery=lazy(()=>import('./screens/PersonalGallery.tsx').then(module=>({default:module.PersonalGallery})))
const FilmFinder=lazy(()=>import('./screens/FilmFinder.tsx').then(module=>({default:module.FilmFinder})))
const FilmPlayers=lazy(()=>import('./screens/FilmPlayers.tsx').then(module=>({default:module.FilmPlayers})))
const AtelierScreen=lazy(()=>import('./screens/AtelierScreen.tsx').then(module=>({default:module.AtelierScreen})))

const screenVariants: Variants = {
 enter: ({direction,flight,reduced}:TransitionContext) => ({opacity:flight||reduced?1:0,x:flight||reduced?0:direction*18,y:0}),
 center: ({reduced}:TransitionContext) => ({opacity:1,x:0,y:0,transition:{duration:reduced?0:.3,ease:[.22,1,.36,1]}}),
 exit: ({direction,flight,reduced}:TransitionContext) => ({opacity:flight?1:0,x:flight||reduced?0:direction*-10,transition:{duration:reduced||flight?0:.12,ease:'easeIn'}}),
}

/** Couleur du décor selon l'écran et les choix du parcours. */
function toneFor(route: Route, flow: Flow): DecorTone {
  const moodTone: DecorTone = flow.mood ? (getMood(flow.mood).energy === 'basse' ? 'calm' : 'warm') : 'mixed'
  switch (route.name) {
    case 'signal':
      return 'calm'
    case 'time':
    case 'passion':
      return moodTone
    case 'activity':
    case 'proof':
      return flow.passion ? (getPassion(flow.passion).tone === 'warm' ? 'warm' : 'calm') : moodTone
    case 'done':
      return 'good'
    case 'progress':
    case 'gallery':
    case 'path':
    case 'challenge':
      return 'warm'
    default:
      return 'mixed'
  }
}

function screenFor(route: Route) {
  switch (route.name) {
    case 'welcome':
      return <WelcomeScreen />
    case 'passions':
      return <PassionsScreen mode={route.mode} />
    case 'moment':
      return <MomentScreen />
    case 'skill':
      return <SkillScreen passion={route.passion} mode={route.mode} />
    case 'home':
      return <HomeScreen />
    case 'shop': return <ShopScreen category={route.category} library={route.library} />
    case 'bonusPiano': return <BonusPianoScreen itemId={route.itemId} />
    case 'learningLesson': return <LearningLessonScreen lessonId={route.lessonId} entryId={route.entryId}/>
    case 'learningNotebooks': return <LearningNotebooks passion={route.passion} review={route.review}/>
    case 'learn': return <ExplorerScreen catalogue/>
    case 'learnPassion': return <ExplorerPassion passion={route.passion} mode="learn"/>
    case 'passionHub': return <ExplorerScreen/>
    case 'exploreCatalogue': return <ExplorerScreen catalogue/>
    case 'passionSpace': return <ExplorerPassion passion={route.passion} mode={route.mode}/>
    case 'profile': return <ProfileScreen />
    case 'settings': return <SettingsScreen />
    case 'testers': return <TestersScreen />
    case 'signal':
      return <SignalScreen />
    case 'time':
      return <TimeScreen />
    case 'ideas': return <IdeasScreen/>
    case 'characters': return <CharacterFeed/>
    case 'filmFinder': return <FilmFinder film={route.film}/>
    case 'filmPlayers': return <FilmPlayers/>
    case 'activityBrief': return <ActivityBriefScreen/>
    case 'creativeSession': return <CreativeSessionScreen/>
    case 'passion':
      return <PassionPickScreen />
    case 'drawing': return <DrawingAtelier initialDuration={route.duration}/>
    case 'drawingNotebook': return <DrawingNotebook/>
    case 'activity':
      return <ActivityScreen />
    case 'proof':
      return <ProofScreen />
    case 'done':
      return <DoneScreen />
    case 'progress':
      return <ProgressScreen />
    case 'atelier':
      return <AtelierScreen focus={route.focus}/>
    case 'gallery':
      return <PersonalGallery passion={route.passion} focus={route.focus}/>
    case 'path': {
      const passion = getPath(route.pathId)?.passion
      return passion&&LEARNING_PASSIONS.some(id=>id===passion)?<ExplorerPassion passion={passion} mode="learn"/>:<ExplorerScreen catalogue/>
    }
    case 'challenge':
      return <ProfileScreen />
  }
}

function Router({ onTone }: { onTone: (tone: DecorTone) => void }) {
  const { route, direction, canGoBack, back } = useNavigation()
  const { state, dispatch } = useAppState()
  const reduced=Boolean(useReducedMotion()),previous=useRef(route.name)
  const transitionContext:TransitionContext={direction,flight:(route.name==='signal'||route.name==='time')&&previous.current==='home',reduced}
  useEffect(()=>{previous.current=route.name},[route.name])
  useEffect(() => {
    if (route.name === 'home' && state.me.user.onboarded && !tutorialSeen(state.me.user)) dispatch({ type: 'tutorial', open: true })
  }, [route.name, state.me.user, dispatch])
  useEffect(() => {
    const shop = state.me.shop
    setShopTheme(undefined)
    syncShopAmbiance(shop?.owned ?? [], shop?.equipped.ambiance)
  }, [state.me.shop])
  const tone = toneFor(route, state.flow)
  useEffect(() => onTone(tone), [tone, onTone])
  // Pendant une activité Musique, Cinéma ou Piano, on écoute, regarde ou joue autre chose : la musique d'ambiance se retire.
  const elsewhere = (route.name === 'learningLesson' && route.lessonId.startsWith('learn-v1-piano-')) || (route.name === 'activity' || route.name === 'proof' || (route.name === 'creativeSession' && state.flow.passion === 'cinema')) && (state.flow.passion === 'musique' || state.flow.passion === 'cinema' || state.flow.passion === 'piano')
  useEffect(() => (elsewhere ? suppressAmbient('activité') : undefined), [elsewhere])
  // Bouton retour natif de Telegram dès qu'on n'est plus sur le premier écran.
  useBackButton(canGoBack ? back : undefined)

  useEffect(() => { document.documentElement.dataset.screen = route.name }, [route.name])

  const key = route.name === 'learningLesson' ? `lesson-${route.lessonId}-${route.entryId??'new'}` : route.name==='learningNotebooks'?`notebooks-${route.passion??'all'}-${route.review??false}` : route.name === 'shop' ? `shop-${route.category ?? 'ambiance'}-${route.library ?? false}` : route.name === 'bonusPiano' ? `bonus-${route.itemId}` : route.name === 'learnPassion' ? `learn-${route.passion}` : route.name === 'passionSpace' ? `space-${route.passion}-${route.mode??'choose'}` : route.name === 'gallery' ? `gallery-${route.passion ?? 'all'}` : route.name === 'passions' ? `passions-${route.mode}` : route.name === 'path' ? `path-${route.pathId}` : route.name === 'skill' ? `skill-${route.passion}` : route.name
  return (
    <>
      <AnimatePresence mode="wait" custom={transitionContext} initial={false} onExitComplete={() => window.scrollTo(0, 0)}>
        <motion.div key={key} custom={transitionContext} variants={screenVariants} initial="enter" animate="center" exit="exit">
          <Suspense fallback={<p role="status" className="p-6 text-center">Minuton prépare ton espace…</p>}>{screenFor(route)}</Suspense>
        </motion.div>
      </AnimatePresence>
      {/* Navigation des six espaces, masquée pendant les activités. */}
      <TabBar />
      {/* Le tutoriel fait visiter les vraies pages : il reste ouvert d'un écran à l'autre. */}
      {state.tutorialOpen && <GuidedTour/>}
      <ContextualGuides/>
    </>
  )
}

/* --------------------------- Démarrage de l'app --------------------------- */

function BootSkeleton() {
  return (
    <div className="flow-boot" aria-busy="true" aria-label="Chargement">
      <Logo height={34}/>
      <FlowStatus boot title="Ton atelier s’ouvre" description="On prépare tes passions." pose="wait"/>
      <div className="flow-boot-skeleton"><Skeleton className="h-14 w-full"/><Skeleton className="h-24 w-full"/><div><Skeleton className="h-24 w-full"/><Skeleton className="h-24 w-full"/></div></div>
    </div>
  )
}

function BootError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const outsideTelegram = !isDeviceMode() && ((error instanceof ApiError && error.code === 'unauthorized') || !canAuthenticate())
  const botUsername = import.meta.env.VITE_BOT_USERNAME as string | undefined
  return (
    <div className="flow-boot flow-boot-error">
      <Logo height={40} />
      <MinutonFigure pose="wait" size={130}/>
      <div className="flow-boot-error-copy"><h1>{outsideTelegram ? 'Ouvre l’app depuis Telegram' : 'Petit souci de connexion'}</h1><p>{outsideTelegram ? 'Scroll-up vit dans Telegram : lance-la depuis le bot, avec le bouton « Ouvrir ».' : 'On n’arrive pas à joindre le serveur. Vérifie ta connexion, puis réessaie.'}</p></div>
      {outsideTelegram ? botUsername && <motion.a href={`https://t.me/${botUsername}`} className={cn(buttonVariants())} whileTap={{ scale: 0.96 }}><Send aria-hidden="true"/>Ouvrir le bot</motion.a> : <Button onClick={onRetry}><RotateCcw aria-hidden="true"/>Réessayer</Button>}
    </div>
  )
}
