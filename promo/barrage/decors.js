/**
 * Les décors de « Fissure ». La vallée est une seule maquette en coupe : le
 * barrage et sa salle de commande à gauche, la rivière et les deux rochers au
 * milieu, la ville à droite. Le niveau de l'eau et la lumière des maisons sont
 * des paramètres : quand Ingrid ferme, l'un descend et l'autre s'éteint.
 */
import { clamp, ease, lerp, rng } from '../engine.js'
import { G, clip, glow, lg, mono, rg, shade, soft, svg, txt, vol } from './kit.js'
import { makePerson } from './personnage.js'
import { box, motes, op, pop, screen, stars, tr } from './commun.js'

export const INGRID = { robe: '#2f9a8a', hair: 'short', hairColor: '#e0b060', female: true, skin: '#f7d2b2', shirt: '#ffffff' }
export const ZOE = { robe: '#ff5a5a', hair: 'queue', hairColor: '#ff9a3a', skin: '#f7d2b2', female: true, petite: true }
export const LOUISE = { robe: '#8a7ae8', hair: 'long', hairColor: '#2a1a2e', skin: '#d59a72', female: true }
const CHIR = { robe: '#3ac0b0', hair: 'short', hairColor: '#3b2416', skin: '#e8b48c' }

export const Z = { x: 3000, y: 300 }
export const POSTE = { x: -560, y: -1240 }
const LIT = 620 // le fond de la rivière

/** Un rocher facetté. */
function rocher(p, x, y, s, flip = 1) {
  const g = svg('g', { transform: `translate(${x} ${y}) scale(${s * flip} ${s})` }, p)
  vol(g, 'M -230 330 L -260 90 L -180 -120 L -40 -210 L 110 -170 L 190 -20 L 200 180 L 170 330 Z', '#8a86b8', { sh: 0.4, hi: 0.35 })
  svg('path', { d: 'M -180 -120 L -40 -210 L 110 -170 L 20 -60 L -90 -40 Z', fill: '#b8b4e0', opacity: 0.9 }, g)
  svg('path', { d: 'M 20 -60 L 110 -170 L 190 -20 L 200 180 L 90 120 Z', fill: '#5a5690', opacity: 0.55 }, g)
  svg('path', { d: 'M -170 -100 Q -60 -230 90 -168 Q -30 -160 -90 -90 Z', fill: '#5ab88a', opacity: 0.8 }, g)
  return g
}

/** Une nappe d'eau : surface ondulée, reflets. x0…x1, jusqu'à y1. */
function nappe(p, x0, x1, y1, c, o = 1) {
  const a = svg('path', { fill: c, opacity: o }, p)
  const b = svg('path', { fill: 'none', stroke: '#fff', 'stroke-width': 9, opacity: 0.75 }, p)
  return (t, y, amp = 14, v = 3, ph = 0) => {
    let d = ''
    for (let x = x0; x <= x1; x += 70) d += `${d ? ' L' : 'M'} ${x} ${(y + amp * Math.sin(x * 0.011 - t * v + ph) + amp * 0.5 * Math.sin(x * 0.023 - t * v * 1.6 + ph)).toFixed(1)}`
    a.setAttribute('d', `${d} L ${x1} ${y1} L ${x0} ${y1} Z`)
    b.setAttribute('d', d)
  }
}

/** La vallée. */
export function vallee(p) {
  const fond = svg('g', {}, p)
  box(fond, -400, -400, 1900, 2800, lg([[0, '#2f6ae0'], [0.4, '#7a9cff'], [0.62, '#ffb8a8'], [1, '#ffd9a0']]))
  glow(fond, 300, 1050, 700, '#fff0c0', 0.8)
  const nu = Array.from({ length: 6 }, (_, i) => { const q = svg('g', {}, fond); for (const [x, r] of [[-120, 60], [-40, 95], [60, 80], [140, 50]]) svg('circle', { cx: x, cy: -r * 0.4, r, fill: '#fff', opacity: 0.55 }, q); return { q, x: i * 260, y: 260 + (i % 3) * 190 } })
  const mt = svg('g', {}, fond)
  svg('path', { d: 'M -600 1500 L -200 820 L 60 1120 L 380 640 L 700 1080 L 980 780 L 1700 1500 V 2400 H -600 Z', fill: '#7a78d0' }, mt)
  svg('path', { d: 'M 380 640 L 500 806 L 420 830 L 370 780 L 300 830 L 262 818 Z M -200 820 L -110 924 L -190 950 L -262 926 Z M 980 780 L 1090 890 L 990 900 L 900 880 Z', fill: '#fff', opacity: 0.9 }, mt)
  const mt2 = svg('g', {}, fond)
  svg('path', { d: 'M -600 1700 L -100 1180 L 300 1420 L 640 1140 L 1100 1420 L 1700 1200 V 2400 H -600 Z', fill: '#4a62b8' }, mt2)
  const nuit = box(fond, -400, -400, 1900, 2800, lg([[0, '#0a1240'], [0.6, '#2a2a78'], [1, '#4a3a80']]), 0, { opacity: 0 })
  const et = svg('g', { opacity: 0 }, fond)
  const etl = stars(et, 5, 40, 0, 40, 1080, 900)
  const g = svg('g', {}, p)
  // Le lac de retenue, derrière le mur.
  const lac = nappe(g, -5200, -1040, 1000, lg([[0, '#3fb8f0'], [1, '#1a4aa8']]))
  // Le lit de la rivière et les berges.
  const sol = svg('g', {}, g)
  svg('path', { d: `M -400 ${LIT} H 5200 L 5400 180 H 12000 V 3200 H -5200 V 900 H -400 Z`, fill: lg([[0, '#8a6a9a'], [0.35, '#5a4684'], [1, '#2c2456']]) }, sol)
  svg('path', { d: 'M 5180 640 L 5400 180 H 12000 V 240 H 5440 L 5260 640 Z', fill: '#4fb87a' }, sol)
  const rr = rng(8)
  for (let k = 0; k < 40; k++) svg('ellipse', { cx: -300 + k * 138 + rr() * 60, cy: LIT + 12, rx: 40 + rr() * 50, ry: 22 + rr() * 16, fill: k % 2 ? '#a89ac8' : '#7a6aa8' }, sol)
  // La coupe du terrain : couches et pierres prises dans la terre.
  for (const [y, c] of [[860, '#6a5298'], [1180, '#52407e'], [1560, '#40306a']]) { let d = `M -400 ${y}`; for (let x = -400; x <= 12000; x += 200) d += ` Q ${x + 50} ${y - 50 - 30 * Math.sin(x)} ${x + 100} ${y} T ${x + 200} ${y}`; svg('path', { d: `${d} V 3200 H -400 Z`, fill: c }, sol) }
  for (let k = 0; k < 90; k++) { const s = 24 + rr() * 60; svg('ellipse', { cx: -300 + rr() * 6400, cy: 760 + rr() * 1100, rx: s, ry: s * 0.62, fill: ['#8a72b8', '#5a4890', '#a88ac8'][k % 3], opacity: 0.8 }, sol) }
  // Les sapins de l'autre rive.
  for (let k = 0; k < 22; k++) { const q = G(sol, 700 + k * 215 + rr() * 80, 60 + rr() * 40, 0.9 + rr() * 0.7); g.insertBefore(q, sol); for (const [y, w] of [[-60, 130], [-160, 105], [-250, 75]]) svg('path', { d: `M ${-w} ${y + 90} L 0 ${y - 110} L ${w} ${y + 90} Z`, fill: k % 3 ? '#2f8a7a' : '#257068' }, q); box(q, -14, 30, 28, 260, '#6a4a5a') }
  const rive = svg('path', { d: 'M 300 40 Q 1500 -10 2600 70 T 5300 60 V 640 H 300 Z', fill: lg([[0, '#5ac88a'], [0.25, '#3a9a7a'], [1, '#2a6a78']]) })
  g.insertBefore(rive, sol)
  // Le mur, ses vannes et la salle de commande.
  const eau2 = Array.from({ length: 3 }, (_, k) => svg('path', { fill: lg([[0, '#e8fbff'], [0.5, '#8fe0ff'], [1, '#ffffff']]) }, g))
  const R0 = nappe(g, -520, 40, LIT + 60, lg([[0, '#5fd0f8'], [1, '#2462cc']]))
  const mur = svg('g', {}, g)
  vol(mur, 'M -1060 1000 V -820 H -520 C -480 -300 -330 200 -60 640 V 1000 Z', '#e4e6f8', { sh: 0.3, hi: 0.2 })
  for (let k = 0; k < 6; k++) svg('path', { d: `M -1060 ${-560 + k * 230} H ${-490 + k * k * 14}`, stroke: '#a8a8d0', 'stroke-width': 9 }, mur)
  box(mur, -1140, -870, 700, 66, '#fff', 8)
  const van = [[-330, 90], [-250, 260], [-160, 430]].map(([x, y]) => { box(mur, x - 90, y - 66, 180, 132, '#2a3a7a', 14); const h = svg('g', {}, mur); vol(h, `M ${x - 78} ${y - 56} H ${x + 78} V ${y + 56} H ${x - 78} Z`, '#ff8a2a', { hi: 0.3 }); return { h, x, y } })
  const po = svg('g', {}, g)
  box(po, -1100, -1640, 1080, 780, '#fff4e4', 26)
  box(po, -1130, -1700, 1140, 76, '#e5505a', 16)
  const pcl = clip([['rect', { x: -1060, y: -1590, width: 1000, height: 640, rx: 18 }]])
  const pi = svg('g', { 'clip-path': pcl.url }, po)
  box(pi, -1060, -1590, 1000, 640, lg([[0, '#5a7ae8'], [1, '#2f3f98']]))
  // L'écran : la petite fille, vue par la caméra de la rivière.
  box(pi, -1020, -1540, 330, 250, '#0c1238', 14)
  const ecr = box(pi, -1004, -1524, 298, 218, lg([[0, '#8fd0ff'], [1, '#3a7ad0']]), 8)
  svg('circle', { cx: -855, cy: -1420, r: 34, fill: '#f7d2b2' }, pi); svg('path', { d: 'M -892 -1424 Q -890 -1466 -855 -1466 Q -820 -1466 -818 -1424 Z', fill: '#ff9a3a' }, pi)
  const ev = svg('path', { fill: '#2f8ae0', opacity: 0.85 }, pi); void ecr
  txt(pi, 'CAM 03', { x: -950, y: -1492, 'font-size': 24, fill: '#fff' })
  const vo = Array.from({ length: 12 }, (_, k) => svg('circle', { cx: -650 + (k % 4) * 46, cy: -1520 + Math.floor(k / 4) * 46, r: 14, fill: ['#59e0a0', '#ffc63a', '#ff6a7a'][k % 3] }, pi))
  const ig = svg('g', {}, pi)
  const ing = makePerson(ig, { ...INGRID, rim: '#cfe0ff' })
  // Le pupitre, le gros bouton, le registre.
  vol(pi, 'M -1080 -900 V -1050 L -1000 -1090 H -40 V -900 Z', '#22306e', { hi: 0.35 })
  const pb = G(pi, -250, -1130)
  box(pb, -110, -34, 220, 90, '#3a4a98', 20)
  const pbh = glow(pb, 0, -30, 240, '#ff3a4a', 0.8)
  const bou = svg('g', {}, pb)
  vol(bou, 'M -76 -30 C -76 -110 76 -110 76 -30 Z', '#ff2f45', { hi: 0.5, sh: 0.3 })
  box(pb, -88, -36, 176, 24, '#c8d0f0', 10)
  const reg = G(pi, -560, -1190)
  const rq = svg('g', {}, reg)
  soft(rq, 10, 20, 330, 220, 0.6)
  box(rq, -300, -190, 600, 380, '#8a3a4a', 18)
  box(rq, -280, -176, 276, 350, '#fffaf0', 8); box(rq, 4, -176, 276, 350, '#fffaf0', 8)
  for (let k = 0; k < 7; k++) { box(rq, -254, -136 + k * 42, 224, 6, '#c8d0e8'); box(rq, 30, -136 + k * 42, 224, 6, '#c8d0e8') }
  txt(rq, 'REGISTRE', { x: -142, y: -148, 'font-size': 32, fill: '#8a3a4a' }); txt(rq, 'MOTIF', { x: 142, y: -148, 'font-size': 32, fill: '#8a3a4a' })
  const mo = txt(rq, '', { x: 142, y: 14, 'font-size': 66, fill: '#d4203a' })
  const sty = G(rq, 0, 0)
  svg('path', { d: 'M 0 0 L 12 -34 L 132 -166 L 158 -142 L 36 -12 Z', fill: '#22306e' }, sty)
  const fx = G(rq, 142, 100)
  const fq = svg('g', {}, fx); box(fq, -120, -46, 240, 84, 'none', 14, { stroke: '#e5344e', 'stroke-width': 11 }); txt(fq, 'FAUX', { y: 18, 'font-size': 64, fill: '#e5344e' })
  // La ville, au bout de la vallée.
  const vi = svg('g', {}, g)
  const LUM = svg('g', {})
  const MA = []
  const col = ['#ff9a7a', '#ffd27a', '#8ad0c0', '#c89af0', '#ff8ab0', '#8ab0ff']
  for (let k = 0; k < 30; k++) {
    const w = 190 + rr() * 90; const h = 260 + rr() * 520 * (k % 4 === 1 ? 1.5 : 0.7); const x = 5700 + k * 200
    const q = G(vi, x, 190)
    vol(q, `M ${-w / 2} 0 V ${-h} H ${w / 2} V 0 Z`, col[k % 6], { sh: 0.3 })
    if (h < 420) svg('path', { d: `M ${-w / 2 - 20} ${-h} L 0 ${-h - 110} L ${w / 2 + 20} ${-h} Z`, fill: '#e5505a' }, q)
    const of = svg('g', {}, q); const on = G(LUM, x, 190)
    for (let y = -h + 50; y < -70; y += 92) for (const xx of [-w * 0.24, w * 0.24]) { box(of, xx - 24, y, 48, 56, '#22306e', 6); box(on, xx - 24, y, 48, 56, '#ffe27a', 6) }
    const gl = glow(on, 0, -h / 2, 300, '#ffd070', 0.45, h * 0.7); void gl
    MA.push({ q, on, x, k })
  }
  const ass = box(g, -5400, -3000, 18000, 6400, '#0c1240', 0, { opacity: 0, style: 'mix-blend-mode:multiply' })
  g.append(LUM) // les fenêtres allumées percent la nuit
  // La rivière : Zoé et ses deux rochers.
  const R1 = nappe(g, -60, 5320, LIT + 60, lg([[0, '#4fc8f8'], [1, '#2a6ad0']]), 0.95)
  rocher(g, Z.x - 260, 420, 1.05); rocher(g, Z.x + 290, 440, 1.12, -1)
  const zcl = clip([['rect', { x: Z.x - 500, y: -600, width: 1000, height: 1230 }]])
  const zg = svg('g', { 'clip-path': zcl.url }, g)
  const zoe = makePerson(zg, { ...ZOE, rim: '#fff0c8' })
  const av = svg('g', {}, g)
  rocher(av, Z.x - 130, 600, 0.52); rocher(av, Z.x + 150, 610, 0.5, -1)
  const R2 = nappe(g, -60, 5320, LIT + 60, lg([[0, '#6ad8ff', 0.62], [1, '#1f5ac8', 0.88]]), 1)
  const ec = Array.from({ length: 26 }, (_, i) => ({ e: svg('ellipse', { fill: '#fff' }, g), o: rr() * 5000, d: 20 + rr() * 260, i }))
  const br = Array.from({ length: 10 }, (_, i) => ({ e: svg('g', {}, g), i, o: rr() * 5000 }))
  br.forEach(({ e }) => { svg('path', { d: 'M -90 0 L 90 -14 M 20 -8 L 60 -50', stroke: '#6a4a3a', 'stroke-width': 18, 'stroke-linecap': 'round' }, e) })
  return {
    g,
    /**
     * cam ; eau : la surface (y) ; debit 0…1 ; noir : front d'extinction de la ville,
     * en abscisse ; nuit 0…1 ; ingrid : pose ; registre 0…1 ; mot 0…1 ; faux 0…1 ; bouton 0…1 ;
     * peur : 1 = l'eau au menton, 0 = sauvée.
     */
    update(t, { cam: c, sx = 540, sy = 900, rot = 0, eau = 190, debit = 1, noir = 0, nuit: nu1 = 0, ingrid: ip = {}, registre = 0, mot = 0, faux = 0, bouton = 0, peur = 1, zy = 0 }) {
      g.setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${rot.toFixed(3)}) scale(${c.z.toFixed(4)}) translate(${(-c.cx).toFixed(1)} ${(-c.cy).toFixed(1)})`)
      const px = c.cx - 2500
      tr(mt, -px * 0.02, -(c.cy + 300) * 0.06); tr(mt2, -px * 0.035, -(c.cy + 300) * 0.1)
      nu.forEach(({ q, x, y }, i) => tr(q, ((x + t * (14 + i * 3) - px * 0.01 + 4000) % 1560) - 240, y, 1))
      op(nuit, nu1); op(et, nu1); if (nu1 > 0) etl.forEach((f) => f(t)); op(ass, nu1 * 0.55)
      const vis = (x, y, w) => Math.abs(x - c.cx) * c.z < 560 + w * c.z && Math.abs(y - c.cy) * c.z < 1060 + w * c.z
      const vb = vis(-500, -200, 1300)
      if (vb) lac(t, -700 + 6 * Math.sin(t), 9, 1.4)
      van.forEach((v, k) => {
        v.h.setAttribute('transform', `translate(0 ${(-104 * debit).toFixed(1)})`)
        const e = eau2[k]
        if (!vb) return
        op(e, clamp(debit * 5))
        const L = 480 + 420 * debit; const w = 96 * Math.max(0.15, debit)
        const j = 14 * Math.sin(t * 17 + k)
        e.setAttribute('d', `M ${v.x} ${v.y - w} C ${v.x + L * 0.6} ${v.y - w} ${v.x + L} ${v.y + 120} ${v.x + L + 60 + j} ${LIT} L ${v.x + L * 0.62 - j} ${LIT} C ${v.x + L * 0.55} ${v.y + 200} ${v.x + L * 0.3} ${v.y + w} ${v.x} ${v.y + w} Z`)
      })
      const vr = c.cx + 700 / c.z > -60
      const am = 7 + 13 * debit
      if (vr) { R0(t, eau + 4, am, 2.4 + 3.4 * debit); R1(t, eau - 16, am, 2 + 3 * debit, 1.5); R2(t, eau + 14, am, 2.4 + 3.4 * debit) }
      ec.forEach((q) => { const x = ((t * (240 + 560 * debit) * (0.7 + 0.03 * q.i) + q.o) % 5200) - 20; const on = vis(x, eau, 100); q.e.setAttribute('display', on && eau + q.d < LIT ? 'inline' : 'none'); if (on) { q.e.setAttribute('cx', x.toFixed(1)); q.e.setAttribute('cy', (eau + 20 + q.d).toFixed(1)); q.e.setAttribute('rx', (30 + 44 * debit + q.i).toFixed(1)); q.e.setAttribute('ry', '5'); op(q.e, 0.55) } })
      br.forEach((q) => { const x = ((t * (240 + 520 * debit) + q.o) % 5200) - 20; const ok = eau < LIT - 60 && Math.abs(x - Z.x) > 640; q.e.setAttribute('display', ok && vis(x, eau, 120) ? 'inline' : 'none'); tr(q.e, x, eau + 8 + 8 * Math.sin(t * 4 + q.i), 1, 8 * Math.sin(t * 3 + q.i)) })
      const vz = vis(Z.x, Z.y, 500)
      zg.setAttribute('display', vz ? 'inline' : 'none')
      if (vz) {
        const w = Math.sin(t * 8)
        zoe.update(t, peur > 0.5
          ? { x: Z.x, y: Z.y - 10 + zy - 7 * Math.abs(Math.sin(t * 3.4)), scale: 0.92, brows: 'worried', mouth: 0.25 + 0.4 * Math.abs(Math.sin(t * 5)), look: [0.5 * Math.sin(t * 1.7), -0.7], nod: -0.9, tilt: 6 * Math.sin(t * 2.1), armL: [1.0, 1.85 + 0.25 * w], armR: [1.0, 1.85 - 0.25 * w], seed: 0.4 }
          : { x: Z.x, y: Z.y - 10 + zy, scale: 0.92, brows: 'happy', smile: 0.6, mouth: 0.15, look: [0.3, 0.7], tilt: 3 * Math.sin(t * 2), seed: 0.4 })
      }
      const vp = vis(-560, -1250, 700)
      po.setAttribute('display', vp ? 'inline' : 'none')
      if (vp) {
        ev.setAttribute('d', `M -1004 ${(-1408 + 6 * Math.sin(t * 5)).toFixed(1)} Q -930 ${(-1420 + 6 * Math.cos(t * 5)).toFixed(1)} -855 ${(-1406).toFixed(1)} T -706 -1408 V -1306 H -1004 Z`)
        vo.forEach((e, k) => op(e, 0.4 + 0.6 * (Math.sin(t * (2 + k * 0.4) + k) > 0 ? 1 : 0)))
        ing.update(t, { x: -560, y: -1240, scale: 0.74, brows: 'worried', look: [-0.8, -0.2], turn: -0.3, tilt: 2 * Math.sin(t * 2), mouth: 0.05, seed: 0.8, ...ip })
        op(pbh, 0.35 + 0.3 * Math.sin(t * 7)); bou.setAttribute('transform', `translate(0 ${(26 * bouton).toFixed(1)})`)
        const s = clamp(registre)
        rq.setAttribute('transform', `translate(0 ${lerp(500, 0, ease.back(1.2)(s)).toFixed(1)}) rotate(-3)`); op(rq, s > 0 ? 1 : 0)
        const T = 'FISSURE'
        const n = Math.round(clamp(mot) * T.length)
        mo.textContent = T.slice(0, n)
        tr(sty, 20 + 250 * clamp(mot), 6 + 8 * Math.sin(t * 40) * (mot > 0 && mot < 1 ? 1 : 0), 1); op(sty, mot > 0 && mot < 1 ? 1 : 0)
        const u = clamp(faux); op(fq, u > 0 ? 1 : 0); fq.setAttribute('transform', `rotate(-9) scale(${lerp(2.6, 1, ease.out3(u)).toFixed(3)})`)
      }
      for (const m of MA) { const on = vis(m.x, 0, 700); m.q.setAttribute('display', on ? 'inline' : 'none'); m.on.setAttribute('display', on && m.x > noir ? 'inline' : 'none') }
    },
  }
}

// ============================================ les plans du duel

/** 05 · quarante mille lampes d'un côté, une bulle d'air de l'autre. */
export function air(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#3a4ab0'], [1, '#141a50']]))
  const A = svg('g', {}, g)
  const lampe = svg('g', {}, A)
  lampe.setAttribute('transform', 'translate(-250 0)'); svg('path', { d: 'M 0 -400 V -170', stroke: '#8fa0e0', 'stroke-width': 12 }, lampe)
  const hl = glow(lampe, 0, -30, 360, '#ffe27a', 1)
  const am = svg('path', { d: 'M -50 -120 H 50 V -90 C 150 -40 130 90 0 100 C -130 90 -150 -40 -50 -90 Z', fill: '#ffe27a' }, lampe)
  box(lampe, -46, -176, 92, 64, '#8a90b8', 10)
  txt(A, '40 000', { x: 190, y: 10, 'font-size': 130, fill: '#fff' }); txt(A, 'SANS LUMIÈRE', { x: 190, y: 84, 'font-size': 56, fill: '#c8d4ff' })
  const B = svg('g', {}, g)
  box(B, -560, -360, 1120, 720, lg([[0, '#8fd8ff'], [1, '#2a7ae0']]))
  const zc = svg('g', {}, B)
  const z = makePerson(zc, { ...ZOE, rim: '#fff' })
  const n = nappe(B, -600, 600, 420, lg([[0, '#5ac8ff', 0.85], [1, '#1a4ab8', 0.95]]))
  const bu = Array.from({ length: 12 }, (_, i) => svg('circle', { r: 10 + (i % 4) * 5, fill: 'none', stroke: '#fff', 'stroke-width': 5 }, B))
  return { g, update(t, { a }) {
    const s = t > a
    op(A, s ? 0 : 1); op(B, s ? 1 : 0)
    const off = Math.sin(t * 31) > 0.3 && t < a - 0.7
    op(hl, off ? 1 : 0); am.setAttribute('fill', off ? '#ffe27a' : '#5a6090')
    if (s) {
      const u = clamp((t - a) / 1.6)
      z.update(t, { x: 0, y: 110, scale: 1.05, brows: 'worried', mouth: 0.5 * (1 - u), look: [0, -0.9], nod: -0.9, tilt: 5 * Math.sin(t * 2.4), seed: 0.4 })
      n(t, lerp(130, 44, u), 13, 4)
      bu.forEach((e, i) => { const q = (t * 0.7 + i / 12) % 1; e.setAttribute('cx', (-280 + i * 52 + 14 * Math.sin(t * 5 + i)).toFixed(1)); e.setAttribute('cy', (330 - 220 * q).toFixed(1)); op(e, 0.7 * (1 - q)) })
    }
  } }
}

/** 06 et 08 · le bloc opératoire : l'œil au microscope, puis le noir. */
export function bloc(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#d8fff4'], [1, '#6ac8c0']]))
  for (let k = 0; k < 12; k++) box(g, -560 + k * 100, -360, 4, 720, '#fff', 0, { opacity: 0.45 })
  const sc = G(g, 80, -300)
  const hl = glow(g, -40, 20, 520, '#ffffe0', 0.9)
  vol(sc, 'M -210 0 C -190 -110 190 -110 210 0 Z', '#f4f8ff', { sh: 0.3 })
  const lp = [-120, -40, 40, 120].map((x) => svg('ellipse', { cx: x, cy: 4, rx: 34, ry: 16, fill: '#fff6b8' }, sc))
  const c = svg('g', {}, g)
  const e = makePerson(c, { ...CHIR, rim: '#fff' })
  vol(e.head, 'M -152 -210 C -170 -350 170 -350 152 -210 Q 0 -250 -152 -210 Z', '#3ac0b0')
  svg('path', { d: 'M -118 -84 Q 0 -112 118 -84 L 104 4 Q 0 52 -104 4 Z', fill: '#e8fffa' }, e.head)
  // Louise, allongée : seul l'œil dépasse du champ stérile.
  const L = G(g, 150, 150)
  svg('path', { d: 'M -330 210 V -10 Q -320 -110 -150 -110 H 420 V 210 Z', fill: lg([[0, '#4fd0c0'], [1, '#2a8a90']]) }, L)
  svg('ellipse', { cx: -20, cy: -20, rx: 170, ry: 92, fill: '#d59a72', stroke: '#e8fffa', 'stroke-width': 14 }, L)
  svg('path', { d: 'M -130 -18 Q -20 -96 90 -18 Q -20 50 -130 -18 Z', fill: '#fff' }, L)
  svg('circle', { cx: -20, cy: -22, r: 38, fill: '#7a4ad0' }, L); svg('circle', { cx: -20, cy: -22, r: 18, fill: '#1a1030' }, L); svg('circle', { cx: -8, cy: -34, r: 8, fill: '#fff' }, L)
  const ou = svg('g', {}, L)
  svg('path', { d: 'M 0 0 L 190 -150', stroke: '#c8d0e8', 'stroke-width': 13, 'stroke-linecap': 'round' }, ou)
  svg('circle', { cx: 200, cy: -160, r: 40, fill: '#8ae0d4' }, ou)
  const N = box(g, -560, -360, 1120, 720, '#070a26', 0, { opacity: 0 })
  const yeux = svg('g', {}, g)
  for (const x of [-34, 34]) { svg('ellipse', { cx: x, rx: 26, ry: 30, fill: '#fff' }, yeux); svg('circle', { cx: x, r: 12, fill: '#0a0c1e' }, yeux) }
  const cp = svg('g', {}, g)
  const ch = txt(cp, '9', { y: 100, 'font-size': 330, fill: '#fff' }); const chs = txt(cp, 'SECONDES', { y: 178, 'font-size': 66, fill: '#ff8a9a' }); void chs
  return { g, update(t, { a, compte = null }) {
    const s = t > a
    op(N, s ? (t < a + 0.22 && Math.sin((t - a) * 60) > 0 ? 0.3 : 0.9) : 0); op(hl, s ? 0 : 0.8); lp.forEach((x) => x.setAttribute('fill', s ? '#5a6090' : '#fff6b8'))
    e.update(t, { x: -330, y: 60, scale: 0.86, brows: s ? 'surprised' : 'neutral', look: s ? [0, 0] : [0.8, 0.7], nod: s ? 0 : 0.5, mouth: 0, seed: 0.6 })
    tr(ou, -4 + 3 * Math.sin(t * 5), -40 + 2 * Math.sin(t * 7))
    yeux.setAttribute('transform', `translate(-330 -66) scale(${s ? (Math.sin(t * 2.3) > 0.96 ? '1 0.1' : '0.9') : 0.001})`)
    op(cp, compte ? 1 : 0)
    if (compte) { const u = clamp((t - compte[0]) / (compte[1] - compte[0])); ch.textContent = String(Math.min(9, 1 + Math.floor(u * 9))); cp.setAttribute('transform', `translate(130 -30) scale(${(1 + 0.12 * Math.exp(-((u * 9) % 1) * 5)).toFixed(3)})`) }
  } }
}

/** 07 · le groupe de secours, en panne depuis un mois. */
export function groupe(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#8a7ae0'], [1, '#4a3a98']]))
  box(g, -560, 230, 1120, 140, '#2f2668')
  const M = svg('g', {}, g)
  soft(M, -160, 230, 330, 50, 0.6)
  vol(M, 'M -440 230 V -110 Q -440 -140 -410 -140 H 80 Q 110 -140 110 -110 V 230 Z', '#ffb92e', { sh: 0.35, hi: 0.3 })
  for (let k = 0; k < 6; k++) box(M, -400, -90 + k * 36, 220, 18, '#8a5a10', 8)
  box(M, -130, -100, 200, 120, '#22306e', 14)
  const vo = svg('circle', { cx: -90, cy: 80, r: 24, fill: '#ff2f45' }, M); const vh = glow(M, -90, 80, 110, '#ff2f45', 1)
  txt(M, 'SECOURS', { x: -30, y: -28, 'font-size': 38, fill: '#ff8a9a' })
  const F = Array.from({ length: 6 }, () => svg('circle', { fill: '#c8c0f0' }, g))
  const P = G(g, -160, 110)
  const pq = svg('g', {}, P); box(pq, -230, -60, 460, 116, '#e5344e', 18, { stroke: '#fff', 'stroke-width': 10 }); txt(pq, 'EN PANNE', { y: 24, 'font-size': 88, fill: '#fff' })
  const K = G(g, 290, 0)
  const kq = svg('g', {}, K)
  box(kq, -170, -200, 340, 390, '#fff', 20); box(kq, -170, -200, 340, 90, '#e5344e', 20); txt(kq, '1 MOIS', { y: -134, 'font-size': 66, fill: '#fff' })
  const X = Array.from({ length: 28 }, (_, k) => { const q = G(kq, -126 + (k % 7) * 42, -72 + Math.floor(k / 7) * 62); box(q, -15, -18, 30, 36, '#dfe6f8', 5); return svg('path', { d: 'M -14 -16 L 14 16 M 14 -16 L -14 16', stroke: '#e5344e', 'stroke-width': 8, 'stroke-linecap': 'round' }, q) })
  return { g, update(t, { a, b }) {
    const tr0 = t < a ? 1 : 0
    M.setAttribute('transform', `translate(${(tr0 * 5 * Math.sin(t * 50)).toFixed(1)} 0)`)
    const on = Math.sin(t * 10) > 0; op(vh, on ? 1 : 0.1); vo.setAttribute('fill', on ? '#ff2f45' : '#7a1f30')
    F.forEach((e, i) => { const u = (t * 0.6 + i / 6) % 1; e.setAttribute('cx', (-380 + 70 * u + 14 * Math.sin(i + t * 3)).toFixed(1)); e.setAttribute('cy', (-140 - 200 * u).toFixed(1)); e.setAttribute('r', (20 + 50 * u).toFixed(1)); op(e, 0.5 * (1 - u)) })
    pq.setAttribute('transform', `rotate(-6) scale(${pop(t, a).toFixed(3)})`); kq.setAttribute('transform', `scale(${pop(t, b - 0.35).toFixed(3)}) rotate(3)`)
    X.forEach((e, k) => op(e, t > b - 0.1 + k * 0.022 ? 1 : 0))
  } }
}

/** 08 (fin) · Louise, son pansement. */
export function louise(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#ffd8b8'], [1, '#c88ab8']]))
  box(g, 180, -260, 300, 330, '#fff', 14); box(g, 200, -240, 260, 290, lg([[0, '#8fc8ff'], [1, '#ffe0c0']]), 6); box(g, 324, -240, 12, 290, '#fff')
  const m = motes(g, { seed: 6, n: 14, x: -540, y: -340, w: 1080, h: 680, color: '#fff', size: 6 })
  box(g, -420, -160, 620, 520, '#fff', 60)
  const e = makePerson(g, { ...LOUISE, rim: '#fff0d8' })
  const b = svg('g', {}, e.head)
  svg('path', { d: 'M -158 -196 L 128 -92', stroke: '#fff', 'stroke-width': 26 }, b)
  box(b, 14, -166, 100, 88, '#fff', 24, { stroke: '#d8d4e8', 'stroke-width': 6, transform: 'rotate(8 64 -122)' })
  const q = G(g, 320, 170)
  const k = svg('g', {}, q); box(k, -180, -56, 360, 106, '#8a5ad8', 26, { stroke: '#fff', 'stroke-width': 8 }); txt(k, '26 ANS', { y: 24, 'font-size': 80, fill: '#fff' })
  return { g, update(t, { a }) {
    m(t); e.update(t, { x: -110, y: 110, scale: 0.98, brows: 'sad', look: [-0.5, 0.5], tilt: -4 + 1.5 * Math.sin(t), mouth: 0, seed: 0.9 })
    k.setAttribute('transform', `scale(${pop(t, a).toFixed(3)}) rotate(-3)`)
  } }
}

/** 09 · vingt minutes de route, ou un bouton. */
export function choix(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#8fc8ff'], [1, '#ffd8a8']]))
  svg('path', { d: 'M -560 120 Q -300 20 0 90 T 560 60 V 360 H -560 Z', fill: '#4fb87a' }, g)
  const D = 'M -520 270 C -300 320 -240 120 -60 170 S 160 300 260 190 S 420 60 540 90'
  svg('path', { d: D, fill: 'none', stroke: '#5a5690', 'stroke-width': 70 }, g); svg('path', { d: D, fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-dasharray': '30 26' }, g)
  const C = svg('g', {}, g)
  vol(C, 'M -76 0 V -76 H 30 L 76 -42 V 0 Z', '#e5344e', { hi: 0.3 }); box(C, 30, -66, 30, 30, '#bfe6ff', 5); for (const x of [-42, 42]) svg('circle', { cx: x, cy: 4, r: 18, fill: '#1c1838' }, C)
  const gy = glow(C, 0, -84, 150, '#3a7bff', 1)
  const n1 = G(g, 0, -140); const k1 = svg('g', {}, n1); box(k1, -230, -76, 460, 146, '#22306e', 28, { stroke: '#fff', 'stroke-width': 10 }); txt(k1, '20 MINUTES', { y: 24, 'font-size': 70, fill: '#fff' })
  const B = svg('g', {}, g)
  box(B, -560, -360, 1120, 720, lg([[0, '#5a7ae8'], [1, '#2a3a90']]))
  const bh = glow(B, 0, 60, 460, '#ff5a6a', 1)
  box(B, -250, 90, 500, 200, '#c8d0f0', 40); const bo = svg('g', {}, B); vol(bo, 'M -180 100 C -180 -90 180 -90 180 100 Z', '#ff2f45', { hi: 0.5, sh: 0.3 }); txt(B, 'FERMER', { y: 220, 'font-size': 96, fill: '#22306e' })
  const mg = svg('g', {}, B); const ma = makePerson(mg, { ...INGRID, rim: '#fff' })
  const LEN = [[-520, 270], [-330, 268], [-190, 176], [-60, 170]]
  return { g, update(t, { t0, a, b }) {
    const u = clamp((t - t0) / 2.4) * 2.999; const i = Math.floor(u); const f = u - i
    tr(C, lerp(LEN[i][0], LEN[i + 1][0], f), lerp(LEN[i][1], LEN[i + 1][1], f) - 8 + 3 * Math.sin(t * 20), 1.1, -6)
    op(gy, Math.sin(t * 13) > 0 ? 1 : 0.1); k1.setAttribute('transform', `scale(${pop(t, a).toFixed(3)}) rotate(-3)`)
    const s = t > b; op(B, s ? 1 : 0); op(bh, 0.6 + 0.4 * Math.sin(t * 8)); const d = clamp((t - b - 0.9) / 0.12); bo.setAttribute('transform', `translate(0 ${(46 * d).toFixed(1)})`)
    if (s) ma.update(t, { x: -370, y: 40, scale: 0.86, brows: 'worried', look: [0.8, 0.5], turn: 0.4, mouth: 0.05, seed: 0.8, armR: null })
  } }
}

/** 10 · la règle : appeler, demander, attendre. */
export function regle(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#c89a6a'], [1, '#8a5a4a']]))
  box(g, -470, -250, 940, 520, '#fffaf0', 20, { stroke: '#5a3a3a', 'stroke-width': 16 })
  const L = ['1. ON APPELLE', '2. ON DEMANDE', '3. ON ATTEND'].map((s, k) => { const q = G(g, -60, -140 + k * 130); const i = svg('g', {}, q); txt(i, s, { y: 24, 'font-size': 78, fill: '#22306e' }); const c = svg('path', { d: 'M 330 0 L 362 32 L 424 -44', fill: 'none', stroke: '#1f9a5a', 'stroke-width': 22, 'stroke-linecap': 'round' }, q); return [i, c] })
  const S = svg('g', {}, g)
  box(S, -400, -90, 800, 176, '#e5344e', 26, { stroke: '#fff', 'stroke-width': 12 }); txt(S, 'ELLE A MENTI', { y: 36, 'font-size': 112, fill: '#fff' })
  return { g, update(t, { l, a }) {
    L.forEach(([i, c], k) => { i.setAttribute('transform', `scale(${pop(t, l[k]).toFixed(3)})`); op(c, t > l[k] + 0.25 ? 1 : 0) })
    const u = clamp((t - a + 0.08) / 0.2); op(S, u > 0 ? 1 : 0); S.setAttribute('transform', `rotate(-7) scale(${lerp(2.2, 0.98, ease.out3(u)).toFixed(3)})`)
  } }
}

/** 11 · « veuillez patienter ». */
export function attente(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#6a8af0'], [1, '#2f3f98']]))
  const e = makePerson(g, { ...INGRID, rim: '#cfe0ff' })
  const T = svg('g', {}, g)
  soft(T, 8, 20, 260, 330, 0.5)
  box(T, -180, -260, 360, 540, '#141a44', 44, { stroke: '#fff', 'stroke-width': 9 }); box(T, -154, -226, 308, 470, lg([[0, '#eaf2ff'], [1, '#b8ccff']]), 26)
  const n = txt(T, 'APPEL 1', { y: -150, 'font-size': 58, fill: '#22306e' })
  svg('circle', { cy: -20, r: 84, fill: '#3f7fe8' }, T)
  const po = [-40, 0, 40].map((x) => svg('circle', { cx: x, cy: -20, r: 14, fill: '#fff' }, T))
  const v = svg('g', {}, T); box(v, -150, 100, 300, 112, '#e5344e', 18); txt(v, 'VEUILLEZ', { y: 148, 'font-size': 44, fill: '#fff' }); txt(v, 'PATIENTER', { y: 194, 'font-size': 44, fill: '#fff' })
  const no = Array.from({ length: 5 }, (_, i) => { const q = svg('g', {}, g); svg('path', { d: 'M 0 0 V -60 L 40 -72 V -12', fill: 'none', stroke: '#fff', 'stroke-width': 9 }, q); svg('ellipse', { cx: -11, cy: 2, rx: 15, ry: 11, fill: '#fff' }, q); svg('ellipse', { cx: 29, cy: -10, rx: 15, ry: 11, fill: '#fff' }, q); return q })
  return { g, update(t, { a, b }) {
    const s = t > b
    e.update(t, { x: -290, y: 120, scale: 1.0, brows: 'worried', look: [0.9, 0.1], turn: 0.3, mouth: s ? 0.03 : 0.4 * Math.abs(Math.sin(t * 9)), tilt: 3 * Math.sin(t * 3), armL: [0.5, 2.6], handL: 'fist', seed: 0.8 })
    T.setAttribute('transform', `translate(230 -10) rotate(${(4 + (s ? 0 : 3 * Math.sin(t * 40))).toFixed(2)}) scale(0.95)`)
    n.textContent = t > a ? 'APPEL 2' : 'APPEL 1'
    po.forEach((c, k) => op(c, 0.3 + 0.7 * (Math.floor(t * 4) % 3 === k ? 1 : 0)))
    v.setAttribute('transform', `translate(0 155) scale(${pop(t, b).toFixed(3)}) translate(0 -155)`)
    no.forEach((q, i) => { const u = (t * 0.55 + i / 5) % 1; tr(q, 420 + 40 * Math.sin(u * 6 + i), 160 - 420 * u, 0.9, 12 * Math.sin(t * 3 + i)); op(q, s ? Math.sin(Math.PI * u) : 0) })
  } }
}

/** 12 · le mot, puis l'œil. */
export function faute(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 560, 720, lg([[0, '#ffd8a0'], [1, '#e08a6a']])); box(g, 0, -360, 560, 720, lg([[0, '#c8a8f0'], [1, '#7a5ac8']]))
  const R = G(g, -280, -10, 1, -4)
  soft(R, 6, 16, 230, 240, 0.5); box(R, -200, -210, 400, 430, '#fffaf0', 10); box(R, -200, -210, 400, 70, '#8a3a4a', 10); txt(R, 'REGISTRE', { y: -160, 'font-size': 46, fill: '#fff' })
  for (let k = 0; k < 6; k++) box(R, -160, -96 + k * 52, 320, 6, '#c8d0e8')
  txt(R, 'FISSURE', { y: 40, 'font-size': 86, fill: '#d4203a' })
  const f = svg('g', {}, R); box(f, -130, 76, 260, 92, 'none', 14, { stroke: '#e5344e', 'stroke-width': 12 }); txt(f, 'FAUX', { y: 146, 'font-size': 70, fill: '#e5344e' })
  const c = svg('g', {}, g)
  const e = makePerson(c, { ...LOUISE, rim: '#fff0d8' })
  const b = svg('g', {}, e.head); svg('path', { d: 'M -158 -196 L 128 -92', stroke: '#fff', 'stroke-width': 26 }, b); box(b, 14, -166, 100, 88, '#fff', 24, { stroke: '#d8d4e8', 'stroke-width': 6, transform: 'rotate(8 64 -122)' })
  box(g, -8, -360, 16, 720, '#fff')
  return { g, update(t, { a, b: b0 }) {
    f.setAttribute('transform', `translate(0 122) rotate(-8) scale(${pop(t, a).toFixed(3)}) translate(0 -122)`)
    c.setAttribute('transform', `translate(${lerp(420, 0, ease.out3(clamp((t - b0 + 0.1) / 0.35))).toFixed(1)} 0)`)
    e.update(t, { x: 290, y: 130, scale: 0.92, brows: 'sad', look: [-0.6, 0.4], tilt: -4, mouth: 0, seed: 0.9 })
  } }
}
void mono; void rg; void shade; void screen
