/**
 * ============================================================================
 *  « Affaire Classée ? » — Le dépôt (≈ 71 s, 1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  Écrit pour être compris dès la première phrase : tout un hiver, une
 *  conductrice de bus a fait dormir une sans-abri dans son bus, au dépôt,
 *  chauffage allumé.
 *
 *  1. L'ouverture : l'intérieur du bus la nuit, la neige derrière les vitres.
 *     Un seul tableau, tenu : la caméra part serrée sur la banquette du fond
 *     où dort la vieille dame, puis recule et découvre Valérie debout dans
 *     l'allée. Cartons : TOUT UN HIVER → UNE CONDUCTRICE DE BUS → UNE
 *     SANS-ABRI DORT DANS SON BUS → AU DÉPÔT, CHAUFFAGE ALLUMÉ.
 *  2. La preuve : la feuille de service (« BUS VIDE ») contre le polaroid de
 *     la banquette, tampon « FAUX ».
 *  3. Sa fiche : VALÉRIE, 47 ans, conductrice depuis 19 ans, tampon rouge
 *     « JUGÉE », la peine encourue (trois ans).
 *  4. Le procès : un encart par réplique (la jauge et les 1 800 litres,
 *     l'abribus à −6°, le badge du gardien et ses trois semaines, la porte du
 *     chef, l'échappement, le détecteur, la carte vers le foyer, COMPLET,
 *     les barreaux, le choc des deux chiffres).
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
// L'intérieur du bus, la nuit : bleu sombre, vitres, neige dehors.
grad('murBus', [[0, '#26324f'], [1, '#18203a']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('solBus', [[0, '#4a4f5c'], [1, '#23262e']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('nuitFen', [[0, '#0b1830'], [1, '#1f3456']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('siege', [[0, '#3f63a8'], [1, '#27407a']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('couverture', [[0, '#c0603c'], [1, '#8a3b22']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('lampe', [[0, '#ffc46b', 0.55], [1, '#ffc46b', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('plafonnier', [[0, '#fff1c9', 0.35], [1, '#fff1c9', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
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

// ------------------------------- 1 · l'intérieur du bus, la nuit, au dépôt
//
// Un seul tableau, tenu. La caméra part serrée sur la banquette du fond, où
// dort la vieille dame, puis recule et découvre Valérie debout dans l'allée.
// Repères de `makePerson` : haut du crâne −336, bas du buste +340. Pour qu'un
// élément du décor recadre quelqu'un à la taille :
// y = (haut de l'élément) − 340 × échelle. Ici c'est le dossier du siège, au
// premier plan à droite, dessiné APRÈS elle.

const SIEGE = 1330 // le haut du dossier, au premier plan
const SOL = 1450

const VA_S = 0.9
const VA_X = 770
const VA_Y = SIEGE - 340 * VA_S

const VA = { robe: '#22355e', jabot: false, collar: '#bcd6f0', vneck: '#bcd6f0', hair: 'bob', hairColor: '#3a2418', female: true, skin: '#eec3a0', iris: '#3a2c1e' }
const VA_BOX = { robe: '#6b7280', jabot: false, collar: '#e5e7eb', hair: 'bob', hairColor: '#3a2418', female: true, skin: '#eec3a0', iris: '#3a2c1e' }

// La vieille dame qui dort, couchée, la tête sur son sac. Origine : sa tête.
function dormeuse(parent, x, y, s = 1) {
  const g = svg('g', { transform: `translate(${x} ${y}) scale(${s})` }, parent)
  const ink = { stroke: '#0a0e18', 'stroke-width': 7 }
  // Le sac qui sert d'oreiller.
  svg('rect', { x: -80, y: 10, width: 170, height: 70, rx: 30, fill: '#4a5a3a', ...ink }, g)
  // La couverture, en bosse, de l'épaule aux pieds.
  svg('path', { d: 'M 40 30 C 80 -60 260 -50 330 -10 C 390 20 430 10 460 40 L 470 80 L 30 80 Z', fill: 'url(#couverture)', ...ink }, g)
  svg('path', { d: 'M 90 0 C 160 -30 240 -20 300 10', fill: 'none', stroke: '#e9a27e', 'stroke-width': 10, 'stroke-linecap': 'round' }, g)
  // La tête, de profil, les cheveux gris, un bonnet.
  svg('ellipse', { cx: 0, cy: 0, rx: 62, ry: 54, fill: '#f0c9a8', ...ink }, g)
  svg('path', { d: 'M -60 -6 C -62 -70 50 -78 62 -16 C 30 -40 -24 -42 -60 -6 Z', fill: '#7a4a8a', ...ink }, g)
  svg('path', { d: 'M -58 0 C -64 30 -50 46 -36 50 C -46 30 -44 14 -40 4 Z', fill: '#c9c9cf' }, g)
  svg('path', { d: 'M 2 0 C 10 6 22 6 30 0', fill: 'none', stroke: '#2b1d12', 'stroke-width': 5, 'stroke-linecap': 'round' }, g)
  svg('circle', { cx: 18, cy: 22, r: 9, fill: '#f2a0a0', opacity: 0.6 }, g)
  return g
}

// Les murs, les vitres et la neige, le dépôt dehors, la banquette du fond.
function busFond(L) {
  svg('rect', { x: -900, y: -600, width: 3000, height: 2400, fill: 'url(#murBus)' }, L.far)
  svg('rect', { x: -900, y: SOL, width: 3000, height: 1200, fill: 'url(#solBus)' }, L.far)
  for (let k = 0; k < 14; k++) svg('circle', { cx: -200 + k * 110, cy: SOL + 60, r: 6, fill: '#d6b24a', opacity: 0.5 }, L.far)
  // Le plafond, le plafonnier allumé en veilleuse.
  svg('rect', { x: -900, y: -600, width: 3000, height: 830, fill: '#1a2236' }, L.far)
  svg('ellipse', { cx: 540, cy: 230, rx: 620, ry: 220, fill: 'url(#plafonnier)' }, L.far)
  svg('rect', { x: 240, y: 200, width: 600, height: 26, rx: 13, fill: '#fff1c9', stroke: '#0e1618', 'stroke-width': 6 }, L.far)
  // Les vitres : la nuit, les autres bus garés, la lampe du dépôt, la neige.
  const ink = { stroke: '#0e1618', 'stroke-width': 8 }
  const clip = svg('clipPath', { id: 'vitreClip' }, defs)
  const VITRES = [[-120, 300], [300, 300], [720, 300]]
  for (const [x] of VITRES) {
    svg('rect', { x: x - 14, y: 316, width: 388, height: 468, rx: 30, fill: '#2b2f38', ...ink }, L.far)
    svg('rect', { x, y: 330, width: 360, height: 440, rx: 22 }, clip)
  }
  const dehors = svg('g', { 'clip-path': 'url(#vitreClip)' }, L.far)
  svg('rect', { x: -200, y: 300, width: 1500, height: 500, fill: 'url(#nuitFen)' }, dehors)
  svg('ellipse', { cx: 520, cy: 470, rx: 260, ry: 200, fill: 'url(#lampe)' }, dehors)
  svg('rect', { x: 512, y: 380, width: 16, height: 400, fill: '#0d1424' }, dehors)
  svg('circle', { cx: 520, cy: 384, r: 18, fill: '#ffc46b' }, dehors)
  for (const [x, w] of [[-160, 420], [640, 520]]) {
    svg('rect', { x, y: 600, width: w, height: 200, rx: 26, fill: '#0f1830' }, dehors)
    for (let k = 0; k < 4; k++) svg('rect', { x: x + 30 + k * (w / 4.2), y: 630, width: w / 6, height: 60, rx: 8, fill: '#26365a' }, dehors)
  }
  svg('rect', { x: -200, y: 760, width: 1500, height: 40, fill: '#e8f1ff' }, dehors)
  const r = rng(77)
  const flocons = Array.from({ length: 56 }, () => ({ el: svg('circle', { r: 3 + r() * 5, fill: '#f2f7ff' }, dehors), x: -120 + r() * 1200, y: r(), sp: 0.08 + r() * 0.1, ph: r() * 6 }))
  // La barre de maintien et les poignées.
  svg('rect', { x: -900, y: 262, width: 3000, height: 18, rx: 9, fill: 'url(#metal)' }, L.far)
  for (let k = 0; k < 8; k++) svg('path', { d: `M ${-60 + k * 170} 280 L ${-60 + k * 170} 320`, stroke: '#9aa6ad', 'stroke-width': 8 }, L.far)
  for (let k = 0; k < 8; k++) svg('circle', { cx: -60 + k * 170, cy: 340, r: 22, fill: 'none', stroke: '#ffd166', 'stroke-width': 9 }, L.far)
  // La banquette du fond, et la vieille dame qui dort dessus.
  const ban = svg('g', {}, L.mid)
  svg('rect', { x: -120, y: 800, width: 640, height: 340, rx: 26, fill: 'url(#siege)', stroke: '#0e1618', 'stroke-width': 8 }, ban)
  svg('rect', { x: -120, y: 1120, width: 660, height: 90, rx: 20, fill: '#2f4f8e', stroke: '#0e1618', 'stroke-width': 8 }, ban)
  svg('rect', { x: -100, y: 1210, width: 620, height: 240, fill: '#141a2a' }, ban)
  for (let k = 0; k < 5; k++) svg('path', { d: `M ${-80 + k * 120} 830 L ${-80 + k * 120} 1100`, stroke: '#35589a', 'stroke-width': 6 }, ban)
  dormeuse(ban, 150, 1070, 1.05)
  // Le détecteur de gaz, accroché au-dessus de la banquette.
  const det = svg('g', { transform: 'translate(330 780)' }, L.mid)
  svg('circle', { cx: 0, cy: 0, r: 30, fill: '#eef3f6', stroke: '#0e1618', 'stroke-width': 6 }, det)
  const led = svg('circle', { cx: 0, cy: 0, r: 8, fill: '#4be08a' }, det)
  // La barre verticale, dans l'allée.
  svg('rect', { x: 548, y: 270, width: 22, height: 1200, rx: 11, fill: '#e8c34a', stroke: '#0e1618', 'stroke-width': 5 }, L.mid)
  return { flocons, led }
}

// Le dossier du siège, au premier plan à droite.
function siegeAvant(L) {
  const g = svg('g', {}, L.front)
  const ink = { stroke: '#0a0e18', 'stroke-width': 8 }
  svg('path', { d: `M 560 ${SIEGE + 40} C 560 ${SIEGE - 10} 600 ${SIEGE} 640 ${SIEGE} L 1200 ${SIEGE} L 1200 2200 L 560 2200 Z`, fill: 'url(#siege)', ...ink }, g)
  svg('rect', { x: 600, y: SIEGE - 22, width: 640, height: 34, rx: 17, fill: 'url(#metal)', ...ink }, g)
  for (let k = 0; k < 5; k++) svg('path', { d: `M ${640 + k * 110} ${SIEGE + 40} L ${640 + k * 110} 2200`, stroke: '#35589a', 'stroke-width': 6 }, g)
  return g
}

const BUS = scene('bus', (L) => {
  bg(L, '#18203a')
  const D = busFond(L)
  const valerie = makePerson(L.actor, VA)
  siegeAvant(L)
  return { D, valerie }
})

// -------------------- 2 · la preuve : la feuille de service, et la photo

const FEUILLE = scene('feuille', (L, sec, G) => {
  bg(L, '#18203a')
  const D = busFond(L)
  const valerie = makePerson(L.actor, VA)
  siegeAvant(L)
  const duo = svg('g', {}, G)
  const rg = svg('g', { transform: 'rotate(-1.5)' }, duo)
  // La feuille de service.
  const f = svg('g', { transform: 'translate(-150 -40) rotate(-2)' }, rg)
  svg('rect', { x: -330, y: -360, width: 660, height: 720, rx: 10, fill: 'url(#paper)', stroke: '#10121a', 'stroke-width': 9 }, f)
  svg('rect', { x: -330, y: -360, width: 660, height: 100, rx: 10, fill: '#22355e' }, f)
  txt(f, 'FEUILLE DE SERVICE', { x: 0, y: -292, 'font-size': 46, fill: '#fff' })
  mono(f, 'LIGNE 14 · BUS N° 207', { x: 0, y: -206, 'font-size': 28, fill: '#5b6372' })
  const rows = [['RENTRÉE AU DÉPÔT', '23 H 40'], ['KILOMÈTRES', '212'], ['CARBURANT', 'OK']]
  rows.forEach(([a, b], k) => {
    const y = -120 + k * 76
    mono(f, a, { x: -280, y, 'font-size': 26, fill: '#5b6372', 'text-anchor': 'start' })
    mono(f, b, { x: 280, y, 'font-size': 26, fill: '#10121a', 'text-anchor': 'end' })
    svg('path', { d: `M -280 ${y + 22} L 280 ${y + 22}`, stroke: '#d8d2c4', 'stroke-width': 3 }, f)
  })
  mono(f, 'ÉTAT DU BUS :', { x: -280, y: 130, 'font-size': 30, fill: '#10121a', 'text-anchor': 'start' })
  const vide = svg('g', { opacity: 0, transform: 'translate(0 250) rotate(-4)' }, f)
  txt(vide, 'BUS VIDE', { x: 0, y: 0, 'font-size': 104, fill: '#1f4e9c', 'font-style': 'italic' })
  svg('path', { d: 'M -230 30 C -100 50 100 44 240 22', fill: 'none', stroke: '#1f4e9c', 'stroke-width': 8, 'stroke-linecap': 'round' }, vide)
  // Le polaroid : la banquette du fond, cette même nuit.
  const pol = svg('g', { transform: 'translate(330 200) rotate(7) scale(0.85)', opacity: 0 }, rg)
  svg('rect', { x: -200, y: -230, width: 400, height: 470, rx: 8, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 8 }, pol)
  svg('rect', { x: -172, y: -202, width: 344, height: 330, fill: '#1a2236' }, pol)
  svg('rect', { x: -172, y: -60, width: 344, height: 120, fill: '#2f4f8e' }, pol)
  dormeuse(pol, -110, 20, 0.6)
  mono(pol, '23 H 52', { x: 0, y: 190, 'font-size': 32, fill: '#10121a' })
  // Le tampon.
  const tampon = svg('g', { opacity: 0, transform: 'translate(-40 410) rotate(-6)' }, rg)
  svg('rect', { x: -230, y: -80, width: 460, height: 160, rx: 14, fill: 'none', stroke: '#b3232b', 'stroke-width': 12 }, tampon)
  txt(tampon, 'FAUX', { x: 0, y: 40, 'font-size': 120, fill: '#b3232b' })
  return { D, valerie, duo, vide, pol, tampon }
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
  const valerie = makePerson(photo, VA_BOX)
  const rows = [
    ['VALÉRIE', 76, '#1d2a5c'],
    ['47 ANS', 56, '#1d2a5c'],
    ['CONDUCTRICE DE BUS', 48, '#1d2a5c'],
    ['19 ANS · 0 INCIDENT', 46, '#1d2a5c'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  // Le chef d'accusation et la peine encourue, au bas de la fiche.
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -374, y: 396, width: 748, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'VOL DE CARBURANT', { x: 0, y: 444, 'font-size': 34, fill: '#e5484d' })
  txt(charge, 'ELLE RISQUE 3 ANS', { x: 0, y: 500, 'font-size': 44, fill: '#10121a' })
  return { card, valerie, rows, charge }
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

  // 04 · la jauge qui descend, et les 1 800 litres.
  const gasoil = prop((g) => {
    panel(g, '#ffb36b', '#1a1408')
    const j = svg('g', { transform: 'translate(0 40)' }, g)
    svg('path', { d: 'M -220 0 A 220 220 0 0 1 220 0', fill: 'none', stroke: '#2a2418', 'stroke-width': 70 }, j)
    svg('path', { d: 'M -220 0 A 220 220 0 0 1 220 0', fill: 'none', stroke: '#ffd166', 'stroke-width': 14 }, j)
    txt(j, 'E', { x: -250, y: 60, 'font-size': 56, fill: '#e5484d' })
    txt(j, 'F', { x: 250, y: 60, 'font-size': 56, fill: '#2f9f6a' })
    g.aiguille = svg('path', { d: 'M 0 0 L 0 -190', stroke: '#e5484d', 'stroke-width': 14, 'stroke-linecap': 'round' }, j)
    svg('circle', { cx: 0, cy: 0, r: 28, fill: '#fbf8f0', ...ink(6) }, j)
    txt(g, 'GASOIL', { x: 0, y: -226, 'font-size': 40, fill: '#ffb36b' })
    g.litres = svg('g', { opacity: 0, transform: 'translate(0 190) rotate(-3)' }, g)
    svg('rect', { x: -250, y: -72, width: 500, height: 144, rx: 16, fill: '#fbf8f0', stroke: '#b3232b', 'stroke-width': 9 }, g.litres)
    g.litresTxt = txt(g.litres, '0 L', { x: 0, y: 34, 'font-size': 96, fill: '#b3232b' })
  })

  // 05 · l'abribus, la nuit, moins six.
  const abribus = prop((g) => {
    svg('rect', { x: -330, y: -300, width: 660, height: 600, rx: 18, fill: 'url(#nuitFen)', stroke: '#9fc2f0', 'stroke-width': 8 }, g)
    const r = rng(5)
    for (let k = 0; k < 40; k++) svg('circle', { cx: -300 + r() * 600, cy: -270 + r() * 540, r: 3 + r() * 5, fill: '#f2f7ff', opacity: 0.8 }, g)
    // L'abri : le toit, la vitre, le banc enneigé.
    svg('rect', { x: -290, y: -150, width: 400, height: 30, rx: 8, fill: '#9aa6ad', ...ink(6) }, g)
    svg('path', { d: 'M -292 -152 C -200 -176 0 -176 112 -152', fill: '#f2f7ff' }, g)
    svg('rect', { x: -270, y: -120, width: 360, height: 260, fill: '#bcd2ff', opacity: 0.18, stroke: '#9aa6ad', 'stroke-width': 6 }, g)
    svg('rect', { x: -240, y: 110, width: 300, height: 26, rx: 8, fill: '#5a4a3a', ...ink(6) }, g)
    svg('path', { d: 'M -242 106 C -180 84 -10 84 62 106', fill: '#f2f7ff' }, g)
    svg('rect', { x: -222, y: 136, width: 18, height: 90, fill: '#3a3a3a' }, g)
    svg('rect', { x: 30, y: 136, width: 18, height: 90, fill: '#3a3a3a' }, g)
    svg('rect', { x: -330, y: 226, width: 660, height: 74, fill: '#e8f1ff' }, g)
    // Le panneau ARRÊT.
    svg('rect', { x: -10, y: -250, width: 16, height: 100, fill: '#9aa6ad' }, g)
    svg('rect', { x: -110, y: -290, width: 220, height: 64, rx: 12, fill: '#2f7bd8', ...ink(5) }, g)
    txt(g, 'ARRÊT', { x: 0, y: -244, 'font-size': 40, fill: '#fff' })
    // Le thermomètre de rue.
    g.th = svg('g', { transform: 'translate(220 -20)', opacity: 0 }, g)
    svg('rect', { x: -50, y: -230, width: 100, height: 420, rx: 50, fill: '#eef3f6', ...ink(7) }, g.th)
    svg('rect', { x: -14, y: 60, width: 28, height: 90, rx: 12, fill: '#4a8fe0' }, g.th)
    svg('circle', { cx: 0, cy: 150, r: 34, fill: '#4a8fe0', ...ink(6) }, g.th)
    txt(g.th, '-6°', { x: 0, y: -150, 'font-size': 50, fill: '#1d4ea8' })
  })

  // 06 · le badge du gardien de nuit, et ses trois semaines sans salaire.
  const gardien = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    const b = svg('g', { transform: 'translate(0 -150) rotate(-3)' }, g)
    svg('rect', { x: -250, y: -110, width: 500, height: 220, rx: 18, fill: '#fbf8f0', ...ink(7) }, b)
    svg('rect', { x: -250, y: -110, width: 500, height: 50, rx: 18, fill: '#22355e' }, b)
    mono(b, 'DÉPÔT DE BUS · NUIT', { x: 0, y: -76, 'font-size': 24, fill: '#fff' })
    svg('rect', { x: -224, y: -40, width: 130, height: 130, rx: 10, fill: '#c9d6e8' }, b)
    svg('circle', { cx: -159, cy: 40, r: 40, fill: '#e2b48e', ...ink(4) }, b)
    svg('path', { d: 'M -205 20 C -200 -20 -118 -20 -113 20 L -100 26 L -218 26 Z', fill: '#22355e' }, b)
    txt(b, 'M. TESSIER', { x: 70, y: 20, 'font-size': 46, fill: '#10121a' })
    mono(b, 'GARDIEN', { x: 70, y: 66, 'font-size': 26, fill: '#5b6372' })
    g.jours = []
    for (let k = 0; k < 21; k++) {
      const x = -255 + (k % 7) * 85
      const y = 30 + Math.floor(k / 7) * 80
      const c = svg('g', { transform: `translate(${x} ${y})` }, g)
      svg('rect', { x: -32, y: -30, width: 64, height: 60, rx: 8, fill: '#2a2430', stroke: '#4a4250', 'stroke-width': 4 }, c)
      const x2 = svg('path', { d: 'M -22 -20 L 22 20 M 22 -20 L -22 20', stroke: '#e5484d', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0 }, c)
      g.jours.push(x2)
    }
  })

  // 07 · la porte du chef, et l'horloge du lendemain matin.
  const aveu = prop((g) => {
    panel(g, '#ffd166', '#1a1408')
    svg('rect', { x: -230, y: -250, width: 280, height: 500, rx: 10, fill: '#8a5a36', ...ink(8) }, g)
    svg('rect', { x: -200, y: -220, width: 220, height: 200, rx: 6, fill: '#6f4528' }, g)
    svg('circle', { cx: 20, cy: 40, r: 16, fill: '#ffd166', ...ink(4) }, g)
    svg('rect', { x: -214, y: -130, width: 248, height: 74, rx: 8, fill: '#fbf8f0', ...ink(5) }, g)
    txt(g, 'CHEF DE DÉPÔT', { x: -90, y: -80, 'font-size': 32, fill: '#10121a' })
    g.horloge = svg('g', { transform: 'translate(180 -60)', opacity: 0 }, g)
    svg('circle', { cx: 0, cy: 0, r: 120, fill: '#fbf8f0', ...ink(8) }, g.horloge)
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2
      svg('path', { d: `M ${96 * Math.sin(a)} ${-96 * Math.cos(a)} L ${108 * Math.sin(a)} ${-108 * Math.cos(a)}`, stroke: '#10121a', 'stroke-width': 6 }, g.horloge)
    }
    svg('path', { d: `M 0 0 L ${-60 * Math.sin(Math.PI / 6)} ${60 * Math.cos(Math.PI / 6)}`, stroke: '#10121a', 'stroke-width': 12, 'stroke-linecap': 'round' }, g.horloge)
    svg('path', { d: 'M 0 0 L 0 -90', stroke: '#10121a', 'stroke-width': 8, 'stroke-linecap': 'round' }, g.horloge)
    txt(g.horloge, '7 H', { x: 0, y: 190, 'font-size': 60, fill: '#ffd166' })
  })

  // 08 · le bus, portes fermées, et l'échappement qui monte.
  const portes = prop((g) => {
    panel(g, '#e5484d', '#14101a')
    const bus = svg('g', { transform: 'translate(0 60)' }, g)
    svg('rect', { x: -290, y: -150, width: 580, height: 240, rx: 30, fill: '#2f7bd8', ...ink(8) }, bus)
    for (let k = 0; k < 4; k++) svg('rect', { x: -260 + k * 120, y: -124, width: 96, height: 90, rx: 10, fill: '#1a2236' }, bus)
    svg('rect', { x: 220, y: -124, width: 50, height: 190, rx: 6, fill: '#1a2236', ...ink(5) }, bus)
    svg('path', { d: 'M 245 -124 L 245 66', stroke: '#9aa6ad', 'stroke-width': 6 }, bus)
    for (const x of [-180, 170]) svg('circle', { cx: x, cy: 96, r: 44, fill: '#1c1f26', ...ink(6) }, bus)
    svg('rect', { x: -320, y: 50, width: 40, height: 18, rx: 6, fill: '#6b778d' }, bus)
    g.fumee = Array.from({ length: 7 }, (_, k) => svg('circle', { cx: 0, cy: 0, r: 30 + k * 8, fill: '#8a8f9c', opacity: 0 }, g))
    g.danger = svg('g', { opacity: 0, transform: 'translate(150 -190)' }, g)
    svg('path', { d: 'M 0 -100 L 100 80 L -100 80 Z', fill: '#ffd166', stroke: '#10121a', 'stroke-width': 9, 'stroke-linejoin': 'round' }, g.danger)
    txt(g.danger, '!', { x: 0, y: 62, 'font-size': 130, fill: '#10121a' })
  })

  // 09 · le détecteur de gaz, payé de sa poche : zéro alarme.
  const detecteur = prop((g) => {
    panel(g, '#2f9f6a', '#0c1a14')
    const d = svg('g', { transform: 'translate(0 -70)' }, g)
    svg('circle', { cx: 0, cy: 0, r: 170, fill: '#eef3f6', ...ink(9) }, d)
    svg('circle', { cx: 0, cy: 0, r: 120, fill: 'none', stroke: '#c7d3dc', 'stroke-width': 6 }, d)
    for (let k = -2; k <= 2; k++) svg('rect', { x: -70, y: -14 + k * 26, width: 140, height: 10, rx: 5, fill: '#c7d3dc' }, d)
    g.led = svg('circle', { cx: 0, cy: 110, r: 22, fill: '#4be08a', ...ink(4) }, d)
    g.zero = svg('g', { opacity: 0, transform: 'translate(0 200) rotate(-3)' }, g)
    svg('rect', { x: -230, y: -64, width: 460, height: 128, rx: 16, fill: '#fbf8f0', stroke: '#2f9f6a', 'stroke-width': 9 }, g.zero)
    txt(g.zero, 'ALARMES : 0', { x: 0, y: 26, 'font-size': 66, fill: '#1d5a3c' })
  })

  // 10 · la carte : le dépôt, le foyer, quatre kilomètres.
  const carte = prop((g) => {
    svg('rect', { x: -330, y: -300, width: 660, height: 600, rx: 18, fill: '#e9e3d2', stroke: '#5e9bf0', 'stroke-width': 8 }, g)
    for (const d of ['M -330 -120 L 330 -160', 'M -330 120 L 330 60', 'M -120 -300 L -60 300', 'M 140 -300 L 200 300']) svg('path', { d, stroke: '#fbf8f0', 'stroke-width': 30 }, g)
    g.route = svg('path', { d: 'M -230 210 C -150 100 -120 -40 20 -60 C 140 -80 160 -160 220 -200', fill: 'none', stroke: '#e5484d', 'stroke-width': 14, 'stroke-linecap': 'round', 'stroke-dasharray': '0 2000' }, g)
    const bus = svg('g', { transform: 'translate(-230 210)' }, g)
    svg('rect', { x: -56, y: -34, width: 112, height: 68, rx: 14, fill: '#2f7bd8', ...ink(6) }, bus)
    svg('rect', { x: -40, y: -22, width: 80, height: 24, rx: 6, fill: '#1a2236' }, bus)
    const pin = svg('g', { transform: 'translate(220 -200)' }, g)
    svg('path', { d: 'M 0 40 C -50 -10 -50 -80 0 -80 C 50 -80 50 -10 0 40 Z', fill: '#2f9f6a', ...ink(6) }, pin)
    svg('circle', { cx: 0, cy: -46, r: 16, fill: '#fbf8f0' }, pin)
    g.km = svg('g', { opacity: 0, transform: 'translate(60 120) rotate(-4)' }, g)
    svg('rect', { x: -130, y: -56, width: 260, height: 112, rx: 14, fill: '#10121a' }, g.km)
    txt(g.km, '4 KM', { x: 0, y: 26, 'font-size': 74, fill: '#ffd166' })
  })

  // 11 · la porte du foyer, et le panneau COMPLET.
  const complet = prop((g) => {
    svg('rect', { x: -330, y: -300, width: 660, height: 600, rx: 18, fill: 'url(#nuitFen)', stroke: '#9fc2f0', 'stroke-width': 8 }, g)
    svg('path', { d: 'M 230 -200 A 50 50 0 1 0 230 -110 A 38 38 0 1 1 230 -200 Z', fill: '#ffd166' }, g)
    svg('rect', { x: -220, y: -230, width: 380, height: 480, fill: '#3a4a6a', ...ink(8) }, g)
    svg('rect', { x: -200, y: -210, width: 340, height: 70, rx: 8, fill: '#fbf8f0', ...ink(5) }, g)
    txt(g, 'FOYER', { x: -30, y: -160, 'font-size': 50, fill: '#1d2a5c' })
    svg('rect', { x: -170, y: -110, width: 280, height: 360, fill: '#ffe2a8', opacity: 0.35, ...ink(6) }, g)
    svg('path', { d: 'M -30 -110 L -30 250', stroke: '#0a0e18', 'stroke-width': 6 }, g)
    g.panneau = svg('g', { opacity: 0, transform: 'translate(-30 60) rotate(-6)' }, g)
    svg('rect', { x: -230, y: -66, width: 460, height: 132, rx: 14, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 9 }, g.panneau)
    txt(g.panneau, 'COMPLET', { x: 0, y: 28, 'font-size': 84, fill: '#fff' })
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
    for (const [s, top, bot, fill, ts] of [[-1, '8 MOIS', 'AVEC SURSIS', '#e5484d', 100], [1, '71 ANS', 'PAS MORTE DE FROID', '#ffd166', 100]]) {
      const b = svg('g', { transform: `translate(${s * 250} 0) rotate(${s * 4})` }, g)
      svg('rect', { x: -200, y: -190, width: 400, height: 380, rx: 26, fill: '#0b0f22', stroke: fill, 'stroke-width': 10 }, b)
      txt(b, top, { x: 0, y: 30, 'font-size': ts, fill })
      txt(b, bot, { x: 0, y: 120, 'font-size': 30, fill: '#fff' })
    }
    svg('path', { d: 'M -20 -210 L 30 -60 L -24 -40 L 26 210 L -10 60 L 36 40 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 7 }, g)
  })

  return { procBg, avoBg, hotBg, hotFill, proc, avo, gasoil, abribus, gardien, aveu, portes, detecteur, carte, complet, barreaux, choc }
})

// ------------------------------------------------- 5 · la sortie : le vote, l'abonnement

const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, VA_BOX)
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
const T_COND = Wd('01', 'conductrice')
const T_SANS = Wd('01', 'sans')
const T_DEPOT = Wd('01', 'depot')
fs(tag('TOUT UN HIVER', 'pill', { t0: 0, t1: T_COND - 0.1, y: 250, rot: -2 }), 62)
fs(tag('UNE CONDUCTRICE DE BUS', 'pill yellow', { t0: T_COND - 0.06, t1: T_SANS - 0.1, y: 250, rot: -2 }), 54)
fs(tag('UNE SANS-ABRI DORT DANS SON BUS', 'slam white', { t0: T_SANS - 0.06, t1: T_DEPOT - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 44)
fs(tag('AU DÉPÔT, CHAUFFAGE ALLUMÉ', 'stamp', { t0: T_DEPOT - 0.05, t1: SEC.bus.t1, y: 246, rot: -5, from: 2.6, dur: 0.2 }), 54)

// --- La preuve : la feuille de service contre la photo.
const T_VIDE = Wd('02', 'bus')
const T_FOND = Wd('02', 'fond')
const T_SOIX = Wd('02', 'soixante')
fs(tag('SUR SA FEUILLE, ELLE ÉCRIVAIT…', 'pill', { t0: S('02') + 0.02, t1: T_FOND - 0.1, y: 250, rot: -2 }), 46)
fs(tag('AU FOND, SOUS UNE COUVERTURE', 'slam white', { t0: T_FOND - 0.06, t1: T_SOIX - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 42)
fs(tag('UNE FEMME DE 71 ANS', 'stamp', { t0: T_SOIX - 0.06, t1: SEC.feuille.t1, y: 252, rot: -6, from: 2.8, dur: 0.2 }), 62)

// --- La fiche.
fs(tag('JUGÉE', 'stamp', { t0: Wd('03', 'jugee') - 0.05, t1: SEC.fiche.t1, x: 790, y: 516, rot: -12, from: 2.8, dur: 0.2 }), 96)

// --- Le duel.
fs(tag('90 NUITS, MOTEUR ALLUMÉ', 'pill', { t0: S('04') + 0.05, t1: Wd('04', 'payes') - 0.1, y: 250, rot: -2 }), 52)
fs(tag('PAYÉS PAR LA VILLE', 'stamp', { t0: Wd('04', 'payes') - 0.06, t1: E('04') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 62)
fs(tag('PAYÉS PAR LA VILLE ?', 'pill', { t0: S('05') + 0.05, t1: Wd('05', 'moins') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('IL A FAIT -6 °C', 'slam white', { t0: Wd('05', 'moins') - 0.06, t1: Wd('05', 'perrin') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 76)
fs(tag('MME PERRIN DORMAIT SUR CE BANC', 'pill yellow', { t0: Wd('05', 'perrin') - 0.06, t1: E('05') + 0.1, y: 250, rot: -2 }), 44)
fs(tag('LE GASOIL A DISPARU', 'pill', { t0: S('06') + 0.05, t1: Wd('06', 'accuse') - 0.1, y: 250, rot: -2 }), 56)
fs(tag('ON A ACCUSÉ LE GARDIEN', 'slam white', { t0: Wd('06', 'accuse') - 0.06, t1: Wd('06', 'trois') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 60)
fs(tag('3 SEMAINES SANS SALAIRE', 'stamp', { t0: Wd('06', 'trois') - 0.06, t1: E('06') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 56)
fs(tag('QUAND ELLE L’A APPRIS', 'pill', { t0: S('07') + 0.05, t1: Wd('07', 'avouer') - 0.1, y: 250, rot: -2 }), 56)
fs(tag('ELLE A TOUT AVOUÉ', 'slam white', { t0: Wd('07', 'avouer') - 0.06, t1: Wd('07', 'lendemain') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 70)
fs(tag('DÈS LE LENDEMAIN MATIN', 'pill yellow', { t0: Wd('07', 'lendemain') - 0.06, t1: E('07') + 0.1, y: 250, rot: -2 }), 54)
fs(tag('MOTEUR ALLUMÉ, PORTES FERMÉES', 'pill', { t0: S('08') + 0.05, t1: Wd('08', 'fuite') - 0.1, y: 250, rot: -2 }), 46)
fs(tag('UNE FUITE D’ÉCHAPPEMENT', 'slam white', { t0: Wd('08', 'fuite') - 0.06, t1: Wd('08', 'reveillait') - 0.3, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 58)
fs(tag('ELLE NE SE RÉVEILLAIT PAS', 'stamp', { t0: Wd('08', 'reveillait') - 0.3, t1: E('08') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 54)
fs(tag('UN DÉTECTEUR DE GAZ', 'pill', { t0: S('09') + 0.05, t1: Wd('09', 'propre') - 0.1, y: 250, rot: -2 }), 56)
fs(tag('PAYÉ DE SA POCHE', 'slam white', { t0: Wd('09', 'propre') - 0.06, t1: Wd('09', 'jamais') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 72)
fs(tag('IL N’A JAMAIS SONNÉ', 'stamp', { t0: Wd('09', 'jamais') - 0.1, t1: E('09') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 62)
fs(tag('UN FOYER, RUE PASTEUR', 'pill', { t0: S('10') + 0.05, t1: Wd('10', 'conduire') - 0.1, y: 250, rot: -2 }), 56)
fs(tag('ELLE POUVAIT L’Y CONDUIRE', 'slam white', { t0: Wd('10', 'conduire') - 0.06, t1: Wd('10', 'prefere') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 56)
fs(tag('ELLE A PRÉFÉRÉ VOLER', 'stamp', { t0: Wd('10', 'prefere') - 0.06, t1: E('10') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 60)
fs(tag('LE FOYER ?', 'pill', { t0: S('11') + 0.05, t1: Wd('11', 'ensemble') - 0.1, y: 250, rot: -2 }), 62)
fs(tag('ELLES Y SONT ALLÉES ENSEMBLE', 'slam white', { t0: Wd('11', 'ensemble') - 0.06, t1: Wd('11', 'tout') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 48)
fs(tag('TOUT L’HIVER', 'pill yellow', { t0: Wd('11', 'tout') - 0.06, t1: E('11') + 0.1, y: 250, rot: -2 }), 64)
fs(tag('1 800 LITRES · UN INNOCENT PUNI', 'pill', { t0: S('12') + 0.05, t1: E('12') + 0.1, y: 250, rot: -2 }), 42)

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

const T_FREEZE = T_VIDE + 0.3
const IMPACTS = [
  [0.05, 8],
  [T_SANS - 0.06, 14],
  [T_DEPOT - 0.05, 16],
  [T_FREEZE, 12],
  [T_SOIX + 0.4, 16],
  [Wd('03', 'jugee') - 0.05, 16],
  [Wd('04', 'payes') - 0.06, 12],
  [Wd('05', 'moins') - 0.06, 12],
  [Wd('06', 'trois') - 0.06, 14],
  [Wd('07', 'avouer') - 0.06, 12],
  [Wd('08', 'reveillait') - 0.3, 14],
  [Wd('09', 'jamais') - 0.1, 12],
  [Wd('10', 'prefere') - 0.06, 12],
  [Wd('11', 'complet') - 0.06, 14],
  [Wd('12', 'requiers') - 0.06, 14],
  [Wd('13', 'femme') - 0.06, 16],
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

// Valérie debout dans l'allée, qui regarde la banquette ; la neige ; la
// lumière du détecteur. Partagé par les deux premières scènes, pour que le
// tableau reste le même.
function poseValerie(s, t) {
  s.valerie.update(t, {
    x: VA_X, y: VA_Y, scale: VA_S, brows: 'sad',
    look: [-0.55, 0.3], armR: [0.1, 0.55], armL: [0.12, 0.6],
    seed: 3.1, headTilt: 0.08, headNod: 0.04 + 0.02 * Math.sin(t * 1.4), breathe: 1.2,
  })
  s.D.flocons.forEach((o) => {
    const u = (o.y + t * o.sp) % 1
    place(o.el, o.x + 18 * Math.sin(t * 0.9 + o.ph), lerp(300, 800, u), 1)
  })
  s.D.led.setAttribute('opacity', (t * 1.2) % 1 < 0.5 ? 1 : 0.35)
}

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  for (const s of scenes) s.g.setAttribute('display', t >= s.t0 && t < s.t1 ? 'inline' : 'none')
  const cur = scenes.find((s) => t >= s.t0 && t < s.t1) ?? scenes.at(-1)
  freeze.setAttribute('display', 'none')

  if (cur === BUS) {
    // Un seul plan tenu : la caméra part serrée sur la banquette du fond, où
    // dort la vieille dame, puis recule jusqu'à découvrir Valérie dans l'allée.
    const pull = prog(t, 0.3, 3.8, ease.io3)
    cam(BUS, t, {
      zoom: lerp(1.5, 1.05, pull),
      cx: lerp(330, 540, pull),
      cy: lerp(1060, 1000, pull),
      push: 0.006,
      hand: 1.5,
      rot: lerp(0.6, 0, pull),
    })
    poseValerie(BUS, t)
  }

  if (cur === FEUILLE) {
    // La feuille et la photo, tenues plein cadre, le bus en fond.
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.35
    const tt = frozen ? T_FREEZE : t
    cam(FEUILLE, tt, { zoom: 1.05, cx: 540, cy: 1000, push: 0.004, hand: 2 })
    const inn = Math.min(1, popS(tt, S('02') - 0.05, Infinity, 0.3))
    const out = prog(tt, E('02') - 0.3, 0.3, ease.in3)
    show(FEUILLE.duo, inn > 0.01)
    if (inn > 0.01) place(FEUILLE.duo, 540, lerp(2120, 860, inn) - 1100 * out + 8 * Math.sin(tt * 2.0), inn * 0.84, -1.5 + 1.2 * Math.sin(tt * 1.5))
    const v = Math.min(1, popS(tt, T_VIDE - 0.05, Infinity, 0.22))
    FEUILLE.vide.setAttribute('opacity', v.toFixed(3))
    FEUILLE.vide.setAttribute('transform', `translate(0 250) rotate(-4) scale(${(0.6 + 0.4 * v).toFixed(3)})`)
    FEUILLE.pol.setAttribute('opacity', Math.min(1, popS(tt, T_FOND - 0.1, Infinity, 0.25)).toFixed(3))
    const pa = Math.min(1, popS(tt, T_SOIX + 0.4, Infinity, 0.24))
    FEUILLE.tampon.setAttribute('opacity', pa.toFixed(3))
    FEUILLE.tampon.setAttribute('transform', `translate(-40 410) rotate(-6) scale(${(0.7 + 0.3 * pa).toFixed(3)})`)
    poseValerie(FEUILLE, tt)
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.valerie.update(t, { x: 0, y: -120, scale: 0.62, brows: 'sad', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['valerie', 'quarante', 'conductrice', 'dix']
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
    if (prop(TRIB.gasoil, id === '04', S('04') - 0.1, E('04') + 0.05, 540, 600, 0.68) > 0) {
      const u = prog(t, S('04') + 0.1, E('04') - S('04') - 0.6, ease.io3)
      TRIB.gasoil.aiguille.setAttribute('transform', `rotate(${lerp(80, -78, u).toFixed(1)})`)
      const l = prog(t, Wd('04', 'mille') - 0.1, 1.0, ease.out3)
      TRIB.gasoil.litres.setAttribute('opacity', l > 0 ? 1 : 0)
      TRIB.gasoil.litresTxt.textContent = `${(Math.round(1800 * l / 10) * 10).toLocaleString('fr-FR').replace(/ | /g, ' ')} L`
    }
    if (prop(TRIB.abribus, id === '05', S('05') - 0.1, E('05') + 0.05, 540, 590, 0.68) > 0) {
      TRIB.abribus.th.setAttribute('opacity', pop1(Wd('05', 'moins')))
    }
    if (prop(TRIB.gardien, id === '06', S('06') - 0.1, E('06') + 0.05, 540, 600, 0.68) > 0) {
      const u = prog(t, Wd('06', 'trois') - 0.1, 1.2, ease.out3)
      TRIB.gardien.jours.forEach((x, k) => x.setAttribute('opacity', clamp(u * 22 - k).toFixed(3)))
    }
    if (prop(TRIB.aveu, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 590, 0.68) > 0) {
      TRIB.aveu.horloge.setAttribute('opacity', pop1(Wd('07', 'lendemain')))
    }
    if (prop(TRIB.portes, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 590, 0.68) > 0) {
      const f0 = Wd('08', 'fuite') - 0.1
      TRIB.portes.fumee.forEach((c, k) => {
        const u = clamp((t - f0 - k * 0.18) / 1.6)
        c.setAttribute('opacity', (u > 0 ? 0.75 * (1 - 0.4 * u) : 0).toFixed(3))
        c.setAttribute('cx', (-260 + 40 * k + 30 * u).toFixed(1))
        c.setAttribute('cy', (110 - 260 * u - 20 * k).toFixed(1))
      })
      TRIB.portes.danger.setAttribute('opacity', pop1(Wd('08', 'reveillait') - 0.2))
    }
    if (prop(TRIB.detecteur, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 600, 0.68) > 0) {
      TRIB.detecteur.led.setAttribute('opacity', (t * 1.5) % 1 < 0.55 ? 1 : 0.3)
      TRIB.detecteur.zero.setAttribute('opacity', pop1(Wd('09', 'jamais')))
    }
    if (prop(TRIB.carte, id === '10', S('10') - 0.1, E('10') + 0.05, 540, 590, 0.68) > 0) {
      const u = prog(t, S('10') + 0.2, 1.4, ease.io3)
      TRIB.carte.route.setAttribute('stroke-dasharray', `${(u * 700).toFixed(0)} 2000`)
      TRIB.carte.km.setAttribute('opacity', pop1(Wd('10', 'quatre')))
    }
    if (prop(TRIB.complet, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 590, 0.68) > 0) {
      TRIB.complet.panneau.setAttribute('opacity', pop1(Wd('11', 'complet')))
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
  updateGrain(t, cur === FEUILLE ? 14 : cur === BUS ? 15 : 13)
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
