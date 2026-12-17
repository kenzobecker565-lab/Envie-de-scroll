/**
 * ============================================================================
  *  « Affaire Classée ? » — Le thermomètre (1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  Dans une crèche, une auxiliaire garde toute la journée un bébé à 39 de
 *  fièvre et écrit « 36,8 » sur le cahier : un jour d'absence de plus et sa
 *  mère, caissière seule, perdait son travail. Dans la même salle, Lou,
 *  quatre mois, prématurée, attrape la bronchiolite.
 *
 *  1. L'ouverture : la salle de la crèche. Un seul tableau, tenu ; le
 *     thermomètre passe de la main de Stéphanie au front d'Adam.
 *  2. La preuve : le cahier de transmissions, « 36,8 ».
 *  3. Sa fiche : STÉPHANIE, 38 ans, auxiliaire depuis 14 ans.
 *  4. Le procès : un encart par réplique.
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
// La forêt de la colonie : le ciel, l'herbe.
grad('murHop', [[0, '#fde3c3'], [1, '#f6cf9f']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('solHop', [[0, '#d9a46a'], [1, '#b47a43']], { x1: 0, y1: 0, x2: 0, y2: 1 })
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

// ------------------------------- 1 · la salle de la crèche
//
// Un seul tableau, tenu. Adam dans son lit à barreaux au fond, Lou dans son
// transat à gauche, Stéphanie à droite avec le thermomètre. La table à
// langer, au premier plan, coupe tout le monde à la taille.

const COMPTOIR = 1330 // le haut de la table, au premier plan
const SOL = 1500

const LA_S = 0.86
const LA_X = 820
const LA_Y = COMPTOIR - 340 * LA_S
const MERE_S = 0.4
const MERE_X = 220
const MERE_Y = 1140
const FI_S = 0.42
const FI_X = 540
const FI_Y = 1010

const LA = { robe: '#f6a5b8', jabot: false, collar: '#e07a95', hair: 'bun', hairColor: '#2b1a10', female: true, skin: '#c98d62', iris: '#2b1d12' }
const LA_BOX = LA
// Lou, quatre mois, dans le transat.
const MERE = { robe: '#ffd6e4', jabot: false, collar: null, hair: 'short', hairColor: '#c99a6a', female: true, skin: '#f3cfb0', iris: '#2b1d12' }
// Adam, fiévreux, dans son lit.
const FI = { robe: '#ffe08a', jabot: false, collar: null, hair: 'short', hairColor: '#3b2416', female: false, skin: '#f0b494', iris: '#2b1d12' }

// Le thermomètre frontal, l'écran en rouge.
function thermo(parent, x, y, s = 1, r = 0, label = '39,2 °C') {
  const g = svg('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${s})` }, parent)
  const ink = { stroke: '#10121a', 'stroke-width': 7 }
  svg('rect', { x: -40, y: 40, width: 80, height: 190, rx: 30, fill: '#fbf8f0', ...ink }, g)
  svg('rect', { x: -150, y: -90, width: 300, height: 150, rx: 40, fill: '#fbf8f0', ...ink }, g)
  svg('rect', { x: -118, y: -62, width: 236, height: 94, rx: 14, fill: '#ffe1e1', stroke: '#e5484d', 'stroke-width': 6 }, g)
  txt(g, label, { x: 0, y: 2, 'font-size': 52, fill: '#b3232b' })
  return g
}

// La salle : le mur pêche, la fenêtre de jour, la guirlande, l'horloge.
function cuisineFond(L) {
  svg('rect', { x: -900, y: -600, width: 3000, height: 2400, fill: 'url(#murHop)' }, L.far)
  const ink = { stroke: '#2a1a10', 'stroke-width': 7 }
  // La fenêtre, le jour.
  svg('rect', { x: -40, y: 300, width: 330, height: 420, rx: 14, fill: '#9fd3f0', ...ink }, L.far)
  svg('circle', { cx: 190, cy: 400, r: 46, fill: '#ffd166' }, L.far)
  svg('path', { d: 'M 125 300 L 125 720 M -40 510 L 290 510', stroke: '#2a1a10', 'stroke-width': 10 }, L.far)
  // La guirlande de fanions.
  svg('path', { d: 'M 330 680 Q 700 760 1100 670', fill: 'none', stroke: '#2a1a10', 'stroke-width': 5 }, L.far)
  ;['#e5484d', '#ffd166', '#5e9bf0', '#2f9f6a', '#f6a5b8', '#e5484d'].forEach((c, k) => {
    const x = 380 + k * 125
    const y = 700 + 50 * Math.sin(Math.PI * (k + 0.5) / 6)
    svg('path', { d: `M ${x - 34} ${y} L ${x + 34} ${y} L ${x} ${y + 70} Z`, fill: c, stroke: '#2a1a10', 'stroke-width': 5 }, L.far)
  })
  // L'horloge : il est quatorze heures.
  svg('circle', { cx: 830, cy: 500, r: 90, fill: '#fbf8f0', ...ink }, L.far)
  svg('path', { d: 'M 830 500 L 830 432 M 830 500 L 880 520', stroke: '#2a1a10', 'stroke-width': 9, 'stroke-linecap': 'round' }, L.far)
  svg('rect', { x: -900, y: 1080, width: 3000, height: 1400, fill: 'url(#solHop)' }, L.far)
  // La tête du lit à barreaux, derrière Adam.
  svg('rect', { x: 370, y: 860, width: 340, height: 60, rx: 18, fill: '#e9d3b4', ...ink }, L.mid)
}

// Les barreaux du lit, dessinés après Adam : on ne voit que le buste.
function couverture(L) {
  const ink = { stroke: '#2a1a10', 'stroke-width': 7 }
  svg('rect', { x: 360, y: 1040, width: 360, height: 130, rx: 16, fill: '#fbf8f0', ...ink }, L.actor)
  for (let k = 0; k < 7; k++) svg('rect', { x: 380 + k * 52, y: 1030, width: 14, height: 160, rx: 7, fill: '#e9d3b4', stroke: '#2a1a10', 'stroke-width': 4 }, L.actor)
  svg('rect', { x: 360, y: 1018, width: 360, height: 26, rx: 12, fill: '#e9d3b4', ...ink }, L.actor)
  // Le transat de Lou.
  svg('path', { d: 'M 60 1200 Q 220 1300 380 1200 L 380 1330 L 60 1330 Z', fill: '#5e9bf0', ...ink }, L.actor)
}

// La table à langer, au premier plan.
function premierPlan(L) {
  const g = svg('g', {}, L.front)
  const ink = { stroke: '#2a1a10', 'stroke-width': 8 }
  svg('rect', { x: -60, y: COMPTOIR, width: 1200, height: 56, rx: 12, fill: '#f4efe6', ...ink }, g)
  svg('rect', { x: -60, y: COMPTOIR - 14, width: 1200, height: 28, rx: 10, fill: '#ffd6e4', ...ink }, g)
  for (const x of [160, 900]) svg('rect', { x: x - 18, y: COMPTOIR + 56, width: 36, height: 700, fill: '#e9d3b4', ...ink }, g)
  return g
}

const ACCUEIL = scene('accueil', (L) => {
  bg(L, '#fde3c3')
  cuisineFond(L)
  const fille = makePerson(L.actor, FI)
  const mere = makePerson(L.actor, MERE)
  couverture(L)
  const laetitia = makePerson(L.actor, LA)
  premierPlan(L)
  const poignet = svg('g', {}, L.front)
  poignet.b = thermo(poignet, 0, 0, 1)
  return { fille, mere, laetitia, poignet }
})

// -------------------- 2 · la preuve : le cahier de transmissions

const ECRAN = scene('ecran', (L, sec, G) => {
  bg(L, '#fde3c3')
  cuisineFond(L)
  const fille = makePerson(L.actor, FI)
  const mere = makePerson(L.actor, MERE)
  couverture(L)
  const laetitia = makePerson(L.actor, LA)
  const poignet = svg('g', { display: 'none' }, L.actor)
  premierPlan(L)
  const duo = svg('g', {}, G)
  const ink = { stroke: '#10121a', 'stroke-width': 9 }
  svg('rect', { x: -420, y: -380, width: 840, height: 760, rx: 30, fill: '#5e9bf0', ...ink }, duo)
  svg('rect', { x: -380, y: -340, width: 760, height: 680, rx: 14, fill: '#fbf8f0' }, duo)
  for (let k = 0; k < 6; k++) svg('circle', { cx: -330 + k * 132, cy: -380, r: 16, fill: '#c3ccd8', stroke: '#10121a', 'stroke-width': 5 }, duo)
  txt(duo, 'CAHIER DE TRANSMISSIONS', { x: 0, y: -270, 'font-size': 42, fill: '#1d2a5c' })
  mono(duo, 'ADAM · 14 MOIS', { x: 0, y: -215, 'font-size': 30, fill: '#5e6b82' })
  const rowsDef = [['REPAS', 'TOUT MANGÉ'], ['SIESTE', '1 H 30'], ['HUMEUR', 'CALME']]
  rowsDef.forEach(([a, b], k) => {
    const y = -130 + k * 100
    svg('line', { x1: -350, y1: y + 40, x2: 350, y2: y + 40, stroke: '#c3ccd8', 'stroke-width': 4 }, duo)
    mono(duo, a, { x: -200, y: y + 12, 'font-size': 36, fill: '#1d2a5c' })
    mono(duo, b, { x: 170, y: y + 12, 'font-size': 34, fill: '#2b3448' })
  })
  // La ligne mensongère : la température.
  const curseur = svg('g', { opacity: 0 }, duo)
  svg('rect', { x: -350, y: 136, width: 700, height: 92, rx: 12, fill: '#fff4cc', stroke: '#e5a400', 'stroke-width': 6 }, curseur)
  mono(curseur, 'TEMPÉRATURE', { x: -170, y: 194, 'font-size': 34, fill: '#1d2a5c' })
  mono(curseur, '36,8', { x: 190, y: 198, 'font-size': 52, fill: '#1d2a5c' })
  const rouge = svg('g', { opacity: 0, transform: 'translate(190 182)' }, duo)
  svg('ellipse', { cx: 0, cy: 0, rx: 120, ry: 66, fill: 'none', stroke: '#e5484d', 'stroke-width': 10 }, rouge)
  const vert = svg('g', { opacity: 0, transform: 'translate(40 300) rotate(-5)' }, duo)
  svg('rect', { x: -280, y: -50, width: 560, height: 100, rx: 14, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 7 }, vert)
  txt(vert, 'EN VRAI : 39,2 °C', { x: 0, y: 18, 'font-size': 52, fill: '#fff' })
  const sans = svg('g', {}, duo)
  const zip = svg('g', {}, duo)
  return { fille, mere, laetitia, poignet, duo, vert, rouge, curseur, sans, zip }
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
    ['STÉPHANIE', 76, '#1d2a5c'],
    ['38 ANS', 56, '#1d2a5c'],
    ['AUXILIAIRE EN CRÈCHE', 44, '#1d2a5c'],
    ['14 ANS · 0 INCIDENT', 46, '#1d2a5c'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -374, y: 396, width: 748, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'BLESSURES INVOLONTAIRES', { x: 0, y: 444, 'font-size': 34, fill: '#e5484d' })
  txt(charge, 'ELLE RISQUE 2 ANS', { x: 0, y: 500, 'font-size': 44, fill: '#10121a' })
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

  // 04 · dans la même salle, Lou, quatre mois, née prématurée.
  const garnier = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    g.photo = svg('g', { opacity: 0 }, g)
    polaroid(g.photo, -130, -30, -5, 'LOU, 4 MOIS')
    g.quarante = svg('g', { transform: 'translate(150 150) rotate(5)', opacity: 0 }, g)
    svg('rect', { x: -150, y: -70, width: 300, height: 140, rx: 14, fill: '#f6a5b8', ...ink(7) }, g.quarante)
    txt(g.quarante, 'NÉE', { x: 0, y: -14, 'font-size': 40, fill: '#10121a' })
    txt(g.quarante, 'PRÉMATURÉE', { x: 0, y: 40, 'font-size': 40, fill: '#10121a' })
    g.h = svg('g', {}, g)
  })

  // 05 · la mère d'Adam : caissière, seule, trois avertissements en un mois.
  const oxygene = prop((g) => {
    panel(g, '#5e9bf0', '#0e1626')
    g.n = svg('g', {}, g)
    g.alarme = svg('g', {}, g)
    g.rows = [['CAISSIÈRE', 'SEULE AVEC 2 ENFANTS', '#ffd166', 90], ['3 AVERTISSEMENTS', 'EN UN MOIS', '#e5484d', 62]].map(([a, b, c, px], k) => {
      const r = svg('g', { transform: `translate(0 ${-130 + k * 250})`, opacity: 0 }, g)
      txt(r, a, { x: 0, y: 0, 'font-size': px, fill: c })
      txt(r, b, { x: 0, y: 66, 'font-size': 42, fill: '#fff' })
      return r
    })
  })

  // 06 · Adam : bronchiolite ; trois jours plus tard, Lou, six jours sous oxygène.
  const infarctus = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    polaroid(g, -150, -40, -5, 'LOU, 4 MOIS')
    g.h = svg('g', {}, g)
    g.x = svg('g', { opacity: 0, transform: 'translate(-150 210) rotate(-3)' }, g)
    svg('rect', { x: -150, y: -34, width: 300, height: 68, rx: 12, fill: '#e5484d', ...ink(5) }, g.x)
    txt(g.x, 'BRONCHIOLITE', { x: 0, y: 16, 'font-size': 36, fill: '#fff' })
    g.coeur = svg('g', { opacity: 0, transform: 'translate(160 -20)' }, g)
    svg('rect', { x: -140, y: -130, width: 280, height: 260, rx: 18, fill: '#eef4fb', ...ink(6) }, g.coeur)
    txt(g.coeur, '6 JOURS', { x: 0, y: -40, 'font-size': 60, fill: '#1d2a5c' })
    svg('rect', { x: -110, y: 0, width: 220, height: 90, rx: 14, fill: '#5e9bf0' }, g.coeur)
    txt(g.coeur, 'OXYGÈNE', { x: 0, y: 60, 'font-size': 44, fill: '#fff' })
  })

  // 07 · en octobre, renvoyé chez lui ; gardé par sa sœur de onze ans.
  const rapport = prop((g) => {
    panel(g, '#ffd166', '#1a1408')
    const c = svg('g', { transform: 'translate(0 -100)' }, g)
    svg('rect', { x: -200, y: -130, width: 400, height: 260, rx: 18, fill: '#fbf8f0', ...ink(7) }, c)
    svg('rect', { x: -200, y: -130, width: 400, height: 70, rx: 18, fill: '#e5484d' }, c)
    txt(c, 'OCTOBRE', { x: 0, y: -80, 'font-size': 44, fill: '#fff' })
    g.crise = svg('g', { opacity: 0 }, c)
    txt(g.crise, 'ADAM :', { x: 0, y: 10, 'font-size': 44, fill: '#1d2a5c' })
    txt(g.crise, 'RENVOYÉ', { x: 0, y: 90, 'font-size': 70, fill: '#b3232b' })
    g.rea = svg('g', { transform: 'translate(0 190) rotate(-3)', opacity: 0 }, g)
    svg('rect', { x: -290, y: -60, width: 580, height: 120, rx: 14, fill: '#1d2a5c', ...ink(6) }, g.rea)
    txt(g.rea, 'SA SŒUR : 11 ANS', { x: 0, y: 20, 'font-size': 54, fill: '#fff' })
  })

  // 08 · le règlement signé : au-dessus de 38,5, l'enfant rentre.
  const couvreur = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    const p = papier(g, 0, -20, 480, 440, -2)
    txt(p, 'RÈGLEMENT', { x: 0, y: -150, 'font-size': 50, fill: '#1d2a5c' })
    for (let k = 0; k < 3; k++) svg('rect', { x: -190, y: -110 + k * 34, width: 360 - k * 50, height: 12, rx: 6, fill: '#c3ccd8' }, p)
    g.fini = svg('g', { opacity: 0, transform: 'translate(0 20) rotate(-2)' }, p)
    svg('rect', { x: -220, y: -46, width: 440, height: 92, rx: 12, fill: '#fff4cc', stroke: '#e5a400', 'stroke-width': 6 }, g.fini)
    txt(g.fini, '38,5 °C = RETOUR', { x: 0, y: 16, 'font-size': 44, fill: '#b3232b' })
    g.lunes = [0].map(() => {
      const m = svg('g', { transform: 'translate(60 140) rotate(-6)', opacity: 0 }, p)
      svg('path', { d: 'M -150 10 C -110 -40 -80 40 -40 -10 C -10 -40 20 30 60 -6 C 90 -30 120 20 150 0', fill: 'none', stroke: '#1d2a5c', 'stroke-width': 7, 'stroke-linecap': 'round' }, m)
      txt(m, 'SIGNÉ', { x: 0, y: 64, 'font-size': 34, fill: '#2f9f6a' })
      return m
    })
  })

  // 09 · le pédiatre : contagieux deux jours avant la fièvre.
  const soixante = prop((g) => {
    panel(g, '#2f9f6a', '#0c1a14')
    const p = papier(g, 0, -10, 480, 460, 2)
    txt(p, 'LE PÉDIATRE', { x: 0, y: -160, 'font-size': 46, fill: '#1d2a5c' })
    mono(p, 'BRONCHIOLITE', { x: 0, y: -110, 'font-size': 30, fill: '#5e6b82' })
    g.foule = [svg('g', { opacity: 0, transform: 'translate(0 -20)' }, p)]
    txt(g.foule[0], 'CONTAGIEUSE', { x: 0, y: 0, 'font-size': 46, fill: '#1d2a5c' })
    txt(g.foule[0], '2 JOURS AVANT', { x: 0, y: 56, 'font-size': 46, fill: '#b3232b' })
    txt(g.foule[0], 'LA FIÈVRE', { x: 0, y: 108, 'font-size': 40, fill: '#1d2a5c' })
    g.n = svg('g', { transform: 'translate(0 180) rotate(-4)', opacity: 0 }, p)
    svg('rect', { x: -190, y: -42, width: 380, height: 84, rx: 12, fill: '#2f9f6a', ...ink(6) }, g.n)
    txt(g.n, 'LA VEILLE ?', { x: 0, y: 16, 'font-size': 48, fill: '#fff' })
  })

  // 10 · le cahier lu par les parents de Lou : « journée calme, 36,8 ».
  const regle = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    g.items = ['LU LE SOIR MÊME', 'JOURNÉE CALME', 'TEMPÉRATURE : 36,8'].map((s, k) => {
      const r = svg('g', { transform: `translate(0 ${-170 + k * 130})`, opacity: 0 }, g)
      svg('rect', { x: -270, y: -48, width: 540, height: 96, rx: 14, fill: k ? '#fbf8f0' : '#fff4cc', ...ink(6) }, r)
      txt(r, s, { x: 0, y: 16, 'font-size': k === 2 ? 40 : 44, fill: '#1d2a5c' })
      return r
    })
    g.h = svg('g', {}, g)
    g.min = svg('g', { opacity: 0, transform: 'translate(0 230) rotate(-5)' }, g)
    svg('rect', { x: -200, y: -50, width: 400, height: 100, rx: 14, fill: '#e5484d', ...ink(6) }, g.min)
    txt(g.min, 'FAUX', { x: 0, y: 22, 'font-size': 70, fill: '#fff' })
  })

  // 11 · elle l'a avoué à la directrice, le lendemain, avant que Lou tombe malade.
  const trois = prop((g) => {
    panel(g, '#ffd166', '#1a1408')
    const p = papier(g, -40, -60, 400, 380, -4)
    mono(p, 'À LA DIRECTRICE', { x: 0, y: -140, 'font-size': 28, fill: '#1d2a5c' })
    mono(p, 'LE LENDEMAIN · 8 H', { x: 0, y: -100, 'font-size': 24, fill: '#5e6b82' })
    for (let k = 0; k < 4; k++) svg('rect', { x: -150, y: -60 + k * 34, width: 280 - k * 30, height: 12, rx: 6, fill: '#c3ccd8' }, p)
    g.rows = [svg('g', { opacity: 0, transform: 'translate(60 170) rotate(-4)' }, g)]
    svg('rect', { x: -260, y: -80, width: 520, height: 160, rx: 14, fill: '#fbf8f0', stroke: '#2f9f6a', 'stroke-width': 8 }, g.rows[0])
    txt(g.rows[0], 'AVOUÉ', { x: 0, y: -14, 'font-size': 56, fill: '#2f9f6a' })
    txt(g.rows[0], 'AVANT LA MALADIE DE LOU', { x: 0, y: 44, 'font-size': 32, fill: '#1d2a5c' })
  })

  // 12 · les barreaux et la peine requise.
  const barreaux = prop((g) => {
    svg('rect', { x: -330, y: -250, width: 660, height: 500, rx: 16, fill: '#0b0f22', stroke: '#10121a', 'stroke-width': 9 }, g)
    for (let k = 0; k < 7; k++) svg('rect', { x: -288 + k * 92, y: -250, width: 26, height: 500, rx: 13, fill: 'url(#bar)', opacity: 0.85 }, g)
    g.peine = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -260, y: -110, width: 520, height: 220, rx: 18, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 9 }, g.peine)
    txt(g.peine, '4 MOIS', { x: 0, y: 20, 'font-size': 110, fill: '#fff' })
    txt(g.peine, 'AVEC SURSIS', { x: 0, y: 84, 'font-size': 40, fill: '#fff' })
  })

  // 13 · le choc des deux chiffres.
  const choc = prop((g) => {
    for (const [s, top, bots, fill] of [[-1, '4 MOIS', ['AVEC SURSIS'], '#e5484d'], [1, 'UNE MÈRE', ['ET SON SEUL', 'SALAIRE'], '#ffd166']]) {
      const b = svg('g', { transform: `translate(${s * 250} 0) rotate(${s * 4})` }, g)
      svg('rect', { x: -200, y: -190, width: 400, height: 380, rx: 26, fill: '#0b0f22', stroke: fill, 'stroke-width': 10 }, b)
      txt(b, top, { x: 0, y: 20, 'font-size': top.length > 5 ? 66 : 100, fill })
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
// voix dit : on comprend l'affaire même sans le son.
const T_BRA = Wd('01', 'fievre')
const T_RES = Wd('01', 'regle')
const T_REP = Wd('01', 'appelle')
const T_QUA = Wd('01', 'garde')
fs(tag('DANS UNE CRÈCHE', 'pill', { t0: 0, t1: T_BRA - 0.1, y: 250, rot: -2 }), 64)
fs(tag('39,2 °C DE FIÈVRE', 'stamp', { t0: T_BRA - 0.06, t1: T_RES - 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 62)
fs(tag('LA RÈGLE : ON APPELLE LA MÈRE', 'slam white', { t0: T_RES - 0.06, t1: T_QUA - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 44)
fs(tag('ELLE L’A GARDÉ TOUTE LA JOURNÉE', 'stamp', { t0: T_QUA - 0.05, t1: SEC.accueil.t1, y: 246, rot: -5, from: 2.6, dur: 0.2 }), 42)

// --- La preuve : le cahier de transmissions.
const T_VERT = Wd('02', 'trentesix')
const T_CHG = Wd('02', 'parce')
const T_SANS = Wd('02', 'perdait')
fs(tag('SUR LE CAHIER, ELLE ÉCRIT…', 'pill', { t0: S('02') + 0.02, t1: T_VERT - 0.1, y: 250, rot: -2 }), 52)
fs(tag('« 36,8 »', 'stamp', { t0: T_VERT - 0.06, t1: T_CHG - 0.1, y: 252, rot: -6, from: 2.8, dur: 0.2 }), 100)
fs(tag('SA MÈRE : UN JOUR D’ABSENCE DE PLUS…', 'slam white', { t0: T_CHG - 0.06, t1: T_SANS - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 38)
fs(tag('ELLE PERDAIT SON TRAVAIL', 'stamp', { t0: T_SANS - 0.06, t1: SEC.ecran.t1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 48)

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
duel('04', [[null, 'DANS LA MÊME SALLE', 'pill', 60], ['lou', 'LOU, 4 MOIS', 'slam white', 70], ['prematuree', 'NÉE PRÉMATURÉE', 'stamp', 62]])
duel('05', [[null, 'ET LA MÈRE D’ADAM ?', 'pill', 58], ['caissiere', 'CAISSIÈRE, SEULE AVEC 2 ENFANTS', 'slam white', 42], ['avertissements', '3 AVERTISSEMENTS EN 1 MOIS', 'stamp', 46]])
duel('06', [[null, 'ADAM : BRONCHIOLITE', 'pill', 58], ['lou', '3 JOURS PLUS TARD, LOU AUSSI', 'slam white', 44], ['oxygene', '6 JOURS SOUS OXYGÈNE', 'stamp', 54]])
duel('07', [[null, 'EN OCTOBRE', 'pill', 74], ['personne', 'SA MÈRE N’AVAIT PERSONNE', 'slam white', 48], ['onze', 'GARDÉ PAR SA SŒUR DE 11 ANS', 'stamp', 44]])
duel('08', [[null, 'LES PARENTS DE LOU', 'pill', 60], ['audessus', 'AU-DESSUS DE 38,5 : ON RENTRE', 'slam white', 44], ['confiance', 'ILS LUI FAISAIENT CONFIANCE', 'stamp', 44]])
duel('09', [[null, 'LE PÉDIATRE L’A ÉCRIT', 'pill', 56], ['deux', 'CONTAGIEUX 2 JOURS AVANT', 'slam white', 50], ['veille', 'LOU A PU L’ATTRAPER LA VEILLE', 'stamp', 42]])
duel('10', [[null, 'A PU…', 'pill', 84], ['faux', 'LE CAHIER EST FAUX', 'slam white', 58], ['soir', 'LU PAR LES PARENTS DE LOU', 'stamp', 46]])
duel('11', [[null, 'FAUX ? OUI.', 'pill', 76], ['avoue', 'ELLE L’A AVOUÉ ELLE-MÊME', 'slam white', 50], ['avant', 'AVANT QUE LOU TOMBE MALADE', 'stamp', 44]])
fs(tag('UN BÉBÉ PRÉMATURÉ SOUS OXYGÈNE', 'pill', { t0: S('12') + 0.05, t1: E('12') + 0.1, y: 250, rot: -2 }), 40)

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

const T_FREEZE = T_VERT + 0.3
const IMPACTS = [
  [0.05, 8],
  [T_BRA - 0.06, 14],
  [T_QUA - 0.05, 16],
  [T_FREEZE, 14],
  [T_SANS - 0.06, 14],
  [Wd('03', 'jugee') - 0.05, 16],
  [Wd('04', 'prematuree') - 0.06, 14],
  [Wd('05', 'avertissements') - 0.06, 12],
  [Wd('06', 'oxygene') - 0.06, 16],
  [Wd('07', 'onze') - 0.06, 14],
  [Wd('08', 'confiance') - 0.06, 12],
  [Wd('09', 'veille') - 0.06, 12],
  [Wd('10', 'faux') - 0.06, 14],
  [Wd('11', 'avoue') - 0.06, 14],
  [Wd('12', 'requiers') - 0.06, 14],
  [Wd('13', 'salaire') - 0.06, 16],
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

// Adam, Lou et Stéphanie dans la salle. Partagé par les deux premières
// scènes, pour que le tableau reste le même.
function poseAccueil(s, t) {
  s.fille.update(t, {
    x: FI_X, y: FI_Y, scale: FI_S, brows: 'sad',
    look: [0.4, 0.3], armR: [0.1, 0.4], armL: [0.1, 0.4],
    seed: 3.1, headTilt: 0.16, headNod: 0.03 * Math.sin(t * 1.1), breathe: 2.2,
  })
  s.mere.update(t, {
    x: MERE_X, y: MERE_Y, scale: MERE_S, brows: 'neutral',
    look: [0.5, -0.1], armR: [0.3, 0.6], armL: [0.3, 0.6],
    seed: 2.2, headTilt: -0.08, headNod: 0.03 * Math.sin(t * 1.7), breathe: 1.6,
  })
  const give = prog(t, T_BRA - 0.3, 0.9, ease.io3)
  const back = prog(t, T_QUA - 0.2, 0.9, ease.io3)
  const k = give * (1 - back)
  s.laetitia.update(t, {
    x: LA_X, y: LA_Y, scale: LA_S, brows: k > 0.5 ? 'sad' : 'neutral',
    look: [-0.7, 0.2], armR: [0.5 + 0.4 * k, 1.0], armL: [0.5, 1.0],
    seed: 1.2, headTilt: -0.06, headNod: 0.02 * Math.sin(t * 1.3), breathe: 1.2,
  })
  const b = s.poignet
  if (!b.b) return
  // Le thermomètre passe de la main de Stéphanie au front d'Adam, puis revient.
  place(b, lerp(830, 660, k), lerp(1210, 1020, k) - 40 * Math.sin(Math.PI * k) + 4 * Math.sin(t * 2), lerp(0.8, 0.7, k), lerp(-10, -28, k))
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
    // Le cahier de transmissions, plein cadre : la température, « 36,8 ».
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.35
    const tt = frozen ? T_FREEZE : t
    cam(ECRAN, tt, { zoom: 1.04, cx: 540, cy: 990, push: 0.004, hand: 2 })
    const inn = Math.min(1, popS(tt, S('02') - 0.05, Infinity, 0.3))
    const out = prog(tt, E('02') - 0.3, 0.3, ease.in3)
    show(ECRAN.duo, inn > 0.01)
    if (inn > 0.01) place(ECRAN.duo, 540, lerp(2120, 940, inn) - 1100 * out + 8 * Math.sin(tt * 2.0), inn * 1.0, -1.5 + 1.2 * Math.sin(tt * 1.5))
    ECRAN.curseur.setAttribute('opacity', Math.min(1, popS(tt, T_VERT - 0.1, Infinity, 0.2)).toFixed(3))
    ECRAN.vert.setAttribute('opacity', Math.min(1, popS(tt, T_CHG - 0.1, Infinity, 0.2)).toFixed(3))
    ECRAN.rouge.setAttribute('opacity', Math.min(1, popS(tt, T_VERT + 0.4, Infinity, 0.2)).toFixed(3))
    poseAccueil(ECRAN, tt)
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.laetitia.update(t, { x: 0, y: -120, scale: 0.62, brows: 'sad', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['stephanie', 'trente', 'auxiliaire', 'quatorze']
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
      TRIB.garnier.photo.setAttribute('opacity', pop1(Wd('04', 'lou')))
      TRIB.garnier.quarante.setAttribute('opacity', pop1(Wd('04', 'prematuree')))
    }
    if (prop(TRIB.oxygene, id === '05', S('05') - 0.1, E('05') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.oxygene.rows[0].setAttribute('opacity', pop1(Wd('05', 'caissiere')))
      TRIB.oxygene.rows[1].setAttribute('opacity', pop1(Wd('05', 'avertissements')))
    }
    if (prop(TRIB.infarctus, id === '06', S('06') - 0.1, E('06') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.infarctus.x.setAttribute('opacity', pop1(Wd('06', 'bronchiolite')))
      TRIB.infarctus.coeur.setAttribute('opacity', pop1(Wd('06', 'oxygene')))
    }
    if (prop(TRIB.rapport, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.rapport.crise.setAttribute('opacity', pop1(Wd('07', 'renvoye')))
      TRIB.rapport.rea.setAttribute('opacity', pop1(Wd('07', 'onze')))
    }
    if (prop(TRIB.couvreur, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.couvreur.lunes[0].setAttribute('opacity', pop1(Wd('08', 'signe')))
      TRIB.couvreur.fini.setAttribute('opacity', pop1(Wd('08', 'audessus')))
    }
    if (prop(TRIB.soixante, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.soixante.foule[0].setAttribute('opacity', pop1(Wd('09', 'deux')))
      TRIB.soixante.n.setAttribute('opacity', pop1(Wd('09', 'veille')))
    }
    if (prop(TRIB.regle, id === '10', S('10') - 0.1, E('10') + 0.05, 540, 600, 0.68) > 0) {
      ;['soir', 'journee', 'trentesix'].forEach((w, k) => TRIB.regle.items[k].setAttribute('opacity', pop1(Wd('10', w))))
      TRIB.regle.min.setAttribute('opacity', pop1(Wd('10', 'faux')))
    }
    if (prop(TRIB.trois, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.trois.rows[0].setAttribute('opacity', pop1(Wd('11', 'avoue')))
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
