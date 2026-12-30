/**
 * La régie commune : le tribunal et son filé, la fenêtre illustrée, la fiche,
 * le vote, les cartons, les sous-titres, le grain. Un épisode fournit ses
 * décors et ses réglages (voir main.js) ; tout est une fonction du temps.
 */
import { clamp, ease, lerp, prog, rng } from '../engine.js'
import { FPS, HEIGHT as H, WIDTH as W, makeCues } from './cues.js'
import { G, clip, defs, glow, lg, rg, soft, svg, txt, vol } from './kit.js'
import { makePerson } from './personnage.js'
import { court } from './commun.js'

export async function jouer(episode) {
const timeline = await (await fetch('timeline.json')).json()
const C = makeCues(timeline)
const { S, E, W: Wd } = C
const SEC = Object.fromEntries(C.sections.map((s) => [s.id, s]))
const LIP = await (await fetch('levres.json')).json().catch(() => ({}))

// L'enveloppe de la voix dit combien la bouche s'ouvre ; les lettres du mot
// disent la forme : rond pour « ou », étiré pour « i », fermé pour m, b, p.

const SHAPE = { a: [0.1, 1], e: [0, 0.75], i: [0.85, 0.7], y: [0.85, 0.7], o: [-0.65, 0.9], u: [-1, 0.6], b: [0, 0], p: [0, 0], m: [0, 0.02], f: [0.2, 0.25], v: [0.2, 0.25] }
const VIS = {}
for (const l of C.lines) {
  VIS[l.id] = l.words.map((w, i) => {
    const t1 = Math.min(l.words[i + 1]?.t ?? l.start + l.dur, w.t + 0.9)
    const s = w.w.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, (c) => (c === '́' || c === '̀' ? '´' : '')).replace(/e´/g, 'i').replace(/´/g, '')
    const k = s.replace(/[^a-z]/g, '').replace(/eau|au/g, 'o').replace(/oi/g, 'ua').replace(/ou|eu/g, 'u').replace(/ai|ei/g, 'e').replace(/[aeo]n|on/g, 'o').replace(/(.)e?[stdx]?$/, '$1')
    return { t0: w.t, t1, seq: [...(k || 'e')].map((c) => SHAPE[c] ?? [0.1, 0.45]) }
  })
}
function shapeAt(l, t) {
  const w = VIS[l.id].findLast((x) => t >= x.t0)
  if (!w) return [0, 0.5]
  return w.seq[Math.min(w.seq.length - 1, Math.max(0, Math.floor(((t - w.t0) / (w.t1 - w.t0)) * w.seq.length)))]
}
function lips(who, t) {
  const l = C.lines.find((x) => x.who === who && t >= x.start && t < x.start + x.dur + 0.12)
  if (!l) return { mouth: 0, wide: 0 }
  const env = LIP[l.id] ?? []
  const i = (t - l.start) * 60
  const e = lerp(env[Math.floor(i)] ?? 0, env[Math.floor(i) + 1] ?? 0, i % 1)
  let wide = 0
  let open = 0
  for (let k = -3; k <= 3; k++) {
    const s = shapeAt(l, t + k * 0.016)
    wide += s[0] / 7
    open += s[1] / 7
  }
  return { mouth: Math.min(1, e * (0.3 + 0.95 * open)), wide: wide * Math.min(1, e * 2) }
}
const speaking = (who, t) => C.lines.some((l) => l.who === who && t >= l.start && t < l.start + l.dur)

// ------------------------------------------------------------------ outils

const back = ease.back(1.8)
const popS = (t, t0, t1 = Infinity, dur = 0.4) => {
  const a = t < t0 ? 0 : back(clamp((t - t0) / dur))
  const b = t1 === Infinity ? 1 : 1 - ease.in3(clamp((t - t1) / 0.2))
  return Math.max(0, a * b)
}
const place = (el, x, y, s = 1, r = 0) => el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(3)}) scale(${Math.max(0.001, s).toFixed(4)})`)
const show = (el, on) => el.setAttribute('display', on ? 'inline' : 'none')
/** Cadre une scène de 1080 × 1920 : le point (cx, cy) vient en (sx, sy). */
const frame = (el, cx, cy, z, sx = 540, sy = 960, rot = 0) => el.setAttribute('transform', `translate(${sx.toFixed(2)} ${sy.toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${z.toFixed(4)}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`)

const stage = document.getElementById('stage')
const root = svg('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, stage)
root.append(defs)
const WIN = { x: 70, y: 330, w: 940, h: 510 }
const LINES = C.lines.filter((l) => l.start >= SEC.tribunal.t0 - 0.5 && l.start < SEC.tribunal.t1)
const gOuv = svg('g', {}, root)
const FF = { cx: 540, cy: 960, z: 1 }
/** La suite des cartons d'une réplique : [mot, texte, genre, corps]. */
const ep = episode({ C, S, E, Wd, SEC, gOuv, frame, place, show, FF, W, H })
const IMPACTS = [[Wd('14', ep.fin.titre[0]) - 0.15, 8], ...ep.IMPACTS]

const gFiche = svg('g', {}, root)
const FI = (() => {
  svg('rect', { x: -400, y: -400, width: 1900, height: 2800, fill: lg([[0, '#ffb27a'], [0.5, '#e0607a'], [1, '#7a2f6a']]) }, gFiche)
  for (let k = 0; k < 9; k++) svg('path', { d: `M -400 ${-60 + k * 250} C 200 ${-90 + k * 250} 800 ${-20 + k * 250} 1500 ${-70 + k * 250}`, fill: 'none', stroke: '#fff', 'stroke-width': 10, opacity: 0.12 }, gFiche)
  glow(gFiche, 540, 760, 1050, '#ffb765', 0.6)
  const card = svg('g', {}, gFiche)
  soft(card, 30, 60, 640, 780, 0.75)
  vol(card, 'M -450 -560 L -190 -560 L -150 -620 L 160 -620 L 200 -560 L 450 -560 Q 470 -560 470 -540 V 580 Q 470 600 450 600 H -450 Q -470 600 -470 580 V -540 Q -470 -560 -450 -560 Z', '#d9a45c', { sh: 0.35, hi: 0.25, rim: '#ffe2a6', rimW: 8 })
  const p = G(card, 0, 10, 1, 0.8)
  svg('rect', { x: -424, y: -540, width: 848, height: 1100, rx: 10, fill: lg([[0, '#fffdf6'], [1, '#e9dfcd']]) }, p)
  svg('rect', { x: -424, y: -540, width: 848, height: 112, rx: 10, fill: lg([[0, '#28407e'], [1, '#172656']]) }, p)
  txt(p, 'FICHE · PRÉVENUE', { y: -464, 'font-size': 56, fill: '#fff' })
  // La photo, sous son trombone.
  const ph = G(p, -196, -200, 1, -4)
  soft(ph, 8, 16, 230, 250, 0.45)
  svg('rect', { x: -190, y: -214, width: 380, height: 430, rx: 8, fill: '#fff' }, ph)
  const pc = clip([['rect', { x: -168, y: -192, width: 336, height: 352 }]])
  const pg = svg('g', { 'clip-path': pc.url }, ph)
  svg('rect', { x: -168, y: -192, width: 336, height: 352, fill: lg([[0, '#8fd0e6'], [1, '#3d7fa8']]) }, pg)
  glow(pg, -60, -120, 200, '#ffffff', 0.5)
  const sol = makePerson(pg, { ...ep.fiche.qui, rim: '#ffffff' })
  for (const [c, w] of [['#6d7690', 13], ['#dfe6f4', 6]]) svg('path', { d: 'M -20 -160 V -250 A 24 24 0 0 1 28 -250 V -140 A 15 15 0 0 1 -2 -140 V -224', fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, ph)
  const rows = ep.fiche.lignes.map(([s, x, y, px, c]) => {
    const g = svg('g', {}, p)
    txt(g, s, { x, y, 'font-size': px, fill: c })
    return g
  })
  const an = svg('g', {}, p)
  svg('rect', { x: -380, y: 62, width: 760, height: 108, rx: 18, fill: '#e6f4ea', stroke: '#2f9f6a', 'stroke-width': 6 }, an)
  txt(an, ep.fiche.bande, { y: 137, 'font-size': 62, fill: '#1f7a4e' })
  const ch = svg('g', {}, p)
  svg('rect', { x: -380, y: 206, width: 760, height: 250, rx: 22, fill: lg([[0, '#ff5a5f'], [1, '#b3142a']]) }, ch)
  txt(ch, ep.fiche.motif[0], { y: 276, 'font-size': ep.fiche.motif[1], fill: '#ffe3df' })
  const pr = svg('g', {}, ch)
  txt(pr, ep.fiche.risque, { y: 404, 'font-size': 108, fill: '#fff' })
  return { card, sol, rows, an, ch, pr }
})()

const gTrib = svg('g', {}, root)
const PRO = court(gTrib, 'proc')
const AVO = court(gTrib, 'avo')
const hot = svg('rect', { x: -100, y: -100, width: 1280, height: 2120, fill: rg([[0, '#ff3a3a', 0], [0.6, '#c4142a', 0.35], [1, '#7a0a1c', 0.85]]), opacity: 0 }, gTrib)
// La lueur des feux, rouge ou verte, qui baigne la salle et les visages.
const lueur = svg('rect', { x: -100, y: -100, width: 1280, height: 2120, opacity: 0, style: 'mix-blend-mode:screen' }, gTrib)
const winAll = svg('g', {}, gTrib)
const winShadow = svg('rect', { fill: '#03020c', opacity: 0.45 }, winAll)
const winBack = svg('rect', { fill: '#0a0c1e' }, winAll)
const wc = clip([['rect', {}]])
const winG = svg('g', { 'clip-path': wc.url }, winAll)
const winHalo = svg('rect', { fill: 'none', 'stroke-width': 34, opacity: 0.28, style: 'mix-blend-mode:screen' }, winAll)
const winEdge = svg('rect', { fill: 'none', 'stroke-width': 9 }, winAll)
/** Un tableau dans la fenêtre. `big` : décor de 1080 × 1920, avec son cadrage. */
const tab = (make) => {
  const g = svg('g', { display: 'none' }, winG)
  return { g, s: make(g) }
}
const TAB = Object.fromEntries(Object.entries(ep.TABS).map(([k, make]) => [k, tab(make)]))
ep.dehors?.(svg('g', {}, winAll))
const file = svg('filter', { id: 'file', x: '-10%', y: '0%', width: '120%', height: '100%' }, defs)
const fileB = svg('feGaussianBlur', { stdDeviation: '0 0' }, file)

const gVote = svg('g', {}, root)
const VO = (() => {
  svg('rect', { x: -400, y: -400, width: 1900, height: 2800, fill: lg([[0, '#2a3a9a'], [0.5, '#2c3c9c'], [1, '#0e1238']]) }, gVote)
  for (let j = 0; j < 17; j++) for (let i = 0; i < 7; i++) svg('rect', { x: -120 + i * 200 + (j % 2) * 100, y: j * 118, width: 192, height: 110, rx: 10, fill: '#4256c0', opacity: 0.4 }, gVote)
  const beam = svg('path', { d: 'M 380 -40 L 700 -40 L 1130 1900 L -50 1900 Z', fill: lg([[0, '#cfe0ff', 0.55], [0.7, '#cfe0ff', 0.1], [1, '#cfe0ff', 0]]), style: 'mix-blend-mode:screen' }, gVote)
  glow(gVote, 540, 980, 620, '#7f9cff', 0.5)
  const actor = svg('g', {}, gVote)
  const sol = makePerson(actor, { ...ep.fiche.qui, rim: '#cfe0ff' })
  const du = svg('g', { style: 'mix-blend-mode:screen' }, gVote)
  const r = rng(71)
  const dust = Array.from({ length: 40 }, () => ({ e: svg('circle', { r: 1.5 + r() * 3.5, fill: '#dfe8ff' }, du), x: 160 + r() * 760, y: r() * 1500, f: r() * 9, v: 12 + r() * 26 }))
  const bars = svg('g', {}, gVote)
  for (let i = 0; i < 8; i++) {
    const x = -143 + i * 190
    svg('rect', { x: x + 14, y: -300, width: 40, height: 2700, fill: '#02030a', opacity: 0.45 }, bars)
    svg('rect', { x, y: -300, width: 36, height: 2700, fill: lg([[0, '#3c4768'], [0.3, '#f2f6ff'], [0.55, '#98a5c8'], [1, '#222a44']], [0, 0, 1, 0]) }, bars)
  }
  for (const y of [420, 1460]) svg('rect', { x: -400, y, width: 1900, height: 40, fill: lg([[0, '#e8eeff'], [0.4, '#8f9cc0'], [1, '#262e4a']]) }, bars)
  svg('rect', { x: -400, y: 1200, width: 1900, height: 1200, fill: lg([[0, '#080b26', 0], [0.4, '#080b26', 0.6], [1, '#080b26', 0.85]]) }, gVote)
  return { sol, dust, bars, beam }
})()

const wash = svg('rect', { width: W, height: H, fill: '#000', opacity: 0 }, root)
const vig = svg('rect', { width: W, height: H, fill: rg([[0.5, '#05020f', 0], [1, '#05020f', 0.42]], [0.5, 0.5, 0.86]) }, root)
// Le haut et le bas restent lisibles sous le bandeau et les sous-titres.
const bas = svg('rect', { y: 1240, width: W, height: 680, fill: lg([[0, '#05020f', 0], [0.4, '#05020f', 0.2], [1, '#05020f', 0.3]]) }, root)
svg('rect', { width: W, height: 360, fill: lg([[0, '#05020f', 0.45], [1, '#05020f', 0]]) }, root)
const flash = svg('rect', { width: W, height: H, fill: '#fff', opacity: 0 }, root)

const ui = document.getElementById('ui')
const tags = []
function tag(html, cls, { t0, t1 = Infinity, x = 540, y = 250, rot = 0, from = 1.8, dur = 0.3 }) {
  const el = document.createElement('div')
  el.className = `tag ${cls}`
  el.innerHTML = html
  ui.append(el)
  const T = { el, t0, t1, x, y, rot, from, dur }
  tags.push(T)
  return T
}
function updateTags(t) {
  for (const T of tags) {
    const s = T.t0 <= 0 && t < 0.3 ? 1 : popS(t, T.t0, T.t1, T.dur)
    T.el.style.visibility = s > 0.01 ? '' : 'hidden'
    if (s <= 0.01) continue
    const a = T.t0 <= 0 ? 1 : clamp((t - T.t0) / T.dur)
    const k = lerp(T.from, 1, ease.out3(a)) * Math.min(1, s)
    T.el.style.opacity = Math.min(1, s * 1.5)
    T.el.style.transform = `translate(${T.x}px, ${T.y + Math.sin(t * 2.2 + T.t0) * 3}px) translate(-50%, -50%) rotate(${T.rot}deg) scale(${k.toFixed(4)})`
  }
}
const KIND = { pill: { rot: -2 }, white: { rot: -3, from: 2.4, dur: 0.2 }, stamp: { rot: -4, from: 2.6, dur: 0.2 } }
/** Une suite de cartons : [instant, texte, genre, corps]. Chacun chasse le précédent. */
const cards = (list, end) => list.forEach(([t0, s, kind, px], k) => {
  const T = tag(s, kind === 'white' ? 'slam white' : kind, { t0, t1: list[k + 1] ? list[k + 1][0] - 0.06 : end, ...KIND[kind] })
  T.el.style.fontSize = `${px}px`
})


for (const [list, end] of ep.cartons) cards(list, end)
if (SEC.fiche) cards([[Wd('03', 'jugee') - 0.05, 'JUGÉE', 'stamp', 96]], SEC.fiche.t1 - 0.1)
for (const [id, list] of Object.entries(ep.duel)) cards(list.map(([word, ...r]) => [word ? Wd(id, ...[].concat(word)) - 0.06 : S(id) + 0.05, ...r]), E(id) + 0.05)

// La sortie : un grand titre, puis des étiquettes [mot, rang, texte, genre, y, angle].
const big = tag(ep.fin.titre[1], 'big white', { t0: Wd('14', ep.fin.titre[0]) - 0.15, y: 276, from: 1.4, dur: 0.5 })
big.el.style.fontSize = `${ep.fin.titre[2]}px`
for (const [w, n, s, cls, y, rot, px] of ep.fin.tags) {
  const e = tag(s, cls, { t0: Wd('14', w, n) - 0.1, y, rot })
  if (px) e.el.style.fontSize = `${px}px`
}
tag('<span class="plus">+</span> ABONNE-TOI', 'subscribe', { t0: Wd('14', 'abonne') - 0.1, y: 1306 })
const badge = ep.partie ? tag(ep.partie, 'pill', { t0: 0, x: 930, y: 112, rot: 3 }) : null
if (badge) badge.el.style.fontSize = '36px'

const who = document.createElement('div')
ui.append(who)

// Gros sous-titres mot à mot : le mot prononcé prend un bloc de couleur.
const capsEl = document.createElement('div')
capsEl.className = 'caps'
ui.append(capsEl)
const CHUNKS = []
for (const line of C.lines) {
  const mine = []
  let cur = null
  line.words.forEach((w, i) => {
    if (!cur || cur.words.length >= 3 || /[,.:;?!…»]$/.test(line.words[i - 1]?.w ?? '')) mine.push((cur = { words: [], who: line.who }))
    cur.words.push({ ...w })
  })
  mine.forEach((c, i) => {
    c.t0 = c.words[0].t - 0.06
    c.t1 = i < mine.length - 1 ? mine[i + 1].words[0].t - 0.06 : line.start + line.dur + 0.2
  })
  CHUNKS.push(...mine)
}
for (const c of CHUNKS) {
  c.el = document.createElement('div')
  c.el.className = `line ${c.who}`
  c.words.forEach((w, i) => {
    w.el = document.createElement('span')
    w.el.className = 'w'
    w.el.textContent = w.w
    w.next = c.words[i + 1]?.t ?? c.t1
    c.el.append(w.el)
  })
  capsEl.append(c.el)
}
function updateCaptions(t) {
  for (const c of CHUNKS) {
    const on = t >= c.t0 && t < c.t1
    c.el.style.display = on ? '' : 'none'
    if (!on) continue
    const enter = ease.back(2)(clamp((t - c.t0) / 0.18))
    c.el.style.transform = `translateY(${((1 - enter) * 40).toFixed(1)}px) scale(${(0.85 + 0.15 * enter).toFixed(3)})`
    for (const w of c.words) {
      const s = t < w.t - 0.05 ? 0 : ease.back(3)(clamp((t - (w.t - 0.05)) / 0.16))
      const on2 = t >= w.t - 0.05 && t < w.next - 0.05
      w.el.style.opacity = s > 0 ? '1' : '0'
      w.el.style.transform = `translateY(${((1 - s) * 30).toFixed(1)}px) scale(${((0.5 + 0.5 * s) * (on2 ? 1.05 : 1)).toFixed(3)}) rotate(${((1 - s) * -6).toFixed(1)}deg)`
      w.el.classList.toggle('on', on2)
    }
  }
}

// --------------------------------------------------------------- la caméra

function shakeAt(t, base = 3) {
  let x = 0
  let y = 0
  for (const [t0, a] of IMPACTS) {
    if (t < t0 || t > t0 + 0.6) continue
    const k = a * Math.exp(-(t - t0) * 8)
    x += k * Math.sin((t - t0) * 70)
    y += k * Math.sin((t - t0) * 53 + 1)
  }
  return [x + base * Math.sin(t * 1.3), y + base * Math.sin(t * 1.1 + 1)]
}
const slam = (t, t0) => Math.max(0.001, ease.back(2)(clamp((t - t0 + 0.08) / 0.28)))

function setRect(el, r, grow = 0, dy = 0) {
  el.setAttribute('x', (r.x - grow).toFixed(1))
  el.setAttribute('y', (r.y - grow + dy).toFixed(1))
  el.setAttribute('width', Math.max(0, r.w + 2 * grow).toFixed(1))
  el.setAttribute('height', Math.max(0, r.h + 2 * grow).toFixed(1))
  el.setAttribute('rx', Math.max(0, r.rx + grow).toFixed(1))
}

/** Un côté de la salle : le décor et l'avocat qui parle pendant la réplique l. */
function cote(l, t, whip) {
  const id = l.id.slice(0, 2)
  const isP = l.who === 'procureur'
  const D = isP ? PRO : AVO
  const u = t - (l.start - 0.12)
  const last = l.words.findLast((w, i) => i > 0 && /[.!?…]$/.test(l.words[i - 1].w)) ?? l.words[0]
  const punch = prog(t, last.t - 0.12, 0.3, ease.out3)
  const [sx, sy] = shakeAt(t)
  const z = (1 + 0.012 * u) * lerp(1, 1.07, punch)
  const drift = (isP ? -1 : 1) * (18 - 9 * u)
  const par = (g, k) => frame(g, 540, 1000, 1 + (z - 1) * k, 540 + sx * k + drift * (1 - k), 1000 + sy * k)
  par(D.far, 0.35)
  par(D.wood, 0.65)
  par(D.actor, 1)
  D.update(t)
  const sp = speaking(l.who, t) ? 1 : 0
  const m = lips(l.who, t)
  const beat = Math.sin(t * 4.6) * 0.5 + Math.sin(t * 2.3 + 1) * 0.5
  // Il parle avec une main, puis l'autre ; il tourne la tête vers la fenêtre.
  const lift = ease.out3(clamp((u - 0.1) / 0.45)) * (1 - 0.5 * prog(t, E(id) - 0.15, 0.3))
  const arm = [lerp(0.12, 0.27, lift) + 0.05 * beat * sp, lerp(0.7, 2.62, lift) + 0.16 * beat * sp]
  const both = id === '13' || id === '11' || id === '05'
  const fort = IMPACTS.reduce((m2, [t0, a]) => (t > t0 && t < t0 + 0.7 && t0 > l.start ? Math.max(m2, (a / 20) * Math.exp(-(t - t0) * 5)) : m2), 0)
  D.who.update(t, {
    x: 540 + 10 * Math.sin(t * 1.1), y: 1206 + 6 * punch - 26 * fort, scale: 1.12 + 0.035 * fort, ...m, brows: ep.BROW[id],
    look: [0.25 * Math.sin(t * 0.8), prog(t, l.start + 0.5, 0.2) * (1 - prog(t, l.start + 1.0, 0.2)) * -0.7],
    turn: (isP ? 0.16 : -0.16) + 0.14 * Math.sin(t * 0.9 + 1), tilt: 2.4 * Math.sin(t * 1.25) + (isP ? -1 : 1) * 1.2 * m.mouth, nod: 0.1 * m.mouth + 0.12 * punch,
    armR: isP || both ? arm : null, armL: !isP ? (both ? [arm[0] - 0.03, arm[1] - 0.1] : arm) : null,
    handR: ep.HAND[id], handL: ep.HAND[id], wristR: 8 * beat, wristL: -8 * beat, seed: isP ? 0.5 : 1.7, lean: 1.6 * Math.sin(t * 1.15) + whip,
  })
}

const PAN = 0.17
function seekTrial(t) {
  const l = LINES.findLast((x) => t >= x.start - 0.12) ?? LINES[0]
  const id = l.id.slice(0, 2)
  const isP = l.who === 'procureur'
  const [sx, sy] = shakeAt(t)
  const n = LINES.indexOf(l)
  // Le filé : la caméra pivote d'un avocat à l'autre, flou horizontal à l'appui.
  const T0 = l.start - 0.12
  const TN = (LINES[n + 1]?.start ?? 1e9) - 0.12
  const late = n > 0 && t < T0 + PAN
  const early = t > TN - PAN
  const p = late ? 0.5 + 0.5 * ease.out3((t - T0) / PAN) : early ? 0.5 * ease.in3((t - TN + PAN) / PAN) : 0
  const dir = (late ? isP : !isP) ? -1 : 1
  const autre = late ? LINES[n - 1] : early ? LINES[n + 1] : null
  const vit = late ? 1 - (t - T0) / PAN : early ? (t - TN + PAN) / PAN : 0
  const mien = !autre ? 0 : late ? dir * 1180 * (1 - p) : -dir * 1180 * p
  const sien = late ? mien - dir * 1180 : mien + dir * 1180
  show(PRO.g, isP || !!autre)
  show(AVO.g, !isP || !!autre)
  cote(l, t, -3 * dir * vit)
  if (autre) cote(autre, t, -3 * dir * vit)
  const mg = isP ? PRO.g : AVO.g
  const ag = isP ? AVO.g : PRO.g
  mg.setAttribute('transform', `translate(${mien.toFixed(1)} 0)`)
  ag.setAttribute('transform', `translate(${sien.toFixed(1)} 0)`)
  winAll.setAttribute('transform', `translate(${mien.toFixed(1)} 0)`)
  if (vit > 0.03) {
    fileB.setAttribute('stdDeviation', `${(70 * vit).toFixed(1)} 0`)
    gTrib.setAttribute('filter', 'url(#file)')
  } else gTrib.removeAttribute('filter')
  const lu = ep.LUEURS.findLast((q) => q[0] === id && t >= q[1])
  lueur.setAttribute('fill', lu ? rg([[0, lu[2], 1], [1, lu[2], 0.25]], [0.5, 0.35, 0.9]) : 'none')
  lueur.setAttribute('opacity', lu ? (lu[3] * (0.85 + 0.15 * Math.sin(t * 5)) * prog(t, lu[1], 0.15)).toFixed(3) : 0)
  hot.setAttribute('opacity', (id === '12' ? 0.9 * prog(t, Wd('12', 'requiers') - 0.1, 0.25) : 0).toFixed(3))

  // La fenêtre. Un plein écran peut commencer juste avant la réplique : on
  // regarde donc aussi la suivante.
  const next = LINES[LINES.indexOf(l) + 1]
  const cand = [...(ep.REEL[id] ?? []).filter(([t0]) => t >= t0)]
  const cur = cand.at(-1)
  for (const k in TAB) show(TAB[k].g, cur?.[1] === k)
  const on = !!cur
  for (const e of [winShadow, winBack, winG, winHalo, winEdge]) show(e, on)
  if (!on) return { cine: 0, id }
  const [t0, name, shot, full, shotFull] = cur
  let k = 0
  if (full) k = prog(t, full[0], full[0] < l.start ? 0.001 : 0.38, ease.io3) * (1 - prog(t, full[1], 0.42, ease.io3))
  const inn = full && full[0] < l.start ? 1 : cand.length > 1 ? 1 : ease.back(1.5)(clamp((t - t0) / 0.34))
  const bob = Math.sin(t * 1.7) * 5
  const penche = 1.1 * Math.sin(t * 1.3) * (1 - k)
  const w0 = { x: WIN.x + (WIN.w * (1 - inn)) / 2, y: WIN.y + (WIN.h * (1 - inn)) / 2 + bob, w: WIN.w * inn, h: WIN.h * inn, rx: 34 }
  const r = { x: lerp(w0.x, 0, k), y: lerp(w0.y, 0, k), w: lerp(w0.w, W, k), h: lerp(w0.h, H, k), rx: lerp(34, 0, k) }
  setRect(wc.els[0], r)
  setRect(winBack, r, 5)
  setRect(winShadow, r, 8, 26)
  setRect(winEdge, r, 1)
  setRect(winHalo, r, 8)
  const col = isP ? '#a9c0ff' : '#ffc58a'
  winEdge.setAttribute('stroke', isP ? '#e6edff' : '#fff0dc')
  winHalo.setAttribute('stroke', col)
  for (const e of [winEdge, winHalo, winShadow]) show(e, k < 0.98)
  const T = TAB[name]
  T.s.update(t, ...(ep.TABARGS[name](t, id) ?? []))
  const cxr = r.x + r.w / 2
  const cyr = r.y + r.h / 2
  if (shot) {
    const f = shotFull ?? { cx: 540, cy: 960, z: 1.0 }
    const push = 1 + 0.018 * (t - t0)
    const zz = lerp(shot.z * inn, f.z, k) * push
    frame(T.g, lerp(shot.cx, f.cx, k), lerp(shot.cy, f.cy, k), zz, cxr + sx * k, cyr + sy * k)
  } else frame(T.g, 0, 0, 1 * (r.w / 990) * (1 + 0.012 * (t - t0)), cxr, cyr)
  // La fenêtre flotte .
  winAll.setAttribute('transform', `translate(${mien.toFixed(1)} 0) rotate(${penche.toFixed(3)} 540 585)`)
  ep.jaillit?.(t, id, k)
  return { cine: k, id }
}

const GRADE = { accueil: ['#000', 0], ecran: ['#000', 0], fiche: ['#ff8a3a', 0.05], tribunal: ['#000', 0], chute: ['#000', 0], vote: ['#3a5aff', 0.05] }

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  const cur = C.sections.findLast((s) => t >= s.t0).id
  const suite = cur === 'vote' && !!ep.fin.scene
  show(gOuv, cur === 'accueil' || cur === 'ecran' || cur === 'chute' || suite)
  show(gFiche, cur === 'fiche')
  show(gTrib, cur === 'tribunal')
  show(gVote, cur === 'vote' && !suite)
  const [sx, sy] = shakeAt(t)
  let light = 1
  let cine = 0
  if (cur === 'accueil' || cur === 'ecran') ep.ouverture(t, shakeAt(t))
  if (cur === 'chute') ep.chute(t, shakeAt(t))
  if (suite) ep.fin.scene(t, shakeAt(t))

  if (cur === 'fiche') {
    const u = t - SEC.fiche.t0
    const a = ease.out4(clamp(u / 0.5))
    frame(gFiche, 540, 960, 1.0 + 0.014 * u, 540 + sx, 960 + sy)
    place(FI.card, 540, lerp(2300, 880, a), 0.93, lerp(14, -2.2, a) + 0.4 * Math.sin(t))
    FI.sol.update(t, { x: 4, y: 74, scale: 0.72, brows: 'worried', look: [0.2, 0], turn: 0.1, seed: 0.8 })
    ;ep.fiche.mots.forEach((w, k) => {
      const s = clamp((t - Wd('03', w) + 0.1) / 0.25)
      FI.rows[k].setAttribute('opacity', s)
      FI.rows[k].setAttribute('transform', `translate(${((1 - ease.out3(s)) * 70).toFixed(1)} 0)`)
    })
    place(FI.an, 0, 116 * (1 - slam(t, Wd('03', ep.fiche.bandeMot))), slam(t, Wd('03', ep.fiche.bandeMot)))
    const c = slam(t, Wd('03', 'jugee'))
    place(FI.ch, 0, 330 * (1 - c), c)
    const q = slam(t, Wd('03', 'risque'))
    place(FI.pr, 0, 366 * (1 - q), q)
  }

  if (cur === 'tribunal') {
    const r = seekTrial(t)
    cine = r.cine
    if (r.cine > 0) light = 1 - 0.8 * r.cine
  }

  if (cur === 'vote' && !suite) {
    const u = t - SEC.vote.t0
    frame(gVote, 540, 960, 1.0 + 0.012 * u, 540 + sx, 960 + sy)
    VO.sol.update(t, { x: 540, y: 1012, scale: 0.8, brows: 'worried', look: [0.15 * Math.sin(t), 0], lids: 0.05, tilt: 2 * Math.sin(t * 0.8), turn: 0.1 * Math.sin(t * 0.7), seed: 2.6, breathe: 1.4 })
    VO.bars.setAttribute('transform', `translate(${(sx * 0.6).toFixed(1)} 0)`)
    VO.beam.setAttribute('opacity', (0.9 + 0.1 * Math.sin(t * 1.7)).toFixed(3))
    for (const d of VO.dust) {
      const y = (((d.y - d.v * t) % 1500) + 1500) % 1500
      d.e.setAttribute('cx', (d.x + Math.sin(t * 0.7 + d.f) * 24).toFixed(1))
      d.e.setAttribute('cy', (150 + y).toFixed(1))
      d.e.setAttribute('opacity', (0.8 * Math.sin((Math.PI * y) / 1500) * (0.6 + 0.4 * Math.sin(t * 2 + d.f))).toFixed(3))
    }
  }

  wash.setAttribute('fill', (ep.GRADE?.[cur] ?? GRADE[cur])[0])
  wash.setAttribute('opacity', (ep.GRADE?.[cur] ?? GRADE[cur])[1])
  vig.setAttribute('opacity', light.toFixed(3))
  bas.setAttribute('opacity', light.toFixed(3))

  // Transitions : un flash pour la preuve, un balayage en biais au changement de voix.
  let f = 0
  for (const s of [...C.sections.filter((x) => x.cut === 'flash'), ...(ep.flashs ?? []).map((t0) => ({ t0 }))]) if (t >= s.t0 && t < s.t0 + 0.28) f = Math.max(f, 0.95 * (1 - (t - s.t0) / 0.28) ** 2)
  for (const [t0, a] of IMPACTS) if (a >= 12 && t >= t0 && t < t0 + 0.12) f = Math.max(f, (a / 60) * (1 - (t - t0) / 0.12))
  flash.setAttribute('opacity', f.toFixed(3))
  updateTags(t)
  const w = C.lines.find((l) => t >= l.start - 0.05 && t < l.start + l.dur && l.who !== 'narrateur')
  who.textContent = w ? (w.who === 'procureur' ? 'LE PROCUREUR' : 'L’AVOCAT DE LA DÉFENSE') : ''
  who.className = `tag who ${w ? w.who : ''}`
  who.style.visibility = w && cine < 0.5 ? '' : 'hidden'
  who.style.transform = 'translate(540px, 1326px) translate(-50%, -50%)'
  updateCaptions(t)
  updateGrain(t)
}

// Grain fin, renouvelé 24 fois par seconde.
const GW = 540
const GH = 960
const grainC = document.createElement('canvas')
grainC.width = GW
grainC.height = GH
grainC.className = 'grain'
stage.append(grainC)
const gctx = grainC.getContext('2d')
const plates = []
for (let k = 0; k < 6; k++) {
  const r = rng(k + 3)
  const im = gctx.createImageData(GW, GH)
  for (let i = 0; i < im.data.length; i += 4) {
    im.data[i] = im.data[i + 1] = im.data[i + 2] = (r() + r()) * 127
    im.data[i + 3] = 20
  }
  plates.push(im)
}
let plate = -1
function updateGrain(t) {
  const k = Math.floor(t * 24) % plates.length
  if (k !== plate) gctx.putImageData(plates[(plate = k)], 0, 0)
}

await document.fonts.ready
await document.fonts.load('900 80px "Figtree Variable"')
seek(0)
return { ready: Promise.resolve(), seek, duration: C.duration, fps: FPS }
}
