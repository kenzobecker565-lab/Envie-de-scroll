/**
 * ============================================================================
 *  « Affaire Classée ? » — Le troisième (≈ 68 s, 1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  1. L'ouverture : la cage d'escalier à deux heures du matin, en coupe. Carole
 *     au rez-de-chaussée devant la porte du dealer, le jerrican à la main ;
 *     son fils de quatorze ans sur la première volée, qu'elle vient de faire
 *     remonter. Ça bouge : elle verse, la flaque gagne sous la porte, le
 *     gamin monte marche à marche, la minuterie clignote, la caméra pousse et
 *     se relève vers la cage noire. Cartons : 02 H 00 → UN DEALER AU
 *     REZ-DE-CHAUSSÉE → SON FILS A 14 ANS.
 *  2. La preuve : le ticket de la station (01 H 12 · 5,00 L), puis la caméra
 *     monte l'escalier avec le feu — la lueur qui gagne, la fumée, les paliers
 *     1, 2, 3 qui défilent — et s'arrête au troisième, sur Yvette debout dans
 *     l'entrebâillement de sa porte.
 *  3. Sa fiche : CAROLE, 39 ans, aide-soignante, 0 condamnation, tampon rouge
 *     « JUGÉE », la peine encourue (la perpétuité).
 *  4. Le procès : un encart par réplique (l'immeuble et sa cage unique, les
 *     mains courantes, l'appel de 2 h 07, le carnet de soins, le plan des
 *     étages, les portes tapées, les trois plaques, le rapport des pompiers,
 *     les barreaux, le choc des deux chiffres).
 *  5. La sortie : les barreaux, le vote, l'abonnement — en une seule fois.
 *
 *  Tout est une fonction du temps : window.__promo.seek(t) dessine l'instant t.
 */

import { clamp, ease, lerp, prog, rng } from '../engine.js'
import { FPS, HEIGHT as H, WIDTH as W, makeCues } from './cues.js'
import { makePerson } from './personnage.js'

const timeline = await (await fetch('timeline.json')).json()
const C = makeCues(timeline)
const { S, E, W: Wd } = C
const SEC = Object.fromEntries(C.sections.map((s) => [s.id, s]))
const LIP = await (await fetch('levres.json')).json().catch(() => ({}))
function mouthOf(who, t) {
  const l = C.lines.find((x) => x.who === who && t >= x.start && t < x.start + x.dur + 0.1)
  if (!l) return 0
  const env = LIP[l.id] ?? []
  const i = (t - l.start) * 60
  const a = env[Math.floor(i)] ?? 0
  const b = env[Math.floor(i) + 1] ?? 0
  return a + (b - a) * (i % 1)
}
const speaking = (who, t) => C.lines.some((l) => l.who === who && t >= l.start && t < l.start + l.dur)

// ------------------------------------------------------------------ outils

const NS = 'http://www.w3.org/2000/svg'
function svg(tag, attrs = {}, parent = null) {
  const el = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
  if (parent) parent.append(el)
  return el
}
const txt = (parent, s, attrs) => {
  const el = svg('text', { 'text-anchor': 'middle', 'font-family': 'Figtree Variable', 'font-weight': 900, ...attrs }, parent)
  el.textContent = s
  return el
}
const mono = (parent, s, attrs) => txt(parent, s, { 'font-family': 'DejaVu Sans Mono, monospace', 'font-weight': 700, ...attrs })
const back = ease.back(1.8)
const popS = (t, t0, t1 = Infinity, dur = 0.4) => {
  const a = t < t0 ? 0 : back(clamp((t - t0) / dur))
  const b = t1 === Infinity ? 1 : 1 - ease.in3(clamp((t - t1) / 0.25))
  return Math.max(0, a * b)
}
const place = (el, x, y, s = 1, r = 0) => el.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${Math.max(0.001, s)})`)
const show = (el, on) => el.setAttribute('display', on ? 'inline' : 'none')
const pts = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

// ------------------------------------------------------------------ la scène

const stage = document.getElementById('stage')
const root = svg('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, stage)
const defs = svg('defs', {}, root)
const grad = (id, stops, attrs = {}) => {
  const g = svg(attrs.r ? 'radialGradient' : 'linearGradient', { id, ...attrs }, defs)
  for (const [o, c, a = 1] of stops) svg('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g)
}
// La cage d'escalier, la nuit.
grad('cageWall', [[0, '#33405a'], [0.5, '#27324a'], [1, '#161e30']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('cageDeep', [[0, '#0a0f1c'], [1, '#1b2438']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('step', [[0, '#39455e'], [1, '#222b3d']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('doorWood', [[0, '#3d2a22'], [1, '#231812']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('minut', [[0, '#ffd79a', 0.72], [0.5, '#ffc877', 0.3], [1, '#ffd79a', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('warm', [[0, '#ffd79a', 0.85], [0.45, '#ffb75e', 0.35], [1, '#ff9f43', 0]], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('fireGlow', [[0, '#ffd166', 0.85], [0.4, '#ff6b2c', 0.45], [1, '#b3232b', 0]], { cx: 0.5, cy: 1, r: 0.9 })
grad('essence', [[0, '#8fa3c0', 0.75], [1, '#4a5a74', 0.55]], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('smoke', [[0, '#aab4c6', 0.6], [0.55, '#8e97a8', 0.28], [1, '#8e97a8', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('paper', [[0, '#fbf8f0'], [1, '#e7e2d6']], { x1: 0, y1: 0, x2: 0, y2: 1 })
// Le tribunal (identité de la série).
grad('court', [[0, '#27305a'], [1, '#121733']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('courtRed', [[0, '#5a1f1a'], [1, '#1e0b08']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('courtDark', [[0, '#141a33'], [1, '#05070f']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('spot', [[0, '#bcd2ff', 0.38], [1, '#bcd2ff', 0]], { cx: 0.5, cy: 0.35, r: 0.55 })
grad('beam', [[0, '#ffe7b0', 0.45], [1, '#ffe7b0', 0]], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('desk', [[0, '#9a6542'], [1, '#6a3f26']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('bar', [[0, '#9aa6c4'], [0.5, '#e6ecff'], [1, '#6c7896']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('vignette', [[0.55, '#000', 0], [1, '#000', 0.68]], { cx: 0.5, cy: 0.45, r: 0.75 })
grad('nightSky', [[0, '#0e1730'], [1, '#2b3a63']], { x1: 0, y1: 0, x2: 0, y2: 1 })
{
  const p = svg('pattern', { id: 'dots', width: 22, height: 22, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(30)' }, defs)
  svg('circle', { cx: 11, cy: 11, r: 4, fill: '#ffffff' }, p)
}

const scenes = []
function scene(id, build) {
  const sec = SEC[id]
  const g = svg('g', {}, root)
  const L = { far: svg('g', {}, g), mid: svg('g', {}, g), actor: svg('g', {}, g), front: svg('g', {}, g), fx: svg('g', {}, g) }
  const s = { ...sec, g, L, ...build(L, sec, g) }
  scenes.push(s)
  return s
}
const bg = (L, fill) => svg('rect', { x: -800, y: -800, width: W + 1600, height: H + 1600, fill }, L.far)

const PROC = { robe: '#c43a2f', hair: 'slick', hairColor: '#1d140e', skin: '#f2c4a0', iris: '#2b1d12' }
const AVO = { robe: '#23262f', jabot: true, hair: 'short', hairColor: '#2a1a10', beard: true, skin: '#d9a07a', iris: '#2b1d12' }
const CAROLE = { robe: '#2f3f52', jabot: false, collar: '#cdbca0', hair: 'bun', hairColor: '#4a3528', female: true, skin: '#e7bb94', iris: '#3b2a1a' }
const CAROLE_BOX = { robe: '#6b7280', jabot: false, collar: '#e5e7eb', hair: 'bun', hairColor: '#4a3528', female: true, skin: '#e7bb94', iris: '#3b2a1a' }
const ENZO = { robe: '#2a3550', jabot: false, hair: 'short', hairColor: '#241a12', skin: '#e0b18a', iris: '#2b1d12', cap: false }
const YVETTE = { robe: '#8d6f9c', jabot: false, collar: '#f0e6ef', hair: 'bun', hairColor: '#d6cec6', female: true, skin: '#eccfb4', iris: '#4a3a2a' }

// ------------------------------------------------- 1 · la cage d'escalier, en coupe
//
// Un seul repère pour les deux premières scènes : la cage est dessinée une fois
// par `cage()`, du rez-de-chaussée au troisième, et c'est la caméra qui monte.
// Un étage fait 860 unités ; un personnage à l'échelle 0,5 en fait 508, soit le
// rapport réel (1,65 m pour 2,60 m). Repères de `makePerson` : haut du crâne
// −336, taille 340, pieds vers 1016. D'où les deux formules ci-dessous.

const FLOOR = (k) => 2480 - 860 * k
const SIDE = (k) => (k % 2 ? -1 : 1)
const NAMES = ['RDC', '1', '2', '3']
const RISE = 43
// Poser quelqu'un debout sur un sol : les pieds sur le sol, la taille masquée
// par le garde-corps (sinon on verrait le buste s'arrêter dans le vide).
const stand = (ground, scale) => ground - 310 - 340 * scale
// La hauteur d'une main courante au-dessus du nez de marche.
const RAIL = 340

// Une volée : vingt marches qui montent de l'étage k à l'étage k+1.
const flightX = (k, u) => lerp(540 - SIDE(k) * 420, 540 + SIDE(k) * 180, u)
function flight(parent, k) {
  const y0 = FLOOR(k)
  const g = svg('g', {}, parent)
  for (let i = 0; i < 20; i++) {
    const x = flightX(k, i / 19)
    const y = y0 - (i + 1) * RISE
    svg('rect', { x: x - 118, y: y, width: 236, height: RISE, fill: 'url(#step)', stroke: '#0a0d16', 'stroke-width': 5 }, g)
    svg('rect', { x: x - 118, y: y, width: 236, height: 9, fill: '#53617e' }, g)
  }
  return g
}

// Tout ce qui est du côté du vide : le garde-corps plein de chaque volée et de
// chaque palier. Dessiné APRÈS les personnages — c'est lui qui les recadre à la
// taille (makePerson est un buste sans jambes) et qui fait lire la cage.
function rails(parent) {
  const g = svg('g', {}, parent)
  for (let k = 0; k <= 3; k++) {
    const y = FLOOR(k)
    if (k === 0) {
      // Le rez-de-chaussée est le hall : pas de vide, pas de garde-corps —
      // sinon il mangerait le pied de la porte, la flaque et les flammes.
      svg('rect', { x: -400, y: y + 42, width: W + 800, height: 1200, fill: '#242e45' }, g)
      svg('rect', { x: -400, y: y + 42, width: W + 800, height: 12, fill: '#0a0e18' }, g)
      continue
    }
    // La tranche sombre sous la dalle du palier. Une bande fine, et pas un pan
    // de 300 : dessinée après les personnages, elle mangeait la tête de celui
    // qui se tient juste en dessous.
    svg('rect', { x: -400, y: y + 42, width: W + 800, height: 64, fill: '#080c16' }, g)
    // Le garde-corps plein du palier : c'est lui qui recadre les bustes.
    svg('rect', { x: 40, y: y - 330, width: 1000, height: 374, fill: '#39465f', stroke: '#0a0d16', 'stroke-width': 6 }, g)
    svg('rect', { x: 40, y: y - 330, width: 1000, height: 120, fill: '#2b3447', opacity: 0.6 }, g)
    for (let i = 1; i < 11; i++) svg('path', { d: `M ${40 + i * 91} ${y - 318} L ${40 + i * 91} ${y + 32}`, stroke: '#28313f', 'stroke-width': 5 }, g)
    svg('rect', { x: 34, y: y - 362, width: 1012, height: 28, rx: 14, fill: '#9aa7c4', stroke: '#0a0d16', 'stroke-width': 6 }, g)
  }
  // Les garde-corps des volées, en diagonale, par-dessus les paliers.
  for (let k = 0; k < 3; k++) {
    const y = FLOOR(k)
    const ax = flightX(k, 0)
    const bx = flightX(k, 1)
    const ay = y - RISE - RAIL
    const by = y - 20 * RISE - RAIL
    svg('polygon', {
      points: pts([[ax, ay + 26], [bx, by + 26], [bx, by + 26 + 420], [ax, ay + 26 + 420]]),
      fill: '#39465f',
      stroke: '#0a0d16',
      'stroke-width': 6,
    }, g)
    for (let i = 1; i < 9; i++) {
      const u = i / 9
      svg('path', { d: `M ${lerp(ax, bx, u)} ${lerp(ay, by, u) + 38} L ${lerp(ax, bx, u)} ${lerp(ay, by, u) + 420}`, stroke: '#28313f', 'stroke-width': 5 }, g)
    }
    svg('path', { d: `M ${ax} ${ay} L ${bx} ${by}`, stroke: '#9aa7c4', 'stroke-width': 24, 'stroke-linecap': 'round' }, g)
  }
  return g
}

// Une porte palière : le battant, la plaque d'étage, le judas, le paillasson.
function palierDoor(parent, k, { num, plaque, ajar = 0 } = {}) {
  const side = SIDE(k)
  const y = FLOOR(k)
  const x = 540 + side * 300
  const g = svg('g', {}, parent)
  svg('rect', { x: x - 168, y: y - 652, width: 336, height: 652, rx: 5, fill: '#1a2132', stroke: '#0a0d16', 'stroke-width': 7 }, g)
  if (ajar) {
    svg('rect', { x: x - 150, y: y - 620, width: 300, height: 620, fill: '#ffd79a' }, g)
    g.slit = svg('rect', { x: x - 150, y: y - 620, width: 210, height: 620, fill: '#fff1d4' }, g)
  }
  const leaf = svg('g', {}, g)
  svg('rect', { x: x - 150, y: y - 620, width: 300, height: 620, fill: 'url(#doorWood)', stroke: '#0a0d16', 'stroke-width': 6 }, leaf)
  svg('rect', { x: x - 120, y: y - 580, width: 240, height: 250, rx: 5, fill: '#2b1d16', opacity: 0.7 }, leaf)
  svg('rect', { x: x - 120, y: y - 296, width: 240, height: 250, rx: 5, fill: '#2b1d16', opacity: 0.7 }, leaf)
  svg('circle', { cx: x + 108, cy: y - 310, r: 14, fill: '#d9a94a' }, leaf)
  svg('circle', { cx: x, cy: y - 490, r: 10, fill: '#0a0d16' }, leaf)
  if (plaque) {
    svg('rect', { x: x - 120, y: y - 438, width: 240, height: 68, rx: 9, fill: '#0f1726', stroke: '#8fa3c0', 'stroke-width': 5 }, leaf)
    txt(leaf, plaque, { x: x, y: y - 390, 'font-size': 36, fill: '#cfdbee' })
  }
  if (ajar) leaf.setAttribute('transform', `translate(${x + 150} ${y}) scale(${ajar} 1) translate(${-x - 150} ${-y})`)
  // La plaque de l'étage, sur le mur, à côté de la porte.
  const pg = svg('g', {}, g)
  svg('rect', { x: x - side * 258 - 56, y: y - 500, width: 112, height: 112, rx: 10, fill: '#16203a', stroke: '#3b4a66', 'stroke-width': 6 }, pg)
  mono(pg, num, { x: x - side * 258, y: y - 420, 'font-size': num.length > 1 ? 42 : 74, fill: '#d9a94a' })
  g.leaf = leaf
  g.x = x
  g.y = y
  return g
}

function cage(L) {
  // Le fond de la cage et ses murs.
  svg('rect', { x: -500, y: -1600, width: W + 1000, height: 5600, fill: 'url(#cageDeep)' }, L.far)
  svg('rect', { x: 40, y: -1600, width: 1000, height: 5600, fill: 'url(#cageWall)' }, L.far)
  for (const s of [-1, 1]) svg('rect', { x: 540 + s * 492 - 26, y: -1600, width: 52, height: 5600, fill: '#0a0e18', opacity: 0.8 }, L.far)
  // La peinture écaillée du mur.
  const rw = rng(17)
  for (let i = 0; i < 70; i++) {
    svg('ellipse', { cx: 70 + rw() * 940, cy: -900 + rw() * 3800, rx: 16 + rw() * 54, ry: 9 + rw() * 26, fill: '#2a3448', opacity: 0.35 }, L.far)
  }
  // Les dalles des paliers.
  for (let k = 0; k <= 3; k++) {
    const y = FLOOR(k)
    svg('rect', { x: 40, y, width: 1000, height: 42, fill: '#323c52', stroke: '#0a0d16', 'stroke-width': 6 }, L.far)
    for (let i = 0; i < 7; i++) svg('rect', { x: 70 + i * 140, y: y + 6, width: 6, height: 30, fill: '#44506b' }, L.far)
  }
  // Les volées, puis les portes.
  for (let k = 0; k < 3; k++) flight(L.mid, k)
  const doors = []
  for (let k = 0; k <= 3; k++) {
    doors.push(palierDoor(L.mid, k, { num: NAMES[k], plaque: k === 3 ? 'Y. MOREAU' : null, ajar: k === 3 ? 0.2 : k === 1 ? 0.46 : 0 }))
  }
  // La minuterie : une applique par palier, et sa flaque de lumière.
  const lamps = []
  for (let k = 0; k <= 3; k++) {
    const y = FLOOR(k) - 520
    const x = 540 - SIDE(k) * 330
    const g = svg('g', {}, L.mid)
    svg('ellipse', { cx: x, cy: y, rx: 380, ry: 540, fill: 'url(#minut)' }, g)
    svg('rect', { x: x - 42, y: y - 32, width: 84, height: 64, rx: 9, fill: '#ffe3b0', stroke: '#0a0d16', 'stroke-width': 7 }, g)
    lamps.push(g)
  }
  // Les boîtes aux lettres, au rez-de-chaussée.
  const bal = svg('g', {}, L.mid)
  for (let i = 0; i < 12; i++) {
    const x = 170 + (i % 4) * 104
    const y = FLOOR(0) - 520 + Math.floor(i / 4) * 92
    svg('rect', { x: x - 48, y: y - 40, width: 96, height: 82, rx: 7, fill: '#2e3c54', stroke: '#0a0d16', 'stroke-width': 6 }, bal)
    svg('rect', { x: x - 33, y: y - 22, width: 66, height: 10, rx: 5, fill: '#0f1726' }, bal)
  }
  return { doors, lamps, bal }
}

// Un jerrican d'essence, poignée en haut, bouchon sur le côté.
function jerrican(parent) {
  const g = svg('g', {}, parent)
  const ink = { stroke: '#1a0a0c', 'stroke-width': 7 }
  svg('rect', { x: -58, y: -70, width: 116, height: 140, rx: 14, fill: '#d6232b', ...ink }, g)
  svg('rect', { x: -40, y: -46, width: 80, height: 40, rx: 8, fill: '#f0585f', opacity: 0.7 }, g)
  svg('path', { d: 'M -34 -70 q 34 -40 68 0', fill: 'none', stroke: '#1a0a0c', 'stroke-width': 14 }, g)
  svg('rect', { x: 34, y: -84, width: 40, height: 26, rx: 7, fill: '#f6c94a', ...ink }, g)
  txt(g, 'SP95', { x: 0, y: 36, 'font-size': 26, fill: '#ffd7d9' })
  return g
}

const CAROLE_S = 0.64
const ENZO_S = 0.62
const YVETTE_S = 0.46
// Accroupie : le bas du buste posé sur la dalle.
const CAROLE_Y = FLOOR(0) + 34 - 340 * CAROLE_S
const CAROLE_X = 672
// Le fils, penché sur le garde-corps du premier.
const ENZO_Y = FLOOR(1) - 330 - 340 * ENZO_S
const ENZO_X = 186

const CAGE = scene('cage', (L) => {
  bg(L, '#05070e')
  const D = cage(L)
  // La flaque, posée sur la dalle, sous la porte du dealer.
  const flaque = svg('ellipse', { cx: 880, cy: FLOOR(0) + 18, rx: 14, ry: 7, fill: '#8fa3c4', opacity: 0.85 }, L.actor)
  const flaqueHi = svg('ellipse', { cx: 858, cy: FLOOR(0) + 12, rx: 8, ry: 4, fill: '#d4e0f2', opacity: 0.6 }, L.actor)
  // Carole, au rez-de-chaussée, devant la porte du dealer.
  const carole = makePerson(L.actor, CAROLE)
  const can = jerrican(L.actor)
  // Le filet d'essence qui coule du bidon.
  const jet = svg('path', { d: '', fill: 'none', stroke: 'url(#essence)', 'stroke-width': 14, 'stroke-linecap': 'round', opacity: 0 }, L.actor)
  // Le fils, sur la première volée, qu'elle vient de faire remonter.
  const enzo = makePerson(L.actor, ENZO)
  // Le souffle dans le froid.
  const breaths = Array.from({ length: 4 }, (_, i) => ({
    el: svg('ellipse', { rx: 20, ry: 13, fill: '#cfdbee', opacity: 0 }, L.actor),
    ph: i * 0.9,
  }))
  // Le côté du vide : c'est lui qui recadre les deux personnages.
  rails(L.actor)
  // Les poussières froides dans la lumière de la minuterie.
  const r = rng(13)
  const motes = Array.from({ length: 40 }, () => ({
    el: svg('circle', { r: 2 + r() * 6, fill: '#ffe3b0' }, L.fx),
    x: 120 + r() * 840,
    y: r(),
    sp: 0.014 + r() * 0.04,
    ph: r() * 6,
    a: 0.1 + r() * 0.3,
  }))
  return { D, carole, can, jet, flaque, flaqueHi, enzo, breaths, motes }
})

// ----------------------------- 2 · la preuve : le ticket, puis la montée du feu

const MONTEE = scene('montee', (L, sec, G) => {
  bg(L, '#05070e')
  const D = cage(L)
  const d3 = D.doors[3]
  // Yvette, debout dans l'entrebâillement du troisième.
  const yvette = makePerson(L.actor, YVETTE)
  rails(L.actor)
  // La lueur du feu, qui monte du rez-de-chaussée.
  const glow = svg('ellipse', { cx: 540, cy: FLOOR(0) - 100, rx: 760, ry: 620, fill: 'url(#fireGlow)', opacity: 0 }, L.fx)
  // Les langues de feu au pied de la porte du dealer.
  const flames = Array.from({ length: 9 }, (_, i) => ({
    el: svg('path', { d: 'M 0 0 q -40 -90 0 -200 q 40 110 0 200 Z', fill: i % 2 ? '#ffd166' : '#ff6b2c', opacity: 0 }, L.fx),
    x: 700 + i * 44,
    ph: i * 0.7,
    s: 0.7 + (i % 3) * 0.4,
  }))
  // La fumée qui remonte la cage.
  const rs = rng(23)
  const smoke = Array.from({ length: 30 }, () => ({
    el: svg('ellipse', { rx: 120, ry: 90, fill: 'url(#smoke)', opacity: 0 }, L.fx),
    x: 160 + rs() * 780,
    y: rs(),
    sp: 0.075 + rs() * 0.1,
    ph: rs() * 6,
    s: 0.7 + rs() * 1.6,
  }))
  // Le ticket de caisse : hors caméra, tenu plein cadre.
  const ticket = svg('g', {}, G)
  const tk = svg('g', { transform: 'rotate(-3)' }, ticket)
  svg('path', {
    d: 'M -210 -400 L 210 -400 L 210 372 l -30 18 l -30 -18 l -30 18 l -30 -18 l -30 18 l -30 -18 l -30 18 l -30 -18 l -30 18 l -30 -18 l -30 18 l -30 -18 Z',
    fill: 'url(#paper)',
    stroke: '#10121a',
    'stroke-width': 8,
  }, tk)
  txt(tk, 'STATION · A 7', { x: 0, y: -330, 'font-size': 40, fill: '#10121a' })
  svg('path', { d: 'M -170 -296 L 170 -296', stroke: '#b9b2a4', 'stroke-width': 6 }, tk)
  mono(tk, '09/02  01:12', { x: 0, y: -236, 'font-size': 44, fill: '#10121a' })
  svg('path', { d: 'M -170 -196 L 170 -196', stroke: '#b9b2a4', 'stroke-width': 6, 'stroke-dasharray': '14 12' }, tk)
  mono(tk, 'POMPE 4', { x: -92, y: -136, 'font-size': 34, fill: '#6b7280' })
  mono(tk, 'SP95-E10', { x: 96, y: -136, 'font-size': 34, fill: '#6b7280' })
  const litres = mono(tk, '5,00 L', { x: 0, y: -40, 'font-size': 104, fill: '#b3232b' })
  mono(tk, 'BIDON', { x: 0, y: 36, 'font-size': 38, fill: '#6b7280' })
  svg('path', { d: 'M -170 86 L 170 86', stroke: '#b9b2a4', 'stroke-width': 6, 'stroke-dasharray': '14 12' }, tk)
  mono(tk, 'TOTAL', { x: -100, y: 152, 'font-size': 38, fill: '#10121a' })
  mono(tk, '8,45', { x: 110, y: 152, 'font-size': 46, fill: '#10121a' })
  mono(tk, 'ESPECES', { x: 0, y: 212, 'font-size': 32, fill: '#6b7280' })
  for (let i = 0; i < 26; i++) svg('rect', { x: -166 + i * 13, y: 258, width: 4 + (i % 3) * 4, height: 72, fill: '#10121a' }, tk)
  return { D, d3, yvette, glow, flames, smoke, ticket, litres }
})

// ------------------------------------------------------- 3 · la fiche de la prévenue

const FICHE = scene('fiche', (L) => {
  bg(L, '#0b0d14')
  svg('circle', { cx: 540, cy: 900, r: 820, fill: '#232a40', opacity: 0.7 }, L.far)
  const card = svg('g', {}, L.mid)
  svg('rect', { x: -420, y: -560, width: 840, height: 1120, rx: 30, fill: '#fbf8f0' }, card)
  svg('rect', { x: -420, y: -560, width: 840, height: 120, rx: 30, fill: '#1d2a5c' }, card)
  txt(card, 'FICHE · PRÉVENUE', { x: 0, y: -480, 'font-size': 48, fill: '#fff' })
  svg('rect', { x: -170, y: -400, width: 340, height: 380, rx: 16, fill: '#c9d6e8' }, card)
  const clip = svg('clipPath', { id: 'photoClip' }, defs)
  svg('rect', { x: -170, y: -400, width: 340, height: 380, rx: 16 }, clip)
  const photo = svg('g', { 'clip-path': 'url(#photoClip)' }, card)
  const carole = makePerson(photo, CAROLE)
  const rows = [
    ['CAROLE', 76, '#1d2a5c'],
    ['39 ANS', 56, '#1d2a5c'],
    ['AIDE-SOIGNANTE · 3 ENFANTS', 42, '#1d2a5c'],
    ['0 CONDAMNATION', 52, '#12a150'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  // Le chef d'accusation et la peine encourue, au bas de la fiche.
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -374, y: 396, width: 748, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'INCENDIE VOLONTAIRE · MORT', { x: 0, y: 444, 'font-size': 38, fill: '#e5484d' })
  txt(charge, 'ELLE RISQUE LA PERPÉTUITÉ', { x: 0, y: 500, 'font-size': 40, fill: '#10121a' })
  return { card, carole, rows, charge }
})

// ---------------------------------------- 4 · le procès : un encart par réplique

const TRIB = scene('tribunal', (L) => {
  const procBg = svg('g', {}, L.far)
  svg('rect', { x: -600, y: -600, width: W + 1200, height: H + 1200, fill: 'url(#court)' }, procBg)
  svg('path', { d: 'M 640 220 L 640 760 L 960 760 L 960 220 A 160 160 0 0 0 640 220 Z', fill: '#3b4a86' }, procBg)
  svg('path', { d: 'M 800 120 L 800 760 M 640 450 L 960 450', stroke: '#27305a', 'stroke-width': 18 }, procBg)
  svg('path', { d: 'M 640 260 L 960 260 L 700 1900 L -200 1900 Z', fill: 'url(#beam)', opacity: 0.5 }, procBg)
  for (let i = 0; i < 9; i++) svg('rect', { x: -200 + i * 180, y: 900, width: 150, height: 1100, rx: 12, fill: '#1a2147', opacity: 0.9 }, procBg)
  const avoBg = svg('g', {}, L.far)
  svg('rect', { x: -600, y: -600, width: W + 1200, height: H + 1200, fill: 'url(#courtRed)' }, avoBg)
  const r = rng(9)
  for (let i = 0; i < 16; i++) svg('circle', { cx: r() * W, cy: 200 + r() * 1100, r: 30 + r() * 90, fill: '#ffb36b', opacity: 0.06 + r() * 0.08 }, avoBg)
  for (let i = 0; i < 6; i++) svg('circle', { cx: 60 + i * 200, cy: 1180, r: 70, fill: '#2a120a' }, avoBg)
  svg('rect', { x: -100, y: 1200, width: W + 200, height: 400, fill: '#2a120a' }, avoBg)
  const hotBg = svg('g', {}, L.far)
  const hotFill = svg('rect', { x: -800, y: -800, width: W + 1600, height: H + 1600, fill: '#b3232b' }, hotBg)
  svg('rect', { x: -800, y: -800, width: W + 1600, height: H + 1600, fill: 'url(#dots)', opacity: 0.12 }, hotBg)
  const proc = makePerson(L.actor, PROC)
  const avo = makePerson(L.actor, AVO)
  svg('rect', { x: -300, y: 1790, width: W + 600, height: 500, fill: 'url(#desk)' }, L.front)
  svg('rect', { x: -300, y: 1780, width: W + 600, height: 26, rx: 10, fill: '#b07a52' }, L.front)
  const P = svg('g', {}, L.fx)
  const prop = (build) => {
    const g = svg('g', { display: 'none' }, P)
    build(g)
    return g
  }

  // 04 · l'immeuble en coupe : vingt-trois logements, une seule cage.
  const immeuble = prop((g) => {
    svg('rect', { x: -300, y: -330, width: 600, height: 660, rx: 14, fill: '#1b2436', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('path', { d: 'M -330 -330 L 0 -440 L 330 -330 Z', fill: '#2b3447', stroke: '#10121a', 'stroke-width': 9 }, g)
    // La cage centrale, en rouge.
    svg('rect', { x: -66, y: -330, width: 132, height: 660, fill: '#3a1216', stroke: '#e5484d', 'stroke-width': 7 }, g)
    for (let k = 0; k < 7; k++) svg('path', { d: `M -60 ${-280 + k * 94} L 60 ${-280 + k * 94}`, stroke: '#e5484d', 'stroke-width': 6, opacity: 0.6 }, g)
    txt(g, '1 SEULE', { x: 0, y: 372, 'font-size': 40, fill: '#e5484d' })
    // Les vingt-trois fenêtres, de part et d'autre.
    g.wins = []
    for (let k = 0; k < 24; k++) {
      if (k === 23) continue
      const col = k % 4
      const row = Math.floor(k / 4)
      const x = (col < 2 ? -250 + col * 92 : 70 + (col - 2) * 92) + 30
      const y = -300 + row * 94
      g.wins.push(svg('rect', { x, y, width: 62, height: 62, rx: 6, fill: '#1a2238', stroke: '#3b4a66', 'stroke-width': 5 }, g))
    }
    const cl = svg('g', { transform: 'translate(0 -500)' }, g)
    svg('circle', { r: 86, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, cl)
    svg('path', { d: 'M 0 0 L 0 -58 M 0 0 L 34 10', stroke: '#10121a', 'stroke-width': 11, 'stroke-linecap': 'round' }, cl)
    mono(cl, '02:00', { x: 0, y: 64, 'font-size': 30, fill: '#6b7280' })
  })

  // 05 · les mains courantes, empilées et tamponnées.
  const mains = prop((g) => {
    g.sheets = []
    for (let k = 0; k < 7; k++) {
      const sh = svg('g', { transform: `translate(${-54 + k * 18} ${150 - k * 46}) rotate(${-7 + k * 2})`, opacity: 0 }, g)
      svg('rect', { x: -230, y: -150, width: 460, height: 300, rx: 10, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 8 }, sh)
      svg('rect', { x: -230, y: -150, width: 460, height: 54, rx: 10, fill: '#1d2a5c' }, sh)
      txt(sh, 'MAIN COURANTE', { x: 0, y: -110, 'font-size': 30, fill: '#fff' })
      for (let i = 0; i < 4; i++) svg('rect', { x: -190, y: -70 + i * 38, width: 360 - (i % 2) * 110, height: 10, rx: 5, fill: '#aeb8c8' }, sh)
      if (k < 5) {
        const st = svg('g', { transform: 'translate(104 70) rotate(-10)' }, sh)
        svg('rect', { x: -96, y: -26, width: 192, height: 52, rx: 8, fill: 'none', stroke: '#e5484d', 'stroke-width': 6 }, st)
        txt(st, 'POINT DE DEAL', { x: 0, y: 12, 'font-size': 22, fill: '#e5484d' })
      }
      g.sheets.push(sh)
    }
    g.total = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -250, y: 240, width: 500, height: 110, rx: 16, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 8 }, g.total)
    txt(g.total, '14 EN 18 MOIS', { x: 0, y: 316, 'font-size': 52, fill: '#fff' })
  })

  // 06 · l'appel d'Yvette aux pompiers, à deux heures sept.
  const appel = prop((g) => {
    svg('rect', { x: -220, y: -330, width: 440, height: 660, rx: 44, fill: '#1b2130', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -178, y: -280, width: 356, height: 560, rx: 18, fill: '#0e1a24', stroke: '#3e5e72', 'stroke-width': 5 }, g)
    mono(g, '02:07', { x: 0, y: -176, 'font-size': 96, fill: '#5fd3e8' })
    svg('rect', { x: -140, y: -120, width: 280, height: 112, rx: 14, fill: '#1b3a2a', stroke: '#12a150', 'stroke-width': 5 }, g)
    mono(g, '18', { x: 0, y: -36, 'font-size': 72, fill: '#5fe39b' })
    txt(g, 'APPEL SORTANT', { x: 0, y: 44, 'font-size': 32, fill: '#8fb4cf' })
    g.ring = svg('g', { opacity: 0 }, g)
    for (let k = 0; k < 3; k++) svg('circle', { cx: 0, cy: -176, r: 150 + k * 60, fill: 'none', stroke: '#5fd3e8', 'stroke-width': 6, opacity: 0.5 - k * 0.14 }, g.ring)
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -230, y: 130, width: 460, height: 120, rx: 16, fill: '#fbf8f0', stroke: '#e5484d', 'stroke-width': 8 }, g.tag)
    txt(g.tag, 'DERRIÈRE', { x: 0, y: 182, 'font-size': 44, fill: '#e5484d' })
    txt(g.tag, 'SA PORTE', { x: 0, y: 232, 'font-size': 44, fill: '#e5484d' })
  })

  // 07 · le carnet de soins : trois matins par semaine, depuis quatre ans.
  const soins = prop((g) => {
    svg('rect', { x: -300, y: -320, width: 600, height: 640, rx: 18, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -300, y: -320, width: 600, height: 96, rx: 18, fill: '#12a150' }, g)
    txt(g, 'CARNET DE SOINS', { x: 0, y: -254, 'font-size': 44, fill: '#fff' })
    txt(g, 'Y. MOREAU · 81 ANS', { x: 0, y: -178, 'font-size': 36, fill: '#1d2a5c' })
    const jours = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
    g.cells = []
    for (let s = 0; s < 4; s++) {
      for (let j = 0; j < 7; j++) {
        const x = -252 + j * 84
        const y = -112 + s * 92
        const on = j === 0 || j === 2 || j === 4
        const c = svg('rect', { x, y, width: 66, height: 66, rx: 12, fill: on ? '#d5f0de' : '#eef1f6', stroke: on ? '#12a150' : '#c7cbd4', 'stroke-width': 5 }, g)
        if (s === 0) txt(g, jours[j], { x: x + 33, y: y - 20, 'font-size': 28, fill: '#6b7280' })
        if (on) svg('path', { d: `M ${x + 16} ${y + 36} l 14 16 l 22 -30`, fill: 'none', stroke: '#12a150', 'stroke-width': 8, 'stroke-linecap': 'round' }, g)
        g.cells.push(c)
      }
    }
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -250, y: 232, width: 500, height: 104, rx: 16, fill: '#12a150' }, g.tag)
    txt(g.tag, 'DEPUIS 4 ANS', { x: 0, y: 302, 'font-size': 50, fill: '#fff' })
  })

  // 08 · le plan de la cage : les étages, les horaires, le troisième entouré.
  const plan = prop((g) => {
    svg('rect', { x: -290, y: -340, width: 580, height: 680, rx: 16, fill: '#0e2436', stroke: '#5fd3e8', 'stroke-width': 8 }, g)
    txt(g, 'CAGE A · PLAN', { x: 0, y: -270, 'font-size': 40, fill: '#9fe3f7' })
    g.rows = ['3e — MOREAU', '2e — 4 LOGEMENTS', '1er — 5 LOGEMENTS', 'RDC — 3 LOGEMENTS'].map((s, k) => {
      const row = svg('g', { transform: `translate(0 ${-170 + k * 118})` }, g)
      svg('rect', { x: -240, y: -42, width: 480, height: 84, rx: 10, fill: '#13364f', stroke: '#2f7fa0', 'stroke-width': 4 }, row)
      txt(row, s, { x: 0, y: 14, 'font-size': 36, fill: '#cfeefd' })
      return row
    })
    g.circle = svg('ellipse', { cx: 0, cy: -170, rx: 290, ry: 72, fill: 'none', stroke: '#e5484d', 'stroke-width': 11, opacity: 0 }, g)
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -230, y: 252, width: 460, height: 100, rx: 14, fill: '#e5484d' }, g.tag)
    txt(g.tag, 'ELLE SAVAIT', { x: 0, y: 320, 'font-size': 50, fill: '#fff' })
  })

  // 09 · les portes du premier et du deuxième, tapées une à une.
  const portes = prop((g) => {
    g.doors = []
    for (let k = 0; k < 6; k++) {
      const x = -230 + (k % 3) * 230
      const y = -190 + Math.floor(k / 3) * 300
      const d = svg('g', { transform: `translate(${x} ${y})` }, g)
      svg('rect', { x: -84, y: -120, width: 168, height: 240, rx: 6, fill: 'url(#doorWood)', stroke: '#10121a', 'stroke-width': 8 }, d)
      svg('circle', { cx: 56, cy: 10, r: 10, fill: '#d9a94a' }, d)
      d.fist = svg('g', { opacity: 0 }, d)
      svg('circle', { cx: -16, cy: -34, r: 42, fill: '#e7bb94', stroke: '#10121a', 'stroke-width': 7 }, d.fist)
      for (let i = 0; i < 3; i++) svg('path', { d: `M -44 ${-52 + i * 18} L 10 ${-52 + i * 18}`, stroke: '#10121a', 'stroke-width': 5, opacity: 0.5 }, d.fist)
      d.knock = svg('g', { opacity: 0 }, d)
      for (let i = 0; i < 3; i++) svg('path', { d: `M ${-96 - i * 22} ${-70 - i * 16} l -26 -16`, stroke: '#ffd166', 'stroke-width': 7, 'stroke-linecap': 'round' }, d.knock)
      g.doors.push(d)
    }
    txt(g, '1er ÉTAGE', { x: -230, y: -330, 'font-size': 34, fill: '#ffd166' })
    txt(g, '2e ÉTAGE', { x: -230, y: -30, 'font-size': 34, fill: '#ffd166' })
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -280, y: 230, width: 560, height: 110, rx: 16, fill: '#fbf8f0', stroke: '#5fd3e8', 'stroke-width': 8 }, g.tag)
    txt(g.tag, '12 JOURS INTUBÉE', { x: 0, y: 302, 'font-size': 48, fill: '#0e5d78' })
  })

  // 10 · les trois plaques : 1 et 2 cochées, le 3 barré.
  const troisPortes = prop((g) => {
    g.marks = []
    for (let k = 0; k < 3; k++) {
      const d = svg('g', { transform: `translate(${-290 + k * 290} 0)` }, g)
      svg('rect', { x: -112, y: -200, width: 224, height: 400, rx: 8, fill: 'url(#doorWood)', stroke: '#10121a', 'stroke-width': 9 }, d)
      svg('rect', { x: -70, y: -168, width: 140, height: 62, rx: 8, fill: '#16203a', stroke: '#3b4a66', 'stroke-width': 5 }, d)
      mono(d, String(k + 1), { x: 0, y: -120, 'font-size': 50, fill: '#d9a94a' })
      svg('circle', { cx: 74, cy: 10, r: 12, fill: '#d9a94a' }, d)
      const m = svg('g', { opacity: 0 }, d)
      if (k < 2) {
        svg('circle', { cx: 0, cy: 70, r: 68, fill: '#12a150', stroke: '#10121a', 'stroke-width': 8 }, m)
        svg('path', { d: 'M -30 70 l 22 26 l 38 -50', fill: 'none', stroke: '#fff', 'stroke-width': 12, 'stroke-linecap': 'round' }, m)
      } else {
        svg('circle', { cx: 0, cy: 70, r: 68, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 8 }, m)
        svg('path', { d: 'M -30 40 L 30 100 M -30 100 L 30 40', stroke: '#fff', 'stroke-width': 13, 'stroke-linecap': 'round' }, m)
      }
      g.marks.push(m)
    }
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -300, y: 240, width: 600, height: 110, rx: 16, fill: '#e5484d' }, g.tag)
    txt(g.tag, "LE 3e, C'ÉTAIT YVETTE", { x: 0, y: 312, 'font-size': 46, fill: '#fff' })
  })

  // 11 · le rapport des pompiers, et sa ligne surlignée.
  const rapport = prop((g) => {
    svg('rect', { x: -310, y: -340, width: 620, height: 680, rx: 16, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -310, y: -340, width: 620, height: 100, rx: 16, fill: '#b3232b' }, g)
    txt(g, 'RAPPORT · SDIS', { x: 0, y: -272, 'font-size': 44, fill: '#fff' })
    for (let k = 0; k < 4; k++) svg('rect', { x: -262, y: -200 + k * 44, width: 520 - (k % 2) * 140, height: 12, rx: 6, fill: '#aeb8c8' }, g)
    g.high = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -268, y: -24, width: 536, height: 126, rx: 10, fill: '#ffd166' }, g.high)
    txt(g.high, '« AU-DESSUS DU 2e,', { x: 0, y: 24, 'font-size': 38, fill: '#10121a' })
    txt(g.high, 'PLUS DE PASSAGE »', { x: 0, y: 76, 'font-size': 38, fill: '#10121a' })
    for (let k = 0; k < 3; k++) svg('rect', { x: -262, y: 136 + k * 44, width: 520 - (k % 2) * 180, height: 12, rx: 6, fill: '#aeb8c8' }, g)
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -260, y: 252, width: 520, height: 104, rx: 14, fill: '#b3232b' }, g.tag)
    txt(g.tag, 'ELLE A ESSAYÉ', { x: 0, y: 322, 'font-size': 48, fill: '#fff' })
  })

  // 12 · les barreaux et la peine requise.
  const barreaux = prop((g) => {
    svg('rect', { x: -330, y: -250, width: 660, height: 500, rx: 16, fill: '#0b0f22', stroke: '#10121a', 'stroke-width': 9 }, g)
    for (let k = 0; k < 7; k++) svg('rect', { x: -288 + k * 92, y: -250, width: 26, height: 500, rx: 13, fill: 'url(#bar)', opacity: 0.85 }, g)
    g.peine = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -250, y: -90, width: 500, height: 180, rx: 18, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 9 }, g.peine)
    txt(g.peine, '20 ANS', { x: 0, y: 40, 'font-size': 122, fill: '#fff' })
  })

  // 13 · le choc des deux chiffres.
  const choc = prop((g) => {
    for (const [s, top, bot, fill] of [[-1, '20', 'ANS', '#e5484d'], [1, '14', 'APPELS', '#ffd166']]) {
      const b = svg('g', { transform: `translate(${s * 250} 0) rotate(${s * 4})` }, g)
      svg('rect', { x: -200, y: -190, width: 400, height: 380, rx: 26, fill: '#0b0f22', stroke: fill, 'stroke-width': 10 }, b)
      txt(b, top, { x: 0, y: 46, 'font-size': 170, fill })
      txt(b, bot, { x: 0, y: 130, 'font-size': 50, fill: '#fff' })
    }
    svg('path', { d: 'M -20 -210 L 30 -60 L -24 -40 L 26 210 L -10 60 L 36 40 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 7 }, g)
  })

  return { procBg, avoBg, hotBg, hotFill, proc, avo, immeuble, mains, appel, soins, plan, portes, troisPortes, rapport, barreaux, choc }
})

// ------------------------------------------------- 5 · la sortie : le vote, l'abonnement

const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, CAROLE_BOX)
  for (let i = 0; i < 9; i++) svg('rect', { x: 20 + i * 130, y: -200, width: 26, height: 2100, rx: 13, fill: 'url(#bar)', opacity: 0.8 }, L.front)
  svg('rect', { x: -100, y: 1700, width: W + 200, height: 400, fill: '#0b0f22' }, L.front)
  return { actor }
})

// Transitions.
const fxTop = svg('g', {}, root)
const iris = svg('circle', { cx: 540, cy: 960, r: 0, fill: '#ffd166' }, fxTop)
const DOTS = []
for (let y = -1; y < 18; y++) for (let x = -1; x < 10; x++) DOTS.push({ el: svg('circle', { cx: x * 120 + (y % 2) * 60, cy: y * 120, r: 0, fill: '#ffd166' }, fxTop), d: (x + y) * 0.011 })
const flash = svg('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff', opacity: 0 }, fxTop)
svg('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#vignette)' }, root)
const freeze = svg('g', { display: 'none' }, root)
svg('rect', { x: 0, y: 0, width: W, height: H, fill: '#000', opacity: 0.35 }, freeze)

// ------------------------------------------------------------------ le texte (HTML)

const ui = document.getElementById('ui')
const tags = []
function tag(html, cls, { t0, t1 = Infinity, x = 540, y = 400, rot = 0, from = 1.8, dur = 0.3 }) {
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
    if (T.update) T.update(t)
    const a = T.t0 <= 0 ? 1 : clamp((t - T.t0) / T.dur)
    const k = lerp(T.from, 1, ease.out3(a)) * Math.min(1, s)
    T.el.style.opacity = Math.min(1, s * 1.5)
    T.el.style.transform = `translate(${T.x}px, ${T.y}px) translate(-50%, -50%) rotate(${T.rot}deg) scale(${k.toFixed(3)})`
  }
}
const fs = (T, px) => ((T.el.style.fontSize = `${px}px`), T)
function counterTag(t0, t1, to, unit, { y = 420, x = 540, fmt = (v) => String(v), dur = 0.7 } = {}) {
  const T = tag(`<span class="num">0</span><span class="unit">${unit}</span>`, 'counter', { t0, t1, y, x, from: 1.3 })
  T.update = (t) => (T.el.querySelector('.num').textContent = fmt(Math.round(to * ease.out3(clamp((t - t0) / dur)))))
  return T
}

// --- Le hook : trois cartons sur un seul plan tenu.
const T_DEALER = Wd('01', 'dealer')
const T_FILS = Wd('01', 'fils')
fs(tag('02 H 00', 'pill red', { t0: 0, t1: T_DEALER - 0.12, y: 250, rot: -2 }), 62)
fs(tag('UN DEALER AU REZ-DE-CHAUSSÉE', 'pill', { t0: T_DEALER - 0.1, t1: T_FILS - 0.1, y: 250, rot: -2 }), 44)
fs(tag('SON FILS A 14 ANS', 'stamp', { t0: T_FILS - 0.05, t1: SEC.cage.t1, y: 240, rot: -5, from: 2.6, dur: 0.2 }), 92)

// --- La preuve : le ticket, puis la montée.
const T_CLIMB = Wd('02', 'quarante') - 0.1
const T_TROIS = Wd('02', 'troisieme') - 0.06
fs(tag('STATION · 01 H 12', 'pill yellow', { t0: Wd('02', 'ticket') - 0.05, t1: T_CLIMB, y: 250, rot: -2 }), 54)
fs(tag("5 LITRES D'ESSENCE", 'slam white', { t0: Wd('02', 'cinq') - 0.06, t1: T_CLIMB, y: 1546, rot: -3, from: 2.4, dur: 0.2 }), 86)
fs(tag("LE FEU MONTE L'ESCALIER", 'slam yellow', { t0: Wd('02', 'feu') - 0.06, t1: T_TROIS, y: 250, rot: -3, from: 2.4, dur: 0.2 }), 68)
fs(tag("AU 3e, QUELQU'UN DORT", 'stamp', { t0: T_TROIS, t1: SEC.montee.t1, y: 252, rot: -6, from: 2.8, dur: 0.2 }), 80)

// --- La fiche.
fs(tag('JUGÉE', 'stamp', { t0: Wd('03', 'aujourdhui') - 0.05, t1: SEC.fiche.t1, x: 790, y: 516, rot: -12, from: 2.8, dur: 0.2 }), 96)

// --- Le duel.
fs(tag('23 LOGEMENTS', 'pill', { t0: Wd('04', 'vingttrois') - 0.1, t1: Wd('04', 'seule') - 0.1, y: 250, rot: -2 }), 56)
fs(tag('UNE SEULE SORTIE', 'slam white', { t0: Wd('04', 'seule') - 0.06, t1: E('04') + 0.1, y: 256, rot: -3, from: 2.4, dur: 0.2 }), 92)
counterTag(Wd('05', 'quatorze') - 0.1, Wd('05', 'fevrier') - 0.1, 14, 'MAINS COURANTES', { y: 262, dur: 0.5 })
fs(tag('SON FILS, PLANTÉ EN BAS', 'slam yellow', { t0: Wd('05', 'fevrier') - 0.06, t1: E('05') + 0.1, y: 256, rot: -3, from: 2.4, dur: 0.2 }), 68)
fs(tag('2 H 07 · ELLE APPELLE', 'pill', { t0: Wd('06', 'appele') - 0.1, t1: Wd('06', 'retrouvee') - 0.1, y: 250, rot: -2 }), 52)
fs(tag('DERRIÈRE SA PORTE', 'slam white', { t0: Wd('06', 'retrouvee') - 0.06, t1: E('06') + 0.1, y: 256, rot: -3, from: 2.6, dur: 0.2 }), 86)
fs(tag("C'ÉTAIT SA PATIENTE", 'pill', { t0: Wd('07', 'connaissait') - 0.1, t1: Wd('07', 'quatre') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('DEPUIS 4 ANS', 'slam yellow', { t0: Wd('07', 'quatre') - 0.06, t1: E('07') + 0.1, y: 256, rot: -3, from: 2.6, dur: 0.2 }), 110)
fs(tag("L'ESCALIER, LES HORAIRES", 'pill', { t0: Wd('08', 'connaissait') - 0.1, t1: Wd('08', 'verse') - 0.1, y: 250, rot: -2 }), 48)
fs(tag('ELLE SAVAIT', 'slam white', { t0: Wd('08', 'verse') - 0.06, t1: E('08') + 0.1, y: 256, rot: -3, from: 2.6, dur: 0.2 }), 124)
fs(tag('TOUTES LES PORTES', 'pill', { t0: Wd('09', 'toutes') - 0.1, t1: Wd('09', 'fumee') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('12 JOURS INTUBÉE', 'slam yellow', { t0: Wd('09', 'fumee') - 0.06, t1: E('09') + 0.1, y: 256, rot: -3, from: 2.6, dur: 0.2 }), 94)
fs(tag('1er · 2e', 'pill', { t0: Wd('10', 'frappe') - 0.1, t1: Wd('10', 'pas') - 0.1, y: 250, rot: -2 }), 62)
fs(tag('PAS AU TROISIÈME', 'slam white', { t0: Wd('10', 'pas') - 0.06, t1: E('10') + 0.1, y: 256, rot: -3, from: 2.6, dur: 0.2 }), 92)
fs(tag('LES POMPIERS L’ONT ÉCRIT', 'pill', { t0: S('11') + 0.05, t1: Wd('11', 'essaye') - 0.1, y: 250, rot: -2 }), 46)
fs(tag('ELLE S’EST EFFONDRÉE', 'slam yellow', { t0: Wd('11', 'effondree') - 0.06, t1: E('11') + 0.1, y: 256, rot: -3, from: 2.4, dur: 0.2 }), 76)
fs(tag('40 PERSONNES DORMAIENT', 'slam white', { t0: Wd('12', 'quarante') - 0.06, t1: Wd('12', 'requiers') - 0.1, y: 372, rot: -2, from: 2.4, dur: 0.2 }), 72)
fs(tag('20 ANS', 'slam yellow', { t0: Wd('13', 'vingt') - 0.06, t1: Wd('13', 'quatorze') - 0.1, y: 356, rot: -3, from: 2.6, dur: 0.2 }), 170)
fs(tag('14 APPELS SANS RÉPONSE', 'slam yellow', { t0: Wd('13', 'quatorze') - 0.06, t1: E('13') + 0.15, y: 356, rot: -3, from: 3, dur: 0.2 }), 78)

// --- La sortie, en une seule fois.
fs(tag('TU ES LE JURÉ', 'big white', { t0: Wd('14', 'jure') - 0.15, y: 320, from: 1.4, dur: 0.5 }), 110)
tag('COUPABLE', 'vote red', { t0: Wd('14', 'coupable') - 0.1, y: 520, rot: -3 })
tag('NON COUPABLE', 'vote blue', { t0: Wd('14', 'coupable', 1) - 0.1, y: 706, rot: 3 })
tag('<span class="plus">+</span> ABONNE-TOI', 'subscribe', { t0: Wd('14', 'vrai') - 0.1, y: 1120 })
fs(tag('LE VERDICT DEMAIN · 20 H', 'pill yellow', { t0: Wd('14', 'verdict') - 0.1, y: 1282 }), 52)

const who = document.createElement('div')
who.className = 'tag who'
ui.append(who)

// Gros sous-titres mot à mot, surlignage sur le mot prononcé.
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
      w.el.style.opacity = s > 0 ? '1' : '0'
      w.el.style.transform = `translateY(${((1 - s) * 30).toFixed(1)}px) scale(${(0.5 + 0.5 * s).toFixed(3)}) rotate(${((1 - s) * -6).toFixed(1)}deg)`
      w.el.classList.toggle('on', t >= w.t - 0.05 && t < w.next - 0.05)
    }
  }
}

// ------------------------------------------------------------------ l'instant t

const T_FREEZE = Wd('02', 'douze') + 0.26
const IMPACTS = [
  [0.05, 8],
  [T_FILS - 0.05, 14],
  [Wd('02', 'cinq') - 0.06, 10],
  [T_FREEZE, 12],
  [T_TROIS, 16],
  [Wd('03', 'aujourdhui') - 0.05, 16],
  [Wd('04', 'seule') - 0.06, 10],
  [Wd('05', 'fevrier') - 0.06, 10],
  [Wd('06', 'retrouvee') - 0.06, 12],
  [Wd('07', 'quatre') - 0.06, 10],
  [Wd('08', 'verse') - 0.06, 12],
  [Wd('09', 'fumee') - 0.06, 10],
  [Wd('10', 'pas') - 0.06, 14],
  [Wd('11', 'effondree') - 0.06, 10],
  [Wd('12', 'quarante') - 0.06, 12],
  [Wd('13', 'vingt') - 0.06, 10],
  [Wd('13', 'quatorze') - 0.06, 16],
  [Wd('14', 'jure') - 0.15, 8],
]
function shakeAt(t, base = 2) {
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
function cam(s, t, { zoom = 1, cx = 540, cy = 960, push = 0.02, hand = 2, rot = 0, from = s.t0 } = {}) {
  const [sx, sy] = shakeAt(t, hand)
  const z = zoom * (1 + push * Math.max(0, t - from))
  const par = (k) => `translate(${540 + sx * k} ${960 + sy * k}) rotate(${rot * k}) scale(${1 + (z - 1) * k}) translate(${-cx} ${-cy})`
  s.L.far.setAttribute('transform', par(0.4))
  s.L.mid.setAttribute('transform', par(0.75))
  s.L.actor.setAttribute('transform', par(1))
  s.L.front.setAttribute('transform', par(1.3))
  s.L.fx.setAttribute('transform', par(1))
}
const TLINES = C.lines.filter((l) => l.start >= SEC.tribunal.t0 - 0.5 && l.start < SEC.tribunal.t1)
const trialLine = (t) => [...TLINES].reverse().find((l) => t >= l.start - 0.12) ?? TLINES[0]
const HOT = { 12: '#1d2a5c', 13: '#b3232b' }

// La minuterie : un clignotement irrégulier, mais identique à chaque image.
const minuterie = (t) => 0.72 + 0.2 * Math.sin(t * 2.3) + 0.08 * Math.sin(t * 17.4) + (Math.sin(t * 5.1) > 0.94 ? -0.45 : 0)

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  for (const s of scenes) s.g.setAttribute('display', t >= s.t0 && t < s.t1 ? 'inline' : 'none')
  const cur = scenes.find((s) => t >= s.t0 && t < s.t1) ?? scenes.at(-1)
  freeze.setAttribute('display', 'none')

  if (cur === CAGE) {
    // Un seul plan, mais qui vit : il part serré sur Carole accroupie au pied de
    // la porte, puis se relève et s'ouvre sur la cage — et le fils apparaît au
    // premier, penché sur le garde-corps, au moment exact où il est nommé.
    const up = prog(t, T_FILS - 0.75, 1.5, ease.io3)
    cam(CAGE, t, {
      zoom: lerp(1.5, 1.8, up),
      cx: lerp(744, 300, up),
      cy: lerp(2168, 1080, up),
      push: 0.006,
      hand: 2.0,
      rot: lerp(0, -0.9, up),
    })
    // Carole verse : le bras bascule, le filet coule, la flaque gagne la porte.
    const pour = prog(t, 0.45, 1.3, ease.io3)
    const stop = prog(t, T_FILS + 0.1, 0.5, ease.io3)
    const open = pour * (1 - stop)
    CAGE.carole.update(t, {
      x: CAROLE_X,
      y: CAROLE_Y,
      scale: CAROLE_S,
      brows: 'determined',
      look: [0.36 - 1.0 * stop, 0.4 - 0.9 * stop],
      armR: [0.74 + 0.5 * open, 1.26 - 0.5 * open],
      armL: [0.1, 0.56],
      seed: 3.1,
      headTilt: 0.14 - 0.3 * stop,
      breathe: 1.6,
    })
    // Le bidon, au bout du bras droit, qui se renverse vers le bas de la porte.
    const canX = CAROLE_X + 190 + 30 * open
    const canY = CAROLE_Y + 128 - 14 * open
    place(CAGE.can, canX, canY, 0.8, lerp(-6, 118, open))
    const landX = 876
    const landY = FLOOR(0) + 14
    CAGE.jet.setAttribute('d', `M ${(canX + 30).toFixed(0)} ${(canY + 16).toFixed(0)} q ${(30 + 14 * Math.sin(t * 4.3)).toFixed(0)} ${((landY - canY) * 0.62).toFixed(0)} ${(landX - canX - 30).toFixed(0)} ${(landY - canY - 16).toFixed(0)}`)
    CAGE.jet.setAttribute('opacity', (open > 0.18 ? 0.85 : 0).toFixed(2))
    const spread = prog(t, 0.8, 2.8, ease.out3)
    CAGE.flaque.setAttribute('rx', (14 + 190 * spread).toFixed(1))
    CAGE.flaque.setAttribute('ry', (7 + 23 * spread).toFixed(1))
    CAGE.flaque.setAttribute('cx', (landX - 48 * spread).toFixed(1))
    CAGE.flaqueHi.setAttribute('rx', (8 + 100 * spread).toFixed(1))
    CAGE.flaqueHi.setAttribute('cx', (landX - 26 - 40 * spread).toFixed(1))
    // Le fils, penché sur le garde-corps du premier : il regarde sa mère, et il
    // recule d'un pas quand elle lui fait signe de monter.
    const back = prog(t, T_FILS + 0.5, 1.0, ease.io3)
    CAGE.enzo.update(t, {
      x: ENZO_X + 34 * back,
      y: ENZO_Y + 54 * back,
      scale: ENZO_S,
      brows: 'sad',
      look: [0.5 - 0.3 * back, 0.72],
      armR: [1.26 + 0.06 * Math.sin(t * 2.2), 0.22],
      armL: [1.3, 0.2],
      seed: 5.4,
      headTilt: 0.3 - 0.1 * back,
      headNod: 0.06 * Math.sin(t * 1.4),
      breathe: 1.4,
    })
    // Le souffle des deux, dans le froid.
    CAGE.breaths.forEach((b, k) => {
      const u = ((t * 0.55 + b.ph) % 1.8) / 1.8
      const from = k < 2 ? [CAROLE_X + 86, CAROLE_Y - 118] : [ENZO_X + 48, ENZO_Y - 118]
      b.el.setAttribute('cx', (from[0] + 54 * u).toFixed(0))
      b.el.setAttribute('cy', (from[1] - 62 * u).toFixed(0))
      b.el.setAttribute('rx', (16 + 34 * u).toFixed(0))
      b.el.setAttribute('ry', (10 + 25 * u).toFixed(0))
      b.el.setAttribute('opacity', (0.32 * Math.sin(Math.PI * u) ** 1.5).toFixed(3))
    })
    // La minuterie, qui clignote.
    const m = minuterie(t)
    for (const g of CAGE.D.lamps) g.setAttribute('opacity', m.toFixed(3))
    for (const mo of CAGE.motes) {
      const u = (mo.y + t * mo.sp) % 1
      mo.el.setAttribute('cx', (mo.x + 26 * Math.sin(t * 0.7 + mo.ph)).toFixed(1))
      mo.el.setAttribute('cy', lerp(FLOOR(0) - 60, FLOOR(0) - 1200, u).toFixed(1))
      mo.el.setAttribute('opacity', (mo.a * m * Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(t * 3 + mo.ph))).toFixed(3))
    }
  }

  if (cur === MONTEE) {
    // Le ticket est tenu plein cadre, puis la caméra monte la cage avec le feu.
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.5
    const tt = frozen ? T_FREEZE : t
    const climb = prog(tt, Wd('02', 'feu') - 0.15, 1.25, ease.io3)
    const land = prog(tt, T_TROIS - 0.2, 0.5, ease.out3)
    cam(MONTEE, tt, {
      zoom: lerp(1.22, 1.14, climb),
      cx: lerp(640, 330, climb),
      cy: lerp(2168, FLOOR(3) - 240, climb),
      push: 0.003,
      hand: frozen ? 0 : lerp(2.2, 5.2, climb) * (1 - 0.72 * land),
      rot: lerp(0, 1.4, climb) * (1 - land),
    })
    // Le ticket : il arrive du bas, il est tenu, il sort par le haut.
    const tkIn = popS(tt, S('02') - 0.05, T_CLIMB, 0.3)
    show(MONTEE.ticket, tkIn > 0.01)
    if (tkIn > 0.01) {
      const out = prog(tt, T_CLIMB, 0.3, ease.in3)
      place(MONTEE.ticket, 540, lerp(1960, 1010, Math.min(1, tkIn)) - 980 * out + 12 * Math.sin(tt * 2.2), Math.min(1.04, tkIn * 1.04), -3 + 1.6 * Math.sin(tt * 1.7))
    }
    MONTEE.litres.setAttribute('opacity', tt > Wd('02', 'cinq') - 0.12 ? 1 : 0.12)
    // Le feu, au pied de la porte : la lueur monte avec la caméra.
    const fire = prog(tt, Wd('02', 'quarante') - 0.1, 0.85, ease.out3)
    MONTEE.glow.setAttribute('opacity', (0.95 * fire).toFixed(3))
    MONTEE.glow.setAttribute('cy', lerp(FLOOR(0) - 100, FLOOR(3) + 560, climb).toFixed(0))
    MONTEE.glow.setAttribute('ry', (620 + 760 * climb).toFixed(0))
    MONTEE.flames.forEach((f, i) => {
      const wob = 1 + 0.32 * Math.sin(tt * 9 + f.ph) + 0.18 * Math.sin(tt * 14.3 + i)
      place(f.el, f.x, FLOOR(0) + 16, f.s * fire * wob, 6 * Math.sin(tt * 6 + f.ph))
      f.el.setAttribute('opacity', (fire * (0.72 + 0.28 * Math.sin(tt * 11 + f.ph))).toFixed(3))
    })
    // La fumée, qui remonte la cage d'un étage à l'autre.
    MONTEE.smoke.forEach((s) => {
      const u = (s.y + tt * s.sp) % 1
      place(s.el, s.x + 110 * Math.sin(tt * 0.6 + s.ph), lerp(FLOOR(0) - 40, FLOOR(3) - 400, u), s.s * (0.6 + 1.1 * u))
      s.el.setAttribute('opacity', (fire * 0.95 * Math.sin(Math.PI * u) ** 0.7).toFixed(3))
    })
    // Yvette, debout dans l'entrebâillement, qui regarde la cage en bas.
    MONTEE.yvette.update(tt, {
      x: MONTEE.d3.x - 54,
      y: FLOOR(3) - 330 - 340 * YVETTE_S,
      scale: YVETTE_S,
      brows: 'sad',
      look: [0.46, 0.44],
      armR: [0.22, 0.72],
      armL: [0.46 + 0.06 * Math.sin(tt * 1.6), 0.6],
      seed: 7.2,
      headTilt: 0.2 + 0.05 * Math.sin(tt * 1.1),
      breathe: 1.2,
    })
    // La fente de lumière de sa porte, et la minuterie des autres paliers.
    const m = minuterie(tt)
    MONTEE.D.lamps.forEach((g, k) => g.setAttribute('opacity', (k === 3 ? 1 : m * (1 - 0.8 * fire)).toFixed(3)))
    MONTEE.d3.slit.setAttribute('opacity', (0.9 + 0.1 * Math.sin(tt * 2.3)).toFixed(3))
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.carole.update(t, { x: 0, y: -120, scale: 0.62, brows: 'neutral', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['carole', 'trenteneuf', 'aidesoignante', 'jamais']
    FICHE.rows.forEach((g, k) => {
      const s = Math.min(1, popS(t, Wd('03', keys[k]) - 0.1, Infinity, 0.3))
      g.setAttribute('opacity', s)
      g.setAttribute('transform', `translate(0 ${(1 - s) * 30})`)
    })
    FICHE.charge.setAttribute('opacity', Math.min(1, popS(t, Wd('03', 'aujourdhui') - 0.1, Infinity, 0.3)))
  }

  if (cur === TRIB) {
    const l = trialLine(t)
    const id = l.id.slice(0, 2)
    const isProc = l.who === 'procureur'
    const hot = HOT[id]
    show(TRIB.procBg, isProc && !hot)
    show(TRIB.avoBg, !isProc && !hot)
    show(TRIB.hotBg, !!hot)
    if (hot) TRIB.hotFill.setAttribute('fill', hot)
    show(TRIB.proc.root, isProc)
    show(TRIB.avo.root, !isProc)
    const last = l.words.findLast((w, i) => i > 0 && /[.!?…]$/.test(l.words[i - 1].w)) ?? l.words[0]
    const punch = hot ? prog(t, l.start - 0.1, 0.25, ease.out3) + 0.6 * prog(t, last.t - 0.1, 0.25, ease.out3) : l.words.length > 6 ? prog(t, last.t - 0.15, 0.25, ease.out3) : 0
    cam(TRIB, t, { zoom: lerp(1.0, 1.14, punch), cy: lerp(980, 900, Math.min(1, punch)), push: 0.025, from: l.start - 0.12 })
    const sp = speaking(l.who, t)
    const beat = Math.sin(t * 5.3) * 0.5 + Math.sin(t * 2.1) * 0.5
    const P = isProc ? TRIB.proc : TRIB.avo
    const m = mouthOf(l.who, t)
    P.update(t, {
      x: 540,
      y: 1170,
      scale: 1.4,
      mouth: m,
      brows: isProc ? (['08', '10', '12'].includes(id) ? 'angry' : 'determined') : ['09', '13'].includes(id) ? 'determined' : ['05', '11'].includes(id) ? 'sad' : 'neutral',
      look: [0, 0],
      armR: [0.35 + (sp ? 0.25 * m + 0.12 * beat : 0), 1.0 + (sp ? 0.3 * beat : 0)],
      armL: [0.25 + (sp ? 0.1 * beat : 0), 1.2 + (sp ? 0.25 * Math.sin(t * 4.1) : 0)],
      seed: isProc ? 0.5 : 1.7,
      headTilt: 0.04 * Math.sin(t * 1.2),
    })
    const prop = (el, on, t0, t1, x, y, s, r = 0) => {
      const v = on ? popS(t, t0, t1, 0.35) : 0
      show(el, v > 0.01)
      if (v > 0.01) place(el, x, y + 8 * Math.sin(t * 2), v * s, r)
      return v
    }
    if (prop(TRIB.immeuble, id === '04', S('04') - 0.1, E('04') + 0.05, 540, 600, 0.66) > 0) {
      const u = prog(t, Wd('04', 'vingttrois') - 0.1, 1.1, ease.out3)
      TRIB.immeuble.wins.forEach((wn, k) => wn.setAttribute('fill', k < u * 23 ? '#ffd166' : '#1a2238'))
    }
    if (prop(TRIB.mains, id === '05', S('05') - 0.1, E('05') + 0.05, 540, 560, 0.66) > 0) {
      TRIB.mains.sheets.forEach((sh, k) => sh.setAttribute('opacity', t > S('05') + 0.1 + k * 0.1 ? 1 : 0))
      TRIB.mains.total.setAttribute('opacity', t > Wd('05', 'dixhuit') - 0.1 ? 1 : 0)
    }
    if (prop(TRIB.appel, id === '06', Wd('06', 'appele') - 0.25, E('06') + 0.05, 540, 580, 0.66) > 0) {
      const rg = prog(t, Wd('06', 'pompiers') - 0.15, 0.6, ease.out3)
      TRIB.appel.ring.setAttribute('opacity', (0.9 * (1 - rg)).toFixed(2))
      TRIB.appel.ring.setAttribute('transform', `scale(${(0.4 + rg).toFixed(2)})`)
      TRIB.appel.tag.setAttribute('opacity', t > Wd('06', 'retrouvee') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.soins, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 580, 0.64) > 0) {
      const u = prog(t, Wd('07', 'soins') - 0.1, 1.0, ease.out3)
      TRIB.soins.cells.forEach((c, k) => c.setAttribute('opacity', k < u * 28 ? 1 : 0.18))
      TRIB.soins.tag.setAttribute('opacity', t > Wd('07', 'quatre') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.plan, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 580, 0.64) > 0) {
      TRIB.plan.circle.setAttribute('opacity', t > Wd('08', 'connaissait') - 0.1 ? 1 : 0)
      TRIB.plan.tag.setAttribute('opacity', t > Wd('08', 'verse') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.portes, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 600, 0.64) > 0) {
      const u = prog(t, S('09') + 0.1, 1.5, ease.out3)
      TRIB.portes.doors.forEach((d, k) => {
        const on = u * 6 > k
        d.fist.setAttribute('opacity', on ? 1 : 0)
        d.knock.setAttribute('opacity', on ? (0.4 + 0.6 * Math.abs(Math.sin(t * 13 + k))).toFixed(2) : 0)
      })
      TRIB.portes.tag.setAttribute('opacity', t > Wd('09', 'intubee') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.troisPortes, id === '10', S('10') - 0.1, E('10') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.troisPortes.marks.forEach((mk, k) =>
        mk.setAttribute('opacity', t > (k < 2 ? Wd('10', 'frappe') + 0.1 + k * 0.3 : Wd('10', 'pas') - 0.06) ? 1 : 0),
      )
      TRIB.troisPortes.tag.setAttribute('opacity', t > Wd('10', 'yvette') - 0.12 ? 1 : 0)
    }
    if (prop(TRIB.rapport, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 580, 0.64) > 0) {
      TRIB.rapport.high.setAttribute('opacity', t > Wd('11', 'audessus') - 0.1 ? 1 : 0)
      TRIB.rapport.tag.setAttribute('opacity', t > Wd('11', 'essaye') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.barreaux, id === '12', S('12') - 0.1, E('12') + 0.05, 540, 600, 0.76) > 0) {
      TRIB.barreaux.peine.setAttribute('opacity', t > Wd('12', 'requiers') - 0.1 ? 1 : 0)
    }
    prop(TRIB.choc, id === '13', Wd('13', 'vingt') - 0.15, E('13') + 0.1, 540, 620, 0.68)
  }

  if (cur === VOTE) {
    cam(VOTE, t, { zoom: 1.0, cy: 1000, push: 0.015 })
    VOTE.actor.update(t, { x: 540, y: 1360, scale: 1.1, brows: 'sad', look: [0, -0.2], armR: [0.1, 0.8], armL: [0.1, 0.8], seed: 2.6, headNod: 0.05 })
  }

  // Transitions.
  let f = 0
  for (const s of C.sections.filter((x) => x.cut === 'flash')) if (t >= s.t0 && t < s.t0 + 0.25) f = Math.max(f, 0.9 * (1 - (t - s.t0) / 0.25) ** 2)
  for (const [t0, a] of IMPACTS) if (a >= 10 && t >= t0 && t < t0 + 0.1) f = Math.max(f, 0.35 * (1 - (t - t0) / 0.1))
  flash.setAttribute('opacity', f.toFixed(3))
  for (const { el, d } of DOTS) {
    let r = 0
    for (const s of C.sections.filter((x) => x.cut === 'wipe')) {
      const u = t - (s.t0 - 0.24) - d
      if (u > 0 && u < 0.48) r = 96 * Math.sin(Math.PI * (u / 0.48))
    }
    el.setAttribute('r', r.toFixed(1))
  }
  let ir = 0
  for (const l of TLINES.slice(1)) {
    const q = t - (l.start - 0.12)
    if (q > -0.1 && q < 0.12) ir = q < 0 ? lerp(0, 1400, ease.in3(clamp((q + 0.1) / 0.1))) : lerp(1400, 0, ease.out3(clamp(q / 0.12)))
  }
  iris.setAttribute('r', ir)

  updateTags(t)
  const w = C.lines.find((l) => t >= l.start - 0.05 && t < l.start + l.dur && (l.who === 'procureur' || l.who === 'avocate'))
  who.textContent = w ? (w.who === 'procureur' ? 'LE PROCUREUR' : 'L’AVOCAT DE LA DÉFENSE') : ''
  who.className = `tag who ${w ? w.who : ''}`
  who.style.visibility = w ? '' : 'hidden'
  who.style.transform = 'translate(540px, 1310px) translate(-50%, -50%)'
  updateCaptions(t)
  updateGrain(t, cur === MONTEE ? 18 : cur === CAGE ? 17 : 13)
}

// Grain (plus fort dans la cage de nuit et dans la fumée).
const grainC = document.createElement('canvas')
grainC.width = 270
grainC.height = 480
grainC.className = 'grain'
stage.append(grainC)
const gctx = grainC.getContext('2d')
const gimg = gctx.createImageData(270, 480)
function updateGrain(t, a) {
  const r = rng(Math.floor(t * FPS) + 3)
  for (let i = 0; i < gimg.data.length; i += 4) {
    const v = r() * 255
    gimg.data[i] = gimg.data[i + 1] = gimg.data[i + 2] = v
    gimg.data[i + 3] = a
  }
  gctx.putImageData(gimg, 0, 0)
}

const ready = (async () => {
  await document.fonts.ready
  await document.fonts.load('900 80px "Figtree Variable"')
  seek(0)
})()
window.__promo = { ready, seek, duration: C.duration, fps: FPS }
