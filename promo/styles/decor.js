/** Le camion, la ville, la carte et les fonds de tribunal, par style. */
import { rng } from '../engine.js'
import { G, glow, lg, rg, svg, txt } from '../incendie/kit.js'
import { INK, circ, dk, line, lt, mix, paint, rr } from './pinceaux.js'
const show = (e, on) => e.setAttribute('display', on ? 'inline' : 'none')

export const PAL = {
  1: { sky: [['0', '#0a1430'], ['0.55', '#28406e'], ['1', '#c98a5c']], b: ['#22355e', '#17264a', '#0d1732'], win: '#ffcf86', road: '#0b1122', red: '#a92a30', proc: ['#1c2c4c', '#3d5e8c'], avo: ['#33211f', '#8a5a3a'], rimP: '#a9c8ff', rimA: '#ffc58a' },
  2: { sky: [['0', '#5d7ea6'], ['1', '#5d7ea6']], b: ['#87a3bf', '#46658c', '#2f4668'], win: '#f6d98c', road: '#3c3a4a', red: '#d8432f', proc: ['#7f9db8', '#5a7a9c'], avo: ['#c98a6a', '#a85f4c'] },
  3: { sky: [['0', '#4a2fd0'], ['1', '#ff7ac0']], b: ['#8a5cf0', '#5a35c8', '#3c1f98'], win: '#ffe45c', road: '#4a4468', red: '#ff3a3a', proc: ['#37b6ff', '#1d8df0'], avo: ['#ffb52e', '#ff8a1e'] },
  4: { sky: [['0', '#8fd6ff'], ['1', '#ffe3f1']], b: ['#ffd0e2', '#c9b6ff', '#a8e4d4'], win: '#fff6c8', road: '#b9a6dc', red: '#ff5a62', proc: ['#a9d4ff', '#e6f1ff'], avo: ['#ffc9a8', '#fff0dc'] },
}

export function camion(st, parent) {
  const g = svg('g', {}, parent)
  const c = PAL[st]
  const p = (par, d, col, o) => paint(st, par, d, col, o)
  const mini = st === 4
  const L = mini ? 520 : 780 // longueur
  const R = { 1: 14, 2: 10, 3: 26, 4: 58 }[st]
  const h = { 1: 220, 2: 220, 3: 250, 4: 270 }[st]
  const x0 = -L / 2
  const cab = mini ? 220 : 236
  const xc = L / 2 - cab
  const caisse = svg('g', {}, g)
  // L'échelle.
  const ly = -h - 96
  if (!mini) {
    const lad = svg('g', { transform: `translate(${x0 - 20} ${ly + 44}) rotate(-3)` }, caisse)
    const LL = L - 170
    for (let i = 0; i < 12; i++) line(st, lad, `M ${20 + (i * LL) / 12} 0 V 34`, '#c3cbd8', 8, { flat: true })
    for (const y of [0, 34]) line(st, lad, `M 0 ${y} H ${LL}`, '#dfe5ee', 12, { flat: st === 1, ow: 14 })
  }
  p(caisse, rr(x0, -h - 36, L - cab + 16, h, R), c.red, { dx: 12 })
  p(caisse, `M ${xc} ${-h - 36 + R} Q ${xc} ${-h - 36} ${xc + R} ${-h - 36} H ${L / 2 - 86} Q ${L / 2 - 54} ${-h - 36} ${L / 2 - 40} ${-h} L ${L / 2 - 4} -150 Q ${L / 2} -138 ${L / 2} -124 V ${-36 - R * 0.6} Q ${L / 2} -36 ${L / 2 - R * 0.6} -36 H ${xc} Z`, mix(c.red, '#ffffff', 0.06), { dx: 12 })
  p(caisse, `M ${xc + 104} ${-h - 4} H ${L / 2 - 84} L ${L / 2 - 32} -146 H ${xc + 104} Z`, { 1: '#7fa3c8', 2: '#bcd6e4', 3: '#a8ecff', 4: '#c8f0ff' }[st], { lw: 9, dx: 10 })
  p(caisse, rr(xc + 24, -h - 4, 62, h - 142, mini ? 20 : 8), { 1: '#5f83aa', 2: '#a5c4d6', 3: '#a8ecff', 4: '#c8f0ff' }[st], { lw: 9, dx: 6 })
  // Le pompier à la fenêtre.
  const pom = svg('g', {}, caisse)
  p(pom, circ(xc + 56, -h + 50, 20, 22), '#e8b48c', { lw: 6, flat: true })
  p(pom, `M ${xc + 30} ${-h + 42} C ${xc + 32} ${-h + 10} ${xc + 80} ${-h + 10} ${xc + 82} ${-h + 42} Z`, '#ffc22e', { lw: 6, flat: true })
  const nb = mini ? 2 : 4
  for (let i = 0; i < nb; i++) {
    const w = (L - cab - 50) / nb - 14
    p(caisse, rr(x0 + 26 + i * (w + 14), -h - 12, w, h - 116, mini ? 24 : 8), { 1: '#8d99ac', 2: '#d9d4c6', 3: '#eef2ff', 4: '#fff5fa' }[st], { lw: 8, dx: 8 })
    if (st === 1 || st === 3) for (let k = 1; k < 4; k++) svg('path', { d: `M ${x0 + 32 + i * (w + 14)} ${-h - 12 + (k * (h - 116)) / 4} h ${w - 12}`, stroke: st === 3 ? INK : '#5c677a', 'stroke-width': st === 3 ? 5 : 3, opacity: 0.6 }, caisse)
  }
  p(caisse, rr(x0 + 4, -104, L - 10, 30, 4), { 1: '#e6dcc8', 2: '#f6ecd4', 3: '#ffffff', 4: '#ffffff' }[st], { flat: true, lw: 6 })
  if (!mini) for (let i = 0; i < Math.floor(L / 44); i++) svg('path', { d: `M ${x0 + 14 + i * 44} -76 l 14 -26 h 14 l -14 26 Z`, fill: { 1: '#d69a34', 2: '#e8a83c', 3: '#ffc22e' }[st] }, caisse)
  txt(caisse, mini ? '18' : 'POMPIERS', { x: xc + (mini ? 66 : 128), y: -114, 'font-size': mini ? 40 : 28, fill: '#fff' })
  p(caisse, circ(L / 2 - 12, -70, 13, 16), '#fff2b8', { lw: 7, flat: true })
  const beams = st === 1 || st === 3 ? svg('path', { d: `M ${L / 2} -74 L ${L / 2 + 420} -150 V 20 Z`, fill: lg([[0, '#fff0c0', 0.6], [1, '#fff0c0', 0]], [0, 0, 1, 0]) }, g) : null
  // Les gyrophares.
  const gy = [xc + 34, L / 2 - 110].map((x) => {
    const q = svg('g', {}, caisse)
    p(q, rr(x, -h - 72, 58, 38, 18), '#2f7bff', { lw: 9, dx: 6 })
    return { x: x + 29, halo: glow(caisse, x + 29, -h - 60, st === 1 ? 260 : 170, '#5aa0ff', st === 2 ? 0.0 : 0.95) , q }
  })
  const wr = mini ? 66 : { 1: 50, 2: 54, 3: 64 }[st]
  const wheels = (mini ? [x0 + 120, L / 2 - 110] : [x0 + 110, x0 + 236, L / 2 - 118]).map((x) => {
    const w = svg('g', {}, g)
    p(w, circ(0, 0, wr), { 1: '#12151f', 2: '#33303f', 3: '#3a3450', 4: '#5c4a86' }[st], { dx: 8 })
    const s = svg('g', {}, w)
    p(s, circ(0, 0, wr * 0.52), { 1: '#8e99ac', 2: '#e9dfca', 3: '#ffffff', 4: '#ffe45c' }[st], { lw: 6, flat: true })
    for (let i = 0; i < 5; i++) svg('circle', { cx: Math.cos(i * 1.257) * wr * 0.32, cy: Math.sin(i * 1.257) * wr * 0.32, r: wr * 0.09, fill: '#33303f' }, s)
    return { w, s, x }
  })
  return {
    g,
    update(t) {
      const b = { 1: 2, 2: 3, 3: 12, 4: 9 }[st]
      const o = b * Math.sin(t * 13)
      const sq = st > 2 ? 0.03 * Math.sin(t * 13 + 0.6) : 0
      caisse.setAttribute('transform', `translate(0 ${(o - b).toFixed(1)}) rotate(${(st === 3 ? -1.6 + Math.sin(t * 6.5) : st === 4 ? 1.2 * Math.sin(t * 6.5) : 0).toFixed(2)}) scale(${(1 + sq).toFixed(4)} ${(1 - sq).toFixed(4)})`)
      wheels.forEach((w) => { w.w.setAttribute('transform', `translate(${w.x} -46)`); w.s.setAttribute('transform', `rotate(${(t * 620) % 360})`) })
      gy.forEach((e, i) => { const on = Math.floor(t * 6) % 2 === i; e.halo.setAttribute('opacity', on ? 1 : 0.08); e.q.setAttribute('opacity', on ? 1 : 0.65) })
      if (beams) beams.setAttribute('opacity', 0.8 + 0.1 * Math.sin(t * 20))
    },
  }
}

export function ville(st, parent) {
  const g = svg('g', {}, parent)
  const c = PAL[st]
  svg('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: lg(c.sky) }, g)
  const p = (par, d, col, o) => paint(st, par, d, col, o)
  if (st === 1) { glow(g, 800, 1050, 700, '#ffb070', 0.55); glow(g, 250, 420, 260, '#dfe8ff', 0.5); svg('circle', { cx: 250, cy: 420, r: 62, fill: '#eef2ff' }, g) }
  if (st === 2) p(g, circ(820, 470, 120), '#f6ecd4')
  if (st === 3) { for (let i = 0; i < 9; i++) svg('path', { d: `M 540 1100 L ${540 + 2200 * Math.cos(i * 0.7)} ${1100 + 2200 * Math.sin(i * 0.7)} L ${540 + 2200 * Math.cos(i * 0.7 + 0.35)} ${1100 + 2200 * Math.sin(i * 0.7 + 0.35)} Z`, fill: '#ffffff', opacity: 0.08 }, g); p(g, circ(820, 480, 100), '#fff3a0') }
  if (st === 4) p(g, circ(840, 470, 100), '#ffd84a')
  const clouds = (st === 2 || st >= 3) ? [[160, 560, 1], [760, 720, 0.8], [1200, 540, 0.9]].map(([x, y, s]) => {
    const q = svg('g', {}, g)
    p(q, `${circ(-70, 0, 52)} ${circ(0, -26, 70)} ${circ(76, 0, 54)} ${rr(-116, 0, 240, 54, 26)}`, st === 3 ? '#ffd0f0' : '#ffffff')
    return { q, x, y, s }
  }) : []
  const base = 1240
  const layers = [0, 1, 2].map((k) => {
    const r = rng(11 + k)
    const q = svg('g', {}, g)
    let x = -300
    while (x < 2300) {
      const w = 120 + r() * 110
      const h = (st === 4 ? [420, 300, 170] : [640, 470, 260])[k] * (0.6 + r() * 0.6)
      const X = Math.round(x)
      const top = base - h
      const d = st === 4 ? rr(X, top, w, h + 60, 50) : st === 3 ? `M ${X} ${base + 20} L ${X - 14} ${top} L ${X + w * 0.5} ${top - 26} L ${X + w + 14} ${top} L ${X + w} ${base + 20} Z` : `M ${X} ${base + 20} V ${top} H ${X + w} V ${base + 20} Z`
      p(q, d, c.b[k], { lw: 8, dx: 16 })
      for (let j = 0; j < h / 62 - 1; j++) for (let i = 0; i < 3; i++) if (r() > (st === 1 ? 0.6 : 0.45)) svg('rect', { x: X + w * (0.17 + i * 0.26), y: top + 34 + j * 62, width: w * 0.15, height: 30, rx: st === 4 ? 9 : 2, fill: c.win, opacity: st === 1 ? 0.35 + 0.2 * k : 0.9 }, q)
      x += w + (st === 2 ? 4 : 12)
    }
    if (st === 1) svg('rect', { x: -300, y: base - 420, width: 2700, height: 460, fill: lg([[0, '#c98a5c', 0], [1, '#c98a5c', 0.26 - k * 0.06]]) }, q)
    return q
  })
  if (st === 2) p(g, 'M -200 1236 L 200 1226 L 520 1240 L 900 1228 L 1300 1240 V 2200 H -200 Z', c.road)
  else p(g, 'M -200 1236 H 1300 V 2200 H -200 Z', c.road, { flat: st === 1 })
  if (st === 1) { svg('rect', { x: -200, y: 1236, width: 1500, height: 380, fill: lg([[0, '#c98a5c', 0.42], [1, '#c98a5c', 0]]) }, g) }
  const marks = Array.from({ length: 7 }, () => { const m = svg('g', {}, g); p(m, rr(0, 0, 150, st === 1 ? 10 : 22, st === 1 ? 3 : 10), st === 4 ? '#ffffff' : '#f4ead0', { flat: true, lw: 0 }); return m })
  const cam = camion(st, g)
  const r = rng(5)
  const rain = st === 1 ? Array.from({ length: 60 }, () => ({ e: svg('path', { d: 'M 0 0 L -9 46', stroke: '#cfe0ff', 'stroke-width': 2.4, opacity: 0.34 }, g), x: r() * 1300, y: r() * 1900, v: 1300 + r() * 500 })) : []
  const puffs = st >= 2 ? Array.from({ length: 6 }, (_, i) => { const e = svg('g', {}, g); p(e, `${circ(0, 0, 34)} ${circ(34, -14, 26)} ${circ(-30, -10, 24)}`, st === 2 ? '#e9e0cc' : '#ffffff', { lw: 7 }); return { e, i } }) : []
  return {
    g,
    update(t) {
      layers.forEach((q, k) => q.setAttribute('transform', `translate(${(-((t * [30, 80, 170][k]) % 1000)).toFixed(1)} 0)`))
      clouds.forEach((e) => e.q.setAttribute('transform', `translate(${(((e.x - t * 20) % 1400) + 1400) % 1400 - 140} ${e.y}) scale(${e.s})`))
      marks.forEach((m, i) => m.setAttribute('transform', `translate(${((((i * 240 - t * 900) % 1680) + 1680) % 1680 - 300).toFixed(1)} 1452)`))
      const S = { 1: 1.12, 2: 1.12, 3: 1.14, 4: 1.45 }[st]
      const hop = st === 3 ? 60 * Math.max(0, Math.sin((t - 0.35) * 4.2)) : 0
      cam.g.setAttribute('transform', `translate(${(520 + 26 * Math.sin(t * 1.4)).toFixed(1)} ${(1392 - hop).toFixed(1)}) scale(${S})`)
      cam.update(t)
      rain.forEach((d) => d.e.setAttribute('transform', `translate(${(((d.x - t * 260) % 1300) + 1300) % 1300} ${(d.y + t * d.v) % 1980})`))
      puffs.forEach(({ e, i }) => { const u = (t * 1.6 + i / 6) % 1; e.setAttribute('transform', `translate(${(110 - u * 260).toFixed(1)} ${(1380 - u * 90).toFixed(1)}) scale(${(0.3 + u * 1.1).toFixed(3)})`); e.setAttribute('opacity', (1 - u).toFixed(3)) })
    },
  }
}

/** Fond du tribunal. */
export function salle(st, parent, P) {
  const g = svg('g', {}, parent)
  const c = PAL[st]
  const [a, b] = P ? c.proc : c.avo
  const p = (par, d, col, o) => paint(st, par, d, col, o)
  const R = (x, y, w, h, fill, o = {}) => svg('rect', { x, y, width: w, height: h, fill, ...o }, g)
  let up = () => {}
  if (st === 1) {
    R(-200, -200, 1480, 2400, lg([[0, dk(1, a, 0.5)], [0.5, b], [1, dk(1, a, 0.4)]]))
    for (const x of [-30, 330, 690, 1050]) { R(x - 40, -200, 80, 1500, lg([[0, dk(1, b, 0.1)], [0.35, lt(b, 0.16)], [1, dk(1, a, 0.5)]], [0, 0, 1, 0])) }
    for (const x of [70, 430, 790]) { svg('path', { d: `M ${x} 1080 V 420 A 110 150 0 0 1 ${x + 220} 420 V 1080 Z`, fill: lg([[0, P ? '#dcebff' : '#ffe6bd'], [1, P ? '#7f9fca' : '#c98a52']]) }, g); svg('path', { d: `M ${x + 110} 270 V 1080 M ${x} 560 H ${x + 220} M ${x} 800 H ${x + 220}`, stroke: dk(1, a, 0.35), 'stroke-width': 10 }, g) }
    const sh = [0, 1, 2].map((i) => svg('path', { d: `M ${90 + i * 360} 300 L ${300 + i * 360} 300 L ${-60 + i * 360} 1920 L ${-460 + i * 360} 1920 Z`, fill: lg([[0, P ? '#dcebff' : '#ffdca8', 0.4], [1, '#ffffff', 0]]), style: 'mix-blend-mode:screen' }, g))
    R(-200, 1120, 1480, 1000, lg([[0, dk(1, P ? '#4a5570' : '#6a3f2a', 0.1)], [1, dk(1, a, 0.75)]]))
    R(-200, 1108, 1480, 22, P ? '#8fa6c8' : '#d6a066')
    for (let i = 0; i < 5; i++) svg('rect', { x: -60 + i * 260, y: 1190, width: 210, height: 640, fill: 'none', stroke: '#000', 'stroke-width': 6, opacity: 0.25 }, g)
    const r = rng(3)
    const du = Array.from({ length: 34 }, () => ({ e: svg('circle', { r: 1.5 + r() * 3, fill: '#fff4dc' }, g), x: r() * 1080, y: r() * 1500, f: r() * 9 }))
    up = (t) => { sh.forEach((e, i) => e.setAttribute('opacity', (0.75 + 0.2 * Math.sin(t * 0.8 + i)).toFixed(3))); du.forEach((d) => { d.e.setAttribute('cx', (d.x + 30 * Math.sin(t * 0.5 + d.f)).toFixed(1)); d.e.setAttribute('cy', ((d.y + t * 16) % 1500).toFixed(1)); d.e.setAttribute('opacity', (0.35 + 0.35 * Math.sin(t * 1.5 + d.f)).toFixed(3)) }) }
  } else if (st === 2) {
    R(-200, -200, 1480, 2400, b)
    const ar = [0, 1, 2, 3].map((k) => { const q = svg('g', {}, g); p(q, `M ${-160 + k * 70} 2200 V ${900 - k * 60} C ${-160 + k * 70} ${260 + k * 60} ${1240 - k * 70} ${260 + k * 60} ${1240 - k * 70} ${900 - k * 60} V 2200 Z`, mix(b, k % 2 ? a : '#f6ecd4', 0.18 + k * 0.17)); return q })
    p(g, 'M -200 1180 L 300 1172 L 760 1184 L 1300 1174 V 2200 H -200 Z', P ? '#3f566f' : '#6e3f38')
    p(g, 'M -200 1160 L 340 1154 L 800 1166 L 1300 1156 V 1204 L 700 1212 L -200 1202 Z', '#e8c88c')
    for (let i = 0; i < 4; i++) p(g, `M ${-30 + i * 300} 1280 h 220 v 420 h -220 Z`, P ? '#4b6581' : '#7e4a42')
    up = (t) => ar.forEach((q, k) => q.setAttribute('transform', `translate(${(4 * Math.sin(t * 1.2 + k)).toFixed(1)} ${(3 * Math.cos(t + k)).toFixed(1)})`))
  } else if (st === 3) {
    R(-200, -200, 1480, 2400, a)
    const sun = svg('g', {}, g)
    for (let i = 0; i < 14; i++) { const u = (i * Math.PI) / 7; svg('path', { d: `M 0 0 L ${1900 * Math.cos(u)} ${1900 * Math.sin(u)} L ${1900 * Math.cos(u + 0.224)} ${1900 * Math.sin(u + 0.224)} Z`, fill: b }, sun) }
    for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) svg('circle', { cx: i * 74 + (j % 2) * 37, cy: 1160 - j * 60, r: 21 - j * 2.2, fill: '#fff', opacity: 0.2 }, g)
    p(g, 'M -200 1420 Q 540 1380 1300 1420 V 2200 H -200 Z', P ? '#5a48c8' : '#c8401e')
    p(g, 'M -200 1392 Q 540 1352 1300 1392 V 1440 Q 540 1400 -200 1440 Z', '#ffe45c')
    up = (t) => sun.setAttribute('transform', `translate(540 1000) rotate(${(t * 14).toFixed(2)})`)
  } else {
    R(-200, -200, 1480, 2400, lg([[0, a], [0.62, b], [1, a]]))
    const cl = [[140, 1010, 1], [930, 930, 1.1], [60, 1330, 0.8], [1000, 1290, 0.8]].map(([x, y, s]) => { const q = svg('g', {}, g); p(q, `${circ(-70, 0, 52)} ${circ(0, -26, 70)} ${circ(76, 0, 54)} ${rr(-116, 0, 240, 54, 26)}`, '#ffffff'); return { q, x, y, s } })
    const pod = svg('g', { transform: 'translate(0 34)' }, g)
    svg('ellipse', { cx: 540, cy: 1640, rx: 500, ry: 130, fill: '#7a4ab0', opacity: 0.18 }, pod)
    p(pod, `M 120 1560 V 1630 A 420 110 0 0 0 960 1630 V 1560 Z`, P ? '#7fa8f0' : '#ff9a6a')
    p(pod, circ(540, 1560, 420, 110), P ? '#cfe0ff' : '#ffd9b8')
    p(pod, circ(540, 1556, 330, 80), '#ffffff', { flat: true })
    up = (t) => cl.forEach((e, i) => e.q.setAttribute('transform', `translate(${e.x + 14 * Math.sin(t * 0.8 + i)} ${e.y + 10 * Math.sin(t * 1.3 + i * 2)}) scale(${e.s})`))
  }
  return { g, update: up }
}

/** La carte : 920 × 500, centrée. */
export function carte(st, parent) {
  const g = svg('g', {}, parent)
  const p = (par, d, col, o) => paint(st, par, d, col, o)
  const bg = { 1: '#10203c', 2: '#e9dfc6', 3: '#8ee05a', 4: '#c6f3d8' }[st]
  const rd = { 1: '#2c4a78', 2: '#ffffff', 3: '#ffffff', 4: '#ffffff' }[st]
  svg('rect', { x: -600, y: -400, width: 1200, height: 800, fill: bg }, g)
  svg('path', { d: 'M -600 170 C -300 80 -100 260 160 170 S 460 200 600 120', fill: 'none', stroke: { 1: '#1f4f86', 2: '#8fb8cc', 3: '#3ab8ff', 4: '#9adcff' }[st], 'stroke-width': 54 }, g)
  const roads = ['M -600 -110 H 600', 'M -600 40 H 600', 'M -330 -400 V 400', 'M -80 -400 V 400', 'M 190 -400 V 400', 'M 400 -400 V 400', 'M -600 -250 H 600']
  roads.forEach((d) => svg('path', { d, stroke: rd, 'stroke-width': st === 1 ? 7 : 26, opacity: st === 1 ? 0.7 : 1 }, g))
  const r = rng(8)
  if (st > 1) for (let i = 0; i < 12; i++) { const x = [-450, -205, 55, 295][i % 4]; const y = [-180, -35, 110][Math.floor(i / 4)]; if (Math.abs(x) < 60 && y === -35) continue; p(g, st === 4 ? circ(x, y, 26) : rr(x - 32, y - 24, 64, 44, 6), { 2: ['#d9895f', '#7fa07c', '#c9b48a'], 3: ['#ff8a5a', '#2fb84a', '#ffc22e'], 4: ['#8fe0b0', '#ffb8d0', '#ffe08a'] }[st][Math.floor(r() * 3)], { lw: 6, dx: 8 }) }
  const A = [[-330, 150], [-330, 40], [-60, 40]]
  const B = [[560, -180], [400, -180], [400, -110], [190, -110], [190, 40], [-20, 40]]
  const mk = (pts, col) => {
    const d = `M ${pts.map((q) => q.join(' ')).join(' L ')}`
    let len = 0
    const cum = [0]
    for (let i = 1; i < pts.length; i++) cum.push((len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])))
    const e = svg('path', { d, fill: 'none', stroke: col, 'stroke-width': st === 1 ? 11 : 18, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': `${len} 3000` }, g)
    return { e, len, at: (k) => { const z = k * len; let i = 1; while (i < cum.length - 1 && cum[i] < z) i++; const u = Math.min(1, (z - cum[i - 1]) / (cum[i] - cum[i - 1])); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u] } }
  }
  const la = mk(A, { 1: '#e8545a', 2: '#e2543f', 3: '#ff2f3a', 4: '#ff5a62' }[st])
  const lb = mk(B, { 1: '#6ab4ff', 2: '#3f78a8', 3: '#2f6bff', 4: '#6a8cff' }[st])
  const home = G(g, -40, 34)
  if (st === 1) glow(home, 0, -20, 150, '#ffce7a', 0.8)
  p(home, rr(-40, -44, 80, 66, st === 4 ? 20 : 4), { 1: '#f2d3a0', 2: '#fbf4e4', 3: '#fff', 4: '#fff' }[st], { lw: 9, dx: 10 })
  p(home, st === 4 ? 'M -60 -40 Q -50 -52 -8 -92 Q 0 -100 8 -92 Q 50 -52 60 -40 Q 0 -28 -60 -40 Z' : 'M -58 -40 L 0 -96 L 58 -40 Z', { 1: '#c98a4a', 2: '#d8432f', 3: '#ff8a1e', 4: '#ff9ac0' }[st], { lw: 9, dx: 10 })
  p(home, rr(-12, -16, 24, 38, 4), '#7a4a34', { flat: true, lw: 5 })
  const pin = (col, s) => { const q = svg('g', {}, g); p(q, circ(0, 0, 38), '#ffffff', { lw: 9, flat: st === 1 }); p(q, circ(0, 0, 30), col, { flat: true, lw: 0 }); txt(q, s, { y: 12, 'font-size': 34, fill: '#fff' }); return q }
  const pa = pin('#e2343f', '18')
  const pb = pin('#2f6bff', '+')
  const badge = (x, y, col, h, v) => { const q = svg('g', {}, g); const i = svg('g', {}, q); p(i, rr(-150, -74, 300, 148, { 1: 4, 2: 2, 3: 22, 4: 46 }[st]), st === 1 ? '#0b1428' : '#ffffff', { lw: 11 }); txt(i, h, { y: -30, 'font-size': 32, fill: st === 1 ? lt(col, 0.4) : col }); txt(i, v, { y: 48, 'font-size': 82, fill: st === 1 ? '#fff' : col }); return { q, x, y } }
  const b1 = badge(-290, -160, { 1: '#e8545a', 2: '#d8432f', 3: '#ff2f3a', 4: '#ff5a62' }[st], 'CAMION', '4 MIN')
  const b2 = badge(282, 160, { 1: '#6ab4ff', 2: '#3f78a8', 3: '#2f6bff', 4: '#5a7cff' }[st], 'AMBULANCE', '40 MIN')
  const cl = (x) => Math.max(0, Math.min(1, x))
  return { g, update(t, a, b) {
    const ka = cl((t - a + 0.4) / 0.8), kb = cl((t - b + 0.8) / 3) * 0.32 + 0.04
    la.e.setAttribute('stroke-dashoffset', la.len * (1 - ka)); lb.e.setAttribute('stroke-dashoffset', lb.len * (1 - kb))
    const [x, y] = la.at(ka), [u, v] = lb.at(kb)
    pa.setAttribute('transform', `translate(${x} ${y})`); pb.setAttribute('transform', `translate(${u} ${v})`)
    for (const [e, t0] of [[b1, a], [b2, b]]) { const k = cl((t - t0 + 0.05) / 0.25); const s = k <= 0 ? 0.001 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; show(e.q, k > 0); e.q.setAttribute('transform', `translate(${e.x} ${e.y}) scale(${Math.max(0.001, s).toFixed(3)}) rotate(${st === 1 ? 0 : -3})`) }
  } }
}
