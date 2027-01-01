/**
 * Les bêtes de « La vétérinaire » : le labrador, le chien guide, le chat.
 * Même dessin que les personnages : aplats, ombre propre, liseré de lumière.
 */
import { G, svg } from './kit.js'
import { dark, lite, mix, part } from './personnage.js'

const INK = '#20122e'
const f1 = (n) => +n.toFixed(1)
const O = (x, y, rx, ry = rx) => `M ${f1(x - rx)} ${f1(y)} a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`

/** Chien de face. Origine au sol. `pose` : 'assis' ou 'couche'. */
export function makeDog(parent, { color = '#eebc68', rim = '#ffffff', pose = 'assis', harnais = false, collier = '#e5344e' } = {}) {
  const root = svg('g', {}, parent)
  const deep = dark(color, 0.26)
  const pale = lite(color, 0.42)
  const tail = svg('g', {}, root)
  const body = svg('g', {}, root)
  const sit = pose === 'assis'
  if (sit) {
    part(tail, 'M 0 0 C 60 -10 110 -50 120 -110 C 126 -140 96 -146 88 -120 C 74 -70 40 -44 -10 -40 Z', deep, { rim, dx: 10, dy: 4 })
    for (const s of [-1, 1]) part(body, `M ${s * 40} 0 C ${s * 40} -120 ${s * 150} -140 ${s * 152} -50 C ${s * 152} -10 ${s * 130} 4 ${s * 100} 4 Z`, s > 0 ? deep : dark(color, 0.12), { rim: s > 0 ? rim : null, dx: 14, dy: 4 })
    const b = part(body, 'M 0 -330 C 90 -330 104 -220 112 -130 C 118 -40 90 0 0 0 C -90 0 -118 -40 -112 -130 C -104 -220 -90 -330 0 -330 Z', color, { rim, dx: 30, dy: 6 })
    svg('path', { d: 'M 0 -300 C 56 -290 62 -200 50 -130 C 36 -80 -36 -80 -50 -130 C -62 -200 -56 -290 0 -300 Z', fill: pale, opacity: 0.8 }, b.q)
    for (const s of [-1, 1]) part(body, `M ${s * 18} -150 C ${s * 14} -90 ${s * 14} -40 ${s * 8} -8 C ${s * 6} 12 ${s * 84} 14 ${s * 80} -10 C ${s * 76} -60 ${s * 86} -100 ${s * 84} -150 Z`, s > 0 ? dark(color, 0.08) : color, { dx: 12, dy: 2, sh: 0.22 })
    for (const s of [-1, 1]) for (const k of [28, 48, 66]) svg('path', { d: `M ${s * k} -14 v 14`, stroke: deep, 'stroke-width': 5, 'stroke-linecap': 'round' }, body)
  } else {
    part(tail, 'M 250 -40 C 320 -30 390 -60 410 -96 C 420 -120 392 -128 378 -108 C 350 -76 300 -78 250 -90 Z', deep, { rim, dx: 8, dy: 4 })
    const b = part(body, 'M -120 0 C -150 -110 -60 -190 70 -186 C 220 -182 300 -110 292 -40 C 288 -8 262 0 230 0 Z', color, { rim, dx: 30, dy: 12 })
    svg('path', { d: 'M 150 0 C 140 -80 250 -90 270 -30', fill: 'none', stroke: deep, 'stroke-width': 9, 'stroke-linecap': 'round' }, b.q)
    part(body, 'M 150 6 C 150 -30 250 -34 262 -6 C 266 10 250 12 230 12 H 170 C 156 12 150 12 150 6 Z', color, { dx: 8, dy: 6 })
    for (const s of [-1, 1]) part(body, `M ${s * 26} -52 C ${s * 100} -60 ${s * 160} -30 ${s * 158} -6 C ${s * 156} 14 ${s * 120} 14 ${s * 96} 12 L ${s * 20} 8 Z`, s > 0 ? dark(color, 0.08) : color, { dx: 8, dy: 8 })
  }
  const hx = 0
  const hy = sit ? -330 : -74
  if (harnais) {
    if (sit) {
      part(body, 'M -108 -196 C -60 -160 60 -160 108 -196 L 112 -146 C 60 -112 -60 -112 -112 -146 Z', '#ffffff', { dx: 14, dy: 4, sh: 0.18 })
      svg('path', { d: 'M -100 -166 C -56 -134 56 -134 104 -166', fill: 'none', stroke: '#ffb020', 'stroke-width': 14 }, body)
    } else {
      part(body, 'M 60 -196 C 116 -194 118 -20 108 2 L 58 2 C 72 -60 74 -140 44 -190 Z', '#ffffff', { dx: 12, dy: 4, sh: 0.18 })
      svg('path', { d: 'M 82 -186 C 96 -130 96 -50 84 0', fill: 'none', stroke: '#ffb020', 'stroke-width': 14 }, body)
      svg('path', { d: 'M 66 -182 C 60 -270 150 -330 190 -300 C 220 -276 170 -210 112 -176', fill: 'none', stroke: '#dfe6f4', 'stroke-width': 13, 'stroke-linecap': 'round' }, body)
    }
  }
  if (sit) part(body, `M -72 ${hy + 30} C -40 ${hy + 66} 40 ${hy + 66} 72 ${hy + 30} L 74 ${hy + 58} C 40 ${hy + 94} -40 ${hy + 94} -74 ${hy + 58} Z`, collier, { dx: 10, dy: 2 })
  if (sit) svg('circle', { cx: 0, cy: hy + 92, r: 15, fill: '#ffd23f', stroke: '#b8861c', 'stroke-width': 4 }, body)
  // La tête.
  const head = svg('g', {}, root)
  const earB = [-1, 1].map((s) => {
    const g = svg('g', {}, head)
    part(g, `M ${s * 62} -150 C ${s * 120} -172 ${s * 158} -110 ${s * 146} -40 C ${s * 140} 0 ${s * 104} 4 ${s * 92} -30 Z`, s > 0 ? dark(deep, 0.1) : deep, { rim: s > 0 ? rim : null, dx: 10, dy: 4 })
    return g
  })
  const hd = part(head, 'M 0 -176 C 74 -176 108 -128 106 -70 C 104 -24 78 6 66 26 C 50 52 24 60 0 60 C -24 60 -50 52 -66 26 C -78 6 -104 -24 -106 -70 C -108 -128 -74 -176 0 -176 Z', color, { rim, dx: 26, dy: 6, sh: 0.22 })
  svg('path', { d: 'M 0 -160 C 12 -120 16 -80 26 -60 L -26 -60 C -16 -80 -12 -120 0 -160 Z', fill: pale, opacity: 0.55 }, hd.q)
  const F = svg('g', {}, head)
  const lang = svg('path', { d: 'M -20 26 C -22 74 22 74 20 26 Z', fill: '#ff7a88', stroke: dark('#ff7a88', 0.3), 'stroke-width': 4 }, F)
  part(F, 'M 0 -58 C 46 -58 66 -22 58 8 C 52 34 24 38 0 26 C -24 38 -52 34 -58 8 C -66 -22 -46 -58 0 -58 Z', pale, { dx: 12, dy: 5, sh: 0.16 })
  svg('path', { d: 'M 0 -18 V 10 M 0 10 C -8 28 -34 28 -42 12 M 0 10 C 8 28 34 28 42 12', fill: 'none', stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round' }, F)
  svg('path', { d: 'M -28 -50 C -20 -62 20 -62 28 -50 C 30 -34 12 -18 0 -18 C -12 -18 -30 -34 -28 -50 Z', fill: INK }, F)
  svg('ellipse', { cx: -10, cy: -48, rx: 8, ry: 5, fill: '#fff', opacity: 0.7 }, F)
  const eyes = [-1, 1].map((s) => {
    const g = G(F, s * 50, -88)
    const op = svg('g', {}, g)
    if (mix(color, '#000000', 0) && parseInt(color.slice(1, 3), 16) < 0x80) svg('ellipse', { rx: 20, ry: 22, fill: lite(color, 0.35) }, op)
    svg('ellipse', { rx: 13, ry: 17, fill: INK }, op)
    svg('circle', { cx: -4, cy: -6, r: 5.5, fill: '#fff' }, op)
    const sh = svg('path', { d: 'M -18 2 Q 0 16 18 2', fill: 'none', stroke: parseInt(color.slice(1, 3), 16) < 0x80 ? lite(color, 0.45) : INK, 'stroke-width': 8, 'stroke-linecap': 'round' }, g)
    const br = svg('path', { fill: 'none', stroke: deep, 'stroke-width': 9, 'stroke-linecap': 'round' }, g)
    return { op, sh, br, s }
  })
  return {
    root, head,
    /** tilt : tête penchée ; triste : sourcils ; dort : yeux clos ; joie : langue et queue. */
    update(t, { x = 0, y = 0, scale = 1, tilt = 0, dx = 0, dy = 0, triste = 0, dort = false, joie = 0, seed = 0, souffle = 1 } = {}) {
      root.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) scale(${scale})`)
      const b = Math.sin(t * 2.2 + seed) * souffle
      body.setAttribute('transform', `scale(${(1 + b * 0.008).toFixed(4)} ${(1 + b * 0.012).toFixed(4)})`)
      head.setAttribute('transform', `translate(${f1(hx + dx)} ${f1(hy + dy - b * 3)}) rotate(${f1(tilt + Math.sin(t * 1.3 + seed) * 1.4 * souffle)})`)
      tail.setAttribute('transform', sit ? `translate(86 -36) rotate(${f1(joie ? Math.sin(t * 16) * 26 : Math.sin(t * 2) * 5)})` : `translate(0 ${f1(joie ? -Math.abs(Math.sin(t * 8)) * 20 : 0)})`)
      earB.forEach((e, i) => e.setAttribute('transform', `rotate(${f1((i ? -1 : 1) * (joie * 6 * Math.sin(t * 9) - triste * 5))} ${i ? 70 : -70} -140)`))
      lang.setAttribute('transform', `scale(1 ${joie ? (0.9 + 0.2 * Math.sin(t * 14)).toFixed(3) : 0.001})`)
      const bl = (t + seed) % 3.3 < 0.13
      for (const e of eyes) {
        const c = dort || bl
        e.op.setAttribute('display', c ? 'none' : 'inline')
        e.sh.setAttribute('display', c ? 'inline' : 'none')
        const k = triste * 12
        e.br.setAttribute('d', `M ${-e.s * 16} ${f1(-34 - k)} L ${e.s * 14} ${f1(-32 + k * 0.6)}`)
      }
    },
  }
}

/** Un chat assis, de face. */
export function makeCat(parent, { color = '#8d86b8', rim = '#fff' } = {}) {
  const root = svg('g', {}, parent)
  const tail = part(root, 'M 60 -20 C 150 -10 170 -90 140 -140 C 130 -156 108 -146 116 -128 C 130 -90 110 -56 56 -56 Z', dark(color, 0.2), { rim, dx: 8 })
  const b = part(root, 'M 0 -200 C 60 -200 88 -100 86 -40 C 84 -6 60 0 0 0 C -60 0 -84 -6 -86 -40 C -88 -100 -60 -200 0 -200 Z', color, { rim, dx: 20 })
  svg('ellipse', { cy: -90, rx: 34, ry: 60, fill: lite(color, 0.5), opacity: 0.8 }, b.q)
  const h = svg('g', {}, root)
  for (const s of [-1, 1]) {
    part(h, `M ${s * 26} -76 L ${s * 74} -128 L ${s * 84} -40 Z`, s > 0 ? dark(color, 0.15) : color, { rim: s > 0 ? rim : null, dx: 6 })
    svg('path', { d: `M ${s * 46} -78 L ${s * 68} -104 L ${s * 72} -58 Z`, fill: '#ff9fb0' }, h)
  }
  part(h, O(0, -30, 88, 70), color, { rim, dx: 18 })
  svg('path', { d: 'M -12 -98 V -70 M 12 -98 V -70 M 0 -100 V -64', stroke: dark(color, 0.4), 'stroke-width': 7, 'stroke-linecap': 'round' }, h)
  const eyes = [-1, 1].map((s) => {
    const g = G(h, s * 36, -36)
    svg('ellipse', { rx: 16, ry: 18, fill: '#ffe27a' }, g)
    const p = svg('ellipse', { rx: 6, ry: 15, fill: INK }, g)
    return { g, p }
  })
  svg('path', { d: 'M -8 -14 H 8 L 0 -4 Z', fill: '#ff8fa0' }, h)
  svg('path', { d: 'M 0 -4 C -4 8 -18 8 -22 0 M 0 -4 C 4 8 18 8 22 0 M -40 -6 L -92 -16 M -40 4 L -90 10 M 40 -6 L 92 -16 M 40 4 L 90 10', fill: 'none', stroke: INK, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, h)
  return {
    root,
    update(t, { x = 0, y = 0, scale = 1, look = 0, seed = 0 } = {}) {
      root.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`)
      h.setAttribute('transform', `translate(0 -196) rotate(${f1(Math.sin(t * 0.9 + seed) * 4)})`)
      tail.g.setAttribute('transform', `rotate(${f1(Math.sin(t * 2.1 + seed) * 9)} 60 -30)`)
      eyes.forEach((e) => {
        e.g.setAttribute('transform', `translate(${e === eyes[0] ? -36 : 36} -36) scale(1 ${(t + seed) % 3.7 < 0.12 ? 0.1 : 1})`)
        e.p.setAttribute('cx', f1(look * 7))
      })
    },
  }
}
