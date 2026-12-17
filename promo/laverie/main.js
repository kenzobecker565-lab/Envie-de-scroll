/**
 * ============================================================================
 *  « Affaire Classée ? » — la laverie (≈ 65 s, 1080 × 1920)
 * ============================================================================
 *  Style A : motion design 2D vectoriel en SVG, gros sous-titres animés.
 *
 *  1. La laverie, le mardi soir : le mur de machines, le banc, Nathalie
 *     derrière la table de pliage et les deux enfants à gauche.
 *  2. La caméra du plafond (cadre REC) : le papier « hors service » collé sur
 *     une machine… qui tourne quand même.
 *  3. Sa fiche : 51 ans, employée de laverie… tampon « JUGÉE ».
 *  4. Le procès (un accessoire par réplique, coupes rapides).
 *  5. Le vote, puis le nouvel appel à l'abonnement : une fausse carte de
 *     profil, un doigt qui appuie sur le « + », confettis, « ABONNÉ », la carte
 *     de juré officiel tamponnée « VALIDÉ », puis « À TOI DE JOUER ».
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
const back = ease.back(1.8)
const popS = (t, t0, t1 = Infinity, dur = 0.4) => {
  const a = t < t0 ? 0 : back(clamp((t - t0) / dur))
  const b = t1 === Infinity ? 1 : 1 - ease.in3(clamp((t - t1) / 0.25))
  return Math.max(0, a * b)
}
const place = (el, x, y, s = 1, r = 0) => el.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${Math.max(0.001, s)})`)
const show = (el, on) => el.setAttribute('display', on ? 'inline' : 'none')

// ------------------------------------------------------------------ la scène

const stage = document.getElementById('stage')
const root = svg('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, stage)
const defs = svg('defs', {}, root)
const grad = (id, stops, attrs = {}) => {
  const g = svg(attrs.r ? 'radialGradient' : 'linearGradient', { id, ...attrs }, defs)
  for (const [o, c, a = 1] of stops) svg('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g)
}
grad('nightFire', [[0, '#1a0f2a'], [0.55, '#5a1f1a'], [1, '#c4501c']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('fireGlow', [[0, '#ffb347', 0.75], [0.5, '#ff6a1f', 0.25], [1, '#ff6a1f', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('glowRed', [[0, '#ff2a3d', 0.85], [1, '#ff2a3d', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('glowBlue', [[0, '#2f6bff', 0.85], [1, '#2f6bff', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('shopLight', [[0, '#d9f0ff', 0.35], [1, '#d9f0ff', 0]], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('aisle', [[0, '#26303f'], [1, '#0d1118']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('nuit', [[0, '#0b1230'], [0.6, '#1d2a5c'], [1, '#2a3350']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('garage', [[0, '#1b2130'], [0.6, '#2b3344'], [1, '#11151d']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('store', [[0, '#3a4766'], [0.6, '#232b40'], [1, '#141824']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('cctv', [[0, '#2c3a33'], [1, '#121a16']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('court', [[0, '#27305a'], [1, '#121733']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('courtRed', [[0, '#5a1f1a'], [1, '#1e0b08']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('courtDark', [[0, '#141a33'], [1, '#05070f']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('spot', [[0, '#bcd2ff', 0.38], [1, '#bcd2ff', 0]], { cx: 0.5, cy: 0.35, r: 0.55 })
grad('beam', [[0, '#ffe7b0', 0.45], [1, '#ffe7b0', 0]], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('desk', [[0, '#9a6542'], [1, '#6a3f26']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('bar', [[0, '#9aa6c4'], [0.5, '#e6ecff'], [1, '#6c7896']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('vignette', [[0.55, '#000', 0], [1, '#000', 0.6]], { cx: 0.5, cy: 0.45, r: 0.75 })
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

// Position (dans le repère du personnage) de la main d'un bras [épaule, coude] (voir personnage.js).
function handLocal([sh, el], side) {
  const a1 = Math.PI / 2 - side * sh
  const ex = side * 200 + Math.cos(a1) * 170
  const ey = 70 + Math.sin(a1) * 170
  const a2 = Math.PI / 2 - side * (sh + el)
  return [ex + Math.cos(a2) * 194, ey + Math.sin(a2) * 194]
}
const handAt = (x, y, s, arm, side) => {
  const [hx, hy] = handLocal(arm, side)
  return [x + hx * s, y + hy * s]
}

const PROC = { robe: '#c43a2f', hair: 'short', hairColor: '#1d140e', skin: '#c68a5e', iris: '#2b1d12' }
const AVO = { robe: '#23262f', jabot: true, hair: 'slick', hairColor: '#9a9a9a', skin: '#f0c4a0', iris: '#3b5b8a' }
// Nathalie : blouse bleue de la laverie, chignon gris.
const NATHALIE = { robe: '#2f6bb5', jabot: false, collar: '#ffffff', hair: 'bun', hairColor: '#7a7570', skin: '#e8b98f', iris: '#4a6a52', female: true }
const NATHALIE_BOX = { ...NATHALIE, robe: '#5b6472', collar: '#e5e7eb' }
// Les deux enfants : six et neuf ans.
const PETIT = { robe: '#e8a33d', jabot: false, collar: null, hair: 'short', hairColor: '#2a1c12', skin: '#8a5a38', iris: '#2b1d12' }
const GRANDE = { robe: '#4abdb5', jabot: false, collar: null, hair: 'bob', hairColor: '#3a2416', skin: '#c68a5e', iris: '#3b2a1a', female: true }

// Une signature (gribouillis).
const SIGN = 'M -90 10 Q -70 -30 -50 10 T -10 10 Q 10 -40 30 10 T 70 0 L 100 -10'
// Une machine à laver, vue de face. Dessinée à l'échelle 1 dans le groupe reçu.
function machine(parent, { on = false } = {}) {
  const g = svg('g', {}, parent)
  svg('rect', { x: -72, y: -96, width: 144, height: 192, rx: 14, fill: '#eef3f8', stroke: '#10121a', 'stroke-width': 7 }, g)
  svg('rect', { x: -58, y: -78, width: 116, height: 30, rx: 9, fill: '#cfd9e6', stroke: '#10121a', 'stroke-width': 6 }, g)
  svg('circle', { cx: 44, cy: -63, r: 9, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 4 }, g)
  svg('circle', { cx: 0, cy: 22, r: 54, fill: '#cfd9e6', stroke: '#10121a', 'stroke-width': 7 }, g)
  g.hublot = svg('circle', { cx: 0, cy: 22, r: 38, fill: on ? '#86c7e6' : '#3a4454' }, g)
  g.drum = svg('path', { d: 'M -24 0 L 24 0 M 0 -24 L 0 24', stroke: '#eef3f8', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: on ? 0.8 : 0, transform: 'translate(0 22)' }, g)
  return g
}
// Le papier « hors service » collé sur une machine.
function papier(parent) {
  const g = svg('g', {}, parent)
  svg('rect', { x: -88, y: -60, width: 176, height: 120, rx: 8, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 7 }, g)
  txt(g, 'HORS', { x: 0, y: -8, 'font-size': 46, fill: '#e5484d' })
  txt(g, 'SERVICE', { x: 0, y: 42, 'font-size': 40, fill: '#e5484d' })
  return g
}
// Un petit tas de linge plié.
function linge(parent, c = '#f4f1ea') {
  const g = svg('g', {}, parent)
  for (let k = 0; k < 3; k++) svg('rect', { x: -44, y: -14 - k * 22, width: 88, height: 20, rx: 7, fill: k === 1 ? '#cfe3f2' : c, stroke: '#10121a', 'stroke-width': 5 }, g)
  return g
}

// 1 et 2 · La laverie, le mardi soir : une seule pièce claire, vue de face.
function laverie(L) {
  svg('rect', { x: -400, y: -400, width: W + 800, height: H + 800, fill: '#eef4f8' }, L.far)
  svg('rect', { x: -400, y: -400, width: W + 800, height: 1060, fill: '#dfebf2' }, L.far)
  // L'enseigne.
  const panneau = svg('g', { transform: 'translate(540 318)' }, L.far)
  svg('rect', { x: -330, y: -74, width: 660, height: 148, rx: 16, fill: '#2f6bb5', stroke: '#10121a', 'stroke-width': 9 }, panneau)
  txt(panneau, 'LAVERIE', { x: 0, y: -8, 'font-size': 64, fill: '#ffffff' })
  txt(panneau, 'OUVERT 7 J / 7', { x: 0, y: 46, 'font-size': 34, fill: '#d6e6f5' })
  // Le carrelage du mur.
  for (let c = 0; c < 12; c++) svg('rect', { x: 10 + c * 90, y: 430, width: 84, height: 180, rx: 6, fill: '#e9f1f6', stroke: '#cdd9e2', 'stroke-width': 4 }, L.far)
  // Le mur de machines, sur son socle.
  svg('rect', { x: 10, y: 1000, width: 1060, height: 30, rx: 9, fill: '#c3ccd6', stroke: '#10121a', 'stroke-width': 5 }, L.far)
  const row = []
  for (let c = 0; c < 6; c++) {
    const on = c === 2 || c === 4
    const g = svg('g', { transform: `translate(${118 + c * 172} 894) scale(0.92)` }, L.far)
    row.push(machine(g, { on }))
  }
  // Les deux papiers collés, sur les machines 2 et 4.
  const pap = [2, 4].map((c) => {
    const g = papier(L.mid)
    place(g, 118 + c * 172, 848, 0.62, -4)
    return g
  })
  // La table de pliage, au premier plan.
  const table = svg('g', {}, L.front)
  svg('rect', { x: -200, y: 1330, width: W + 400, height: 300, fill: '#c9d4dc', stroke: '#10121a', 'stroke-width': 9 }, table)
  svg('rect', { x: -200, y: 1290, width: W + 400, height: 56, rx: 12, fill: '#f4f8fa', stroke: '#10121a', 'stroke-width': 9 }, table)
  // Le linge plié qui occupe la table.
  linge(svg('g', { transform: 'translate(828 1272) scale(0.95)' }, table))
  linge(svg('g', { transform: 'translate(962 1276) scale(0.8)' }, table), '#fdf3d2')
  linge(svg('g', { transform: 'translate(706 1278) scale(0.72)' }, table), '#e6d9f2')
  // Un panier à linge, posé au bout de la table.
  const panier = svg('g', { transform: 'translate(96 1252)' }, table)
  svg('path', { d: 'M -86 -58 L 86 -58 L 70 70 L -70 70 Z', fill: '#4abdb5', stroke: '#10121a', 'stroke-width': 8 }, panier)
  svg('rect', { x: -98, y: -78, width: 196, height: 26, rx: 10, fill: '#3aa49c', stroke: '#10121a', 'stroke-width': 8 }, panier)
  for (let k = 0; k < 4; k++) svg('path', { d: `M ${-62 + k * 40} -50 L ${-70 + k * 40} 62`, stroke: '#2f8c85', 'stroke-width': 6 }, panier)
  linge(svg('g', { transform: 'translate(0 -62) scale(0.62)' }, panier))
  // Le sac de linge des enfants, sur la table.
  const sac = svg('g', { opacity: 0 }, L.front)
  svg('path', { d: 'M -74 -56 L 74 -56 L 88 94 L -88 94 Z', fill: '#e3e9ef', stroke: '#10121a', 'stroke-width': 8 }, sac)
  svg('path', { d: 'M -42 -56 Q -42 -100 0 -100 Q 42 -100 42 -56', fill: 'none', stroke: '#10121a', 'stroke-width': 7 }, sac)
  linge(svg('g', { transform: 'translate(-6 -16) scale(0.62)' }, sac), '#fdf3d2')
  // Le banc, à gauche, avec les deux enfants.
  const banc = svg('g', {}, L.mid)
  svg('rect', { x: 40, y: 1200, width: 420, height: 24, rx: 10, fill: '#b58a5e', stroke: '#10121a', 'stroke-width': 7 }, banc)
  for (const bx of [80, 400]) svg('rect', { x: bx, y: 1222, width: 20, height: 130, rx: 7, fill: '#8e6a46', stroke: '#10121a', 'stroke-width': 6 }, banc)
  const nathalie = makePerson(L.mid, NATHALIE)
  const petit = makePerson(L.mid, PETIT)
  const grande = makePerson(L.mid, GRANDE)
  return { nathalie, petit, grande, pap, row, sac, table, panneau }
}

const EMEUTE = scene('emeute', (L) => {
  const B = laverie(L)
  B.affaires = svg('g', { opacity: 0 }, L.fx)
  svg('rect', { x: -350, y: -66, width: 700, height: 132, rx: 22, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 8, transform: 'translate(540 880) rotate(-2)' }, B.affaires)
  txt(B.affaires, 'ELLE LAVE LEURS AFFAIRES', { x: 540, y: 902, 'font-size': 52, fill: '#1d2a5c', transform: 'rotate(-2 540 880)' })
  B.voiture = svg('g', { opacity: 0 }, L.fx)
  svg('rect', { x: -330, y: -70, width: 660, height: 140, rx: 24, fill: '#b3232b', stroke: '#10121a', 'stroke-width': 8, transform: 'translate(540 880) rotate(-4)' }, B.voiture)
  txt(B.voiture, 'ILS DORMENT EN VOITURE', { x: 540, y: 906, 'font-size': 54, fill: '#ffffff', transform: 'rotate(-4 540 880)' })
  return B
})

// 2 · La caméra du plafond : le papier collé, puis la machine qui tourne quand même.
const VIDEO = scene('video', (L) => {
  const B = laverie(L)
  const ring = svg('circle', { cx: 0, cy: 0, r: 160, fill: 'none', stroke: '#e5484d', 'stroke-width': 12, 'stroke-dasharray': 1010, 'stroke-dashoffset': 1010 }, L.fx)
  for (let y = -200; y < H + 200; y += 12) svg('rect', { x: -400, y, width: W + 800, height: 3, fill: '#000', opacity: 0.1 }, L.fx)
  return { ...B, ring }
})

// 3 · Sa fiche : la photo, les mentions, puis « JUGÉE ».
const FICHE = scene('fiche', (L) => {
  bg(L, '#0b0d14')
  svg('circle', { cx: 540, cy: 900, r: 820, fill: '#232a40', opacity: 0.7 }, L.far)
  const card = svg('g', {}, L.mid)
  svg('rect', { x: -420, y: -560, width: 840, height: 1120, rx: 30, fill: '#fbf8f0' }, card)
  svg('rect', { x: -420, y: -560, width: 840, height: 120, rx: 30, fill: '#1d2a5c' }, card)
  txt(card, 'FICHE · PRÉVENUE', { x: 0, y: -480, 'font-size': 48, fill: '#fff' })
  svg('rect', { x: -170, y: -400, width: 340, height: 380, rx: 16, fill: '#c9d6e8' }, card)
  const photo = svg('g', { 'clip-path': 'url(#photoClip)' }, card)
  const clip = svg('clipPath', { id: 'photoClip' }, defs)
  svg('rect', { x: -170, y: -400, width: 340, height: 380, rx: 16 }, clip)
  const ines = makePerson(photo, NATHALIE)
  const rows = ['NATHALIE', '51 ANS', 'EMPLOYÉE DEPUIS 8 ANS', 'JAMAIS UN AVERTISSEMENT'].map((s, k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 60 + k * 100, 'font-size': k === 0 ? 76 : 42, fill: '#1d2a5c' })
    return g
  })
  return { card, ines, rows }
})

// 4 · Le procès : chaque réplique a son plan et son accessoire.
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
  // La facture du gérant : mille neuf cents euros.
  const facture = prop((g) => {
    svg('rect', { x: -270, y: -280, width: 540, height: 560, rx: 20, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -270, y: -280, width: 540, height: 104, rx: 20, fill: '#1d2a5c' }, g)
    txt(g, 'NOTE DU GÉRANT', { x: 0, y: -206, 'font-size': 44, fill: '#ffffff' })
    txt(g, 'EAU', { x: 0, y: -108, 'font-size': 36, fill: '#6b7280' })
    txt(g, 'ÉLECTRICITÉ', { x: 0, y: -56, 'font-size': 36, fill: '#6b7280' })
    txt(g, 'MACHINES', { x: 0, y: -4, 'font-size': 36, fill: '#6b7280' })
    svg('path', { d: 'M -200 30 L 200 30', stroke: '#c9d6e8', 'stroke-width': 6 }, g)
    txt(g, '1 900 €', { x: 0, y: 150, 'font-size': 112, fill: '#e5484d' })
    txt(g, 'TOTAL', { x: 0, y: 220, 'font-size': 32, fill: '#6b7280' })
  })
  // La voiture, la nuit : ils y dormaient.
  const voiture = prop((g) => {
    svg('rect', { x: -300, y: -230, width: 600, height: 460, rx: 20, fill: '#121733', stroke: '#10121a', 'stroke-width': 9 }, g)
    for (let k = 0; k < 20; k++) svg('circle', { cx: -280 + ((k * 97) % 560), cy: -210 + ((k * 61) % 150), r: 3, fill: '#ffffff', opacity: 0.5 }, g)
    const car = svg('g', { transform: 'translate(0 60)' }, g)
    svg('path', { d: 'M -240 40 L -190 -40 Q -170 -70 -120 -70 L 120 -70 Q 170 -70 195 -36 L 240 40 Z', fill: '#4a5568', stroke: '#10121a', 'stroke-width': 8 }, car)
    svg('rect', { x: -250, y: 36, width: 500, height: 56, rx: 20, fill: '#5b6472', stroke: '#10121a', 'stroke-width': 8 }, car)
    svg('path', { d: 'M -156 20 L -124 -44 L -14 -44 L -14 20 Z', fill: '#9fc6e8' }, car)
    svg('path', { d: 'M 14 20 L 14 -44 L 120 -44 L 158 20 Z', fill: '#9fc6e8' }, car)
    for (const cx of [-150, 150]) svg('circle', { cx, cy: 100, r: 44, fill: '#1d2130', stroke: '#10121a', 'stroke-width': 8 }, car)
    for (const [cx, r] of [[-78, 26], [60, 30]]) {
      svg('circle', { cx, cy: -8, r, fill: '#2a1c12' }, car)
      svg('circle', { cx: cx + 2, cy: 2, r: r - 7, fill: '#8a5a38' }, car)
    }
    txt(g, 'ILS Y DORMAIENT', { x: 0, y: 198, 'font-size': 50, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 8, 'paint-order': 'stroke' })
  })
  // Le procureur : il y avait des solutions.
  const solutions = prop((g) => {
    svg('rect', { x: -290, y: -210, width: 580, height: 420, rx: 20, fill: '#1d2130', stroke: '#10121a', 'stroke-width': 9 }, g)
    txt(g, 'IL Y AVAIT', { x: 0, y: -130, 'font-size': 46, fill: '#f4f1ea' })
    const lignes = ['DOUCHES MUNICIPALES', 'ASSOCIATIONS', 'SERVICES SOCIAUX']
    lignes.forEach((s, k) => {
      const y = -50 + k * 78
      svg('rect', { x: -250, y: y - 30, width: 44, height: 44, rx: 8, fill: '#2b3344', stroke: '#8a93a6', 'stroke-width': 5 }, g)
      svg('path', { d: `M -240 ${y - 8} L -230 ${y + 4} L -212 ${y - 24}`, fill: 'none', stroke: '#2fd27a', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g)
      txt(g, s, { x: -186, y, 'font-size': 36, fill: '#f4f1ea', 'text-anchor': 'start' })
    })
  })
  // Le mot de la maîtresse.
  const mot = prop((g) => {
    svg('rect', { x: -280, y: -250, width: 560, height: 500, rx: 14, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9, transform: 'rotate(-2)' }, g)
    const in0 = svg('g', { transform: 'rotate(-2)' }, g)
    txt(in0, 'MOT DE LA MAÎTRESSE', { x: 0, y: -170, 'font-size': 34, fill: '#6b7280' })
    svg('path', { d: 'M -220 -140 L 220 -140', stroke: '#c9d6e8', 'stroke-width': 5 }, in0)
    txt(in0, '« VOTRE FILS', { x: 0, y: -40, 'font-size': 62, fill: '#1d2a5c' })
    txt(in0, 'SENT MAUVAIS. »', { x: 0, y: 36, 'font-size': 62, fill: '#1d2a5c' })
    svg('path', { d: SIGN, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 6, transform: 'translate(90 150) scale(0.7)' }, in0)
    g.age = svg('g', { transform: 'translate(-20 210) rotate(-6)', opacity: 0 }, g)
    svg('rect', { x: -200, y: -52, width: 400, height: 104, rx: 16, fill: '#ffffff', stroke: '#e5484d', 'stroke-width': 10 }, g.age)
    txt(g.age, 'IL A 6 ANS', { x: 0, y: 20, 'font-size': 58, fill: '#e5484d' })
  })
  // Le faux papier.
  const faux = prop((g) => {
    svg('rect', { x: -260, y: -200, width: 520, height: 400, rx: 18, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    txt(g, 'HORS', { x: 0, y: -50, 'font-size': 110, fill: '#e5484d' })
    txt(g, 'SERVICE', { x: 0, y: 60, 'font-size': 96, fill: '#e5484d' })
    g.tampon = svg('g', { transform: 'translate(0 150) rotate(-8)', opacity: 0 }, g)
    svg('rect', { x: -170, y: -46, width: 340, height: 92, rx: 14, fill: 'rgba(255,255,255,0.92)', stroke: '#10121a', 'stroke-width': 10 }, g.tampon)
    txt(g.tampon, 'C’EST FAUX', { x: 0, y: 18, 'font-size': 54, fill: '#10121a' })
  })
  // La réponse du gérant.
  const reponse = prop((g) => {
    svg('rect', { x: -300, y: -210, width: 600, height: 420, rx: 20, fill: '#2a120a', stroke: '#10121a', 'stroke-width': 9 }, g)
    txt(g, 'ELLE LUI A DEMANDÉ.', { x: 0, y: -130, 'font-size': 40, fill: '#ffb36b' })
    svg('path', { d: 'M -230 -90 L 230 -90', stroke: '#6b4a32', 'stroke-width': 5 }, g)
    txt(g, '« CE N’EST PAS', { x: 0, y: 0, 'font-size': 56, fill: '#ffffff' })
    txt(g, 'UNE ŒUVRE', { x: 0, y: 72, 'font-size': 56, fill: '#ffffff' })
    txt(g, 'DE CHARITÉ. »', { x: 0, y: 144, 'font-size': 56, fill: '#ffd166' })
  })
  // Deux machines en moins, quatre mois.
  const moins = prop((g) => {
    svg('rect', { x: -290, y: -240, width: 580, height: 480, rx: 20, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    for (const dx of [-120, 120]) {
      const m = svg('g', { transform: `translate(${dx} -60) scale(0.78)`, opacity: 0.55 }, g)
      machine(m)
      svg('path', { d: 'M -70 -94 L 70 94 M 70 -94 L -70 94', stroke: '#e5484d', 'stroke-width': 12, 'stroke-linecap': 'round' }, m)
    }
    txt(g, '2 MACHINES EN MOINS', { x: 0, y: 130, 'font-size': 44, fill: '#1d2a5c' })
    txt(g, 'PENDANT 4 MOIS', { x: 0, y: 196, 'font-size': 52, fill: '#e5484d' })
  })
  // La laverie vide, le mardi soir.
  const vide = prop((g) => {
    svg('rect', { x: -290, y: -220, width: 580, height: 440, rx: 20, fill: '#dfebf2', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -250, y: 56, width: 500, height: 18, rx: 7, fill: '#c3ccd6', stroke: '#10121a', 'stroke-width': 5 }, g)
    for (let c = 0; c < 4; c++) {
      const m = svg('g', { transform: `translate(${-186 + c * 124} -8) scale(0.6)` }, g)
      machine(m, { on: c === 1 })
    }
    txt(g, 'MARDI, 21 H', { x: 0, y: 136, 'font-size': 50, fill: '#1d2a5c' })
    txt(g, 'PERSONNE', { x: 0, y: 196, 'font-size': 56, fill: '#2f6bb5' })
  })
  // Trois ans et quarante-cinq mille euros.
  const peine = prop((g) => {
    svg('rect', { x: -300, y: -260, width: 600, height: 520, rx: 20, fill: '#1d2130', stroke: '#10121a', 'stroke-width': 8 }, g)
    txt(g, '3 ANS', { x: 0, y: 20, 'font-size': 160, fill: '#e5484d' })
    for (let i = 0; i < 6; i++) svg('rect', { x: -270 + i * 104, y: -260, width: 22, height: 520, rx: 11, fill: 'url(#bar)' }, g)
    g.amende = svg('g', { transform: 'translate(30 190) rotate(-8)', opacity: 0 }, g)
    svg('rect', { x: -250, y: -56, width: 500, height: 112, rx: 16, fill: '#ffffff', stroke: '#e5484d', 'stroke-width': 10 }, g.amende)
    txt(g.amende, '+ 45 000 €', { x: 0, y: 20, 'font-size': 62, fill: '#e5484d' })
  })
  // Aujourd'hui : un appartement, et l'école.
  const apres = prop((g) => {
    svg('rect', { x: -290, y: -250, width: 580, height: 500, rx: 20, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -290, y: -250, width: 580, height: 100, rx: 20, fill: '#12a150' }, g)
    txt(g, 'DEPUIS JUIN', { x: 0, y: -180, 'font-size': 52, fill: '#ffffff' })
    const im = svg('g', { transform: 'translate(-150 30)' }, g)
    svg('rect', { x: -90, y: -80, width: 180, height: 180, rx: 10, fill: '#cfe3f2', stroke: '#10121a', 'stroke-width': 7 }, im)
    svg('path', { d: 'M -110 -80 L 0 -150 L 110 -80 Z', fill: '#b58a5e', stroke: '#10121a', 'stroke-width': 7 }, im)
    for (const [dx, dy] of [[-44, -30], [44, -30], [-44, 44], [44, 44]]) svg('rect', { x: dx - 28, y: dy - 26, width: 56, height: 52, rx: 6, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 5 }, im)
    const kids = svg('g', { transform: 'translate(140 40)' }, g)
    for (let k = 0; k < 2; k++) {
      const e = svg('g', { transform: `translate(${-50 + k * 100} 0)` }, kids)
      svg('circle', { cx: 0, cy: -48, r: 34, fill: k ? '#c68a5e' : '#8a5a38', stroke: '#10121a', 'stroke-width': 6 }, e)
      svg('path', { d: 'M -34 -6 Q 0 -24 34 -6 L 40 106 L -40 106 Z', fill: k ? '#4abdb5' : '#e8a33d', stroke: '#10121a', 'stroke-width': 6 }, e)
    }
    txt(g, 'ET À L’ÉCOLE, PROPRES', { x: 0, y: 212, 'font-size': 44, fill: '#12a150' })
  })
  return { procBg, avoBg, hotBg, hotFill, proc, avo, facture, voiture, solutions, mot, faux, reponse, moins, vide, peine, apres }
})

// 5 · Le vote, puis l'appel à l'abonnement : la démo du « + ».
const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, NATHALIE_BOX)
  for (let i = 0; i < 9; i++) svg('rect', { x: 20 + i * 130, y: -200, width: 26, height: 2100, rx: 13, fill: 'url(#bar)', opacity: 0.8 }, L.front)
  svg('rect', { x: -100, y: 1700, width: W + 200, height: 400, fill: '#0b0f22' }, L.front)
  // Hors caméra : l'écran d'abonnement.
  const cta = svg('g', {}, L.fx.parentNode)
  const dim = svg('rect', { x: 0, y: 0, width: W, height: H, fill: '#05070f', opacity: 0 }, cta)
  // La carte de profil.
  const card = svg('g', {}, cta)
  svg('rect', { x: -400, y: -340, width: 800, height: 660, rx: 48, fill: '#000', opacity: 0.35, transform: 'translate(0 18)' }, card)
  svg('rect', { x: -400, y: -340, width: 800, height: 660, rx: 48, fill: '#ffffff' }, card)
  const avClip = svg('clipPath', { id: 'avClip' }, defs)
  svg('circle', { cx: 0, cy: -150, r: 140 }, avClip)
  svg('circle', { cx: 0, cy: -150, r: 152, fill: '#fe2c55' }, card)
  svg('circle', { cx: 0, cy: -150, r: 144, fill: '#ffffff' }, card)
  const avatar = svg('image', { x: -140, y: -290, width: 280, height: 280, 'clip-path': 'url(#avClip)', preserveAspectRatio: 'xMidYMid slice' }, card)
  const ripple = [0, 1, 2].map(() => svg('circle', { cx: 0, cy: -10, r: 46, fill: 'none', stroke: '#fe2c55', 'stroke-width': 10, opacity: 0 }, card))
  const plus = svg('g', { transform: 'translate(0 -10)' }, card)
  const plusDisc = svg('circle', { r: 46, fill: '#fe2c55', stroke: '#fff', 'stroke-width': 8 }, plus)
  const plusSign = svg('path', { d: 'M -20 0 L 20 0 M 0 -20 L 0 20', stroke: '#fff', 'stroke-width': 11, 'stroke-linecap': 'round' }, plus)
  const plusCheck = svg('path', { d: 'M -20 2 L -6 16 L 22 -14', fill: 'none', stroke: '#fe2c55', 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, plus)
  txt(card, '@affaireclassee0', { x: 0, y: 108, 'font-size': 60, fill: '#10121a' })
  txt(card, 'Affaire Classée ?', { x: 0, y: 160, 'font-size': 36, fill: '#6b7280', 'font-weight': 700 })
  const btn = svg('g', { transform: 'translate(0 248)' }, card)
  const btnBg = svg('rect', { x: -290, y: -52, width: 580, height: 104, rx: 18, fill: '#fe2c55' }, btn)
  const btnOn = txt(btn, 'S’ABONNER', { x: 0, y: 20, 'font-size': 56, fill: '#fff' })
  const btnDone = svg('g', {}, btn)
  txt(btnDone, 'ABONNÉ', { x: 26, y: 20, 'font-size': 56, fill: '#10121a' })
  svg('path', { d: 'M -150 0 L -130 20 L -96 -18', fill: 'none', stroke: '#12a150', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, btnDone)
  // Les confettis.
  const r = rng(77)
  const confetti = Array.from({ length: 34 }, (_, k) => ({
    el: svg('rect', { x: -9, y: -5, width: 18, height: 10, rx: 3, fill: ['#fe2c55', '#ffd166', '#2fd27a', '#3b82f6', '#ffffff'][k % 5], opacity: 0 }, cta),
    a: r() * Math.PI * 2,
    v: 420 + r() * 520,
    spin: (r() - 0.5) * 1400,
  }))
  // Le doigt qui appuie.
  const finger = svg('g', {}, cta)
  svg('path', { d: 'M -26 0 L -26 -150 Q -26 -178 0 -178 Q 26 -178 26 -150 L 26 -40 L 70 -50 Q 100 -52 104 -24 L 110 60 Q 110 150 40 160 L -30 160 Q -80 150 -90 100 L -110 30 Q -118 4 -92 -2 Q -70 -6 -56 18 L -26 54 Z', fill: '#f2c49b', stroke: '#10121a', 'stroke-width': 7, 'stroke-linejoin': 'round' }, finger)
  svg('path', { d: 'M -16 -150 Q 0 -166 16 -150', fill: 'none', stroke: '#fff', 'stroke-width': 6, opacity: 0.6, 'stroke-linecap': 'round' }, finger)
  // La carte de juré officiel.
  const jure = svg('g', {}, cta)
  svg('rect', { x: -380, y: -120, width: 760, height: 240, rx: 26, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 8 }, jure)
  svg('rect', { x: -380, y: -120, width: 760, height: 46, rx: 22, fill: '#1d2a5c' }, jure)
  txt(jure, 'TRIBUNAL DES ABONNÉS', { x: 0, y: -86, 'font-size': 28, fill: '#ffd166' })
  const jClip = svg('clipPath', { id: 'jClip' }, defs)
  svg('circle', { cx: -270, cy: 30, r: 70 }, jClip)
  svg('circle', { cx: -270, cy: 30, r: 78, fill: '#10121a' }, jure)
  const avatar2 = svg('image', { x: -340, y: -40, width: 140, height: 140, 'clip-path': 'url(#jClip)', preserveAspectRatio: 'xMidYMid slice' }, jure)
  txt(jure, 'CARTE DE', { x: -170, y: -2, 'font-size': 40, fill: '#1d2a5c', 'text-anchor': 'start' })
  txt(jure, 'JURÉ OFFICIEL', { x: -170, y: 66, 'font-size': 58, fill: '#10121a', 'text-anchor': 'start' })
  const valide = svg('g', { transform: 'translate(292 -66) rotate(-12)' }, jure)
  svg('rect', { x: -130, y: -44, width: 260, height: 88, rx: 14, fill: 'rgba(255,255,255,0.85)', stroke: '#12a150', 'stroke-width': 9 }, valide)
  txt(valide, 'VALIDÉ', { x: 0, y: 20, 'font-size': 56, fill: '#12a150' })
  return { actor, cta, dim, card, avatar, avatar2, ripple, plus, plusDisc, plusSign, plusCheck, btnBg, btnOn, btnDone, confetti, finger, jure, valide }
})


// Transitions.
const fxTop = svg('g', {}, root)
const iris = svg('circle', { cx: 540, cy: 960, r: 0, fill: '#ffd166' }, fxTop)
const DOTS = []
for (let y = -1; y < 18; y++) for (let x = -1; x < 10; x++) DOTS.push({ el: svg('circle', { cx: x * 120 + (y % 2) * 60, cy: y * 120, r: 0, fill: '#ffd166' }, fxTop), d: (x + y) * 0.011 })
const flash = svg('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff', opacity: 0 }, fxTop)
svg('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#vignette)' }, root)
// Cadre « vidéo de téléphone ».
const rec = svg('g', { display: 'none' }, root)
svg('rect', { x: 40, y: 140, width: W - 80, height: H - 280, fill: 'none', stroke: '#ffffff', 'stroke-width': 4, opacity: 0.5, rx: 20 }, rec)
svg('rect', { x: 70, y: 232, width: 470, height: 58, rx: 29, fill: 'rgba(10,12,20,0.72)' }, rec)
svg('rect', { x: W - 330, y: 232, width: 260, height: 58, rx: 29, fill: 'rgba(10,12,20,0.72)' }, rec)
const recDot = svg('circle', { cx: 104, cy: 261, r: 14, fill: '#ff3b30' }, rec)
txt(rec, 'REC · CAM 02 · PLAFOND', { x: 132, y: 272, 'font-size': 30, fill: '#ffffff', 'text-anchor': 'start' })
const recTime = svg('text', { x: W - 100, y: 273, 'text-anchor': 'end', 'font-family': 'DejaVu Sans Mono, monospace', 'font-weight': 700, 'font-size': 34, fill: '#ffffff' }, rec)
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
    const s = T.t0 <= 0 && t < 0.3 ? (t < T.t1 ? 1 : 0) : Math.min(popS(t, T.t0, Infinity, T.dur), t < T.t1 ? 1 : 1 - clamp((t - T.t1) / 0.1))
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

// Le hook (titres dans la zone visible de la grille du profil, entre 240 et 1680 px).
const T_CONSOLE = Wd('02', 'tournaient') - 0.05
fs(tag('ELLE LAVE LE LINGE DE DEUX ENFANTS', 'pill red', { t0: 0, t1: SEC.emeute.t1, y: 440, rot: -2 }), 44)
fs(tag('SUR DEUX MACHINES : « HORS SERVICE »', 'pill', { t0: Wd('02', 'collait') - 0.1, t1: T_CONSOLE - 0.05, y: 440, rot: -2 }), 44)
fs(tag('ELLES TOURNAIENT QUAND MÊME.', 'slam white', { t0: T_CONSOLE, t1: Wd('02', 'mardis') - 0.1, y: 520, rot: -3, from: 2.4, dur: 0.2 }), 54)
fs(tag('TOUS LES MARDIS SOIR.', 'slam yellow', { t0: Wd('02', 'mardis') - 0.1, t1: SEC.video.t1, y: 520, rot: -3, from: 2.4, dur: 0.2 }), 72)
fs(tag('JUGÉE', 'stamp', { t0: Wd('03', 'jugee') - 0.05, t1: SEC.fiche.t1, y: 1130, rot: -10, from: 2.8, dur: 0.2 }), 140)
// Le badge qui reste à l'écran (masqué pendant l'appel au vote et le compteur).
const BADGE_OFF = [Wd('04', 'mille') - 0.25, Wd('04', 'euros') + 0.4]
;[[2.9, Wd('04', 'leau') - 0.2], [Wd('04', 'machines') - 0.3, BADGE_OFF[0]], [BADGE_OFF[1], S('14') - 0.2]].forEach(([t0, t1], k) =>
  tag('<span class="dot"></span>VERDICT DEMAIN 20 H', 'badge', { t0, t1, y: 192, from: k ? 1 : 1.4, dur: k ? 0.15 : 0.35 }),
)
// L'appel au vote, tôt : seule une personne sur huit arrive à la fin.
fs(tag('COUPABLE OU NON ? DIS-LE MAINTENANT', 'pill yellow', { t0: Wd('04', 'leau') - 0.2, t1: Wd('04', 'machines') - 0.3, y: 192, rot: -1, from: 1.3, dur: 0.3 }), 44)
// Le procès.
fs(tag('L’EAU ET L’ÉLECTRICITÉ DU GÉRANT', 'pill', { t0: Wd('04', 'machines') - 0.15, t1: BADGE_OFF[0], y: 290, rot: -2 }), 46)
counterTag(Wd('04', 'mille') - 0.1, Wd('04', 'euros') + 0.35, 1900, '€', { y: 300, dur: 0.5 })
fs(tag('ILS ONT 6 ET 9 ANS', 'pill yellow', { t0: Wd('05', 'enfants') - 0.15, t1: Wd('05', 'dormaient') - 0.1, y: 290, rot: -2 }), 50)
fs(tag('ILS DORMAIENT DANS UNE VOITURE.', 'slam white', { t0: Wd('05', 'dormaient') - 0.1, t1: Wd('05', 'mere') - 0.1, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 56)
fs(tag('LEUR MÈRE TRAVAILLE.', 'slam yellow', { t0: Wd('05', 'mere') - 0.1, t1: E('05') + 0.15, y: 310, rot: -3, from: 2.6, dur: 0.2 }), 72)
fs(tag('« IL Y A DES DOUCHES PUBLIQUES »', 'pill', { t0: Wd('06', 'douches') - 0.15, t1: E('06') + 0.1, y: 290, rot: -2 }), 44)
fs(tag('LA MAÎTRESSE AVAIT ÉCRIT UN MOT', 'pill yellow', { t0: Wd('07', 'maitresse') - 0.15, t1: Wd('07', 'votre') - 0.12, y: 290, rot: -2 }), 44)
fs(tag('« VOTRE FILS SENT MAUVAIS. »', 'slam white', { t0: Wd('07', 'votre') - 0.12, t1: Wd('07', 'six') - 0.1, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 58)
fs(tag('IL AVAIT 6 ANS.', 'slam yellow', { t0: Wd('07', 'six') - 0.1, t1: E('07') + 0.2, y: 310, rot: -3, from: 2.6, dur: 0.2 }), 86)
fs(tag('« IL FALLAIT LE DIRE AU GÉRANT »', 'pill', { t0: Wd('08', 'fallait') - 0.15, t1: E('08') + 0.1, y: 290, rot: -2 }), 46)
fs(tag('ELLE LUI A DIT.', 'pill yellow', { t0: Wd('09', 'dit') - 0.2, t1: Wd('09', 'repondu') - 0.1, y: 290, rot: -2 }), 52)
fs(tag('« PAS UNE ŒUVRE DE CHARITÉ »', 'slam white', { t0: Wd('09', 'repondu') - 0.1, t1: E('09') + 0.2, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 54)
fs(tag('2 MACHINES EN MOINS, 4 MOIS', 'pill', { t0: Wd('10', 'deux') - 0.15, t1: E('10') + 0.1, y: 290, rot: -2 }), 46)
fs(tag('LE MARDI SOIR, C’ÉTAIT VIDE.', 'slam white', { t0: Wd('11', 'vide') - 0.25, t1: Wd('11', 'toujours') - 0.1, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 58)
fs(tag('TOUJOURS.', 'slam yellow', { t0: Wd('11', 'toujours') - 0.1, t1: E('11') + 0.2, y: 310, rot: -3, from: 2.6, dur: 0.2 }), 96)
fs(tag('3 ANS + 45 000 €', 'slam white', { t0: Wd('12', 'trois') - 0.06, t1: E('12') + 0.15, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 100)
fs(tag('ILS ONT UN APPARTEMENT DEPUIS JUIN', 'pill yellow', { t0: Wd('13', 'appartement') - 0.2, t1: Wd('13', 'et') - 0.1, y: 300, rot: -2 }), 42)
fs(tag('ET ILS SENTENT BON.', 'slam white', { t0: Wd('13', 'et') - 0.1, t1: E('13') + 0.15, y: 320, rot: -3, from: 2.4, dur: 0.2 }), 80)
// Le vote : coupable ou non coupable, le débat reste ouvert.
const T_CTA = S('15')
const T_TAP = Wd('15', 'plus') - 0.02
const T_RESET = Wd('15', 'jamais') + 0.7
fs(tag('TU ES LE JURÉ', 'big white', { t0: Wd('14', 'jure') - 0.15, t1: T_CTA, y: 330, from: 1.4, dur: 0.5 }), 110)
tag('COUPABLE', 'vote red', { t0: Wd('14', 'coupable') - 0.1, t1: T_CTA, y: 560, rot: -3 })
tag('NON COUPABLE', 'vote blue', { t0: Wd('14', 'non') - 0.1, t1: T_CTA, y: 750, rot: 3 })
fs(tag('ÉCRIS TON VERDICT EN COMMENTAIRE', 'pill yellow', { t0: Wd('14', 'ecris') - 0.1, t1: T_CTA, y: 930, rot: -1 }), 42)
// L'abonnement.
fs(tag('LE VERDICT : DEMAIN 20 H', 'pill yellow', { t0: Wd('15', 'verdict') - 0.1, y: 250, rot: -1 }), 50)

const who = document.createElement('div')
who.className = 'tag who'
ui.append(who)

// Gros sous-titres animés (pas sur l'appel à s'abonner : le bouton le dit).
const capsEl = document.createElement('div')
capsEl.className = 'caps'
ui.append(capsEl)
const CHUNKS = []
for (const line of C.lines.filter((l) => l.id !== '15-abonne')) {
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

const IMPACTS = [
  [0.05, 8],
  [Wd('01', 'lave') - 0.06, 10],
  [Wd('01', 'voiture') - 0.06, 12],
  [Wd('02', 'hors') - 0.1, 10],
  [T_CONSOLE, 16],
  [Wd('02', 'mardis') - 0.1, 12],
  [Wd('03', 'jugee') - 0.05, 16],
  [Wd('04', 'euros') + 0.3, 12],
  [Wd('05', 'dormaient') - 0.1, 14],
  [Wd('06', 'douches') - 0.1, 8],
  [Wd('07', 'votre') - 0.12, 14],
  [Wd('07', 'six') - 0.1, 16],
  [Wd('09', 'repondu') - 0.1, 16],
  [Wd('10', 'deux') - 0.1, 8],
  [Wd('11', 'toujours') - 0.1, 14],
  [Wd('12', 'trois') - 0.06, 14],
  [Wd('13', 'et') - 0.1, 16],
  [Wd('14', 'jure') - 0.15, 8],
  [Wd('14', 'coupable') - 0.1, 5],
  [Wd('14', 'non') - 0.1, 5],
  [T_TAP, 6],
  [Wd('15', 'officiel') - 0.05, 8],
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

function runner(R, t, base = 0) {
  const u = (t - base - R.t0) / R.dur
  const on = u > 0 && u < 1
  R.w.g.setAttribute('display', on ? 'inline' : 'none')
  if (on) R.w.update(lerp(R.from, R.to, u), R.y, R.s, (t - base) * 14)
}

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  for (const s of scenes) s.g.setAttribute('display', t >= s.t0 && t < s.t1 ? 'inline' : 'none')
  const cur = scenes.find((s) => t >= s.t0 && t < s.t1) ?? scenes.at(-1)
  rec.setAttribute('display', cur === VIDEO ? 'inline' : 'none')
  freeze.setAttribute('display', 'none')

  // La laverie (scènes 1 et 2).
  const salle = (B, tt, { mouth = 0 } = {}) => {
    B.nathalie.update(tt, { x: 620, y: 1150, scale: 0.66, brows: 'neutral', mouth, look: [-0.2, 0.2], armR: [0.35, 0.8], armL: [0.2, 0.6], seed: 1.1 })
    B.grande.update(tt, { x: 322, y: 1206, scale: 0.5, brows: 'neutral', mouth: 0.1, look: [0.3, -0.1], armR: [0.25, 0.9], armL: [0.2, 0.85], seed: 2.4 })
    B.petit.update(tt, { x: 184, y: 1238, scale: 0.44, brows: 'neutral', mouth: 0.14, look: [0.35, -0.2], armR: [0.4, 0.95], armL: [0.3, 0.8], seed: 3.3 })
    // Les deux machines « hors service » tournent quand même.
    for (const c of [2, 4]) B.row[c].drum.setAttribute('transform', `translate(0 22) rotate(${(tt * 150 + c * 40).toFixed(1)})`)
  }
  if (cur === EMEUTE) {
    const B = EMEUTE
    salle(B, t, { mouth: 0.14 })
    cam(B, t, { zoom: 1.08 + 0.12 * prog(t, Wd('01', 'lave') - 0.3, 1.6, ease.io3), cx: 540, cy: 1150, push: 0.014, hand: 3 })
    const e = popS(t, Wd('01', 'lave') - 0.1, Wd('01', 'voiture') - 0.12, 0.28)
    B.affaires.setAttribute('opacity', Math.min(1, e))
    B.affaires.setAttribute('transform', `translate(540 880) scale(${Math.max(0.001, Math.min(1.08, e))}) translate(-540 -880)`)
    const s = popS(t, Wd('01', 'voiture') - 0.08, Infinity, 0.26)
    B.voiture.setAttribute('opacity', Math.min(1, s))
    B.voiture.setAttribute('transform', `translate(540 880) scale(${Math.max(0.001, Math.min(1.08, s))}) translate(-540 -880)`)
  }
  if (cur === VIDEO) {
    const B = VIDEO
    const k = t - VIDEO.t0
    const frozen = t >= T_CONSOLE && t < T_CONSOLE + 0.9
    const tt = frozen ? T_CONSOLE : t
    salle(B, tt)
    B.panneau.setAttribute('opacity', 0)
    const sa = popS(tt, Wd('02', 'mardis') - 0.2, Infinity, 0.3)
    B.sac.setAttribute('opacity', Math.min(1, sa))
    place(B.sac, 300, 1216, Math.min(1, sa), Math.sin(tt * 2.4) * 3)
    const f = prog(tt, T_CONSOLE - 0.1, 0.9, ease.io3)
    const zoomC = frozen ? 0.2 * ease.out3(clamp((t - T_CONSOLE) / 0.25)) : 0
    cam(B, tt, { zoom: 1.52 + 0.06 * f + zoomC, cx: lerp(462, 540, f), cy: lerp(880, 980, f), push: 0.006, hand: 2 })
    place(B.ring, 462, 916, 1, 0)
    B.ring.setAttribute('stroke-dashoffset', 1010 * (1 - prog(t, T_CONSOLE + 0.05, 0.45, ease.out3)))
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
    recDot.setAttribute('opacity', Math.floor(t * 2) % 2 ? 0.2 : 1)
    recTime.textContent = `21:0${Math.min(9, Math.floor(frozen ? T_CONSOLE - VIDEO.t0 : k))}`
  }
  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 920, a * 0.95, -2)
    FICHE.ines.update(t, { x: 0, y: -120, scale: 0.62, brows: 'neutral', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['nathalie', 'cinquante', 'employee', 'aujourdhui']
    FICHE.rows.forEach((g, k) => {
      const s = popS(t, Wd('03', keys[k]) - 0.1, Infinity, 0.3)
      g.setAttribute('opacity', Math.min(1, s))
      g.setAttribute('transform', `translate(0 ${(1 - Math.min(1, s)) * 30})`)
    })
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
      brows: isProc ? (['08', '10', '12'].includes(id) ? 'angry' : 'determined') : ['07', '13'].includes(id) ? 'sad' : ['11'].includes(id) ? 'determined' : 'neutral',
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
    prop(TRIB.facture, id === '04', Wd('04', 'leau') - 0.2, E('04') + 0.15, 540, 600, 0.6, -2)
    prop(TRIB.voiture, id === '05', S('05') - 0.05, E('05') + 0.1, 540, 630, 0.62)
    prop(TRIB.solutions, id === '06', S('06') - 0.05, E('06') + 0.05, 540, 620, 0.62)
    if (prop(TRIB.mot, id === '07', Wd('07', 'maitresse') - 0.2, E('07') + 0.1, 540, 600, 0.6) > 0) {
      const s = popS(t, Wd('07', 'six') - 0.08, Infinity, 0.24)
      TRIB.mot.age.setAttribute('opacity', s > 0.01 ? 1 : 0)
      TRIB.mot.age.setAttribute('transform', `translate(-20 210) rotate(-6) scale(${Math.max(0.001, lerp(2.2, 1, Math.min(1, s)))})`)
    }
    if (prop(TRIB.faux, id === '08', Wd('08', 'fallait') - 0.15, E('08') + 0.05, 540, 620, 0.62) > 0) {
      const s = popS(t, Wd('08', 'faux') - 0.08, Infinity, 0.24)
      TRIB.faux.tampon.setAttribute('opacity', s > 0.01 ? 1 : 0)
      TRIB.faux.tampon.setAttribute('transform', `translate(0 150) rotate(-8) scale(${Math.max(0.001, lerp(2.2, 1, Math.min(1, s)))})`)
    }
    prop(TRIB.reponse, id === '09', S('09') - 0.05, E('09') + 0.15, 540, 620, 0.62)
    prop(TRIB.moins, id === '10', S('10') - 0.05, E('10') + 0.05, 540, 600, 0.6)
    prop(TRIB.vide, id === '11', S('11') - 0.05, E('11') + 0.1, 540, 620, 0.62)
    if (prop(TRIB.peine, id === '12', Wd('12', 'trois') - 0.15, E('12') + 0.05, 540, 580, 0.56) > 0) {
      const s = popS(t, Wd('12', 'quarantecinq') - 0.08, Infinity, 0.24)
      TRIB.peine.amende.setAttribute('opacity', s > 0.01 ? 1 : 0)
      TRIB.peine.amende.setAttribute('transform', `translate(30 190) rotate(-8) scale(${Math.max(0.001, lerp(2.2, 1, Math.min(1, s)))})`)
    }
    prop(TRIB.apres, id === '13', S('13') - 0.05, E('13') + 0.05, 540, 600, 0.6)
  }
  if (cur === VOTE) {
    cam(VOTE, t, { zoom: 1.0, cy: 1000, push: 0.015 })
    VOTE.actor.update(t, { x: 540, y: 1360, scale: 1.1, brows: 'sad', look: [0, -0.2], armR: [0.1, 0.8], armL: [0.1, 0.8], seed: 2.6, headNod: 0.05 })
    VOTE.dim.setAttribute('opacity', 0.72 * prog(t, T_CTA - 0.1, 0.4, ease.out3))
    const cIn = popS(t, Wd('15', 'tombe') - 0.1, Infinity, 0.45)
    show(VOTE.card, cIn > 0.01)
    const reset = t > T_RESET
    const pulse = reset ? 1 + 0.06 * Math.max(0, Math.sin((t - T_RESET) * 7)) : 1
    place(VOTE.card, 540, 800, cIn * 0.95, 0)
    // Le doigt arrive, appuie sur le +, repart.
    const fin = prog(t, Wd('15', 'appuie') - 0.1, T_TAP - Wd('15', 'appuie') + 0.05, ease.io3)
    const out = prog(t, T_TAP + 0.35, 0.4, ease.in3)
    const press = t > T_TAP - 0.06 && t < T_TAP + 0.14 ? 0.86 : 1
    show(VOTE.finger, fin > 0.01 && out < 0.99)
    const fsc = 0.9 * press
    place(VOTE.finger, lerp(940, 540, fin) + 380 * out, lerp(1700, 790 + 178 * fsc, fin) + 600 * out, fsc, lerp(-25, 0, fin))
    const done = t > T_TAP + 0.06 && !reset
    VOTE.plusSign.setAttribute('opacity', done ? 0 : 1)
    VOTE.plusCheck.setAttribute('opacity', done ? 1 : 0)
    VOTE.plusDisc.setAttribute('fill', done ? '#ffffff' : '#fe2c55')
    VOTE.plus.setAttribute('transform', `translate(0 -10) scale(${(done ? 1 + 0.25 * Math.exp(-(t - T_TAP) * 6) : pulse).toFixed(3)})`)
    VOTE.btnBg.setAttribute('fill', done ? '#e5e7eb' : '#fe2c55')
    show(VOTE.btnOn, !done)
    show(VOTE.btnDone, done)
    VOTE.ripple.forEach((c, k) => {
      const base = reset ? T_RESET + Math.floor((t - T_RESET) / 1.2) * 1.2 : T_TAP
      const u = (t - base - k * 0.12) / 0.7
      const on = t > T_TAP && u > 0 && u < 1
      c.setAttribute('opacity', on ? (1 - u) * 0.8 : 0)
      c.setAttribute('r', 46 + 120 * u)
    })
    for (const p of VOTE.confetti) {
      const u = t - T_TAP
      const on = u > 0 && u < 1.6
      p.el.setAttribute('opacity', on ? Math.min(1, 2 * (1.6 - u)) : 0)
      if (!on) continue
      const x = 540 + Math.cos(p.a) * p.v * u
      const y = 790 + Math.sin(p.a) * p.v * u + 900 * u * u
      p.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(p.spin * u).toFixed(0)})`)
    }
    // La carte de juré.
    const j = prog(t, Wd('15', 'jure') - 0.2, 0.4, ease.out3)
    show(VOTE.jure, j > 0.01)
    place(VOTE.jure, 540, lerp(2100, 1330, j), 0.92, lerp(8, -3, j))
    const v = popS(t, Wd('15', 'officiel') - 0.05, Infinity, 0.22)
    VOTE.valide.setAttribute('transform', `translate(292 -66) rotate(-12) scale(${Math.max(0.001, lerp(2.4, 0.72, Math.min(1, v)) * (v > 0.01 ? 1 : 0))})`)
    VOTE.valide.setAttribute('opacity', v > 0.01 ? 1 : 0)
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
  updateGrain(t, cur === VIDEO ? 40 : 14)
}

// Grain (plus fort sur la vidéo du téléphone).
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
  const blob = await (await fetch('../proces/marque/photo-profil-tiktok.jpg')).blob()
  const url = await new Promise((res) => {
    const r = new FileReader()
    r.onload = () => res(r.result)
    r.readAsDataURL(blob)
  })
  for (const im of [VOTE.avatar, VOTE.avatar2]) im.setAttribute('href', url)
  await document.fonts.ready
  await document.fonts.load('900 80px "Figtree Variable"')
  seek(0)
})()
window.__promo = { ready, seek, duration: C.duration, fps: FPS }
