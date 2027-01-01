/**
 * Boîte à outils SVG de la version « HD » : dégradés, volumes, lumières.
 * `vol()` donne du relief à une forme : ombre colorée, lumière douce et liseré
 * de contour, sans filtre (donc rapide à rendre).
 */
const NS = 'http://www.w3.org/2000/svg'
let uid = 0
export const defs = document.createElementNS(NS, 'defs')

export function svg(tag, attrs = {}, parent = null) {
  const el = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
  if (parent) parent.append(el)
  return el
}
export const G = (parent, x = 0, y = 0, s = 1, r = 0, extra = {}) => svg('g', { transform: `translate(${x} ${y}) rotate(${r}) scale(${s})`, ...extra }, parent)
const stops = (g, list) => {
  for (const [o, c, a = 1] of list) svg('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g)
}
const cache = new Map()
const memo = (key, make) => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}
/** Dégradé linéaire ; [x1, y1, x2, y2] en fractions de la forme. */
export const lg = (list, dir = [0, 0, 0, 1]) =>
  memo(`l${JSON.stringify([list, dir])}`, () => {
    const id = `k${uid++}`
    stops(svg('linearGradient', { id, x1: dir[0], y1: dir[1], x2: dir[2], y2: dir[3] }, defs), list)
    return `url(#${id})`
  })
export const rg = (list, c = [0.5, 0.5, 0.5]) =>
  memo(`r${JSON.stringify([list, c])}`, () => {
    const id = `k${uid++}`
    stops(svg('radialGradient', { id, cx: c[0], cy: c[1], r: c[2] }, defs), list)
    return `url(#${id})`
  })
export function clip(shapes) {
  const id = `c${uid++}`
  const c = svg('clipPath', { id }, defs)
  const els = shapes.map(([tag, at]) => svg(tag, at, c))
  return { url: `url(#${id})`, els }
}
export const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`
}
/** Halo lumineux (additif). */
export const glow = (parent, x, y, r, color, a = 0.8, ry = r) =>
  svg('ellipse', { cx: x, cy: y, rx: r, ry, fill: rg([[0, color, a], [0.35, color, a * 0.42], [1, color, 0]]), style: 'mix-blend-mode:screen' }, parent)
/** Ombre portée douce. */
export const soft = (parent, x, y, rx, ry, a = 0.5, color = '#050314') => svg('ellipse', { cx: x, cy: y, rx, ry, fill: rg([[0, color, a], [0.5, color, a * 0.55], [1, color, 0]]) }, parent)

export function vol(parent, d, color, { sh = 0.42, hi = 0.2, rim = null, rimA = 0.9, rimW = 20, side = 1, shc = '#160a34', top = 0.3 } = {}) {
  const g = svg('g', {}, parent)
  const els = []
  const add = (at, p = g) => els.push(svg('path', { d, ...at }, p))
  add({ fill: color })
  const X = side > 0 ? [0, 0, 1, 0.25] : [1, 0, 0, 0.25]
  if (sh) add({ fill: lg([[0.35, shc, 0], [1, shc, sh]], X) })
  if (hi) add({ fill: rg([[0, '#fff6df', hi], [1, '#fff6df', 0]], [side > 0 ? 0.28 : 0.72, top, 0.5]) })
  let rimEl = null
  if (rim) {
    const c = clip([['path', { d }]])
    els.push(c.els[0])
    const cg = svg('g', { 'clip-path': c.url }, g)
    rimEl = svg('path', { d, fill: 'none', stroke: lg([[0.55, rim, 0], [0.95, rim, rimA]], side > 0 ? [0, 0, 1, 0] : [1, 0, 0, 0]), 'stroke-width': rimW, style: 'mix-blend-mode:screen' }, cg)
    els.push(rimEl)
  }
  return { g, rimEl, set: (nd) => els.forEach((e) => e.setAttribute('d', nd)) }
}
export const txt = (parent, s, attrs) => {
  const el = svg('text', { 'text-anchor': 'middle', 'font-family': 'Figtree Variable', 'font-weight': 900, ...attrs }, parent)
  el.textContent = s
  return el
}
export const mono = (parent, s, attrs) => txt(parent, s, { 'font-family': 'DejaVu Sans Mono, monospace', 'font-weight': 700, ...attrs })
