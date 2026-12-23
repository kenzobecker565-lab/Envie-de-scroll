import { useNavigation } from '../state/AppState.tsx'
import '../screens/CharacterFeed.css'

export function HomeCharacter() {
  const { push } = useNavigation()
  return <button className="inspire-banner" onClick={()=>push({name:'characters'})}>
    <span><strong>DESSIN</strong>En manque<br/>d’inspiration ?<small>Trouver un personnage ↗</small></span>
    <img alt="" src="/art/minuton-gallery-drawing.webp"/>
  </button>
}
