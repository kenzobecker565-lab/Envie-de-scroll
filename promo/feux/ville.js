/**
 * Le boulevard en perspective : une vraie caméra qui avance entre les immeubles.
 * Unités : le mètre. x à droite, y en haut, z devant. La chaussée se cintre vers
 * le haut avec la distance (`bend`), si bien que les quatorze feux s'étagent
 * à l'écran jusqu'à l'hôpital au lieu de se superposer à l'horizon.
 */
import { clamp, lerp, rng } from '../engine.js'
import { G, glow, lg, rg, shade, soft, svg, txt, vol } from './kit.js'
import { mix } from './personnage.js'

export const PAS = 46
export const FEU = (k) => 34 + PAS * k // k = 0 … 13
const FIN = FEU(13) + 46
const N = 14
const f0 = (n) => n.toFixed(1)
const screen = { style: 'mix-blend-mode:screen' }
const box = (p, x, y, w, h, fill, rx = 0, extra = {}) => svg('rect', { x, y, width: w, height: h, rx, fill, ...extra }, p)

// ------------------------------------------------- les véhicules (100 px = 1 m)

const ombre = (p, w) => svg('ellipse', { cx: 0, cy: 2, rx: w, ry: w * 0.16, fill: rg([[0, '#0a0524', 0.75], [0.7, '#0a0524', 0.45], [1, '#0a0524', 0]]) }, p)
/** Une voiture vue de dos. */
export function auto(p, color, { hero = false, face = false } = {}) {
  const g = svg('g', {}, p)
  ombre(g, 130)
  for (const s of [-1, 1]) box(g, s * 72 - 17, -36, 34, 40, '#15102a', 9)
  vol(g, 'M -70 -80 L -56 -138 Q -52 -150 -38 -150 H 38 Q 52 -150 56 -138 L 70 -80 Z', shade(color, -0.12), { sh: 0.35, hi: 0.15, rim: '#ffd9a0', rimW: 8 })
  const v = svg('path', { d: 'M -58 -84 L -46 -134 Q -44 -140 -36 -140 H 36 Q 44 -140 46 -134 L 58 -84 Z', fill: face ? lg([[0, '#9fd2f2'], [1, '#38558e']]) : lg([[0, '#ffc08a'], [0.5, '#8a5a9a'], [1, '#2a2458']]) }, g)
  let tete = null
  if (hero) {
    // Dans la lunette arrière : la tête du petit garçon, dans son siège.
    tete = svg('g', {}, g)
    svg('path', { d: 'M -24 -84 V -112 Q -24 -134 0 -134 Q 24 -134 24 -112 V -84 Z', fill: '#2a2048' }, tete)
    svg('path', { d: 'M -15 -84 V -106 Q -15 -126 1 -126 Q 17 -126 17 -106 V -84 Z', fill: '#6b3d24' }, tete)
  } else for (const s of [-1, 1]) svg('path', { d: `M ${s * 27 - 11} -84 V -104 Q ${s * 27} -120 ${s * 27 + 11} -104 V -84 Z`, fill: '#241c48', opacity: 0.8 }, g)
  svg('path', { d: 'M -40 -138 L -18 -138 L -38 -86 L -54 -86 Z', fill: '#fff', opacity: 0.28 }, g)
  vol(g, 'M -88 -22 V -66 Q -88 -88 -68 -88 H 68 Q 88 -88 88 -66 V -22 Q 88 -14 78 -14 H -78 Q -88 -14 -88 -22 Z', color, { sh: 0.34, hi: 0.35, rim: '#ffe2b0', rimW: 9 })
  box(g, -88, -34, 176, 14, shade(color, -0.5), 6)
  box(g, -24, -56, 48, 17, '#fff', 3)
  if (face) box(g, -40, -76, 80, 12, '#20183c', 5)
  const L = svg('g', {}, g)
  for (const s of [-1, 1]) {
    box(L, s * 66 - 17, -74, 34, 18, face ? '#fff8d8' : '#ff2f3d', 6)
    glow(L, s * 66, -64, face ? 95 : 72, face ? '#ffe9a8' : '#ff2f3d', 0.95)
  }
  const W = svg('g', {}, g)
  if (hero) for (const s of [-1, 1]) {
    box(W, s * 80 - 9, -74, 18, 18, '#ffb020', 5)
    glow(W, s * 82, -64, 90, '#ffab1a', 1)
  }
  return { g, lum: L, warn: W, half: 0.9 }
}
/** Un camion vu de face, ses phares allumés. */
export function camion(p, color = '#2f7fd6') {
  const g = svg('g', {}, p)
  ombre(g, 185)
  for (const s of [-1, 1]) box(g, s * 98 - 24, -48, 48, 52, '#15102a', 10)
  vol(g, 'M -132 -40 V -330 Q -132 -345 -116 -345 H 116 Q 132 -345 132 -330 V -40 Z', '#eef2fb', { sh: 0.3, hi: 0.2, rim: '#ffe2b0', rimW: 10 })
  vol(g, 'M -118 -34 V -250 Q -118 -272 -96 -272 H 96 Q 118 -272 118 -250 V -34 Z', color, { sh: 0.32, hi: 0.35, rim: '#ffe2b0', rimW: 10 })
  svg('path', { d: 'M -102 -150 V -236 Q -102 -254 -86 -254 H 86 Q 102 -254 102 -236 V -150 Z', fill: lg([[0, '#bfe6ff'], [0.5, '#5a86c4'], [1, '#22336c']]) }, g)
  svg('path', { d: 'M -70 -254 H -20 L -62 -150 H -102 V -176 Z', fill: '#fff', opacity: 0.35 }, g)
  // Le chauffeur, tête baissée.
  svg('path', { d: 'M 20 -150 Q 22 -178 48 -180 Q 74 -178 76 -150 Z', fill: '#3a3f6a' }, g)
  svg('ellipse', { cx: 48, cy: -196, rx: 21, ry: 24, fill: '#e2a67c' }, g)
  svg('path', { d: 'M 25 -196 Q 26 -226 48 -226 Q 70 -226 71 -196 Q 48 -208 25 -196 Z', fill: '#d8404a' }, g)
  for (let k = 0; k < 4; k++) box(g, -58, -132 + k * 15, 116, 8, '#101a40', 4)
  box(g, -124, -62, 248, 30, '#20284e', 8)
  box(g, -30, -58, 60, 20, '#fff', 3)
  const L = svg('g', {}, g)
  for (const s of [-1, 1]) {
    svg('circle', { cx: s * 86, cy: -98, r: 21, fill: '#fffbe0' }, L)
    glow(L, s * 86, -98, 130, '#fff0b0', 0.9)
  }
  return { g, lum: L, warn: svg('g', {}, g) }
}
/** Une ambulance vue de face. */
export function ambul(p) {
  const g = svg('g', {}, p)
  ombre(g, 160)
  for (const s of [-1, 1]) box(g, s * 84 - 20, -44, 40, 48, '#15102a', 10)
  vol(g, 'M -112 -34 V -236 Q -112 -262 -86 -262 H 86 Q 112 -262 112 -236 V -34 Z', '#ffffff', { sh: 0.25, hi: 0.1, rim: '#ffe2b0', rimW: 9 })
  svg('path', { d: 'M -96 -130 L -84 -210 Q -80 -224 -66 -224 H 66 Q 80 -224 84 -210 L 96 -130 Z', fill: lg([[0, '#bfe6ff'], [0.5, '#5a86c4'], [1, '#22336c']]) }, g)
  for (const s of [-1, 1]) {
    svg('ellipse', { cx: s * 42, cy: -164, rx: 17, ry: 20, fill: '#eab88c' }, g)
    svg('path', { d: `M ${s * 42 - 26} -130 Q ${s * 42} -160 ${s * 42 + 26} -130 Z`, fill: '#e5344e' }, g)
  }
  box(g, -112, -118, 224, 34, '#e5344e')
  txt(g, 'SAMU', { y: -90, 'font-size': 34, fill: '#fff' })
  box(g, -112, -56, 224, 24, '#2a315c', 8)
  const L = svg('g', {}, g)
  for (const s of [-1, 1]) { box(L, s * 84 - 18, -80, 36, 18, '#fffbe0', 6); glow(L, s * 84, -72, 110, '#fff0b0', 0.8) }
  const B = [-1, 1].map((s) => { box(g, s * 54 - 32, -284, 64, 24, lg([[0, '#a9d4ff'], [1, '#1f5cff']]), 9); const h = G(g, s * 54, -272); glow(h, 0, 0, 260, '#3a7bff', 1); glow(h, 0, 0, 60, '#e8f2ff', 1); return h })
  return { g, lum: L, warn: svg('g', {}, g), gyro: B }
}
/** La limousine présidentielle, vue de dos, avec ses fanions. */
export function limo(p) {
  const a = auto(p, '#2a2f55')
  const fl = [-1, 1].map((s) => {
    box(a.g, s * 80 - 2, -158, 5, 78, '#e8ecff')
    const f = G(a.g, s * 80 + 3, -158)
    ;['#2f5bea', '#ffffff', '#e5344e'].forEach((c, k) => box(f, k * 13, 0, 13.5, 27, c))
    return f
  })
  return { ...a, tick: (t) => fl.forEach((f, i) => f.setAttribute('transform', `${f.dataset.o ?? (f.dataset.o = f.getAttribute('transform'))} skewY(${(12 * Math.sin(t * 13 + i)).toFixed(1)}) scale(${(1 + 0.1 * Math.sin(t * 17 + i)).toFixed(3)} 1)`)) }
}
/** Un motard de la police, vu de dos. */
export function moto(p) {
  const g = svg('g', {}, p)
  ombre(g, 60)
  box(g, -13, -70, 26, 74, '#15102a', 12)
  vol(g, 'M -44 -52 V -92 Q -44 -102 -34 -102 H 34 Q 44 -102 44 -92 V -52 Q 0 -40 -44 -52 Z', '#f2f5ff', { hi: 0.2 })
  vol(g, 'M -42 -92 C -52 -150 -30 -172 0 -172 C 30 -172 52 -150 42 -92 Z', '#2b4db8', { rim: '#ffe2b0', rimW: 8 })
  box(g, -34, -146, 68, 13, '#fff', 3)
  vol(g, 'M -25 -178 C -30 -216 -16 -226 0 -226 C 16 -226 30 -216 25 -178 Q 0 -168 -25 -178 Z', '#f6f8ff', { sh: 0.4 })
  const b = G(g, 0, -108)
  glow(b, 0, 0, 130, '#3a7bff', 1)
  const L = svg('g', {}, g)
  box(L, -14, -76, 28, 11, '#ff2f3d', 5)
  return { g, lum: L, warn: svg('g', {}, g), gyro: [b] }
}

// ------------------------------------------------------------------ la ville

const HEURES = {
  soir: { ciel: [[0, '#3b3fb4'], [0.34, '#8d5ac8'], [0.62, '#ff8a7c'], [1, '#ffd08a']], brume: '#ff9f86', sol: '#4a3f86', solLoin: '#e58a94', trottoir: '#8f7cc0', jour: '#ffd9a0', nuit: '#3a2a78' },
}
const TEINTES = ['#ff8f6b', '#ffb454', '#ec6a8a', '#8a74ea', '#4fa3d9', '#f5cd7e', '#5cc0a6', '#d97ac0']
const STORES = ['#ff5a5f', '#2fb8a0', '#ffc63a', '#4f7dff', '#ff8a3a']

/**
 * `cars` : [{ kind, x, z, color, hero, face, stop }] ; leur position peut être
 * redéfinie à chaque instant par `update(t, { pos: (i, car) => ({ x, z }) })`.
 */
export function boulevard(p, { seed = 4, cars = [], heure = 'soir', nums = true } = {}) {
  const H = HEURES[heure]
  const g = svg('g', {}, p)
  const r = rng(seed)
  box(g, -900, -900, 2900, 3700, lg(H.ciel))
  const ciel = svg('g', {}, g)
  glow(ciel, 540, 620, 900, '#ffd58a', 0.55)
  const nuages = Array.from({ length: 9 }, (_, k) => {
    const c = svg('g', { opacity: 0.5 + 0.3 * r() }, ciel)
    const w = 120 + r() * 190
    svg('path', { d: `M ${-w} 0 Q ${-w} -34 ${-w * 0.6} -36 Q ${-w * 0.45} -84 0 -74 Q ${w * 0.3} -108 ${w * 0.55} -52 Q ${w} -48 ${w} 0 Z`, fill: lg([[0, '#ffe3c4'], [1, '#ff9fa8']]) }, c)
    return { c, x: r() * 1700 - 300, y: 60 + k * 62, v: 5 + r() * 10 }
  })
  const sol = svg('path', {}, g)
  const trott = svg('path', { fill: H.trottoir }, g)
  const route = svg('path', {}, g)
  // L'hôpital, au bout.
  const hop = svg('g', {}, g)
  glow(hop, 0, -170, 520, '#ffffff', 0.75)
  vol(hop, 'M -230 0 V -170 H -110 V -300 H 110 V -170 H 230 V 0 Z', '#ffffff', { sh: 0.22, hi: 0.1, rim: '#ffe2b0', rimW: 10 })
  for (let j = 0; j < 3; j++) for (const x of [-205, -160, 128, 173]) box(hop, x, -140 + j * 44, 30, 26, '#7fd0ff', 4)
  svg('path', { d: 'M -20 -270 H 20 V -232 H 58 V -192 H 20 V -154 H -20 V -192 H -58 V -232 H -20 Z', fill: '#f0304a' }, hop)
  box(hop, -60, -112, 120, 36, '#f0304a', 6)
  txt(hop, 'HÔPITAL', { y: -84, 'font-size': 28, fill: '#fff' })
  box(hop, -40, -62, 80, 62, '#ffd98a', 6)

  // Les immeubles, du plus lointain au plus proche : l'ordre du dessin.
  const pate = []
  for (let k = N; k >= -1; k--) {
    const a = k < 0 ? -26 : FEU(k) + 9
    const b = FEU(k + 1) - 9
    if (k === N) continue
    const n = 2
    for (let j = n - 1; j >= 0; j--)
      for (const s of [-1, 1]) {
        const w = (b - a) / n
        const base = TEINTES[Math.floor(r() * TEINTES.length)]
        const col = s < 0 ? base : mix(base, H.nuit, 0.3)
        const bg = svg('g', {}, g)
        const mk = (o) => svg('path', o, bg)
        pate.push({ s, z0: a + j * w + 0.4, z1: a + (j + 1) * w - 0.4, h: 15 + r() * 22, col, bg, face: mk({}), cote: mk({}), toit: mk({ fill: '#fff', opacity: 0.35 }), eteint: mk({ fill: '#2a1f5e', opacity: 0.45 }), lum: mk({ fill: '#ffe49a' }), store: mk({ fill: STORES[Math.floor(r() * STORES.length)] }), vit: mk({ fill: '#ffedb8' }), k: r() })
      }
  }
  const sigG = svg('g', {}, g)
  const passages = svg('path', { fill: '#fff', opacity: 0.85 }, sigG)
  const axe = svg('path', { fill: '#ffe27a' }, sigG)
  const voies = svg('path', { fill: '#fff', opacity: 0.8 }, sigG)
  const reflets = svg('g', { ...screen }, g)
  const objG = svg('g', {}, g)
  // Les feux.
  const feux = Array.from({ length: N }, (_, k) => {
    const q = svg('g', {}, objG)
    const mat = svg('g', {}, q)
    box(mat, 455, -640, 24, 640, lg([[0, '#6a6fa8'], [1, '#2a2a58']], [0, 0, 1, 0]), 8)
    box(mat, 0, -640, 470, 22, lg([[0, '#6a6fa8'], [1, '#2a2a58']]), 8)
    const b = svg('g', { transform: 'translate(0 -480)' }, q)
    const halo = [glow(b, 0, -98, 420, '#ff2438', 1), glow(b, 0, 98, 420, '#22ff8a', 1)]
    vol(b, 'M -72 -170 Q -72 -196 -46 -196 H 46 Q 72 -196 72 -170 V 170 Q 72 196 46 196 H -46 Q -72 196 -72 170 Z', '#231d44', { rim: '#ffd9a0', rimW: 12, hi: 0.15 })
    const L = [['#ff2b3f', '#ffb0a8', -112], ['#ffb020', '#fff0c0', 0], ['#1fe07c', '#d0ffe6', 112]].map(([c, w, y]) => {
      svg('circle', { cy: y, r: 47, fill: '#0f0b22' }, b)
      const e = svg('g', {}, b)
      svg('circle', { cy: y, r: 47, fill: rg([[0, w], [0.35, c], [1, shade(c, -0.15)]], [0.42, 0.36, 0.7]) }, e)
      return e
    })
    const num = svg('g', {}, b)
    if (nums) { box(num, -44, 210, 88, 72, '#fff', 14); txt(num, String(k + 1), { y: 268, 'font-size': 64, fill: '#231d44' }) }
    const rf = [svg('path', { fill: lg([[0, '#ff3348', 1], [1, '#ff3348', 0]]) }, reflets), svg('path', { fill: lg([[0, '#2bff93', 1], [1, '#2bff93', 0]]) }, reflets)]
    return { q, mat, b, halo, L, rf, z: FEU(k), y0: 0 }
  })
  const MAKE = { auto, camion, ambul, limo, moto }
  const V = cars.map((c) => ({ ...c, ...(MAKE[c.kind ?? 'auto'])(objG, c.color ?? '#4f7dff', c) }))
  const vitesse = svg('path', { stroke: '#fff', 'stroke-linecap': 'round', fill: 'none', opacity: 0 }, g)
  const R = rng(9)
  const traits = Array.from({ length: 46 }, () => [R() * 6.283, 0.25 + R() * 0.75, R()])
  const order = []

  return {
    g, feux, V, objG,
    /** état : cam {x,y,z,hor,F,roll}, bend, etat(k) → [rouge, orange, vert], pos(i, v) → {x,z,…}, vite 0–1 */
    update(t, { cam = {}, bend = 0.0011, etat = () => [1, 0, 0], pos = null, vite = 0, brake = 1 } = {}) {
      const { x: cx = 0, y: cy = 5, z: cz = 0, hor = 1010, F = 1050 } = cam
      const P = (x, y, z) => {
        const d = Math.max(0.9, z - cz)
        const h = y + bend * d * d
        return [540 + (F * (x - cx)) / d, hor - (F * (h - cy)) / d, F / d]
      }
      const S = (a) => `${f0(clamp(a[0], -9000, 9000))} ${f0(clamp(a[1], -9000, 9000))}`
      const quad = (a, b, c, d) => `M ${S(a)} L ${S(b)} L ${S(c)} L ${S(d)} Z `
      const fog = (c, d) => mix(c, H.brume, clamp((d - 40) / 760) * 0.82)
      for (const n of nuages) n.c.setAttribute('transform', `translate(${f0(((n.x + n.v * t + 400) % 1900) - 400 - cx * 6)} ${n.y})`)
      // Rubans de sol.
      const D = [1, 1.6, 2.6, 4, 6, 9, 13, 19, 27, 38, 52, 72, 100, 140, 190, 260, 340, 430, 530, 640, 760].map((d) => cz + d).filter((z) => z <= FIN + 6)
      D.push(FIN + 6)
      const ruban = (x) => `M ${D.map((z) => S(P(-x, 0, z))).join(' L ')} L ${[...D].reverse().map((z) => S(P(x, 0, z))).join(' L ')} Z`
      sol.setAttribute('d', ruban(130))
      sol.setAttribute('fill', lg([[0, H.solLoin], [0.5, '#8a68b4'], [1, '#5a4a9a']]))
      trott.setAttribute('d', ruban(10.8))
      route.setAttribute('d', ruban(7.4))
      route.setAttribute('fill', lg([[0, '#c98aa6'], [0.45, '#6b5aa6'], [1, H.sol]]))
      const q = P(0, 0, FIN)
      const hs = (F / Math.max(30, FIN - cz)) * 0.075 * (1 + 1.6 * clamp((FIN - cz) / 500))
      hop.setAttribute('transform', `translate(${f0(q[0])} ${f0(q[1])}) scale(${Math.min(3.4, hs * 1.5).toFixed(3)})`)
      // Immeubles.
      for (const b of pate) {
        const on = b.z1 > cz + 1.2
        b.bg.setAttribute('display', on ? 'inline' : 'none')
        if (!on) continue
        const z0 = Math.max(b.z0, cz + 1.2)
        const x = b.s * 11
        const X = b.s * 30
        const d = Math.max(0, b.z0 - cz)
        const c = fog(b.col, d)
        b.cote.setAttribute('d', quad(P(x, 0, z0), P(x, b.h, z0), P(x, b.h, b.z1), P(x, 0, b.z1)))
        b.cote.setAttribute('fill', c)
        const front = b.z0 > cz + 1.2
        b.face.setAttribute('d', front ? quad(P(x, 0, z0), P(x, b.h, z0), P(X, b.h, z0), P(X, 0, z0)) : '')
        b.face.setAttribute('fill', mix(c, b.s < 0 ? H.nuit : '#2a1c66', 0.34))
        b.toit.setAttribute('d', quad(P(x, b.h, z0), P(x, b.h - 0.5, z0), P(x, b.h - 0.5, b.z1), P(x, b.h, b.z1)))
        let on2 = ''
        let off = ''
        if (d < 420) {
          const n = Math.max(2, Math.floor((b.z1 - b.z0) / 3.6))
          const w = (b.z1 - b.z0) / n
          const step = d > 160 ? 5.6 : 3.7
          for (let j = 0, y = 5.2; y < b.h - 2.4; y += step, j++)
            for (let i = 0; i < n; i++) {
              const za = b.z0 + i * w + w * 0.24
              const zb = za + w * 0.52
              if (za < cz + 1.4) continue
              const lit = Math.sin((i + 1) * 12.9 + j * 78.2 + b.k * 430) * 43758.5
              const s = quad(P(x, y, za), P(x, y + step * 0.52, za), P(x, y + step * 0.52, zb), P(x, y, zb))
              if (lit - Math.floor(lit) < 0.62) on2 += s
              else off += s
            }
          if (front) for (let y = 5.2, j = 0; y < b.h - 2.4; y += step, j++) for (let i = 0; i < 4; i++) {
            const xa = x + b.s * (2 + i * 4.4)
            const lit = Math.sin((i + 5) * 9.1 + j * 41.7 + b.k * 210) * 43758.5
            const s = quad(P(xa, y, z0), P(xa, y + step * 0.52, z0), P(xa + b.s * 2.2, y + step * 0.52, z0), P(xa + b.s * 2.2, y, z0))
            if (lit - Math.floor(lit) < 0.42) on2 += s
            else off += s
          }
        }
        b.lum.setAttribute('d', on2)
        b.eteint.setAttribute('d', off)
        b.vit.setAttribute('d', d < 300 ? quad(P(x, 0.3, Math.max(z0, b.z0 + 1)), P(x, 3, Math.max(z0, b.z0 + 1)), P(x, 3, b.z1 - 1), P(x, 0.3, b.z1 - 1)) : '')
        const xs = b.s * 9.6
        b.store.setAttribute('d', d < 300 ? quad(P(x, 4.2, z0), P(xs, 3.1, z0), P(xs, 3.1, b.z1), P(x, 4.2, b.z1)) : '')
      }
      // Marquages.
      let pp = ''
      let ax = ''
      let vo = ''
      for (let k = 0; k < N; k++) {
        const z = FEU(k) - 5
        if (z > cz + 1.4 && z - cz < 330) for (let i = 0; i < 9; i++) { const xa = -6.9 + i * 1.6; pp += quad(P(xa, 0, z), P(xa + 0.8, 0, z), P(xa + 0.8, 0, z + 3), P(xa, 0, z + 3)) }
      }
      for (let z = Math.floor(cz / 6) * 6; z < cz + 330; z += 6) {
        if (z < cz + 1.1) continue
        if (((z - 34 + 460) % PAS) > PAS - 9 || ((z - 34 + 460) % PAS) < 8) continue
        ax += quad(P(-0.12, 0, z), P(0.12, 0, z), P(0.12, 0, z + 6), P(-0.12, 0, z + 6))
        for (const s of [-1, 1]) vo += quad(P(s * 3.6 - 0.09, 0, z), P(s * 3.6 + 0.09, 0, z), P(s * 3.6 + 0.09, 0, z + 3), P(s * 3.6 - 0.09, 0, z + 3))
      }
      passages.setAttribute('d', pp)
      axe.setAttribute('d', ax)
      voies.setAttribute('d', vo)
      // Feux et véhicules, triés par profondeur.
      const items = []
      feux.forEach((f, k) => {
        const d = f.z - cz
        const on = d > 2.4
        f.q.setAttribute('display', on ? 'inline' : 'none')
        f.rf.forEach((e) => e.setAttribute('display', on ? 'inline' : 'none'))
        if (!on) return
        const [X, Y, s] = P(3.6, 0, f.z)
        const boost = 1 + clamp(d / 105, 0, 4.6)
        const e = etat(k)
        const sc = (s / 100) * boost
        f.q.setAttribute('transform', `translate(${f0(X)} ${f0(Y)}) scale(${sc.toFixed(4)})`)
        const pop = 1 + 0.35 * (e[3] ?? 0)
        f.b.setAttribute('transform', `translate(0 -480) scale(${pop.toFixed(3)})`)
        f.mat.setAttribute('opacity', d > 300 ? 0 : 1)
        f.L.forEach((q2, i) => q2.setAttribute('opacity', (0.1 + 0.9 * e[i]).toFixed(2)))
        f.halo[0].setAttribute('opacity', e[0])
        f.halo[1].setAttribute('opacity', e[2])
        // Le reflet du feu sur l'asphalte.
        const zz = Math.max(cz + d * 0.5, f.z - 26)
        const d2 = quad(P(1, 0, f.z), P(6.2, 0, f.z), P(6.8, 0, zz), P(0.4, 0, zz))
        f.rf[0].setAttribute('d', d2)
        f.rf[1].setAttribute('d', d2)
        const a = 0.75 * clamp(1.3 - d / 260, 0.1, 1) * clamp((d - 8) / 18)
        f.rf[0].setAttribute('opacity', (a * e[0]).toFixed(3))
        f.rf[1].setAttribute('opacity', (a * e[2]).toFixed(3))
        items.push([f.z + 0.01, f.q])
      })
      V.forEach((v, i) => {
        const o = { x: v.x, z: v.z, ...(pos?.(i, v) ?? {}) }
        const d = o.z - cz
        const on = d > 2.2 && d < 560 && o.on !== false
        v.g.setAttribute('display', on ? 'inline' : 'none')
        if (!on) return
        const [X, Y, s] = P(o.x, 0, o.z)
        const k = (s / 100) * (1 + clamp(d / 420, 0, 0.8)) * (o.s ?? 1)
        const bob = Math.sin(t * 21 + i * 2) * 0.012 * s * (o.roule ?? 0)
        v.g.setAttribute('transform', `translate(${f0(X)} ${f0(Y + bob)}) rotate(${(o.rot ?? 0).toFixed(2)}) scale(${k.toFixed(4)})`)
        v.lum.setAttribute('opacity', v.face || v.kind === 'camion' || v.kind === 'ambul' ? 1 : (o.brake ?? brake).toFixed(2))
        v.warn.setAttribute('opacity', Math.sin(t * 9.5) > 0 ? 1 : 0.1)
        v.gyro?.forEach((b, j) => b.setAttribute('opacity', (Math.max(0, Math.sin(t * 15 + j * 3 + i)) ** 1.4).toFixed(2)))
        v.tick?.(t)
        items.push([o.z, v.g])
      })
      items.sort((a, b) => b[0] - a[0])
      if (items.length !== order.length || items.some((it, i) => it[1] !== order[i])) {
        order.length = 0
        for (const it of items) { objG.append(it[1]); order.push(it[1]) }
      }
      // Traits de vitesse, qui fuient depuis le bout de la rue.
      vitesse.setAttribute('opacity', (0.55 * vite).toFixed(3))
      if (vite > 0.01) {
        vitesse.setAttribute('stroke-width', 5)
        vitesse.setAttribute('d', traits.map(([a, k, ph]) => {
          const u = (ph + t * (1.6 + k)) % 1
          const R0 = 260 + 1100 * u * u
          const R1 = R0 + 60 + 300 * u * vite
          return `M ${f0(540 + Math.cos(a) * R0)} ${f0(hor - 160 + Math.sin(a) * R0)} L ${f0(540 + Math.cos(a) * R1)} ${f0(hor - 160 + Math.sin(a) * R1)}`
        }).join(' '))
      }
      return { P }
    },
  }
}
