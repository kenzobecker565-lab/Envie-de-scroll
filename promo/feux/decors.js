/**
 * Les décors de « Quatorze feux ». Chaque fabrique renvoie { g, update(t, …) }
 * et ne dépend que de l'instant t. Les grands tableaux occupent 1080 × 1920 ;
 * les petites scènes d'encart sont centrées sur (0, 0), dans 1040 × 640.
 */
import { clamp, ease, lerp, rng } from '../engine.js'
import { G, clip, glow, lg, mono, rg, shade, soft, svg, txt, vol } from './kit.js'
import { dark, makePerson } from './personnage.js'
import { auto } from './ville.js'

export const ESTELLE = { robe: '#22a08c', hair: 'long', hairColor: '#33254a', female: true, skin: '#d59a72', headset: true }
export const MAMAN = { robe: '#ff7a59', hair: 'bun', hairColor: '#8a4326', female: true, skin: '#f3c7a5' }
export const PETIT = { robe: '#3f8cff', hair: 'enfant', hairColor: '#8a4326', skin: '#f3c7a5' }
export const THEO = { robe: '#ff5a3c', hair: 'mop', hairColor: '#3a241a', skin: '#c98a62' }
const box = (p, x, y, w, h, fill, rx = 0, extra = {}) => svg('rect', { x, y, width: w, height: h, rx, fill, ...extra }, p)
const screen = { style: 'mix-blend-mode:screen' }
const pop = (t, x, d = 0.28) => Math.max(0.001, ease.back(2.2)(clamp((t - x + 0.08) / d)))
function city(p, { seed = 1, x0 = 0, x1 = 1080, base = 1100, hMin = 120, hMax = 420, wMin = 70, wMax = 150, color = '#1b2450', lit = ['#ffd58a', '#ffb765', '#bfe0ff'], density = 0.35, win = 14, top = null }) {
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
function stars(p, seed, n, x, y, w, h) {
  const r = rng(seed)
  return Array.from({ length: n }, () => {
    const c = svg('circle', { cx: x + r() * w, cy: y + r() * h, r: 1.2 + r() * 2.6, fill: '#fff' }, p)
    const f = r() * 6
    return (t) => c.setAttribute('opacity', (0.45 + 0.45 * Math.sin(t * (1 + f * 0.3) + f * 5)).toFixed(2))
  })
}
/** Poussières ou étincelles qui flottent. */
function motes(p, { seed = 5, n = 30, x = 0, y = 0, w = 1080, h = 1600, color = '#ffe7b8', size = 4, up = 20, sway = 20, a = 0.6 }) {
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

const op = (e, v) => e.setAttribute('opacity', clamp(v).toFixed(3))
const tr = (e, x, y, s = 1, r = 0) => e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${Math.max(0.001, s).toFixed(4)})`)
const etiq = (p, x, y, s, px, fill, col = '#fff', w = s.length * px * 0.62 + 50) => {
  const k = G(p, x, y)
  const q = svg('g', {}, k)
  soft(q, 0, px * 0.3, w * 0.6, px * 1.1, 0.5)
  box(q, -w / 2, -px * 0.8, w, px * 1.55, fill, px * 0.35, { stroke: '#fff', 'stroke-width': 6 })
  const e = txt(q, s, { y: px * 0.33, 'font-size': px, fill: col })
  return { q, e }
}

// ============================================ 1 · dans la voiture, bloquée

/** Le petit garçon dans son siège ; derrière la lunette, les phares du bouchon. */
export function habitacle(p) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, '#2b1f55')
  // La lunette arrière.
  const vc = clip([['path', { d: 'M 60 330 Q 540 210 1020 330 L 1120 900 H -40 Z' }]])
  const v = svg('g', { 'clip-path': vc.url }, g)
  box(v, -100, 150, 1300, 900, lg([[0, '#6a4fc0'], [0.45, '#ff8a7c'], [0.75, '#ffc98a'], [1, '#7a5aa8']]))
  city(v, { seed: 31, x0: -100, x1: 380, base: 760, hMin: 240, hMax: 520, color: '#8a5ab0', density: 0.5, win: 18 })
  city(v, { seed: 34, x0: 700, x1: 1200, base: 760, hMin: 240, hMax: 520, color: '#6a4aa0', density: 0.5, win: 18 })
  const bouchon = [[250, 830, 1.9, '#4f7dff'], [830, 830, 1.9, '#ff5a7a'], [540, 740, 1.2, '#f2f5ff'], [130, 720, 1.0, '#2fb8a0'], [960, 720, 1.0, '#ffc63a']].reverse().map(([x, y, s, c], i) => ({ o: auto(v, c, { face: true }), x, y, s, i }))
  const bo = Array.from({ length: 9 }, (_, i) => glow(v, 60 + i * 130, 560 + (i % 3) * 70, 60 + (i % 4) * 26, ['#ffe0a0', '#ff6a70', '#ffd070'][i % 3], 0.6))
  svg('path', { d: 'M 60 330 Q 540 210 1020 330 L 1120 900 H -40 Z', fill: 'none', stroke: '#1a1238', 'stroke-width': 46 }, g)
  svg('path', { d: 'M 230 330 L 420 292 L 250 860 L 60 860 Z', fill: '#fff', opacity: 0.13 }, g)
  // Le plafond et sa lumière, la banquette.
  svg('path', { d: 'M -400 -400 H 1500 V 330 Q 540 130 -400 330 Z', fill: lg([[0, '#1d1440'], [1, '#4a3a86']]) }, g)
  vol(g, 'M -200 900 Q 540 800 1280 900 V 2400 H -200 Z', '#5a4aa6', { sh: 0.3 })
  for (const x of [180, 900]) svg('path', { d: `M ${x} 880 C ${x + 14} 1200 ${x + 10} 1500 ${x} 2300`, fill: 'none', stroke: '#3a2f7a', 'stroke-width': 12 }, g)
  // Le siège enfant.
  vol(g, 'M 200 1950 V 900 C 200 560 330 470 540 470 C 750 470 880 560 880 900 V 1950 Z', '#ff8a3a', { sh: 0.4, hi: 0.25, rim: '#ffd9a0', rimW: 16 })
  vol(g, 'M 280 1950 V 920 C 280 640 380 560 540 560 C 700 560 800 640 800 920 V 1950 Z', '#3a2f6e', { sh: 0.35 })
  const e = makePerson(g, { ...PETIT, rim: '#ffd0a0' })
  const cou = G(g, 566, 1080)
  const rouge = svg('ellipse', { rx: 70, ry: 40, fill: rg([[0, '#ff2a3a', 0.95], [0.5, '#ff3a4a', 0.6], [1, '#ff3a4a', 0]]) }, cou)
  // La ceinture, puis la main de sa mère, depuis le siège avant.
  for (const s of [-1, 1]) svg('path', { d: `M ${540 + s * 150} 1372 C ${540 + s * 130} 1480 ${540 + s * 50} 1590 540 1660`, fill: 'none', stroke: '#1d1440', 'stroke-width': 40 }, g)
  box(g, 490, 1620, 100, 84, '#e5344e', 16)
  const av = svg('g', {}, g)
  vol(av, 'M -420 2300 V 1250 C -420 1020 -330 960 -190 960 C -40 960 40 1040 60 1260 L 110 2300 Z', '#30265f', { rim: '#8f7cff', rimW: 16 })
  const avd = svg('g', {}, g)
  vol(avd, 'M 1500 2300 V 1250 C 1500 1020 1410 960 1270 960 C 1120 960 1040 1040 1020 1260 L 970 2300 Z', '#30265f', { rim: '#ffb0a0', rimW: 16 })
  const feu = box(g, -400, -400, 1900, 2800, rg([[0, '#ff2a40', 0.7], [1, '#ff2a40', 0]], [0.5, 0.35, 0.7]), 0, screen)
  return {
    g,
    update(t) {
      for (const b of bouchon) {
        tr(b.o.g, b.x + 3 * Math.sin(t * 1.4 + b.i), b.y + 2 * Math.sin(t * 15 + b.i), b.s)
        op(b.o.lum, 0.85 + 0.15 * Math.sin(t * 3 + b.i))
      }
      bo.forEach((b, i) => b.setAttribute('transform', `translate(${(14 * Math.sin(t * 0.8 + i)).toFixed(1)} 0)`))
      // Il cherche son air : la poitrine se soulève, la tête part en arrière.
      const h = Math.max(0, Math.sin(t * 5.2)) ** 2
      e.update(t, { x: 540, y: 1150 - 16 * h, scale: 1.42, brows: 'worried', mouth: 0.42 + 0.5 * h, wide: -0.9, tilt: 4 * Math.sin(t * 2.1), nod: -0.35 * h, look: [0.25 * Math.sin(t * 1.4), -0.5], armL: [0.18 + 0.03 * h, 3.7], armR: [0.18 + 0.03 * h, 3.7], handL: 'open', handR: 'open', wristL: 14, wristR: -14, breathe: 2.6, seed: 0.4 })
      rouge.setAttribute('opacity', (0.7 + 0.3 * Math.sin(t * 9)).toFixed(2))
      cou.setAttribute('transform', `translate(552 ${(1262 - 16 * h).toFixed(1)}) scale(${(1 + 0.12 * Math.sin(t * 9)).toFixed(3)})`)
      op(feu, 0.35 + 0.2 * Math.sin(t * 4))
      av.setAttribute('transform', `translate(${(5 * Math.sin(t)).toFixed(1)} 0)`)
      avd.setAttribute('transform', `translate(${(-5 * Math.sin(t * 0.9)).toFixed(1)} 0)`)
    },
  }
}

// ============================================ 2 · le poste de contrôle

/** Le mur d'écrans ; l'écran central (ECRAN) montre la ligne des quatorze feux. */
export const ECRAN = { x: 130, y: 330, w: 820, h: 470 }
export function poste(p) {
  const g = svg('g', {}, p)
  box(g, -500, -500, 2100, 3000, lg([[0, '#2a2f8a'], [0.6, '#3f3aa0'], [1, '#1c1a5a']]))
  const r = rng(12)
  const mini = []
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
    const x = -330 + i * 296
    const y = 40 + j * 246
    if (x > -20 && x < 940 && y > 220 && y < 700 && j > 0 && j < 3) continue
    const s = svg('g', {}, g)
    box(s, x - 10, y - 10, 276, 216, '#141238', 18)
    box(s, x, y, 256, 196, lg([[0, ['#ff9f86', '#8fb0ff', '#ffc98a', '#a88af0'][(i + j) % 4]], [1, '#4a3a8a']]), 10)
    svg('path', { d: `M ${x + 60} ${y + 196} L ${x + 118} ${y + 70} H ${x + 142} L ${x + 206} ${y + 196} Z`, fill: '#5a4f9a' }, s)
    const cs = Array.from({ length: 4 }, (_, k) => ({ e: box(s, 0, 0, 24, 15, ['#ffc63a', '#ff5a7a', '#4f7dff', '#f2f5ff'][(k + i) % 4], 5), k, x, y, ph: r() }))
    const l = svg('circle', { cx: x + 224, cy: y + 32, r: 14, fill: '#ff3348' }, s)
    const h = glow(s, x + 224, y + 32, 70, '#ff3348', 0.9)
    mini.push({ cs, l, h, d: Math.hypot(x + 120 - 540, y + 100 - 560) })
  }
  const E = svg('g', {}, g)
  soft(E, 540, 600, 620, 420, 0.5)
  box(E, ECRAN.x - 24, ECRAN.y - 24, ECRAN.w + 48, ECRAN.h + 48, '#100e30', 32, { stroke: '#8f9cff', 'stroke-width': 8 })
  const dedans = clip([['rect', { x: ECRAN.x, y: ECRAN.y, width: ECRAN.w, height: ECRAN.h, rx: 14 }]])
  const I = svg('g', { 'clip-path': dedans.url }, E)
  box(I, ECRAN.x, ECRAN.y, ECRAN.w, ECRAN.h, lg([[0, '#17205e'], [1, '#2c3a9a']]))
  for (let k = 0; k < 9; k++) svg('path', { d: `M ${100 + k * 110} 300 L ${40 + k * 118} 830 M 100 ${350 + k * 56} L 980 ${330 + k * 60}`, stroke: '#5a70e0', 'stroke-width': 9, opacity: 0.4 }, I)
  const d = 'M 180 740 C 330 730 300 610 430 610 C 560 610 540 700 660 660 C 790 610 700 450 890 410'
  svg('path', { d, fill: 'none', stroke: '#e8edff', 'stroke-width': 26, 'stroke-linecap': 'round' }, I)
  const l0 = svg('path', { d, fill: 'none', stroke: '#1fe07c', 'stroke-width': 26, 'stroke-linecap': 'round' }, I)
  const n = l0.getTotalLength()
  l0.setAttribute('stroke-dasharray', `${n} ${n}`)
  const pts = Array.from({ length: 14 }, (_, k) => {
    const q = l0.getPointAtLength((n * (k + 0.5)) / 14)
    const a = G(I, q.x, q.y)
    const h = [glow(a, 0, 0, 62, '#ff3348', 1), glow(a, 0, 0, 78, '#1fe07c', 1)]
    svg('circle', { r: 21, fill: '#fff' }, a)
    return { a, q, h, c: svg('circle', { r: 15, fill: '#ff3348' }, a) }
  })
  const hop = G(I, 890, 388)
  box(hop, -30, -30, 60, 60, '#fff', 12)
  svg('path', { d: 'M -7 -21 H 7 V -7 H 21 V 7 H 7 V 21 H -7 V 7 H -21 V -7 H -7 Z', fill: '#f0304a' }, hop)
  const voit = svg('g', {}, I)
  glow(voit, 0, 0, 60, '#ffc63a', 1)
  svg('circle', { r: 15, fill: '#ffc63a', stroke: '#fff', 'stroke-width': 6 }, voit)
  svg('path', { d: `M ${ECRAN.x} ${ECRAN.y} h 330 l -200 ${ECRAN.h} h -130 Z`, fill: '#fff', opacity: 0.07 }, E)
  // Estelle, de face, à son pupitre.
  const lum = glow(g, 540, 1080, 660, '#ff5a6a', 0.55)
  const lumV = glow(g, 540, 1080, 760, '#2bff93', 0.75)
  const av = svg('g', {}, g)
  const who = makePerson(av, { ...ESTELLE, rim: '#9fb4ff' })
  vol(av, 'M -300 1640 Q 540 1530 1380 1640 V 2500 H -300 Z', '#4a4fb8', { sh: 0.35, hi: 0.25 })
  svg('path', { d: 'M -300 1640 Q 540 1530 1380 1640', fill: 'none', stroke: '#b8c4ff', 'stroke-width': 12 }, av)
  for (let k = 0; k < 9; k++) box(av, 60 + k * 112, 1700 + Math.abs(k - 4) * 7, 74, 42, ['#ff5a7a', '#ffc63a', '#5cd0ff', '#fff'][k % 4], 10, { opacity: 0.85 })
  const bt = G(av, 760, 1602)
  svg('ellipse', { rx: 100, ry: 40, cy: 16, fill: '#20204e' }, bt)
  const bh = svg('g', {}, bt)
  svg('path', { d: 'M -76 10 V -22 A 76 30 0 0 1 76 -22 V 10 A 76 30 0 0 1 -76 10 Z', fill: '#0f9a55' }, bh)
  svg('ellipse', { rx: 76, ry: 30, cy: -22, fill: '#2bff93' }, bh)
  glow(bt, 0, -20, 190, '#2bff93', 0.8)
  return {
    g,
    /** `vert` : instant où elle appuie. */
    update(t, { t0 = 0, vert = 1e9 } = {}) {
      const a = clamp((t - vert) / 0.7)
      const press = clamp((t - vert + 0.42) / 0.36)
      const hit = t > vert ? Math.exp(-(t - vert) * 8) : 0
      l0.setAttribute('stroke-dashoffset', (n * (1 - a)).toFixed(1))
      pts.forEach((q, k) => {
        const on = a * 14 > k + 0.2
        const z = on ? 1 + 0.5 * Math.exp(-(a * 14 - k) * 0.5) : 1 + 0.12 * Math.sin(t * 5 + k * 0.6)
        q.c.setAttribute('fill', on ? '#12d070' : '#ff3348')
        op(q.h[0], on ? 0 : 0.9)
        op(q.h[1], on ? 1 : 0)
        tr(q.a, q.q.x, q.q.y, z)
      })
      const s = l0.getPointAtLength(n * 0.015)
      tr(voit, s.x, s.y, 1 + 0.2 * Math.sin(t * 10))
      for (const m of mini) {
        const on = t > vert + m.d / 1800
        m.l.setAttribute('fill', on ? '#1fe07c' : '#ff3348')
        op(m.h, on ? 0.1 : 0.9)
        for (const c of m.cs) {
          const u = on ? (c.ph + c.k / 4 + t * 0.7) % 1 : c.k / 4 + 0.08
          const w = 0.35 + 1.0 * u
          tr(c.e, c.x + 130 + (c.k % 2 ? 22 : -46) * u, c.y + 74 + 112 * u, w)
        }
      }
      op(lum, (t > vert ? 0 : 0.7) + 0.15 * Math.sin(t * 5))
      op(lumV, t > vert ? 0.75 : 0)
      const y = 1330 - 24 * (1 - ease.out3(clamp((t - t0) / 0.7)))
      who.update(t, { x: 540, y, scale: 1.05, brows: t > vert ? 'determined' : 'worried', look: [press > 0 ? 0.7 : 0.4 * Math.sin(t * 3), press > 0 ? 0.6 : -0.5], tilt: 3 * Math.sin(t * 1.3) + 4 * press, turn: 0.18 * press, nod: 0.25 * press, seed: 0.8, armR: [lerp(0.5, 0.34, press), lerp(1.9, 0.5, ease.io2(press))], handR: 'open', wristR: 40 })
      bh.setAttribute('transform', `translate(0 ${(20 * hit).toFixed(1)})`)
      bt.setAttribute('transform', `translate(760 1602) scale(${(1 + 0.06 * Math.sin(t * 8)).toFixed(3)})`)
    },
  }
}

/** L'écran de saisie : le motif qu'elle tape. */
export function saisie(p) {
  const g = svg('g', {}, p)
  box(g, -500, -500, 2100, 3000, lg([[0, '#101a5a'], [0.6, '#2536a0'], [1, '#141c5e']]))
  for (let k = 0; k < 22; k++) box(g, -400, k * 110 - 200, 1900, 3, '#8fa8ff', 0, { opacity: 0.12 })
  for (let k = 0; k < 14; k++) box(g, k * 110 - 200, -400, 3, 2700, '#8fa8ff', 0, { opacity: 0.12 })
  glow(g, 540, 800, 800, '#5a8cff', 0.6)
  const f = svg('g', {}, g)
  soft(f, 540, 900, 640, 620, 0.5)
  box(f, 60, 390, 960, 860, lg([[0, '#f8faff'], [1, '#dde5ff']]), 40)
  svg('path', { d: 'M 60 510 V 430 Q 60 390 100 390 H 980 Q 1020 390 1020 430 V 510 Z', fill: lg([[0, '#3a55e0'], [1, '#2338a8']]) }, f)
  txt(f, 'FEUX DE LA VILLE', { x: 540, y: 472, 'font-size': 62, fill: '#fff' })
  // La ligne des quatorze feux, tous verts, qui défile en vague.
  const L = Array.from({ length: 14 }, (_, k) => {
    const a = G(f, 118 + k * 65, 600)
    box(a, -25, -38, 50, 76, '#231d44', 14)
    glow(a, 0, 0, 46, '#1fe07c', 0.9)
    svg('circle', { r: 17, fill: '#2bff93' }, a)
    return a
  })
  txt(f, 'POURQUOI TOUT EN VERT ?', { x: 540, y: 752, 'font-size': 58, fill: '#2338a8' })
  box(f, 110, 800, 860, 210, '#fff', 26, { stroke: '#3a55e0', 'stroke-width': 10 })
  const a1 = txt(f, '', { x: 540, y: 886, 'font-size': 86, fill: '#161a44' })
  const a2 = txt(f, '', { x: 540, y: 980, 'font-size': 86, fill: '#e5344e' })
  const cu = box(f, 0, 0, 12, 84, '#3a55e0', 4)
  const ok = G(f, 540, 1130)
  const okb = svg('g', {}, ok)
  box(okb, -250, -62, 500, 124, lg([[0, '#2fe08a'], [1, '#12a45c']]), 32)
  txt(okb, 'VALIDÉ', { y: 27, 'font-size': 76, fill: '#fff' })
  return {
    g,
    /** `a`, `b` : débuts des mots « convoi » et « président » ; `fin` : validation. */
    update(t, { a, b, fin }) {
      const m1 = 'CONVOI DU'
      const m2 = 'PRÉSIDENT'
      const n1 = Math.round(clamp((t - a + 0.12) / Math.max(0.3, b - a)) * m1.length)
      const n2 = Math.round(clamp((t - b + 0.05) / 0.42) * m2.length)
      a1.textContent = m1.slice(0, n1)
      a2.textContent = m2.slice(0, n2)
      const w = (n2 ? n2 : n1) * 27
      cu.setAttribute('x', 540 + (n2 || n1 ? w + 12 : -390))
      cu.setAttribute('y', n2 ? 908 : 814)
      op(cu, Math.sin(t * 12) > 0 ? 1 : 0)
      L.forEach((e, k) => tr(e, 118 + k * 65, 600 - 14 * Math.max(0, Math.sin(t * 6 - k * 0.55)), 1))
      okb.setAttribute('transform', `scale(${pop(t, fin).toFixed(3)})`)
    },
  }
}

// ============================================ 4 · le duel : les encarts

/** 04 · le convoi qui n'existe pas. */
export function convoi(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#7f9cff'], [0.6, '#c3b0ff'], [1, '#ffc7a8']]))
  const bk = svg('g', {}, g)
  city(bk, { seed: 14, x0: -900, x1: 1500, base: 120, hMin: 120, hMax: 330, color: '#6a74d8', density: 0.4, win: 16 })
  box(g, -560, 110, 1120, 260, lg([[0, '#6a5aa6'], [1, '#3a2f78']]))
  const li = svg('g', {}, g)
  for (let k = 0; k < 14; k++) box(li, -900 + k * 170, 236, 96, 12, '#fff', 5, { opacity: 0.85 })
  const LI = 'M -300 30 V -34 Q -298 -58 -262 -62 L -196 -128 Q -186 -138 -166 -138 H 130 Q 152 -138 166 -126 L 226 -66 L 286 -52 Q 312 -46 312 -14 V 30 Z'
  const vrai = svg('g', {}, g)
  soft(vrai, 6, 60, 360, 36, 0.6)
  vol(vrai, LI, '#2a2f55', { hi: 0.4, rim: '#cfe0ff', rimW: 12 })
  svg('path', { d: 'M -176 -118 H -60 V -66 H -222 Z M -46 -118 H 50 V -66 H -46 Z M 64 -118 H 126 L 184 -66 H 64 Z', fill: lg([[0, '#cfeaff'], [1, '#4a6ab0']]) }, vrai)
  box(vrai, -300, -26, 612, 8, '#c8d2ff')
  const roues = [-196, 206].map((x) => { const w = G(vrai, x, 34); svg('circle', { r: 46, fill: '#14102a' }, w); svg('circle', { r: 26, fill: '#dfe6ff' }, w); return box(w, -5, -24, 10, 48, '#5a648c') })
  const fan = G(vrai, 268, -56)
  box(fan, -3, -92, 6, 92, '#fff')
  const dr = svg('g', {}, fan)
  ;['#2f5bea', '#fff', '#e5344e'].forEach((c, k) => box(dr, 3 + k * 22, -92, 22.5, 42, c))
  const ghost = svg('g', {}, g)
  const gp = svg('path', { d: LI, fill: '#fff', 'fill-opacity': 0.16, stroke: '#fff', 'stroke-width': 9, 'stroke-dasharray': '26 18' }, ghost)
  for (const x of [-196, 206]) svg('circle', { cx: x, cy: 34, r: 42, fill: 'none', stroke: '#fff', 'stroke-width': 9, 'stroke-dasharray': '20 14' }, ghost)
  txt(ghost, '?', { y: -20, 'font-size': 130, fill: '#fff' })
  const pf = Array.from({ length: 12 }, (_, k) => svg('circle', { r: 46 + (k % 3) * 16, fill: '#fff' }, g))
  const pan = G(g, 0, 0)
  const pi = svg('g', {}, pan)
  soft(pi, 0, 26, 420, 240, 0.5)
  box(pi, -400, -170, 800, 330, lg([[0, '#3a6cf0'], [1, '#1f3fb8']]), 40, { stroke: '#fff', 'stroke-width': 14 })
  txt(pi, 'ROUTE RÉSERVÉE', { y: -56, 'font-size': 82, fill: '#fff' })
  txt(pi, 'CONVOIS OFFICIELS', { y: 36, 'font-size': 74, fill: '#ffe27a' })
  ;['#2f5bea', '#fff', '#e5344e'].forEach((c, k) => box(pi, -75 + k * 50, 76, 50.5, 52, c))
  return {
    g,
    update(t, { t0, a, c }) {
      const u = clamp((t - t0) / 0.7)
      const x = lerp(-900, 0, ease.out3(u))
      const go = t > a
      const v = (go ? a : t) * 300
      li.setAttribute('transform', `translate(${(-v % 170).toFixed(1)} 0)`)
      bk.setAttribute('transform', `translate(${(-v * 0.12 % 400).toFixed(1)} 0)`)
      tr(vrai, x, 130 + 2 * Math.sin(t * 22), 1.25)
      op(vrai, go ? 0 : 1)
      op(ghost, go ? 0.6 + 0.4 * Math.sin(t * 10) : 0)
      tr(ghost, 0, 130, 1.25)
      gp.setAttribute('stroke-dashoffset', (-t * 60).toFixed(1))
      roues.forEach((r) => r.setAttribute('transform', `rotate(${(t * 900) % 360})`))
      dr.setAttribute('transform', `skewY(${(10 * Math.sin(t * 14)).toFixed(1)})`)
      pf.forEach((e, k) => { const q = clamp((t - a) / 0.55); const n = k * 0.524; op(e, go && q < 1 ? 1 - q : 0); tr(e, Math.cos(n) * (180 + 330 * q), 80 + Math.sin(n) * (60 + 170 * q), 0.6 + q) })
      const s = pop(t, c, 0.36)
      pi.setAttribute('transform', `rotate(${(16 * Math.exp(-Math.max(0, t - c) * 4) * Math.cos((t - c) * 13)).toFixed(2)}) scale(${s.toFixed(3)})`)
    },
  }
}

/** Une guêpe de dessin animé, ailes battantes. */
export function guepe(p) {
  const g = svg('g', {}, p)
  const ai = [-1, 1].map((s) => svg('path', { d: `M 0 -20 C ${s * 20} -110 ${s * 110} -110 ${s * 92} -50 C ${s * 80} -10 ${s * 30} -4 0 -20 Z`, fill: '#dff2ff', opacity: 0.85, stroke: '#8fb4e0', 'stroke-width': 4 }, g))
  const co = svg('g', {}, g)
  svg('path', { d: 'M -118 16 L -76 -6 V 22 Z', fill: '#241a3a' }, co)
  const cc = clip([['ellipse', { cx: -34, cy: 6, rx: 58, ry: 38 }]])
  const c2 = svg('g', { 'clip-path': cc.url }, co)
  box(c2, -100, -40, 140, 90, '#ffc52e')
  for (const x of [-84, -52, -20]) box(c2, x, -40, 16, 90, '#241a3a')
  svg('circle', { cx: 44, cy: -2, r: 34, fill: '#ffc52e' }, co)
  svg('path', { d: 'M 58 -34 q 8 -34 34 -34 M 40 -36 q -2 -34 18 -46', fill: 'none', stroke: '#241a3a', 'stroke-width': 6, 'stroke-linecap': 'round' }, co)
  svg('ellipse', { cx: 54, cy: -6, rx: 9, ry: 12, fill: '#241a3a' }, co)
  svg('path', { d: 'M 34 -26 L 64 -18', stroke: '#241a3a', 'stroke-width': 7, 'stroke-linecap': 'round' }, co)
  return { g, tick: (t) => ai.forEach((e, i) => e.setAttribute('transform', `scale(1 ${(0.55 + 0.45 * Math.sin(t * 95 + i)).toFixed(2)})`)) }
}

/** 05 · l'enfant et la guêpe (1080 × 1920). */
export function piqure(p) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, lg([[0, '#7fd0ff'], [0.6, '#c8f0e0'], [1, '#ffe7a8']]))
  glow(g, 850, 420, 520, '#fff3c0', 0.9)
  svg('path', { d: 'M -400 1250 C 0 1060 300 1160 620 1090 C 900 1030 1200 1120 1500 1060 V 2400 H -400 Z', fill: '#7fd08a' }, g)
  svg('path', { d: 'M -400 1480 C 100 1330 700 1440 1500 1320 V 2400 H -400 Z', fill: '#4fb878' }, g)
  const r = rng(5)
  const fl = Array.from({ length: 26 }, () => {
    const q = G(g, -100 + r() * 1280, 1240 + r() * 520)
    const s = 0.6 + r() * 0.8
    const c = ['#ff7a9a', '#fff', '#ffd23f', '#b48aff'][Math.floor(r() * 4)]
    const e = svg('g', {}, q)
    svg('path', { d: 'M 0 0 V 70', stroke: '#2f8a5a', 'stroke-width': 7 }, e)
    for (let k = 0; k < 5; k++) svg('circle', { cx: 17 * s * Math.cos(k * 1.257), cy: 17 * s * Math.sin(k * 1.257), r: 13 * s, fill: c }, e)
    svg('circle', { r: 9 * s, fill: '#ffb020' }, e)
    return { e, f: r() * 6 }
  })
  const e = makePerson(g, { ...PETIT, rim: '#fff3c0' })
  const pq = svg('g', {}, g)
  const gu = guepe(g)
  const ro = svg('ellipse', { rx: 120, ry: 74, fill: rg([[0, '#ff1f38', 1], [0.45, '#ff3a4a', 0.75], [1, '#ff3a4a', 0]]) }, pq)
  svg('circle', { r: 13, fill: '#c4142e' }, pq)
  const on = Array.from({ length: 3 }, () => svg('circle', { fill: 'none', stroke: '#ff2a40', 'stroke-width': 12 }, pq))
  const sh = box(g, -400, -400, 1900, 2800, rg([[0.3, '#ff2a40', 0], [1, '#c4142e', 0.8]], [0.5, 0.5, 0.75]), 0, { opacity: 0 })
  return {
    g,
    /** `a` : la piqûre ; `b` : la gorge se ferme. */
    update(t, { a, b }) {
      fl.forEach((f) => f.e.setAttribute('transform', `rotate(${(7 * Math.sin(t * 1.8 + f.f)).toFixed(1)} 0 70)`))
      const k = t < a ? 0 : 1
      const hit = t > a ? Math.exp(-(t - a) * 7) : 0
      const c = clamp((t - b) / 0.7)
      const h = Math.max(0, Math.sin(t * 6)) ** 2 * c
      const y = 1240 - 60 * hit - 12 * h
      e.update(t, { x: 540, y, scale: 1.6, brows: k ? 'worried' : 'happy', mouth: k ? Math.max(0.75 * hit, 0.2 + 0.5 * h) : 0, wide: k ? -0.4 : 0, smile: k ? 0 : 1, look: t < a ? [0.9 * Math.sin(t * 4), -0.6] : [0.3, 0.3], tilt: 8 * hit * Math.sin(t * 50) + 3 * Math.sin(t * 1.6), nod: -0.4 * h, breathe: 1 + 2 * c, seed: 0.4, armL: c > 0 ? [0.2, lerp(1.2, 3.7, ease.io2(c))] : null, armR: c > 0 ? [0.2, lerp(1.2, 3.7, ease.io2(c))] : null, wristL: 14, wristR: -14 })
      // La guêpe tourne autour de lui, pique au cou, puis repart.
      const v = t - a
      const n = v < 0 ? ease.io2(clamp(1 + v / 1.1)) : 1
      const w = v < 0 ? [lerp(1180, 676, n) + 120 * Math.sin(v * 9) * (1 - n), lerp(760, y + 92, n) + 90 * Math.cos(v * 11) * (1 - n)] : [676 + 1500 * Math.max(0, v - 0.18) ** 1.5, y + 92 - 1300 * Math.max(0, v - 0.18) ** 1.3]
      gu.g.setAttribute('display', v < 0.95 ? 'inline' : 'none')
      gu.g.setAttribute('transform', `translate(${w[0].toFixed(1)} ${w[1].toFixed(1)}) scale(${v < 0.18 ? 1 : -1} 1) rotate(${(8 * Math.sin(t * 13)).toFixed(1)}) scale(0.95)`)
      gu.tick(t)
      tr(pq, 574, y + 100, k ? 0.5 + 0.35 * ease.out3(clamp((t - a) / 0.4)) + 0.4 * c + 0.05 * Math.sin(t * 9) : 0.001)
      op(ro, 0.9)
      on.forEach((q, i) => { const u = (t * 1.3 + i / 3) % 1; q.setAttribute('r', (30 + 130 * u).toFixed(1)); op(q, (1 - u) * 0.8) })
      op(sh, 0.75 * c * (0.75 + 0.25 * Math.sin(t * 6)))
    },
  }
}

/** 06 · le carrefour vu du dessus : quatre motards, puis plus personne. */
export function carrefour(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, '#8fd08a')
  const r = rng(6)
  for (const [x, y] of [[-370, -230], [370, -230], [-370, 230], [370, 230]]) {
    box(g, x - 210, y - 130, 420, 260, '#cbb8ec', 16)
    vol(G(g, x, y), 'M -170 -95 H 170 V 95 H -170 Z', ['#ff8f6b', '#4fa3d9', '#ffb454', '#8a74ea'][Math.floor(r() * 4)], { hi: 0.25 })
    for (let k = 0; k < 6; k++) box(g, x - 140 + (k % 3) * 100, y - 66 + Math.floor(k / 3) * 74, 60, 50, '#fff', 8, { opacity: 0.35 })
  }
  box(g, -560, -98, 1120, 196, '#5a4f96')
  box(g, -130, -360, 260, 720, '#5a4f96')
  for (let k = -5; k < 6; k++) { if (Math.abs(k) > 1) box(g, k * 100 - 32, -5, 64, 10, '#ffe27a', 4) ; if (Math.abs(k) > 1) box(g, -5, k * 84 - 26, 10, 52, '#ffe27a', 4) }
  for (let k = 0; k < 6; k++) { box(g, -116 + k * 41, -136, 24, 34, '#fff', 3); box(g, -116 + k * 41, 102, 24, 34, '#fff', 3) }
  const cv = svg('g', {}, g)
  for (const [x, c] of [[-120, '#2a2f55'], [-330, '#2a2f55']]) { const a = G(cv, x, 46); box(a, -80, -36, 160, 72, c, 24); box(a, -44, -28, 82, 56, '#8fb4ff', 14); box(a, -26, -28, 40, 56, '#3a4274', 8); box(a, 68, -28, 12, 16, '#fff6c0', 4); box(a, 68, 12, 12, 16, '#fff6c0', 4) }
  const M = [[-60, -190, 90], [60, 190, -90], [-60, 190, -90], [60, -190, 90]].map(([x, y, a], i) => {
    const q = G(g, x, y, 1.15, a)
    const e = svg('g', {}, q)
    soft(e, 0, 0, 80, 46, 0.5)
    box(e, -56, -9, 112, 18, '#15102a', 9)
    box(e, -30, -17, 62, 34, '#f4f6ff', 14)
    box(e, 14, -30, 9, 60, '#2a2f55', 4)
    svg('ellipse', { cx: -8, rx: 20, ry: 31, fill: '#2b4db8' }, e)
    svg('circle', { cx: 0, r: 17, fill: '#fff' }, e)
    svg('path', { d: 'M 0 -17 A 17 17 0 0 1 0 17 Z', fill: '#2a3a7a' }, e)
    return { e, gy: glow(e, -30, 0, 110, '#3a7bff', 1), i }
  })
  const pers = Array.from({ length: 4 }, (_, k) => { const q = G(g, [-60, 60, -60, 60][k], [-190, 190, 190, -190][k]); const e = svg('g', {}, q); svg('circle', { r: 50, fill: 'none', stroke: '#fff', 'stroke-width': 8, 'stroke-dasharray': '18 13' }, e); txt(e, '?', { y: 24, 'font-size': 70, fill: '#fff' }); return e })
  return {
    g,
    update(t, { t0, a }) {
      const k = clamp((t - a) / 0.3)
      M.forEach((m) => {
        const s = pop(t, t0 + 0.35 + m.i * 0.09) * (1 - ease.in3(clamp((t - a - m.i * 0.05) / 0.2)))
        m.e.setAttribute('transform', `scale(${Math.max(0.001, s).toFixed(3)})`)
        op(m.gy, Math.max(0, Math.sin(t * 15 + m.i * 1.7)))
      })
      pers.forEach((e, i) => e.setAttribute('transform', `scale(${(t > a ? pop(t, a + 0.2 + i * 0.05) * (1 + 0.06 * Math.sin(t * 9 + i)) : 0.001).toFixed(3)}) rotate(${(8 * Math.sin(t * 6 + i)).toFixed(1)})`))
      cv.setAttribute('transform', `translate(${(lerp(-420, 900, clamp((t - t0 - 0.2) / 2.4))).toFixed(1)} 0)`)
      op(cv, 1 - k)
    },
  }
}

/** Théo sur son vélo, de face : on le pose devant le boulevard. */
export function cycliste(p) {
  const g = svg('g', {}, p)
  soft(g, 0, 900, 260, 50, 0.7)
  const vel = svg('g', {}, g)
  const jambes = [-1, 1].map((s) => {
    const q = svg('g', {}, vel)
    return { s, a: svg('path', { fill: 'none', stroke: '#2c3f8f', 'stroke-width': 88, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, q), pied: svg('ellipse', { rx: 52, ry: 32, fill: '#fff' }, q) }
  })
  svg('ellipse', { cy: 700, rx: 27, ry: 196, fill: '#1a1434' }, vel)
  svg('ellipse', { cy: 700, rx: 12, ry: 168, fill: '#6a63a0' }, vel)
  const ry = Array.from({ length: 6 }, () => box(vel, -9, 0, 18, 8, '#c8c4f0', 3))
  svg('path', { d: 'M -34 690 V 470 H 34 V 690', fill: 'none', stroke: '#12c0a0', 'stroke-width': 22, 'stroke-linejoin': 'round' }, vel)
  const cp = clip([['rect', { x: -500, y: -600, width: 1000, height: 1030 }]])
  const w = makePerson(svg('g', { 'clip-path': cp.url }, vel), { ...THEO, rim: '#ffe0b0' })
  // Le casque, posé sur la tête.
  const cq = svg('g', { transform: 'translate(0 -262)' }, w.head)
  vol(cq, 'M -140 40 C -150 -90 -70 -128 0 -128 C 70 -128 150 -90 140 40 Q 0 -18 -140 40 Z', '#12c0a0', { hi: 0.4, rim: '#ffe0b0', rimW: 12 })
  for (const x of [-62, 0, 62]) svg('path', { d: `M ${x} -92 Q ${x * 1.35} -50 ${x * 1.45} -8`, stroke: '#0a6a5c', 'stroke-width': 20, 'stroke-linecap': 'round', fill: 'none' }, cq)
  svg('path', { d: 'M -232 372 Q -130 352 0 398 Q 130 352 232 372', fill: 'none', stroke: '#1a1434', 'stroke-width': 24, 'stroke-linecap': 'round' }, vel)
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) svg('circle', { cx: s * (206 - k * 27), cy: 358 + k * 3, r: 21, fill: THEO.skin, stroke: dark(THEO.skin, 0.4), 'stroke-width': 5 }, vel)
  const ph = G(vel, 0, 430)
  svg('circle', { r: 29, fill: '#fff8d8' }, ph)
  glow(ph, 0, 0, 200, '#fff0b0', 0.9)
  return {
    g,
    update(t, { x, y, s, peur = 0, chute = 0 }) {
      const a = t * 8.5
      vel.setAttribute('transform', `rotate(${(5 * Math.sin(a) * (1 - peur) + 34 * chute).toFixed(2)} 0 880)`)
      tr(g, x, y + 8 * Math.sin(a * 2), s)
      jambes.forEach((j) => {
        const u = Math.sin(a + (j.s > 0 ? Math.PI : 0))
        j.a.setAttribute('d', `M ${j.s * 74} 400 L ${j.s * 150} ${(548 + 52 * u).toFixed(1)} L ${j.s * 92} ${(740 + 62 * u).toFixed(1)}`)
        tr(j.pied, j.s * 92, 782 + 62 * u)
      })
      ry.forEach((e, k) => { const u = (t * 2.6 + k / 6) % 1; e.setAttribute('y', (532 + 336 * u).toFixed(1)); op(e, Math.sin(Math.PI * u)) })
      w.update(t, { x: 0, y: 60, scale: 0.92, brows: peur > 0.3 ? 'surprised' : 'happy', smile: 1 - peur, mouth: 0.75 * peur, wide: -0.4 * peur, look: [1.3 * peur, 0], turn: 0.45 * peur, tilt: 3 * Math.sin(a) * (1 - peur), seed: 1.1, armL: [0.42, -0.62], armR: [0.42, -0.62], handL: 'fist', handR: 'fist' })
    },
  }
}

/** 08 · le feu en gros plan : du vert au rouge, sans orange. */
export function sansOrange(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#6a7cf0'], [1, '#b06ad0']]))
  const nu = [0, 1, 2].map((k) => svg('ellipse', { cx: -340 + k * 330, cy: -190 + (k % 2) * 90, rx: 150, ry: 44, fill: '#fff', opacity: 0.3 }, g))
  const V = [glow(g, -230, 0, 560, '#22ff8a', 1), glow(g, -230, 0, 600, '#ff2438', 1)]
  box(g, -250, 230, 40, 200, '#3a3570')
  const f = G(g, -230, 6, 1.18)
  vol(f, 'M -92 -176 Q -92 -206 -62 -206 H 62 Q 92 -206 92 -176 V 176 Q 92 206 62 206 H -62 Q -92 206 -92 176 Z', '#231d44', { rim: '#ffd9a0', rimW: 14, hi: 0.15 })
  const L = [['#ff2b3f', '#ffb0a8', -124], ['#ffb020', '#fff0c0', 0], ['#1fe07c', '#d0ffe6', 124]].map(([c, w, y]) => { svg('circle', { cy: y, r: 54, fill: '#0f0b22' }, f); return svg('circle', { cy: y, r: 54, fill: rg([[0, w], [0.35, c], [1, shade(c, -0.15)]], [0.42, 0.36, 0.7]) }, f) })
  const x = svg('g', {}, f)
  svg('path', { d: 'M -42 -42 L 42 42 M 42 -42 L -42 42', stroke: '#fff', 'stroke-width': 34, 'stroke-linecap': 'round' }, x)
  svg('path', { d: 'M -42 -42 L 42 42 M 42 -42 L -42 42', stroke: '#ff2b3f', 'stroke-width': 20, 'stroke-linecap': 'round' }, x)
  // Le fil de l'orange, tranché net.
  svg('path', { d: 'M -100 -8 C 0 -30 20 60 130 30', fill: 'none', stroke: '#2a1f4a', 'stroke-width': 34, 'stroke-linecap': 'round' }, g)
  svg('path', { d: 'M -100 -8 C 0 -30 20 60 130 30', fill: 'none', stroke: '#ffb020', 'stroke-width': 22, 'stroke-linecap': 'round' }, g)
  const bout = svg('g', {}, g)
  for (const [c, w] of [['#2a1f4a', 34], ['#ffb020', 22]]) svg('path', { d: 'M 134 29 C 230 -6 300 -70 540 -40', fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, bout)
  const ci = svg('g', {}, g)
  const lam = [-1, 1].map((s) => { const q = svg('g', {}, ci); svg('path', { d: `M 0 0 L ${s * 16} -150 L ${s * -8} -160 Z`, fill: '#e8edff', stroke: '#7a86b8', 'stroke-width': 5 }, q); svg('ellipse', { cx: s * -34, cy: 74, rx: 34, ry: 46, fill: 'none', stroke: '#ff4d6a', 'stroke-width': 20 }, q); svg('path', { d: `M 0 0 L ${s * -22} 36`, stroke: '#ff4d6a', 'stroke-width': 22 }, q); return { q, s } })
  const et = Array.from({ length: 10 }, () => svg('path', { stroke: '#fff3b0', 'stroke-width': 9, 'stroke-linecap': 'round' }, g))
  return {
    g,
    /** `r` : passage au rouge ; `o` : orange barré ; `c` : le fil est coupé. */
    update(t, { r, o, c }) {
      nu.forEach((e, k) => e.setAttribute('transform', `translate(${(26 * Math.sin(t * 0.6 + k)).toFixed(1)} 0)`))
      const red = t > r
      op(L[0], red ? 1 : 0.1)
      op(L[1], 0.12)
      op(L[2], red ? 0.1 : 1)
      op(V[0], red ? 0 : 0.8)
      op(V[1], red ? 0.8 + 0.4 * Math.exp(-(t - r) * 5) : 0)
      f.setAttribute('transform', `translate(-230 6) scale(${(1.18 + (red ? 0.16 * Math.exp(-(t - r) * 8) : 0)).toFixed(3)})`)
      x.setAttribute('transform', `scale(${(1.2 * pop(t, o)).toFixed(3)})`)
      const u = t - c
      const cl = clamp((u + 0.22) / 0.2)
      tr(ci, 132, lerp(420, 60, ease.out3(clamp((u + 0.7) / 0.4))), 1.25, -8)
      lam.forEach((l) => l.q.setAttribute('transform', `rotate(${(l.s * lerp(24, 2, cl)).toFixed(1)})`))
      bout.setAttribute('transform', u > 0 ? `translate(${(70 * ease.out3(clamp(u / 0.4))).toFixed(1)} ${(130 * clamp(u / 0.6) ** 2).toFixed(1)}) rotate(${(16 * clamp(u / 0.6)).toFixed(1)} 540 -40)` : '')
      et.forEach((e, k) => { const q = clamp(u / 0.45); const n = k * 0.63; op(e, u > 0 ? 1 - q : 0); const a = 20 + 170 * q; e.setAttribute('d', `M ${132 + Math.cos(n) * a} ${30 + Math.sin(n) * a} l ${Math.cos(n) * 34} ${Math.sin(n) * 34}`) })
    },
  }
}

/** 08 · la radio : une jambe, trois fractures. */
export function radio(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#24508f'], [1, '#123060']]))
  glow(g, 0, 0, 560, '#5fc0ff', 0.6)
  box(g, -490, -210, 980, 420, '#0b2348', 26, { stroke: '#9fdcff', 'stroke-width': 10 })
  svg('path', { d: 'M -470 -104 C -260 -140 40 -100 250 -84 C 340 -76 400 -120 450 -130 L 470 120 C 380 150 320 92 240 86 C 20 96 -240 130 -470 96 Z', fill: '#5fb0ff', opacity: 0.2 }, g)
  const os = [[-455, -245], [-235, -35], [-25, 125], [135, 290]].map(([a, b], i) => { const q = svg('g', {}, g); vol(q, `M ${a} ${i ? -34 : -46} L ${b} ${i === 3 ? -42 : -34} L ${b - 14} ${i % 2 ? 6 : -6} L ${b + 2} ${i === 3 ? 48 : 36} L ${a} ${i ? 36 : 50} L ${a + 14} 4 Z`, '#e8f8ff', { sh: 0.25, hi: 0.1 }); return q })
  svg('path', { d: 'M 312 -40 Q 350 -70 372 -34 L 440 -96 Q 466 -100 460 -70 L 398 10 L 452 84 Q 450 112 420 100 L 348 44 Q 310 40 312 -40 Z', fill: '#e8f8ff' }, g)
  const F = [-240, -30, 130].map((x, k) => { const q = G(g, x, 0); const e = svg('g', {}, q); glow(e, 0, 0, 170, '#ff2a40', 0.9); svg('circle', { r: 76, fill: 'none', stroke: '#ff3348', 'stroke-width': 13 }, e); svg('path', { d: 'M -8 -58 L 16 -22 L -14 6 L 12 54', fill: 'none', stroke: '#ff3348', 'stroke-width': 13, 'stroke-linejoin': 'round' }, e); txt(e, String(k + 1), { y: -98, 'font-size': 82, fill: '#fff' }); return e })
  const sc = box(g, -490, -210, 26, 420, '#aef0ff', 0, { opacity: 0.6, ...screen })
  return {
    g,
    update(t, { a, b }) {
      F.forEach((e, k) => { const s = lerp(a, b, k / 2); e.setAttribute('transform', `scale(${pop(t, s).toFixed(3)})`) })
      os.forEach((e, k) => e.setAttribute('transform', `translate(0 ${(clamp((t - a) / 0.3) * [0, 13, -12, 8][k]).toFixed(1)}) rotate(${(clamp((t - a) / 0.3) * [0, 2, -3, 2][k]).toFixed(2)})`))
      sc.setAttribute('x', (-490 + 950 * ((t * 0.5) % 1)).toFixed(1))
    },
  }
}

/** 09 · la course : 26 minutes contre 6, et la limite à 10. */
export function minutes(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#3c2f8f'], [1, '#6a3a9a']]))
  const X = (m) => -430 + m * 32.5
  const voie = (y, col, m, lab) => {
    box(g, -470, y - 62, 940, 124, '#251d5a', 30)
    for (let k = 0; k < 14; k++) box(g, -440 + k * 66, y - 4, 34, 8, '#fff', 3, { opacity: 0.35 })
    const b = box(g, -470, y - 62, 10, 124, lg([[0, col], [1, shade(col, -0.3)]], [0, 0, 0, 1]), 30)
    const c = svg('g', {}, g)
    vol(c, 'M -62 18 V -14 Q -60 -28 -42 -28 L -26 -56 H 24 L 42 -28 Q 64 -26 64 -8 V 18 Z', '#ffc63a', { hi: 0.4 })
    svg('path', { d: 'M -20 -49 H 0 V -28 H -32 Z M 7 -49 H 20 L 33 -28 H 7 Z', fill: '#cfeaff' }, c)
    for (const x of [-33, 36]) svg('circle', { cx: x, cy: 18, r: 15, fill: '#20122e' }, c)
    return { b, c, y, m, n: etiq(g, 0, y, lab, 74, col, '#fff', 270) }
  }
  const A = voie(-120, '#ff4458', 26, '26 MIN')
  const B0 = voie(112, '#14b866', 6, '6 MIN')
  const lim = svg('g', {}, g)
  svg('path', { d: `M ${X(10)} -270 V 250`, stroke: '#fff', 'stroke-width': 11, 'stroke-dasharray': '26 16' }, lim)
  const li = etiq(lim, X(10) + 90, 222, '10 MIN : TROP TARD', 42, '#1a1238', '#ffd23f', 520)
  return {
    g,
    update(t, { t0, a, b, c }) {
      const go = (L, s, d) => {
        const u = ease.out3(clamp((t - s) / d))
        const x = X(L.m * u)
        L.b.setAttribute('width', Math.max(10, x + 470 - 10).toFixed(1))
        tr(L.c, Math.min(x, 400), L.y + 4 + 2 * Math.sin(t * 24), 1.15)
        return u
      }
      go(A, t0, a - t0 + 0.4)
      go(B0, b - 0.7, 0.8)
      A.n.q.parentNode.setAttribute('transform', 'translate(120 -120)')
      B0.n.q.parentNode.setAttribute('transform', 'translate(110 112)')
      A.n.q.setAttribute('transform', `scale(${pop(t, a).toFixed(3)})`)
      B0.n.q.setAttribute('transform', `scale(${(pop(t, b) * (1 + 0.03 * Math.sin(t * 8))).toFixed(3)})`)
      op(lim, t > c - 0.1 ? 1 : 0)
      li.q.setAttribute('transform', `scale(${pop(t, c).toFixed(3)})`)
    },
  }
}

/** 10 · la caméra : une image, sans le son. */
export function muette(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#6f7a9a'], [1, '#3a4266']]))
  city(g, { seed: 8, x0: -560, x1: 560, base: 20, hMin: 100, hMax: 330, color: '#566084', density: 0.3, win: 16, lit: ['#c8d0ea'] })
  box(g, -560, 10, 1120, 360, '#4a5278')
  const cs = [[-300, 190, 2.0, '#8a94b8'], [310, 170, 1.8, '#aab2d0'], [90, 90, 1.1, '#7a84aa']].map(([x, y, s, c]) => { const a = auto(g, c, { face: true }); tr(a.g, x, y, s); return a })
  const m = makePerson(g, { robe: '#a8b0cc', hair: 'bun', hairColor: '#4a5070', female: true, skin: '#cfd4e6' })
  const lig = Array.from({ length: 24 }, (_, k) => box(g, -560, -360 + k * 30, 1120, 9, '#0a0e28', 0, { opacity: 0.2 }))
  const ba = box(g, -560, 0, 1120, 80, '#fff', 0, { opacity: 0.1 })
  const re = svg('circle', { cx: -424, cy: -212, r: 16, fill: '#ff3348' }, g)
  mono(g, 'CAM 06', { x: -314, y: -197, 'font-size': 44, fill: '#fff' })
  const ms = G(g, 268, -30)
  const mi = svg('g', {}, ms)
  soft(mi, 0, 16, 190, 180, 0.5)
  svg('circle', { r: 138, fill: '#e5344e', stroke: '#fff', 'stroke-width': 12 }, mi)
  svg('path', { d: 'M -74 -26 H -36 L 10 -66 V 66 L -36 26 H -74 Z', fill: '#fff' }, mi)
  svg('path', { d: 'M 38 -30 L 92 30 M 92 -30 L 38 30', stroke: '#fff', 'stroke-width': 20, 'stroke-linecap': 'round' }, mi)
  const qs = Array.from({ length: 5 }, (_, k) => txt(svg('g', {}, g), '?', { 'font-size': 120, fill: '#ffd23f', stroke: '#1a1238', 'stroke-width': 14, 'paint-order': 'stroke' }))
  return {
    g,
    update(t, { a, b }) {
      cs.forEach((c, i) => op(c.lum, 0.4 + 0.1 * Math.sin(t * 3 + i)))
      const k = Math.sin(t * 13)
      m.update(t, { x: -110, y: 130, scale: 0.78, brows: 'worried', mouth: 0.5 + 0.5 * Math.abs(Math.sin(t * 8)), wide: -0.5, tilt: 5 * Math.sin(t * 5), seed: 2.2, armL: [0.8, 1.9 + 0.35 * k], armR: [0.8, 1.9 - 0.35 * k], handL: 'open', handR: 'open' })
      lig.forEach((e, i) => e.setAttribute('transform', `translate(0 ${((t * 40) % 30).toFixed(1)})`))
      ba.setAttribute('y', (-420 + ((t * 260) % 800)).toFixed(1))
      op(re, Math.sin(t * 7) > 0 ? 1 : 0.1)
      g.setAttribute('data-j', '')
      mi.setAttribute('transform', `scale(${(pop(t, a) * (1 - clamp((t - b) / 0.2))).toFixed(3)}) rotate(${(5 * Math.sin(t * 9)).toFixed(1)})`)
      qs.forEach((e, i) => { const u = t - b - i * 0.1; e.parentNode.setAttribute('transform', `translate(${150 + (i % 3) * 130} ${(-150 + Math.floor(i / 3) * 170 - 20 * Math.sin(t * 3 + i)).toFixed(1)}) scale(${pop(t, b + i * 0.1).toFixed(3)}) rotate(${(12 * Math.sin(t * 4 + i)).toFixed(1)})`); op(e, u > -0.08 ? 1 : 0) })
    },
  }
}

/** 11 · sa mère le porte à bout de bras, posée devant le boulevard. */
export function porter(p) {
  const g = svg('g', {}, p)
  const m = makePerson(g, { ...MAMAN, rim: '#ffe0b0' })
  const bras = [-1, 1].map((sd) => ({ sd, a: svg('path', { fill: 'none', stroke: dark(MAMAN.robe, 0.2), 'stroke-width': 96, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g), b: svg('path', { fill: 'none', stroke: MAMAN.robe, 'stroke-width': 84, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g) }))
  const eg = svg('g', {}, g)
  const jb = [-1, 1].map((s) => { const q = svg('g', {}, eg); svg('path', { d: `M ${s * 50} 330 V 520`, stroke: '#35457f', 'stroke-width': 78, 'stroke-linecap': 'round' }, q); svg('ellipse', { cx: s * 56, cy: 570, rx: 52, ry: 32, fill: '#fff' }, q); return q })
  const cp = clip([['rect', { x: -400, y: -600, width: 800, height: 960 }]])
  const e = makePerson(svg('g', { 'clip-path': cp.url }, eg), { ...PETIT, rim: '#ffe0b0' })
  const mains = [-1, 1].map((s) => { const q = svg('g', {}, eg); for (let k = 0; k < 4; k++) svg('path', { d: `M ${s * 150} ${238 + k * 25} Q ${s * 120} ${232 + k * 25} ${s * 84} ${240 + k * 24}`, stroke: dark(MAMAN.skin, 0.42), 'stroke-width': 29, 'stroke-linecap': 'round', fill: 'none' }, q); for (let k = 0; k < 4; k++) svg('path', { d: `M ${s * 150} ${238 + k * 25} Q ${s * 120} ${232 + k * 25} ${s * 84} ${240 + k * 24}`, stroke: MAMAN.skin, 'stroke-width': 23, 'stroke-linecap': 'round', fill: 'none' }, q); return q })
  return {
    g, mains,
    /** `up` : 0, contre elle ; 1, tendu vers la caméra. */
    update(t, { up = 0, x = 540, y = 0 }) {
      const tb = 5 * Math.sin(t * 17) * up
      tr(g, x - 540, y)
      m.update(t, { x: 540, y: 1330 + 90 * up, scale: 1.0, brows: 'worried', mouth: 0.4 + 0.4 * Math.abs(Math.sin(t * 7)), look: [0, -0.8], nod: -0.4 * up, tilt: 3 * Math.sin(t * 2), seed: 2.2 })
      for (const { sd, a, b } of bras) {
        const k = lerp(0.78, 1.12, up)
        const hx = 540 + tb + sd * 158 * k
        const hy = lerp(1290, 800, up) + 276 * k
        const d = `M ${540 + sd * 112} ${1505 + 40 * up} L ${(540 + sd * lerp(262, 236, up)).toFixed(1)} ${lerp(1680, 1390, up).toFixed(1)} L ${hx.toFixed(1)} ${hy.toFixed(1)}`
        a.setAttribute('d', d)
        b.setAttribute('d', d)
      }
      tr(eg, 540 + tb, lerp(1290, 800, up), lerp(0.78, 1.12, up), 3 * Math.sin(t * 1.7))
      jb.forEach((q, i) => q.setAttribute('transform', `rotate(${(6 * Math.sin(t * 2.4 + i)).toFixed(1)} 0 330)`))
      e.update(t, { x: 0, y: 0, scale: 1, brows: 'worried', dort: true, mouth: 0.22, wide: -0.4, tilt: 10 + 3 * Math.sin(t * 2), nod: 0.3, seed: 0.4 })
    },
  }
}

/** 12 · le casier de Théo : le casque, puis les béquilles. */
export function casier(p) {
  const g = svg('g', {}, p)
  box(g, -700, -440, 1400, 880, lg([[0, '#ff9a6a'], [1, '#d8506a']]))
  glow(g, -120, -120, 520, '#ffe0a0', 0.6)
  for (const x of [-420, 340]) { box(g, x - 130, -330, 260, 700, lg([[0, '#c43a4a'], [1, '#8f2440']]), 10); for (let k = 0; k < 4; k++) box(g, x - 60, -270 + k * 22, 120, 9, '#6a1830', 4) }
  box(g, -260, -340, 450, 720, '#5a1a34', 12)
  box(g, -242, -322, 414, 690, lg([[0, '#3a1430'], [1, '#6a2a4a']]), 8)
  box(g, -242, -20, 414, 18, '#d8707a')
  // Le casque de pompier, chromé.
  const c = G(g, -35, -110)
  const ch = svg('g', {}, c)
  glow(ch, 0, 0, 260, '#fff0c0', 0.7)
  vol(ch, 'M -150 60 C -160 -80 -80 -130 0 -130 C 80 -130 160 -80 150 60 Q 0 30 -150 60 Z', '#e8edf8', { sh: 0.45, hi: 0.4, rim: '#ffe2b0', rimW: 14 })
  svg('path', { d: 'M -14 -138 Q 0 -168 14 -138 L 22 36 H -22 Z', fill: '#ffc63a' }, ch)
  svg('path', { d: 'M -126 10 Q 0 -34 126 10 L 116 74 Q 0 44 -116 74 Z', fill: lg([[0, '#ffd98a'], [1, '#d8804a']]), opacity: 0.9 }, ch)
  svg('path', { d: 'M -100 -70 Q -70 -108 -30 -112', stroke: '#fff', 'stroke-width': 14, 'stroke-linecap': 'round', fill: 'none' }, ch)
  // La veste, suspendue.
  vol(g, 'M -150 340 L -166 90 Q -150 30 -80 24 H 10 Q 80 30 96 90 L 80 340 Z', '#28305e', { rim: '#ffb0a0', rimW: 12 })
  for (const y of [150, 230]) { box(g, -158, y, 246, 26, '#ffe04a'); box(g, -158, y + 8, 246, 9, '#f4f6ff') }
  const nom = etiq(g, -35, 236, 'THÉO', 76, '#e5344e', '#fff', 300)
  const gr = box(g, -700, -440, 1400, 880, '#2a2a5a', 0, { opacity: 0, style: 'mix-blend-mode:color' })
  const om = box(g, -700, -440, 1400, 880, '#1c1640', 0, { opacity: 0 })
  const bq = svg('g', {}, g)
  for (const s of [-1, 1]) { const q = G(bq, 255 + s * 62, 0, 1, s * 9); box(q, -12, -250, 24, 560, '#dfe6f8', 10); box(q, -46, -268, 92, 34, '#3a4aa8', 15); box(q, -44, -40, 88, 28, '#3a4aa8', 12); box(q, -17, 290, 34, 36, '#20204a', 9) }
  return {
    g,
    update(t, { t0, a, b }) {
      ch.setAttribute('transform', `translate(0 ${(-6 * Math.abs(Math.sin(t * 2))).toFixed(1)}) rotate(${(3 * Math.sin(t * 1.6)).toFixed(1)}) scale(${pop(t, t0 + 0.15).toFixed(3)})`)
      nom.q.setAttribute('transform', `scale(${pop(t, a).toFixed(3)}) rotate(-3)`)
      const u = clamp((t - b + 0.1) / 0.35)
      op(gr, 0.85 * u)
      op(om, 0.42 * u)
      bq.setAttribute('transform', `translate(${(560 * (1 - ease.out3(u))).toFixed(1)} 0) rotate(${(20 * Math.exp(-Math.max(0, t - b) * 5) * Math.sin((t - b) * 14)).toFixed(1)} 255 330)`)
    },
  }
}

/** 13 · les barreaux qui tombent. */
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

/** 12 · les barreaux et la peine. */
export function sentence(p) {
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
  txt(s, '1 AN', { y: 42, 'font-size': 190, fill: '#fff' })
  txt(s, 'AVEC SURSIS', { y: 108, 'font-size': 58, fill: '#ffe0dc' })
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
