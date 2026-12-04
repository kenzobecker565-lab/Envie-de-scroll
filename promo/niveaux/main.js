/**
 * ============================================================================
 *  « Affaire Classée ? » — À quel moment ça devient coupable ? (≈ 42 s)
 * ============================================================================
 *  Nouveau format (idée n° 12 de promo/strategie-10k.md). Pas un procès : une
 *  question posée en seconde personne, et cinq paliers qui montent.
 *
 *  Le procès pose sa question une fois, vers la dixième seconde, et ne la
 *  rebouge plus : passé ce point le spectateur peut déjà voter, donc il peut
 *  déjà partir. Ici la question se repose toutes les cinq secondes et il ne
 *  peut pas y répondre sans aller jusqu'au bout. C'est ce qu'on teste.
 *
 *  1. La cantine : la banque de self, le menu, l'horloge, la cantinière.
 *  2. Cinq paliers, cinq coupes franches : ton dessert → un vrai repas →
 *     tous les midis pendant un an → « absent » sur le registre → neuf
 *     enfants et 4 200 €, c'est-à-dire un détournement.
 *  3. Le vote (« réponds avec le numéro »), puis l'appel à l'abonnement.
 *
 *  La jauge de droite monte d'un cran par palier, du vert au rouge : c'est le
 *  seul élément qui dit « ça devient plus dur » sans une ligne de dialogue.
 *
 *  Tout est une fonction du temps : window.__promo.seek(t) dessine l'instant t.
 */

import { clamp, ease, lerp, prog, rng } from '../engine.js'
import { FPS, HEIGHT as H, WIDTH as W, makeCues } from './cues.js'
import { makePerson } from './personnage.js'
import { montage } from '../ouverture.js'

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

// Les deux avocats de la série : le procureur brun et barbu, la défense plus âgée,
// cheveux gris. Il faut qu'on les distingue en vignette, sans la couleur de la robe.
// Les deux avocats portent un costume trois pièces sous la veste de leur camp :
// même silhouette que les épisodes précédents, un cran plus habillé.
const PROC = { robe: '#3a63c4', jabot: false, costume: true, gilet: '#27417f', cravate: '#8e1f2c', chemise: '#f7f3ea', pochette: '#f7f3ea', hair: 'short', hairColor: '#1d140e', skin: '#c68a5e', iris: '#2b1d12', beard: true }
const AVO = { robe: '#1b1d24', jabot: false, costume: true, gilet: '#3b4150', cravate: '#8e1f2c', chemise: '#f7f3ea', pochette: '#c9d2e0', hair: 'slick', hairColor: '#d4ab5e', skin: '#f0c4a0', iris: '#3b5b8a' }
// Murielle : blouse d'aide à domicile vert d'eau, cheveux châtains grisonnants.
// La cantinière : carnation plus foncée que Murielle (CLAUDE.md : varier les carnations).
const CANTINIERE = { robe: '#cfe0ea', jabot: false, collar: '#ffffff', hair: 'bun', hairColor: '#2e2219', skin: '#a4683f', iris: '#2b1d12', female: true }
const CANTINIERE_BOX = { ...CANTINIERE, robe: '#5b6472', collar: '#e5e7eb' }
const MURIELLE = { robe: '#7a9e8e', jabot: false, collar: '#ffffff', hair: 'bun', hairColor: '#6b5a4a', skin: '#e8c3a0', iris: '#4a6a52', female: true }
const MURIELLE_BOX = { ...MURIELLE, robe: '#5b6472', collar: '#e5e7eb' }

const SIGN = 'M -90 10 Q -70 -30 -50 10 T -10 10 Q 10 -40 30 10 T 70 0 L 100 -10'
// Une machine à laver, vue de face. Dessinée à l'échelle 1 dans le groupe reçu.
// Un pupitre d'écolier, vu de face. Dessiné à l'échelle 1 dans le groupe reçu.
// Une porte de palier : panneaux moulurés, plaque numérotée, judas, paillasson.
// `casse` : elle pend sur un gond, le chambranle est éclaté.

// ------------------------------------------------------------------ le décor

// Une cantine scolaire : la banque de self, la vitre chauffante, le mur carrelé.
// Tout est dessiné à l'échelle 1 dans les calques reçus.
function fenetre(parent, x, y) {
  const g = svg('g', { transform: `translate(${x} ${y})` }, parent)
  svg('rect', { x: -130, y: -110, width: 260, height: 220, rx: 14, fill: '#cfe3ef', stroke: '#10121a', 'stroke-width': 9 }, g)
  svg('path', { d: 'M -130 0 L 130 0 M 0 -110 L 0 110', stroke: '#10121a', 'stroke-width': 9 }, g)
  svg('path', { d: 'M -112 -92 L -34 -92 L -112 -14 Z', fill: '#ffffff', opacity: 0.5 }, g)
  return g
}

// Le plateau-repas : un rectangle à compartiments, vu de trois quarts.
function plateau(parent, { assiette = '#f2a33c' } = {}) {
  const g = svg('g', {}, parent)
  svg('rect', { x: -96, y: -54, width: 192, height: 108, rx: 16, fill: '#8c99a8', stroke: '#10121a', 'stroke-width': 8 }, g)
  svg('rect', { x: -84, y: -42, width: 96, height: 84, rx: 10, fill: '#aab6c4' }, g)
  svg('ellipse', { cx: -36, cy: 0, rx: 36, ry: 30, fill: '#f7f3ea', stroke: '#10121a', 'stroke-width': 6 }, g)
  svg('ellipse', { cx: -36, cy: 0, rx: 21, ry: 17, fill: assiette }, g)
  svg('rect', { x: 22, y: -38, width: 60, height: 34, rx: 8, fill: '#f7f3ea', stroke: '#10121a', 'stroke-width': 5 }, g)
  svg('rect', { x: 22, y: 6, width: 60, height: 32, rx: 8, fill: '#9ec47a', stroke: '#10121a', 'stroke-width': 5 }, g)
  return g
}

// Le pot de compote : le « niveau 1 », celui qui lui appartient.
function compote(parent) {
  const g = svg('g', {}, parent)
  svg('path', { d: 'M -34 -30 L 34 -30 L 28 42 L -28 42 Z', fill: '#f7f3ea', stroke: '#10121a', 'stroke-width': 8 }, g)
  svg('rect', { x: -38, y: -44, width: 76, height: 18, rx: 8, fill: '#d94f3d', stroke: '#10121a', 'stroke-width': 7 }, g)
  svg('rect', { x: -22, y: -6, width: 44, height: 26, rx: 6, fill: '#e8a33c' }, g)
  return g
}

// Le registre de la cantine, ouvert : des lignes, et la colonne où elle écrit.
function registre(parent) {
  const g = svg('g', {}, parent)
  svg('path', { d: 'M -230 -150 L 0 -130 L 230 -150 L 230 150 L 0 170 L -230 150 Z', fill: '#f7f3ea', stroke: '#10121a', 'stroke-width': 9 }, g)
  svg('path', { d: 'M 0 -130 L 0 170', stroke: '#10121a', 'stroke-width': 7 }, g)
  for (let i = 0; i < 5; i++) {
    svg('path', { d: `M -200 ${-86 + i * 52} L -34 ${-80 + i * 52}`, stroke: '#aab6c4', 'stroke-width': 7, 'stroke-linecap': 'round' }, g)
    svg('path', { d: `M 34 ${-80 + i * 52} L 200 ${-86 + i * 52}`, stroke: '#aab6c4', 'stroke-width': 7, 'stroke-linecap': 'round' }, g)
  }
  const mot = svg('g', { opacity: 0 }, g)
  txt(mot, 'ABSENT', { x: 118, y: 14, 'font-size': 54, fill: '#b3232b', transform: 'rotate(-6 118 0)' })
  txt(mot, 'ABSENT', { x: 118, y: 66, 'font-size': 54, fill: '#b3232b', transform: 'rotate(-5 118 52)' })
  return { g, mot }
}

// La jauge des cinq niveaux : fixée à l'écran, elle monte d'un cran par palier.
function jauge(parent) {
  const g = svg('g', { transform: 'translate(986 980)' }, parent)
  const COUL = ['#3fae6a', '#a8c23a', '#e8b73a', '#e8803a', '#d6303a']
  const segs = []
  for (let i = 0; i < 5; i++) {
    const y = 300 - i * 148
    svg('rect', { x: -40, y: y - 60, width: 80, height: 120, rx: 18, fill: '#10121a', opacity: 0.14, stroke: '#10121a', 'stroke-width': 5, 'stroke-opacity': 0.35 }, g)
    segs.push(svg('rect', { x: -40, y: y - 60, width: 80, height: 120, rx: 18, fill: COUL[i], stroke: '#10121a', 'stroke-width': 7, opacity: 0 }, g))
  }
  return { g, segs }
}

function cantine(L) {
  bg(L, '#e9e3cf')
  svg('rect', { x: -800, y: 760, width: W + 1600, height: 460, fill: '#5e7f78' }, L.far)
  svg('rect', { x: -800, y: 1196, width: W + 1600, height: 26, fill: '#44605b' }, L.far)
  fenetre(L.far, 884, 452)
  // Le tableau du menu.
  const menu = svg('g', { transform: 'translate(540 432)' }, L.far)
  svg('rect', { x: -236, y: -150, width: 472, height: 300, rx: 18, fill: '#2d3a36', stroke: '#10121a', 'stroke-width': 10 }, menu)
  txt(menu, 'MENU DU JOUR', { x: 0, y: -74, 'font-size': 46, fill: '#f7f3ea' })
  for (let i = 0; i < 3; i++) svg('path', { d: `M -180 ${-16 + i * 54} L ${110 - i * 46} ${-16 + i * 54}`, stroke: '#8fae9c', 'stroke-width': 11, 'stroke-linecap': 'round' }, menu)
  // L'horloge.
  const h = svg('g', { transform: 'translate(176 232)' }, L.far)
  svg('circle', { r: 76, fill: '#f7f3ea', stroke: '#10121a', 'stroke-width': 10 }, h)
  svg('path', { d: 'M 0 0 L 0 -46 M 0 0 L 34 10', stroke: '#10121a', 'stroke-width': 9, 'stroke-linecap': 'round' }, h)
  // Le sol.
  svg('rect', { x: -800, y: 1222, width: W + 1600, height: 900, fill: '#cbbfa4' }, L.far)
  for (let i = -3; i < 10; i++) svg('path', { d: `M ${i * 160 - 120} 1222 L ${i * 300 - 600} 2120`, stroke: '#b5a98e', 'stroke-width': 8 }, L.far)

  const actor = makePerson(L.actor, CANTINIERE)

  // La banque de self, dessinée APRÈS elle et dans le même calque : elle passe
  // devant, donc la cantinière est coupée à la taille sans décalage de parallaxe.
  const banque = svg('g', {}, L.actor)
  // La glissière à plateaux : c'est elle qui porte les accessoires.
  svg('rect', { x: -200, y: 1292, width: W + 400, height: 20, rx: 10, fill: '#8c99a8' }, banque)
  svg('rect', { x: -200, y: 1300, width: W + 400, height: 56, rx: 16, fill: '#d2dae2', stroke: '#10121a', 'stroke-width': 10 }, banque)
  svg('rect', { x: -200, y: 1352, width: W + 400, height: 570, fill: '#aab6c4' }, banque)
  svg('rect', { x: -200, y: 1352, width: W + 400, height: 30, fill: '#8c99a8' }, banque)
  for (let i = 0; i < 7; i++) svg('rect', { x: -120 + i * 180, y: 1420, width: 120, height: 320, rx: 14, fill: '#9aa7b5' }, banque)
  // La vitre chauffante : deux montants et une barre.
  svg('path', { d: 'M 120 1300 L 120 1114 L 960 1114 L 960 1300', fill: 'none', stroke: '#10121a', 'stroke-width': 9, opacity: 0.4 }, banque)

  // Les accessoires, dans le calque des acteurs pour qu'ils suivent le même plan.
  const dessert = svg('g', { opacity: 0, transform: 'translate(268 1240)' }, L.actor)
  compote(dessert)
  const repas = svg('g', { opacity: 0, transform: 'translate(772 1246)' }, L.actor)
  plateau(repas)
  // Le calendrier du niveau 3 : 365 cases qui se remplissent.
  const cal = svg('g', { opacity: 0, transform: 'translate(792 772)' }, L.actor)
  svg('rect', { x: -210, y: -160, width: 420, height: 330, rx: 18, fill: '#f7f3ea', stroke: '#10121a', 'stroke-width': 10 }, cal)
  svg('rect', { x: -210, y: -160, width: 420, height: 66, rx: 18, fill: '#b3232b' }, cal)
  txt(cal, 'UN AN', { x: 0, y: -112, 'font-size': 48, fill: '#ffffff' })
  const cases = []
  for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) cases.push(svg('rect', { x: -186 + c * 38, y: -70 + r * 44, width: 28, height: 32, rx: 7, fill: '#d94f3d', opacity: 0 }, cal))
  const reg = registre(svg('g', { transform: 'translate(540 1188) scale(0.86)' }, L.actor))
  // Le niveau 5 : neuf plateaux alignés.
  const neuf = svg('g', { opacity: 0 }, L.actor)
  const neufP = []
  for (let i = 0; i < 9; i++) {
    const g = svg('g', { opacity: 0, transform: `translate(${(i < 5 ? 206 + i * 172 : 292 + (i - 5) * 172)} ${i < 5 ? 1258 : 1142}) scale(0.58)` }, neuf)
    plateau(g, { assiette: i % 2 ? '#e8803a' : '#f2a33c' })
    neufP.push(g)
  }
  return { actor, dessert, repas, cal, cases, reg, neuf, neufP, banque }
}


// 1 · La cantine, et les cinq paliers.
const CANTINE = scene('cantine', (L) => cantine(L))

// 5 · Le vote, puis l'appel à l'abonnement : la démo du « + ».
const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, CANTINIERE_BOX)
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
// La jauge des niveaux, posée sur la racine : elle ne bouge pas avec la caméra.
const JAUGE = jauge(root)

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

// ------------------------------------------------------------------ le montage

// Les cinq paliers sont des coupes franches, pas un fondu : la caméra change de
// place d'un coup, avec un éclair et une secousse. C'est ce qui empêche le
// spectateur de décrocher — la question se repose toutes les cinq secondes.
const NIV = ['02', '03', '04', '05', '06']
const T = NIV.map((id) => S(id) - 0.12)
const OUV = montage([
  { t: 0, cx: 540, cy: 1020, zoom: 1.06, rot: 0, push: 0.015, hand: 3 },
  { t: T[0], cx: 300, cy: 1214, zoom: 1.78, rot: -1.8, push: 0.03, hand: 4 },
  { t: T[1], cx: 800, cy: 1222, zoom: 1.74, rot: 1.5, push: 0.03, hand: 4 },
  { t: T[2], cx: 784, cy: 788, zoom: 1.62, rot: -1.2, push: 0.025, hand: 3 },
  { t: T[3], cx: 548, cy: 1182, zoom: 2.05, rot: 1.9, push: 0.03, hand: 4 },
  { t: T[4], cx: 552, cy: 1108, zoom: 1.08, rot: 0, push: 0.02, hand: 3 },
])

// ------------------------------------------------------------------ les titres

// L'accroche : la question est posée avant le premier palier, pas à la fin.
fs(tag('À PARTIR DE QUEL NIVEAU', 'slam white', { t0: 0.02, t1: Wd('01', 'coupable') - 0.08, y: 596, rot: -3, from: 2.2, dur: 0.18 }), 72)
fs(tag('TU DEVIENS COUPABLE&nbsp;?', 'slam yellow', { t0: Wd('01', 'coupable') - 0.08, t1: T[0] - 0.02, y: 596, rot: -3, from: 2.4, dur: 0.18 }), 80)

// Un palier = un grand numéro, et une étiquette qui dit ce qu'il coûte.
const PALIERS = [
  { n: '1', label: 'TON DESSERT', cls: 'pill', px: 56 },
  { n: '2', label: 'LE REPAS DE LA CANTINE', cls: 'pill', px: 50 },
  { n: '3', label: 'TOUS LES MIDIS · UN AN', cls: 'pill yellow', px: 50 },
  { n: '4', label: 'TU ÉCRIS « ABSENT »', cls: 'pill yellow', px: 54 },
  { n: '5', label: 'NEUF ENFANTS · 4 200 €', cls: 'pill red', px: 50 },
]
PALIERS.forEach((p, i) => {
  const t0 = T[i]
  const t1 = i < 4 ? T[i + 1] - 0.02 : SEC.cantine.t1
  fs(tag(`NIVEAU ${p.n}`, 'slam white', { t0, t1, y: 600, rot: -3, from: 2.6, dur: 0.16 }), 104)
  fs(tag(p.label, p.cls, { t0: t0 + 0.12, t1, y: 736, rot: -2, from: 1.5, dur: 0.22 }), p.px)
})
// Le mot qui doit faire basculer le vote, au niveau 5.
fs(tag('DÉTOURNEMENT', 'stamp', { t0: Wd('06', 'detournement') - 0.1, t1: SEC.cantine.t1, y: 1130, rot: -10, from: 2.8, dur: 0.2 }), 108)
// Le badge de rendez-vous : la seule chose qui donne une raison de s'abonner.
;[[1.6, T[0] - 0.1], [T[0] + 0.5, SEC.cantine.t1]].forEach(([t0, t1], k) =>
  tag('<span class="dot"></span>UNE AFFAIRE PAR JOUR · 12 H 30', 'badge', { t0, t1, y: 168, from: k ? 1 : 1.4, dur: k ? 0.15 : 0.35 }),
)

// La sortie : le vote, puis l'abonnement.
const T_CTA = Wd('07', 'abonnetoi') - 0.25
const T_TAP = Wd('07', 'nouvelle') - 0.12
const T_RESET = Wd('07', 'trente') + 0.6
fs(tag('RÉPONDS AVEC LE NUMÉRO', 'big white', { t0: Wd('07', 'reponds') - 0.15, t1: T_CTA, y: 330, from: 1.4, dur: 0.5 }), 76)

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
  // Une secousse par palier : la caméra « encaisse » chaque coupe.
  ...OUV.impacts(14),
  [Wd('01', 'coupable') - 0.08, 12],
  [Wd('02', 'tien') - 0.08, 10],
  [Wd('03', 'stocks') - 0.08, 10],
  [Wd('04', 'an') - 0.08, 12],
  [Wd('05', 'absent') - 0.08, 16],
  [Wd('05', 'main') - 0.08, 12],
  [Wd('06', 'neuf') - 0.08, 14],
  [Wd('06', 'euros') - 0.08, 14],
  [Wd('06', 'detournement') - 0.1, 18],
  [Wd('07', 'numero') - 0.1, 10],
  [T_TAP, 6],
  [Wd('07', 'jour') - 0.05, 8],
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

  // La jauge n'existe que pendant les paliers.
  show(JAUGE.g, cur === CANTINE)
  if (cur === CANTINE) {
    const B = CANTINE
    const p = OUV.plan(t)
    cam(B, t, { zoom: p.zoom * (1 + OUV.punch(t)), cx: p.cx, cy: p.cy, rot: p.rot, push: p.push, hand: p.hand, from: p.t })
    B.actor.update(t, { x: 540, y: 1206, scale: 0.98, brows: 'neutral', mouth: 0, look: [0, -0.04], armR: [0.18, 0.44], armL: [0.14, 0.4], seed: 1.4 })

    // Les accessoires s'accumulent : à l'écran, le geste grossit palier après palier.
    const op = (el, v) => el.setAttribute('opacity', Math.min(1, v).toFixed(3))
    const sortie = (ta) => 1 - clamp((t - ta) / 0.22)
    op(B.dessert, popS(t, T[0] + 0.04, Infinity, 0.26) * sortie(T[2]))
    const neufIn = popS(t, T[4] + 0.04, Infinity, 0.26)
    op(B.repas, popS(t, T[1] + 0.04, Infinity, 0.26) * sortie(T[4]))
    op(B.cal, popS(t, T[2] + 0.04, Infinity, 0.26) * sortie(T[4]))
    // Les 365 jours qui se remplissent : c'est l'accumulation qui accuse, pas le geste.
    const u = prog(t, T[2] + 0.25, 1.9, ease.out3)
    B.cases.forEach((c, i) => c.setAttribute('opacity', i < Math.round(u * B.cases.length) ? 1 : 0))
    op(B.reg.g, popS(t, T[3] + 0.05, Infinity, 0.28) * sortie(T[4]))
    op(B.reg.mot, popS(t, Wd('05', 'absent') - 0.1, Infinity, 0.22))
    op(B.neuf, neufIn)
    B.neufP.forEach((g, i) => {
      const s = popS(t, T[4] + 0.06 + i * 0.09, Infinity, 0.22)
      g.setAttribute('opacity', Math.min(1, s).toFixed(3))
    })

    // La jauge : un cran par palier, du vert au rouge.
    JAUGE.segs.forEach((s, i) => {
      const v = popS(t, T[i], Infinity, 0.24)
      s.setAttribute('opacity', Math.min(1, v).toFixed(3))
      s.setAttribute('transform', `translate(0 ${(300 - i * 148).toFixed(0)}) scale(${Math.max(0.001, lerp(1.45, 1, Math.min(1, v))).toFixed(3)}) translate(0 ${(-(300 - i * 148)).toFixed(0)})`)
    })
  }

  if (cur === VOTE) {
    cam(VOTE, t, { zoom: 1.0, cy: 1000, push: 0.015 })
    VOTE.actor.update(t, { x: 540, y: 1360, scale: 1.1, brows: 'sad', look: [0, -0.2], armR: [0.1, 0.8], armL: [0.1, 0.8], seed: 2.6, headNod: 0.05 })
    VOTE.dim.setAttribute('opacity', 0.72 * prog(t, T_CTA - 0.1, 0.4, ease.out3))
    const cIn = popS(t, Wd('07', 'abonnetoi') - 0.1, Infinity, 0.45)
    show(VOTE.card, cIn > 0.01)
    const reset = t > T_RESET
    const pulse = reset ? 1 + 0.06 * Math.max(0, Math.sin((t - T_RESET) * 7)) : 1
    place(VOTE.card, 540, 800, cIn * 0.95, 0)
    // Le doigt arrive, appuie sur le +, repart.
    const fin = prog(t, Wd('07', 'abonnetoi') - 0.1, T_TAP - Wd('07', 'abonnetoi') + 0.05, ease.io3)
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
    const j = prog(t, Wd('07', 'affaire') - 0.2, 0.4, ease.out3)
    show(VOTE.jure, j > 0.01)
    place(VOTE.jure, 540, lerp(2100, 1330, j), 0.92, lerp(8, -3, j))
    const v = popS(t, Wd('07', 'jour') - 0.05, Infinity, 0.22)
    VOTE.valide.setAttribute('transform', `translate(292 -66) rotate(-12) scale(${Math.max(0.001, lerp(2.4, 0.72, Math.min(1, v)) * (v > 0.01 ? 1 : 0))})`)
    VOTE.valide.setAttribute('opacity', v > 0.01 ? 1 : 0)
  }

  // Transitions.
  let f = 0
  for (const s of C.sections.filter((x) => x.cut === 'flash')) if (t >= s.t0 && t < s.t0 + 0.25) f = Math.max(f, 0.9 * (1 - (t - s.t0) / 0.25) ** 2)
  for (const [t0, a] of IMPACTS) if (a >= 10 && t >= t0 && t < t0 + 0.1) f = Math.max(f, 0.35 * (1 - (t - t0) / 0.1))
  if (cur === CANTINE) f = Math.max(f, OUV.eclair(t))
  flash.setAttribute('opacity', f.toFixed(3))
  for (const { el, d } of DOTS) {
    let r = 0
    for (const s of C.sections.filter((x) => x.cut === 'wipe')) {
      const u = t - (s.t0 - 0.24) - d
      if (u > 0 && u < 0.48) r = 96 * Math.sin(Math.PI * (u / 0.48))
    }
    el.setAttribute('r', r.toFixed(1))
  }
  iris.setAttribute('r', 0)

  updateTags(t)
  updateCaptions(t)
  updateGrain(t, 14)
}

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
