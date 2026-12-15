/**
 * ============================================================================
 *  « Affaire Classée ? » — Le code (1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  Écrit pour être compris dès la première phrase : une conseillère
 *  d'éducation fouille le téléphone d'une élève de 13 ans et y trouve un
 *  rendez-vous, le soir même, avec un homme de 38 ans.
 *
 *  1. L'ouverture : le couloir du collège. Un seul tableau, tenu : la caméra
 *     part serrée sur l'écran (« 18 H, GARE »), puis recule et découvre
 *     Nadège devant les casiers. Cartons : DANS UN COLLÈGE → LE TÉLÉPHONE
 *     D'UNE ÉLÈVE DE 13 ANS → UN RENDEZ-VOUS, CE SOIR → IL AVAIT 38 ANS.
 *  2. La preuve : l'écran verrouillé, les quatre chiffres 1-4-0-2, le cadenas.
 *  3. Sa fiche : NADÈGE, 41 ans, conseillère d'éducation depuis 15 ans,
 *     tampon « JUGÉE », la peine encourue (un an).
 *  4. Le procès : un encart par réplique (le fil des 212 messages, la carte
 *     et l'heure, le groupe des parents, les menottes et les six filles, la
 *     photo volée de M. Lambert, le message supprimé, les captures et le
 *     pneu, ce soir contre demain, les barreaux, le choc des chiffres).
 *  5. La sortie : le vote et l'appel à l'abonnement, dits par le narrateur.
 *
 *  Tout est une fonction du temps : window.__promo.seek(t) dispose l'instant t.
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
// Le couloir du collège, fin d'après-midi : casiers, fenêtre, lumière d'écran.
grad('murCollege', [[0, '#dfe8f1'], [1, '#c3d2e2']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('solCollege', [[0, '#b9a98f'], [1, '#8a7a62']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('casier', [[0, '#5e8fd0'], [1, '#3d6db0']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('ciel', [[0, '#f6b26b'], [1, '#f9dcae']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('ecran', [[0, '#e9f3ff'], [1, '#cfe2f7']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('lueur', [[0, '#bfe0ff', 0.6], [1, '#bfe0ff', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('bois', [[0, '#c99a66'], [1, '#9a6c40']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('metal', [[0, '#8e9bb2'], [0.5, '#dde4ef'], [1, '#6b778d']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('paper', [[0, '#fbf8f0'], [1, '#e7e2d6']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('nuitFen', [[0, '#0b1830'], [1, '#1f3456']], { x1: 0, y1: 0, x2: 0, y2: 1 })
// Le tribunal (identité de la série).
grad('court', [[0, '#27305a'], [1, '#121733']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('courtRed', [[0, '#5a1f1a'], [1, '#1e0b08']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('courtDark', [[0, '#141a33'], [1, '#05070f']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('spot', [[0, '#bcd2ff', 0.38], [1, '#bcd2ff', 0]], { cx: 0.5, cy: 0.35, r: 0.55 })
grad('beam', [[0, '#ffe7b0', 0.45], [1, '#ffe7b0', 0]], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('desk', [[0, '#9a6542'], [1, '#6a3f26']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('bar', [[0, '#9aa6c4'], [0.5, '#e6ecff'], [1, '#6c7896']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('vignette', [[0.55, '#000', 0], [1, '#000', 0.68]], { cx: 0.5, cy: 0.45, r: 0.75 })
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

// ------------------------------- 1 · le couloir du collège
//
// Un seul tableau, tenu. La caméra part serrée sur l'écran du téléphone (le
// message du rendez-vous), puis recule et découvre Nadège dans le couloir,
// devant les casiers. Repères de `makePerson` : haut du crâne −336, bas du
// buste +340. Pour qu'un élément du décor recadre quelqu'un à la taille :
// y = (haut de l'élément) − 340 × échelle. Ici c'est le banc du couloir, au
// premier plan, dessiné APRÈS elle.

const BANC = 1330 // le haut du banc, au premier plan
const SOL = 1460

const NA_S = 0.92
const NA_X = 600
const NA_Y = BANC - 340 * NA_S

const NA = { robe: '#8a4b8f', jabot: false, collar: '#f2e6f4', hair: 'bob', hairColor: '#1d140e', female: true, skin: '#e9bf98', iris: '#2b1d12' }
const NA_BOX = { robe: '#6b7280', jabot: false, collar: '#e5e7eb', hair: 'bob', hairColor: '#1d140e', female: true, skin: '#e9bf98', iris: '#2b1d12' }

// Une bulle de messagerie. `mine` : à droite, en bleu.
function bulle(parent, x, y, w, s, mine = false, size = 30) {
  const g = svg('g', { transform: `translate(${x} ${y})` }, parent)
  svg('rect', { x: mine ? -w : 0, y: -32, width: w, height: 64, rx: 30, fill: mine ? '#2f7bd8' : '#ffffff', stroke: '#10121a', 'stroke-width': 4 }, g)
  if (s) txt(g, s, { x: mine ? -w / 2 : w / 2, y: 11, 'font-size': size, fill: mine ? '#fff' : '#10121a' })
  return g
}

// Le téléphone de l'élève, tenu à deux mains. Origine : le centre de l'écran.
function telephone(parent, x, y, s = 1) {
  const g = svg('g', { transform: `translate(${x} ${y}) scale(${s})` }, parent)
  const ink = { stroke: '#0a0e18', 'stroke-width': 7 }
  svg('ellipse', { cx: 0, cy: 0, rx: 260, ry: 300, fill: 'url(#lueur)' }, g)
  svg('rect', { x: -120, y: -220, width: 240, height: 440, rx: 34, fill: '#1c1f26', ...ink }, g)
  svg('rect', { x: -102, y: -196, width: 204, height: 380, rx: 18, fill: 'url(#ecran)' }, g)
  svg('rect', { x: -102, y: -196, width: 204, height: 56, rx: 18, fill: '#2b3448' }, g)
  txt(g, 'KÉVIN', { x: 0, y: -158, 'font-size': 28, fill: '#fff' })
  bulle(g, -90, -90, 150, 'ÇA VA ?', false, 22)
  bulle(g, 90, -10, 120, 'OUI', true, 22)
  const rdv = bulle(g, -90, 80, 184, '18 H, GARE', false, 24)
  svg('rect', { x: -96, y: 48, width: 196, height: 70, rx: 32, fill: 'none', stroke: '#e5484d', 'stroke-width': 6 }, rdv)
  // Les mains de Nadège.
  svg('circle', { cx: -118, cy: 140, r: 42, fill: NA.skin, ...ink }, g)
  svg('circle', { cx: 118, cy: 150, r: 42, fill: NA.skin, ...ink }, g)
  return g
}

// Le couloir : les casiers, la fenêtre, le panneau d'affichage.
function couloirFond(L) {
  svg('rect', { x: -900, y: -600, width: 3000, height: 2400, fill: 'url(#murCollege)' }, L.far)
  svg('rect', { x: -900, y: SOL, width: 3000, height: 1200, fill: 'url(#solCollege)' }, L.far)
  for (let k = 0; k < 12; k++) svg('path', { d: `M ${-300 + k * 160} ${SOL} L ${-500 + k * 200} 2200`, stroke: '#7a6a52', 'stroke-width': 4, opacity: 0.5 }, L.far)
  // La fenêtre, à gauche : le soir sur la cour.
  svg('rect', { x: -40, y: 380, width: 360, height: 520, rx: 10, fill: 'url(#ciel)', stroke: '#0e1618', 'stroke-width': 10 }, L.far)
  svg('rect', { x: -40, y: 760, width: 360, height: 140, fill: '#8fb37a' }, L.far)
  svg('path', { d: 'M 140 380 L 140 900 M -40 640 L 320 640', stroke: '#0e1618', 'stroke-width': 10 }, L.far)
  svg('rect', { x: -40, y: 380, width: 360, height: 520, rx: 10, fill: 'none', stroke: '#e8eef5', 'stroke-width': 4 }, L.far)
  // L'horloge du couloir.
  const h = svg('g', { transform: 'translate(540 330)' }, L.far)
  svg('circle', { cx: 0, cy: 0, r: 56, fill: '#fbf8f0', stroke: '#0e1618', 'stroke-width': 8 }, h)
  svg('path', { d: 'M 0 0 L 0 -40 M 0 0 L 30 10', stroke: '#0e1618', 'stroke-width': 7, 'stroke-linecap': 'round' }, h)
  // Les casiers, à droite.
  for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) {
    const x = 400 + k * 170
    const y = 470 + r * 470
    svg('rect', { x, y, width: 160, height: 460, rx: 8, fill: 'url(#casier)', stroke: '#0e1618', 'stroke-width': 7 }, L.far)
    for (let v = 0; v < 4; v++) svg('rect', { x: x + 40, y: y + 40 + v * 18, width: 80, height: 8, rx: 4, fill: '#2b4f86' }, L.far)
    svg('rect', { x: x + 124, y: y + 210, width: 14, height: 50, rx: 6, fill: 'url(#metal)' }, L.far)
  }
  // Le panneau « VIE SCOLAIRE ».
  svg('rect', { x: 20, y: 960, width: 300, height: 120, rx: 12, fill: '#fbf8f0', stroke: '#0e1618', 'stroke-width': 7 }, L.far)
  txt(L.far, 'VIE SCOLAIRE', { x: 170, y: 1036, 'font-size': 38, fill: '#1d2a5c' })
}

// Le banc du couloir, au premier plan.
function bancAvant(L) {
  const g = svg('g', {}, L.front)
  const ink = { stroke: '#0a0e18', 'stroke-width': 8 }
  svg('rect', { x: -200, y: BANC, width: 1500, height: 60, rx: 18, fill: 'url(#bois)', ...ink }, g)
  svg('rect', { x: -200, y: BANC + 60, width: 1500, height: 900, fill: '#3d4a5c', ...ink }, g)
  for (let k = 0; k < 7; k++) svg('rect', { x: -120 + k * 210, y: BANC + 100, width: 160, height: 22, rx: 8, fill: '#2b3448' }, g)
  return g
}

const COULOIR = scene('couloir', (L) => {
  bg(L, '#c3d2e2')
  couloirFond(L)
  const nadege = makePerson(L.actor, NA)
  const tel = telephone(L.front, 0, 0, 1)
  bancAvant(L)
  return { nadege, tel }
})

// -------------------- 2 · la preuve : l'écran verrouillé et le code tapé

const CODE = scene('code', (L, sec, G) => {
  bg(L, '#c3d2e2')
  couloirFond(L)
  const nadege = makePerson(L.actor, NA)
  const tel = telephone(L.front, 0, 0, 1)
  bancAvant(L)
  const duo = svg('g', {}, G)
  const ink = { stroke: '#10121a', 'stroke-width': 9 }
  svg('rect', { x: -260, y: -440, width: 520, height: 880, rx: 60, fill: '#1c1f26', ...ink }, duo)
  svg('rect', { x: -230, y: -400, width: 460, height: 800, rx: 30, fill: '#14213d' }, duo)
  const pts = [0, 1, 2, 3].map((k) => svg('circle', { cx: -105 + k * 70, cy: -250, r: 20, fill: 'none', stroke: '#fff', 'stroke-width': 5 }, duo))
  const keys = {}
  ;['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', ''].forEach((d, k) => {
    if (!d) return
    const x = -140 + (k % 3) * 140
    const y = -110 + Math.floor(k / 3) * 120
    const c = svg('g', { transform: `translate(${x} ${y})` }, duo)
    const r = svg('circle', { cx: 0, cy: 0, r: 50, fill: '#2b3a5c' }, c)
    txt(c, d, { x: 0, y: 18, 'font-size': 52, fill: '#fff' })
    keys[d] = r
  })
  const ok = svg('g', { opacity: 0 }, duo)
  svg('rect', { x: -230, y: -400, width: 460, height: 800, rx: 30, fill: '#2f9f6a' }, ok)
  svg('path', { d: 'M -60 -90 L -60 -150 A 60 60 0 0 1 60 -150', fill: 'none', stroke: '#fff', 'stroke-width': 22 }, ok)
  svg('rect', { x: -100, y: -100, width: 200, height: 160, rx: 22, fill: '#fff' }, ok)
  return { nadege, tel, duo, pts, keys, ok }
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
  const nadege = makePerson(photo, NA_BOX)
  const rows = [
    ['NADÈGE', 76, '#1d2a5c'],
    ['41 ANS', 56, '#1d2a5c'],
    ['CONSEILLÈRE D’ÉDUCATION', 44, '#1d2a5c'],
    ['15 ANS · 0 INCIDENT', 46, '#1d2a5c'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -374, y: 396, width: 748, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'SECRET DES CORRESPONDANCES', { x: 0, y: 444, 'font-size': 32, fill: '#e5484d' })
  txt(charge, 'ELLE RISQUE 1 AN', { x: 0, y: 500, 'font-size': 44, fill: '#10121a' })
  return { card, nadege, rows, charge }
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

  const ink = (w = 8) => ({ stroke: '#0a0e18', 'stroke-width': w })
  const panel = (g, stroke = '#5e9bf0', fill = '#0e1626') => svg('rect', { x: -330, y: -300, width: 660, height: 600, rx: 18, fill, stroke, 'stroke-width': 8 }, g)
  const papier = (g, x, y, w, h, r = 0) => {
    const p = svg('g', { transform: `translate(${x} ${y}) rotate(${r})` }, g)
    svg('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 8, fill: 'url(#paper)', ...ink(8) }, p)
    return p
  }

  // Une horloge réutilisable : cadran, aiguilles qu'on fait tourner.
  const horloge = (g, x, y, r) => {
    const h = svg('g', { transform: `translate(${x} ${y})` }, g)
    svg('circle', { cx: 0, cy: 0, r, fill: '#fbf8f0', ...ink(8) }, h)
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2
      svg('path', { d: `M ${r * 0.8 * Math.sin(a)} ${-r * 0.8 * Math.cos(a)} L ${r * 0.9 * Math.sin(a)} ${-r * 0.9 * Math.cos(a)}`, stroke: '#10121a', 'stroke-width': 6 }, h)
    }
    h.arc = svg('path', { d: '', fill: '#e5484d', opacity: 0.35 }, h)
    h.hh = svg('path', { d: `M 0 0 L 0 ${-r * 0.5}`, stroke: '#10121a', 'stroke-width': 14, 'stroke-linecap': 'round' }, h)
    h.mm = svg('path', { d: `M 0 0 L 0 ${-r * 0.75}`, stroke: '#10121a', 'stroke-width': 8, 'stroke-linecap': 'round' }, h)
    svg('circle', { cx: 0, cy: 0, r: 12, fill: '#10121a' }, h)
    h.r = r
    return h
  }
  // Pose l'heure (en heures décimales) et l'arc parcouru depuis `from`.
  const setHeure = (h, hours, from = null) => {
    h.hh.setAttribute('transform', `rotate(${((hours % 12) / 12) * 360})`)
    h.mm.setAttribute('transform', `rotate(${(hours % 1) * 360})`)
    if (from == null || hours <= from) return h.arc.setAttribute('d', '')
    const a0 = ((from % 12) / 12) * Math.PI * 2
    const a1 = ((hours % 12) / 12) * Math.PI * 2 + (hours - from >= 12 ? Math.PI * 2 : 0)
    const R = h.r * 0.78
    const big = a1 - a0 > Math.PI ? 1 : 0
    h.arc.setAttribute('d', `M 0 0 L ${R * Math.sin(a0)} ${-R * Math.cos(a0)} A ${R} ${R} 0 ${big} 1 ${R * Math.sin(a1)} ${-R * Math.cos(a1)} Z`)
  }
  // Une silhouette de parent, en aplat.
  const silhouette = (g, x, y, s, fill) => {
    const p = svg('g', { transform: `translate(${x} ${y}) scale(${s})` }, g)
    svg('circle', { cx: 0, cy: -90, r: 42, fill }, p)
    svg('path', { d: 'M -70 80 C -70 -10 -40 -40 0 -40 C 40 -40 70 -10 70 80 Z', fill }, p)
    return p
  }

  // Un téléphone d'encart, de face. Renvoie le groupe de l'écran.
  const phone = (g, x, y, r = 0, s = 1) => {
    const t = svg('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${s})` }, g)
    svg('rect', { x: -170, y: -280, width: 340, height: 560, rx: 44, fill: '#10121a', ...ink(6) }, t)
    svg('rect', { x: -146, y: -244, width: 292, height: 480, rx: 16, fill: 'url(#ecran)' }, t)
    return t
  }
  const mini = (g, x, y, w, mine) => svg('rect', { x: mine ? x - w : x, y: y - 20, width: w, height: 40, rx: 20, fill: mine ? '#2f7bd8' : '#fff', stroke: '#10121a', 'stroke-width': 3 }, g)

  // 04 · le fil de messages qui défile, et le compteur.
  const messages = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    const t = phone(g, -110, 0, -4, 0.95)
    const clip = svg('clipPath', { id: 'filClip' }, defs)
    svg('rect', { x: -146, y: -244, width: 292, height: 480, rx: 16 }, clip)
    const win = svg('g', { 'clip-path': 'url(#filClip)' }, t)
    g.fil = svg('g', {}, win)
    for (let k = 0; k < 30; k++) mini(g.fil, k % 2 ? 130 : -130, -200 + k * 60, 90 + ((k * 53) % 110), k % 2 === 1)
    g.compte = svg('g', { transform: 'translate(190 120) rotate(5)' }, g)
    svg('rect', { x: -120, y: -70, width: 240, height: 140, rx: 18, fill: '#fbf8f0', stroke: '#e5484d', 'stroke-width': 9 }, g.compte)
    g.n = txt(g.compte, '0', { x: 0, y: 34, 'font-size': 96, fill: '#b3232b' })
  })

  // 05 · la carte : le collège, la gare, et l'heure du rendez-vous.
  const gare = prop((g) => {
    svg('rect', { x: -330, y: -300, width: 660, height: 600, rx: 18, fill: '#e9e3d2', stroke: '#5e9bf0', 'stroke-width': 8 }, g)
    for (const d of ['M -330 -120 L 330 -160', 'M -330 120 L 330 60', 'M -120 -300 L -60 300', 'M 140 -300 L 200 300']) svg('path', { d, stroke: '#fbf8f0', 'stroke-width': 30 }, g)
    svg('path', { d: 'M -330 200 L 330 140', stroke: '#6b5a4a', 'stroke-width': 10, 'stroke-dasharray': '30 14' }, g)
    g.pin = svg('g', { transform: 'translate(170 110)', opacity: 0 }, g)
    svg('path', { d: 'M 0 40 C -60 -20 -60 -100 0 -100 C 60 -100 60 -20 0 40 Z', fill: '#e5484d', ...ink(6) }, g.pin)
    svg('circle', { cx: 0, cy: -56, r: 20, fill: '#fbf8f0' }, g.pin)
    g.h = horloge(g, -170, -120, 110)
  })

  // 06 · le groupe des parents : la photo postée, 400 membres.
  const groupe = prop((g) => {
    panel(g, '#e5484d', '#14101a')
    const t = phone(g, 0, 0, 0, 0.95)
    svg('rect', { x: -146, y: -244, width: 292, height: 70, rx: 16, fill: '#2f9f6a' }, t)
    svg('circle', { cx: -110, cy: -209, r: 22, fill: '#fbf8f0' }, t)
    g.membres = mono(t, 'PARENTS · 4E B', { x: 20, y: -200, 'font-size': 26, fill: '#fff' })
    g.photo = svg('g', { opacity: 0, transform: 'translate(0 20)' }, t)
    svg('rect', { x: -110, y: -130, width: 220, height: 220, rx: 14, fill: '#c9d6e8', ...ink(5) }, g.photo)
    silhouette(g.photo, 0, 60, 1.1, '#4a5a72')
    mini(t, -130, 170, 200, false)
  })

  // 07 · les menottes, et les six autres conversations.
  const arrete = prop((g) => {
    panel(g, '#2f9f6a', '#0c1a14')
    const m = svg('g', { transform: 'translate(-150 -40)' }, g)
    for (const [x, r] of [[-60, -20], [60, 20]]) svg('ellipse', { cx: x, cy: 0, rx: 70, ry: 80, fill: 'none', stroke: 'url(#metal)', 'stroke-width': 26, transform: `rotate(${r} ${x} 0)` }, m)
    svg('path', { d: 'M -10 0 L 10 0', stroke: '#9aa6b8', 'stroke-width': 14 }, m)
    g.six = [0, 1, 2, 3, 4, 5].map((k) => {
      const c = svg('g', { transform: `translate(${150 + (k % 2) * 110} ${-180 + Math.floor(k / 2) * 130})`, opacity: 0 }, g)
      svg('circle', { cx: 0, cy: 0, r: 46, fill: '#fbf8f0', ...ink(5) }, c)
      silhouette(c, 0, 26, 0.38, ['#e5484d', '#ffd166', '#5e9bf0', '#f08a5d', '#2f9f6a', '#8a4b8f'][k])
      return c
    })
  })

  // 08 · le profil : la photo volée, celle de M. Lambert.
  const lambert = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    const t = phone(g, -120, 0, -4, 0.9)
    svg('circle', { cx: 0, cy: -110, r: 90, fill: '#c9d6e8', ...ink(5) }, t)
    silhouette(t, 0, -60, 0.8, '#4a5a72')
    txt(t, 'KÉVIN, 15 ANS', { x: 0, y: 40, 'font-size': 30, fill: '#10121a' })
    g.vrai = svg('g', { transform: 'translate(180 40) rotate(6)', opacity: 0 }, g)
    svg('rect', { x: -130, y: -170, width: 260, height: 300, rx: 10, fill: '#fbf8f0', ...ink(7) }, g.vrai)
    svg('rect', { x: -110, y: -150, width: 220, height: 190, fill: '#c9d6e8' }, g.vrai)
    silhouette(g.vrai, 0, 20, 0.8, '#4a5a72')
    txt(g.vrai, 'M. LAMBERT', { x: 0, y: 100, 'font-size': 34, fill: '#10121a' })
  })

  // 09 · le message supprimé : la corbeille, et le chrono.
  const supprime = prop((g) => {
    panel(g, '#5e9bf0', '#0e1626')
    g.msg = svg('g', { transform: 'translate(-120 -100)' }, g)
    svg('rect', { x: -160, y: -60, width: 320, height: 120, rx: 30, fill: '#fff', ...ink(5) }, g.msg)
    svg('rect', { x: -130, y: -30, width: 90, height: 60, rx: 8, fill: '#c9d6e8' }, g.msg)
    for (let k = 0; k < 2; k++) svg('rect', { x: -20, y: -20 + k * 30, width: 150 - k * 50, height: 14, rx: 7, fill: '#c3ccd8' }, g.msg)
    const c = svg('g', { transform: 'translate(-120 150)' }, g)
    svg('path', { d: 'M -70 -60 L 70 -60 L 56 100 L -56 100 Z', fill: '#6b778d', ...ink(6) }, c)
    svg('rect', { x: -90, y: -90, width: 180, height: 30, rx: 10, fill: '#8e9bb2', ...ink(6) }, c)
    g.h = horloge(g, 170, 0, 130)
  })

  // 10 · les captures d'écran empilées, et le pneu crevé.
  const pneus = prop((g) => {
    panel(g, '#e5484d', '#14101a')
    g.caps = Array.from({ length: 10 }, (_, k) => {
      const c = svg('g', { transform: `translate(${-200 + k * 22} ${-120 + k * 12}) rotate(${-12 + k * 3})`, opacity: 0 }, g)
      svg('rect', { x: -80, y: -120, width: 160, height: 240, rx: 14, fill: '#fbf8f0', ...ink(5) }, c)
      svg('rect', { x: -60, y: -90, width: 120, height: 110, fill: '#c9d6e8' }, c)
      return c
    })
    g.pneu = svg('g', { transform: 'translate(170 130)', opacity: 0 }, g)
    svg('path', { d: 'M -120 60 C -130 -60 -60 -120 0 -120 C 60 -120 130 -60 120 60 Z', fill: '#1c1f26', ...ink(7) }, g.pneu)
    svg('ellipse', { cx: 0, cy: 70, rx: 140, ry: 26, fill: '#1c1f26', ...ink(6) }, g.pneu)
    svg('circle', { cx: 0, cy: -20, r: 50, fill: '#8e9bb2', ...ink(6) }, g.pneu)
    svg('path', { d: 'M 60 -90 L 90 -60 L 70 -40', fill: 'none', stroke: '#ffd166', 'stroke-width': 10 }, g.pneu)
  })

  // 11 · ce soir contre demain : le calendrier, et la plainte qui attend.
  const soir = prop((g) => {
    panel(g, '#ffd166', '#1a1408')
    for (const [x, top, fill, s] of [[-150, 'CE SOIR', '#e5484d', '18 H'], [150, 'DEMAIN', '#6b778d', '9 H']]) {
      const c = svg('g', { transform: `translate(${x} -30)` }, g)
      svg('rect', { x: -120, y: -150, width: 240, height: 300, rx: 16, fill: '#fbf8f0', ...ink(7) }, c)
      svg('rect', { x: -120, y: -150, width: 240, height: 80, rx: 16, fill }, c)
      txt(c, top, { x: 0, y: -96, 'font-size': 36, fill: '#fff' })
      txt(c, s, { x: 0, y: 60, 'font-size': 84, fill: '#10121a' })
    }
    g.fleche = svg('path', { d: 'M -30 210 L 30 210 M 10 190 L 30 210 L 10 230', fill: 'none', stroke: '#ffd166', 'stroke-width': 10, 'stroke-linecap': 'round', opacity: 0 }, g)
    g.trop = svg('path', { d: 'M 40 -190 L 260 140 M 260 -190 L 40 140', stroke: '#e5484d', 'stroke-width': 22, 'stroke-linecap': 'round', opacity: 0 }, g)
  })

  // 12 · les barreaux et la peine requise.
  const barreaux = prop((g) => {
    svg('rect', { x: -330, y: -250, width: 660, height: 500, rx: 16, fill: '#0b0f22', stroke: '#10121a', 'stroke-width': 9 }, g)
    for (let k = 0; k < 7; k++) svg('rect', { x: -288 + k * 92, y: -250, width: 26, height: 500, rx: 13, fill: 'url(#bar)', opacity: 0.85 }, g)
    g.peine = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -260, y: -110, width: 520, height: 220, rx: 18, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 9 }, g.peine)
    txt(g.peine, '6 MOIS', { x: 0, y: 20, 'font-size': 110, fill: '#fff' })
    txt(g.peine, 'AVEC SURSIS', { x: 0, y: 84, 'font-size': 40, fill: '#fff' })
  })

  // 13 · le choc des deux chiffres.
  const choc = prop((g) => {
    for (const [s, top, bots, fill] of [[-1, '6 MOIS', ['AVEC SURSIS'], '#e5484d'], [1, '13 ANS', ['JAMAIS ALLÉE', 'À CETTE GARE'], '#ffd166']]) {
      const b = svg('g', { transform: `translate(${s * 250} 0) rotate(${s * 4})` }, g)
      svg('rect', { x: -200, y: -190, width: 400, height: 380, rx: 26, fill: '#0b0f22', stroke: fill, 'stroke-width': 10 }, b)
      txt(b, top, { x: 0, y: 20, 'font-size': 100, fill })
      bots.forEach((l, k) => txt(b, l, { x: 0, y: 100 + k * 40, 'font-size': 30, fill: '#fff' }))
    }
    svg('path', { d: 'M -20 -210 L 30 -60 L -24 -40 L 26 210 L -10 60 L 36 40 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 7 }, g)
  })

  return { setHeure, procBg, avoBg, hotBg, hotFill, proc, avo, messages, gare, groupe, arrete, lambert, supprime, pneus, soir, barreaux, choc }
})

// ------------------------------------------------- 5 · la sortie : le vote, l'abonnement

const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, NA_BOX)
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

// --- Le hook : quatre cartons sur un seul plan tenu. Ils redisent ce que la
// voix dit, mot pour mot : on comprend l'affaire même sans le son.
const T_TEL = Wd('01', 'telephone')
const T_RDV = Wd('01', 'rendez')
const T_SAUF = Wd('01', 'sauf')
fs(tag('DANS UN COLLÈGE', 'pill', { t0: 0, t1: T_TEL - 0.1, y: 250, rot: -2 }), 64)
fs(tag('LE TÉLÉPHONE D’UNE ÉLÈVE DE 13 ANS', 'pill yellow', { t0: T_TEL - 0.06, t1: T_RDV - 0.1, y: 250, rot: -2 }), 42)
fs(tag('UN RENDEZ-VOUS, CE SOIR', 'slam white', { t0: T_RDV - 0.06, t1: T_SAUF - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 54)
fs(tag('IL AVAIT 38 ANS', 'stamp', { t0: T_SAUF - 0.05, t1: SEC.couloir.t1, y: 246, rot: -5, from: 2.6, dur: 0.2 }), 72)

// --- La preuve : le code tapé sur l'écran verrouillé.
const T_DEUX = Wd('02', 'deux')
const T_OUV = Wd('02', 'ouvert')
fs(tag('LE CODE, VU PAR-DESSUS SON ÉPAULE', 'pill', { t0: S('02') + 0.02, t1: T_OUV - 0.1, y: 250, rot: -2 }), 42)
fs(tag('OUVERT SANS RIEN DEMANDER', 'stamp', { t0: T_OUV - 0.06, t1: SEC.code.t1, y: 252, rot: -6, from: 2.8, dur: 0.2 }), 50)

// --- La fiche.
fs(tag('JUGÉE', 'stamp', { t0: Wd('03', 'jugee') - 0.05, t1: SEC.fiche.t1, x: 790, y: 516, rot: -12, from: 2.8, dur: 0.2 }), 96)

// --- Le duel.
fs(tag('ELLE A TOUT LU', 'pill', { t0: S('04') + 0.05, t1: Wd('04', 'amies') - 0.1, y: 250, rot: -2 }), 64)
fs(tag('LES AMIES, LES SECRETS', 'slam white', { t0: Wd('04', 'amies') - 0.06, t1: Wd('04', 'vie') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 56)
fs(tag('LA VIE PRIVÉE D’UNE ENFANT', 'stamp', { t0: Wd('04', 'vie') - 0.06, t1: E('04') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 48)
fs(tag('TOUT LU ?', 'pill', { t0: S('05') + 0.05, t1: Wd('05', 'lheure') - 0.1, y: 250, rot: -2 }), 66)
fs(tag('L’HEURE ET LE LIEU', 'slam white', { t0: Wd('05', 'lheure') - 0.06, t1: Wd('05', 'dix') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 64)
fs(tag('18 H, DERRIÈRE LA GARE', 'stamp', { t0: Wd('05', 'dix') - 0.06, t1: E('05') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 54)
fs(tag('POUR SAVOIR QUI C’ÉTAIT', 'pill', { t0: S('06') + 0.05, t1: Wd('06', 'publie') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('SA PHOTO DANS LE GROUPE DES PARENTS', 'slam white', { t0: Wd('06', 'publie') - 0.06, t1: Wd('06', 'quatre') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 40)
fs(tag('400 PERSONNES', 'stamp', { t0: Wd('06', 'quatre') - 0.06, t1: E('06') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 72)
fs(tag('LA POLICE L’A ARRÊTÉ', 'pill', { t0: S('07') + 0.05, t1: Wd('07', 'dix') - 0.1, y: 250, rot: -2 }), 58)
fs(tag('À 18 H, DERRIÈRE LA GARE', 'slam white', { t0: Wd('07', 'dix') - 0.06, t1: Wd('07', 'parlait') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 52)
fs(tag('IL PARLAIT À 6 AUTRES FILLES', 'stamp', { t0: Wd('07', 'parlait') - 0.06, t1: E('07') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 46)
fs(tag('LA PHOTO DE PROFIL ÉTAIT VOLÉE', 'pill', { t0: S('08') + 0.05, t1: Wd('08', 'pere') - 0.1, y: 250, rot: -2 }), 44)
fs(tag('UN PÈRE DE L’ÉCOLE', 'slam white', { t0: Wd('08', 'pere') - 0.06, t1: Wd('08', 'rien') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 64)
fs(tag('IL N’AVAIT RIEN FAIT', 'stamp', { t0: Wd('08', 'rien') - 0.06, t1: E('08') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 62)
fs(tag('MONSIEUR LAMBERT ?', 'pill', { t0: S('09') + 0.05, t1: Wd('09', 'supprime') - 0.1, y: 250, rot: -2 }), 60)
fs(tag('SUPPRIMÉ 10 MINUTES PLUS TARD', 'stamp', { t0: Wd('09', 'supprime') - 0.06, t1: E('09') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 44)
fs(tag('DIX MINUTES', 'pill', { t0: S('10') + 0.05, t1: Wd('10', 'quarante') - 0.1, y: 250, rot: -2 }), 66)
fs(tag('40 CAPTURES D’ÉCRAN', 'slam white', { t0: Wd('10', 'quarante') - 0.06, t1: Wd('10', 'trois') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 62)
fs(tag('3 SEMAINES APRÈS, SES PNEUS CREVÉS', 'stamp', { t0: Wd('10', 'trois') - 0.06, t1: E('10') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 40)
fs(tag('ATTENDRE LA POLICE ?', 'pill', { t0: S('11') + 0.05, t1: Wd('11', 'rendez') - 0.1, y: 250, rot: -2 }), 58)
fs(tag('LE RENDEZ-VOUS : LE SOIR MÊME', 'slam white', { t0: Wd('11', 'rendez') - 0.06, t1: Wd('11', 'plainte') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 46)
fs(tag('LA PLAINTE : LE LENDEMAIN', 'stamp', { t0: Wd('11', 'plainte') - 0.06, t1: E('11') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 50)
fs(tag('212 MESSAGES LUS · UN PÈRE HARCELÉ', 'pill', { t0: S('12') + 0.05, t1: E('12') + 0.1, y: 250, rot: -2 }), 40)

// --- La sortie, en une seule fois.
fs(tag('TU ES LE JURÉ', 'big white', { t0: Wd('14', 'jure') - 0.15, y: 320, from: 1.4, dur: 0.5 }), 110)
tag('COUPABLE', 'vote red', { t0: Wd('14', 'coupable') - 0.1, y: 520, rot: -3 })
tag('NON COUPABLE', 'vote blue', { t0: Wd('14', 'coupable', 1) - 0.1, y: 706, rot: 3 })
tag('<span class="plus">+</span> ABONNE-TOI', 'subscribe', { t0: Wd('14', 'abonne') - 0.1, y: 1120 })
fs(tag('LE VERDICT DEMAIN · 20 H', 'pill yellow', { t0: Wd('14', 'tombe') - 0.1, y: 1282 }), 52)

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

const T_FREEZE = T_DEUX + 0.3
const IMPACTS = [
  [0.05, 8],
  [T_TEL - 0.06, 12],
  [T_SAUF - 0.05, 16],
  [T_FREEZE, 14],
  [T_OUV - 0.06, 12],
  [Wd('03', 'jugee') - 0.05, 16],
  [Wd('04', 'vie') - 0.06, 12],
  [Wd('05', 'dix') - 0.06, 12],
  [Wd('06', 'quatre') - 0.06, 14],
  [Wd('07', 'parlait') - 0.06, 14],
  [Wd('08', 'rien') - 0.06, 12],
  [Wd('09', 'supprime') - 0.06, 12],
  [Wd('10', 'trois') - 0.06, 14],
  [Wd('11', 'plainte') - 0.06, 12],
  [Wd('12', 'requiers') - 0.06, 14],
  [Wd('13', 'jamais') - 0.06, 16],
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

// Nadège dans le couloir, les yeux sur le téléphone qu'elle tient. Partagé
// par les deux premières scènes, pour que le tableau reste le même.
function poseCouloir(s, t) {
  s.nadege.update(t, {
    x: NA_X, y: NA_Y, scale: NA_S, brows: 'sad',
    look: [-0.05, 0.7], armR: [0.1, 0.5], armL: [0.12, 0.55],
    seed: 2.3, headTilt: 0.05, headNod: 0.06 + 0.02 * Math.sin(t * 1.4), breathe: 1.2,
  })
  place(s.tel, NA_X - 10 + 3 * Math.sin(t * 1.3), BANC - 170 + 3 * Math.sin(t * 1.9), 0.85, -4 + 1.5 * Math.sin(t * 1.1))
}

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  for (const s of scenes) s.g.setAttribute('display', t >= s.t0 && t < s.t1 ? 'inline' : 'none')
  const cur = scenes.find((s) => t >= s.t0 && t < s.t1) ?? scenes.at(-1)
  freeze.setAttribute('display', 'none')

  if (cur === COULOIR) {
    // Un seul plan tenu : la caméra part serrée sur l'écran du téléphone, puis
    // recule jusqu'à découvrir Nadège dans le couloir, devant les casiers.
    const pull = prog(t, 0.4, 3.6, ease.io3)
    cam(COULOIR, t, {
      zoom: lerp(1.9, 1.04, pull),
      cx: lerp(NA_X - 10, 540, pull),
      cy: lerp(BANC - 150, 990, pull),
      push: 0.006,
      hand: 1.5,
      rot: lerp(0.8, 0, pull),
    })
    poseCouloir(COULOIR, t)
  }

  if (cur === CODE) {
    // L'écran verrouillé, plein cadre : les quatre chiffres, puis le cadenas ouvert.
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.35
    const tt = frozen ? T_FREEZE : t
    cam(CODE, tt, { zoom: 1.04, cx: 540, cy: 990, push: 0.004, hand: 2 })
    const inn = Math.min(1, popS(tt, S('02') - 0.05, Infinity, 0.3))
    const out = prog(tt, E('02') - 0.3, 0.3, ease.in3)
    show(CODE.duo, inn > 0.01)
    if (inn > 0.01) place(CODE.duo, 540, lerp(2120, 900, inn) - 1100 * out + 8 * Math.sin(tt * 2.0), inn * 0.82, -1.5 + 1.2 * Math.sin(tt * 1.5))
    const DIG = [['un', '1'], ['quatre', '4'], ['zero', '0'], ['deux', '2']]
    DIG.forEach(([w, d], k) => {
      const t0 = Wd('02', w) - 0.05
      CODE.pts[k].setAttribute('fill', tt >= t0 ? '#fff' : 'none')
      const hit = tt >= t0 && tt < t0 + 0.25
      if (hit || tt < t0 + 0.3) CODE.keys[d].setAttribute('fill', hit ? '#5e9bf0' : '#2b3a5c')
    })
    CODE.ok.setAttribute('opacity', Math.min(1, popS(tt, T_DEUX + 0.35, Infinity, 0.2)).toFixed(3))
    poseCouloir(CODE, tt)
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.nadege.update(t, { x: 0, y: -120, scale: 0.62, brows: 'sad', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['nadege', 'quarante', 'conseillere', 'quinze']
    FICHE.rows.forEach((g, k) => {
      const s = Math.min(1, popS(t, Wd('03', keys[k]) - 0.1, Infinity, 0.3))
      g.setAttribute('opacity', s)
      g.setAttribute('transform', `translate(0 ${(1 - s) * 30})`)
    })
    FICHE.charge.setAttribute('opacity', Math.min(1, popS(t, Wd('03', 'jugee') - 0.1, Infinity, 0.3)))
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
    const on = (t0) => (t > t0 - 0.1 ? 1 : 0)
    const pop1 = (t0) => Math.min(1, popS(t, t0 - 0.1, Infinity, 0.25)).toFixed(3)
    if (prop(TRIB.messages, id === '04', S('04') - 0.1, E('04') + 0.05, 540, 600, 0.68) > 0) {
      const u = prog(t, S('04') + 0.05, 1.6, ease.out3)
      TRIB.messages.n.textContent = String(Math.round(212 * u))
      TRIB.messages.fil.setAttribute('transform', `translate(0 ${(-1300 * prog(t, S('04'), E('04') - S('04'), (x) => x)).toFixed(1)})`)
    }
    if (prop(TRIB.gare, id === '05', S('05') - 0.1, E('05') + 0.05, 540, 600, 0.68) > 0) {
      const u = prog(t, Wd('05', 'lheure') - 0.1, 1.2, ease.io3)
      TRIB.setHeure(TRIB.gare.h, 13 + 5 * u)
      TRIB.gare.pin.setAttribute('opacity', pop1(Wd('05', 'derriere')))
    }
    if (prop(TRIB.groupe, id === '06', S('06') - 0.1, E('06') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.groupe.photo.setAttribute('opacity', pop1(Wd('06', 'publie')))
    }
    if (prop(TRIB.arrete, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 600, 0.68) > 0) {
      const t0 = Wd('07', 'six') - 0.1
      TRIB.arrete.six.forEach((c, k) => c.setAttribute('opacity', clamp((t - t0 - k * 0.08) / 0.12).toFixed(3)))
    }
    if (prop(TRIB.lambert, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.lambert.vrai.setAttribute('opacity', pop1(Wd('08', 'monsieur')))
    }
    if (prop(TRIB.supprime, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 600, 0.68) > 0) {
      const d = prog(t, Wd('09', 'supprime'), 0.5, ease.in3)
      TRIB.supprime.msg.setAttribute('transform', `translate(-120 ${(-100 + 230 * d).toFixed(1)}) scale(${(1 - 0.7 * d).toFixed(3)})`)
      TRIB.supprime.msg.setAttribute('opacity', (1 - d).toFixed(3))
      const u = prog(t, Wd('09', 'dix') - 0.1, 1.0, ease.io3)
      TRIB.setHeure(TRIB.supprime.h, 2 + u / 6, 2)
    }
    if (prop(TRIB.pneus, id === '10', S('10') - 0.1, E('10') + 0.05, 540, 600, 0.68) > 0) {
      const t0 = Wd('10', 'quarante') - 0.1
      TRIB.pneus.caps.forEach((c, k) => c.setAttribute('opacity', clamp((t - t0 - k * 0.06) / 0.1).toFixed(3)))
      TRIB.pneus.pneu.setAttribute('opacity', pop1(Wd('10', 'pneus')))
    }
    if (prop(TRIB.soir, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.soir.fleche.setAttribute('opacity', pop1(Wd('11', 'soir')))
      TRIB.soir.trop.setAttribute('opacity', pop1(Wd('11', 'lendemain')))
    }
    if (prop(TRIB.barreaux, id === '12', S('12') - 0.1, E('12') + 0.05, 540, 600, 0.76) > 0) {
      TRIB.barreaux.peine.setAttribute('opacity', on(Wd('12', 'requiers')))
    }
    prop(TRIB.choc, id === '13', S('13') - 0.08, E('13') + 0.1, 540, 600, 0.68)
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
  updateGrain(t, cur === CODE ? 14 : cur === COULOIR ? 12 : 13)
}

// Grain (un peu plus fort sur la preuve).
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
