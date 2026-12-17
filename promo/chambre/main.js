/**
 * ============================================================================
 *  « Affaire Classée ? » — La chambre 214 (≈ 74 s, 1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  1. L'ouverture : UN SEUL TABLEAU TENU, avec un lent travelling avant — le
 *     couloir de l'hôtel la nuit, la moquette qui fuit vers la chambre 214
 *     entrouverte, la bande de lumière chaude, l'ombre allongée de quelqu'un
 *     dans l'encadrement, deux petites chaussures posées sur la moquette, et
 *     le chariot de ménage au premier plan. Ce qui tient le plan, c'est le
 *     carton du haut qui change toutes les deux secondes :
 *       PENDANT 5 MOIS → UNE MÈRE · UN FILS DE 6 ANS → CHAMBRE 214
 *  2. La preuve : le logiciel de l'hôtel, la chambre 214 qui bascule en
 *     « HORS SERVICE · FUITE D'EAU », le compteur ×148, puis le lit refait.
 *  3. Sa fiche : SYLVIE, 49 ans, femme de chambre depuis 22 ans, 0
 *     avertissement, tampon rouge « JUGÉE », la peine encourue.
 *  4. Le procès : un encart par réplique (le passe, la Clio, le badge de
 *     Delphine, la lettre, le casier vide, la balance, le 115, les relevés,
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
// Le couloir de nuit.
grad('hallWall', [[0, '#223049'], [0.55, '#16203a'], [1, '#0a0f1e']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('hallCeil', [[0, '#0a0f1e'], [1, '#1b2740']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('carpet', [[0, '#7c2a35'], [0.5, '#5c1e28'], [1, '#2c0e14']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('warm', [[0, '#ffd79a', 0.85], [0.45, '#ffb75e', 0.35], [1, '#ff9f43', 0]], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('sconce', [[0, '#ffd79a', 0.5], [1, '#ffd79a', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('doorWood', [[0, '#3d2a22'], [1, '#231812']], { x1: 0, y1: 0, x2: 1, y2: 0 })
// L'écran du logiciel.
grad('screen', [[0, '#24395e'], [1, '#0d1830']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('lampGlow', [[0, '#ffe3b0', 0.65], [1, '#ffe3b0', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('bedroom', [[0, '#3d3353'], [1, '#191326']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('duvet', [[0, '#fbf8f0'], [1, '#c9cfdb']], { x1: 0, y1: 0, x2: 0, y2: 1 })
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
  const s = { ...sec, g, L, ...build(L, sec) }
  scenes.push(s)
  return s
}
const bg = (L, fill) => svg('rect', { x: -800, y: -800, width: W + 1600, height: H + 1600, fill }, L.far)

const PROC = { robe: '#c43a2f', hair: 'slick', hairColor: '#1d140e', skin: '#f2c4a0', iris: '#2b1d12' }
const AVO = { robe: '#23262f', jabot: true, hair: 'short', hairColor: '#2a1a10', beard: true, skin: '#d9a07a', iris: '#2b1d12' }
const SYLVIE = { robe: '#4f6f80', jabot: false, collar: '#eef2f6', hair: 'bun', hairColor: '#6a5a4c', female: true, skin: '#e7bb94', iris: '#3b2a1a' }
const SYLVIE_BOX = { robe: '#6b7280', jabot: false, collar: '#e5e7eb', hair: 'bun', hairColor: '#6a5a4c', female: true, skin: '#e7bb94', iris: '#3b2a1a' }

// ------------------------------------------------------- 1 · le couloir, la nuit
//
// Perspective à un point : le mur du fond porte la chambre 214, les deux murs
// latéraux fuient vers la caméra. « u » est la profondeur, 0 au fond, 1 au ras
// de l'objectif ; la courbe u^1.7 donne l'écrasement du grand-angle.

const FW = { x0: 352, x1: 728, y0: 726, y1: 1216 }
const dep = (u) => u ** 1.7
const railX = (side, u) => lerp(side < 0 ? FW.x0 : FW.x1, side < 0 ? -240 : 1320, dep(u))
const railTop = (u) => lerp(FW.y0, -300, dep(u))
const railBot = (u) => lerp(FW.y1, 2220, dep(u))
const wallY = (u, f) => lerp(railTop(u), railBot(u), f)
const runHalf = (u) => lerp(126, 620, dep(u))

// Une porte sur un mur latéral, entre les profondeurs u0 et u1.
function sideDoor(parent, side, u0, u1, num) {
  const g = svg('g', {}, parent)
  svg('polygon', {
    points: pts([
      [railX(side, u0), wallY(u0, 0.14)],
      [railX(side, u1), wallY(u1, 0.14)],
      [railX(side, u1), wallY(u1, 0.98)],
      [railX(side, u0), wallY(u0, 0.98)],
    ]),
    fill: 'url(#doorWood)',
    stroke: '#0a0d16',
    'stroke-width': 4,
  }, g)
  // Un montant clair côté lumière, pour détacher la porte du mur.
  svg('polygon', {
    points: pts([
      [railX(side, u0), wallY(u0, 0.14)],
      [railX(side, u0) + side * 7, wallY(u0, 0.14)],
      [railX(side, u0) + side * 7, wallY(u0, 0.98)],
      [railX(side, u0), wallY(u0, 0.98)],
    ]),
    fill: '#6a4f3c',
    opacity: 0.8,
  }, g)
  const um = (u0 + u1) / 2
  mono(g, num, {
    x: lerp(railX(side, u0), railX(side, u1), 0.5),
    y: wallY(um, 0.3),
    'font-size': Math.max(11, 13 + 33 * dep(um)),
    fill: '#d9a94a',
    opacity: 0.9,
  })
  return g
}

// Une applique murale : la petite lampe, et la flaque de lumière sur le mur.
function sconce(parent, side, u) {
  const g = svg('g', {}, parent)
  const x = railX(side, u)
  const y = wallY(u, 0.26)
  const s = 0.3 + 1.5 * dep(u)
  svg('ellipse', { cx: x, cy: y, rx: 150 * s, ry: 230 * s, fill: 'url(#sconce)' }, g)
  svg('polygon', { points: pts([[x - 16 * s, y - 20 * s], [x + 16 * s, y - 20 * s], [x + 24 * s, y + 18 * s], [x - 24 * s, y + 18 * s]]), fill: '#ffe3b0', opacity: 0.9 }, g)
  return g
}

// Le chariot de ménage : deux étages, le sac à linge, les serviettes, le balai.
function chariot(parent) {
  const g = svg('g', {}, parent)
  const ink = { stroke: '#0a0d16', 'stroke-width': 7 }
  // Le bâti.
  for (const x of [-210, 210]) svg('rect', { x: x - 11, y: -320, width: 22, height: 360, rx: 10, fill: '#8a93a6', ...ink }, g)
  svg('rect', { x: -230, y: -30, width: 460, height: 26, rx: 10, fill: '#9aa6bb', ...ink }, g)
  svg('rect', { x: -230, y: -330, width: 460, height: 26, rx: 10, fill: '#aeb9cc', ...ink }, g)
  // Le sac à linge.
  svg('path', { d: 'M -196 -300 L -196 -70 q 100 40 196 0 L 196 -300 Z', fill: '#e9edf3', ...ink }, g)
  svg('path', { d: 'M -196 -300 q 100 -46 392 0', fill: 'none', stroke: '#c3cad6', 'stroke-width': 10 }, g)
  // Les serviettes pliées, sur l'étage du haut.
  const towels = svg('g', {}, g)
  for (const [k, c] of [[0, '#fbf8f0'], [1, '#e4e9f0'], [2, '#fbf8f0']]) svg('rect', { x: -176, y: -392 + k * 22, width: 150, height: 22, rx: 8, fill: c, ...ink }, towels)
  for (const [k, c] of [[0, '#fbf8f0'], [1, '#e4e9f0']]) svg('rect', { x: 10, y: -370 + k * 22, width: 150, height: 22, rx: 8, fill: c, ...ink }, towels)
  // Les flacons.
  for (const [k, c] of [[0, '#5fbf6a'], [1, '#3b82f6'], [2, '#ffd166']]) {
    const x = -120 + k * 92
    svg('rect', { x: x - 22, y: -118, width: 44, height: 88, rx: 10, fill: c, ...ink }, g)
    svg('rect', { x: x - 9, y: -140, width: 18, height: 26, rx: 6, fill: '#2a3140' }, g)
  }
  // Les roues.
  for (const x of [-180, 180]) svg('circle', { cx: x, cy: 56, r: 30, fill: '#1b2130', stroke: '#48506a', 'stroke-width': 7 }, g)
  return g
}

// Deux petites chaussures d'enfant, posées sur la moquette.
function shoes(parent) {
  const g = svg('g', {}, parent)
  for (const [k, s] of [[0, -1], [1, 1]]) {
    const h = svg('g', { transform: `translate(${k * 86 - 42} ${k * 10}) scale(${s} 1)` }, g)
    svg('path', { d: 'M -34 0 q -6 -34 22 -38 q 10 -16 28 -10 q 20 6 18 28 l 2 20 q -34 10 -70 0 Z', fill: '#e5484d', stroke: '#2a0d12', 'stroke-width': 5 }, h)
    svg('path', { d: 'M -34 0 q 34 12 70 0 l 0 10 q -36 12 -70 0 Z', fill: '#fbf8f0', stroke: '#2a0d12', 'stroke-width': 5 }, h)
  }
  return g
}

const COULOIR = scene('couloir', (L) => {
  bg(L, '#070b14')
  // Le plafond et les deux murs, en fuite.
  svg('polygon', { points: pts([[railX(-1, 1), railTop(1)], [FW.x0, FW.y0], [FW.x1, FW.y0], [railX(1, 1), railTop(1)]]), fill: 'url(#hallCeil)' }, L.far)
  for (const side of [-1, 1]) {
    svg('polygon', {
      points: pts([[railX(side, 1), railTop(1)], [side < 0 ? FW.x0 : FW.x1, FW.y0], [side < 0 ? FW.x0 : FW.x1, FW.y1], [railX(side, 1), railBot(1)]]),
      fill: 'url(#hallWall)',
    }, L.far)
    // La cimaise : un filet clair qui fuit avec le mur.
    svg('polygon', {
      points: pts([
        [railX(side, 1), wallY(1, 0.62)],
        [side < 0 ? FW.x0 : FW.x1, wallY(0, 0.62)],
        [side < 0 ? FW.x0 : FW.x1, wallY(0, 0.655)],
        [railX(side, 1), wallY(1, 0.655)],
      ]),
      fill: '#3b4a66',
      opacity: 0.75,
    }, L.far)
  }
  // Le mur du fond et la chambre 214, entrouverte.
  svg('rect', { x: FW.x0, y: FW.y0, width: FW.x1 - FW.x0, height: FW.y1 - FW.y0, fill: '#17203a' }, L.far)
  svg('rect', { x: 468, y: 824, width: 146, height: 392, fill: '#0a0d16' }, L.far)
  svg('rect', { x: 468, y: 824, width: 112, height: 392, fill: 'url(#doorWood)', stroke: '#0a0d16', 'stroke-width': 5 }, L.far)
  mono(L.far, '214', { x: 524, y: 900, 'font-size': 36, fill: '#d9a94a' })
  // Le rai de lumière dans l'entrebâillement.
  const slit = svg('rect', { x: 580, y: 828, width: 32, height: 388, fill: '#ffd79a' }, L.far)
  svg('rect', { x: 588, y: 828, width: 16, height: 388, fill: '#fff6e0' }, L.far)
  // Le panneau SORTIE, au bout du couloir.
  const exitG = svg('g', {}, L.far)
  svg('ellipse', { cx: 416, cy: 790, rx: 118, ry: 78, fill: '#12a150', opacity: 0.05 }, exitG)
  svg('ellipse', { cx: 416, cy: 790, rx: 72, ry: 48, fill: '#12a150', opacity: 0.07 }, exitG)
  svg('rect', { x: 374, y: 772, width: 84, height: 36, rx: 6, fill: '#0d2a1a', stroke: '#12a150', 'stroke-width': 4 }, exitG)
  txt(exitG, 'SORTIE', { x: 416, y: 798, 'font-size': 20, fill: '#5fe39b' })
  // Les portes latérales et les appliques.
  for (const side of [-1, 1]) {
    ;[[0.08, 0.26], [0.34, 0.56], [0.66, 0.96]].forEach(([u0, u1], k) => {
      sideDoor(L.mid, side, u0, u1, String(210 + k * 2 + (side < 0 ? 1 : 0)))
    })
    sconce(L.mid, side, 0.3)
    sconce(L.mid, side, 0.62)
  }
  // La moquette : le tapis central et ses losanges, qui fuient vers la chambre.
  const floor = svg('polygon', { points: pts([[railX(-1, 1), railBot(1)], [FW.x0, FW.y1], [FW.x1, FW.y1], [railX(1, 1), railBot(1)]]), fill: '#19121a' }, L.actor)
  svg('polygon', {
    points: pts([
      [540 - runHalf(1), railBot(1)],
      [540 - runHalf(0), railBot(0)],
      [540 + runHalf(0), railBot(0)],
      [540 + runHalf(1), railBot(1)],
    ]),
    fill: 'url(#carpet)',
  }, L.actor)
  for (let k = 0; k < 11; k++) {
    const u = 0.04 + k * 0.088
    const y = railBot(u)
    const hw = runHalf(u)
    const hh = (railBot(u + 0.05) - y) * 0.5
    svg('polygon', { points: pts([[540, y - hh], [540 + hw * 0.52, y], [540, y + hh], [540 - hw * 0.52, y]]), fill: '#d9a94a', opacity: 0.1 }, L.actor)
    svg('polygon', { points: pts([[540 - hw, y], [540 - hw * 0.84, y], [540 - hw * 0.84, y + hh * 0.5], [540 - hw, y + hh * 0.5]]), fill: '#d9a94a', opacity: 0.08 }, L.actor)
    svg('polygon', { points: pts([[540 + hw, y], [540 + hw * 0.84, y], [540 + hw * 0.84, y + hh * 0.5], [540 + hw, y + hh * 0.5]]), fill: '#d9a94a', opacity: 0.08 }, L.actor)
  }
  // La nappe de lumière qui sort de la chambre et s'étale sur la moquette.
  const wedge = svg('polygon', {
    points: pts([[582, 1216], [614, 1216], [540 + 470, railBot(0.74)], [540 - 250, railBot(0.74)]]),
    fill: 'url(#warm)',
    opacity: 0.85,
  }, L.actor)
  // Sylvie, debout dans le couloir devant la 214 : c'est elle le premier visage,
  // comme la cantinière derrière son comptoir dans l'épisode à 399 K.
  const sylvie = makePerson(L.actor, SYLVIE)
  // Les petites chaussures, au bord de la lumière.
  const sh = shoes(L.actor)
  place(sh, 744, 1336, 1.16, -6)
  // Le chariot, au premier plan.
  const cart = chariot(L.front)
  place(cart, 252, 2070, 1.18, -1)
  // Les poussières qui montent dans la lumière.
  const r = rng(11)
  const motes = Array.from({ length: 44 }, () => ({
    el: svg('circle', { r: 2 + r() * 5, fill: '#ffe3b0' }, L.fx),
    x: 180 + r() * 760,
    y: r(),
    sp: 0.012 + r() * 0.035,
    ph: r() * 6,
    a: 0.12 + r() * 0.35,
  }))
  return { slit, wedge, sylvie, motes, cart }
})

// --------------------------------------- 2 · la preuve : le logiciel, puis le lit

const CHAMBRES = [
  ['210', 'LIBRE', '#12a150'],
  ['211', 'OCCUPÉE', '#3b82f6'],
  ['212', 'LIBRE', '#12a150'],
  ['213', 'OCCUPÉE', '#3b82f6'],
  ['214', 'LIBRE', '#12a150'],
]

const LOGICIEL = scene('logiciel', (L) => {
  bg(L, '#05080f')
  const r = rng(5)
  for (let i = 0; i < 26; i++) svg('rect', { x: -40 + i * 46, y: -40, width: 2, height: H + 80, fill: '#2a3a5e', opacity: 0.18 }, L.far)
  for (let i = 0; i < 44; i++) svg('rect', { x: -40, y: -40 + i * 46, width: W + 80, height: 2, fill: '#2a3a5e', opacity: 0.12 }, L.far)

  // L'écran de gestion des chambres.
  const pan = svg('g', {}, L.mid)
  svg('rect', { x: -452, y: -452, width: 904, height: 964, rx: 28, fill: 'url(#screen)', stroke: '#5a94c0', 'stroke-width': 7 }, pan)
  svg('rect', { x: -452, y: -452, width: 904, height: 104, rx: 28, fill: '#1b4466' }, pan)
  txt(pan, "LOGICIEL HÔTEL · ÉTAT DES CHAMBRES", { x: -14, y: -386, 'font-size': 38, fill: '#d6eeff' })
  mono(pan, 'ÉTAGE 2 · NUIT', { x: 0, y: -306, 'font-size': 30, fill: '#8fb4cf' })
  pan.chips = []
  pan.rows = CHAMBRES.map(([n, state, color], k) => {
    const g = svg('g', { transform: `translate(0 ${-212 + k * 116})` }, pan)
    svg('rect', { x: -412, y: -47, width: 824, height: 94, rx: 16, fill: '#15284a', stroke: '#2f5a84', 'stroke-width': 4 }, g)
    mono(g, n, { x: -330, y: 18, 'font-size': 60, fill: '#eaf4ff' })
    const chip = svg('g', {}, g)
    const box = svg('rect', { x: -170, y: -32, width: 560, height: 64, rx: 14, fill: color, opacity: 0.3, stroke: color, 'stroke-width': 4 }, chip)
    const lab = txt(chip, state, { x: 110, y: 18, 'font-size': 42, fill: color })
    pan.chips.push({ box, lab })
    return g
  })
  // Le curseur, qui vient cliquer sur la 214.
  const cursor = svg('g', {}, pan)
  svg('path', { d: 'M 0 0 L 0 46 L 12 34 L 22 54 L 34 48 L 24 28 L 40 26 Z', fill: '#fff', stroke: '#0a0d16', 'stroke-width': 4 }, cursor)
  const clickRing = svg('circle', { r: 10, fill: 'none', stroke: '#ff8a3d', 'stroke-width': 8, opacity: 0 }, pan)

  // Le journal : la chambre qui bascule, deux fois par nuit.
  const log = svg('g', {}, pan)
  log.rows = [
    ['23:04', '214 → HORS SERVICE', '#ff8a3d'],
    ['06:12', '214 → LIBRE', '#5fd3e8'],
  ].map(([h, s, c], k) => {
    const g = svg('g', { transform: `translate(0 ${330 + k * 56})`, opacity: 0 }, log)
    mono(g, h, { x: -330, y: 0, 'font-size': 34, fill: '#6c90ad' })
    mono(g, s, { x: 90, y: 0, 'font-size': 34, fill: c })
    return g
  })

  // Le lit refait, et le petit ours sur l'oreiller.
  const bed = svg('g', {}, L.actor)
  svg('rect', { x: -1300, y: -2100, width: 2600, height: 4200, fill: 'url(#bedroom)' }, bed)
  svg('rect', { x: 150, y: -700, width: 420, height: 440, rx: 10, fill: 'url(#nightSky)', stroke: '#1a2238', 'stroke-width': 12 }, bed)
  svg('path', { d: 'M 360 -700 L 360 -260 M 150 -480 L 570 -480', stroke: '#1a2238', 'stroke-width': 10 }, bed)
  for (const [cx, cy, rr] of [[250, -620, 3], [470, -570, 4], [320, -530, 3]]) svg('circle', { cx, cy, r: rr, fill: '#fff', opacity: 0.8 }, bed)
  // La lampe de chevet.
  svg('ellipse', { cx: -310, cy: -250, rx: 330, ry: 330, fill: 'url(#lampGlow)' }, bed)
  svg('rect', { x: -410, y: -120, width: 200, height: 180, rx: 12, fill: '#4a3a2e', stroke: '#0a0d16', 'stroke-width': 8 }, bed)
  svg('path', { d: 'M -362 -140 L -258 -140 L -232 -250 L -388 -250 Z', fill: '#ffe3b0', stroke: '#0a0d16', 'stroke-width': 8 }, bed)
  // Le lit : tête de lit, matelas, couette, drap replié, deux oreillers.
  svg('rect', { x: -260, y: -360, width: 900, height: 300, rx: 24, fill: '#5a4334', stroke: '#0a0d16', 'stroke-width': 10 }, bed)
  svg('rect', { x: -300, y: -80, width: 980, height: 360, rx: 22, fill: 'url(#duvet)', stroke: '#0a0d16', 'stroke-width': 10 }, bed)
  svg('rect', { x: -300, y: -80, width: 980, height: 96, rx: 18, fill: '#fff', stroke: '#0a0d16', 'stroke-width': 10 }, bed)
  svg('path', { d: 'M -300 142 L 680 142', stroke: '#c3cad6', 'stroke-width': 8 }, bed)
  for (const x of [-60, 300]) svg('rect', { x, y: -210, width: 300, height: 140, rx: 46, fill: '#fbf8f0', stroke: '#0a0d16', 'stroke-width': 10 }, bed)
  const teddy = svg('g', { transform: 'translate(430 -150) scale(0.9)' }, bed)
  svg('circle', { cx: -44, cy: -52, r: 24, fill: '#b98a4a', stroke: '#0a0d16', 'stroke-width': 6 }, teddy)
  svg('circle', { cx: 44, cy: -52, r: 24, fill: '#b98a4a', stroke: '#0a0d16', 'stroke-width': 6 }, teddy)
  svg('circle', { cx: 0, cy: 0, r: 60, fill: '#c99a58', stroke: '#0a0d16', 'stroke-width': 6 }, teddy)
  svg('ellipse', { cx: 0, cy: 18, rx: 28, ry: 22, fill: '#e8cfa0' }, teddy)
  for (const s of [-1, 1]) svg('circle', { cx: s * 22, cy: -12, r: 7, fill: '#2a1810' }, teddy)
  svg('circle', { cx: 0, cy: 8, r: 9, fill: '#2a1810' }, teddy)
  return { pan, cursor, clickRing, log, bed }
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
  const sylvie = makePerson(photo, SYLVIE)
  const rows = [
    ['SYLVIE', 76, '#1d2a5c'],
    ['49 ANS', 56, '#1d2a5c'],
    ['FEMME DE CHAMBRE · 22 ANS', 44, '#1d2a5c'],
    ['0 AVERTISSEMENT', 52, '#12a150'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  // Le chef d'accusation et la peine encourue, au bas de la fiche.
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -360, y: 396, width: 720, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'ABUS DE CONFIANCE · FAUX', { x: 0, y: 444, 'font-size': 40, fill: '#e5484d' })
  txt(charge, 'ELLE RISQUE 5 ANS', { x: 0, y: 500, 'font-size': 44, fill: '#10121a' })
  return { card, sylvie, rows, charge }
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

  // 04 · le passe de service.
  const passe = prop((g) => {
    const card = svg('g', { transform: 'rotate(-7)' }, g)
    svg('rect', { x: -280, y: -180, width: 560, height: 360, rx: 28, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, card)
    svg('rect', { x: -280, y: -180, width: 560, height: 92, rx: 28, fill: '#1d2a5c' }, card)
    txt(card, 'PASSE · SERVICE', { x: 0, y: -116, 'font-size': 44, fill: '#fff' })
    svg('rect', { x: -240, y: -56, width: 170, height: 150, rx: 12, fill: '#c9d6e8', stroke: '#10121a', 'stroke-width': 6 }, card)
    svg('circle', { cx: -155, cy: -4, r: 36, fill: '#9fb2cc' }, card)
    svg('path', { d: 'M -215 86 q 60 -60 120 0 Z', fill: '#9fb2cc' }, card)
    svg('rect', { x: -30, y: -40, width: 260, height: 60, rx: 10, fill: '#2a3140' }, card)
    for (let k = 0; k < 3; k++) svg('rect', { x: -30, y: 42 + k * 24, width: 220 - k * 50, height: 12, rx: 6, fill: '#c7cbd4' }, card)
    svg('rect', { x: 150, y: 44, width: 76, height: 56, rx: 8, fill: '#d9a94a', stroke: '#10121a', 'stroke-width': 5 }, card)
    g.stamp = svg('g', { transform: 'translate(0 212) rotate(-6)', opacity: 0 }, g)
    svg('rect', { x: -250, y: -46, width: 500, height: 92, rx: 14, fill: '#fbf8f0', stroke: '#e5484d', 'stroke-width': 9 }, g.stamp)
    txt(g.stamp, 'REFAIRE LES LITS', { x: 0, y: 22, 'font-size': 52, fill: '#e5484d' })
  })

  // 05 · la Clio, sur le parking, en novembre.
  const clio = prop((g) => {
    svg('rect', { x: -460, y: 90, width: 920, height: 120, rx: 10, fill: '#1b2130' }, g)
    for (let k = 0; k < 5; k++) svg('rect', { x: -400 + k * 180, y: 142, width: 96, height: 12, rx: 6, fill: '#ffd166', opacity: 0.5 }, g)
    // Le lampadaire et son cône.
    svg('path', { d: 'M 330 -330 L 330 100', stroke: '#48506a', 'stroke-width': 16 }, g)
    svg('path', { d: 'M 330 -330 q -70 -6 -92 36 l 184 0 q -22 -42 -92 -36 Z', fill: '#ffe3b0', stroke: '#10121a', 'stroke-width': 6 }, g)
    svg('polygon', { points: '246 -288 414 -288 540 110 120 110', fill: 'url(#warm)', opacity: 0.35 }, g)
    // La voiture.
    const car = svg('g', { transform: 'translate(-60 0)' }, g)
    svg('path', { d: 'M -300 90 L -278 -10 q 16 -60 80 -74 l 196 0 q 70 14 108 80 l 54 14 q 36 10 34 50 l -4 30 Z', fill: '#2e5f7a', stroke: '#10121a', 'stroke-width': 9 }, car)
    svg('path', { d: 'M -240 -14 q 14 -48 66 -58 l 82 0 l 0 58 Z', fill: '#9fd6ef', opacity: 0.9, stroke: '#10121a', 'stroke-width': 6 }, car)
    svg('path', { d: 'M -74 -72 l 86 0 q 54 10 86 58 l -172 0 Z', fill: '#9fd6ef', opacity: 0.9, stroke: '#10121a', 'stroke-width': 6 }, car)
    svg('path', { d: 'M -236 -16 q 20 -36 70 -46 M -66 -66 q 50 12 76 48', stroke: '#fff', 'stroke-width': 7, fill: 'none', opacity: 0.45 }, car)
    for (const x of [-196, 124]) {
      svg('circle', { cx: x, cy: 92, r: 54, fill: '#1b2130', stroke: '#10121a', 'stroke-width': 8 }, car)
      svg('circle', { cx: x, cy: 92, r: 22, fill: '#48506a' }, car)
    }
    // La pluie.
    g.rain = []
    const rr = rng(21)
    for (let k = 0; k < 28; k++) g.rain.push({ el: svg('path', { d: 'M 0 0 l -8 34', stroke: '#9fd6ef', 'stroke-width': 4, opacity: 0.35 }, g), x: -460 + rr() * 920, ph: rr() })
  })

  // 06 · le badge de Delphine, barré.
  const badge = prop((g) => {
    svg('path', { d: 'M -120 -300 L 0 -190 L 120 -300', fill: 'none', stroke: '#2a3140', 'stroke-width': 18 }, g)
    const b = svg('g', { transform: 'rotate(4)' }, g)
    svg('rect', { x: -230, y: -190, width: 460, height: 380, rx: 22, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, b)
    svg('rect', { x: -230, y: -190, width: 460, height: 78, rx: 22, fill: '#2e5f7a' }, b)
    txt(b, 'RÉCEPTION · NUIT', { x: 0, y: -136, 'font-size': 36, fill: '#fff' })
    svg('rect', { x: -186, y: -84, width: 150, height: 160, rx: 12, fill: '#c9d6e8', stroke: '#10121a', 'stroke-width': 6 }, b)
    svg('circle', { cx: -111, cy: -34, r: 34, fill: '#9fb2cc' }, b)
    svg('path', { d: 'M -166 70 q 55 -58 110 0 Z', fill: '#9fb2cc' }, b)
    txt(b, 'DELPHINE', { x: 60, y: -20, 'font-size': 54, fill: '#1d2a5c' })
    txt(b, '23 ANS', { x: 60, y: 36, 'font-size': 40, fill: '#6b7280' })
    txt(b, "PÉRIODE D'ESSAI", { x: 0, y: 150, 'font-size': 34, fill: '#6b7280' })
    g.stamp = svg('g', { transform: 'rotate(-12)', opacity: 0 }, g)
    svg('path', { d: 'M -250 -150 L 250 150 M -250 150 L 250 -150', stroke: '#e5484d', 'stroke-width': 16, 'stroke-linecap': 'round' }, g.stamp)
    svg('rect', { x: -270, y: 180, width: 540, height: 100, rx: 14, fill: '#fbf8f0', stroke: '#e5484d', 'stroke-width': 9 }, g.stamp)
    txt(g.stamp, 'FAUTE LOURDE', { x: 0, y: 250, 'font-size': 56, fill: '#e5484d' })
  })

  // 07 · la lettre au directeur, signée.
  const lettre = prop((g) => {
    const p = svg('g', { transform: 'rotate(-3)' }, g)
    svg('rect', { x: -260, y: -300, width: 520, height: 600, rx: 10, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, p)
    txt(p, 'À M. LE DIRECTEUR', { x: 0, y: -220, 'font-size': 38, fill: '#1d2a5c' })
    for (let k = 0; k < 7; k++) svg('rect', { x: -206, y: -160 + k * 46, width: 412 - (k % 3) * 70, height: 11, rx: 5, fill: '#aeb8c8' }, p)
    g.sign = svg('g', { opacity: 0 }, p)
    svg('path', { d: 'M -150 210 q 50 -70 86 -10 q 24 44 60 -24 q 20 -36 58 6 q 22 22 56 -10', fill: 'none', stroke: '#1d3f8f', 'stroke-width': 10, 'stroke-linecap': 'round' }, g.sign)
    txt(g.sign, 'SYLVIE', { x: 0, y: 274, 'font-size': 36, fill: '#1d3f8f' })
    g.tag = svg('g', { transform: 'translate(0 370) rotate(-5)', opacity: 0 }, g)
    svg('rect', { x: -290, y: -46, width: 580, height: 92, rx: 14, fill: '#fbf8f0', stroke: '#12a150', 'stroke-width': 9 }, g.tag)
    txt(g.tag, "« J'AI AGI SEULE »", { x: 0, y: 22, 'font-size': 52, fill: '#12a150' })
  })

  // 08 · le casier vidé et les deux mois du calendrier.
  const casier = prop((g) => {
    const c = svg('g', { transform: 'translate(-230 0)' }, g)
    svg('rect', { x: -170, y: -280, width: 340, height: 560, rx: 14, fill: '#2e4a5c', stroke: '#10121a', 'stroke-width': 9 }, c)
    svg('rect', { x: -140, y: -250, width: 280, height: 500, rx: 10, fill: '#0e1a24' }, c)
    svg('path', { d: 'M -96 -180 L 96 -180', stroke: '#8a93a6', 'stroke-width': 10, 'stroke-linecap': 'round' }, c)
    svg('path', { d: 'M -20 -180 q -34 40 0 70 q 34 -30 0 -70', fill: 'none', stroke: '#8a93a6', 'stroke-width': 8 }, c)
    svg('rect', { x: 170, y: -280, width: 40, height: 560, rx: 10, fill: '#3e5e72', stroke: '#10121a', 'stroke-width': 8 }, c)
    txt(c, 'VIDE', { x: 0, y: 150, 'font-size': 62, fill: '#4a6a7e' })
    const cal = svg('g', { transform: 'translate(250 0)' }, g)
    svg('rect', { x: -200, y: -280, width: 400, height: 560, rx: 18, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, cal)
    svg('rect', { x: -200, y: -280, width: 400, height: 80, rx: 18, fill: '#e5484d' }, cal)
    txt(cal, '2 MOIS', { x: 0, y: -222, 'font-size': 52, fill: '#fff' })
    g.cells = []
    for (let m = 0; m < 2; m++) {
      for (let k = 0; k < 28; k++) {
        const cx = -160 + (k % 7) * 52
        const cy = -160 + Math.floor(k / 7) * 52 + m * 232
        g.cells.push(svg('rect', { x: cx, y: cy, width: 40, height: 40, rx: 8, fill: '#d6dbe4' }, cal))
      }
    }
  })

  // 09 · la balance : la voiture d'un côté, le lit de l'autre.
  const balance = prop((g) => {
    svg('path', { d: 'M 0 -230 L 0 200 M -130 200 L 130 200', stroke: '#d9a94a', 'stroke-width': 18, 'stroke-linecap': 'round' }, g)
    g.beam = svg('g', {}, g)
    svg('path', { d: 'M -330 -230 L 330 -230', stroke: '#d9a94a', 'stroke-width': 18, 'stroke-linecap': 'round' }, g.beam)
    for (const [s, label, fill] of [[-1, 'LA VOITURE', '#2e5f7a'], [1, 'LA CHAMBRE', '#d9a94a']]) {
      const pan = svg('g', { transform: `translate(${s * 300} -230)` }, g.beam)
      svg('path', { d: 'M 0 0 L -60 90 L 60 90 Z', fill: 'none', stroke: '#d9a94a', 'stroke-width': 8 }, pan)
      svg('path', { d: 'M -120 90 q 120 70 240 0 Z', fill: fill, stroke: '#10121a', 'stroke-width': 8 }, pan)
      txt(pan, label, { x: 0, y: 200, 'font-size': 34, fill: '#ffe3b0' })
      if (s < 0) {
        svg('path', { d: 'M -70 72 l 10 -30 q 6 -18 26 -20 l 60 0 q 22 4 32 24 l 16 4 q 12 4 10 16 l -2 6 Z', fill: '#9fd6ef', stroke: '#10121a', 'stroke-width': 5 }, pan)
      } else {
        svg('rect', { x: -66, y: 36, width: 132, height: 38, rx: 10, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 5 }, pan)
        svg('rect', { x: -66, y: 24, width: 54, height: 22, rx: 8, fill: '#fff', stroke: '#10121a', 'stroke-width': 5 }, pan)
      }
    }
  })

  // 10 · le clavier du téléphone, le 115.
  const cent15 = prop((g) => {
    svg('rect', { x: -200, y: -300, width: 400, height: 620, rx: 40, fill: '#1b2130', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -160, y: -250, width: 320, height: 130, rx: 12, fill: '#0e1a24', stroke: '#3e5e72', 'stroke-width': 5 }, g)
    mono(g, '115', { x: 0, y: -156, 'font-size': 90, fill: '#5fd3e8' })
    g.keys = []
    for (let k = 0; k < 9; k++) {
      const key = svg('g', { transform: `translate(${-110 + (k % 3) * 110} ${-56 + Math.floor(k / 3) * 110})` }, g)
      svg('circle', { r: 44, fill: '#2e4a5c', stroke: '#48708a', 'stroke-width': 5 }, key)
      mono(key, String(k + 1), { x: 0, y: 16, 'font-size': 44, fill: '#bfe3f7' })
      g.keys.push(key)
    }
  })

  // 11 · les relevés d'appels.
  const releves = prop((g) => {
    svg('rect', { x: -330, y: -330, width: 660, height: 700, rx: 20, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -330, y: -330, width: 660, height: 92, rx: 20, fill: '#1d2a5c' }, g)
    txt(g, 'RELEVÉ · 115', { x: 0, y: -266, 'font-size': 46, fill: '#fff' })
    g.rows = []
    for (let k = 0; k < 7; k++) {
      const row = svg('g', { transform: `translate(0 ${-190 + k * 72})`, opacity: 0 }, g)
      mono(row, `APPEL ${String(k + 1).padStart(2, '0')}`, { x: -190, y: 14, 'font-size': 32, fill: '#6b7280' })
      const no = k < 6
      svg('rect', { x: 10, y: -24, width: 290, height: 52, rx: 10, fill: no ? '#fde8e9' : '#eef1f6', stroke: no ? '#e5484d' : '#8a93a6', 'stroke-width': 4 }, row)
      txt(row, no ? 'PAS DE PLACE' : 'SANS RÉPONSE', { x: 155, y: 14, 'font-size': 30, fill: no ? '#e5484d' : '#6b7280' })
      g.rows.push(row)
    }
    g.total = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -300, y: 266, width: 600, height: 84, rx: 14, fill: '#e5484d' }, g.total)
    txt(g.total, '39 FOIS : PAS DE PLACE', { x: 0, y: 324, 'font-size': 44, fill: '#fff' })
  })

  // 12 · les barreaux et la peine requise.
  const barreaux = prop((g) => {
    svg('rect', { x: -330, y: -250, width: 660, height: 500, rx: 16, fill: '#0b0f22', stroke: '#10121a', 'stroke-width': 9 }, g)
    for (let k = 0; k < 7; k++) svg('rect', { x: -288 + k * 92, y: -250, width: 26, height: 500, rx: 13, fill: 'url(#bar)', opacity: 0.85 }, g)
    g.peine = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -230, y: -90, width: 460, height: 180, rx: 18, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 9 }, g.peine)
    txt(g.peine, '5 ANS', { x: 0, y: 40, 'font-size': 130, fill: '#fff' })
  })

  // 13 · le choc des deux chiffres.
  const choc = prop((g) => {
    for (const [s, top, bot, fill] of [[-1, '5', 'ANS', '#e5484d'], [1, '148', 'NUITS', '#ffd166']]) {
      const b = svg('g', { transform: `translate(${s * 250} 0) rotate(${s * 4})` }, g)
      svg('rect', { x: -200, y: -190, width: 400, height: 380, rx: 26, fill: '#0b0f22', stroke: fill, 'stroke-width': 10 }, b)
      txt(b, top, { x: 0, y: 46, 'font-size': 170, fill })
      txt(b, bot, { x: 0, y: 130, 'font-size': 54, fill: '#fff' })
    }
    svg('path', { d: 'M -20 -210 L 30 -60 L -24 -40 L 26 210 L -10 60 L 36 40 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 7 }, g)
  })

  return { procBg, avoBg, hotBg, hotFill, proc, avo, passe, clio, badge, lettre, casier, balance, cent15, releves, barreaux, choc }
})

// ------------------------------------------------- 5 · la sortie : le vote, l'abonnement

const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, SYLVIE_BOX)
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
// Les lignes de balayage de l'écran du logiciel.
const scan = svg('g', { display: 'none' }, root)
for (let k = 0; k < 64; k++) svg('rect', { x: 0, y: k * 30, width: W, height: 13, fill: '#000', opacity: 0.08 }, scan)
const scanBand = svg('rect', { x: 0, y: 0, width: W, height: 220, fill: '#bfe3f7', opacity: 0.05 }, scan)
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

// --- Le hook : trois cartons qui s'enchaînent sur un seul plan tenu.
const T_LOGE = Wd('01', 'loge')
const T_CHBS = Wd('01', 'chambres')
tag('PENDANT 5 MOIS', 'pill red', { t0: 0, t1: T_LOGE - 0.12, y: 250, rot: -2 })
fs(tag('UNE MÈRE · UN FILS DE 6 ANS', 'pill', { t0: T_LOGE - 0.1, t1: T_CHBS - 0.1, y: 250, rot: -2 }), 46)
fs(tag('CHAMBRE 214', 'stamp', { t0: T_CHBS - 0.05, t1: SEC.couloir.t1, y: 236, rot: -6, from: 2.8, dur: 0.2 }), 118)
fs(tag('23 H → 6 H', 'pill yellow', { t0: T_CHBS + 0.3, t1: SEC.couloir.t1, x: 782, y: 1646, rot: -2 }), 54)

// --- La preuve.
const T_BED = Wd('02', 'chaque') - 0.12
fs(tag('« HORS SERVICE »', 'slam white', { t0: Wd('02', 'hors') - 0.06, t1: Wd('02', 'cent') - 0.1, y: 252, rot: -3, from: 2.4, dur: 0.2 }), 96)
fs(tag("FUITE D'EAU", 'pill yellow', { t0: Wd('02', 'service') - 0.05, t1: Wd('02', 'cent') - 0.1, y: 372, rot: -2 }), 60)
counterTag(Wd('02', 'cent') - 0.1, T_BED, 148, 'FOIS', { y: 252, dur: 0.5 })
fs(tag('LE LIT ÉTAIT REFAIT', 'slam yellow', { t0: Wd('02', 'lit') - 0.06, t1: SEC.logiciel.t1, y: 300, rot: -3, from: 2.4, dur: 0.2 }), 86)

// --- La fiche.
fs(tag('JUGÉE', 'stamp', { t0: Wd('03', 'aujourdhui') - 0.05, t1: SEC.fiche.t1, x: 790, y: 516, rot: -12, from: 2.8, dur: 0.2 }), 96)

// --- Le duel.
fs(tag('UN PASSE DE SERVICE', 'pill', { t0: Wd('04', 'passe') - 0.1, t1: Wd('04', 'pas', 1) - 0.1, y: 250, rot: -2 }), 54)
fs(tag('PAS POUR Y LOGER', 'slam white', { t0: Wd('04', 'pas', 1) - 0.06, t1: E('04') + 0.1, y: 256, rot: -3, from: 2.4, dur: 0.2 }), 100)
fs(tag('UN ENFANT DE 6 ANS', 'pill', { t0: Wd('05', 'enfant') - 0.1, t1: Wd('05', 'novembre') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('NOVEMBRE', 'pill yellow', { t0: Wd('05', 'novembre') - 0.1, t1: Wd('05', 'clio') - 0.08, y: 250, rot: -2 }), 58)
fs(tag('ILS DORMAIENT DEDANS', 'slam yellow', { t0: Wd('05', 'clio') - 0.06, t1: E('05') + 0.1, y: 256, rot: -3, from: 2.4, dur: 0.2 }), 72)
fs(tag('DELPHINE · 23 ANS', 'pill', { t0: Wd('06', 'delphine') - 0.1, t1: Wd('06', 'licenciee') - 0.1, y: 250, rot: -2 }), 56)
fs(tag('LICENCIÉE', 'slam white', { t0: Wd('06', 'licenciee') - 0.06, t1: E('06') + 0.1, y: 256, rot: -3, from: 2.6, dur: 0.2 }), 128)
fs(tag("ELLE S'EST DÉNONCÉE", 'pill', { t0: S('07') + 0.05, t1: Wd('07', 'lettre') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('SA PROPRE LETTRE', 'slam yellow', { t0: Wd('07', 'lettre') - 0.06, t1: E('07') + 0.1, y: 256, rot: -3, from: 2.4, dur: 0.2 }), 92)
fs(tag('CASIER VIDÉ', 'pill', { t0: Wd('08', 'casier') - 0.1, t1: Wd('08', 'savait') - 0.1, y: 250, rot: -2 }), 56)
fs(tag('ELLE SAVAIT', 'slam white', { t0: Wd('08', 'savait') - 0.06, t1: E('08') + 0.1, y: 256, rot: -3, from: 2.6, dur: 0.2 }), 124)
fs(tag('OU LA VOITURE', 'pill', { t0: Wd('09', 'voiture') - 0.1, t1: Wd('09', 'parle') - 0.1, y: 250, rot: -2 }), 56)
fs(tag('ELLE A PARLÉ', 'slam yellow', { t0: Wd('09', 'parle') - 0.06, t1: E('09') + 0.1, y: 256, rot: -3, from: 2.6, dur: 0.2 }), 118)
fs(tag('LE 115 · LES SERVICES SOCIAUX', 'pill', { t0: Wd('10', 'cent') - 0.12, t1: E('10') + 0.1, y: 250, rot: -2 }), 42)
counterTag(Wd('11', 'quarante') - 0.1, Wd('11', 'trenteneuf') - 0.1, 41, 'APPELS AU 115', { y: 266, dur: 0.5 })
fs(tag('39 × PAS DE PLACE', 'slam white', { t0: Wd('11', 'trenteneuf') - 0.06, t1: E('11') + 0.1, y: 262, rot: -3, from: 2.4, dur: 0.2 }), 94)
fs(tag('UNE INJUSTICE DE PLUS', 'slam white', { t0: Wd('12', 'injustice') - 0.06, t1: E('12') + 0.1, y: 372, rot: -2, from: 2.4, dur: 0.2 }), 76)
fs(tag('5 ANS', 'slam yellow', { t0: Wd('13', 'cinq') - 0.06, t1: Wd('13', 'cent') - 0.1, y: 356, rot: -3, from: 2.6, dur: 0.2 }), 180)
fs(tag('148 NUITS AU CHAUD', 'slam yellow', { t0: Wd('13', 'cent') - 0.06, t1: E('13') + 0.15, y: 356, rot: -3, from: 3, dur: 0.2 }), 92)

// --- La sortie, en une seule fois.
fs(tag('TU ES LE JURÉ', 'big white', { t0: Wd('14', 'jure') - 0.15, y: 320, from: 1.4, dur: 0.5 }), 110)
tag('COUPABLE', 'vote red', { t0: Wd('14', 'coupable') - 0.1, y: 520, rot: -3 })
tag('NON COUPABLE', 'vote blue', { t0: Wd('14', 'coupable', 1) - 0.1, y: 706, rot: 3 })
tag('<span class="plus">+</span> ABONNE-TOI', 'subscribe', { t0: Wd('14', 'vrai') - 0.1, y: 1120 })
fs(tag('LE VERDICT DEMAIN · 20 H', 'pill yellow', { t0: Wd('14', 'verdict') - 0.1, y: 1282 }), 52)

const who = document.createElement('div')
who.className = 'tag who'
ui.append(who)

// Gros sous-titres mot à mot, surlignage jaune sur le mot prononcé.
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

const T_FREEZE = Wd('02', 'fois') + 0.08
const IMPACTS = [
  [0.05, 8],
  [T_CHBS - 0.05, 14],
  [Wd('02', 'hors') - 0.06, 10],
  [T_FREEZE, 12],
  [Wd('02', 'lit') - 0.06, 10],
  [Wd('03', 'aujourdhui') - 0.05, 16],
  [Wd('04', 'pas', 1) - 0.06, 10],
  [Wd('05', 'clio') - 0.06, 10],
  [Wd('06', 'licenciee') - 0.06, 12],
  [Wd('07', 'lettre') - 0.06, 10],
  [Wd('08', 'savait') - 0.06, 12],
  [Wd('09', 'parle') - 0.06, 10],
  [Wd('11', 'trenteneuf') - 0.06, 12],
  [Wd('12', 'injustice') - 0.06, 12],
  [Wd('13', 'cinq') - 0.06, 10],
  [Wd('13', 'cent') - 0.06, 16],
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

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  for (const s of scenes) s.g.setAttribute('display', t >= s.t0 && t < s.t1 ? 'inline' : 'none')
  const cur = scenes.find((s) => t >= s.t0 && t < s.t1) ?? scenes.at(-1)
  scan.setAttribute('display', 'none')
  freeze.setAttribute('display', 'none')

  if (cur === COULOIR) {
    // Un seul plan, tenu, avec un lent travelling avant qui s'accélère un peu
    // au moment où la chambre 214 est nommée.
    const dive = prog(t, T_CHBS - 0.5, 1.2, ease.io3)
    cam(COULOIR, t, {
      zoom: lerp(1.04, 1.18, dive) * (1 + 0.012 * t),
      cx: lerp(540, 566, dive),
      cy: lerp(1120, 1040, dive),
      push: 0.004,
      hand: 1.6,
    })
    // Sylvie : respiration, le regard qui glisse vers la porte entrouverte.
    COULOIR.sylvie.update(t, {
      x: 322,
      y: 1346,
      scale: 0.8,
      brows: t > T_CHBS - 0.4 ? 'sad' : 'neutral',
      look: [0.16 + 0.05 * Math.sin(t * 0.8), -0.04],
      armR: [0.02 + 0.02 * Math.sin(t * 1.1), 0.42],
      armL: [0.02, 0.48],
      seed: 3.1,
      headTilt: 0.05 + 0.03 * Math.sin(t * 0.9),
    })
    // La lumière respire ; l'ombre bouge à peine.
    const breath = 0.78 + 0.1 * Math.sin(t * 1.7) + 0.04 * Math.sin(t * 5.3)
    COULOIR.wedge.setAttribute('opacity', breath.toFixed(3))
    COULOIR.slit.setAttribute('opacity', (0.85 + 0.15 * Math.sin(t * 2.3)).toFixed(3))
    for (const m of COULOIR.motes) {
      const u = (m.y + t * m.sp) % 1
      const y = lerp(1760, 760, u)
      m.el.setAttribute('cx', (m.x + 26 * Math.sin(t * 0.7 + m.ph)).toFixed(1))
      m.el.setAttribute('cy', y.toFixed(1))
      m.el.setAttribute('opacity', (m.a * Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(t * 3 + m.ph))).toFixed(3))
    }
  }

  if (cur === LOGICIEL) {
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.6
    const tt = frozen ? T_FREEZE : t
    const toBed = prog(tt, T_BED, 0.45, ease.io3)
    cam(LOGICIEL, tt, { zoom: frozen ? 1.18 : 1.04, cy: 960, push: 0.012, hand: frozen ? 0 : 2.4 })
    place(LOGICIEL.pan, 540 - toBed * 1400, 930, 1, -1.5)
    // La 214 bascule en « hors service ».
    const flip = tt > Wd('02', 'hors') - 0.12
    const c = LOGICIEL.pan.chips[4]
    c.box.setAttribute('fill', flip ? '#ff8a3d' : '#12a150')
    c.box.setAttribute('stroke', flip ? '#ff8a3d' : '#12a150')
    c.lab.setAttribute('fill', flip ? '#ffcf9a' : '#12a150')
    c.lab.textContent = flip ? "HORS SERVICE · FUITE D'EAU" : 'LIBRE'
    c.lab.setAttribute('font-size', flip ? 34 : 42)
    // Le curseur vient cliquer sur la ligne 214.
    const cu = prog(tt, LOGICIEL.t0 + 0.1, 0.7, ease.io3)
    place(LOGICIEL.cursor, lerp(360, -238, cu), lerp(-160, 212, cu), 1.5)
    const ring = prog(tt, Wd('02', 'hors') - 0.16, 0.45, ease.out3)
    LOGICIEL.clickRing.setAttribute('transform', `translate(-224 244)`)
    LOGICIEL.clickRing.setAttribute('r', (10 + ring * 120).toFixed(1))
    LOGICIEL.clickRing.setAttribute('opacity', (0.9 * (1 - ring)).toFixed(3))
    LOGICIEL.log.rows.forEach((g, k) => g.setAttribute('opacity', tt > Wd('02', 'cent') - 0.22 + k * 0.1 ? 1 : 0))
    // Le lit refait.
    show(LOGICIEL.bed, toBed > 0.01)
    place(LOGICIEL.bed, 430 + (1 - toBed) * 1400, 1148, 0.78, 0)
    scan.setAttribute('display', toBed < 0.5 ? 'inline' : 'none')
    scanBand.setAttribute('y', ((t * 420) % (H + 220) - 220).toFixed(0))
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.sylvie.update(t, { x: 0, y: -120, scale: 0.62, brows: 'neutral', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['sylvie', 'quarante', 'femme', 'jamais']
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
    if (prop(TRIB.passe, id === '04', Wd('04', 'passe') - 0.2, E('04') + 0.05, 540, 580, 0.78) > 0) {
      TRIB.passe.stamp.setAttribute('opacity', t > Wd('04', 'refaire') - 0.1 ? 1 : 0)
    }
    if (prop(TRIB.clio, id === '05', Wd('05', 'veille') - 0.2, E('05') + 0.05, 540, 600, 0.74) > 0) {
      for (const d of TRIB.clio.rain) d.el.setAttribute('transform', `translate(${d.x.toFixed(0)} ${(-330 + ((d.ph + t * 0.9) % 1) * 460).toFixed(0)})`)
    }
    if (prop(TRIB.badge, id === '06', Wd('06', 'delphine') - 0.2, E('06') + 0.05, 540, 600, 0.72) > 0) {
      TRIB.badge.stamp.setAttribute('opacity', t > Wd('06', 'licenciee') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.lettre, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 580, 0.68) > 0) {
      TRIB.lettre.sign.setAttribute('opacity', t > Wd('07', 'compte') - 0.1 ? 1 : 0)
      TRIB.lettre.tag.setAttribute('opacity', t > Wd('07', 'lettre') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.casier, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 600, 0.7) > 0) {
      const u = prog(t, Wd('08', 'deux') - 0.1, 1.5, ease.out3)
      TRIB.casier.cells.forEach((c, k) => c.setAttribute('fill', k < u * 56 ? '#e5484d' : '#d6dbe4'))
    }
    if (prop(TRIB.balance, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 620, 0.72) > 0) {
      const tip = lerp(-7, 9, prog(t, Wd('09', 'logement') - 0.2, 0.7, ease.io3))
      TRIB.balance.beam.setAttribute('transform', `rotate(${tip.toFixed(2)})`)
    }
    if (prop(TRIB.cent15, id === '10', Wd('10', 'cent') - 0.2, E('10') + 0.05, 540, 600, 0.66) > 0) {
      TRIB.cent15.keys.forEach((k, i) => k.setAttribute('opacity', 0.55 + 0.45 * Math.max(0, Math.sin(t * 6 - i))))
    }
    if (prop(TRIB.releves, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 580, 0.7) > 0) {
      TRIB.releves.rows.forEach((g, k) => g.setAttribute('opacity', t > S('11') + 0.12 + k * 0.1 ? 1 : 0))
      TRIB.releves.total.setAttribute('opacity', t > Wd('11', 'trenteneuf') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.barreaux, id === '12', S('12') - 0.1, E('12') + 0.05, 540, 600, 0.76) > 0) {
      TRIB.barreaux.peine.setAttribute('opacity', t > Wd('12', 'cinq') - 0.1 ? 1 : 0)
    }
    prop(TRIB.choc, id === '13', Wd('13', 'cinq') - 0.15, E('13') + 0.1, 540, 620, 0.68)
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
  updateGrain(t, cur === LOGICIEL ? 20 : cur === COULOIR ? 16 : 13)
}

// Grain (plus fort sur l'écran du logiciel et dans le couloir de nuit).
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
