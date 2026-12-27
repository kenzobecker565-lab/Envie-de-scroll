/** L'accueil de la passion film : se lancer, ou rouvrir son carnet. */
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowUpRight, ChevronRight, Users } from 'lucide-react'
import { Screen } from '../components/Screen.tsx'
import { MinutonFigure } from '../components/Mascot.tsx'
import { FilmTicket } from '../components/FilmTicket.tsx'
import { useAppState, useNavigation } from '../state/AppState.tsx'
import { api, track } from '../api/client.ts'
import { haptics } from '../telegram/webApp.ts'
import { useGallery } from './useGallery.ts'

export function FilmSpace() {
  const { dispatch } = useAppState(), { push, reset } = useNavigation(), gallery = useGallery('cinema')
  const [reactions, setReactions] = useState(0)
  useEffect(() => { window.scrollTo(0, 0); api.filmEchoes().then(({ items }) => setReactions(items.reduce((sum, item) => sum + item.total, 0))).catch(() => {}) }, [])
  const go = (duration?: 5) => {
    haptics.impact('light'); track('cta', { source: 'film' })
    dispatch({ type: 'newFlow', flow: { fixedPassion: 'cinema', scrollFlow: true, ...(duration ? { duration } : {}) } })
    push({ name: duration ? 'ideas' : 'signal' })
  }
  return <Screen tabs className="film-space">
    <section className="film-hero">
      <div className="film-room"><button type="button" aria-label="Retour à Explorer" onClick={() => reset([{ name: 'home' }, { name: 'passionHub' }])}><ArrowLeft size={22} /></button><MinutonFigure pose="wait" size={146} animated={false} /></div>
      <div className="film-hero-copy"><h1>On parle cinéma&nbsp;?</h1><p>Raconte, devine, regarde, invente.</p><button type="button" className="film-go" onClick={() => go()}>Je me lance<ArrowUpRight size={22} aria-hidden="true" /></button></div>
    </section>
    <button type="button" className="film-quick" onClick={() => go(5)}><span><strong>Juste 5 minutes&nbsp;?</strong><small>Parle d’un film que tu connais déjà.</small></span><ChevronRight size={22} aria-hidden="true" /></button>
    <button type="button" className="film-tonight" onClick={() => { haptics.impact('light'); track('cta', { source: 'film-libre' }); dispatch({ type: 'newFlow', flow: { fixedPassion: 'cinema', scrollFlow: true } }); push({ name: 'filmFinder' }) }}><img src="/art/landscapes/city-hunter.webp" alt="" /><span><strong>Un film, ce soir&nbsp;?</strong><small>Trois propositions selon tes goûts.</small></span><ChevronRight size={22} aria-hidden="true" /></button>
    <button type="button" className="film-others" onClick={() => { haptics.impact('light'); push({ name: 'filmPlayers' }) }}><Users size={30} aria-hidden="true" /><span><strong>Les autres joueurs</strong><small>{reactions ? `${reactions} réaction${reactions > 1 ? 's' : ''} à tes réponses. Réagis aux leurs.` : 'Devine leurs films, vote, réagis.'}</small></span><ChevronRight size={22} aria-hidden="true" /></button>
    <section className="film-list" aria-label="Mon carnet de cinéma">
      <div className="film-row"><h2>Mon carnet</h2>{gallery.items.length > 0 && <button type="button" className="film-link" onClick={() => push({ name: 'gallery', passion: 'cinema' })}>Tout voir</button>}</div>
      {gallery.items.slice(0, 3).map((item) => <FilmTicket key={item.id} item={item} onOpen={() => push({ name: 'gallery', passion: 'cinema', focus: item.id })} />)}
      {gallery.loading && !gallery.items.length && <p className="film-note" role="status">Minuton ouvre ton carnet…</p>}
      {gallery.error && <p className="film-note" role="alert">{gallery.error}</p>}
      {!gallery.loading && !gallery.error && !gallery.items.length && <p className="film-lead" style={{ fontWeight: 450 }}>Ton premier ticket t’attend. Chaque activité en ajoute un.</p>}
    </section>
  </Screen>
}
