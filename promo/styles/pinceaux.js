/** Un pinceau par style : même appel, matière différente. */
import { clip, lg, rg, svg } from '../incendie/kit.js'
const hx = (h) => { const a = parseInt(h.slice(1), 16); return [(a >> 16) & 255, (a >> 8) & 255, a & 255] }
export const mix = (a, b, k) => `#${hx(a).map((x, i) => Math.round(x + (hx(b)[i] - x) * k).toString(16).padStart(2, '0')).join('')}`
export const INK = '#17121f'
export const DEEP = { 1: '#0b1226', 2: '#2a2036', 3: '#4a1f5c', 4: '#6a2f8c' }
export const dk = (st, c, k) => mix(c, DEEP[st], k)
export const lt = (c, k) => mix(c, '#fff3dc', k)

/** o.flat : petit détail sans relief ; o.lw : épaisseur du trait (style 3). */
export function paint(st, parent, d, color, o = {}) {
  const g = svg('g', {}, parent)
  const els = []
  const add = (at, p = g) => { const e = svg('path', { d, ...at }, p); els.push(e); return e }
  const clipped = () => { const c = clip([['path', { d }]]); els.push(c.els[0]); return svg('g', { 'clip-path': c.url }, g) }
  if (st === 1) {
    add({ fill: color })
    if (!o.flat) {
      add({ fill: lg([[0, '#fff0d6', 0.2], [0.4, '#0b1226', 0], [1, '#0b1226', o.doux ? 0.22 : 0.5]], [0, 0, 1, 0.35]) })
      if (o.rim) { const q = clipped(); add({ fill: 'none', stroke: lg([[0.62, o.rim, 0], [0.96, o.rim, 0.95]], [0, 0, 1, 0]), 'stroke-width': 13 }, q) }
    }
  } else if (st === 2) {
    if (!o.flat) {
      add({ fill: '#1a122a', opacity: 0.13, transform: 'translate(13 20)' })
      add({ fill: '#1a122a', opacity: 0.28, transform: 'translate(6 9)' })
    }
    add({ fill: color })
    if (!o.flat && !o.multi) { const q = clipped(); add({ fill: 'none', stroke: '#ffffff', 'stroke-width': 7, opacity: 0.34, transform: 'translate(1 2)' }, q) }
  } else if (st === 3) {
    if (o.lw !== 0) add({ fill: INK, stroke: INK, 'stroke-width': (o.lw ?? 13) * 2, 'stroke-linejoin': 'round' })
    if (o.flat) add({ fill: color })
    else {
      const q = clipped()
      add({ fill: dk(3, color, 0.3) }, q)
      add({ fill: color, transform: `translate(${-(o.dx ?? 20)} -8)` }, q)
    }
  } else {
    add({ fill: color })
    if (!o.flat) {
      add({ fill: lg([[0.3, dk(4, color, 0.7), 0], [1, dk(4, color, 0.7), o.doux ? 0.3 : 0.5]], [0.2, 0, 0.75, 1]) })
      add({ fill: rg([[0, '#fff', 0.62], [0.45, '#fff', 0.16], [1, '#fff', 0]], [0.32, 0.2, 0.42]) })
    }
  }
  return { g, set: (nd) => els.forEach((e) => e.setAttribute('d', nd)) }
}
export const rr = (x, y, w, h, r) => `M ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${x + r} Q ${x} ${y + h} ${x} ${y + h - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`
export const circ = (x, y, r, ry = r) => `M ${x - r} ${y} a ${r} ${ry} 0 1 1 ${2 * r} 0 a ${r} ${ry} 0 1 1 ${-2 * r} 0 Z`
/** Un trait épais (bras, doigts, traits du visage) dans la matière du style. */
export function line(st, parent, d, color, w, o = {}) {
  const g = svg('g', {}, parent)
  const at = { d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
  const L = []
  if (!o.flat && st === 2) L.push(svg('path', { ...at, stroke: '#1a122a', opacity: 0.24, 'stroke-width': w, transform: 'translate(6 9)' }, g))
  if (!o.flat && st === 3) L.push(svg('path', { ...at, stroke: INK, 'stroke-width': w + (o.ow ?? 26) }, g))
  L.push(svg('path', { ...at, stroke: color, 'stroke-width': w }, g))
  if (!o.flat && st !== 2) L.push(svg('path', { ...at, stroke: st === 4 ? '#ffffff' : '#fff0d6', opacity: st === 4 ? 0.3 : st === 1 ? 0.045 : 0.2, 'stroke-width': w * 0.3, transform: `translate(${-w * 0.2} ${-w * 0.12})` }, g))
  return { g, set: (nd) => L.forEach((e) => e.setAttribute('d', nd)) }
}
