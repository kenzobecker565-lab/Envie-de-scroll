/**
 * Les décors de « Incendie ». Chaque fabrique renvoie { g, update(t, …) } et ne
 * dépend que de l'instant t. Les grands tableaux occupent 1080 × 1920 ; les
 * petites scènes d'encart sont centrées sur (0, 0), dans 920 × 540.
 */
import { clamp, ease, lerp, prog, rng } from '../engine.js'
import { G, clip, glow, lg, mono, rg, shade, soft, svg, txt, vol } from './kit.js'
import { makeBaby, makePerson } from './personnage.js'

export const SOLENE = { robe: '#23406e', hair: 'long', hairColor: '#9a4a28', female: true, skin: '#f3c7a5', iris: '#3f7a5c', shirt: '#dfe9f5', lips: '#c2525a' }
export const MERE = { robe: '#d2567e', hair: 'bun', hairColor: '#2c1a14', female: true, skin: '#d99f78', iris: '#5a3a1e', lips: '#a8484a' }
export const MEDECIN = { robe: '#e9eef4', coat: true, hair: 'mop', hairColor: '#4a4e5c', skin: '#e9b994', iris: '#33506e' }
export const MARC = { robe: '#f2ece0', hair: 'short', hairColor: '#5a3a20', beard: false, skin: '#eab48c', iris: '#4a3018' }

const box = (p, x, y, w, h, fill, rx = 0, extra = {}) => svg('rect', { x, y, width: w, height: h, rx, fill, ...extra }, p)
const screen = { style: 'mix-blend-mode:screen' }

/** Une ville la nuit : des immeubles et leurs fenêtres allumées. */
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
/** Flammes dessinées : des langues qui montent, en quatre couches. */
function flames(p, { x = 0, y = 0, w = 200, h = 200, n = 7, seed = 1, halo = true }) {
  const g = G(p, x, y)
  if (halo) glow(g, 0, -h * 0.4, w * 1.1, '#ff6a1c', 0.75, h * 1.1)
  const LAY = [['#c4241a', 1, 1], ['#ff5a1f', 0.8, 0.82], ['#ffa62b', 0.58, 0.62], ['#fff0a8', 0.34, 0.4]]
  const r = rng(seed)
  const T = Array.from({ length: n }, (_, i) => ({ x: ((i + 0.5) / n - 0.5) * w, k: 0.65 + r() * 0.5, f: r() * 9, v: 1.6 + r() * 1.6 }))
  const els = LAY.map(([c]) => svg('path', { fill: c }, g))
  return {
    g,
    update(t, k = 1) {
      g.setAttribute('display', k > 0.02 ? 'inline' : 'none')
      LAY.forEach(([, kw, kh], li) => {
        let d = ''
        for (const f of T) {
          const hh = h * kh * k * f.k * (1 - 0.5 * Math.abs(f.x / w)) * (0.82 + 0.22 * Math.sin(t * f.v * 5 + f.f) + 0.1 * Math.sin(t * 13 + f.f * 3))
          const ww = (w / n) * 1.15 * kw
          const s = Math.sin(t * f.v * 3.4 + f.f) * ww * 0.75
          const s2 = Math.sin(t * f.v * 3.4 + f.f - 1.1) * ww * 0.5
          d += `M ${(f.x - ww).toFixed(1)} 6 C ${(f.x - ww * 1.25).toFixed(1)} ${(-hh * 0.42).toFixed(1)} ${(f.x - ww * 0.35 + s2).toFixed(1)} ${(-hh * 0.55).toFixed(1)} ${(f.x + s).toFixed(1)} ${(-hh).toFixed(1)} C ${(f.x + ww * 0.55 + s2).toFixed(1)} ${(-hh * 0.6).toFixed(1)} ${(f.x + ww * 1.25).toFixed(1)} ${(-hh * 0.36).toFixed(1)} ${(f.x + ww).toFixed(1)} 6 Z `
        }
        els[li].setAttribute('d', d)
      })
    },
  }
}
function smoke(p, { x, y, n = 9, w = 120, rise = 520, seed = 3, color = '#2b2230', a = 0.75 }) {
  const r = rng(seed)
  const g = G(p, x, y)
  const f = rg([[0, color, a], [0.6, color, a * 0.6], [1, color, 0]])
  const L = Array.from({ length: n }, (_, i) => ({ el: svg('circle', { fill: f }, g), o: i / n, dx: (r() - 0.5) * w, f: r() * 9 }))
  return (t) => {
    for (const s of L) {
      const u = (t * 0.22 + s.o) % 1
      s.el.setAttribute('cx', (s.dx + Math.sin(t * 0.8 + s.f) * 30 * u + u * 130).toFixed(1))
      s.el.setAttribute('cy', (-u * rise).toFixed(1))
      s.el.setAttribute('r', (70 + u * 190).toFixed(1))
      s.el.setAttribute('opacity', (Math.sin(Math.PI * Math.min(1, u * 1.15)) * 0.9).toFixed(3))
    }
  }
}

// ============================================================ 1 · la chambre

export function nursery(p) {
  const g = svg('g', {}, p)
  const far = svg('g', {}, g)
  box(far, -400, -400, 1900, 2800, lg([[0, '#2b2a66'], [0.6, '#221f52'], [1, '#14122f']]))
  // Papier peint étoilé.
  const r = rng(12)
  for (let j = 0; j < 13; j++) for (let i = 0; i < 10; i++) svg('path', { d: 'M 0 -9 L 2.6 -2.6 L 9 0 L 2.6 2.6 L 0 9 L -2.6 2.6 L -9 0 L -2.6 -2.6 Z', fill: '#8f8ae0', opacity: 0.16, transform: `translate(${-60 + i * 130 + (j % 2) * 65} ${40 + j * 105}) scale(${0.8 + r()})` }, far)
  // Fenêtre : la nuit, la lune, la ville.
  const w = G(far, 800, 560)
  soft(w, 14, 20, 300, 360, 0.5)
  box(w, -196, -266, 392, 532, '#d8d4f2', 14)
  const wc = clip([['rect', { x: -176, y: -246, width: 352, height: 492, rx: 6 }]])
  const sky = svg('g', { 'clip-path': wc.url }, w)
  box(sky, -180, -250, 360, 500, lg([[0, '#0d1440'], [0.6, '#27306e'], [1, '#5a4a8c']]))
  const st = stars(sky, 4, 26, -170, -240, 340, 280)
  glow(sky, 70, -130, 150, '#cfe0ff', 0.7)
  svg('circle', { cx: 70, cy: -130, r: 46, fill: rg([[0, '#ffffff'], [1, '#dfe6ff']], [0.35, 0.35, 0.7]) }, sky)
  for (const [x, y, q] of [[58, -142, 9], [86, -118, 12], [70, -108, 6]]) svg('circle', { cx: x, cy: y, r: q, fill: '#b9c3ea', opacity: 0.55 }, sky)
  city(sky, { seed: 8, x0: -190, x1: 190, base: 260, hMin: 70, hMax: 190, wMin: 34, wMax: 62, color: '#161a44', win: 6 })
  box(w, -8, -250, 16, 500, '#c9c4ea')
  box(w, -180, -14, 360, 14, '#c9c4ea')
  box(w, -222, 256, 444, 30, lg([[0, '#efeaff'], [1, '#a9a2d6']]), 8)
  for (const s of [-1, 1]) {
    vol(w, `M ${s * 120} -300 C ${s * 130} -120 ${s * 150} 40 ${s * 126} 300 L ${s * 262} 320 C ${s * 250} 100 ${s * 262} -140 ${s * 254} -300 Z`, '#5a50b4', { sh: 0.5, hi: 0.15 })
    for (const k of [160, 196, 230]) svg('path', { d: `M ${s * k} -290 C ${s * (k + 6)} -80 ${s * (k - 6)} 90 ${s * k} 306`, fill: 'none', stroke: '#2e2874', 'stroke-width': 8, opacity: 0.6 }, w)
  }
  box(w, -290, -322, 580, 24, lg([[0, '#efe0c4'], [1, '#a98a5c']]), 12)
  // Rayon de lune.
  svg('path', { d: 'M 640 330 L 976 330 L 700 1500 L 40 1500 Z', fill: lg([[0, '#9db8ff', 0.3], [1, '#9db8ff', 0]]), ...screen }, far)
  // Étagère : livres et ours.
  const sh = G(far, 190, 640)
  box(sh, -150, 0, 300, 20, lg([[0, '#b98a5c'], [1, '#6d4a34']]), 5)
  soft(sh, 0, 40, 170, 26, 0.45)
  ;[['#e5646c', 86], ['#5ec2b0', 104], ['#ffcf6b', 78], ['#7f9cff', 96]].forEach(([c, h], i) => box(sh, -136 + i * 31, -h, 27, h, lg([[0, c], [1, shade(c, -0.45)]], [0, 0, 1, 0]), 4))
  const ours = G(sh, 76, -6, 0.62)
  for (const s of [-1, 1]) vol(ours, `M ${s * 46} -150 m -24 0 a 24 24 0 1 0 48 0 a 24 24 0 1 0 -48 0 Z`, '#b9824e', {})
  vol(ours, 'M 0 -92 C 62 -92 70 6 0 6 C -70 6 -62 -92 0 -92 Z', '#a8733f', { rim: '#9db8ff', rimW: 10 })
  vol(ours, 'M 0 -176 C 62 -176 66 -84 0 -80 C -66 -84 -62 -176 0 -176 Z', '#c28c57', { rim: '#9db8ff', rimW: 10 })
  svg('ellipse', { cx: 0, cy: -112, rx: 24, ry: 18, fill: '#ecc99c' }, ours)
  for (const s of [-1, 1]) svg('circle', { cx: s * 22, cy: -136, r: 6, fill: '#22120a' }, ours)
  svg('circle', { cx: 0, cy: -119, r: 7, fill: '#22120a' }, ours)
  // Mobile au-dessus du berceau.
  const mob = G(far, 470, 150)
  svg('path', { d: 'M 0 -400 V 60', stroke: '#c9c4ea', 'stroke-width': 4 }, mob)
  const arms = [0, 1, 2, 3].map((k) => ({ k, g: svg('g', {}, mob), l: svg('path', { stroke: '#c9c4ea', 'stroke-width': 5, 'stroke-linecap': 'round' }, mob) }))
  arms.forEach((a, k) => {
    svg('path', { d: 'M 0 0 V 96', stroke: '#c9c4ea', 'stroke-width': 3 }, a.g)
    const c = ['#ffd66b', '#ff8fa0', '#8fd6ff', '#b7f0b0'][k]
    if (k % 2) vol(a.g, 'M 0 90 C 40 90 44 146 0 150 C -44 146 -40 90 0 90 Z', c, { hi: 0.5 })
    else vol(a.g, 'M 0 86 L 11 112 L 39 114 L 17 132 L 24 160 L 0 144 L -24 160 L -17 132 L -39 114 L -11 112 Z', c, { hi: 0.5 })
  })
  // Lampe de chevet.
  const lamp = G(far, 120, 1010)
  box(lamp, -190, 120, 380, 1400, lg([[0, '#6d4a5e'], [1, '#2c1c3a']]), 14)
  box(lamp, -200, 104, 400, 26, lg([[0, '#c08a72'], [1, '#6d4a5e']]), 8)
  for (const y of [170, 330, 490, 650]) {
    box(lamp, -166, y, 332, 136, '#4a3050', 10, { stroke: '#7d5a72', 'stroke-width': 4 })
    svg('circle', { cx: 0, cy: y + 68, r: 13, fill: '#ffcf8a' }, lamp)
  }
  box(lamp, -8, 20, 16, 90, '#e9c9a0', 6)
  svg('ellipse', { cy: 106, rx: 54, ry: 12, fill: '#e9c9a0' }, lamp)
  svg('path', { d: 'M -52 -76 L 52 -76 L 92 34 L -92 34 Z', fill: lg([[0, '#ffe2a6'], [1, '#ffb45c']]) }, lamp)
  const gl = glow(lamp, 0, 0, 560, '#ff9c4a', 0.75)
  // Berceau.
  const cr = G(far, 900, 1230)
  box(cr, -210, -190, 460, 26, lg([[0, '#f6eee0'], [1, '#a99ac0']]), 12)
  for (let k = 0; k < 8; k++) box(cr, -196 + k * 56, -170, 18, 400, lg([[0, '#efe6da'], [1, '#8a7cae']], [0, 0, 1, 0]), 8)
  box(cr, -210, 170, 460, 1200, lg([[0, '#e4d9d6'], [1, '#6f6394']]), 12)
  // Le téléphone posé sur le bord, haut-parleur allumé.
  const ph = G(g, 860, 1085, 1, 8)
  const waves = [0, 1, 2].map(() => svg('path', { fill: 'none', stroke: '#8ff0ff', 'stroke-width': 7, 'stroke-linecap': 'round' }, ph))
  glow(ph, 0, 0, 260, '#5fd8ff', 0.6)
  box(ph, -62, -112, 124, 224, '#0c0f1e', 24, { stroke: '#8d9cc8', 'stroke-width': 5 })
  box(ph, -50, -98, 100, 196, lg([[0, '#123b6e'], [1, '#0f6f8f']]), 14)
  txt(ph, 'URGENCES', { y: -44, 'font-size': 17, fill: '#fff' })
  const clock = mono(ph, '00:42', { y: -12, 'font-size': 24, fill: '#a5f4ff' })
  svg('circle', { cy: 44, r: 24, fill: '#ff4d57' }, ph)
  svg('path', { d: 'M -11 46 Q 0 36 11 46', stroke: '#fff', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, ph)
  // La mère et le bébé.
  const actor = svg('g', {}, g)
  soft(actor, 480, 1500, 560, 260, 0.6)
  const mere = makePerson(actor, { ...MERE, rim: '#9db8ff' })
  const bebe = svg('g', {}, actor)
  const back = svg('g', {}, bebe)
  vol(back, 'M -150 -40 C -110 -120 130 -110 330 0 C 420 60 420 190 300 226 C 130 262 -60 240 -130 150 C -170 90 -176 20 -150 -40 Z', '#efe7f6', { rim: '#9db8ff', rimW: 18, sh: 0.45 })
  const b = makeBaby(bebe, { rim: '#9db8ff' })
  const front = svg('g', {}, bebe)
  vol(front, 'M -128 70 C -60 128 60 118 116 30 C 190 -10 330 10 384 90 C 410 190 330 250 170 258 C 0 264 -110 220 -128 70 Z', '#f8f2fb', { rim: '#9db8ff', rimW: 18, sh: 0.4 })
  for (const d of ['M -90 110 C 0 170 120 150 210 80', 'M -60 190 C 60 230 200 210 330 130']) svg('path', { d, fill: 'none', stroke: '#b6a8d2', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: 0.7 }, front)
  for (const [x, y] of [[40, 190], [150, 140], [250, 100], [290, 190], [160, 220]]) svg('path', { d: 'M 0 -10 L 3 -3 L 10 0 L 3 3 L 0 10 L -3 3 L -10 0 L -3 -3 Z', fill: '#8fb7ff', transform: `translate(${x} ${y})` }, front)
  // Le bras et la main de la mère, par-dessus le lange.
  const bras = svg('g', {}, actor)
  vol(bras, 'M 760 1130 C 850 1230 830 1400 700 1440 C 600 1470 480 1470 420 1440 L 416 1370 C 520 1380 620 1360 660 1310 C 690 1260 690 1200 680 1150 Z', '#d2567e', { rim: '#9db8ff', rimW: 22, sh: 0.45 })
  vol(bras, 'M 430 1366 C 380 1352 330 1350 300 1372 C 286 1392 300 1410 330 1414 C 310 1430 330 1448 360 1444 C 390 1456 420 1448 434 1444 Z', '#d99f78', { sh: 0.25 })
  const dust = motes(g, { seed: 9, n: 26, y: 300, h: 1200, color: '#cfdcff', a: 0.5 })
  const warm = svg('rect', { x: -400, y: -400, width: 1900, height: 2800, fill: '#ff8a3a', opacity: 0.05 }, g)
  return {
    g,
    update(t) {
      st.forEach((f) => f(t))
      dust(t)
      gl.setAttribute('opacity', (0.92 + 0.05 * Math.sin(t * 7) + 0.03 * Math.sin(t * 17)).toFixed(3))
      arms.forEach(({ g: a, l, k }) => {
        const an = t * 0.5 + (k * Math.PI) / 2
        const x = Math.cos(an) * 150
        const y = 60 + Math.sin(an) * 22
        a.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(Math.sin(t * 1.4 + k) * 5).toFixed(1)}) scale(${(0.9 + 0.12 * Math.sin(an)).toFixed(2)})`)
        l.setAttribute('d', `M 0 40 L ${x.toFixed(1)} ${y.toFixed(1)}`)
      })
      waves.forEach((e, k) => {
        const u = (t * 1.1 + k / 3) % 1
        const q = 40 + u * 90
        e.setAttribute('d', `M ${74 + q * 0.35} ${-q * 0.8} Q ${74 + q} 0 ${74 + q * 0.35} ${q * 0.8}`)
        e.setAttribute('opacity', (0.9 * Math.sin(Math.PI * u)).toFixed(2))
      })
      clock.textContent = `00:${String(42 + Math.floor(t)).padStart(2, '0')}`
      // Respiration courte, irrégulière, de l'enfant.
      const br = Math.sin(t * 9) * 0.6 + Math.sin(t * 5.3) * 0.4
      bebe.setAttribute('transform', `translate(${(360 + br * 1.5).toFixed(1)} ${(1226 - br * 3).toFixed(1)}) rotate(-9)`)
      front.setAttribute('transform', `scale(1 ${(1 + br * 0.018).toFixed(4)})`)
      b.update(t, { scale: 1.02, tilt: -6 + br * 2, mouthO: 0.45 + 0.25 * br, blue: 0.13 + 0.05 * Math.sin(t * 2) })
      mere.update(t, { x: 540, y: 960, scale: 1.24, brows: 'sad', look: [-0.6, 0.95], lids: 0.12, turn: -0.35, tilt: -7 + Math.sin(t * 1.3) * 1.2, nod: 0.5, mouth: 0.16 + 0.12 * Math.sin(t * 6), seed: 2.2, tearT: t > 1.1 ? t - 1.1 : -1, breathe: 2.2 })
    },
  }
}

// ================================================== 2 · la salle des urgences

export function control(p) {
  const g = svg('g', {}, p)
  const far = svg('g', {}, g)
  box(far, -400, 200, 1900, 2200, lg([[0, '#0c1c3a'], [1, '#050a18']]))
  // Le mur d'images : la carte de la ville.
  const m = G(far, 540, 1090)
  glow(m, 0, 0, 760, '#1fa8d8', 0.5, 460)
  box(m, -500, -230, 1000, 420, '#06142a', 22, { stroke: '#2f7fb0', 'stroke-width': 7 })
  const mc = clip([['rect', { x: -494, y: -224, width: 988, height: 408, rx: 18 }]])
  const mg = svg('g', { 'clip-path': mc.url }, m)
  streets(mg, 31, 1000, 420, '#17456a')
  const dots = [[-380, -120], [-300, 60], [330, -140], [420, 40], [-160, -170], [260, 90]].map(([x, y], i) => ({ i, c: svg('circle', { cx: x, cy: y, r: 9, fill: i % 2 ? '#ffb84a' : '#5fe0ff' }, mg), h: glow(mg, x, y, 60, i % 2 ? '#ffb84a' : '#5fe0ff', 0.9) }))
  // Collègues au loin, pris dans la lumière des écrans.
  for (const [x, s] of [[120, 0.36], [960, 0.36]]) {
    const c = G(far, x, 1330, s)
    vol(c, 'M -200 300 C -200 90 -120 40 0 40 C 120 40 200 90 200 300 Z', '#122448', { rim: '#4fd0ff', rimW: 22 })
    vol(c, 'M 0 -200 C 90 -200 96 20 0 30 C -96 20 -90 -200 0 -200 Z', '#1b2f58', { rim: '#4fd0ff', rimW: 22 })
  }
  const actor = svg('g', {}, g)
  const sol = makePerson(actor, { ...SOLENE, headset: true, rim: '#59d8ff' })
  // Ses écrans, au premier plan, vus de dos, dont la lueur l'éclaire.
  const fr = svg('g', {}, g)
  const lum = glow(fr, 540, 1560, 760, '#38b8ff', 0.55, 430)
  for (const [x, r] of [[90, 7], [990, -7]]) {
    const s = G(fr, x, 1610, 1, r)
    vol(s, 'M -250 -170 H 250 Q 270 -170 270 -150 V 160 Q 270 180 250 180 H -250 Q -270 180 -270 160 V -150 Q -270 -170 -250 -170 Z', '#101830', { rim: '#59d8ff', rimW: 12, sh: 0.5 })
    box(s, -40, 180, 80, 200, '#0b1122')
  }
  const alert = glow(g, 540, 1100, 1100, '#ff2a3a', 0.55)
  return {
    g, sol,
    update(t, { mouth = 0, wide = 0, red = 0, nod = 0 } = {}) {
      dots.forEach(({ h, i }) => h.setAttribute('opacity', (0.5 + 0.5 * Math.sin(t * 4 + i * 1.7)).toFixed(2)))
      lum.setAttribute('opacity', (0.9 + 0.1 * Math.sin(t * 11)).toFixed(3))
      alert.setAttribute('opacity', (red * (0.6 + 0.4 * Math.sin(t * 8))).toFixed(3))
      sol.update(t, { x: 540, y: 1318, scale: 1.02, brows: 'worried', look: [-0.35, 0.25], turn: -0.12 + 0.08 * Math.sin(t * 0.9), tilt: 2 + Math.sin(t * 0.9) * 1.6, nod: 0.12 + nod, mouth, wide, seed: 1.2, breathe: 1.5 })
    },
  }
}

/** Un plan de rues, tracé une fois. */
function streets(p, seed, w, h, color) {
  const r = rng(seed)
  let d = ''
  let blocks = ''
  for (let x = -w / 2; x < w / 2; x += 62 + r() * 46) d += `M ${x.toFixed(0)} ${-h / 2} l ${(r() * 50 - 25).toFixed(0)} ${h} `
  for (let y = -h / 2; y < h / 2; y += 48 + r() * 36) d += `M ${-w / 2} ${y.toFixed(0)} l ${w} ${(r() * 40 - 20).toFixed(0)} `
  for (let i = 0; i < 40; i++) blocks += `M ${(-w / 2 + r() * w).toFixed(0)} ${(-h / 2 + r() * h).toFixed(0)} h ${(20 + r() * 46).toFixed(0)} v ${(14 + r() * 30).toFixed(0)} h ${(-20 - r() * 30).toFixed(0)} Z `
  svg('path', { d: blocks, fill: color, opacity: 0.45 }, p)
  svg('path', { d, fill: 'none', stroke: color, 'stroke-width': 7 }, p)
  svg('path', { d: `M ${-w / 2} ${h * 0.2} C ${-w * 0.2} ${-h * 0.1} ${w * 0.1} ${h * 0.5} ${w / 2} ${h * 0.05}`, fill: 'none', stroke: shade(color, 0.12), 'stroke-width': 34, opacity: 0.8 }, p)
}

// ================================================= 3 · l'écran et le clavier

export function terminal(p) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, lg([[0, '#081226'], [1, '#03060f']]))
  const amb = glow(g, 540, 800, 1000, '#1f8fd0', 0.6)
  const ambR = glow(g, 540, 800, 1050, '#ff2438', 0.8)
  // L'écran.
  const s = G(g, 540, 800)
  vol(s, 'M -496 -440 H 496 Q 526 -440 526 -410 V 410 Q 526 440 496 440 H -496 Q -526 440 -526 410 V -410 Q -526 -440 -496 -440 Z', '#1a2238', { rim: '#8fe4ff', rimW: 10, sh: 0.5 })
  box(s, -496, -410, 992, 800, lg([[0, '#0a2038'], [1, '#071425']]), 12)
  const sc = clip([['rect', { x: -496, y: -410, width: 992, height: 800, rx: 12 }]])
  const c = svg('g', { 'clip-path': sc.url }, s)
  box(c, -496, -410, 992, 84, '#0f3a5e')
  txt(c, 'APPEL D’URGENCE', { x: -262, y: -354, 'font-size': 42, fill: '#dff6ff' })
  const hh = mono(c, '03:12:41', { x: 350, y: -354, 'font-size': 38, fill: '#8ff0ff' })
  const row = (y, k, v, col = '#fff', px = 46) => {
    txt(c, k, { x: -450, y, 'font-size': 28, fill: '#7fb6d8', 'text-anchor': 'start' })
    txt(c, v, { x: -450, y: y + 54, 'font-size': px, fill: col, 'text-anchor': 'start' })
  }
  row(-270, 'PATIENT', 'BÉBÉ · 3 MOIS')
  row(-150, 'SIGNE', 'RESPIRE MAL')
  const am = G(c, 250, -190)
  box(am, -200, -92, 400, 196, '#0d2c48', 18, { stroke: '#ffb84a', 'stroke-width': 5 })
  txt(am, 'AMBULANCE', { y: -40, 'font-size': 32, fill: '#ffcf7a' })
  txt(am, '40 MIN', { y: 58, 'font-size': 92, fill: '#ffb84a' })
  txt(c, 'MOTIF DE L’APPEL', { x: 0, y: 6, 'font-size': 32, fill: '#7fb6d8' })
  const field = box(c, -456, 34, 912, 190, '#03101f', 20, { stroke: '#5fe0ff', 'stroke-width': 8 })
  const fr = box(c, -456, 34, 912, 190, lg([[0, '#8f1020'], [1, '#d6202f']]), 20, { stroke: '#ffb3b3', 'stroke-width': 8, opacity: 0 })
  const word = txt(c, '', { x: 0, y: 172, 'font-size': 138, fill: '#fff', 'letter-spacing': 10 })
  const caret = box(c, 0, 62, 10, 134, '#8ff0ff', 3)
  const go = G(c, 0, 310)
  box(go, -456, -54, 912, 116, lg([[0, '#ff4d57'], [1, '#b3142a']]), 20)
  txt(go, 'DÉPART DU CAMION', { y: 26, 'font-size': 62, fill: '#fff' })
  const scan = box(c, -496, 0, 992, 90, lg([[0, '#fff', 0], [0.5, '#fff', 0.07], [1, '#fff', 0]]))
  svg('path', { d: 'M -496 -410 H -60 L -420 390 H -496 Z', fill: '#fff', opacity: 0.035 }, c)
  // Le clavier rétroéclairé et les mains.
  const kb = G(g, 540, 1500)
  vol(kb, 'M -440 -96 H 440 L 540 330 H -540 Z', '#141b30', { rim: '#5fe0ff', rimW: 10, sh: 0.4 })
  const keys = []
  for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) {
    const k = 1 + j * 0.075
    const w = 74 * k
    const kg = G(kb, (-370 + i * 74) * k + (j % 2) * 10, -58 + j * 82 * k)
    box(kg, -w / 2 + 5, -30, w - 10, 64, '#0a0f1e', 12)
    const face = box(kg, -w / 2 + 5, -36, w - 10, 60, lg([[0, '#33406a'], [1, '#1c2442']]), 12)
    const li = box(kg, -w / 2 + 5, -36, w - 10, 60, '#7ff0ff', 12, { opacity: 0 })
    txt(kg, 'AZERTYUIOP^QSDFGHJKLM*WXCVBN,;:!=1234567890+'[j * 11 + i] ?? '', { y: 6, 'font-size': 26, fill: '#a5d8ff', opacity: 0.85 })
    keys.push({ kg, face, li })
  }
  const LET = { I: 7, N: 27, C: 24, E: 2, D: 13 }
  return {
    g, letters: 'INCENDIE',
    update(t, { T0, T1, red, sent }) {
      const W = 'INCENDIE'
      const n = Math.floor(clamp((t - T0) / (T1 - T0)) * W.length + (t > T0 ? 0.999 : 0))
      const k = Math.min(W.length, n)
      word.textContent = W.slice(0, k)
      const width = k ? word.getBBox().width : 0
      caret.setAttribute('x', width / 2 + 8)
      caret.setAttribute('opacity', red > 0.5 ? 0 : t % 0.5 < 0.3 ? 1 : 0.15)
      fr.setAttribute('opacity', red)
      field.setAttribute('opacity', 1)
      amb.setAttribute('opacity', 1 - red)
      ambR.setAttribute('opacity', red * (0.75 + 0.25 * Math.sin(t * 9)))
      const q = ease.back(2)(clamp(sent))
      go.setAttribute('transform', `translate(0 310) scale(${Math.max(0.001, q).toFixed(3)})`)
      hh.textContent = `03:12:${String(41 + Math.floor(Math.max(0, t - T0 + 1))).padStart(2, '0')}`
      scan.setAttribute('y', (((t * 420) % 1100) - 500).toFixed(0))
      const cur = k > 0 && k <= W.length && t < T1 + 0.12 ? LET[W[k - 1]] : -1
      const ph = clamp(((t - T0) / (T1 - T0)) * W.length - (k - 1))
      keys.forEach((e, i) => e.li.setAttribute('opacity', i === cur ? (0.9 * (1 - ph)).toFixed(2) : 0))
    },
  }
}

// ======================================================== 4 · le camion

function truck(p) {
  const g = svg('g', {}, p)
  const RED = '#d8232e'
  soft(g, 0, 6, 480, 34, 0.8)
  // Caisse et cabine.
  vol(g, 'M -430 -40 V -262 Q -430 -282 -410 -282 H 130 V -40 Z', RED, { rim: '#ffb0a0', rimW: 8, sh: 0.35, hi: 0.25 })
  vol(g, 'M 142 -40 V -296 Q 142 -312 160 -312 H 330 Q 366 -312 384 -276 L 424 -176 Q 432 -156 432 -130 V -40 Z', RED, { rim: '#ffd0c0', rimW: 12, sh: 0.3, hi: 0.3 })
  box(g, -430, -132, 862, 32, lg([[0, '#fff'], [1, '#cfd6e6']]))
  for (let k = 0; k < 14; k++) svg('path', { d: `M ${-424 + k * 40} -100 l 20 -32 h 14 l -20 32 Z`, fill: '#ffd23f' }, g)
  for (const x of [-408, -286, -164, -42]) {
    box(g, x, -262, 108, 118, lg([[0, '#dfe6f2'], [1, '#7d8aa8']]), 6)
    for (let k = 1; k < 7; k++) box(g, x + 4, -262 + k * 17, 100, 3, '#6a7694')
    box(g, x + 40, -162, 28, 8, '#2a3350', 3)
  }
  svg('path', { d: 'M 262 -292 H 328 Q 350 -292 362 -268 L 396 -186 H 262 Z', fill: lg([[0, '#bfeaff'], [0.5, '#4f86b8'], [1, '#1c3358']], [0, 0, 1, 1]) }, g)
  svg('path', { d: 'M 290 -292 L 262 -240 V -292 Z M 350 -290 L 292 -186 H 326 L 364 -262 Z', fill: '#fff', opacity: 0.4 }, g)
  box(g, 164, -290, 82, 104, lg([[0, '#9fd6f5'], [1, '#22406a']]), 8)
  vol(G(g, 206, -222, 0.23), 'M 0 -90 C 70 -90 74 60 0 66 C -74 60 -70 -90 0 -90 Z', '#e9b994', {})
  svg('path', { d: 'M 182 -228 Q 206 -272 230 -228 Z', fill: '#ffd23f' }, g)
  box(g, 252, -170, 26, 8, '#fff', 3)
  txt(g, 'POMPIERS', { x: 336, y: -138, 'font-size': 27, fill: '#fff' })
  txt(g, '18', { x: 206, y: -140, 'font-size': 36, fill: '#fff' })
  // Échelle.
  const ec = G(g, -150, -306, 1, -3)
  for (const y of [0, 34]) box(ec, -290, y, 640, 9, lg([[0, '#f4f7ff'], [1, '#8d99b8']]), 4)
  for (let k = 0; k < 16; k++) box(ec, -280 + k * 41, 4, 8, 36, '#b9c4da')
  box(g, -440, -56, 884, 26, '#1b2136', 8)
  box(g, 404, -84, 36, 30, '#fff6c8', 8)
  // Roues.
  const wheels = [-300, -160, 296].map((x) => {
    svg('path', { d: `M ${x - 74} -40 A 74 74 0 0 1 ${x + 74} -40 Z`, fill: '#120f1c' }, g)
    const w = G(g, x, -46)
    svg('circle', { r: 58, fill: '#14141f' }, w)
    svg('circle', { r: 58, fill: 'none', stroke: '#30334a', 'stroke-width': 8 }, w)
    svg('circle', { r: 32, fill: lg([[0, '#f2f5ff'], [1, '#7a86a6']]) }, w)
    const s = svg('g', {}, w)
    for (let k = 0; k < 6; k++) svg('circle', { cx: 20 * Math.cos(k * 1.047), cy: 20 * Math.sin(k * 1.047), r: 5, fill: '#3a4260' }, s)
    svg('circle', { r: 9, fill: '#3a4260' }, w)
    return s
  })
  // Gyrophares.
  const bl = [170, 300, -400].map((x, i) => {
    box(g, x, i < 2 ? -340 : -308, 56, 28, lg([[0, '#a9d4ff'], [1, '#1f5cff']]), 10)
    const h = G(g, x + 28, i < 2 ? -326 : -294)
    glow(h, 0, 0, 300, '#3a7bff', 1)
    glow(h, 0, 0, 70, '#e6f0ff', 1)
    return h
  })
  return { g, wheels, bl }
}

export function street(p) {
  const g = svg('g', {}, p)
  box(g, -600, -400, 2300, 1700, lg([[0, '#070a24'], [0.55, '#1b1f57'], [1, '#573a7e']]))
  const st = stars(g, 21, 60, -200, -100, 1500, 700)
  glow(g, 220, 330, 230, '#cfe0ff', 0.55)
  svg('circle', { cx: 220, cy: 330, r: 58, fill: rg([[0, '#fff'], [1, '#d5ddff']], [0.35, 0.35, 0.7]) }, g)
  const L = [
    [0.12, { seed: 41, base: 1130, hMin: 260, hMax: 620, color: '#262a66', density: 0.2, win: 10 }],
    [0.3, { seed: 42, base: 1140, hMin: 180, hMax: 470, color: '#1c2152', density: 0.34, win: 14, wMin: 100, wMax: 190 }],
    [0.62, { seed: 43, base: 1150, hMin: 140, hMax: 330, color: '#12163c', density: 0.42, win: 20, wMin: 150, wMax: 260 }],
  ].map(([k, o]) => {
    const a = svg('g', {}, g)
    const one = svg('g', {}, a)
    city(one, { x0: 0, x1: 1700, ...o })
    const d = svg('g', { transform: 'translate(1800 0)' }, a)
    city(d, { x0: 0, x1: 1700, ...o })
    return { a, k }
  })
  // Chaussée mouillée.
  box(g, -600, 1140, 2300, 24, '#4a4f86')
  box(g, -600, 1162, 2300, 1300, lg([[0, '#23264e'], [0.3, '#141736'], [1, '#07091a']]))
  const rf = svg('g', { opacity: 0.3 }, g)
  const lamps = svg('g', {}, g)
  for (let k = 0; k < 8; k++) {
    const x = k * 520
    box(lamps, x - 6, 640, 12, 510, '#0b0e26')
    svg('path', { d: `M ${x} 646 q 10 -40 80 -36`, fill: 'none', stroke: '#0b0e26', 'stroke-width': 12 }, lamps)
    svg('path', { d: `M ${x + 84} 616 L ${x + 260} 1160 L ${x - 60} 1160 Z`, fill: lg([[0, '#ffd08a', 0.35], [1, '#ffd08a', 0]]), ...screen }, lamps)
    glow(lamps, x + 84, 616, 110, '#ffd08a', 1)
    svg('ellipse', { cx: x + 100, cy: 1190, rx: 170, ry: 22, fill: rg([[0, '#ffd08a', 0.55], [1, '#ffd08a', 0]]), ...screen }, lamps)
    svg('ellipse', { cx: x + 90, cy: 1360, rx: 34, ry: 190, fill: rg([[0, '#ffd08a', 0.35], [1, '#ffd08a', 0]]), ...screen }, lamps)
  }
  const refl = svg('g', { transform: 'translate(0 2476) scale(1 -1)', opacity: 0.32 }, g)
  const tr2 = truck(refl)
  box(g, -600, 1240, 2300, 760, lg([[0, '#0d1030', 0], [0.55, '#0a0c24', 0.9], [1, '#07091a', 1]]))
  const lines = svg('g', {}, g)
  for (let k = 0; k < 14; k++) box(lines, k * 300, 1330, 160, 14, '#e8ecff', 6, { opacity: 0.55 })
  const tr = truck(g)
  const beam = svg('path', { d: 'M 0 0 L 900 -110 L 900 120 Z', fill: lg([[0, '#fff3c0', 0.75], [1, '#fff3c0', 0]], [0, 0, 1, 0]), ...screen }, g)
  const sky = box(g, -600, -400, 2300, 2600, '#2f6bff', 0, { opacity: 0, ...screen })
  const rain = svg('path', { stroke: '#bcd0ff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.35, fill: 'none' }, g)
  const speed = svg('path', { stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.3, fill: 'none' }, g)
  const R = rng(77)
  const drops = Array.from({ length: 90 }, () => [R() * 1700 - 300, R() * 2000, 0.7 + R() * 0.6])
  const sp = Array.from({ length: 12 }, () => [R() * 1800, 760 + R() * 480, 120 + R() * 200])
  return {
    g,
    update(t, { x = 540 } = {}) {
      st.forEach((f) => f(t))
      const v = 1150 * t
      L.forEach(({ a, k }) => a.setAttribute('transform', `translate(${(-(v * k) % 1800) - 200} 0)`))
      lamps.setAttribute('transform', `translate(${(-v % 520) - 400} 0)`)
      lines.setAttribute('transform', `translate(${(-v * 1.25) % 300 - 300} 0)`)
      const by = Math.sin(t * 19) * 2.5 + Math.sin(t * 7) * 2
      const tx = x + Math.sin(t * 1.3) * 12
      tr.g.setAttribute('transform', `translate(${tx.toFixed(1)} ${(1238 + by).toFixed(1)}) rotate(${(Math.sin(t * 9) * 0.35).toFixed(2)})`)
      tr2.g.setAttribute('transform', `translate(${tx.toFixed(1)} ${(1238 - by).toFixed(1)})`)
      beam.setAttribute('transform', `translate(${(tx + 436).toFixed(1)} ${(1170 + by).toFixed(1)}) rotate(3)`)
      for (const T of [tr, tr2]) {
        T.wheels.forEach((w) => w.setAttribute('transform', `rotate(${(t * 1100) % 360})`))
        T.bl.forEach((b, i) => b.setAttribute('opacity', (Math.max(0, Math.sin(t * 17 + i * 2.1)) ** 1.5).toFixed(2)))
      }
      sky.setAttribute('opacity', (0.1 * Math.max(0, Math.sin(t * 17))).toFixed(3))
      rain.setAttribute('d', drops.map(([a, b, k]) => { const yy = (b + t * 2100 * k) % 2000; const xx = (((a - t * 700 * k) % 1700) + 1700) % 1700 - 300; return `M ${xx.toFixed(0)} ${yy.toFixed(0)} l -14 40` }).join(' '))
      speed.setAttribute('d', sp.map(([a, b, l]) => { const xx = (((a - t * 2600) % 1900) + 1900) % 1900 - 400; return `M ${xx.toFixed(0)} ${b.toFixed(0)} h ${l.toFixed(0)}` }).join(' '))
    },
  }
}

// ======================================================= 5 · rue des Lilas

export function fire(p) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, lg([[0, '#12081c'], [0.5, '#4a1626'], [1, '#a03a1c']]))
  glow(g, 540, 640, 980, '#ff6a1c', 0.55)
  const sm0 = smoke(g, { x: 420, y: 620, n: 10, w: 260, rise: 900, seed: 6, color: '#1c1018' })
  city(g, { seed: 61, x0: -160, x1: 240, base: 1240, hMin: 420, hMax: 640, color: '#2a1230', density: 0.16, win: 18, lit: ['#ffb765', '#ffd58a'] })
  city(g, { seed: 63, x0: 850, x1: 1300, base: 1240, hMin: 440, hMax: 700, color: '#2a1230', density: 0.16, win: 18, lit: ['#ffb765', '#ffd58a'] })
  // La maison : la boulangerie, deux étages.
  const h = G(g, 540, 1240)
  const roof = [flames(h, { x: -130, y: -840, w: 360, h: 420, n: 7, seed: 5 }), flames(h, { x: 140, y: -840, w: 340, h: 360, n: 7, seed: 8 }), flames(h, { x: 0, y: -840, w: 480, h: 250, n: 9, seed: 21, halo: false })]
  svg('path', { d: 'M -340 -800 L -270 -900 L -200 -872 L -120 -915 L -30 -866 L 60 -910 L 150 -870 L 230 -905 L 270 -890 L 340 -800 Z', fill: lg([[0, '#2c1a2c'], [1, '#4a2a34']]) }, h)
  box(h, -320, -800, 640, 800, lg([[0, '#a8705a'], [1, '#5c3440']]))
  box(h, 60, -800, 260, 800, lg([[0, '#1b0a1c', 0], [1, '#1b0a1c', 0.5]], [0, 0, 1, 0]))
  box(h, -336, -812, 672, 24, '#c99a78', 4)
  box(h, -330, -400, 660, 18, '#c99a78', 4)
  const wx = [-210, 0, 210]
  const fl = []
  const ins = []
  for (const y of [-730, -560]) for (const x of wx) {
    const w = G(h, x, y)
    box(w, -68, -14, 136, 150, '#e3b893', 5)
    box(w, -56, -2, 112, 126, lg([[0, '#ffdf7a'], [1, '#ff5a1a']]))
    ins.push(box(w, -56, -2, 112, 126, '#fff3b8', 0, { opacity: 0.4 }))
    box(w, -5, -2, 10, 126, '#5c2a2a')
    box(w, -56, 56, 112, 8, '#5c2a2a')
    svg('path', { d: `M -72 -14 C -66 -70 -60 -90 -30 -120 L 34 -110 C 66 -80 70 -50 72 -14 Z`, fill: rg([[0, '#12060c', 0.8], [1, '#12060c', 0]], [0.5, 1, 0.9]) }, w)
    fl.push(flames(h, { x, y: y + 118, w: 108, h: 250, n: 5, seed: x + y + 2000 }))
  }
  // La devanture.
  box(h, -320, -360, 640, 92, lg([[0, '#2f6f68'], [1, '#163c3e']]))
  txt(h, 'BOULANGERIE', { x: 0, y: -294, 'font-size': 62, fill: '#ffe2a6' })
  box(h, -290, -254, 360, 200, lg([[0, '#ffc46b'], [1, '#d8541e']]), 6)
  box(h, 100, -254, 190, 254, lg([[0, '#ffb04e'], [1, '#8f2f1a']]), 6)
  for (let k = 0; k < 8; k++) svg('path', { d: `M ${-330 + k * 82.5} -268 h 82.5 l 0 34 q -41 34 -82.5 0 Z`, fill: k % 2 ? '#fff1dc' : '#d8464a' }, h)
  for (const [x, y] of [[-230, -110], [-150, -110], [-70, -110], [0, -110], [-190, -160], [-100, -160]]) vol(G(h, x, y, 0.5), 'M -70 10 C -70 -40 70 -40 70 10 C 60 34 -60 34 -70 10 Z', '#c47a3a', { hi: 0.5 })
  const sm = smoke(g, { x: 560, y: 380, n: 9, w: 300, rise: 700, seed: 16, color: '#241420', a: 0.6 })
  // Le trottoir, les reflets du feu.
  box(g, -400, 1240, 1900, 30, '#7a4a4a')
  box(g, -400, 1268, 1900, 900, lg([[0, '#8a3a34'], [0.4, '#4a1c30'], [1, '#24102a']]))
  const rfl = [0, 1, 2, 3].map((k) => svg('ellipse', { cx: 300 + k * 160, cy: 1400, rx: 60, ry: 230, fill: rg([[0, '#ff7a28', 0.5], [1, '#ff7a28', 0]]), ...screen }, g))
  // La plaque de la rue.
  const pl = G(g, 236, 470, 1, -3)
  soft(pl, 6, 14, 230, 80, 0.6)
  box(pl, -196, -56, 392, 112, lg([[0, '#2456b8'], [1, '#15357c']]), 12, { stroke: '#e9f2ff', 'stroke-width': 7 })
  txt(pl, 'RUE DES LILAS', { y: 17, 'font-size': 46, fill: '#fff' })
  // Marc, sur le trottoir, à contre-jour.
  const marc = makePerson(g, { ...MARC, rim: '#ff9a3c' })
  const dark = glow(g, 540, 760, 900, '#ff7a28', 0.22)
  const sp = motes(g, { seed: 14, n: 70, x: 150, y: 100, w: 780, h: 1250, color: '#ffc46b', size: 5, up: 420, sway: 46, a: 1 })
  // Le chronomètre de l'attente.
  const cam = svg('g', {}, g)
  soft(cam, 8, 24, 150, 150, 0.7)
  box(cam, -20, -172, 40, 40, '#d8dff0', 8)
  svg('circle', { r: 140, fill: lg([[0, '#fff'], [1, '#cdd6ee']]), stroke: '#20264a', 'stroke-width': 14 }, cam)
  const arc = svg('path', { fill: '#ff4d57', opacity: 0.9 }, cam)
  svg('circle', { r: 92, fill: '#fff' }, cam)
  const nb = txt(cam, '0', { y: 26, 'font-size': 104, fill: '#20264a' })
  txt(cam, 'MIN', { y: 64, 'font-size': 34, fill: '#d8263c' })
  return {
    g, cam,
    update(t, { marcX = 800, alone = 1, wait = 0, waitIn = 0 } = {}) {
      cam.setAttribute('transform', `translate(880 640) scale(${Math.max(0.001, waitIn).toFixed(3)}) rotate(${(waitIn > 0.9 ? 2 * Math.sin(t * 22) * (wait < 1 ? 1 : 0) : 0).toFixed(2)})`)
      const wa = Math.max(0.001, wait) * (19 / 20) * Math.PI * 2
      arc.setAttribute('d', `M 0 0 L 0 -124 A 124 124 0 ${wa > Math.PI ? 1 : 0} 1 ${(124 * Math.sin(wa)).toFixed(1)} ${(-124 * Math.cos(wa)).toFixed(1)} Z`)
      nb.textContent = String(Math.round(19 * wait))
      sm0(t)
      sm(t)
      sp(t)
      fl.forEach((f, i) => f.update(t + i * 0.7, 0.85 + 0.15 * Math.sin(t * 3 + i)))
      roof.forEach((f, i) => f.update(t + i * 1.9, 1))
      ins.forEach((e, i) => e.setAttribute('opacity', (0.25 + 0.3 * Math.abs(Math.sin(t * 9 + i * 1.7))).toFixed(2)))
      rfl.forEach((e, i) => e.setAttribute('opacity', (0.7 + 0.3 * Math.sin(t * 8 + i * 2)).toFixed(2)))
      dark.setAttribute('opacity', (0.8 + 0.2 * Math.sin(t * 12)).toFixed(2))
      marc.root.setAttribute('opacity', alone)
      marc.update(t, { x: marcX, y: 1250, scale: 0.74, brows: 'sad', look: [-0.8, -0.3], turn: -0.5, mouth: 0.35 + 0.2 * Math.sin(t * 5), armL: [0.25, 2.5], armR: [0.25, 2.6], handL: 'open', handR: 'open', seed: 0.4, breathe: 2.4 })
    },
  }
}

// ======================================================= 6 · l'anniversaire

export function birthday(p) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, lg([[0, '#ffcf9e'], [0.5, '#f79a78'], [1, '#c95d68']]))
  const r = rng(33)
  const bok = Array.from({ length: 26 }, () => {
    const q = 30 + r() * 90
    return { e: svg('circle', { cx: r() * 1080, cy: 150 + r() * 1000, r: q, fill: rg([[0, '#fff1c8', 0.5], [0.8, '#fff1c8', 0.28], [1, '#fff1c8', 0]]), ...screen }, g), f: r() * 9 }
  })
  // Guirlande de fanions.
  for (const [y, sag, o] of [[250, 110, 0], [360, 130, 3]]) {
    svg('path', { d: `M -60 ${y} Q 540 ${y + sag * 2} 1140 ${y}`, fill: 'none', stroke: '#fff4e0', 'stroke-width': 6 }, g)
    for (let k = 0; k < 11; k++) {
      const u = (k + 0.5) / 11
      const x = -60 + 1200 * u
      const yy = y + sag * 4 * u * (1 - u)
      vol(G(g, x, yy, 1, (u - 0.5) * -16), 'M -42 0 H 42 L 0 88 Z', ['#ff5d7a', '#ffd23f', '#4fc4c0', '#8a7cf0'][(k + o) % 4], { sh: 0.3, hi: 0.3 })
    }
  }
  // Ballons.
  const bal = [[130, 760, '#ff5d7a'], [230, 620, '#4fc4c0'], [900, 640, '#ffd23f'], [980, 820, '#8a7cf0']].map(([x, y, c], i) => {
    const b = svg('g', {}, g)
    svg('path', { d: 'M 0 92 C 30 200 -30 300 10 460', fill: 'none', stroke: '#fff4e0', 'stroke-width': 4, opacity: 0.8 }, b)
    vol(b, 'M 0 -100 C 84 -100 96 20 0 90 C -96 20 -84 -100 0 -100 Z', c, { rim: '#fff', rimA: 0.7, rimW: 10, sh: 0.35, hi: 0.5 })
    svg('ellipse', { cx: -32, cy: -48, rx: 14, ry: 26, fill: '#fff', opacity: 0.7, transform: 'rotate(24 -32 -48)' }, b)
    return { b, x, y, i }
  })
  const mere = makePerson(g, { ...MERE, robe: '#3f9c94', rim: '#ffe2a6' })
  const baby = makeBaby(g, { happy: true, hat: true, rim: '#fff0c0' })
  // La table, le gâteau.
  box(g, -400, 1330, 1900, 900, lg([[0, '#fff4e6'], [1, '#e2a99a']]))
  for (let k = 0; k < 12; k++) svg('path', { d: `M ${-60 + k * 110} 1330 h 110 l 0 24 q -55 44 -110 0 Z`, fill: k % 2 ? '#ffffff' : '#ffd9cf' }, g)
  const ck = G(g, 640, 1336)
  soft(ck, 0, 14, 340, 40, 0.4, '#5a1a2a')
  svg('ellipse', { cy: 4, rx: 270, ry: 34, fill: lg([[0, '#ffffff'], [1, '#c9b8c8']]) }, ck)
  vol(ck, 'M -206 -120 V -8 Q 0 34 206 -8 V -120 Z', '#fbe0d0', { rim: '#fff', rimW: 10, sh: 0.3 })
  svg('path', { d: 'M -206 -74 Q 0 -38 206 -74 V -50 Q 0 -14 -206 -50 Z', fill: '#ff8fa0' }, ck)
  svg('ellipse', { cy: -120, rx: 206, ry: 36, fill: '#ff9fb0' }, ck)
  let drip = 'M -206 -120 '
  for (let k = 0; k < 9; k++) drip += `q 23 ${50 + (k % 3) * 20} 45.8 0 `
  svg('path', { d: `${drip} Q 0 -84 -206 -120 Z`, fill: '#ff9fb0' }, ck)
  for (let k = 0; k < 9; k++) svg('circle', { cx: -168 + k * 42, cy: -112 + 14 * Math.cos((k - 4) / 3), r: 13, fill: k % 2 ? '#fff' : '#e5344e' }, ck)
  // La bougie : le chiffre un.
  vol(ck, 'M -20 -240 L 14 -262 H 26 V -126 H -8 V -222 L -20 -214 Z', '#4fc4c0', { hi: 0.5, sh: 0.3 })
  svg('path', { d: 'M 14 -262 V -280', stroke: '#4a2a2a', 'stroke-width': 6, 'stroke-linecap': 'round' }, ck)
  const fg = G(ck, 14, -276)
  const halo = glow(fg, 0, -24, 330, '#ffd27a', 0.85)
  const fo = svg('path', { fill: '#ff9a2e' }, fg)
  const fi = svg('path', { fill: '#fff6c4' }, fg)
  const puff = [0, 1, 2, 3, 4].map(() => svg('circle', { fill: rg([[0, '#fff', 0.75], [1, '#fff', 0]]) }, ck))
  const air = svg('path', { fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round' }, g)
  const conf = Array.from({ length: 70 }, (_, i) => ({ e: svg('rect', { width: 16, height: 24, rx: 4, fill: ['#ff5d7a', '#ffd23f', '#4fc4c0', '#8a7cf0', '#fff'][i % 5] }, g), x: r() * 1080, v: 0.7 + r(), f: r() * 9 }))
  const dim = box(g, -400, -400, 1900, 2800, '#5a1a3a', 0, { opacity: 0 })
  return {
    g,
    update(t, { blow }) {
      const u = t - blow
      const off = clamp(u / 0.18)
      bok.forEach(({ e, f }) => e.setAttribute('opacity', (0.6 + 0.4 * Math.sin(t * 1.4 + f)).toFixed(2)))
      bal.forEach(({ b, x, y, i }) => b.setAttribute('transform', `translate(${(x + Math.sin(t * 0.9 + i) * 10).toFixed(1)} ${(y + Math.sin(t * 1.2 + i * 2) * 16).toFixed(1)}) rotate(${(Math.sin(t + i) * 4).toFixed(1)})`))
      const inh = u < 0 ? clamp((u + 0.9) / 0.5) : 0
      const blowing = u > -0.35 && u < 0.4
      const joy = u > 0.4 ? 1 : 0
      mere.update(t, { x: 700, y: 860, scale: 0.95, brows: 'happy', smile: 1.5, squint: 0.3, look: [-0.6, 0.8], turn: -0.35, tilt: -6 + 2 * Math.sin(t * 3), nod: 0.35, mouth: joy ? 0.7 : 0, seed: 0.7 })
      baby.update(t, { x: 380, y: 1080 - joy * Math.abs(Math.sin(t * 9)) * 12, scale: 1.36, open: blowing ? 0 : 1, round: joy ? 0 : 1, smile: joy, mouthO: joy ? 0.9 : blowing ? 0.35 : 0.2 + 0.3 * inh, tilt: blowing ? 5 : Math.sin(t * 2.4) * 4 })
      const fk = 1 - off
      const lean = blowing ? 24 * clamp((u + 0.35) / 0.3) : Math.sin(t * 8) * 4
      const fh = 62 * fk * (1 + 0.08 * Math.sin(t * 21))
      const tear = (k) => `M ${-15 * k * fk} 0 C ${-24 * k * fk} ${-fh * 0.4 * k} ${lean * 0.4 - 6 * k} ${-fh * 0.6 * k} ${lean} ${-fh * k} C ${lean * 0.4 + 10 * k} ${-fh * 0.6 * k} ${24 * k * fk} ${-fh * 0.4 * k} ${15 * k * fk} 0 Q 0 ${8 * k * fk} ${-15 * k * fk} 0 Z`
      fo.setAttribute('d', tear(1))
      fi.setAttribute('d', tear(0.55))
      halo.setAttribute('opacity', (fk * (0.7 + 0.12 * Math.sin(t * 15))).toFixed(2))
      puff.forEach((e, k) => {
        const q = clamp((u - k * 0.07) / 1.1)
        e.setAttribute('cx', (14 + Math.sin(q * 6 + k) * 18).toFixed(1))
        e.setAttribute('cy', (-290 - q * 190).toFixed(1))
        e.setAttribute('r', (12 + q * 44).toFixed(1))
        e.setAttribute('opacity', u > 0 ? (0.8 * (1 - q)).toFixed(2) : 0)
      })
      const a = blowing ? Math.sin(Math.PI * clamp((u + 0.35) / 0.7)) : 0
      air.setAttribute('opacity', (a * 0.9).toFixed(2))
      air.setAttribute('d', 'M 470 1140 q 60 -30 130 -60 M 480 1165 q 70 -20 128 -64 M 474 1115 q 50 -26 104 -44')
      conf.forEach(({ e, x, v, f }) => {
        const y = -100 + u * 640 * v
        e.setAttribute('opacity', u > 0 ? 1 : 0)
        e.setAttribute('transform', `translate(${(x + Math.sin(t * 3 + f) * 40).toFixed(1)} ${y.toFixed(1)}) rotate(${(t * 260 * v + f * 40).toFixed(0)}) scale(1 ${Math.cos(t * 7 + f).toFixed(2)})`)
      })
      dim.setAttribute('opacity', (0.08 * (1 - off)).toFixed(2))
    },
  }
}

// ================================================= 7 · les petites scènes

/** 05 · la carte : le camion à 4 minutes, l'ambulance à 40. */
export function mapScene(p) {
  const g = svg('g', {}, p)
  box(g, -520, -320, 1040, 640, lg([[0, '#0c2348'], [1, '#081430']], [0, 0, 1, 1]))
  streets(g, 17, 1040, 640, '#1f4478')
  const path = (d, c) => {
    svg('path', { d, fill: 'none', stroke: '#050c20', 'stroke-width': 30, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.6 }, g)
    const b = svg('path', { d, fill: 'none', stroke: c, 'stroke-width': 26, opacity: 0.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g)
    const e = svg('path', { d, fill: 'none', stroke: c, 'stroke-width': 16, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g)
    const n = e.getTotalLength ? e.getTotalLength() : 600
    e.setAttribute('stroke-dasharray', `${n} ${n}`)
    return { e, n, b }
  }
  const A = path('M -290 130 L -200 130 L -200 20 L -80 20', '#ff4d57')
  const B = path('M 420 -190 L 420 -60 L 300 -60 L 300 130 L 160 130 L 160 20 L -20 20', '#6fc3ff')
  // La maison du bébé.
  const h = G(g, -50, 14)
  const ring = svg('circle', { r: 60, fill: 'none', stroke: '#ffd66b', 'stroke-width': 7 }, h)
  glow(h, 0, 0, 150, '#ffd66b', 0.7)
  vol(h, 'M -52 0 L 0 -52 L 52 0 V 54 H -52 Z', '#ffd66b', { hi: 0.4 })
  box(h, -13, 12, 26, 42, '#7a4a1e', 4)
  const icon = (label, col) => {
    const i = svg('g', {}, g)
    glow(i, 0, 0, 100, col, 0.9)
    svg('circle', { r: 36, fill: '#fff' }, i)
    svg('circle', { r: 31, fill: col }, i)
    txt(i, label, { y: 11, 'font-size': 30, fill: '#fff' })
    return i
  }
  const ia = icon('18', '#e5344e')
  const ib = icon('+', '#2f7fe0')
  const chip = (x, y, a, b, c) => {
    const k = G(g, x, y)
    const q = svg('g', {}, k)
    soft(q, 0, 16, 190, 90, 0.6)
    box(q, -150, -74, 300, 148, '#fff', 22)
    box(q, -150, -74, 300, 46, c, 20)
    txt(q, a, { y: -41, 'font-size': 28, fill: '#fff' })
    txt(q, b, { y: 50, 'font-size': 76, fill: c })
    return q
  }
  const c1 = chip(-290, -120, 'CAMION', '4 MIN', '#d8232e')
  const c2 = chip(215, -132, 'AMBULANCE', '40 MIN', '#2566c4')
  return {
    g,
    update(t, { t0, a, b }) {
      const u = ease.io2(clamp((t - a + 0.2) / 0.9))
      const v = clamp((t - t0) / 40) + 0.05
      for (const [P, k, i] of [[A, u, ia], [B, v, ib]]) {
        P.e.setAttribute('stroke-dashoffset', (P.n * (1 - k)).toFixed(1))
        const q = P.e.getPointAtLength(P.n * k)
        i.setAttribute('transform', `translate(${q.x.toFixed(1)} ${(q.y + Math.sin(t * 9) * 2).toFixed(1)})`)
      }
      const s = (x) => Math.max(0.001, ease.back(2.4)(clamp((t - x + 0.1) / 0.3)))
      c1.setAttribute('transform', `scale(${s(a).toFixed(3)})`)
      c2.setAttribute('transform', `scale(${s(b).toFixed(3)})`)
      const w = (t * 1.3) % 1
      ring.setAttribute('r', 50 + w * 70)
      ring.setAttribute('opacity', 1 - w)
    },
  }
}

/** 07 · l'enregistrement : la même phrase, trois fois. */
export function recording(p) {
  const g = svg('g', {}, p)
  box(g, -520, -320, 1040, 640, lg([[0, '#1d1740'], [1, '#0c0a22']]))
  glow(g, 0, -120, 520, '#7a6cff', 0.5, 240)
  svg('circle', { cx: -390, cy: -200, r: 15, fill: '#ff4d57' }, g)
  txt(g, 'ENREGISTREMENT', { x: -205, y: -188, 'font-size': 34, fill: '#fff' })
  const cl = mono(g, '03:12:09', { x: 340, y: -188, 'font-size': 34, fill: '#b9b2ff' })
  const bars = Array.from({ length: 48 }, (_, i) => box(g, -418 + i * 17.6, -100, 10, 40, lg([[0, '#ff9fc0'], [1, '#7a8cff']]), 5))
  const L = [0, 1, 2].map((k) => {
    const q = G(g, 0, 40 + k * 82)
    const i = svg('g', {}, q)
    box(i, -400, -36, 800, 70, k === 2 ? '#5f73ff' : '#ffffff', 34, { opacity: k === 2 ? 1 : 0.14 + k * 0.1 })
    svg('circle', { cx: -362, cy: -1, r: 25, fill: k === 2 ? '#fff' : '#7a8cff' }, i)
    txt(i, String(k + 1), { x: -362, y: 11, 'font-size': 32, fill: k === 2 ? '#3a44c0' : '#fff' })
    txt(i, '« SES LÈVRES SONT BLEUES »', { x: 28, y: 14, 'font-size': 41, fill: '#fff' })
    return i
  })
  return {
    g,
    update(t, { times }) {
      bars.forEach((b, i) => {
        const a = 14 + 74 * Math.abs(Math.sin(i * 0.9 + t * 7) * Math.sin(i * 0.37 - t * 3.1)) * (0.6 + 0.4 * Math.sin(i * 0.2 + t))
        b.setAttribute('y', (-86 - a / 2).toFixed(1))
        b.setAttribute('height', a.toFixed(1))
      })
      cl.textContent = `03:12:${String(9 + Math.floor((t % 60) * 2) % 50).padStart(2, '0')}`
      L.forEach((i, k) => i.setAttribute('transform', `scale(${Math.max(0.001, ease.back(2)(clamp((t - times[k]) / 0.25))).toFixed(3)})`))
    },
  }
}

/** 08 · les deux mains bandées, devant le four éteint. */
export function hands(p) {
  const g = svg('g', {}, p)
  box(g, -520, -320, 1040, 640, lg([[0, '#5a4038'], [1, '#241722']]))
  for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) box(g, -520 + i * 124 + (j % 2) * 62, -320 + j * 58, 118, 52, j % 2 ? '#6b4a3e' : '#74523f', 6, { opacity: 0.55 })
  // Le four, froid.
  svg('path', { d: 'M -230 60 V -80 A 230 190 0 0 1 230 -80 V 60 Z', fill: '#2a1a1c', stroke: '#8a6450', 'stroke-width': 26 }, g)
  svg('path', { d: 'M -180 50 V -70 A 180 146 0 0 1 180 -70 V 50 Z', fill: rg([[0, '#120a10'], [1, '#2a1820']]) }, g)
  const sm = smoke(g, { x: 0, y: 30, n: 5, w: 160, rise: 190, seed: 4, color: '#8a7a86', a: 0.25 })
  const f = G(g, 330, -190)
  const sign = svg('g', {}, f)
  svg('path', { d: 'M -70 -60 L 0 -110 L 70 -60', fill: 'none', stroke: '#d8c0a0', 'stroke-width': 6 }, sign)
  box(sign, -110, -62, 220, 96, lg([[0, '#fff4dc'], [1, '#d8bc90']]), 12)
  txt(sign, 'FERMÉ', { y: 6, 'font-size': 56, fill: '#b3232b' })
  box(g, -520, 130, 1040, 220, lg([[0, '#b88458'], [1, '#5a3826']]))
  svg('ellipse', { cx: 0, cy: 190, rx: 420, ry: 44, fill: '#fff4e0', opacity: 0.25 }, g)
  glow(g, 0, -20, 480, '#ffd9a0', 0.35, 300)
  const H = [-1, 1].map((s) => {
    const h = svg('g', {}, g)
    vol(h, `M ${s * -62} 330 L ${s * -50} 90 L ${s * 54} 90 L ${s * 70} 330 Z`, '#eab48c', { sh: 0.35 })
    // Une moufle de bandage, avec ses tours de gaze.
    const d = `M ${s * -66} 170 C ${s * -84} 60 ${s * -92} -60 ${s * -54} -130 C ${s * -30} -168 ${s * 36} -168 ${s * 58} -126 C ${s * 76} -80 ${s * 76} -40 ${s * 72} -10 C ${s * 104} -44 ${s * 142} -40 ${s * 138} -4 C ${s * 130} 40 ${s * 96} 70 ${s * 74} 92 L ${s * 66} 170 Z`
    vol(h, d, '#f7f1e6', { rim: '#ffd9a0', rimW: 12, sh: 0.4 })
    const c = clip([['path', { d }]])
    const w = svg('g', { 'clip-path': c.url }, h)
    for (let k = 0; k < 9; k++) svg('path', { d: `M -120 ${-130 + k * 36 + (k % 2) * 12} Q 0 ${-100 + k * 36} 150 ${-140 + k * 36 + (k % 2) * 26}`, fill: 'none', stroke: '#b8a898', 'stroke-width': 5, opacity: 0.75 }, w)
    svg('ellipse', { cx: s * -8, cy: -70, rx: 40, ry: 30, fill: rg([[0, '#d8464a', 0.55], [1, '#d8464a', 0]]) }, w)
    return h
  })
  return {
    g,
    update(t, { t0 }) {
      sm(t)
      sign.setAttribute('transform', `rotate(${(Math.sin(t * 2) * 5).toFixed(1)} 0 -110)`)
      const u = ease.out3(clamp((t - t0 + 0.15) / 0.5))
      H.forEach((h, i) => h.setAttribute('transform', `translate(${(i ? 1 : -1) * 175} ${(lerp(420, 60, u) + Math.sin(t * 2 + i) * 6).toFixed(1)}) rotate(${((i ? 1 : -1) * (8 + Math.sin(t * 13) * 0.9)).toFixed(1)})`))
    },
  }
}

/** 09 · le logiciel qui a tranché. */
export function software(p) {
  const g = svg('g', {}, p)
  box(g, -520, -320, 1040, 640, lg([[0, '#0a2a33'], [1, '#04121c']]))
  const R = rng(3)
  const rain = Array.from({ length: 20 }, (_, i) => {
    const e = svg('g', { opacity: 0.22 }, g)
    for (let k = 0; k < 9; k++) mono(e, R() < 0.5 ? '0' : '1', { x: -500 + i * 52, y: k * 40, 'font-size': 28, fill: '#4fe0c0' })
    return { e, v: 60 + R() * 120, o: R() * 700 }
  })
  // Le visage de la machine.
  const m = G(g, -255, 10)
  glow(m, 0, 0, 260, '#36e0c0', 0.45)
  vol(m, 'M -120 -130 H 120 Q 146 -130 146 -104 V 96 Q 146 122 120 122 H -120 Q -146 122 -146 96 V -104 Q -146 -130 -120 -130 Z', '#22485a', { rim: '#7ff5dc', rimW: 12 })
  box(m, -116, -100, 232, 190, '#041018', 18)
  const eyes = [-1, 1].map((s) => {
    glow(m, s * 52, -26, 60, '#46ffd8', 0.9)
    return box(m, s * 52 - 24, -46, 48, 40, '#8ffff0', 8)
  })
  const mo = box(m, -52, 40, 104, 12, '#8ffff0', 6)
  svg('path', { d: 'M 0 -130 V -176', stroke: '#7ff5dc', 'stroke-width': 8 }, m)
  const led = svg('circle', { cy: -186, r: 14, fill: '#ff4d57' }, m)
  box(m, -40, 122, 80, 40, '#17323f')
  box(m, -100, 158, 200, 24, '#22485a', 10)
  // Son verdict.
  const v = G(g, 170, -10)
  txt(v, 'BÉBÉ · 3 MOIS', { y: -150, 'font-size': 46, fill: '#d8fff6' })
  const bar = G(v, 0, -96)
  box(bar, -220, -14, 440, 28, '#0f3038', 14)
  const fill = box(bar, -220, -14, 10, 28, lg([[0, '#36e0c0'], [1, '#a0fff0']], [0, 0, 1, 0]), 14)
  const st = svg('g', {}, v)
  const s1 = svg('g', {}, st)
  box(s1, -240, -58, 480, 136, lg([[0, '#ff4d57'], [1, '#b3142a']]), 20, { stroke: '#fff', 'stroke-width': 6 })
  txt(s1, 'NON', { y: -4, 'font-size': 50, fill: '#fff' })
  txt(s1, 'PRIORITAIRE', { y: 58, 'font-size': 62, fill: '#fff' })
  const s2 = svg('g', {}, v)
  box(s2, -240, -38, 480, 76, '#fff', 38, { opacity: 0.95 })
  txt(s2, 'AUCUN MÉDECIN', { y: 17, 'font-size': 46, fill: '#0a2a33' })
  return {
    g,
    update(t, { t0, a, b }) {
      rain.forEach(({ e, v: q, o }) => e.setAttribute('transform', `translate(0 ${(((t * q + o) % 1000) - 660).toFixed(0)})`))
      fill.setAttribute('width', Math.max(20, 440 * clamp((t - t0) / Math.max(0.2, a - t0))).toFixed(0))
      const bl = t % 1.7 < 0.1
      eyes.forEach((e) => {
        e.setAttribute('height', bl ? 6 : 40)
        e.setAttribute('y', bl ? -30 : -46)
      })
      mo.setAttribute('height', (8 + 14 * Math.abs(Math.sin(t * 13))).toFixed(0))
      led.setAttribute('opacity', t % 0.6 < 0.3 ? 1 : 0.25)
      const s = (x) => Math.max(0.001, ease.back(2.2)(clamp((t - x + 0.08) / 0.28))).toFixed(3)
      s1.setAttribute('transform', `translate(0 6) scale(${s(a)}) rotate(-3)`)
      s2.setAttribute('transform', `translate(0 148) scale(${s(b)})`)
    },
  }
}

/** 10 et 11 · la même salle : Solène, et le médecin à trois mètres. */
export function room(p, calls = false) {
  const g = svg('g', {}, p)
  box(g, -520, -320, 1040, 640, lg([[0, '#0f2a52'], [1, '#071226']]))
  const m = G(g, 0, -130)
  glow(m, 0, 0, 480, '#2fb4e8', 0.55, 230)
  box(m, -240, -120, 480, 220, '#061a34', 14, { stroke: '#3f9cd0', 'stroke-width': 6 })
  const mc = clip([['rect', { x: -236, y: -116, width: 472, height: 212, rx: 10 }]])
  streets(svg('g', { 'clip-path': mc.url }, m), 9, 480, 220, '#1a4a74')
  box(g, -520, 170, 1040, 200, lg([[0, '#1a2c52'], [1, '#0a1228']]))
  const a = makePerson(g, { ...SOLENE, headset: true, rim: '#59d8ff' })
  const b = makePerson(g, { ...MEDECIN, headset: calls, rim: '#59d8ff' })
  for (const x of [-290, 290]) {
    const d = G(g, x, 232)
    vol(d, 'M -190 0 H 190 L 206 110 H -206 Z', '#2a3c6c', { rim: '#59d8ff', rimW: 8 })
    box(d, -196, -10, 392, 18, '#5a74b4', 6)
  }
  let ui = {}
  if (!calls) {
    const l = svg('g', {}, g)
    ui.l = svg('path', { stroke: '#ffd66b', 'stroke-width': 9, 'stroke-linecap': 'round', fill: 'none' }, l)
    ui.c = svg('g', {}, g)
    soft(ui.c, 0, 10, 180, 70, 0.6)
    box(ui.c, -138, -48, 276, 96, '#ffd66b', 24)
    txt(ui.c, '3 MÈTRES', { y: 18, 'font-size': 50, fill: '#1b1430' })
  } else {
    ui.calls = [0, 1].map((k) => {
      const q = svg('g', {}, g)
      box(q, -150, -44, 300, 88, '#fff', 22)
      svg('circle', { cx: -106, r: 28, fill: '#2f9f6a' }, q)
      txt(q, String(k + 1), { x: -106, y: 12, 'font-size': 36, fill: '#fff' })
      txt(q, k ? 'OCCUPÉ' : 'OCCUPÉ', { x: 34, y: 15, 'font-size': 42, fill: '#b3232b' })
      return q
    })
    ui.ecg = svg('path', { fill: 'none', stroke: '#ff5d6a', 'stroke-width': 9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, m)
  }
  return {
    g,
    update(t, { t0, a: ta, b: tb, c: tc } = {}) {
      a.update(t, { x: -290, y: 60, scale: 0.62, turn: 0.55, look: [0.9, 0], brows: 'worried', mouth: calls && ((t > ta && t < ta + 0.5) || (t > tb && t < tb + 0.4)) ? 0.6 : 0, armR: calls ? [1.1, 1.5] : null, handR: 'open', seed: 1.2, tilt: 2 })
      b.update(t, { x: 290, y: 60, scale: 0.62, turn: calls ? 0.4 : -0.45, look: [calls ? 0.7 : -0.7, 0.2], brows: calls ? 'worried' : 'neutral', mouth: calls ? 0.3 + 0.3 * Math.sin(t * 13) : 0, seed: 3.3, tilt: calls ? 4 : -2 })
      const s = (x) => Math.max(0.001, ease.back(2.4)(clamp((t - x + 0.08) / 0.28))).toFixed(3)
      if (!calls) {
        const u = ease.io3(clamp((t - tb + 0.35) / 0.45))
        const x0 = -150
        const x1 = lerp(-150, 150, u)
        ui.l.setAttribute('d', u > 0.02 ? `M ${x0} 130 H ${x1.toFixed(1)} M ${x0} 106 v 48 M ${x1.toFixed(1)} 106 v 48` : '')
        ui.c.setAttribute('transform', `translate(0 56) scale(${s(tb)})`)
      } else {
        ui.calls.forEach((q, k) => q.setAttribute('transform', `translate(0 ${20 + k * 104}) rotate(${k ? 2 : -2}) scale(${s([ta, tb][k])})`))
        const on = clamp((t - tc + 0.1) / 0.3)
        let d = ''
        for (let k = 0; k <= 60; k++) {
          const q = (k / 60 + 0) * 3
          const f = ((q - t * 1.6) % 1 + 1) % 1
          const y = f > 0.42 && f < 0.47 ? -74 : f > 0.47 && f < 0.52 ? 40 : 0
          d += `${k ? 'L' : 'M'} ${-226 + k * 7.5} ${-4 + y} `
        }
        ui.ecg.setAttribute('d', d)
        ui.ecg.setAttribute('opacity', (0.35 + 0.65 * on).toFixed(2))
      }
    },
  }
}

/** 12 · les barreaux et la peine. */
export function sentence(p) {
  const g = svg('g', {}, p)
  box(g, -520, -320, 1040, 640, lg([[0, '#131a3a'], [1, '#05070f']]))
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
  return {
    g,
    update(t, { a }) {
      d(t)
      const u = clamp((t - a + 0.08) / 0.22)
      s.setAttribute('opacity', u > 0 ? 1 : 0)
      s.setAttribute('transform', `scale(${lerp(2.4, 1, ease.out3(u)).toFixed(3)}) rotate(-4)`)
    },
  }
}

// ======================================================= 8 · l'audience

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
    ? { robe: '#c22f2a', gown: true, jabot: true, hair: 'slick', hairColor: '#241812', skin: '#f2c4a0', iris: '#2f4a7a', rim: '#a9c0ff' }
    : { robe: '#23252f', gown: true, jabot: true, hair: 'short', hairColor: '#2c1a10', beard: true, skin: '#d99c74', iris: '#4a2c14', rim: '#ffb070' })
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
