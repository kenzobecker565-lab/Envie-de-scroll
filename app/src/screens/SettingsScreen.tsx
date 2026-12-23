import {CarnetHeader} from '../components/CarnetHeader.tsx'
import { useEffect, useState } from 'react'
import { Screen } from '../components/Screen.tsx'
import { SettingsContent, EraseDialog } from '../components/SettingsSheet.tsx'
import { FeedbackDialog } from '../components/FeedbackDialog.tsx'
import { useAppState, useNavigation } from '../state/AppState.tsx'
import { track } from '../api/client.ts'

export function SettingsScreen() {
  const { back, push, reset } = useNavigation()
  const { state, dispatch } = useAppState()
  const [feedback, setFeedback] = useState(false)
  const [erase, setErase] = useState(false)
  useEffect(() => track('settings_open'), [])
  return <Screen tabs className="studio-settings carnet-page harmonized-settings">
    <CarnetHeader title="Mes réglages" subtitle="Un espace à ton image." pose="think" variant="banner" onBack={back}/>
    {state.me.isAdmin && <button type="button" className="studio-setting-row" onClick={() => push({ name: 'testers' })}>Suivi des testeurs · Administrateur</button>}
    <SettingsContent embedded onReplayTutorial={() => { dispatch({ type: 'tutorial', open: true }); reset([{ name: 'home' }]) }} onEditPassions={() => push({ name: 'passions', mode: 'edit' })} onFeedback={() => setFeedback(true)} onErase={() => setErase(true)}/>
    <FeedbackDialog open={feedback} onOpenChange={setFeedback} context="réglages"/>
    <EraseDialog open={erase} onOpenChange={setErase}/>
  </Screen>
}
