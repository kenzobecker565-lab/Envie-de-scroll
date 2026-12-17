/**
 * ============================================================================
 *  « Affaire Classée ? » — Une lettre (≈ 78 s, 1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  1. L'ouverture : l'open space du service compta, à 21 h 40, tout éteint sauf
 *     une lampe et un écran. Un seul tableau, tenu : la caméra part serrée sur
 *     les deux factures posées sous la lampe, puis recule jusqu'à découvrir
 *     Brigitte seule devant soixante bureaux noirs.
 *     Cartons : 21 H 40 · SERVICE COMPTA → 3 100 000 € → UNE LETTRE EN MOINS.
 *  2. La preuve : les deux factures plein cadre. Même adresse, même logo, même
 *     SIRET. Le surlignage jaune tombe sur la seule différence, le X qui
 *     manque ; puis le rouge sur le numéro de compte. Tampon : UNE LETTRE.
 *  3. Sa fiche : BRIGITTE, 56 ans, comptable depuis 22 ans, 3 100 000 €,
 *     tampon rouge « JUGÉE », la peine encourue (sept ans).
 *  4. Le procès : un encart par réplique (les 147 virements, le relevé à
 *     412 €, les 18 licenciés, l'homme jamais rencontré, le message de sa
 *     fille, la boucle « encore un virement », le bulletin de paie de Kaddour,
 *     l'appartement vendu, les barreaux, le choc des deux chiffres).
 *  5. La sortie : les barreaux, le vote, l'abonnement — en une seule fois.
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
// La cage d'escalier, la nuit.
grad('mur', [[0, '#33405a'], [0.5, '#27324a'], [1, '#1b2436']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('murDeep', [[0, '#0a0f1c'], [1, '#141c2c']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('dalle', [[0, '#3b4659'], [1, '#1a2130']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('neon', [[0, '#dfeaff', 0.5], [0.45, '#b9ccf0', 0.2], [1, '#b9ccf0', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('chaud', [[0, '#ffd79a', 0.95], [1, '#ff9f43', 0.3]], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('nuit', [[0, '#0a1222'], [0.6, '#101c33'], [1, '#0a1222']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('moquette', [[0, '#252d3e'], [1, '#131926']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('ecranGlow', [[0, '#5e9bf0', 0.38], [1, '#5e9bf0', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('lampe', [[0, '#ffe7b0', 0.5], [1, '#ffe7b0', 0]], { x1: 0, y1: 0, x2: 0, y2: 1 })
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

// ------------------------------------------------ 1 · l'open space, à 21 h 40
//
// Un seul tableau, tenu. La caméra part serrée sur les deux factures posées
// sous la lampe, puis recule et la découvre seule au milieu des soixante
// bureaux éteints. Repères de `makePerson` : haut du crâne −336, bas du buste
// +340. Pour qu'un élément du décor recadre quelqu'un à la taille :
// y = (haut de l'élément) − 340 × échelle. Ici c'est le plateau de son bureau,
// dessiné APRÈS elle.

const PLATEAU = 1286 // le bord haut de son bureau, au premier plan
const MOQUETTE = 1150

// Le fond : le plafond, la baie vitrée sur la ville, la moquette.
function bureauFond(L) {
  svg('rect', { x: -800, y: -500, width: 4000, height: 3000, fill: 'url(#murDeep)' }, L.far)
  // Le plafond à dalles, et les luminaires éteints.
  svg('rect', { x: -800, y: -500, width: 4000, height: 800, fill: '#141a28' }, L.far)
  for (let x = -700; x < 2900; x += 240) {
    svg('rect', { x, y: 160, width: 170, height: 60, rx: 5, fill: '#1b2230', stroke: '#0d1220', 'stroke-width': 5 }, L.far)
  }
  svg('rect', { x: -800, y: 296, width: 4000, height: 16, fill: '#0d1220' }, L.far)
  // Le mur du fond et la baie vitrée : la ville, la nuit.
  svg('rect', { x: -800, y: 312, width: 4000, height: MOQUETTE - 312, fill: '#1a2130' }, L.far)
  svg('rect', { x: -800, y: 380, width: 4000, height: 470, fill: 'url(#nuit)' }, L.far)
  const rv = rng(41)
  for (let i = 0; i < 180; i++) {
    const w = 4 + rv() * 10
    svg('rect', {
      x: -700 + rv() * 3500, y: 470 + rv() * 350, width: w, height: w * (0.6 + rv()),
      fill: rv() > 0.72 ? '#ffd79a' : '#9fc2f0', opacity: 0.18 + rv() * 0.5,
    }, L.far)
  }
  for (let x = -760; x < 2900; x += 268) {
    svg('rect', { x, y: 380, width: 16, height: 470, fill: '#10182a' }, L.far)
  }
  svg('rect', { x: -800, y: 836, width: 4000, height: 18, fill: '#10182a' }, L.far)
  // La moquette.
  svg('rect', { x: -800, y: MOQUETTE, width: 4000, height: 1400, fill: 'url(#moquette)' }, L.far)
}

// Une rangée de postes éteints : plateau, écran noir, dossier de chaise.
function rangee(parent, y, s, n, x0, pas) {
  const g = svg('g', {}, parent)
  const ink = { stroke: '#0a0e18', 'stroke-width': 6 * s }
  for (let i = 0; i < n; i++) {
    const x = x0 + i * pas
    svg('rect', { x: x - 150 * s, y: y - 96 * s, width: 44 * s, height: 96 * s, rx: 10 * s, fill: '#232b3c' }, g)
    svg('rect', { x: x - 118 * s, y: y - 150 * s, width: 236 * s, height: 136 * s, rx: 8 * s, fill: '#101728', ...ink }, g)
    svg('rect', { x: x - 100 * s, y: y - 134 * s, width: 200 * s, height: 104 * s, rx: 4 * s, fill: '#182036' }, g)
    svg('rect', { x: x - 20 * s, y: y - 14 * s, width: 40 * s, height: 20 * s, fill: '#101728' }, g)
    svg('rect', { x: x - 200 * s, y, width: 400 * s, height: 26 * s, rx: 8 * s, fill: '#39435a', ...ink }, g)
    svg('rect', { x: x - 190 * s, y: y + 26 * s, width: 24 * s, height: 180 * s, fill: '#2b3447' }, g)
    svg('rect', { x: x + 166 * s, y: y + 26 * s, width: 24 * s, height: 180 * s, fill: '#2b3447' }, g)
  }
  return g
}

// Une facture A4, dessinée autour de son origine. `faux` : le X en moins.
function facture(parent, { faux = false, w = 300, h = 408 } = {}) {
  const g = svg('g', {}, parent)
  const k = w / 300
  svg('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 6, fill: 'url(#paper)', stroke: '#10121a', 'stroke-width': 7 * k }, g)
  // Le bloc logo, identique sur les deux.
  svg('rect', { x: -w / 2 + 22 * k, y: -h / 2 + 24 * k, width: 44 * k, height: 44 * k, rx: 6 * k, fill: '#1d4ea8' }, g)
  for (let i = 0; i < 3; i++) {
    svg('rect', { x: -w / 2 + 30 * k, y: -h / 2 + 34 * k + i * 12 * k, width: 28 * k - i * 7 * k, height: 6 * k, rx: 3 * k, fill: '#cfe0ff' }, g)
  }
  // Le nom. Sur le vrai, le X est un élément à part : c'est lui qu'on surligne.
  const nom = svg('g', {}, g)
  const base = 'SOTRALU'
  const fs0 = 40 * k
  txt(nom, base, { x: -w / 2 + 82 * k, y: -h / 2 + 62 * k, 'font-size': fs0, fill: '#10121a', 'font-weight': 800, 'text-anchor': 'start' })
  const xMark = svg('g', { opacity: faux ? 0 : 1 }, nom)
  svg('rect', { x: -w / 2 + 82 * k + 158 * k, y: -h / 2 + 30 * k, width: 40 * k, height: 44 * k, rx: 4 * k, fill: '#f6d64a', opacity: 0 }, xMark)
  txt(xMark, 'X', { x: -w / 2 + 82 * k + 178 * k, y: -h / 2 + 62 * k, 'font-size': fs0, fill: '#10121a', 'font-weight': 800 })
  // L'adresse et le SIRET : rigoureusement identiques.
  txt(g, '12 ZA DES AULNES · 59810 LESQUIN', { x: 0, y: -h / 2 + 100 * k, 'font-size': 16 * k, fill: '#5b6372' })
  mono(g, 'SIRET 412 907 331 00024', { x: 0, y: -h / 2 + 126 * k, 'font-size': 15 * k, fill: '#5b6372' })
  svg('path', { d: `M ${-w / 2 + 22 * k} ${-h / 2 + 144 * k} L ${w / 2 - 22 * k} ${-h / 2 + 144 * k}`, stroke: '#b9b2a4', 'stroke-width': 4 * k }, g)
  // Trois lignes de prestation, et le total.
  const items = [['BOIS LAMELLÉ-COLLÉ', '14 200,00'], ['FERRURES', '3 980,00'], ['POSE', '2 640,00']]
  items.forEach(([lib, pr], i) => {
    const y = -h / 2 + 176 * k + i * 30 * k
    mono(g, lib, { x: -w / 2 + 26 * k, y, 'font-size': 15 * k, fill: '#2b3a52', 'text-anchor': 'start' })
    mono(g, pr, { x: w / 2 - 26 * k, y, 'font-size': 15 * k, fill: '#2b3a52', 'text-anchor': 'end' })
  })
  mono(g, 'TOTAL', { x: -w / 2 + 26 * k, y: -h / 2 + 278 * k, 'font-size': 19 * k, fill: '#10121a', 'text-anchor': 'start', 'font-weight': 800 })
  mono(g, '20 820,00 €', { x: w / 2 - 26 * k, y: -h / 2 + 278 * k, 'font-size': 19 * k, fill: '#10121a', 'text-anchor': 'end', 'font-weight': 800 })
  // L'IBAN : la seule autre différence, et celle qui compte.
  const iban = svg('g', {}, g)
  const hl = svg('rect', { x: -w / 2 + 20 * k, y: -h / 2 + 304 * k, width: w - 40 * k, height: 40 * k, rx: 5 * k, fill: '#e5484d', opacity: 0 }, iban)
  mono(iban, 'IBAN', { x: -w / 2 + 28 * k, y: -h / 2 + 330 * k, 'font-size': 15 * k, fill: '#5b6372', 'text-anchor': 'start' })
  const num = mono(iban, faux ? 'FR76 1027 8061 …' : 'FR76 3000 4008 …', { x: w / 2 - 26 * k, y: -h / 2 + 330 * k, 'font-size': 16 * k, fill: '#2b3a52', 'text-anchor': 'end' })
  // Le cachet « PAYÉ », en bas.
  const paye = svg('g', { opacity: 0, transform: `translate(${w / 2 - 78 * k} ${h / 2 - 48 * k}) rotate(-12)` }, g)
  svg('rect', { x: -56 * k, y: -22 * k, width: 112 * k, height: 44 * k, rx: 6 * k, fill: 'none', stroke: '#2f7d4f', 'stroke-width': 6 * k }, paye)
  txt(paye, 'PAYÉ', { x: 0, y: 8 * k, 'font-size': 26 * k, fill: '#2f7d4f', 'font-weight': 800 })
  return { g, xMark, mark: xMark.firstChild, iban, hl, num, paye }
}

// Son poste, au premier plan : c'est le plateau qui la recadre à la taille.
function poste(L) {
  const g = svg('g', {}, L.front)
  const ink = { stroke: '#0a0e18', 'stroke-width': 8 }
  // L'écran allumé, à sa gauche : c'est lui qui l'éclaire.
  const ecran = svg('g', {}, g)
  svg('rect', { x: 34, y: 946, width: 300, height: 212, rx: 10, fill: '#0d1322', ...ink }, ecran)
  const dalle = svg('rect', { x: 50, y: 962, width: 268, height: 180, rx: 5, fill: '#17407a' }, ecran)
  for (let i = 0; i < 7; i++) {
    svg('rect', { x: 64, y: 980 + i * 23, width: 60 + ((i * 53) % 170), height: 10, rx: 5, fill: '#5e9bf0', opacity: 0.75 }, ecran)
  }
  const champ = svg('rect', { x: 64, y: 1100, width: 236, height: 26, rx: 4, fill: '#cfe0ff' }, ecran)
  const iban = mono(ecran, 'FR76 1027 8061', { x: 182, y: 1119, 'font-size': 19, fill: '#13234a' })
  svg('rect', { x: 150, y: 1158, width: 68, height: 40, fill: '#1b2334', ...ink }, ecran)
  svg('rect', { x: 92, y: 1194, width: 184, height: 18, rx: 9, fill: '#2b3447', ...ink }, ecran)
  // La flaque bleue de l'écran sur le plateau.
  svg('ellipse', { cx: 184, cy: 1290, rx: 300, ry: 120, fill: 'url(#ecranGlow)' }, g)
  // La lampe de bureau, à droite, et son cône chaud.
  const lampe = svg('g', {}, g)
  svg('path', { d: 'M 1012 1286 L 1012 980 L 902 918', stroke: '#2b3447', 'stroke-width': 18, fill: 'none', 'stroke-linecap': 'round' }, lampe)
  svg('path', { d: 'M 846 882 L 962 948 L 918 1000 L 806 936 Z', fill: '#3a4459', ...ink }, lampe)
  const cone = svg('path', { d: 'M 866 972 L 1058 1500 L 470 1500 Z', fill: 'url(#lampe)', opacity: 0.85 }, g)
  // Le plateau, dessiné APRÈS elle : il la coupe à la taille.
  svg('rect', { x: -400, y: PLATEAU, width: 1880, height: 700, fill: '#5d4a3a' }, g)
  svg('rect', { x: -400, y: PLATEAU, width: 1880, height: 22, fill: '#7a6450' }, g)
  svg('rect', { x: -400, y: PLATEAU + 22, width: 1880, height: 10, fill: '#2b2119', opacity: 0.5 }, g)
  // La pile de classeurs, le mug.
  svg('rect', { x: 1066, y: 1322, width: 190, height: 44, rx: 5, fill: '#b3232b', ...ink }, g)
  svg('rect', { x: 1076, y: 1366, width: 190, height: 44, rx: 5, fill: '#1d4ea8', ...ink }, g)
  svg('rect', { x: 1058, y: 1410, width: 190, height: 44, rx: 5, fill: '#4a7a3a', ...ink }, g)
  svg('ellipse', { cx: 924, cy: 1398, rx: 52, ry: 20, fill: '#e8e2d4', ...ink }, g)
  svg('path', { d: 'M 872 1398 L 880 1472 C 882 1492 966 1492 968 1472 L 976 1398 Z', fill: '#f2ece0', ...ink }, g)
  // Les deux factures, côte à côte sous la lampe.
  const fA = facture(g, { faux: false })
  const fB = facture(g, { faux: true })
  place(fA.g, 430, 1452, 1, -3)
  place(fB.g, 730, 1448, 1, 2.4)
  return { ecran, dalle, champ, iban, lampe, cone, fA, fB }
}

const BRIG_S = 0.78
const BRIG_Y = PLATEAU - 340 * BRIG_S
const BRIG_X = 556

const BRIG = { robe: '#55425c', jabot: false, collar: '#efe6f0', hair: 'bun', hairColor: '#8a7f74', female: true, skin: '#edc6a6', iris: '#3a2c1e' }
const BRIG_BOX = { robe: '#6b7280', jabot: false, collar: '#e5e7eb', hair: 'bun', hairColor: '#8a7f74', female: true, skin: '#edc6a6', iris: '#3a2c1e' }

// Le décor complet, partagé par les deux premières scènes.
function openSpace(L) {
  bureauFond(L)
  const rangees = [
    rangee(L.far, 912, 0.46, 6, -140, 300),
    rangee(L.mid, 1016, 0.66, 5, -220, 420),
  ]
  // La cloison vitrée du fond, et le panneau de sortie de secours.
  const sortie = svg('g', {}, L.mid)
  svg('rect', { x: 1810, y: 640, width: 150, height: 74, rx: 8, fill: '#1d6b3a', stroke: '#0a0e18', 'stroke-width': 6 }, sortie)
  txt(sortie, 'SORTIE', { x: 1885, y: 690, 'font-size': 32, fill: '#d8f3e0', 'font-weight': 800 })
  return { rangees, sortie }
}

const BUREAU = scene('bureau', (L) => {
  bg(L, '#06080f')
  const D = openSpace(L)
  const brigitte = makePerson(L.actor, BRIG)
  // Le poste au premier plan : dessiné après elle, il la coupe à la taille.
  const P = poste(L)
  // La poussière dans le cône de la lampe.
  const r = rng(17)
  const motes = Array.from({ length: 34 }, () => ({
    el: svg('circle', { r: 2 + r() * 5, fill: '#ffe7b0' }, L.fx),
    x: 520 + r() * 520,
    y: r(),
    sp: 0.012 + r() * 0.035,
    ph: r() * 6,
    a: 0.1 + r() * 0.3,
  }))
  return { D, brigitte, P, motes }
})

// ---------------------------- 2 · la preuve : les deux factures, une lettre

const FACT = scene('factures', (L, sec, G) => {
  bg(L, '#06080f')
  const D = openSpace(L)
  const brigitte = makePerson(L.actor, BRIG)
  const P = poste(L)
  // Les deux factures, hors caméra, tenues plein cadre.
  const duo = svg('g', {}, G)
  const rg = svg('g', { transform: 'rotate(-1.5)' }, duo)
  const A = facture(rg, { faux: false, w: 430, h: 592 })
  const B = facture(rg, { faux: true, w: 430, h: 592 })
  place(A.g, -232, 0, 1, -2.5)
  place(B.g, 232, 0, 1, 2)
  txt(rg, 'LE VRAI', { x: -232, y: -336, 'font-size': 40, fill: '#9fb4d8', 'font-weight': 800 })
  txt(rg, 'LE SIEN', { x: 232, y: -336, 'font-size': 40, fill: '#e5484d', 'font-weight': 800 })
  // Le tampon : une lettre.
  const tampon = svg('g', { opacity: 0, transform: 'translate(0 384) rotate(-9)' }, rg)
  svg('rect', { x: -256, y: -70, width: 512, height: 140, rx: 14, fill: 'none', stroke: '#b3232b', 'stroke-width': 11 }, tampon)
  txt(tampon, 'UNE LETTRE', { x: 0, y: -6, 'font-size': 76, fill: '#b3232b', 'font-weight': 800 })
  txt(tampon, '3 100 000 €', { x: 0, y: 44, 'font-size': 34, fill: '#b3232b', 'font-weight': 800 })
  return { D, brigitte, P, duo, A, B, tampon }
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
  const brigitte = makePerson(photo, BRIG_BOX)
  const rows = [
    ['BRIGITTE', 76, '#1d2a5c'],
    ['56 ANS', 56, '#1d2a5c'],
    ['COMPTABLE · 22 ANS', 44, '#1d2a5c'],
    ['3 100 000 €', 56, '#e5484d'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  // Le chef d'accusation et la peine encourue, au bas de la fiche.
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -374, y: 396, width: 748, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'ABUS DE CONFIANCE · FAUX ET USAGE DE FAUX', { x: 0, y: 444, 'font-size': 28, fill: '#e5484d' })
  txt(charge, 'ELLE RISQUE 7 ANS', { x: 0, y: 500, 'font-size': 44, fill: '#10121a' })
  return { card, brigitte, rows, charge }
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

  // 04 · les cent quarante-sept virements, un par un.
  const virements = prop((g) => {
    svg('rect', { x: -310, y: -300, width: 620, height: 600, rx: 16, fill: '#0e1626', stroke: '#5e9bf0', 'stroke-width': 8 }, g)
    txt(g, 'VIREMENTS ÉMIS', { x: 0, y: -232, 'font-size': 44, fill: '#9fc2f0' })
    txt(g, 'SOTRALU · SOCIÉTÉ INEXISTANTE', { x: 0, y: -182, 'font-size': 26, fill: '#e5484d' })
    g.cells = []
    for (let k = 0; k < 147; k++) {
      const x = -273 + (k % 21) * 26
      const y = -140 + Math.floor(k / 21) * 30
      g.cells.push(svg('rect', { x, y, width: 20, height: 22, rx: 4, fill: '#1b2a46', stroke: '#2f4a78', 'stroke-width': 3 }, g))
    }
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -230, y: 128, width: 460, height: 136, rx: 16, fill: '#1d4ea8' }, g.tag)
    txt(g.tag, '147', { x: 0, y: 234, 'font-size': 112, fill: '#fff' })
  })

  // 05 · le relevé de compte : trois millions passés, quatre cent douze euros restés.
  const solde = prop((g) => {
    svg('rect', { x: -300, y: -300, width: 600, height: 600, rx: 20, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -300, y: -300, width: 600, height: 104, rx: 20, fill: '#1d2a5c' }, g)
    txt(g, 'RELEVÉ DE COMPTE', { x: 0, y: -232, 'font-size': 44, fill: '#fff' })
    g.passe = svg('g', { opacity: 0 }, g)
    mono(g.passe, '3 100 000,00 €', { x: 0, y: -142, 'font-size': 44, fill: '#8a9099' })
    svg('path', { d: 'M -234 -158 L 234 -158', stroke: '#e5484d', 'stroke-width': 10, 'stroke-linecap': 'round' }, g.passe)
    txt(g.passe, 'PASSÉS ENTRE SES MAINS', { x: 0, y: -94, 'font-size': 28, fill: '#5b6372' })
    svg('path', { d: 'M -250 -56 L 250 -56', stroke: '#b9b2a4', 'stroke-width': 5 }, g)
    txt(g, 'SOLDE · JOUR DE L’ARRESTATION', { x: 0, y: 12, 'font-size': 30, fill: '#1d2a5c' })
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -256, y: 56, width: 512, height: 190, rx: 16, fill: '#fbf8f0', stroke: '#e5484d', 'stroke-width': 9 }, g.tag)
    txt(g.tag, '412 €', { x: 0, y: 196, 'font-size': 128, fill: '#e5484d' })
  })

  // 06 · les dix-huit licenciés, et monsieur Kaddour parmi eux.
  const licencies = prop((g) => {
    svg('rect', { x: -320, y: -300, width: 640, height: 650, rx: 16, fill: '#101728', stroke: '#10121a', 'stroke-width': 8 }, g)
    txt(g, '18 LICENCIÉS', { x: 0, y: -216, 'font-size': 54, fill: '#fff' })
    g.figs = []
    for (let k = 0; k < 18; k++) {
      const x = -250 + (k % 6) * 100
      const y = -130 + Math.floor(k / 6) * 118
      const f = svg('g', { transform: `translate(${x} ${y})`, opacity: 0 }, g)
      const c = k === 14 ? '#e5484d' : '#49567a'
      svg('circle', { cx: 0, cy: -26, r: 23, fill: c }, f)
      svg('path', { d: 'M -31 50 C -31 4 31 4 31 50 Z', fill: c }, f)
      g.figs.push(f)
    }
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -300, y: 186, width: 600, height: 128, rx: 14, fill: '#e5484d' }, g.tag)
    txt(g.tag, 'KADDOUR · 31 ANS', { x: 0, y: 238, 'font-size': 44, fill: '#fff' })
    txt(g.tag, 'RIEN RETROUVÉ DEPUIS', { x: 0, y: 292, 'font-size': 32, fill: '#ffd9da' })
  })

  // 07 · l'homme à l'autre bout : un avatar sans visage, quatre ans de messages.
  const inconnu = prop((g) => {
    svg('rect', { x: -250, y: -330, width: 500, height: 680, rx: 44, fill: '#1b2130', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -210, y: -276, width: 420, height: 580, rx: 18, fill: '#0f1a2c', stroke: '#3e5e72', 'stroke-width': 5 }, g)
    svg('circle', { cx: 0, cy: -190, r: 58, fill: '#2b3447' }, g)
    svg('circle', { cx: 0, cy: -206, r: 21, fill: '#49567a' }, g)
    svg('path', { d: 'M -33 -148 C -33 -190 33 -190 33 -148 Z', fill: '#49567a' }, g)
    txt(g, 'JAMAIS RENCONTRÉ', { x: 0, y: -98, 'font-size': 32, fill: '#8fb4cf' })
    g.bubbles = []
    for (let k = 0; k < 4; k++) {
      const right = k % 2 === 1
      const b = svg('g', { opacity: 0 }, g)
      const w0 = 150 + ((k * 47) % 90)
      svg('rect', { x: right ? 174 - w0 : -174, y: -56 + k * 62, width: w0, height: 46, rx: 14, fill: right ? '#1f6fe0' : '#2b3447' }, b)
      g.bubbles.push(b)
    }
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -220, y: 192, width: 440, height: 104, rx: 14, fill: '#fbf8f0', stroke: '#1f6fe0', 'stroke-width': 8 }, g.tag)
    txt(g.tag, '4 ANS', { x: 0, y: 248, 'font-size': 50, fill: '#0e5d78' })
    txt(g.tag, 'TOUS LES JOURS', { x: 0, y: 284, 'font-size': 26, fill: '#0e5d78' })
  })

  // 08 · le message de sa fille, et ce qui est parti après.
  const message = prop((g) => {
    svg('rect', { x: -250, y: -340, width: 500, height: 700, rx: 44, fill: '#1b2130', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -210, y: -286, width: 420, height: 620, rx: 18, fill: '#0f1a2c', stroke: '#3e5e72', 'stroke-width': 5 }, g)
    txt(g, 'SA FILLE', { x: 0, y: -228, 'font-size': 36, fill: '#8fb4cf' })
    mono(g, '2021', { x: 0, y: -186, 'font-size': 28, fill: '#5b7a90' })
    g.bulle = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -186, y: -152, width: 372, height: 148, rx: 18, fill: '#fbf8f0' }, g.bulle)
    txt(g.bulle, 'maman,', { x: 0, y: -98, 'font-size': 40, fill: '#10121a' })
    txt(g.bulle, 'c’est une arnaque', { x: 0, y: -48, 'font-size': 36, fill: '#10121a' })
    g.suite = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -186, y: 20, width: 372, height: 84, rx: 14, fill: '#2b3447' }, g.suite)
    txt(g.suite, 'ELLE A CONTINUÉ 2 ANS', { x: 0, y: 72, 'font-size': 30, fill: '#cfd8e8' })
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -214, y: 152, width: 428, height: 154, rx: 16, fill: '#e5484d' }, g.tag)
    txt(g.tag, '1 900 000 €', { x: 0, y: 230, 'font-size': 62, fill: '#fff' })
    txt(g.tag, 'APRÈS CE MESSAGE', { x: 0, y: 282, 'font-size': 28, fill: '#ffd9da' })
  })

  // 09 · la boucle : encore un virement, et je te rembourse tout.
  const boucle = prop((g) => {
    svg('circle', { cx: 0, cy: 0, r: 290, fill: '#1a1024', stroke: '#b3232b', 'stroke-width': 10 }, g)
    g.arrows = []
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 - Math.PI / 2
      g.arrows.push(svg('path', {
        d: 'M -26 0 L 26 0 M 8 -16 L 26 0 L 8 16',
        fill: 'none', stroke: '#e5484d', 'stroke-width': 11, 'stroke-linecap': 'round',
        transform: `translate(${(290 * Math.cos(a)).toFixed(1)} ${(290 * Math.sin(a)).toFixed(1)}) rotate(${((a * 180) / Math.PI + 90).toFixed(1)})`,
        opacity: 0.25,
      }, g))
    }
    txt(g, '« ENCORE UN', { x: 0, y: -74, 'font-size': 50, fill: '#fff' })
    txt(g, 'VIREMENT ET JE TE', { x: 0, y: -14, 'font-size': 44, fill: '#fff' })
    txt(g, 'REMBOURSE TOUT »', { x: 0, y: 46, 'font-size': 44, fill: '#ffd166' })
  })

  // 10 · le bulletin de paie de Kaddour, et le virement du même mois.
  const bulletin = prop((g) => {
    const b = svg('g', { transform: 'translate(-168 0) rotate(-4)' }, g)
    svg('rect', { x: -200, y: -270, width: 400, height: 540, rx: 10, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 8 }, b)
    svg('rect', { x: -200, y: -270, width: 400, height: 74, rx: 10, fill: '#1d2a5c' }, b)
    txt(b, 'BULLETIN DE PAIE', { x: 0, y: -220, 'font-size': 30, fill: '#fff' })
    txt(b, 'M. KADDOUR', { x: 0, y: -156, 'font-size': 36, fill: '#1d2a5c' })
    for (let k = 0; k < 7; k++) svg('rect', { x: -168, y: -112 + k * 42, width: 336 - (k % 2) * 110, height: 11, rx: 5, fill: '#aeb8c8' }, b)
    g.dernier = svg('g', { opacity: 0, transform: 'translate(-168 150) rotate(-11)' }, g)
    svg('rect', { x: -138, y: -40, width: 276, height: 80, rx: 8, fill: 'none', stroke: '#e5484d', 'stroke-width': 8 }, g.dernier)
    txt(g.dernier, 'LE DERNIER', { x: 0, y: 14, 'font-size': 44, fill: '#e5484d' })
    g.vir = svg('g', { opacity: 0, transform: 'translate(190 40) rotate(5)' }, g)
    svg('rect', { x: -186, y: -120, width: 372, height: 240, rx: 12, fill: '#0e1626', stroke: '#5e9bf0', 'stroke-width': 8 }, g.vir)
    txt(g.vir, 'LE MÊME MOIS', { x: 0, y: -58, 'font-size': 30, fill: '#9fc2f0' })
    txt(g.vir, '300 000 €', { x: 0, y: 36, 'font-size': 72, fill: '#fff' })
    txt(g.vir, 'VIRÉS À SOTRALU', { x: 0, y: 92, 'font-size': 26, fill: '#e5484d' })
  })

  // 11 · l'appartement de sa mère, vendu, et le crédit à son nom.
  const appart = prop((g) => {
    svg('rect', { x: -290, y: -300, width: 580, height: 420, rx: 12, fill: '#2b3447', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('path', { d: 'M -330 -300 L 0 -430 L 330 -300 Z', fill: '#3a4459', stroke: '#10121a', 'stroke-width': 9 }, g)
    for (let k = 0; k < 6; k++) {
      svg('rect', { x: -230 + (k % 3) * 160, y: -250 + Math.floor(k / 3) * 170, width: 110, height: 120, rx: 8, fill: '#1a2238', stroke: '#49567a', 'stroke-width': 5 }, g)
    }
    svg('rect', { x: -60, y: 0, width: 120, height: 120, rx: 6, fill: '#15101a', stroke: '#49567a', 'stroke-width': 5 }, g)
    g.vendu = svg('g', { opacity: 0, transform: 'translate(0 -116) rotate(-8)' }, g)
    svg('rect', { x: -220, y: -56, width: 440, height: 112, rx: 10, fill: '#b3232b', stroke: '#10121a', 'stroke-width': 8 }, g.vendu)
    txt(g.vendu, 'VENDU', { x: 0, y: 20, 'font-size': 76, fill: '#fff' })
    txt(g, 'L’APPARTEMENT DE SA MÈRE', { x: 0, y: 174, 'font-size': 32, fill: '#cfd8e8' })
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -260, y: 212, width: 520, height: 134, rx: 16, fill: '#fbf8f0', stroke: '#b3232b', 'stroke-width': 9 }, g.tag)
    txt(g.tag, '90 000 €', { x: 0, y: 290, 'font-size': 74, fill: '#b3232b' })
    txt(g.tag, 'DE CRÉDIT À SON NOM', { x: 0, y: 334, 'font-size': 28, fill: '#b3232b' })
  })

  // 12 · les barreaux et la peine requise.
  const barreaux = prop((g) => {
    svg('rect', { x: -330, y: -250, width: 660, height: 500, rx: 16, fill: '#0b0f22', stroke: '#10121a', 'stroke-width': 9 }, g)
    for (let k = 0; k < 7; k++) svg('rect', { x: -288 + k * 92, y: -250, width: 26, height: 500, rx: 13, fill: 'url(#bar)', opacity: 0.85 }, g)
    g.peine = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -250, y: -90, width: 500, height: 180, rx: 18, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 9 }, g.peine)
    txt(g.peine, '7 ANS', { x: 0, y: 40, 'font-size': 130, fill: '#fff' })
  })

  // 13 · le choc des deux chiffres.
  const choc = prop((g) => {
    for (const [s, top, bot, fill, ts] of [[-1, '7', 'ANS DE PRISON', '#e5484d', 170], [1, '0 €', 'SUR SON COMPTE', '#ffd166', 120]]) {
      const b = svg('g', { transform: `translate(${s * 250} 0) rotate(${s * 4})` }, g)
      svg('rect', { x: -200, y: -190, width: 400, height: 380, rx: 26, fill: '#0b0f22', stroke: fill, 'stroke-width': 10 }, b)
      txt(b, top, { x: 0, y: 40, 'font-size': ts, fill })
      txt(b, bot, { x: 0, y: 130, 'font-size': 36, fill: '#fff' })
    }
    svg('path', { d: 'M -20 -210 L 30 -60 L -24 -40 L 26 210 L -10 60 L 36 40 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 7 }, g)
  })

  return { procBg, avoBg, hotBg, hotFill, proc, avo, virements, solde, licencies, inconnu, message, boucle, bulletin, appart, barreaux, choc }
})

// ------------------------------------------------- 5 · la sortie : le vote, l'abonnement

const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, BRIG_BOX)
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
const T_TROIS = Wd('01', 'trois')
const T_LETTRE = Wd('01', 'lettre')
fs(tag('21 H 40 · SERVICE COMPTA', 'pill', { t0: 0, t1: T_TROIS - 0.1, y: 250, rot: -2 }), 48)
fs(tag('3 100 000 €', 'slam yellow', { t0: T_TROIS - 0.06, t1: Wd('01', 'lentreprise') - 0.1, y: 250, rot: -3, from: 2.4, dur: 0.2 }), 92)
fs(tag('À SON EMPLOYEUR · 22 ANS DE MAISON', 'pill', { t0: Wd('01', 'lentreprise') - 0.06, t1: T_LETTRE - 0.1, y: 250, rot: -2 }), 40)
fs(tag('UNE LETTRE EN MOINS', 'stamp', { t0: T_LETTRE - 0.05, t1: SEC.bureau.t1, y: 246, rot: -5, from: 2.6, dur: 0.2 }), 62)

// --- La preuve : les deux factures, une lettre d'écart.
const T_FAUX = Wd('02', 'sotralu', 1)
const T_COMPTE = Wd('02', 'compte')
const T_SIEN = Wd('02', 'sien')
fs(tag('SOTRALUX', 'pill', { t0: Wd('02', 'sotralux') - 0.05, t1: T_FAUX - 0.1, y: 250, rot: -2 }), 60)
fs(tag('SOTRALU', 'slam white', { t0: T_FAUX - 0.06, t1: Wd('02', 'meme') - 0.1, y: 250, rot: -3, from: 2.4, dur: 0.2 }), 80)
fs(tag('MÊME ADRESSE · MÊME LOGO', 'pill yellow', { t0: Wd('02', 'meme') - 0.06, t1: T_COMPTE - 0.1, y: 250, rot: -2 }), 44)
fs(tag('SAUF LE NUMÉRO DE COMPTE', 'slam yellow', { t0: T_COMPTE - 0.06, t1: T_SIEN - 0.08, y: 252, rot: -3, from: 2.4, dur: 0.2 }), 54)
fs(tag("C'ÉTAIT LE SIEN", 'stamp', { t0: T_SIEN - 0.06, t1: SEC.factures.t1, y: 252, rot: -6, from: 2.8, dur: 0.2 }), 66)

// --- La fiche.
fs(tag('JUGÉE', 'stamp', { t0: Wd('03', 'risque') - 0.05, t1: SEC.fiche.t1, x: 790, y: 516, rot: -12, from: 2.8, dur: 0.2 }), 96)

// --- Le duel.
fs(tag("UNE SOCIÉTÉ QUI N'EXISTE PAS", 'pill', { t0: Wd('04', 'societe') - 0.1, t1: Wd('04', 'cent') - 0.1, y: 250, rot: -2 }), 42)
fs(tag('147 VIREMENTS', 'slam white', { t0: Wd('04', 'cent') - 0.06, t1: E('04') + 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 78)
fs(tag('3 100 000 € ENTRE SES MAINS', 'pill', { t0: S('05') + 0.05, t1: Wd('05', 'quatre') - 0.1, y: 250, rot: -2 }), 44)
fs(tag('18 LICENCIÉS', 'pill', { t0: S('06') + 0.05, t1: Wd('06', 'trente') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('31 ANS DANS LA BOÎTE', 'slam white', { t0: Wd('06', 'trente') - 0.06, t1: E('06') + 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 64)
fs(tag('UN HOMME JAMAIS RENCONTRÉ', 'pill', { t0: Wd('07', 'homme') - 0.1, t1: Wd('07', 'quatre') - 0.1, y: 250, rot: -2 }), 44)
fs(tag('4 ANS DE MESSAGES', 'slam yellow', { t0: Wd('07', 'quatre') - 0.06, t1: E('07') + 0.1, y: 254, rot: -3, from: 2.6, dur: 0.2 }), 68)
fs(tag("SA FILLE L'AVAIT PRÉVENUE", 'pill', { t0: S('08') + 0.05, t1: Wd('08', 'maman') - 0.1, y: 250, rot: -2 }), 46)
fs(tag("« C'EST UNE ARNAQUE »", 'slam yellow', { t0: Wd('08', 'maman') - 0.06, t1: Wd('08', 'million') - 0.1, y: 252, rot: -3, from: 2.4, dur: 0.2 }), 58)
fs(tag('1 900 000 € APRÈS', 'slam white', { t0: Wd('08', 'million') - 0.06, t1: E('08') + 0.1, y: 254, rot: -3, from: 2.6, dur: 0.2 }), 70)
fs(tag('« ENCORE UN VIREMENT »', 'pill yellow', { t0: Wd('09', 'encore') - 0.1, t1: Wd('09', 'sarreter') - 0.1, y: 250, rot: -2 }), 46)
fs(tag("S'ARRÊTER = TOUT PERDRE", 'slam white', { t0: Wd('09', 'sarreter') - 0.06, t1: E('09') + 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 58)
fs(tag('ELLE FAISAIT LEURS FICHES DE PAIE', 'pill', { t0: S('10') + 0.05, t1: Wd('10', 'vire') - 0.1, y: 250, rot: -2 }), 40)
fs(tag('300 000 € LE MÊME MOIS', 'slam white', { t0: Wd('10', 'vire') - 0.06, t1: E('10') + 0.1, y: 254, rot: -3, from: 2.6, dur: 0.2 }), 58)
fs(tag('SON ARGENT À ELLE AUSSI', 'pill', { t0: S('11') + 0.05, t1: Wd('11', 'quatre') - 0.1, y: 250, rot: -2 }), 48)
fs(tag('90 000 € DE CRÉDIT', 'slam yellow', { t0: Wd('11', 'quatre') - 0.06, t1: E('11') + 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 70)
fs(tag('3 100 000 € · 147 VIREMENTS · 18 LICENCIÉS', 'pill', { t0: S('12') + 0.05, t1: E('12') + 0.1, y: 250, rot: -2 }), 32)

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

const T_FREEZE = T_FAUX + 0.22
const IMPACTS = [
  [0.05, 8],
  [T_TROIS - 0.06, 14],
  [T_LETTRE - 0.05, 14],
  [T_FREEZE, 12],
  [T_COMPTE - 0.06, 12],
  [T_SIEN - 0.06, 16],
  [Wd('03', 'risque') - 0.05, 16],
  [Wd('04', 'cent') - 0.06, 12],
  [Wd('05', 'quatre') - 0.06, 14],
  [Wd('06', 'trente') - 0.06, 10],
  [Wd('07', 'quatre') - 0.06, 10],
  [Wd('08', 'maman') - 0.06, 12],
  [Wd('08', 'million') - 0.06, 14],
  [Wd('09', 'sarreter') - 0.06, 12],
  [Wd('10', 'vire') - 0.06, 14],
  [Wd('11', 'quatre') - 0.06, 10],
  [Wd('12', 'requiers') - 0.06, 14],
  [Wd('13', 'centime') - 0.06, 16],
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
  freeze.setAttribute('display', 'none')

  if (cur === BUREAU) {
    // Un seul plan tenu : la caméra part serrée sur les deux factures posées
    // sous la lampe, puis recule jusqu'à la découvrir seule dans l'étage noir.
    const pull = prog(t, 0.35, 4.3, ease.io3)
    cam(BUREAU, t, {
      zoom: lerp(1.45, 1.02, pull),
      cx: lerp(580, 540, pull),
      cy: lerp(1330, 1010, pull),
      push: 0.004,
      hand: 1.8,
      rot: lerp(-0.6, 0, pull),
    })
    // Brigitte, à son poste : elle tape, la tête penchée vers l'écran.
    const tape = Math.sin(t * 9.2)
    BUREAU.brigitte.update(t, {
      x: BRIG_X,
      y: BRIG_Y,
      scale: BRIG_S,
      brows: 'determined',
      look: [-0.46 + 0.12 * pull, 0.34 - 0.2 * pull],
      armR: [0.22 + 0.04 * tape, 1.2 - 0.04 * tape],
      armL: [0.26 - 0.03 * tape, 1.16 + 0.03 * tape],
      seed: 3.1,
      headTilt: -0.1,
      headNod: 0.03 * Math.sin(t * 1.4),
      breathe: 1.3,
    })
    // L'écran et la lampe : les deux seules lumières de l'étage.
    BUREAU.P.dalle.setAttribute('opacity', (0.9 + 0.1 * Math.sin(t * 2.7)).toFixed(3))
    BUREAU.P.cone.setAttribute('opacity', (0.8 + 0.06 * Math.sin(t * 1.7) + 0.03 * Math.sin(t * 11.3)).toFixed(3))
    // Le surlignage sur le X qui manque, à l'instant où le narrateur le dit.
    const xm = Math.min(1, popS(t, T_LETTRE - 0.1, Infinity, 0.2))
    BUREAU.P.fA.mark.setAttribute('opacity', (0.95 * xm).toFixed(3))
    // La poussière dans le cône de la lampe.
    BUREAU.motes.forEach((o) => {
      const u = (o.y + t * o.sp) % 1
      place(o.el, o.x + 40 * Math.sin(t * 0.5 + o.ph), lerp(1480, 980, u), 1)
      o.el.setAttribute('opacity', (o.a * Math.sin(Math.PI * u)).toFixed(3))
    })
  }

  if (cur === FACT) {
    // Les deux factures sont tenues plein cadre, au-dessus de l'étage resté en fond.
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.4
    const tt = frozen ? T_FREEZE : t
    cam(FACT, tt, { zoom: 1.06, cx: 540, cy: 1010, push: 0.004, hand: 2.2 })
    const inn = Math.min(1, popS(tt, S('02') - 0.05, Infinity, 0.3))
    const out = prog(tt, E('02') - 0.3, 0.3, ease.in3)
    show(FACT.duo, inn > 0.01)
    if (inn > 0.01) {
      place(FACT.duo, 540, lerp(2120, 936, inn) - 1100 * out + 8 * Math.sin(tt * 2.0), inn, -1.5 + 1.2 * Math.sin(tt * 1.5))
    }
    // Le X qui manque, surligné en jaune sur le vrai nom.
    const xm = Math.min(1, popS(tt, T_FAUX - 0.08, Infinity, 0.2))
    FACT.A.mark.setAttribute('opacity', (0.95 * xm).toFixed(3))
    // Le numéro de compte : la seule autre différence, et celle qui compte.
    const ib = Math.min(1, popS(tt, T_COMPTE - 0.1, Infinity, 0.22))
    FACT.B.hl.setAttribute('opacity', (0.85 * ib).toFixed(3))
    FACT.B.num.setAttribute('fill', ib > 0.4 ? '#fff' : '#2b3a52')
    // Le cachet « PAYÉ » sur la fausse, puis le tampon.
    const pa = Math.min(1, popS(tt, T_SIEN - 0.1, Infinity, 0.24))
    FACT.B.paye.setAttribute('opacity', pa.toFixed(3))
    FACT.tampon.setAttribute('opacity', pa.toFixed(3))
    FACT.tampon.setAttribute('transform', `translate(0 384) rotate(-9) scale(${(0.7 + 0.3 * pa).toFixed(3)})`)
    FACT.brigitte.update(tt, {
      x: BRIG_X, y: BRIG_Y, scale: BRIG_S, brows: 'determined',
      look: [-0.4, 0.3], armR: [0.22, 1.2], armL: [0.26, 1.16],
      seed: 3.1, headTilt: -0.1, breathe: 1.3,
    })
    FACT.P.cone.setAttribute('opacity', (0.8 + 0.06 * Math.sin(tt * 1.7)).toFixed(3))
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.brigitte.update(t, { x: 0, y: -120, scale: 0.62, brows: 'neutral', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['brigitte', 'cinquante', 'vingtdeux', 'aujourdhui']
    FICHE.rows.forEach((g, k) => {
      const s = Math.min(1, popS(t, Wd('03', keys[k]) - 0.1, Infinity, 0.3))
      g.setAttribute('opacity', s)
      g.setAttribute('transform', `translate(0 ${(1 - s) * 30})`)
    })
    FICHE.charge.setAttribute('opacity', Math.min(1, popS(t, Wd('03', 'risque') - 0.1, Infinity, 0.3)))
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
    if (prop(TRIB.virements, id === '04', S('04') - 0.1, E('04') + 0.05, 540, 580, 0.68) > 0) {
      const u = prog(t, S('04') + 0.3, 2.4, ease.out3)
      TRIB.virements.cells.forEach((c, k) => c.setAttribute('fill', k < u * 147 ? '#5e9bf0' : '#1b2a46'))
      TRIB.virements.tag.setAttribute('opacity', t > Wd('04', 'cent') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.solde, id === '05', S('05') - 0.1, E('05') + 0.05, 540, 580, 0.68) > 0) {
      TRIB.solde.passe.setAttribute('opacity', t > S('05') + 0.15 ? 1 : 0)
      TRIB.solde.tag.setAttribute('opacity', t > Wd('05', 'quatre') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.licencies, id === '06', S('06') - 0.1, E('06') + 0.05, 540, 580, 0.68) > 0) {
      const u = prog(t, S('06') + 0.1, 1.1, ease.out3)
      TRIB.licencies.figs.forEach((f, k) => f.setAttribute('opacity', clamp(u * 19 - k).toFixed(3)))
      TRIB.licencies.tag.setAttribute('opacity', t > Wd('06', 'trente') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.inconnu, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 580, 0.7) > 0) {
      TRIB.inconnu.bubbles.forEach((b, k) => b.setAttribute('opacity', t > S('07') + 0.3 + k * 0.22 ? 1 : 0))
      TRIB.inconnu.tag.setAttribute('opacity', t > Wd('07', 'quatre') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.message, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 580, 0.66) > 0) {
      TRIB.message.bulle.setAttribute('opacity', t > Wd('08', 'maman') - 0.1 ? 1 : 0)
      TRIB.message.suite.setAttribute('opacity', t > Wd('08', 'continue') - 0.1 ? 1 : 0)
      TRIB.message.tag.setAttribute('opacity', t > Wd('08', 'million') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.boucle, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 600, 0.8) > 0) {
      const u = (t - S('09')) * 3
      TRIB.boucle.arrows.forEach((ar, k) => ar.setAttribute('opacity', (0.2 + 0.75 * Math.max(0, Math.sin(u - k * 0.6)) ** 3).toFixed(3)))
    }
    if (prop(TRIB.bulletin, id === '10', S('10') - 0.1, E('10') + 0.05, 540, 600, 0.62) > 0) {
      TRIB.bulletin.dernier.setAttribute('opacity', t > Wd('10', 'derniere') - 0.1 ? 1 : 0)
      TRIB.bulletin.vir.setAttribute('opacity', t > Wd('10', 'vire') - 0.1 ? 1 : 0)
    }
    if (prop(TRIB.appart, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 580, 0.66) > 0) {
      TRIB.appart.vendu.setAttribute('opacity', t > Wd('11', 'vendu') - 0.1 ? 1 : 0)
      TRIB.appart.tag.setAttribute('opacity', t > Wd('11', 'quatre') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.barreaux, id === '12', S('12') - 0.1, E('12') + 0.05, 540, 600, 0.76) > 0) {
      TRIB.barreaux.peine.setAttribute('opacity', t > Wd('12', 'requiers') - 0.1 ? 1 : 0)
    }
    prop(TRIB.choc, id === '13', Wd('13', 'sept') - 0.15, E('13') + 0.1, 540, 600, 0.68)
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
  updateGrain(t, cur === FACT ? 16 : cur === BUREAU ? 17 : 13)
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
