/**
 * Les personnages de la chaîne : caricature simple et bienveillante.
 * Têtes géométriques, petits yeux noirs, joues roses, trois-pièces au tribunal.
 *
 * Trois récurrents, choisis par `qui` :
 *   applique   le procureur, lunettes rondes, costume gris
 *   nounours   l'avocat de la défense, barbe et boucles, costume bleu
 *   souriant   le second avocat, roux, costume vert
 * Les autres se composent avec les options (hair, robe, skin, female…).
 */
import { coiffer } from './coiffures.js'
import { clip, rg, svg } from './kit.js'

const hx = (h) => { const a = parseInt(h.slice(1), 16); return [(a >> 16) & 255, (a >> 8) & 255, a & 255] }
export const mix = (a, b, k) => `#${hx(a).map((x, i) => Math.round(x + (hx(b)[i] - x) * k).toString(16).padStart(2, '0')).join('')}`
export const dark = (c, k = 0.3) => mix(c, '#3a185c', k)
export const lite = (c, k = 0.3) => mix(c, '#fff4dc', k)
const f1 = (n) => +n.toFixed(1)

const INK = '#20122e'

/** Une forme en aplat : ombre propre, lumière, liseré de contre-jour. */
export function part(parent, d, color, { rim = null, dx = 26, dy = 8, sh = 0.3 } = {}) {
  const g = svg('g', {}, parent)
  const c = clip([['path', { d }]])
  const q = svg('g', { 'clip-path': c.url }, g)
  const P = [c.els[0], svg('path', { d, fill: rim ? lite(rim, 0.2) : dark(color, sh) }, q)]
  if (rim) P.push(svg('path', { d, fill: dark(color, sh), transform: 'translate(-9 -2)' }, q))
  P.push(svg('path', { d, fill: color, transform: `translate(${-dx} ${-dy})` }, q))
  return { g, q, set: (nd) => P.forEach((e) => e.setAttribute('d', nd)) }
}

/** Tête : largeur, sommet, mâchoire, menton. */
const skull = (w, top, jaw, chin, cy = -60) => {
  const r = (s) => `${s * w * 0.72} ${top}`
  return `M 0 ${top} C ${r(1)} ${w * 1.04} ${top * 0.76} ${w} ${top * 0.5} C ${w * 0.98} ${cy} ${jaw * 1.3} ${chin - 62} ${jaw} ${chin - 26} C ${jaw * 0.72} ${chin} ${jaw * 0.4} ${chin} 0 ${chin} C ${-jaw * 0.4} ${chin} ${-jaw * 0.72} ${chin} ${-jaw} ${chin - 26} C ${-jaw * 1.3} ${chin - 62} ${-w * 0.98} ${cy} ${-w} ${top * 0.5} C ${-w * 1.04} ${top * 0.76} ${r(-1)} 0 ${top} Z`
}
const ring = (x, y, r) => `M ${f1(x - r)} ${f1(y)} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`

// Tête en œuf.
const OV = (w, t, b) => `M 0 ${t} C ${w * 0.8} ${t} ${w} ${t * 0.74} ${w} ${t * 0.5} C ${w} ${b - 76} ${w * 0.74} ${b} 0 ${b} C ${-w * 0.74} ${b} ${-w} ${b - 76} ${-w} ${t * 0.5} C ${-w} ${t * 0.74} ${-w * 0.8} ${t} 0 ${t} Z`

// Coiffures à boucles ou longues ; les coupes courtes sont dans coiffures.js.
const HAIR = {
  short: (w, t) => {
    let d = ''
    const R = w * 0.3
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (1.04 - (i / 10) * 1.08)
      d += ring(Math.cos(a) * w * 0.98, t + 118 - Math.sin(a) * (128 + (i % 2) * 14), R * (i === 0 || i === 10 ? 0.72 : 1 + (i % 3) * 0.07)) + ' '
    }
    for (let i = 0; i < 6; i++) d += ring(-w * 0.72 + i * w * 0.29, t + 56 - (i % 2) * 12, R * 0.95) + ' '
    const curls = []
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.92 - (i / 8) * 0.84)
      const x = Math.cos(a) * w * 0.8
      const y = t + 104 - Math.sin(a) * 108
      curls.push(`M ${f1(x - 16)} ${f1(y + 6)} C ${f1(x - 14)} ${f1(y - 20)} ${f1(x + 20)} ${f1(y - 18)} ${f1(x + 14)} ${f1(y + 4)}`)
    }
    return { front: d, lines: curls }
  },
  long: (w, t) => ({
    back: `M ${-w * 1.08} -200 C ${-w * 1.5} -90 ${-w * 1.2} 40 ${-w * 1.55} 128 C ${-w * 1.2} 176 ${-w * 0.8} 170 ${-w * 0.55} 118 L ${w * 0.55} 118 C ${w * 0.8} 170 ${w * 1.2} 176 ${w * 1.55} 128 C ${w * 1.2} 40 ${w * 1.5} -90 ${w * 1.08} -200 C ${w} ${t - 40} ${-w} ${t - 40} ${-w * 1.08} -200 Z`,
    front: `M ${-w * 1.06} -40 C ${-w * 1.42} -190 ${-w * 1.1} ${t - 50} ${w * 0.02} ${t - 48} C ${w * 1.12} ${t - 48} ${w * 1.42} -190 ${w * 1.06} -40 C ${w * 1.06} -110 ${w * 0.98} ${t + 104} ${w * 0.42} ${t + 30} C ${w * 0.3} ${t + 62} ${-w * 0.2} ${t + 84} ${-w * 0.5} ${t + 82} C ${-w * 0.7} ${t + 90} ${-w * 0.88} ${t + 120} ${-w * 0.92} -150 C ${-w * 1.0} -120 ${-w * 1.02} -80 ${-w * 1.06} -40 Z`,
    lines: [`M ${w * 0.38} ${t + 28} C ${w * 0.16} ${t - 10} ${-w * 0.5} ${t - 2} ${-w * 0.92} ${t + 88}`, `M ${w * 0.48} ${t + 28} C ${w * 0.86} ${t + 60} ${w * 1.06} ${t + 130} ${w * 1.1} -120`],
  }),
  queue: (w, t) => ({
    back: `M ${w * 0.1} ${t - 20} C ${w * 0.5} ${t - 120} ${w * 1.5} ${t - 70} ${w * 1.62} ${t + 90} C ${w * 1.72} ${t + 210} ${w * 1.5} ${t + 300} ${w * 1.66} ${t + 392} C ${w * 1.3} ${t + 380} ${w * 1.06} ${t + 290} ${w * 1.1} ${t + 180} C ${w * 1.1} ${t + 90} ${w * 0.8} ${t + 30} ${w * 0.3} ${t + 40} Z M ${-w * 1.0} -190 C ${-w * 1.1} -110 ${-w * 0.98} -60 ${-w * 0.7} -30 L ${w * 0.7} -30 C ${w * 0.98} -60 ${w * 1.1} -110 ${w} -190 Z`,
    front: `M ${-w * 1.05} -92 C ${-w * 1.3} ${t + 50} ${-w * 0.78} ${t - 44} 0 ${t - 40} C ${w * 0.78} ${t - 44} ${w * 1.3} ${t + 50} ${w * 1.05} -92 C ${w * 1.0} -160 ${w * 0.9} ${t + 86} ${w * 0.56} ${t + 34} C ${w * 0.2} ${t + 66} ${-w * 0.3} ${t + 62} ${-w * 0.62} ${t + 78} C ${-w * 0.86} ${t + 110} ${-w * 0.98} -140 ${-w * 1.05} -92 Z`,
    lines: [`M ${w * 0.5} ${t + 30} C ${w * 0.3} ${t - 14} ${-w * 0.4} ${t - 10} ${-w * 0.9} ${t + 80}`, `M ${w * 0.6} ${t + 26} C ${w * 0.8} ${t + 40} ${w * 0.96} ${t + 90} ${w * 1.0} ${t + 140}`],
  }),
  bun: (w, t) => ({
    back: [ring(-w * 0.34, t - 60, w * 0.36), ring(w * 0.34, t - 66, w * 0.38), ring(0, t - 104, w * 0.42), ring(0, t - 40, w * 0.44)].join(' ') + ` M ${-w * 1.0} -190 C ${-w * 1.14} -110 ${-w * 1.02} -50 ${-w * 0.7} -20 L ${w * 0.7} -20 C ${w * 1.02} -50 ${w * 1.14} -110 ${w} -190 Z`,
    front: `M ${-w * 1.04} -96 C ${-w * 1.32} ${t + 60} ${-w * 0.8} ${t - 40} 0 ${t - 36} C ${w * 0.8} ${t - 40} ${w * 1.32} ${t + 60} ${w * 1.04} -96 C ${w * 1.02} -150 ${w * 0.8} ${t + 92} ${w * 0.18} ${t + 26} C ${w * 0.02} ${t + 54} ${-w * 0.46} ${t + 68} ${-w * 0.74} ${t + 92} C ${-w * 0.92} ${t + 124} ${-w} -140 ${-w * 1.04} -96 Z`,
    lines: [`M ${w * 0.16} ${t + 22} C ${w * 0.04} ${t - 12} ${-w * 0.62} ${t - 2} ${-w * 0.94} ${t + 92}`, `M ${w * 0.2} ${t + 22} C ${w * 0.4} ${t - 4} ${w * 0.82} ${t + 30} ${w * 0.98} ${t + 120}`],
    stray: [`M ${-w * 0.98} -130 C ${-w * 1.22} -70 ${-w * 0.98} -40 ${-w * 1.14} 6`, `M ${w * 1.0} -124 C ${w * 1.16} -80 ${w * 0.98} -50 ${w * 1.1} -14`],
  }),
}

const DOUX = { shirt: '#ffffff', temples: false, doux: true, neck: 36, sh: 212, brow: 18, my: -8, mw: 1, tilt: -10 }
const RECURRENTS = {
  applique: { ...DOUX, d: OV(124, -298, 50), w: 122, top: -298, coupe: 'frange', eye: [50, -138, 13, 19], nose: 'petit', by: -200, joie: 0.4, glasses: 'rondes', skin: '#f5cba8', hairColor: '#7a5a4a', browColor: '#5e4236', suit: '#6d7590', vest: '#858da8', tie: '#d8404a' },
  nounours: { ...DOUX, d: 'M -96 -292 H 96 C 126 -292 136 -272 136 -246 V -10 C 136 32 114 52 82 52 H -82 C -114 52 -136 32 -136 -10 V -246 C -136 -272 -126 -292 -96 -292 Z', w: 134, top: -286, beard: true, eye: [48, -134, 14, 20], nose: 'moyen', noseY: 8, by: -180, neck: 56, sh: 240, joie: 0.9, skin: '#eab88c', hairColor: '#4a2e24', browColor: '#3a221a', suit: '#2f5fa8', vest: '#4577c4', tie: '#f0b03c' },
  souriant: { ...DOUX, d: OV(120, -296, 48), w: 118, top: -296, coupe: 'ondulee', eye: [48, -138, 14, 20], nose: 'petit', by: -192, joie: 0.9, skin: '#f7cdab', hairColor: '#b5622e', browColor: '#8c4618', suit: '#2f7a6c', vest: '#429583', tie: '#f0a23c' },
}
const ROLES = {
  long: { d: ring(0, -122, 156), w: 152, top: -278, eye: [56, -128, 15, 22], nose: 'dash', my: -22, neck: 22, sh: 170, brow: 16, by: -176, freckles: true },
  bun: { d: 'M 0 -290 C 96 -290 120 -210 132 -120 C 146 -10 80 50 0 50 C -80 50 -146 -10 -132 -120 C -120 -210 -96 -290 0 -290 Z', w: 122, top: -286, eye: [48, -124, 14, 21], nose: 'dash', my: -12, neck: 24, sh: 190, brow: 16, by: -172, bags: true },
  queue: { d: OV(126, -290, 48), w: 124, top: -288, eye: [50, -128, 14, 21], nose: 'dash', my: -14, neck: 24, sh: 182, brow: 16, by: -178 },
  // Un enfant : grosse tête, petites épaules, grands yeux.
  enfant: { d: OV(146, -290, 54), w: 143, top: -292, coupe: 'frange', eye: [56, -106, 17, 25], nose: 'petit', my: -10, neck: 22, sh: 128, brow: 13, by: -166, freckles: true, k: 0.62 },
  mop: { d: skull(112, -298, 68, 50, -46), w: 112, top: -298, coupe: 'raie', eye: [46, -140, 13, 19], nose: 'petit', my: -6, neck: 34, sh: 210, brow: 18, by: -194 },
  short: { d: OV(136, -294, 50), w: 132, top: -290, eye: [50, -138, 14, 20], nose: 'moyen', my: -4, neck: 50, sh: 244, brow: 20, by: -190 },
}
const BROWS = { neutral: [0, 0], angry: [16, 17], sad: [-4, -16], determined: [9, 9], surprised: [-24, -3], worried: [-8, -14], happy: [-14, -7] }

function nose(F, k, skin) {
  const g = svg('g', {}, F)
  if (k === 'petit' || k === 'moyen') {
    const R = k === 'petit' ? 20 : 30
    svg('circle', { cx: 4, cy: -84, r: R + 4, fill: dark(skin, 0.2) }, g)
    svg('circle', { cx: -1, cy: -88, r: R, fill: mix(skin, '#ff6a4a', 0.3) }, g)
    svg('circle', { cx: -R * 0.35, cy: -88 - R * 0.35, r: R * 0.24, fill: '#fff', opacity: 0.65 }, g)
  } else svg('path', { d: 'M 2 -118 C 26 -98 28 -78 -4 -76', fill: 'none', stroke: dark(skin, 0.5), 'stroke-width': 9, 'stroke-linecap': 'round' }, g)
  return g
}

function limb(p0, p1, p2, w0, w1, w2) {
  const L = []
  const R = []
  const m = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  const c1 = m(p0, p1, 0.92)
  const c2 = m(p2, p1, 0.92)
  for (let i = 0; i <= 14; i++) {
    const u = i / 14
    const v = 1 - u
    const q = [0, 1].map((k) => v ** 3 * p0[k] + 3 * v * v * u * c1[k] + 3 * v * u * u * c2[k] + u ** 3 * p2[k])
    const d = [0, 1].map((k) => 3 * v * v * (c1[k] - p0[k]) + 6 * v * u * (c2[k] - c1[k]) + 3 * u * u * (p2[k] - c2[k]))
    const n = Math.hypot(...d) || 1
    const w = u < 0.5 ? w0 + (w1 - w0) * u * 2 : w1 + (w2 - w1) * (u - 0.5) * 2
    L.push([q[0] - (d[1] / n) * w, q[1] + (d[0] / n) * w])
    R.unshift([q[0] + (d[1] / n) * w, q[1] - (d[0] / n) * w])
  }
  return `M ${[...L, ...R].map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L ')} Z`
}

/** Main de dessin animé : trois gros doigts et un pouce. */
function hand(parent, skin, side) {
  const root = svg('g', {}, parent)
  const out = {}
  const edge = dark(skin, 0.42)
  const ew = 5
  const P = 'M -36 16 C -48 -22 -40 -54 -20 -60 L 24 -60 C 42 -54 46 -20 36 16 C 22 32 -22 32 -36 16 Z'
  const make = (g, back, front = []) => {
    const fin = (list, w, c) => list.forEach(([a, b, x, y, x2, y2]) => svg('path', { d: `M ${a * side} ${b} Q ${x * side} ${y} ${x2 * side} ${y2}`, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, g))
    fin(back, 34 + ew, edge)
    svg('path', { d: P, fill: edge, stroke: edge, 'stroke-width': ew }, g)
    fin(back, 34, skin)
    svg('path', { d: P, fill: skin }, g)
    svg('path', { d: 'M 34 -20 C 40 10 30 28 -6 26 C 20 18 26 0 34 -20 Z', fill: dark(skin, 0.24) }, g)
    fin(front, 30 + ew, edge)
    fin(front, 30, skin)
  }
  out.open = svg('g', {}, root)
  make(out.open, [[-22, -48, -36, -88, -46, -112], [2, -52, 2, -100, 2, -130], [24, -48, 38, -86, 46, -108], [-26, -2, -62, -14, -78, -42]])
  out.point = svg('g', {}, root)
  make(out.point, [[-16, -48, -20, -96, -22, -138]], [[12, -52, 14, -44, 10, -24], [32, -42, 34, -34, 28, -18], [-22, 0, 4, 6, 12, -6]])
  out.fist = svg('g', {}, root)
  make(out.fist, [], [[-20, -54, -20, -44, -20, -26], [6, -56, 6, -46, 6, -28], [30, -48, 32, -40, 28, -22]])
  return { root, pose: (n) => Object.entries(out).forEach(([k, g]) => g.setAttribute('display', k === n ? 'inline' : 'none')) }
}

// ----------------------------------------------------------- le personnage
export function makePerson(parent, o = {}) {
  const fixe = RECURRENTS[o.qui]
  // `petite` : une coiffure de fille sur les proportions d'un enfant.
  const c = fixe ?? (o.petite ? { ...ROLES.enfant, coupe: undefined } : ROLES[o.hair]) ?? ROLES.short
  const { skin = '#f1c6a0', hairColor = '#3b2416' } = fixe ?? o
  const { female = false, rim = '#8fb4ff', headset = false, shirt = null, coat = false, blouse = null } = o
  const robe = c.suit ?? o.robe ?? '#c0392b'
  const beard = !!(c.beard ?? o.beard)
  const [ex, ey, erx, ery] = c.eye
  const root = svg('g', {}, parent)
  const H = c.coupe ? {} : (HAIR[c.beard ? 'short' : o.hair] ?? HAIR.short)(c.w, c.top)
  const hc = hairColor
  const strands = (q, list, w = 7) => list.forEach((d, i) => svg('path', { d, fill: 'none', stroke: i % 2 ? dark(hc, 0.35) : lite(hc, 0.26), 'stroke-width': w, 'stroke-linecap': 'round', opacity: 0.85 }, q))

  const backHair = svg('g', {}, root)
  const contre = svg('g', {}, root)
  if (H.back) {
    const b = part(backHair, H.back, dark(hc, 0.14), { rim, dx: 22 })
    strands(b.q, [`M ${-c.w * 1.16} -60 C ${-c.w * 1.2} 20 ${-c.w * 1.2} 80 ${-c.w * 1.32} 130`, `M ${c.w * 1.16} -60 C ${c.w * 1.2} 20 ${c.w * 1.2} 80 ${c.w * 1.32} 130`], 9)
    if (o.hair === 'bun') strands(b.q, [`M ${-c.w * 0.4} ${c.top - 70} C ${-c.w * 0.1} ${c.top - 150} ${c.w * 0.5} ${c.top - 120} ${c.w * 0.3} ${c.top - 60}`, `M ${-c.w * 0.2} ${c.top - 60} C 0 ${c.top - 110} ${c.w * 0.3} ${c.top - 90} ${c.w * 0.12} ${c.top - 50}`], 8)
  }
  const bodyO = svg('g', {}, root)
  const body = svg('g', {}, bodyO)
  const sw = c.sh
  const n = c.neck
  const BD = `M ${-sw * 1.1} 1400 L ${-sw * 0.98} 460 C ${-sw * 1.08} 260 ${-sw * 1.0} 150 ${-sw * 0.62} 104 C ${-sw * 0.4} 82 ${-n - 10} 70 ${-n} 30 L ${n} 30 C ${n + 10} 70 ${sw * 0.4} 82 ${sw * 0.62} 104 C ${sw * 1.0} 150 ${sw * 1.08} 260 ${sw * 0.98} 460 L ${sw * 1.1} 1400 Z`
  const torso = svg('g', {}, body)
  const bd = part(torso, BD, robe, { rim, dx: 64, dy: 0 })
  const fold = dark(robe, 0.34)
  for (const [x, l] of [[-0.62, 0.05], [-0.36, 0.02], [0.4, -0.03], [0.66, -0.05]]) svg('path', { d: `M ${sw * x} 250 C ${sw * (x + l)} 420 ${sw * (x + l)} 800 ${sw * x} 1400 L ${sw * x - 18} 1400 C ${sw * (x + l) - 12} 800 ${sw * (x + l) - 6} 420 ${sw * x} 250 Z`, fill: fold, opacity: 0.75 }, bd.q)
  if (c.suit) {
    // Trois-pièces : chemise, gilet boutonné, cravate, revers, pochette.
    const G2 = torso
    svg('path', { d: `M ${-n - 26} 60 L 0 330 L ${n + 26} 60 L ${n} 10 L ${-n} 10 Z`, fill: c.shirt }, G2)
    const v = part(G2, `M ${-n - 34} 96 L 0 300 L ${n + 34} 96 L 128 130 L 112 1400 L -112 1400 L -128 130 Z`, c.vest, { dx: 44, dy: 0, sh: 0.24 })
    svg('path', { d: 'M 0 300 V 1400', stroke: dark(c.vest, 0.4), 'stroke-width': 5 }, v.q)
    for (let k = 0; k < 6; k++) svg('circle', { cx: 14, cy: 350 + k * 76, r: 9, fill: lite(c.vest, 0.6) }, v.q)
    part(G2, 'M -18 112 L 18 112 L 34 262 L 0 318 L -34 262 Z', c.tie, { dx: 16, dy: 0 })
    svg('path', { d: `M ${-n - 34} 96 L 0 300 L ${n + 34} 96 L ${n + 40} 100 L 0 326 L ${-n - 40} 100 Z`, fill: dark(c.vest, 0.3) }, G2)
    part(G2, 'M -27 74 L 27 74 L 18 118 Q 0 126 -18 118 Z', c.tie, { dx: 11, dy: 0 })
    for (const s of [-1, 1]) {
      const L = `M ${s * (n + 12)} 44 L ${s * (n + 54)} 84 L ${s * 112} 158 L ${s * 146} 170 L ${s * 138} 226 L ${s * 92} 620 L ${s * 74} 620 L ${s * 80} 300 L ${s * (n + 22)} 112 Z`
      svg('path', { d: L, fill: dark(robe, 0.42), transform: `translate(${s * 7} 6)` }, G2)
      svg('path', { d: L, fill: s < 0 ? lite(robe, 0.14) : dark(robe, 0.14) }, G2)
    }
    svg('path', { d: 'M 142 300 Q 146 262 164 270 Q 178 252 192 276 L 192 304 Z', fill: '#fff' }, G2)
    svg('path', { d: 'M 138 302 L 196 306', stroke: dark(robe, 0.5), 'stroke-width': 7, 'stroke-linecap': 'round' }, G2)
  }
  if (shirt) svg('path', { d: `M ${-n - 26} 60 L 0 190 L ${n + 26} 60 L ${n} 10 L ${-n} 10 Z`, fill: shirt }, torso)
  if (coat) {
    svg('path', { d: `M ${-n - 24} 44 L -24 270 L -18 1400 L 18 1400 L 24 270 L ${n + 24} 44 Z`, fill: blouse ?? '#4fb2c6' }, bd.q)
    for (const s of [-1, 1]) svg('path', { d: `M ${s * (n + 22)} 50 L ${s * (n + 70)} 150 L ${s * (n + 34)} 168 L ${s * 24} 284 Z`, fill: s < 0 ? '#fff' : dark(robe, 0.2) }, bd.q)
  }
  part(torso, `M ${-n} ${-70 - (c.bodyY ?? 0)} L ${-n - 2} 50 C ${-n * 0.5} 84 ${n * 0.5} 84 ${n + 2} 50 L ${n} -70 Z`, dark(skin, 0.24), { sh: 0.2, dx: 14 })
  if (shirt || c.suit) for (const s of [-1, 1]) part(torso, `M ${s * n} 30 L ${s * (n + 40)} 66 L ${s * (n * 0.6 + 14)} 132 L ${s * 2} 82 Z`, '#ffffff', { dx: 8, sh: 0.16 })
  const kb = c.k ?? 1
  const sleeve = [50, 44, 38].map((v) => v * (kb < 1 ? 0.74 : 1))
  const arm = (side) => {
    const g = svg('g', {}, body)
    const v = part(g, 'M 0 0', side > 0 ? mix(robe, '#3a185c', 0.1) : robe, { dx: 22, dy: 8 })
    const cap = svg('circle', { r: sleeve[0] - 2, fill: side > 0 ? mix(robe, '#3a185c', 0.1) : robe }, g)
    const end = svg('g', {}, g)
    part(end, 'M -44 12 L -44 -18 Q 0 -28 44 -18 L 44 12 Z', c.suit ? '#ffffff' : lite(robe, 0.35), { dx: 10 })
    const h = hand(svg('g', { transform: `translate(0 ${-36}) scale(1.08)` }, end), skin, side)
    return { v, cap, end, h, side, g }
  }
  const armL = arm(-1)
  const armR = arm(1)

  // ------------------------------------------------------------- la tête
  const head = svg('g', {}, root)
  const ears = [-1, 1].map((s) => {
    const g = svg('g', {}, head)
    const w = c.w * (c.ear ?? 0.96)
    const y = 0
    part(g, `M ${s * w * 0.9} ${y - 42} C ${s * (w + 42)} ${y - 66} ${s * (w + 48)} ${y + 34} ${s * w * 0.88} ${y + 42} Z`, s > 0 ? mix(skin, '#3a185c', 0.12) : skin, { rim: s > 0 ? rim : null, dx: 6, dy: 0 })
    svg('path', { d: `M ${s * (w + 6)} ${y - 22} C ${s * (w + 28)} ${y - 22} ${s * (w + 22)} ${y + 12} ${s * (w + 6)} ${y + 14}`, fill: 'none', stroke: dark(skin, 0.42), 'stroke-width': 6, 'stroke-linecap': 'round' }, g)
    return g
  })
  const hd = part(head, c.d, skin, { rim, dx: 46, dy: 8, sh: 0.24 })
  const hairShadow = svg('path', { d: H.front ?? '', fill: dark(skin, 0.3), opacity: 0.85 }, hd.q)
  const F0 = svg('g', {}, hd.q)
  const cheekY = ey + ery + (44)
  for (const s of [-1, 1]) svg('ellipse', { cx: s * (ex + erx * 0.5 + (22)), cy: cheekY, rx: 30, ry: 19, fill: rg([[0, '#ff5a5a', 0.7], [1, '#ff5a5a', 0]]), opacity: 0.8 }, F0)
  if (c.freckles) for (const s of [-1, 1]) for (const [a, b] of [[-14, -4], [2, 4], [16, -5]]) svg('circle', { cx: s * (ex + 6) + a, cy: cheekY - 4 + b, r: 4.2, fill: dark(mix(skin, '#c85a2a', 0.45), 0.1) }, F0)
  if (c.bags) for (const s of [-1, 1]) svg('path', { d: `M ${s * (ex - 26)} ${ey + ery + 10} Q ${s * ex} ${ey + ery + 24} ${s * (ex + 28)} ${ey + ery + 8}`, fill: 'none', stroke: dark(skin, 0.36), 'stroke-width': 6, 'stroke-linecap': 'round' }, F0)
  if (beard) {
    const w = c.w
    const b = c.sq ? `M ${-w - 4} -140 L ${-w + 26} -96 Q -70 -66 -46 -60 Q 0 -74 46 -60 Q 70 -66 ${w - 26} -96 L ${w + 4} -140 V 40 C ${w + 4} 86 ${w - 20} 104 ${w - 50} 104 H ${-w + 50} C ${-w + 20} 104 ${-w - 4} 86 ${-w - 4} 40 Z`
      : `M ${-w * 1.03} -130 C ${-w * 0.9} -70 ${-w * 0.62} -52 -46 -52 C -20 -66 20 -66 46 -52 C ${w * 0.62} -52 ${w * 0.9} -70 ${w * 1.03} -130 C ${w * 1.12} -40 ${w * 0.98} 30 ${w * 0.7} 62 C ${w * 0.5} 90 ${w * 0.3} 80 0 96 C ${-w * 0.3} 80 ${-w * 0.5} 90 ${-w * 0.7} 62 C ${-w * 0.98} 30 ${-w * 1.12} -40 ${-w * 1.03} -130 Z`
    const bp = part(head, b, hc, { rim, dx: 22, dy: 8 })
    strands(bp.q, [`M ${-w * 0.8} -20 C ${-w * 0.7} 20 ${-w * 0.56} 44 ${-w * 0.36} 58`, `M ${w * 0.8} -20 C ${w * 0.7} 20 ${w * 0.56} 44 ${w * 0.36} 58`, `M ${-w * 0.6} -20 C ${-w * 0.54} 10 ${-w * 0.42} 26 ${-w * 0.28} 38`, `M ${w * 0.56} -20 C ${w * 0.5} 10 ${w * 0.4} 26 ${w * 0.26} 38`])
  }
  const F = svg('g', {}, head)

  // Bouche.
  const M = svg('g', { transform: `translate(0 ${c.my}) scale(${c.mw ?? 1} 1)` }, F)
  const mc = clip([['path', { d: '' }]])
  const lipC = female ? '#d9485a' : dark(skin, 0.55)
  const mOut = svg('path', { fill: '#5a1022', stroke: lipC, 'stroke-width': female ? 10 : 7, 'stroke-linejoin': 'round' }, M)
  const inM = svg('g', { 'clip-path': mc.url }, M)
  const tongue = svg('ellipse', { rx: 28, ry: 19, fill: '#ff6f7c' }, inM)
  const teeth = svg('path', { fill: '#fff' }, inM)
  const mLine = svg('path', { fill: 'none', stroke: beard ? lite(skin, 0.1) : female ? '#c23a4e' : dark(skin, 0.6), 'stroke-width': 9, 'stroke-linecap': 'round' }, M)
  const under = svg('path', { d: 'M -14 30 Q 0 36 14 30', fill: 'none', stroke: beard ? lite(hc, 0.2) : dark(skin, 0.34), 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.8 }, M)

  // Yeux.
  const eyes = [-1, 1].map((s) => {
    const g = svg('g', { transform: `translate(${s * ex} ${ey})` }, F)
    const op = svg('g', {}, g)
    const pupil = svg('g', {}, op)
    svg('ellipse', { rx: erx, ry: ery, fill: INK }, pupil)
    svg('circle', { cx: -4, cy: -7, r: 5, fill: '#fff' }, pupil)
    if (female) for (const k of [0]) svg('path', { d: `M ${s * (erx - 4)} ${-ery + 9} q ${s * 8} 0 ${s * 13} 7`, fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round' }, op)
    const shut = svg('path', { fill: 'none', stroke: INK, 'stroke-width': 10, 'stroke-linecap': 'round' }, g)
    return { s, op, pupil, shut }
  })
  const N = nose(F, c.nose, skin)
  if (c.glasses) {
    const L = svg('g', {}, F)
    for (const s of [-1, 1]) {
      const x = s * (ex + 4)
      svg('circle', { cx: x, cy: ey, r: 42, fill: '#e8f6ff', 'fill-opacity': 0.2, stroke: '#e0a63a', 'stroke-width': 10 }, L)
      svg('path', { d: `M ${x - 26} ${ey - 4} L ${x - 8} ${ey - 24}`, stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.8 }, L)
      svg('path', { d: `M ${s * (ex + 48)} ${ey - 6} L ${s * (c.w + 4)} ${ey - 12}`, stroke: '#b27d22', 'stroke-width': 10 }, L)
    }
    svg('path', { d: `M ${-ex + 40} ${ey - 4} Q 0 ${ey - 16} ${ex - 40} ${ey - 4}`, fill: 'none', stroke: '#e0a63a', 'stroke-width': 11 }, L)
  }
  if (o.shades) {
    const L = svg('g', {}, F)
    for (const s of [-1, 1]) {
      svg('path', { d: `M ${s * (ex - 40)} ${ey - 30} H ${s * (ex + 46)} Q ${s * (ex + 48)} ${ey + 44} ${s * (ex + 4)} ${ey + 44} Q ${s * (ex - 40)} ${ey + 42} ${s * (ex - 40)} ${ey - 30} Z`, fill: '#1c1836', stroke: '#0f0c22', 'stroke-width': 8, 'stroke-linejoin': 'round' }, L)
      svg('path', { d: `M ${s * ex - 22} ${ey - 14} L ${s * ex - 6} ${ey - 14} L ${s * ex - 20} ${ey + 20} Z`, fill: '#8fa8ff', opacity: 0.7 }, L)
      svg('path', { d: `M ${s * (ex + 46)} ${ey - 24} L ${s * (c.w + 6)} ${ey - 30}`, stroke: '#0f0c22', 'stroke-width': 11 }, L)
    }
    svg('path', { d: `M ${-ex + 40} ${ey - 22} Q 0 ${ey - 30} ${ex - 40} ${ey - 22}`, fill: 'none', stroke: '#0f0c22', 'stroke-width': 11 }, L)
  }
  const tear = svg('path', { d: 'M 0 -6 C 16 18 17 34 0 38 C -17 34 -16 18 0 -6 Z', fill: '#7ed0ff', stroke: '#e8f8ff', 'stroke-width': 4, opacity: 0 }, F)

  const fh = svg('g', {}, head)
  if (c.coupe) coiffer({ arriere: contre, tete: hd.q, devant: fh, coupe: c.coupe, W: c.w, hc, skin, rim, simple: true })
  else {
    // Contre-jour derrière la tête : il ne borde que l'extérieur, jamais le front.
    svg('path', { d: H.front, fill: lite(rim, 0.2), transform: 'translate(7 -2)' }, contre)
    strands(part(fh, H.front, hc, { dx: 16, dy: 4 }).q, H.lines, 8)
  }
  if (H.stray) for (const d of H.stray) {
    svg('path', { d, fill: 'none', stroke: hc, 'stroke-width': 12, 'stroke-linecap': 'round' }, fh)
  }
  // Les sourcils passent devant les cheveux, comme dans les dessins animés.
  const FB = svg('g', {}, head)
  const brows = [-1, 1].map(() => svg('path', { fill: c.browColor ?? o.browColor ?? dark(hairColor, female ? 0.25 : 0) }, FB))
  if (headset) {
    const w = c.w * 1.12
    const t = c.top - 60
    for (const [col, sw2] of [[INK, 34], ['#39447c', 24], ['#8c9ce0', 7]]) svg('path', { d: `M ${-w} -110 C ${-w * 1.12} ${t} ${w * 1.12} ${t} ${w} -110`, fill: 'none', stroke: col, 'stroke-width': sw2, 'stroke-linecap': 'round' }, fh)
    for (const s of [-1, 1]) part(fh, `M ${s * (w - 26)} -156 h ${s * 30} q ${s * 30} 0 ${s * 30} 30 v 58 q 0 30 ${s * -30} 30 h ${s * -30} Z`, '#39447c', { rim: s > 0 ? rim : null, dx: 12, dy: 0 })
    svg('path', { d: `M ${-w} -50 C ${-w} 30 -110 44 -58 34`, fill: 'none', stroke: INK, 'stroke-width': 12, 'stroke-linecap': 'round' }, fh)
    part(fh, ring(-54, 32, 17), '#59d8ff', { dx: 5 })
    svg('circle', { cx: -w - 8, cy: -96, r: 9, fill: '#4dffb0' }, fh)
  }

  function update(t, st = {}) {
    const { x = 0, y = 0, scale = 1, lean = 0, tilt = 0, nod = 0, turn = 0, mouth = 0, wide = 0, smile = 0, brows: bw = 'neutral', look = [0, 0], armR: aR = null, armL: aL = null, handR = 'open', handL = 'open', wristR = 0, wristL = 0, tearT = -1, seed = 0, breathe = 1, dort = false } = st
    const br = Math.sin(t * 2.0 + seed) * breathe
    // Un peu d'élasticité : la tête s'étire quand la bouche s'ouvre.
    const sq = 1 + 0.03 * mouth
    root.setAttribute('transform', `translate(${x} ${y}) rotate(${lean}) scale(${scale})`)
    bodyO.setAttribute('transform', `translate(0 ${f1(-br * 2.4)})`)
    const ht = `translate(${f1(tilt * 1.4 + turn * 10)} ${f1(-br * 4 + nod * 26)}) rotate(${f1(tilt * 1.3 + Math.sin(t * 1.1 + seed) * 1.2)}) scale(${(1 / Math.sqrt(sq)).toFixed(4)} ${sq.toFixed(4)})`
    head.setAttribute('transform', ht)
    contre.setAttribute('transform', ht)
    backHair.setAttribute('transform', `${ht} translate(${f1(-turn * 16)} 0)`)
    const ft = `translate(${f1(turn * 34)} ${f1(nod * 14)}) scale(${(1 - Math.abs(turn) * 0.07).toFixed(3)} 1)`
    F.setAttribute('transform', ft)
    F0.setAttribute('transform', ft)
    FB.setAttribute('transform', ft)
    N.setAttribute('transform', `translate(${f1(turn * 22)} ${f1(nod * 6 + (c.noseY ?? 0))})`)
    fh.setAttribute('transform', `translate(${f1(turn * 7)} ${f1(nod * 5)})`)
    hairShadow.setAttribute('transform', `translate(${f1(turn * 7 + 7)} ${f1(17 + nod * 5)})`)
    ears.forEach((e, i) => e.setAttribute('transform', `translate(${f1(-turn * 14 + (i ? -1 : 1) * Math.max(0, i ? turn : -turn) * 18 + (i ? 1 : -1) * c.w * (c.ear ?? 0.96) * (1 - (c.earK ?? 1)))} -96) scale(${c.earK ?? 1})`))
    for (const [A, P, pose, wr] of [[armL, aL, handL, wristL], [armR, aR, handR, wristR]]) {
      A.g.setAttribute('display', P ? 'inline' : 'none')
      if (!P) continue
      const s = A.side
      const p0 = [s * (sw * 0.76), kb < 1 ? 152 : 178]
      const a1 = Math.PI / 2 - s * P[0]
      const p1 = [p0[0] + Math.cos(a1) * 185 * kb, p0[1] + Math.sin(a1) * 185 * kb]
      const a2 = Math.PI / 2 - s * (P[0] + P[1])
      const p2 = [p1[0] + Math.cos(a2) * 165 * kb, p1[1] + Math.sin(a2) * 165 * kb]
      A.v.set(limb(p0, p1, p2, ...sleeve))
      A.cap.setAttribute('cx', p0[0])
      A.cap.setAttribute('cy', p0[1])
      A.end.setAttribute('transform', `translate(${f1(p2[0])} ${f1(p2[1])}) rotate(${f1((a2 * 180) / Math.PI + 90 + wr)}) scale(${kb < 1 ? 0.76 : 1})`)
      A.h.pose(pose)
    }
    // Une femme déterminée garde le regard doux : c'est elle qu'on défend.
    const [bh, ba] = female && bw === 'determined' ? [0, -4] : [(BROWS[bw] ?? BROWS.neutral)[0], (BROWS[bw] ?? BROWS.neutral)[1] + (c.tilt ?? 0)].map((v) => (c.doux ? v * (v > 0 ? 0.3 : 0.7) : v))
    const bl = Math.max(erx, 26) + 16
    brows.forEach((b, i) => {
      const s = i ? 1 : -1
      const y0 = c.by + bh + Math.sin(t * 2.7 + i + seed) * 1.5 - mouth * 7
      const k = c.brow / 2
      const cx = s * (ex + 2)
      const yi = y0 + ba
      const yo = y0 - ba * 0.8 + 4
      const xi = cx - s * bl * 0.92
      const xo = cx + s * bl
      const ym = Math.min(yi, yo) * 0.35 + (yi + yo) * 0.325 - 10
      b.setAttribute('d', `M ${f1(xi)} ${f1(yi - k)} Q ${f1(cx)} ${f1(ym - k * 1.5)} ${f1(xo)} ${f1(yo)} Q ${f1(cx)} ${f1(ym + k * 1.1)} ${f1(xi + s * 4)} ${f1(yi + k)} Z`)
    })
    const ph = (t + seed * 1.7) % (2.9 + (seed % 1))
    const blink = ph < 0.16 ? Math.sin((ph / 0.16) * Math.PI) : 0
    const joy = smile > 1.2 && mouth > 0.4
    for (const e of eyes) {
      const cl = blink > 0.72 || joy || dort
      e.op.setAttribute('display', cl ? 'none' : 'inline')
      const q = Math.max(22, erx * 0.8)
      e.shut.setAttribute('d', cl ? (joy ? `M ${-q} 10 Q 0 ${-q} ${q} 10` : `M ${-q} 4 Q 0 ${q * 0.5} ${q} 4`) : '')
      e.op.setAttribute('transform', `scale(1 ${(1 - blink * 0.85).toFixed(3)})`)
      e.pupil.setAttribute('transform', `translate(${f1(look[0] * 7 + turn * 5)} ${f1(look[1] * 5 + 2)})`)
    }
    const m = Math.max(0, Math.min(1, mouth))
    const w = (33 + 18 * Math.max(0, wide) - 13 * Math.max(0, -wide) * m + smile * 13)
    const h = m * (62 - 20 * Math.max(0, wide))
    const cur = (smile + (c.joie ?? (c.smile ? 0.5 : 0))) * 13 - (c.doux ? 0 : bw === 'sad' || bw === 'worried' ? 9 : bw === 'angry' ? 7 : 0)
    under.setAttribute('transform', `translate(0 ${f1(h * 0.9 - 6)})`)
    if (m < 0.06) {
      mLine.setAttribute('d', `M ${f1(-w)} ${-cur} Q 0 ${cur + 3} ${f1(w)} ${-cur}`)
      mOut.setAttribute('d', '')
      mc.els[0].setAttribute('d', '')
    } else {
      const d = `M ${f1(-w)} ${f1(-cur * 0.6)} C ${f1(-w * 0.5)} ${f1(-8 - h * 0.14)} ${f1(w * 0.5)} ${f1(-8 - h * 0.14)} ${f1(w)} ${f1(-cur * 0.6)} C ${f1(w * 0.9)} ${f1(h * 1.12)} ${f1(-w * 0.9)} ${f1(h * 1.12)} ${f1(-w)} ${f1(-cur * 0.6)} Z`
      mOut.setAttribute('d', d)
      mc.els[0].setAttribute('d', d)
      mLine.setAttribute('d', '')
      teeth.setAttribute('d', `M ${f1(-w)} -26 H ${f1(w)} V ${f1(1 + h * 0.13)} Q 0 ${f1(6 + h * 0.18)} ${f1(-w)} ${f1(1 + h * 0.13)} Z`)
      tongue.setAttribute('cy', f1(h * 0.95 + 5))
    }
    tear.setAttribute('opacity', tearT >= 0 ? Math.min(1, tearT * 3) * Math.max(0, 1 - Math.max(0, tearT - 1.4)) : 0)
    if (tearT >= 0) tear.setAttribute('transform', `translate(${-ex - 4 - tearT * 6} ${f1(ey + ery + tearT * 52)})`)
  }
  return { root, head, update }
}

export function makeBaby(parent, { rim = '#ffb765', skin = '#f7cba9', happy = false, hat = false } = {}) {
  const root = svg('g', {}, parent)
  if (happy) part(root, 'M -100 330 C -116 160 -92 92 -30 74 L 30 74 C 92 92 116 160 100 330 Z', '#ffd23f', { rim, dx: 24 })
  const head = svg('g', {}, root)
  for (const s of [-1, 1]) svg('ellipse', { cx: s * 108, cy: 10, rx: 20, ry: 24, fill: s > 0 ? dark(skin, 0.2) : skin }, head)
  const hd = part(head, 'M 0 -106 C 74 -106 112 -54 108 2 C 104 60 58 92 0 92 C -58 92 -104 60 -108 2 C -112 -54 -74 -106 0 -106 Z', skin, { rim, dx: 24, dy: 10, sh: 0.2 })
  const F = svg('g', {}, hd.q)
  const pale = svg('rect', { x: -130, y: -130, width: 260, height: 260, fill: '#5f73d8', opacity: 0 }, F)
  for (const s of [-1, 1]) svg('ellipse', { cx: s * 66, cy: 36, rx: 21, ry: 13, fill: happy ? '#ff6b6b' : '#7a6bd0', opacity: 0.45 }, F)
  svg('path', { d: 'M -20 -100 C -14 -146 34 -138 26 -108 C 20 -90 0 -96 4 -112', fill: 'none', stroke: '#7a4a2c', 'stroke-width': 13, 'stroke-linecap': 'round' }, head)
  const dk = '#24142e'
  const eyes = [-1, 1].map((s) => {
    const g = svg('g', { transform: `translate(${s * 42} 6)` }, F)
    const open = svg('g', {}, g)
    svg('ellipse', { rx: 14, ry: 18, fill: dk }, open)
    svg('circle', { r: 5.5, cx: -4, cy: -7, fill: '#fff' }, open)
    const shut = svg('path', { d: happy ? 'M -18 6 Q 0 -18 18 6' : `M -18 ${s * 5} Q 0 12 18 ${-s * 5}`, fill: 'none', stroke: dk, 'stroke-width': 7, 'stroke-linecap': 'round' }, g)
    svg('path', { d: happy ? 'M -14 -36 Q 0 -44 14 -36' : `M -16 ${-34 + s * -7} L 16 ${-34 + s * 7}`, fill: 'none', stroke: '#8a5a3a', 'stroke-width': 7, 'stroke-linecap': 'round' }, g)
    return { open, shut }
  })
  svg('circle', { cx: 0, cy: 24, r: 9, fill: mix(skin, '#ff6a4a', 0.3) }, F)
  const mouth = svg('path', { fill: '#5a1420', stroke: happy ? '#d9666c' : '#6f7be0', 'stroke-width': 7, 'stroke-linejoin': 'round' }, F)
  if (hat) {
    const h = svg('g', { transform: 'translate(10 -92) rotate(8)' }, head)
    part(h, 'M -62 12 L 0 -138 L 62 12 Q 0 34 -62 12 Z', '#ff5d7a', { dx: 18 })
    for (const [x, y] of [[-20, -10], [22, -22], [0, -66]]) svg('circle', { cx: x, cy: y, r: 9, fill: '#ffe08a' }, h)
    svg('circle', { cx: 0, cy: -142, r: 20, fill: '#ffe08a' }, h)
  }
  return {
    root, head,
    update(t, { x = 0, y = 0, scale = 1, rot = 0, open = 0, mouthO = 0.3, round = 0, tilt = 0, blue = 0, smile = 0 } = {}) {
      root.setAttribute('transform', `translate(${x} ${y}) rotate(${rot}) scale(${scale})`)
      head.setAttribute('transform', `rotate(${tilt})`)
      pale.setAttribute('opacity', blue)
      eyes.forEach((e) => {
        e.open.setAttribute('display', open > 0.5 ? 'inline' : 'none')
        e.shut.setAttribute('display', open > 0.5 ? 'none' : 'inline')
      })
      const w = 22 - round * 12 + smile * 10
      const h = 4 + mouthO * 24
      mouth.setAttribute('d', smile > 0.3 ? `M ${-w} 46 Q 0 52 ${w} 46 Q ${w * 0.6} ${50 + h * 1.3} 0 ${50 + h * 1.3} Q ${-w * 0.6} ${50 + h * 1.3} ${-w} 46 Z` : `M ${-w} 56 Q 0 ${56 - h} ${w} 56 Q 0 ${56 + h} ${-w} 56 Z`)
    },
  }
}
