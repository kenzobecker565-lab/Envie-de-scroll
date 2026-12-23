/**
 * « Qui dessines-tu ? » : le geste du scroll, mais chaque carte est une idée à
 * dessiner. Le fil apprend de ce qu'on aime, passe ou commence (moteur de goûts).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, Check, ChevronUp, Heart, LoaderCircle, PencilLine, Plus, SlidersHorizontal, X } from 'lucide-react'
import { DURATIONS, MAX_PICKS, originOf, reasonText, recommendCharacters, UNIVERSE_KINDS, UNIVERSES, type CharacterItem, type Duration, type Recommendation, type TasteState, type UniverseKind } from '@scroll-up/shared'
import { Button } from '../components/ui/button.tsx'
import { CharacterReference } from '../components/CharacterReference.tsx'
import { Screen } from '../components/Screen.tsx'
import { MinutonFigure } from '../components/Mascot.tsx'
import { useBackButtonOverlay } from '../telegram/buttons.ts'
import { haptics } from '../telegram/webApp.ts'
import { readCharacterDuration, saveCharacterDuration, useCharacterStart } from '../lib/useCharacterStart.ts'
import { readableOn } from '../lib/readableOn.ts'
import { flushTastes, useTastes } from '../lib/useTastes.ts'
import { useAppState, useNavigation } from '../state/AppState.tsx'
import './CharacterFeed.css'

const BATCH = 5
/** En dessous, on a passé la carte sans la regarder ; au-dessus, on ne conclut rien. */
const SKIP_MS = 4_000
/** Univers montrés d'emblée par famille : le choix doit rester rapide. */
const SHORT_LIST = 8
/** Un nom long, ou un seul mot qui se couperait en grand. */
const isLong = (name: string) => name.length > 13 || name.split(/[ -]/).some((word) => word.length > 10)
const POSES = ['gallery-drawing', 'idea', 'draw', 'cheer'] as const

export function CharacterFeed() {
  const { state } = useAppState(), { back } = useNavigation()
  const { tastes, signal, pick } = useTastes(state.me.user.id)
  const [editing, setEditing] = useState(false), [surprise, setSurprise] = useState(false)
  if (!tastes) return <Screen className="character-feed-loading"><LoaderCircle className="animate-spin" aria-label="Chargement"/></Screen>
  const first = !surprise && !tastes.picks.length && !tastes.log.length
  if (editing || first) return <TastePicker initial={tastes.picks} first={first} onBack={() => (editing ? setEditing(false) : back())} onDone={async (picks) => { await pick(picks).catch(() => {}); setEditing(false) }} onSkip={() => { setSurprise(true); setEditing(false) }}/>
  return <Feed key={tastes.picks.join()} tastes={tastes} signal={signal} onEdit={() => setEditing(true)}/>
}

function Feed({ tastes, signal, onEdit }: { tastes: TasteState; signal: ReturnType<typeof useTastes>['signal']; onEdit: () => void }) {
  const { back } = useNavigation(), { start, starting, error } = useCharacterStart()
  const [duration, setDuration] = useState<Duration>(readCharacterDuration)
  const [cards, setCards] = useState<Recommendation<CharacterItem>[]>(() => recommendCharacters({ picks: tastes.picks, log: tastes.log, count: BATCH }))
  const [active, setActive] = useState(0), [liked, setLiked] = useState<ReadonlySet<string>>(new Set())
  const latest = useRef(tastes); latest.current = tastes
  const list = useRef<HTMLDivElement>(null), since = useRef(performance.now()), judged = useRef(new Set<string>()), previous = useRef(0)

  // La suite se calcule au fil de l'eau, avec les tout derniers gestes.
  useEffect(() => {
    if (active < cards.length - 2) return
    setCards((old) => [...old, ...recommendCharacters({ picks: latest.current.picks, log: latest.current.log, shown: old.map(({ item }) => item.id), count: BATCH })])
  }, [active, cards.length])

  useEffect(() => {
    const from = previous.current
    if (active !== from) {
      const left = cards[from]?.item.id
      if (left && active > from && performance.now() - since.current < SKIP_MS && !judged.current.has(left)) { judged.current.add(left); signal(left, 'skip') }
      previous.current = active; since.current = performance.now(); haptics.selection()
    }
  }, [active, cards, signal])
  useEffect(() => { window.scrollTo(0, 0); return () => flushTastes() }, [])

  const onScroll = useCallback(() => { const node = list.current; if (node) setActive(Math.round(node.scrollTop / node.clientHeight)) }, [])
  const next = () => list.current?.scrollTo({ top: (active + 1) * list.current.clientHeight, behavior: 'smooth' })
  const like = (id: string) => {
    haptics.impact('light')
    if (liked.has(id)) return
    setLiked((old) => new Set(old).add(id)); judged.current.add(id); signal(id, 'like')
  }
  const hide = (id: string) => { haptics.impact('light'); judged.current.add(id); signal(id, 'hide'); next() }
  const draw = (id: string) => { judged.current.add(id); void start(id, duration) }

  return <main className="character-feed">
    <header className="character-feed-bar">
      <button type="button" aria-label="Retour" onClick={back}><ArrowLeft size={22}/></button>
      <h1>Qui dessines-tu&nbsp;?</h1>
      <button type="button" aria-label="Changer mes goûts" onClick={onEdit}><SlidersHorizontal size={20}/></button>
    </header>
    <div ref={list} className="character-feed-list" onScroll={onScroll}>
      {cards.map(({ item, reason }, index) => {
        const { character } = item, [color, accent] = character.colors
        return <article key={item.id} className="character-card" aria-label={`${character.name}, ${originOf(character)}`} inert={index !== active} style={{ '--c': color, '--a': accent, '--on': readableOn(color) } as CSSProperties}>
          {Math.abs(index - active) <= 2 && <>
            <div className="character-hero">
              <span className="character-reason">{reasonText(reason)}</span>
              <div className="character-title"><h2 data-long={isLong(character.name) || undefined}>{character.name}</h2>{originOf(character) !== character.name && <p>{originOf(character)}</p>}</div>
              <MinutonFigure pose={POSES[index % POSES.length]!} size={150} animated={false}/>
            </div>
            <div className="character-sheet">
              {character.signs.length > 0 ? <>
                <h3>Pour qu’on le reconnaisse</h3>
                <ol>{character.signs.map((sign) => <li key={sign}>{sign.charAt(0).toUpperCase() + sign.slice(1)}</li>)}</ol>
                <div className="character-tools">
                  <span className="character-colors" role="img" aria-label="Ses deux couleurs"><i/><i/></span>
                  <CharacterReference character={character.id} className="character-model"/>
                </div>
              </> : <>
                <h3>À ta façon</h3>
                <p className="character-free">Jette un œil au modèle, puis lance-toi.</p>
                <CharacterReference character={character.id} className="character-model-large"/>
              </>}
              <div className="character-time" role="group" aria-label="Durée">{DURATIONS.map((value) => <button key={value} type="button" aria-pressed={duration === value} onClick={() => { setDuration(value); saveCharacterDuration(value); haptics.selection() }}>{value} min</button>)}</div>
              <div className="character-actions">
                <button type="button" className="character-round" aria-label="Pas pour moi" onClick={() => hide(item.id)}><X size={24}/></button>
                <Button className="character-draw" disabled={starting !== undefined} onClick={() => draw(item.id)}>{starting === item.id ? <LoaderCircle className="animate-spin"/> : <PencilLine/>}Je dessine</Button>
                <button type="button" className="character-round" aria-label="J’aime" aria-pressed={liked.has(item.id)} onClick={() => like(item.id)}><Heart size={24}/></button>
              </div>
              {error && index === active && <p className="character-error" role="alert">{error}</p>}
              <p className="character-hint" aria-hidden="true"><ChevronUp size={16}/>{index === 0 ? 'Glisse pour une autre idée' : ''}</p>
            </div>
          </>}
        </article>
      })}
    </div>
  </main>
}

function TastePicker({ initial, first, onBack, onDone, onSkip }: { initial: readonly string[]; first: boolean; onBack: () => void; onDone: (picks: string[]) => Promise<void>; onSkip: () => void }) {
  const [picks, setPicks] = useState<string[]>([...initial]), [open, setOpen] = useState<ReadonlySet<UniverseKind>>(new Set()), [saving, setSaving] = useState(false)
  useBackButtonOverlay(first ? undefined : onBack)
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const groups = useMemo(() => (Object.keys(UNIVERSE_KINDS) as UniverseKind[]).map((kind) => ({ kind, items: UNIVERSES.filter((universe) => universe.kind === kind).sort((a, b) => b.fame - a.fame) })), [])
  const toggle = (id: string) => { haptics.selection(); setPicks((old) => (old.includes(id) ? old.filter((value) => value !== id) : old.length < MAX_PICKS ? [...old, id] : old)) }
  return <main className="taste-picker">
    <header><button type="button" aria-label="Retour" onClick={onBack}><ArrowLeft size={22}/></button><h1>Tu aimes quoi&nbsp;?</h1><p>Touche tes univers préférés. Je te trouve des personnages à dessiner.</p></header>
    {groups.map(({ kind, items }) => <section key={kind} aria-label={UNIVERSE_KINDS[kind]}><h2>{UNIVERSE_KINDS[kind]}</h2><div>{items.filter(({ id }, index) => index < SHORT_LIST || items.length <= SHORT_LIST + 1 || open.has(kind) || initial.includes(id)).map(({ id, name }) => <button key={id} type="button" aria-pressed={picks.includes(id)} onClick={() => toggle(id)}>{picks.includes(id) && <Check size={16}/>}{name}</button>)}{items.length > SHORT_LIST + 1 && !open.has(kind) && <button type="button" className="taste-more" aria-label={`Voir plus : ${UNIVERSE_KINDS[kind]}`} onClick={() => setOpen((old) => new Set(old).add(kind))}><Plus size={16} aria-hidden="true"/>Voir plus</button>}</div></section>)}
    <footer><Button disabled={saving || !picks.length} onClick={() => { setSaving(true); void onDone(picks) }}>{saving ? <LoaderCircle className="animate-spin"/> : <PencilLine/>}{picks.length ? 'Trouver mes personnages' : 'Choisis au moins un univers'}</Button>{first && <button type="button" onClick={onSkip}>Surprends-moi</button>}</footer>
  </main>
}
