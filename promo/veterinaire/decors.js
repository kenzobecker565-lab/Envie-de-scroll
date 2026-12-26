/**
 * Les décors de « La vétérinaire ». Chaque fabrique renvoie { g, update(t, …) }
 * et ne dépend que de l'instant t. Les grands tableaux occupent 1080 × 1920 ;
 * les petites scènes d'encart sont centrées sur (0, 0), dans 920 × 540.
 */
import { clamp, ease, lerp, rng } from '../engine.js'
import { makeCat, makeDog } from './chien.js'
import { G, clip, glow, lg, mono, rg, shade, soft, svg, txt, vol } from './kit.js'
import { makePerson } from './personnage.js'

export const ELSA = { robe: '#f4f8fb', coat: true, blouse: '#1fa596', hair: 'queue', hairColor: '#3a2333', female: true, skin: '#eebb93' }
export const MERE = { robe: '#ff7a59', hair: 'long', hairColor: '#d2913c', female: true, skin: '#f7cfae', browColor: '#7a4414' }
export const SACHA = { robe: '#ffc63a', hair: 'enfant', hairColor: '#d2913c', skin: '#f7cfae' }
export const JULIE = { robe: '#7a4fc0', hair: 'bun', hairColor: '#5a2f28', female: true, skin: '#dba27c', shades: true }
const LABRADOR = '#eebc68'
const NOIR = '#4a4468'

const box = (p, x, y, w, h, fill, rx = 0, extra = {}) => svg('rect', { x, y, width: w, height: h, rx, fill, ...extra }, p)
const screen = { style: 'mix-blend-mode:screen' }
const pop = (t, x, d = 0.28) => Math.max(0.001, ease.back(2.2)(clamp((t - x + 0.08) / d)))
/** Croix vétérinaire et empreinte de patte. */
const croix = (p, x, y, s, c) => svg('path', { d: 'M -14 -40 H 14 V -14 H 40 V 14 H 14 V 40 H -14 V 14 H -40 V -14 H -14 Z', fill: c, transform: `translate(${x} ${y}) scale(${s})` }, p)
const patte = (p, x, y, s, c, r = 0) => {
  const g = G(p, x, y, s, r)
  svg('path', { d: 'M 0 -6 C 22 -6 34 16 28 30 C 20 42 10 34 0 34 C -10 34 -20 42 -28 30 C -34 16 -22 -6 0 -6 Z', fill: c }, g)
  for (const [a, b, q] of [[-31, -10, -24], [-12, -28, -8], [12, -28, 8], [31, -10, 24]]) svg('ellipse', { cx: a, cy: b, rx: 9, ry: 13, fill: c, transform: `rotate(${q} ${a} ${b})` }, g)
  return g
}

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

// ===================================================== 1 · la nuit, la rue

/** La rue : à gauche les urgences et leur rideau baissé, à droite la vétérinaire. */
export function rue(p) {
  const g = svg('g', {}, p)
  const sky = svg('g', {}, g)
  box(sky, -800, -600, 4600, 2300, lg([[0, '#181a5e'], [0.55, '#4a3aa8'], [1, '#c25f9e']]))
  const st = stars(sky, 21, 90, -600, -300, 3800, 900)
  glow(sky, 1130, 260, 300, '#cfe0ff', 0.6)
  svg('circle', { cx: 1130, cy: 260, r: 74, fill: rg([[0, '#fff'], [1, '#d5ddff']], [0.35, 0.35, 0.7]) }, sky)
  const far = svg('g', {}, g)
  city(far, { seed: 41, x0: -700, x1: 3400, base: 1300, hMin: 460, hMax: 980, color: '#3c3a98', density: 0.22, win: 12 })
  const near = svg('g', {}, g)
  city(near, { seed: 42, x0: 1010, x1: 1420, base: 1300, hMin: 420, hMax: 640, color: '#2a2a7a', density: 0.4, win: 18 })
  // ---- Les urgences.
  const u = G(near, 540, 0)
  box(u, -520, 330, 1000, 1000, lg([[0, '#eef3ff'], [1, '#8f9ce0']]))
  box(u, 380, 330, 100, 1000, '#7280cc', 0, { opacity: 0.6 })
  box(u, -550, 306, 1060, 40, '#ffffff', 8)
  for (const x of [-440, 300]) for (const y of [600, 800, 1000]) {
    box(u, x, y, 130, 140, '#5a68c0', 8)
    box(u, x + 10, y + 10, 110, 120, lg([[0, '#2c3486'], [1, '#4b57b0']]), 4)
    svg('path', { d: `M ${x + 20} ${y + 110} L ${x + 80} ${y + 14} H ${x + 106} L ${x + 46} ${y + 110} Z`, fill: '#fff', opacity: 0.16 }, u)
  }
  const en = G(u, 0, 450)
  soft(en, 0, 20, 420, 110, 0.4)
  box(en, -350, -78, 700, 150, lg([[0, '#ff4d5a'], [1, '#c4142e']]), 26, { stroke: '#fff', 'stroke-width': 9 })
  croix(en, -262, -3, 1.05, '#fff')
  txt(en, 'URGENCES', { x: 62, y: 34, 'font-size': 100, fill: '#fff' })
  const enH = glow(en, 0, 0, 620, '#ff4a5c', 0.75, 320)
  const enOff = box(en, -350, -78, 700, 150, '#1a1440', 26, { opacity: 0 })
  box(u, -270, 580, 540, 760, '#5a68c0', 12)
  box(u, -246, 604, 492, 730, lg([[0, '#fff3c4'], [1, '#ffc46b']]))
  box(u, -6, 604, 12, 730, '#8a93d8')
  const rc = clip([['rect', { x: 540 - 246, y: 604, width: 492, height: 730 }]])
  const rg0 = svg('g', { 'clip-path': rc.url }, near)
  const rid = G(rg0, 540, 0)
  const ridI = svg('g', {}, rid)
  box(ridI, -246, -130, 492, 734, '#a9b2d8')
  for (let k = 0; k < 19; k++) box(ridI, -246, -130 + k * 39, 492, 34, lg([[0, '#e3e8fb'], [1, '#8690c4']]), 4)
  box(ridI, -246, 588, 492, 22, '#4a549c', 4)
  const pan = G(near, 540, 716)
  const panI = svg('g', {}, pan)
  soft(panI, 8, 18, 250, 100, 0.55)
  box(panI, -214, -78, 428, 150, '#fff', 14, { stroke: '#d8232e', 'stroke-width': 10 })
  txt(panI, 'FERMÉ LA NUIT', { y: -8, 'font-size': 54, fill: '#d8232e' })
  txt(panI, 'DE 20 H À 8 H', { y: 48, 'font-size': 44, fill: '#2a2a5a' })
  // ---- La vétérinaire.
  const v = G(near, 1960, 0)
  box(v, -520, 400, 1080, 930, lg([[0, '#9ff0dc'], [1, '#3fb8a6']]))
  svg('path', { d: 'M -580 410 L -440 270 H 480 L 620 410 Z', fill: lg([[0, '#ff9a6a'], [1, '#d85a4a']]) }, v)
  for (let k = 0; k < 6; k++) svg('path', { d: `M ${-540 + k * 200} ${390 - (k % 2) * 40} q 40 24 80 0 q 40 24 80 0`, fill: 'none', stroke: '#b8433c', 'stroke-width': 8, opacity: 0.6 }, v)
  const vs = G(v, 0, 510)
  soft(vs, 0, 20, 480, 110, 0.35)
  box(vs, -450, -76, 900, 146, '#fff', 30, { stroke: '#1f7f74', 'stroke-width': 9 })
  patte(vs, -376, -2, 1.15, '#1fa596', -12)
  txt(vs, 'VÉTÉRINAIRE', { x: 52, y: 32, 'font-size': 98, fill: '#157a70' })
  // Vitrine, chat, plantes.
  const vi = G(v, -300, 890)
  box(vi, -190, -240, 380, 400, '#fff', 14)
  box(vi, -172, -222, 344, 364, lg([[0, '#fff0b8'], [1, '#ffb85c']]), 6)
  for (const [x, h, c] of [[-120, 150, '#ff8fa0'], [-40, 110, '#7fd0ff'], [96, 180, '#b7e08a']]) box(vi, x - 30, 142 - h, 60, h, c, 8)
  const chat = makeCat(vi, { color: '#6a5fa8', rim: '#fff3c4' })
  box(vi, -200, 142, 400, 30, '#fff', 8)
  // La porte, qui s'ouvre sur la lumière.
  const po = G(v, 250, 1000)
  box(po, -210, -400, 420, 740, '#fff', 14)
  box(po, -186, -376, 372, 716, lg([[0, '#fffbe0'], [1, '#ffd27a']]))
  const pc = clip([['rect', { x: 1960 + 250 - 186, y: 1000 - 376, width: 372, height: 716 }]])
  const inn = svg('g', { 'clip-path': pc.url }, near)
  const elsa = makePerson(inn, { ...ELSA, rim: '#fff3c4' })
  const door = svg('g', {}, po)
  const dv = vol(door, 'M -186 -376 H 186 V 340 H -186 Z', '#1f8f82', { sh: 0.3 })
  const dw = box(door, -120, -310, 240, 300, lg([[0, '#fff0b8'], [1, '#ffc46b']]), 12)
  const poH = glow(near, 2210, 960, 900, '#ffd98a', 0.9)
  const hal = glow(near, 1660, 880, 520, '#ffd27a', 0.6)
  // ---- Trottoir et chaussée.
  box(g, -800, 1300, 4600, 40, '#b9a6e8')
  box(g, -800, 1336, 4600, 1500, lg([[0, '#5a4aa8'], [0.35, '#33286e'], [1, '#1c1546']]))
  const lampes = [-60, 1130, 2560].map((x) => {
    box(g, x - 9, 520, 18, 800, '#241c5a', 6)
    svg('path', { d: `M ${x} 530 q 6 -60 80 -56`, fill: 'none', stroke: '#241c5a', 'stroke-width': 16 }, g)
    svg('path', { d: `M ${x + 84} 482 L ${x + 330} 1330 L ${x - 140} 1330 Z`, fill: lg([[0, '#ffe0a0', 0.5], [1, '#ffe0a0', 0]]), ...screen }, g)
    glow(g, x + 84, 480, 170, '#ffe0a0', 1)
    return glow(g, x + 90, 1350, 340, '#ffd08a', 0.45, 60)
  })
  const mk = svg('g', {}, g)
  const mere = makePerson(mk, { ...MERE, rim: '#ffd0e8' })
  const sacha = makePerson(mk, { ...SACHA, rim: '#ffd0e8' })
  // Le torchon serré autour du bras.
  const tor = svg('g', {}, mk)
  vol(tor, 'M -96 -40 C -60 -66 60 -66 96 -44 C 112 -10 108 40 92 58 C 40 76 -50 74 -94 54 C -112 30 -112 -10 -96 -40 Z', '#ffffff', { rim: '#ffd0e8', rimW: 12, sh: 0.25 })
  for (const x of [-60, -10, 40]) svg('path', { d: `M ${x} -56 C ${x + 10} -20 ${x + 6} 30 ${x - 2} 66`, fill: 'none', stroke: '#ff5d6a', 'stroke-width': 10 }, tor)
  svg('path', { d: 'M -104 4 C -40 22 40 20 104 0', fill: 'none', stroke: '#ff5d6a', 'stroke-width': 10 }, tor)
  svg('path', { d: 'M 60 -52 C 90 -96 130 -84 112 -50 C 146 -52 140 -14 96 -26 Z', fill: '#fff', stroke: '#e3d6f0', 'stroke-width': 5 }, tor)
  const spd = svg('path', { stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round', fill: 'none' }, g)
  // Massif au premier plan.
  const fg = svg('g', {}, g)
  for (let k = 0; k < 40; k++) vol(G(fg, -760 + k * 118, 1640 + (k % 3) * 14, 1 + (k % 4) * 0.08), 'M -100 60 C -130 -20 -80 -92 -10 -84 C 60 -104 124 -40 104 60 Z', ['#2a9a78', '#238a72', '#34a884'][k % 3], { sh: 0.45, hi: 0.2, rim: '#c0f0e0', rimW: 9 })
  for (let k = 0; k < 60; k++) svg('circle', { cx: -740 + k * 79, cy: 1590 + (k * 37) % 70, r: 9, fill: ['#ffd23f', '#ff8fa0', '#fff'][k % 3] }, fg)
  box(fg, -900, 1690, 4900, 900, '#17604f')
  const mo = motes(g, { seed: 9, n: 50, x: -100, w: 2700, y: 300, h: 1200, color: '#ffe7c8', a: 0.8 })
  return {
    g,
    /** clos : rideau baissé 0→1 ; run : 0→1 de gauche à droite ; ouvre : la porte. */
    update(t, { clos = 0, choc = 0, run = 0, ouvre = 0 } = {}) {
      st.forEach((f) => f(t))
      mo(t)
      far.setAttribute('transform', `translate(${(run * 420).toFixed(1)} 0)`)
      sky.setAttribute('transform', `translate(${(run * 900).toFixed(1)} 0)`)
      ridI.setAttribute('transform', `translate(0 ${(-20 + 738 * clos - 0).toFixed(1)})`)
      const fl = clos > 0.95 ? (Math.sin(t * 40) > 0.2 && t % 1.4 < 0.3 ? 0.35 : 0.62) : 0
      enOff.setAttribute('opacity', fl)
      enH.setAttribute('opacity', (1 - fl * 1.5).toFixed(2))
      panI.setAttribute('transform', `scale(${pop(t, choc).toFixed(3)}) rotate(${(-3 + 5 * Math.exp(-Math.max(0, t - choc) * 4) * Math.sin((t - choc) * 18)).toFixed(2)})`)
      const moving = run > 0.001 && run < 0.999
      const x = lerp(430, 1660, run)
      const bob = moving ? Math.abs(Math.sin(t * 11)) * 34 : 0
      const lean = moving ? 7 : 0
      const br = Math.sin(t * 8) * 0.5
      const near2 = run > 0.9
      mere.update(t, { x, y: 1040 - bob, scale: 0.92, lean, brows: 'sad', look: near2 ? [0.9, 0] : [moving ? 0.9 : 0.5, moving ? 0 : 0.8], turn: moving || near2 ? 0.5 : 0.3, tilt: moving ? 4 : 5 + 1.4 * Math.sin(t * 1.3), nod: moving ? 0 : 0.35, mouth: moving ? 0.5 + 0.3 * Math.sin(t * 9) : 0.2 + 0.14 * Math.sin(t * 5), seed: 2.2, breathe: 2.4, tearT: t > 1.2 && t < 3.2 ? t - 1.2 : -1 })
      const sx = x + 262
      const sy = 1276 - bob * 1.1
      sacha.update(t, { x: sx, y: sy, scale: 0.74, lean, brows: 'sad', look: near2 ? [0.9, -0.2] : [-0.7, -0.7], turn: near2 ? 0.4 : -0.3, tilt: -7 + 1.6 * Math.sin(t * 2.4), nod: -0.1, mouth: 0.22 + 0.16 * Math.sin(t * 7), seed: 0.6, breathe: 2.6, tearT: t > 0.5 ? (t - 0.5) % 2.2 : -1 })
      tor.setAttribute('transform', `translate(${(sx - 26).toFixed(1)} ${(sy + 168 + br * 4).toFixed(1)}) rotate(${(-10 + lean).toFixed(1)}) scale(1.05)`)
      const w = lerp(1, 0.12, ouvre)
      door.setAttribute('transform', `translate(${(186 * (1 - w)).toFixed(1)} 0) skewY(${(-6 * ouvre).toFixed(2)}) scale(${w.toFixed(3)} 1)`)
      poH.setAttribute('opacity', ouvre.toFixed(3))
      hal.setAttribute('opacity', (0.8 + 0.2 * Math.sin(t * 2)).toFixed(2))
      elsa.update(t, { x: 2210, y: 1010, scale: 0.8, brows: 'worried', look: [-0.8, 0.4], turn: -0.4, tilt: -3, mouth: ouvre > 0.6 ? 0.35 : 0, seed: 1.1, armL: [0.3, 2.3], handL: 'open' })
      chat.update(t, { x: 20, y: 142, scale: 0.92, look: run > 0.3 ? 1 : -1 })
      lampes.forEach((e, i) => e.setAttribute('opacity', (0.85 + 0.15 * Math.sin(t * 6 + i * 2)).toFixed(2)))
      spd.setAttribute('opacity', moving ? 0.55 * Math.sin(Math.PI * run) : 0)
      if (moving) spd.setAttribute('d', [820, 940, 1090, 1210, 1330].map((yy, i) => `M ${(x - 330 - ((t * 900 + i * 130) % 260)).toFixed(0)} ${yy} h ${-150 - i * 22}`).join(' '))
    },
  }
}

// ================================================= 2 · la table des chiens

export function bloc(p) {
  const g = svg('g', {}, p)
  const far = svg('g', {}, g)
  box(far, -400, -400, 1900, 2800, lg([[0, '#4ad0c0'], [0.6, '#2a9cae'], [1, '#1c5f8c']]))
  for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) box(far, -200 + i * 130, 60 + j * 104, 122, 96, '#ffffff', 10, { opacity: (i + j) % 2 ? 0.07 : 0.12 })
  // Affiches.
  const af = G(far, 180, 560, 1, -3)
  soft(af, 8, 18, 190, 230, 0.35)
  box(af, -150, -190, 300, 380, '#fff6dc', 12)
  box(af, -150, -190, 300, 70, '#ff7a59', 12)
  txt(af, 'NOS CHIENS', { y: -140, 'font-size': 42, fill: '#fff' })
  const d1 = makeDog(af, { color: LABRADOR, rim: '#fff' })
  const et = G(far, 880, 560)
  for (const y of [-120, 70]) {
    box(et, -190, y, 380, 20, lg([[0, '#fff'], [1, '#bfe0ea']]), 5)
    ;[['#ff8fa0', 74], ['#ffd23f', 104], ['#fff', 88], ['#8a7cf0', 118], ['#ff9a5a', 70]].forEach(([c, h], i) => {
      box(et, -174 + i * 70, y - h, 54, h, lg([[0, shade(c, 0.2)], [1, shade(c, -0.25)]], [0, 0, 1, 0]), 10)
      box(et, -166 + i * 70, y - h - 14, 38, 16, '#4a5a8a', 5)
    })
  }
  // Cage et chat curieux.
  const cat = makeCat(far, { color: '#ff9a5a', rim: '#d8fff6' })
  // Lampe d'opération.
  const la = G(g, 610, 250)
  svg('path', { d: 'M 40 -700 V -60', stroke: '#e6f4fa', 'stroke-width': 26 }, la)
  const laI = svg('g', {}, la)
  const cone = svg('path', { d: 'M -200 30 L 210 30 L 560 1080 L -620 1080 Z', fill: lg([[0, '#fffbe0', 0.75], [1, '#fffbe0', 0]]), ...screen }, laI)
  vol(laI, 'M -230 26 C -210 -70 -110 -110 10 -110 C 130 -110 220 -70 240 26 Z', '#f4fbff', { rim: '#ffffff', rimW: 12, sh: 0.4 })
  box(laI, -240, 14, 490, 34, '#ffe27a', 16)
  for (const x of [-150, -50, 60, 160]) glow(laI, x, 34, 110, '#fff6c0', 1)
  // Elsa, derrière la table.
  const elsa = makePerson(g, { ...ELSA, rim: '#fffbe0' })
  // La mère, à droite, qui tient bon.
  const mere = makePerson(g, { ...MERE, rim: '#fffbe0' })
  // Le petit, allongé.
  const lit = svg('g', {}, g)
  soft(lit, 560, 1300, 620, 70, 0.5)
  box(lit, -120, 1236, 1340, 46, lg([[0, '#ffffff'], [0.4, '#c4d6e6'], [1, '#7f98b8']]), 14)
  box(lit, -120, 1278, 1340, 20, '#5a7098', 8)
  box(lit, -300, 1296, 1700, 1000, lg([[0, '#8fb8d8'], [0.5, '#4f78b0'], [1, '#2c4a86']]))
  for (let k = 0; k < 4; k++) {
    box(lit, -80 + k * 310, 1450, 290, 500, '#ffffff', 16, { opacity: 0.13 })
    box(lit, 20 + k * 310, 1484, 90, 16, '#ffffff', 8, { opacity: 0.6 })
  }
  vol(lit, 'M 30 1244 C 10 1180 60 1140 170 1146 C 300 1150 330 1190 322 1244 Z', '#ffffff', { sh: 0.25 })
  const sg = svg('g', {}, lit)
  const sacha = makePerson(sg, { ...SACHA, rim: '#fffbe0' })
  const drap = svg('g', {}, lit)
  const dr = vol(drap, 'M 0 0', '#7fdcf0', { rim: '#ffffff', rimW: 14, sh: 0.3 })
  for (const [x, y, r] of [[560, 1206, 10], [700, 1180, -14], [840, 1210, 8], [980, 1190, -8]]) patte(drap, x, y, 0.5, '#ffffff', r)
  // Le bras, posé sur le drap, dans son bandage.
  const bras = G(lit, 420, 1130, 1, 8)
  vol(bras, 'M -110 -26 C -40 -40 60 -34 150 -24 C 190 -20 190 26 150 28 C 60 36 -40 38 -110 28 Z', '#f7cfae', { rim: '#fff', rimW: 8 })
  const bdg = vol(bras, 'M -50 -42 C 0 -52 70 -48 104 -38 C 116 -10 114 24 102 42 C 60 52 -10 52 -52 42 C -64 16 -62 -18 -50 -42 Z', '#ffffff', { sh: 0.25, rim: '#fff' })
  for (let k = 0; k < 6; k++) svg('path', { d: `M ${-46 + k * 26} -44 C ${-36 + k * 26} -14 ${-40 + k * 26} 14 ${-52 + k * 26} 44`, fill: 'none', stroke: '#c9d6ea', 'stroke-width': 6 }, bdg.g)
  // Le moniteur.
  const mo = G(g, 120, 990)
  box(mo, -140, -110, 280, 200, '#243a6a', 22, { stroke: '#e6f4fa', 'stroke-width': 10 })
  const ecg = svg('path', { fill: 'none', stroke: '#6dffb4', 'stroke-width': 9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, mo)
  const coeur = svg('path', { d: 'M 0 18 C -40 -10 -20 -40 0 -18 C 20 -40 40 -10 0 18 Z', fill: '#ff5d7a' }, mo)
  // La plaque de la table.
  const pl = G(g, 540, 1362)
  soft(pl, 0, 14, 330, 60, 0.5)
  box(pl, -300, -44, 600, 88, lg([[0, '#ffd23f'], [1, '#ff9f2e']]), 20, { stroke: '#fff', 'stroke-width': 7 })
  patte(pl, -246, 0, 0.7, '#7a3a10', -14)
  txt(pl, 'TABLE DES CHIENS', { x: 28, y: 18, 'font-size': 52, fill: '#5a2408' })
  const mt = motes(g, { seed: 4, n: 34, y: 300, h: 1000, color: '#fffbe0', a: 0.8 })
  return {
    g,
    update(t, { t0 = 0 } = {}) {
      mt(t)
      d1.update(t, { x: 0, y: 176, scale: 0.6, joie: 1 })
      cat.update(t, { x: 880, y: 440, scale: 0.74, look: -1, seed: 1 })
      laI.setAttribute('transform', `rotate(${(2 * Math.sin(t * 0.9)).toFixed(2)} 40 -200)`)
      cone.setAttribute('opacity', (0.92 + 0.08 * Math.sin(t * 5)).toFixed(2))
      const w = Math.sin(t * 5)
      elsa.update(t, { x: 480, y: 890, scale: 0.98, brows: 'determined', look: [-0.35, 1], turn: -0.12, tilt: -3 + 1.2 * Math.sin(t * 1.1), nod: 0.6, seed: 1.1, armL: [0.42, -1.05 + 0.05 * w], armR: [0.5, -1.45 + 0.09 * w], handL: 'fist', handR: 'fist', wristR: 8 * w })
      mere.update(t, { x: 915, y: 1010, scale: 0.78, brows: 'sad', look: [-0.9, 0.7], turn: -0.5, tilt: -7 + Math.sin(t * 1.4), nod: 0.3, seed: 2.2, armL: [0.2, 2.5], handL: 'fist', tearT: (t - t0) % 2.4 })
      const b = Math.sin(t * 2.4)
      sacha.update(t, { x: 330, y: 1168, scale: 0.6, lean: -78, dort: true, brows: 'neutral', seed: 0.4, smile: 0.3 })
      dr.set(`M 372 1240 C 366 ${(1150 - b * 4).toFixed(1)} 420 ${(1122 - b * 7).toFixed(1)} 560 ${(1128 - b * 6).toFixed(1)} C 760 1120 900 1150 1010 1160 C 1060 1168 1080 1200 1080 1240 L 1068 1306 Q 1010 1288 950 1310 Q 880 1290 810 1310 Q 740 1290 670 1310 Q 600 1290 530 1310 Q 450 1290 384 1306 Z`)
      let d = ''
      for (let k = 0; k <= 60; k++) {
        const f = (((k / 60) * 2 - t * 1.3) % 1 + 1) % 1
        d += `${k ? 'L' : 'M'} ${-116 + k * 3.9} ${10 + (f > 0.42 && f < 0.48 ? -62 : f >= 0.48 && f < 0.54 ? 34 : 0)} `
      }
      ecg.setAttribute('d', d)
      coeur.setAttribute('transform', `translate(96 -70) scale(${(1 + 0.25 * Math.max(0, Math.sin(t * 8.2))).toFixed(3)})`)
    },
  }
}

// ================================================== 3 · le dossier du chien

export function dossier(p) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, lg([[0, '#2a56c8'], [0.5, '#3a3aa8'], [1, '#241c6a']]))
  glow(g, 540, 800, 1000, '#59c8ff', 0.6)
  const R = rng(4)
  const pw = Array.from({ length: 22 }, (_, i) => ({ e: patte(g, 0, 0, 1, '#ffffff'), x: R() * 1080, y: R() * 1900, s: 0.6 + R(), i }))
  pw.forEach((q) => q.e.setAttribute('opacity', 0.09))
  const s = G(g, 540, 850)
  soft(s, 0, 60, 640, 620, 0.6)
  vol(s, 'M -496 -500 H 496 Q 526 -500 526 -470 V 470 Q 526 500 496 500 H -496 Q -526 500 -526 470 V -470 Q -526 -500 -496 -500 Z', '#e9f1ff', { rim: '#ffffff', rimW: 12, sh: 0.3 })
  box(s, -496, -470, 992, 940, '#ffffff', 16)
  box(s, -496, -470, 992, 104, lg([[0, '#1fb8a4'], [1, '#128274']]), 16)
  patte(s, -434, -418, 0.85, '#fff', -12)
  txt(s, 'DOSSIER ANIMAL', { x: -100, y: -398, 'font-size': 58, fill: '#fff' })
  const hh = mono(s, '22:47', { x: 392, y: -400, 'font-size': 46, fill: '#d8fff6' })
  // Le portrait : ce que dit le dossier.
  const ph = G(s, -290, -120)
  box(ph, -170, -210, 340, 400, lg([[0, '#a8ecff'], [1, '#5fb8f0']]), 20)
  const pc = clip([['rect', { x: -170, y: -210, width: 340, height: 400, rx: 20 }]])
  const pg = svg('g', { 'clip-path': pc.url }, ph)
  const dog = makeDog(pg, { color: LABRADOR, rim: '#fff' })
  const kid = svg('g', {}, pg)
  box(kid, -170, -210, 340, 400, lg([[0, '#ffe27a'], [1, '#ff9a5a']]))
  const sacha = makePerson(kid, { ...SACHA, robe: '#3f9cf0', rim: '#fff' })
  box(ph, -170, -210, 340, 400, 'none', 20, { stroke: '#1fb8a4', 'stroke-width': 8 })
  const sc = clip([['rect', { x: -496, y: -470, width: 992, height: 940, rx: 16 }]])
  const c = svg('g', { 'clip-path': sc.url }, s)
  const field = (y, k) => {
    txt(c, k, { x: -84, y, 'font-size': 42, fill: '#6a78a8', 'text-anchor': 'start' })
    const f = box(c, -90, y + 20, 560, 142, '#eef4ff', 18, { stroke: '#9fb4e8', 'stroke-width': 7 })
    const w = txt(c, '', { x: -62, y: y + 124, 'font-size': 86, fill: '#1c2468', 'text-anchor': 'start', 'letter-spacing': 1 })
    const car = box(c, 0, y + 38, 9, 106, '#1fb8a4', 3)
    return { f, w, car }
  }
  const A = field(-300, 'ESPÈCE')
  const B = field(-80, 'POIDS')
  const st = G(c, 0, 270)
  const stI = svg('g', {}, st)
  soft(stI, 0, 20, 480, 130, 0.35)
  box(stI, -395, -92, 790, 184, lg([[0, '#ff5a5f'], [1, '#c4142e']]), 26, { stroke: '#fff', 'stroke-width': 9 })
  txt(stI, 'EN VRAI : SACHA, 6 ANS', { y: 23, 'font-size': 62, fill: '#fff' })
  // Le clavier et ses touches.
  const kb = G(g, 540, 1520)
  vol(kb, 'M -440 -96 H 440 L 540 330 H -540 Z', '#dfe8ff', { rim: '#fff', rimW: 10, sh: 0.3 })
  const keys = []
  for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) {
    const k = 1 + j * 0.075
    const w = 74 * k
    const kg = G(kb, (-370 + i * 74) * k + (j % 2) * 10, -58 + j * 82 * k)
    box(kg, -w / 2 + 5, -30, w - 10, 64, '#8f9fd0', 12)
    box(kg, -w / 2 + 5, -36, w - 10, 60, '#fff', 12)
    keys.push(box(kg, -w / 2 + 5, -36, w - 10, 60, '#ffb02e', 12, { opacity: 0 }))
  }
  return {
    g,
    update(t, { a0, a1, b0, b1, vrai }) {
      pw.forEach(({ e, x, y, s: q, i }) => e.setAttribute('transform', `translate(${x.toFixed(0)} ${((((y - t * 60 * q) % 2000) + 2000) % 2000 - 40).toFixed(1)}) rotate(${(i * 40 + Math.sin(t + i) * 10).toFixed(1)}) scale(${(q * 1.3).toFixed(2)})`))
      const type = (F, W, u0, u1, on) => {
        const n = t < u0 ? 0 : Math.min(W.length, Math.floor(clamp((t - u0) / (u1 - u0)) * W.length + 0.999))
        F.w.textContent = W.slice(0, n)
        const width = n ? F.w.getBBox().width : 0
        F.car.setAttribute('x', -56 + width + 6)
        F.car.setAttribute('opacity', on ? (t % 0.5 < 0.3 ? 1 : 0.15) : 0)
        F.f.setAttribute('stroke', on ? '#1fb8a4' : '#9fb4e8')
        return n > 0 && t < u1 + 0.06 ? { n, ph: clamp(((t - u0) / (u1 - u0)) * W.length - (n - 1)) } : null
      }
      const ka = type(A, 'LABRADOR', a0, a1, t < b0 - 0.05)
      const kb2 = type(B, '22 KILOS', b0, b1, t >= b0 - 0.05)
      const act = ka ?? kb2
      const cur = act ? (act.n * 17 + (ka ? 3 : 11)) % 44 : -1
      keys.forEach((e, i) => e.setAttribute('opacity', i === cur ? (0.95 * (1 - act.ph)).toFixed(2) : 0))
      hh.textContent = t % 1 < 0.5 ? '22:47' : '22 47'
      dog.update(t, { x: 0, y: 236, scale: 0.86, joie: 1, tilt: 4 * Math.sin(t * 2) })
      const q = clamp((t - vrai) / 0.18)
      kid.setAttribute('display', q > 0.5 ? 'inline' : 'none')
      pg.setAttribute('transform', `scale(${Math.max(0.01, Math.abs(1 - 2 * q)).toFixed(3)} 1)`)
      sacha.update(t, { x: 0, y: 60, scale: 0.76, smile: 0.8, brows: 'happy', tilt: 3 * Math.sin(t * 2), seed: 0.4 })
      stI.setAttribute('transform', `scale(${pop(t, vrai).toFixed(3)}) rotate(-3)`)
    },
  }
}

// ================================================== 4 · les petites scènes

/** 04 · un enfant déguisé en chien, sur le papier. */
export function faux(p) {
  const g = svg('g', {}, p)
  box(g, -520, -320, 1040, 640, lg([[0, '#5f8cff'], [1, '#3a3ab8']]))
  for (let k = 0; k < 14; k++) patte(g, -470 + (k % 7) * 156, k < 7 ? -200 : 180, 0.8, '#ffffff', k * 24).setAttribute('opacity', 0.12)
  const a = G(g, -215, 0, 1, -5)
  soft(a, 10, 20, 230, 260, 0.45)
  box(a, -180, -230, 360, 440, '#fff', 12)
  const c = clip([['rect', { x: -156, y: -206, width: 312, height: 312 }]])
  const q = svg('g', { 'clip-path': c.url }, a)
  box(q, -156, -206, 312, 312, lg([[0, '#ffe27a'], [1, '#ff9a5a']]))
  const s = makePerson(q, { ...SACHA, robe: '#3f9cf0', rim: '#fff' })
  // Des oreilles et une truffe, dessinées au feutre.
  const o = svg('g', { fill: '#a8642a', stroke: '#5a2f10', 'stroke-width': 7, 'stroke-linejoin': 'round' }, a)
  const oi = svg('g', {}, o)
  for (const k of [-1, 1]) svg('path', { d: `M ${k * 60} -166 C ${k * 118} -190 ${k * 142} -120 ${k * 128} -50 C ${k * 118} -24 ${k * 92} -34 ${k * 90} -70 Z` }, oi)
  svg('ellipse', { cx: 0, cy: -18, rx: 25, ry: 18, fill: '#20122e' }, oi)
  for (const k of [-1, 1]) svg('path', { d: `M ${k * 40} -10 L ${k * 92} -20 M ${k * 40} 6 L ${k * 90} 12`, fill: 'none' }, oi)
  txt(a, 'SACHA, 6 ANS', { y: 174, 'font-size': 46, fill: '#2a2a5a' })
  const r = G(g, 215, 0)
  const l1 = svg('g', {}, r)
  box(l1, -210, -190, 420, 150, '#fff', 22)
  txt(l1, 'ESPÈCE :', { y: -136, 'font-size': 40, fill: '#6a78a8' })
  txt(l1, 'CHIEN', { y: -58, 'font-size': 84, fill: '#1c2468' })
  const l2 = svg('g', {}, r)
  box(l2, -220, -10, 440, 200, lg([[0, '#ff5a5f'], [1, '#b3142a']]), 22, { stroke: '#fff', 'stroke-width': 8 })
  txt(l2, 'PAS LE DROIT', { y: 74, 'font-size': 60, fill: '#fff' })
  txt(l2, 'DE L’OPÉRER', { y: 146, 'font-size': 60, fill: '#fff' })
  return {
    g,
    update(t, { a: ta, b: tb }) {
      s.update(t, { x: 0, y: 40, scale: 0.72, smile: 0.6, brows: 'neutral', tilt: 2 * Math.sin(t * 2), seed: 0.4 })
      oi.setAttribute('transform', `translate(0 -20) scale(${pop(t, ta - 0.25).toFixed(3)}) translate(0 20)`)
      l1.setAttribute('transform', `scale(${pop(t, ta).toFixed(3)})`)
      l2.setAttribute('transform', `scale(${pop(t, tb).toFixed(3)}) rotate(-3)`)
    },
  }
}

/** 05 · l'armoire qui ne s'ouvre qu'avec un nom d'animal. */
export function armoire(p) {
  const g = svg('g', {}, p)
  box(g, -520, -320, 1040, 640, lg([[0, '#ffb27a'], [1, '#e0607a']]))
  glow(g, -190, -20, 420, '#fff3c4', 0.6)
  const a = G(g, -215, 10)
  soft(a, 0, 220, 300, 60, 0.5)
  box(a, -190, -250, 380, 480, '#c8d6ec', 18)
  box(a, -170, -230, 340, 440, lg([[0, '#fff8d0'], [1, '#ffd27a']]), 10)
  for (const y of [-80, 70]) box(a, -170, y, 340, 16, '#e8f0fb')
  const fi = (x, y, c, h) => {
    const f = G(a, x, y)
    box(f, -24, -h, 48, h, lg([[0, shade(c, 0.35)], [1, c]], [0, 0, 1, 0]), 9)
    box(f, -16, -h - 18, 32, 22, '#8a96b8', 5)
    box(f, -24, -h * 0.65, 48, h * 0.36, '#fff')
    return f
  }
  for (const [x, y, c, h] of [[-120, -80, '#7fd0ff', 84], [-50, -80, '#ff9fb0', 70], [110, -80, '#a8e08a', 92], [-110, 70, '#c0a8ff', 80], [120, 70, '#ffd23f', 74]]) fi(x, y, c, h)
  const star = fi(10, 70, '#1fb8a4', 106)
  const sh = glow(a, 10, 20, 190, '#fff', 1)
  const dd = svg('g', {}, a)
  const dv = svg('g', {}, dd)
  vol(dv, 'M -180 -240 H 180 V 220 H -180 Z', '#9fb4dc', { rim: '#fff', rimW: 10, sh: 0.35 })
  box(dv, -140, -200, 280, 380, 'none', 12, { stroke: '#7a90c0', 'stroke-width': 8 })
  svg('circle', { cx: 0, cy: -40, r: 62, fill: '#ff4d57', stroke: '#fff', 'stroke-width': 10 }, dv)
  box(dv, -28, -50, 56, 46, '#fff', 8)
  svg('path', { d: 'M -18 -50 V -66 A 18 18 0 0 1 18 -66 V -50', fill: 'none', stroke: '#fff', 'stroke-width': 11 }, dv)
  const r = G(g, 220, -10)
  soft(r, 0, 26, 250, 240, 0.4)
  box(r, -215, -210, 430, 420, '#243a6a', 30, { stroke: '#fff', 'stroke-width': 9 })
  txt(r, 'NOM DE L’ANIMAL ?', { y: -140, 'font-size': 42, fill: '#bfe0ff' })
  const f = box(r, -185, -110, 370, 120, '#fff', 16)
  const w = txt(r, '', { y: -26, 'font-size': 62, fill: '#1c2468' })
  const no = svg('g', {}, r)
  box(no, -185, 50, 370, 116, '#e5344e', 18)
  txt(no, 'BLOQUÉ', { y: 130, 'font-size': 68, fill: '#fff' })
  const ok = svg('g', {}, r)
  box(ok, -185, 50, 370, 116, '#1fa56a', 18)
  txt(ok, 'OUVERT', { y: 130, 'font-size': 68, fill: '#fff' })
  return {
    g,
    update(t, { a: ta, b: tb, c: tc }) {
      // On tape d'abord le nom de l'enfant : refusé. Puis « labrador ».
      const s1 = 'SACHA'
      const s2 = 'LABRADOR'
      const second = t > tb
      const n = second ? Math.floor(clamp((t - tb) / 0.5) * s2.length + 0.99) : Math.floor(clamp((t - ta) / 0.35) * s1.length + 0.99)
      w.textContent = second ? s2.slice(0, n) : t < ta ? '' : s1.slice(0, n)
      const opened = t > tc
      no.setAttribute('display', opened || second ? 'none' : 'inline')
      ok.setAttribute('display', opened ? 'inline' : 'none')
      const e = !second && t > ta + 0.35 ? Math.sin((t - ta) * 60) * 9 * Math.exp(-(t - ta - 0.35) * 6) : 0
      r.setAttribute('transform', `translate(${(220 + e).toFixed(1)} -10)`)
      f.setAttribute('fill', opened ? '#d8ffe8' : !second && t > ta + 0.35 ? '#ffd8d8' : '#fff')
      const o = ease.out3(clamp((t - tc) / 0.4))
      dd.setAttribute('transform', `translate(${(-180 * o).toFixed(1)} 0) skewY(${(7 * o).toFixed(1)}) scale(${(1 - 0.84 * o).toFixed(3)} 1)`)
      sh.setAttribute('opacity', (o * (0.7 + 0.3 * Math.sin(t * 9))).toFixed(2))
      star.setAttribute('transform', `translate(10 ${(70 - 8 * o * Math.abs(Math.sin(t * 5))).toFixed(1)}) scale(${(1 + 0.16 * o).toFixed(3)})`)
    },
  }
}

/** 06 · la salle d'attente : Julie et son chien guide. */
export function attente(p) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, lg([[0, '#ffc98a'], [0.55, '#f08a7a'], [1, '#a84a7a']]))
  for (let k = 0; k < 14; k++) box(g, -200 + k * 120, -100, 60, 1360, '#fff', 0, { opacity: 0.08 })
  box(g, -400, 1000, 1900, 280, lg([[0, '#c85a6e'], [1, '#8a3a62']]))
  box(g, -400, 986, 1900, 22, '#ffe0b0')
  // Fenêtre, la nuit, la pluie d'étoiles.
  const w = G(g, 215, 600)
  box(w, -180, -220, 360, 430, '#fff4e0', 16)
  const c = clip([['rect', { x: 215 - 160, y: 400, width: 320, height: 390 }]])
  const sk = svg('g', { 'clip-path': c.url }, g)
  box(sk, 40, 390, 340, 410, lg([[0, '#1c1c66'], [1, '#6a4ab0']]))
  const st = stars(sk, 5, 24, 60, 400, 320, 300)
  svg('circle', { cx: 300, cy: 480, r: 36, fill: '#fff6d8' }, sk)
  box(w, -7, -210, 14, 410, '#fff4e0')
  // L'horloge.
  const h = G(g, 540, 520, 0.86)
  soft(h, 8, 18, 160, 160, 0.4)
  svg('circle', { r: 128, fill: '#fff', stroke: '#8a3a62', 'stroke-width': 16 }, h)
  for (let k = 0; k < 12; k++) box(h, -5, -108, 10, 22, '#8a3a62', 4, { transform: `rotate(${k * 30})` })
  const mH = box(h, -7, -62, 14, 70, '#2a1a4a', 6)
  const mM = box(h, -5, -96, 10, 104, '#2a1a4a', 5)
  svg('circle', { r: 13, fill: '#e5344e' }, h)
  // Une porte « salle d'opération », fermée, lampe rouge.
  const dpan = G(g, 846, 410, 0.9)
  box(dpan, -190, -48, 380, 92, lg([[0, '#ff4d5a'], [1, '#c4142e']]), 18, { stroke: '#fff', 'stroke-width': 7 })
  txt(dpan, 'OCCUPÉ', { y: 21, 'font-size': 62, fill: '#fff' })
  const dg = glow(dpan, 0, 0, 300, '#ff5a5a', 0.7)
  // Le banc.
  box(g, -100, 1130, 1300, 40, lg([[0, '#ffe2a6'], [1, '#d8965c']]), 12)
  box(g, -100, 940, 1300, 34, lg([[0, '#ffe2a6'], [1, '#d8965c']]), 12)
  box(g, -400, 1290, 1900, 900, lg([[0, '#ffd0a0'], [0.3, '#e08a80'], [1, '#8a3a6a']]))
  const jul = makePerson(g, { ...JULIE, rim: '#ffe0b0' })
  const canne = G(g, 900, 1290, 1, 7)
  box(canne, -8, -560, 16, 580, '#fff', 8)
  box(canne, -8, -90, 16, 76, '#e5344e')
  box(canne, -12, -580, 24, 96, '#2a1a4a', 10)
  const spot = svg('path', { d: 'M 260 -300 L 560 -300 L 840 1420 L -20 1420 Z', fill: lg([[0, '#fff3c4', 0.6], [1, '#fff3c4', 0.1]]), ...screen }, g)
  soft(g, 420, 1330, 460, 50, 0.5)
  const osl = makeDog(g, { color: NOIR, rim: '#ffe0b0', pose: 'couche', harnais: true })
  const main = svg('g', {}, g)
  const nuit = box(g, -400, -400, 1900, 2800, '#2a1c6a', 0, { opacity: 0, style: 'mix-blend-mode:multiply' })
  const am = svg('g', { opacity: 0 }, g)
  glow(am, 380, 1160, 460, '#fff3c4', 0.5)
  const et = motes(am, { seed: 3, n: 30, x: 180, y: 600, w: 460, h: 640, color: '#fff3c4', size: 6, up: 110, a: 1 })
  const nom = G(g, 250, 1000)
  const nI = svg('g', {}, nom)
  box(nI, -130, -46, 260, 88, '#fff', 24)
  svg('path', { d: 'M 20 38 L 60 78 L 70 36 Z', fill: '#fff' }, nI)
  txt(nI, 'OSLO', { y: 21, 'font-size': 62, fill: '#4a4468' })
  return {
    g,
    update(t, { nomT, mort }) {
      st.forEach((f) => f(t))
      et(t)
      const k = ease.io2(clamp((t - mort) / 0.7))
      mM.setAttribute('transform', `rotate(${(t * 90) % 360})`)
      mH.setAttribute('transform', `rotate(${(300 + t * 7.5) % 360})`)
      dg.setAttribute('opacity', (0.6 + 0.4 * Math.sin(t * 6)).toFixed(2))
      jul.update(t, { x: 720, y: 930, scale: 0.92, brows: k > 0.4 ? 'sad' : 'worried', turn: lerp(0.15, -0.4, k), tilt: lerp(2, -8, k), nod: lerp(0.1, 0.6, k), mouth: k > 0.3 ? 0.12 : 0, seed: 3.1, tearT: t > mort + 0.5 ? t - mort - 0.5 : -1 })
      osl.update(t, { x: 330, y: 1330, scale: 1.3, triste: 1, dort: k > 0.35, dy: 14 * k, tilt: lerp(-4, 9, k), souffle: 1 - k })
      nuit.setAttribute('opacity', (0.72 * k).toFixed(3))
      am.setAttribute('opacity', k.toFixed(3))
      spot.setAttribute('opacity', (0.5 + 0.5 * k).toFixed(2))
      nI.setAttribute('transform', `scale(${(pop(t, nomT) * (1 - k)).toFixed(3)})`)
    },
  }
}

/** 07 · deux mains, deux patients. */
export function choix(p) {
  const g = svg('g', {}, p)
  const L = svg('path', { d: 'M -520 -320 H 40 L -40 320 H -520 Z', fill: lg([[0, '#8a7cf0'], [1, '#4a3ab8']]) }, g)
  const R = svg('path', { d: 'M 40 -320 H 520 V 320 H -40 Z', fill: lg([[0, '#ffd23f'], [1, '#ff7a59']]) }, g)
  const gl = glow(g, -260, 40, 340, '#fff', 0.6)
  const gr = glow(g, 260, 40, 340, '#fff', 0.6)
  const a = svg('g', {}, g)
  const o = makeDog(a, { color: NOIR, rim: '#fff', harnais: true })
  const b = svg('g', {}, g)
  const s = makePerson(b, { ...SACHA, robe: '#3f9cf0', rim: '#fff' })
  svg('path', { d: 'M 40 -320 L -40 320', stroke: '#fff', 'stroke-width': 14 }, g)
  const lab = (x, s0, c) => {
    const q = G(g, x, 212)
    const i = svg('g', {}, q)
    box(i, -176, -42, 352, 84, '#fff', 42)
    txt(i, s0, { y: 20, 'font-size': 52, fill: c })
    return i
  }
  const l1 = lab(-265, 'UN CHIEN', '#4a3ab8')
  const l2 = lab(265, '6 ANS', '#d8483a')
  const q = svg('g', {}, g)
  soft(q, 0, 10, 130, 130, 0.5)
  svg('circle', { r: 88, fill: '#e5344e', stroke: '#fff', 'stroke-width': 12 }, q)
  txt(q, '?', { y: 48, 'font-size': 140, fill: '#fff' })
  return {
    g,
    update(t, { a: ta, b: tb, c: tc }) {
      const u = pop(t, ta, 0.4)
      const v = pop(t, tb, 0.4)
      const z = t > tc ? 1 : 0
      const pa = z ? Math.max(0, Math.sin((t - tc) * 7)) : 0
      const pb = z ? Math.max(0, -Math.sin((t - tc) * 7)) : 0
      gl.setAttribute('opacity', (0.4 + 0.6 * pa).toFixed(2))
      gr.setAttribute('opacity', (0.4 + 0.6 * pb).toFixed(2))
      a.setAttribute('transform', `translate(-265 ${(lerp(460, 200, u) - 14 * pa).toFixed(1)})`)
      b.setAttribute('transform', `translate(265 ${(lerp(420, 70, v) - 14 * pb).toFixed(1)})`)
      o.update(t, { scale: 0.86, triste: 1, tilt: 6 * Math.sin(t * 1.6) })
      s.update(t, { scale: 0.76, brows: 'sad', look: [-0.3, -0.5], tilt: -5 + 2 * Math.sin(t * 2), mouth: 0.15, seed: 0.4, tearT: (t - tb) > 0.4 ? (t - tb - 0.4) % 2 : -1 })
      l1.setAttribute('transform', `scale(${pop(t, ta + 0.1).toFixed(3)})`)
      l2.setAttribute('transform', `scale(${pop(t, tb + 0.1).toFixed(3)})`)
      q.setAttribute('transform', `translate(0 -10) scale(${(pop(t, tc) * (1 + 0.06 * Math.sin(t * 9))).toFixed(3)}) rotate(${(6 * Math.sin(t * 5)).toFixed(1)})`)
    },
  }
}

/** 08 · Julie, seule sur le pas de sa porte ; le calendrier s'effeuille. */
export function seule(p) {
  const g = svg('g', {}, p)
  box(g, -520, -320, 1040, 640, lg([[0, '#8fb8ff'], [1, '#6a6ad8']]))
  box(g, -480, -260, 400, 620, lg([[0, '#ffe0b0'], [1, '#f0a07a']]), 14)
  box(g, -455, -236, 350, 600, lg([[0, '#6a3a5e'], [1, '#3a2048']]), 8)
  glow(g, -280, 0, 330, '#ffe0b0', 0.4)
  // Le harnais, vide, au crochet.
  const ha = G(g, -150, -170)
  const hi = svg('g', {}, ha)
  svg('circle', { r: 11, fill: '#ffd23f' }, ha)
  svg('path', { d: 'M 0 0 C -46 50 -50 130 -36 170 C -20 200 20 200 36 170 C 50 130 46 50 0 0 Z', fill: 'none', stroke: '#ffffff', 'stroke-width': 17 }, hi)
  svg('path', { d: 'M -42 116 H 42', stroke: '#ffb020', 'stroke-width': 17 }, hi)
  const j = makePerson(g, { ...JULIE, rim: '#ffe0b0' })
  const c = G(g, 235, 0)
  soft(c, 0, 30, 270, 260, 0.4)
  box(c, -215, -220, 430, 440, '#fff', 26)
  svg('path', { d: 'M -215 -120 V -194 Q -215 -220 -189 -220 H 189 Q 215 -220 215 -194 V -120 Z', fill: '#e5344e' }, c)
  for (const x of [-110, 110]) box(c, x - 11, -252, 22, 66, '#2a2a5a', 10)
  const mo = txt(c, 'JANVIER', { y: -146, 'font-size': 58, fill: '#fff' })
  const de = svg('g', {}, c)
  txt(de, '2 ANS', { y: 66, 'font-size': 142, fill: '#1c2468' })
  txt(de, 'D’ATTENTE', { y: 150, 'font-size': 70, fill: '#e5344e' })
  const cases = svg('g', {}, c)
  for (let k = 0; k < 28; k++) box(cases, -186 + (k % 7) * 54, -94 + Math.floor(k / 7) * 72, 44, 58, k % 7 > 4 ? '#ffd8dc' : '#dfe8ff', 8)
  const fl = Array.from({ length: 6 }, (_, k) => {
    const f = svg('g', {}, c)
    box(f, -190, -104, 380, 300, '#fdfdff', 10, { stroke: '#c9d4f0', 'stroke-width': 4 })
    for (let i = 0; i < 28; i++) box(f, -166 + (i % 7) * 49, -84 + Math.floor(i / 7) * 66, 38, 50, '#dfe8ff', 7)
    return f
  })
  const M = ['JANVIER', 'MARS', 'MAI', 'JUILLET', 'SEPTEMBRE', 'NOVEMBRE']
  return {
    g,
    update(t, { t0, b: tb }) {
      j.update(t, { x: -290, y: 80, scale: 0.72, brows: 'sad', tilt: -4 + Math.sin(t), turn: 0.1, nod: 0.3, seed: 3.1, armL: [0.15, -0.4], handL: 'open' })
      hi.setAttribute('transform', `rotate(${(7 * Math.sin(t * 2.4)).toFixed(1)})`)
      const u = clamp((t - t0) / Math.max(0.5, tb - t0))
      mo.textContent = t > tb - 0.05 ? 'JULIE MOREL' : M[Math.floor(u * 11.99) % 6]
      mo.setAttribute('font-size', t > tb - 0.05 ? 50 : 58)
      fl.forEach((f, k) => {
        const q = clamp(u * 7 - k)
        f.setAttribute('opacity', q >= 1 || t > tb ? 0 : 1)
        f.setAttribute('transform', `translate(${(q * 220).toFixed(1)} ${(-q * q * 260).toFixed(1)}) rotate(${(q * 34).toFixed(1)})`)
      })
      const on = t > tb - 0.08
      cases.setAttribute('opacity', on ? 0 : 1)
      de.setAttribute('transform', `scale(${pop(t, tb).toFixed(3)})`)
    },
  }
}

/** 09 · la route de l'hôpital, trop longue. */
export function route(p) {
  const g = svg('g', {}, p)
  box(g, -520, -320, 1040, 640, lg([[0, '#a8e08a'], [1, '#4fb88a']]))
  const r = rng(8)
  for (let k = 0; k < 26; k++) {
    const [x, y] = [-500 + r() * 1000, -300 + r() * 600]
    vol(G(g, x, y, 0.5 + r() * 0.5), 'M 0 -50 C 40 -50 46 10 0 20 C -46 10 -40 -50 0 -50 Z', ['#2f9a6a', '#3aa878', '#258a62'][k % 3], { hi: 0.4 })
  }
  const d = 'M -390 150 C -330 40 -200 190 -110 80 C -20 -30 60 170 170 70 C 260 -20 190 -110 300 -140 L 400 -150'
  svg('path', { d, fill: 'none', stroke: '#2a3a6a', 'stroke-width': 58, 'stroke-linecap': 'round' }, g)
  svg('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-dasharray': '26 22' }, g)
  const e = svg('path', { d, fill: 'none', stroke: '#ffb02e', 'stroke-width': 22, 'stroke-linecap': 'round' }, g)
  const n = e.getTotalLength()
  e.setAttribute('stroke-dasharray', `${n} ${n}`)
  const h = G(g, 400, -170)
  box(h, -72, -80, 144, 140, '#fff', 12)
  box(h, -72, -80, 144, 34, '#e5344e', 10)
  croix(h, 0, 6, 0.9, '#e5344e')
  const car = svg('g', {}, g)
  soft(car, 0, 24, 60, 18, 0.5)
  vol(car, 'M -52 14 V -14 Q -50 -24 -36 -24 L -22 -48 H 20 L 36 -24 Q 54 -22 54 -8 V 14 Z', '#e5344e', { hi: 0.4 })
  svg('path', { d: 'M -16 -42 H 0 V -24 H -26 Z M 6 -42 H 16 L 28 -24 H 6 Z', fill: '#cfeaff' }, car)
  for (const x of [-28, 30]) svg('circle', { cx: x, cy: 14, r: 13, fill: '#20122e' }, car)
  const chip = (x, y, a, b, c) => {
    const k = G(g, x, y)
    const q = svg('g', {}, k)
    soft(q, 0, 16, 220, 100, 0.5)
    box(q, -190, -84, 380, 168, '#fff', 24)
    box(q, -190, -84, 380, 56, c, 24)
    txt(q, a, { y: -44, 'font-size': 36, fill: '#fff' })
    txt(q, b, { y: 58, 'font-size': 88, fill: c })
    return q
  }
  const c1 = chip(140, -150, 'L’HÔPITAL', '1 H 10', '#2566c4')
  const c2 = chip(-275, -120, 'SACHA TIENT', '20 MIN', '#d8232e')
  return {
    g,
    update(t, { t0, a, b }) {
      const u = 0.04 + 0.26 * clamp((t - t0) / 4.5)
      e.setAttribute('stroke-dashoffset', (n * (1 - u)).toFixed(1))
      const q = e.getPointAtLength(n * u)
      car.setAttribute('transform', `translate(${q.x.toFixed(1)} ${(q.y - 10 + Math.sin(t * 24) * 2).toFixed(1)})`)
      c1.setAttribute('transform', `scale(${pop(t, a).toFixed(3)})`)
      c2.setAttribute('transform', `scale(${(pop(t, b) * (1 + 0.03 * Math.sin(t * 12))).toFixed(3)})`)
    },
  }
}

/** 10 · ses relevés téléphoniques : aucun appel. */
export function releve(p) {
  const g = svg('g', {}, p)
  box(g, -520, -320, 1040, 640, lg([[0, '#6fa0ff'], [1, '#3a48b8']]))
  const f = G(g, -200, 62, 1, -4)
  soft(f, 10, 30, 290, 300, 0.45)
  box(f, -240, -290, 480, 620, '#fff', 14)
  box(f, -240, -290, 480, 84, '#1c2468', 14)
  txt(f, 'RELEVÉ D’ELSA', { y: -232, 'font-size': 48, fill: '#fff' })
  const L = ['22:30', '22:47', '23:05', '23:20'].map((h, k) => {
    const q = G(f, 0, -150 + k * 90)
    box(q, -214, -34, 428, 72, k % 2 ? '#eef3ff' : '#dfe8ff', 14)
    mono(q, h, { x: -130, y: 14, 'font-size': 42, fill: '#1c2468' })
    const n = svg('g', {}, q)
    txt(n, 'AUCUN', { x: 92, y: 16, 'font-size': 46, fill: '#d8232e' })
    return n
  })
  const z = G(g, 270, 0)
  const zi = svg('g', {}, z)
  soft(zi, 0, 20, 230, 210, 0.45)
  svg('circle', { r: 180, fill: lg([[0, '#ff5a5f'], [1, '#c4142e']]), stroke: '#fff', 'stroke-width': 12 }, zi)
  txt(zi, '0', { y: 50, 'font-size': 230, fill: '#fff' })
  txt(zi, 'APPEL', { y: 120, 'font-size': 62, fill: '#fff' })
  return {
    g,
    update(t, { t0, b }) {
      L.forEach((e, k) => e.setAttribute('transform', `translate(92 0) scale(${pop(t, t0 + 0.35 + k * 0.28).toFixed(3)}) translate(-92 0)`))
      zi.setAttribute('transform', `scale(${pop(t, b).toFixed(3)}) rotate(-6)`)
    },
  }
}

function ambulance(p) {
  const g = svg('g', {}, p)
  const RED = '#ffffff'
  soft(g, 0, 6, 480, 34, 0.8)
  // Caisse et cabine.
  vol(g, 'M -430 -40 V -262 Q -430 -282 -410 -282 H 130 V -40 Z', RED, { rim: '#bfe0ff', rimW: 8, sh: 0.25, hi: 0.25 })
  vol(g, 'M 142 -40 V -296 Q 142 -312 160 -312 H 330 Q 366 -312 384 -276 L 424 -176 Q 432 -156 432 -130 V -40 Z', RED, { rim: '#bfe0ff', rimW: 12, sh: 0.3, hi: 0.3 })
  box(g, -430, -132, 862, 32, lg([[0, '#ff4d5a'], [1, '#d8232e']]))
  for (let k = 0; k < 14; k++) svg('path', { d: `M ${-424 + k * 40} -100 l 20 -32 h 14 l -20 32 Z`, fill: '#ffe27a' }, g)
  croix(g, -330, -206, 1.35, '#e5344e')
  txt(g, 'AMBULANCE', { x: -84, y: -180, 'font-size': 66, fill: '#d8232e' })
  svg('path', { d: 'M 262 -292 H 328 Q 350 -292 362 -268 L 396 -186 H 262 Z', fill: lg([[0, '#bfeaff'], [0.5, '#4f86b8'], [1, '#1c3358']], [0, 0, 1, 1]) }, g)
  svg('path', { d: 'M 290 -292 L 262 -240 V -292 Z M 350 -290 L 292 -186 H 326 L 364 -262 Z', fill: '#fff', opacity: 0.4 }, g)
  box(g, 164, -290, 82, 104, lg([[0, '#9fd6f5'], [1, '#22406a']]), 8)
  vol(G(g, 206, -222, 0.23), 'M 0 -90 C 70 -90 74 60 0 66 C -74 60 -70 -90 0 -90 Z', '#e9b994', {})
  svg('path', { d: 'M 182 -228 Q 206 -272 230 -228 Z', fill: '#3a4a9a' }, g)
  box(g, 252, -170, 26, 8, '#fff', 3)
  txt(g, 'SAMU', { x: 336, y: -138, 'font-size': 34, fill: '#d8232e' })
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

/** 11 · l'ambulance, et son chronomètre. */
export function street(p) {
  const g = svg('g', {}, p)
  box(g, -600, -400, 2300, 1700, lg([[0, '#1c1c70'], [0.55, '#4a3aa8'], [1, '#c25f9e']]))
  const st = stars(g, 21, 60, -200, -100, 1500, 700)
  glow(g, 220, 330, 230, '#cfe0ff', 0.55)
  svg('circle', { cx: 220, cy: 330, r: 58, fill: rg([[0, '#fff'], [1, '#d5ddff']], [0.35, 0.35, 0.7]) }, g)
  const L = [
    [0.12, { seed: 41, base: 1130, hMin: 260, hMax: 620, color: '#4a48b0', density: 0.2, win: 10 }],
    [0.3, { seed: 42, base: 1140, hMin: 180, hMax: 470, color: '#35358c', density: 0.34, win: 14, wMin: 100, wMax: 190 }],
    [0.62, { seed: 43, base: 1150, hMin: 140, hMax: 330, color: '#25256c', density: 0.42, win: 20, wMin: 150, wMax: 260 }],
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
  box(g, -600, 1162, 2300, 1300, lg([[0, '#5a4aa8'], [0.3, '#33286e'], [1, '#1c1546']]))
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
  const tr2 = ambulance(refl)
  box(g, -600, 1240, 2300, 760, lg([[0, '#2a2260', 0], [0.55, '#241c56', 0.9], [1, '#1c1546', 1]]))
  const lines = svg('g', {}, g)
  for (let k = 0; k < 14; k++) box(lines, k * 300, 1330, 160, 14, '#e8ecff', 6, { opacity: 0.55 })
  const tr = ambulance(g)
  const beam = svg('path', { d: 'M 0 0 L 900 -110 L 900 120 Z', fill: lg([[0, '#fff3c0', 0.75], [1, '#fff3c0', 0]], [0, 0, 1, 0]), ...screen }, g)
  const sky = box(g, -600, -400, 2300, 2600, '#2f6bff', 0, { opacity: 0, ...screen })
  const rain = svg('path', { stroke: '#bcd0ff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.35, fill: 'none' }, g)
  const speed = svg('path', { stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.3, fill: 'none' }, g)
  // Le chronomètre de l'attente.
  const cam = svg('g', {}, g)
  soft(cam, 8, 24, 190, 190, 0.6)
  svg('circle', { r: 170, fill: '#fff', stroke: '#20264a', 'stroke-width': 16 }, cam)
  const arc = svg('path', { fill: '#ff4d57' }, cam)
  svg('circle', { r: 114, fill: '#fff' }, cam)
  const nb = txt(cam, '0', { y: 32, 'font-size': 128, fill: '#20264a' })
  txt(cam, 'MIN', { y: 78, 'font-size': 42, fill: '#d8263c' })
  const R = rng(77)
  const drops = Array.from({ length: 90 }, () => [R() * 1700 - 300, R() * 2000, 0.7 + R() * 0.6])
  const sp = Array.from({ length: 12 }, () => [R() * 1800, 760 + R() * 480, 120 + R() * 200])
  return {
    g,
    update(t, { x = 540, wait = 0, waitIn = 0 } = {}) {
      cam.setAttribute('transform', `translate(800 640) scale(${Math.max(0.001, waitIn).toFixed(3)}) rotate(${(2 * Math.sin(t * 22) * (wait < 1 ? 1 : 0)).toFixed(2)})`)
      const wa = Math.max(0.001, wait) * (50 / 60) * Math.PI * 2
      arc.setAttribute('d', `M 0 0 L 0 -152 A 152 152 0 ${wa > Math.PI ? 1 : 0} 1 ${(152 * Math.sin(wa)).toFixed(1)} ${(-152 * Math.cos(wa)).toFixed(1)} Z`)
      nb.textContent = String(Math.round(50 * wait))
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


/** 11 · le bras recousu, et bandé. */
export function recousu(p) {
  const g = svg('g', {}, p)
  box(g, -520, -320, 1040, 640, lg([[0, '#5fe0c8'], [1, '#2a9cae']]))
  for (let k = 0; k < 14; k++) patte(g, -470 + (k % 7) * 156, k < 7 ? -210 : 210, 0.8, '#ffffff', k * 24).setAttribute('opacity', 0.16)
  glow(g, -160, 0, 420, '#fffbe0', 0.7)
  const s = makePerson(g, { ...SACHA, robe: '#3f9cf0', rim: '#fff' })
  const b = svg('g', {}, g)
  vol(b, 'M -150 -36 C -60 -50 60 -46 160 -34 C 204 -28 204 34 160 38 C 60 50 -60 52 -150 40 Z', '#f7cfae', { rim: '#fff', rimW: 8 })
  const w = vol(b, 'M -104 -56 C -40 -68 60 -66 104 -54 C 118 -16 116 32 102 58 C 50 70 -50 70 -106 58 C -120 26 -120 -22 -104 -56 Z', '#ffffff', { sh: 0.22 })
  for (let k = 0; k < 8; k++) svg('path', { d: `M ${-96 + k * 28} -58 C ${-84 + k * 28} -18 ${-88 + k * 28} 20 ${-102 + k * 28} 60`, fill: 'none', stroke: '#c9d6ea', 'stroke-width': 7 }, w.g)
  patte(w.g, 0, -4, 1, '#ff7a59', -10)
  const c = G(g, 250, -40)
  const ci = svg('g', {}, c)
  soft(ci, 0, 14, 220, 130, 0.4)
  box(ci, -200, -110, 400, 220, '#1fa56a', 28, { stroke: '#fff', 'stroke-width': 10 })
  svg('path', { d: 'M -60 -44 L -14 2 L 74 -78', fill: 'none', stroke: '#fff', 'stroke-width': 26, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ci)
  txt(ci, 'RECOUSU', { y: 82, 'font-size': 68, fill: '#fff' })
  return {
    g,
    update(t, { a }) {
      s.update(t, { x: -210, y: 60, scale: 0.86, smile: 0.7, brows: 'happy', look: [0.3, 0.8], tilt: 4 + 2 * Math.sin(t * 2), seed: 0.4 })
      b.setAttribute('transform', `translate(-190 ${(200 + 6 * Math.sin(t * 3)).toFixed(1)}) rotate(-7)`)
      ci.setAttribute('transform', `scale(${pop(t, a).toFixed(3)}) rotate(4)`)
    },
  }
}

/** 13 · le jardin : la balance, puis Sacha et le chien. */
export function jardin(p) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, lg([[0, '#4fb8ff'], [0.5, '#bff0ff'], [1, '#fff3c4']]))
  glow(g, 860, 320, 620, '#fff3a8', 0.9)
  svg('circle', { cx: 860, cy: 320, r: 96, fill: '#ffe45c' }, g)
  const ray = svg('g', {}, g)
  for (let k = 0; k < 12; k++) box(ray, -9, -190, 18, 58, '#ffe45c', 9, { transform: `rotate(${k * 30})` })
  const nu = [[140, 420, 1], [620, 560, 0.7], [980, 660, 0.85]].map(([x, y, s]) => {
    const n = svg('g', {}, g)
    vol(n, 'M -120 40 C -170 40 -170 -30 -110 -30 C -100 -90 -10 -100 14 -50 C 60 -84 130 -50 116 -6 C 160 0 156 40 116 40 Z', '#ffffff', { sh: 0.14 })
    return { n, x, y, s }
  })
  svg('path', { d: 'M -400 1010 C -100 860 200 900 500 980 C 800 1060 1100 900 1500 960 V 2400 H -400 Z', fill: '#8fdc6a' }, g)
  svg('path', { d: 'M -400 1150 C 0 1060 400 1120 700 1150 C 1000 1180 1200 1100 1500 1130 V 2400 H -400 Z', fill: lg([[0, '#6fcc58'], [1, '#2a8a5a']]) }, g)
  const fl = []
  const r = rng(6)
  for (let k = 0; k < 46; k++) {
    const f = G(g, r() * 1080, 1190 + r() * 420, 0.7 + r() * 0.7)
    const i = svg('g', {}, f)
    const c = ['#ff8fa0', '#fff', '#ffd23f', '#c0a8ff'][k % 4]
    for (let j = 0; j < 5; j++) svg('circle', { cx: 13 * Math.cos(j * 1.257), cy: 13 * Math.sin(j * 1.257), r: 10, fill: c }, i)
    svg('circle', { r: 8, fill: c === '#ffd23f' ? '#ff9a3a' : '#ffc02e' }, i)
    fl.push(i)
  }
  // La balance.
  const ba = G(g, 540, 1240)
  soft(ba, 0, 60, 420, 50, 0.4)
  vol(ba, 'M -80 50 L -34 -500 H 34 L 80 50 Z', '#e5344e', { rim: '#fff', rimW: 10 })
  const fle = svg('g', {}, ba)
  box(fle, -420, -520, 840, 30, lg([[0, '#fff'], [1, '#b8c4e0']]), 14)
  svg('circle', { cy: -505, r: 36, fill: '#ffd23f', stroke: '#fff', 'stroke-width': 9 }, ba)
  const P = [-1, 1].map((s) => {
    const q = svg('g', {}, ba)
    svg('path', { d: 'M 0 0 L -150 330 M 0 0 L 150 330', stroke: '#fff', 'stroke-width': 9 }, q)
    const on = svg('g', {}, q)
    vol(q, 'M -190 322 H 190 C 180 390 100 410 0 410 C -100 410 -180 390 -190 322 Z', '#ffb02e', { rim: '#fff', rimW: 9 })
    txt(q, '22 KG', { y: 390, 'font-size': 66, fill: '#7a2a10' })
    return { q, on, s }
  })
  const lab = makeDog(P[0].on, { color: LABRADOR, rim: '#fff' })
  const pc = clip([['rect', { x: -400, y: -400, width: 800, height: 726 }]])
  const kc = svg('g', { 'clip-path': pc.url }, P[1].on)
  const s1 = makePerson(kc, { ...SACHA, robe: '#3f9cf0', rim: '#fff' })
  // Le final : l'enfant et le chien.
  const fin = svg('g', {}, g)
  soft(fin, 540, 1400, 560, 70, 0.35)
  const s2 = makePerson(fin, { ...SACHA, robe: '#3f9cf0', rim: '#fff6c0' })
  const pan = svg('g', {}, fin)
  const d2 = makeDog(fin, { color: LABRADOR, rim: '#fff6c0' })
  vol(pan, 'M -46 -56 C -20 -64 26 -64 48 -54 C 58 -20 58 34 46 58 C 20 68 -26 68 -50 58 C -58 24 -58 -22 -46 -56 Z', '#fff', { sh: 0.2 })
  for (let k = 0; k < 4; k++) svg('path', { d: `M -48 ${-36 + k * 26} Q 0 ${-26 + k * 26} 50 ${-38 + k * 26}`, fill: 'none', stroke: '#c9d6ea', 'stroke-width': 6 }, pan)
  const hd = svg('g', {}, g)
  for (let k = 0; k < 9; k++) vol(G(hd, -60 + k * 150, 1660, 1.3), 'M -100 60 C -130 -20 -80 -92 -10 -84 C 60 -104 124 -40 104 60 Z', ['#4fbf5a', '#3fae58'][k % 2], { hi: 0.3 })
  box(hd, -400, 1720, 1900, 700, '#2a8a5a')
  const conf = Array.from({ length: 80 }, (_, i) => ({ e: svg('rect', { width: 17, height: 26, rx: 5, fill: ['#ff5d7a', '#ffd23f', '#4fc4c0', '#8a7cf0', '#fff'][i % 5] }, g), x: r() * 1080, v: 0.7 + r(), f: r() * 9 }))
  return {
    g,
    update(t, { a, b, vie }) {
      ray.setAttribute('transform', `translate(860 320) rotate(${(t * 14).toFixed(1)})`)
      nu.forEach(({ n, x, y, s }, i) => n.setAttribute('transform', `translate(${(x + 40 * Math.sin(t * 0.4 + i * 2)).toFixed(1)} ${y}) scale(${s})`))
      fl.forEach((f, i) => f.setAttribute('transform', `rotate(${(Math.sin(t * 2 + i) * 14).toFixed(1)})`))
      const v = ease.io3(clamp((t - vie + 0.12) / 0.4))
      ba.setAttribute('transform', `translate(540 ${(1240 + 1500 * v).toFixed(1)})`)
      ba.setAttribute('display', v >= 1 ? 'none' : 'inline')
      const pa = pop(t, a, 0.35)
      const pb = pop(t, b, 0.35)
      // Le plateau du chien descend, puis l'enfant rétablit l'équilibre.
      const tl = 13 * Math.min(1, pa) * (1 - clamp((t - b) / 0.4)) + 3 * Math.exp(-Math.max(0, t - b - 0.3) * 3) * Math.sin(t * 9)
      fle.setAttribute('transform', `rotate(${(-tl).toFixed(2)} 0 -505)`)
      P.forEach(({ q, s, on }) => {
        const an = (-tl * Math.PI) / 180
        q.setAttribute('transform', `translate(${(s * 340 * Math.cos(an)).toFixed(1)} ${(-505 + s * 340 * Math.sin(an)).toFixed(1)}) scale(0.94)`)
        const k = s < 0 ? pa : pb
        on.setAttribute('transform', `translate(0 ${(-500 * (1 - Math.min(1, k))).toFixed(1)})`)
        on.setAttribute('opacity', Math.min(1, k * 2).toFixed(2))
      })
      lab.update(t, { x: 0, y: 326, scale: 0.68, joie: 1, tilt: 5 * Math.sin(t * 2) })
      s1.update(t, { x: 0, y: 210, scale: 0.62, smile: 0.9, brows: 'happy', tilt: 4 * Math.sin(t * 2.2), seed: 0.4 })
      fin.setAttribute('display', v > 0 ? 'inline' : 'none')
      fin.setAttribute('transform', `translate(0 ${(900 * (1 - v)).toFixed(1)})`)
      const h = Math.abs(Math.sin(t * 6.5)) * 16
      s2.update(t, { x: 370, y: 1080 - h, scale: 1.12, smile: 1.5, mouth: 0.75, brows: 'happy', tilt: 5 + 3 * Math.sin(t * 3), turn: 0.2, seed: 0.4, armL: [0.55, 2.15 + 0.2 * Math.sin(t * 8)], handL: 'open' })
      const s0 = -1
      const p0 = [370 + 1.12 * s0 * 97, 1080 - h + 1.12 * 152]
      const a1 = Math.PI / 2 + 0.55
      const a2 = a1 + 2.15 + 0.2 * Math.sin(t * 8)
      const el = [p0[0] + 1.12 * 115 * Math.cos(a1), p0[1] + 1.12 * 115 * Math.sin(a1)]
      pan.setAttribute('transform', `translate(${(el[0] + 1.12 * 52 * Math.cos(a2)).toFixed(1)} ${(el[1] + 1.12 * 52 * Math.sin(a2)).toFixed(1)}) rotate(${((a2 * 180) / Math.PI + 90).toFixed(1)}) scale(0.86)`)
      d2.update(t, { x: 775, y: 1440, scale: 1.16, joie: 1, tilt: -7 + 4 * Math.sin(t * 5), dy: -Math.abs(Math.sin(t * 7)) * 8 })
      const u = t - vie
      conf.forEach(({ e, x, v: k, f }) => {
        e.setAttribute('opacity', u > 0 ? 1 : 0)
        e.setAttribute('transform', `translate(${(x + Math.sin(t * 3 + f) * 40).toFixed(1)} ${(-100 + u * 760 * k).toFixed(1)}) rotate(${(t * 260 * k + f * 40).toFixed(0)}) scale(1 ${Math.cos(t * 7 + f).toFixed(2)})`)
      })
    },
  }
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
  const ii = svg('g', {}, i2)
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
      s.setAttribute('transform', `translate(0 -78) scale(${lerp(2.4, 1, ease.out3(u)).toFixed(3)}) rotate(-4)`)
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
