/**
 * Le procureur et l'avocat, version film noir : traits durs, trois-pièces.
 * Trois propositions chacun (?n=1 à 3). Même interface que personnage.js ;
 * les autres rôles restent dans perso.js.
 */
import { clip, lg, svg } from './kit.js'
import { makePerson as autre } from './proto.js?style=C'

const NUM = new URL(import.meta.url).searchParams.get('n') ?? '1'
const hx = (h) => { const a = parseInt(h.slice(1), 16); return [(a >> 16) & 255, (a >> 8) & 255, a & 255] }
const mix = (a, b, k) => `#${hx(a).map((x, i) => Math.round(x + (hx(b)[i] - x) * k).toString(16).padStart(2, '0')).join('')}`
const dark = (c, k = 0.3) => mix(c, '#160a2a', k)
const lite = (c, k = 0.3) => mix(c, '#fff0d8', k)
const f1 = (n) => +n.toFixed(1)
const GOLD = '#e2ab45'
const INK = '#120a1c'

const CAST = {
  proc: {
    1: { // Le Parrain
      skin: '#dfae88', hc: '#c3c6d6', brow: '#6f7084', W: 104, jaw: 88, chin: 42, cy: 44, hair: 'arriere', beard: 0.96, bc: '#a4a7ba', age: 2, iris: '#7fa0b8',
      suit: '#262a3c', stripe: '#8d93b4', vest: '#1c1f2e', shirt: '#f4f1f4', tie: '#a3142a', square: '#c01f36', coat: '#11131f', lining: '#a3142a', chain: true, lid: 0.3,
    },
    2: { // La Balafre
      skin: '#e6b48e', hc: '#1c1620', brow: '#1c1620', W: 100, jaw: 74, chin: 34, cy: 46, hair: 'arriere', stubble: 0.3, age: 1, iris: '#8fb6c9', scar: true,
      suit: '#5a1220', vest: '#26080f', shirt: '#15121c', tie: '#0c0a12', square: '#f1ece8', pin: true, chain: true, lid: 0.24,
    },
    3: { // Le Borsalino
      skin: '#d9a57e', hc: '#2a2024', brow: '#2a2024', W: 104, jaw: 92, chin: 46, cy: 42, hair: 'court', hat: 'fedora', hatC: '#23202e', band: '#a3142a', stubble: 0.42, age: 1, iris: '#9a7446',
      suit: '#3a3f52', stripe: '#c9cee4', vest: '#2a2e3f', shirt: '#f4f1f4', tie: '#8e1226', square: '#f4f1f4', coat: '#1a1824', lining: '#4a4660', lid: 0.26, gloves: true,
    },
  },
  avo: {
    1: { // Le Charmeur
      skin: '#e3ad83', hc: '#2c1a16', brow: '#23140f', W: 100, jaw: 80, chin: 38, cy: 42, hair: 'volume', stubble: 0.38, age: 0, iris: '#4f8a6a', smirk: 1,
      suit: '#1f3a68', vest: '#1a3059', shirt: '#f7f4f0', tie: '#d29a35', square: '#f7f4f0', chain: true, pin: true, lid: 0.2,
    },
    2: { // Le Boss
      skin: '#7d4a30', hc: '#17100f', brow: '#17100f', W: 106, jaw: 94, chin: 46, cy: 46, hair: 'fondu', beard: 1, bc: '#17100f', age: 1, iris: '#4a2a18', smirk: 0.6,
      suit: '#c89a63', vest: '#b98a54', shirt: '#17131c', tie: '#2a1c22', square: '#17131c', chain: true, pin: true, earring: true, lid: 0.26,
    },
    3: { // Le Gavroche
      skin: '#e2ab86', hc: '#6b3a22', brow: '#4e2815', W: 100, jaw: 78, chin: 36, cy: 44, hair: 'court', hat: 'casquette', hatC: '#5d5a5c', beard: 0.9, bc: '#7a4427', age: 1, iris: '#5f9ac0', smirk: 0.5,
      suit: '#5b5653', tweed: true, vest: '#494543', shirt: '#efe8dc', tie: '#7c1f2a', square: '#d29a35', coat: '#1b1a24', lining: '#3d3240', chain: true, lid: 0.24,
    },
  },
}
const BROWS = { neutral: [0, 4], angry: [7, 13], sad: [-3, -7], determined: [5, 9], surprised: [-10, 0], worried: [-4, -6], happy: [-5, -2] }

/** Une forme éclairée : teinte, côté à l'ombre, liseré de contre-jour. */
function part(parent, d, color, { rim = null, dx = 40, dy = 0, sh = 0.42, rw = 7 } = {}) {
  const g = svg('g', {}, parent)
  const c = clip([['path', { d }]])
  const q = svg('g', { 'clip-path': c.url }, g)
  const P = [c.els[0], svg('path', { d, fill: rim ? lite(rim, 0.15) : dark(color, sh) }, q)]
  if (rim) P.push(svg('path', { d, fill: dark(color, sh), transform: `translate(${-rw} 2)` }, q))
  P.push(svg('path', { d, fill: lg([[0, lite(color, 0.12)], [0.5, color], [1, dark(color, sh * 0.5)]], [0.1, 0, 0.7, 1]), transform: `translate(${-dx} ${-dy})` }, q))
  return { g, q, set: (nd) => P.forEach((e) => e.setAttribute('d', nd)) }
}
const poly = (pts) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`
const line = (parent, d, stroke, w, o = 1) => svg('path', { d, fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: o }, parent)
const fill = (parent, d, c, o = 1) => svg('path', { d, fill: c, opacity: o }, parent)

function limb(p0, p1, p2, w0, w1, w2) {
  const L = []
  const R = []
  const m = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  const c1 = m(p0, p1, 0.96)
  const c2 = m(p2, p1, 0.96)
  for (let i = 0; i <= 18; i++) {
    const u = i / 18
    const v = 1 - u
    const q = [0, 1].map((k) => v ** 3 * p0[k] + 3 * v * v * u * c1[k] + 3 * v * u * u * c2[k] + u ** 3 * p2[k])
    const d = [0, 1].map((k) => 3 * v * v * (c1[k] - p0[k]) + 6 * v * u * (c2[k] - c1[k]) + 3 * u * u * (p2[k] - c2[k]))
    const n = Math.hypot(...d) || 1
    const w = u < 0.5 ? w0 + (w1 - w0) * u * 2 : w1 + (w2 - w1) * (u - 0.5) * 2
    L.push([f1(q[0] - (d[1] / n) * w), f1(q[1] + (d[0] / n) * w)])
    R.unshift([f1(q[0] + (d[1] / n) * w), f1(q[1] - (d[0] / n) * w)])
  }
  return poly([...L, ...R])
}

/** Main d'homme : cinq doigts, paume large, chevalière. */
function hand(parent, skin, side, glove) {
  const root = svg('g', {}, parent)
  const out = {}
  const edge = dark(skin, 0.5)
  const P = 'M -32 22 L -36 -20 C -38 -44 -34 -58 -26 -62 L 28 -62 C 38 -56 38 -30 32 22 Z'
  const make = (back, front = [], ring = null) => {
    const g = svg('g', {}, root)
    const fin = (list, w, c) => list.forEach(([a, b, x, y, x2, y2]) => line(g, `M ${a * side} ${b} L ${x * side} ${y} L ${x2 * side} ${y2}`, c, w))
    fin(back, 25, edge)
    fin(back, 19, skin)
    svg('path', { d: P, fill: skin, stroke: edge, 'stroke-width': 3 }, g)
    fill(g, 'M 34 -50 L 32 22 L 4 22 C 20 6 26 -20 22 -54 Z', dark(skin, 0.3))
    line(g, `M ${-22 * side} -14 C ${-2 * side} -20 ${8 * side} -6 ${10 * side} 14`, dark(skin, 0.42), 4)
    fin(front, 25, edge)
    fin(front, 19, skin)
    if (ring && !glove) line(g, `M ${(ring[0] - 9) * side} ${ring[1]} L ${(ring[0] + 9) * side} ${ring[1]}`, GOLD, 9)
    return g
  }
  out.open = make([[-24, -56, -30, -88, -34, -116], [-7, -60, -9, -100, -9, -136], [11, -60, 13, -98, 15, -130], [26, -54, 32, -82, 37, -106], [-30, -4, -52, -26, -66, -56]], [], [-31, -88])
  out.point = make([[-20, -56, -22, -98, -22, -140]], [[-1, -60, 2, -70, 2, -36], [15, -58, 18, -66, 17, -34], [29, -52, 31, -58, 29, -30], [-34, -2, -18, -14, 8, -20]], [17, -50])
  out.fist = make([], [[-22, -58, -22, -66, -20, -34], [-4, -62, -4, -70, -3, -36], [13, -60, 14, -66, 13, -34], [28, -54, 29, -58, 27, -30], [-34, 0, -18, -10, 6, -14]], [13, -50])
  return { root, pose: (n) => Object.entries(out).forEach(([k, g]) => g.setAttribute('display', k === n ? 'inline' : 'none')) }
}

export function makePerson(parent, o = {}) {
  if (!o.gown) return autre(parent, o)
  const c = CAST[o.beard ? 'avo' : 'proc'][NUM]
  const rim = o.rim ?? '#8fb4ff'
  const { W, jaw, chin, cy, skin, hc } = c
  const bw0 = o.beard ? 1 : 1
  const root = svg('g', {}, parent)
  const body = svg('g', {}, root)

  // --------------------------------------------------------- le costume
  const suit = (q, x0, x1) => {
    if (c.stripe) for (let x = x0; x <= x1; x += 27) line(q, `M ${x} 60 L ${x * 1.02} 1400`, c.stripe, 2.4, 0.42)
    if (c.tweed) for (let x = x0 - 400; x <= x1 + 400; x += 34) { line(q, `M ${x} 60 L ${x + 700} 1400`, '#8d8580', 2.4, 0.3); line(q, `M ${x + 300} 60 L ${x - 400} 1400`, '#2c2828', 2.4, 0.35) }
  }
  const hang = [-1, 1].map((s) => {
    const p = part(body, `M ${s * 214} 134 C ${s * 296} 138 ${s * 322} 190 ${s * 326} 270 L ${s * 340} 620 L ${s * 330} 1400 L ${s * 226} 1400 L ${s * 214} 420 Z`, s > 0 ? dark(c.suit, 0.2) : c.suit, { rim: s > 0 ? rim : null, dx: 44 })
    suit(p.q, s > 0 ? 210 : -340, s > 0 ? 340 : -210)
    return p.g
  })
  const T = part(body, 'M -62 40 C -110 92 -190 104 -252 130 C -290 150 -296 200 -276 262 L -250 420 L -236 1400 L 236 1400 L 250 420 L 276 262 C 296 200 290 150 252 130 C 190 104 110 92 62 40 Z', c.suit, { dx: 74 })
  suit(T.q, -290, 290)
  for (const s of [-1, 1]) line(T.q, `M ${s * 218} 178 C ${s * 200} 260 ${s * 206} 340 ${s * 222} 430`, dark(c.suit, 0.6), 7, 0.8)
  // Sans pardessus, les bras passent sous les revers.
  const sous = svg('g', {}, body)
  // Chemise, gilet, cravate.
  fill(body, 'M -62 26 L -96 120 L -20 420 L 20 420 L 96 120 L 62 26 Z', c.shirt)
  fill(body, 'M 20 60 L 62 26 L 96 120 L 20 420 L 6 420 Z', dark(c.shirt, 0.24))
  const V = part(body, 'M -92 112 L 0 356 L 92 112 L 150 140 L 140 1400 L -140 1400 L -150 140 Z', c.vest, { dx: 60, sh: 0.4 })
  suit(V.q, -135, 135)
  for (const s of [-1, 1]) fill(V.q, `M ${s * 92} 108 L 0 356 L ${s * 12} 396 L ${s * 74} 296 L ${s * 128} 150 Z`, s < 0 ? lite(c.vest, 0.12) : dark(c.vest, 0.35))
  line(V.q, 'M 0 372 L 0 1400', dark(c.vest, 0.6), 4)
  for (let k = 0; k < 6; k++) {
    svg('circle', { cx: 13, cy: 414 + k * 74, r: 8.5, fill: dark(c.vest, 0.7) }, V.q)
    svg('circle', { cx: 11, cy: 411 + k * 74, r: 6, fill: c.chain ? GOLD : lite(c.vest, 0.4) }, V.q)
  }
  const tie = part(body, 'M -22 104 L 22 104 L 40 330 L 0 420 L -40 330 Z', c.tie, { dx: 22, sh: 0.45 })
  for (let y = 120; y < 400; y += 34) line(tie.q, `M -50 ${y + 34} L 50 ${y}`, lite(c.tie, 0.4), 4, 0.28)
  fill(body, 'M -92 112 L 0 356 L 92 112 L 96 118 L 0 384 L -96 118 Z', dark(c.vest, 0.5))
  part(body, 'M -30 62 L 30 62 L 21 112 Q 0 120 -21 112 Z', c.tie, { dx: 16, sh: 0.5 })
  line(body, 'M 2 82 Q 0 100 3 112', dark(c.tie, 0.5), 4)
  if (c.pin) { line(body, 'M -30 214 L 30 206', GOLD, 8); svg('circle', { cx: 0, cy: 210, r: 5, fill: '#fff3cf' }, body) }

  // Cou, avec l'ombre portée de la mâchoire.
  const nk = part(body, 'M -60 -70 L -62 44 L 0 96 L 62 44 L 60 -70 Z', dark(skin, 0.16), { dx: 52, sh: 0.4 })
  fill(nk.q, `M -70 -70 L -70 0 L -30 58 L 40 66 L 70 30 L 70 -70 Z`, dark(skin, 0.48))
  for (const s of [-1, 1]) part(body, `M ${s * 64} -2 L ${s * 70} 40 L ${s * 82} 138 L ${s * 14} 72 L ${s * 34} 44 Z`, s > 0 ? dark(c.shirt, 0.14) : c.shirt, { dx: 9, sh: 0.3 })

  // Revers en pointe.
  for (const s of [-1, 1]) {
    const col = s < 0 ? lite(c.suit, 0.07) : dark(c.suit, 0.26)
    const d = poly([[70, 26], [130, 104], [148, 156], [238, 128], [214, 232], [138, 640], [122, 640], [112, 330], [80, 120]].map(([x, y]) => [x * s, y]))
    fill(body, d, INK, 0.45).setAttribute('transform', `translate(${s * 5} 9)`)
    const L = part(body, d, col, { dx: s < 0 ? 0 : 10, sh: 0.3 })
    if (c.stripe) for (let k = 0; k < 9; k++) line(L.q, `M ${s * (60 + k * 24)} 40 L ${s * (70 + k * 10)} 660`, c.stripe, 2.2, 0.34)
    line(L.q, `M ${s * 82} 176 L ${s * 148} 156`, dark(c.suit, 0.7), 5)
    svg('path', { d, fill: 'none', stroke: dark(c.suit, 0.62), 'stroke-width': 4, 'stroke-linejoin': 'round' }, body)
  }
  // Pochette.
  fill(body, 'M 166 318 L 172 280 Q 188 258 200 284 Q 214 250 234 274 L 238 324 Z', c.square)
  fill(body, 'M 200 284 Q 214 250 234 274 L 238 324 L 206 322 Z', dark(c.square, 0.3))
  line(body, 'M 162 320 L 240 326', dark(c.suit, 0.7), 8)
  // Chaîne de montre.
  if (c.chain) {
    line(body, 'M 12 492 C -20 552 -74 552 -106 506', dark(GOLD, 0.45), 9)
    svg('path', { d: 'M 12 490 C -20 548 -74 548 -106 502', fill: 'none', stroke: GOLD, 'stroke-width': 6, 'stroke-dasharray': '8 5', 'stroke-linecap': 'round' }, body)
  }

  // Le pardessus posé sur les épaules.
  if (c.coat) for (const s of [-1, 1]) {
    fill(body, poly([[74, 22], [176, 100], [216, 220], [206, 1400], [286, 1400], [300, 200]].map(([x, y]) => [x * s, y])), c.lining)
    part(body, `M ${s * 72} 14 C ${s * 130} 62 ${s * 230} 80 ${s * 292} 108 C ${s * 356} 136 ${s * 372} 210 ${s * 380} 330 L ${s * 420} 1400 L ${s * 262} 1400 L ${s * 246} 380 C ${s * 240} 230 ${s * 190} 130 ${s * 72} 14 Z`, s > 0 ? dark(c.coat, 0.15) : lite(c.coat, 0.06), { rim: s > 0 ? rim : null, dx: 40 })
    // Col relevé.
    part(body, poly([[60, -34], [92, -22], [186, 92], [290, 142], [262, 300], [236, 260], [150, 112], [74, 26]].map(([x, y]) => [x * s, y])), s > 0 ? dark(lite(c.coat, 0.12), 0.2) : lite(c.coat, 0.14), { dx: 12, sh: 0.4 })
  }

  // ------------------------------------------------------------ les bras
  const handC = c.gloves ? '#1d1822' : skin
  const arm = (s) => {
    const g = svg('g', {}, c.coat ? body : sous)
    const col = s > 0 ? dark(c.suit, 0.12) : c.suit
    const v = part(g, 'M 0 0', col, { rim: s > 0 ? rim : null, dx: 22, dy: 6 })
    const cap = svg('g', {}, g)
    svg('circle', { cx: s * 234, cy: 206, r: 69, fill: col }, cap)
    const str = c.stripe ? [0.1, 0.36].map(() => svg('path', { fill: 'none', stroke: c.stripe, 'stroke-width': 2.4, opacity: 0.42 }, g)) : []
    const end = svg('g', {}, g)
    part(end, 'M -38 6 L -36 -30 L 36 -30 L 38 6 Z', c.shirt === '#15121c' ? '#e9e4ea' : c.shirt === '#17131c' ? '#efe6da' : c.shirt, { dx: 14, sh: 0.3 })
    svg('circle', { cx: -22 * s, cy: -12, r: 6, fill: GOLD }, end)
    const h = hand(svg('g', { transform: 'translate(0 -48) scale(1.02)' }, end), handC, s, c.gloves)
    return { g, v, end, h, s, str }
  }
  const armL = arm(-1)
  const armR = arm(1)

  // ------------------------------------------------------------ la tête
  const head = svg('g', {}, root)
  const face = `M 0 -304 C ${W * 0.66} -304 ${W} -270 ${W} -196 L ${W + 1} -130 C ${W} -92 ${jaw + 8} -60 ${jaw} -16 L ${chin + 10} ${cy - 8} Q ${chin} ${cy} ${chin - 16} ${cy} L ${-chin + 16} ${cy} Q ${-chin} ${cy} ${-chin - 10} ${cy - 8} L ${-jaw} -16 C ${-jaw - 8} -60 ${-W} -92 ${-W - 1} -130 L ${-W} -196 C ${-W} -270 ${-W * 0.66} -304 0 -304 Z`
  const ears = [-1, 1].map((s) => {
    const g = svg('g', {}, head)
    part(g, `M ${s * (W - 6)} -166 C ${s * (W + 22)} -184 ${s * (W + 26)} -140 ${s * (W + 18)} -112 C ${s * (W + 14)} -88 ${s * (W + 2)} -78 ${s * (W - 10)} -84 Z`, s > 0 ? dark(skin, 0.3) : skin, { rim: s > 0 ? rim : null, dx: 5, rw: 4 })
    line(g, `M ${s * (W + 4)} -152 C ${s * (W + 16)} -148 ${s * (W + 12)} -118 ${s * (W + 4)} -106`, dark(skin, 0.5), 5)
    if (c.earring && s < 0) svg('circle', { cx: s * (W + 8), cy: -84, r: 6, fill: GOLD }, g)
    return g
  })
  const hd = part(head, face, skin, { rim, dx: 10, sh: 0.42 })
  const F0 = svg('g', {}, hd.q)
  const s1 = dark(skin, 0.2)
  const s2 = dark(skin, 0.38)
  const s3 = dark(skin, 0.56)
  // Le côté à l'ombre, taillé en facettes.
  fill(F0, 'M 66 -320 L 54 -186 L 80 -160 L 76 -118 L 62 -96 L 74 -62 L 48 -30 L 44 10 L 30 60 L 180 60 L 180 -320 Z', s2)
  // Pommettes, joues creusées, tempes.
  fill(F0, `M ${-W - 6} -108 L -78 -92 L -50 -46 L -58 -10 L ${-jaw - 6} -14 Z`, s1)
  fill(F0, `M ${-W - 6} -300 L -78 -262 L -88 -180 L ${-W - 6} -160 Z`, s1)
  fill(F0, 'M 76 -92 L 54 -44 L 62 -8 L 110 -20 L 116 -100 Z', s3, 0.5)
  // Orbites.
  fill(F0, 'M -90 -176 L -18 -164 L -14 -146 L -22 -122 L -50 -116 L -82 -126 Z', s2, 0.75)
  fill(F0, 'M 90 -176 L 18 -164 L 14 -146 L 22 -122 L 50 -116 L 82 -126 Z', s3, 0.7)
  // Nez droit.
  const N = svg('g', {}, F0)
  fill(N, 'M -8 -164 L 10 -164 L 16 -112 L 27 -82 L 20 -68 L 0 -64 L -20 -70 L -23 -82 L -12 -112 Z', lite(skin, 0.06))
  fill(N, 'M 10 -166 L 18 -150 L 20 -112 L 31 -82 L 22 -66 L 2 -61 L 6 -84 Z', s2)
  fill(N, 'M -20 -71 L -8 -76 L 2 -68 L 12 -75 L 23 -69 L 8 -61 L -6 -61 Z', s3)
  line(N, 'M -7 -156 L -10 -112 L -14 -96', lite(skin, 0.45), 5, 0.6)
  // Plis de la bouche, menton.
  line(F0, 'M -31 -74 C -46 -56 -50 -42 -50 -28', s2, 5)
  line(F0, 'M 34 -74 C 48 -56 52 -42 52 -28', s3, 5)
  fill(F0, 'M -20 -2 Q 0 5 20 -2 L 12 12 Q 0 16 -12 12 Z', s2)
  line(F0, `M 0 ${cy - 20} L 1 ${cy - 4}`, s2, 5)
  if (c.age > 0) for (const s of [-1, 1]) { line(F0, `M ${s * 24} -118 Q ${s * 44} -106 ${s * 68} -114`, s > 0 ? s3 : s2, 4); line(F0, `M ${s * 78} -142 L ${s * 92} -148 M ${s * 78} -134 L ${s * 92} -132`, s > 0 ? s3 : s2, 3.5) }
  if (c.age > 1) for (const y of [-232, -212]) line(F0, `M -52 ${y} Q 0 ${y - 8} 50 ${y}`, s2, 4.5, 0.8)
  line(F0, 'M -8 -186 L -5 -170 M 9 -186 L 7 -170', s2, 4.5)

  // Barbe taillée au cordeau.
  const beardD = (e = 0) => `M ${-W - 6} -150 L ${-W + 10} -128 L ${-W + 20} -76 L -58 -50 L -40 -58 Q 0 -66 40 -58 L 58 -50 L ${W - 20} -76 L ${W - 10} -128 L ${W + 6} -150 L ${W + 4 + e} -100 L ${jaw + 6 + e} -10 L ${chin + 12 + e} ${cy + 2 + e} Q 0 ${cy + 12 + e} ${-chin - 12 - e} ${cy + 2 + e} L ${-jaw - 6 - e} -10 L ${-W - 4 - e} -100 Z`
  if (c.stubble) fill(F0, beardD(), dark(mix(skin, c.hc, 0.5), 0.3), c.stubble)
  let bq = null
  if (c.beard) {
    const b = part(head, beardD(3), c.bc, { rim, dx: 46, sh: 0.42, rw: 5 })
    b.g.setAttribute('opacity', c.beard)
    bq = b.q
    for (let i = 0; i < 11; i++) { const x = -78 + i * 15.6; line(b.q, `M ${x} ${-34 + Math.abs(x) * -0.3 + 40} l ${x * 0.04} 22`, i % 2 ? lite(c.bc, 0.22) : dark(c.bc, 0.4), 4, 0.55) }
  }
  const F = svg('g', {}, head)

  // Bouche.
  const M = svg('g', { transform: 'translate(0 -28)' }, F)
  const lip = mix(skin, '#9a3a3e', 0.42)
  const lowLip = svg('path', { fill: lip }, M)
  const mc = clip([['path', { d: '' }]])
  const mOut = svg('path', { fill: '#2c0812' }, M)
  const inM = svg('g', { 'clip-path': mc.url }, M)
  const tongue = svg('ellipse', { rx: 20, ry: 10, fill: '#a8434c' }, inM)
  const teeth = svg('path', { fill: '#f3ece6' }, inM)
  const upLip = svg('path', { fill: dark(lip, 0.24) }, M)
  const mLine = line(M, '', dark(skin, 0.78), 5)

  // Regard.
  const eyes = [-1, 1].map((s) => {
    const g = svg('g', { transform: `translate(${s * 46} -139) scale(${s} 1)` }, F)
    const D = 'M -27 5 C -18 -9 -2 -14 12 -11 L 29 -4 C 20 9 4 12 -8 10 C -18 9 -24 8 -27 5 Z'
    const k = clip([['path', { d: D }]])
    const q = svg('g', { 'clip-path': k.url }, g)
    fill(q, D, s > 0 ? '#b9b4c8' : '#eeeaf0')
    const p = svg('g', {}, q)
    svg('circle', { r: 11.5, fill: dark(c.iris, 0.5) }, p)
    svg('circle', { r: 9.5, fill: c.iris }, p)
    svg('circle', { r: 5, fill: '#07040c' }, p)
    svg('circle', { cx: -4 * s, cy: -4, r: 3, fill: '#fff' }, p)
    fill(q, 'M -40 -30 H 40 V -6 L -40 0 Z', INK, 0.32)
    const lid = svg('g', {}, q)
    svg('rect', { x: -45, y: -60, width: 90, height: 60, fill: s > 0 ? s3 : s2 }, lid)
    line(lid, 'M -45 0 H 45', INK, 4)
    line(g, 'M -28 5 C -18 -10 -2 -15 12 -12 L 32 -4', INK, 6.5)
    line(g, 'M -20 9 C -6 13 12 12 24 1', dark(skin, 0.6), 3)
    return { s, p, lid }
  })
  const brows = [-1, 1].map((s) => svg('path', { fill: s > 0 ? dark(c.brow, 0.25) : c.brow }, F))
  if (c.scar) { line(F, 'M -66 -214 L -54 -176 L -60 -150 M -62 -120 L -72 -82', lite(skin, 0.42), 7); line(F, 'M -62 -212 L -50 -176 L -56 -150 M -58 -120 L -68 -82', s2, 3) }

  // -------------------------------------------------------- les cheveux
  const fh = svg('g', {}, head)
  const locks = (q, list, w = 6) => list.forEach((d, i) => line(q, d, i % 2 ? dark(hc, 0.5) : lite(hc, 0.3), w, 0.75))
  if (c.hair === 'fondu') {
    fill(hd.q, `M ${-W - 9} -150 L ${-W + 6} -168 L ${-W + 12} -226 L -72 -250 L 72 -250 L ${W - 12} -226 L ${W - 6} -168 L ${W + 9} -150 V -330 H ${-W - 9} Z`, mix(skin, hc, 0.6))
    const h = part(fh, `M ${-W + 2} -212 C ${-W - 2} -300 -60 -330 0 -330 C 60 -330 ${W + 2} -300 ${W - 2} -212 L 76 -246 L -76 -246 Z`, hc, { rim, dx: 20, rw: 5 })
    for (let i = 0; i < 40; i++) svg('circle', { cx: -88 + (i % 10) * 19 + (i % 3) * 4, cy: -258 - Math.floor(i / 10) * 18, r: 3.2, fill: lite(hc, 0.32), opacity: 0.6 }, h.q)
  } else if (c.hair === 'court') {
    part(fh, `M ${-W - 4} -138 L ${-W - 7} -210 C ${-W - 8} -300 -60 -326 0 -326 C 60 -326 ${W + 8} -300 ${W + 7} -210 L ${W + 4} -138 L ${W - 12} -160 L ${W - 16} -226 L 60 -246 L -60 -246 L ${-W + 16} -226 L ${-W + 12} -160 Z`, hc, { rim, dx: 20, rw: 5 })
  } else {
    const vol = c.hair === 'volume'
    // Côtés courts, dessus long et gominé.
    for (const s of [-1, 1]) part(fh, `M ${s * (W + 3)} -134 L ${s * (W + 7)} -210 L ${s * (W - 2)} -290 L ${s * (W - 34)} -270 L ${s * (W - 18)} -206 L ${s * (W - 12)} -160 Z`, dark(hc, 0.25), { rim: s > 0 ? rim : null, dx: 8, rw: 5 })
    const d = vol
      ? `M ${-W + 6} -216 C ${-W - 34} -290 ${-W + 4} -366 -34 -372 C -10 -402 78 -398 ${W + 6} -344 C ${W + 34} -306 ${W + 16} -250 ${W - 2} -212 C ${W - 12} -248 66 -262 38 -262 C -6 -250 -30 -262 -52 -252 C -74 -244 -84 -234 ${-W + 6} -216 Z`
      : `M ${-W + 4} -206 C ${-W - 26} -286 ${-W + 14} -352 -10 -356 C 62 -362 ${W + 26} -316 ${W + 6} -206 C ${W - 6} -240 70 -262 44 -258 C 22 -254 12 -244 2 -230 C -10 -246 -26 -256 -46 -258 C -72 -260 ${-W + 14} -240 ${-W + 4} -206 Z`
    const h = part(fh, d, hc, { rim, dx: 24, dy: 0, rw: 6 })
    locks(h.q, vol
      ? ['M -78 -240 C -96 -300 -60 -346 -10 -356', 'M -56 -250 C -64 -300 -20 -350 40 -362', 'M -30 -254 C -30 -300 20 -340 80 -342', 'M 0 -252 C 10 -290 54 -318 104 -310', 'M 34 -258 C 50 -280 80 -290 110 -276', 'M -88 -226 C -112 -290 -84 -340 -40 -362']
      : ['M -84 -224 C -98 -290 -60 -338 -20 -350', 'M -64 -248 C -70 -300 -40 -336 0 -350', 'M -42 -256 C -44 -300 -16 -334 14 -350', 'M -18 -248 C -18 -296 4 -330 30 -348', 'M 6 -236 C 10 -290 30 -326 54 -340', 'M 30 -252 C 38 -294 60 -316 82 -326', 'M 56 -258 C 70 -290 88 -300 102 -300'], 5.5)
  }
  // Ombre du chapeau, puis le chapeau.
  if (c.hat === 'fedora') {
    fill(hd.q, 'M -160 -330 H 160 V -160 L 60 -150 L -60 -166 L -160 -176 Z', INK, 0.5)
    const H = svg('g', { transform: 'rotate(-5 0 -230)' }, fh)
    part(H, 'M -196 -214 C -150 -262 150 -262 206 -226 C 214 -206 130 -196 6 -198 C -110 -196 -200 -196 -196 -214 Z', dark(c.hatC, 0.3), { rim, dx: 0, dy: 8, rw: 4 })
    const k = part(H, 'M -116 -232 C -122 -300 -106 -372 -64 -388 C -36 -396 -14 -372 8 -374 C 34 -378 60 -398 86 -380 C 116 -356 124 -300 120 -232 C 60 -216 -60 -216 -116 -232 Z', c.hatC, { rim, dx: 34 })
    fill(k.q, 'M -30 -392 L 6 -330 L 34 -392 L 8 -376 Z', dark(c.hatC, 0.5))
    fill(k.q, 'M -130 -272 C -60 -254 60 -254 130 -272 V -210 H -130 Z', c.band)
    fill(k.q, 'M 40 -262 L 130 -272 V -210 H 40 Z', dark(c.band, 0.45))
    line(H, 'M -190 -212 C -110 -200 130 -198 202 -222', lite(c.hatC, 0.3), 4)
  } else if (c.hat === 'casquette') {
    fill(hd.q, 'M -160 -330 H 160 V -176 L 60 -168 L -60 -174 L -160 -186 Z', INK, 0.42)
    const H = svg('g', { transform: 'rotate(-4 0 -230)' }, fh)
    const k = part(H, 'M -122 -222 C -164 -262 -156 -330 -92 -346 C -30 -368 60 -366 112 -340 C 166 -318 160 -254 124 -220 C 60 -236 -60 -238 -122 -222 Z', c.hatC, { rim, dx: 36 })
    for (let x = -260; x < 260; x += 26) { line(k.q, `M ${x} -380 L ${x + 90} -200`, '#8d8885', 2.4, 0.4); line(k.q, `M ${x + 90} -380 L ${x} -200`, '#2b2829', 2.4, 0.45) }
    for (const d of ['M 0 -362 C -12 -310 -12 -270 -8 -232', 'M 0 -362 C -60 -340 -96 -290 -104 -228', 'M 0 -362 C 60 -340 92 -290 100 -228']) line(k.q, d, dark(c.hatC, 0.55), 5)
    svg('ellipse', { cx: 0, cy: -362, rx: 13, ry: 7, fill: dark(c.hatC, 0.35) }, H)
    part(H, 'M -126 -228 C -60 -256 60 -256 128 -226 C 112 -196 60 -186 0 -186 C -60 -186 -112 -198 -126 -228 Z', dark(c.hatC, 0.3), { rim, dx: 0, dy: 8, rw: 3 })
  }

  function update(t, st = {}) {
    const { x = 0, y = 0, scale = 1, lean = 0, tilt = 0, nod = 0, turn = 0, mouth = 0, wide = 0, smile = 0, brows: bw = 'neutral', look = [0, 0], lids = 0, armR: aR = null, armL: aL = null, handR = 'open', handL = 'open', wristR = 0, wristL = 0, seed = 0, breathe = 1 } = st
    const br = Math.sin(t * 1.7 + seed) * breathe
    root.setAttribute('transform', `translate(${x} ${y}) rotate(${lean}) scale(${scale})`)
    body.setAttribute('transform', `translate(0 ${f1(-br * 2.2)}) scale(${(1 + br * 0.003).toFixed(4)} 1)`)
    head.setAttribute('transform', `translate(${f1(tilt * 1.2 + turn * 10)} ${f1(-br * 3 + nod * 20)}) rotate(${f1(tilt * 0.9 + Math.sin(t * 0.9 + seed) * 0.8)})`)
    const ft = `translate(${f1(turn * 20)} ${f1(nod * 10)})`
    F.setAttribute('transform', ft)
    F0.setAttribute('transform', ft)
    N.setAttribute('transform', `translate(${f1(turn * 7)} 0)`)
    fh.setAttribute('transform', `translate(${f1(turn * 5)} ${f1(nod * 4)})`)
    ears.forEach((e) => e.setAttribute('transform', `translate(${f1(-turn * 10)} 0)`))
    for (const [A, P, pose, wr, i] of [[armL, aL, handL, wristL, 0], [armR, aR, handR, wristR, 1]]) {
      A.g.setAttribute('display', P ? 'inline' : 'none')
      hang[i].setAttribute('display', P ? 'none' : 'inline')
      if (!P) continue
      const s = A.s
      const p0 = [s * 236, 196]
      const a1 = Math.PI / 2 - s * P[0]
      const p1 = [p0[0] + Math.cos(a1) * 196, p0[1] + Math.sin(a1) * 196]
      const a2 = Math.PI / 2 - s * (P[0] + P[1])
      const p2 = [p1[0] + Math.cos(a2) * 176, p1[1] + Math.sin(a2) * 176]
      A.v.set(limb(p0, p1, p2, 70, 60, 46))
      A.str.forEach((e, k) => e.setAttribute('d', limb(p0, p1, p2, ...[70, 60, 46].map((w) => w * [0.1, 0.36][k]))))
      A.end.setAttribute('transform', `translate(${f1(p2[0])} ${f1(p2[1])}) rotate(${f1((a2 * 180) / Math.PI + 90 + wr)})`)
      A.h.pose(pose)
    }
    const [bh, ba] = BROWS[bw] ?? BROWS.neutral
    brows.forEach((b, i) => {
      const s = i ? 1 : -1
      const cock = c.smirk && s > 0 ? -7 : 0 // un sourcil plus haut que l'autre
      const y0 = -170 + bh - mouth * 4 + cock * bw0
      const yi = y0 + ba
      const yo = y0 - ba * 0.5
      b.setAttribute('d', `M ${s * 14} ${f1(yi - 9)} L ${s * 62} ${f1(yo - 17)} L ${s * 92} ${f1(yo + 1)} L ${s * 62} ${f1(yo - 3)} L ${s * 18} ${f1(yi + 9)} Z`)
    })
    const ph = (t + seed * 1.7) % (3.4 + (seed % 1))
    const blink = ph < 0.16 ? Math.sin((ph / 0.16) * Math.PI) : 0
    for (const e of eyes) {
      const base = c.lid + lids * 0.4 + (bw === 'angry' ? 0.12 : bw === 'surprised' ? -0.18 : 0)
      const lv = base + (1 - base) * blink
      e.lid.setAttribute('transform', `translate(0 ${f1(-15 + lv * 28)}) rotate(4)`)
      e.p.setAttribute('transform', `translate(${f1((look[0] * 7 + turn * 5) * e.s + 1)} ${f1(-1 + look[1] * 3)})`)
    }
    const m = Math.max(0, Math.min(1, mouth))
    const w = 33 + 8 * Math.max(0, wide) - 9 * Math.max(0, -wide) * m + smile * 5
    const h = m * (36 - 8 * Math.max(0, wide))
    const sm = (c.smirk ?? 0) * 6 + smile * 5 - (bw === 'angry' ? 3 : 0)
    const yl = 2 - sm * 0.15
    const yr = 1 - sm
    if (bq) M.setAttribute('transform', `translate(0 ${f1(-27)})`)
    upLip.setAttribute('d', `M ${-w} ${yl} L -10 -9 L 0 -6 L 10 -9 L ${w} ${f1(yr)} Q 0 ${f1(-1 - h * 0.12)} ${-w} ${yl} Z`)
    if (m < 0.06) {
      mOut.setAttribute('d', '')
      mc.els[0].setAttribute('d', '')
      teeth.setAttribute('d', '')
      mLine.setAttribute('d', `M ${-w} ${yl} Q 0 ${f1(3)} ${w} ${f1(yr)}`)
      lowLip.setAttribute('d', `M ${-w + 8} 2 Q 0 5 ${w - 8} 1 Q 0 20 ${-w + 8} 2 Z`)
    } else {
      const d = `M ${-w} ${yl} Q 0 ${f1(-1 - h * 0.14)} ${w} ${f1(yr)} C ${f1(w * 0.8)} ${f1(h * 1.15)} ${f1(-w * 0.8)} ${f1(h * 1.15)} ${-w} ${yl} Z`
      mOut.setAttribute('d', d)
      mc.els[0].setAttribute('d', d)
      mLine.setAttribute('d', '')
      teeth.setAttribute('d', `M -60 -16 H 60 V ${f1(1 + h * 0.2)} H -60 Z`)
      tongue.setAttribute('cy', f1(h * 0.95 + 2))
      lowLip.setAttribute('d', `M ${-w + 2} ${f1(yl + 2)} C ${f1(-w * 0.8)} ${f1(h * 1.15 + 13)} ${f1(w * 0.8)} ${f1(h * 1.15 + 13)} ${w - 2} ${f1(yr + 2)} C ${f1(w * 0.7)} ${f1(h)} ${f1(-w * 0.7)} ${f1(h)} ${-w + 2} ${f1(yl + 2)} Z`)
    }
  }
  return { root, head, update }
}
