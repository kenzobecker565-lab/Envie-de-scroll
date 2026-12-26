/**
 * ============================================================================
 *  « Affaire Classée ? » — La veilleuse (≈ 68 s, 1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  1. L'ouverture : le parking souterrain de la résidence, à 2 h 10. Un seul
 *     tableau, tenu, et c'est la caméra qui le traverse : elle part serrée sur
 *     Agnès qui tape le code du local technique, les quatre pastilles
 *     s'allument, un trait de lumière chaude s'ouvre — puis elle balaie vers la
 *     droite, jusqu'à la vitre embuée d'une voiture où Sabrina et Nino dorment.
 *     Cartons : 02 H 10 → LOCAL TECHNIQUE · CHAUFFÉ → UN BÉBÉ DE 8 MOIS.
 *  2. La preuve : le registre de ronde plein cadre. Les lignes s'inscrivent une
 *     à une, la mention « VÉRIFIÉ, VIDE » se surligne huit fois, et le tampon
 *     tombe : 212 FOIS LA MÊME LIGNE.
 *  3. Sa fiche : AGNÈS, 52 ans, veilleuse de nuit depuis 11 ans, 0 incident,
 *     tampon rouge « JUGÉE », la peine encourue (cinq ans).
 *  4. Le procès : un encart par réplique (la résidence et son poste unique, le
 *     carnet de soins de Nino, l'appel du 14 février, les signalements, le plan
 *     du local, le calendrier des neuf mois d'attente, les 212 signatures, le
 *     constat du syndic, les barreaux, le choc des deux chiffres).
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
grad('mur', [[0, '#33405a'], [0.5, '#27324a'], [1, '#1b2436']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('murDeep', [[0, '#0a0f1c'], [1, '#141c2c']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('dalle', [[0, '#3b4659'], [1, '#1a2130']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('neon', [[0, '#dfeaff', 0.5], [0.45, '#b9ccf0', 0.2], [1, '#b9ccf0', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('chaud', [[0, '#ffd79a', 0.95], [1, '#ff9f43', 0.3]], { x1: 0, y1: 0, x2: 1, y2: 0 })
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

// ------------------------------------------- 1 · le parking souterrain, à 2 h 10
//
// Un seul tableau, tenu, et c'est la caméra qui le traverse : elle part serrée
// sur Agnès devant le clavier du local technique, puis balaie vers la droite
// jusqu'à la voiture où dorment Sabrina et Nino. Repères de `makePerson` :
// haut du crâne −336, bas du buste +340. D'où la formule : pour qu'un élément
// du décor recadre quelqu'un à la taille, y = (haut de l'élément) − 340 × échelle.
// Ici c'est la ligne des voitures garées, dessinée APRÈS les personnages.

const SOL = 1080 // la jonction mur / sol
const TOITS = 1240 // la ligne des toits de voitures, au premier plan

// Le mur du fond, le plafond et le sol.
function parkingFond(L) {
  svg('rect', { x: -600, y: -400, width: 3600, height: 2600, fill: 'url(#murDeep)' }, L.far)
  // Le plafond : dalle, poutres, gaines.
  svg('rect', { x: -600, y: -400, width: 3600, height: 760, fill: '#1b2232' }, L.far)
  for (let x = -400; x < 2600; x += 420) {
    svg('rect', { x, y: 180, width: 54, height: 180, fill: '#141a28' }, L.far)
  }
  svg('rect', { x: -600, y: 300, width: 3600, height: 26, fill: '#121826' }, L.far)
  for (const y of [120, 236]) svg('rect', { x: -600, y, width: 3600, height: 18, rx: 9, fill: '#232c40' }, L.far)
  // Le mur.
  svg('rect', { x: -600, y: 326, width: 3600, height: SOL - 326, fill: 'url(#mur)' }, L.far)
  // Le bandeau peint en bas de mur, et les traces d'humidité.
  svg('rect', { x: -600, y: SOL - 150, width: 3600, height: 150, fill: '#2a3448' }, L.far)
  const rw = rng(23)
  for (let i = 0; i < 60; i++) {
    svg('ellipse', { cx: -400 + rw() * 2800, cy: 420 + rw() * 560, rx: 20 + rw() * 70, ry: 10 + rw() * 30, fill: '#1d2536', opacity: 0.4 }, L.far)
  }
  // Le sol et ses places marquées.
  svg('rect', { x: -600, y: SOL, width: 3600, height: 1400, fill: 'url(#dalle)' }, L.far)
  for (let x = -400; x < 2800; x += 390) {
    svg('path', { d: `M ${x} ${SOL + 40} L ${x - 90} ${SOL + 620}`, stroke: '#60708c', 'stroke-width': 10, opacity: 0.45 }, L.far)
  }
  return null
}

// Un pilier carré, numéroté, qui donne la profondeur.
function pilier(parent, x, label) {
  const g = svg('g', {}, parent)
  svg('rect', { x: x - 96, y: 300, width: 192, height: SOL - 240, fill: '#333e55', stroke: '#0c121e', 'stroke-width': 7 }, g)
  svg('rect', { x: x - 96, y: 300, width: 56, height: SOL - 240, fill: '#3d4a64' }, g)
  svg('rect', { x: x - 96, y: SOL - 330, width: 192, height: 86, fill: '#e4b53a' }, g)
  svg('rect', { x: x - 96, y: SOL - 330, width: 192, height: 14, fill: '#0c121e', opacity: 0.35 }, g)
  txt(g, label, { x, y: SOL - 268, 'font-size': 56, fill: '#1a1407', 'font-weight': 800 })
  return g
}

// La porte du local technique : tôle, panneau d'interdiction, clavier à code.
function localDoor(parent) {
  const g = svg('g', {}, parent)
  const ink = { stroke: '#0c121e', 'stroke-width': 7 }
  // L'embrasure, et la lumière chaude qui sort quand elle s'entrouvre.
  const glow = svg('rect', { x: 186, y: 548, width: 0, height: 532, fill: 'url(#chaud)', opacity: 0 }, g)
  svg('rect', { x: 180, y: 540, width: 372, height: 540, rx: 6, fill: '#161d2c', ...ink }, g)
  const leaf = svg('g', {}, g)
  svg('rect', { x: 192, y: 552, width: 348, height: 520, rx: 4, fill: '#46536e', ...ink }, leaf)
  for (let i = 0; i < 5; i++) svg('rect', { x: 206, y: 574 + i * 100, width: 320, height: 8, rx: 4, fill: '#374257' }, leaf)
  svg('rect', { x: 236, y: 596, width: 260, height: 104, rx: 6, fill: '#f0d64f', ...ink }, leaf)
  txt(leaf, 'LOCAL TECHNIQUE', { x: 366, y: 634, 'font-size': 29, fill: '#1a1407', 'font-weight': 800 })
  txt(leaf, 'ACCÈS INTERDIT', { x: 366, y: 676, 'font-size': 27, fill: '#1a1407', 'font-weight': 800 })
  svg('circle', { cx: 506, cy: 836, r: 15, fill: '#9aa7c4', ...ink }, leaf)
  // Le clavier à code, sur le mur à droite de la porte.
  const pad = svg('g', {}, g)
  svg('rect', { x: 592, y: 700, width: 150, height: 232, rx: 14, fill: '#2b3447', ...ink }, pad)
  svg('rect', { x: 608, y: 716, width: 118, height: 44, rx: 7, fill: '#17351f', stroke: '#0c121e', 'stroke-width': 5 }, pad)
  const keys = []
  for (let i = 0; i < 12; i++) {
    const kx = 626 + (i % 3) * 42
    const ky = 790 + Math.floor(i / 3) * 34
    keys.push(svg('rect', { x: kx - 17, y: ky - 13, width: 34, height: 26, rx: 5, fill: '#4d5a76', stroke: '#0c121e', 'stroke-width': 4 }, pad))
  }
  const dots = Array.from({ length: 4 }, (_, i) =>
    svg('circle', { cx: 640 + i * 28, cy: 738, r: 8, fill: '#6cf08a', opacity: 0 }, pad))
  return { g, leaf, glow, keys, dots }
}

// Une voiture garée, vue de trois quarts arrière : c'est elle qui recadre.
function voiture(parent, x, { teinte = '#3a4357', vitre = false } = {}) {
  const g = svg('g', {}, parent)
  const ink = { stroke: '#0a0e18', 'stroke-width': 8 }
  // Le pavillon, puis le corps qui descend hors cadre.
  svg('path', {
    d: `M ${x - 250} ${TOITS + 118} C ${x - 238} ${TOITS + 12} ${x - 170} ${TOITS - 4} ${x - 54} ${TOITS - 6}
        C ${x + 96} ${TOITS - 8} ${x + 196} ${TOITS + 16} ${x + 248} ${TOITS + 120} L ${x + 300} ${TOITS + 700} L ${x - 300} ${TOITS + 700} Z`,
    fill: teinte, ...ink,
  }, g)
  // La lunette arrière, sombre.
  svg('path', {
    d: `M ${x - 196} ${TOITS + 112} C ${x - 186} ${TOITS + 34} ${x - 136} ${TOITS + 24} ${x - 48} ${TOITS + 22}
        C ${x + 74} ${TOITS + 20} ${x + 150} ${TOITS + 40} ${x + 192} ${TOITS + 114} Z`,
    fill: vitre ? '#5d6a86' : '#1b2334', stroke: '#0a0e18', 'stroke-width': 6,
  }, g)
  svg('rect', { x: x - 262, y: TOITS + 230, width: 524, height: 16, rx: 8, fill: '#0f1726', opacity: 0.6 }, g)
  return g
}

const AGNES_S = 0.72
const SABRINA_S = 0.44
const NINO_S = 0.27
// Debout derrière la ligne des voitures : le bas du buste posé sur les toits.
const AGNES_Y = TOITS - 340 * AGNES_S
const AGNES_X = 392
// Dans la voiture, recadrées par le bas de la vitre latérale.
const VITRE_Y = 1316
const SABRINA_Y = VITRE_Y - 340 * SABRINA_S
const SABRINA_X = 1452
const NINO_Y = VITRE_Y - 340 * NINO_S
const NINO_X = 1596

const AGNES = { robe: '#2c4a44', jabot: false, collar: '#d8cdb4', hair: 'short', hairColor: '#6b6258', female: true, skin: '#e9c49c', iris: '#3a4a3c' }
const AGNES_BOX = { robe: '#6b7280', jabot: false, collar: '#e5e7eb', hair: 'short', hairColor: '#6b6258', female: true, skin: '#e9c49c', iris: '#3a4a3c' }
const SABRINA = { robe: '#7a3f52', jabot: false, hair: 'bun', hairColor: '#2a1c14', female: true, skin: '#c9966b', iris: '#2b1d12' }
const NINO = { robe: '#d8b84a', jabot: false, hair: 'short', hairColor: '#3a2a1c', skin: '#edc9a4', iris: '#2b1d12' }

// Le décor complet, partagé par les deux premières scènes.
function parking(L) {
  parkingFond(L)
  const piliers = [pilier(L.mid, 880, 'B2'), pilier(L.mid, 2000, 'B3')]
  const porte = localDoor(L.mid)
  // Les néons du plafond, et leur flaque de lumière.
  const neons = [-120, 760, 1640].map((x) => {
    const g = svg('g', {}, L.mid)
    svg('ellipse', { cx: x + 180, cy: 420, rx: 460, ry: 620, fill: 'url(#neon)' }, g)
    svg('rect', { x, y: 322, width: 360, height: 26, rx: 8, fill: '#dfeaff' }, g)
    return g
  })
  return { piliers, porte, neons }
}

const PARK = scene('parking', (L) => {
  bg(L, '#070a12')
  const D = parking(L)
  // Agnès, devant le clavier.
  const agnes = makePerson(L.actor, AGNES)
  // Le souffle dans le froid du sous-sol.
  const breaths = Array.from({ length: 4 }, (_, i) => ({
    el: svg('ellipse', { rx: 20, ry: 13, fill: '#cfdbee', opacity: 0 }, L.actor),
    ph: i * 0.9,
  }))
  // La mère et le bébé, dans la voiture.
  const sabrina = makePerson(L.actor, SABRINA)
  const nino = makePerson(L.actor, NINO)
  // La ligne des voitures : dessinée APRÈS les personnages, c'est elle qui les
  // recadre à la taille. La dernière est celle de Sabrina : sa vitre est claire.
  const cars = svg('g', {}, L.actor)
  voiture(cars, -40, { teinte: '#333c4e' })
  voiture(cars, 540, { teinte: '#3d4659' })
  voiture(cars, 1060, { teinte: '#2f3850' })
  const carS = voiture(cars, 1560, { teinte: '#49404f', vitre: true })
  // La buée sur la vitre, et la petite main qui s'y pose.
  const buee = svg('ellipse', { cx: 1520, cy: 1230, rx: 150, ry: 76, fill: '#cfdbee', opacity: 0.3 }, cars)
  const paume = svg('ellipse', { cx: 1606, cy: 1246, rx: 26, ry: 32, fill: '#0f1726', opacity: 0 }, cars)
  // Les poussières froides dans la lumière des néons.
  const r = rng(13)
  const motes = Array.from({ length: 40 }, () => ({
    el: svg('circle', { r: 2 + r() * 6, fill: '#dfeaff' }, L.fx),
    x: -100 + r() * 2100,
    y: r(),
    sp: 0.014 + r() * 0.04,
    ph: r() * 6,
    a: 0.08 + r() * 0.24,
  }))
  return { D, agnes, sabrina, nino, breaths, buee, paume, carS, motes }
})

// ------------------------------- 2 · la preuve : le registre de ronde, 212 fois

const REG = scene('registre', (L, sec, G) => {
  bg(L, '#070a12')
  const D = parking(L)
  // Agnès, restée à son poste derrière la ligne des voitures.
  const agnes = makePerson(L.actor, AGNES)
  const cars = svg('g', {}, L.actor)
  voiture(cars, -40, { teinte: '#333c4e' })
  voiture(cars, 540, { teinte: '#3d4659' })
  voiture(cars, 1060, { teinte: '#2f3850' })
  // Le registre : hors caméra, tenu plein cadre.
  const reg = svg('g', {}, G)
  const rg = svg('g', { transform: 'rotate(-2)' }, reg)
  // La double page et sa reliure.
  svg('rect', { x: -430, y: -470, width: 860, height: 940, rx: 10, fill: 'url(#paper)', stroke: '#10121a', 'stroke-width': 9 }, rg)
  svg('rect', { x: -14, y: -470, width: 28, height: 940, fill: '#d8d2c4' }, rg)
  for (let i = 0; i < 11; i++) svg('circle', { cx: 0, cy: -420 + i * 84, r: 11, fill: '#8e8778' }, rg)
  txt(rg, 'REGISTRE DE RONDE', { x: 0, y: -392, 'font-size': 46, fill: '#10121a', 'font-weight': 800 })
  txt(rg, 'RÉSIDENCE LES TILLEULS · BÂT. A-D', { x: 0, y: -340, 'font-size': 30, fill: '#6b7280' })
  svg('path', { d: 'M -390 -306 L 390 -306', stroke: '#b9b2a4', 'stroke-width': 6 }, rg)
  // Huit lignes identiques. Celle du milieu est surlignée.
  const rows = []
  const DATES = ['04/01', '05/01', '06/01', '07/01', '09/01', '10/01']
  DATES.forEach((d, i) => {
    const y = -232 + i * 88
    const row = svg('g', { opacity: 0 }, rg)
    svg('path', { d: `M -390 ${y + 30} L 390 ${y + 30}`, stroke: '#cfc8b8', 'stroke-width': 4 }, row)
    mono(row, d, { x: -322, y, 'font-size': 34, fill: '#2b3a52' })
    mono(row, '02:10', { x: -176, y, 'font-size': 34, fill: '#2b3a52' })
    mono(row, 'LOCAL TECH.', { x: 14, y, 'font-size': 32, fill: '#2b3a52' })
    rows.push(row)
  })
  // La mention portée huit fois, qu'on surligne ensuite.
  const marks = DATES.map((_, i) => {
    const y = -232 + i * 88
    const g = svg('g', { opacity: 0 }, rg)
    svg('rect', { x: 152, y: y - 36, width: 206, height: 50, rx: 7, fill: '#f6d64a', opacity: 0 }, g)
    mono(g, 'VÉRIFIÉ, VIDE', { x: 255, y, 'font-size': 30, fill: '#b3232b', 'font-weight': 800 })
    return g
  })
  // Le tampon : deux cent douze fois la même ligne.
  const tampon = svg('g', { opacity: 0, transform: 'translate(84 322) rotate(-11)' }, rg)
  svg('rect', { x: -186, y: -74, width: 372, height: 148, rx: 14, fill: 'none', stroke: '#b3232b', 'stroke-width': 11 }, tampon)
  txt(tampon, '212 FOIS', { x: 0, y: -4, 'font-size': 82, fill: '#b3232b', 'font-weight': 800 })
  txt(tampon, 'LA MÊME LIGNE', { x: 0, y: 46, 'font-size': 29, fill: '#b3232b', 'font-weight': 800 })
  return { D, agnes, reg, rows, marks, tampon }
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
  const agnes = makePerson(photo, AGNES_BOX)
  const rows = [
    ['AGNÈS', 76, '#1d2a5c'],
    ['52 ANS', 56, '#1d2a5c'],
    ['VEILLEUSE DE NUIT · 11 ANS', 42, '#1d2a5c'],
    ['0 INCIDENT', 52, '#12a150'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  // Le chef d'accusation et la peine encourue, au bas de la fiche.
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -374, y: 396, width: 748, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'ABUS DE CONFIANCE · MISE EN DANGER', { x: 0, y: 444, 'font-size': 33, fill: '#e5484d' })
  txt(charge, 'ELLE RISQUE 5 ANS', { x: 0, y: 500, 'font-size': 44, fill: '#10121a' })
  return { card, agnes, rows, charge }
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

  // 04 · la résidence en coupe : cent quatre-vingts logements, une seule veilleuse.
  const immeuble = prop((g) => {
    svg('rect', { x: -300, y: -330, width: 600, height: 660, rx: 14, fill: '#1b2436', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('path', { d: 'M -330 -330 L 0 -440 L 330 -330 Z', fill: '#2b3447', stroke: '#10121a', 'stroke-width': 9 }, g)
    // La cage centrale, en rouge.
    svg('rect', { x: -66, y: -330, width: 132, height: 660, fill: '#3a1216', stroke: '#e5484d', 'stroke-width': 7 }, g)
    for (let k = 0; k < 7; k++) svg('path', { d: `M -60 ${-280 + k * 94} L 60 ${-280 + k * 94}`, stroke: '#e5484d', 'stroke-width': 6, opacity: 0.6 }, g)
    txt(g, '1 VEILLEUSE', { x: 0, y: 372, 'font-size': 36, fill: '#e5484d' })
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
    mono(cl, '02:10', { x: 0, y: 64, 'font-size': 30, fill: '#6b7280' })
  })

  // 05 · les ordonnances de Nino, empilées et tamponnées.
  const mains = prop((g) => {
    g.sheets = []
    for (let k = 0; k < 7; k++) {
      const sh = svg('g', { transform: `translate(${-54 + k * 18} ${150 - k * 46}) rotate(${-7 + k * 2})`, opacity: 0 }, g)
      svg('rect', { x: -230, y: -150, width: 460, height: 300, rx: 10, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 8 }, sh)
      svg('rect', { x: -230, y: -150, width: 460, height: 54, rx: 10, fill: '#1d2a5c' }, sh)
      txt(sh, 'ORDONNANCE', { x: 0, y: -110, 'font-size': 32, fill: '#fff' })
      for (let i = 0; i < 4; i++) svg('rect', { x: -190, y: -70 + i * 38, width: 360 - (i % 2) * 110, height: 10, rx: 5, fill: '#aeb8c8' }, sh)
      if (k < 5) {
        const st = svg('g', { transform: 'translate(104 70) rotate(-10)' }, sh)
        svg('rect', { x: -96, y: -26, width: 192, height: 52, rx: 8, fill: 'none', stroke: '#e5484d', 'stroke-width': 6 }, st)
        txt(st, 'BRONCHIOLITE', { x: 0, y: 12, 'font-size': 22, fill: '#e5484d' })
      }
      g.sheets.push(sh)
    }
    g.total = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -250, y: 240, width: 500, height: 110, rx: 16, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 8 }, g.total)
    txt(g.total, '3 EN 6 SEMAINES', { x: 0, y: 316, 'font-size': 48, fill: '#fff' })
  })

  // 06 · le bouton d'appel de monsieur Lemoine, et les deux heures au sol.
  const appel = prop((g) => {
    svg('rect', { x: -220, y: -330, width: 440, height: 660, rx: 44, fill: '#1b2130', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -178, y: -280, width: 356, height: 560, rx: 18, fill: '#0e1a24', stroke: '#3e5e72', 'stroke-width': 5 }, g)
    mono(g, '14/02', { x: 0, y: -176, 'font-size': 88, fill: '#5fd3e8' })
    svg('rect', { x: -140, y: -120, width: 280, height: 112, rx: 14, fill: '#1b3a2a', stroke: '#12a150', 'stroke-width': 5 }, g)
    mono(g, '2 H', { x: 0, y: -36, 'font-size': 72, fill: '#e5484d' })
    txt(g, 'BOUTON D’APPEL', { x: 0, y: 44, 'font-size': 32, fill: '#8fb4cf' })
    g.ring = svg('g', { opacity: 0 }, g)
    for (let k = 0; k < 3; k++) svg('circle', { cx: 0, cy: -176, r: 150 + k * 60, fill: 'none', stroke: '#5fd3e8', 'stroke-width': 6, opacity: 0.5 - k * 0.14 }, g.ring)
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -230, y: 130, width: 460, height: 120, rx: 16, fill: '#fbf8f0', stroke: '#e5484d', 'stroke-width': 8 }, g.tag)
    txt(g.tag, 'DEUX HEURES', { x: 0, y: 182, 'font-size': 42, fill: '#e5484d' })
    txt(g.tag, 'AU SOL', { x: 0, y: 232, 'font-size': 44, fill: '#e5484d' })
  })

  // 07 · le cahier de signalements : le report d'alarme, onze fois.
  const soins = prop((g) => {
    svg('rect', { x: -300, y: -320, width: 600, height: 640, rx: 18, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -300, y: -320, width: 600, height: 96, rx: 18, fill: '#12a150' }, g)
    txt(g, 'SIGNALEMENTS', { x: 0, y: -254, 'font-size': 46, fill: '#fff' })
    txt(g, 'REPORT D’ALARME HS', { x: 0, y: -178, 'font-size': 34, fill: '#1d2a5c' })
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
    txt(g.tag, '11 FOIS', { x: 0, y: 302, 'font-size': 54, fill: '#fff' })
  })

  // 08 · le plan du local : le tableau, les produits, les vannes.
  const plan = prop((g) => {
    svg('rect', { x: -290, y: -340, width: 580, height: 680, rx: 16, fill: '#0e2436', stroke: '#5fd3e8', 'stroke-width': 8 }, g)
    txt(g, 'LOCAL TECHNIQUE', { x: 0, y: -270, 'font-size': 40, fill: '#9fe3f7' })
    g.rows = ['3e — MOREAU', '2e — 4 LOGEMENTS', '1er — 5 LOGEMENTS', 'RDC — 3 LOGEMENTS'].map((s, k) => {
      const row = svg('g', { transform: `translate(0 ${-170 + k * 118})` }, g)
      svg('rect', { x: -240, y: -42, width: 480, height: 84, rx: 10, fill: '#13364f', stroke: '#2f7fa0', 'stroke-width': 4 }, row)
      txt(row, s, { x: 0, y: 14, 'font-size': 36, fill: '#cfeefd' })
      return row
    })
    g.circle = svg('ellipse', { cx: 0, cy: -170, rx: 290, ry: 72, fill: 'none', stroke: '#e5484d', 'stroke-width': 11, opacity: 0 }, g)
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -230, y: 252, width: 460, height: 100, rx: 14, fill: '#e5484d' }, g.tag)
    txt(g.tag, 'ELLE A ÉCRIT : VIDE', { x: 0, y: 320, 'font-size': 42, fill: '#fff' })
  })

  // 09 · les neuf mois d'attente : mars, puis les cases qui s'empilent.
  const portes = prop((g) => {
    svg('rect', { x: -320, y: -340, width: 640, height: 640, rx: 18, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -320, y: -340, width: 640, height: 96, rx: 18, fill: '#1d2a5c' }, g)
    txt(g, 'LOGEMENT D’URGENCE', { x: 0, y: -276, 'font-size': 40, fill: '#fff' })
    g.doors = []
    const MOIS = ['MARS', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEPT', 'OCT', 'NOV']
    MOIS.forEach((m, k) => {
      const x = -200 + (k % 3) * 200
      const y = -160 + Math.floor(k / 3) * 150
      const d = svg('g', { transform: `translate(${x} ${y})`, opacity: 0 }, g)
      svg('rect', { x: -84, y: -54, width: 168, height: 118, rx: 10, fill: '#e9e4d6', stroke: '#b9b2a4', 'stroke-width': 6 }, d)
      txt(d, m, { x: 0, y: -8, 'font-size': 34, fill: '#2b3a52', 'font-weight': 800 })
      txt(d, 'EN COURS', { x: 0, y: 38, 'font-size': 24, fill: '#9aa0ab' })
      g.doors.push(d)
    })
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -290, y: 196, width: 580, height: 110, rx: 16, fill: '#fbf8f0', stroke: '#5fd3e8', 'stroke-width': 8 }, g.tag)
    txt(g.tag, '9 MOIS D’ATTENTE', { x: 0, y: 268, 'font-size': 48, fill: '#0e5d78' })
  })

  // 10 · deux cent douze : trois plaques, et un paraphe sur chacune.
  const troisPortes = prop((g) => {
    g.marks = []
    for (let k = 0; k < 3; k++) {
      const d = svg('g', { transform: `translate(${-290 + k * 290} 0)` }, g)
      svg('rect', { x: -112, y: -200, width: 224, height: 400, rx: 8, fill: 'url(#doorWood)', stroke: '#10121a', 'stroke-width': 9 }, d)
      svg('rect', { x: -70, y: -168, width: 140, height: 62, rx: 8, fill: '#16203a', stroke: '#3b4a66', 'stroke-width': 5 }, d)
      mono(d, '212'[k], { x: 0, y: -120, 'font-size': 50, fill: '#d9a94a' })
      svg('circle', { cx: 74, cy: 10, r: 12, fill: '#d9a94a' }, d)
      // Le paraphe : la même signature, portée sur chaque ligne.
      const m = svg('g', { opacity: 0 }, d)
      svg('path', {
        d: 'M -58 92 c 26 -46 38 -40 44 -8 c 6 32 18 36 34 2 c 10 -22 22 -16 34 10',
        fill: 'none', stroke: '#1f6fe0', 'stroke-width': 11, 'stroke-linecap': 'round',
      }, m)
      svg('path', { d: 'M -62 112 L 62 112', stroke: '#1f6fe0', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0.6 }, m)
      g.marks.push(m)
    }
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -300, y: 240, width: 600, height: 110, rx: 16, fill: '#e5484d' }, g.tag)
    txt(g.tag, 'LA MÊME LIGNE', { x: 0, y: 312, 'font-size': 50, fill: '#fff' })
  })

  // 11 · le constat du syndic, et sa ligne surlignée.
  const rapport = prop((g) => {
    svg('rect', { x: -310, y: -340, width: 620, height: 680, rx: 16, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -310, y: -340, width: 620, height: 100, rx: 16, fill: '#b3232b' }, g)
    txt(g, 'CONSTAT · SYNDIC', { x: 0, y: -272, 'font-size': 42, fill: '#fff' })
    for (let k = 0; k < 4; k++) svg('rect', { x: -262, y: -200 + k * 44, width: 520 - (k % 2) * 140, height: 12, rx: 6, fill: '#aeb8c8' }, g)
    g.high = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -268, y: -24, width: 536, height: 126, rx: 10, fill: '#ffd166' }, g.high)
    txt(g.high, '« AUCUN VOL, AUCUNE', { x: 0, y: 24, 'font-size': 36, fill: '#10121a' })
    txt(g.high, 'DÉGRADATION »', { x: 0, y: 76, 'font-size': 36, fill: '#10121a' })
    for (let k = 0; k < 3; k++) svg('rect', { x: -262, y: 136 + k * 44, width: 520 - (k % 2) * 180, height: 12, rx: 6, fill: '#aeb8c8' }, g)
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -260, y: 252, width: 520, height: 104, rx: 14, fill: '#b3232b' }, g.tag)
    txt(g.tag, 'LOCAL PROPRE', { x: 0, y: 322, 'font-size': 48, fill: '#fff' })
  })

  // 12 · les barreaux et la peine requise.
  const barreaux = prop((g) => {
    svg('rect', { x: -330, y: -250, width: 660, height: 500, rx: 16, fill: '#0b0f22', stroke: '#10121a', 'stroke-width': 9 }, g)
    for (let k = 0; k < 7; k++) svg('rect', { x: -288 + k * 92, y: -250, width: 26, height: 500, rx: 13, fill: 'url(#bar)', opacity: 0.85 }, g)
    g.peine = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -250, y: -90, width: 500, height: 180, rx: 18, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 9 }, g.peine)
    txt(g.peine, '5 ANS', { x: 0, y: 40, 'font-size': 130, fill: '#fff' })
  })

  // 13 · le choc des deux chiffres.
  const choc = prop((g) => {
    for (const [s, top, bot, fill] of [[-1, '5', 'ANS', '#e5484d'], [1, '8', 'MOIS', '#ffd166']]) {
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
  const actor = makePerson(L.actor, AGNES_BOX)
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
const T_CODE = Wd('01', 'code')
const T_MERE = Wd('01', 'mere')
fs(tag('02 H 10', 'pill red', { t0: 0, t1: T_CODE - 0.12, y: 250, rot: -2 }), 62)
fs(tag('LOCAL TECHNIQUE · CHAUFFÉ', 'pill', { t0: T_CODE - 0.1, t1: T_MERE - 0.1, y: 250, rot: -2 }), 46)
fs(tag('UN BÉBÉ DE 8 MOIS', 'stamp', { t0: T_MERE - 0.05, t1: SEC.parking.t1, y: 240, rot: -5, from: 2.6, dur: 0.2 }), 66)

// --- La preuve : le registre de ronde.
const T_LIGNE = Wd('02', 'ligne')
const T_PASVIDE = Wd('02', 'netait') - 0.06
fs(tag('REGISTRE DE RONDE', 'pill yellow', { t0: Wd('02', 'registre') - 0.05, t1: Wd('02', 'douze') - 0.1, y: 250, rot: -2 }), 52)
fs(tag('212 FOIS LA MÊME LIGNE', 'slam white', { t0: Wd('02', 'douze') - 0.06, t1: T_LIGNE - 0.1, y: 1546, rot: -3, from: 2.4, dur: 0.2 }), 62)
fs(tag('« VÉRIFIÉ, VIDE »', 'slam yellow', { t0: Wd('02', 'verifie') - 0.06, t1: T_PASVIDE, y: 250, rot: -3, from: 2.4, dur: 0.2 }), 76)
fs(tag("IL N'ÉTAIT PAS VIDE", 'stamp', { t0: T_PASVIDE, t1: SEC.registre.t1, y: 252, rot: -6, from: 2.8, dur: 0.2 }), 66)

// --- La fiche.
fs(tag('JUGÉE', 'stamp', { t0: Wd('03', 'aujourdhui') - 0.05, t1: SEC.fiche.t1, x: 790, y: 516, rot: -12, from: 2.8, dur: 0.2 }), 96)

// --- Le duel.
fs(tag('180 LOGEMENTS', 'pill', { t0: Wd('04', 'cent') - 0.1, t1: Wd('04', 'etages') - 0.1, y: 250, rot: -2 }), 58)
fs(tag('DEUX ÉTAGES PLUS BAS', 'slam white', { t0: Wd('04', 'etages') - 0.06, t1: E('04') + 0.1, y: 256, rot: -3, from: 2.4, dur: 0.2 }), 74)
fs(tag('NINO · 8 MOIS', 'pill', { t0: Wd('05', 'nino') - 0.1, t1: Wd('05', 'moins') - 0.1, y: 250, rot: -2 }), 58)
fs(tag('MOINS 4 CETTE NUIT-LÀ', 'slam yellow', { t0: Wd('05', 'moins') - 0.06, t1: E('05') + 0.1, y: 256, rot: -3, from: 2.4, dur: 0.2 }), 68)
fs(tag('14 FÉVRIER · BÂT. C', 'pill', { t0: Wd('06', 'quatorze') - 0.1, t1: Wd('06', 'deux') - 0.1, y: 250, rot: -2 }), 52)
fs(tag('DEUX HEURES AU SOL', 'slam white', { t0: Wd('06', 'deux') - 0.06, t1: E('06') + 0.1, y: 256, rot: -3, from: 2.6, dur: 0.2 }), 74)
fs(tag('LE BOUTON SONNAIT AU CENTRAL', 'pill', { t0: Wd('07', 'sonnait') - 0.1, t1: Wd('07', 'onze') - 0.1, y: 250, rot: -2 }), 42)
fs(tag('SIGNALÉ 11 FOIS', 'slam yellow', { t0: Wd('07', 'onze') - 0.06, t1: E('07') + 0.1, y: 256, rot: -3, from: 2.6, dur: 0.2 }), 84)
fs(tag('TABLEAU · PRODUITS · VANNES', 'pill', { t0: Wd('08', 'tableau') - 0.1, t1: Wd('08', 'ecrit') - 0.1, y: 250, rot: -2 }), 44)
fs(tag('ELLE A ÉCRIT : VIDE', 'slam white', { t0: Wd('08', 'ecrit') - 0.06, t1: E('08') + 0.1, y: 256, rot: -3, from: 2.6, dur: 0.2 }), 78)
fs(tag('DÉPOSÉE EN MARS', 'pill', { t0: Wd('09', 'deposee') - 0.1, t1: Wd('09', 'decembre') - 0.1, y: 250, rot: -2 }), 54)
fs(tag("9 MOIS D'ATTENTE", 'slam yellow', { t0: Wd('09', 'decembre') - 0.06, t1: E('09') + 0.1, y: 256, rot: -3, from: 2.6, dur: 0.2 }), 84)
fs(tag('11 ANS DE MÉTIER', 'pill', { t0: S('10') + 0.05, t1: Wd('10', 'signe') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('212 SIGNATURES', 'slam white', { t0: Wd('10', 'signe') - 0.06, t1: E('10') + 0.1, y: 256, rot: -3, from: 2.6, dur: 0.2 }), 90)
fs(tag('PAS UN VOL, PAS UN ACCIDENT', 'pill', { t0: Wd('11', 'vol') - 0.1, t1: Wd('11', 'propre') - 0.1, y: 250, rot: -2 }), 44)
fs(tag('LE LOCAL ÉTAIT PROPRE', 'slam yellow', { t0: Wd('11', 'propre') - 0.06, t1: E('11') + 0.1, y: 256, rot: -3, from: 2.4, dur: 0.2 }), 70)
fs(tag('212 MENSONGES', 'slam white', { t0: Wd('12', 'mensonges') - 0.06, t1: Wd('12', 'requiers') - 0.1, y: 372, rot: -2, from: 2.4, dur: 0.2 }), 96)
fs(tag('5 ANS', 'slam yellow', { t0: Wd('13', 'cinq') - 0.06, t1: Wd('13', 'huit') - 0.1, y: 356, rot: -3, from: 2.6, dur: 0.2 }), 170)
fs(tag('8 MOIS', 'slam yellow', { t0: Wd('13', 'huit') - 0.06, t1: E('13') + 0.15, y: 356, rot: -3, from: 3, dur: 0.2 }), 150)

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

const T_FREEZE = Wd('02', 'verifie') + 0.22
const IMPACTS = [
  [0.05, 8],
  [T_CODE - 0.05, 12],
  [T_MERE - 0.05, 14],
  [T_FREEZE, 12],
  [T_LIGNE, 16],
  [Wd('03', 'aujourdhui') - 0.05, 16],
  [Wd('04', 'etages') - 0.06, 10],
  [Wd('05', 'moins') - 0.06, 10],
  [Wd('06', 'deux') - 0.06, 14],
  [Wd('07', 'onze') - 0.06, 10],
  [Wd('08', 'ecrit') - 0.06, 12],
  [Wd('09', 'decembre') - 0.06, 10],
  [Wd('10', 'signe') - 0.06, 14],
  [Wd('11', 'propre') - 0.06, 10],
  [Wd('12', 'mensonges') - 0.06, 12],
  [Wd('13', 'cinq') - 0.06, 10],
  [Wd('13', 'huit') - 0.06, 16],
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

  if (cur === PARK) {
    // Un seul plan tenu : la caméra part serrée sur le clavier, puis balaie
    // vers la droite jusqu'à la voiture. Pas une coupe, un mouvement.
    const pan = prog(t, T_MERE - 0.5, 1.6, ease.io3)
    cam(PARK, t, {
      zoom: lerp(1.72, 1.5, pan),
      cx: lerp(446, 1498, pan),
      cy: lerp(946, 1092, pan),
      push: 0.006,
      hand: 2.0,
      rot: lerp(0, 0.7, pan),
    })
    // Agnès tape le code : le bras monte vers le clavier, puis retombe.
    const reach = prog(t, 0.5, 0.9, ease.io3)
    const drop = prog(t, T_CODE + 0.75, 0.6, ease.io3)
    const up = reach * (1 - drop)
    PARK.agnes.update(t, {
      x: AGNES_X,
      y: AGNES_Y,
      scale: AGNES_S,
      brows: 'determined',
      look: [0.5 - 1.1 * pan, -0.2 + 0.5 * drop],
      armR: [0.3 + 0.95 * up, 1.2 - 0.95 * up],
      armL: [0.16, 0.6],
      seed: 3.1,
      headTilt: 0.12 - 0.26 * pan,
      headNod: 0.03 * Math.sin(t * 1.3),
      breathe: 1.5,
    })
    // Les quatre chiffres du code, l'un après l'autre.
    PARK.D.porte.dots.forEach((d, k) => {
      d.setAttribute('opacity', (popS(t, T_CODE - 0.55 + k * 0.17, Infinity, 0.12)).toFixed(3))
    })
    // Une touche s'enfonce à chaque chiffre.
    PARK.D.porte.keys.forEach((kk, i) => {
      const hit = [4, 9, 1, 6][[4, 9, 1, 6].indexOf(i)] === i
      const tk = T_CODE - 0.55 + [4, 9, 1, 6].indexOf(i) * 0.17
      const f = hit && t > tk && t < tk + 0.14
      kk.setAttribute('fill', f ? '#8fa7d6' : '#4d5a76')
    })
    // La porte s'entrouvre : un trait de lumière chaude s'élargit.
    const open = prog(t, T_CODE + 0.45, 0.9, ease.out3)
    PARK.D.porte.glow.setAttribute('width', (142 * open).toFixed(1))
    PARK.D.porte.glow.setAttribute('opacity', (0.9 * open).toFixed(3))
    PARK.D.porte.leaf.setAttribute('transform', `translate(${(118 * open).toFixed(1)} 0) scale(${(1 - 0.16 * open).toFixed(3)} 1)`)
    // Sabrina et Nino, derrière la vitre embuée.
    const wake = prog(t, T_MERE + 0.2, 1.0, ease.io3)
    PARK.sabrina.update(t, {
      x: SABRINA_X,
      y: SABRINA_Y,
      scale: SABRINA_S,
      brows: 'sad',
      look: [-0.42 + 0.3 * wake, 0.18],
      armR: [0.9, 0.5],
      armL: [0.88 + 0.05 * Math.sin(t * 1.5), 0.52],
      seed: 5.4,
      headTilt: -0.16,
      headNod: 0.05 * Math.sin(t * 1.1),
      breathe: 1.3,
    })
    PARK.nino.update(t, {
      x: NINO_X,
      y: NINO_Y,
      scale: NINO_S,
      brows: 'neutral',
      look: [-0.3, 0.1 - 0.4 * wake],
      armR: [1.15 - 0.35 * wake, 0.3],
      armL: [0.9, 0.44],
      seed: 9.1,
      headTilt: 0.22 - 0.1 * wake,
      breathe: 2.3,
    })
    // La buée, et la petite main qui s'y pose.
    PARK.buee.setAttribute('opacity', (0.3 + 0.1 * Math.sin(t * 0.9)).toFixed(3))
    PARK.paume.setAttribute('opacity', (0.5 * wake).toFixed(3))
    // Le souffle d'Agnès dans le froid du sous-sol.
    PARK.breaths.forEach((b, i) => {
      const u = ((t * 0.42 + b.ph) % 1)
      place(b.el, AGNES_X + 108 + 54 * u, AGNES_Y - 112 - 70 * u, 0.5 + 1.5 * u)
      b.el.setAttribute('opacity', (0.3 * Math.sin(Math.PI * u) ** 1.4 * (1 - pan)).toFixed(3))
    })
    // Les néons, qui grésillent, et la poussière dans leur lumière.
    const m = minuterie(t)
    PARK.D.neons.forEach((g, k) => g.setAttribute('opacity', (k === 1 ? m : 0.55 + 0.45 * m).toFixed(3)))
    PARK.motes.forEach((o) => {
      const u = (o.y + t * o.sp) % 1
      place(o.el, o.x + 60 * Math.sin(t * 0.5 + o.ph), lerp(300, 1240, u), 1)
      o.el.setAttribute('opacity', (o.a * Math.sin(Math.PI * u)).toFixed(3))
    })
  }

  if (cur === REG) {
    // Le registre est tenu plein cadre, au-dessus du parking resté en fond.
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.5
    const tt = frozen ? T_FREEZE : t
    cam(REG, tt, { zoom: 1.34, cx: 620, cy: 1010, push: 0.004, hand: 2.4 })
    // Il arrive du bas, il est tenu, il sort par le haut.
    const rgIn = popS(tt, S('02') - 0.05, Infinity, 0.32)
    const out = prog(tt, E('02') - 0.35, 0.35, ease.in3)
    show(REG.reg, rgIn > 0.01)
    if (rgIn > 0.01) {
      place(REG.reg, 540, lerp(1980, 946, Math.min(1, rgIn)) - 1000 * out + 10 * Math.sin(tt * 2.1),
        Math.min(1.02, rgIn * 1.02), -2 + 1.4 * Math.sin(tt * 1.6))
    }
    // Les lignes s'inscrivent l'une après l'autre, puis la mention se surligne.
    REG.rows.forEach((r, k) => r.setAttribute('opacity', (popS(tt, S('02') + 0.25 + k * 0.1, Infinity, 0.14)).toFixed(3)))
    const vu = prog(tt, Wd('02', 'verifie') - 0.2, 0.9, ease.out3)
    REG.marks.forEach((g, k) => {
      g.setAttribute('opacity', (popS(tt, S('02') + 0.3 + k * 0.1, Infinity, 0.14)).toFixed(3))
      g.firstChild.setAttribute('opacity', (k < vu * REG.marks.length ? 0.85 : 0).toFixed(2))
    })
    // Le tampon : deux cent douze fois.
    const st = popS(tt, Wd('02', 'douze') - 0.08, Infinity, 0.22)
    REG.tampon.setAttribute('opacity', Math.min(1, st).toFixed(3))
    REG.tampon.setAttribute('transform', `translate(84 322) rotate(-11) scale(${(0.7 + 0.3 * Math.min(1, st)).toFixed(3)})`)
    // Agnès, restée à son poste, et les néons du parking.
    REG.agnes.update(tt, {
      x: AGNES_X, y: AGNES_Y, scale: AGNES_S, brows: 'sad',
      look: [0.1, 0.2], armR: [0.26, 1.1], armL: [0.18, 0.62],
      seed: 3.1, headTilt: 0.1, breathe: 1.4,
    })
    const m = minuterie(tt)
    REG.D.neons.forEach((g, k) => g.setAttribute('opacity', (k === 1 ? m : 0.55 + 0.45 * m).toFixed(3)))
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.agnes.update(t, { x: 0, y: -120, scale: 0.62, brows: 'neutral', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['agnes', 'cinquante', 'veilleuse', 'jamais']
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
      const u = prog(t, Wd('04', 'cent') - 0.1, 1.3, ease.out3)
      TRIB.immeuble.wins.forEach((wn, k) => wn.setAttribute('fill', k < u * TRIB.immeuble.wins.length ? '#ffd166' : '#1a2238'))
    }
    if (prop(TRIB.mains, id === '05', S('05') - 0.1, E('05') + 0.05, 540, 560, 0.66) > 0) {
      TRIB.mains.sheets.forEach((sh, k) => sh.setAttribute('opacity', t > S('05') + 0.1 + k * 0.1 ? 1 : 0))
      TRIB.mains.total.setAttribute('opacity', t > Wd('05', 'trois') - 0.1 ? 1 : 0)
    }
    if (prop(TRIB.appel, id === '06', Wd('06', 'appuye') - 0.25, E('06') + 0.05, 540, 580, 0.66) > 0) {
      const rg = prog(t, Wd('06', 'bouton') - 0.15, 0.6, ease.out3)
      TRIB.appel.ring.setAttribute('opacity', (0.9 * (1 - rg)).toFixed(2))
      TRIB.appel.ring.setAttribute('transform', `scale(${(0.4 + rg).toFixed(2)})`)
      TRIB.appel.tag.setAttribute('opacity', t > Wd('06', 'deux') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.soins, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 580, 0.64) > 0) {
      const u = prog(t, Wd('07', 'signale') - 0.1, 1.0, ease.out3)
      TRIB.soins.cells.forEach((c, k) => c.setAttribute('opacity', k < u * 11 ? 1 : 0.18))
      TRIB.soins.tag.setAttribute('opacity', t > Wd('07', 'onze') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.plan, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 580, 0.64) > 0) {
      TRIB.plan.circle.setAttribute('opacity', t > Wd('08', 'tableau') - 0.1 ? 1 : 0)
      TRIB.plan.tag.setAttribute('opacity', t > Wd('08', 'ecrit') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.portes, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 600, 0.64) > 0) {
      const u = prog(t, Wd('09', 'deposee') - 0.1, 1.9, ease.out3)
      TRIB.portes.doors.forEach((d, k) => {
        const on = clamp(u * 9.6 - k)
        d.setAttribute('opacity', on.toFixed(3))
        d.setAttribute('transform', d.getAttribute('transform').replace(/ scale\([^)]*\)/, '') + ` scale(${(0.86 + 0.14 * on).toFixed(3)})`)
      })
      TRIB.portes.tag.setAttribute('opacity', t > Wd('09', 'decembre') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.troisPortes, id === '10', S('10') - 0.1, E('10') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.troisPortes.marks.forEach((mk, k) =>
        mk.setAttribute('opacity', t > Wd('10', 'signe') - 0.1 + k * 0.22 ? 1 : 0),
      )
      TRIB.troisPortes.tag.setAttribute('opacity', t > Wd('10', 'douze') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.rapport, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 580, 0.64) > 0) {
      TRIB.rapport.high.setAttribute('opacity', t > Wd('11', 'vol') - 0.1 ? 1 : 0)
      TRIB.rapport.tag.setAttribute('opacity', t > Wd('11', 'propre') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.barreaux, id === '12', S('12') - 0.1, E('12') + 0.05, 540, 600, 0.76) > 0) {
      TRIB.barreaux.peine.setAttribute('opacity', t > Wd('12', 'requiers') - 0.1 ? 1 : 0)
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
  updateGrain(t, cur === REG ? 16 : cur === PARK ? 17 : 13)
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
