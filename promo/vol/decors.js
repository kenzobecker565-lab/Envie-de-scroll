/**
 * Les décors de « Trois mots ». L'avion est une grande maquette en coupe
 * (6 200 de long, plancher de la cabine à y = 0) : cockpit, toilettes, cabine,
 * et la soute dessous. La caméra s'y promène sans jamais couper.
 */
import { clamp, ease, lerp, prog, rng } from '../engine.js'
import { G, clip, glow, lg, mono, rg, shade, soft, svg, txt, vol } from './kit.js'
import { makePerson } from './personnage.js'
import { box, city, motes, op, pop, screen, stars, tr } from './commun.js'

export const CLARA = { robe: '#e23d55', hair: 'bun', hairColor: '#c98a3a', female: true, skin: '#f3c7a5', shirt: '#ffffff' }
export const LISON = { robe: '#ffc63a', hair: 'queue', hairColor: '#5a2f1a', skin: '#e8b48c', female: true, petite: true }
export const ACHILLE = { robe: '#7fd0e8', hair: 'enfant', hairColor: '#d9a441', skin: '#f7d2b2' }
const CDT = { robe: '#22306e', hair: 'mop', hairColor: '#8a8fa8', skin: '#eab88c', shirt: '#ffffff' }

/** La casquette du commandant, posée sur une tête de face. */
function casquette(p) {
  const g = svg('g', {}, p)
  vol(g, 'M -150 -232 C -190 -330 -110 -372 0 -372 C 110 -372 190 -330 150 -232 Z', '#2a3a86', { hi: 0.25 })
  box(g, -140, -256, 280, 34, '#141c4e', 8)
  svg('path', { d: 'M -140 -224 Q 0 -178 140 -224 Q 100 -186 0 -182 Q -100 -186 -140 -224 Z', fill: '#0f1438' }, g)
  svg('path', { d: 'M -44 -292 L -12 -300 L 0 -322 L 12 -300 L 44 -292 L 12 -280 L 0 -262 L -12 -280 Z', fill: '#ffd166' }, g)
  return g
}

/** La glacière du greffon : une croix rouge, une étiquette. */
function glaciere(p, s = 1) {
  const g = G(p, 0, 0, s)
  soft(g, 0, 130, 230, 50, 0.6)
  vol(g, 'M -170 -80 H 170 L 154 130 H -154 Z', '#f4f8ff', { sh: 0.3 })
  vol(g, 'M -184 -132 H 184 V -74 H -184 Z', '#e5344e', { sh: 0.3, hi: 0.3 })
  svg('path', { d: 'M -90 -132 V -176 Q -90 -190 -74 -190 H 74 Q 90 -190 90 -176 V -132', fill: 'none', stroke: '#8f1f34', 'stroke-width': 18 }, g)
  // Le rein, en silhouette.
  svg('path', { d: 'M -20 -34 C -70 -56 -96 -10 -84 36 C -74 84 -30 98 -16 66 C -6 42 -34 32 -28 8 C -24 -10 0 -22 -20 -34 Z', fill: '#e5344e' }, g)
  txt(g, 'REIN', { x: 66, y: 40, 'font-size': 62, fill: '#22306e' })
  return g
}

const RANGS = Array.from({ length: 9 }, (_, i) => 2060 + i * 420)
export const X12 = RANGS[3] // le rang douze : 3 320
export const XBOX = 2300
const GENS = [
  { robe: '#4f7dff', hair: 'short', hairColor: '#3b2416', skin: '#8a5a3c' }, { robe: '#2fb8a0', hair: 'long', hairColor: '#8a4326', female: true, skin: '#f3c7a5' },
  { robe: '#8a5ad8', hair: 'mop', hairColor: '#20160f', skin: '#d59a72' }, null, { robe: '#ff7a59', hair: 'queue', hairColor: '#5a2f1a', female: true, skin: '#f1c6a0' },
  { robe: '#3a6fd0', hair: 'mop', hairColor: '#b5622e', skin: '#f7cdab' }, { robe: '#e0609a', hair: 'long', hairColor: '#20160f', female: true, skin: '#a86f4a' },
  { robe: '#5a9a4a', hair: 'short', hairColor: '#8a8fa8', skin: '#eab88c' }, { robe: '#ffb03a', hair: 'bun', hairColor: '#3a241a', female: true, skin: '#c98a62' },
]

/** Le ciel : dégradé, soleil, nuages qui défilent à trois vitesses. */
export function ciel(p, { nuit = false } = {}) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, lg(nuit ? [[0, '#121a5a'], [0.6, '#3a3a9a'], [1, '#7a5ab0']] : [[0, '#3f7fe8'], [0.45, '#8fb8ff'], [0.7, '#ffc9a0'], [1, '#ff9a8a']]))
  glow(g, 860, 1250, 620, '#fff0c0', nuit ? 0.2 : 0.9)
  const r = rng(4)
  const N = Array.from({ length: 13 }, (_, i) => {
    const k = i / 13
    const e = svg('g', {}, g)
    const w = 150 + 330 * k
    let d = ''
    for (let j = 0; j < 6; j++) { const q = w * (0.2 + r() * 0.17); const x = (j / 5 - 0.5) * w * 1.5; d += `M ${x - q} 0 a ${q} ${q} 0 1 1 ${2 * q} 0 Z ` }
    svg('path', { d, fill: nuit ? '#7a80d8' : '#fff', opacity: 0.35 + 0.5 * k }, e)
    svg('path', { d, fill: nuit ? '#4a4fa8' : '#ffd0b8', opacity: 0.45, transform: `translate(0 0) scale(1 0.4)` }, e)
    return { e, x: r() * 2400, y: 120 + r() * 1700, v: 60 + 620 * k * k }
  })
  return { g, update(t) { for (const n of N) tr(n.e, 1700 - ((n.x + n.v * t) % 2600), n.y) } }
}

/** L'avion en coupe. */
export function avion(p) {
  const g = svg('g', {}, p)
  // Empennage et aile, derrière.
  vol(g, 'M 5300 -780 L 6060 -1720 H 6420 L 6240 -560 Z', '#e23d55', { sh: 0.35, hi: 0.3 })
  svg('path', { d: 'M 5790 -1180 L 6300 -1180 L 6278 -1050 L 5690 -1050 Z', fill: '#fff', opacity: 0.85 }, g)
  // La coque.
  const COQ = 'M 6420 -560 C 6250 -120 5900 380 5200 640 H 1100 C 560 640 -60 420 -160 60 C -210 -160 140 -330 420 -520 C 640 -700 900 -880 1300 -900 H 5200 C 5700 -900 6250 -760 6420 -560 Z'
  soft(g, 3000, 780, 3300, 260, 0.35, '#2a2a6a')
  vol(g, COQ, '#f3f6ff', { sh: 0.25, hi: 0.2 })
  svg('path', { d: 'M -120 180 C 60 470 640 640 1100 640 H 5200 C 5500 530 5750 370 5920 200 L 5840 160 C 5600 380 5300 500 5100 540 H 1100 C 640 540 140 400 -20 160 Z', fill: '#e23d55' }, g)
  // L'intérieur, découpé.
  const ci = clip([['path', { d: 'M 260 0 V -330 C 420 -520 700 -780 1300 -790 H 5200 C 5560 -790 5760 -740 5820 -660 V 0 Z' }]])
  const cab = svg('g', { 'clip-path': ci.url }, g)
  box(cab, 0, -900, 6200, 1000, lg([[0, '#fff3dc'], [0.5, '#ffdcae'], [1, '#d99a7a']]))
  box(cab, 0, -900, 1110, 1000, lg([[0, '#4a62c8'], [1, '#22306e']]))
  box(cab, 1180, -900, 640, 1000, lg([[0, '#dff4ff'], [1, '#8fc0e0']]))
  // Cockpit : verrière, cadrans.
  svg('path', { d: 'M 330 -330 L 560 -600 L 700 -600 L 640 -330 Z M 720 -600 H 960 V -330 H 680 Z', fill: lg([[0, '#bfe6ff'], [1, '#ffd9b0']]), stroke: '#141c4e', 'stroke-width': 18 }, cab)
  const cad = Array.from({ length: 10 }, (_, k) => { const x = 330 + (k % 5) * 66; const y = -230 + Math.floor(k / 5) * 74; svg('circle', { cx: x, cy: y, r: 27, fill: '#0c1238', stroke: '#8fa8ff', 'stroke-width': 5 }, cab); return svg('path', { d: 'M 0 6 V -20', stroke: ['#59e0a0', '#ffc63a', '#ff6a7a'][k % 3], 'stroke-width': 6, transform: `translate(${x} ${y})` }, cab) })
  // Toilettes : miroir, lavabo.
  for (let k = 0; k < 9; k++) box(cab, 1180, -800 + k * 92, 640, 5, '#fff', 0, { opacity: 0.5 })
  box(cab, 1300, -650, 400, 370, '#8fb8d8', 20)
  box(cab, 1316, -634, 368, 338, lg([[0, '#f4fcff'], [1, '#b8dcf0']], [0, 0, 1, 1]), 14)
  svg('path', { d: 'M 1340 -320 L 1520 -620 H 1580 L 1400 -320 Z', fill: '#fff', opacity: 0.6 }, cab)
  // Cabine : coffres, hublots.
  box(cab, 1880, -790, 4000, 120, lg([[0, '#fffaf0'], [1, '#e8c8a8']]))
  for (let k = 0; k < 10; k++) box(cab, 1880 + k * 420, -790, 8, 120, '#c8a080')
  const veil = Array.from({ length: 10 }, (_, k) => glow(cab, 2060 + k * 420, -690, 230, '#fff2c8', 0.8, 90))
  for (let k = 0; k < 10; k++) {
    const x = 1850 + k * 420
    box(cab, x - 62, -600, 124, 180, '#fff', 56)
    box(cab, x - 46, -584, 92, 148, lg([[0, '#6aa4ff'], [1, '#ffd0a8']]), 42)
  }
  const nuit = box(cab, 0, -900, 6200, 1000, '#1a1a5a', 0, { opacity: 0 })
  const alerte = box(cab, 1880, -900, 4000, 1000, '#ff2a40', 0, { opacity: 0, ...screen })
  // Les sièges et les passagers.
  const P = RANGS.map((x, i) => {
    const q = svg('g', {}, cab)
    vol(q, `M ${x - 172} 60 V -440 Q ${x - 172} -560 ${x - 60} -560 H ${x + 60} Q ${x + 172} -560 ${x + 172} -440 V 60 Z`, '#3a55c0', { sh: 0.35, hi: 0.2 })
    box(q, x - 90, -556, 180, 120, '#fff', 26, { opacity: 0.9 })
    const e = makePerson(q, { ...(GENS[i] ?? LISON), rim: '#ffe0b0' })
    const f = svg('g', {}, q)
    vol(f, `M ${x - 200} 60 V -120 Q ${x - 200} -150 ${x - 170} -150 H ${x + 170} Q ${x + 200} -150 ${x + 200} -120 V 60 Z`, '#2c43a0', { sh: 0.3, hi: 0.25 })
    box(f, x - 150, -176, 300, 34, '#fff', 14, { opacity: i === 3 ? 0 : 0.5 })
    return { q, e, x, i }
  })
  const aura = glow(cab, X12, -330, 420, '#ff4a5a', 0.9)
  const n12 = G(cab, X12 + 190, -640)
  box(n12, -60, -44, 120, 74, '#22306e', 16)
  txt(n12, '12', { y: 14, 'font-size': 62, fill: '#fff' })
  // Le commandant, à son poste.
  const cdtG = svg('g', {}, cab)
  vol(cdtG, 'M 640 60 V -440 Q 640 -540 740 -540 H 900 Q 1000 -540 1000 -440 V 60 Z', '#4a4f8a', { sh: 0.4 })
  const cdt = makePerson(cdtG, { ...CDT, rim: '#a9c0ff' })
  casquette(cdt.head)
  vol(cdtG, 'M 240 60 V -90 Q 640 -170 1110 -90 V 60 Z', '#1a2358', { hi: 0.3 })
  for (let k = 0; k < 8; k++) box(cdtG, 330 + k * 92, -76, 50, 28, ['#ff6a7a', '#ffc63a', '#59e0a0', '#8fd0ff'][k % 4], 8)
  // Clara, debout ; elle peut aller partout dans la cabine.
  const claraG = svg('g', {}, cab)
  const clara = makePerson(claraG, { ...CLARA, rim: '#ffe0b0' })
  svg('path', { d: 'M -60 96 Q 0 150 60 96 L 34 170 L 0 140 L -34 170 Z', fill: '#22306e' }, claraG).setAttribute('display', 'none')
  // Le mot sur le miroir.
  const note = G(cab, 1575, -470)
  const nq = svg('g', {}, note)
  soft(nq, 6, 12, 170, 120, 0.5)
  box(nq, -140, -100, 280, 200, '#fffbe8', 6)
  svg('path', { d: 'M -40 -120 H 40 V -86 H -40 Z', fill: '#ffe27a', opacity: 0.9 }, nq)
  const mots = ['BOMBE', 'À BORD'].map((s, k) => txt(nq, s, { y: -8 + k * 72, 'font-size': 70, fill: '#d4203a' }))
  // Cloisons.
  for (const x of [1110, 1820]) { box(cab, x, -900, 70, 1000, lg([[0, '#fff'], [1, '#b8c0dc']], [0, 0, 1, 0])) }
  box(g, 200, 0, 5640, 46, '#5a648c')
  // La soute.
  const cs = clip([['path', { d: 'M 1200 60 H 5560 C 5420 300 5200 470 5060 540 H 1360 C 1260 520 1200 440 1200 300 Z' }]])
  const so = svg('g', { 'clip-path': cs.url }, g)
  box(so, 1100, 40, 4600, 540, lg([[0, '#2c3470'], [1, '#4a4f9a']]))
  for (let k = 0; k < 24; k++) box(so, 1160 + k * 190, 40, 14, 540, '#1c2354')
  const r = rng(22)
  const C = ['#ff8a3a', '#2fb8a0', '#4f7dff', '#8a5ad8', '#ffc63a', '#e0609a', '#5a9a4a']
  const vals = []
  for (let x = 1290, k = 0; x < 5300; k++) {
    const w = 130 + r() * 110
    const h = 170 + r() * 150
    if (Math.abs(x + w / 2 - X12) > 260 && Math.abs(x + w / 2 - XBOX) > 300) {
      const v = G(so, x + w / 2, 540)
      box(v, -24, -h - 34, 48, 40, 'none', 10, { stroke: '#1a1a40', 'stroke-width': 10 })
      vol(v, `M ${-w / 2} 0 V ${-h + 18} Q ${-w / 2} ${-h} ${-w / 2 + 18} ${-h} H ${w / 2 - 18} Q ${w / 2} ${-h} ${w / 2} ${-h + 18} V 0 Z`, C[k % 7], { sh: 0.4, hi: 0.2 })
      for (const y of [-h * 0.72, -h * 0.3]) box(v, -w / 2, y, w, 9, '#1a1a40', 0, { opacity: 0.35 })
      vals.push({ v, x: x + w / 2, i: k })
    }
    x += w + 26
  }
  // La valise de Lison ouvre sur l'insuline.
  const vl = G(so, X12, 540)
  const halo = glow(vl, 0, -170, 330, '#59e8ff', 1)
  box(vl, -40, -330, 80, 60, 'none', 14, { stroke: '#8f1f54', 'stroke-width': 14 })
  vol(vl, 'M -190 0 V -260 Q -190 -290 -160 -290 H 160 Q 190 -290 190 -260 V 0 Z', '#ff6aa8', { sh: 0.3, hi: 0.3 })
  box(vl, -140, -250, 280, 190, '#ffe6f2', 18)
  const st = G(vl, 0, -156, 1, -18)
  box(st, -92, -24, 150, 48, '#eafaff', 12, { stroke: '#3a8ad0', 'stroke-width': 7 })
  box(st, -84, -16, 84, 32, '#59d0ff', 8)
  box(st, 58, -34, 14, 68, '#3a8ad0')
  box(st, 72, -8, 40, 16, '#3a8ad0')
  box(st, 108, -28, 12, 56, '#3a8ad0')
  svg('path', { d: 'M -92 0 H -150', stroke: '#8fa0b8', 'stroke-width': 7 }, st)
  txt(vl, 'INSULINE', { y: -72, 'font-size': 50, fill: '#c0206a' })
  const gb = G(so, XBOX, 408)
  const gh = glow(gb, 0, 0, 420, '#ffd070', 0.9)
  const gbo = glaciere(gb)
  // Le balayage : rien, nulle part.
  const scan = svg('g', {}, so)
  box(scan, -90, 40, 180, 540, lg([[0, '#59ffa8', 0], [0.5, '#59ffa8', 0.75], [1, '#59ffa8', 0]], [0, 0, 1, 0]), 0, screen)
  // Le réacteur et l'aile, devant.
  vol(g, 'M 3500 560 L 5000 560 L 5900 1180 H 5560 Z', '#c8d2f0', { sh: 0.3, hi: 0.3 })
  vol(g, 'M 4180 700 H 4700 Q 4790 780 4700 940 H 4180 Q 4080 820 4180 700 Z', '#e23d55', { sh: 0.35, hi: 0.3 })
  const fan = G(g, 4170, 820)
  svg('ellipse', { rx: 44, ry: 118, fill: '#141c4e' }, fan)
  const pale = svg('path', { d: 'M -8 -108 L 8 -108 L 0 0 Z M -8 108 L 8 108 L 0 0 Z', fill: '#8fa8ff' }, fan)
  return {
    g,
    /**
     * cam {cx, cy, z} ; mal 1 : Lison inconsciente ; peur 0…1 ; note 0…1 ;
     * clara {x, y, s, …} ; non 0…1 ; balai : abscisse du balayage ; tri 0…1.
     */
    update(t, { cam, rot = 0, sx = 540, sy = 960, mal = 1, peur = 0, clara: cl = null, note: no = 0, mot = 1, non = 0, balai = null, insu = 0, rein = 0, noir = 0, cdtLook = 0, reveil = 0 }) {
      const b = 5 * Math.sin(t * 1.4) + peur * 9 * Math.sin(t * 17)
      g.setAttribute('transform', `translate(${sx.toFixed(1)} ${(sy + b).toFixed(1)}) rotate(${(rot + 0.4 * Math.sin(t * 0.9)).toFixed(3)}) scale(${cam.z.toFixed(4)}) translate(${(-cam.cx).toFixed(1)} ${(-cam.cy).toFixed(1)})`)
      const vis = (x, w) => Math.abs(x - cam.cx) * cam.z < 640 + w * cam.z
      op(nuit, noir)
      op(alerte, peur * (0.3 + 0.3 * Math.sin(t * 10)))
      veil.forEach((e, k) => op(e, 1 - noir * 0.7 - peur * 0.5 * (Math.sin(t * 9 + k) > 0 ? 1 : 0)))
      for (const q of P) {
        const on = vis(q.x, 260)
        q.q.setAttribute('display', on ? 'inline' : 'none')
        if (!on) continue
        if (q.i === 3) {
          const m = mal * (1 - reveil)
          const h = Math.max(0, Math.sin(t * 2.4))
          q.e.update(t, { x: q.x, y: -262 - 5 * h + 10 * m, scale: 0.74, brows: reveil > 0.5 ? 'happy' : 'worried', dort: m > 0.75 || (m > 0.2 && Math.sin(t * 2.1) < 0.2), mouth: reveil > 0.5 ? 0.2 : 0.12 + 0.16 * h * m, smile: reveil > 0.5 ? 0.8 : 0, tilt: 13 * m + 2 * Math.sin(t * 1.2), nod: 0.5 * m, look: [0.1, 0.3], breathe: 1.8, seed: 0.4 })
        } else {
          const f = peur * (0.75 + 0.25 * Math.sin(t * 6 + q.i))
          q.e.update(t, { x: q.x, y: -276 - 14 * f * Math.abs(Math.sin(t * 7 + q.i)), scale: 0.64, brows: peur > 0.3 ? 'worried' : 'neutral', mouth: 0.75 * f, look: [peur > 0.3 ? 0.6 * Math.sin(t * 5 + q.i) : (q.i < 3 ? 0.8 : -0.8) * (cam.z > 0.6 ? 0.6 : 0), 0.1], tilt: 3 * Math.sin(t * 1.1 + q.i) * (1 + 2 * peur), seed: q.i * 0.7 + 0.2, armL: peur > 0.3 ? [0.5, 2.5 + 0.2 * Math.sin(t * 9 + q.i)] : null, armR: peur > 0.3 ? [0.5, 2.5 + 0.2 * Math.sin(t * 8 + q.i)] : null })
        }
      }
      op(aura, mal * (1 - reveil) * (0.45 + 0.3 * Math.sin(t * 5)))
      const vc = vis(800, 400)
      cdtG.setAttribute('display', vc ? 'inline' : 'none')
      if (vc) cdt.update(t, { x: 820, y: -250, scale: 0.7, brows: non ? 'determined' : 'neutral', mouth: non ? 0.35 * Math.abs(Math.sin(t * 9)) : 0, turn: non ? 0.9 * Math.sin(t * 9) * non : cdtLook, look: [0.6 * cdtLook, 0], armR: non ? [0.35, 2.2 + 0.25 * Math.sin(t * 12)] : null, handR: 'point', seed: 1.1 })
      cad.forEach((e, k) => e.setAttribute('transform', `${(e.dataset.o ??= e.getAttribute('transform'))} rotate(${(60 * Math.sin(t * (0.8 + k * 0.13) + k)).toFixed(1)})`))
      claraG.setAttribute('display', cl ? 'inline' : 'none')
      if (cl) clara.update(t, { scale: 0.74, y: -330, brows: 'worried', seed: 0.8, ...cl })
      const s = no <= 0 ? 0 : ease.back(1.6)(clamp(no))
      nq.setAttribute('transform', `rotate(-4) scale(${Math.max(0.001, s).toFixed(3)})`)
      mots.forEach((e, k) => op(e, clamp(mot * 2 - k)))
      op(halo, insu * (0.7 + 0.3 * Math.sin(t * 5)))
      tr(st, 0, -156 - 10 * insu * Math.max(0, Math.sin(t * 5)), 1 + 0.12 * insu, -18 + 6 * insu * Math.sin(t * 3))
      op(gh, rein * (0.6 + 0.3 * Math.sin(t * 4)))
      gbo.setAttribute('transform', `scale(${(1 + 0.05 * rein * Math.sin(t * 4)).toFixed(3)})`)
      op(scan, balai === null ? 0 : 1)
      if (balai !== null) tr(scan, balai, 0)
      for (const v of vals) tr(v.v, v.x, 540 - (balai !== null ? 26 * Math.exp(-(((v.x - balai) / 170) ** 2)) : 0), 1, 1.4 * Math.sin(t * 3 + v.i) * (1 + 3 * peur))
      pale.setAttribute('transform', `scale(1 ${Math.cos(t * 37).toFixed(3)})`)
    },
  }
}

// ============================================ les plans du duel

/** 04 · le message d'adieu. */
export function message(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#ffb27a'], [1, '#c0508a']]))
  const m = motes(g, { seed: 8, n: 16, x: -520, y: -340, w: 1040, h: 680, color: '#fff0d0', size: 6 })
  const h = makePerson(g, { ...GENS[5], rim: '#ffe0b0' })
  const T = G(g, 170, 0)
  const q = svg('g', {}, T)
  soft(q, 10, 30, 330, 360, 0.5)
  box(q, -220, -290, 440, 640, '#1a1c3a', 54, { stroke: '#fff', 'stroke-width': 8 })
  box(q, -192, -256, 384, 580, lg([[0, '#eaf2ff'], [1, '#c8d8ff']]), 30)
  box(q, -192, -256, 384, 76, '#4f7dff', 30)
  txt(q, 'LES ENFANTS', { y: -202, 'font-size': 44, fill: '#fff' })
  const B = [['Mes chéris,', -118, 300], ['je vous aime.', -16, 330], ['Adieu.', 86, 210]].map(([s, y, w]) => {
    const b = G(q, 0, y)
    const c = svg('g', {}, b)
    box(c, 178 - w, -44, w, 84, lg([[0, '#3f8cff'], [1, '#2a62e0']]), 34)
    txt(c, s, { x: 178 - w / 2, y: 16, 'font-size': 44, fill: '#fff' })
    return c
  })
  return { g, update(t, { a, b, c }) {
    m(t)
    h.update(t, { x: -290, y: 110, scale: 0.95, brows: 'sad', look: [0.9, 0.3], mouth: 0.06, tilt: 5, turn: 0.4, seed: 0.3, tear: Math.max(0, t - b) })
    tr(T, 170, 10 * Math.sin(t * 1.5), 1, 5 + 1.5 * Math.sin(t * 1.1))
    ;[a, b, c].forEach((x, k) => B[k].setAttribute('transform', `scale(${pop(t, x).toFixed(3)})`))
  } }
}

/** 06 · le médecin à la radio. */
export function medecin(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#4a9ad8'], [1, '#2a4fa0']]))
  for (let k = 0; k < 7; k++) svg('circle', { cx: -270, cy: 20, r: 90 + k * 80, fill: 'none', stroke: '#bfe6ff', 'stroke-width': 7, opacity: 0.25 }, g)
  const on = Array.from({ length: 4 }, () => svg('circle', { cx: -270, cy: -20, fill: 'none', stroke: '#fff', 'stroke-width': 10 }, g))
  const e = makePerson(g, { robe: '#ffffff', coat: true, blouse: '#4fb2c6', hair: 'short', hairColor: '#8a8fa8', skin: '#f1c6a0', headset: true, rim: '#bfe6ff' })
  const h = G(g, 280, -10)
  soft(h, 8, 20, 250, 250, 0.5)
  svg('circle', { r: 196, fill: '#fff', stroke: '#22306e', 'stroke-width': 20 }, h)
  for (let k = 0; k < 12; k++) box(h, -6, -172, 12, 32, '#22306e', 4, { transform: `rotate(${k * 30})` })
  const part = svg('path', { fill: '#ffc63a', opacity: 0.85 }, h)
  const ai = svg('path', { d: 'M -8 20 L 0 -150 L 8 20 Z', fill: '#e5344e' }, h)
  svg('circle', { r: 16, fill: '#22306e' }, h)
  const l = G(g, 280, 172)
  const lq = svg('g', {}, l)
  box(lq, -170, -58, 340, 104, '#e5344e', 28, { stroke: '#fff', 'stroke-width': 8 })
  txt(lq, '1 HEURE', { y: 20, 'font-size': 74, fill: '#fff' })
  return { g, update(t, { a, b }) {
    on.forEach((c, k) => { const u = (t * 0.8 + k / 4) % 1; c.setAttribute('r', (110 + 420 * u).toFixed(1)); op(c, 0.6 * (1 - u)) })
    e.update(t, { x: -270, y: 150, scale: 1.0, mouth: 0.4 * Math.abs(Math.sin(t * 8)) * (t > a ? 1 : 0.3), brows: 'neutral', turn: 0.2, look: [0.5, 0], seed: 0.6 })
    const u = clamp((t - a) / Math.max(0.3, b - a)) * 0.9999
    const an = u * Math.PI * 2
    part.setAttribute('d', `M 0 0 L 0 -160 A 160 160 0 ${an > Math.PI ? 1 : 0} 1 ${(160 * Math.sin(an)).toFixed(1)} ${(-160 * Math.cos(an)).toFixed(1)} Z`)
    ai.setAttribute('transform', `rotate(${((an * 180) / Math.PI).toFixed(1)})`)
    lq.setAttribute('transform', `scale(${pop(t, b).toFixed(3)}) rotate(-3)`)
  } }
}

/** 07 · trois demandes, trois refus. */
export function refus(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#fff0d8'], [1, '#e8b48c']]))
  const po = svg('g', {}, g)
  soft(po, 230, 40, 340, 420, 0.4)
  box(po, 0, -350, 460, 760, lg([[0, '#8fa0d8'], [1, '#4a5aa8']]), 26, { stroke: '#22306e', 'stroke-width': 16 })
  box(po, 56, -200, 348, 84, '#22306e', 14)
  txt(po, 'COCKPIT', { x: 230, y: -138, 'font-size': 66, fill: '#ffd166' })
  svg('circle', { cx: 50, cy: 90, r: 22, fill: '#ffd166' }, po)
  const e = makePerson(g, { ...CLARA, rim: '#ffffff' })
  const N = [[270, -60, -8], [200, 60, 6], [270, 175, -4]].map(([x, y, r]) => {
    const q = G(g, x, y, 1, r)
    const s = svg('g', {}, q)
    box(s, -150, -66, 300, 126, '#fff', 20, { stroke: '#d4203a', 'stroke-width': 14 })
    txt(s, 'NON', { y: 34, 'font-size': 110, fill: '#d4203a' })
    return s
  })
  return { g, update(t, { l }) {
    const k = l.filter((x) => t > x - 0.05).length
    const d = k ? Math.exp(-(t - l[k - 1]) * 7) : 0
    e.update(t, { x: -250 - 22 * d, y: 130, scale: 1.0, brows: k > 2 ? 'sad' : 'worried', mouth: k < 3 ? 0.45 * Math.abs(Math.sin(t * 9)) : 0.05, turn: 0.35, look: [0.8, 0], armR: [0.7, 1.7 + 0.35 * Math.sin(t * 16) * (k < 3 ? 1 : 0)], handR: 'fist', tilt: 3 * Math.sin(t * 2), seed: 0.8 })
    po.setAttribute('transform', `translate(${(7 * d * Math.sin(t * 60)).toFixed(1)} 0)`)
    N.forEach((q, i) => { const u = clamp((t - l[i] + 0.08) / 0.18); op(q, u > 0 ? 1 : 0); q.setAttribute('transform', `scale(${lerp(2.6, 1, ease.out3(u)).toFixed(3)})`) })
  } }
}

/** 09 · le commandant savait. Il s'est tu. */
export function savait(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#4a62c8'], [1, '#1c2660']]))
  for (let k = 0; k < 18; k++) svg('circle', { cx: -500 + (k % 9) * 125, cy: 230 + Math.floor(k / 9) * 70, r: 13, fill: ['#ff6a7a', '#ffc63a', '#59e0a0'][k % 3], opacity: 0.8 }, g)
  const h = svg('g', {}, g)
  const e = makePerson(h, { ...CDT, rim: '#a9c0ff' })
  casquette(e.head)
  const bu = G(g, 250, -60)
  const q = svg('g', {}, bu)
  for (const [x, y, r] of [[-280, 120, 20], [-236, 70, 32]]) svg('circle', { cx: x, cy: y, r, fill: '#fff' }, q)
  svg('path', { d: 'M -150 130 C -240 130 -240 0 -170 -20 C -190 -140 -60 -190 10 -140 C 70 -210 210 -170 200 -60 C 270 -30 260 110 170 120 C 110 170 -90 170 -150 130 Z', fill: '#fff' }, q)
  const b = glaciere(G(q, 10, 6), 0.72)
  const st = G(g, 250, -40)
  const sq = svg('g', {}, st)
  box(sq, -220, -76, 440, 146, '#e5344e', 28, { stroke: '#fff', 'stroke-width': 10 })
  txt(sq, 'SILENCE', { y: 32, 'font-size': 96, fill: '#fff' })
  return { g, update(t, { a, b: b2 }) {
    const s = t > b2
    e.update(t, { x: -220, y: 170, scale: 1.05, brows: s ? 'sad' : 'worried', look: [s ? -0.8 : 0.8, s ? 0.5 : -0.4], turn: s ? -0.35 : 0.25, mouth: 0, tilt: s ? -5 : 2, armR: s ? [0.2, 3.2] : null, handR: 'point', seed: 0.9 })
    q.setAttribute('transform', `scale(${(pop(t, a, 0.36) * (1 + 0.02 * Math.sin(t * 3))).toFixed(3)})`)
    op(q, s ? 0.35 : 1)
    const u = clamp((t - b2 + 0.08) / 0.2)
    op(sq, u > 0 ? 1 : 0)
    sq.setAttribute('transform', `rotate(-7) scale(${lerp(2.4, 1, ease.out3(u)).toFixed(3)})`)
    void b
  } }
}

/** 10 · la fouille : la nuit passe, la glacière attend. 1080 × 1920. */
export function fouille(p) {
  const g = svg('g', {}, p)
  const c1 = box(g, -400, -400, 1900, 2800, lg([[0, '#0f1650'], [0.55, '#3a3a98'], [1, '#6a4aa0']]))
  const c2 = box(g, -400, -400, 1900, 2800, lg([[0, '#6a7ae0'], [0.5, '#ffb0a0'], [1, '#ffd9a0']]), 0, { opacity: 0 })
  const st = stars(g, 9, 40, 0, 60, 1080, 700)
  // La lune est une horloge.
  const L = G(g, 540, 470)
  glow(L, 0, 0, 420, '#fff4d0', 0.7)
  svg('circle', { r: 180, fill: '#fff8e0' }, L)
  for (const [x, y, r] of [[-80, -60, 26], [70, 80, 34], [90, -70, 18]]) svg('circle', { cx: x, cy: y, r, fill: '#ecdcae' }, L)
  for (let k = 0; k < 12; k++) box(L, -6, -164, 12, 28, '#3a3a78', 4, { transform: `rotate(${k * 30})` })
  const h1 = box(L, -8, -100, 16, 110, '#3a3a78', 8)
  const h2 = box(L, -5, -146, 10, 156, '#e5344e', 5)
  city(g, { seed: 41, x0: -100, x1: 1200, base: 1010, hMin: 40, hMax: 150, color: '#3a3f8a', density: 0.3 })
  box(g, -400, 1000, 1900, 1400, lg([[0, '#4a4f9a'], [1, '#23265e']]))
  for (let k = 0; k < 6; k++) svg('path', { d: `M ${200 + k * 140} 1010 L ${-500 + k * 420} 2100`, stroke: '#ffc63a', 'stroke-width': 7, opacity: 0.35 }, g)
  // L'avion posé, au fond.
  const A = G(g, 560, 930, 1)
  soft(A, 0, 130, 620, 40, 0.6)
  vol(A, 'M 380 -60 L 500 -250 H 570 L 545 -40 Z', '#e23d55')
  vol(A, 'M -540 20 C -520 -60 -430 -96 -330 -96 H 430 C 500 -96 560 -60 580 -30 C 520 40 440 76 330 76 H -380 C -480 76 -550 60 -540 20 Z', '#f3f6ff', { sh: 0.35 })
  for (let k = 0; k < 15; k++) box(A, -330 + k * 48, -50, 24, 34, k % 4 ? '#ffd58a' : '#5a648c', 10)
  for (const x of [-360, 60, 130]) { box(A, x - 6, 70, 12, 44, '#3a3f6a'); svg('circle', { cx: x, cy: 120, r: 22, fill: '#14102a' }, A) }
  const lam = [[-250, 0], [120, 2], [380, 4]].map(([x, f]) => { const q = G(g, 560 + x, 1190); return { q, f, x, b: svg('path', { d: 'M -10 -60 L -130 -420 L 130 -420 L 10 -60 Z', fill: lg([[0, '#fff6c0', 0.1], [1, '#fff6c0', 0.8]]), ...screen }, q), h: (() => { const o = svg('g', {}, q); vol(o, 'M -44 90 V 0 Q -44 -40 0 -40 Q 44 -40 44 0 V 90 Z', '#2b4db8', { hi: 0.2 }); svg('circle', { cy: -66, r: 34, fill: '#eab88c' }, o); svg('path', { d: 'M -38 -72 Q -36 -108 0 -108 Q 36 -108 38 -72 Z', fill: '#1c2a70' }, o); return o })() } })
  const gy = [90, 990].map((x) => [glow(g, x, 1130, 420, '#3a7bff', 1), glow(g, x, 1130, 420, '#ff3a5a', 1)])
  const B = G(g, 540, 1700)
  const bh = glow(B, 0, 0, 480, '#ffd070', 0.8)
  const bo = glaciere(B, 1.15)
  const X = svg('g', {}, B)
  for (const r of [45, -45]) box(X, -250, -28, 500, 56, '#ff2f45', 28, { transform: `rotate(${r})`, stroke: '#fff', 'stroke-width': 10 })
  return { g, bo, update(t, { t0, t1, a }) {
    const u = clamp((t - t0) / (t1 - t0))
    op(c2, clamp(u * 1.6 - 0.75))
    st.forEach((f) => f(t))
    h1.setAttribute('transform', `rotate(${(-60 + 270 * u).toFixed(1)})`)
    h2.setAttribute('transform', `rotate(${(3240 * u).toFixed(1)})`)
    for (const l of lam) { tr(l.q, 560 + l.x + 60 * Math.sin(t * 1.3 + l.f), 1190); l.b.setAttribute('transform', `rotate(${(24 * Math.sin(t * 2.1 + l.f)).toFixed(1)} 0 -60)`); l.h.setAttribute('transform', `translate(0 ${(-6 * Math.abs(Math.sin(t * 7 + l.f))).toFixed(1)})`) }
    gy.forEach(([x, y], k) => { op(x, Math.sin(t * 9 + k * 2) > 0 ? 0.8 : 0); op(y, Math.sin(t * 9 + k * 2) > 0 ? 0 : 0.7) })
    op(bh, t > a ? 0 : 0.6 + 0.3 * Math.sin(t * 4))
    bo.setAttribute('opacity', t > a ? 0.6 : 1)
    const s = pop(t, a, 0.3)
    X.setAttribute('transform', `translate(0 -20) scale(${s.toFixed(3)})`)
  } }
}

/** 11 · la descente vers la piste, vue du cockpit. 1080 × 1920. */
export function piste(p) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, lg([[0, '#3a5ad8'], [0.3, '#8f8ae8'], [0.45, '#ffb08a'], [1, '#ffb08a']]))
  const m = svg('g', {}, g)
  city(m, { seed: 51, x0: -100, x1: 1200, base: 890, hMin: 30, hMax: 170, color: '#6a5ab8', density: 0.5, win: 12 })
  const sol = box(g, -400, 880, 1900, 1600, lg([[0, '#5a9a6a'], [0.5, '#2f6a5a'], [1, '#1c4a4a']]))
  const ru = svg('path', { fill: lg([[0, '#6a6aa8'], [1, '#3a3a70']]) }, g)
  const ax = svg('path', { fill: '#fff' }, g)
  const lum = Array.from({ length: 34 }, (_, k) => { const q = svg('g', {}, g); glow(q, 0, 0, 70, k % 2 ? '#fff2b0' : '#7dffb8', 1); svg('circle', { r: 11, fill: '#fff' }, q); return q })
  const am = Array.from({ length: 6 }, (_, k) => {
    const q = svg('g', {}, g)
    vol(q, 'M -60 0 V -66 H 24 L 60 -34 V 0 Z', k % 2 ? '#e5344e' : '#ffffff', { hi: 0.3 })
    box(q, 22, -58, 26, 26, '#8fd0ff', 5)
    for (const x of [-32, 32]) svg('circle', { cx: x, cy: 2, r: 13, fill: '#14102a' }, q)
    return { q, h: glow(q, -10, -74, 130, '#3a7bff', 1) }
  })
  // Le cadre du cockpit.
  const f = svg('g', {}, g)
  svg('path', { d: 'M -400 -400 H 1500 V 330 L 940 210 H 140 L -400 330 Z', fill: lg([[0, '#0f1640'], [1, '#26326e']]) }, f)
  svg('path', { d: 'M -400 2400 V 1640 Q 540 1480 1500 1640 V 2400 Z', fill: lg([[0, '#33428e'], [1, '#10173e']]) }, f)
  for (const s of [-1, 1]) svg('path', { d: `M ${540 + s * 400} 200 L ${540 + s * 640} 1700 H ${540 + s * 760} L ${540 + s * 470} 200 Z`, fill: '#1c2660' }, f)
  const cad = [200, 540, 880].map((x, k) => { const q = G(f, x, 1790); svg('circle', { r: 110, fill: '#0a1030', stroke: '#8fa8ff', 'stroke-width': 10 }, q); for (let i = 0; i < 9; i++) box(q, -4, -96, 8, 20, '#bfd0ff', 3, { transform: `rotate(${-120 + i * 30})` }); return box(q, -6, -80, 12, 90, ['#59e0a0', '#ff6a7a', '#ffc63a'][k], 6) })
  return { g, update(t, { t0, t1 }) {
    const u = clamp((t - t0) / (t1 - t0))
    const alt = lerp(26, 2.2, ease.out2(u))
    const hor = 890 + 8 * Math.sin(t * 2)
    const zp = 260 * u
    const F = 900
    const X = (x, z) => 540 + (F * x) / z
    const Y = (z) => hor + (F * alt) / z
    const far = Math.max(60, 420 - zp)
    const n = 7
    const s = Math.max(n, 90 - zp)
    ru.setAttribute('d', `M ${X(-9, far + 300)} ${Y(far + 300)} L ${X(9, far + 300)} ${Y(far + 300)} L ${X(9, s)} ${Y(s)} L ${X(-9, s)} ${Y(s)} Z`)
    let d = ''
    for (let k = 0; k < 24; k++) { const a = 96 + k * 26 - zp; if (a < n) continue; d += `M ${X(-0.5, a)} ${Y(a)} L ${X(0.5, a)} ${Y(a)} L ${X(0.5, a + 12)} ${Y(a + 12)} L ${X(-0.5, a + 12)} ${Y(a + 12)} Z ` }
    ax.setAttribute('d', d || 'M 0 0')
    lum.forEach((q, k) => { const z = 90 + Math.floor(k / 2) * 24 - zp; const on = z > n; q.setAttribute('display', on ? 'inline' : 'none'); if (on) tr(q, X(k % 2 ? 10 : -10, z), Y(z), Math.min(3, 26 / z + 0.12)) })
    am.forEach((o, k) => { const z = 210 + Math.floor(k / 2) * 46 - zp; const on = z > 12; o.q.setAttribute('display', on ? 'inline' : 'none'); if (on) tr(o.q, X((k % 2 ? 1 : -1) * 15, z), Y(z), 42 / z); op(o.h, Math.sin(t * 13 + k) > 0 ? 1 : 0.15) })
    f.setAttribute('transform', `rotate(${(1.6 * Math.sin(t * 1.3) * (1 - u)).toFixed(2)} 540 960) translate(0 ${(5 * Math.sin(t * 21)).toFixed(1)})`)
    cad.forEach((e, k) => e.setAttribute('transform', `rotate(${(k === 1 ? 120 - 240 * u : 70 * Math.sin(t * 1.7 + k)).toFixed(1)})`))
    void sol; void m
  } }
}

/** 12 · les deux enfants : l'une sauvée, l'autre sous dialyse. */
export function deux(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 560, 720, lg([[0, '#ffd98a'], [1, '#ff9a6a']]))
  box(g, 0, -360, 560, 720, lg([[0, '#7f9cff'], [1, '#3a4aa8']]))
  const a = makePerson(g, { ...LISON, rim: '#fff2c8' })
  const b = makePerson(g, { ...ACHILLE, rim: '#cfe0ff' })
  // La machine de dialyse et ses tubulures.
  const M = G(g, 440, 30)
  vol(M, 'M -90 330 V -210 Q -90 -240 -60 -240 H 60 Q 90 -240 90 -210 V 330 Z', '#eaf0ff', { sh: 0.3 })
  box(M, -64, -210, 128, 96, '#123060', 12)
  const tr1 = svg('path', { fill: 'none', stroke: '#59ffa8', 'stroke-width': 7 }, M)
  const roue = G(M, 0, 0)
  svg('circle', { r: 54, fill: '#d4203a' }, roue)
  for (const r of [0, 60, 120]) box(roue, -50, -7, 100, 14, '#fff', 7, { transform: `rotate(${r})` })
  for (const [c, o] of [['#d4203a', 0], ['#4f7dff', 26]]) svg('path', { d: `M 355 ${40 + o} C 300 ${70 + o} 330 ${240 + o} 270 ${230 + o}`, fill: 'none', stroke: c, 'stroke-width': 14 }, g)
  box(g, -8, -360, 16, 720, '#fff')
  const E = [[-280, 'SAUVÉE', '#1f9a5a'], [250, 'IL ATTEND', '#d4203a']].map(([x, s, c]) => { const q = G(g, x, 188); const k = svg('g', {}, q); box(k, -190, -54, 380, 100, c, 26, { stroke: '#fff', 'stroke-width': 8 }); txt(k, s, { y: 20, 'font-size': 62, fill: '#fff' }); return k })
  return { g, update(t, { a: a0, b: b0 }) {
    a.update(t, { x: -280, y: 110, scale: 0.92, brows: 'happy', smile: 0.9, mouth: 0.15, tilt: 4 * Math.sin(t * 2), seed: 0.4 })
    b.update(t, { x: 190, y: 120, scale: 0.86, brows: 'sad', mouth: 0, look: [-0.3, 0.6], tilt: -4, seed: 1.4 })
    roue.setAttribute('transform', `rotate(${((t * 80) % 360).toFixed(1)})`)
    let d = 'M -56 -160'
    for (let k = 0; k <= 28; k++) { const q = (k / 28 + t * 0.8) % 1; d += ` L ${-56 + k * 4} ${(-160 - (q > 0.45 && q < 0.5 ? 30 : q > 0.5 && q < 0.55 ? -18 : 0)).toFixed(0)}` }
    tr1.setAttribute('d', d)
    ;[a0, b0].forEach((x, k) => E[k].setAttribute('transform', `scale(${pop(t, x).toFixed(3)})`))
  } }
}
void mono; void rg; void shade; void prog
