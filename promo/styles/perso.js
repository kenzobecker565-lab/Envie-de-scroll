/** Le procureur et l'avocat, redessinés pour chaque style. Origine : le menton. */
import { clip, lg, rg, svg } from '../incendie/kit.js'
import { INK, circ, dk, line, lt, mix, paint, rr } from './pinceaux.js'
const f = (n) => +n.toFixed(1)
const egg = (w, H, j) => `M 0 ${-H} C ${w * 0.86} ${-H} ${w * 1.04} ${-H * 0.74} ${w} ${-H * 0.48} C ${w * 0.98} ${-H * 0.22} ${w * j} 0 0 0 C ${-w * j} 0 ${-w * 0.98} ${-H * 0.22} ${-w} ${-H * 0.48} C ${-w * 1.04} ${-H * 0.74} ${-w * 0.86} ${-H} 0 ${-H} Z`
const C = {
  procureur: { skin: '#f3c9a8', hair: '#7a5a4a', suit: '#6d7590', vest: '#8d95ac', tie: '#d8404a' },
  avocate: { skin: '#e6b48a', hair: '#4a2e24', suit: '#2f5fa8', vest: '#4577c4', tie: '#f0b03c' },
}
const GEO = {
  1: { procureur: { w: 98, H: 268, j: 0.62, sh: 238, n: 40, nk: 62 }, avocate: { w: 110, H: 270, j: 0.76, sh: 268, n: 54, nk: 52 } },
  2: { procureur: { w: 124, H: 316, j: 0.85, sh: 226, n: 44, nk: 44 }, avocate: { w: 146, H: 292, j: 1.0, sh: 262, n: 60, nk: 30 } },
  3: { procureur: { w: 118, H: 392, j: 0.7, sh: 170, n: 32, nk: 60 }, avocate: { w: 178, H: 318, j: 1.05, sh: 268, n: 60, nk: 22 } },
  4: { procureur: { w: 232, H: 400, j: 0.95, sh: 134, n: 46, nk: 6 }, avocate: { w: 246, H: 392, j: 1.02, sh: 156, n: 60, nk: 4 } },
}
const TON = { 1: (c) => mix(c, '#3a4560', 0.08), 2: (c) => mix(c, '#c9b391', 0.16), 3: (c) => c, 4: (c) => mix(c, '#ff9ad0', 0.1) }

export function perso(st, parent, who, rim) {
  const g0 = GEO[st][who]
  const c = Object.fromEntries(Object.entries(C[who]).map(([k, v]) => [k, TON[st](v)]))
  if (st === 3 && who === 'procureur') { c.suit = '#8087b8'; c.vest = '#aab0dc'; c.hair = '#a8653a' }
  if (st === 3 && who === 'avocate') { c.suit = '#2f7be0'; c.vest = '#59a0ff'; c.hair = '#6a3a22' }
  const { w, H, j, sh, n, nk } = g0
  const P = who === 'procureur'
  const root = svg('g', {}, parent)
  const back = svg('g', {}, root)
  const body = svg('g', {}, root)
  const head = svg('g', {}, root)
  const p = (par, d, col, o) => paint(st, par, d, col, o)
  const mini = st === 4

  // ------------------------------------------------------------ le corps
  const legs = mini ? [-1, 1].map((s) => {
    const l = svg('g', {}, body)
    p(l, rr(s * 58 - 42, 270, 84, 130, 34), dk(st, c.suit, 0.18))
    p(l, `M ${s * 58 - 58} 428 C ${s * 58 - 66} 370 ${s * 58 + 66} 370 ${s * 58 + 62} 428 Q ${s * 58} 446 ${s * 58 - 58} 428 Z`, '#5a3a52')
    return l
  }) : []
  const yb = nk
  const bas = mini ? 318 : 1300
  const BD = mini
    ? `M ${-sh * 0.7} ${yb + 10} C ${-sh * 1.15} 60 ${-sh * 1.2} 230 ${-sh * 1.0} ${bas - 20} Q 0 ${bas + 34} ${sh * 1.0} ${bas - 20} C ${sh * 1.2} 230 ${sh * 1.15} 60 ${sh * 0.7} ${yb + 10} Z`
    : `M ${-n} ${yb - 16} C ${-n - 14} ${yb + 34} ${-sh * 0.5} ${yb + 34} ${-sh * 0.78} ${yb + 62} C ${-sh * 1.06} ${yb + 92} ${-sh * 1.06} ${yb + 260} ${-sh * 1.02} ${yb + 420} L ${-sh * 1.1} ${bas} H ${sh * 1.1} L ${sh * 1.02} ${yb + 420} C ${sh * 1.06} ${yb + 260} ${sh * 1.06} ${yb + 92} ${sh * 0.78} ${yb + 62} C ${sh * 0.5} ${yb + 34} ${n + 14} ${yb + 34} ${n} ${yb - 16} Z`
  p(body, BD, c.suit, { rim, dx: 40 })
  const k = mini ? 0.62 : sh / 240
  const T = svg('g', { transform: `translate(0 ${yb}) scale(${k})` }, body)
  const q = n / k
  svg('path', { d: `M ${-q - 22} 6 L 0 280 L ${q + 22} 6 Z`, fill: '#fff' }, T)
  const L = mini ? 470 : 1500
  p(T, `M ${-q - 34} 40 L 0 270 L ${q + 34} 40 L 104 110 L 100 ${L} L -100 ${L} L -104 110 Z`, c.vest, { lw: 7, dx: 26 })
  for (let i = 0; i < (mini ? 3 : 7); i++) svg('circle', { cx: 0, cy: 326 + i * 62, r: st === 3 ? 10 : 7, fill: st === 3 ? INK : lt(c.vest, 0.55) }, T)
  p(T, 'M -17 58 L 17 58 L 33 214 L 0 262 L -33 214 Z', c.tie, { lw: 6, dx: 12 })
  p(T, 'M -28 22 L 28 22 L 19 70 Q 0 78 -19 70 Z', dk(st, c.tie, 0.12), { lw: 6, dx: 8 })
  for (const s of [-1, 1]) {
    p(T, `M ${s * (q + 6)} -6 L ${s * (q + 62)} 58 L ${s * 112} 96 L ${s * 146} 118 L ${s * 134} 178 L ${s * 86} ${mini ? 440 : 560} L ${s * 74} ${mini ? 440 : 560} L ${s * 84} 250 L ${s * (q + 20)} 62 Z`, s < 0 ? lt(c.suit, 0.12) : dk(st, c.suit, 0.12), { lw: 6, dx: 10 })
  }
  p(T, 'M 140 262 Q 146 226 162 234 Q 176 216 190 240 L 190 268 Z', '#ffffff', { lw: 5, flat: true })
  if (!mini) p(body, `M ${-n} -70 L ${-n - 2} ${yb + 6} Q 0 ${yb + 44} ${n + 2} ${yb + 6} L ${n} -70 Z`, dk(st, c.skin, 0.28), { flat: true })
  if (!mini) for (const s of [-1, 1]) p(body, `M ${s * n} ${yb - 26} L ${s * (n + 34)} ${yb + 8} L ${s * (n * 0.5 + 16)} ${yb + 62} L 0 ${yb + 24} Z`, '#ffffff', { lw: 7, dx: 5 })

  // ------------------------------------------------------------- les bras
  const AW = mini ? 74 : { 1: 84, 2: 88, 3: P ? 62 : 86 }[st]
  const arms = [-1, 1].map((s) => {
    const g = svg('g', {}, body)
    const sl = line(st, g, 'M 0 0', s > 0 ? dk(st, c.suit, 0.12) : lt(c.suit, 0.05), AW)
    const hg = svg('g', {}, g)
    const hs = mini ? 0.8 : { 1: 0.82, 2: 1.05, 3: 1.25 }[st]
    const h = svg('g', { transform: `scale(${hs * s} ${hs})` }, hg)
    p(h, rr(-AW * 0.42 / hs, -20, AW * 0.84 / hs, 40, 10), '#ffffff', { lw: 8, dx: 8 })
    const poses = {}
    const mk = (name, F, palm) => {
      const G = svg('g', {}, h)
      poses[name] = G
      const col = st === 3 ? '#ffffff' : c.skin
      if (st === 3) { for (const [d, fw] of F) line(3, G, d, col, fw); p(G, palm, col, { flat: true }); for (const [d, fw] of F) svg('path', { d, fill: 'none', stroke: col, 'stroke-width': fw, 'stroke-linecap': 'round' }, G); svg('path', { d: palm, fill: col }, G); svg('path', { d: 'M -14 -62 V -36 M 8 -62 V -36', stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round' }, G) }
      else { for (const [d, fw] of F) line(st, G, d, col, fw); p(G, palm, col, { flat: st !== 2 }) }
    }
    const palm = 'M -34 -8 C -46 -46 -40 -78 -18 -84 L 22 -84 C 40 -78 44 -44 34 -8 Q 0 6 -34 -8 Z'
    if (st === 1) {
      mk('open', [['M -26 -74 Q -34 -112 -38 -134', 21], ['M -8 -80 Q -10 -124 -12 -152', 22], ['M 11 -80 Q 14 -122 15 -148', 22], ['M 28 -72 Q 36 -104 40 -126', 20], ['M -28 -34 Q -62 -52 -70 -82', 22]], palm)
      mk('point', [['M -20 -74 Q -24 -122 -26 -158', 23], ['M 2 -78 Q 6 -92 4 -60', 23], ['M 20 -76 Q 28 -88 24 -56', 22], ['M -28 -34 Q -44 -56 -20 -60', 22]], palm)
    } else {
      mk('open', [['M -24 -72 Q -40 -110 -48 -134', 33], ['M 2 -78 Q 2 -122 2 -150', 34], ['M 26 -70 Q 42 -106 50 -128', 32], ['M -26 -26 Q -64 -40 -80 -70', 33]], palm)
      mk('point', [['M -18 -74 Q -22 -122 -24 -160', 35], ['M 12 -78 Q 16 -86 12 -58', 32], ['M 30 -70 Q 34 -78 28 -52', 30], ['M -26 -28 Q -44 -48 -8 -44', 32]], palm)
    }
    return { s, sl, hg, poses, g }
  })

  // -------------------------------------------------------------- la tête
  const hairBack = svg('g', {}, back)
  const curls = (r, y0) => {
    let d = ''
    const N = st === 1 ? 13 : 10
    for (let i = 0; i <= N; i++) {
      const a = Math.PI * (1.05 - (i / N) * 1.1)
      const R = r * (0.92 + 0.16 * (i % 3 === 1))
      d += `${circ(f(Math.cos(a) * w * 1.0), f(y0 - Math.sin(a) * H * 0.4), f(R))} `
    }
    for (let i = 0; i < 6; i++) d += `${circ(f(-w * 0.72 + i * w * 0.29), f(y0 - H * 0.2 - (i % 2) * 12), f(r * 1.05))} `
    return d
  }
  if (!P) p(hairBack, curls(w * 0.36, -H * 0.72), dk(st, c.hair, 0.25), { multi: true })
  for (const s of [-1, 1]) {
    p(head, circ(s * w * 1.02, -H * 0.42, w * (st === 3 ? 0.24 : 0.17), H * (st === 4 ? 0.09 : 0.1)), s > 0 ? dk(st, c.skin, 0.12) : c.skin, { rim: s > 0 ? rim : null, dx: 6 })
    svg('path', { d: `M ${s * w * 1.03} ${-H * 0.46} q ${s * w * 0.09} ${H * 0.03} ${s * w * 0.0} ${H * 0.07}`, fill: 'none', stroke: dk(st, c.skin, 0.4), 'stroke-width': 5, 'stroke-linecap': 'round' }, head)
  }
  const HD = egg(w, H, j)
  p(head, HD, c.skin, { rim, dx: 34, doux: true })
  const cl = clip([['path', { d: HD }]])
  const face0 = svg('g', { 'clip-path': cl.url }, head)
  if (st === 1) svg('path', { d: `M ${w * 0.3} ${-H * 1.1} C ${w * 0.5} ${-H * 0.7} ${w * 0.14} ${-H * 0.46} ${w * 0.32} ${-H * 0.26} C ${w * 0.4} ${-H * 0.12} ${w * 0.1} ${H * 0.04} ${w * 0.1} 20 H ${w * 1.4} V ${-H * 1.1} Z`, fill: dk(1, c.skin, 0.5), opacity: 0.22 }, face0)
  const inner = svg('g', {}, face0)
  const F = svg('g', {}, head)
  const by = -H * (mini ? 0.44 : 0.5)
  const ex = w * { 1: 0.42, 2: 0.42, 3: P ? 0.42 : 0.34, 4: 0.44 }[st]
  for (const s of [-1, 1]) {
    const cx = s * (ex + w * 0.2)
    const cy = by + H * (st === 3 ? 0.17 : 0.14)
    if (st === 2) svg('circle', { cx, cy, r: w * 0.17, fill: '#e98a72', opacity: 0.75 }, inner)
    else svg('ellipse', { cx, cy, rx: w * 0.24, ry: w * 0.15, fill: rg([[0, '#ff5470', st === 1 ? 0.34 : 0.75], [1, '#ff5470', 0]]) }, inner)
  }
  if (!P) {
    const b = -H * 0.4
    const m = -H * 0.3
    p(head, `M ${-w * 1.02} ${b - 20} C ${-w * 0.9} ${b + H * 0.1} ${-w * 0.66} ${m} ${-w * 0.3} ${m} C ${-w * 0.14} ${m - H * 0.03} ${w * 0.14} ${m - H * 0.03} ${w * 0.3} ${m} C ${w * 0.66} ${m} ${w * 0.9} ${b + H * 0.1} ${w * 1.02} ${b - 20} C ${w * 1.12} ${-H * 0.14} ${w * 0.8} ${H * 0.1} 0 ${H * (st === 1 ? 0.1 : 0.13)} C ${-w * 0.8} ${H * 0.1} ${-w * 1.12} ${-H * 0.14} ${-w * 1.02} ${b - 20} Z`, c.hair, { rim })
    for (const [x, y] of [[-0.7, 0.12], [-0.45, 0.03], [0.45, 0.03], [0.7, 0.12]]) svg('path', { d: `M ${w * x} ${-H * (y + 0.05)} q ${w * 0.04} ${H * 0.05} ${-w * x * 0.2} ${H * 0.08}`, fill: 'none', stroke: st === 3 ? INK : lt(c.hair, 0.25), 'stroke-width': st === 1 ? 4 : 7, 'stroke-linecap': 'round', opacity: 0.7 }, head)
  }
  const F2 = svg('g', {}, head)

  // La bouche.
  const M = svg('g', { transform: `translate(0 ${-H * (mini ? 0.17 : P ? 0.17 : 0.15)}) scale(${{ 1: 0.72, 2: 0.95, 3: 1.35, 4: 1.0 }[st]})` }, F2)
  const mc = clip([['path', { d: '' }]])
  const mo = svg('path', { fill: st === 2 ? '#7a2434' : '#5a1022', stroke: st === 3 ? INK : 'none', 'stroke-width': 9, 'stroke-linejoin': 'round' }, M)
  const mi = svg('g', { 'clip-path': mc.url }, M)
  const tong = svg('ellipse', { rx: 26, ry: 20, fill: '#ff6f7c' }, mi)
  const teeth = svg('path', { fill: '#fff' }, mi)
  const ml = svg('path', { fill: 'none', stroke: P ? (st === 3 ? INK : dk(st, c.skin, 0.65)) : lt(c.skin, 0.1), 'stroke-width': st === 1 ? 7 : 9, 'stroke-linecap': 'round' }, M)

  // Le nez.
  const ny = by + H * (mini ? 0.11 : 0.16)
  const N = svg('g', {}, F2)
  if (st === 1) {
    svg('path', { d: `M 2 ${by + 6} C 14 ${by + 24} 24 ${ny - 8} 20 ${ny + 2} C 12 ${ny + 13} -8 ${ny + 12} -14 ${ny + 4}`, fill: 'none', stroke: dk(1, c.skin, 0.5), 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, N)
  } else if (st === 2) p(N, `M -6 ${by - 4} L 26 ${ny + 14} L -22 ${ny + 14} Z`, dk(2, c.skin, 0.12))
  else if (st === 3) p(N, P ? `M -14 ${by + 24} C 40 ${by + 14} 78 ${ny + 4} 60 ${ny + 26} C 44 ${ny + 48} -24 ${ny + 44} -20 ${ny + 16} Z` : circ(0, ny, 50, 40), mix(c.skin, '#ff6a4a', 0.32), { lw: 10, dx: 10 })
  else { p(N, circ(0, ny, P ? 22 : 30, P ? 18 : 25), mix(c.skin, '#ff5a6a', 0.38)) }

  // Les yeux.
  const eyes = [-1, 1].map((s) => {
    const g = svg('g', { transform: `translate(${s * ex} ${by})` }, F2)
    const op = svg('g', {}, g)
    let pu
    if (st === 1) {
      svg('path', { d: 'M -22 2 C -14 -15 12 -16 22 0 C 12 12 -12 13 -22 2 Z', fill: '#f4efe6' }, op)
      pu = svg('g', {}, op)
      svg('circle', { cy: -1, r: 11.5, fill: P ? '#4d6a8c' : '#5a3a26' }, pu)
      svg('circle', { cy: -1, r: 6.5, fill: '#10131f' }, pu)
      svg('circle', { cx: -4, cy: -5, r: 3, fill: '#fff' }, pu)
      svg('path', { d: 'M -24 2 C -14 -18 12 -19 24 -1', fill: 'none', stroke: '#2a1c22', 'stroke-width': 7, 'stroke-linecap': 'round' }, op)
    } else if (st === 2) {
      pu = svg('g', {}, op)
      svg('ellipse', { rx: 14, ry: 19, fill: '#2c2a33' }, pu)
    } else if (st === 3) {
      svg('ellipse', { rx: w * (P ? 0.4 : 0.31), ry: H * (P ? 0.14 : 0.19), fill: '#fff', stroke: INK, 'stroke-width': 11 }, op)
      pu = svg('g', {}, op)
      svg('ellipse', { rx: 15, ry: 19, fill: INK }, pu)
      svg('circle', { cx: -5, cy: -7, r: 6, fill: '#fff' }, pu)
    } else {
      pu = svg('g', {}, op)
      svg('ellipse', { rx: 36, ry: 47, fill: lg([[0, '#1c1030'], [0.55, '#2e1c50'], [1, P ? '#5a7ad0' : '#a0623a']]) }, pu)
      svg('ellipse', { cx: -12, cy: -18, rx: 13, ry: 16, fill: '#fff' }, pu)
      svg('circle', { cx: 13, cy: 18, r: 7, fill: '#fff', opacity: 0.85 }, pu)
    }
    const shut = svg('path', { fill: 'none', stroke: st === 1 ? '#2a1c22' : INK, 'stroke-width': { 1: 7, 2: 9, 3: 13, 4: 13 }[st], 'stroke-linecap': 'round' }, g)
    return { s, op, pu, shut }
  })
  if (P) {
    const R = { 1: 36, 2: 42, 3: 0, 4: 68 }[st]
    if (R) {
      const gl = svg('g', {}, F2)
      const col = { 1: '#c79a4a', 2: '#e0a63a', 4: '#ffb52e' }[st]
      const sw = { 1: 5, 2: 11, 4: 14 }[st]
      const d = [-1, 1].map((s) => circ(s * ex, by, R)).join(' ') + ` M ${-ex + R} ${by - 6} Q 0 ${by - 20} ${ex - R} ${by - 6} M ${-ex - R} ${by - 6} L ${-w * 1.0} ${by - 14} M ${ex + R} ${by - 6} L ${w * 1.0} ${by - 14}`
      if (st === 2) svg('path', { d, fill: 'none', stroke: '#1a122a', opacity: 0.25, 'stroke-width': sw, transform: 'translate(5 7)' }, gl)
      svg('path', { d, fill: '#dff0ff', 'fill-opacity': st === 1 ? 0.08 : 0.14, stroke: col, 'stroke-width': sw }, gl)
      for (const s of [-1, 1]) svg('path', { d: `M ${s * ex - R * 0.6} ${by - R * 0.1} L ${s * ex - R * 0.15} ${by - R * 0.6}`, stroke: '#fff', 'stroke-width': sw * 0.6, 'stroke-linecap': 'round', opacity: 0.8 }, gl)
    } else {
      // Dessin animé : les lunettes sont les yeux.
      const d = [-1, 1].map((s) => circ(s * ex, by, w * 0.46, H * 0.16)).join(' ')
      svg('path', { d, fill: 'none', stroke: INK, 'stroke-width': 26 }, F2)
      svg('path', { d, fill: 'none', stroke: '#ffc22e', 'stroke-width': 12 }, F2)
    }
  }
  // Les cheveux.
  const top = svg('g', {}, head)
  if (P) {
    const hp = st === 3
      ? `M ${-w * 1.02} ${-H * 0.7} C ${-w * 1.3} ${-H * 1.0} ${-w * 0.7} ${-H * 1.16} ${-w * 0.2} ${-H * 1.1} C ${w * 0.1} ${-H * 1.3} ${w * 0.9} ${-H * 1.26} ${w * 1.35} ${-H * 1.12} C ${w * 1.1} ${-H * 1.08} ${w * 1.1} ${-H * 1.0} ${w * 1.02} ${-H * 0.7} C ${w * 0.9} ${-H * 0.86} ${w * 0.4} ${-H * 0.93} ${-w * 0.1} ${-H * 0.9} C ${-w * 0.5} ${-H * 0.88} ${-w * 0.8} ${-H * 0.84} ${-w * 1.02} ${-H * 0.7} Z`
      : `M ${-w * 1.03} ${-H * 0.52} C ${-w * 1.2} ${-H * 0.92} ${-w * 0.74} ${-H * 1.1} ${-w * 0.2} ${-H * 1.09} C ${w * 0.3} ${-H * 1.16} ${w * 1.22} ${-H * 1.06} ${w * 1.03} ${-H * 0.52} C ${w * 0.97} ${-H * 0.62} ${w * 0.96} ${-H * 0.7} ${w * 0.8} ${-H * 0.78} C ${w * 0.4} ${-H * 0.76} ${-w * 0.1} ${-H * 0.82} ${-w * 0.42} ${-H * 0.94} C ${-w * 0.5} ${-H * 0.84} ${-w * 0.92} ${-H * 0.74} ${-w * 1.03} ${-H * 0.52} Z`
    p(top, hp, c.hair, { rim })
    for (const [a, b] of [[-0.1, 0.3], [0.2, 0.62]]) svg('path', { d: `M ${w * a} ${-H * (st === 3 ? 1.0 : 0.93)} C ${w * (a + 0.2)} ${-H * (st === 3 ? 1.08 : 1.0)} ${w * b} ${-H * (st === 3 ? 1.08 : 1.0)} ${w * (b + 0.22)} ${-H * (st === 3 ? 0.98 : 0.88)}`, fill: 'none', stroke: st === 3 ? INK : lt(c.hair, 0.26), 'stroke-width': st === 1 ? 5 : 8, 'stroke-linecap': 'round', opacity: 0.8 }, top)
  } else {
    p(top, curls(w * (st === 1 ? 0.25 : 0.29), -H * 0.71), c.hair, { multi: true })
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.9 - i * 0.133)
      const x = Math.cos(a) * w * 0.82
      const y = -H * 0.74 - Math.sin(a) * H * 0.31
      const z = w * 0.12
      svg('path', { d: `M ${f(x - z)} ${f(y + z * 0.3)} C ${f(x - z)} ${f(y - z)} ${f(x + z)} ${f(y - z)} ${f(x + z * 0.8)} ${f(y + z * 0.4)}`, fill: 'none', stroke: st === 3 ? INK : lt(c.hair, 0.24), 'stroke-width': st === 1 ? 5 : 8, 'stroke-linecap': 'round', opacity: 0.75 }, top)
    }
  }
  const FB = svg('g', {}, head)
  const brows = [-1, 1].map(() => line(st, FB, 'M 0 0', st === 3 ? INK : dk(st, c.hair, 0.25), { 1: P ? 10 : 13, 2: 15, 3: 20, 4: 17 }[st], { flat: true }))

  return {
    root,
    update(t, { x, y, scale = 1, mouth = 0, wide = 0, sp = 0, up = 0, pose = 'open', pop = 0, sad = 0, hop = 0 }) {
      const E = { 1: 0.5, 2: 0.8, 3: 1.7, 4: 1.3 }[st] // ampleur du jeu
      const s0 = P ? 0.4 : 2.1
      const beat = Math.sin(t * 4.6 + s0) * 0.5 + Math.sin(t * 2.3 + 1) * 0.5
      const br = Math.sin(t * 2 + s0)
      const sq = st > 2 ? 0.035 * E * Math.sin(t * 9.2) * sp : 0
      root.setAttribute('transform', `translate(${x} ${f(y - hop)}) scale(${f(scale * 1000 * (1 - sq * 0.6)) / 1000} ${f(scale * 1000 * (1 + sq * 0.6)) / 1000}) rotate(${f(0.8 * E * Math.sin(t * 0.8 + s0))})`)
      body.setAttribute('transform', `translate(0 ${f(-br * 2.5)})`)
      const ti = E * (2.4 * Math.sin(t * 1.3 + s0) + 1.6 * beat * sp)
      const st2 = 1 + 0.045 * E * mouth
      const ht = `translate(${f(ti * 1.2)} ${f(-br * 4 + E * 5 * mouth)}) rotate(${f(ti)}) scale(${(1 / Math.sqrt(st2)).toFixed(4)} ${st2.toFixed(4)})`
      head.setAttribute('transform', ht)
      back.setAttribute('transform', ht)
      const tu = (P ? 1 : -1) * 0.1 + 0.2 * Math.sin(t * 0.9 + s0)
      const ft = `translate(${f(tu * w * 0.26)} ${f(3 * beat * sp)})`
      for (const e of [F, F2, FB, inner]) e.setAttribute('transform', ft)
      N.setAttribute('transform', `translate(${f(tu * w * 0.12)} 0)`)
      top.setAttribute('transform', `translate(${f(tu * w * 0.06)} 0)`)
      // Bras : un seul se lève, l'autre reste le long du corps.
      for (const a of arms) {
        const act = a.s === (P ? 1 : -1)
        const lx = sh * (mini ? 0.98 : 0.86)
        const p0 = [a.s * lx, yb + (mini ? 62 : 118)]
        const L1 = mini ? 92 : { 1: 190, 2: 180, 3: 205 }[st]
        const L2 = mini ? 92 : { 1: 178, 2: 166, 3: 200 }[st]
        const k2 = act ? up : 0
        const th1 = (0.1 + k2 * (mini ? 1.5 : st === 1 ? 0.2 : 0.3)) + 0.05 * E * beat * sp * k2
        const th2 = (mini ? 0.5 : 0.1) + k2 * (mini ? 0.75 : 2.45) + 0.15 * E * beat * sp * k2
        const p1 = [p0[0] + a.s * Math.sin(th1) * L1, p0[1] + Math.cos(th1) * L1]
        const p2 = [p1[0] + a.s * Math.sin(th1 + th2) * L2, p1[1] + Math.cos(th1 + th2) * L2]
        a.sl.set(`M ${f(p0[0])} ${f(p0[1])} Q ${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}`)
        const ang = (Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) * 180) / Math.PI + 90
        a.hg.setAttribute('transform', `translate(${f(p2[0])} ${f(p2[1])}) rotate(${f(ang + 9 * E * beat * sp * k2)})`)
        for (const n2 in a.poses) a.poses[n2].setAttribute('display', n2 === (act ? pose : 'open') ? 'inline' : 'none')
      }
      // Yeux et sourcils.
      const ph = (t + s0 * 1.7) % 2.7
      const bl = ph < 0.16 ? Math.sin((ph / 0.16) * Math.PI) : 0
      for (const e of eyes) {
        const off = bl > 0.7
        e.op.setAttribute('display', off ? 'none' : 'inline')
        const q2 = { 1: 22, 2: 20, 3: 34, 4: 38 }[st]
        e.shut.setAttribute('d', off ? `M ${-q2} 0 Q 0 ${q2 * 0.55} ${q2} 0` : '')
        const big = 1 + pop * (st === 3 ? 0.28 : st === 4 ? 0.12 : 0.05)
        e.op.setAttribute('transform', `scale(${big.toFixed(3)} ${(big * (1 - bl * 0.85)).toFixed(3)})`)
        const lk = { 1: 5, 2: 6, 3: 13, 4: 5 }[st]
        e.pu.setAttribute('transform', `translate(${f(tu * lk * 3 + (st === 3 ? -e.s * 7 : 0))} ${f(Math.sin(t * 1.1) * lk * 0.3 - pop * lk * 0.4)})`)
      }
      brows.forEach((b, i) => {
        const s = i ? 1 : -1
        const y0 = by - H * { 1: 0.135, 2: 0.17, 3: P ? 0.2 : 0.23, 4: 0.17 }[st] - mouth * 5 * E - pop * 16 * E
        const bw = w * { 1: 0.24, 2: 0.2, 3: 0.26, 4: 0.17 }[st]
        const inn = -6 * sad * E
        b.set(`M ${f(s * (ex - bw))} ${f(y0 + inn)} Q ${f(s * ex)} ${f(y0 - 13)} ${f(s * (ex + bw))} ${f(y0 + 6)}`)
      })
      // Bouche.
      const m = Math.min(1, Math.max(0, mouth))
      const mw = 34 + 17 * Math.max(0, wide) - 13 * Math.max(0, -wide) * m
      const mh = m * (62 - 18 * Math.max(0, wide))
      const cu = (P ? 3 : 9) * (st === 1 ? 0.6 : 1)
      if (m < 0.06) {
        ml.setAttribute('d', `M ${f(-mw)} ${-cu} Q 0 ${cu + 3} ${f(mw)} ${-cu}`)
        mo.setAttribute('d', '')
        mc.els[0].setAttribute('d', '')
      } else {
        const d = `M ${f(-mw)} ${f(-cu * 0.6)} C ${f(-mw * 0.5)} ${f(-8 - mh * 0.14)} ${f(mw * 0.5)} ${f(-8 - mh * 0.14)} ${f(mw)} ${f(-cu * 0.6)} C ${f(mw * 0.9)} ${f(mh * 1.12)} ${f(-mw * 0.9)} ${f(mh * 1.12)} ${f(-mw)} ${f(-cu * 0.6)} Z`
        mo.setAttribute('d', d)
        mc.els[0].setAttribute('d', d)
        ml.setAttribute('d', '')
        teeth.setAttribute('d', `M ${f(-mw)} -26 H ${f(mw)} V ${f(1 + mh * 0.14)} Q 0 ${f(6 + mh * 0.2)} ${f(-mw)} ${f(1 + mh * 0.14)} Z`)
        tong.setAttribute('cy', f(mh * 0.95 + 5))
      }
    },
  }
}
