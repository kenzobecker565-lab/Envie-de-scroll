/**
 * ============================================================================
 *  « Affaire Classée ? » — la maîtresse (≈ 70 s, 1080 × 1920)
 * ============================================================================
 *  Style A : motion design 2D vectoriel en SVG, gros sous-titres animés.
 *
 *  Nouveau dans cette affaire :
 *   · l'accusée répond elle-même (cinq répliques), face au procureur ;
 *   · chaque réplique du procès porte un « plan » (voir promo/plans.js) —
 *     verifiePlans() refuse deux plans identiques à la suite, ce qui met fin
 *     au cadrage unique des dix répliques des affaires précédentes.
 *
 *  1. La classe de CE1, un matin de janvier : le tableau vert, les pupitres,
 *     Pascale devant son bureau, Gabin et deux camarades.
 *  2. La pièce n° 1 : la boîte de la caisse de la classe, et les 740 €.
 *  3. Sa fiche : 43 ans, institutrice depuis 19 ans… tampon « JUGÉE ».
 *  4. Le procès : trois camps (procureur, défense, prévenue), sept plans.
 *  5. Le vote, puis l'appel à l'abonnement : une fausse carte de profil, un
 *     doigt qui appuie sur le « + », confettis, « ABONNÉ », la carte de juré.
 *
 *  Tout est une fonction du temps : window.__promo.seek(t) dessine l'instant t.
 */

import { clamp, ease, lerp, prog, rng } from '../engine.js'
import { FPS, HEIGHT as H, WIDTH as W, makeCues } from './cues.js'
import { makePerson } from './personnage.js'
import { PLANS, verifiePlans } from '../plans.js'

const timeline = await (await fetch('timeline.json')).json()
const C = makeCues(timeline)
const { S, E, W: Wd } = C
const SEC = Object.fromEntries(C.sections.map((s) => [s.id, s]))
const LIP = await (await fetch('levres.json')).json().catch(() => ({}))
// Les plans du procès. verifiePlans() lève avant la première image si deux
// répliques voisines partagent un cadrage, ou s'il y en a moins de quatre.
const SCRIPT = await (await fetch('script.json')).json()
console.log('plans du procès :', JSON.stringify(verifiePlans(SCRIPT.lines)))
const PLAN = Object.fromEntries(SCRIPT.lines.filter((l) => l.plan).map((l) => [l.id.slice(0, 2), l.plan]))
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

// Les deux avocats de la série : le procureur brun et barbu, la défense plus âgée,
// cheveux gris. Il faut qu'on les distingue en vignette, sans la couleur de la robe.
// Les deux avocats portent un costume trois pièces sous la veste de leur camp :
// même silhouette que les épisodes précédents, un cran plus habillé.
const PROC = { robe: '#c43a2f', jabot: false, costume: true, gilet: '#5a2a24', cravate: '#2f1f1c', chemise: '#f7f3ea', pochette: '#f7f3ea', hair: 'short', hairColor: '#1d140e', skin: '#c68a5e', iris: '#2b1d12', beard: true }
const AVO = { robe: '#23262f', jabot: false, costume: true, gilet: '#3b4150', cravate: '#8e1f2c', chemise: '#f7f3ea', pochette: '#c9d2e0', hair: 'slick', hairColor: '#9a9a9a', skin: '#f0c4a0', iris: '#3b5b8a' }
// Pascale : gilet moutarde sur chemise blanche, cheveux châtains attachés.
const PASCALE = { robe: '#d9a13b', jabot: false, collar: '#ffffff', hair: 'bun', hairColor: '#5c4433', skin: '#f0c4a0', iris: '#4a6a52', female: true }
const PASCALE_BOX = { ...PASCALE, robe: '#5b6472', collar: '#e5e7eb' }
// Gabin, six ans, et deux camarades de CE1.
const GABIN = { robe: '#3b82f6', jabot: false, collar: null, hair: 'short', hairColor: '#2a1c12', skin: '#8a5a38', iris: '#2b1d12' }
const ELEVE_A = { robe: '#4abdb5', jabot: false, collar: null, hair: 'bob', hairColor: '#1d140e', skin: '#5c3a22', iris: '#2b1d12', female: true }
const ELEVE_B = { robe: '#8b5cf6', jabot: false, collar: null, hair: 'short', hairColor: '#8a6a3a', skin: '#f0c4a0', iris: '#3b5b8a' }
// Une signature (gribouillis).
const SIGN = 'M -90 10 Q -70 -30 -50 10 T -10 10 Q 10 -40 30 10 T 70 0 L 100 -10'
// Une machine à laver, vue de face. Dessinée à l'échelle 1 dans le groupe reçu.
// Un pupitre d'écolier, vu de face. Dessiné à l'échelle 1 dans le groupe reçu.
function pupitre(parent, { cahier = true } = {}) {
  const g = svg('g', {}, parent)
  svg('rect', { x: -78, y: -14, width: 156, height: 18, rx: 7, fill: '#c89a63', stroke: '#10121a', 'stroke-width': 6 }, g)
  svg('rect', { x: -70, y: -24, width: 140, height: 12, rx: 5, fill: '#e0b887', stroke: '#10121a', 'stroke-width': 5 }, g)
  for (const dx of [-58, 58]) svg('rect', { x: dx - 7, y: 4, width: 14, height: 104, rx: 5, fill: '#8e93a0', stroke: '#10121a', 'stroke-width': 5 }, g)
  if (cahier) {
    svg('rect', { x: -34, y: -40, width: 68, height: 20, rx: 4, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 5, transform: 'rotate(-3)' }, g)
    svg('path', { d: 'M -22 -32 L 20 -32', stroke: '#9fb4d0', 'stroke-width': 3 }, g)
  }
  return g
}
// La boîte de la caisse de la classe : une boîte à chaussures et son étiquette.
function boite(parent, { ouverte = false } = {}) {
  const g = svg('g', {}, parent)
  svg('rect', { x: -96, y: -46, width: 192, height: 96, rx: 10, fill: '#d6c3a5', stroke: '#10121a', 'stroke-width': 7 }, g)
  g.couvercle = svg('g', { transform: ouverte ? 'translate(-20 -54) rotate(-16)' : 'translate(0 0)' }, g)
  svg('rect', { x: -104, y: -62, width: 208, height: 28, rx: 9, fill: '#c0a98a', stroke: '#10121a', 'stroke-width': 7 }, g.couvercle)
  svg('rect', { x: -70, y: -24, width: 140, height: 44, rx: 6, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 5 }, g)
  txt(g, 'CAISSE', { x: 0, y: 6, 'font-size': 30, fill: '#1d2a5c' })
  txt(g, 'DE LA CLASSE', { x: 0, y: 36, 'font-size': 17, fill: '#6b7280' })
  return g
}
// Quelques pièces de deux euros.
function pieces(parent) {
  const g = svg('g', {}, parent)
  for (const [dx, dy] of [[-30, 6], [0, -2], [28, 8], [-8, 16], [18, 20]]) {
    svg('circle', { cx: dx, cy: dy, r: 17, fill: '#e0b43a', stroke: '#10121a', 'stroke-width': 5 }, g)
    svg('circle', { cx: dx, cy: dy, r: 9, fill: '#f2d66a' }, g)
  }
  return g
}
// Une paire de bottes d'enfant.
function bottes(parent) {
  const g = svg('g', {}, parent)
  for (const dx of [-28, 28]) {
    svg('path', { d: `M ${dx - 20} -46 L ${dx + 20} -46 L ${dx + 20} 20 L ${dx + 44} 20 L ${dx + 44} 48 L ${dx - 20} 48 Z`, fill: '#2f6bb5', stroke: '#10121a', 'stroke-width': 6 }, g)
    svg('path', { d: `M ${dx - 20} -34 L ${dx + 20} -34`, stroke: '#1d4ed8', 'stroke-width': 5 }, g)
  }
  return g
}

// 1 et 2 · La classe de CE1, un matin de janvier : une seule pièce claire, vue de face.
function ecole(L) {
  svg('rect', { x: -400, y: -400, width: W + 800, height: H + 800, fill: '#f6f2e6' }, L.far)
  svg('rect', { x: -400, y: -400, width: W + 800, height: 1120, fill: '#efe8d6' }, L.far)
  // La fenêtre, à droite : il neige dehors.
  const fen = svg('g', {}, L.far)
  svg('rect', { x: 760, y: 430, width: 300, height: 330, rx: 10, fill: '#cfe3f2', stroke: '#10121a', 'stroke-width': 9 }, fen)
  svg('path', { d: 'M 910 430 L 910 760 M 760 595 L 1060 595', stroke: '#10121a', 'stroke-width': 7 }, fen)
  const rf = rng(21)
  for (let k = 0; k < 26; k++) svg('circle', { cx: 772 + rf() * 276, cy: 442 + rf() * 306, r: 3 + rf() * 4, fill: '#ffffff' }, fen)
  // Le tableau vert, au fond.
  const panneau = svg('g', {}, L.far)
  svg('rect', { x: 60, y: 404, width: 620, height: 332, rx: 10, fill: '#2f5d4a', stroke: '#6b4a32', 'stroke-width': 14 }, panneau)
  txt(panneau, 'CE 1', { x: 200, y: 520, 'font-size': 76, fill: '#eef4f8' })
  svg('path', { d: 'M 110 612 L 540 612 M 110 660 L 430 660 M 110 706 L 490 706', stroke: '#bcd6c8', 'stroke-width': 7, 'stroke-linecap': 'round' }, panneau)
  // Les patères, à gauche : les manteaux des enfants.
  const pat = svg('g', {}, L.far)
  svg('rect', { x: 20, y: 790, width: 420, height: 18, rx: 7, fill: '#b58a5e', stroke: '#10121a', 'stroke-width': 6 }, pat)
  ;['#e5484d', '#3b82f6', '#12a150', '#8b5cf6'].forEach((c, k) => {
    const m = svg('g', { transform: `translate(${74 + k * 100} 808)` }, pat)
    svg('rect', { x: -6, y: 0, width: 12, height: 26, fill: '#8e93a0', stroke: '#10121a', 'stroke-width': 4 }, m)
    svg('path', { d: 'M -46 26 Q 0 10 46 26 L 56 160 L -56 160 Z', fill: c, stroke: '#10121a', 'stroke-width': 6 }, m)
  })
  // Les pupitres, deux rangées.
  const pupitres = []
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 3; c++) {
      const s = r ? 1 : 0.82
      const g = svg('g', { transform: `translate(${200 + c * 300 - r * 60} ${r ? 1256 : 1120}) scale(${s})` }, r ? L.mid : L.far)
      pupitres.push(pupitre(g, { cahier: !(r === 1 && c === 0) }))
    }
  // Le bureau de la maîtresse, au premier plan.
  const table = svg('g', {}, L.front)
  svg('rect', { x: -200, y: 1430, width: W + 400, height: 300, fill: '#b58a5e', stroke: '#10121a', 'stroke-width': 9 }, table)
  svg('rect', { x: -200, y: 1390, width: W + 400, height: 56, rx: 12, fill: '#d9b98c', stroke: '#10121a', 'stroke-width': 9 }, table)
  // Deux tiroirs et un cartable appuyé contre le bureau : la façade n'est pas une bande vide.
  for (const dx of [160, 620]) {
    svg('rect', { x: dx, y: 1480, width: 300, height: 110, rx: 10, fill: '#a87c52', stroke: '#10121a', 'stroke-width': 7 }, table)
    svg('rect', { x: dx + 112, y: 1522, width: 76, height: 18, rx: 9, fill: '#d9b98c', stroke: '#10121a', 'stroke-width': 6 }, table)
  }
  const cartable = svg('g', { transform: 'translate(946 1548)' }, table)
  svg('rect', { x: -96, y: -92, width: 192, height: 184, rx: 18, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 8 }, cartable)
  svg('rect', { x: -96, y: -18, width: 192, height: 62, rx: 10, fill: '#c43a2f', stroke: '#10121a', 'stroke-width': 7 }, cartable)
  svg('rect', { x: -24, y: 6, width: 48, height: 26, rx: 6, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 6 }, cartable)
  // La boîte de la caisse, posée dessus.
  const caisse = boite(svg('g', { transform: 'translate(300 1346) scale(1.05)' }, table))
  // Un pot à crayons et une pile de cahiers.
  const pot = svg('g', { transform: 'translate(800 1352)' }, table)
  svg('rect', { x: -40, y: -16, width: 80, height: 58, rx: 10, fill: '#4abdb5', stroke: '#10121a', 'stroke-width': 7 }, pot)
  ;['#e5484d', '#ffd166', '#3b82f6'].forEach((c, k) => svg('rect', { x: -26 + k * 20, y: -62, width: 13, height: 50, rx: 4, fill: c, stroke: '#10121a', 'stroke-width': 5 }, pot))
  for (let k = 0; k < 3; k++) svg('rect', { x: 920, y: 1328 - k * 17, width: 130, height: 16, rx: 4, fill: k === 1 ? '#cfe3f2' : '#fbf8f0', stroke: '#10121a', 'stroke-width': 5 }, table)
  // Les bottes neuves, dans un sac, sous le bureau.
  const sac = svg('g', { opacity: 0 }, L.front)
  svg('path', { d: 'M -78 -50 L 78 -50 L 92 100 L -92 100 Z', fill: '#e3e9ef', stroke: '#10121a', 'stroke-width': 8 }, sac)
  svg('path', { d: 'M -44 -50 Q -44 -96 0 -96 Q 44 -96 44 -50', fill: 'none', stroke: '#10121a', 'stroke-width': 7 }, sac)
  bottes(svg('g', { transform: 'translate(0 2) scale(0.74)' }, sac))
  const pascale = makePerson(L.mid, PASCALE)
  const gabin = makePerson(L.mid, GABIN)
  const eleveA = makePerson(L.far, ELEVE_A)
  const eleveB = makePerson(L.far, ELEVE_B)
  return { pascale, gabin, eleveA, eleveB, caisse, pupitres, sac, table, panneau, fen }
}

const EMEUTE = scene('emeute', (L) => {
  const B = ecole(L)
  B.achete = svg('g', { opacity: 0 }, L.fx)
  svg('rect', { x: -350, y: -66, width: 700, height: 132, rx: 22, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 8, transform: 'translate(540 880) rotate(-2)' }, B.achete)
  txt(B.achete, 'IL EST VENU EN TONGS', { x: 540, y: 902, 'font-size': 54, fill: '#1d2a5c', transform: 'rotate(-2 540 880)' })
  B.bottesTag = svg('g', { opacity: 0 }, L.fx)
  svg('rect', { x: -330, y: -70, width: 660, height: 140, rx: 24, fill: '#2f6bb5', stroke: '#10121a', 'stroke-width': 8, transform: 'translate(540 880) rotate(-4)' }, B.bottesTag)
  txt(B.bottesTag, 'ELLE LUI ACHÈTE DES BOTTES', { x: 540, y: 906, 'font-size': 48, fill: '#ffffff', transform: 'rotate(-4 540 880)' })
  return B
})

// 2 · La pièce n° 1 : la boîte de la caisse, et les sept cent quarante euros.
const VIDEO = scene('video', (L) => {
  const B = ecole(L)
  const ring = svg('circle', { cx: 0, cy: 0, r: 150, fill: 'none', stroke: '#e5484d', 'stroke-width': 12, 'stroke-dasharray': 946, 'stroke-dashoffset': 946 }, L.fx)
  return { ...B, ring }
})
// 3 · Sa fiche : la photo, les mentions, puis « JUGÉE ».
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
  const ines = makePerson(photo, PASCALE)
  const rows = ['PASCALE', '43 ANS', 'INSTITUTRICE DEPUIS 19 ANS', 'JAMAIS UN AVERTISSEMENT'].map((s, k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 60 + k * 100, 'font-size': k === 0 ? 76 : k === 2 ? 38 : 42, fill: '#1d2a5c' })
    return g
  })
  return { card, ines, rows }
})
// 4 · Le procès : chaque réplique a son plan et son accessoire.
// 4 · Le procès : chaque réplique a son plan (promo/plans.js) et son accessoire.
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
  // Le box de la prévenue : gris froid, barreaux clairs, plus nu que les deux autres.
  const accBg = svg('g', {}, L.far)
  svg('rect', { x: -600, y: -600, width: W + 1200, height: H + 1200, fill: '#3f4654' }, accBg)
  svg('ellipse', { cx: 540, cy: 1000, rx: 620, ry: 820, fill: '#515a6b' }, accBg)
  for (let i = 0; i < 7; i++) svg('rect', { x: 46 + i * 160, y: 240, width: 22, height: 1080, rx: 11, fill: '#6b7585' }, accBg)
  svg('rect', { x: -100, y: 1300, width: W + 200, height: 700, fill: '#343a46' }, accBg)
  svg('rect', { x: -100, y: 1290, width: W + 200, height: 26, rx: 10, fill: '#5b6472' }, accBg)
  const hotBg = svg('g', {}, L.far)
  const hotFill = svg('rect', { x: -800, y: -800, width: W + 1600, height: H + 1600, fill: '#b3232b' }, hotBg)
  svg('rect', { x: -800, y: -800, width: W + 1600, height: H + 1600, fill: 'url(#dots)', opacity: 0.12 }, hotBg)
  const proc = makePerson(L.actor, PROC)
  const avo = makePerson(L.actor, AVO)
  const acc = makePerson(L.actor, PASCALE_BOX)
  const desk = svg('g', {}, L.front)
  svg('rect', { x: -300, y: 1790, width: W + 600, height: 500, fill: 'url(#desk)' }, desk)
  svg('rect', { x: -300, y: 1780, width: W + 600, height: 26, rx: 10, fill: '#b07a52' }, desk)
  const P = svg('g', {}, L.fx)
  const prop = (build) => {
    const g = svg('g', { display: 'none' }, P)
    build(g)
    return g
  }
  // 04 · La caisse de la classe : deux euros par semaine, pendant trois ans.
  const caissePiece = prop((g) => {
    svg('rect', { x: -290, y: -290, width: 580, height: 580, rx: 20, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -290, y: -290, width: 580, height: 108, rx: 20, fill: '#1d2a5c' }, g)
    txt(g, 'CAISSE DE LA CLASSE', { x: 0, y: -214, 'font-size': 44, fill: '#ffffff' })
    boite(svg('g', { transform: 'translate(0 -52) scale(1.2)' }, g))
    pieces(svg('g', { transform: 'translate(0 24) scale(1.5)' }, g))
    txt(g, '2 € PAR SEMAINE', { x: 0, y: 136, 'font-size': 48, fill: '#1d2a5c' })
    txt(g, 'PENDANT 3 ANS', { x: 0, y: 196, 'font-size': 44, fill: '#6b7280' })
    svg('path', { d: 'M -220 226 L 220 226', stroke: '#c9d6e8', 'stroke-width': 6 }, g)
    txt(g, '740 €', { x: 0, y: 272, 'font-size': 44, fill: '#e5484d' })
  })
  // 05 · Un enfant en tongs, dans la neige, au mois de janvier.
  const tongsP = prop((g) => {
    svg('rect', { x: -270, y: -230, width: 540, height: 460, rx: 20, fill: '#cfe3f2', stroke: '#10121a', 'stroke-width': 9 }, g)
    const rr = rng(5)
    for (let k = 0; k < 30; k++) svg('circle', { cx: -250 + rr() * 500, cy: -210 + rr() * 300, r: 4 + rr() * 6, fill: '#ffffff' }, g)
    svg('rect', { x: -270, y: 90, width: 540, height: 140, fill: '#ffffff' }, g)
    // Deux jambes nues et deux tongs posées sur la neige.
    for (const dx of [-70, 70]) {
      svg('rect', { x: dx - 34, y: -70, width: 68, height: 148, rx: 22, fill: '#8a5a38', stroke: '#10121a', 'stroke-width': 7 }, g)
      // Le pied, puis la tong dessous, puis la bride entre les orteils.
      svg('path', { d: `M ${dx - 34} 52 L ${dx + 34} 52 L ${dx + 40} 96 L ${dx - 40} 96 Z`, fill: '#8a5a38', stroke: '#10121a', 'stroke-width': 7 }, g)
      svg('path', { d: `M ${dx - 50} 96 L ${dx + 50} 96 L ${dx + 44} 124 L ${dx - 44} 124 Z`, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 7 }, g)
      svg('path', { d: `M ${dx - 26} 94 L ${dx} 62 L ${dx + 26} 94`, fill: 'none', stroke: '#10121a', 'stroke-width': 7, 'stroke-linecap': 'round' }, g)
    }
    txt(g, 'JANVIER', { x: 0, y: 190, 'font-size': 72, fill: '#1d2a5c' })
  })
  // 06 · Le car du voyage scolaire, barré : vingt-huit enfants.
  const carP = prop((g) => {
    svg('rect', { x: -290, y: -220, width: 580, height: 440, rx: 20, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    const bus = svg('g', { transform: 'translate(0 -50)' }, g)
    svg('rect', { x: -210, y: -90, width: 420, height: 150, rx: 22, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 8 }, bus)
    for (let k = 0; k < 4; k++) svg('rect', { x: -186 + k * 84, y: -70, width: 62, height: 54, rx: 8, fill: '#cfe3f2', stroke: '#10121a', 'stroke-width': 5 }, bus)
    for (const cx of [-130, 130]) svg('circle', { cx, cy: 68, r: 34, fill: '#1d2130', stroke: '#10121a', 'stroke-width': 7 }, bus)
    svg('path', { d: 'M -220 -100 L 220 80 M 220 -100 L -220 80', stroke: '#e5484d', 'stroke-width': 18, 'stroke-linecap': 'round' }, bus)
    txt(g, 'VOYAGE ANNULÉ', { x: 0, y: 128, 'font-size': 50, fill: '#e5484d' })
    txt(g, '28 ENFANTS', { x: 0, y: 188, 'font-size': 56, fill: '#1d2a5c' })
  })
  // 13 · Le dossier à monter : six semaines de délai.
  const dossierP = prop((g) => {
    svg('rect', { x: -280, y: -250, width: 560, height: 500, rx: 14, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9, transform: 'rotate(-2)' }, g)
    const in0 = svg('g', { transform: 'rotate(-2)' }, g)
    txt(in0, 'DEMANDE D’AIDE', { x: 0, y: -170, 'font-size': 38, fill: '#6b7280' })
    svg('path', { d: 'M -220 -140 L 220 -140', stroke: '#c9d6e8', 'stroke-width': 5 }, in0)
    for (let k = 0; k < 3; k++) {
      svg('rect', { x: -200, y: -96 + k * 56, width: 40, height: 40, rx: 7, fill: '#eef3f8', stroke: '#8a93a6', 'stroke-width': 5 }, in0)
      svg('path', { d: `M -192 ${-78 + k * 56} L -182 ${-66 + k * 56} L -166 ${-90 + k * 56}`, fill: 'none', stroke: '#12a150', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, in0)
      svg('path', { d: `M -150 ${-76 + k * 56} L 200 ${-76 + k * 56}`, stroke: '#c9d6e8', 'stroke-width': 7 }, in0)
    }
    svg('path', { d: SIGN, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 6, transform: 'translate(70 118) scale(0.6)' }, in0)
    g.delai = svg('g', { transform: 'translate(0 196) rotate(-6)', opacity: 0 }, g)
    svg('rect', { x: -240, y: -56, width: 480, height: 112, rx: 16, fill: '#ffffff', stroke: '#e5484d', 'stroke-width': 10 }, g.delai)
    txt(g.delai, 'DÉLAI : 6 SEMAINES', { x: 0, y: 18, 'font-size': 48, fill: '#e5484d' })
  })
  // 16 · Trois ans et quarante-cinq mille euros.
  const peineP = prop((g) => {
    svg('rect', { x: -300, y: -260, width: 600, height: 520, rx: 20, fill: '#1d2130', stroke: '#10121a', 'stroke-width': 8 }, g)
    txt(g, '3 ANS', { x: 0, y: 20, 'font-size': 160, fill: '#e5484d' })
    for (let i = 0; i < 6; i++) svg('rect', { x: -270 + i * 104, y: -260, width: 22, height: 520, rx: 11, fill: 'url(#bar)' }, g)
    g.amende = svg('g', { transform: 'translate(30 190) rotate(-8)', opacity: 0 }, g)
    svg('rect', { x: -250, y: -56, width: 500, height: 112, rx: 16, fill: '#ffffff', stroke: '#e5484d', 'stroke-width': 10 }, g.amende)
    txt(g.amende, '+ 45 000 €', { x: 0, y: 20, 'font-size': 62, fill: '#e5484d' })
  })
  // 17 · Le relevé d'absences de Gabin : trente et un jours, puis zéro.
  const absencesP = prop((g) => {
    svg('rect', { x: -280, y: -240, width: 560, height: 480, rx: 20, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 9 }, g)
    svg('rect', { x: -280, y: -240, width: 560, height: 100, rx: 20, fill: '#12a150' }, g)
    txt(g, 'GABIN · ABSENCES', { x: 0, y: -172, 'font-size': 44, fill: '#ffffff' })
    txt(g, 'HIVER D’AVANT', { x: 0, y: -84, 'font-size': 34, fill: '#6b7280' })
    txt(g, '31 JOURS', { x: 0, y: -8, 'font-size': 86, fill: '#e5484d' })
    svg('path', { d: 'M -60 40 L 0 100 L 60 40', fill: 'none', stroke: '#6b7280', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g)
    g.zero = svg('g', { opacity: 0 }, g)
    txt(g.zero, 'CET HIVER', { x: 0, y: 150, 'font-size': 34, fill: '#6b7280' })
    txt(g.zero, 'ZÉRO', { x: 0, y: 224, 'font-size': 86, fill: '#12a150' })
  })
  return { procBg, avoBg, accBg, hotBg, hotFill, proc, avo, acc, desk, caissePiece, tongsP, carP, dossierP, peineP, absencesP }
})

// 5 · Le vote, puis l'appel à l'abonnement : la démo du « + ».
const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, PASCALE_BOX)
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
txt(rec, 'PIÈCE N° 1 · LA CAISSE', { x: 132, y: 272, 'font-size': 30, fill: '#ffffff', 'text-anchor': 'start' })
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
const T_CONSOLE = Wd('02', 'sept') - 0.05
fs(tag('UN ENFANT ARRIVE À L’ÉCOLE EN TONGS', 'pill red', { t0: 0, t1: SEC.emeute.t1, y: 440, rot: -2 }), 42)
fs(tag('PUIS UN MANTEAU. PUIS DES GANTS.', 'pill', { t0: Wd('02', 'manteau') - 0.1, t1: T_CONSOLE - 0.05, y: 440, rot: -2 }), 46)
fs(tag('740 €', 'slam white', { t0: T_CONSOLE, t1: Wd('02', 'caisse') - 0.1, y: 520, rot: -3, from: 2.4, dur: 0.2 }), 130)
fs(tag('LA CAISSE DE LA CLASSE.', 'slam yellow', { t0: Wd('02', 'caisse') - 0.1, t1: SEC.video.t1, y: 520, rot: -3, from: 2.4, dur: 0.2 }), 64)
fs(tag('JUGÉE', 'stamp', { t0: Wd('03', 'jugee') - 0.05, t1: SEC.fiche.t1, y: 1130, rot: -10, from: 2.8, dur: 0.2 }), 140)
// Le badge qui reste à l'écran (masqué pendant l'appel au vote et le compteur).
const BADGE_OFF = [Wd('04', 'deux') - 0.25, Wd('04', 'trois') + 0.4]
;[[2.9, Wd('04', 'caisse') - 0.2], [Wd('04', 'parents') - 0.3, BADGE_OFF[0]], [BADGE_OFF[1], S('15') - 0.25], [E('16') + 0.25, S('18') - 0.2]].forEach(([t0, t1], k) =>
  tag('<span class="dot"></span>UNE AFFAIRE PAR JOUR · 12 H 30', 'badge', { t0, t1, y: 192, from: k ? 1 : 1.4, dur: k ? 0.15 : 0.35 }),
)
// L'appel au vote, tôt : seule une personne sur huit arrive à la fin.
fs(tag('COUPABLE OU NON ? DIS-LE MAINTENANT', 'pill yellow', { t0: Wd('04', 'caisse') - 0.2, t1: Wd('04', 'parents') - 0.3, y: 192, rot: -1, from: 1.3, dur: 0.3 }), 44)
// Le procès.
fs(tag('CE SONT LES PARENTS QUI LA REMPLISSENT', 'pill', { t0: Wd('04', 'parents') - 0.15, t1: BADGE_OFF[0], y: 290, rot: -2 }), 42)
counterTag(Wd('04', 'deux') - 0.1, Wd('04', 'trois') + 0.35, 740, '€', { y: 300, dur: 0.5 })
fs(tag('IL A 6 ANS', 'pill yellow', { t0: Wd('05', 'six') - 0.15, t1: Wd('05', 'tongs') - 0.1, y: 290, rot: -2 }), 52)
fs(tag('EN TONGS.', 'slam white', { t0: Wd('05', 'tongs') - 0.1, t1: Wd('05', 'janvier') - 0.1, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 92)
fs(tag('AU MOIS DE JANVIER.', 'slam yellow', { t0: Wd('05', 'janvier') - 0.1, t1: E('05') + 0.15, y: 310, rot: -3, from: 2.6, dur: 0.2 }), 72)
fs(tag('LE VOYAGE SCOLAIRE EST ANNULÉ', 'pill', { t0: Wd('06', 'voyage') - 0.15, t1: Wd('06', 'vingthuit') - 0.1, y: 290, rot: -2 }), 44)
fs(tag('28 ENFANTS NE PARTENT PAS.', 'slam white', { t0: Wd('06', 'vingthuit') - 0.1, t1: E('06') + 0.1, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 58)
fs(tag('28 ONT RATÉ UN CAR', 'pill yellow', { t0: Wd('07', 'rate') - 0.2, t1: Wd('07', 'quatre') - 0.1, y: 290, rot: -2 }), 50)
fs(tag('4 ONT PASSÉ L’HIVER AU CHAUD.', 'slam white', { t0: Wd('07', 'quatre') - 0.1, t1: E('07') + 0.2, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 54)
fs(tag('SANS DEMANDER À PERSONNE', 'pill', { t0: Wd('08', 'demander') - 0.15, t1: E('08') + 0.1, y: 290, rot: -2 }), 48)
// Les réponses de la prévenue : courtes, en gros.
fs(tag('OUI.', 'slam white', { t0: S('09') - 0.05, t1: E('09') + 0.35, y: 310, rot: -3, from: 2.6, dur: 0.18 }), 140)
fs(tag('JE LE SAVAIS.', 'slam white', { t0: S('11') - 0.05, t1: E('11') + 0.3, y: 310, rot: -3, from: 2.6, dur: 0.18 }), 92)
fs(tag('ET LA DIRECTRICE ?', 'pill', { t0: Wd('12', 'directrice') - 0.2, t1: S('13') - 0.15, y: 290, rot: -2 }), 50)
fs(tag('ELLE L’AVAIT PRÉVENUE', 'pill yellow', { t0: Wd('13', 'prevenue') - 0.15, t1: Wd('13', 'six') - 0.1, y: 290, rot: -2 }), 50)
fs(tag('6 SEMAINES DE DÉLAI.', 'slam white', { t0: Wd('13', 'six') - 0.1, t1: E('13') + 0.2, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 64)
fs(tag('QUI A DÉCIDÉ ?', 'pill', { t0: Wd('14', 'decide') - 0.2, t1: S('15') - 0.15, y: 290, rot: -2 }), 54)
fs(tag('PERSONNE.', 'slam white', { t0: Wd('15', 'personne') - 0.08, t1: Wd('15', 'moi') - 0.08, y: 356, rot: -3, from: 2.4, dur: 0.18 }), 104)
fs(tag('MOI.', 'slam yellow', { t0: Wd('15', 'moi') - 0.08, t1: E('15') + 0.3, y: 356, rot: -3, from: 2.8, dur: 0.18 }), 140)
fs(tag('3 ANS + 45 000 €', 'slam white', { t0: Wd('16', 'trois') - 0.06, t1: E('16') + 0.15, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 100)
fs(tag('L’HIVER D’AVANT : 31 JOURS MANQUÉS', 'pill yellow', { t0: Wd('17', 'davant') - 0.2, t1: Wd('17', 'zero') - 0.1, y: 300, rot: -2 }), 42)
fs(tag('CET HIVER : ZÉRO.', 'slam white', { t0: Wd('17', 'zero') - 0.1, t1: E('17') + 0.15, y: 320, rot: -3, from: 2.4, dur: 0.2 }), 86)
// Le vote, puis l'abonnement : tout tient dans la dernière réplique.
const T_CTA = Wd('18', 'abonnetoi') - 0.25
const T_TAP = Wd('18', 'nouvelle') - 0.12
const T_RESET = Wd('18', 'trente') + 0.6
fs(tag('TU ES LE JURÉ', 'big white', { t0: Wd('18', 'jure') - 0.15, t1: T_CTA, y: 330, from: 1.4, dur: 0.5 }), 110)
tag('COUPABLE', 'vote red', { t0: Wd('18', 'coupable', 0) - 0.1, t1: T_CTA, y: 560, rot: -3 })
tag('NON COUPABLE', 'vote blue', { t0: Wd('18', 'non') - 0.1, t1: T_CTA, y: 750, rot: 3 })
fs(tag('ÉCRIS TON VERDICT EN COMMENTAIRE', 'pill yellow', { t0: Wd('18', 'ecris') - 0.1, t1: T_CTA, y: 930, rot: -1 }), 42)
fs(tag('UNE AFFAIRE PAR JOUR · 12 H 30', 'pill yellow', { t0: Wd('18', 'affaire') - 0.1, y: 250, rot: -1 }), 48)

const who = document.createElement('div')
who.className = 'tag who'
ui.append(who)

// Gros sous-titres animés (pas sur l'appel à s'abonner : le bouton le dit).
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
  CHUNKS.push(...mine.filter((c) => c.t0 < T_CTA))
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
  [Wd('01', 'tongs') - 0.06, 10],
  [Wd('01', 'bottes') - 0.06, 12],
  [Wd('02', 'manteau') - 0.1, 8],
  [T_CONSOLE, 16],
  [Wd('02', 'caisse') - 0.1, 12],
  [Wd('03', 'jugee') - 0.05, 16],
  [Wd('04', 'trois') + 0.3, 12],
  [Wd('05', 'tongs') - 0.1, 14],
  [Wd('05', 'janvier') - 0.1, 16],
  [Wd('06', 'vingthuit') - 0.1, 12],
  [Wd('07', 'quatre') - 0.1, 14],
  [Wd('08', 'demander') - 0.1, 8],
  [S('09') - 0.05, 16],
  [S('11') - 0.05, 12],
  [Wd('12', 'directrice') - 0.1, 8],
  [Wd('13', 'six') - 0.1, 14],
  [Wd('14', 'decide') - 0.1, 10],
  [Wd('15', 'personne') - 0.08, 16],
  [Wd('15', 'moi') - 0.08, 18],
  [Wd('16', 'trois') - 0.06, 16],
  [Wd('17', 'zero') - 0.1, 14],
  [Wd('18', 'jure') - 0.15, 8],
  [Wd('18', 'coupable', 0) - 0.1, 5],
  [Wd('18', 'non') - 0.1, 5],
  [T_TAP, 6],
  [Wd('18', 'jour') - 0.05, 8],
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
const HOT = { 15: '#1d2a5c', 16: '#b3232b' }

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

  // La classe (scènes 1 et 2).
  const classe = (B, tt, { mouth = 0 } = {}) => {
    B.pascale.update(tt, { x: 640, y: 1180, scale: 0.66, brows: 'neutral', mouth, look: [-0.2, 0.15], armR: [0.35, 0.8], armL: [0.2, 0.6], seed: 1.1 })
    B.gabin.update(tt, { x: 330, y: 1244, scale: 0.44, brows: 'neutral', mouth: 0.12, look: [0.35, -0.2], armR: [0.4, 0.95], armL: [0.3, 0.8], seed: 3.3 })
    B.eleveA.update(tt, { x: 762, y: 1094, scale: 0.34, brows: 'neutral', mouth: 0.1, look: [-0.3, 0], armR: [0.3, 0.9], armL: [0.25, 0.85], seed: 2.4 })
    B.eleveB.update(tt, { x: 182, y: 1088, scale: 0.33, brows: 'neutral', mouth: 0.08, look: [0.2, 0], armR: [0.25, 0.9], armL: [0.3, 0.85], seed: 4.1 })
  }
  if (cur === EMEUTE) {
    const B = EMEUTE
    classe(B, t, { mouth: 0.14 })
    cam(B, t, { zoom: 1.08 + 0.12 * prog(t, Wd('01', 'tongs') - 0.3, 1.6, ease.io3), cx: 540, cy: 1150, push: 0.014, hand: 3 })
    const e = popS(t, Wd('01', 'tongs') - 0.1, Wd('01', 'bottes') - 0.12, 0.28)
    B.achete.setAttribute('opacity', Math.min(1, e))
    B.achete.setAttribute('transform', `translate(540 880) scale(${Math.max(0.001, Math.min(1.08, e))}) translate(-540 -880)`)
    const s = popS(t, Wd('01', 'bottes') - 0.08, Infinity, 0.26)
    B.bottesTag.setAttribute('opacity', Math.min(1, s))
    B.bottesTag.setAttribute('transform', `translate(540 880) scale(${Math.max(0.001, Math.min(1.08, s))}) translate(-540 -880)`)
  }
  if (cur === VIDEO) {
    const B = VIDEO
    const frozen = t >= T_CONSOLE && t < T_CONSOLE + 0.9
    const tt = frozen ? T_CONSOLE : t
    classe(B, tt)
    B.panneau.setAttribute('opacity', 0)
    const sa = popS(tt, Wd('02', 'gants') - 0.2, Infinity, 0.3)
    B.sac.setAttribute('opacity', Math.min(1, sa))
    place(B.sac, 836, 1322, Math.min(1, sa) * 0.9, Math.sin(tt * 2.4) * 3)
    const f = prog(tt, T_CONSOLE - 0.1, 0.9, ease.io3)
    const zoomC = frozen ? 0.2 * ease.out3(clamp((t - T_CONSOLE) / 0.25)) : 0
    cam(B, tt, { zoom: 1.4 + 0.08 * f + zoomC, cx: lerp(420, 380, f), cy: lerp(1300, 1250, f), push: 0.006, hand: 2 })
    place(B.ring, 300, 1346, 1, 0)
    B.ring.setAttribute('stroke-dashoffset', 946 * (1 - prog(t, T_CONSOLE + 0.05, 0.45, ease.out3)))
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
    recDot.setAttribute('opacity', Math.floor(t * 2) % 2 ? 0.2 : 1)
    recTime.textContent = `${Math.round(740 * ease.out3(clamp((t - (T_CONSOLE - 0.35)) / 0.8)))} €`
  }
  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 920, a * 0.95, -2)
    FICHE.ines.update(t, { x: 0, y: -120, scale: 0.62, brows: 'neutral', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['pascale', 'quarantetrois', 'institutrice', 'aujourdhui']
    FICHE.rows.forEach((g, k) => {
      const s = popS(t, Wd('03', keys[k]) - 0.1, Infinity, 0.3)
      g.setAttribute('opacity', Math.min(1, s))
      g.setAttribute('transform', `translate(0 ${(1 - Math.min(1, s)) * 30})`)
    })
  }
  if (cur === TRIB) {
    const l = trialLine(t)
    const id = l.id.slice(0, 2)
    // Le plan vient de script.json, jamais du code : c'est lui qui casse la répétition.
    const pl = PLANS[PLAN[id]] ?? PLANS.face
    const isProc = l.who === 'procureur'
    const isAcc = l.who === 'accusee'
    const isAvo = l.who === 'avocate'
    const hot = HOT[id]
    show(TRIB.procBg, isProc && !hot)
    show(TRIB.avoBg, isAvo && !hot)
    show(TRIB.accBg, isAcc && !hot)
    show(TRIB.hotBg, !!hot)
    if (hot) TRIB.hotFill.setAttribute('fill', hot)
    show(TRIB.proc.root, isProc || !!pl.duo)
    show(TRIB.avo.root, isAvo || !!pl.duo)
    show(TRIB.acc.root, isAcc)
    show(TRIB.desk, !isAcc)
    const last = l.words.findLast((w, i) => i > 0 && /[.!?…]$/.test(l.words[i - 1].w)) ?? l.words[0]
    const punch = Math.min(1, hot ? prog(t, l.start - 0.1, 0.25, ease.out3) + 0.6 * prog(t, last.t - 0.1, 0.25, ease.out3) : l.words.length > 6 ? prog(t, last.t - 0.15, 0.25, ease.out3) : 0)
    cam(TRIB, t, { ...pl.cam, zoom: pl.cam.zoom * lerp(1, 1.1, punch), cy: pl.cam.cy - 70 * punch, from: l.start - 0.12 })
    const sp = speaking(l.who, t)
    const beat = Math.sin(t * 5.3) * 0.5 + Math.sin(t * 2.1) * 0.5
    const P = isProc ? TRIB.proc : isAcc ? TRIB.acc : TRIB.avo
    const m = mouthOf(l.who, t)
    // La prévenue ne plaide pas : bras le long du corps, regard bas, pas de geste.
    const g = sp && !isAcc
    P.update(t, {
      x: pl.actor.x,
      y: pl.actor.y,
      scale: pl.actor.scale,
      mouth: m,
      brows: isAcc ? (['09', '11', '13'].includes(id) ? 'sad' : 'determined') : isProc ? (['08', '10', '12', '14', '16'].includes(id) ? 'angry' : 'determined') : ['05', '17'].includes(id) ? 'sad' : 'determined',
      look: isAcc ? [0, 0.14] : [0, 0],
      armR: [0.35 + (g ? 0.25 * m + 0.12 * beat : 0), (isAcc ? 1.4 : 1.0) + (g ? 0.3 * beat : 0)],
      armL: [0.25 + (g ? 0.1 * beat : 0), (isAcc ? 1.45 : 1.2) + (g ? 0.25 * Math.sin(t * 4.1) : 0)],
      seed: isProc ? 0.5 : isAcc ? 3.1 : 1.7,
      headTilt: 0.04 * Math.sin(t * 1.2),
      headNod: isAcc ? 0.05 : 0,
    })
    // Les accessoires : la place aussi vient du plan.
    const prop = (el, on, t0, t1) => {
      const v = on && pl.prop ? popS(t, t0, t1, 0.35) : 0
      show(el, v > 0.01)
      if (v > 0.01) place(el, pl.prop.x, pl.prop.y + 8 * Math.sin(t * 2), v * pl.prop.s, -1)
      return v
    }
    prop(TRIB.caissePiece, id === '04', Wd('04', 'parents') - 0.2, E('04') + 0.15)
    prop(TRIB.tongsP, id === '05', Wd('05', 'tongs') - 0.25, E('05') + 0.1)
    prop(TRIB.carP, id === '06', Wd('06', 'voyage') - 0.15, E('06') + 0.05)
    if (prop(TRIB.dossierP, id === '13', Wd('13', 'dossier') - 0.25, E('13') + 0.1) > 0) {
      const s = popS(t, Wd('13', 'six') - 0.08, Infinity, 0.24)
      TRIB.dossierP.delai.setAttribute('opacity', s > 0.01 ? 1 : 0)
      TRIB.dossierP.delai.setAttribute('transform', `translate(0 196) rotate(-6) scale(${Math.max(0.001, lerp(2.2, 1, Math.min(1, s)))})`)
    }
    if (prop(TRIB.peineP, id === '16', Wd('16', 'trois') - 0.15, E('16') + 0.05) > 0) {
      const s = popS(t, Wd('16', 'quarantecinq') - 0.08, Infinity, 0.24)
      TRIB.peineP.amende.setAttribute('opacity', s > 0.01 ? 1 : 0)
      TRIB.peineP.amende.setAttribute('transform', `translate(30 190) rotate(-8) scale(${Math.max(0.001, lerp(2.2, 1, Math.min(1, s)))})`)
    }
    if (prop(TRIB.absencesP, id === '17', Wd('17', 'davant') - 0.2, E('17') + 0.1) > 0) {
      const s = popS(t, Wd('17', 'zero') - 0.1, Infinity, 0.24)
      TRIB.absencesP.zero.setAttribute('opacity', s > 0.01 ? 1 : 0)
      TRIB.absencesP.zero.setAttribute('transform', `scale(${Math.max(0.001, lerp(1.5, 1, Math.min(1, s)))})`)
    }
  }
  if (cur === VOTE) {
    cam(VOTE, t, { zoom: 1.0, cy: 1000, push: 0.015 })
    VOTE.actor.update(t, { x: 540, y: 1360, scale: 1.1, brows: 'sad', look: [0, -0.2], armR: [0.1, 0.8], armL: [0.1, 0.8], seed: 2.6, headNod: 0.05 })
    VOTE.dim.setAttribute('opacity', 0.72 * prog(t, T_CTA - 0.1, 0.4, ease.out3))
    const cIn = popS(t, Wd('18', 'abonnetoi') - 0.1, Infinity, 0.45)
    show(VOTE.card, cIn > 0.01)
    const reset = t > T_RESET
    const pulse = reset ? 1 + 0.06 * Math.max(0, Math.sin((t - T_RESET) * 7)) : 1
    place(VOTE.card, 540, 800, cIn * 0.95, 0)
    // Le doigt arrive, appuie sur le +, repart.
    const fin = prog(t, Wd('18', 'abonnetoi') - 0.1, T_TAP - Wd('18', 'abonnetoi') + 0.05, ease.io3)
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
    const j = prog(t, Wd('18', 'affaire') - 0.2, 0.4, ease.out3)
    show(VOTE.jure, j > 0.01)
    place(VOTE.jure, 540, lerp(2100, 1330, j), 0.92, lerp(8, -3, j))
    const v = popS(t, Wd('18', 'jour') - 0.05, Infinity, 0.22)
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
  const w = C.lines.find((l) => t >= l.start - 0.05 && t < l.start + l.dur && ['procureur', 'avocate', 'accusee'].includes(l.who))
  who.textContent = w ? { procureur: 'LE PROCUREUR', avocate: 'L’AVOCAT DE LA DÉFENSE', accusee: 'PASCALE · LA PRÉVENUE' }[w.who] : ''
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
