/**
 * ============================================================================
  *  « Affaire Classée ? » — Le plateau (1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  À l'hôpital, une aide-soignante nourrit en cachette la mère d'un petit
 *  garçon opéré du cœur, avec un plateau commandé chaque soir au nom d'une
 *  chambre vide, la 12. Le jour où la 12 accueille un enfant diabétique,
 *  l'ordinateur croit son repas déjà servi.
 *
 *  1. L'ouverture : la chambre, la nuit. Un seul tableau, tenu ; le plateau
 *     passe des mains de Patricia à la mère.
 *  2. La preuve : l'écran des commandes, la chambre 12 vide.
 *  3. Sa fiche : PATRICIA, 52 ans, aide-soignante depuis 19 ans.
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
grad('murHop', [[0, '#d9ece9'], [1, '#bcd8d4']], { x1: 0, y1: 0, x2: 0, y2: 1 })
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

// ------------------------------- 1 · la chambre d'hôpital, la nuit
//
// Un seul tableau, tenu. Timéo dans son lit au fond, sa mère sur une chaise
// à gauche, Patricia à droite avec le plateau. La tablette roulante, au
// premier plan, coupe tout le monde à la taille.

const COMPTOIR = 1330 // le haut de la tablette, au premier plan
const SOL = 1500

const LA_S = 0.86
const LA_X = 820
const LA_Y = COMPTOIR - 340 * LA_S
const MERE_S = 0.72
const MERE_X = 250
const MERE_Y = 1190
const FI_S = 0.42
const FI_X = 560
const FI_Y = 1010

const LA = { robe: '#e9f2f7', jabot: false, collar: '#6fb1d6', hair: 'bun', hairColor: '#8a6a50', female: true, skin: '#f0c7a4', iris: '#2b1d12' }
const LA_BOX = LA
const MERE = { robe: '#7a6f9b', jabot: false, collar: '#5b5280', hair: 'bob', hairColor: '#3b2416', female: true, skin: '#e2b08a', iris: '#2b1d12' }
const FI = { robe: '#9fd0f0', jabot: false, collar: null, hair: 'short', hairColor: '#5a3a1e', female: false, skin: '#f1c6a0', iris: '#2b1d12' }

// Le plateau-repas : la cloche, le yaourt, le pain, et le ticket de la chambre.
function plateauRepas(parent, x, y, s = 1, r = 0, label = 'CH. 12') {
  const g = svg('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${s})` }, parent)
  const ink = { stroke: '#10121a', 'stroke-width': 7 }
  svg('rect', { x: -200, y: -70, width: 400, height: 140, rx: 22, fill: '#e8c98f', ...ink }, g)
  svg('ellipse', { cx: -50, cy: -10, rx: 110, ry: 46, fill: '#fbf8f0', ...ink }, g)
  svg('path', { d: 'M -140 -16 C -140 -90 40 -90 40 -16 Z', fill: '#c3ccd8', ...ink }, g)
  svg('circle', { cx: -50, cy: -86, r: 10, fill: '#10121a' }, g)
  svg('rect', { x: 90, y: -50, width: 50, height: 60, rx: 8, fill: '#fbf8f0', ...ink }, g)
  svg('ellipse', { cx: 160, cy: 30, rx: 30, ry: 18, fill: '#d29a55', ...ink }, g)
  const t = svg('g', { transform: 'translate(90 40) rotate(-4)' }, g)
  svg('rect', { x: -60, y: -22, width: 120, height: 44, rx: 6, fill: '#fff', stroke: '#e5484d', 'stroke-width': 5 }, t)
  txt(t, label, { x: 0, y: 12, 'font-size': 28, fill: '#b3232b' })
  return g
}

// La chambre : le mur vert d'eau, la fenêtre de nuit, le moniteur, le lit.
function cuisineFond(L) {
  svg('rect', { x: -900, y: -600, width: 3000, height: 2400, fill: 'url(#murHop)' }, L.far)
  const ink = { stroke: '#0e1618', 'stroke-width': 7 }
  // La fenêtre, la nuit, la lune.
  svg('rect', { x: -40, y: 300, width: 330, height: 420, rx: 14, fill: '#1d2a5c', ...ink }, L.far)
  svg('circle', { cx: 190, cy: 400, r: 46, fill: '#ffe08a' }, L.far)
  svg('path', { d: 'M 125 300 L 125 720 M -40 510 L 290 510', stroke: '#0e1618', 'stroke-width': 10 }, L.far)
  // Le moniteur au mur.
  svg('rect', { x: 700, y: 420, width: 240, height: 170, rx: 14, fill: '#10121a', ...ink }, L.far)
  svg('polyline', { points: '720,520 770,520 790,470 810,560 830,520 920,520', fill: 'none', stroke: '#3ddc84', 'stroke-width': 7 }, L.far)
  svg('rect', { x: -900, y: 1080, width: 3000, height: 1400, fill: 'url(#solHop)' }, L.far)
  // La tête de lit, derrière Timéo.
  svg('rect', { x: 400, y: 840, width: 320, height: 200, rx: 24, fill: '#d6dee6', ...ink }, L.mid)
  // Le dossier de la chaise de la mère.
  svg('rect', { x: 110, y: 980, width: 280, height: 300, rx: 30, fill: '#5e9bf0', ...ink }, L.mid)
}

// La couverture, dessinée après Timéo : il est couché, on ne voit que le buste.
function couverture(L) {
  const ink = { stroke: '#0e1618', 'stroke-width': 7 }
  svg('rect', { x: 380, y: 1030, width: 360, height: 140, rx: 20, fill: '#fbf8f0', ...ink }, L.actor)
  svg('rect', { x: 380, y: 1030, width: 360, height: 40, rx: 14, fill: '#9fd0f0', ...ink }, L.actor)
}

// La tablette roulante de l'hôpital, au premier plan.
function premierPlan(L) {
  const g = svg('g', {}, L.front)
  const ink = { stroke: '#0a0e18', 'stroke-width': 8 }
  svg('rect', { x: -60, y: COMPTOIR, width: 1200, height: 56, rx: 12, fill: '#c9d3dc', ...ink }, g)
  svg('rect', { x: -60, y: COMPTOIR - 14, width: 1200, height: 28, rx: 10, fill: '#eef2f5', ...ink }, g)
  for (const x of [160, 900]) svg('rect', { x: x - 18, y: COMPTOIR + 56, width: 36, height: 700, fill: 'url(#metal)', ...ink }, g)
  return g
}

const ACCUEIL = scene('accueil', (L) => {
  bg(L, '#cfe4e6')
  cuisineFond(L)
  const fille = makePerson(L.actor, FI)
  couverture(L)
  const mere = makePerson(L.actor, MERE)
  const laetitia = makePerson(L.actor, LA)
  premierPlan(L)
  const poignet = svg('g', {}, L.front)
  poignet.b = plateauRepas(poignet, 0, 0, 1)
  return { fille, mere, laetitia, poignet }
})

// -------------------- 2 · la preuve : l'écran des commandes de repas

const ECRAN = scene('ecran', (L, sec, G) => {
  bg(L, '#cfe4e6')
  cuisineFond(L)
  const fille = makePerson(L.actor, FI)
  couverture(L)
  const mere = makePerson(L.actor, MERE)
  const laetitia = makePerson(L.actor, LA)
  const poignet = svg('g', { display: 'none' }, L.actor)
  premierPlan(L)
  const duo = svg('g', {}, G)
  const ink = { stroke: '#10121a', 'stroke-width': 9 }
  svg('rect', { x: -420, y: -380, width: 840, height: 760, rx: 40, fill: '#10121a', ...ink }, duo)
  svg('rect', { x: -380, y: -340, width: 760, height: 680, rx: 18, fill: '#eef4fb' }, duo)
  svg('rect', { x: -380, y: -340, width: 760, height: 110, rx: 18, fill: '#1d2a5c' }, duo)
  txt(duo, 'REPAS DU SOIR · PÉDIATRIE', { x: 0, y: -270, 'font-size': 40, fill: '#fff' })
  const rowsDef = [['CH. 9', 'ROMANE, 6 ANS'], ['CH. 10', 'ILYES, 4 ANS'], ['CH. 11', 'TIMÉO, 5 ANS']]
  rowsDef.forEach(([a, b], k) => {
    const y = -160 + k * 110
    svg('rect', { x: -350, y: y - 44, width: 700, height: 88, rx: 12, fill: '#fff', stroke: '#c3ccd8', 'stroke-width': 4 }, duo)
    mono(duo, a, { x: -260, y: y + 12, 'font-size': 36, fill: '#1d2a5c' })
    mono(duo, b, { x: 70, y: y + 12, 'font-size': 32, fill: '#5e6b82' })
  })
  // La ligne en trop : la chambre 12.
  const curseur = svg('g', { opacity: 0 }, duo)
  svg('rect', { x: -350, y: 126, width: 700, height: 88, rx: 12, fill: '#fff4cc', stroke: '#e5a400', 'stroke-width': 6 }, curseur)
  mono(curseur, 'CH. 12', { x: -260, y: 182, 'font-size': 36, fill: '#b3232b' })
  mono(curseur, '1 REPAS', { x: 70, y: 182, 'font-size': 32, fill: '#b3232b' })
  const vert = svg('g', { opacity: 0, transform: 'translate(90 290) rotate(-6)' }, duo)
  svg('rect', { x: -230, y: -50, width: 460, height: 100, rx: 14, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 7 }, vert)
  txt(vert, 'CHAMBRE VIDE', { x: 0, y: 20, 'font-size': 56, fill: '#fff' })
  const rouge = svg('g', { opacity: 0, transform: 'translate(-260 170)' }, duo)
  svg('ellipse', { cx: 0, cy: 0, rx: 120, ry: 64, fill: 'none', stroke: '#e5484d', 'stroke-width': 10 }, rouge)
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
    ['PATRICIA', 76, '#1d2a5c'],
    ['52 ANS', 56, '#1d2a5c'],
    ['AIDE-SOIGNANTE EN PÉDIATRIE', 40, '#1d2a5c'],
    ['19 ANS · 0 INCIDENT', 46, '#1d2a5c'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -374, y: 396, width: 748, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'VOL ET FAUX', { x: 0, y: 444, 'font-size': 34, fill: '#e5484d' })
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

  // 04 · 38 plateaux au nom de la chambre 12… jusqu'au 3 mars.
  const garnier = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    g.photo = svg('g', { opacity: 0 }, g)
    txt(g.photo, '38', { x: -110, y: 0, 'font-size': 220, fill: '#ffd166' })
    txt(g.photo, 'PLATEAUX', { x: -110, y: 70, 'font-size': 48, fill: '#fff' })
    plateauRepas(g.photo, 170, -60, 0.55, 6)
    g.quarante = svg('g', { transform: 'translate(150 170) rotate(5)', opacity: 0 }, g)
    svg('rect', { x: -130, y: -80, width: 260, height: 170, rx: 14, fill: '#fbf8f0', ...ink(7) }, g.quarante)
    svg('rect', { x: -130, y: -80, width: 260, height: 50, rx: 14, fill: '#e5484d' }, g.quarante)
    txt(g.quarante, 'MARS', { x: 0, y: -44, 'font-size': 32, fill: '#fff' })
    txt(g.quarante, '3', { x: 0, y: 70, 'font-size': 100, fill: '#10121a' })
    g.h = svg('g', {}, g)
  })

  // 05 · la mère de Timéo : −7 kilos, évanouie le 20 février.
  const oxygene = prop((g) => {
    panel(g, '#5e9bf0', '#0e1626')
    g.n = svg('g', {}, g)
    g.alarme = svg('g', {}, g)
    g.rows = [['-7 KG', 'EN 5 SEMAINES', '#ffd166'], ['20 FÉVRIER', 'ÉVANOUIE', '#e5484d']].map(([a, b, c], k) => {
      const r = svg('g', { transform: `translate(0 ${-120 + k * 250})`, opacity: 0 }, g)
      txt(r, a, { x: 0, y: 0, 'font-size': k ? 80 : 130, fill: c })
      txt(r, b, { x: 0, y: k ? 70 : 64, 'font-size': 46, fill: '#fff' })
      return r
    })
  })

  // 06 · Léon, 7 ans, diabétique ; à l'écran, son plateau est « servi ».
  const infarctus = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    polaroid(g, -150, -40, -5, 'LÉON, 7 ANS')
    g.h = svg('g', {}, g)
    const d = svg('g', { transform: 'translate(-150 210) rotate(-3)' }, g)
    svg('rect', { x: -130, y: -34, width: 260, height: 68, rx: 12, fill: '#5e9bf0', ...ink(5) }, d)
    txt(d, 'DIABÉTIQUE', { x: 0, y: 16, 'font-size': 38, fill: '#fff' })
    g.coeur = svg('g', { opacity: 0, transform: 'translate(160 -20)' }, g)
    svg('rect', { x: -140, y: -130, width: 280, height: 260, rx: 18, fill: '#10121a', ...ink(6) }, g.coeur)
    svg('rect', { x: -120, y: -110, width: 240, height: 220, rx: 10, fill: '#eef4fb' }, g.coeur)
    mono(g.coeur, 'CH. 12', { x: 0, y: -50, 'font-size': 40, fill: '#1d2a5c' })
    svg('rect', { x: -100, y: -10, width: 200, height: 70, rx: 12, fill: '#2f9f6a' }, g.coeur)
    txt(g.coeur, 'SERVI', { x: 0, y: 40, 'font-size': 48, fill: '#fff' })
    g.x = svg('g', { opacity: 0 }, g)
    svg('path', { d: 'M 40 -140 L 280 110 M 280 -140 L 40 110', stroke: '#e5484d', 'stroke-width': 24, 'stroke-linecap': 'round' }, g.x)
  })

  // 07 · ce soir-là, Patricia était de repos ; l'équipe de nuit n'a rien vérifié.
  const rapport = prop((g) => {
    panel(g, '#ffd166', '#1a1408')
    const c = svg('g', { transform: 'translate(0 -100)' }, g)
    svg('rect', { x: -200, y: -130, width: 400, height: 260, rx: 18, fill: '#fbf8f0', ...ink(7) }, c)
    svg('rect', { x: -200, y: -130, width: 400, height: 70, rx: 18, fill: '#e5484d' }, c)
    txt(c, '3 MARS', { x: 0, y: -80, 'font-size': 44, fill: '#fff' })
    g.crise = svg('g', { opacity: 0 }, c)
    txt(g.crise, 'PATRICIA :', { x: 0, y: 10, 'font-size': 44, fill: '#1d2a5c' })
    txt(g.crise, 'REPOS', { x: 0, y: 90, 'font-size': 76, fill: '#2f9f6a' })
    g.rea = svg('g', { transform: 'translate(0 190) rotate(-3)', opacity: 0 }, g)
    svg('rect', { x: -290, y: -60, width: 580, height: 120, rx: 14, fill: '#1d2a5c', ...ink(6) }, g.rea)
    txt(g.rea, 'ÉQUIPE DE NUIT', { x: 0, y: 20, 'font-size': 54, fill: '#fff' })
  })

  // 08 · 22 h : l'hypoglycémie, une nuit en soins intensifs.
  const couvreur = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    svg('rect', { x: -260, y: 40, width: 520, height: 110, rx: 20, fill: '#9fd3f0', ...ink(7) }, g)
    svg('rect', { x: -260, y: -20, width: 120, height: 76, rx: 20, fill: '#fbf8f0', ...ink(6) }, g)
    for (const x of [-230, 230]) svg('rect', { x: x - 10, y: 150, width: 20, height: 100, fill: 'url(#metal)' }, g)
    txt(g, 'SOINS INTENSIFS', { x: 60, y: 112, 'font-size': 40, fill: '#1d2a5c' })
    txt(g, '22 H', { x: -150, y: -170, 'font-size': 90, fill: '#fff' })
    g.lunes = [0].map(() => {
      const m = svg('g', { transform: 'translate(170 -190)', opacity: 0 }, g)
      svg('path', { d: 'M 20 -60 A 60 60 0 1 0 20 60 A 46 46 0 1 1 20 -60 Z', fill: '#ffd166', ...ink(5) }, m)
      return m
    })
    g.fini = svg('g', { opacity: 0, transform: 'translate(0 -70) rotate(-4)' }, g)
    svg('rect', { x: -250, y: -48, width: 500, height: 96, rx: 14, fill: '#e5484d', ...ink(6) }, g.fini)
    txt(g.fini, 'HYPOGLYCÉMIE', { x: 0, y: 18, 'font-size': 54, fill: '#fff' })
  })

  // 09 · repas des parents : aucun. 11 € sur son compte.
  const soixante = prop((g) => {
    panel(g, '#2f9f6a', '#0c1a14')
    const t = phone(g, 0, 0, 0, 0.95)
    svg('rect', { x: -146, y: -244, width: 292, height: 70, rx: 16, fill: '#2b3448' }, t)
    txt(t, 'MA BANQUE', { x: 0, y: -196, 'font-size': 32, fill: '#fff' })
    g.foule = [svg('g', { opacity: 0, transform: 'translate(0 -100)' }, t)]
    mono(g.foule[0], 'REPAS PARENTS', { x: 0, y: -10, 'font-size': 24, fill: '#5e6b82' })
    txt(g.foule[0], 'AUCUN', { x: 0, y: 44, 'font-size': 52, fill: '#b3232b' })
    g.n = svg('g', { transform: 'translate(0 80)', opacity: 0 }, t)
    svg('rect', { x: -130, y: -70, width: 260, height: 140, rx: 12, fill: '#fbf8f0', stroke: '#e5484d', 'stroke-width': 5 }, g.n)
    mono(g.n, 'SOLDE :', { x: 0, y: -20, 'font-size': 26, fill: '#5e6b82' })
    txt(g.n, '11 €', { x: 0, y: 48, 'font-size': 70, fill: '#b3232b' })
  })

  // 10 · l'assistante sociale, les tickets, la cafétéria : rien demandé.
  const regle = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    g.items = ['ASSISTANTE SOCIALE', 'TICKETS REPAS', 'CAFÉTÉRIA'].map((s, k) => {
      const r = svg('g', { transform: `translate(0 ${-170 + k * 130})`, opacity: 0 }, g)
      svg('rect', { x: -270, y: -48, width: 540, height: 96, rx: 14, fill: '#fbf8f0', ...ink(6) }, r)
      txt(r, s, { x: 0, y: 16, 'font-size': 44, fill: '#1d2a5c' })
      return r
    })
    g.h = svg('g', {}, g)
    g.min = svg('g', { opacity: 0, transform: 'translate(0 230) rotate(-5)' }, g)
    svg('rect', { x: -270, y: -50, width: 540, height: 100, rx: 14, fill: '#e5484d', ...ink(6) }, g.min)
    txt(g.min, 'RIEN DEMANDÉ', { x: 0, y: 20, 'font-size': 58, fill: '#fff' })
  })

  // 11 · deux lettres à la direction ; réponse : « pas de budget ».
  const trois = prop((g) => {
    panel(g, '#ffd166', '#1a1408')
    for (const [x, r] of [[-120, -8], [-60, -2]]) {
      const p = papier(g, x, -60, 330, 360, r)
      mono(p, 'À LA DIRECTION', { x: 0, y: -130, 'font-size': 26, fill: '#1d2a5c' })
      mono(p, 'JANVIER', { x: 0, y: -94, 'font-size': 24, fill: '#5e6b82' })
      for (let k = 0; k < 4; k++) svg('rect', { x: -130, y: -60 + k * 34, width: 240 - k * 30, height: 12, rx: 6, fill: '#c3ccd8' }, p)
    }
    g.rows = [svg('g', { opacity: 0, transform: 'translate(70 170) rotate(-4)' }, g)]
    svg('rect', { x: -250, y: -80, width: 500, height: 160, rx: 14, fill: '#fbf8f0', stroke: '#e5484d', 'stroke-width': 8 }, g.rows[0])
    txt(g.rows[0], '« PAS DE BUDGET', { x: 0, y: -14, 'font-size': 44, fill: '#b3232b', 'font-style': 'italic' })
    txt(g.rows[0], 'POUR LES ACCOMPAGNANTS »', { x: 0, y: 44, 'font-size': 32, fill: '#b3232b', 'font-style': 'italic' })
  })


  // 12 · les barreaux et la peine requise.
  const barreaux = prop((g) => {
    svg('rect', { x: -330, y: -250, width: 660, height: 500, rx: 16, fill: '#0b0f22', stroke: '#10121a', 'stroke-width': 9 }, g)
    for (let k = 0; k < 7; k++) svg('rect', { x: -288 + k * 92, y: -250, width: 26, height: 500, rx: 13, fill: 'url(#bar)', opacity: 0.85 }, g)
    g.peine = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -260, y: -110, width: 520, height: 220, rx: 18, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 9 }, g.peine)
    txt(g.peine, '8 MOIS', { x: 0, y: 20, 'font-size': 110, fill: '#fff' })
    txt(g.peine, 'AVEC SURSIS', { x: 0, y: 84, 'font-size': 40, fill: '#fff' })
  })

  // 13 · le choc des deux chiffres.
  const choc = prop((g) => {
    for (const [s, top, bots, fill] of [[-1, '8 MOIS', ['AVEC SURSIS'], '#e5484d'], [1, 'UNE MÈRE', ['QUI NE TENAIT', 'PLUS DEBOUT'], '#ffd166']]) {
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
const T_BRA = Wd('01', 'nourri')
const T_RES = Wd('01', 'mere')
const T_REP = Wd('01', 'dormait')
const T_QUA = Wd('01', 'mangeait')
fs(tag('À L’HÔPITAL, EN PÉDIATRIE', 'pill', { t0: 0, t1: T_BRA - 0.1, y: 250, rot: -2 }), 54)
fs(tag('ELLE A NOURRI EN CACHETTE…', 'pill yellow', { t0: T_BRA - 0.06, t1: T_RES - 0.1, y: 250, rot: -2 }), 50)
fs(tag('LA MÈRE D’UN ENFANT OPÉRÉ', 'slam white', { t0: T_RES - 0.06, t1: T_QUA - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 50)
fs(tag('ELLE NE MANGEAIT PLUS', 'stamp', { t0: T_QUA - 0.05, t1: SEC.accueil.t1, y: 246, rot: -5, from: 2.6, dur: 0.2 }), 54)

// --- La preuve : l'écran des commandes.
const T_VERT = Wd('02', 'trop')
const T_CHG = Wd('02', 'vide')
const T_SANS = Wd('02', 'douze')
fs(tag('CHAQUE SOIR', 'pill', { t0: S('02') + 0.02, t1: T_VERT - 0.1, y: 250, rot: -2 }), 70)
fs(tag('UN PLATEAU DE TROP', 'stamp', { t0: T_VERT - 0.06, t1: T_CHG - 0.1, y: 252, rot: -6, from: 2.8, dur: 0.2 }), 62)
fs(tag('AU NOM D’UNE CHAMBRE VIDE', 'slam white', { t0: T_CHG - 0.06, t1: T_SANS - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 50)
fs(tag('LA 12', 'stamp', { t0: T_SANS - 0.06, t1: SEC.ecran.t1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 100)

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
duel('04', [[null, '38 PLATEAUX EN 5 SEMAINES', 'pill', 50], ['chambre', 'AU NOM DE LA CHAMBRE 12', 'slam white', 50], ['jusquau', 'JUSQU’AU 3 MARS', 'stamp', 62]])
duel('05', [[null, 'ET LA MÈRE DE TIMÉO ?', 'pill', 58], ['sept', '7 KILOS PERDUS', 'slam white', 66], ['evanouie', 'ÉVANOUIE DANS LE COULOIR', 'stamp', 48]])
duel('06', [[null, 'LÉON, 7 ANS, DIABÉTIQUE', 'pill', 52], ['servi', 'À L’ÉCRAN : « SERVI »', 'slam white', 54], ['jamais', 'IL NE L’A JAMAIS REÇU', 'stamp', 54]])
duel('07', [[null, 'SERVI ?', 'pill', 84], ['repos', 'CE SOIR-LÀ, ELLE ÉTAIT DE REPOS', 'slam white', 42], ['nuit', 'L’ÉQUIPE DE NUIT N’A RIEN VÉRIFIÉ', 'stamp', 40]])
duel('08', [[null, '22 H', 'pill', 90], ['hypoglycemie', 'HYPOGLYCÉMIE', 'slam white', 72], ['nuit', 'UNE NUIT EN SOINS INTENSIFS', 'stamp', 46]])
duel('09', [[null, 'LES REPAS DES PARENTS', 'pill', 56], ['aucun', 'AUCUN', 'slam white', 110], ['onze', '11 € SUR SON COMPTE', 'stamp', 58]])
duel('10', [[null, 'ALORS ON DEMANDE', 'pill', 64], ['assistante', 'ASSISTANTE SOCIALE · TICKETS · CAFÉTÉRIA', 'slam white', 34], ['personne', 'ELLE N’A RIEN DEMANDÉ', 'stamp', 54]])
duel('11', [[null, 'À PERSONNE ?', 'pill', 74], ['deux', '2 LETTRES À LA DIRECTION', 'slam white', 50], ['budget', '« PAS DE BUDGET »', 'stamp', 64]])
fs(tag('UN ENFANT DIABÉTIQUE PRIVÉ DE REPAS', 'pill', { t0: S('12') + 0.05, t1: E('12') + 0.1, y: 250, rot: -2 }), 38)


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
  [T_BRA - 0.06, 12],
  [T_QUA - 0.05, 16],
  [T_FREEZE, 14],
  [T_SANS - 0.06, 14],
  [Wd('03', 'jugee') - 0.05, 16],
  [Wd('04', 'jusquau') - 0.06, 12],
  [Wd('05', 'evanouie') - 0.06, 14],
  [Wd('06', 'jamais') - 0.06, 16],
  [Wd('07', 'nuit') - 0.06, 12],
  [Wd('08', 'hypoglycemie') - 0.06, 16],
  [Wd('09', 'onze') - 0.06, 12],
  [Wd('10', 'personne') - 0.06, 14],
  [Wd('11', 'budget') - 0.06, 14],
  [Wd('12', 'requiers') - 0.06, 14],
  [Wd('13', 'debout') - 0.06, 16],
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

// La mère, Timéo et Patricia dans la chambre. Partagé par les deux premières
// scènes, pour que le tableau reste le même.
function poseAccueil(s, t) {
  s.fille.update(t, {
    x: FI_X, y: FI_Y, scale: FI_S, brows: 'sad',
    look: [-0.3, 0.2], armR: [0.1, 0.4], armL: [0.1, 0.4],
    seed: 3.1, headTilt: 0.12, headNod: 0.02 * Math.sin(t * 1.4), breathe: 1.6,
  })
  const got = prog(t, T_BRA + 0.4, 1.0, ease.io3)
  s.mere.update(t, {
    x: MERE_X, y: MERE_Y, scale: MERE_S, brows: 'sad',
    look: got > 0.5 ? [0.6, 0.3] : [0.3, 0.2], armR: [0.1, 0.5], armL: [0.1, 0.5],
    seed: 2.2, headTilt: lerp(0.16, 0.06, got), headNod: 0.03 * Math.sin(t * 0.9), breathe: 1.0,
  })
  const give = prog(t, T_BRA, 1.0, ease.io3)
  s.laetitia.update(t, {
    x: LA_X, y: LA_Y, scale: LA_S, brows: 'neutral',
    look: [-0.7, 0.2], armR: [0.5 + 0.4 * give, 1.0], armL: [0.5, 1.0],
    seed: 1.2, headTilt: -0.06, headNod: 0.02 * Math.sin(t * 1.3), breathe: 1.2,
  })
  const b = s.poignet
  if (!b.b) return
  // Le plateau passe des mains de Patricia à la tablette, devant la mère.
  place(b, lerp(720, 330, give), lerp(1250, 1270, give) - 60 * Math.sin(Math.PI * give) + 4 * Math.sin(t * 2), 0.9, lerp(-4, 2, give))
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
    // L'écran des commandes, plein cadre : la ligne en trop, la chambre vide.
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.35
    const tt = frozen ? T_FREEZE : t
    cam(ECRAN, tt, { zoom: 1.04, cx: 540, cy: 990, push: 0.004, hand: 2 })
    const inn = Math.min(1, popS(tt, S('02') - 0.05, Infinity, 0.3))
    const out = prog(tt, E('02') - 0.3, 0.3, ease.in3)
    show(ECRAN.duo, inn > 0.01)
    if (inn > 0.01) place(ECRAN.duo, 540, lerp(2120, 940, inn) - 1100 * out + 8 * Math.sin(tt * 2.0), inn * 1.0, -1.5 + 1.2 * Math.sin(tt * 1.5))
    ECRAN.curseur.setAttribute('opacity', Math.min(1, popS(tt, T_VERT - 0.1, Infinity, 0.2)).toFixed(3))
    ECRAN.vert.setAttribute('opacity', Math.min(1, popS(tt, T_CHG - 0.1, Infinity, 0.2)).toFixed(3))
    ECRAN.rouge.setAttribute('opacity', Math.min(1, popS(tt, T_SANS - 0.1, Infinity, 0.2)).toFixed(3))
    poseAccueil(ECRAN, tt)
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.laetitia.update(t, { x: 0, y: -120, scale: 0.62, brows: 'sad', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['patricia', 'cinquante', 'aide', 'dix']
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
      TRIB.garnier.photo.setAttribute('opacity', pop1(S('04') + 0.1))
      TRIB.garnier.quarante.setAttribute('opacity', pop1(Wd('04', 'mars')))
    }
    if (prop(TRIB.oxygene, id === '05', S('05') - 0.1, E('05') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.oxygene.rows[0].setAttribute('opacity', pop1(Wd('05', 'sept')))
      TRIB.oxygene.rows[1].setAttribute('opacity', pop1(Wd('05', 'evanouie')))
    }
    if (prop(TRIB.infarctus, id === '06', S('06') - 0.1, E('06') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.infarctus.coeur.setAttribute('opacity', pop1(Wd('06', 'servi')))
      TRIB.infarctus.x.setAttribute('opacity', pop1(Wd('06', 'jamais')))
    }
    if (prop(TRIB.rapport, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.rapport.crise.setAttribute('opacity', pop1(Wd('07', 'repos')))
      TRIB.rapport.rea.setAttribute('opacity', pop1(Wd('07', 'nuit')))
    }
    if (prop(TRIB.couvreur, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.couvreur.lunes[0].setAttribute('opacity', pop1(Wd('08', 'nuit')))
      TRIB.couvreur.fini.setAttribute('opacity', pop1(Wd('08', 'hypoglycemie')))
    }
    if (prop(TRIB.soixante, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.soixante.foule[0].setAttribute('opacity', pop1(Wd('09', 'aucun')))
      TRIB.soixante.n.setAttribute('opacity', pop1(Wd('09', 'onze')))
    }
    if (prop(TRIB.regle, id === '10', S('10') - 0.1, E('10') + 0.05, 540, 600, 0.68) > 0) {
      ;['assistante', 'tickets', 'cafeteria'].forEach((w, k) => TRIB.regle.items[k].setAttribute('opacity', pop1(Wd('10', w))))
      TRIB.regle.min.setAttribute('opacity', pop1(Wd('10', 'personne')))
    }
    if (prop(TRIB.trois, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.trois.rows[0].setAttribute('opacity', pop1(Wd('11', 'budget')))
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
