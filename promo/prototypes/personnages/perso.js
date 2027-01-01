/**
 * Prototypes de personnages cartoon — même interface que incendie/personnage.js.
 *   A  série animée   gros contour, yeux géants, silhouettes exagérées
 *   B  film d'animation   volumes doux, grands iris brillants
 *   C  caricature   formes géométriques, gros nez, petits yeux
 *   D  mini-héros   tête énorme, petit corps, yeux immenses
 */
import { coiffer } from './coiffures.js'
import { clip, lg, rg, shade, svg } from './kit.js'

const ST = new URL(import.meta.url).searchParams.get('style') ?? 'A'
const S = {
  A: { line: 8, ink: '#1b1030', eye: 'big', body: 1, grad: false },
  B: { line: 0, ink: '#2a1430', eye: 'gloss', body: 1, grad: true },
  C: { line: 0, ink: '#20122e', eye: 'dot', body: 1, grad: false },
  D: { line: 6, ink: '#2a1838', eye: 'chibi', body: 0.64, grad: true },
}[ST]

const hx = (h) => { const a = parseInt(h.slice(1), 16); return [(a >> 16) & 255, (a >> 8) & 255, a & 255] }
const mix = (a, b, k) => `#${hx(a).map((x, i) => Math.round(x + (hx(b)[i] - x) * k).toString(16).padStart(2, '0')).join('')}`
const dark = (c, k = 0.3) => mix(c, '#3a185c', k)
const lite = (c, k = 0.3) => mix(c, '#fff4dc', k)
const f1 = (n) => +n.toFixed(1)

/** Une forme : contour dessous, ombre, lumière, liseré, dans le même tracé. */
function part(parent, d, color, { rim = null, dx = 26, dy = 8, sh = 0.3, line = S.line, grad = S.grad } = {}) {
  const g = svg('g', {}, parent)
  const P = []
  if (line) P.push(svg('path', { d, fill: S.ink, stroke: S.ink, 'stroke-width': line * 2, 'stroke-linejoin': 'round' }, g))
  const c = clip([['path', { d }]])
  P.push(c.els[0])
  const q = svg('g', { 'clip-path': c.url }, g)
  P.push(svg('path', { d, fill: rim && !line ? lite(rim, 0.2) : dark(color, sh) }, q))
  if (rim && !line) P.push(svg('path', { d, fill: dark(color, sh), transform: 'translate(-9 -2)' }, q))
  P.push(svg('path', { d, fill: grad ? lg([[0, lite(color, 0.3)], [0.45, color], [1, dark(color, sh * 0.75)]], [0.1, 0, 0.8, 1]) : color, transform: `translate(${-dx} ${-dy})` }, q))
  return { g, q, set: (nd) => P.forEach((e) => e.setAttribute('d', nd)) }
}

/** Tête : largeur, sommet, mâchoire, menton. */
const skull = (w, top, jaw, chin, cy = -60) => {
  const r = (s) => `${s * w * 0.72} ${top}`
  return `M 0 ${top} C ${r(1)} ${w * 1.04} ${top * 0.76} ${w} ${top * 0.5} C ${w * 0.98} ${cy} ${jaw * 1.3} ${chin - 62} ${jaw} ${chin - 26} C ${jaw * 0.72} ${chin} ${jaw * 0.4} ${chin} 0 ${chin} C ${-jaw * 0.4} ${chin} ${-jaw * 0.72} ${chin} ${-jaw} ${chin - 26} C ${-jaw * 1.3} ${chin - 62} ${-w * 0.98} ${cy} ${-w} ${top * 0.5} C ${-w * 1.04} ${top * 0.76} ${r(-1)} 0 ${top} Z`
}
const ring = (x, y, r) => `M ${f1(x - r)} ${f1(y)} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`

// ------------------------------------------------------------- les coiffures
const HAIR = {
  slick: (w, t) => ({
    front: `M ${-w * 1.05} -112 C ${-w * 1.24} ${t + 30} ${-w * 0.9} ${t - 34} ${-w * 0.3} ${t - 40} C ${w * 0.3} ${t - 86} ${w * 1.02} ${t - 56} ${w * 1.12} ${t + 20} C ${w * 1.2} ${t + 90} ${w * 1.1} -160 ${w * 1.05} -112 C ${w} -166 ${w * 0.94} ${t + 130} ${w * 0.76} ${t + 80} C ${w * 0.4} ${t + 74} ${w * 0.02} ${t + 60} ${-w * 0.26} ${t + 112} C ${-w * 0.42} ${t + 66} ${-w * 0.72} ${t + 76} ${-w * 0.84} ${t + 116} C ${-w * 0.95} ${t + 150} ${-w} -166 ${-w * 1.05} -112 Z`,
    lines: [`M ${-w * 0.22} ${t + 92} C ${-w * 0.1} ${t + 20} ${w * 0.4} ${t - 34} ${w * 0.92} ${t}`, `M ${-w * 0.16} ${t + 74} C ${w * 0.1} ${t + 30} ${w * 0.5} ${t + 10} ${w * 1.0} ${t + 44}`, `M ${-w * 0.36} ${t + 80} C ${-w * 0.5} ${t + 20} ${-w * 0.8} ${t + 20} ${-w * 0.98} ${t + 90}`],
    temples: true,
  }),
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
    front: `M ${-w * 1.06} -40 C ${-w * 1.42} -190 ${-w * 1.1} ${t - 50} ${w * 0.02} ${t - 48} C ${w * 1.12} ${t - 48} ${w * 1.42} -190 ${w * 1.06} -40 C ${w * 1.06} -110 ${w * 0.98} ${t + 150} ${w * 0.5} ${t + 62} C ${w * 0.36} ${t + 118} ${-w * 0.2} ${t + 152} ${-w * 0.56} ${t + 140} C ${-w * 0.44} ${t + 128} ${-w * 0.36} ${t + 118} ${-w * 0.3} ${t + 106} C ${-w * 0.6} ${t + 140} ${-w * 0.86} ${t + 156} ${-w * 0.92} -150 C ${-w * 1.0} -120 ${-w * 1.02} -80 ${-w * 1.06} -40 Z`,
    lines: [`M ${w * 0.46} ${t + 58} C ${w * 0.2} ${t + 6} ${-w * 0.5} ${t + 10} ${-w * 0.92} ${t + 110}`, `M ${w * 0.5} ${t + 50} C ${w * 0.34} ${t - 16} ${-w * 0.3} ${t - 20} ${-w * 0.72} ${t + 34}`, `M ${w * 0.56} ${t + 56} C ${w * 0.86} ${t + 60} ${w * 1.06} ${t + 130} ${w * 1.1} -120`],
  }),
  bun: (w, t) => ({
    back: [ring(-w * 0.34, t - 60, w * 0.36), ring(w * 0.34, t - 66, w * 0.38), ring(0, t - 104, w * 0.42), ring(0, t - 40, w * 0.44)].join(' ') + ` M ${-w * 1.0} -190 C ${-w * 1.14} -110 ${-w * 1.02} -50 ${-w * 0.7} -20 L ${w * 0.7} -20 C ${w * 1.02} -50 ${w * 1.14} -110 ${w} -190 Z`,
    front: `M ${-w * 1.04} -96 C ${-w * 1.32} ${t + 60} ${-w * 0.8} ${t - 40} 0 ${t - 36} C ${w * 0.8} ${t - 40} ${w * 1.32} ${t + 60} ${w * 1.04} -96 C ${w * 1.02} -150 ${w * 0.8} ${t + 132} ${w * 0.18} ${t + 50} C ${w * 0.04} ${t + 100} ${-w * 0.5} ${t + 130} ${-w * 0.8} ${t + 138} C ${-w * 0.94} ${t + 160} ${-w} -140 ${-w * 1.04} -96 Z`,
    lines: [`M ${w * 0.16} ${t + 46} C ${w * 0.1} ${t} ${-w * 0.6} ${t + 6} ${-w * 0.94} ${t + 110}`, `M ${w * 0.2} ${t + 46} C ${w * 0.4} ${t + 4} ${w * 0.82} ${t + 44} ${w * 0.98} ${t + 120}`],
    stray: [`M ${-w * 0.98} -130 C ${-w * 1.22} -70 ${-w * 0.98} -40 ${-w * 1.14} 6`, `M ${w * 1.0} -124 C ${w * 1.16} -80 ${w * 0.98} -50 ${w * 1.1} -14`],
  }),
}
HAIR.mop = (w, t) => ({ front: HAIR.slick(w, t).front, lines: HAIR.slick(w, t).lines })

// ------------------------------------------------------------ les silhouettes
const ROLE = (o) => (o.gown ? (o.beard ? 'avo' : 'proc') : { long: 'solene', bun: 'mere', mop: 'doc' }[o.hair] ?? 'marc')
const CAST = {
  A: {
    proc: { d: skull(102, -350, 44, 66, -40), w: 102, top: -350, eye: [43, -148, 45, 50], lid: 0.34, nose: 'long', my: 14, neck: 34, sh: 214, brow: 22, by: -218 },
    avo: { d: skull(134, -318, 104, 50, -40), w: 134, top: -318, eye: [46, -140, 48, 52], lid: 0.1, nose: 'bulb', my: 6, neck: 60, sh: 262, brow: 26, by: -212 },
    solene: { d: skull(126, -312, 84, 40, -50), w: 126, top: -312, eye: [48, -128, 50, 58], lid: 0.04, nose: 'up', my: -4, neck: 28, sh: 176, brow: 13, by: -206, freckles: true },
    mere: { d: skull(118, -314, 78, 46, -44), w: 118, top: -314, eye: [47, -132, 48, 56], lid: 0.16, nose: 'round', my: 2, neck: 28, sh: 184, brow: 14, by: -208, bags: true },
    doc: { d: skull(112, -290, 60, 48), w: 112, top: -290, eye: [44, -140, 45, 50], lid: 0.2, nose: 'long', my: 6, neck: 38, sh: 206, brow: 18, by: -210 },
    marc: { d: skull(130, -270, 96, 52), w: 130, top: -270, eye: [46, -138, 47, 52], lid: 0.06, nose: 'bulb', my: 6, neck: 54, sh: 246, brow: 20, by: -208 },
  },
  B: {
    proc: { d: skull(116, -312, 60, 54, -54), w: 116, top: -312, eye: [52, -128, 33, 33], lid: 0.2, nose: 'soft', my: 0, neck: 44, sh: 232, brow: 20, by: -186 },
    avo: { d: skull(132, -296, 94, 44, -50), w: 132, top: -296, eye: [56, -126, 34, 34], lid: 0.08, nose: 'softbig', my: -2, neck: 58, sh: 258, brow: 24, by: -186 },
    solene: { d: skull(132, -290, 84, 34, -54), w: 132, top: -290, eye: [57, -112, 42, 46], lid: 0.02, nose: 'mini', my: -12, neck: 30, sh: 176, brow: 12, by: -184, freckles: true },
    mere: { d: skull(126, -292, 80, 38, -50), w: 126, top: -292, eye: [54, -116, 40, 43], lid: 0.1, nose: 'mini', my: -10, neck: 30, sh: 184, brow: 13, by: -186 },
    doc: { d: skull(116, -286, 60, 46), w: 116, top: -286, eye: [52, -126, 33, 34], lid: 0.12, nose: 'soft', my: 0, neck: 42, sh: 214, brow: 17, by: -184 },
    marc: { d: skull(132, -270, 92, 46), w: 132, top: -270, eye: [56, -124, 35, 36], lid: 0.04, nose: 'softbig', my: -2, neck: 54, sh: 246, brow: 18, by: -186 },
  },
  C: {
    proc: { d: 'M -96 -300 L 96 -300 C 110 -300 116 -286 113 -270 L 36 66 C 26 92 -26 92 -36 66 L -113 -270 C -116 -286 -110 -300 -96 -300 Z', w: 114, top: -304, ear: 0.7, eye: [36, -164, 13, 19], nose: 'tri', my: 8, neck: 24, sh: 236, brow: 24, by: -218, mw: 0.7 },
    avo: { d: 'M -118 -290 H 118 C 146 -290 154 -272 154 -250 V 10 C 154 46 136 60 106 60 H -106 C -136 60 -154 46 -154 10 V -250 C -154 -272 -146 -290 -118 -290 Z', w: 152, top: -286, eye: [50, -158, 14, 20], nose: 'ball', my: 4, neck: 80, sh: 290, brow: 30, by: -212, sq: true },
    solene: { d: ring(0, -122, 156), w: 152, top: -278, eye: [56, -128, 15, 22], nose: 'dash', my: -22, neck: 22, sh: 170, brow: 13, by: -188, freckles: true },
    mere: { d: 'M 0 -290 C 96 -290 120 -210 132 -120 C 146 -10 80 50 0 50 C -80 50 -146 -10 -132 -120 C -120 -210 -96 -290 0 -290 Z', w: 122, top: -286, eye: [48, -124, 14, 21], nose: 'dash', my: -12, neck: 24, sh: 190, brow: 14, by: -186 },
    doc: { d: skull(110, -300, 70, 60), w: 110, top: -300, eye: [42, -150, 13, 19], nose: 'tri', my: 8, neck: 34, sh: 210, brow: 18, by: -204 },
    marc: { d: ring(0, -118, 160), w: 156, top: -278, eye: [54, -138, 14, 20], nose: 'ball', my: 0, neck: 60, sh: 270, brow: 20, by: -196 },
  },
  D: {
    proc: { d: skull(158, -334, 90, 42, -56), w: 158, top: -330, eye: [70, -112, 37, 48], lid: 0.2, nose: 'mini', my: -12, neck: 40, sh: 240, brow: 22, by: -196 },
    avo: { d: skull(166, -320, 122, 38, -50), w: 166, top: -320, eye: [70, -114, 37, 48], lid: 0.06, nose: 'mini', my: -14, neck: 60, sh: 262, brow: 26, by: -196 },
    solene: { d: skull(166, -324, 112, 30, -50), w: 166, top: -324, eye: [74, -104, 45, 60], lid: 0, nose: 'dot', my: -14, neck: 34, sh: 200, brow: 12, by: -200, freckles: true },
    mere: { d: skull(162, -324, 108, 32, -50), w: 162, top: -324, eye: [72, -106, 43, 57], lid: 0.04, nose: 'dot', my: -14, neck: 34, sh: 206, brow: 13, by: -200 },
    doc: { d: skull(156, -324, 90, 38), w: 156, top: -324, eye: [70, -112, 37, 48], lid: 0.08, nose: 'mini', my: -12, neck: 44, sh: 236, brow: 18, by: -196 },
    marc: { d: skull(166, -318, 120, 38), w: 166, top: -318, eye: [72, -112, 38, 50], lid: 0, nose: 'mini', my: -12, neck: 56, sh: 256, brow: 18, by: -196 },
  },
}
const BROWS = { neutral: [0, 0], angry: [16, 17], sad: [-4, -16], determined: [9, 9], surprised: [-24, -3], worried: [-8, -14], happy: [-14, -7] }

const NOSE = {
  long: ['M -6 -128 C 4 -104 52 -70 44 -46 C 38 -26 2 -28 -14 -42', true], bulb: ['M -10 -112 C -46 -104 -46 -40 0 -38 C 48 -38 50 -100 14 -112', true],
  up: ['M -4 -92 C 6 -86 30 -84 24 -68 C 18 -56 -4 -56 -14 -64', true], round: ['M -4 -100 C 14 -96 34 -78 24 -62 C 14 -50 -8 -52 -18 -60', true],
  soft: 'v', softbig: 'v', mini: 'v', dot: 'v', tri: 'f', ball: 'f', dash: 'f',
}

function nose(F, c, skin) {
  const g = svg('g', {}, F)
  const k = c.nose
  const d2 = dark(skin, 0.34)
  if (Array.isArray(NOSE[k])) {
    svg('path', { d: NOSE[k][0] + ' Z', fill: mix(skin, '#ff7a5a', 0.2) }, g)
    svg('path', { d: NOSE[k][0], fill: 'none', stroke: S.ink, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g)
    if (k === 'bulb') svg('ellipse', { cx: -14, cy: -88, rx: 12, ry: 8, fill: '#fff', opacity: 0.55 }, g)
  } else if (NOSE[k] === 'v') {
    const [rx, ry, y] = { soft: [21, 17, -72], softbig: [30, 22, -70], mini: [ST === 'D' ? 13 : 16, ST === 'D' ? 9 : 12, -64], dot: [9, 6, -56] }[k]
    svg('ellipse', { cx: 4, cy: y + 5, rx: rx + 3, ry: ry + 2, fill: d2, opacity: 0.75 }, g)
    if (k.startsWith('soft')) svg('path', { d: `M 14 ${y - 60} C 20 ${y - 36} 26 ${y - 18} 22 ${y}`, fill: 'none', stroke: d2, 'stroke-width': 9, 'stroke-linecap': 'round', opacity: 0.45 }, g)
    svg('ellipse', { cx: 0, cy: y, rx, ry, fill: rg([[0, lite(skin, 0.5)], [0.6, mix(skin, '#ff8a6a', 0.25)], [1, mix(skin, '#ff7a5a', 0.4)]], [0.35, 0.3, 0.8]) }, g)
    svg('ellipse', { cx: -rx * 0.3, cy: y - ry * 0.4, rx: rx * 0.28, ry: ry * 0.24, fill: '#fff', opacity: 0.8 }, g)
  } else if (k === 'tri') {
    svg('path', { d: 'M -8 -176 L 46 -46 C 46 -34 30 -30 12 -32 L -10 -36 Z', fill: dark(skin, 0.2) }, g)
    svg('path', { d: 'M -8 -176 L 16 -34 L -10 -36 Z', fill: lite(skin, 0.18) }, g)
  } else if (k === 'hook') {
    svg('path', { d: 'M -10 -178 C 14 -160 66 -104 58 -52 C 54 -26 34 -22 24 -2 C 16 -24 -6 -26 -14 -42 Z', fill: dark(skin, 0.24) }, g)
    svg('path', { d: 'M -10 -178 C 8 -150 34 -100 32 -58 C 30 -36 20 -28 14 -26 C 6 -30 -8 -32 -14 -42 Z', fill: lite(mix(skin, '#ff8a6a', 0.1), 0.12) }, g)
  } else if (k === 'petit' || k === 'moyen') {
    const R = k === 'petit' ? 20 : 30
    svg('circle', { cx: 4, cy: -84, r: R + 4, fill: dark(skin, 0.2) }, g)
    svg('circle', { cx: -1, cy: -88, r: R, fill: mix(skin, '#ff6a4a', 0.3) }, g)
    svg('circle', { cx: -R * 0.35, cy: -88 - R * 0.35, r: R * 0.24, fill: '#fff', opacity: 0.65 }, g)
  } else if (k === 'coin') {
    svg('path', { d: 'M -12 -158 H 14 L 40 -86 C 44 -66 -36 -66 -34 -86 Z', fill: dark(skin, 0.24) }, g)
    svg('path', { d: 'M -12 -158 H 4 L 14 -72 C -10 -70 -36 -70 -34 -86 Z', fill: lite(skin, 0.14) }, g)
  } else if (k === 'trompe') {
    svg('path', { d: 'M -12 -176 C 14 -150 52 -76 48 -38 C 42 0 -24 2 -32 -34 C -36 -76 -18 -124 -12 -176 Z', fill: dark(skin, 0.24) }, g)
    svg('path', { d: 'M -12 -176 C 4 -140 30 -80 28 -42 C 22 -10 -24 -6 -32 -34 C -36 -76 -18 -124 -12 -176 Z', fill: mix(skin, '#ff7a5a', 0.2) }, g)
    svg('circle', { cx: -8, cy: -52, r: 8, fill: '#fff', opacity: 0.6 }, g)
  } else if (k === 'large') {
    svg('path', { d: 'M -4 -134 C 10 -116 52 -88 46 -64 C 40 -42 -40 -42 -44 -64 C -48 -86 -14 -108 -4 -134 Z', fill: dark(skin, 0.26) }, g)
    svg('path', { d: 'M -4 -134 C 4 -110 32 -88 28 -68 C 20 -50 -40 -48 -44 -64 C -48 -86 -14 -108 -4 -134 Z', fill: lite(mix(skin, '#ff7a4a', 0.16), 0.1) }, g)
    svg('circle', { cx: -12, cy: -82, r: 7, fill: '#fff', opacity: 0.45 }, g)
  } else if (k === 'ball') {
    svg('circle', { cx: 4, cy: -86, r: 42, fill: dark(skin, 0.24) }, g)
    svg('circle', { cx: -3, cy: -92, r: 36, fill: mix(skin, '#ff6a4a', 0.32) }, g)
    svg('circle', { cx: -15, cy: -105, r: 9, fill: '#fff', opacity: 0.6 }, g)
  } else svg('path', { d: 'M 2 -118 C 26 -98 28 -78 -4 -76', fill: 'none', stroke: dark(skin, 0.5), 'stroke-width': 9, 'stroke-linecap': 'round' }, g)
  return g
}

// ------------------------------------------------------------ bras et mains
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
  const edge = S.line ? S.ink : dark(skin, 0.42)
  const ew = S.line ? S.line : 5
  const P = 'M -36 16 C -48 -22 -40 -54 -20 -60 L 24 -60 C 42 -54 46 -20 36 16 C 22 32 -22 32 -36 16 Z'
  const make = (g, back, front = []) => {
    const fin = (list, w, c) => list.forEach(([a, b, x, y, x2, y2]) => svg('path', { d: `M ${a * side} ${b} Q ${x * side} ${y} ${x2 * side} ${y2}`, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, g))
    fin(back, 34 + ew * 2 * (S.line ? 1 : 0.5), edge)
    svg('path', { d: P, fill: edge, stroke: edge, 'stroke-width': S.line ? ew * 2 : ew }, g)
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

// ------------------------------------------ les deux personnages récurrents
// Style C : quatre propositions chacun (?n=1 à 4).
const blob = (cx, cy, rx, ry, n, r) => Array.from({ length: n }, (_, i) => ring(cx + Math.cos((i / n) * 6.283) * rx, cy + Math.sin((i / n) * 6.283) * ry, r * (1 + 0.12 * (i % 3)))).join(' ')
const LOOKS = {
  proc: {
    // La Lame : tout en pointe.
    1: { ...CAST.C.proc, brow: 27, cleft: true },
    // Le Vautour : crâne nu, bec, demi-lunes au bout du nez.
    2: {
      d: 'M 0 -326 C 92 -326 124 -258 116 -176 C 108 -90 66 -24 48 34 C 36 72 -36 72 -48 34 C -66 -24 -108 -90 -116 -176 C -124 -258 -92 -326 0 -326 Z', w: 114, top: -322, ear: 0.8, eye: [38, -170, 13, 18], nose: 'hook', my: 14, neck: 24, sh: 226, brow: 30, by: -214, mw: 0.74, bodyY: 34, body: 'tri', wrinkles: true,
      skin: '#eec3a6', hairColor: '#b9bcd6', browColor: '#8f93b4', glasses: 'demi', temples: false,
      hair: () => ({ back: 'M -92 -226 C -150 -262 -204 -214 -186 -156 C -206 -120 -170 -66 -92 -70 Z M 92 -226 C 150 -262 204 -214 186 -156 C 206 -120 170 -66 92 -70 Z', front: '', lines: [], stray: ['M -96 -236 C -70 -330 40 -352 100 -262', 'M -104 -218 C -60 -306 50 -322 106 -238'] }),
    },
    // Le Bloc : mâchoire d'enclume, coupe en brosse.
    3: {
      d: 'M -80 -280 H 80 C 94 -280 100 -268 102 -254 L 142 -14 C 150 42 112 72 72 72 H -72 C -112 72 -150 42 -142 -14 L -102 -254 C -100 -268 -94 -280 -80 -280 Z', w: 112, top: -280, ear: 0.98, eye: [36, -166, 12, 16], nose: 'coin', my: 8, neck: 86, sh: 306, brow: 34, by: -204, mw: 1.05, body: 'bloc', cleft: true, stubble: true,
      skin: '#eab892', hairColor: '#75625c', browColor: '#4a3a3a', temples: false,
      hair: () => ({ front: 'M -108 -178 L -118 -296 C -120 -328 -106 -338 -86 -338 H 88 C 108 -338 122 -328 120 -296 L 108 -178 L 94 -244 H -94 Z', lines: [-78, -46, -14, 18, 50, 82].map((x) => `M ${x} -326 L ${x - 6} -282`) }),
    },
    // Le Dandy : crinière d'argent, moustache en croc, monocle.
    4: {
      d: skull(110, -304, 66, 54, -36), w: 110, top: -304, eye: [42, -148, 13, 19], nose: 'tri', my: 10, neck: 34, sh: 226, brow: 17, by: -204, mw: 0.62, body: 'tri', moustache: 'croc', goatee: true, glasses: 'monocle',
      skin: '#f4cdb0', hairColor: '#cfd2ea', browColor: '#6b6e92', faceHair: '#8b8fb2', temples: false,
      hair: (w, t) => ({ ...HAIR.slick(w, t + 12), temples: false }),
    },
  },
  avo: {
    // L'Ours : carré, barbe en bloc, gros nez.
    1: { ...CAST.C.avo, beard: true, by: -190, eye: [50, -146, 14, 20], noseY: 6 },
    // Le Bon Vivant : tout rond, moustache en balai.
    2: {
      d: ring(0, -120, 162), w: 158, top: -282, eye: [48, -170, 14, 20], nose: 'ball', noseY: -26, my: 0, neck: 66, sh: 300, brow: 24, by: -234, mw: 0.9, body: 'rond', moustache: 'balai', glasses: 'rondes', tilt: -4,
      skin: '#f0b893', hairColor: '#b5602c', faceHair: '#a5521f', browColor: '#8a4318', temples: false,
      hair: () => ({ back: `${blob(-150, -150, 26, 44, 6, 32)} ${blob(150, -150, 26, 44, 6, 32)}`, front: 'M -62 -262 C -66 -318 -26 -350 6 -330 C 30 -356 78 -336 64 -298 C 92 -300 92 -262 60 -256 C 20 -276 -20 -278 -62 -262 Z', lines: ['M -30 -276 C -34 -310 -6 -322 4 -306', 'M 18 -278 C 16 -310 50 -318 52 -294'] }),
    },
    // Le Fougueux : grande tignasse, montures rouges, barbichette.
    3: {
      d: skull(120, -270, 88, 58, -30), w: 120, top: -270, eye: [48, -146, 14, 20], nose: 'large', noseY: -10, my: -14, neck: 50, sh: 244, brow: 25, by: -196, body: 'rond', glasses: 'carrees', goatee: true, smile: true,
      skin: '#9a5f3e', hairColor: '#2a1a24', faceHair: '#2a1a24', browColor: '#1c1018', temples: false,
      hair: () => ({ back: `${blob(0, -216, 140, 74, 15, 56)} M -170 -216 a 170 100 0 1 0 340 0 a 170 100 0 1 0 -340 0 Z`, front: `${blob(0, -266, 104, 26, 13, 34)} M -118 -262 h 236 v -40 h -236 Z`, lines: [[-96, -290], [-52, -304], [-8, -298], [38, -306], [84, -288], [-30, -272], [58, -272]].map(([x, y]) => `M ${x - 13} ${y + 5} C ${x - 12} ${y - 16} ${x + 16} ${y - 14} ${x + 12} ${y + 4}`) }),
    },
    // Le Rêveur : long visage, grandes oreilles, nez qui tombe.
    4: {
      d: 'M -70 -300 C -40 -310 40 -310 70 -300 C 112 -288 118 -210 114 -120 C 112 -20 102 70 0 70 C -102 70 -112 -20 -114 -120 C -118 -210 -112 -288 -70 -300 Z', w: 112, top: -300, ear: 0.98, earK: 1.5, eye: [44, -162, 14, 20], nose: 'trompe', my: 26, neck: 40, sh: 232, brow: 24, by: -216, body: 'rond', stubble: true, bags: true, tilt: -11,
      skin: '#eebd98', hairColor: '#7d4a34', browColor: '#5e3424', temples: false,
      hair: () => ({ front: 'M -112 -92 C -158 -122 -122 -162 -150 -208 C -170 -296 -92 -346 -8 -330 C 92 -352 172 -300 150 -210 C 122 -164 158 -122 112 -92 C 104 -130 118 -184 90 -232 C 44 -222 -22 -234 -52 -272 C -62 -234 -92 -222 -96 -192 C -110 -146 -104 -122 -112 -92 Z', lines: ['M -50 -270 C -20 -312 60 -318 128 -262', 'M -40 -264 C 0 -290 70 -288 128 -222', 'M -60 -270 C -92 -290 -126 -262 -134 -216', 'M 100 -218 C 118 -190 128 -160 126 -128'] }),
    },
  },
}
// Style C, en trois-pièces, simples et bienveillants (?n=5 à 7).
const OV = (w, t, b) => `M 0 ${t} C ${w * 0.8} ${t} ${w} ${t * 0.74} ${w} ${t * 0.5} C ${w} ${b - 76} ${w * 0.74} ${b} 0 ${b} C ${-w * 0.74} ${b} ${-w} ${b - 76} ${-w} ${t * 0.5} C ${-w} ${t * 0.74} ${-w * 0.8} ${t} 0 ${t} Z`
const DOUX = { suit: '#3f4a78', shirt: '#ffffff', temples: false, doux: true, neck: 36, sh: 212, brow: 18, my: -8, mw: 1, tilt: -10 }
Object.assign(LOOKS.proc, {
  5: { ...DOUX, d: skull(114, -298, 66, 50, -46), w: 114, top: -298, coupe: 'raie', eye: [46, -138, 14, 20], nose: 'tri', by: -190, joie: 0.35, skin: '#f3c7a2', hairColor: '#c9cce0', browColor: '#9a9db8', suit: '#46507c', vest: '#59639a', tie: '#d8404a' },
  6: { ...DOUX, d: skull(116, -300, 50, 56, -50), w: 116, top: -300, coupe: 'volume', eye: [46, -140, 14, 20], nose: 'petit', by: -192, joie: 0.3, skin: '#f0bd94', hairColor: '#3a2830', browColor: '#3a2830', suit: '#8a2f3e', vest: '#a8404e', tie: '#2f3860' },
  7: { ...DOUX, d: OV(124, -298, 50), w: 122, top: -298, coupe: 'frange', eye: [50, -138, 13, 19], nose: 'petit', by: -200, joie: 0.4, glasses: 'rondes', skin: '#f5cba8', hairColor: '#7a5a4a', browColor: '#5e4236', suit: '#6d7590', vest: '#858da8', tie: '#d8404a' },
})
Object.assign(LOOKS.avo, {
  5: { ...DOUX, d: 'M -96 -292 H 96 C 126 -292 136 -272 136 -246 V -10 C 136 32 114 52 82 52 H -82 C -114 52 -136 32 -136 -10 V -246 C -136 -272 -126 -292 -96 -292 Z', w: 134, top: -286, beard: true, eye: [48, -134, 14, 20], nose: 'moyen', noseY: 8, by: -180, neck: 56, sh: 240, joie: 0.9, skin: '#eab88c', hairColor: '#4a2e24', browColor: '#3a221a', suit: '#2f5fa8', vest: '#4577c4', tie: '#f0b03c' },
  6: { ...DOUX, d: OV(132, -298, 48), w: 122, top: -298, coupe: 'boucles', eye: [52, -136, 14, 20], nose: 'moyen', by: -200, neck: 46, sh: 230, joie: 1, glasses: 'rondes', skin: '#a86c48', hairColor: '#2c1c1e', browColor: '#2c1c1e', suit: '#d29a58', vest: '#e2b074', tie: '#2f7f8a' },
  7: { ...DOUX, d: OV(120, -296, 48), w: 118, top: -296, coupe: 'ondulee', eye: [48, -138, 14, 20], nose: 'petit', by: -192, joie: 0.9, skin: '#f7cdab', hairColor: '#b5622e', browColor: '#8c4618', suit: '#2f7a6c', vest: '#429583', tie: '#f0a23c' },
})
const NUM = new URL(import.meta.url).searchParams.get('n') ?? '1'

// ----------------------------------------------------------- le personnage
export function makePerson(parent, o = {}) {
  const role = ROLE(o)
  const c = (ST === 'C' && LOOKS[role]?.[NUM]) || CAST[ST][role]
  if (c.skin) o = { ...o, skin: c.skin, hairColor: c.hairColor }
  if (c.suit) o = { ...o, robe: c.suit, gown: false, jabot: false }
  const { skin = '#f1c6a0', robe = '#c0392b', gown = false, jabot = false, hair = 'slick', hairColor = '#3b2416', beard: beard0 = false, iris = '#5a3a1e', female = false, rim = '#8fb4ff', headset = false, shirt = null, coat = false } = o
  const [ex, ey, erx, ery] = c.eye
  const beard = beard0 && (!LOOKS[role]?.[NUM] || ST !== 'C' || !!c.beard)
  const root = svg('g', {}, parent)
  const H = c.coupe ? { front: '', lines: [] } : (c.hair ?? HAIR[hair] ?? HAIR.short)(c.w, c.top)
  const hc = female || c.hair || c.suit ? hairColor : mix(hairColor, '#5a3a4a', 0.18)
  const strands = (q, list, w = 7) => list.forEach((d, i) => svg('path', { d, fill: 'none', stroke: i % 2 ? dark(hc, 0.35) : lite(hc, 0.26), 'stroke-width': w, 'stroke-linecap': 'round', opacity: 0.85 }, q))

  const backHair = svg('g', {}, root)
  const contre = svg('g', {}, root)
  if (H.back) {
    const b = part(backHair, H.back, dark(hc, 0.14), { rim, dx: 22 })
    strands(b.q, [`M ${-c.w * 1.16} -60 C ${-c.w * 1.2} 20 ${-c.w * 1.2} 80 ${-c.w * 1.32} 130`, `M ${c.w * 1.16} -60 C ${c.w * 1.2} 20 ${c.w * 1.2} 80 ${c.w * 1.32} 130`], 9)
    if (hair === 'bun') strands(b.q, [`M ${-c.w * 0.4} ${c.top - 70} C ${-c.w * 0.1} ${c.top - 150} ${c.w * 0.5} ${c.top - 120} ${c.w * 0.3} ${c.top - 60}`, `M ${-c.w * 0.2} ${c.top - 60} C 0 ${c.top - 110} ${c.w * 0.3} ${c.top - 90} ${c.w * 0.12} ${c.top - 50}`], 8)
  }
  const bodyO = svg('g', {}, root)
  const body = svg('g', { transform: `translate(0 ${S.body < 1 ? 16 : c.bodyY ?? 0}) scale(${S.body})` }, bodyO)
  const sw = c.sh
  const n = c.neck
  const BD = ST === 'C' && !c.suit
    ? (c.body === 'rond' ? `M ${-sw * 1.2} 1400 C ${-sw * 1.22} 700 ${-sw * 1.24} 300 ${-sw * 0.84} 140 C ${-sw * 0.6} 74 ${-n - 20} 64 ${-n} 36 L ${n} 36 C ${n + 20} 64 ${sw * 0.6} 74 ${sw * 0.84} 140 C ${sw * 1.24} 300 ${sw * 1.22} 700 ${sw * 1.2} 1400 Z` : gown && role === 'proc' && c.body !== 'bloc' ? `M ${-n - 20} 40 L ${-sw * 0.62} 110 L ${-sw * 1.12} 1400 L ${sw * 1.12} 1400 L ${sw * 0.62} 110 L ${n + 20} 40 Z` : `M ${-sw + 60} 84 C ${-sw} 84 ${-sw} 140 ${-sw} 180 L ${-sw * 1.02} 1400 L ${sw * 1.02} 1400 L ${sw} 180 C ${sw} 140 ${sw} 84 ${sw - 60} 84 Z`)
    : `M ${-sw * 1.1} 1400 L ${-sw * 0.98} 460 C ${-sw * 1.08} 260 ${-sw * 1.0} 150 ${-sw * 0.62} 104 C ${-sw * 0.4} 82 ${-n - 10} 70 ${-n} 30 L ${n} 30 C ${n + 10} 70 ${sw * 0.4} 82 ${sw * 0.62} 104 C ${sw * 1.0} 150 ${sw * 1.08} 260 ${sw * 0.98} 460 L ${sw * 1.1} 1400 Z`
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
  if (gown) {
    svg('path', { d: 'M -46 90 L -36 1400 L 36 1400 L 46 90 Z', fill: fold }, bd.q)
    for (let k = 0; k < 18; k++) {
      svg('circle', { cx: 0, cy: 246 + k * 50, r: 11, fill: shade(robe, -0.55) }, bd.q)
      svg('circle', { cx: -3, cy: 243 + k * 50, r: 7, fill: lite(robe, 0.45) }, bd.q)
    }
    // L'épitoge, bordée d'hermine.
    svg('path', { d: `M ${-sw * 0.78} 110 L ${-sw * 0.5} 90 L ${-sw * 0.44} 372 L ${-sw * 0.74} 380 Z`, fill: shade(robe, -0.42) }, bd.q)
    svg('path', { d: `M ${-sw * 0.75} 310 L ${-sw * 0.45} 303 L ${-sw * 0.44} 372 L ${-sw * 0.74} 380 Z`, fill: '#fffaf0' }, bd.q)
    for (const k of [0.68, 0.59, 0.51]) svg('path', { d: `M ${-sw * k} 332 l 7 22 l -14 0 Z`, fill: '#2a1c30' }, bd.q)
  }
  if (shirt) svg('path', { d: `M ${-n - 26} 60 L 0 190 L ${n + 26} 60 L ${n} 10 L ${-n} 10 Z`, fill: shirt }, torso)
  if (coat) {
    svg('path', { d: `M ${-n - 24} 44 L -24 270 L -18 1400 L 18 1400 L 24 270 L ${n + 24} 44 Z`, fill: '#4fb2c6' }, bd.q)
    for (const s of [-1, 1]) svg('path', { d: `M ${s * (n + 22)} 50 L ${s * (n + 70)} 150 L ${s * (n + 34)} 168 L ${s * 24} 284 Z`, fill: s < 0 ? '#fff' : dark(robe, 0.2) }, bd.q)
  }
  part(torso, `M ${-n} ${-70 - (c.bodyY ?? 0)} L ${-n - 2} 50 C ${-n * 0.5} 84 ${n * 0.5} 84 ${n + 2} 50 L ${n} -70 Z`, dark(skin, 0.24), { sh: 0.2, dx: 14 })
  if (shirt || c.suit) for (const s of [-1, 1]) part(torso, `M ${s * n} 30 L ${s * (n + 40)} 66 L ${s * (n * 0.6 + 14)} 132 L ${s * 2} 82 Z`, '#ffffff', { dx: 8, sh: 0.16 })
  if (jabot) {
    for (const s of [-1, 1]) part(torso, `M ${s * 4} 78 L ${s * n} 26 L ${s * (n + 26)} 54 L ${s * (n * 0.5 + 24)} 112 Z`, '#ffffff', { dx: 8, sh: 0.18 })
    for (const [y, w, l] of [[150, 58, 100], [72, 46, 110]]) {
      const j = part(torso, `M -22 ${y} L 22 ${y} L ${w} ${y + l} Q ${w * 0.75} ${y + l + 20} ${w * 0.5} ${y + l} Q ${w * 0.25} ${y + l + 20} 0 ${y + l} Q ${-w * 0.25} ${y + l + 20} ${-w * 0.5} ${y + l} Q ${-w * 0.75} ${y + l + 20} ${-w} ${y + l} Z`, '#ffffff', { dx: 14, sh: 0.18 })
      for (const k of [-0.5, 0, 0.5]) svg('path', { d: `M ${k * 20} ${y + 8} L ${k * w} ${y + l}`, stroke: '#c9c4de', 'stroke-width': 6 }, j.q)
    }
  }
  const sleeve = gown ? [64, 62, 92] : [50, 44, 38]
  const arm = (side) => {
    const g = svg('g', {}, body)
    const v = part(g, 'M 0 0', side > 0 ? mix(robe, '#3a185c', 0.1) : robe, { dx: 22, dy: 8 })
    const cap = svg('circle', { r: sleeve[0] - 2, fill: side > 0 ? mix(robe, '#3a185c', 0.1) : robe }, g)
    const end = svg('g', {}, g)
    if (gown) {
      svg('ellipse', { rx: 91, ry: 22, fill: shade(robe, -0.72), stroke: S.line ? S.ink : 'none', 'stroke-width': S.line * 1.4 }, end)
      part(end, 'M -38 8 L -42 -40 Q 0 -54 42 -40 L 38 8 Z', '#ffffff', { dx: 12, sh: 0.2 })
    } else part(end, 'M -44 12 L -44 -18 Q 0 -28 44 -18 L 44 12 Z', c.suit ? '#ffffff' : lite(robe, 0.35), { dx: 10 })
    const h = hand(svg('g', { transform: `translate(0 ${gown ? -58 : -36}) scale(1.08)` }, end), skin, side)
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
  const hd = part(head, c.d, skin, { rim, dx: ST === 'C' ? 46 : 26, dy: 8, sh: 0.24 })
  if (S.grad) svg('ellipse', { cx: -c.w * 0.3, cy: c.top * 0.62, rx: c.w * 0.7, ry: 90, fill: rg([[0, '#fff', 0.35], [1, '#fff', 0]]) }, hd.q)
  const hairShadow = svg('path', { d: H.front, fill: dark(skin, 0.3), opacity: 0.85 }, hd.q)
  const F0 = svg('g', {}, hd.q)
  const cheekY = ey + ery + (ST === 'C' ? 44 : 14)
  for (const s of [-1, 1]) svg('ellipse', { cx: s * (ex + erx * 0.5 + (ST === 'C' ? 22 : 6)), cy: cheekY, rx: 30, ry: 19, fill: ST === 'A' ? '#ff7a6a' : rg([[0, '#ff5a5a', 0.7], [1, '#ff5a5a', 0]]), opacity: ST === 'A' ? 0.4 : 0.8 }, F0)
  if (c.freckles) for (const s of [-1, 1]) for (const [a, b] of [[-14, -4], [2, 4], [16, -5]]) svg('circle', { cx: s * (ex + 6) + a, cy: cheekY - 4 + b, r: 4.2, fill: dark(mix(skin, '#c85a2a', 0.45), 0.1) }, F0)
  if (c.bags) for (const s of [-1, 1]) svg('path', { d: `M ${s * (ex - 26)} ${ey + ery + 10} Q ${s * ex} ${ey + ery + 24} ${s * (ex + 28)} ${ey + ery + 8}`, fill: 'none', stroke: dark(skin, 0.36), 'stroke-width': 6, 'stroke-linecap': 'round' }, F0)
  if (c.stubble) svg('path', { d: `M -200 -76 C -120 -40 -70 -48 0 -44 C 70 -48 120 -40 200 -76 V 120 H -200 Z`, fill: dark(skin, 0.26), opacity: 0.75 }, F0)
  if (c.cleft) svg('path', { d: 'M 0 44 Q 5 54 0 66', fill: 'none', stroke: dark(skin, 0.45), 'stroke-width': 8, 'stroke-linecap': 'round' }, F0)
  if (c.wrinkles) for (const y of [-262, -238]) svg('path', { d: `M -44 ${y} Q 0 ${y - 12} 44 ${y}`, fill: 'none', stroke: dark(skin, 0.25), 'stroke-width': 6, 'stroke-linecap': 'round' }, F0)
  if (c.wrinkles) svg('ellipse', { cx: -44, cy: -284, rx: 34, ry: 15, fill: '#fff', opacity: 0.4, transform: 'rotate(-24 -44 -284)' }, F0)
  if (role === 'proc' && ST !== 'D' && !c.doux) for (const s of [-1, 1]) svg('path', { d: `M ${s * 52} -52 C ${s * 62} -30 ${s * 56} -4 ${s * 44} 10`, fill: 'none', stroke: dark(skin, 0.34), 'stroke-width': 7, 'stroke-linecap': 'round' }, F0)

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
  const lipC = female ? '#d9485a' : S.line ? S.ink : dark(skin, 0.55)
  const mOut = svg('path', { fill: '#5a1022', stroke: lipC, 'stroke-width': female ? 10 : 7, 'stroke-linejoin': 'round' }, M)
  const inM = svg('g', { 'clip-path': mc.url }, M)
  const tongue = svg('ellipse', { rx: 28, ry: 19, fill: '#ff6f7c' }, inM)
  const teeth = svg('path', { fill: '#fff' }, inM)
  const mLine = svg('path', { fill: 'none', stroke: beard ? lite(skin, 0.1) : female ? '#c23a4e' : S.line ? S.ink : dark(skin, 0.6), 'stroke-width': 9, 'stroke-linecap': 'round' }, M)
  const under = svg('path', { d: 'M -14 30 Q 0 36 14 30', fill: 'none', stroke: beard ? lite(hc, 0.2) : dark(skin, 0.34), 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.8 }, M)

  const fc = c.faceHair ?? hc
  const mo = svg('g', {}, F)
  if (c.moustache) {
    const half = c.moustache === 'balai'
      ? [[0, -34], 'C 44 -64 104 -34 118 24 C 88 8 66 26 42 22 C 24 20 10 14 0 4', 'C -10 14 -24 20 -42 22 C -66 26 -88 8 -118 24 C -104 -34 -44 -64 0 -34 Z']
      : [[0, -24], 'C 26 -40 54 -24 78 -16 C 98 -12 108 -28 98 -50 C 126 -30 114 14 78 10 C 44 8 20 -4 0 -8', 'C -20 -4 -44 8 -78 10 C -114 14 -126 -30 -98 -50 C -108 -28 -98 -12 -78 -16 C -54 -24 -26 -40 0 -24 Z']
    const mp = part(mo, `M 0 ${half[0][1]} ${half[1]} ${half[2]}`, fc, { dx: 10, dy: 6, sh: 0.3 })
    if (c.moustache === 'balai') strands(mp.q, ['M -22 -34 C -50 -30 -80 -10 -96 8', 'M 22 -34 C 50 -30 80 -10 96 8', 'M -12 -20 C -30 -12 -46 0 -56 12', 'M 12 -20 C 30 -12 46 0 56 12'], 6)
  }
  const gt = svg('g', {}, F)
  if (c.goatee) part(gt, c.moustache ? 'M -24 0 C -8 -8 8 -8 24 0 C 24 34 10 62 0 76 C -10 62 -24 34 -24 0 Z' : 'M -46 4 C -20 -10 20 -10 46 4 C 52 34 26 56 0 56 C -26 56 -52 34 -46 4 Z', fc, { dx: 9, dy: 3 })

  // Yeux.
  const kind = S.eye
  const eyes = [-1, 1].map((s) => {
    const g = svg('g', { transform: `translate(${s * ex} ${ey})` }, F)
    const op = svg('g', {}, g)
    let pupil
    let lid = null
    if (kind === 'dot') {
      pupil = svg('g', {}, op)
      svg('ellipse', { rx: erx, ry: ery, fill: S.ink }, pupil)
      svg('circle', { cx: -4, cy: -7, r: 5, fill: '#fff' }, pupil)
      if (female) for (const k of [0, 1, 2]) svg('path', { d: `M ${s * (4 + k * 5)} ${-ery + 1 + k * 4} l ${s * (6 + k * 5)} ${-15 + k * 4}`, stroke: S.ink, 'stroke-width': 6, 'stroke-linecap': 'round' }, op)
    } else {
      if (kind === 'big') svg('ellipse', { rx: erx + 5, ry: ery + 5, fill: S.ink }, op)
      else svg('ellipse', { rx: erx + 3, ry: ery + 3, fill: dark(skin, 0.42), opacity: 0.7 }, op)
      const k = clip([['ellipse', { rx: erx, ry: ery }]])
      const w = svg('g', { 'clip-path': k.url }, op)
      svg('ellipse', { rx: erx, ry: ery, fill: kind === 'big' ? '#fff' : rg([[0.5, '#fff'], [1, '#d8d6ee']]) }, w)
      pupil = svg('g', {}, w)
      if (kind === 'big') {
        svg('circle', { r: female ? 21 : 17, fill: iris }, pupil)
        svg('circle', { r: female ? 14 : 12, fill: '#140a1e' }, pupil)
        svg('circle', { cx: -6, cy: -7, r: 6, fill: '#fff' }, pupil)
      } else {
        const ir = kind === 'chibi' ? [erx * 0.8, ery * 0.82] : [erx * 0.72, erx * 0.72]
        svg('ellipse', { rx: ir[0] + 2, ry: ir[1] + 2, fill: shade(iris, -0.6) }, pupil)
        svg('ellipse', { rx: ir[0], ry: ir[1], fill: lg([[0, shade(iris, -0.45)], [0.5, iris], [1, lite(iris, 0.5)]]) }, pupil)
        svg('ellipse', { rx: ir[0] * 0.5, ry: ir[1] * 0.52, fill: '#120818' }, pupil)
        svg('ellipse', { cx: -ir[0] * 0.34, cy: -ir[1] * 0.4, rx: ir[0] * 0.33, ry: ir[1] * 0.3, fill: '#fff' }, pupil)
        svg('circle', { cx: ir[0] * 0.38, cy: ir[1] * 0.42, r: ir[0] * 0.16, fill: '#fff', opacity: 0.85 }, pupil)
        svg('path', { d: `M ${-erx * 1.2} ${-ery * 1.2} H ${erx * 1.2} V ${-ery * 0.55} Q 0 ${-ery * 0.9} ${-erx * 1.2} ${-ery * 0.55} Z`, fill: '#7a6ab0', opacity: 0.4 }, w)
      }
      lid = svg('g', {}, w)
      svg('rect', { x: -erx * 2, y: -ery * 4, width: erx * 4, height: ery * 4, fill: mix(skin, female ? '#c8607a' : '#8a4a5a', 0.24) }, lid)
      svg('path', { d: `M ${-erx * 2} 0 H ${erx * 2}`, stroke: S.ink, 'stroke-width': 9 }, lid)
      // La ligne des cils.
      if (kind !== 'big') svg('path', { d: `M ${-erx - 2} ${-ery * 0.28} C ${-erx * 0.8} ${-ery * 1.24} ${erx * 0.8} ${-ery * 1.24} ${erx + 2} ${-ery * 0.28}`, fill: 'none', stroke: S.ink, 'stroke-width': female ? 12 : 8, 'stroke-linecap': 'round' }, op)
      if (female) for (const k of [0, 1, 2]) {
        const a = -0.35 - k * 0.32
        const [px, py] = [Math.cos(a) * erx * s, Math.sin(a) * ery]
        svg('path', { d: `M ${f1(px)} ${f1(py)} q ${s * 12} ${-4 - k * 3} ${s * (19 - k * 3)} ${-13 - k * 3}`, fill: 'none', stroke: S.ink, 'stroke-width': 8, 'stroke-linecap': 'round' }, op)
      }
    }
    const shut = svg('path', { fill: 'none', stroke: S.ink, 'stroke-width': 10, 'stroke-linecap': 'round' }, g)
    return { s, op, pupil, lid, shut }
  })
  const N = nose(F, c, skin)
  // Lunettes rondes de l'avocat.
  const glasses = svg('g', {}, F)
  if (role === 'avo' && ST !== 'C') {
    const r = Math.max(erx, ery) + (kind === 'big' ? 8 : 12)
    const dxg = Math.max(ex, r + 5)
    for (const s of [-1, 1]) {
      svg('ellipse', { cx: s * dxg, cy: ey, rx: r, ry: r, fill: '#dff2ff', 'fill-opacity': 0.13, stroke: '#c98a2c', 'stroke-width': 11 }, glasses)
      svg('path', { d: `M ${s * dxg - r * 0.6} ${ey - r * 0.5} A ${r * 0.8} ${r * 0.8} 0 0 1 ${s * dxg - r * 0.05} ${ey - r * 0.8}`, fill: 'none', stroke: '#fff3c8', 'stroke-width': 5, 'stroke-linecap': 'round' }, glasses)
      svg('path', { d: `M ${s * (dxg + r)} ${ey - 6} L ${s * (c.w + 6)} ${ey - 16}`, stroke: '#a86c1e', 'stroke-width': 10 }, glasses)
    }
    svg('path', { d: `M ${-dxg + r} ${ey - 6} Q 0 ${ey - 22} ${dxg - r} ${ey - 6}`, fill: 'none', stroke: '#c98a2c', 'stroke-width': 10 }, glasses)
  }
  if (c.glasses === 'demi') {
    for (const s of [-1, 1]) {
      svg('path', { d: `M ${s * 44 - 34} -124 H ${s * 44 + 34} C ${s * 44 + 32} -78 ${s * 44 - 32} -78 ${s * 44 - 34} -124 Z`, fill: '#dff2ff', 'fill-opacity': 0.4, stroke: '#d49a34', 'stroke-width': 8, 'stroke-linejoin': 'round' }, glasses)
      svg('path', { d: `M ${s * 78} -122 L ${s * 104} -142`, stroke: '#d49a34', 'stroke-width': 7, 'stroke-linecap': 'round' }, glasses)
    }
    svg('path', { d: 'M -10 -122 Q 0 -132 10 -122', fill: 'none', stroke: '#d49a34', 'stroke-width': 8 }, glasses)
  }
  if (c.glasses === 'rondes' || c.glasses === 'carrees') {
    const q = c.glasses === 'carrees'
    const col = q ? '#f0503c' : '#e0a63a'
    for (const s of [-1, 1]) {
      svg('rect', { x: s * (ex + 4) - (q ? 44 : 42), y: ey - (q ? 34 : 42), width: q ? 88 : 84, height: q ? 70 : 84, rx: q ? 20 : 42, fill: '#e8f6ff', 'fill-opacity': 0.2, stroke: col, 'stroke-width': q ? 13 : 10 }, glasses)
      svg('path', { d: `M ${s * (ex + 4) - 26} ${ey - 4} L ${s * (ex + 4) - 8} ${ey - 24}`, stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.8 }, glasses)
      svg('path', { d: `M ${s * (ex + 48)} ${ey - 6} L ${s * (c.w + 4)} ${ey - 12}`, stroke: dark(col, 0.25), 'stroke-width': 10 }, glasses)
    }
    svg('path', { d: `M ${-ex + 40} ${ey - 4} Q 0 ${ey - 16} ${ex - 40} ${ey - 4}`, fill: 'none', stroke: col, 'stroke-width': 11 }, glasses)
  }
  if (c.glasses === 'monocle') {
    svg('path', { d: `M ${ex + 34} ${ey + 14} C ${ex + 74} ${ey + 90} ${ex + 20} ${ey + 180} ${ex + 44} ${ey + 262}`, fill: 'none', stroke: '#e0a63a', 'stroke-width': 5, 'stroke-dasharray': '9 6' }, glasses)
    svg('circle', { cx: ex + 2, cy: ey, r: 37, fill: '#e8f6ff', 'fill-opacity': 0.32, stroke: '#e0a63a', 'stroke-width': 10 }, glasses)
    svg('path', { d: `M ${ex - 20} ${ey - 4} L ${ex - 4} ${ey - 22}`, stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round' }, glasses)
  }
  const tear = svg('path', { d: 'M 0 -6 C 16 18 17 34 0 38 C -17 34 -16 18 0 -6 Z', fill: '#7ed0ff', stroke: '#e8f8ff', 'stroke-width': 4, opacity: 0 }, F)

  const fh = svg('g', {}, head)
  if (c.coupe) coiffer({ arriere: contre, tete: hd.q, devant: fh, coupe: c.coupe, W: c.w, hc, skin, rim, simple: true })
  const fr = part(fh, H.front, hc, { rim, dx: 16, dy: 4 })
  strands(fr.q, H.lines, 8)
  if (H.temples && c.temples !== false && role === 'proc') for (const s of [-1, 1]) svg('path', { d: `M ${s * c.w * 1.3} -90 V ${c.top + 96} L ${s * c.w * 0.72} ${c.top + 128} L ${s * c.w * 0.98} -90 Z`, fill: '#a9a6ba' }, fr.q)
  if (S.grad) svg('path', { d: `M ${-c.w * 0.72} ${c.top + 42} C ${-c.w * 0.4} ${c.top - 16} ${c.w * 0.3} ${c.top - 26} ${c.w * 0.62} ${c.top + 10} C ${c.w * 0.2} ${c.top - 2} ${-c.w * 0.3} ${c.top + 6} ${-c.w * 0.72} ${c.top + 42} Z`, fill: '#fff', opacity: 0.3 }, fr.q)
  if (H.stray) for (const d of H.stray) {
    if (S.line) svg('path', { d, fill: 'none', stroke: S.ink, 'stroke-width': 24, 'stroke-linecap': 'round' }, fh)
    svg('path', { d, fill: 'none', stroke: hc, 'stroke-width': 12, 'stroke-linecap': 'round' }, fh)
  }
  // Les sourcils passent devant les cheveux, comme dans les dessins animés.
  const FB = svg('g', {}, head)
  const brows = [-1, 1].map(() => svg('path', { fill: c.browColor ?? (female ? dark(hc, 0.42) : dark(hc, 0.3)), stroke: S.line ? S.ink : 'none', 'stroke-width': S.line ? 5 : 0, 'stroke-linejoin': 'round' }, FB))
  if (headset) {
    const w = c.w * 1.12
    const t = c.top - 60
    for (const [col, sw2] of [[S.ink, 34], ['#39447c', 24], ['#8c9ce0', 7]]) svg('path', { d: `M ${-w} -110 C ${-w * 1.12} ${t} ${w * 1.12} ${t} ${w} -110`, fill: 'none', stroke: col, 'stroke-width': sw2, 'stroke-linecap': 'round' }, fh)
    for (const s of [-1, 1]) part(fh, `M ${s * (w - 26)} -156 h ${s * 30} q ${s * 30} 0 ${s * 30} 30 v 58 q 0 30 ${s * -30} 30 h ${s * -30} Z`, '#39447c', { rim: s > 0 ? rim : null, dx: 12, dy: 0 })
    svg('path', { d: `M ${-w} -50 C ${-w} 30 -110 44 -58 34`, fill: 'none', stroke: S.ink, 'stroke-width': 12, 'stroke-linecap': 'round' }, fh)
    part(fh, ring(-54, 32, 17), '#59d8ff', { dx: 5 })
    svg('circle', { cx: -w - 8, cy: -96, r: 9, fill: '#4dffb0' }, fh)
  }

  function update(t, st = {}) {
    const { x = 0, y = 0, scale = 1, lean = 0, tilt = 0, nod = 0, turn = 0, mouth = 0, wide = 0, smile = 0, brows: bw = 'neutral', look = [0, 0], lids = 0, armR: aR = null, armL: aL = null, handR = 'open', handL = 'open', wristR = 0, wristL = 0, tearT = -1, seed = 0, breathe = 1 } = st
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
      const p0 = [s * (sw * 0.76), 178]
      const a1 = Math.PI / 2 - s * P[0]
      const p1 = [p0[0] + Math.cos(a1) * 185, p0[1] + Math.sin(a1) * 185]
      const a2 = Math.PI / 2 - s * (P[0] + P[1])
      const p2 = [p1[0] + Math.cos(a2) * 165, p1[1] + Math.sin(a2) * 165]
      A.v.set(limb(p0, p1, p2, ...sleeve))
      A.cap.setAttribute('cx', p0[0])
      A.cap.setAttribute('cy', p0[1])
      A.end.setAttribute('transform', `translate(${f1(p2[0])} ${f1(p2[1])}) rotate(${f1((a2 * 180) / Math.PI + 90 + wr)})`)
      A.h.pose(pose)
    }
    // Une femme déterminée garde le regard doux : c'est elle qu'on défend.
    const [bh, ba] = female && bw === 'determined' ? [0, -4] : [(BROWS[bw] ?? BROWS.neutral)[0], (BROWS[bw] ?? BROWS.neutral)[1] + (c.tilt ?? 0)].map((v) => (c.doux ? v * (v > 0 ? 0.3 : 0.7) : v))
    mo.setAttribute('transform', `translate(0 ${f1(c.my - mouth * 7)}) rotate(${f1(2 * Math.sin(t * 9) * mouth)})`)
    gt.setAttribute('transform', `translate(0 ${f1(c.my + (c.moustache ? 34 : 30) + mouth * 26)})`)
    const bl = Math.max(erx, 26) + 16
    brows.forEach((b, i) => {
      const s = i ? 1 : -1
      const y0 = c.by + bh + Math.sin(t * 2.7 + i + seed) * 1.5 - mouth * 7
      const k = c.brow / 2
      const cx = s * (ex + (kind === 'big' ? 4 : 2))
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
      const cl = blink > 0.72 || joy
      e.op.setAttribute('display', cl ? 'none' : 'inline')
      const q = Math.max(22, erx * 0.8)
      e.shut.setAttribute('d', cl ? (joy ? `M ${-q} 10 Q 0 ${-q} ${q} 10` : `M ${-q} 4 Q 0 ${q * 0.5} ${q} 4`) : '')
      if (e.lid) {
        const base = (c.lid ?? 0) + lids * 0.5 + (bw === 'angry' || (bw === 'determined' && !female) ? 0.1 : bw === 'surprised' ? -0.2 : 0)
        const lv = Math.max(-0.3, base + (1 - base) * blink)
        e.lid.setAttribute('transform', `translate(0 ${f1(-ery + lv * ery * 2)}) rotate(${f1(-e.s * ba * (female && ba > 0 ? 0.15 : 0.8))})`)
      } else e.op.setAttribute('transform', `scale(1 ${(1 - blink * 0.85).toFixed(3)})`)
      const m = kind === 'big' ? [22, 22] : kind === 'dot' ? [7, 5] : [9, 9]
      e.pupil.setAttribute('transform', `translate(${f1(look[0] * m[0] + turn * m[0] * 0.7 - (kind === 'big' ? e.s * 7 : 0))} ${f1(look[1] * m[1] + 2)})`)
    }
    const m = Math.max(0, Math.min(1, mouth))
    const w = (33 + 18 * Math.max(0, wide) - 13 * Math.max(0, -wide) * m + smile * 13) * (ST === 'A' ? 1.15 : ST === 'D' ? 0.9 : 1)
    const h = m * (62 - 20 * Math.max(0, wide)) * (ST === 'D' ? 0.8 : 1)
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
