/**
 * ============================================================================
 *  « Affaire Classée ? » — L'épingle (≈ 71 s, 1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  1. L'ouverture : le rayon bébé d'un supermarché, à 21 h 15, magasin fermé,
 *     une rangée de néons sur deux. Un seul tableau, tenu : la caméra part
 *     serrée sur la boîte percée posée sur le chariot de réassort, puis recule
 *     jusqu'à découvrir Josiane seule devant le linéaire de lait infantile.
 *     Cartons : 21 H 15 · RAYON BÉBÉ → 309 BOÎTES → DE LAIT INFANTILE →
 *     ELLE LES PERÇAIT.
 *  2. La preuve : le couvercle plein cadre, le trou d'épingle entouré de rouge,
 *     et le bon de casse où le même mot revient ligne après ligne : PERCÉE.
 *  3. Sa fiche : JOSIANE, 58 ans, employée libre-service depuis 21 ans,
 *     309 boîtes · 6 800 €, tampon rouge « JUGÉE », la peine encourue (cinq ans).
 *  4. Le procès : un encart par réplique (les 309 boîtes et l'épingle dans la
 *     poche, les dix-neuf mères, la lettre de licenciement de M. Delcroix, la
 *     benne des 2 100 boîtes périmées, le lit d'hôpital de Maya, le biberon
 *     coupé à l'eau du robinet, l'avertissement imprimé sur le couvercle, les
 *     sept mois d'attente, les barreaux, le choc des deux chiffres).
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
// Le magasin, la nuit : une rangée de néons sur deux, le sol qui renvoie tout.
grad('store', [[0, '#1d2740'], [0.55, '#151d33'], [1, '#0d1322']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('storeDeep', [[0, '#0a0f1c'], [1, '#131a2a']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('solCarrelage', [[0, '#2c3448'], [1, '#141a28']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('neonTube', [[0, '#eaf2ff', 0.9], [0.5, '#cfe0ff', 0.55], [1, '#eaf2ff', 0.9]], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('neonGlow', [[0, '#dfeaff', 0.42], [0.5, '#b9ccf0', 0.14], [1, '#b9ccf0', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('linea', [[0, '#48556f'], [1, '#232c3e']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('boiteCorps', [[0, '#f4f7fb'], [0.45, '#dfe7f2'], [1, '#b9c4d4']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('boiteCouvercle', [[0, '#d9e2ee'], [0.5, '#f6f9fd'], [1, '#aab6c7']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('metal', [[0, '#8e9bb2'], [0.5, '#dde4ef'], [1, '#6b778d']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('paper', [[0, '#fbf8f0'], [1, '#e7e2d6']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('nuit', [[0, '#0a1222'], [0.6, '#101c33'], [1, '#0a1222']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('lait', [[0, '#fffaf0'], [1, '#f0e4cc']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('eauRobinet', [[0, '#bcd8f0', 0.9], [1, '#7fa8cc', 0.5]], { x1: 0, y1: 0, x2: 0, y2: 1 })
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

// ------------------------------------------- 1 · le rayon bébé, à 21 h 15
//
// Un seul tableau, tenu. La caméra part serrée sur la boîte percée posée sur
// le chariot de réassort, puis recule et la découvre seule devant le linéaire.
// Repères de `makePerson` : haut du crâne −336, bas du buste +340. Pour qu'un
// élément du décor recadre quelqu'un à la taille :
// y = (haut de l'élément) − 340 × échelle. Ici c'est la barre du chariot,
// dessinée APRÈS elle.

const CHARIOT = 1300 // la barre haute du chariot de réassort, au premier plan
const SOL = 1150

// Une boîte de lait infantile, dessinée autour de son origine.
// `trou` : le trou d'épingle sur le couvercle.
function boite(parent, { w = 110, h = 150, trou = false, teinte = '#2f7bd8' } = {}) {
  const g = svg('g', {}, parent)
  const k = w / 110
  const ry = w * 0.17
  const top = -h / 2 + ry
  const ink = { stroke: '#0a0e18', 'stroke-width': 5 * k }
  svg('path', { d: `M ${-w / 2} ${top} L ${-w / 2} ${h / 2 - ry} A ${w / 2} ${ry} 0 0 0 ${w / 2} ${h / 2 - ry} L ${w / 2} ${top} Z`, fill: 'url(#boiteCorps)', ...ink }, g)
  // La bande de l'étiquette, et le pictogramme du biberon.
  svg('rect', { x: -w / 2, y: top + 34 * k, width: w, height: 58 * k, fill: teinte }, g)
  svg('rect', { x: -w / 2, y: top + 34 * k, width: w, height: 8 * k, fill: '#ffffff', opacity: 0.35 }, g)
  txt(g, '1er ÂGE', { x: 0, y: top + 58 * k, 'font-size': 17 * k, fill: '#ffffff' })
  txt(g, '800 G', { x: 0, y: top + 82 * k, 'font-size': 14 * k, fill: '#dbe9ff' })
  // Le couvercle.
  const couv = svg('ellipse', { cx: 0, cy: top, rx: w / 2, ry, fill: 'url(#boiteCouvercle)', ...ink }, g)
  const hole = svg('g', { opacity: trou ? 1 : 0 }, g)
  svg('ellipse', { cx: 4 * k, cy: top - 2 * k, rx: 5 * k, ry: 3.4 * k, fill: '#0a0e18' }, hole)
  const cercle = svg('ellipse', { cx: 4 * k, cy: top - 2 * k, rx: 26 * k, ry: 17 * k, fill: 'none', stroke: '#e5484d', 'stroke-width': 7 * k, opacity: 0 }, g)
  return { g, couv, hole, cercle }
}

// Le fond du magasin : plafond, néons, mur du fond, sol carrelé.
function magasinFond(L) {
  svg('rect', { x: -900, y: -500, width: 4200, height: 3000, fill: 'url(#storeDeep)' }, L.far)
  svg('rect', { x: -900, y: -500, width: 4200, height: 780, fill: '#121827' }, L.far)
  // Les néons : une rangée sur deux est éteinte.
  const tubes = []
  for (let i = 0; i < 9; i++) {
    const x = -760 + i * 420
    const on = i % 2 === 0
    const t = svg('g', {}, L.far)
    svg('rect', { x, y: 196, width: 330, height: 26, rx: 6, fill: on ? 'url(#neonTube)' : '#263044', stroke: '#0d1220', 'stroke-width': 5 }, t)
    if (on) {
      svg('ellipse', { cx: x + 165, cy: 230, rx: 300, ry: 190, fill: 'url(#neonGlow)' }, t)
      tubes.push(t)
    }
  }
  svg('rect', { x: -900, y: 280, width: 4200, height: 14, fill: '#0d1220' }, L.far)
  // Le mur du fond : le rideau métallique baissé, et le panneau du rayon.
  svg('rect', { x: -900, y: 294, width: 4200, height: SOL - 294, fill: '#19202f' }, L.far)
  for (let x = -880; x < 3300; x += 34) {
    svg('rect', { x, y: 470, width: 20, height: 380, rx: 6, fill: '#222b3c' }, L.far)
  }
  svg('rect', { x: -900, y: 850, width: 4200, height: 20, fill: '#0f1420' }, L.far)
  // Le sol, et le reflet des néons dessus.
  svg('rect', { x: -900, y: SOL, width: 4200, height: 1500, fill: 'url(#solCarrelage)' }, L.far)
  for (let x = -880; x < 3300; x += 160) svg('rect', { x, y: SOL, width: 4, height: 1500, fill: '#0f1420', opacity: 0.5 }, L.far)
  for (let i = 0; i < 5; i++) {
    svg('ellipse', { cx: -600 + i * 840, cy: SOL + 180, rx: 230, ry: 70, fill: '#8fb0e0', opacity: 0.07 }, L.far)
  }
  return { tubes }
}

// Un linéaire de lait infantile : montants, étagères, et les boîtes rangées.
function lineaire(parent, { x, y, s = 1, etages = 4, parBoite = 7 } = {}) {
  const g = svg('g', { transform: `translate(${x} ${y}) scale(${s})` }, parent)
  const lw = parBoite * 118 + 40
  const ink = { stroke: '#0a0e18', 'stroke-width': 6 }
  svg('rect', { x: -lw / 2, y: -etages * 190 - 40, width: lw, height: etages * 190 + 80, fill: 'url(#linea)', ...ink }, g)
  for (let e = 0; e < etages; e++) {
    const ey = -e * 190
    svg('rect', { x: -lw / 2, y: ey - 14, width: lw, height: 18, rx: 4, fill: '#5a6880', ...ink }, g)
    // L'étiquette de prix sur la tranche.
    svg('rect', { x: -lw / 2 + 24, y: ey - 12, width: 86, height: 14, rx: 3, fill: '#f3f6fb' }, g)
    for (let i = 0; i < parBoite; i++) {
      const bx = -lw / 2 + 60 + i * 118
      // Un ou deux trous dans la rangée : ce qui est déjà parti.
      if ((e * 7 + i) % 11 === 3) continue
      const b = boite(g, { w: 100, h: 150, teinte: ['#2f7bd8', '#d8822f', '#2f9f6a'][(e + i) % 3] })
      place(b.g, bx, ey - 90, 1)
    }
  }
  return g
}

// Le chariot de réassort, au premier plan : c'est sa barre qui la recadre.
function chariot(L) {
  const g = svg('g', {}, L.front)
  const ink = { stroke: '#0a0e18', 'stroke-width': 9 }
  // Le fond du chariot, rempli de boîtes.
  svg('rect', { x: -260, y: CHARIOT + 40, width: 1600, height: 620, rx: 18, fill: '#1b2230', ...ink }, g)
  // Les deux rangées de boîtes dans le chariot.
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 9; i++) {
      const b = boite(g, { w: 118, h: 166, teinte: ['#2f7bd8', '#d8822f', '#2f9f6a'][(r + i) % 3] })
      place(b.g, -180 + i * 166, CHARIOT + 190 + r * 196, 1, (i % 3) - 1)
    }
  }
  // La barre haute : la ligne de recadrage.
  svg('rect', { x: -300, y: CHARIOT, width: 1680, height: 42, rx: 21, fill: 'url(#metal)', ...ink }, g)
  // Les montants du chariot, devant les boîtes.
  for (let x = -220; x < 1400; x += 320) svg('rect', { x, y: CHARIOT + 42, width: 14, height: 620, fill: '#4a5670', opacity: 0.85 }, g)
  svg('rect', { x: -260, y: CHARIOT + 360, width: 1600, height: 12, fill: '#4a5670', opacity: 0.8 }, g)
  // Les boîtes empilées à droite sur la barre.
  for (let i = 0; i < 3; i++) {
    const b = boite(g, { w: 112, h: 158, teinte: ['#2f7bd8', '#d8822f', '#2f7bd8'][i] })
    place(b.g, 980 + i * 124, CHARIOT - 62, 1, i === 1 ? 3 : -2)
  }
  // Le carton ouvert, à gauche.
  svg('path', { d: `M 60 ${CHARIOT - 20} L 330 ${CHARIOT - 20} L 350 ${CHARIOT + 60} L 40 ${CHARIOT + 60} Z`, fill: '#8a6a44', ...ink }, g)
  svg('path', { d: `M 60 ${CHARIOT - 20} L 20 ${CHARIOT - 96} L 110 ${CHARIOT - 86} Z`, fill: '#a07c52', ...ink }, g)
  // LA boîte percée, posée sur la barre : le départ du plan.
  const percee = boite(g, { w: 132, h: 186, trou: true })
  place(percee.g, 600, CHARIOT - 78, 1, -4)
  // L'épingle, piquée à côté du trou.
  const ep = svg('g', { transform: `translate(676 ${CHARIOT - 128}) rotate(72)` }, g)
  svg('path', { d: 'M 0 0 L 0 -96', stroke: '#eef3ff', 'stroke-width': 7, 'stroke-linecap': 'round' }, ep)
  svg('circle', { cx: 0, cy: -104, r: 13, fill: '#e5484d', stroke: '#0a0e18', 'stroke-width': 5 }, ep)
  return { percee, ep }
}

const JOS_S = 0.78
const JOS_Y = CHARIOT - 340 * JOS_S
const JOS_X = 560

const JOS = { robe: '#2f5f9e', jabot: false, collar: '#eaf1fb', hair: 'bun', hairColor: '#9a9188', female: true, skin: '#edc6a6', iris: '#3a2c1e' }
const JOS_BOX = { robe: '#6b7280', jabot: false, collar: '#e5e7eb', hair: 'bun', hairColor: '#9a9188', female: true, skin: '#edc6a6', iris: '#3a2c1e' }

// Le décor complet, partagé par les deux premières scènes.
function rayonBebe(L) {
  const D = magasinFond(L)
  // Les linéaires : au fond, puis celui devant lequel elle se tient.
  lineaire(L.far, { x: 1540, y: SOL + 70, s: 0.5, etages: 3, parBoite: 5 })
  lineaire(L.mid, { x: 430, y: SOL + 110, s: 0.86, etages: 4, parBoite: 7 })
  // Le panneau du rayon, au-dessus du linéaire.
  const panneau = svg('g', {}, L.mid)
  svg('rect', { x: -170, y: 318, width: 1010, height: 108, rx: 10, fill: '#1f4e9c', stroke: '#0a0e18', 'stroke-width': 7 }, panneau)
  txt(panneau, 'BÉBÉ · LAIT INFANTILE', { x: 335, y: 392, 'font-size': 58, fill: '#e8f0ff' })
  return { ...D, panneau }
}

const RAYON = scene('rayon', (L) => {
  bg(L, '#06080f')
  const D = rayonBebe(L)
  const josiane = makePerson(L.actor, JOS)
  // Le chariot au premier plan : dessiné après elle, il la coupe à la taille.
  const P = chariot(L)
  // La poussière dans la lumière des néons.
  const r = rng(23)
  const motes = Array.from({ length: 30 }, () => ({
    el: svg('circle', { r: 2 + r() * 5, fill: '#dfeaff' }, L.fx),
    x: 120 + r() * 860,
    y: r(),
    sp: 0.012 + r() * 0.03,
    ph: r() * 6,
    a: 0.08 + r() * 0.24,
  }))
  return { D, josiane, P, motes }
})

// ------------------------ 2 · la preuve : le couvercle, et le bon de casse

const PREUVE = scene('couvercle', (L, sec, G) => {
  bg(L, '#06080f')
  const D = rayonBebe(L)
  const josiane = makePerson(L.actor, JOS)
  const P = chariot(L)
  // Le couvercle et le bon, hors caméra, tenus plein cadre.
  const duo = svg('g', {}, G)
  const rg = svg('g', { transform: 'rotate(-1.5)' }, duo)
  // Le couvercle vu de dessus, en gros.
  const lid = svg('g', { transform: 'translate(-250 -40)' }, rg)
  svg('circle', { cx: 0, cy: 0, r: 250, fill: 'url(#boiteCouvercle)', stroke: '#0a0e18', 'stroke-width': 11 }, lid)
  svg('circle', { cx: 0, cy: 0, r: 206, fill: 'none', stroke: '#9aa8bc', 'stroke-width': 7 }, lid)
  txt(lid, 'LAIT 1er ÂGE', { x: 0, y: -108, 'font-size': 40, fill: '#48566c' })
  txt(lid, '800 G', { x: 0, y: 160, 'font-size': 34, fill: '#7a8798' })
  const trou = svg('circle', { cx: 24, cy: 18, r: 17, fill: '#0a0e18', opacity: 0 }, lid)
  const cercle = svg('circle', { cx: 24, cy: 18, r: 86, fill: 'none', stroke: '#e5484d', 'stroke-width': 16, opacity: 0 }, lid)
  // Le bon de casse, à droite : le même mot, ligne après ligne.
  const bon = svg('g', { transform: 'translate(262 -10) rotate(3)' }, rg)
  svg('rect', { x: -230, y: -330, width: 460, height: 660, rx: 8, fill: 'url(#paper)', stroke: '#10121a', 'stroke-width': 9 }, bon)
  svg('rect', { x: -230, y: -330, width: 460, height: 92, rx: 8, fill: '#1d2a5c' }, bon)
  txt(bon, 'BON DE CASSE', { x: 0, y: -272, 'font-size': 38, fill: '#fff' })
  mono(bon, 'RAYON BÉBÉ · 11 MOIS', { x: 0, y: -206, 'font-size': 20, fill: '#5b6372' })
  const lignes = []
  for (let k = 0; k < 9; k++) {
    const y = -158 + k * 54
    const g2 = svg('g', { opacity: 0 }, bon)
    mono(g2, 'LAIT 1er ÂGE', { x: -206, y, 'font-size': 20, fill: '#2b3a52', 'text-anchor': 'start' })
    const hl = svg('rect', { x: 36, y: y - 24, width: 176, height: 34, rx: 4, fill: '#f6d64a', opacity: 0 }, g2)
    mono(g2, 'PERCÉE', { x: 206, y, 'font-size': 22, fill: '#10121a', 'text-anchor': 'end' })
    svg('path', { d: `M -206 ${y + 16} L 206 ${y + 16}`, stroke: '#cfc8b8', 'stroke-width': 3 }, g2)
    lignes.push({ g: g2, hl })
  }
  // Le tampon.
  const tampon = svg('g', { opacity: 0, transform: 'translate(0 392) rotate(-8)' }, rg)
  svg('rect', { x: -300, y: -74, width: 600, height: 148, rx: 14, fill: 'none', stroke: '#b3232b', 'stroke-width': 11 }, tampon)
  txt(tampon, 'PERCÉE', { x: 0, y: -4, 'font-size': 82, fill: '#b3232b' })
  txt(tampon, '309 FOIS', { x: 0, y: 50, 'font-size': 40, fill: '#b3232b' })
  return { D, josiane, P, duo, trou, cercle, lignes, tampon }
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
  const josiane = makePerson(photo, JOS_BOX)
  const rows = [
    ['JOSIANE', 76, '#1d2a5c'],
    ['58 ANS', 56, '#1d2a5c'],
    ['LIBRE-SERVICE · 21 ANS', 42, '#1d2a5c'],
    ['309 BOÎTES · 6 800 €', 48, '#e5484d'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  // Le chef d'accusation et la peine encourue, au bas de la fiche.
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -374, y: 396, width: 748, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'VOL PAR SALARIÉ · 0 INCIDENT EN 21 ANS', { x: 0, y: 444, 'font-size': 28, fill: '#e5484d' })
  txt(charge, 'ELLE RISQUE 5 ANS', { x: 0, y: 500, 'font-size': 44, fill: '#10121a' })
  return { card, josiane, rows, charge }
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

  // 04 · les trois cent neuf boîtes, et l'épingle dans la poche de la blouse.
  const stock = prop((g) => {
    svg('rect', { x: -320, y: -320, width: 640, height: 640, rx: 16, fill: '#0e1626', stroke: '#5e9bf0', 'stroke-width': 8 }, g)
    txt(g, 'BOÎTES SORTIES DU RAYON', { x: 0, y: -252, 'font-size': 36, fill: '#9fc2f0' })
    g.cells = []
    for (let k = 0; k < 309; k++) {
      const x = -282 + (k % 21) * 27
      const y = -196 + Math.floor(k / 21) * 25
      g.cells.push(svg('rect', { x, y, width: 19, height: 18, rx: 3, fill: '#1b2a46', stroke: '#2f4a78', 'stroke-width': 2 }, g))
    }
  })

  // 04 bis · l'épingle, dans la poche de la blouse.
  const poche = prop((g) => {
    svg('path', { d: 'M -230 -250 L 230 -250 L 250 250 L -250 250 Z', fill: '#2f5f9e', stroke: '#0a0e18', 'stroke-width': 9 }, g)
    svg('path', { d: 'M -150 -40 L 150 -40 L 160 170 L -160 170 Z', fill: '#27538b', stroke: '#0a0e18', 'stroke-width': 8 }, g)
    svg('path', { d: 'M -150 -40 L 150 -40', stroke: '#eaf1fb', 'stroke-width': 10 }, g)
    const ep = svg('g', { transform: 'translate(10 40) rotate(16)' }, g)
    svg('path', { d: 'M 0 -70 L 0 90', stroke: '#e6ecff', 'stroke-width': 9, 'stroke-linecap': 'round' }, ep)
    svg('circle', { cx: 0, cy: -80, r: 18, fill: '#e6ecff', stroke: '#0a0e18', 'stroke-width': 6 }, ep)
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -230, y: 214, width: 460, height: 96, rx: 14, fill: '#fbf8f0', stroke: '#1d4ea8', 'stroke-width': 8 }, g.tag)
    txt(g.tag, 'UNE ÉPINGLE', { x: 0, y: 280, 'font-size': 52, fill: '#1d4ea8' })
  })

  // 05 · les dix-neuf mères, toutes avec un bébé de moins d'un an.
  const meres = prop((g) => {
    svg('rect', { x: -330, y: -300, width: 660, height: 620, rx: 16, fill: '#1a1024', stroke: '#b3232b', 'stroke-width': 8 }, g)
    txt(g, '19 MÈRES', { x: 0, y: -200, 'font-size': 66, fill: '#fff' })
    g.figs = []
    for (let k = 0; k < 19; k++) {
      const x = -256 + (k % 5) * 128
      const y = -92 + Math.floor(k / 5) * 112
      const f = svg('g', { transform: `translate(${x} ${y})`, opacity: 0 }, g)
      svg('circle', { cx: 0, cy: -22, r: 22, fill: '#e8a66a' }, f)
      svg('path', { d: 'M -32 50 C -32 2 32 2 32 50 Z', fill: '#e8a66a' }, f)
      // Le bébé dans les bras.
      svg('circle', { cx: 24, cy: 18, r: 13, fill: '#fbe3c8' }, f)
      g.figs.push(f)
    }
  })

  // 06 · la casse qui triple, et la lettre de licenciement de M. Delcroix.
  const delcroix = prop((g) => {
    // Les trois barres de la casse du rayon.
    const barres = svg('g', { transform: 'translate(0 -186)' }, g)
    svg('rect', { x: -300, y: -180, width: 600, height: 300, rx: 12, fill: '#0e1626', stroke: '#5e9bf0', 'stroke-width': 7 }, barres)
    txt(barres, 'CASSE DU RAYON', { x: 0, y: -132, 'font-size': 32, fill: '#9fc2f0' })
    g.barres = [0.3, 0.45, 1].map((v, k) => {
      const h = 176 * v
      const b = svg('rect', { x: -214 + k * 142, y: 96 - h, width: 108, height: h, rx: 5, fill: k === 2 ? '#e5484d' : '#2f4a78' }, barres)
      b.setAttribute('opacity', 0)
      return b
    })
    txt(barres, '× 3', { x: 232, y: 56, 'font-size': 58, fill: '#e5484d' })
    // La lettre de licenciement.
    g.lettre = svg('g', { opacity: 0, transform: 'translate(0 200) rotate(-3)' }, g)
    svg('rect', { x: -270, y: -140, width: 540, height: 290, rx: 8, fill: 'url(#paper)', stroke: '#10121a', 'stroke-width': 8 }, g.lettre)
    txt(g.lettre, 'LICENCIEMENT', { x: 0, y: -86, 'font-size': 36, fill: '#b3232b' })
    txt(g.lettre, 'M. DELCROIX', { x: 0, y: -22, 'font-size': 46, fill: '#10121a' })
    txt(g.lettre, 'CHEF DE RAYON · AVRIL', { x: 0, y: 26, 'font-size': 26, fill: '#5b6372' })
  })

  // 07 · la benne : deux mille cent boîtes périmées, jetées par le magasin.
  const benne = prop((g) => {
    svg('path', { d: 'M -330 -80 L 330 -80 L 288 300 L -288 300 Z', fill: '#2b3447', stroke: '#0a0e18', 'stroke-width': 10 }, g)
    svg('rect', { x: -340, y: -112, width: 680, height: 40, rx: 10, fill: '#49567a', stroke: '#0a0e18', 'stroke-width': 9 }, g)
    g.boites = []
    const rb = rng(5)
    for (let k = 0; k < 26; k++) {
      const b = boite(g, { w: 62, h: 86, teinte: ['#2f7bd8', '#d8822f', '#2f9f6a'][k % 3] })
      place(b.g, -260 + (k % 9) * 64, -110 - Math.floor(k / 9) * 56 + rb() * 14, 1, -22 + rb() * 44)
      b.g.setAttribute('opacity', 0)
      g.boites.push(b.g)
    }
    g.tag = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -280, y: 60, width: 560, height: 190, rx: 16, fill: '#fbf8f0', stroke: '#b3232b', 'stroke-width': 9 }, g.tag)
    txt(g.tag, '2 100', { x: 0, y: 160, 'font-size': 112, fill: '#b3232b' })
    txt(g.tag, 'BOÎTES À LA BENNE', { x: 0, y: 216, 'font-size': 30, fill: '#b3232b' })
  })

  // 08 · le lit d'hôpital de Maya, cinq mois.
  const maya = prop((g) => {
    svg('rect', { x: -310, y: -280, width: 620, height: 600, rx: 18, fill: '#0e1626', stroke: '#5e9bf0', 'stroke-width': 8 }, g)
    // Le berceau.
    svg('rect', { x: -220, y: -60, width: 440, height: 180, rx: 14, fill: '#1b2a46', stroke: '#5e9bf0', 'stroke-width': 7 }, g)
    for (let k = 0; k < 9; k++) svg('rect', { x: -200 + k * 48, y: -60, width: 9, height: 180, rx: 4, fill: '#5e9bf0', opacity: 0.6 }, g)
    svg('ellipse', { cx: 0, cy: 54, rx: 150, ry: 44, fill: '#eef4ff' }, g)
    svg('circle', { cx: -44, cy: 34, r: 34, fill: '#fbe3c8', stroke: '#0a0e18', 'stroke-width': 5 }, g)
    // La perfusion.
    svg('path', { d: 'M 236 -220 L 236 40', stroke: '#8fb4cf', 'stroke-width': 8 }, g)
    svg('rect', { x: 206, y: -220, width: 60, height: 110, rx: 12, fill: '#cfe6f5', stroke: '#0a0e18', 'stroke-width': 5 }, g)
    g.nom = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -230, y: -224, width: 390, height: 112, rx: 12, fill: '#fbf8f0' }, g.nom)
    txt(g.nom, 'MAYA · 5 MOIS', { x: -35, y: -148, 'font-size': 44, fill: '#10121a' })
  })

  // 09 · le biberon coupé à l'eau du robinet, pour tenir la semaine.
  const robinet = prop((g) => {
    // Le robinet, et le filet d'eau.
    svg('path', { d: 'M -250 -300 L -250 -200 L -60 -200 L -60 -150', stroke: '#8e9bb2', 'stroke-width': 26, fill: 'none', 'stroke-linecap': 'round' }, g)
    svg('circle', { cx: -250, cy: -300, r: 34, fill: 'url(#metal)', stroke: '#0a0e18', 'stroke-width': 7 }, g)
    g.jet = svg('path', { d: 'M -60 -140 L -60 -20', stroke: 'url(#eauRobinet)', 'stroke-width': 16, 'stroke-linecap': 'round', opacity: 0 }, g)
    // Le biberon : moitié lait, moitié eau.
    const bib = svg('g', { transform: 'translate(80 30)' }, g)
    svg('path', { d: 'M -90 -210 L 90 -210 L 108 180 C 110 232 -112 232 -110 180 Z', fill: '#e9f1fb', stroke: '#0a0e18', 'stroke-width': 9, opacity: 0.55 }, bib)
    svg('path', { d: 'M -56 -282 L 56 -282 L 60 -214 L -60 -214 Z', fill: '#f0b24a', stroke: '#0a0e18', 'stroke-width': 8 }, bib)
    svg('path', { d: 'M -84 0 L 92 0 L 106 178 C 108 226 -108 226 -106 178 Z', fill: 'url(#lait)' }, bib)
    g.eau = svg('path', { d: 'M -88 -116 L 96 -116 L 92 0 L -84 0 Z', fill: '#9cc6e8', opacity: 0 }, bib)
    for (let k = 0; k < 4; k++) {
      svg('path', { d: `M -70 ${-170 + k * 46} L -34 ${-170 + k * 46}`, stroke: '#7a8798', 'stroke-width': 6, 'stroke-linecap': 'round' }, bib)
    }
  })

  // 10 · l'avertissement imprimé sur le couvercle.
  const notice = prop((g) => {
    svg('circle', { cx: 0, cy: -40, r: 290, fill: 'url(#boiteCouvercle)', stroke: '#0a0e18', 'stroke-width': 11 }, g)
    svg('circle', { cx: 0, cy: -40, r: 242, fill: 'none', stroke: '#9aa8bc', 'stroke-width': 8 }, g)
    g.avert = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -250, y: -132, width: 500, height: 196, rx: 12, fill: '#fbf8f0', stroke: '#b3232b', 'stroke-width': 9 }, g.avert)
    txt(g.avert, 'NE PAS', { x: 0, y: -62, 'font-size': 60, fill: '#b3232b' })
    txt(g.avert, 'CONSOMMER', { x: 0, y: 14, 'font-size': 60, fill: '#b3232b' })
  })

  // 11 · les sept mois d'attente, contre un bébé de cinq mois.
  const attente = prop((g) => {
    svg('rect', { x: -340, y: -300, width: 680, height: 600, rx: 16, fill: '#1a1024', stroke: '#b3232b', 'stroke-width': 8 }, g)
    txt(g, 'DEMANDE D’AIDE', { x: 0, y: -224, 'font-size': 44, fill: '#ffb36b' })
    // Les sept mois cochés, un par un.
    g.mois = []
    for (let k = 0; k < 7; k++) {
      const x = -270 + k * 90
      const m = svg('g', { transform: `translate(${x} -90)`, opacity: 0 }, g)
      svg('rect', { x: -40, y: -64, width: 80, height: 124, rx: 9, fill: '#2b1a2e', stroke: '#b3232b', 'stroke-width': 6 }, m)
      svg('rect', { x: -40, y: -64, width: 80, height: 30, rx: 9, fill: '#b3232b' }, m)
      txt(m, 'M' + (k + 1), { x: 0, y: 26, 'font-size': 34, fill: '#ffd9da' })
      g.mois.push(m)
    }
    txt(g, 'SANS RÉPONSE', { x: 0, y: 42, 'font-size': 40, fill: '#fff' })
    // Le bébé, en face des sept mois : cinq mois de vie.
    g.bebe = svg('g', { opacity: 0, transform: 'translate(0 170)' }, g)
    svg('rect', { x: -280, y: -80, width: 560, height: 170, rx: 16, fill: '#fbf8f0', stroke: '#b3232b', 'stroke-width': 9 }, g.bebe)
    svg('circle', { cx: -186, cy: 4, r: 46, fill: '#fbe3c8', stroke: '#10121a', 'stroke-width': 6 }, g.bebe)
    txt(g.bebe, 'ELLE A', { x: 52, y: -16, 'font-size': 36, fill: '#5b6372' })
    txt(g.bebe, '5 MOIS', { x: 52, y: 44, 'font-size': 58, fill: '#b3232b' })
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
    for (const [s, top, bot, fill, ts] of [[-1, '5', 'ANS DE PRISON', '#e5484d', 170], [1, '19', 'BÉBÉS NOURRIS', '#ffd166', 150]]) {
      const b = svg('g', { transform: `translate(${s * 250} 0) rotate(${s * 4})` }, g)
      svg('rect', { x: -200, y: -190, width: 400, height: 380, rx: 26, fill: '#0b0f22', stroke: fill, 'stroke-width': 10 }, b)
      txt(b, top, { x: 0, y: 40, 'font-size': ts, fill })
      txt(b, bot, { x: 0, y: 130, 'font-size': 34, fill: '#fff' })
    }
    svg('path', { d: 'M -20 -210 L 30 -60 L -24 -40 L 26 210 L -10 60 L 36 40 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 7 }, g)
  })

  return { procBg, avoBg, hotBg, hotFill, proc, avo, stock, poche, meres, delcroix, benne, maya, robinet, notice, attente, barreaux, choc }
})

// ------------------------------------------------- 5 · la sortie : le vote, l'abonnement

const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, JOS_BOX)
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

// --- Le hook : quatre cartons sur un seul plan tenu.
const T_TROIS = Wd('01', 'donne')
const T_LAIT = Wd('01', 'lait')
const T_PERCAIT = Wd('01', 'percait')
fs(tag('21 H 15 · RAYON BÉBÉ', 'pill', { t0: 0, t1: T_TROIS - 0.1, y: 250, rot: -2 }), 48)
fs(tag('309 BOÎTES', 'slam white', { t0: T_TROIS - 0.06, t1: T_LAIT - 0.1, y: 250, rot: -3, from: 2.4, dur: 0.2 }), 92)
fs(tag('DE LAIT INFANTILE', 'pill yellow', { t0: T_LAIT - 0.06, t1: T_PERCAIT - 0.1, y: 250, rot: -2 }), 54)
fs(tag('ELLE LES PERÇAIT', 'stamp', { t0: T_PERCAIT - 0.05, t1: SEC.rayon.t1, y: 246, rot: -5, from: 2.6, dur: 0.2 }), 68)

// --- La preuve : le trou, et le mot qui revient sur chaque bon.
const T_EPINGLE = Wd('02', 'epingle')
const T_CASSE = Wd('02', 'casse')
const T_JETTE = Wd('02', 'jette')
const T_MOT = Wd('02', 'percee', 1)
fs(tag('UNE ÉPINGLE DANS LE COUVERCLE', 'pill', { t0: T_EPINGLE - 0.05, t1: T_CASSE - 0.1, y: 250, rot: -2 }), 44)
fs(tag('= DE LA CASSE', 'slam white', { t0: T_CASSE - 0.06, t1: T_JETTE - 0.1, y: 250, rot: -3, from: 2.4, dur: 0.2 }), 78)
fs(tag('ET LA CASSE, ON LA JETTE', 'pill yellow', { t0: T_JETTE - 0.06, t1: T_MOT - 0.08, y: 252, rot: -2 }), 48)
fs(tag('TOUJOURS LE MÊME MOT', 'stamp', { t0: T_MOT - 0.06, t1: SEC.couvercle.t1, y: 252, rot: -6, from: 2.8, dur: 0.2 }), 56)

// --- La fiche.
fs(tag('JUGÉE', 'stamp', { t0: Wd('03', 'risque') - 0.05, t1: SEC.fiche.t1, x: 790, y: 516, rot: -12, from: 2.8, dur: 0.2 }), 96)

// --- Le duel.
fs(tag('309 BOÎTES SORTIES DU RAYON', 'pill', { t0: S('04') + 0.05, t1: Wd('04', 'six') - 0.1, y: 250, rot: -2 }), 44)
fs(tag('6 800 €', 'slam white', { t0: Wd('04', 'six') - 0.06, t1: Wd('04', 'epingle') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 92)
fs(tag('DANS LA POCHE DE SA BLOUSE', 'pill', { t0: Wd('04', 'epingle') - 0.06, t1: E('04') + 0.1, y: 250, rot: -2 }), 44)
fs(tag('PAS UNE SEULE CHEZ ELLE', 'pill', { t0: S('05') + 0.05, t1: Wd('05', 'dixneuf') - 0.1, y: 250, rot: -2 }), 46)
fs(tag('TOUTES CLIENTES DU MAGASIN', 'slam white', { t0: Wd('05', 'dixneuf') - 0.06, t1: Wd('05', 'bebe') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 46)
fs(tag('UN BÉBÉ DE MOINS D’UN AN', 'pill yellow', { t0: Wd('05', 'bebe') - 0.06, t1: E('05') + 0.1, y: 250, rot: -2 }), 46)
fs(tag('LA CASSE DU RAYON A TRIPLÉ', 'pill', { t0: Wd('06', 'triple') - 0.08, t1: Wd('06', 'delcroix') - 0.1, y: 250, rot: -2 }), 44)
fs(tag('M. DELCROIX · LICENCIÉ', 'slam white', { t0: Wd('06', 'delcroix') - 0.06, t1: Wd('06', 'rien') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 58)
fs(tag('IL N’AVAIT RIEN FAIT', 'stamp', { t0: Wd('06', 'rien') - 0.06, t1: E('06') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 60)
fs(tag('LE MÊME MAGASIN A JETÉ', 'slam white', { t0: Wd('07', 'deux') - 0.06, t1: Wd('07', 'perimees') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 52)
fs(tag('PÉRIMÉES DE 3 JOURS', 'pill yellow', { t0: Wd('07', 'perimees') - 0.06, t1: Wd('07', 'personne') - 0.1, y: 250, rot: -2 }), 50)
fs(tag('PERSONNE N’A ÉTÉ LICENCIÉ', 'stamp', { t0: Wd('07', 'personne') - 0.06, t1: E('07') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 52)
fs(tag('UNE BOÎTE PERCÉE N’EST PLUS STÉRILE', 'pill', { t0: S('08') + 0.05, t1: Wd('08', 'maya') - 0.1, y: 250, rot: -2 }), 38)
fs(tag('UNE PETITE FILLE HOSPITALISÉE', 'slam white', { t0: Wd('08', 'maya') - 0.06, t1: Wd('08', 'jours') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 44)
fs(tag('3 JOURS À L’HÔPITAL', 'slam yellow', { t0: Wd('08', 'jours') - 0.06, t1: E('08') + 0.1, y: 254, rot: -3, from: 2.6, dur: 0.2 }), 64)
fs(tag('PERCÉE ? OUI.', 'pill', { t0: S('09') + 0.05, t1: Wd('09', 'robinet') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('COUPÉ À L’EAU DU ROBINET', 'slam white', { t0: Wd('09', 'robinet') - 0.06, t1: Wd('09', 'aussi') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 54)
fs(tag('ÇA AUSSI, ÇA ENVOIE UN BÉBÉ À L’HÔPITAL', 'pill yellow', { t0: Wd('09', 'aussi') - 0.06, t1: E('09') + 0.1, y: 250, rot: -2 }), 36)
fs(tag('C’EST ÉCRIT SUR CHAQUE BOÎTE', 'pill', { t0: S('10') + 0.05, t1: Wd('10', 'couvercle') - 0.1, y: 250, rot: -2 }), 44)
fs(tag('COUVERCLE ENDOMMAGÉ', 'slam white', { t0: Wd('10', 'couvercle') - 0.06, t1: Wd('10', 'trois') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 56)
fs(tag('ELLE L’A LU 309 FOIS', 'slam yellow', { t0: Wd('10', 'trois') - 0.06, t1: E('10') + 0.1, y: 254, rot: -3, from: 2.6, dur: 0.2 }), 60)
fs(tag('LE SOIR MÊME · JAMAIS D’AVANCE', 'pill', { t0: S('11') + 0.05, t1: Wd('11', 'sept') - 0.1, y: 250, rot: -2 }), 42)
fs(tag('7 MOIS D’ATTENTE', 'slam white', { t0: Wd('11', 'sept') - 0.06, t1: Wd('11', 'bebe') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 70)
fs(tag('POUR UN BÉBÉ DE 5 MOIS', 'pill yellow', { t0: Wd('11', 'bebe') - 0.06, t1: E('11') + 0.1, y: 250, rot: -2 }), 48)
fs(tag('309 VOLS · 1 LICENCIÉ · 1 BÉBÉ HOSPITALISÉ', 'pill', { t0: S('12') + 0.05, t1: E('12') + 0.1, y: 250, rot: -2 }), 32)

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

const T_FREEZE = T_EPINGLE + 0.3
const IMPACTS = [
  [0.05, 8],
  [T_TROIS - 0.06, 14],
  [T_PERCAIT - 0.05, 14],
  [T_FREEZE, 12],
  [T_CASSE - 0.06, 12],
  [T_MOT - 0.06, 16],
  [Wd('03', 'risque') - 0.05, 16],
  [Wd('04', 'six') - 0.06, 12],
  [Wd('05', 'dixneuf') - 0.06, 14],
  [Wd('06', 'delcroix') - 0.06, 12],
  [Wd('06', 'rien') - 0.06, 10],
  [Wd('07', 'deux') - 0.06, 12],
  [Wd('08', 'maya') - 0.06, 14],
  [Wd('08', 'jours') - 0.06, 10],
  [Wd('09', 'robinet') - 0.06, 12],
  [Wd('10', 'consommer') - 0.06, 14],
  [Wd('11', 'sept') - 0.06, 12],
  [Wd('12', 'requiers') - 0.06, 14],
  [Wd('13', 'faim') - 0.06, 16],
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

  if (cur === RAYON) {
    // Un seul plan tenu : la caméra part serrée sur la boîte percée posée sur
    // le chariot, puis recule jusqu'à la découvrir seule devant le linéaire.
    const pull = prog(t, 0.35, 4.3, ease.io3)
    cam(RAYON, t, {
      zoom: lerp(1.42, 1.02, pull),
      cx: lerp(600, 540, pull),
      cy: lerp(1340, 1010, pull),
      push: 0.004,
      hand: 1.8,
      rot: lerp(-0.6, 0, pull),
    })
    // Josiane, devant le linéaire : elle range, la main vers l'étagère.
    const range = Math.sin(t * 2.3)
    RAYON.josiane.update(t, {
      x: JOS_X,
      y: JOS_Y,
      scale: JOS_S,
      brows: 'determined',
      look: [-0.42 + 0.18 * pull, 0.3 - 0.22 * pull],
      armR: [0.24 + 0.06 * range, 1.18 - 0.05 * range],
      armL: [0.28 - 0.04 * range, 1.14 + 0.04 * range],
      seed: 3.1,
      headTilt: -0.1,
      headNod: 0.03 * Math.sin(t * 1.4),
      breathe: 1.3,
    })
    // Le cercle rouge autour du trou, à l'instant où le narrateur le dit.
    const xm = Math.min(1, popS(t, T_PERCAIT - 0.1, Infinity, 0.22))
    RAYON.P.percee.cercle.setAttribute('opacity', (0.95 * xm).toFixed(3))
    // La poussière dans la lumière des néons.
    RAYON.motes.forEach((o) => {
      const u = (o.y + t * o.sp) % 1
      place(o.el, o.x + 40 * Math.sin(t * 0.5 + o.ph), lerp(1480, 820, u), 1)
      o.el.setAttribute('opacity', (o.a * Math.sin(Math.PI * u)).toFixed(3))
    })
  }

  if (cur === PREUVE) {
    // Le couvercle et le bon de casse, tenus plein cadre, le rayon en fond.
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.4
    const tt = frozen ? T_FREEZE : t
    cam(PREUVE, tt, { zoom: 1.06, cx: 540, cy: 1010, push: 0.004, hand: 2.2 })
    const inn = Math.min(1, popS(tt, S('02') - 0.05, Infinity, 0.3))
    const out = prog(tt, E('02') - 0.3, 0.3, ease.in3)
    show(PREUVE.duo, inn > 0.01)
    if (inn > 0.01) {
      place(PREUVE.duo, 540, lerp(2120, 854, inn) - 1100 * out + 8 * Math.sin(tt * 2.0), inn * 0.9, -1.5 + 1.2 * Math.sin(tt * 1.5))
    }
    // Le trou, puis le cercle rouge autour.
    const tr = Math.min(1, popS(tt, T_EPINGLE - 0.06, Infinity, 0.2))
    PREUVE.trou.setAttribute('opacity', tr.toFixed(3))
    PREUVE.cercle.setAttribute('opacity', Math.min(1, popS(tt, T_EPINGLE + 0.18, Infinity, 0.22)).toFixed(3))
    // Le bon de casse : les lignes tombent une par une, toutes le même mot.
    const u = prog(tt, T_CASSE - 0.1, 1.5, ease.out3)
    PREUVE.lignes.forEach((l, k) => {
      l.g.setAttribute('opacity', clamp(u * 10 - k).toFixed(3))
      l.hl.setAttribute('opacity', (tt > T_MOT - 0.08 ? 0.9 : 0).toFixed(2))
    })
    // Le tampon.
    const pa = Math.min(1, popS(tt, T_MOT - 0.08, Infinity, 0.24))
    PREUVE.tampon.setAttribute('opacity', pa.toFixed(3))
    PREUVE.tampon.setAttribute('transform', `translate(0 392) rotate(-8) scale(${(0.7 + 0.3 * pa).toFixed(3)})`)
    PREUVE.josiane.update(tt, {
      x: JOS_X, y: JOS_Y, scale: JOS_S, brows: 'determined',
      look: [-0.36, 0.26], armR: [0.24, 1.18], armL: [0.28, 1.14],
      seed: 3.1, headTilt: -0.1, breathe: 1.3,
    })
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.josiane.update(t, { x: 0, y: -120, scale: 0.62, brows: 'neutral', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['josiane', 'cinquante', 'vingt', 'rayon']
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
    // 04 : les boîtes se remplissent, puis la blouse remplace la grille.
    const epi = t >= Wd('04', 'epingle') - 0.12
    if (prop(TRIB.stock, id === '04' && !epi, S('04') - 0.1, Wd('04', 'epingle') + 0.05, 540, 580, 0.66) > 0) {
      const u = prog(t, S('04') + 0.2, 2.0, ease.out3)
      TRIB.stock.cells.forEach((c, k) => c.setAttribute('fill', k < u * 309 ? '#5e9bf0' : '#1b2a46'))
    }
    if (prop(TRIB.poche, id === '04' && epi, Wd('04', 'epingle') - 0.1, E('04') + 0.05, 540, 580, 0.68) > 0) {
      TRIB.poche.tag.setAttribute('opacity', t > Wd('04', 'blouse') - 0.1 ? 1 : 0)
    }
    if (prop(TRIB.meres, id === '05', S('05') - 0.1, E('05') + 0.05, 540, 580, 0.68) > 0) {
      const u = prog(t, Wd('05', 'dixneuf') - 0.1, 1.0, ease.out3)
      TRIB.meres.figs.forEach((f, k) => f.setAttribute('opacity', clamp(u * 20 - k).toFixed(3)))
    }
    if (prop(TRIB.delcroix, id === '06', S('06') - 0.1, E('06') + 0.05, 540, 596, 0.7) > 0) {
      const u = prog(t, S('06') + 0.05, 0.9, ease.out3)
      TRIB.delcroix.barres.forEach((b, k) => b.setAttribute('opacity', clamp(u * 3.6 - k).toFixed(3)))
      TRIB.delcroix.lettre.setAttribute('opacity', t > Wd('06', 'delcroix') - 0.1 ? 1 : 0)
    }
    if (prop(TRIB.benne, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 620, 0.68) > 0) {
      const u = prog(t, S('07') + 0.15, 1.3, ease.out3)
      TRIB.benne.boites.forEach((b, k) => b.setAttribute('opacity', clamp(u * 28 - k).toFixed(3)))
      TRIB.benne.tag.setAttribute('opacity', t > Wd('07', 'deux') - 0.08 ? 1 : 0)
    }
    if (prop(TRIB.maya, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 580, 0.72) > 0) {
      TRIB.maya.nom.setAttribute('opacity', t > Wd('08', 'maya') - 0.1 ? 1 : 0)
    }
    if (prop(TRIB.robinet, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 566, 0.78) > 0) {
      const ju = t > Wd('09', 'coupait') - 0.1
      TRIB.robinet.jet.setAttribute('opacity', ju ? (0.75 + 0.25 * Math.sin(t * 22)).toFixed(3) : 0)
      TRIB.robinet.eau.setAttribute('opacity', ju ? Math.min(1, popS(t, Wd('09', 'coupait') - 0.05, Infinity, 0.5)).toFixed(3) : 0)
    }
    if (prop(TRIB.notice, id === '10', S('10') - 0.1, E('10') + 0.05, 540, 580, 0.74) > 0) {
      TRIB.notice.avert.setAttribute('opacity', t > Wd('10', 'couvercle') - 0.1 ? 1 : 0)
    }
    if (prop(TRIB.attente, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 580, 0.66) > 0) {
      const u = prog(t, Wd('11', 'meres') - 0.1, 1.1, ease.out3)
      TRIB.attente.mois.forEach((m, k) => m.setAttribute('opacity', clamp(u * 8 - k).toFixed(3)))
      TRIB.attente.bebe.setAttribute('opacity', t > Wd('11', 'bebe') - 0.1 ? 1 : 0)
    }
    if (prop(TRIB.barreaux, id === '12', S('12') - 0.1, E('12') + 0.05, 540, 600, 0.76) > 0) {
      TRIB.barreaux.peine.setAttribute('opacity', t > Wd('12', 'requiers') - 0.1 ? 1 : 0)
    }
    prop(TRIB.choc, id === '13', Wd('13', 'cinq') - 0.12, E('13') + 0.1, 540, 600, 0.68)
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
  updateGrain(t, cur === PREUVE ? 15 : cur === RAYON ? 16 : 13)
}

// Grain (plus fort dans le magasin la nuit).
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
