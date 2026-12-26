/**
 * Les décors du « Bateau fantôme ». Le fleuve est une seule maquette en coupe :
 * la route et la cabine à gauche, le pont au milieu, la frontière à droite.
 * Le tablier pivote sur la rive droite : quand Maud le lève, c'est le vide
 * qui s'ouvre devant la voiture. L'angle, la voiture et la moto sont des paramètres.
 */
import { clamp, ease, lerp, rng } from '../engine.js'
import { G, clip, glow, lg, rg, shade, soft, svg, txt, vol } from './kit.js'
import { makePerson } from './personnage.js'
import { box, motes, op, pop, screen, tr } from './commun.js'

export const MAUD = { robe: '#ff9a2e', hair: 'long', hairColor: '#b04a22', female: true, skin: '#f5cba8', shirt: '#ffffff' }
export const LILOU = { robe: '#ff6fa0', hair: 'queue', hairColor: '#5a2f1c', skin: '#f7d2b2', female: true, petite: true }
export const BASTIEN = { robe: '#3f7fe8', hair: 'short', hairColor: '#c8843a', skin: '#f0c39c', shirt: '#ffffff' }
const HOMME = { robe: '#4a4a62', hair: 'short', hairColor: '#221c30', skin: '#e0b494', shades: true }
const MERE = { robe: '#2fb8a0', hair: 'queue', hairColor: '#5a2f1c', skin: '#f7d2b2', female: true }

export const RIVE = 760 // demi-largeur du fleuve
const EAU = 330
const LIT = 900
/** La voiture s'arrête ici : son pare-chocs est à un mètre (100) du vide. */
export const STOP = -RIVE - 100 - 262
/** Le centre de la cabine. */
export const CAB = { x: -2150, y: -1010 }

function nappe(p, x0, x1, y1, c, o = 1) {
  const a = svg('path', { fill: c, opacity: o }, p)
  const b = svg('path', { fill: 'none', stroke: '#fff', 'stroke-width': 9, opacity: 0.75 }, p)
  return (t, y, amp = 12, v = 2.2, ph = 0) => {
    let d = ''
    for (let x = x0; x <= x1; x += 60) d += `${d ? ' L' : 'M'} ${x} ${(y + amp * Math.sin(x * 0.011 - t * v + ph) + amp * 0.5 * Math.sin(x * 0.023 - t * v * 1.6 + ph)).toFixed(1)}`
    a.setAttribute('d', `${d} L ${x1} ${y1} L ${x0} ${y1} Z`)
    b.setAttribute('d', d)
  }
}
const roue = (p, x, r) => {
  const g = G(p, x, -r)
  svg('circle', { r, fill: '#17122c' }, g)
  const q = svg('g', {}, g)
  svg('circle', { r: r * 0.58, fill: '#dfe4f6' }, q)
  for (let k = 0; k < 5; k++) box(q, -r * 0.08, -r * 0.56, r * 0.16, r * 0.5, '#8a90b8', 3, { transform: `rotate(${k * 72})` })
  svg('circle', { r: r * 0.16, fill: '#4a5080' }, q)
  return (a) => q.setAttribute('transform', `rotate(${a.toFixed(1)})`)
}

/** La voiture, vue de côté, qui roule vers la droite. Lilou est à l'arrière. */
export function berline(p, color = '#4a3a8a', { gens = true } = {}) {
  const g = svg('g', {}, p)
  soft(g, 0, 4, 330, 36, 0.7)
  const c = svg('g', {}, g)
  vol(c, 'M -262 -46 L -266 -112 Q -264 -138 -236 -142 L -190 -148 L -146 -262 Q -138 -282 -112 -282 H 62 Q 88 -282 102 -262 L 164 -150 L 232 -134 Q 262 -126 262 -94 V -46 Q 262 -34 250 -34 H -250 Q -262 -34 -262 -46 Z', color, { sh: 0.38, hi: 0.35, rim: '#ffe6bc', rimW: 9 })
  const vitres = ['M -162 -148 L -124 -252 Q -120 -262 -108 -262 H -20 V -148 Z', 'M 8 -148 V -262 H 58 Q 74 -262 82 -250 L 140 -148 Z']
  const T = []
  vitres.forEach((d, k) => {
    svg('path', { d, fill: lg([[0, '#bfe9ff'], [1, '#5a86d0']]) }, c)
    const q = svg('g', { 'clip-path': clip([['path', { d }]]).url }, c)
    if (gens) T.push(makePerson(q, { ...(k ? HOMME : LILOU), rim: '#fff' }))
    svg('path', { d: k ? 'M 30 -262 L 52 -262 L 20 -148 L 8 -148 V -180 Z' : 'M -92 -262 L -70 -262 L -112 -148 L -134 -148 Z', fill: '#fff', opacity: 0.3 }, c)
    svg('path', { d, fill: 'none', stroke: shade(color, -0.45), 'stroke-width': 8 }, c)
  })
  box(c, -8, -146, 6, 104, shade(color, -0.4))
  for (const x of [-60, 70]) box(c, x, -120, 44, 11, shade(color, 0.5), 5)
  box(c, -262, -78, 524, 13, shade(color, -0.35), 6)
  const ph = box(c, 232, -122, 28, 32, '#fff6c0', 9)
  const fa = svg('path', { d: 'M 258 -118 L 760 -210 V 10 L 258 -92 Z', fill: lg([[0, '#fff2b0', 0.75], [1, '#fff2b0', 0]], [0, 0, 1, 0]), ...screen }, c)
  const fr = box(c, -266, -126, 24, 34, '#ff2f45', 8)
  const hf = glow(c, -260, -108, 150, '#ff2f45', 1)
  const R = [-156, 158].map((x) => { svg('circle', { cx: x, cy: -46, r: 66, fill: shade(color, -0.55) }, c); return roue(g, x, 52) })
  void ph
  return {
    g,
    /** x, y ; rot : tours de roue ; frein 0…1 ; lilou, homme : poses ; vide : le conducteur est parti. */
    update(t, { x, y = 0, s = 1, rot = x * 1.1, frein = 0, lilou = {}, homme = {}, vide = false, sans = false }) {
      tr(g, x, y, s)
      const sec = frein ? 0 : 2.4 * Math.sin(t * 38)
      c.setAttribute('transform', `translate(0 ${sec.toFixed(1)}) rotate(${(2.6 * frein).toFixed(2)} 160 -40)`)
      R.forEach((f) => f(rot))
      op(fr, 0.55 + 0.45 * frein); op(hf, frein); op(fa, 0.9 - 0.3 * frein)
      if (!T.length) return
      T[0].root.setAttribute('display', sans ? 'none' : 'inline'); T[1].root.setAttribute('display', vide ? 'none' : 'inline')
      if (!sans) T[0].update(t, { x: -84, y: -150, scale: 0.36, brows: 'worried', mouth: 0.1 + 0.25 * Math.abs(Math.sin(t * 4)), look: [0.4 * Math.sin(t * 1.4), 0], tilt: 4 * Math.sin(t * 2.3), seed: 0.4, ...lilou })
      if (!vide) T[1].update(t, { x: 66, y: -140, scale: 0.35, brows: 'determined', mouth: 0, look: [0.9, 0], turn: 0.5, seed: 1.2, ...homme })
    },
  }
}

/** La moto et son pilote casqué, de côté. */
export function motard(p) {
  const g = svg('g', {}, p)
  soft(g, 0, 4, 190, 26, 0.6)
  const c = svg('g', {}, g)
  vol(c, 'M -120 -96 Q -60 -128 0 -104 Q 50 -150 108 -122 L 84 -62 L -20 -46 Z', '#ff7a2a', { hi: 0.4 })
  svg('path', { d: 'M 104 -46 L 78 -150 L 50 -160', fill: 'none', stroke: '#c8d0ea', 'stroke-width': 13, 'stroke-linecap': 'round' }, c)
  vol(c, 'M -84 -104 C -92 -190 -40 -238 14 -226 L 34 -188 L 74 -148 L 64 -132 L 6 -164 L -14 -106 Z', '#3f7fe8', { hi: 0.3 })
  svg('path', { d: 'M -50 -106 L 24 -80 L 8 -40', fill: 'none', stroke: '#2a3a6a', 'stroke-width': 34, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, c)
  vol(c, 'M -14 -236 C -20 -300 40 -322 74 -290 C 92 -270 86 -226 60 -222 Z', '#ffffff', { hi: 0.2, sh: 0.35 })
  svg('path', { d: 'M 34 -290 Q 86 -286 80 -246 L 40 -248 Z', fill: '#22306e' }, c)
  const fa = svg('path', { d: 'M 106 -124 L 460 -190 V 0 L 106 -96 Z', fill: lg([[0, '#fff2b0', 0.75], [1, '#fff2b0', 0]], [0, 0, 1, 0]), ...screen }, c)
  void fa
  const R = [-100, 108].map((x) => roue(g, x, 46))
  return { g, update(t, { x, y = 0, s = 1, rz = 0 }) { tr(g, x, y, s, rz); R.forEach((f) => f(x * 1.3)) } }
}

/** Le chalutier. `trait` : seulement des pointillés, le bateau inventé. */
export function bateau(p, trait = false) {
  const g = svg('g', {}, p)
  const D = ['M -300 0 L -340 -120 H -150 L -130 -70 H 180 L 230 -140 H 350 L 270 0 Z', 'M -120 -70 V -230 H 40 V -70 Z', 'M -96 -205 H 16 V -140 H -96 Z', 'M 90 -70 V -420', 'M 90 -400 L 260 -140 M 90 -400 L -120 -230', 'M -86 -230 V -300 H -36 V -230']
  if (trait) {
    svg('path', { d: `${D[0]} ${D[1]}`, fill: '#fff', opacity: 0.16 }, g)
    const L = D.map((d) => svg('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 12, 'stroke-dasharray': '34 24', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g))
    return { g, L }
  }
  vol(g, D[0], '#e5505a', { hi: 0.3 }); vol(g, D[1], '#fff', { sh: 0.25 }); svg('path', { d: D[2], fill: '#6ac0f0' }, g)
  svg('path', { d: `${D[3]} ${D[4]}`, stroke: '#4a4a7a', 'stroke-width': 10, fill: 'none' }, g)
  return { g, L: [] }
}

/** Un feu tricolore réduit à son rouge, sur son mât. */
function feuRouge(p, x, y, s = 1) {
  const g = G(p, x, y, s)
  box(g, -9, -330, 18, 330, '#4a4f80', 6)
  box(g, -62, -480, 124, 170, '#1c2048', 26)
  box(g, -78, -492, 156, 194, 'none', 32, { stroke: '#fff', 'stroke-width': 9 })
  const r = svg('circle', { cx: 0, cy: -395, r: 44, fill: '#5a1f38' }, g)
  const h = glow(g, 0, -395, 300, '#ff2f45', 1)
  return (on) => { r.setAttribute('fill', on ? '#ff2f45' : '#5a1f38'); op(h, on ? 1 : 0) }
}

/** Le fleuve, le pont, la cabine et la frontière. */
export function fleuve(p) {
  const fond = svg('g', {}, p)
  box(fond, -400, -400, 1900, 2800, lg([[0, '#2a7fe8'], [0.34, '#7ac0ff'], [0.55, '#ffd9b0'], [0.68, '#ffb07a'], [1, '#ff9a8a']]))
  const sol = svg('g', {}, fond); glow(sol, 760, 940, 820, '#fff2b8', 1); svg('circle', { cx: 760, cy: 940, r: 92, fill: '#fffbe0' }, sol)
  const nu = Array.from({ length: 7 }, (_, i) => { const q = svg('g', {}, fond); for (const [x, r] of [[-120, 56], [-40, 92], [60, 78], [140, 48]]) svg('circle', { cx: x, cy: -r * 0.4, r, fill: '#fff' }, q); box(q, -170, -20, 350, 30, '#fff', 15); q.setAttribute('opacity', 0.82); return { q, x: i * 233, y: 210 + (i % 3) * 200 + (i % 2) * 60 } })
  // Trois plans de lointain, qui défilent plus ou moins vite.
  const colline = (seed, base, amp, c, n = 40) => { const r = rng(seed); const q = svg('g', {}, fond); let d = `M -3200 2600 V ${base}`; for (let x = -3200, k = 0; k < n; k++, x += 200) d += ` Q ${x + 100} ${(base - amp * (0.5 + r())).toFixed(0)} ${x + 200} ${(base - 20 * r()).toFixed(0)}`; svg('path', { d: `${d} V 2600 Z`, fill: c }, q); return q }
  const p1 = colline(3, 1080, 260, '#8f9cf0')
  const vil = svg('g', {}, fond)
  const rv = rng(12)
  for (let k = 0; k < 64; k++) {
    const x = -3100 + k * 108; const w = 84 + rv() * 40; const h = 110 + rv() * 210
    const c = ['#ff9a7a', '#ffd27a', '#8ad8c8', '#c8a0f0', '#ff94b4', '#94b8ff'][k % 6]
    vol(vil, `M ${x} 1240 V ${1110 - h} H ${x + w} V 1240 Z`, c, { sh: 0.28, hi: 0.15 })
    if (k % 3) svg('path', { d: `M ${x - 10} ${1112 - h} L ${x + w / 2} ${1050 - h} L ${x + w + 10} ${1112 - h} Z`, fill: '#e5505a' }, vil)
    let W = ''; for (let y = 1140 - h; y < 1180; y += 48) for (const f of [0.22, 0.6]) if (rv() < 0.7) W += `M ${(x + w * f).toFixed(0)} ${y.toFixed(0)} h 16 v 24 h -16 Z `
    svg('path', { d: W, fill: '#fff6d0', opacity: 0.85 }, vil)
  }
  const p2 = colline(7, 1200, 130, '#3fb08a')
  const g = svg('g', {}, p)
  // Les fonds : l'eau de derrière, puis les deux rives en coupe.
  const E0 = nappe(g, -RIVE - 20, RIVE + 20, LIT + 40, lg([[0, '#6fdcf8'], [1, '#2a6ad8']]))
  const poi = Array.from({ length: 7 }, (_, i) => { const q = svg('g', {}, g); svg('path', { d: 'M -34 0 Q 0 -24 34 0 Q 0 24 -34 0 Z M -30 0 L -56 -18 V 18 Z', fill: ['#ffb03a', '#ff7a8a', '#ffe27a'][i % 3] }, q); svg('circle', { cx: 18, cy: -4, r: 4, fill: '#22306e' }, q); return { q, i } })
  const terre = svg('g', {}, g)
  for (const s of [-1, 1]) {
    const x = s < 0 ? -14000 : RIVE; const w = 14000 - RIVE
    box(terre, x, 0, w, 2600, lg([[0, '#c88a6a'], [0.12, '#a8688a'], [0.4, '#6a4a88'], [1, '#2c2456']]))
    const r = rng(20 + s)
    for (let k = 0; k < 150; k++) { const q = 30 + r() * 70; svg('ellipse', { cx: s * (RIVE + 180 + r() * 12600), cy: 170 + r() * 1300, rx: q, ry: q * 0.6, fill: ['#e0a88a', '#7a5a9a', '#b87a9a'][k % 3], opacity: 0.55 }, terre) }
    // Le quai de pierre.
    for (let j = 0; j < 12; j++) for (let i = 0; i < 2; i++) box(terre, s < 0 ? -RIVE - 180 + i * 90 : RIVE + i * 90, 20 + j * 78, 84, 72, (i + j) % 2 ? '#e8dcf0' : '#d0c4e4', 8)
  }
  svg('path', { d: `M ${-RIVE - 20} ${LIT} Q 0 ${LIT - 70} ${RIVE + 20} ${LIT} V 2600 H ${-RIVE - 20} Z`, fill: lg([[0, '#e8c890'], [0.2, '#b88a8a'], [1, '#2c2456']]) }, terre)
  for (let k = 0; k < 16; k++) { const x = -680 + k * 92; svg('path', { d: `M ${x} ${LIT - 20} q -26 -60 6 -110 q 26 -50 -4 -100`, fill: 'none', stroke: k % 2 ? '#2fb88a' : '#4fd09a', 'stroke-width': 13, 'stroke-linecap': 'round' }, terre) }
  // La verdure derrière la route.
  const av = svg('g', {}, g)
  const ra = rng(31)
  for (let k = 0; k < 74; k++) {
    const x = k < 52 ? -13200 + k * 236 : RIVE + 420 + (k - 52) * 250
    if (Math.abs(x - CAB.x) < 420 || (x > -1700 && x < RIVE + 300)) continue
    const q = G(av, x + ra() * 90, 0, 0.8 + ra() * 0.6)
    box(q, -13, -170, 26, 170, '#8a5a5a', 6)
    if (k % 4 === 1) { box(q, -6, -420, 12, 420, '#4a4f80'); svg('path', { d: 'M 0 -414 Q 10 -450 90 -440', fill: 'none', stroke: '#4a4f80', 'stroke-width': 12 }, q); continue }
    for (const [a, b, r, c] of [[0, -250, 110, '#2fa878'], [-60, -200, 76, '#2a9470'], [56, -196, 80, '#4fc48a'], [-14, -300, 66, '#6ad89a']]) svg('circle', { cx: a, cy: b, r, fill: c }, q)
  }
  // La route.
  const route = (x, w) => { box(g, x, -14, w, 62, lg([[0, '#6a6494'], [1, '#3f3a68']])); box(g, x, -22, w, 12, '#f6f0ff'); }
  route(-14000, 14000 - RIVE); route(RIVE, 9000)
  let D = ''; for (let x = -13900; x < 9000; x += 210) if (x < -RIVE - 120 || x > RIVE) D += `M ${x} 12 h 110 `
  svg('path', { d: D, stroke: '#ffe9a0', 'stroke-width': 10, opacity: 0.9 }, g)
  const gl = svg('g', {}, g)
  let Gd = ''; for (let x = -13900; x < -1500; x += 170) Gd += `M ${x} -14 v -64 `
  svg('path', { d: Gd, stroke: '#c8d0ee', 'stroke-width': 13 }, gl); box(gl, -13960, -90, 12460, 26, '#f4f6ff', 8)
  // Le portique et le tablier, qui pivote sur la rive droite.
  const port = svg('g', {}, g)
  const cable = [0, 1].map(() => svg('path', { stroke: '#3a3f70', 'stroke-width': 9, fill: 'none' }, port))
  const tab = svg('g', {}, g)
  box(tab, -2 * RIVE, -14, 2 * RIVE, 74, lg([[0, '#ff7a5a'], [1, '#c8344e']]), 6)
  box(tab, -2 * RIVE, -26, 2 * RIVE, 18, '#5a5488'); box(tab, -2 * RIVE, -34, 2 * RIVE, 10, '#f6f0ff')
  for (let k = 0; k < 10; k++) svg('path', { d: `M ${-2 * RIVE + 10 + k * 152} 56 L ${-2 * RIVE + 86 + k * 152} -6 L ${-2 * RIVE + 160 + k * 152} 56`, fill: 'none', stroke: '#ffd0b8', 'stroke-width': 9, opacity: 0.8 }, tab)
  let Gt = ''; for (let k = 0; k <= 15; k++) Gt += `M ${-2 * RIVE + 14 + k * 100} -30 v -70 `
  svg('path', { d: Gt, stroke: '#ffe0d0', 'stroke-width': 10 }, tab); box(tab, -2 * RIVE, -112, 2 * RIVE, 16, '#fff', 8)
  const bout = svg('g', {}, tab); for (let k = 0; k < 4; k++) box(bout, -2 * RIVE + k * 34, -14, 17, 74, k % 2 ? '#fff' : '#ffc63a')
  vol(port, `M ${RIVE + 20} 0 L ${RIVE + 60} -1180 H ${RIVE + 170} L ${RIVE + 210} 0 H ${RIVE + 150} L ${RIVE + 136} -300 H ${RIVE + 92} L ${RIVE + 80} 0 Z`, '#ff6a5a', { sh: 0.35, hi: 0.3 })
  for (let k = 0; k < 5; k++) box(port, RIVE + 74, -1060 + k * 150, 84, 22, '#ffd0b8', 6)
  svg('circle', { cx: RIVE + 115, cy: -1190, r: 62, fill: '#ffc63a' }, port); svg('circle', { cx: RIVE + 115, cy: -1190, r: 26, fill: '#c8344e' }, port)
  svg('circle', { cx: RIVE + 6, cy: 20, r: 58, fill: '#3a3f70' }, g); svg('circle', { cx: RIVE + 6, cy: 20, r: 24, fill: '#ffc63a' }, g)
  // La frontière.
  const fro = G(g, 3300, 0)
  for (const x of [-420, 420]) box(fro, x - 24, -760, 48, 760, '#e8ecff', 10)
  box(fro, -500, -860, 1000, 200, '#2456d8', 26, { stroke: '#fff', 'stroke-width': 14 }); txt(fro, 'FRONTIÈRE', { y: -722, 'font-size': 146, fill: '#fff' })
  vol(fro, 'M 120 0 V -330 H 360 V 0 Z', '#ffd27a', { sh: 0.3 }); box(fro, 90, -372, 300, 50, '#e5505a', 12); box(fro, 160, -270, 160, 110, '#bfe9ff', 10)
  // La cabine, sur son pilier, et Maud derrière la vitre.
  const ca = G(g, CAB.x, CAB.y)
  vol(ca, 'M -150 330 L -110 1010 H 110 L 150 330 Z', '#f0e4f4', { sh: 0.35 }); for (let k = 0; k < 4; k++) box(ca, -40, 440 + k * 130, 80, 64, '#7ac0ff', 10)
  box(ca, -520, -340, 1040, 690, '#fff4e4', 34); box(ca, -570, -400, 1140, 84, '#ff6a5a', 24)
  box(ca, 380, -640, 14, 250, '#4a4f80'); const an = svg('circle', { cx: 387, cy: -648, r: 20, fill: '#ff2f45' }, ca)
  box(ca, -300, -560, 600, 150, '#2456d8', 24, { stroke: '#fff', 'stroke-width': 10 }); txt(ca, 'CABINE DU PONT', { y: -462, 'font-size': 66, fill: '#fff' })
  const cc = clip([['rect', { x: -470, y: -290, width: 940, height: 590, rx: 20 }]])
  const ci = svg('g', { 'clip-path': cc.url }, ca)
  box(ci, -470, -290, 940, 590, lg([[0, '#4a7af0'], [1, '#2a3a9a']]))
  box(ci, -440, -262, 372, 290, '#0c1238', 18)
  const ec = svg('g', { 'clip-path': clip([['rect', { x: -424, y: -246, width: 340, height: 258, rx: 10 }]]).url }, ci)
  box(ec, -424, -246, 340, 258, lg([[0, '#9fdcff'], [1, '#ffd0a0']])); box(ec, -424, -60, 340, 80, '#5a5488')
  const ea = berline(ec, '#4a3a8a', { gens: false })
  txt(ec, 'CAM 02', { x: -356, y: -208, 'font-size': 30, fill: '#fff' })
  const al = svg('g', {}, ci); box(al, -432, -254, 356, 274, 'none', 16, { stroke: '#ff2f45', 'stroke-width': 16 }); box(al, -404, -34, 300, 52, '#ff2f45', 10); txt(al, 'RECHERCHÉE', { x: -254, y: 6, 'font-size': 42, fill: '#fff' })
  const mg = svg('g', {}, ci); const ma = makePerson(mg, { ...MAUD, rim: '#cfe0ff' })
  vol(ci, 'M -480 320 V 190 L -420 150 H 480 V 320 Z', '#2a3580', { hi: 0.35 })
  const vo = Array.from({ length: 9 }, (_, k) => svg('circle', { cx: -400 + k * 44, cy: 216 + (k % 2) * 40, r: 12, fill: ['#59e0a0', '#ffc63a', '#ff6a7a'][k % 3] }, ci))
  const lev = G(ci, 372, 210)
  box(lev, -70, -14, 140, 50, '#141a4a', 16); const lb = svg('g', {}, lev); box(lb, -12, -190, 24, 200, '#dfe6fa', 10); svg('circle', { cy: -196, r: 40, fill: '#ff2f45' }, lb); svg('circle', { cx: -12, cy: -210, r: 11, fill: '#fff', opacity: 0.8 }, lb)
  const mic = svg('g', {}, ci); svg('path', { d: 'M 190 190 Q 180 100 220 60', fill: 'none', stroke: '#141a4a', 'stroke-width': 14 }, mic); box(mic, 198, 0, 56, 84, '#c8d0ee', 26)
  const ond = Array.from({ length: 3 }, () => svg('circle', { cx: 226, cy: 40, fill: 'none', stroke: '#fff', 'stroke-width': 8 }, ci))
  // La bulle de l'annonce.
  const bu = svg('g', {}, ca)
  svg('path', { d: 'M -480 -900 Q -520 -900 -520 -860 V -700 Q -520 -660 -480 -660 H 60 L 100 -578 L 190 -660 H 480 Q 520 -660 520 -700 V -860 Q 520 -900 480 -900 Z', fill: '#fff' }, bu)
  txt(bu, 'UN BATEAU ARRIVE !', { x: 0, y: -748, 'font-size': 96, fill: '#2456d8' })
  // Barrière, feu et sirène, devant le vide.
  const feu = feuRouge(g, -1700, 0, 1.15)
  const bar = G(g, -930, 0); box(bar, -24, -170, 48, 170, '#ffc63a', 10); const bb = svg('g', {}, bar); for (let k = 0; k < 7; k++) box(bb, 0, -626 + k * 70, 26, 70, k % 2 ? '#fff' : '#e5344e', 4); bb.setAttribute('transform', 'translate(-13 -140)')
  const croix = G(g, -930, -480); const cq = svg('g', {}, croix); svg('circle', { r: 150, fill: '#fff' }, cq); svg('path', { d: 'M -72 -72 L 72 72 M 72 -72 L -72 72', stroke: '#e5344e', 'stroke-width': 46, 'stroke-linecap': 'round' }, cq)
  const fant = bateau(g, true)
  const pq = svg('g', {}, g); txt(pq, '?', { y: 0, 'font-size': 300, fill: '#fff', stroke: '#2456d8', 'stroke-width': 26, 'paint-order': 'stroke' })
  const E1 = nappe(g, -RIVE, RIVE, LIT + 40, lg([[0, '#5ad0f8', 0.55], [1, '#1f5ac8', 0.75]]))
  const mo = motard(g)
  const au = berline(g)
  const fum = Array.from({ length: 16 }, (_, i) => ({ e: svg('circle', { fill: '#fff' }, g), i }))
  const trc = svg('path', { stroke: '#1c1838', 'stroke-width': 14, opacity: 0.7, fill: 'none' }, g); g.insertBefore(trc, mo.g)
  // La cote : un mètre.
  const cote = svg('g', {}, g)
  svg('path', { d: `M ${-RIVE - 100} -330 V 10 M ${-RIVE} -330 V 10`, stroke: '#fff', 'stroke-width': 9, 'stroke-dasharray': '18 12' }, cote)
  const c1 = G(cote, -RIVE - 50, -400); const cb = svg('g', {}, c1); box(cb, -190, -70, 380, 134, '#e5344e', 28, { stroke: '#fff', 'stroke-width': 11 }); txt(cb, '1 MÈTRE', { y: 26, 'font-size': 78, fill: '#fff' })
  const vit = Array.from({ length: 14 }, (_, i) => ({ e: box(g, 0, 0, 260, 9, '#fff', 4, { opacity: 0.5 }), i }))
  const moue = Array.from({ length: 6 }, (_, i) => ({ e: svg('path', { fill: 'none', stroke: '#fff', 'stroke-width': 11, 'stroke-linecap': 'round' }, g), i }))
  return {
    g,
    /**
     * cam ; auto { x, v, frein, … } ; angle : le tablier, en degrés ; rouge : le feu ;
     * maud : pose ; levier 0…1 ; bulle, recon, fantome, croixT, metre : 0…1 ; moto : { x } ou null.
     */
    update(t, { cam: c, sx = 540, sy = 960, rot = 0, auto: a = null, angle = 0, rouge = false, maud = {}, levier = 0, bulle = 0, recon = 0, fantome = 0, croixT = 0, metre = 0, moto: m = null }) {
      g.setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${rot.toFixed(3)}) scale(${c.z.toFixed(4)}) translate(${(-c.cx).toFixed(1)} ${(-c.cy).toFixed(1)})`)
      // L'horizon suit la hauteur de la route, adouci ; les plans défilent.
      const hy = clamp(sy + (0 - c.cy) * c.z * 0.55, 300, 2400) - 1130
      const px = c.cx * c.z
      tr(sol, 0, hy * 0.35); tr(p1, 540 - px * 0.05, hy * 0.6); tr(vil, 540 - px * 0.1, hy * 0.85); tr(p2, 540 - px * 0.17, hy)
      nu.forEach(({ q, x, y }, i) => tr(q, ((((x + t * (16 + i * 3) - px * 0.03) % 1640) + 1640) % 1640) - 280, y + hy * 0.12, 0.9 + 0.1 * (i % 3)))
      const vis = (x, y, w) => Math.abs(x - c.cx) * c.z < 560 + w * c.z && Math.abs(y - c.cy) * c.z < 1000 + w * c.z
      tab.setAttribute('transform', `translate(${RIVE} 0) rotate(${angle.toFixed(3)})`)
      const th = (angle * Math.PI) / 180
      cable.forEach((e, k) => { const L = [1480, 760][k]; const [X, Y] = [RIVE - L * Math.cos(th) - 100 * Math.sin(th) * 0, -100 * Math.cos(th) - L * Math.sin(th)]; e.setAttribute('d', `M ${RIVE + 100} -1190 L ${X.toFixed(1)} ${Y.toFixed(1)}`) })
      if (vis(0, 500, 1200)) {
        E0(t, EAU - 14, 12, 1.9, 1.4); E1(t, EAU + 14, 13, 2.4)
        poi.forEach(({ q, i }) => { const u = ((t * (60 + 14 * i) + i * 330) % 1500) - 750; tr(q, i % 2 ? u : -u, 480 + (i * 97) % 330 + 14 * Math.sin(t * 2 + i), i % 2 ? 1 : 1, 0); q.setAttribute('transform', `${q.getAttribute('transform')} scale(${i % 2 ? 1 : -1} 1)`) })
      }
      feu(rouge && Math.sin(t * 14) > -0.4)
      cq.setAttribute('transform', `scale(${(croixT > 0 ? ease.back(2)(clamp(croixT)) : 0.001).toFixed(3)})`)
      op(fant.g, fantome); op(pq, fantome)
      if (fantome > 0) { tr(fant.g, -40 + 12 * Math.sin(t * 1.3), EAU + 24 + 12 * Math.sin(t * 2), 1.75, 2.4 * Math.sin(t * 1.7)); fant.L.forEach((e) => e.setAttribute('stroke-dashoffset', (-t * 70).toFixed(1))); tr(pq, 40, EAU - 830 + 18 * Math.sin(t * 3), ease.back(2)(clamp(fantome)), 6 * Math.sin(t * 2.2)) }
      const vc = vis(CAB.x, CAB.y, 700)
      ca.setAttribute('display', vc || vis(CAB.x, -300, 400) ? 'inline' : 'none')
      if (vc) {
        op(an, Math.sin(t * 9) > 0 ? 1 : 0.25)
        vo.forEach((e, k) => op(e, 0.4 + 0.6 * (Math.sin(t * (2 + k * 0.4) + k) > 0 ? 1 : 0)))
        ea.update(t, { x: -254 + 10 * Math.sin(t * 3), y: -34, s: 0.5, rot: t * 900 })
        op(al, recon > 0 && Math.sin(t * 16) > -0.5 ? 1 : 0)
        lb.setAttribute('transform', `rotate(${lerp(-12, 46, levier).toFixed(1)})`)
        ond.forEach((e, k) => { const u = (t * 1.5 + k / 3) % 1; e.setAttribute('r', (30 + 130 * u).toFixed(1)); op(e, bulle > 0 && bulle < 3 ? 0.8 * (1 - u) : 0) })
        ma.update(t, { x: 40, y: 60, scale: 0.8, brows: 'worried', look: [-0.8, 0], turn: -0.3, tilt: 2 * Math.sin(t * 2), mouth: 0.05, seed: 0.8, ...maud })
        bu.setAttribute('transform', `translate(100 -578) scale(${(bulle > 0 ? ease.back(1.8)(clamp(bulle)) : 0.001).toFixed(3)}) translate(-100 578)`)
      }
      au.g.setAttribute('display', a ? 'inline' : 'none')
      if (a) au.update(t, a)
      const fre = a?.frein ?? 0
      op(trc, a?.trace ? 0.75 : 0); if (a?.trace) trc.setAttribute('d', `M ${a.trace} 2 H ${(a.x - 100).toFixed(0)}`)
      fum.forEach(({ e, i }) => { const u = (t * 1.6 + i / 16) % 1; op(e, a && fre > 0.05 ? 0.75 * (1 - u) * Math.min(1, fre * 1.5) : 0); if (a) { e.setAttribute('cx', (a.x + (i % 2 ? -150 : 150) - 200 * u * (0.6 + (i % 5) * 0.2)).toFixed(1)); e.setAttribute('cy', (-20 - 90 * u * (0.4 + (i % 4) * 0.25)).toFixed(1)); e.setAttribute('r', (16 + 62 * u).toFixed(1)) } })
      vit.forEach(({ e, i }) => { const v = a?.v ?? 0; op(e, 0.55 * v); if (v && a) { const u = (t * (2.4 + (i % 5) * 0.4) + i * 0.37) % 1; e.setAttribute('x', (a.x + 1000 - 2300 * u).toFixed(1)); e.setAttribute('y', (-330 - (i * 83) % 560).toFixed(1)) } })
      mo.g.setAttribute('display', m ? 'inline' : 'none')
      if (m) mo.update(t, m)
      op(cote, metre > 0 ? 1 : 0); cb.setAttribute('transform', `scale(${(metre > 0 ? ease.back(2.2)(clamp(metre)) : 0.001).toFixed(3)}) rotate(-3)`)
      moue.forEach(({ e, i }) => { const x = -1500 + ((t * (70 + i * 16) + i * 620) % 4200); const y = -900 - (i * 131) % 700 + 30 * Math.sin(t + i); const f = 26 * Math.sin(t * 7 + i); e.setAttribute('d', `M ${(x - 52).toFixed(1)} ${(y - f).toFixed(1)} Q ${(x - 22).toFixed(1)} ${(y - 22).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)} Q ${(x + 22).toFixed(1)} ${(y - 22).toFixed(1)} ${(x + 52).toFixed(1)} ${(y - f).toFixed(1)}`) })
    },
  }
}

// ============================================ les plans du duel (fenêtre 1120 × 720)

const decor = (g, a, b) => box(g, -560, -360, 1120, 720, lg([[0, a], [1, b]]))
const plaque = (p, x, y, s, px, fill, r = -3, col = '#fff') => { const q = G(p, x, y); const k = svg('g', {}, q); const w = s.length * px * 0.62 + 70; soft(k, 6, 14, w * 0.6, px, 0.45); box(k, -w / 2, -px * 0.82, w, px * 1.56, fill, px * 0.3, { stroke: '#fff', 'stroke-width': 9 }); txt(k, s, { y: px * 0.34, 'font-size': px, fill: col }); return (t, a) => k.setAttribute('transform', `scale(${pop(t, a).toFixed(3)}) rotate(${r})`) }

/** 05 · la minute de trop : la frontière franchie. */
export function minute(p) {
  const g = svg('g', {}, p)
  decor(g, '#7ac8ff', '#ffe0b0')
  svg('path', { d: 'M -560 150 Q -300 40 0 120 T 560 90 V 360 H -560 Z', fill: '#4fc48a' }, g)
  box(g, -560, 190, 1120, 90, '#5a5488'); box(g, -560, 180, 1120, 12, '#fff'); box(g, -560, 280, 1120, 80, '#3f3a68')
  const di = svg('g', {}, g); for (let k = 0; k < 9; k++) box(di, k * 180, 232, 90, 9, '#ffe9a0')
  const f = svg('g', {}, g); for (const x of [-190, 190]) box(f, x - 12, -160, 24, 350, '#e8ecff', 5); box(f, -230, -230, 460, 104, '#2456d8', 16, { stroke: '#fff', 'stroke-width': 9 }); txt(f, 'FRONTIÈRE', { y: -152, 'font-size': 76, fill: '#fff' })
  const a0 = berline(g)
  const H = G(g, -330, -115, 0.86); const hq = svg('g', {}, H)
  soft(hq, 6, 12, 170, 170, 0.4); svg('circle', { r: 136, fill: '#fff', stroke: '#e5344e', 'stroke-width': 20 }, hq)
  for (let k = 0; k < 12; k++) box(hq, -5, -116, 10, 24, '#22306e', 3, { transform: `rotate(${k * 30})` })
  const ar = svg('path', { fill: '#ff8a9a', opacity: 0.55 }, hq); const ai = box(hq, -6, -104, 12, 116, '#e5344e', 6); svg('circle', { r: 15, fill: '#22306e' }, hq)
  const pl = plaque(g, 262, -60, 'TROP TARD', 60, '#e5344e', 4)
  return { g, update(t, { t0, a, b }) {
    const u = clamp((t - t0) / (b - t0))
    di.setAttribute('transform', `translate(${(-620 - ((t * 900) % 180)).toFixed(1)} 0)`)
    tr(f, lerp(900, 60, ease.out2(clamp((t - a + 0.5) / 0.7))) - 260 * clamp((t - b) / 0.9), 0)
    a0.update(t, { x: lerp(-90, 250, clamp((t - a) / 1.6)), y: 236, s: 0.94, rot: t * 1000 })
    ai.setAttribute('transform', `rotate(${(360 * u).toFixed(1)})`)
    const q = u * Math.PI * 2; ar.setAttribute('d', u > 0.01 && u < 0.999 ? `M 0 0 V -104 A 104 104 0 ${u > 0.5 ? 1 : 0} 1 ${(104 * Math.sin(q)).toFixed(1)} ${(-104 * Math.cos(q)).toFixed(1)} Z` : '')
    tr(hq, 0, 0, 1 + 0.03 * Math.sin(t * 18)); pl(t, b)
  } }
}

/** 07 · l'homme détale ; le soir, Lilou est dans les bras de sa mère. */
export function fuite(p) {
  const g = svg('g', {}, p)
  const A = svg('g', {}, g)
  decor(A, '#7ac8ff', '#ffd0a0')
  svg('path', { d: 'M -560 160 Q -200 60 100 130 T 560 90 V 360 H -560 Z', fill: '#4fc48a' }, A)
  box(A, -560, 210, 1120, 150, '#5a5488'); box(A, -560, 200, 1120, 12, '#fff')
  const vo = berline(A)
  const h = svg('g', {}, A)
  const jb = [0, 1].map(() => svg('path', { fill: 'none', stroke: '#2a2a42', 'stroke-width': 46, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, h))
  const br = [0, 1].map(() => svg('path', { fill: 'none', stroke: '#4a4a62', 'stroke-width': 42, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, h))
  h.insertBefore(br[0], jb[0])
  vol(h, 'M -50 60 C -74 -10 -48 -110 10 -122 C 70 -122 88 -60 62 -4 L 36 66 Q -8 84 -50 60 Z', '#4a4a62', { hi: 0.25 }); h.append(br[1])
  const mn = [0, 1].map(() => svg('circle', { r: 24, fill: '#e0b494' }, h))
  const hc = svg('g', { 'clip-path': clip([['rect', { x: -300, y: -520, width: 700, height: 418 }]]).url }, h); const ho = makePerson(hc, { ...HOMME, rim: '#fff' })
  const po = Array.from({ length: 6 }, (_, i) => ({ e: svg('circle', { fill: '#fff' }, A), i }))
  const B = svg('g', {}, g)
  decor(B, '#ffb98a', '#c8608a'); glow(B, 0, 0, 620, '#ffe6a8', 0.9)
  box(B, 230, -280, 260, 280, '#fff', 16); box(B, 248, -262, 224, 244, lg([[0, '#2a3a9a'], [1, '#7a5ac8']]), 8); svg('circle', { cx: 410, cy: -200, r: 26, fill: '#fff6c8' }, B); box(B, 354, -262, 12, 244, '#fff')
  const m = motes(B, { seed: 4, n: 18, x: -540, y: -340, w: 1080, h: 680, color: '#fff2c0', size: 7 })
  const me = makePerson(B, { ...MERE, rim: '#fff0c8' }); const li = makePerson(B, { ...LILOU, rim: '#fff0c8' })
  const pl = plaque(B, 0, 200, 'CHEZ SA MÈRE', 70, '#1f9a6a', -2)
  return { g, update(t, { a, b, c }) {
    const s = t >= b; op(A, s ? 0 : 1); op(B, s ? 1 : 0)
    if (!s) {
      vo.update(t, { x: -250, y: 262, s: 0.98, rot: 0, vide: t > a - 0.25, lilou: { look: [0.9, 0], brows: 'surprised' }, frein: 0.001 })
      const u = clamp((t - a + 0.25) / 1.15); op(h, u > 0 ? 1 : 0)
      const X = lerp(20, 760, u); const f = t * 17
      tr(h, X, 86 - 20 * Math.abs(Math.sin(f)), 0.68, 7)
      br.forEach((e, k) => { const q = Math.sin(f + (1 - k) * Math.PI); const cx = 20 + 74 * q; const mx = cx + 62; const my = -12 - 34 * q; e.setAttribute('d', `M 18 -86 L ${cx.toFixed(1)} ${(-14 + 10 * q).toFixed(1)} L ${mx.toFixed(1)} ${my.toFixed(1)}`); mn[k].setAttribute('cx', (mx + 12).toFixed(1)); mn[k].setAttribute('cy', (my - 6).toFixed(1)); op(mn[k], k ? 1 : 0) })
      jb.forEach((e, k) => { const q = Math.sin(f + k * Math.PI); e.setAttribute('d', `M ${k * 30 - 15} 40 L ${(60 * q + 20).toFixed(1)} 150 L ${(130 * q - 30).toFixed(1)} ${(250 - 60 * Math.max(0, -q)).toFixed(1)}`) })
      ho.update(t, { x: 26, y: -130, scale: 0.66, brows: 'worried', mouth: 0.5, look: [0.9, 0], turn: 0.6, seed: 1.2 })
      po.forEach(({ e, i }) => { const q = (t * 2.2 + i / 6) % 1; e.setAttribute('cx', (X - 40 - 120 * q).toFixed(1)); e.setAttribute('cy', (258 - 30 * q).toFixed(1)); e.setAttribute('r', (12 + 26 * q).toFixed(1)); op(e, u > 0 ? 0.7 * (1 - q) : 0) })
    } else {
      m(t); const w = 3 * Math.sin(t * 1.8)
      me.update(t, { x: -110, y: 66, scale: 0.88, brows: 'happy', smile: 0.8, look: [0.6, 0.7], tilt: 7 + w * 0.5, seed: 0.3 })
      li.update(t, { x: 116, y: 130, scale: 0.76, brows: 'happy', smile: 0.9, mouth: 0.15, look: [-0.6, -0.5], tilt: -8 + w * 0.5, seed: 0.9 })
      pl(t, c)
    }
  } }
}

/** 08 · la moto arrive trop vite ; puis Bastien, dans son fauteuil. */
export function bastien(p) {
  const g = svg('g', {}, p)
  const A = svg('g', {}, g)
  decor(A, '#8a9af0', '#ffb8a0')
  svg('path', { d: 'M -560 140 Q -200 40 100 120 T 560 70 V 360 H -560 Z', fill: '#3f9a8a' }, A)
  box(A, -560, 196, 1120, 170, '#5a5488'); box(A, -560, 186, 1120, 12, '#fff')
  const vo = berline(A); const mo = motard(A)
  const vi = Array.from({ length: 10 }, (_, i) => ({ e: box(A, 0, 0, 220, 8, '#fff', 4), i }))
  const fu = Array.from({ length: 10 }, (_, i) => ({ e: svg('circle', { fill: '#fff' }, A), i }))
  const bl = box(g, -560, -360, 1120, 720, '#fff', 0, { opacity: 0 })
  const B = svg('g', {}, g)
  decor(B, '#a8c0f0', '#7a7ac8')
  box(B, -500, -270, 300, 300, '#fff', 14); box(B, -482, -252, 264, 264, lg([[0, '#8fd0ff'], [1, '#ffe0c0']]), 6); box(B, -356, -252, 12, 264, '#fff')
  const fa = svg('g', {}, B)
  box(fa, -200, -90, 400, 440, '#2a3466', 44); for (const x of [-226, 180]) box(fa, x, -130, 46, 110, '#4a5490', 20)
  const e = makePerson(B, { ...BASTIEN, rim: '#fff' })
  for (const x of [-300, 300]) { svg('circle', { cx: x, cy: 320, r: 170, fill: 'none', stroke: '#22264e', 'stroke-width': 26 }, B); svg('circle', { cx: x, cy: 320, r: 138, fill: 'none', stroke: '#dfe6fa', 'stroke-width': 8 }, B); for (let k = 0; k < 8; k++) box(B, x - 3, 190, 6, 130, '#c8d0ee', 2, { transform: `rotate(${k * 45} ${x} 320)` }) }
  const p1 = plaque(B, 330, -168, 'BASTIEN', 54, '#2456d8', 3); const p2 = plaque(B, 330, -66, '24 ANS', 60, '#e5344e', -3)
  return { g, update(t, { a, b, c, f }) {
    const s = t >= b; op(A, s ? 0 : 1); op(B, s ? 1 : 0); op(bl, s ? 0.9 * (1 - clamp((t - b) / 0.3)) : 0)
    if (!s) {
      vo.update(t, { x: 380, y: 262, s: 0.8, rot: 0, frein: 1, vide: false })
      const u = clamp((t - a) / (b - a)); const X = lerp(-640, 40, ease.out2(u))
      mo.update(t, { x: X, y: 290, s: 1.35, rz: -9 * clamp((u - 0.45) / 0.3) })
      vi.forEach(({ e: v, i }) => { const q = (t * 3 + i * 0.31) % 1; v.setAttribute('x', (560 - 1500 * q).toFixed(1)); v.setAttribute('y', (-300 + (i * 61) % 420).toFixed(1)); op(v, 0.6) })
      fu.forEach(({ e: v, i }) => { const q = (t * 2 + i / 10) % 1; v.setAttribute('cx', (X - 60 - 190 * q).toFixed(1)); v.setAttribute('cy', (286 - 60 * q).toFixed(1)); v.setAttribute('r', (12 + 46 * q).toFixed(1)); op(v, u > 0.4 ? 0.75 * (1 - q) : 0) })
    } else {
      const triste = t > f
      e.update(t, { x: 0, y: 120, scale: 0.98, brows: 'sad', look: triste ? [0, 0.9] : [0.2, 0], nod: triste ? 0.8 : 0, tilt: 2 * Math.sin(t * 1.4), mouth: 0, seed: 0.7 })
      p1(t, b + 0.1); p2(t, c)
    }
  } }
}

/** 09 · la caméra du pont : le rouge, depuis neuf secondes. */
export function camera(p) {
  const g = svg('g', {}, p)
  decor(g, '#5a6ac8', '#c88ab0')
  svg('path', { d: 'M -560 150 Q -200 60 100 130 T 560 90 V 360 H -560 Z', fill: '#3f8a8a' }, g)
  box(g, -560, 230, 1120, 140, '#4a447a'); box(g, -560, 220, 1120, 11, '#fff')
  const gr = G(g, -270, 300, 1.12); const f = feuRouge(gr, 0, 0)
  const ch = G(g, 200, 0); const cq = svg('g', {}, ch)
  const n = txt(cq, '0', { y: 110, 'font-size': 400, fill: '#fff', stroke: '#1c2048', 'stroke-width': 30, 'paint-order': 'stroke' }); const s = plaque(g, 170, 196, 'SECONDES AU ROUGE', 46, '#e5344e', -2)
  for (let k = 0; k < 36; k++) box(g, -560, -360 + k * 20, 1120, 5, '#0a1240', 0, { opacity: 0.16 })
  box(g, -540, -340, 1080, 680, 'none', 20, { stroke: '#fff', 'stroke-width': 7, opacity: 0.85 })
  const r = svg('circle', { cx: -488, cy: -290, r: 17, fill: '#ff2f45' }, g); txt(g, 'REC · CAM 02', { x: -310, y: -274, 'font-size': 46, fill: '#fff' }); const h = txt(g, '', { x: 390, y: -274, 'font-size': 46, fill: '#fff' })
  return { g, update(t, { a, b, c }) {
    f(t > a && Math.sin(t * 12) > -0.6); op(r, Math.sin(t * 7) > 0 ? 1 : 0.15)
    const u = clamp((t - a) / (b - a)); const k = Math.min(9, Math.floor(u * 9.99)); n.textContent = String(k); h.textContent = `17:42:0${k}`
    cq.setAttribute('transform', `scale(${(1 + 0.12 * Math.exp(-((u * 9.99) % 1) * 5) * (u < 1 ? 1 : 0)).toFixed(3)})`); s(t, c)
  } }
}

/** 10 · l'appel à la police, après coup. */
export function appel(p) {
  const g = svg('g', {}, p)
  decor(g, '#6a8af0', '#2f3f98')
  const e = makePerson(g, { ...MAUD, rim: '#cfe0ff' })
  const L = [['17:42', 'LE PONT SE LÈVE', '#ff7a3a'], ['17:43', 'POLICE APPELÉE', '#e5344e']].map(([h, s, c], k) => { const q = G(g, 190, -135 + k * 178, 0.92); const i = svg('g', {}, q); soft(i, 6, 14, 330, 90, 0.4); box(i, -310, -84, 620, 168, '#fff', 26); box(i, -310, -84, 190, 168, c, 26); txt(i, h, { x: -215, y: 20, 'font-size': 60, fill: '#fff' }); txt(i, s, { x: 96, y: 16, 'font-size': 44, fill: '#22306e' }); return i })
  const pl = plaque(g, 190, 196, 'TROP TARD ?', 60, '#e5344e', -3)
  return { g, update(t, { a, b, c }) {
    e.update(t, { x: -330, y: 110, scale: 0.98, brows: 'worried', look: [0.8, 0.1], turn: 0.3, mouth: t > b ? 0.4 * Math.abs(Math.sin(t * 9)) : 0.03, tilt: 3 * Math.sin(t * 3), armL: t > b - 0.2 ? [0.5, 2.6] : null, handL: 'fist', seed: 0.8 })
    ;[a, b].forEach((x, k) => L[k].setAttribute('transform', `scale(${pop(t, x).toFixed(3)}) rotate(${k ? 1.5 : -1.5})`)); pl(t, c)
  } }
}

/** 11 · la carte : douze kilomètres d'un côté, deux de l'autre. */
export function carte(p) {
  const g = svg('g', {}, p)
  decor(g, '#dff4d8', '#a8dcb0')
  const r = rng(6); for (let k = 0; k < 26; k++) svg('circle', { cx: -540 + r() * 1080, cy: -340 + r() * 680, r: 20 + r() * 34, fill: '#8ccf98', opacity: 0.7 }, g)
  svg('path', { d: 'M 130 -380 Q 210 -120 150 40 T 210 380', fill: 'none', stroke: '#5ac0f0', 'stroke-width': 74 }, g)
  const Y = 60
  box(g, -560, Y - 24, 1120, 48, '#fff'); box(g, -560, Y - 16, 1120, 32, '#6a6494')
  box(g, 400, -360, 160, 720, '#ffd27a', 0, { opacity: 0.75 }); svg('path', { d: 'M 400 -360 V 360', stroke: '#e5344e', 'stroke-width': 12, 'stroke-dasharray': '34 20' }, g)
  txt(g, 'FRONTIÈRE', { x: 0, y: 0, 'font-size': 56, fill: '#b3142a', transform: 'translate(468 60) rotate(-90)' })
  const seg = [[-400, 250, '#2456d8'], [250, 400, '#e5344e']].map(([a, b, c]) => ({ e: svg('path', { stroke: c, 'stroke-width': 26, 'stroke-linecap': 'round' }, g), a, b }))
  const po = G(g, -400, Y); const pg = svg('g', {}, po); vol(pg, 'M -62 26 V -30 L -36 -72 H 34 L 62 -30 V 26 Z', '#fff', { sh: 0.25 }); box(pg, -62, -26, 124, 30, '#2456d8'); txt(pg, 'POLICE', { y: -3, 'font-size': 27, fill: '#fff' }); const gy = glow(pg, 0, -84, 130, '#3a7bff', 1)
  const pin = G(g, 250, Y); const pi = svg('g', {}, pin); svg('path', { d: 'M 0 0 C -70 -90 -64 -160 0 -160 C 64 -160 70 -90 0 0 Z', fill: '#4a3a8a', stroke: '#fff', 'stroke-width': 9 }, pi); svg('circle', { cy: -106, r: 24, fill: '#fff' }, pi)
  const a1 = plaque(g, -110, -110, '12 KM', 130, '#2456d8', -3); const a2 = plaque(g, 270, 172, '2 KM', 108, '#e5344e', 4)
  return { g, update(t, { a, b }) {
    const u = [clamp((t - a + 0.5) / 0.6), clamp((t - b + 0.15) / 0.25)]
    seg.forEach((s, k) => { op(s.e, u[k] > 0 ? 1 : 0); s.e.setAttribute('d', `M ${k ? s.a : s.b} ${Y} H ${lerp(k ? s.a : s.b, k ? s.b : s.a, u[k]).toFixed(1)}`) })
    op(gy, Math.sin(t * 13) > 0 ? 1 : 0.15); tr(pi, 0, -14 * Math.abs(Math.sin(t * 5))); a1(t, a); a2(t, b)
  } }
}

/** 12 · deux vies à pile ou face. */
export function piece(p) {
  const g = svg('g', {}, p)
  decor(g, '#8a6ae0', '#3a2a88'); glow(g, 0, 0, 560, '#ffe27a', 0.8)
  const rs = Array.from({ length: 12 }, (_, k) => svg('path', { d: 'M 0 0 L -60 -900 L 60 -900 Z', fill: '#fff', opacity: 0.1, transform: `rotate(${k * 30})` }, g))
  const c = svg('g', {}, g)
  const tr0 = svg('ellipse', { rx: 270, ry: 270, fill: '#b8741a' }, c); void tr0
  const F = [LILOU, BASTIEN].map((q, k) => {
    const f = svg('g', {}, c)
    svg('circle', { r: 270, fill: lg([[0, '#ffe88a'], [1, '#f0a02a']]) }, f); svg('circle', { r: 236, fill: 'none', stroke: '#b8741a', 'stroke-width': 12, 'stroke-dasharray': '6 16' }, f)
    const w = svg('g', { 'clip-path': clip([['circle', { r: 214 }]]).url }, f); box(w, -220, -220, 440, 440, k ? '#8ac0ff' : '#ffc0d8')
    const e = makePerson(w, { ...q, rim: '#fff' }); return { f, e }
  })
  return { g, update(t, { a, b }) {
    rs.forEach((e, k) => e.setAttribute('transform', `rotate(${(k * 30 + t * 24).toFixed(1)})`))
    const an = t < b ? (t - a) * 13 : (b - a) * 13 + (t - b) * 5
    const cs = Math.cos(an); const y = -40 * Math.abs(Math.sin((t - a) * 3.4))
    c.setAttribute('transform', `translate(0 ${y.toFixed(1)}) scale(0.88 ${(0.88 * Math.max(0.05, Math.abs(cs))).toFixed(3)}) rotate(${(4 * Math.sin(t * 2)).toFixed(1)})`)
    F.forEach(({ f, e }, k) => { const on = (cs >= 0) === (k === 0); f.setAttribute('display', on ? 'inline' : 'none'); if (on) e.update(t, { x: 0, y: k ? 116 : 104, scale: 0.86, brows: 'worried', mouth: 0.1, look: [0, 0], seed: 0.5 + k }) })
  } }
}

/** 13 · dans la boîte à gants : le faux passeport. */
export function passeport(p) {
  const g = svg('g', {}, p)
  const A = svg('g', {}, g)
  decor(A, '#5a4a9a', '#2a2258')
  box(A, -470, -190, 940, 480, '#1a1540', 46); box(A, -430, -150, 860, 400, '#0e0b28', 30)
  const po = svg('g', {}, A)
  soft(po, 10, 20, 260, 200, 0.6); box(po, -220, -150, 440, 300, '#b3243e', 24); txt(po, 'PASSEPORT', { y: -70, 'font-size': 62, fill: '#ffd98a' }); svg('circle', { cy: 40, r: 56, fill: 'none', stroke: '#ffd98a', 'stroke-width': 10 }, po); svg('path', { d: 'M -56 40 H 56 M 0 -16 V 96 M -34 -4 Q 0 40 -34 84 M 34 -4 Q 0 40 34 84', stroke: '#ffd98a', 'stroke-width': 7, fill: 'none' }, po)
  const lum = svg('path', { d: 'M -700 -420 L -160 -190 L 260 240 L -240 320 Z', fill: lg([[0, '#fff6c8', 0.75], [1, '#fff6c8', 0.12]]), ...screen }, A); void lum
  const vol0 = svg('g', {}, A); vol(vol0, 'M -480 -200 H 480 V 300 H -480 Z', '#6a5aa8', { hi: 0.25 }); box(vol0, -90, -160, 180, 44, '#2a2258', 20)
  const pf = plaque(A, 250, -165, 'FAUX', 96, '#e5344e', 7)
  const B = svg('g', {}, g)
  decor(B, '#b3243e', '#6a1030')
  const v = svg('g', {}, B)
  box(v, -520, -300, 1040, 600, '#fff6ea', 26); box(v, -520, -300, 1040, 74, '#b3243e', 26); txt(v, 'PASSEPORT', { y: -246, 'font-size': 50, fill: '#ffd98a' })
  const cl = clip([['rect', { x: -470, y: -190, width: 400, height: 440, rx: 14 }]]); const q = svg('g', { 'clip-path': cl.url }, v); box(q, -470, -190, 400, 440, lg([[0, '#bfe6ff'], [1, '#7ab0f0']])); const e = makePerson(q, { ...LILOU, rim: '#fff' })
  const tx = [['NOM', 'MARTINEAU'], ['PRÉNOM', 'ROSE']].map(([k, s], i) => { const y = -110 + i * 160; const a = txt(v, k, { x: -20, y, 'font-size': 38, fill: '#b87a8a', 'text-anchor': 'start' }); const b = txt(v, s, { x: -20, y: y + 72, 'font-size': 78, fill: '#22306e', 'text-anchor': 'start' }); return [a, b] }); void tx
  const st = G(v, 230, 210); const sq = svg('g', {}, st); box(sq, -240, -70, 480, 136, 'none', 20, { stroke: '#e5344e', 'stroke-width': 16 }); txt(sq, 'FAUX NOM', { y: 30, 'font-size': 88, fill: '#e5344e' })
  return { g, update(t, { t0, a, b, c }) {
    const s = t >= b; op(A, s ? 0 : 1); op(B, s ? 1 : 0)
    if (!s) { const u = ease.io3(clamp((t - t0 - 0.12) / 0.5)); vol0.setAttribute('transform', `translate(0 ${(620 * u).toFixed(1)})`); tr(po, -40, 60 + 8 * Math.sin(t * 2), lerp(0.9, 1.25, clamp((t - a + 0.2) / 0.8)), -5); pf(t, a) } else {
      v.setAttribute('transform', `scale(${lerp(1.1, 0.84, ease.out3(clamp((t - b) / 0.35))).toFixed(3)}) rotate(-1.5)`)
      e.update(t, { x: -270, y: 156, scale: 1.12, brows: 'worried', look: [0, 0], mouth: 0, seed: 0.4 })
      const w = clamp((t - c) / 0.18); op(sq, w > 0 ? 1 : 0); sq.setAttribute('transform', `rotate(-7) scale(${lerp(2.4, 1, ease.out3(w)).toFixed(3)})`)
    }
  } }
}
void rg
