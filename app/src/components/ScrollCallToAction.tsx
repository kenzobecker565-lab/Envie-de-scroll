import { useId, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { FlightCraft, useFlightJourney } from './FlightJourney.tsx'

/** A single accessible action with a brief takeoff before the existing flow. */
export function ScrollCallToAction({ onStart }: { onStart: () => void }) {
  const {flying:launching,launch}=useFlightJourney()
  const craft=useRef<HTMLDivElement>(null)
  const labelId=useId()
  const start=()=>{if(craft.current)launch(craft.current,onStart);else onStart()}

  return <section className="flight-scene" data-launching={launching} aria-labelledby={labelId}>
    <h2 className="grand-geste-heading" id={labelId}>J’ai envie<br/>de scroller.</h2>
    <p className="flight-subtitle">Transforme cette envie en une idée.</p>
    <div className="flight-stage" aria-hidden="true">
      <div ref={craft} className="flight-craft"><FlightCraft/></div>
    </div>
    <button type="button" className="grand-geste-cta flight-launch" data-tour-target="swipe"
      data-launching={launching} disabled={launching} aria-busy={launching} onClick={start}>
      <span>Je me lance</span><ArrowUpRight size={30} aria-hidden="true"/>
    </button>
  </section>
}
