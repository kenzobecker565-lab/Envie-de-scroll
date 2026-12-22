/**
 * Personnages en aplats : deux tons francs (lumière, ombre) et un liseré de
 * lumière net, sans dégradé. Même interface que personnage.js.
 *   ink  : contour foncé autour des formes
 *   eyes : 'dot' (ovale sombre, un reflet) ou 'white' (blanc d'œil et pupille)
 */
import { clip, shade, svg } from './kit.js'

export const STYLE = { ink: false, eyes: 'dot' }
const INK = '#1a1230'
const HEAD = 'M 0 -300 C 104 -300 142 -232 138 -146 C 135 -70 104 6 40 32 C 16 41 -16 41 -40 32 C -104 6 -135 -70 -138 -146 C -142 -232 -104 -300 0 -300 Z'
const BODY = 'M -262 1000 L -246 420 C -256 236 -240 134 -150 96 C -100 76 -58 66 -46 20 L 46 20 C 58 66 100 76 150 96 C 240 134 256 236 246 420 L 262 1000 Z'
const HAIR = {
  slick: { front: 'M -142 -128 C -172 -262 -104 -346 10 -344 C 124 -342 172 -262 142 -128 C 140 -176 130 -206 104 -224 C 50 -210 -30 -226 -70 -262 C -92 -226 -136 -190 -142 -128 Z', hi: 'M -84 -292 C -30 -326 50 -326 96 -288 C 50 -308 -30 -306 -84 -292 Z' },
  short: { front: 'M -142 -140 C -158 -280 -90 -336 0 -336 C 90 -336 158 -280 142 -140 C 138 -190 128 -218 102 -236 C 40 -222 -40 -222 -102 -236 C -128 -218 -138 -190 -142 -140 Z', hi: 'M -84 -288 C -30 -318 44 -318 88 -286 C 40 -302 -34 -302 -84 -288 Z' },
  bun: { back: 'M -84 -374 a 84 74 0 1 0 168 0 a 84 74 0 1 0 -168 0 Z', front: 'M -142 -106 C -170 -262 -100 -332 0 -332 C 100 -332 170 -262 142 -106 C 138 -170 112 -226 62 -258 C 20 -216 -70 -196 -118 -190 C -134 -166 -140 -138 -142 -106 Z', hi: 'M -96 -270 C -50 -312 30 -318 74 -296 C 20 -300 -40 -290 -96 -270 Z' },
  long: { back: 'M -148 -180 C -190 -60 -178 80 -204 200 C -150 232 -100 214 -72 160 L 72 160 C 100 214 150 232 204 200 C 178 80 190 -60 148 -180 C 130 -300 -130 -300 -148 -180 Z', front: 'M -146 -84 C -178 -262 -106 -338 4 -338 C 112 -338 178 -262 146 -84 C 142 -156 122 -208 44 -262 C 6 -212 -70 -184 -118 -176 C -138 -150 -144 -118 -146 -84 Z', hi: 'M -100 -262 C -54 -310 30 -322 80 -298 C 22 -300 -44 -288 -100 -262 Z' },
  mop: { front: 'M -140 -136 C -168 -226 -144 -300 -84 -318 L -58 -350 L -20 -324 L 22 -356 L 52 -320 L 98 -340 L 104 -300 C 154 -276 168 -216 140 -136 C 130 -196 104 -232 40 -240 C -10 -214 -76 -218 -112 -228 C -128 -200 -136 -170 -140 -136 Z', hi: 'M -84 -280 C -40 -306 30 -308 80 -286 C 30 -294 -34 -294 -84 -280 Z' },
}
const BROWS = { neutral: [0, 0], angry: [14, 13], sad: [-6, -13], determined: [8, 7], surprised: [-20, -2], worried: [-10, -10], happy: [-14, -5] }

/** Une forme en aplats : liseré, ombre, lumière, découpés dans le même tracé. */
function cel(parent, d, color, { rim = null, dx = 34, dy = 12, sh = -0.24, rw = 9, line = 9 } = {}) {
  const g = svg('g', {}, parent)
  const c = clip([['path', { d }]])
  const q = svg('g', { 'clip-path': c.url }, g)
  const P = [c.els[0], svg('path', { d, fill: rim ?? shade(color, sh) }, q)]
  if (rim) P.push(svg('path', { d, fill: mixc(color, sh), transform: `translate(${-rw} ${-rw * 0.2})` }, q))
  P.push(svg('path', { d, fill: color, transform: `translate(${-dx} ${-dy})` }, q))
  if (STYLE.ink) P.push(svg('path', { d, fill: 'none', stroke: INK, 'stroke-width': line, 'stroke-linejoin': 'round' }, g))
  return { g, q, set: (nd) => P.forEach((e) => e.setAttribute('d', nd)) }
}
// L'ombre tire vers le violet : plus vivante qu'un simple noir.
function mixc(hex, k) {
  const a = parseInt(hex.slice(1), 16)
  const s = [58, 24, 92]
  const v = [(a >> 16) & 255, (a >> 8) & 255, a & 255].map((x, i) => Math.round(x + (s[i] - x) * Math.min(0.6, -k * 1.15)))
  return `#${v.map((x) => x.toString(16).padStart(2, '0')).join('')}`
}

function limb(p0, p1, p2, w0, w1, w2) {
  const L = []
  const R = []
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  const c1 = mix(p0, p1, 0.92)
  const c2 = mix(p2, p1, 0.92)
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
  return `M ${[...L, ...R].map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ')} Z`
}

function hand(parent, skin, side) {
  const root = svg('g', {}, parent)
  const out = {}
  const edge = STYLE.ink ? INK : mixc(skin, -0.4)
  const fin = (g, list) => {
    for (const [w, c] of [[30, edge], [21, skin]]) for (const [x1, y1, x2, y2, x3 = x2, y3 = y2] of list) svg('path', { d: `M ${x1 * side} ${y1} Q ${x2 * side} ${y2} ${x3 * side} ${y3}`, fill: 'none', stroke: c, 'stroke-width': STYLE.ink || w < 25 ? w : 25, 'stroke-linecap': 'round' }, g)
  }
  const P = 'M -32 14 C -40 -24 -34 -50 -18 -56 L 20 -56 C 36 -50 40 -20 32 14 C 20 26 -20 26 -32 14 Z'
  const palm = (g) => svg('path', { d: P, fill: skin }, g)
  out.open = svg('g', {}, root)
  fin(out.open, [[-22, -44, -34, -84, -42, -106], [-8, -50, -12, -94, -14, -122], [8, -50, 10, -94, 14, -120], [22, -44, 32, -80, 40, -100], [-24, -6, -56, -20, -68, -46]])
  palm(out.open)
  out.point = svg('g', {}, root)
  fin(out.point, [[-14, -46, -16, -90, -18, -128]])
  palm(out.point)
  fin(out.point, [[4, -52, 6, -44, 4, -26], [22, -46, 24, -38, 20, -22]])
  out.fist = svg('g', {}, root)
  palm(out.fist)
  fin(out.fist, [[-20, -52, -20, -44, -20, -28], [0, -54, 0, -46, 0, -30], [20, -50, 20, -42, 20, -28]])
  return { root, pose: (n) => Object.entries(out).forEach(([k, g]) => g.setAttribute('display', k === n ? 'inline' : 'none')) }
}

export function makePerson(parent, o = {}) {
  const { skin = '#f1c6a0', robe = '#c0392b', gown = false, jabot = false, hair = 'slick', hairColor = '#3b2416', beard = false, iris = '#5a3a1e', female = false, rim = '#8fb4ff', headset = false, shirt = null, lips = null, coat = false } = o
  const dk = '#24142e'
  const root = svg('g', {}, parent)
  const Hh = HAIR[hair]
  const backHair = svg('g', {}, root)
  if (Hh.back) cel(backHair, Hh.back, shade(hairColor, -0.2), { rim, dx: 40 })
  const body = svg('g', {}, root)
  const torso = svg('g', {}, body)
  const bd = cel(torso, BODY, robe, { rim, dx: 84, dy: 0, rw: 10 })
  const fold = mixc(robe, -0.24)
  for (const d of ['M -184 240 C -172 420 -190 700 -196 1000 L -210 1000 C -204 700 -192 420 -184 240 Z', 'M 96 200 C 90 420 100 700 104 1000 L 88 1000 C 86 700 82 420 96 200 Z']) svg('path', { d, fill: fold }, bd.q)
  if (gown) {
    svg('path', { d: 'M -40 90 L -30 1000 L 30 1000 L 40 90 Z', fill: fold }, bd.q)
    for (let k = 0; k < 14; k++) svg('circle', { cx: 0, cy: 226 + k * 44, r: 8, fill: shade(robe, 0.3) }, bd.q)
    svg('path', { d: 'M -186 108 L -124 86 L -112 340 L -176 346 Z', fill: shade(robe, -0.45) }, bd.q)
    svg('path', { d: 'M -179 286 L -115 281 L -112 340 L -176 346 Z', fill: '#f7f2e8' }, bd.q)
  }
  if (shirt) svg('path', { d: 'M -52 50 L 0 176 L 52 50 L 40 10 L -40 10 Z', fill: shirt }, torso)
  if (coat) {
    svg('path', { d: 'M -60 44 L -20 260 L -16 1000 L 16 1000 L 20 260 L 60 44 Z', fill: '#58a9bd' }, bd.q)
    for (const s of [-1, 1]) svg('path', { d: `M ${s * 60} 50 L ${s * 104} 140 L ${s * 70} 156 L ${s * 20} 270 Z`, fill: shade(robe, s < 0 ? 0.2 : -0.14) }, bd.q)
  }
  svg('path', { d: 'M -46 -40 L -46 44 C -26 74 26 74 46 44 L 46 -40 Z', fill: mixc(skin, -0.28) }, torso)
  if (jabot) {
    svg('path', { d: 'M -70 52 L 0 96 L 70 52 L 52 24 L 0 74 L -52 24 Z', fill: '#fff' }, torso)
    svg('path', { d: 'M -8 66 L 34 66 L 48 206 L 2 206 Z', fill: '#d5d3e4' }, torso)
    svg('path', { d: 'M -34 66 L 6 66 L 0 206 L -48 206 Z', fill: '#fff' }, torso)
  }
  const sleeve = gown ? [62, 58, 80] : [54, 46, 38]
  const arm = (side) => {
    const g = svg('g', {}, body)
    const col = side > 0 ? mixc(robe, -0.12) : robe
    const cap = svg('circle', { r: sleeve[0] - 1, fill: col }, g)
    const v = cel(g, 'M 0 0', col, { dx: 26, dy: 10 })
    const end = svg('g', {}, g)
    if (gown) {
      svg('ellipse', { rx: 78, ry: 18, fill: shade(robe, -0.7) }, end)
      svg('path', { d: 'M -34 6 L -36 -34 L 36 -34 L 34 6 Z', fill: '#fff' }, end)
    } else svg('rect', { x: -40, y: -14, width: 80, height: 24, rx: 10, fill: shade(robe, 0.25) }, end)
    const h = hand(svg('g', { transform: `translate(0 ${gown ? -48 : -30})` }, end), skin, side)
    return { v, cap, end, h, side, g }
  }
  const armL = arm(-1)
  const armR = arm(1)
  // Tête.
  const head = svg('g', {}, root)
  const ears = [-1, 1].map((s) => {
    const g = svg('g', {}, head)
    cel(g, `M ${s * 122} -164 C ${s * 164} -184 ${s * 172} -106 ${s * 126} -80 Z`, s > 0 ? mixc(skin, -0.2) : skin, { rim: s > 0 ? rim : null, dx: 8, dy: 0, rw: 7 })
    return g
  })
  const hd = cel(head, HEAD, skin, { rim, dx: 40, dy: 14, sh: -0.2 })
  const inH = hd.q
  const hairShadow = svg('path', { d: Hh.front, fill: mixc(skin, -0.22) }, inH)
  const F = svg('g', {}, inH)
  for (const s of [-1, 1]) svg('ellipse', { cx: s * 86, cy: -66, rx: 25, ry: 15, fill: '#ff6b6b', opacity: 0.42 }, F)
  if (beard) {
    const b = 'M -150 -150 C -132 -84 -104 -62 -66 -70 C -36 -84 36 -84 66 -70 C 104 -62 132 -84 150 -150 C 150 -20 100 44 40 54 C 14 60 -14 60 -40 54 C -100 44 -150 -20 -150 -150 Z'
    svg('path', { d: b, fill: hairColor }, F)
  }
  const dot = STYLE.eyes === 'dot'
  const eyes = [-1, 1].map((s) => {
    const g = svg('g', { transform: `translate(${s * 54} -136)` }, F)
    const op = svg('g', {}, g)
    let pupil
    if (dot) {
      pupil = svg('g', {}, op)
      svg('ellipse', { rx: 19, ry: 27, fill: dk }, pupil)
      svg('ellipse', { cx: 0, cy: 13, rx: 11, ry: 9, fill: shade(iris, 0.12) }, pupil)
      svg('circle', { cx: -6, cy: -11, r: 7.5, fill: '#fff' }, pupil)
    } else {
      const c = clip([['ellipse', { rx: 30, ry: 35 }]])
      const w = svg('g', { 'clip-path': c.url }, op)
      svg('ellipse', { rx: 30, ry: 35, fill: '#fff' }, w)
      pupil = svg('g', {}, w)
      svg('circle', { r: 17, fill: dk }, pupil)
      svg('circle', { cx: -6, cy: -7, r: 6, fill: '#fff' }, pupil)
      svg('path', { d: 'M -34 -40 H 34 V -20 Q 0 -30 -34 -20 Z', fill: '#cdc6e6' }, w)
    }
    const top = svg('path', { fill: 'none', stroke: dk, 'stroke-width': female ? 8 : 5, 'stroke-linecap': 'round', d: female ? (dot ? `M ${s * -18} -24 Q ${s * 4} -36 ${s * 22} -18 l ${s * 10} -7 M ${s * 14} -26 l ${s * 9} -10` : `M ${s * -28} -20 Q ${s * 2} -48 ${s * 32} -14 l ${s * 11} -9 M ${s * 22} -30 l ${s * 10} -10`) : dot ? '' : `M -28 -20 Q 0 -46 28 -20` }, op)
    const shut = svg('path', { fill: 'none', stroke: dk, 'stroke-width': 8, 'stroke-linecap': 'round' }, g)
    return { s, op, pupil, top, shut }
  })
  const brows = [-1, 1].map(() => svg('path', { fill: 'none', stroke: shade(hairColor, -0.1), 'stroke-width': female ? 11 : 17, 'stroke-linecap': 'round' }, F))
  svg('path', { d: 'M 2 -96 C 12 -84 20 -72 12 -66 C 6 -62 -4 -62 -10 -66', fill: 'none', stroke: mixc(skin, -0.45), 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, F)
  const M = svg('g', { transform: 'translate(0 -20)' }, F)
  const mc = clip([['path', { d: '' }]])
  const mOut = svg('path', { fill: '#5c1524', stroke: female ? (lips ?? '#c24a56') : beard ? shade(hairColor, -0.4) : mixc(skin, -0.5), 'stroke-width': female ? 9 : 5, 'stroke-linejoin': 'round' }, M)
  const inM = svg('g', { 'clip-path': mc.url }, M)
  const tongue = svg('ellipse', { rx: 24, ry: 15, fill: '#ef6b74' }, inM)
  const teeth = svg('path', { fill: '#fff' }, inM)
  const mLine = svg('path', { fill: 'none', stroke: female ? (lips ?? '#c24a56') : beard ? '#f0b9a0' : '#6b2430', 'stroke-width': 8, 'stroke-linecap': 'round' }, M)
  const tear = svg('path', { d: 'M 0 -4 C 12 14 13 26 0 30 C -13 26 -12 14 0 -4 Z', fill: '#8fd6ff', opacity: 0 }, F)
  const fh = svg('g', {}, head)
  const fr = cel(fh, Hh.front, hairColor, { rim, dx: 30, dy: 0, sh: -0.3 })
  svg('path', { d: Hh.hi, fill: shade(hairColor, 0.28) }, fr.q)
  if (headset) {
    svg('path', { d: 'M -152 -130 C -174 -376 174 -376 152 -130', fill: 'none', stroke: '#1b2140', 'stroke-width': 22, 'stroke-linecap': 'round' }, fh)
    svg('path', { d: 'M -150 -180 C -146 -350 40 -368 92 -318', fill: 'none', stroke: '#6f80bd', 'stroke-width': 7, 'stroke-linecap': 'round' }, fh)
    for (const s of [-1, 1]) cel(fh, `M ${s * 134} -184 h ${s * 24} q ${s * 24} 0 ${s * 24} 26 v 60 q 0 26 ${s * -24} 26 h ${s * -24} Z`, '#2c3563', { rim: s > 0 ? rim : null, dx: 12, dy: 0, rw: 6 })
    svg('path', { d: 'M -164 -84 C -164 0 -120 22 -60 10', fill: 'none', stroke: '#1b2140', 'stroke-width': 10, 'stroke-linecap': 'round' }, fh)
    svg('rect', { x: -76, y: -4, width: 44, height: 24, rx: 12, fill: '#2c3563' }, fh)
    svg('circle', { cx: -164, cy: -126, r: 8, fill: '#4dffb0' }, fh)
  }
  function update(t, st = {}) {
    const { x = 0, y = 0, scale = 1, lean = 0, tilt = 0, nod = 0, turn = 0, mouth = 0, wide = 0, smile = 0, brows: bw = 'neutral', look = [0, 0], lids = 0, armR: aR = null, armL: aL = null, handR = 'open', handL = 'open', wristR = 0, wristL = 0, tearT = -1, seed = 0, breathe = 1 } = st
    const br = Math.sin(t * 2.0 + seed) * breathe
    root.setAttribute('transform', `translate(${x} ${y}) rotate(${lean}) scale(${scale})`)
    body.setAttribute('transform', `translate(0 ${(-br * 2.4).toFixed(2)})`)
    const ht = `translate(${(tilt * 1.4 + turn * 8).toFixed(2)} ${(-br * 4 + nod * 26).toFixed(2)}) rotate(${(tilt + Math.sin(t * 1.1 + seed) * 0.8).toFixed(2)})`
    head.setAttribute('transform', ht)
    backHair.setAttribute('transform', `${ht} translate(${(-turn * 14).toFixed(1)} 0)`)
    F.setAttribute('transform', `translate(${(turn * 32).toFixed(1)} ${(nod * 14).toFixed(1)}) scale(${(1 - Math.abs(turn) * 0.07).toFixed(3)} 1)`)
    fh.setAttribute('transform', `translate(${(turn * 7).toFixed(1)} ${(nod * 5).toFixed(1)})`)
    hairShadow.setAttribute('transform', `translate(${(turn * 7 + 8).toFixed(1)} ${(16 + nod * 5).toFixed(1)})`)
    ears.forEach((e, i) => e.setAttribute('transform', `translate(${(-turn * 16 + (i ? -1 : 1) * Math.max(0, i ? turn : -turn) * 18).toFixed(1)} 0)`))
    for (const [A, P, pose, wr] of [[armL, aL, handL, wristL], [armR, aR, handR, wristR]]) {
      A.g.setAttribute('display', P ? 'inline' : 'none')
      if (!P) continue
      const s = A.side
      const p0 = [s * 178, 166]
      const a1 = Math.PI / 2 - s * P[0]
      const p1 = [p0[0] + Math.cos(a1) * 185, p0[1] + Math.sin(a1) * 185]
      const a2 = Math.PI / 2 - s * (P[0] + P[1])
      const p2 = [p1[0] + Math.cos(a2) * 165, p1[1] + Math.sin(a2) * 165]
      A.v.set(limb(p0, p1, p2, ...sleeve))
      A.cap.setAttribute('cx', p0[0])
      A.cap.setAttribute('cy', p0[1])
      A.end.setAttribute('transform', `translate(${p2[0].toFixed(1)} ${p2[1].toFixed(1)}) rotate(${((a2 * 180) / Math.PI + 90 + wr).toFixed(1)})`)
      A.h.pose(pose)
    }
    const [bh, ba] = BROWS[bw] ?? BROWS.neutral
    brows.forEach((b, i) => {
      const s = i ? 1 : -1
      const y0 = -(dot ? 186 : 196) + bh + Math.sin(t * 2.7 + i + seed) * 1.5 - mouth * 6
      b.setAttribute('d', `M ${s * 26} ${y0 + ba} Q ${s * 54} ${y0 - 11} ${s * 86} ${y0 - ba * 0.6 + 4}`)
    })
    const ph = (t + seed * 1.7) % (2.9 + (seed % 1))
    const lid = Math.max(ph < 0.16 ? Math.sin((ph / 0.16) * Math.PI) : 0, lids * 0.5)
    const joy = smile > 1.2 && mouth > 0.4
    for (const e of eyes) {
      const cl = lid > 0.72 || joy
      e.op.setAttribute('display', cl ? 'none' : 'inline')
      e.shut.setAttribute('d', cl ? (joy ? 'M -22 8 Q 0 -20 22 8' : 'M -22 2 Q 0 14 22 2') : '')
      e.op.setAttribute('transform', `scale(1 ${(1 - lid * 0.8).toFixed(3)})`)
      e.pupil.setAttribute('transform', `translate(${(look[0] * (dot ? 8 : 11)).toFixed(1)} ${(look[1] * (dot ? 6 : 12)).toFixed(1)})`)
      if (dot) e.top.setAttribute('transform', `translate(${(look[0] * 8).toFixed(1)} ${(look[1] * 6).toFixed(1)})`)
    }
    const m = Math.max(0, Math.min(1, mouth))
    const w = 27 + 14 * Math.max(0, wide) - 11 * Math.max(0, -wide) * m + smile * 11
    const h = m * (46 - 16 * Math.max(0, wide))
    const cur = smile * 12 - (bw === 'sad' || bw === 'worried' ? 7 : bw === 'angry' ? 5 : 0)
    if (m < 0.06) {
      mLine.setAttribute('d', `M ${-w} ${-cur} Q 0 ${cur + 3} ${w} ${-cur}`)
      mOut.setAttribute('d', '')
      mc.els[0].setAttribute('d', '')
    } else {
      const d = `M ${-w} ${-cur * 0.6} C ${-w * 0.5} ${-6 - h * 0.12} ${w * 0.5} ${-6 - h * 0.12} ${w} ${-cur * 0.6} C ${w * 0.85} ${h * 1.15} ${-w * 0.85} ${h * 1.15} ${-w} ${-cur * 0.6} Z`
      mOut.setAttribute('d', d)
      mc.els[0].setAttribute('d', d)
      mLine.setAttribute('d', '')
      teeth.setAttribute('d', `M ${-w} -20 H ${w} V ${1 + h * 0.12} Q 0 ${6 + h * 0.14} ${-w} ${1 + h * 0.12} Z`)
      tongue.setAttribute('cy', h * 0.95 + 4)
    }
    tear.setAttribute('opacity', tearT >= 0 ? Math.min(1, tearT * 3) * Math.max(0, 1 - Math.max(0, tearT - 1.4)) : 0)
    if (tearT >= 0) tear.setAttribute('transform', `translate(${-66 - tearT * 6} ${-102 + tearT * 62})`)
  }
  return { root, head, update }
}

export function makeBaby(parent, { rim = '#ffb765', skin = '#f7cba9', happy = false, hat = false } = {}) {
  const root = svg('g', {}, parent)
  if (happy) cel(root, 'M -100 330 C -116 160 -92 92 -30 74 L 30 74 C 92 92 116 160 100 330 Z', '#ffd23f', { rim, dx: 24 })
  const head = svg('g', {}, root)
  for (const s of [-1, 1]) svg('ellipse', { cx: s * 108, cy: 10, rx: 20, ry: 24, fill: s > 0 ? mixc(skin, -0.2) : skin }, head)
  const hd = cel(head, 'M 0 -106 C 74 -106 112 -54 108 2 C 104 60 58 92 0 92 C -58 92 -104 60 -108 2 C -112 -54 -74 -106 0 -106 Z', skin, { rim, dx: 24, dy: 10, sh: -0.18, rw: 7 })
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
  const mouth = svg('path', { fill: '#5a1420', stroke: happy ? '#d9666c' : '#6f7be0', 'stroke-width': 7, 'stroke-linejoin': 'round' }, F)
  if (hat) {
    const h = svg('g', { transform: 'translate(10 -92) rotate(8)' }, head)
    cel(h, 'M -62 12 L 0 -138 L 62 12 Q 0 34 -62 12 Z', '#ff5d7a', { dx: 18 })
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
