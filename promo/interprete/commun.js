/**
 * Outils de décor communs, salle d'audience et panneau de la peine.
 * Chaque fabrique renvoie { g, update(t, …) } et ne dépend que de l'instant t.
 */
import { clamp, ease, lerp, rng } from '../engine.js'
import { G, clip, glow, lg, mono, rg, shade, soft, svg, txt, vol } from './kit.js'
import { makePerson } from './personnage.js'

export const box = (p, x, y, w, h, fill, rx = 0, extra = {}) => svg('rect', { x, y, width: w, height: h, rx, fill, ...extra }, p)
export const screen = { style: 'mix-blend-mode:screen' }
export const pop = (t, x, d = 0.28) => Math.max(0.001, ease.back(2.2)(clamp((t - x + 0.08) / d)))
export function city(p, { seed = 1, x0 = 0, x1 = 1080, base = 1100, hMin = 120, hMax = 420, wMin = 70, wMax = 150, color = '#1b2450', lit = ['#ffd58a', '#ffb765', '#bfe0ff'], density = 0.35, win = 14, top = null }) {
  const r = rng(seed)
  let body = ''
  let edge = ''
  const wins = lit.map(() => '')
  for (let x = x0; x < x1; ) {
    const w = wMin + r() * (wMax - wMin)
    const h = hMin + r() * (hMax - hMin)
    body += `M ${x} ${base} V ${base - h} H ${x + w} V ${base} Z `
    edge += `M ${x + w - 3} ${base} V ${base - h} h 3 V ${base} Z `
    if (r() < 0.35) body += `M ${x + w * 0.4} ${base - h} v ${-20 - r() * 50} h 6 v 80 Z `
    for (let yy = base - h + 20; yy < base - win * 1.6; yy += win * 2.5)
      for (let xx = x + 12; xx < x + w - win; xx += win * 1.9) if (r() < density) wins[Math.floor(r() * lit.length)] += `M ${xx.toFixed(0)} ${yy.toFixed(0)} h ${win} v ${win * 1.4} h ${-win} Z `
    x += w + r() * 8
  }
  svg('path', { d: body, fill: lg([[0, shade(color, 0.12)], [1, top ?? shade(color, -0.35)]]) }, p)
  svg('path', { d: edge, fill: shade(color, 0.35), opacity: 0.5 }, p)
  wins.forEach((d, i) => svg('path', { d, fill: lit[i], opacity: 0.85 }, p))
}
export function stars(p, seed, n, x, y, w, h) {
  const r = rng(seed)
  return Array.from({ length: n }, () => {
    const c = svg('circle', { cx: x + r() * w, cy: y + r() * h, r: 1.2 + r() * 2.6, fill: '#fff' }, p)
    const f = r() * 6
    return (t) => c.setAttribute('opacity', (0.45 + 0.45 * Math.sin(t * (1 + f * 0.3) + f * 5)).toFixed(2))
  })
}
/** Poussières ou étincelles qui flottent. */
export function motes(p, { seed = 5, n = 30, x = 0, y = 0, w = 1080, h = 1600, color = '#ffe7b8', size = 4, up = 20, sway = 20, a = 0.6 }) {
  const r = rng(seed)
  const g = svg('g', screen, p)
  const list = Array.from({ length: n }, () => ({ el: svg('circle', { r: size * (0.4 + r()), fill: color }, g), x: x + r() * w, y: r() * h, v: up * (0.5 + r()), f: r() * 9 }))
  return (t) => {
    for (const m of list) {
      const yy = (((m.y - m.v * t) % h) + h) % h
      m.el.setAttribute('cx', (m.x + Math.sin(t * 0.9 + m.f) * sway).toFixed(1))
      m.el.setAttribute('cy', (y + yy).toFixed(1))
      m.el.setAttribute('opacity', (a * Math.sin(Math.PI * (yy / h)) * (0.6 + 0.4 * Math.sin(t * 3 + m.f * 4))).toFixed(3))
    }
  }
}

export const op = (e, v) => e.setAttribute('opacity', clamp(v).toFixed(3))
export const tr = (e, x, y, s = 1, r = 0) => e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${Math.max(0.001, s).toFixed(4)})`)
export const etiq = (p, x, y, s, px, fill, col = '#fff', w = s.length * px * 0.62 + 50) => {
  const k = G(p, x, y)
  const q = svg('g', {}, k)
  soft(q, 0, px * 0.3, w * 0.6, px * 1.1, 0.5)
  box(q, -w / 2, -px * 0.8, w, px * 1.55, fill, px * 0.35, { stroke: '#fff', 'stroke-width': 6 })
  const e = txt(q, s, { y: px * 0.33, 'font-size': px, fill: col })
  return { q, e }
}

export function barreaux(p) {
  const g = svg('g', {}, p)
  const B = Array.from({ length: 7 }, (_, i) => {
    const q = svg('g', {}, g)
    const x = -40 + i * 188
    box(q, x + 16, -300, 48, 2600, '#05020f', 0, { opacity: 0.45 })
    box(q, x, -300, 44, 2600, lg([[0, '#3c4768'], [0.3, '#f2f6ff'], [0.55, '#98a5c8'], [1, '#222a44']], [0, 0, 1, 0]))
    return q
  })
  const T = [420, 1420].map((y) => box(g, -400, y, 1900, 46, lg([[0, '#e8eeff'], [0.4, '#8f9cc0'], [1, '#262e4a']])))
  return { g, update(t, { a }) { B.forEach((q, i) => { const u = clamp((t - a + 0.16 - Math.abs(i - 3) * 0.022) / 0.16); q.setAttribute('transform', `translate(0 ${(-2700 * (1 - u * u)).toFixed(1)})`) }); T.forEach((e, i) => e.setAttribute('transform', `translate(${((i ? 1 : -1) * 2000 * (1 - clamp((t - a) / 0.12))).toFixed(1)} 0)`)) } }
}
export function sentence(p, duree = '1 AN', px = 190, sous = 'AVEC SURSIS') {
  const g = svg('g', {}, p)
  box(g, -520, -320, 1040, 640, lg([[0, '#4a5ad0'], [1, '#241c6a']]))
  svg('path', { d: 'M -90 -320 L 130 -320 L 420 320 L -380 320 Z', fill: lg([[0, '#bcd2ff', 0.4], [1, '#bcd2ff', 0]]), ...screen }, g)
  const d = motes(g, { seed: 2, n: 22, x: -400, y: -270, w: 800, h: 540, color: '#dfe8ff' })
  for (let k = 0; k < 9; k++) {
    box(g, -452 + k * 106 + 8, -320, 34, 640, '#03050c', 0, { opacity: 0.6 })
    box(g, -452 + k * 106, -320, 32, 640, lg([[0, '#4a5676'], [0.35, '#eef3ff'], [0.6, '#8a97ba'], [1, '#2c3450']], [0, 0, 1, 0]))
  }
  const s = svg('g', {}, g)
  soft(s, 0, 30, 420, 200, 0.8)
  box(s, -330, -142, 660, 284, lg([[0, '#ff5a5f'], [1, '#b3142a']]), 28, { stroke: '#fff', 'stroke-width': 9 })
  txt(s, duree, { y: 42, 'font-size': px, fill: '#fff' })
  txt(s, sous, { y: 108, 'font-size': 58, fill: '#ffe0dc' })
  const i2 = G(g, 0, 190)
  const ii = svg('g', { display: 'none' }, i2)
  soft(ii, 0, 14, 380, 80, 0.6)
  box(ii, -330, -50, 660, 100, '#fff', 24)
  txt(ii, 'INTERDITE D’EXERCER', { y: 20, 'font-size': 56, fill: '#b3142a' })
  return {
    g,
    update(t, { a, b = 1e9 }) {
      ii.setAttribute('transform', `scale(${pop(t, b).toFixed(3)}) rotate(2)`)
      d(t)
      const u = clamp((t - a + 0.08) / 0.22)
      s.setAttribute('opacity', u > 0 ? 1 : 0)
      s.setAttribute('transform', `translate(0 0) scale(${lerp(2.4, 1, ease.out3(u)).toFixed(3)}) rotate(-4)`)
    },
  }
}
export function court(p, kind) {
  const g = svg('g', {}, p)
  const P = kind === 'proc'
  const C = P ? { a: '#5268dc', b: '#1c2468', wood: '#3c4cb4', lite: '#93a8ff', beam: '#9db8ff' } : { a: '#b8384a', b: '#4a1022', wood: '#8a2c3a', lite: '#ffb27a', beam: '#ffb76a' }
  const far = svg('g', {}, g)
  box(far, -500, -500, 2100, 3000, lg([[0, C.a], [1, C.b]]))
  // Haute fenêtre en arc ou lustre, selon le camp.
  const rays = []
  const beams = []
  const bok = []
  if (P) {
    for (const [x, s] of [[850, 1], [230, 1]]) {
      const w = G(far, x, 560, s)
      glow(w, 0, 0, 420, '#8fb0ff', 0.55, 640)
      svg('path', { d: 'M -150 520 V -240 A 150 150 0 0 1 150 -240 V 520 Z', fill: '#1a2158', stroke: '#5a6cc4', 'stroke-width': 14 }, w)
      svg('path', { d: 'M -128 520 V -240 A 128 128 0 0 1 128 -240 V 520 Z', fill: lg([[0, '#eaf1ff'], [1, '#7f9cff']]) }, w)
      for (const xx of [-44, 44]) box(w, xx - 5, -360, 10, 880, '#2a3478')
      for (const y of [-200, -20, 160, 340]) box(w, -128, y, 256, 9, '#2a3478')
    }
    for (const x of [980, 340]) beams.push(svg('path', { d: `M ${x - 130} 200 L ${x + 130} 200 L ${x - 330} 1900 L ${x - 860} 1900 Z`, fill: lg([[0, '#cfdcff', 0.5], [1, '#b8cbff', 0]]), ...screen }, g))
  } else {
    const r = rng(9)
    for (let i = 0; i < 24; i++) {
      const q = 24 + r() * 74
      const [bx, by] = [r() * 1080, 140 + r() * 900]
      const e = svg('circle', { cx: 0, cy: 0, r: q, fill: rg([[0, '#ffd08a', 0.5], [0.82, '#ffb76a', 0.38], [1, '#ffb76a', 0]]), ...screen }, far)
      rays.push(e)
      bok.push({ e, bx, by, f: r() * 6, v: 14 + r() * 26 })
    }
    glow(far, 540, 300, 760, '#ffa65a', 0.6)
    for (const x of [200, 760]) beams.push(svg('path', { d: `M ${x - 70} -100 L ${x + 110} -100 L ${x + 620} 1900 L ${x + 40} 1900 Z`, fill: lg([[0, '#ffe0a8', 0.42], [1, '#ffb76a', 0]]), ...screen }, g))
  }
  // Boiseries et colonnes.
  for (const x of [-60, 540 - 60, 1080 - 60]) {
    if (P && x === 480) continue
    box(far, x, -200, 120, 2200, lg([[0, shade(C.wood, -0.4)], [0.3, shade(C.wood, 0.25)], [1, shade(C.wood, -0.55)]], [0, 0, 1, 0]), 0, { opacity: P ? 1 : 0.55 })
  }
  const wood = svg('g', {}, g)
  box(wood, -300, 1090, 1700, 1200, lg([[0, C.wood], [1, shade(C.wood, -0.7)]]))
  box(wood, -300, 1078, 1700, 22, lg([[0, C.lite], [1, shade(C.wood, -0.2)]]))
  for (let k = 0; k < 7; k++) {
    box(wood, -80 + k * 190, 1130, 160, 420, shade(C.wood, -0.35), 10)
    box(wood, -72 + k * 190, 1138, 144, 404, 'none', 8, { stroke: C.lite, 'stroke-width': 3, opacity: 0.4 })
  }
  // Le public, en silhouettes, rétroéclairé.
  if (!P) for (let k = 0; k < 7; k++) {
    const s = G(wood, 30 + k * 172, 1110, 0.42)
    vol(s, 'M -170 200 C -170 40 -90 20 0 20 C 90 20 170 40 170 200 Z', '#2a0e14', { rim: '#ff9a5a', rimW: 18 })
    vol(s, `M 0 -190 C ${84 + (k % 3) * 8} -190 90 20 0 30 C -90 20 ${-84 - (k % 2) * 10} -190 0 -190 Z`, '#331218', { rim: '#ff9a5a', rimW: 18 })
  }
  const du = motes(g, { seed: P ? 5 : 6, n: 34, y: 150, h: 1300, color: P ? '#cfdcff' : '#ffd9a0', a: 0.7 })
  const actor = svg('g', {}, g)
  glow(actor, 540, 1080, 620, C.beam, 0.32)
  const who = makePerson(actor, P
    ? { qui: 'applique', rim: '#a9c0ff' }
    : { qui: 'nounours', rim: '#ffb070' })
  return {
    g, far, wood, actor, who,
    update(t) {
      du(t)
      rays.forEach((e, i) => e.setAttribute('opacity', (0.75 + 0.25 * Math.sin(t * 0.9 + i * 1.3)).toFixed(2)))
      // Les faisceaux balaient lentement, les lueurs montent.
      beams.forEach((e, i) => {
        e.setAttribute('transform', `rotate(${(5 * Math.sin(t * 0.55 + i * 1.9)).toFixed(2)} 540 0)`)
        e.setAttribute('opacity', (0.8 + 0.2 * Math.sin(t * 1.3 + i * 2)).toFixed(2))
      })
      for (const b of bok) b.e.setAttribute('transform', `translate(${(b.bx + 26 * Math.sin(t * 0.5 + b.f)).toFixed(1)} ${(100 + ((((b.by - b.v * t) % 960) + 960) % 960)).toFixed(1)})`)
    },
  }
}
/** Un mouvement de caméra : [instant, {cx, cy, z}] ; on y arrive à l'instant dit. */
export function chemin(t, cles, e = ease.io3) {
  let i = cles.findLastIndex(([x]) => t >= x)
  if (i < 0) i = 0
  const a = cles[i]
  const b = cles[i + 1]
  if (!b) return { ...a[1], z: a[1].z * (1 + 0.012 * Math.max(0, t - a[0])) }
  const u = e(clamp((t - a[0]) / (b[0] - a[0])))
  return { cx: lerp(a[1].cx, b[1].cx, u), cy: lerp(a[1].cy, b[1].cy, u), z: Math.exp(lerp(Math.log(a[1].z), Math.log(b[1].z), u)) }
}
