/**
 * ============================================================================
 *  « Affaire Classée ? » — Le congélateur (≈ 73 s, 1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  Écrit pour être compris dès la première phrase : une mère qui sent
 *  l'alcool vient chercher son bébé à la crèche et repart en voiture ;
 *  l'auxiliaire refuse de le lui rendre.
 *
 *  1. L'ouverture : l'entrée de la crèche à 17 h. Un seul tableau, tenu : la
 *     caméra part serrée sur la mère derrière la porte vitrée, sa voiture
 *     dehors, puis recule et découvre Mélanie, le bébé dans les bras.
 *     Cartons : À LA CRÈCHE, 17 H → LA MÈRE SENT L'ALCOOL → ET ELLE REPART
 *     EN VOITURE → L'AUXILIAIRE REFUSE DE RENDRE LE BÉBÉ.
 *  2. La preuve : la clé qui tourne dans la serrure, puis le congélateur
 *     ouvert, le trousseau qui tombe entre les petits pots.
 *  3. Sa fiche : MÉLANIE, 34 ans, auxiliaire depuis 12 ans, tampon rouge
 *     « JUGÉE », la peine encourue (cinq ans).
 *  4. Le procès : un encart par réplique (la porte vitrée et l'horloge des
 *     trois heures, la place vide du siège bébé, l'éthylotest et la limite,
 *     la courbe qui redescend, la vidéo et la lettre du patron, l'appel au
 *     17, le gyrophare et le sablier, l'horloge de 17 h à 20 h, les barreaux,
 *     le choc des deux chiffres).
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
// L'entrée de la crèche, 17 h : murs pastel, porte vitrée, le parking dehors.
grad('murCreche', [[0, '#fbe9bd'], [1, '#f3d99a']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('solCreche', [[0, '#cfe3d6'], [1, '#93b8a4']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('soir', [[0, '#f08a5d'], [0.55, '#f6c27a'], [1, '#7a6a8a']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('vitre', [[0, '#d9f0ff', 0.32], [1, '#bfe0ff', 0.12]], { x1: 0, y1: 0, x2: 1, y2: 1 })
grad('bois', [[0, '#e3b27a'], [1, '#b07a48']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('givre', [[0, '#f4fbff'], [1, '#c6e2f2']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('lampe', [[0, '#ffc46b', 0.55], [1, '#ffc46b', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('metal', [[0, '#8e9bb2'], [0.5, '#dde4ef'], [1, '#6b778d']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('paper', [[0, '#fbf8f0'], [1, '#e7e2d6']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('nuitFen', [[0, '#0b1830'], [1, '#1f3456']], { x1: 0, y1: 0, x2: 0, y2: 1 })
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

// ------------------------------- 1 · l'entrée de la crèche, 17 h
//
// Un seul tableau, tenu. La caméra part serrée sur la mère, derrière la porte
// vitrée, sa voiture garée dehors, puis recule et découvre Mélanie à droite,
// le bébé dans les bras. Repères de `makePerson` : haut du crâne −336, bas du
// buste +340. Pour qu'un élément du décor recadre quelqu'un à la taille :
// y = (haut de l'élément) − 340 × échelle. Ici c'est le meuble à casiers, au
// premier plan à droite, dessiné APRÈS elle.

const MEUBLE = 1300 // le haut du meuble à casiers, au premier plan
const SOL = 1460

const ME_S = 0.9
const ME_X = 790
const ME_Y = MEUBLE - 340 * ME_S

const ME = { robe: '#5fb3a3', jabot: false, collar: '#ffffff', hair: 'bun', hairColor: '#5a3420', female: true, skin: '#f0c6a2', iris: '#3a2c1e' }
const ME_BOX = { robe: '#6b7280', jabot: false, collar: '#e5e7eb', hair: 'bun', hairColor: '#5a3420', female: true, skin: '#f0c6a2', iris: '#3a2c1e' }
const MERE = { robe: '#7a3b52', jabot: false, collar: '#c98aa0', hair: 'messy', hairColor: '#2b1d14', female: true, skin: '#e9b892', iris: '#2b1d12' }

// Le bébé emmailloté, porté contre la poitrine. Origine : sa tête.
function bebe(parent, x, y, s = 1) {
  const g = svg('g', { transform: `translate(${x} ${y}) scale(${s})` }, parent)
  const ink = { stroke: '#0a0e18', 'stroke-width': 7 }
  svg('path', { d: 'M -40 -10 C -120 10 -150 120 -60 150 C 40 180 170 150 190 80 C 200 30 150 -10 80 -6 Z', fill: '#ffd98a', ...ink }, g)
  svg('path', { d: 'M -30 60 C 30 90 110 90 170 60', fill: 'none', stroke: '#f2b84a', 'stroke-width': 9, 'stroke-linecap': 'round' }, g)
  svg('circle', { cx: 0, cy: 0, r: 62, fill: '#f6d2b6', ...ink }, g)
  svg('path', { d: 'M -30 -52 C -10 -74 20 -70 30 -54 C 14 -60 0 -58 -8 -48', fill: '#7a4a2a' }, g)
  for (const ex of [-22, 22]) svg('path', { d: `M ${ex - 12} 0 C ${ex - 6} 8 ${ex + 6} 8 ${ex + 12} 0`, fill: 'none', stroke: '#2b1d12', 'stroke-width': 5, 'stroke-linecap': 'round' }, g)
  for (const ex of [-34, 34]) svg('circle', { cx: ex, cy: 22, r: 11, fill: '#f29a9a', opacity: 0.6 }, g)
  svg('circle', { cx: 0, cy: 30, r: 6, fill: '#c97a6a' }, g)
  // Les mains de Mélanie, qui le tiennent.
  svg('circle', { cx: 150, cy: 90, r: 40, fill: ME.skin, ...ink }, g)
  svg('circle', { cx: -70, cy: 120, r: 40, fill: ME.skin, ...ink }, g)
  return g
}

// Le trousseau de la mère : un anneau, deux clés, une télécommande de voiture.
function trousseau(parent, x, y, s = 1, r = 0) {
  const g = svg('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${s})` }, parent)
  const ink = { stroke: '#0a0e18', 'stroke-width': 6 }
  svg('circle', { cx: 0, cy: 0, r: 34, fill: 'none', stroke: '#c9ced8', 'stroke-width': 12 }, g)
  svg('circle', { cx: 0, cy: 0, r: 34, fill: 'none', stroke: '#0a0e18', 'stroke-width': 3 }, g)
  svg('rect', { x: -90, y: 20, width: 70, height: 110, rx: 22, fill: '#1c1f26', ...ink }, g)
  svg('circle', { cx: -55, cy: 60, r: 13, fill: '#e5484d' }, g)
  svg('circle', { cx: -55, cy: 98, r: 10, fill: '#6b778d' }, g)
  svg('path', { d: 'M 14 26 L 34 150 L 52 150 L 50 132 L 62 126 L 48 118 L 40 26 Z', fill: '#d6b24a', ...ink }, g)
  svg('circle', { cx: 26, cy: 30, r: 20, fill: '#d6b24a', ...ink }, g)
  return g
}

// Les murs, les dessins d'enfants, la porte vitrée, le parking dehors.
function crecheFond(L) {
  svg('rect', { x: -900, y: -600, width: 3000, height: 2400, fill: 'url(#murCreche)' }, L.far)
  svg('rect', { x: -900, y: 1040, width: 3000, height: 440, fill: '#a9d8cb' }, L.far)
  svg('rect', { x: -900, y: 1030, width: 3000, height: 18, fill: '#7fbcaa' }, L.far)
  svg('rect', { x: -900, y: SOL, width: 3000, height: 1200, fill: 'url(#solCreche)' }, L.far)
  // Une guirlande de fanions.
  svg('path', { d: 'M 480 330 C 640 400 860 400 1120 330', fill: 'none', stroke: '#6b5a4a', 'stroke-width': 5 }, L.far)
  ;['#e5484d', '#ffd166', '#5e9bf0', '#2f9f6a', '#f08a5d'].forEach((c, k) => {
    const x = 540 + k * 115
    const y = 352 + 34 * Math.sin((k / 4) * Math.PI)
    svg('path', { d: `M ${x - 34} ${y} L ${x + 34} ${y} L ${x} ${y + 64} Z`, fill: c, stroke: '#0e1618', 'stroke-width': 4 }, L.far)
  })
  // Les dessins d'enfants punaisés.
  const dessin = (x, y, r, fill, draw) => {
    const g = svg('g', { transform: `translate(${x} ${y}) rotate(${r})` }, L.far)
    svg('rect', { x: -80, y: -64, width: 160, height: 128, rx: 4, fill: '#fffdf6', stroke: '#0e1618', 'stroke-width': 5 }, g)
    svg('circle', { cx: 0, cy: -60, r: 8, fill }, g)
    draw(g)
  }
  dessin(620, 520, -5, '#e5484d', (g) => {
    svg('circle', { cx: -30, cy: -14, r: 24, fill: '#ffd166' }, g)
    svg('path', { d: 'M -60 40 L 60 40', stroke: '#2f9f6a', 'stroke-width': 10 }, g)
  })
  dessin(820, 500, 4, '#5e9bf0', (g) => {
    svg('path', { d: 'M -40 40 L -40 -6 L 0 -40 L 40 -6 L 40 40 Z', fill: '#f08a5d', stroke: '#0e1618', 'stroke-width': 4 }, g)
  })
  dessin(1000, 540, -3, '#2f9f6a', (g) => {
    svg('circle', { cx: 0, cy: -10, r: 26, fill: '#f6d2b6', stroke: '#0e1618', 'stroke-width': 4 }, g)
    svg('path', { d: 'M -30 44 L 0 16 L 30 44', fill: 'none', stroke: '#5e9bf0', 'stroke-width': 8 }, g)
  })
  // Les portemanteaux, avec des petits manteaux.
  for (let k = 0; k < 4; k++) {
    const x = 640 + k * 140
    svg('circle', { cx: x, cy: 720, r: 12, fill: '#6b5a4a' }, L.far)
    svg('path', { d: `M ${x - 44} 740 C ${x - 50} 820 ${x - 40} 860 ${x - 30} 880 L ${x + 30} 880 C ${x + 40} 860 ${x + 50} 820 ${x + 44} 740 Z`, fill: ['#e5484d', '#5e9bf0', '#ffd166', '#2f9f6a'][k], stroke: '#0e1618', 'stroke-width': 5 }, L.far)
  }
  // Dehors, derrière la vitre : le soir, le parking, la voiture de la mère.
  const clip = svg('clipPath', { id: 'porteClip' }, defs)
  svg('rect', { x: 60, y: 400, width: 420, height: 1060 }, clip)
  const dehors = svg('g', { 'clip-path': 'url(#porteClip)' }, L.mid)
  svg('rect', { x: 0, y: 380, width: 520, height: 1100, fill: 'url(#soir)' }, dehors)
  svg('rect', { x: 0, y: 860, width: 520, height: 620, fill: '#5a5a66' }, dehors)
  for (let k = 0; k < 4; k++) svg('rect', { x: 20 + k * 140, y: 900, width: 80, height: 10, fill: '#e8e2d0' }, dehors)
  svg('rect', { x: 110, y: 470, width: 12, height: 400, fill: '#2b2f38' }, dehors)
  svg('ellipse', { cx: 116, cy: 480, rx: 80, ry: 60, fill: 'url(#lampe)' }, dehors)
  const car = svg('g', { transform: 'translate(330 790) scale(0.62)' }, dehors)
  svg('path', { d: 'M -230 40 L -210 -30 C -190 -80 -140 -100 -80 -100 L 80 -100 C 140 -100 180 -70 200 -30 L 230 40 Z', fill: '#c43a2f', stroke: '#0e1618', 'stroke-width': 7 }, car)
  svg('path', { d: 'M -150 -36 L -120 -84 L 100 -84 L 140 -36 Z', fill: '#2b3448', stroke: '#0e1618', 'stroke-width': 5 }, car)
  svg('rect', { x: -240, y: 30, width: 480, height: 50, rx: 14, fill: '#8a2a22', stroke: '#0e1618', 'stroke-width': 7 }, car)
  for (const x of [-140, 140]) svg('circle', { cx: x, cy: 82, r: 40, fill: '#1c1f26', stroke: '#0e1618', 'stroke-width': 6 }, car)
  const mere = makePerson(dehors, MERE)
  // La vitre, ses reflets et son cadre, par-dessus la mère.
  svg('rect', { x: 60, y: 400, width: 420, height: 1060, fill: 'url(#vitre)' }, L.mid)
  for (const [x, w] of [[120, 40], [190, 16], [330, 30]]) svg('path', { d: `M ${x} 400 L ${x + w} 400 L ${x + w - 160} 1460 L ${x - 160} 1460 Z`, fill: '#fff', opacity: 0.16 }, L.mid)
  svg('rect', { x: 60, y: 400, width: 420, height: 1060, fill: 'none', stroke: '#9aa6b8', 'stroke-width': 34 }, L.mid)
  svg('rect', { x: 60, y: 400, width: 420, height: 1060, fill: 'none', stroke: '#0e1618', 'stroke-width': 6 }, L.mid)
  svg('rect', { x: 100, y: 1290, width: 340, height: 30, rx: 15, fill: 'url(#metal)', stroke: '#0e1618', 'stroke-width': 5 }, L.mid)
  // La serrure, sur le montant de la porte.
  const serrure = svg('g', { transform: 'translate(462 1120)' }, L.mid)
  svg('rect', { x: -26, y: -60, width: 52, height: 120, rx: 12, fill: '#c9ced8', stroke: '#0e1618', 'stroke-width': 5 }, serrure)
  svg('circle', { cx: 0, cy: 0, r: 14, fill: '#2b2f38' }, serrure)
  return { mere }
}

// Le meuble à casiers, au premier plan à droite.
function meubleAvant(L) {
  const g = svg('g', {}, L.front)
  const ink = { stroke: '#0a0e18', 'stroke-width': 8 }
  svg('rect', { x: 520, y: MEUBLE, width: 760, height: 900, rx: 16, fill: 'url(#bois)', ...ink }, g)
  svg('rect', { x: 500, y: MEUBLE - 18, width: 800, height: 40, rx: 14, fill: '#f0c898', ...ink }, g)
  ;['#e5484d', '#ffd166', '#5e9bf0', '#2f9f6a'].forEach((c, k) => {
    svg('rect', { x: 560 + k * 140, y: MEUBLE + 60, width: 116, height: 140, rx: 14, fill: c, ...ink }, g)
    svg('circle', { cx: 618 + k * 140, cy: MEUBLE + 100, r: 14, fill: '#fff', opacity: 0.8 }, g)
  })
  return g
}

const CRECHE = scene('creche', (L) => {
  bg(L, '#f3d99a')
  const D = crecheFond(L)
  const melanie = makePerson(L.actor, ME)
  const petit = bebe(L.front, 0, 0, 1)
  meubleAvant(L)
  return { D, melanie, petit }
})

// -------------------- 2 · la preuve : la porte fermée à clé, puis le congélateur

const CONGEL = scene('congel', (L, sec, G) => {
  bg(L, '#f3d99a')
  const D = crecheFond(L)
  const melanie = makePerson(L.actor, ME)
  const petit = bebe(L.front, 0, 0, 1)
  meubleAvant(L)
  const duo = svg('g', {}, G)
  const ink = { stroke: '#10121a', 'stroke-width': 9 }
  // A · la serrure, la clé qui tourne.
  const porte = svg('g', {}, duo)
  svg('rect', { x: -330, y: -330, width: 660, height: 660, rx: 26, fill: '#e9eef5', ...ink }, porte)
  svg('rect', { x: -330, y: -330, width: 300, height: 660, rx: 26, fill: 'url(#vitre)', stroke: '#9aa6b8', 'stroke-width': 26 }, porte)
  svg('rect', { x: 60, y: -170, width: 170, height: 340, rx: 30, fill: '#c9ced8', ...ink }, porte)
  svg('circle', { cx: 145, cy: 0, r: 58, fill: '#8e9bb2', ...ink }, porte)
  const cle = svg('g', { transform: 'translate(145 0)' }, porte)
  svg('rect', { x: -14, y: -50, width: 28, height: 100, rx: 8, fill: '#d6b24a', stroke: '#10121a', 'stroke-width': 6 }, cle)
  svg('circle', { cx: 0, cy: -120, r: 72, fill: '#d6b24a', ...ink }, cle)
  svg('circle', { cx: 0, cy: -130, r: 22, fill: '#e9eef5', stroke: '#10121a', 'stroke-width': 6 }, cle)
  const fleche = svg('path', { d: 'M 40 -250 A 120 120 0 0 1 265 -110', fill: 'none', stroke: '#e5484d', 'stroke-width': 16, 'stroke-linecap': 'round', opacity: 0 }, porte)
  // B · le congélateur ouvert : le givre, les petits pots, et le trousseau.
  const frigo = svg('g', { opacity: 0 }, duo)
  svg('rect', { x: -340, y: -340, width: 680, height: 700, rx: 30, fill: '#f4f6f8', ...ink }, frigo)
  svg('rect', { x: -300, y: -300, width: 600, height: 560, rx: 18, fill: 'url(#givre)', stroke: '#9fc2d8', 'stroke-width': 8 }, frigo)
  svg('rect', { x: -340, y: 280, width: 680, height: 80, rx: 20, fill: '#dfe5ec', ...ink }, frigo)
  svg('rect', { x: -80, y: 300, width: 160, height: 22, rx: 11, fill: '#9aa6b8' }, frigo)
  const POTS = ['#f08a5d', '#2f9f6a', '#e5484d', '#ffd166', '#f08a5d', '#5e9bf0', '#ffd166', '#2f9f6a']
  POTS.forEach((c, k) => {
    const x = -220 + (k % 4) * 146
    const y = k < 4 ? -150 : 100
    if (k === 5 || k === 6) return
    svg('rect', { x: x - 54, y: y - 70, width: 108, height: 34, rx: 8, fill: c, stroke: '#10121a', 'stroke-width': 6 }, frigo)
    svg('rect', { x: x - 50, y: y - 40, width: 100, height: 120, rx: 18, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 6, opacity: 0.95 }, frigo)
    svg('rect', { x: x - 50, y: y - 4, width: 100, height: 50, fill: c, opacity: 0.55 }, frigo)
  })
  for (let k = 0; k < 18; k++) svg('circle', { cx: -280 + ((k * 137) % 560), cy: -280 + ((k * 89) % 520), r: 4 + (k % 3) * 2, fill: '#fff', opacity: 0.8 }, frigo)
  const tr = trousseau(frigo, 74, 60, 1.25, -18)
  const cercle = svg('ellipse', { cx: 70, cy: 110, rx: 150, ry: 150, fill: 'none', stroke: '#e5484d', 'stroke-width': 14, opacity: 0 }, frigo)
  return { D, melanie, petit, duo, porte, cle, fleche, frigo, tr, cercle }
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
  const melanie = makePerson(photo, ME_BOX)
  const rows = [
    ['MÉLANIE', 76, '#1d2a5c'],
    ['34 ANS', 56, '#1d2a5c'],
    ['AUXILIAIRE DE CRÈCHE', 48, '#1d2a5c'],
    ['12 ANS · 0 INCIDENT', 46, '#1d2a5c'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  // Le chef d'accusation et la peine encourue, au bas de la fiche.
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -374, y: 396, width: 748, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'SÉQUESTRATION', { x: 0, y: 444, 'font-size': 34, fill: '#e5484d' })
  txt(charge, 'ELLE RISQUE 5 ANS', { x: 0, y: 500, 'font-size': 44, fill: '#10121a' })
  return { card, melanie, rows, charge }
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

  // 04 · la porte vitrée fermée, les parents derrière, l'horloge des trois heures.
  const enfermee = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    svg('rect', { x: -290, y: -260, width: 330, height: 520, rx: 10, fill: 'url(#soir)', ...ink(8) }, g)
    for (const [x, s, f] of [[-220, 0.9, '#3a2a3a'], [-40, 0.85, '#3a2a3a']]) silhouette(g, x, 150, s, f)
    silhouette(g, -130, 190, 1.15, '#7a3b52')
    svg('rect', { x: -290, y: -260, width: 330, height: 520, rx: 10, fill: 'url(#vitre)' }, g)
    svg('rect', { x: -290, y: -260, width: 330, height: 520, rx: 10, fill: 'none', stroke: '#9aa6b8', 'stroke-width': 20 }, g)
    g.cadenas = svg('g', { transform: 'translate(-125 -150)', opacity: 0 }, g)
    svg('path', { d: 'M -36 0 L -36 -40 A 36 36 0 0 1 36 -40 L 36 0', fill: 'none', stroke: '#c9ced8', 'stroke-width': 16 }, g.cadenas)
    svg('rect', { x: -56, y: -6, width: 112, height: 90, rx: 14, fill: '#d6b24a', ...ink(6) }, g.cadenas)
    g.h = horloge(g, 180, -40, 130)
  })

  // 05 · la banquette arrière : la place du siège bébé, vide, barrée.
  const siege = prop((g) => {
    panel(g, '#5e9bf0', '#0e1626')
    svg('path', { d: 'M -300 -240 L 300 -240 L 300 280 L -300 280 Z', fill: '#2b3448' }, g)
    svg('path', { d: 'M -260 -200 C -260 -240 260 -240 260 -200 L 260 40 L -260 40 Z', fill: '#4a4f5c', ...ink(7) }, g)
    svg('rect', { x: -280, y: 30, width: 560, height: 120, rx: 30, fill: '#5a5f6c', ...ink(7) }, g)
    for (const x of [-90, 90]) svg('path', { d: `M ${x} -220 L ${x} 30`, stroke: '#383c47', 'stroke-width': 6 }, g)
    // Le contour en pointillés du siège qui n'est pas là.
    svg('path', { d: 'M -70 -150 C -70 -190 70 -190 70 -150 L 80 40 C 80 80 -80 80 -80 40 Z', fill: 'none', stroke: '#ffd166', 'stroke-width': 8, 'stroke-dasharray': '22 16' }, g)
    g.croix = svg('path', { d: 'M -150 -200 L 150 120 M 150 -200 L -150 120', stroke: '#e5484d', 'stroke-width': 26, 'stroke-linecap': 'round', opacity: 0 }, g)
    g.biberon = svg('g', { transform: 'translate(210 200) rotate(20)', opacity: 0 }, g)
    svg('rect', { x: -30, y: -70, width: 60, height: 130, rx: 20, fill: '#fbf8f0', ...ink(5) }, g.biberon)
    svg('path', { d: 'M -18 -70 L -10 -110 L 10 -110 L 18 -70 Z', fill: '#ffd98a', ...ink(5) }, g.biberon)
  })

  // 06 · l'éthylotest de la police, et la jauge avec la limite.
  const alcootest = prop((g) => {
    panel(g, '#5e9bf0', '#0e1626')
    const a = svg('g', { transform: 'translate(-110 0) rotate(-6)' }, g)
    svg('rect', { x: -130, y: -240, width: 260, height: 480, rx: 50, fill: '#2b3448', ...ink(8) }, a)
    svg('rect', { x: -26, y: -300, width: 52, height: 80, rx: 12, fill: '#c9ced8', ...ink(6) }, a)
    svg('rect', { x: -100, y: -170, width: 200, height: 120, rx: 14, fill: '#0b1a12', stroke: '#4be08a', 'stroke-width': 5 }, a)
    g.ecran = mono(a, '-,--', { x: 0, y: -92, 'font-size': 62, fill: '#4be08a' })
    for (const [y, c] of [[40, '#4be08a'], [120, '#e5484d']]) svg('circle', { cx: 0, cy: y, r: 30, fill: c, ...ink(5) }, a)
    // La jauge : zéro en bas, la limite au trait rouge.
    const j = svg('g', { transform: 'translate(190 0)' }, g)
    svg('rect', { x: -50, y: -240, width: 100, height: 480, rx: 20, fill: '#1a2236', ...ink(7) }, j)
    g.niveau = svg('rect', { x: -38, y: 228, width: 76, height: 0, rx: 10, fill: '#4be08a' }, j)
    svg('path', { d: 'M -80 -100 L 80 -100', stroke: '#e5484d', 'stroke-width': 10 }, j)
    mono(j, 'LIMITE', { x: 0, y: -122, 'font-size': 26, fill: '#e5484d' })
  })

  // 07 · la courbe qui redescend, de 17 h à 20 h : au départ, un point d'interrogation.
  const courbe = prop((g) => {
    panel(g, '#ffd166', '#1a1408')
    svg('path', { d: 'M -260 -230 L -260 200 L 280 200', fill: 'none', stroke: '#fbf8f0', 'stroke-width': 8 }, g)
    svg('path', { d: 'M -260 -20 L 280 -20', stroke: '#e5484d', 'stroke-width': 6, 'stroke-dasharray': '18 12' }, g)
    mono(g, '17 H', { x: -230, y: 250, 'font-size': 32, fill: '#fbf8f0' })
    mono(g, '20 H', { x: 240, y: 250, 'font-size': 32, fill: '#fbf8f0' })
    g.ligne = svg('path', { d: 'M -230 -180 C -100 -120 60 40 240 110', fill: 'none', stroke: '#ffd166', 'stroke-width': 14, 'stroke-linecap': 'round', 'stroke-dasharray': '0 2000' }, g)
    g.fin = svg('circle', { cx: 240, cy: 110, r: 22, fill: '#4be08a', ...ink(5), opacity: 0 }, g)
    g.q = svg('g', { transform: 'translate(-200 -170)', opacity: 0 }, g)
    svg('circle', { cx: 0, cy: 0, r: 70, fill: '#e5484d', ...ink(7) }, g.q)
    txt(g.q, '?', { x: 0, y: 36, 'font-size': 110, fill: '#fff' })
  })

  // 08 · le téléphone : la vidéo de la mère qui tourne, et la lettre du patron.
  const video = prop((g) => {
    panel(g, '#e5484d', '#14101a')
    const tel = svg('g', { transform: 'translate(-90 0) rotate(-4)' }, g)
    svg('rect', { x: -170, y: -280, width: 340, height: 560, rx: 44, fill: '#10121a', ...ink(6) }, tel)
    svg('rect', { x: -146, y: -240, width: 292, height: 420, rx: 16, fill: 'url(#soir)' }, tel)
    silhouette(tel, 0, 120, 1.3, '#7a3b52')
    svg('rect', { x: -146, y: -240, width: 292, height: 420, rx: 16, fill: 'url(#vitre)' }, tel)
    g.play = svg('path', { d: 'M -30 -80 L 50 -30 L -30 20 Z', fill: '#fff', opacity: 0.85 }, tel)
    svg('rect', { x: -146, y: 190, width: 292, height: 60, rx: 10, fill: '#1a1d26' }, tel)
    g.vues = mono(tel, '0', { x: 0, y: 232, 'font-size': 32, fill: '#fff' })
    g.lettre = svg('g', { transform: 'translate(190 120) rotate(8)', opacity: 0 }, g)
    svg('rect', { x: -130, y: -90, width: 260, height: 180, rx: 10, fill: '#fbf8f0', ...ink(7) }, g.lettre)
    svg('path', { d: 'M -130 -90 L 0 10 L 130 -90', fill: 'none', stroke: '#10121a', 'stroke-width': 6 }, g.lettre)
    svg('circle', { cx: 0, cy: 40, r: 34, fill: '#e5484d', ...ink(5) }, g.lettre)
    g.badge = svg('g', { transform: 'translate(180 -170) rotate(6)' }, g)
    svg('rect', { x: -130, y: -60, width: 260, height: 120, rx: 14, fill: '#fbf8f0', ...ink(6) }, g.badge)
    txt(g.badge, 'MME ROYER', { x: 0, y: 14, 'font-size': 40, fill: '#10121a' })
  })

  // 09 · l'appel au 17, à la première minute.
  const appel = prop((g) => {
    panel(g, '#2f9f6a', '#0c1a14')
    const tel = svg('g', { transform: 'translate(0 0)' }, g)
    svg('rect', { x: -180, y: -280, width: 360, height: 560, rx: 44, fill: '#10121a', ...ink(6) }, tel)
    svg('rect', { x: -156, y: -240, width: 312, height: 470, rx: 16, fill: '#16302a' }, tel)
    txt(tel, '17', { x: 0, y: -90, 'font-size': 150, fill: '#fff' })
    mono(tel, 'POLICE SECOURS', { x: 0, y: -20, 'font-size': 28, fill: '#9fe0c0' })
    g.heure = mono(tel, '00:00', { x: 0, y: 50, 'font-size': 44, fill: '#4be08a' })
    g.ondes = [0, 1, 2].map((k) => svg('circle', { cx: 0, cy: 150, r: 40 + k * 30, fill: 'none', stroke: '#4be08a', 'stroke-width': 6, opacity: 0 }, tel))
    svg('circle', { cx: 0, cy: 150, r: 40, fill: '#2f9f6a', ...ink(5) }, tel)
  })

  // 10 · le gyrophare, et le sablier de l'attente.
  const attendre = prop((g) => {
    panel(g, '#5e9bf0', '#0e1626')
    const gy = svg('g', { transform: 'translate(-120 40)' }, g)
    g.halo = svg('circle', { cx: 0, cy: -60, r: 220, fill: '#4a8fe0', opacity: 0.3 }, gy)
    svg('rect', { x: -130, y: 80, width: 260, height: 70, rx: 14, fill: '#2b3448', ...ink(7) }, gy)
    g.dome = svg('path', { d: 'M -100 80 L -100 -40 C -100 -150 100 -150 100 -40 L 100 80 Z', fill: '#4a8fe0', ...ink(8) }, gy)
    svg('path', { d: 'M -60 -60 C -50 -100 -20 -110 0 -110', fill: 'none', stroke: '#fff', 'stroke-width': 12, 'stroke-linecap': 'round', opacity: 0.7 }, gy)
    const sab = svg('g', { transform: 'translate(190 20)' }, g)
    svg('rect', { x: -90, y: -210, width: 180, height: 26, rx: 10, fill: '#b07a52', ...ink(5) }, sab)
    svg('rect', { x: -90, y: 184, width: 180, height: 26, rx: 10, fill: '#b07a52', ...ink(5) }, sab)
    svg('path', { d: 'M -70 -184 L 70 -184 L 10 0 L 70 184 L -70 184 L -10 0 Z', fill: '#dcefff', opacity: 0.5, ...ink(6) }, sab)
    g.sableHaut = svg('path', { d: '', fill: '#ffd166' }, sab)
    g.sableBas = svg('path', { d: '', fill: '#ffd166' }, sab)
  })

  // 11 · l'horloge de 17 h à 20 h, et les clés que la mère cherche.
  const partir = prop((g) => {
    panel(g, '#ffd166', '#1a1408')
    g.h = horloge(g, -80, -30, 200)
    g.cles = svg('g', { transform: 'translate(200 170)', opacity: 0 }, g)
    trousseau(g.cles, 0, -40, 0.9, -20)
    svg('circle', { cx: 60, cy: -40, r: 50, fill: '#e5484d', ...ink(6) }, g.cles)
    txt(g.cles, '?', { x: 60, y: -12, 'font-size': 80, fill: '#fff' })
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
    for (const [s, top, bots, fill] of [[-1, '1 AN', ['AVEC SURSIS'], '#e5484d'], [1, '8 MOIS', ['JAMAIS MONTÉ', 'DANS LA VOITURE'], '#ffd166']]) {
      const b = svg('g', { transform: `translate(${s * 250} 0) rotate(${s * 4})` }, g)
      svg('rect', { x: -200, y: -190, width: 400, height: 380, rx: 26, fill: '#0b0f22', stroke: fill, 'stroke-width': 10 }, b)
      txt(b, top, { x: 0, y: 20, 'font-size': 100, fill })
      bots.forEach((l, k) => txt(b, l, { x: 0, y: 100 + k * 40, 'font-size': 30, fill: '#fff' }))
    }
    svg('path', { d: 'M -20 -210 L 30 -60 L -24 -40 L 26 210 L -10 60 L 36 40 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 7 }, g)
  })

  return { setHeure, procBg, avoBg, hotBg, hotFill, proc, avo, enfermee, siege, alcootest, courbe, video, appel, attendre, partir, barreaux, choc }
})

// ------------------------------------------------- 5 · la sortie : le vote, l'abonnement

const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, ME_BOX)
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
const T_ALC = Wd('01', 'sentait')
const T_VOIT = Wd('01', 'voiture')
const T_REFUS = Wd('01', 'refuse')
fs(tag('À LA CRÈCHE, 17 H', 'pill', { t0: 0, t1: T_ALC - 0.1, y: 250, rot: -2 }), 62)
fs(tag('LA MÈRE SENT L’ALCOOL', 'pill yellow', { t0: T_ALC - 0.06, t1: T_VOIT - 0.1, y: 250, rot: -2 }), 56)
fs(tag('ET ELLE REPART EN VOITURE', 'slam white', { t0: T_VOIT - 0.06, t1: T_REFUS - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 50)
fs(tag('L’AUXILIAIRE REFUSE DE RENDRE LE BÉBÉ', 'stamp', { t0: T_REFUS - 0.05, t1: SEC.creche.t1, y: 246, rot: -4, from: 2.6, dur: 0.2 }), 38)

// --- La preuve : la porte fermée à clé, puis le congélateur.
const T_CLES = Wd('02', 'cles')
const T_CONG = Wd('02', 'congelateur')
fs(tag('ELLE FERME LA CRÈCHE À CLÉ', 'pill', { t0: S('02') + 0.02, t1: T_CLES - 0.1, y: 250, rot: -2 }), 50)
fs(tag('LES CLÉS DE VOITURE DE LA MÈRE…', 'slam white', { t0: T_CLES - 0.06, t1: T_CONG - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 42)
fs(tag('DANS LE CONGÉLATEUR', 'stamp', { t0: T_CONG - 0.06, t1: SEC.congel.t1, y: 252, rot: -6, from: 2.8, dur: 0.2 }), 62)

// --- La fiche.
fs(tag('JUGÉE', 'stamp', { t0: Wd('03', 'jugee') - 0.05, t1: SEC.fiche.t1, x: 790, y: 516, rot: -12, from: 2.8, dur: 0.2 }), 96)

// --- Le duel.
fs(tag('3 HEURES ENFERMÉE', 'pill', { t0: S('04') + 0.05, t1: Wd('04', 'devant') - 0.1, y: 250, rot: -2 }), 62)
fs(tag('DEVANT LES AUTRES PARENTS', 'slam white', { t0: Wd('04', 'devant') - 0.06, t1: Wd('04', 'pour') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 50)
fs(tag('POUR SON PROPRE ENFANT', 'stamp', { t0: Wd('04', 'pour') - 0.06, t1: E('04') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 54)
fs(tag('SON PROPRE ENFANT ?', 'pill', { t0: S('05') + 0.05, t1: Wd('05', 'huit') - 0.1, y: 250, rot: -2 }), 60)
fs(tag('IL AVAIT 8 MOIS', 'slam white', { t0: Wd('05', 'huit') - 0.06, t1: Wd('05', 'siege') - 0.3, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 76)
fs(tag('PAS DE SIÈGE BÉBÉ', 'stamp', { t0: Wd('05', 'siege') - 0.3, t1: E('05') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 64)
fs(tag('L’ALCOOTEST DE LA POLICE', 'pill', { t0: S('06') + 0.05, t1: Wd('06', 'dessous') - 0.1, y: 250, rot: -2 }), 52)
fs(tag('SOUS LA LIMITE', 'slam white', { t0: Wd('06', 'dessous') - 0.06, t1: Wd('06', 'droit') - 0.2, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 76)
fs(tag('ELLE AVAIT LE DROIT DE CONDUIRE', 'stamp', { t0: Wd('06', 'droit') - 0.2, t1: E('06') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 42)
fs(tag('0,3… TROIS HEURES PLUS TARD', 'pill', { t0: S('07') + 0.05, t1: Wd('07', 'redescendre') - 0.1, y: 250, rot: -2 }), 46)
fs(tag('LE TEMPS DE REDESCENDRE', 'slam white', { t0: Wd('07', 'redescendre') - 0.06, t1: Wd('07', 'dix') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 52)
fs(tag('À L’ARRIVÉE, PERSONNE N’A MESURÉ', 'stamp', { t0: Wd('07', 'dix') - 0.06, t1: E('07') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 40)
fs(tag('LA MÈRE A PERDU SON TRAVAIL', 'pill', { t0: S('08') + 0.05, t1: Wd('08', 'filme') - 0.1, y: 250, rot: -2 }), 46)
fs(tag('UN PARENT A FILMÉ', 'slam white', { t0: Wd('08', 'filme') - 0.06, t1: Wd('08', 'patron') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 68)
fs(tag('SON PATRON A VU LA VIDÉO', 'stamp', { t0: Wd('08', 'patron') - 0.06, t1: E('08') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 50)
fs(tag('CE N’EST PAS ELLE QUI A FILMÉ', 'pill', { t0: S('09') + 0.05, t1: Wd('09', 'appele') - 0.1, y: 250, rot: -2 }), 44)
fs(tag('ELLE A APPELÉ LA POLICE', 'slam white', { t0: Wd('09', 'appele') - 0.06, t1: Wd('09', 'premiere') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 56)
fs(tag('DÈS LA PREMIÈRE MINUTE', 'pill yellow', { t0: Wd('09', 'premiere') - 0.06, t1: E('09') + 0.1, y: 250, rot: -2 }), 54)
fs(tag('LA POLICE ÉTAIT PRÉVENUE', 'pill', { t0: S('10') + 0.05, t1: Wd('10', 'attendre') - 0.1, y: 250, rot: -2 }), 52)
fs(tag('IL SUFFISAIT D’ATTENDRE', 'stamp', { t0: Wd('10', 'attendre') - 0.06, t1: E('10') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 54)
fs(tag('ATTENDRE ?', 'pill', { t0: S('11') + 0.05, t1: Wd('11', 'trois') - 0.1, y: 250, rot: -2 }), 66)
fs(tag('3 HEURES POUR VENIR', 'slam white', { t0: Wd('11', 'trois') - 0.06, t1: Wd('11', 'cherchait') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 64)
fs(tag('LA MÈRE CHERCHAIT SES CLÉS', 'stamp', { t0: Wd('11', 'cherchait') - 0.06, t1: E('11') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 48)
fs(tag('ENFERMÉE · SOUS LA LIMITE · LICENCIÉE', 'pill', { t0: S('12') + 0.05, t1: E('12') + 0.1, y: 250, rot: -2 }), 38)

// --- La sortie, en une seule fois.
fs(tag('TU ES LE JURÉ', 'big white', { t0: Wd('14', 'jure') - 0.15, y: 320, from: 1.4, dur: 0.5 }), 110)
tag('COUPABLE', 'vote red', { t0: Wd('14', 'coupable') - 0.1, y: 520, rot: -3 })
tag('NON COUPABLE', 'vote blue', { t0: Wd('14', 'coupable', 1) - 0.1, y: 706, rot: 3 })
tag('<span class="plus">+</span> ABONNE-TOI', 'subscribe', { t0: Wd('14', 'ecris') - 0.1, y: 1120 })
fs(tag('LE VERDICT DEMAIN · 20 H', 'pill yellow', { t0: Wd('14', 'commentaire') - 0.1, y: 1282 }), 52)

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

const T_FREEZE = T_CONG + 0.3
const IMPACTS = [
  [0.05, 8],
  [T_VOIT - 0.06, 12],
  [T_REFUS - 0.05, 16],
  [Wd('02', 'cle') - 0.05, 12],
  [T_FREEZE, 14],
  [Wd('03', 'jugee') - 0.05, 16],
  [Wd('04', 'pour') - 0.06, 12],
  [Wd('05', 'siege') - 0.3, 14],
  [Wd('06', 'droit') - 0.2, 12],
  [Wd('07', 'dix') - 0.06, 12],
  [Wd('08', 'patron') - 0.06, 14],
  [Wd('09', 'appele') - 0.06, 12],
  [Wd('10', 'attendre') - 0.06, 12],
  [Wd('11', 'cherchait') - 0.06, 14],
  [Wd('12', 'requiers') - 0.06, 14],
  [Wd('13', 'jamais') - 0.06, 16],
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

// Mélanie à droite, le bébé contre elle, qui regarde la mère derrière la
// vitre ; la mère qui tambourine. Partagé par les deux premières scènes, pour
// que le tableau reste le même.
function poseCreche(s, t) {
  s.melanie.update(t, {
    x: ME_X, y: ME_Y, scale: ME_S, brows: 'determined',
    look: [-0.6, 0.1], armR: [0.1, 0.5], armL: [0.12, 0.55],
    seed: 3.1, headTilt: -0.06, headNod: 0.03 + 0.02 * Math.sin(t * 1.4), breathe: 1.2,
  })
  place(s.petit, ME_X - 70 + 4 * Math.sin(t * 1.3), MEUBLE - 150 + 3 * Math.sin(t * 2.1), 0.95, -8 + 2 * Math.sin(t * 1.3))
  const bang = Math.max(0, Math.sin(t * 7)) ** 6
  s.D.mere.update(t, {
    x: 250 + 5 * bang, y: 1200, scale: 0.72, brows: 'angry', mouth: 0.35 + 0.4 * Math.abs(Math.sin(t * 4.3)),
    look: [0.6, 0], armR: [0.3 + 0.25 * bang, 0.9], armL: [0.15, 0.7], seed: 5.2, headTilt: 0.05,
  })
}

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  for (const s of scenes) s.g.setAttribute('display', t >= s.t0 && t < s.t1 ? 'inline' : 'none')
  const cur = scenes.find((s) => t >= s.t0 && t < s.t1) ?? scenes.at(-1)
  freeze.setAttribute('display', 'none')

  if (cur === CRECHE) {
    // Un seul plan tenu : la caméra part serrée sur la mère derrière la vitre,
    // sa voiture dehors, puis recule jusqu'à découvrir Mélanie et le bébé.
    const pull = prog(t, 0.3, 3.8, ease.io3)
    cam(CRECHE, t, {
      zoom: lerp(1.45, 1.04, pull),
      cx: lerp(280, 540, pull),
      cy: lerp(1000, 990, pull),
      push: 0.006,
      hand: 1.5,
      rot: lerp(-0.6, 0, pull),
    })
    poseCreche(CRECHE, t)
  }

  if (cur === CONGEL) {
    // La serrure, puis le congélateur ouvert, tenus plein cadre, la crèche en fond.
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.35
    const tt = frozen ? T_FREEZE : t
    cam(CONGEL, tt, { zoom: 1.04, cx: 540, cy: 990, push: 0.004, hand: 2 })
    const inn = Math.min(1, popS(tt, S('02') - 0.05, Infinity, 0.3))
    const out = prog(tt, E('02') - 0.3, 0.3, ease.in3)
    show(CONGEL.duo, inn > 0.01)
    if (inn > 0.01) place(CONGEL.duo, 540, lerp(2120, 880, inn) - 1100 * out + 8 * Math.sin(tt * 2.0), inn * 0.9, -1.5 + 1.2 * Math.sin(tt * 1.5))
    const k = prog(tt, Wd('02', 'ferme') - 0.05, 0.9, ease.io3)
    CONGEL.cle.setAttribute('transform', `translate(145 0) rotate(${(90 * k).toFixed(1)})`)
    CONGEL.fleche.setAttribute('opacity', (k > 0.05 ? 1 : 0).toString())
    const sw = prog(tt, T_CLES - 0.15, 0.3, ease.io3)
    CONGEL.porte.setAttribute('opacity', (1 - sw).toFixed(3))
    CONGEL.porte.setAttribute('transform', `translate(${(-200 * sw).toFixed(1)} 0) scale(${(1 - 0.2 * sw).toFixed(3)})`)
    CONGEL.frigo.setAttribute('opacity', sw.toFixed(3))
    CONGEL.frigo.setAttribute('transform', `translate(${(200 * (1 - sw)).toFixed(1)} 0)`)
    const drop = prog(tt, T_CONG - 0.2, 0.4, ease.back(2))
    CONGEL.tr.setAttribute('transform', `translate(74 ${lerp(-420, 60, drop).toFixed(1)}) rotate(-18) scale(1.25)`)
    CONGEL.tr.setAttribute('opacity', drop > 0.01 ? 1 : 0)
    CONGEL.cercle.setAttribute('opacity', Math.min(1, popS(tt, Wd('02', 'pots') - 0.1, Infinity, 0.25)).toFixed(3))
    poseCreche(CONGEL, tt)
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.melanie.update(t, { x: 0, y: -120, scale: 0.62, brows: 'sad', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['melanie', 'trente', 'auxiliaire', 'douze']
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
    const on = (t0) => (t > t0 - 0.1 ? 1 : 0)
    const pop1 = (t0) => Math.min(1, popS(t, t0 - 0.1, Infinity, 0.25)).toFixed(3)
    if (prop(TRIB.enfermee, id === '04', S('04') - 0.1, E('04') + 0.05, 540, 600, 0.68) > 0) {
      const u = prog(t, S('04') + 0.1, E('04') - S('04') - 0.5, ease.io3)
      TRIB.setHeure(TRIB.enfermee.h, 17 + 3 * u, 17)
      TRIB.enfermee.cadenas.setAttribute('opacity', pop1(Wd('04', 'enfermee')))
    }
    if (prop(TRIB.siege, id === '05', S('05') - 0.1, E('05') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.siege.croix.setAttribute('opacity', pop1(Wd('05', 'siege') - 0.2))
      TRIB.siege.biberon.setAttribute('opacity', pop1(Wd('05', 'huit')))
    }
    if (prop(TRIB.alcootest, id === '06', S('06') - 0.1, E('06') + 0.05, 540, 600, 0.68) > 0) {
      const u = prog(t, Wd('06', 'zero') - 0.1, 1.0, ease.out3)
      TRIB.alcootest.ecran.textContent = u > 0 ? `${(0.3 * u).toFixed(2).replace('.', ',')}` : '-,--'
      const h = 228 * 0.6 * u
      TRIB.alcootest.niveau.setAttribute('y', (228 - h).toFixed(1))
      TRIB.alcootest.niveau.setAttribute('height', h.toFixed(1))
    }
    if (prop(TRIB.courbe, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 600, 0.68) > 0) {
      const u = prog(t, S('07') + 0.1, 2.2, ease.io3)
      TRIB.courbe.ligne.setAttribute('stroke-dasharray', `${(u * 640).toFixed(0)} 2000`)
      TRIB.courbe.fin.setAttribute('opacity', u > 0.95 ? 1 : 0)
      TRIB.courbe.q.setAttribute('opacity', pop1(Wd('07', 'dix')))
    }
    if (prop(TRIB.video, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 600, 0.68) > 0) {
      const u = prog(t, Wd('08', 'filme') - 0.1, 2.0, ease.in3)
      TRIB.video.vues.textContent = `${Math.round(48000 * u).toLocaleString('fr-FR').replace(/ | /g, ' ')} VUES`
      TRIB.video.play.setAttribute('opacity', u > 0 ? 0 : 0.85)
      TRIB.video.lettre.setAttribute('opacity', pop1(Wd('08', 'patron')))
    }
    if (prop(TRIB.appel, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 600, 0.68) > 0) {
      const a = t >= Wd('09', 'appele') - 0.1
      const sec = a ? Math.floor((t - Wd('09', 'appele')) * 6) + 1 : 0
      TRIB.appel.heure.textContent = a ? `00:${String(Math.min(59, sec)).padStart(2, '0')}` : '17 H 01'
      TRIB.appel.ondes.forEach((c, k) => c.setAttribute('opacity', a ? (0.8 * (1 - ((t * 1.4 + k / 3) % 1))).toFixed(3) : 0))
    }
    if (prop(TRIB.attendre, id === '10', S('10') - 0.1, E('10') + 0.05, 540, 600, 0.68) > 0) {
      const blue = (t * 2.4) % 1 < 0.5
      TRIB.attendre.dome.setAttribute('fill', blue ? '#4a8fe0' : '#1d4ea8')
      TRIB.attendre.halo.setAttribute('opacity', blue ? 0.38 : 0.08)
      const u = prog(t, S('10'), E('10') - S('10'), (x) => x)
      const top = 170 * (1 - u)
      TRIB.attendre.sableHaut.setAttribute('d', `M ${-62 * top / 170} ${-top} L ${62 * top / 170} ${-top} L 8 -6 L -8 -6 Z`)
      const bot = 170 * u
      TRIB.attendre.sableBas.setAttribute('d', `M -62 176 L 62 176 L ${62 - 50 * (bot / 170)} ${176 - bot * 0.8} L ${-62 + 50 * (bot / 170)} ${176 - bot * 0.8} Z`)
    }
    if (prop(TRIB.partir, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 600, 0.68) > 0) {
      const u = prog(t, Wd('11', 'trois') - 0.1, 1.4, ease.io3)
      TRIB.setHeure(TRIB.partir.h, 17 + 3 * u, 17)
      TRIB.partir.cles.setAttribute('opacity', pop1(Wd('11', 'cherchait')))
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
  updateGrain(t, cur === CONGEL ? 14 : cur === CRECHE ? 12 : 13)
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
