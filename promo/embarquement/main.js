/**
 * ============================================================================
 *  « Affaire Classée ? » — La carte d'embarquement (1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  Écrit pour être compris dès la première phrase : à l'aéroport, une ado de
 *  16 ans chuchote à l'agente d'embarquement « Là-bas, ils vont me marier ».
 *  L'agente tape « passeport non valide » : la famille ne part pas.
 *
 *  1. L'ouverture : la porte d'embarquement. Un seul tableau, tenu : la
 *     caméra part serrée sur les deux visages, puis recule et découvre la
 *     porte, l'avion derrière la vitre. Cartons : À L'AÉROPORT → UNE ADO DE
 *     16 ANS → ELLE CHUCHOTE À L'AGENTE → « LÀ-BAS, ILS VONT ME MARIER ».
 *  2. La preuve : l'écran du comptoir, « PASSEPORT NON VALIDE » tapé lettre
 *     à lettre, puis EMBARQUEMENT REFUSÉ.
 *  3. Sa fiche : CORALIE, 38 ans, agente d'embarquement depuis 11 ans,
 *     tampon « JUGÉE », la peine encourue (trois ans).
 *  4. Le procès : un encart par réplique (les cinq billets et 3 200 €, le
 *     portique et la cuillère, le dossier d'enquête, le juge et le foyer,
 *     M. Vasseur sans un appel, l'avion retenu, la police à 30 mètres, les
 *     deux horloges 4 et 12 minutes, les barreaux, le choc des chiffres).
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
// Le terminal, fin de journée : la grande vitre, le tarmac, le comptoir.
grad('murTerm', [[0, '#e6ebf2'], [1, '#c9d3e0']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('solTerm', [[0, '#a9b3c2'], [1, '#7d8798']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('ciel', [[0, '#f6b26b'], [1, '#f9dcae']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('tarmac', [[0, '#7a7f8c'], [1, '#5a5f6b']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('ecran', [[0, '#e9f3ff'], [1, '#cfe2f7']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('comptoir', [[0, '#2c4f8a'], [1, '#1a3360']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('valise', [[0, '#e07a5f'], [1, '#b4553c']], { x1: 0, y1: 0, x2: 0, y2: 1 })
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

// ------------------------------- 1 · la porte d'embarquement
//
// Un seul tableau, tenu. La caméra part serrée sur les deux visages (l'ado
// qui chuchote, Coralie qui écoute), puis recule et découvre la porte et
// l'avion derrière la vitre. Repères de `makePerson` : haut du crâne −336,
// bas du buste +340. Coralie est coupée à la taille par son comptoir, l'ado
// par sa valise, au premier plan, dessinés APRÈS elles.

const COMPTOIR = 1330 // le haut du comptoir, au premier plan
const SOL = 1500

const CO_S = 0.9
const CO_X = 740
const CO_Y = COMPTOIR - 340 * CO_S
const ADO_S = 0.8
const ADO_X = 290
const ADO_Y = 1060

const CO = { robe: '#1d3a6e', jabot: false, collar: '#f4f6fb', hair: 'bun', hairColor: '#3a2416', female: true, skin: '#eec39e', iris: '#2b1d12' }
const CO_BOX = { robe: '#6b7280', jabot: false, collar: '#e5e7eb', hair: 'bun', hairColor: '#3a2416', female: true, skin: '#eec39e', iris: '#2b1d12' }
const ADO = { robe: '#e9a23b', jabot: false, collar: null, hair: 'messy', hairColor: '#2a1a10', female: true, skin: '#d9a77e', iris: '#2b1d12' }

// Un avion de ligne, de profil, vers la gauche. Origine : le milieu du fuselage.
function avionDessin(parent, x, y, s = 1, fill = '#fbf8f0') {
  const g = svg('g', { transform: `translate(${x} ${y}) scale(${s})` }, parent)
  const ink = { stroke: '#0e1618', 'stroke-width': 7 }
  svg('path', { d: 'M 120 -10 L 250 -130 L 300 -130 L 250 -10 Z', fill: '#2c4f8a', ...ink }, g)
  svg('path', { d: 'M -20 20 L 120 120 L 170 120 L 90 20 Z', fill: '#c3ccd8', ...ink }, g)
  svg('path', { d: 'M -300 0 C -300 -40 -260 -50 -200 -50 L 260 -40 C 300 -40 310 -10 300 10 L 260 40 L -200 50 C -260 50 -300 40 -300 0 Z', fill, ...ink }, g)
  svg('path', { d: 'M -275 -20 L -240 -20 L -250 0 L -282 0 Z', fill: '#1d2a5c' }, g)
  for (let k = 0; k < 9; k++) svg('circle', { cx: -190 + k * 50, cy: -12, r: 9, fill: '#5e9bf0' }, g)
  svg('path', { d: 'M -200 30 L 260 24', stroke: '#e5484d', 'stroke-width': 10 }, g)
  return g
}

// Le terminal : la grande vitre, l'avion sur le tarmac, le panneau de la porte.
function terminalFond(L) {
  svg('rect', { x: -900, y: -600, width: 3000, height: 2400, fill: 'url(#murTerm)' }, L.far)
  svg('rect', { x: -900, y: SOL, width: 3000, height: 1200, fill: 'url(#solTerm)' }, L.far)
  for (let k = 0; k < 12; k++) svg('path', { d: `M ${-300 + k * 160} ${SOL} L ${-500 + k * 200} 2200`, stroke: '#6b7486', 'stroke-width': 4, opacity: 0.5 }, L.far)
  // La vitre, sur toute la largeur.
  svg('rect', { x: -120, y: 420, width: 1320, height: 620, fill: 'url(#ciel)' }, L.far)
  svg('rect', { x: -120, y: 860, width: 1320, height: 180, fill: 'url(#tarmac)' }, L.far)
  svg('path', { d: 'M -120 950 L 1200 930', stroke: '#ffd166', 'stroke-width': 8, 'stroke-dasharray': '40 30' }, L.far)
  avionDessin(L.far, 560, 560, 0.7)
  for (let k = 0; k < 6; k++) svg('rect', { x: -120 + k * 270, y: 420, width: 16, height: 620, fill: '#2b3448' }, L.far)
  svg('rect', { x: -120, y: 420, width: 1320, height: 620, fill: 'none', stroke: '#2b3448', 'stroke-width': 16 }, L.far)
}

// Le comptoir de la porte (Coralie) et la valise de l'ado, au premier plan.
function premierPlan(L) {
  const g = svg('g', {}, L.front)
  const ink = { stroke: '#0a0e18', 'stroke-width': 8 }
  svg('rect', { x: 500, y: COMPTOIR, width: 900, height: 50, rx: 14, fill: '#c3ccd8', ...ink }, g)
  svg('rect', { x: 500, y: COMPTOIR + 50, width: 900, height: 900, fill: 'url(#comptoir)', ...ink }, g)
  svg('rect', { x: 560, y: COMPTOIR + 130, width: 380, height: 70, rx: 10, fill: '#fbf8f0' }, g)
  txt(g, 'PORTE 12', { x: 750, y: COMPTOIR + 182, 'font-size': 44, fill: '#1d3a6e' })
  // La valise.
  svg('rect', { x: 50, y: 1290, width: 480, height: 700, rx: 40, fill: 'url(#valise)', ...ink }, g)
  for (let k = 0; k < 4; k++) svg('rect', { x: 120 + k * 106, y: 1340, width: 22, height: 560, rx: 11, fill: '#9b4430', opacity: 0.6 }, g)
  svg('rect', { x: 230, y: 1300, width: 120, height: 26, rx: 13, fill: '#2b3448' }, g)
  return g
}

const PORTE = scene('porte', (L) => {
  bg(L, '#c9d3e0')
  terminalFond(L)
  const ado = makePerson(L.actor, ADO)
  const coralie = makePerson(L.actor, CO)
  // Le chuchotement : trois petits arcs, de la bouche de l'ado vers Coralie.
  const chut = svg('g', { opacity: 0 }, L.actor)
  for (let k = 0; k < 3; k++) svg('path', { d: `M ${ADO_X + 130 + k * 26} ${ADO_Y - 150 - k * 6} q ${14 + k * 6} ${24 + k * 6} 0 ${48 + k * 12}`, fill: 'none', stroke: '#1d2a5c', 'stroke-width': 7, 'stroke-linecap': 'round' }, chut)
  premierPlan(L)
  return { ado, coralie, chut }
})

// -------------------- 2 · la preuve : l'écran du comptoir

const ECRAN = scene('ecran', (L, sec, G) => {
  bg(L, '#c9d3e0')
  terminalFond(L)
  const ado = makePerson(L.actor, ADO)
  const coralie = makePerson(L.actor, CO)
  const chut = svg('g', { opacity: 0 }, L.actor)
  premierPlan(L)
  const duo = svg('g', {}, G)
  const ink = { stroke: '#10121a', 'stroke-width': 9 }
  svg('rect', { x: -60, y: 300, width: 120, height: 140, fill: '#2b3448', ...ink }, duo)
  svg('rect', { x: -200, y: 420, width: 400, height: 40, rx: 14, fill: '#2b3448', ...ink }, duo)
  svg('rect', { x: -400, y: -330, width: 800, height: 640, rx: 34, fill: '#1c1f26', ...ink }, duo)
  svg('rect', { x: -366, y: -296, width: 732, height: 572, rx: 14, fill: '#14213d' }, duo)
  svg('rect', { x: -366, y: -296, width: 732, height: 90, rx: 14, fill: '#2c4f8a' }, duo)
  mono(duo, 'CONTRÔLE DES DOCUMENTS', { x: 0, y: -236, 'font-size': 38, fill: '#fff' })
  mono(duo, 'VOL 714 · PASSAGER 3 / 5', { x: 0, y: -140, 'font-size': 34, fill: '#9fb4d8' })
  mono(duo, 'PASSEPORT :', { x: 0, y: -60, 'font-size': 40, fill: '#fff' })
  svg('rect', { x: -300, y: -20, width: 600, height: 110, rx: 12, fill: '#0b1428', stroke: '#5e9bf0', 'stroke-width': 5 }, duo)
  const tape = mono(duo, '', { x: 0, y: 52, 'font-size': 50, fill: '#ff6b6b' })
  const curseur = svg('rect', { x: 0, y: 6, width: 22, height: 56, fill: '#ff6b6b' }, duo)
  const refus = svg('g', { opacity: 0 }, duo)
  svg('rect', { x: -330, y: 130, width: 660, height: 110, rx: 14, fill: '#e5484d' }, refus)
  mono(refus, 'EMBARQUEMENT REFUSÉ', { x: 0, y: 202, 'font-size': 48, fill: '#fff' })
  return { ado, coralie, chut, duo, tape, curseur, refus }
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
  const coralie = makePerson(photo, CO_BOX)
  const rows = [
    ['CORALIE', 76, '#1d2a5c'],
    ['38 ANS', 56, '#1d2a5c'],
    ['AGENTE D’EMBARQUEMENT', 44, '#1d2a5c'],
    ['11 ANS · 0 INCIDENT', 46, '#1d2a5c'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -374, y: 396, width: 748, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'FAUX ET USAGE DE FAUX', { x: 0, y: 444, 'font-size': 32, fill: '#e5484d' })
  txt(charge, 'ELLE RISQUE 3 ANS', { x: 0, y: 500, 'font-size': 44, fill: '#10121a' })
  return { card, coralie, rows, charge }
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
  // Un marteau de juge.
  const marteau = (g, x, y, s = 1) => {
    const m = svg('g', { transform: `translate(${x} ${y}) scale(${s})` }, g)
    svg('rect', { x: -120, y: 70, width: 240, height: 50, rx: 12, fill: 'url(#desk)', ...ink(6) }, m)
    const h = svg('g', { transform: 'rotate(-30)' }, m)
    svg('rect', { x: -12, y: -40, width: 24, height: 200, rx: 10, fill: '#9a6542', ...ink(6) }, h)
    svg('rect', { x: -80, y: -90, width: 160, height: 70, rx: 18, fill: '#6a3f26', ...ink(6) }, h)
    return m
  }
  const polaroid = (g, x, y, r, label) => {
    const p = svg('g', { transform: `translate(${x} ${y}) rotate(${r})` }, g)
    svg('rect', { x: -130, y: -170, width: 260, height: 300, rx: 10, fill: '#fbf8f0', ...ink(7) }, p)
    svg('rect', { x: -110, y: -150, width: 220, height: 190, fill: '#c9d6e8' }, p)
    silhouette(p, 0, 20, 0.8, '#4a5a72')
    txt(p, label, { x: 0, y: 100, 'font-size': 32, fill: '#10121a' })
    return p
  }

  // 04 · cinq cartes d'embarquement perdues, 3 200 €, la nuit à l'aéroport.
  const billets = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    g.passes = Array.from({ length: 5 }, (_, k) => {
      const c = svg('g', { transform: `translate(${-170 + k * 34} ${-110 + k * 34}) rotate(${-14 + k * 6})`, opacity: 0 }, g)
      svg('rect', { x: -150, y: -80, width: 300, height: 160, rx: 12, fill: 'url(#paper)', ...ink(6) }, c)
      svg('rect', { x: 70, y: -80, width: 80, height: 160, rx: 12, fill: '#2c4f8a' }, c)
      mono(c, 'VOL 714', { x: -40, y: -20, 'font-size': 34, fill: '#1d2a5c' })
      for (let v = 0; v < 2; v++) svg('rect', { x: -120, y: 10 + v * 30, width: 160 - v * 50, height: 14, rx: 7, fill: '#c3ccd8' }, c)
      return c
    })
    g.prix = svg('g', { transform: 'translate(150 190) rotate(4)', opacity: 0 }, g)
    svg('rect', { x: -170, y: -70, width: 340, height: 140, rx: 18, fill: '#fbf8f0', stroke: '#e5484d', 'stroke-width': 9 }, g.prix)
    txt(g.prix, '3 200 €', { x: 0, y: 32, 'font-size': 84, fill: '#b3232b' })
    g.lune = svg('g', { transform: 'translate(230 -200)', opacity: 0 }, g)
    svg('circle', { cx: 0, cy: 0, r: 56, fill: '#ffd166', ...ink(5) }, g.lune)
    svg('circle', { cx: 26, cy: -16, r: 50, fill: '#1a1418' }, g.lune)
  })

  // 05 · le portique de sécurité qui sonne, et la cuillère cachée.
  const portique = prop((g) => {
    panel(g, '#5e9bf0', '#0e1626')
    svg('path', { d: 'M -150 290 L -150 -170 Q -150 -220 -100 -220 L 100 -220 Q 150 -220 150 -170 L 150 290', fill: 'none', stroke: '#0a0e18', 'stroke-width': 64 }, g)
    svg('path', { d: 'M -150 290 L -150 -170 Q -150 -220 -100 -220 L 100 -220 Q 150 -220 150 -170 L 150 290', fill: 'none', stroke: 'url(#metal)', 'stroke-width': 48 }, g)
    g.voyant = svg('circle', { cx: 0, cy: -220, r: 30, fill: '#e5484d', ...ink(6) }, g)
    g.ondes = svg('g', { opacity: 0 }, g)
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) svg('path', { d: `M ${s * (56 + k * 26)} -250 q ${s * 14} 30 0 60`, fill: 'none', stroke: '#ffd166', 'stroke-width': 8, 'stroke-linecap': 'round' }, g.ondes)
    g.cuillere = svg('g', { transform: 'translate(0 60) rotate(30)', opacity: 0 }, g)
    svg('circle', { cx: 0, cy: -40, r: 90, fill: '#ffd166', opacity: 0.25 }, g.cuillere)
    svg('ellipse', { cx: 0, cy: -70, rx: 40, ry: 56, fill: 'url(#metal)', ...ink(6) }, g.cuillere)
    svg('rect', { x: -10, y: -16, width: 20, height: 140, rx: 10, fill: 'url(#metal)', ...ink(6) }, g.cuillere)
  })

  // 06 · le dossier de l'enquête : aucun mariage, aucun fiancé, la grand-mère.
  const dossier = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    const p = papier(g, -80, 0, 440, 520, -3)
    mono(p, 'ENQUÊTE · 4 MOIS', { x: 0, y: -196, 'font-size': 38, fill: '#1d2a5c' })
    svg('path', { d: 'M -180 -170 L 180 -170', stroke: '#1d2a5c', 'stroke-width': 5 }, p)
    g.r = ['MARIAGE PRÉVU', 'FIANCÉ'].map((s, k) => {
      const r = svg('g', { opacity: 0 }, p)
      mono(r, s, { x: 0, y: -90 + k * 150, 'font-size': 34, fill: '#10121a' })
      txt(r, 'AUCUN', { x: 0, y: -30 + k * 150, 'font-size': 54, fill: '#b3232b' })
      return r
    })
    g.mamie = polaroid(g, 200, 130, 7, 'GRAND-MÈRE')
    g.mamie.setAttribute('opacity', 0)
  })

  // 07 · trois fois devant le juge des enfants, et le foyer, à sa demande.
  const juge = prop((g) => {
    panel(g, '#ffd166', '#1a1408')
    marteau(g, -170, -40, 1)
    g.trois = svg('g', { opacity: 0 }, g)
    txt(g.trois, '3 FOIS', { x: 140, y: -100, 'font-size': 88, fill: '#ffd166' })
    txt(g.trois, 'DEVANT LE JUGE', { x: 140, y: -44, 'font-size': 32, fill: '#fff' })
    g.foyer = svg('g', { transform: 'translate(160 150)', opacity: 0 }, g)
    svg('path', { d: 'M -120 110 L -120 -10 L 0 -100 L 120 -10 L 120 110 Z', fill: '#fbf8f0', ...ink(7) }, g.foyer)
    svg('rect', { x: -30, y: 30, width: 60, height: 80, rx: 6, fill: '#9a6542', ...ink(5) }, g.foyer)
    txt(g.foyer, 'FOYER', { x: 0, y: 4, 'font-size': 36, fill: '#1d2a5c' })
  })

  // 08 · M. Vasseur : quatre mois sans voir sa fille, pas un appel.
  const vasseur = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    polaroid(g, -170, -40, -5, 'M. VASSEUR')
    g.cal = svg('g', { transform: 'translate(-170 210) rotate(-3)', opacity: 0 }, g)
    svg('rect', { x: -110, y: -60, width: 220, height: 120, rx: 12, fill: '#fbf8f0', ...ink(6) }, g.cal)
    svg('rect', { x: -110, y: -60, width: 220, height: 36, rx: 12, fill: '#e5484d' }, g.cal)
    txt(g.cal, '4 MOIS', { x: 0, y: 44, 'font-size': 52, fill: '#10121a' })
    const t = phone(g, 160, 0, 4, 0.8)
    svg('rect', { x: -146, y: -244, width: 292, height: 70, rx: 16, fill: '#2b3448' }, t)
    txt(t, 'APPELS', { x: 0, y: -196, 'font-size': 34, fill: '#fff' })
    g.zero = svg('g', { opacity: 0 }, t)
    txt(g.zero, '0', { x: 0, y: 60, 'font-size': 200, fill: '#b3232b' })
  })

  // 09 · l'avion retenu au sol, et le juge qui a décidé du foyer.
  const avion = prop((g) => {
    panel(g, '#2f9f6a', '#0c1a14')
    avionDessin(g, 0, -80, 0.85)
    for (const x of [-170, 150]) svg('path', { d: `M ${x - 30} 60 L ${x + 30} 60 L ${x} 10 Z`, fill: '#f08a5d', ...ink(5) }, g)
    g.marteau = marteau(g, -200, 170, 0.6)
    g.marteau.setAttribute('opacity', 0)
    g.stop = svg('g', { transform: 'translate(120 180) rotate(-6)', opacity: 0 }, g)
    svg('rect', { x: -150, y: -56, width: 300, height: 112, rx: 14, fill: 'none', stroke: '#e5484d', 'stroke-width': 10 }, g.stop)
    txt(g.stop, 'RETENU', { x: 0, y: 26, 'font-size': 70, fill: '#e5484d' })
  })

  // 10 · la police aux frontières, à trente mètres de la porte.
  const police = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    const porte = svg('g', { transform: 'translate(-190 -70)' }, g)
    svg('rect', { x: -110, y: -70, width: 220, height: 140, rx: 14, fill: '#10141f', ...ink(6) }, porte)
    mono(porte, 'PORTE 12', { x: 0, y: 16, 'font-size': 40, fill: '#ffd166' })
    g.badge = svg('g', { transform: 'translate(190 -70)', opacity: 0 }, g)
    svg('path', { d: 'M 0 -100 L 90 -60 L 80 40 Q 60 90 0 110 Q -60 90 -80 40 L -90 -60 Z', fill: '#1d3a6e', ...ink(7) }, g.badge)
    txt(g.badge, 'POLICE', { x: 0, y: 12, 'font-size': 34, fill: '#fff' })
    g.ligne = svg('path', { d: 'M -80 -70 L 90 -70', stroke: '#ffd166', 'stroke-width': 10, 'stroke-dasharray': '22 16', opacity: 0 }, g)
    g.m = svg('g', { opacity: 0 }, g)
    txt(g.m, '30 M', { x: 0, y: 160, 'font-size': 130, fill: '#ffd166' })
  })

  // 11 · deux horloges : la porte ferme dans 4 minutes, le policier en met 12.
  const minutes = prop((g) => {
    panel(g, '#ffd166', '#1a1408')
    g.h1 = horloge(g, -160, -60, 120)
    g.h2 = horloge(g, 160, -60, 120)
    g.l1 = svg('g', { opacity: 0 }, g)
    txt(g.l1, '4 MIN', { x: -160, y: 130, 'font-size': 60, fill: '#ffd166' })
    txt(g.l1, 'LA PORTE', { x: -160, y: 176, 'font-size': 30, fill: '#fff' })
    g.l2 = svg('g', { opacity: 0 }, g)
    txt(g.l2, '12 MIN', { x: 160, y: 130, 'font-size': 60, fill: '#e5484d' })
    txt(g.l2, 'LE POLICIER', { x: 160, y: 176, 'font-size': 30, fill: '#fff' })
    g.parti = svg('g', { opacity: 0 }, g)
    avionDessin(g.parti, 0, 250, 0.32)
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
    for (const [s, top, bots, fill] of [[-1, '1 AN', ['AVEC SURSIS'], '#e5484d'], [1, '16 ANS', ['A DORMI', 'EN FRANCE'], '#ffd166']]) {
      const b = svg('g', { transform: `translate(${s * 250} 0) rotate(${s * 4})` }, g)
      svg('rect', { x: -200, y: -190, width: 400, height: 380, rx: 26, fill: '#0b0f22', stroke: fill, 'stroke-width': 10 }, b)
      txt(b, top, { x: 0, y: 20, 'font-size': 100, fill })
      bots.forEach((l, k) => txt(b, l, { x: 0, y: 100 + k * 40, 'font-size': 30, fill: '#fff' }))
    }
    svg('path', { d: 'M -20 -210 L 30 -60 L -24 -40 L 26 210 L -10 60 L 36 40 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 7 }, g)
  })

  return { setHeure, procBg, avoBg, hotBg, hotFill, proc, avo, billets, portique, dossier, juge, vasseur, avion, police, minutes, barreaux, choc }
})

// ------------------------------------------------- 5 · la sortie : le vote, l'abonnement

const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, CO_BOX)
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
const T_ADO = Wd('01', 'adolescente')
const T_CHU = Wd('01', 'chuchote')
const T_LAB = Wd('01', 'labas')
fs(tag('À L’AÉROPORT', 'pill', { t0: 0, t1: T_ADO - 0.1, y: 250, rot: -2 }), 66)
fs(tag('UNE ADO DE 16 ANS', 'pill yellow', { t0: T_ADO - 0.06, t1: T_CHU - 0.1, y: 250, rot: -2 }), 60)
fs(tag('ELLE CHUCHOTE À L’AGENTE', 'slam white', { t0: T_CHU - 0.06, t1: T_LAB - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 50)
fs(tag('« LÀ-BAS, ILS VONT ME MARIER »', 'stamp', { t0: T_LAB - 0.05, t1: SEC.porte.t1, y: 246, rot: -5, from: 2.6, dur: 0.2 }), 44)

// --- La preuve : l'écran du comptoir.
const T_PASS = Wd('02', 'passeport')
const T_VAL = Wd('02', 'valide')
const T_PARF = Wd('02', 'parfaitement')
const T_JAM = Wd('02', 'jamais')
fs(tag('ELLE TAPE SUR SON ÉCRAN', 'pill', { t0: S('02') + 0.02, t1: T_PARF - 0.1, y: 250, rot: -2 }), 54)
fs(tag('IL ÉTAIT PARFAITEMENT VALIDE', 'stamp', { t0: T_PARF - 0.06, t1: T_JAM - 0.1, y: 252, rot: -6, from: 2.8, dur: 0.2 }), 44)
fs(tag('LA FAMILLE N’A JAMAIS DÉCOLLÉ', 'slam white', { t0: T_JAM - 0.06, t1: SEC.ecran.t1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 46)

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
duel('04', [[null, 'UN PASSEPORT VALIDE, DÉCLARÉ FAUX', 'pill', 40], ['cinq', '5 BILLETS PERDUS : 3 200 €', 'slam white', 48], ['famille', 'BLOQUÉS TOUTE LA NUIT', 'stamp', 56]])
duel('05', [[null, 'TOUTE LA NUIT ?', 'pill', 66], ['portique', 'LE PORTIQUE A SONNÉ', 'slam white', 60], ['cuillere', 'UNE CUILLÈRE CACHÉE', 'stamp', 60], ['apprend', 'CE QU’ON APPREND AUX FILLES EN DANGER', 'slam white', 36]])
duel('06', [[null, 'UNE ENQUÊTE DE 4 MOIS', 'pill', 58], ['aucun', 'AUCUN MARIAGE, AUCUN FIANCÉ', 'slam white', 48], ['voyage', 'ILS ALLAIENT VOIR LA GRAND-MÈRE', 'stamp', 42]])
duel('07', [[null, 'AUCUN MARIAGE ?', 'pill', 66], ['contraire', 'ELLE A DIT LE CONTRAIRE, 3 FOIS', 'slam white', 44], ['aujourdhui', 'EN FOYER, À SA DEMANDE', 'stamp', 54]])
duel('08', [[null, 'SON PÈRE, M. VASSEUR', 'pill', 60], ['quatre', '4 MOIS SANS VOIR SA FILLE', 'slam white', 50], ['sans', 'SANS AUCUNE CONDAMNATION', 'stamp', 48]])
duel('09', [[null, 'LE FOYER ? DÉCIDÉ PAR UN JUGE', 'pill', 46], [['elle', 1], 'ELLE A RETENU UN AVION', 'stamp', 58]])
duel('10', [[null, 'ELLE N’AVAIT QU’À APPELER LA POLICE', 'pill', 40], ['trente', 'LA POLICE : À 30 MÈTRES', 'stamp', 56]])
duel('11', [[null, 'TRENTE MÈTRES ?', 'pill', 66], ['lembarquement', 'LA PORTE FERMAIT DANS 4 MINUTES', 'slam white', 44], ['policier', 'LE POLICIER : 12 MINUTES', 'stamp', 54]])
fs(tag('UN FAUX DOCUMENT · UNE FAMILLE BRISÉE', 'pill', { t0: S('12') + 0.05, t1: E('12') + 0.1, y: 250, rot: -2 }), 38)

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

const T_FREEZE = T_VAL + 0.3
const IMPACTS = [
  [0.05, 8],
  [T_ADO - 0.06, 12],
  [T_LAB - 0.05, 16],
  [T_FREEZE, 14],
  [T_PARF - 0.06, 12],
  [Wd('03', 'jugee') - 0.05, 16],
  [Wd('04', 'famille') - 0.06, 12],
  [Wd('05', 'cuillere') - 0.06, 14],
  [Wd('06', 'voyage') - 0.06, 12],
  [Wd('07', 'aujourdhui') - 0.06, 12],
  [Wd('08', 'sans') - 0.06, 14],
  [Wd('09', 'retenu') - 0.06, 14],
  [Wd('10', 'trente') - 0.06, 12],
  [Wd('11', 'policier') - 0.06, 12],
  [Wd('12', 'requiers') - 0.06, 14],
  [Wd('13', 'dormi') - 0.06, 16],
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

// L'ado et Coralie à la porte. Partagé par les deux premières scènes, pour
// que le tableau reste le même.
function posePorte(s, t) {
  const heard = t > T_LAB
  s.ado.update(t, {
    x: ADO_X, y: ADO_Y, scale: ADO_S, brows: 'sad',
    look: [0.6, -0.05], armR: [0.1, 0.5], armL: [0.1, 0.5],
    seed: 3.1, headTilt: 0.08, headNod: 0.03 * Math.sin(t * 1.6), breathe: 1.4,
  })
  s.coralie.update(t, {
    x: CO_X, y: CO_Y, scale: CO_S, brows: heard ? 'sad' : 'neutral',
    look: [-0.6, 0.05], armR: [0.12, 0.55], armL: [0.12, 0.55],
    seed: 1.2, headTilt: -0.06, headNod: 0.02 * Math.sin(t * 1.3), breathe: 1.2,
  })
  const w = prog(t, T_CHU - 0.1, 0.3, ease.out3) * (1 - prog(t, E('01') + 0.2, 0.3, ease.in3))
  s.chut.setAttribute('opacity', (w * (0.7 + 0.3 * Math.sin(t * 9))).toFixed(3))
}

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  for (const s of scenes) s.g.setAttribute('display', t >= s.t0 && t < s.t1 ? 'inline' : 'none')
  const cur = scenes.find((s) => t >= s.t0 && t < s.t1) ?? scenes.at(-1)
  freeze.setAttribute('display', 'none')

  if (cur === PORTE) {
    // Un seul plan tenu : la caméra part serrée sur les deux visages, puis
    // recule jusqu'à découvrir la porte et l'avion derrière la vitre.
    const pull = prog(t, 0.4, 3.8, ease.io3)
    cam(PORTE, t, {
      zoom: lerp(1.45, 1.04, pull),
      cx: lerp(530, 540, pull),
      cy: lerp(860, 990, pull),
      push: 0.006,
      hand: 1.5,
      rot: lerp(0.8, 0, pull),
    })
    posePorte(PORTE, t)
  }

  if (cur === ECRAN) {
    // L'écran du comptoir, plein cadre : « PASSEPORT NON VALIDE », tapé.
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.35
    const tt = frozen ? T_FREEZE : t
    cam(ECRAN, tt, { zoom: 1.04, cx: 540, cy: 990, push: 0.004, hand: 2 })
    const inn = Math.min(1, popS(tt, S('02') - 0.05, Infinity, 0.3))
    const out = prog(tt, E('02') - 0.3, 0.3, ease.in3)
    show(ECRAN.duo, inn > 0.01)
    if (inn > 0.01) place(ECRAN.duo, 540, lerp(2120, 940, inn) - 1100 * out + 8 * Math.sin(tt * 2.0), inn * 1.0, -1.5 + 1.2 * Math.sin(tt * 1.5))
    const MOT = 'NON VALIDE'
    const n = Math.round(MOT.length * prog(tt, T_PASS - 0.05, T_VAL + 0.25 - T_PASS, (x) => x))
    ECRAN.tape.textContent = MOT.slice(0, n)
    const wpx = n * 30.1
    ECRAN.curseur.setAttribute('x', (wpx / 2 + 6).toFixed(1))
    ECRAN.curseur.setAttribute('opacity', Math.sin(tt * 12) > 0 ? 1 : 0)
    ECRAN.refus.setAttribute('opacity', Math.min(1, popS(tt, T_JAM - 0.1, Infinity, 0.2)).toFixed(3))
    posePorte(ECRAN, tt)
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.coralie.update(t, { x: 0, y: -120, scale: 0.62, brows: 'sad', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['coralie', 'trente', 'agente', 'onze']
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
    if (prop(TRIB.billets, id === '04', S('04') - 0.1, E('04') + 0.05, 540, 600, 0.68) > 0) {
      const t0 = Wd('04', 'cinq') - 0.1
      TRIB.billets.passes.forEach((c, k) => c.setAttribute('opacity', clamp((t - t0 - k * 0.08) / 0.12).toFixed(3)))
      TRIB.billets.prix.setAttribute('opacity', pop1(Wd('04', 'trois')))
      TRIB.billets.lune.setAttribute('opacity', pop1(Wd('04', 'nuit')))
    }
    if (prop(TRIB.portique, id === '05', S('05') - 0.1, E('05') + 0.05, 540, 600, 0.68) > 0) {
      const ring = t > Wd('05', 'sonne') - 0.1
      const blink = ring ? 0.55 + 0.45 * Math.sign(Math.sin(t * 16)) : 0.3
      TRIB.portique.voyant.setAttribute('opacity', blink.toFixed(3))
      TRIB.portique.ondes.setAttribute('opacity', ring ? blink.toFixed(3) : 0)
      TRIB.portique.cuillere.setAttribute('opacity', pop1(Wd('05', 'cuillere')))
    }
    if (prop(TRIB.dossier, id === '06', S('06') - 0.1, E('06') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.dossier.r[0].setAttribute('opacity', pop1(Wd('06', 'aucun')))
      TRIB.dossier.r[1].setAttribute('opacity', pop1(Wd('06', 'aucun', 1)))
      TRIB.dossier.mamie.setAttribute('opacity', pop1(Wd('06', 'grand')))
    }
    if (prop(TRIB.juge, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.juge.trois.setAttribute('opacity', pop1(Wd('07', 'trois')))
      TRIB.juge.foyer.setAttribute('opacity', pop1(Wd('07', 'foyer')))
    }
    if (prop(TRIB.vasseur, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.vasseur.cal.setAttribute('opacity', pop1(Wd('08', 'quatre')))
      TRIB.vasseur.zero.setAttribute('opacity', pop1(Wd('08', 'pas')))
    }
    if (prop(TRIB.avion, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.avion.marteau.setAttribute('opacity', pop1(Wd('09', 'juge')))
      TRIB.avion.stop.setAttribute('opacity', pop1(Wd('09', 'retenu')))
    }
    if (prop(TRIB.police, id === '10', S('10') - 0.1, E('10') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.police.badge.setAttribute('opacity', pop1(Wd('10', 'frontieres')))
      TRIB.police.ligne.setAttribute('opacity', pop1(Wd('10', 'trente')))
      TRIB.police.m.setAttribute('opacity', pop1(Wd('10', 'trente')))
    }
    if (prop(TRIB.minutes, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 600, 0.68) > 0) {
      // Les cadrans comptent en minutes : un tour = 60 min.
      const u1 = prog(t, Wd('11', 'quatre') - 0.1, 0.6, ease.io3)
      const u2 = prog(t, Wd('11', 'douze') - 0.1, 0.9, ease.io3)
      TRIB.setHeure(TRIB.minutes.h1, 0.001 + (12 * 4 * u1) / 60, 0)
      TRIB.setHeure(TRIB.minutes.h2, 0.001 + (12 * 12 * u2) / 60, 0)
      TRIB.minutes.l1.setAttribute('opacity', pop1(Wd('11', 'quatre')))
      TRIB.minutes.l2.setAttribute('opacity', pop1(Wd('11', 'douze')))
      TRIB.minutes.parti.setAttribute('opacity', pop1(Wd('11', 'lavion')))
      TRIB.minutes.parti.setAttribute('transform', `translate(${(-260 * prog(t, Wd('11', 'lavion'), 1.2, ease.in3)).toFixed(1)} ${(-60 * prog(t, Wd('11', 'lavion'), 1.2, ease.in3)).toFixed(1)})`)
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
  updateGrain(t, cur === ECRAN ? 14 : cur === PORTE ? 12 : 13)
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
