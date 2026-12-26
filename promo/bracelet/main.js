/**
 * ============================================================================
 *  « Affaire Classée ? » — Le bracelet rouge (1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  Écrit pour être compris dès la première phrase : aux urgences, une
 *  infirmière met un bracelet rouge (urgence vitale) à une fillette de 6 ans
 *  que l'ordinateur avait classée en vert. Elle passe devant 40 personnes.
 *
 *  1. L'ouverture : l'accueil des urgences. Un seul tableau, tenu : la
 *     caméra part serrée sur Laetitia et la fillette, puis recule et découvre
 *     la salle d'attente pleine. Cartons : AUX URGENCES → UN BRACELET ROUGE →
 *     À UNE FILLE DE 6 ANS → DEVANT 40 PERSONNES.
 *  2. La preuve : l'écran de tri, VERT · PEUT ATTENDRE changé à la main en
 *     ROUGE · URGENCE VITALE.
 *  3. Sa fiche : LAETITIA, 44 ans, infirmière aux urgences depuis 16 ans,
 *     tampon « JUGÉE », la peine encourue (trois ans).
 *  4. Le procès : un encart par réplique (M. Garnier et ses 4 heures,
 *     l'oxymètre à 89 %, l'électrocardiogramme de 22 h 10, le rapport du
 *     médecin, le toit du couvreur, 1 médecin pour 60 patients, le protocole,
 *     les trois appels sans réponse, les barreaux, le choc des chiffres).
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
// Les urgences, la nuit : murs vert d'eau, néons, la salle d'attente.
grad('murHop', [[0, '#e4efec'], [1, '#c6dad5']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('solHop', [[0, '#b7c4c9'], [1, '#8d9ba1']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('nuitFen', [[0, '#0b1830'], [1, '#1f3456']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('ecran', [[0, '#e9f3ff'], [1, '#cfe2f7']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('comptoir', [[0, '#e9eef2'], [1, '#c3ccd5']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('drap', [[0, '#9fd3f0'], [1, '#6fb2dc']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('metal', [[0, '#8e9bb2'], [0.5, '#dde4ef'], [1, '#6b778d']], { x1: 0, y1: 0, x2: 1, y2: 0 })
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

// ------------------------------- 1 · l'accueil des urgences
//
// Un seul tableau, tenu. La caméra part serrée sur Laetitia et la fillette,
// puis recule et découvre la salle d'attente pleine. Repères de
// `makePerson` : haut du crâne −336, bas du buste +340. Laetitia est coupée
// à la taille par le comptoir d'accueil, la fillette par le brancard, au
// premier plan, dessinés APRÈS elles.

const COMPTOIR = 1330 // le haut du comptoir, au premier plan
const SOL = 1500

const LA_S = 0.9
const LA_X = 740
const LA_Y = COMPTOIR - 340 * LA_S
const FI_S = 0.62
const FI_X = 290
const FI_Y = 1130

const LA = { robe: '#3aa7a3', jabot: false, collar: '#2b8783', hair: 'bob', hairColor: '#6b3a1e', female: true, skin: '#f0c7a4', iris: '#2b1d12' }
const LA_BOX = { robe: '#6b7280', jabot: false, collar: '#e5e7eb', hair: 'bob', hairColor: '#6b3a1e', female: true, skin: '#f0c7a4', iris: '#2b1d12' }
const FI = { robe: '#f2a7c3', jabot: false, collar: null, hair: 'bob', hairColor: '#d9a441', female: true, skin: '#e6b48d', iris: '#2b1d12' }

// Le bracelet : une bande de couleur, avec son étiquette blanche.
function bracelet(parent, x, y, s = 1, fill = '#e5484d') {
  const g = svg('g', { transform: `translate(${x} ${y}) scale(${s})` }, parent)
  svg('rect', { x: -110, y: -34, width: 220, height: 68, rx: 30, fill, stroke: '#10121a', 'stroke-width': 7 }, g)
  svg('rect', { x: -50, y: -22, width: 100, height: 44, rx: 8, fill: '#fbf8f0' }, g)
  for (let k = 0; k < 2; k++) svg('rect', { x: -38, y: -12 + k * 16, width: 76 - k * 30, height: 8, rx: 4, fill: '#9aa6b8' }, g)
  return g
}

// Une silhouette assise de la salle d'attente.
function patient(parent, x, y, s, fill) {
  const p = svg('g', { transform: `translate(${x} ${y}) scale(${s})` }, parent)
  svg('circle', { cx: 0, cy: -90, r: 42, fill }, p)
  svg('path', { d: 'M -70 80 C -70 -10 -40 -40 0 -40 C 40 -40 70 -10 70 80 Z', fill }, p)
  return p
}

// La salle d'attente : les rangées de chaises pleines, le panneau, l'écran.
function urgencesFond(L) {
  svg('rect', { x: -900, y: -600, width: 3000, height: 2400, fill: 'url(#murHop)' }, L.far)
  svg('rect', { x: -900, y: SOL, width: 3000, height: 1200, fill: 'url(#solHop)' }, L.far)
  for (let k = 0; k < 12; k++) svg('path', { d: `M ${-300 + k * 160} ${SOL} L ${-500 + k * 200} 2200`, stroke: '#7d8b92', 'stroke-width': 4, opacity: 0.5 }, L.far)
  // La bande de couleur du couloir, et la fenêtre de nuit.
  svg('rect', { x: -900, y: 940, width: 3000, height: 40, fill: '#3aa7a3' }, L.far)
  svg('rect', { x: 700, y: 430, width: 340, height: 300, rx: 10, fill: 'url(#nuitFen)', stroke: '#0e1618', 'stroke-width': 10 }, L.far)
  svg('path', { d: 'M 870 430 L 870 730', stroke: '#0e1618', 'stroke-width': 10 }, L.far)
  // Le panneau URGENCES et l'écran d'attente.
  const p = svg('g', { transform: 'translate(260 520)' }, L.far)
  svg('rect', { x: -220, y: -60, width: 440, height: 120, rx: 14, fill: '#e5484d', stroke: '#0e1618', 'stroke-width': 8 }, p)
  txt(p, 'URGENCES', { x: 0, y: 22, 'font-size': 64, fill: '#fff' })
  const e = svg('g', { transform: 'translate(260 720)' }, L.far)
  svg('rect', { x: -200, y: -60, width: 400, height: 120, rx: 12, fill: '#10141f', stroke: '#0e1618', 'stroke-width': 8 }, e)
  mono(e, 'ATTENTE : 4 H', { x: 0, y: 18, 'font-size': 50, fill: '#ffd166' })
  // Les rangées de patients qui attendent.
  const cols = ['#7b8ba3', '#8c7b9e', '#6f9a8c', '#a3897b', '#7d8fa8']
  for (let r = 0; r < 2; r++) for (let k = 0; k < 9; k++) {
    const x = -60 + k * 150 + r * 70
    const y = 1060 + r * 90
    svg('rect', { x: x - 60, y: y + 20, width: 120, height: 70, rx: 10, fill: '#3d6db0', opacity: 0.8 }, L.far)
    patient(L.far, x, y, 0.62, cols[(k + r * 2) % cols.length])
  }
}

// Le comptoir d'accueil (Laetitia) et le brancard de la fillette.
function premierPlan(L) {
  const g = svg('g', {}, L.front)
  const ink = { stroke: '#0a0e18', 'stroke-width': 8 }
  svg('rect', { x: 500, y: COMPTOIR, width: 900, height: 50, rx: 14, fill: '#9aa6b8', ...ink }, g)
  svg('rect', { x: 500, y: COMPTOIR + 50, width: 900, height: 900, fill: 'url(#comptoir)', ...ink }, g)
  svg('rect', { x: 560, y: COMPTOIR + 130, width: 380, height: 70, rx: 10, fill: '#3aa7a3' }, g)
  txt(g, 'ACCUEIL · TRI', { x: 750, y: COMPTOIR + 180, 'font-size': 42, fill: '#fff' })
  // Le brancard.
  svg('rect', { x: 30, y: 1300, width: 520, height: 80, rx: 30, fill: 'url(#drap)', ...ink }, g)
  svg('rect', { x: 30, y: 1380, width: 520, height: 26, fill: '#6b778d', ...ink }, g)
  for (const x of [80, 500]) svg('rect', { x: x - 10, y: 1406, width: 20, height: 600, fill: 'url(#metal)' }, g)
  svg('path', { d: 'M 30 1290 L 550 1290', stroke: '#c3ccd8', 'stroke-width': 14, 'stroke-linecap': 'round' }, g)
  return g
}

const ACCUEIL = scene('accueil', (L) => {
  bg(L, '#c6dad5')
  urgencesFond(L)
  const fille = makePerson(L.actor, FI)
  const laetitia = makePerson(L.actor, LA)
  // Le poignet de la fillette, levé, avec le bracelet rouge.
  const poignet = svg('g', { opacity: 0 }, L.actor)
  svg('path', { d: `M ${FI_X + 70} ${FI_Y + 150} L ${FI_X + 190} ${FI_Y - 60}`, stroke: FI.robe, 'stroke-width': 64, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, poignet)
  svg('circle', { cx: FI_X + 200, cy: FI_Y - 84, r: 40, fill: FI.skin, stroke: '#0a0e18', 'stroke-width': 7 }, poignet)
  bracelet(poignet, FI_X + 180, FI_Y - 30, 0.9)
  premierPlan(L)
  return { fille, laetitia, poignet }
})

// -------------------- 2 · la preuve : l'écran de tri

const ECRAN = scene('ecran', (L, sec, G) => {
  bg(L, '#c6dad5')
  urgencesFond(L)
  const fille = makePerson(L.actor, FI)
  const laetitia = makePerson(L.actor, LA)
  const poignet = svg('g', { opacity: 0 }, L.actor)
  premierPlan(L)
  const duo = svg('g', {}, G)
  const ink = { stroke: '#10121a', 'stroke-width': 9 }
  svg('rect', { x: -60, y: 300, width: 120, height: 140, fill: '#2b3448', ...ink }, duo)
  svg('rect', { x: -200, y: 420, width: 400, height: 40, rx: 14, fill: '#2b3448', ...ink }, duo)
  svg('rect', { x: -400, y: -330, width: 800, height: 640, rx: 34, fill: '#1c1f26', ...ink }, duo)
  svg('rect', { x: -366, y: -296, width: 732, height: 572, rx: 14, fill: '#14213d' }, duo)
  svg('rect', { x: -366, y: -296, width: 732, height: 90, rx: 14, fill: '#3aa7a3' }, duo)
  mono(duo, 'TRI · ACCUEIL URGENCES', { x: 0, y: -236, 'font-size': 38, fill: '#fff' })
  mono(duo, 'PATIENTE N° 41 · 6 ANS', { x: 0, y: -140, 'font-size': 36, fill: '#9fb4d8' })
  mono(duo, 'NIVEAU :', { x: 0, y: -60, 'font-size': 40, fill: '#fff' })
  const vert = svg('g', { opacity: 0 }, duo)
  svg('rect', { x: -300, y: -20, width: 600, height: 130, rx: 16, fill: '#2f9f6a' }, vert)
  mono(vert, 'VERT · PEUT ATTENDRE', { x: 0, y: 62, 'font-size': 44, fill: '#fff' })
  const rouge = svg('g', { opacity: 0 }, duo)
  svg('rect', { x: -300, y: -20, width: 600, height: 130, rx: 16, fill: '#e5484d' }, rouge)
  mono(rouge, 'ROUGE · URGENCE VITALE', { x: 0, y: 62, 'font-size': 42, fill: '#fff' })
  const curseur = svg('path', { d: 'M 0 0 L 0 60 L 16 46 L 28 72 L 40 66 L 28 40 L 48 40 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 5 }, duo)
  const sans = svg('g', { opacity: 0 }, duo)
  mono(sans, 'VALIDATION MÉDECIN : —', { x: 0, y: 200, 'font-size': 36, fill: '#ff6b6b' })
  return { fille, laetitia, poignet, duo, vert, rouge, curseur, sans }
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
  const laetitia = makePerson(photo, LA_BOX)
  const rows = [
    ['LAETITIA', 76, '#1d2a5c'],
    ['44 ANS', 56, '#1d2a5c'],
    ['INFIRMIÈRE AUX URGENCES', 42, '#1d2a5c'],
    ['16 ANS · 0 INCIDENT', 46, '#1d2a5c'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -374, y: 396, width: 748, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'FAUX EN ÉCRITURE', { x: 0, y: 444, 'font-size': 32, fill: '#e5484d' })
  txt(charge, 'ELLE RISQUE 3 ANS', { x: 0, y: 500, 'font-size': 44, fill: '#10121a' })
  return { card, laetitia, rows, charge }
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

  // Un téléphone d'encart, de face.
  const phone = (g, x, y, r = 0, s = 1) => {
    const t = svg('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${s})` }, g)
    svg('rect', { x: -170, y: -280, width: 340, height: 560, rx: 44, fill: '#10121a', ...ink(6) }, t)
    svg('rect', { x: -146, y: -244, width: 292, height: 480, rx: 16, fill: 'url(#ecran)' }, t)
    return t
  }
  const polaroid = (g, x, y, r, label) => {
    const p = svg('g', { transform: `translate(${x} ${y}) rotate(${r})` }, g)
    svg('rect', { x: -130, y: -170, width: 260, height: 300, rx: 10, fill: '#fbf8f0', ...ink(7) }, p)
    svg('rect', { x: -110, y: -150, width: 220, height: 190, fill: '#c9d6e8' }, p)
    silhouette(p, 0, 20, 0.8, '#4a5a72')
    txt(p, label, { x: 0, y: 100, 'font-size': 32, fill: '#10121a' })
    return p
  }
  // Un tracé de moniteur (électrocardiogramme), en polyligne.
  const trace = (g, x0, y0, w, beats, amp, color) => {
    const P = []
    for (let k = 0; k <= 120; k++) {
      const u = k / 120
      const ph = (u * beats) % 1
      const y = ph > 0.42 && ph < 0.46 ? -amp : ph > 0.46 && ph < 0.5 ? amp * 0.4 : ph > 0.6 && ph < 0.7 ? -amp * 0.15 : 0
      P.push([x0 + u * w, y0 + y])
    }
    return svg('polyline', { points: pts(P), fill: 'none', stroke: color, 'stroke-width': 7, 'stroke-linejoin': 'round' }, g)
  }

  // 04 · M. Garnier : 40 personnes doublées, 4 heures d'attente.
  const garnier = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    g.quarante = svg('g', {}, g)
    txt(g.quarante, '40', { x: 170, y: -110, 'font-size': 150, fill: '#ffd166' })
    txt(g.quarante, 'DOUBLÉS', { x: 170, y: -52, 'font-size': 34, fill: '#fff' })
    g.photo = polaroid(g, -160, -10, -5, 'M. GARNIER')
    g.photo.setAttribute('opacity', 0)
    g.h = horloge(g, 170, 150, 100)
    g.h.setAttribute('opacity', 0)
  })

  // 05 · l'oxymètre de l'accueil : l'oxygène tombe à 89 %.
  const oxygene = prop((g) => {
    panel(g, '#5e9bf0', '#0e1626')
    svg('rect', { x: -280, y: -240, width: 560, height: 420, rx: 20, fill: '#05080f', ...ink(7) }, g)
    trace(g, -260, -120, 520, 5, 70, '#7be0a0')
    mono(g, 'OXYGÈNE', { x: -130, y: 20, 'font-size': 40, fill: '#9fb4d8' })
    g.n = txt(g, '98 %', { x: 120, y: 120, 'font-size': 130, fill: '#7be0a0' })
    g.alarme = svg('rect', { x: -280, y: -240, width: 560, height: 420, rx: 20, fill: 'none', stroke: '#e5484d', 'stroke-width': 14, opacity: 0 }, g)
  })

  // 06 · 22 h 10 : l'électrocardiogramme qui s'emballe, le cœur.
  const infarctus = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    svg('rect', { x: -280, y: -240, width: 560, height: 260, rx: 20, fill: '#05080f', ...ink(7) }, g)
    trace(g, -260, -100, 520, 9, 90, '#ff6b6b')
    mono(g, '22:10', { x: 180, y: -190, 'font-size': 44, fill: '#ffd166' })
    g.coeur = svg('g', { transform: 'translate(0 160)', opacity: 0 }, g)
    svg('path', { d: 'M 0 90 C -150 -10 -110 -120 -40 -120 C -10 -120 0 -95 0 -80 C 0 -95 10 -120 40 -120 C 110 -120 150 -10 0 90 Z', fill: '#e5484d', ...ink(8) }, g.coeur)
    svg('path', { d: 'M 6 -90 L -18 -40 L 14 -10 L -10 40', fill: 'none', stroke: '#1a1418', 'stroke-width': 10, 'stroke-linejoin': 'round' }, g.coeur)
  })

  // 07 · le rapport du médecin : crise d'asthme grave.
  const rapport = prop((g) => {
    panel(g, '#ffd166', '#1a1408')
    const p = papier(g, -40, 0, 460, 520, -3)
    mono(p, 'RAPPORT MÉDICAL', { x: 0, y: -200, 'font-size': 36, fill: '#1d2a5c' })
    svg('path', { d: 'M -190 -175 L 190 -175', stroke: '#1d2a5c', 'stroke-width': 5 }, p)
    for (let k = 0; k < 4; k++) svg('rect', { x: -180, y: -140 + k * 36, width: 340 - k * 50, height: 14, rx: 7, fill: '#c3ccd8' }, p)
    g.crise = svg('g', { opacity: 0 }, p)
    txt(g.crise, 'CRISE D’ASTHME', { x: 0, y: 40, 'font-size': 48, fill: '#b3232b' })
    txt(g.crise, 'GRAVE', { x: 0, y: 100, 'font-size': 60, fill: '#b3232b' })
    g.rea = svg('g', { transform: 'translate(200 200) rotate(6)', opacity: 0 }, g)
    svg('rect', { x: -130, y: -50, width: 260, height: 100, rx: 14, fill: '#e5484d', ...ink(6) }, g.rea)
    txt(g.rea, '+1 H : RÉA', { x: 0, y: 18, 'font-size': 46, fill: '#fff' })
  })

  // 08 · le couvreur qui ne remontera plus : le toit, l'échelle barrée.
  const couvreur = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    svg('path', { d: 'M -280 40 L 0 -200 L 280 40 Z', fill: '#b4553c', ...ink(8) }, g)
    for (let k = 0; k < 5; k++) svg('path', { d: `M ${-230 + k * 26} ${-2 - k * 22} L ${230 - k * 26} ${-2 - k * 22}`, stroke: '#8a3c28', 'stroke-width': 6 }, g)
    svg('rect', { x: -240, y: 40, width: 480, height: 200, fill: '#e9e3d2', ...ink(8) }, g)
    const e = svg('g', { transform: 'translate(150 80) rotate(14)' }, g)
    for (const x of [-30, 30]) svg('rect', { x: x - 8, y: -220, width: 16, height: 320, fill: '#c99a66', ...ink(4) }, e)
    for (let k = 0; k < 6; k++) svg('rect', { x: -30, y: -200 + k * 52, width: 60, height: 12, fill: '#c99a66' }, e)
    txt(g, '30 ANS', { x: -110, y: 170, 'font-size': 64, fill: '#1d2a5c' })
    g.fini = svg('path', { d: 'M -230 -180 L 230 230 M 230 -180 L -230 230', stroke: '#e5484d', 'stroke-width': 26, 'stroke-linecap': 'round', opacity: 0 }, g)
  })

  // 09 · un médecin pour soixante patients.
  const soixante = prop((g) => {
    panel(g, '#2f9f6a', '#0c1a14')
    const doc = svg('g', { transform: 'translate(-200 0)' }, g)
    svg('circle', { cx: 0, cy: -60, r: 50, fill: '#fbf8f0', ...ink(6) }, doc)
    svg('path', { d: 'M -80 110 C -80 10 -50 -10 0 -10 C 50 -10 80 10 80 110 Z', fill: '#fbf8f0', ...ink(6) }, doc)
    svg('path', { d: 'M -20 0 Q -30 60 0 70 Q 30 60 20 0', fill: 'none', stroke: '#3aa7a3', 'stroke-width': 8 }, doc)
    txt(doc, '1', { x: 0, y: 200, 'font-size': 80, fill: '#7be0a0' })
    g.foule = Array.from({ length: 60 }, (_, k) => {
      const c = svg('circle', { cx: -40 + (k % 8) * 44, cy: -220 + Math.floor(k / 8) * 50, r: 16, fill: ['#e5484d', '#ffd166', '#5e9bf0', '#f08a5d'][k % 4], opacity: 0 }, g)
      return c
    })
    g.n = svg('g', { opacity: 0 }, g)
    txt(g.n, '60', { x: 120, y: 230, 'font-size': 80, fill: '#ffd166' })
  })

  // 10 · le protocole : appeler le médecin, une minute.
  const regle = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    const p = papier(g, -150, -20, 300, 400, -4)
    mono(p, 'PROTOCOLE', { x: 0, y: -150, 'font-size': 34, fill: '#1d2a5c' })
    mono(p, 'DOUTE =', { x: 0, y: -60, 'font-size': 38, fill: '#10121a' })
    mono(p, 'APPEL', { x: 0, y: -10, 'font-size': 38, fill: '#10121a' })
    mono(p, 'MÉDECIN', { x: 0, y: 40, 'font-size': 38, fill: '#10121a' })
    g.h = horloge(g, 160, -40, 120)
    g.min = svg('g', { opacity: 0 }, g)
    txt(g.min, '1 MIN', { x: 160, y: 160, 'font-size': 70, fill: '#ffd166' })
  })

  // 11 · le relevé des appels : trois fois, pas de réponse.
  const trois = prop((g) => {
    panel(g, '#ffd166', '#1a1408')
    const t = phone(g, 0, 0, 0, 0.95)
    svg('rect', { x: -146, y: -244, width: 292, height: 70, rx: 16, fill: '#2b3448' }, t)
    txt(t, 'APPELS', { x: 0, y: -196, 'font-size': 34, fill: '#fff' })
    g.rows = ['22:31', '22:44', '22:58'].map((h, k) => {
      const r = svg('g', { transform: `translate(0 ${-110 + k * 110})`, opacity: 0 }, t)
      svg('rect', { x: -130, y: -44, width: 260, height: 88, rx: 12, fill: '#fbf8f0', stroke: '#e5484d', 'stroke-width': 4 }, r)
      mono(r, `MÉDECIN · ${h}`, { x: 0, y: -6, 'font-size': 24, fill: '#10121a' })
      mono(r, 'PAS DE RÉPONSE', { x: 0, y: 26, 'font-size': 22, fill: '#b3232b' })
      return r
    })
  })

  // 12 · les barreaux et la peine requise.
  const barreaux = prop((g) => {
    svg('rect', { x: -330, y: -250, width: 660, height: 500, rx: 16, fill: '#0b0f22', stroke: '#10121a', 'stroke-width': 9 }, g)
    for (let k = 0; k < 7; k++) svg('rect', { x: -288 + k * 92, y: -250, width: 26, height: 500, rx: 13, fill: 'url(#bar)', opacity: 0.85 }, g)
    g.peine = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -260, y: -110, width: 520, height: 220, rx: 18, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 9 }, g.peine)
    txt(g.peine, '1 AN', { x: 0, y: 20, 'font-size': 120, fill: '#fff' })
    txt(g.peine, 'AVEC SURSIS', { x: 0, y: 84, 'font-size': 40, fill: '#fff' })
  })

  // 13 · le choc des deux chiffres.
  const choc = prop((g) => {
    for (const [s, top, bots, fill] of [[-1, '1 AN', ['AVEC SURSIS'], '#e5484d'], [1, '6 ANS', ['RESPIRE, CE SOIR,', 'CHEZ ELLE'], '#ffd166']]) {
      const b = svg('g', { transform: `translate(${s * 250} 0) rotate(${s * 4})` }, g)
      svg('rect', { x: -200, y: -190, width: 400, height: 380, rx: 26, fill: '#0b0f22', stroke: fill, 'stroke-width': 10 }, b)
      txt(b, top, { x: 0, y: 20, 'font-size': 100, fill })
      bots.forEach((l, k) => txt(b, l, { x: 0, y: 100 + k * 40, 'font-size': 30, fill: '#fff' }))
    }
    svg('path', { d: 'M -20 -210 L 30 -60 L -24 -40 L 26 210 L -10 60 L 36 40 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 7 }, g)
  })

  return { setHeure, procBg, avoBg, hotBg, hotFill, proc, avo, garnier, oxygene, infarctus, rapport, couvreur, soixante, regle, trois, barreaux, choc }
})

// ------------------------------------------------- 5 · la sortie : le vote, l'abonnement

const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, LA_BOX)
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
const T_BRA = Wd('01', 'bracelet')
const T_PET = Wd('01', 'petite')
const T_QUA = Wd('01', 'quarante')
fs(tag('AUX URGENCES', 'pill', { t0: 0, t1: T_BRA - 0.1, y: 250, rot: -2 }), 66)
fs(tag('UN BRACELET ROUGE', 'pill yellow', { t0: T_BRA - 0.06, t1: T_PET - 0.1, y: 250, rot: -2 }), 60)
fs(tag('À UNE FILLE DE 6 ANS', 'slam white', { t0: T_PET - 0.06, t1: T_QUA - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 56)
fs(tag('DEVANT 40 PERSONNES', 'stamp', { t0: T_QUA - 0.05, t1: SEC.accueil.t1, y: 246, rot: -5, from: 2.6, dur: 0.2 }), 58)

// --- La preuve : l'écran de tri.
const T_VERT = Wd('02', 'vert')
const T_CHG = Wd('02', 'change')
const T_SANS = Wd('02', 'sans')
fs(tag('L’ORDINATEUR : VERT', 'pill', { t0: S('02') + 0.02, t1: T_CHG - 0.1, y: 250, rot: -2 }), 60)
fs(tag('CHANGÉ À LA MAIN', 'stamp', { t0: T_CHG - 0.06, t1: T_SANS - 0.1, y: 252, rot: -6, from: 2.8, dur: 0.2 }), 60)
fs(tag('SANS L’ACCORD D’UN MÉDECIN', 'slam white', { t0: T_SANS - 0.06, t1: SEC.ecran.t1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 46)

// --- La fiche.
fs(tag('JUGÉE', 'stamp', { t0: Wd('03', 'jugee') - 0.05, t1: SEC.fiche.t1, x: 790, y: 516, rot: -12, from: 2.8, dur: 0.2 }), 96)

// --- Le duel. Trois cartons par réplique au plus : le premier dit le sujet,
// le dernier, en tampon, le fait qui frappe.
const duel = (id, list) => list.forEach(([word, s, cls, px], k) => {
  const t0 = word ? Wd(id, ...[].concat(word)) - 0.06 : S(id) + 0.05
  const next = list[k + 1]
  const t1 = next ? Wd(id, ...[].concat(next[0])) - 0.1 : E(id) + 0.1
  const o = { pill: { y: 250, rot: -2 }, 'slam white': { y: 254, rot: -3, from: 2.4, dur: 0.2 }, stamp: { y: 252, rot: -5, from: 2.6, dur: 0.2 } }[cls]
  fs(tag(s, cls, { t0, t1, ...o }), px)
})
duel('04', [[null, '40 PERSONNES DOUBLÉES', 'pill', 58], ['monsieur', 'M. GARNIER, 52 ANS, MAL AU BRAS', 'slam white', 42], ['attendait', 'IL ATTENDAIT DEPUIS 4 H', 'stamp', 52]])
duel('05', [[null, 'QUATRE HEURES ?', 'pill', 66], ['respirait', 'ELLE RESPIRAIT DE PLUS EN PLUS MAL', 'slam white', 38], ['oxygene', 'OXYGÈNE : 89 %', 'stamp', 66]])
duel('06', [[null, 'À 22 H 10', 'pill', 70], ['effondre', 'IL S’EFFONDRE EN SALLE D’ATTENTE', 'slam white', 40], ['seul', 'LE SEUL MÉDECIN : AVEC LA PETITE', 'stamp', 40]])
duel('07', [[null, 'LE RAPPORT DU MÉDECIN', 'pill', 56], ['crise', 'CRISE D’ASTHME GRAVE', 'slam white', 56], ['une', 'UNE HEURE DE PLUS : RÉANIMATION', 'stamp', 42]])
duel('08', [[null, 'M. GARNIER A SURVÉCU', 'pill', 58], ['mais', 'LE CŒUR ABÎMÉ POUR TOUJOURS', 'slam white', 46], ['couvreur', 'COUVREUR : C’EST FINI', 'stamp', 56]])
duel('09', [[null, 'C’EST SA FAUTE ?', 'pill', 66], ['soir', '1 MÉDECIN POUR 60 PATIENTS', 'slam white', 48], ['planning', 'CE N’EST PAS SON PLANNING', 'stamp', 50]])
duel('10', [[null, 'ELLE DEVAIT APPELER LE MÉDECIN', 'pill', 44], ['une', 'UNE MINUTE AU TÉLÉPHONE', 'stamp', 52]])
duel('11', [[null, 'UNE MINUTE ?', 'pill', 70], ['appele', 'ELLE L’A APPELÉ 3 FOIS', 'slam white', 56], ['releve', 'LE RELEVÉ DES APPELS LE PROUVE', 'stamp', 42]])
fs(tag('UNE COULEUR CHANGÉE · UN HOMME QUI PAIE', 'pill', { t0: S('12') + 0.05, t1: E('12') + 0.1, y: 250, rot: -2 }), 36)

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

const T_FREEZE = T_CHG + 0.3
const IMPACTS = [
  [0.05, 8],
  [T_BRA - 0.06, 12],
  [T_QUA - 0.05, 16],
  [T_FREEZE, 14],
  [T_SANS - 0.06, 12],
  [Wd('03', 'jugee') - 0.05, 16],
  [Wd('04', 'attendait') - 0.06, 12],
  [Wd('05', 'oxygene') - 0.06, 14],
  [Wd('06', 'seul') - 0.06, 14],
  [Wd('07', 'une') - 0.06, 12],
  [Wd('08', 'couvreur') - 0.06, 14],
  [Wd('09', 'planning') - 0.06, 12],
  [Wd('10', 'une') - 0.06, 12],
  [Wd('11', 'releve') - 0.06, 12],
  [Wd('12', 'requiers') - 0.06, 14],
  [Wd('13', 'respire') - 0.06, 16],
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

// Laetitia et la fillette à l'accueil. Partagé par les deux premières
// scènes, pour que le tableau reste le même.
function poseAccueil(s, t) {
  s.fille.update(t, {
    x: FI_X, y: FI_Y, scale: FI_S, brows: 'sad',
    look: [0.5, -0.1], armR: [0.1, 0.5], armL: [0.1, 0.5],
    seed: 3.1, headTilt: 0.08, headNod: 0.05 * Math.sin(t * 2.6), breathe: 2.6,
  })
  s.laetitia.update(t, {
    x: LA_X, y: LA_Y, scale: LA_S, brows: t > T_BRA ? 'determined' : 'sad',
    look: [-0.6, 0.1], armR: [0.12, 0.55], armL: [0.12, 0.55],
    seed: 1.2, headTilt: -0.06, headNod: 0.02 * Math.sin(t * 1.3), breathe: 1.2,
  })
  s.poignet.setAttribute('opacity', Math.min(1, popS(t, T_BRA - 0.1, Infinity, 0.3)).toFixed(3))
}

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  for (const s of scenes) s.g.setAttribute('display', t >= s.t0 && t < s.t1 ? 'inline' : 'none')
  const cur = scenes.find((s) => t >= s.t0 && t < s.t1) ?? scenes.at(-1)
  freeze.setAttribute('display', 'none')

  if (cur === ACCUEIL) {
    // Un seul plan tenu : la caméra part serrée sur Laetitia et la fillette,
    // puis recule jusqu'à découvrir la salle d'attente pleine.
    const pull = prog(t, 0.4, 4.2, ease.io3)
    cam(ACCUEIL, t, {
      zoom: lerp(1.45, 1.04, pull),
      cx: lerp(530, 540, pull),
      cy: lerp(880, 990, pull),
      push: 0.006,
      hand: 1.5,
      rot: lerp(0.8, 0, pull),
    })
    poseAccueil(ACCUEIL, t)
  }

  if (cur === ECRAN) {
    // L'écran de tri, plein cadre : VERT, puis le clic qui passe en ROUGE.
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.35
    const tt = frozen ? T_FREEZE : t
    cam(ECRAN, tt, { zoom: 1.04, cx: 540, cy: 990, push: 0.004, hand: 2 })
    const inn = Math.min(1, popS(tt, S('02') - 0.05, Infinity, 0.3))
    const out = prog(tt, E('02') - 0.3, 0.3, ease.in3)
    show(ECRAN.duo, inn > 0.01)
    if (inn > 0.01) place(ECRAN.duo, 540, lerp(2120, 940, inn) - 1100 * out + 8 * Math.sin(tt * 2.0), inn * 1.0, -1.5 + 1.2 * Math.sin(tt * 1.5))
    const red = tt >= T_CHG
    ECRAN.vert.setAttribute('opacity', red ? 0 : Math.min(1, popS(tt, T_VERT - 0.1, Infinity, 0.2)).toFixed(3))
    ECRAN.rouge.setAttribute('opacity', red ? 1 : 0)
    const m = prog(tt, T_CHG - 0.9, 0.8, ease.io3)
    const click = tt >= T_CHG - 0.08 && tt < T_CHG + 0.08 ? 0.85 : 1
    ECRAN.curseur.setAttribute('transform', `translate(${lerp(320, 120, m).toFixed(1)} ${lerp(260, 50, m).toFixed(1)}) scale(${click})`)
    ECRAN.sans.setAttribute('opacity', Math.min(1, popS(tt, T_SANS - 0.1, Infinity, 0.2)).toFixed(3))
    poseAccueil(ECRAN, tt)
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.laetitia.update(t, { x: 0, y: -120, scale: 0.62, brows: 'sad', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['laetitia', 'quarante', 'infirmiere', 'seize']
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
      brows: isProc ? (['08', '10', '12'].includes(id) ? 'angry' : 'determined') : ['09', '11', '13'].includes(id) ? 'determined' : ['05', '07'].includes(id) ? 'sad' : 'neutral',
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
    if (prop(TRIB.garnier, id === '04', S('04') - 0.1, E('04') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.garnier.photo.setAttribute('opacity', pop1(Wd('04', 'monsieur')))
      TRIB.garnier.h.setAttribute('opacity', pop1(Wd('04', 'attendait')))
      const u = prog(t, Wd('04', 'attendait') - 0.1, 1.0, ease.io3)
      TRIB.setHeure(TRIB.garnier.h, 18 + 4 * u, 18)
    }
    if (prop(TRIB.oxygene, id === '05', S('05') - 0.1, E('05') + 0.05, 540, 600, 0.68) > 0) {
      const u = prog(t, Wd('05', 'tombe') - 0.1, 0.9, ease.io3)
      const v = Math.round(98 - 9 * u)
      TRIB.oxygene.n.textContent = `${v} %`
      TRIB.oxygene.n.setAttribute('fill', v <= 92 ? '#ff6b6b' : '#7be0a0')
      TRIB.oxygene.alarme.setAttribute('opacity', u > 0.5 ? (0.5 + 0.5 * Math.sign(Math.sin(t * 14))).toFixed(2) : 0)
    }
    if (prop(TRIB.infarctus, id === '06', S('06') - 0.1, E('06') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.infarctus.coeur.setAttribute('opacity', pop1(Wd('06', 'infarctus')))
    }
    if (prop(TRIB.rapport, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.rapport.crise.setAttribute('opacity', pop1(Wd('07', 'crise')))
      TRIB.rapport.rea.setAttribute('opacity', pop1(Wd('07', 'reanimation')))
    }
    if (prop(TRIB.couvreur, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.couvreur.fini.setAttribute('opacity', pop1(Wd('08', 'jamais')))
    }
    if (prop(TRIB.soixante, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 600, 0.68) > 0) {
      const t0 = Wd('09', 'soixante') - 0.3
      TRIB.soixante.foule.forEach((c, k) => c.setAttribute('opacity', clamp((t - t0 - k * 0.012) / 0.08).toFixed(3)))
      TRIB.soixante.n.setAttribute('opacity', pop1(Wd('09', 'soixante')))
    }
    if (prop(TRIB.regle, id === '10', S('10') - 0.1, E('10') + 0.05, 540, 600, 0.68) > 0) {
      const u = prog(t, Wd('10', 'minute') - 0.1, 0.6, ease.io3)
      TRIB.setHeure(TRIB.regle.h, 0.001 + (12 * 1 * u) / 60, 0)
      TRIB.regle.min.setAttribute('opacity', pop1(Wd('10', 'minute')))
    }
    if (prop(TRIB.trois, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 600, 0.68) > 0) {
      const t0 = Wd('11', 'trois') - 0.1
      TRIB.trois.rows.forEach((r, k) => r.setAttribute('opacity', clamp((t - t0 - k * 0.25) / 0.15).toFixed(3)))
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
  updateGrain(t, cur === ECRAN ? 14 : cur === ACCUEIL ? 12 : 13)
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
