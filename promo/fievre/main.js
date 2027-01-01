/**
 * ============================================================================
 *  « Affaire Classée ? » — La fièvre (≈ 75 s, 1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  Écrit pour être compris dès la première phrase : un sans-abri guéri, moins
 *  huit dehors, une aide-soignante qui écrit une fausse fièvre pour le garder.
 *
 *  1. L'ouverture : une chambre d'hôpital la nuit, la neige à la fenêtre. Un
 *     seul tableau, tenu : la caméra part serrée sur la fiche accrochée au
 *     pied du lit (39°), puis recule et découvre Chantal qui écrit, et
 *     l'homme qui dort. Cartons : UN SANS-ABRI GUÉRI → DEHORS : -8 °C →
 *     UNE AIDE-SOIGNANTE → ELLE A MENTI SUR SA FIÈVRE.
 *  2. La preuve : la fiche de température (39 tous les jours) contre le
 *     thermomètre (37,0), tampon « FAUX ».
 *  3. Sa fiche : CHANTAL, 52 ans, aide-soignante depuis 26 ans, tampon rouge
 *     « JUGÉE », la peine encourue (trois ans).
 *  4. Le procès : un encart par réplique (les neuf faux 39, le thermomètre
 *     dehors, le brancard de Mme Ferreira, les quarante lits fermés, le 115
 *     jamais appelé, puis appelé vingt-trois fois, les antibiotiques, les trois
 *     morts de froid et le foyer, les barreaux, le choc des deux chiffres).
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
// La chambre d'hôpital, la nuit : murs vert pâle, veilleuse, neige à la fenêtre.
grad('murHosto', [[0, '#3c5a5c'], [1, '#26393c']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('solHosto', [[0, '#5d6b70'], [1, '#2c3438']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('nuitFen', [[0, '#0b1830'], [1, '#1f3456']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('drap', [[0, '#eef3f6'], [1, '#c7d3dc']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('couverture', [[0, '#7fa6c9'], [1, '#4f7aa3']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('veilleuse', [[0, '#ffe2a8', 0.5], [1, '#ffe2a8', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('metal', [[0, '#8e9bb2'], [0.5, '#dde4ef'], [1, '#6b778d']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('paper', [[0, '#fbf8f0'], [1, '#e7e2d6']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('froid', [[0, '#cfe6ff'], [1, '#6f9fd8']], { x1: 0, y1: 0, x2: 0, y2: 1 })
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

// ------------------------------- 1 · la chambre d'hôpital, la nuit, moins huit dehors
//
// Un seul tableau, tenu. La caméra part serrée sur la fiche accrochée au pied
// du lit, puis recule et découvre Chantal qui écrit, et l'homme qui dort.
// Repères de `makePerson` : haut du crâne −336, bas du buste +340. Pour qu'un
// élément du décor recadre quelqu'un à la taille :
// y = (haut de l'élément) − 340 × échelle. Ici c'est le lit, au premier plan,
// dessiné APRÈS elle.

const LIT = 1300 // le haut de la couverture, au premier plan
const SOL = 1420

const CH_S = 0.9
const CH_X = 780
const CH_Y = LIT - 340 * CH_S

const CH = { robe: '#dbe9e4', jabot: false, collar: '#8fc4b4', vneck: '#8fc4b4', hair: 'bun', hairColor: '#6b4a32', female: true, skin: '#efc9a8', iris: '#3a2c1e' }
const CH_BOX = { robe: '#6b7280', jabot: false, collar: '#e5e7eb', hair: 'bun', hairColor: '#6b4a32', female: true, skin: '#efc9a8', iris: '#3a2c1e' }

// Le mur, la fenêtre et la neige, le moniteur.
function chambreFond(L) {
  svg('rect', { x: -900, y: -600, width: 3000, height: 2400, fill: 'url(#murHosto)' }, L.far)
  svg('rect', { x: -900, y: 980, width: 3000, height: 26, fill: '#2b4144' }, L.far)
  svg('rect', { x: -900, y: SOL, width: 3000, height: 1200, fill: 'url(#solHosto)' }, L.far)
  // La fenêtre : la nuit, la neige qui tombe derrière la vitre.
  const ink = { stroke: '#0e1618', 'stroke-width': 8 }
  svg('rect', { x: 560, y: 250, width: 460, height: 560, rx: 10, fill: '#d9e2e4', ...ink }, L.far)
  svg('rect', { x: 586, y: 276, width: 408, height: 508, fill: 'url(#nuitFen)' }, L.far)
  const clip = svg('clipPath', { id: 'fenClip' }, defs)
  svg('rect', { x: 586, y: 276, width: 408, height: 508 }, clip)
  const neige = svg('g', { 'clip-path': 'url(#fenClip)' }, L.far)
  // Les toits enneigés, en bas de la fenêtre.
  svg('path', { d: 'M 586 784 L 586 690 L 660 650 L 740 690 L 740 640 L 860 640 L 860 700 L 920 670 L 994 700 L 994 784 Z', fill: '#16253d' }, neige)
  svg('path', { d: 'M 586 690 L 660 650 L 740 690 M 740 640 L 860 640 M 860 700 L 920 670 L 994 700', fill: 'none', stroke: '#e8f1ff', 'stroke-width': 10, 'stroke-linecap': 'round' }, neige)
  const r = rng(77)
  const flocons = Array.from({ length: 44 }, () => ({ el: svg('circle', { r: 3 + r() * 5, fill: '#f2f7ff' }, neige), x: 586 + r() * 408, y: r(), sp: 0.08 + r() * 0.1, ph: r() * 6 }))
  svg('path', { d: 'M 790 276 L 790 784 M 586 530 L 994 530', stroke: '#d9e2e4', 'stroke-width': 12 }, L.far)
  // La veilleuse au-dessus du lit.
  svg('ellipse', { cx: 220, cy: 640, rx: 420, ry: 300, fill: 'url(#veilleuse)' }, L.far)
  svg('rect', { x: 120, y: 600, width: 200, height: 26, rx: 13, fill: '#ffe9bd', stroke: '#0e1618', 'stroke-width': 6 }, L.far)
  // Le moniteur sur son pied, la courbe verte.
  const mon = svg('g', {}, L.mid)
  svg('rect', { x: -40, y: 700, width: 14, height: 700, fill: '#8a979c' }, mon)
  svg('rect', { x: -170, y: 640, width: 260, height: 180, rx: 14, fill: '#1b2326', ...ink }, mon)
  svg('rect', { x: -150, y: 660, width: 220, height: 140, rx: 6, fill: '#071012' }, mon)
  const ecg = svg('path', { fill: 'none', stroke: '#4be08a', 'stroke-width': 5, 'stroke-linejoin': 'round' }, mon)
  txt(mon, '72', { x: 30, y: 700, 'font-size': 30, fill: '#4be08a' })
  // Ses affaires, posées par terre contre le lit : le sac, le duvet roulé.
  const sac = svg('g', { transform: `translate(60 ${SOL - 40})` }, L.mid)
  svg('path', { d: 'M -90 40 L -80 -120 C -70 -170 70 -170 80 -120 L 90 40 Z', fill: '#4a5a3a', ...ink }, sac)
  svg('rect', { x: -50, y: -60, width: 100, height: 60, rx: 10, fill: '#3a4a2c', stroke: '#0e1618', 'stroke-width': 5 }, sac)
  svg('rect', { x: -110, y: -230, width: 220, height: 90, rx: 45, fill: '#b5532f', ...ink }, sac)
  svg('path', { d: 'M -60 -230 L -60 -140 M 60 -230 L 60 -140', stroke: '#1c1c1c', 'stroke-width': 8 }, sac)
  return { flocons, ecg }
}

// Le lit, au premier plan : l'homme qui dort, la couverture, la fiche au pied.
function lit(L) {
  const g = svg('g', {}, L.front)
  const ink = { stroke: '#0a0e18', 'stroke-width': 8 }
  // Le cadre et le dessous du lit.
  svg('rect', { x: -200, y: LIT + 80, width: 1240, height: 120, fill: '#9aa6ad', ...ink }, g)
  svg('rect', { x: -200, y: LIT + 200, width: 1240, height: 700, fill: '#2c3438' }, g)
  // L'oreiller et la tête de l'homme, de profil, endormi.
  svg('rect', { x: 90, y: LIT - 110, width: 380, height: 140, rx: 56, fill: 'url(#drap)', ...ink }, g)
  const tete = svg('g', { transform: `translate(290 ${LIT - 88}) scale(1.35)` }, g)
  svg('ellipse', { cx: 0, cy: 0, rx: 78, ry: 66, fill: '#d9a47e', ...ink }, tete)
  svg('path', { d: 'M -70 -20 C -70 -80 50 -90 70 -30 C 40 -56 -30 -60 -70 -20 Z', fill: '#8b8b8b' }, tete)
  svg('path', { d: 'M -40 20 C -30 70 50 70 70 10 C 50 40 -10 44 -40 20 Z', fill: '#9a9a9a' }, tete)
  svg('path', { d: 'M -6 -6 C 4 2 16 2 26 -6', fill: 'none', stroke: '#2b1d12', 'stroke-width': 6, 'stroke-linecap': 'round' }, tete)
  // La couverture, du cou aux pieds.
  svg('path', { d: `M 330 ${LIT - 20} C 420 ${LIT - 70} 700 ${LIT - 40} 1010 ${LIT - 30} L 1010 ${LIT + 90} L -200 ${LIT + 90} L -200 ${LIT + 10} Z`, fill: 'url(#couverture)', ...ink }, g)
  svg('path', { d: `M 350 ${LIT - 10} C 440 ${LIT - 50} 700 ${LIT - 26} 1000 ${LIT - 16}`, fill: 'none', stroke: '#eef3f6', 'stroke-width': 18 }, g)
  // Le pied du lit, et la fiche accrochée.
  svg('rect', { x: 980, y: LIT - 140, width: 34, height: 340, rx: 10, fill: 'url(#metal)', ...ink }, g)
  const fiche = svg('g', { transform: `translate(880 ${LIT + 10}) rotate(-3)` }, g)
  svg('rect', { x: -90, y: -120, width: 180, height: 230, rx: 10, fill: '#8a5a36', ...ink }, fiche)
  svg('rect', { x: -74, y: -96, width: 148, height: 192, fill: 'url(#paper)' }, fiche)
  svg('rect', { x: -34, y: -132, width: 68, height: 26, rx: 6, fill: '#b7c0c8', stroke: '#0a0e18', 'stroke-width': 5 }, fiche)
  mono(fiche, 'TEMP.', { x: 0, y: -60, 'font-size': 22, fill: '#5b6372' })
  txt(fiche, '39°', { x: 0, y: 16, 'font-size': 76, fill: '#d63a3a' })
  svg('path', { d: 'M -56 50 L 56 50 M -56 72 L 30 72', stroke: '#9aa', 'stroke-width': 5 }, fiche)
  return { fiche }
}

const CHAMBRE = scene('chambre', (L) => {
  bg(L, '#1b2a2c')
  const D = chambreFond(L)
  const chantal = makePerson(L.actor, CH)
  const B = lit(L)
  return { D, chantal, B }
})

// -------------------- 2 · la preuve : la fiche de température, et le thermomètre

const COURBE = scene('courbe', (L, sec, G) => {
  bg(L, '#1b2a2c')
  const D = chambreFond(L)
  const chantal = makePerson(L.actor, CH)
  lit(L)
  const duo = svg('g', {}, G)
  const rg = svg('g', { transform: 'rotate(-1.5)' }, duo)
  // La fiche de température : neuf jours, toujours 39.
  const fiche = svg('g', { transform: 'translate(-170 -20) rotate(-2)' }, rg)
  svg('rect', { x: -320, y: -320, width: 640, height: 640, rx: 10, fill: 'url(#paper)', stroke: '#10121a', 'stroke-width': 9 }, fiche)
  svg('rect', { x: -320, y: -320, width: 640, height: 96, rx: 10, fill: '#2f7f6f' }, fiche)
  txt(fiche, 'FICHE DE TEMPÉRATURE', { x: 0, y: -256, 'font-size': 36, fill: '#fff' })
  mono(fiche, 'M. MARCHAL · CHAMBRE 12', { x: 0, y: -186, 'font-size': 22, fill: '#5b6372' })
  for (const [k, deg] of [[0, 40], [1, 39], [2, 38], [3, 37], [4, 36]]) {
    const y = -120 + k * 70
    svg('path', { d: `M -250 ${y} L 290 ${y}`, stroke: deg === 39 ? '#f2b8b8' : '#d8d2c4', 'stroke-width': deg === 39 ? 5 : 3 }, fiche)
    mono(fiche, String(deg), { x: -280, y: y + 8, 'font-size': 22, fill: deg === 39 ? '#d63a3a' : '#7a8190' })
  }
  const pts9 = Array.from({ length: 9 }, (_, k) => [-220 + k * 62, -50])
  const courbe = svg('polyline', { points: pts(pts9), fill: 'none', stroke: '#d63a3a', 'stroke-width': 8, 'stroke-linejoin': 'round' }, fiche)
  const dots = pts9.map(([x, y]) => svg('circle', { cx: x, cy: y, r: 13, fill: '#d63a3a', opacity: 0 }, fiche))
  pts9.forEach(([x], k) => mono(fiche, 'J' + (k + 1), { x, y: 250, 'font-size': 20, fill: '#7a8190' }))
  // Le thermomètre, à droite : la vraie température.
  const thermo = svg('g', { transform: 'translate(300 60) rotate(8)', opacity: 0 }, rg)
  svg('rect', { x: -90, y: -250, width: 180, height: 440, rx: 80, fill: '#eef3f6', stroke: '#10121a', 'stroke-width': 9 }, thermo)
  svg('rect', { x: -60, y: -190, width: 120, height: 110, rx: 12, fill: '#bfe8a8', stroke: '#10121a', 'stroke-width': 6 }, thermo)
  txt(thermo, '37,0', { x: 0, y: -116, 'font-size': 50, fill: '#10121a' })
  svg('rect', { x: -14, y: 190, width: 28, height: 110, rx: 14, fill: '#b7c0c8', stroke: '#10121a', 'stroke-width': 6 }, thermo)
  svg('circle', { cx: 0, cy: 10, r: 30, fill: '#2f7f6f', stroke: '#10121a', 'stroke-width': 6 }, thermo)
  // Le tampon.
  const tampon = svg('g', { opacity: 0, transform: 'translate(-40 390) rotate(-6)' }, rg)
  svg('rect', { x: -230, y: -80, width: 460, height: 160, rx: 14, fill: 'none', stroke: '#b3232b', 'stroke-width': 12 }, tampon)
  txt(tampon, 'FAUX', { x: 0, y: 40, 'font-size': 120, fill: '#b3232b' })
  return { D, chantal, duo, courbe, dots, thermo, tampon }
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
  const chantal = makePerson(photo, CH_BOX)
  const rows = [
    ['CHANTAL', 76, '#1d2a5c'],
    ['52 ANS', 56, '#1d2a5c'],
    ['AIDE-SOIGNANTE', 50, '#1d2a5c'],
    ['26 ANS · 0 INCIDENT', 46, '#1d2a5c'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  // Le chef d'accusation et la peine encourue, au bas de la fiche.
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -374, y: 396, width: 748, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'FAUX DANS UN DOSSIER MÉDICAL', { x: 0, y: 444, 'font-size': 30, fill: '#e5484d' })
  txt(charge, 'ELLE RISQUE 3 ANS', { x: 0, y: 500, 'font-size': 44, fill: '#10121a' })
  return { card, chantal, rows, charge }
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

  // 04 · les neuf faux 39, l'un après l'autre, et le médecin qui prolonge.
  const neuf = prop((g) => {
    const p = papier(g, 0, -40, 600, 520, -2)
    txt(p, 'TEMPÉRATURE · M. MARCHAL', { x: 0, y: -196, 'font-size': 32, fill: '#2f7f6f' })
    g.cases = []
    for (let k = 0; k < 9; k++) {
      const x = -200 + (k % 3) * 200
      const y = -110 + Math.floor(k / 3) * 110
      const c = svg('g', { transform: `translate(${x} ${y})`, opacity: 0 }, p)
      mono(c, 'J' + (k + 1), { x: -56, y: 10, 'font-size': 22, fill: '#7a8190' })
      txt(c, '39°', { x: 26, y: 18, 'font-size': 52, fill: '#d63a3a' })
      g.cases.push(c)
    }
    g.prol = svg('g', { opacity: 0, transform: 'translate(0 270) rotate(-4)' }, g)
    svg('rect', { x: -290, y: -60, width: 580, height: 120, rx: 14, fill: '#fbf8f0', stroke: '#1f4e9c', 'stroke-width': 9 }, g.prol)
    txt(g.prol, 'HOSPITALISATION PROLONGÉE', { x: 0, y: 14, 'font-size': 34, fill: '#1f4e9c' })
  })

  // 05 · dehors, la nuit : le thermomètre de rue, et la pneumonie.
  const dehors = prop((g) => {
    svg('rect', { x: -330, y: -300, width: 660, height: 600, rx: 18, fill: 'url(#nuitFen)', stroke: '#9fc2f0', 'stroke-width': 8 }, g)
    const r = rng(5)
    for (let k = 0; k < 40; k++) svg('circle', { cx: -300 + r() * 600, cy: -270 + r() * 540, r: 3 + r() * 5, fill: '#f2f7ff', opacity: 0.8 }, g)
    // Un banc sous la neige.
    svg('rect', { x: -260, y: 150, width: 300, height: 26, rx: 8, fill: '#5a4a3a', ...ink(6) }, g)
    svg('path', { d: 'M -262 146 C -200 120 -40 120 42 146', fill: '#f2f7ff' }, g)
    svg('rect', { x: -240, y: 176, width: 18, height: 80, fill: '#3a3a3a' }, g)
    svg('rect', { x: 10, y: 176, width: 18, height: 80, fill: '#3a3a3a' }, g)
    // Le thermomètre de rue.
    const th = svg('g', { transform: 'translate(200 -20)' }, g)
    svg('rect', { x: -50, y: -230, width: 100, height: 420, rx: 50, fill: '#eef3f6', ...ink(7) }, th)
    svg('rect', { x: -14, y: 40, width: 28, height: 110, rx: 12, fill: '#4a8fe0' }, th)
    svg('circle', { cx: 0, cy: 150, r: 34, fill: '#4a8fe0', ...ink(6) }, th)
    txt(th, '-8°', { x: 0, y: -150, 'font-size': 50, fill: '#1d4ea8' })
    g.pneu = svg('g', { opacity: 0, transform: 'translate(-110 -170) rotate(-4)' }, g)
    svg('rect', { x: -170, y: -50, width: 340, height: 100, rx: 12, fill: '#fbf8f0', stroke: '#b3232b', 'stroke-width': 7 }, g.pneu)
    txt(g.pneu, 'PNEUMONIE', { x: 0, y: 18, 'font-size': 50, fill: '#b3232b' })
  })

  // 06 · le brancard de Mme Ferreira, dans le couloir des urgences.
  const brancard = prop((g) => {
    panel(g, '#e5484d', '#1a1418')
    // Le couloir : les portes, le néon.
    for (let k = 0; k < 3; k++) svg('rect', { x: -280 + k * 200, y: -240, width: 120, height: 250, rx: 6, fill: '#2a2430', stroke: '#4a4250', 'stroke-width': 5 }, g)
    svg('rect', { x: -200, y: -282, width: 400, height: 16, rx: 8, fill: '#eaf2ff', opacity: 0.8 }, g)
    // Le brancard et la vieille dame.
    svg('rect', { x: -260, y: 90, width: 520, height: 40, rx: 14, fill: '#eef3f6', ...ink(6) }, g)
    svg('path', { d: 'M -230 130 L -230 220 M 230 130 L 230 220', stroke: '#9aa6ad', 'stroke-width': 12 }, g)
    for (const x of [-230, 230]) svg('circle', { cx: x, cy: 230, r: 18, fill: '#2c3438' }, g)
    svg('circle', { cx: -190, cy: 60, r: 46, fill: '#f0c9a8', ...ink(6) }, g)
    svg('path', { d: 'M -236 50 C -236 0 -144 0 -144 50 C -170 30 -210 30 -236 50 Z', fill: '#e8e8ec' }, g)
    svg('path', { d: 'M -150 70 C -40 40 160 50 250 80 L 250 100 L -150 100 Z', fill: '#c7d3dc', ...ink(5) }, g)
    g.nom = svg('g', { opacity: 0, transform: 'translate(70 -100) rotate(-3)' }, g)
    svg('rect', { x: -210, y: -56, width: 420, height: 112, rx: 12, fill: '#fbf8f0' }, g.nom)
    txt(g.nom, 'MME FERREIRA', { x: 0, y: 18, 'font-size': 48, fill: '#10121a' })
    g.nuits = [-60, 60].map((x) => {
      const n = svg('g', { transform: `translate(${x} 250)`, opacity: 0 }, g)
      svg('path', { d: 'M 18 -30 A 32 32 0 1 0 18 30 A 24 24 0 1 1 18 -30 Z', fill: '#ffd166' }, n)
      return n
    })
  })

  // 07 · l'hôpital et ses quarante lits fermés.
  const lits = prop((g) => {
    panel(g, '#ffb36b', '#1a1024')
    txt(g, 'L’AN DERNIER', { x: 0, y: -226, 'font-size': 40, fill: '#ffb36b' })
    g.icones = []
    for (let k = 0; k < 40; k++) {
      const x = -250 + (k % 8) * 71
      const y = -150 + Math.floor(k / 8) * 72
      const b = svg('g', { transform: `translate(${x} ${y})` }, g)
      svg('rect', { x: -26, y: -10, width: 52, height: 22, rx: 5, fill: '#eef3f6' }, b)
      svg('rect', { x: -26, y: -22, width: 16, height: 14, rx: 4, fill: '#eef3f6' }, b)
      const x2 = svg('path', { d: 'M -28 -26 L 28 20 M 28 -26 L -28 20', stroke: '#e5484d', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0 }, b)
      g.icones.push(x2)
    }
    g.tag = svg('g', { opacity: 0, transform: 'translate(0 230)' }, g)
    svg('rect', { x: -270, y: -52, width: 540, height: 104, rx: 14, fill: '#fbf8f0', stroke: '#b3232b', 'stroke-width': 8 }, g.tag)
    txt(g.tag, '40 LITS FERMÉS', { x: 0, y: 20, 'font-size': 54, fill: '#b3232b' })
  })

  // Un téléphone, pour le 115.
  const telephone = (g, x, y, s = 1) => {
    const t = svg('g', { transform: `translate(${x} ${y}) scale(${s})` }, g)
    svg('rect', { x: -110, y: -200, width: 220, height: 400, rx: 30, fill: '#1c1f26', ...ink(8) }, t)
    svg('rect', { x: -90, y: -170, width: 180, height: 320, rx: 10, fill: '#e9f1fb' }, t)
    svg('circle', { cx: 0, cy: 176, r: 14, fill: '#3a3f4a' }, t)
    return t
  }

  // 08 · le 115, jamais appelé par elle.
  const appel0 = prop((g) => {
    const t = telephone(g, -120, 0, 1.15)
    txt(t, '115', { x: 0, y: -70, 'font-size': 90, fill: '#1d2a5c' })
    svg('circle', { cx: 0, cy: 50, r: 46, fill: '#2f9f6a' }, t)
    svg('path', { d: 'M -20 36 C -10 70 14 76 26 66', fill: 'none', stroke: '#fff', 'stroke-width': 10, 'stroke-linecap': 'round' }, t)
    g.zero = svg('g', { opacity: 0, transform: 'translate(170 0) rotate(4)' }, g)
    svg('rect', { x: -130, y: -150, width: 260, height: 300, rx: 16, fill: '#fbf8f0', stroke: '#b3232b', 'stroke-width': 9 }, g.zero)
    txt(g.zero, 'APPELS', { x: 0, y: -80, 'font-size': 38, fill: '#5b6372' })
    txt(g.zero, '0', { x: 0, y: 90, 'font-size': 190, fill: '#b3232b' })
  })

  // 09 · le journal d'appels de l'assistante sociale : vingt-trois fois le 115.
  const appels = prop((g) => {
    const t = telephone(g, 0, 0, 1.45)
    txt(t, 'APPELS RÉCENTS', { x: 0, y: -140, 'font-size': 20, fill: '#5b6372' })
    g.lignes = []
    for (let k = 0; k < 9; k++) {
      const l = svg('g', { transform: `translate(0 ${-110 + k * 28})`, opacity: 0 }, t)
      mono(l, '115', { x: -76, y: 6, 'font-size': 17, fill: '#1d2a5c', 'text-anchor': 'start' })
      mono(l, 'PAS DE PLACE', { x: 78, y: 6, 'font-size': 14, fill: '#d63a3a', 'text-anchor': 'end' })
      g.lignes.push(l)
    }
    g.badge = svg('g', { opacity: 0, transform: 'translate(150 -230)' }, g)
    svg('circle', { cx: 0, cy: 0, r: 76, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 8 }, g.badge)
    g.badgeTxt = txt(g.badge, '0', { x: 0, y: 26, 'font-size': 72, fill: '#fff' })
  })

  // 10 · neuf jours d'antibiotiques, pour rien.
  const antibio = prop((g) => {
    panel(g, '#5e9bf0', '#0e1626')
    g.boites = []
    for (let k = 0; k < 9; k++) {
      const x = -210 + (k % 3) * 210
      const y = -170 + Math.floor(k / 3) * 150
      const b = svg('g', { transform: `translate(${x} ${y}) rotate(${(k % 3 - 1) * 4})`, opacity: 0 }, g)
      svg('rect', { x: -80, y: -50, width: 160, height: 100, rx: 8, fill: '#fbf8f0', ...ink(6) }, b)
      svg('rect', { x: -80, y: -50, width: 160, height: 30, rx: 8, fill: '#2f7bd8' }, b)
      mono(b, 'J' + (k + 1), { x: 0, y: 30, 'font-size': 26, fill: '#1d2a5c' })
      g.boites.push(b)
    }
    g.rien = svg('g', { opacity: 0, transform: 'translate(0 250) rotate(-4)' }, g)
    svg('rect', { x: -230, y: -56, width: 460, height: 112, rx: 14, fill: '#fbf8f0', stroke: '#b3232b', 'stroke-width': 9 }, g.rien)
    txt(g.rien, 'POUR RIEN', { x: 0, y: 22, 'font-size': 66, fill: '#b3232b' })
  })

  // 11 · trois croix sous la neige, puis le lit du foyer.
  const foyer = prop((g) => {
    svg('rect', { x: -330, y: -300, width: 660, height: 600, rx: 18, fill: 'url(#nuitFen)', stroke: '#9fc2f0', 'stroke-width': 8 }, g)
    g.croix = [-180, 0, 180].map((x) => {
      const c = svg('g', { transform: `translate(${x} -80)`, opacity: 0 }, g)
      svg('path', { d: 'M 0 -90 L 0 90 M -46 -40 L 46 -40', stroke: '#c9d6e8', 'stroke-width': 22, 'stroke-linecap': 'round' }, c)
      svg('path', { d: 'M -10 -100 L 10 -100', stroke: '#f2f7ff', 'stroke-width': 16, 'stroke-linecap': 'round' }, c)
      return c
    })
    svg('rect', { x: -330, y: 30, width: 660, height: 30, fill: '#e8f1ff' }, g)
    g.lit = svg('g', { opacity: 0, transform: 'translate(0 180)' }, g)
    svg('rect', { x: -290, y: -90, width: 580, height: 200, rx: 16, fill: '#fbf8f0', stroke: '#2f9f6a', 'stroke-width': 9 }, g.lit)
    svg('rect', { x: -250, y: -20, width: 220, height: 60, rx: 10, fill: '#7fa6c9', ...ink(5) }, g.lit)
    svg('rect', { x: -250, y: -46, width: 70, height: 30, rx: 10, fill: '#eef3f6', ...ink(4) }, g.lit)
    txt(g.lit, 'FOYER', { x: 120, y: -10, 'font-size': 52, fill: '#1d5a3c' })
    txt(g.lit, 'JOUR 10', { x: 120, y: 56, 'font-size': 44, fill: '#2f9f6a' })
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
    for (const [s, top, bot, fill, ts] of [[-1, '1 AN', 'AVEC SURSIS', '#e5484d', 120], [1, '9', 'NUITS AU CHAUD', '#ffd166', 170]]) {
      const b = svg('g', { transform: `translate(${s * 250} 0) rotate(${s * 4})` }, g)
      svg('rect', { x: -200, y: -190, width: 400, height: 380, rx: 26, fill: '#0b0f22', stroke: fill, 'stroke-width': 10 }, b)
      txt(b, top, { x: 0, y: 40, 'font-size': ts, fill })
      txt(b, bot, { x: 0, y: 130, 'font-size': 34, fill: '#fff' })
    }
    svg('path', { d: 'M -20 -210 L 30 -60 L -24 -40 L 26 210 L -10 60 L 36 40 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 7 }, g)
  })

  return { procBg, avoBg, hotBg, hotFill, proc, avo, neuf, dehors, brancard, lits, appel0, appels, antibio, foyer, barreaux, choc }
})

// ------------------------------------------------- 5 · la sortie : le vote, l'abonnement

const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, CH_BOX)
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
const T_DEHORS = Wd('01', 'dehors')
const T_AIDE = Wd('01', 'aide')
const T_MENTI = Wd('01', 'menti')
fs(tag('UN SANS-ABRI GUÉRI', 'pill', { t0: 0, t1: T_DEHORS - 0.1, y: 250, rot: -2 }), 56)
fs(tag('DEHORS : -8 °C', 'slam white', { t0: T_DEHORS - 0.06, t1: T_AIDE - 0.1, y: 250, rot: -3, from: 2.4, dur: 0.2 }), 92)
fs(tag('UNE AIDE-SOIGNANTE', 'pill yellow', { t0: T_AIDE - 0.06, t1: T_MENTI - 0.1, y: 250, rot: -2 }), 56)
fs(tag('A MENTI SUR SA FIÈVRE', 'stamp', { t0: T_MENTI - 0.05, t1: SEC.chambre.t1, y: 246, rot: -5, from: 2.6, dur: 0.2 }), 60)

// --- La preuve : la fiche contre le thermomètre.
const T_ECRIT = Wd('02', 'trente')
const T_THERMO = Wd('02', 'thermometre')
const T_NEUF = Wd('02', 'neuf')
fs(tag('SUR SA FICHE, ELLE ÉCRIVAIT 39', 'pill', { t0: S('02') + 0.02, t1: T_THERMO - 0.1, y: 250, rot: -2 }), 46)
fs(tag('LE THERMOMÈTRE : 37', 'slam white', { t0: T_THERMO - 0.06, t1: T_NEUF - 0.1, y: 250, rot: -3, from: 2.4, dur: 0.2 }), 70)
fs(tag('9 JOURS DE SUITE', 'stamp', { t0: T_NEUF - 0.06, t1: SEC.courbe.t1, y: 252, rot: -6, from: 2.8, dur: 0.2 }), 66)

// --- La fiche.
fs(tag('JUGÉE', 'stamp', { t0: Wd('03', 'jugee') - 0.05, t1: SEC.fiche.t1, x: 790, y: 516, rot: -12, from: 2.8, dur: 0.2 }), 96)

// --- Le duel.
fs(tag('9 FAUSSES FIÈVRES', 'pill', { t0: S('04') + 0.05, t1: Wd('04', 'medecin') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('LE MÉDECIN L’A CRU', 'slam white', { t0: Wd('04', 'medecin') - 0.06, t1: Wd('04', 'garde') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 66)
fs(tag('9 JOURS DE PLUS À L’HÔPITAL', 'pill yellow', { t0: Wd('04', 'garde') - 0.06, t1: E('04') + 0.1, y: 250, rot: -2 }), 46)
fs(tag('GARDÉ ? HEUREUSEMENT.', 'pill', { t0: S('05') + 0.05, t1: Wd('05', 'dehors') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('DEHORS, LA NUIT', 'slam white', { t0: Wd('05', 'dehors') - 0.06, t1: Wd('05', 'marchal') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 76)
fs(tag('M. MARCHAL · 67 ANS', 'pill yellow', { t0: Wd('05', 'marchal') - 0.06, t1: E('05') + 0.1, y: 250, rot: -2 }), 54)
fs(tag('IL MANQUAIT UN LIT', 'pill', { t0: S('06') + 0.05, t1: Wd('06', 'ferreira') - 0.1, y: 250, rot: -2 }), 56)
fs(tag('UNE PATIENTE DE 84 ANS', 'slam white', { t0: Wd('06', 'ferreira') - 0.06, t1: Wd('06', 'brancard') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 60)
fs(tag('2 NUITS SUR UN BRANCARD', 'stamp', { t0: Wd('06', 'brancard') - 0.06, t1: E('06') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 54)
fs(tag('C’EST GRAVE', 'pill', { t0: S('07') + 0.05, t1: Wd('07', 'chantal') - 0.1, y: 250, rot: -2 }), 60)
fs(tag('MAIS CE N’EST PAS ELLE', 'slam white', { t0: Wd('07', 'chantal') - 0.06, t1: Wd('07', 'quarante') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 60)
fs(tag('QUI A FERMÉ LES LITS', 'pill yellow', { t0: Wd('07', 'quarante') - 0.06, t1: E('07') + 0.1, y: 250, rot: -2 }), 56)
fs(tag('UNE AUTRE SOLUTION : LE 115', 'pill', { t0: S('08') + 0.05, t1: Wd('08', 'jamais') - 0.1, y: 250, rot: -2 }), 48)
fs(tag('ELLE N’A JAMAIS APPELÉ', 'stamp', { t0: Wd('08', 'jamais') - 0.06, t1: E('08') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 58)
fs(tag('L’ASSISTANTE SOCIALE A APPELÉ', 'pill', { t0: S('09') + 0.05, t1: Wd('09', 'vingt') - 0.1, y: 250, rot: -2 }), 46)
fs(tag('23 FOIS EN 9 JOURS', 'slam white', { t0: Wd('09', 'vingt') - 0.06, t1: Wd('09', 'place') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 70)
fs(tag('PAS DE PLACE', 'stamp', { t0: Wd('09', 'place') - 0.1, t1: E('09') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 70)
fs(tag('À CAUSE DU FAUX 39', 'pill', { t0: S('10') + 0.05, t1: Wd('10', 'antibiotiques') - 0.1, y: 250, rot: -2 }), 56)
fs(tag('9 JOURS D’ANTIBIOTIQUES', 'slam white', { t0: Wd('10', 'antibiotiques') - 0.06, t1: Wd('10', 'danger') - 0.4, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 60)
fs(tag('SA SANTÉ EN DANGER', 'stamp', { t0: Wd('10', 'danger') - 0.4, t1: E('10') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 62)
fs(tag('L’HIVER D’AVANT', 'pill', { t0: S('11') + 0.05, t1: Wd('11', 'trois') - 0.1, y: 250, rot: -2 }), 56)
fs(tag('3 MORTS DE FROID', 'slam white', { t0: Wd('11', 'trois') - 0.06, t1: Wd('11', 'marchal') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 80)
fs(tag('LUI, IL EST VIVANT', 'pill yellow', { t0: Wd('11', 'marchal') - 0.06, t1: E('11') + 0.1, y: 250, rot: -2 }), 58)
fs(tag('9 FAUX · 1 BRANCARD · DES MÉDICAMENTS POUR RIEN', 'pill', { t0: S('12') + 0.05, t1: E('12') + 0.1, y: 250, rot: -2 }), 30)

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

const T_FREEZE = T_THERMO + 0.25
const IMPACTS = [
  [0.05, 8],
  [T_DEHORS - 0.06, 14],
  [T_MENTI - 0.05, 16],
  [T_FREEZE, 12],
  [T_NEUF - 0.06, 16],
  [Wd('03', 'jugee') - 0.05, 16],
  [Wd('04', 'medecin') - 0.06, 12],
  [Wd('05', 'dehors') - 0.06, 12],
  [Wd('06', 'brancard') - 0.06, 14],
  [Wd('07', 'quarante') - 0.06, 12],
  [Wd('08', 'jamais') - 0.06, 14],
  [Wd('09', 'place') - 0.1, 12],
  [Wd('10', 'danger') - 0.4, 12],
  [Wd('11', 'trois') - 0.06, 14],
  [Wd('12', 'requiers') - 0.06, 14],
  [Wd('13', 'chaud') - 0.06, 16],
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

// Chantal au pied du lit, qui écrit ; la neige ; le moniteur. Partagé par les
// deux premières scènes, pour que le tableau reste le même.
function poseChantal(s, t) {
  const ecrit = Math.sin(t * 7)
  s.chantal.update(t, {
    x: CH_X, y: CH_Y, scale: CH_S, brows: 'sad',
    look: [-0.35, 0.45], armR: [0.32 + 0.03 * ecrit, 1.1 + 0.06 * ecrit], armL: [0.3, 1.0],
    seed: 3.1, headTilt: -0.1, headNod: 0.05 + 0.02 * Math.sin(t * 1.4), breathe: 1.2,
  })
  s.D.flocons.forEach((o) => {
    const u = (o.y + t * o.sp) % 1
    place(o.el, o.x + 18 * Math.sin(t * 0.9 + o.ph), lerp(260, 800, u), 1)
  })
  const d = []
  for (let k = 0; k <= 44; k++) {
    const x = -150 + k * 5
    const ph = ((t * 1.2 + k / 44) % 1)
    const y = 740 - (ph > 0.48 && ph < 0.52 ? 46 : ph > 0.52 && ph < 0.55 ? -20 : 0)
    d.push([x, y])
  }
  s.D.ecg.setAttribute('d', 'M ' + d.map(([x, y]) => `${x} ${y}`).join(' L '))
}

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  for (const s of scenes) s.g.setAttribute('display', t >= s.t0 && t < s.t1 ? 'inline' : 'none')
  const cur = scenes.find((s) => t >= s.t0 && t < s.t1) ?? scenes.at(-1)
  freeze.setAttribute('display', 'none')

  if (cur === CHAMBRE) {
    // Un seul plan tenu : la caméra part serrée sur la fiche (39°) au pied du
    // lit, puis recule jusqu'à découvrir Chantal qui écrit et l'homme qui dort.
    const pull = prog(t, 0.3, 3.6, ease.io3)
    cam(CHAMBRE, t, {
      zoom: lerp(1.38, 1.05, pull),
      cx: lerp(560, 540, pull),
      cy: lerp(1200, 1010, pull),
      push: 0.006,
      hand: 1.5,
      rot: lerp(0.6, 0, pull),
    })
    poseChantal(CHAMBRE, t)
  }

  if (cur === COURBE) {
    // La fiche et le thermomètre, tenus plein cadre, la chambre en fond.
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.35
    const tt = frozen ? T_FREEZE : t
    cam(COURBE, tt, { zoom: 1.05, cx: 540, cy: 1010, push: 0.004, hand: 2 })
    const inn = Math.min(1, popS(tt, S('02') - 0.05, Infinity, 0.3))
    const out = prog(tt, E('02') - 0.3, 0.3, ease.in3)
    show(COURBE.duo, inn > 0.01)
    if (inn > 0.01) place(COURBE.duo, 540, lerp(2120, 860, inn) - 1100 * out + 8 * Math.sin(tt * 2.0), inn * 0.86, -1.5 + 1.2 * Math.sin(tt * 1.5))
    // La courbe se trace point par point, toujours à 39.
    const u = prog(tt, T_ECRIT - 0.1, 1.2, ease.out3)
    COURBE.dots.forEach((d, k) => d.setAttribute('opacity', clamp(u * 10 - k).toFixed(3)))
    COURBE.courbe.setAttribute('stroke-dasharray', `${(u * 520).toFixed(0)} 2000`)
    COURBE.thermo.setAttribute('opacity', Math.min(1, popS(tt, T_THERMO - 0.1, Infinity, 0.25)).toFixed(3))
    const pa = Math.min(1, popS(tt, T_NEUF + 0.4, Infinity, 0.24))
    COURBE.tampon.setAttribute('opacity', pa.toFixed(3))
    COURBE.tampon.setAttribute('transform', `translate(-40 390) rotate(-6) scale(${(0.7 + 0.3 * pa).toFixed(3)})`)
    poseChantal(COURBE, tt)
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.chantal.update(t, { x: 0, y: -120, scale: 0.62, brows: 'sad', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['chantal', 'cinquante', 'aide', 'vingt']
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
    if (prop(TRIB.neuf, id === '04', S('04') - 0.1, E('04') + 0.05, 540, 600, 0.68) > 0) {
      const u = prog(t, S('04') + 0.1, 1.6, ease.out3)
      TRIB.neuf.cases.forEach((c, k) => c.setAttribute('opacity', clamp(u * 10 - k).toFixed(3)))
      TRIB.neuf.prol.setAttribute('opacity', pop1(Wd('04', 'garde')))
    }
    if (prop(TRIB.dehors, id === '05', S('05') - 0.1, E('05') + 0.05, 540, 590, 0.68) > 0) {
      TRIB.dehors.pneu.setAttribute('opacity', pop1(Wd('05', 'pneumonie')))
    }
    if (prop(TRIB.brancard, id === '06', S('06') - 0.1, E('06') + 0.05, 540, 590, 0.68) > 0) {
      TRIB.brancard.nom.setAttribute('opacity', pop1(Wd('06', 'ferreira')))
      TRIB.brancard.nuits.forEach((n, k) => n.setAttribute('opacity', on(Wd('06', 'nuits') + k * 0.25)))
    }
    if (prop(TRIB.lits, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 590, 0.68) > 0) {
      const u = prog(t, Wd('07', 'quarante') - 0.1, 0.9, ease.out3)
      TRIB.lits.icones.forEach((x, k) => x.setAttribute('opacity', clamp(u * 41 - k).toFixed(3)))
      TRIB.lits.tag.setAttribute('opacity', pop1(Wd('07', 'lits')))
    }
    if (prop(TRIB.appel0, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 590, 0.7) > 0) {
      TRIB.appel0.zero.setAttribute('opacity', pop1(Wd('08', 'jamais')))
    }
    if (prop(TRIB.appels, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 600, 0.62) > 0) {
      const u = prog(t, Wd('09', 'appele') - 0.1, 1.8, ease.out3)
      TRIB.appels.lignes.forEach((l, k) => l.setAttribute('opacity', clamp(u * 10 - k).toFixed(3)))
      TRIB.appels.badge.setAttribute('opacity', u > 0 ? 1 : 0)
      TRIB.appels.badgeTxt.textContent = String(Math.round(23 * u))
    }
    if (prop(TRIB.antibio, id === '10', S('10') - 0.1, E('10') + 0.05, 540, 590, 0.68) > 0) {
      const u = prog(t, Wd('10', 'antibiotiques') - 0.1, 1.2, ease.out3)
      TRIB.antibio.boites.forEach((b, k) => b.setAttribute('opacity', clamp(u * 10 - k).toFixed(3)))
      TRIB.antibio.rien.setAttribute('opacity', pop1(Wd('10', 'rien')))
    }
    if (prop(TRIB.foyer, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 590, 0.68) > 0) {
      const u = prog(t, Wd('11', 'trois') - 0.1, 0.8, ease.out3)
      TRIB.foyer.croix.forEach((c, k) => c.setAttribute('opacity', clamp(u * 3.2 - k).toFixed(3)))
      TRIB.foyer.lit.setAttribute('opacity', pop1(Wd('11', 'foyer')))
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
  updateGrain(t, cur === COURBE ? 14 : cur === CHAMBRE ? 15 : 13)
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
