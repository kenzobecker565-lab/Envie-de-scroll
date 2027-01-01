/**
 * Les décors de « L'élastique ». Le quartier est une seule maquette : le sol à
 * y = 0, l'immeuble en feu à gauche (320 par étage), le chantier et la grue à
 * droite. La caméra y monte et y descend sans jamais couper.
 */
import { clamp, ease, lerp, rng } from '../engine.js'
import { G, clip, glow, lg, mono, rg, shade, soft, svg, txt, vol } from './kit.js'
import { makePerson } from './personnage.js'
import { box, city, motes, op, pop, screen, tr } from './commun.js'

export const JUDITH = { robe: '#ff8a2a', hair: 'long', hairColor: '#5a2a1c', female: true, skin: '#eab48c', shirt: '#22306e' }
const JUDITH_Q = { ...JUDITH, hair: 'queue' }
export const GRAND = { robe: '#3f7fe8', hair: 'enfant', hairColor: '#2a1a12', skin: '#c98a62' }
export const PETITE = { robe: '#ff6aa8', hair: 'bun', hairColor: '#2a1a12', skin: '#c98a62', female: true, petite: true }
export const CORENTIN = { robe: '#2f9a8a', hair: 'mop', hairColor: '#c9803a', skin: '#f7d2b2', shirt: '#ffe2b0' }
const POMPIER = { robe: '#1c2658', hair: 'short', hairColor: '#3b2416', skin: '#eab88c' }
const CHEF = { robe: '#8a94b8', hair: 'short', hairColor: '#8a8fa8', skin: '#e8a884', beard: true }

const ET = 320
export const FEN = { x: 960, y: -11.5 * ET }
export const CAB = { x: 2200, y: -4560 }
export const ECH = { x: 660, y: -7.55 * ET }
const FL = -4960

/** Un casque de chantier ou de pompier, posé sur la tête. */
function casque(p, c, visiere = '#fff') {
  const g = svg('g', {}, p)
  vol(g, 'M -168 -222 C -172 -350 -90 -388 0 -388 C 90 -388 172 -350 168 -222 Z', c, { hi: 0.4, sh: 0.3 })
  box(g, -26, -392, 52, 168, shade(c, -0.12), 20)
  box(g, -196, -240, 392, 34, visiere, 16)
  return g
}

/** Une flamme : trois langues emboîtées qui dansent. Le pied est en (0, 0). */
function flamme(p, x, y, s, seed = 0) {
  const g = G(p, x, y, s)
  const L = [['#ff5a2a', 1], ['#ffa32a', 0.72], ['#ffe27a', 0.42]].map(([c, k]) => [svg('path', { fill: c }, g), k])
  return { g, update(t, k0 = 1) {
    L.forEach(([e, k], i) => {
      const h = 260 * k * k0 * (0.86 + 0.14 * Math.sin(t * 9 + seed * 3 + i))
      const w = 96 * k * Math.min(1, 0.4 + k0 * 0.6)
      const a = 34 * k * Math.sin(t * 5.3 + seed + i * 0.7)
      const b = 22 * k * Math.sin(t * 8.1 + seed * 2 + i)
      e.setAttribute('d', `M ${-w} 0 C ${-w * 1.25} ${-h * 0.35} ${-w * 0.35 + b} ${-h * 0.5} ${a} ${-h} C ${w * 0.35 + b} ${-h * 0.62} ${w * 0.5} ${-h * 0.62} ${w * 0.55 + b} ${-h * 0.72} C ${w * 0.7} ${-h * 0.45} ${w * 1.2} ${-h * 0.3} ${w} 0 Z`)
    })
  } }
}

/** La benne à béton, accrochée ; l'origine est au crochet. `devant` passe devant les passagers. */
function benne(p) {
  const g = svg('g', {}, p)
  svg('path', { d: 'M 0 0 L -150 150 M 0 0 L 150 150', stroke: '#3a3f5a', 'stroke-width': 12, fill: 'none' }, g)
  svg('circle', { r: 26, fill: '#ffc63a', stroke: '#8a5a10', 'stroke-width': 8 }, g)
  const dedans = svg('g', {}, g)
  svg('path', { d: 'M -176 150 H 176 L 160 210 H -160 Z', fill: '#5a4a2a' }, dedans)
  const pc = clip([['rect', { x: -400, y: -500, width: 800, height: 800 }]])
  const passagers = svg('g', { 'clip-path': pc.url }, g)
  const f = svg('g', {}, g)
  vol(f, 'M -186 160 H 186 L 128 420 H -128 Z', '#ffb92e', { sh: 0.35, hi: 0.3 })
  box(f, -200, 146, 400, 34, '#e08a1a', 12)
  for (const x of [-96, -10, 76]) svg('path', { d: `M ${x} 420 L ${x + 44} 300 H ${x + 84} L ${x + 40} 420 Z`, fill: '#3a3050', opacity: 0.7 }, f)
  box(f, -40, 420, 80, 40, '#8a5a10', 8)
  return { g, passagers }
}

/** Le quartier. */
export function quartier(p) {
  const fond = svg('g', {}, p)
  box(fond, -400, -400, 1900, 2800, lg([[0, '#3a7fe0'], [0.45, '#7fc0f0'], [0.72, '#ffd8a0'], [1, '#ff9a7a']]))
  glow(fond, 830, 1180, 700, '#fff0c0', 0.8)
  const loin = svg('g', {}, fond)
  city(loin, { seed: 23, x0: -300, x1: 1500, base: 1500, hMin: 120, hMax: 420, color: '#8a86d0', density: 0.25 })
  city(loin, { seed: 31, x0: -300, x1: 1500, base: 1640, hMin: 90, hMax: 330, color: '#6a62b0', density: 0.3 })
  box(loin, -400, 1600, 1900, 900, '#6a62b0')
  const g = svg('g', {}, p)
  // La fumée, derrière puis devant.
  const r = rng(12)
  const fum = (par, n, x, y, c, o) => Array.from({ length: n }, (_, i) => ({ e: svg('circle', { r: 230, fill: rg([[0, c, 1], [0.55, c, 0.85], [1, c, 0]]), opacity: o }, par), x: x + (r() - 0.5) * 900, y, i, n, s: 0.7 + r() * 0.9 }))
  const F1 = fum(g, 14, 600, -3900, '#3a2f5a', 0.55)
  // Le sol.
  box(g, -3000, 0, 9000, 2400, lg([[0, '#7a78b0'], [0.25, '#4a4888'], [1, '#2c2a60']]))
  box(g, -3000, 0, 9000, 26, '#c8c4e8')
  // La grue, derrière le chantier.
  const mat = svg('g', {}, g)
  for (let y = 0; y > -4800; y -= 200) svg('path', { d: `M 2660 ${y} L 2820 ${y - 200} M 2820 ${y} L 2660 ${y - 200}`, stroke: '#f0a020', 'stroke-width': 16 }, mat)
  box(mat, 2644, -4960, 30, 4960, '#ffbf2e'); box(mat, 2806, -4960, 30, 4960, '#e09a1a')
  box(mat, 2560, -90, 360, 90, '#8a86a8', 10)
  const fle = svg('g', {}, g)
  svg('path', { d: `M 2740 -5460 L 300 ${FL - 110} M 2740 -5460 L 3560 ${FL - 90}`, stroke: '#4a4870', 'stroke-width': 14 }, fle)
  svg('path', { d: `M 2660 ${FL - 100} L 2740 -5480 L 2820 ${FL - 100} Z`, fill: 'none', stroke: '#ffbf2e', 'stroke-width': 26 }, fle)
  let z = `M -60 ${FL}`
  for (let x = -60, k = 0; x < 3560; x += 110, k++) z += ` L ${x + 110} ${k % 2 ? FL : FL - 116}`
  svg('path', { d: z, fill: 'none', stroke: '#f0a020', 'stroke-width': 14 }, fle)
  box(fle, -60, FL - 126, 3660, 24, '#ffbf2e'); box(fle, -60, FL - 10, 3660, 26, '#ffbf2e')
  vol(fle, `M 3260 ${FL - 20} H 3600 V ${FL + 260} H 3260 Z`, '#8a86a8', { sh: 0.4 })
  // L'immeuble.
  const im = svg('g', {}, g)
  soft(im, 700, -2000, 900, 2400, 0.35, '#2a2050')
  box(im, 0, -12 * ET - 90, 1240, 12 * ET + 90, lg([[0, '#ff9a6a'], [0.35, '#e88a78'], [1, '#c87a98']]), 8)
  box(im, 1130, -12 * ET - 90, 110, 12 * ET + 90, '#7a3a68', 0, { opacity: 0.35 })
  box(im, -40, -12 * ET - 130, 1320, 60, '#fff0e0', 10)
  const FLA = []
  const lueur = []
  for (let e = 0; e < 12; e++) {
    box(im, 0, -(e + 1) * ET - 4, 1240, 12, '#fff', 0, { opacity: 0.35 })
    const n = txt(im, String(e + 1), { x: 64, y: -(e + 0.5) * ET + 24, 'font-size': 76, fill: '#fff', opacity: 0.9 })
    void n
    ;[260, 580, 960].forEach((x, c) => {
      const y = -(e + 0.5) * ET
      const kid = e === 11 && c === 2
      const brule = (e >= 8 && !kid) || (e === 7 && c === 0)
      const w = kid ? 330 : 230
      box(im, x - w / 2 - 12, y - 122, w + 24, 250, '#fff4e6', 10)
      box(im, x - w / 2, y - 110, w, 224, brule ? lg([[0, '#8a1f2a'], [1, '#ffb03a']]) : kid ? lg([[0, '#6a2a4a'], [1, '#ff8a4a']]) : lg([[0, '#4a6ac8'], [1, '#a8d0ff']]), 6)
      if (!brule && !kid) svg('path', { d: `M ${x - 90} ${y + 100} L ${x + 10} ${y - 100} H ${x + 60} L ${x - 40} ${y + 100} Z`, fill: '#fff', opacity: 0.35 }, im)
      if (brule) { lueur.push([glow(im, x, y - 60, 330, '#ff8a2a', 0.8), e + c]); FLA.push({ f: flamme(im, x, y + 112, 1.05 + 0.15 * ((e + c) % 3), e * 1.7 + c), x, y }) }
    })
  }
  // La fenêtre du douzième : les deux enfants.
  const cf = clip([['rect', { x: FEN.x - 165, y: FEN.y - 110, width: 330, height: 224, rx: 6 }]])
  const fen = svg('g', { 'clip-path': cf.url }, im)
  const fd = flamme(fen, FEN.x - 120, FEN.y + 112, 0.8, 5)
  const fd2 = flamme(fen, FEN.x + 130, FEN.y + 112, 0.7, 8)
  const grandF = svg('g', {}, fen)
  const gF = makePerson(grandF, { ...GRAND, rim: '#ffb060' })
  const petiteF = svg('g', {}, fen)
  const pF = makePerson(petiteF, { ...PETITE, rim: '#ffb060' })
  box(im, FEN.x - 190, FEN.y + 108, 380, 26, '#fff', 8)
  const F2 = fum(g, 9, 500, -3700, '#4a3a6a', 0.32)
  // Le camion et son échelle, qui s'arrête au huitième.
  const cam = svg('g', {}, g)
  const eg = G(cam, 1360, -330)
  const LEN = Math.hypot(1360 - ECH.x, -330 - ECH.y - 0)
  const ang = (Math.atan2(ECH.y + 330, ECH.x - 1360) * 180) / Math.PI
  const ech = svg('g', { transform: `rotate(${ang})` }, eg)
  for (const s of [-1, 1]) box(ech, 0, s * 44 - 9, LEN, 18, '#f4f6ff', 6)
  for (let x = 40; x < LEN; x += 78) box(ech, x, -44, 14, 88, '#c8d0f0', 5)
  vol(cam, 'M 1120 -60 V -300 Q 1120 -330 1150 -330 H 1720 V -60 Z', '#e5344e', { sh: 0.35, hi: 0.25 })
  vol(cam, 'M 1720 -60 V -360 H 1860 Q 1920 -360 1940 -300 L 1970 -190 V -60 Z', '#e5344e', { sh: 0.35, hi: 0.25 })
  box(cam, 1760, -330, 130, 120, '#bfe6ff', 12); box(cam, 1120, -170, 850, 26, '#fff')
  for (const x of [1270, 1580, 1840]) { svg('circle', { cx: x, cy: -50, r: 66, fill: '#1c1838' }, cam); svg('circle', { cx: x, cy: -50, r: 28, fill: '#c8d0f0' }, cam) }
  const gy = [glow(cam, 1800, -390, 260, '#3a7bff', 1), glow(cam, 1200, -350, 220, '#3a7bff', 1)]
  // Le pompier, en haut de l'échelle.
  const pcl = clip([['rect', { x: ECH.x - 400, y: ECH.y - 500, width: 900, height: 600 }]])
  const pg = svg('g', { 'clip-path': pcl.url }, cam)
  const pomp = makePerson(pg, { ...POMPIER, rim: '#ffb060' })
  casque(pomp.head, '#e8ecf8', '#ffc63a')
  vol(cam, `M ${ECH.x - 130} ${ECH.y - 20} H ${ECH.x + 170} L ${ECH.x + 150} ${ECH.y + 130} H ${ECH.x - 110} Z`, '#e5344e', { sh: 0.35, hi: 0.3 })
  box(cam, ECH.x - 146, ECH.y - 36, 332, 28, '#fff', 10)
  // Le chantier : la dalle, l'échafaudage.
  const ch = svg('g', {}, g)
  for (let e = 0; e < 4; e++) { box(ch, 2050, -(e + 1) * 400, 560, 44, '#b8b4d0', 4); for (const x of [2090, 2320, 2550]) box(ch, x, -(e + 1) * 400, 34, 400, '#9a96b8') }
  const EC = []
  for (let e = 0; e < 4; e++) for (const [x, w, k] of [[2060, 20, 'v'], [2300, 20, 'v'], [2540, 20, 'v'], [2030, 560, 'h'], [2050, 260, 'd'], [2300, 260, 'd']]) {
    const q = svg('g', {}, ch)
    const y = -e * 330
    if (k === 'v') box(q, -10, -165, w, 330, '#5ac0e8', 6)
    else if (k === 'h') box(q, -280, -16, 560, 34, '#e0a060', 6)
    else svg('path', { d: 'M -120 150 L 120 -150', stroke: '#5ac0e8', 'stroke-width': 14 }, q)
    const cx = k === 'v' ? x : k === 'h' ? 2310 : x + 130
    const cy = k === 'h' ? y - 330 : y - 165
    EC.push({ q, cx, cy, vx: -300 + r() * 420, vy: -420 * r() - 60, w: (r() - 0.5) * 460, d: (3 - e) * 0.05 + r() * 0.1, k })
  }
  const cog = svg('g', {}, g)
  const cor = makePerson(cog, { ...CORENTIN, rim: '#ffe0b0' })
  casque(cor.head, '#ffd23a', '#ffb92e')
  const etb = svg('g', {}, g)
  vol(etb, 'M 1890 0 V -170 H 2390 V 0 Z', '#b0783a', { sh: 0.3 })
  for (const x of [1990, 2090, 2190, 2290]) box(etb, x, -160, 8, 160, '#7a4a20', 0, { opacity: 0.5 })
  box(etb, 1850, -30, 580, 34, '#8a5a2a', 6)
  box(etb, 1850, -200, 580, 44, '#e0a45a', 8); box(etb, 1900, -232, 380, 32, '#f0c890', 5)
  // Le chariot, le câble, la benne.
  const ct = svg('g', {}, g)
  box(ct, -60, -6, 120, 44, '#3a3f5a', 10)
  const pend = svg('g', {}, ct)
  const cab1 = svg('path', { stroke: '#2a2848', 'stroke-width': 10 }, pend)
  const bg = svg('g', {}, pend)
  const be = benne(bg)
  const gb = svg('g', {}, be.passagers)
  const gB = makePerson(gb, { ...GRAND, rim: '#ffb060' })
  const pb = svg('g', {}, be.passagers)
  const pB = makePerson(pb, { ...PETITE, rim: '#ffb060' })
  // La cabine, vitrée ; Judith et le boîtier d'alarme.
  const K = svg('g', {}, g)
  box(K, 1880, -4900, 760, 640, '#ffbf2e', 30)
  box(K, 1920, -4860, 680, 470, lg([[0, '#8fd0ff'], [0.6, '#ffe0b8'], [1, '#ffb890']]), 16)
  const kr = box(K, 1920, -4860, 680, 470, '#ff1f3a', 16, { opacity: 0, ...screen })
  const kc = clip([['rect', { x: 1920, y: -4860, width: 680, height: 470, rx: 16 }]])
  const kin = svg('g', { 'clip-path': kc.url }, K)
  vol(kin, 'M 1980 -4300 V -4640 Q 1980 -4740 2080 -4740 H 2180 Q 2280 -4740 2280 -4640 V -4300 Z', '#4a4f8a', { sh: 0.4 })
  const j1g = svg('g', {}, kin)
  const j1 = makePerson(j1g, { ...JUDITH_Q, rim: '#ffd9a0' })
  const j2g = svg('g', {}, kin)
  const j2 = makePerson(j2g, { ...JUDITH, rim: '#ffd9a0' })
  svg('path', { d: 'M 1920 -4390 L 2160 -4860 H 2240 L 2000 -4390 Z', fill: '#fff', opacity: 0.22 }, kin)
  // Le boîtier.
  const B = G(kin, 2440, -4590)
  box(B, -122, -170, 244, 420, lg([[0, '#4a5078'], [1, '#262a50']]), 24, { stroke: '#8a90b8', 'stroke-width': 6 })
  box(B, -92, -142, 184, 96, '#0c1030', 12)
  const kmh = txt(B, '90', { x: -26, y: -68, 'font-size': 78, fill: '#ff5a6a' })
  txt(B, 'km/h', { x: 56, y: -70, 'font-size': 26, fill: '#ff9aa4' })
  const bh = glow(B, 0, 50, 260, '#ff2a40', 1)
  svg('circle', { cy: 50, r: 84, fill: '#ffc63a' }, B)
  for (let k = 0; k < 8; k++) svg('path', { d: 'M -14 -84 L 14 -84 L 26 -64 L -26 -64 Z', fill: '#262a50', transform: `translate(0 50) rotate(${k * 45})` }, B)
  const bt = svg('g', {}, B)
  vol(bt, 'M -58 50 A 58 58 0 1 1 58 50 A 58 58 0 1 1 -58 50 Z', '#ff2f45', { hi: 0.45, sh: 0.3 })
  txt(bt, 'STOP', { y: 62, 'font-size': 36, fill: '#fff' })
  // L'élastique : il s'étire, puis il se referme en croix sur le bouton.
  const el = svg('g', {}, B)
  const e1 = svg('path', { fill: 'none', stroke: '#c0206a', 'stroke-width': 21, 'stroke-linecap': 'round' }, el)
  const e2 = svg('path', { fill: 'none', stroke: '#ff7ab8', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-dasharray': '10 12' }, el)
  // Le vent, en filets.
  const V = Array.from({ length: 16 }, (_, i) => ({ e: svg('path', { fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round' }, p), y: 90 + i * 112 + r() * 60, v: 1500 + r() * 1500, o: r() * 3000, l: 200 + r() * 320 }))
  return {
    g,
    /**
     * cam, sx, sy, rot ; vent 0…1 ; chariot : abscisse ; cable : longueur ; pend : angle ;
     * petite, grand : 'fen' | 'ben' | null ; alarme 0…1 ; elas 0…1 ; chute : secondes
     * depuis le choc sur l'échafaudage (< 0 : debout) ; coup : 1 si Judith a les cheveux lâchés.
     */
    update(t, { cam: c, sx = 540, sy = 900, rot = 0, vent = 0, chariot = 2300, cable = 500, pend: a = 0, petite = 'fen', grand = 'fen', alarme = 0, elas = 0, chute = -1, bouche = 0, geste = null, calme = false }) {
      loin.setAttribute('transform', `translate(${(-(c.cx - 1200) * 0.05).toFixed(1)} ${(-(c.cy + 2000) * 0.12 * Math.min(1, c.z + 0.3)).toFixed(1)})`)
      g.setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${rot.toFixed(3)}) scale(${c.z.toFixed(4)}) translate(${(-c.cx).toFixed(1)} ${(-c.cy).toFixed(1)})`)
      const vis = (x, y, w) => Math.abs(x - c.cx) * c.z < 560 + w * c.z && Math.abs(y - c.cy) * c.z < 1050 + w * c.z
      for (const [L, d] of [[F1, 1], [F2, 1.3]]) for (const f of L) {
        const u = (f.i / f.n + t * 0.16 * d) % 1
        f.e.setAttribute('transform', `translate(${(f.x + 900 * u * (0.25 + vent) + 60 * Math.sin(t + f.i)).toFixed(1)} ${(f.y - 2300 * u).toFixed(1)}) scale(${(f.s * (0.5 + 2.1 * u)).toFixed(3)})`)
        op(f.e, (d > 1 ? 0.3 : 0.5) * Math.sin(Math.PI * Math.min(1, u * 1.05)))
      }
      for (const f of FLA) { const on = vis(f.x, f.y, 320); f.f.g.setAttribute('display', on ? 'inline' : 'none'); if (on) f.f.update(t) }
      for (const [e, k] of lueur) op(e, 0.55 + 0.25 * Math.sin(t * 7 + k))
      const vf = vis(FEN.x, FEN.y, 300)
      if (vf) { fd.update(t, 0.8); fd2.update(t, 0.7) }
      grandF.setAttribute('display', vf && grand === 'fen' ? 'inline' : 'none')
      petiteF.setAttribute('display', vf && petite === 'fen' ? 'inline' : 'none')
      const w = Math.sin(t * 9)
      if (vf && grand === 'fen') gF.update(t, { x: FEN.x - (petite === 'fen' ? 78 : 0), y: FEN.y + 62, scale: 0.42, brows: 'worried', mouth: petite === 'fen' ? 0.45 * Math.abs(Math.sin(t * 7)) : 0.05, look: [petite === 'fen' ? 0.2 : 0.7, 0.4], armL: petite === 'fen' ? [0.6, 2.4 + 0.25 * w] : null, tilt: 3 * Math.sin(t * 3), seed: 0.4 })
      if (vf && petite === 'fen') pF.update(t, { x: FEN.x + 74, y: FEN.y + 82, scale: 0.37, brows: 'worried', mouth: 0.4 * Math.abs(Math.sin(t * 6 + 1)), look: [0.1, 0.5], armR: [0.6, 2.4 - 0.25 * w], tilt: -4 + 3 * Math.sin(t * 2.6), seed: 1.2 })
      gy.forEach((e, k) => op(e, Math.sin(t * 13 + k * 3) > 0 ? 0.9 : 0.1))
      const vp = vis(ECH.x, ECH.y, 400)
      pg.setAttribute('display', vp ? 'inline' : 'none')
      if (vp) pomp.update(t, { x: ECH.x + 20, y: ECH.y - 112, scale: 0.46, brows: 'worried', mouth: 0.4 * Math.abs(Math.sin(t * 8)), look: [0.4, -1], tilt: 6, nod: -0.6, armR: [0.5, 2.5 + 0.12 * w], armL: [0.7, 0.6], seed: 0.9 })
      for (const q of EC) {
        const u = Math.max(0, chute - q.d)
        const y = q.cy + q.vy * u + 1500 * u * u
        const sol = q.k === 'v' ? -20 : -14
        tr(q.q, q.cx + q.vx * Math.min(u, 0.75), Math.min(y, sol), 1, y < sol ? q.w * u : q.w * 0.55 + (q.k === 'v' ? 80 : 4))
      }
      const vc = vis(2140, -300, 400)
      cog.setAttribute('display', vc ? 'inline' : 'none')
      if (vc) cor.update(t, chute >= 0 ? { x: 2140 - 26 * Math.min(1, chute * 3), y: -330, scale: 0.74, brows: 'surprised', mouth: 0.7, look: [0.4, -1], nod: -0.7, armL: [0.9, 1.7], armR: [0.9, 1.7], seed: 0.5 } : { x: 2140, y: -330, scale: 0.74, brows: 'neutral', smile: 0.4, look: [0, 0.7], tilt: 3, armR: [0.5, 0.9 + 0.3 * Math.sin(t * 8)], handR: 'fist', seed: 0.5 })
      ct.setAttribute('transform', `translate(${chariot.toFixed(1)} ${FL})`)
      pend.setAttribute('transform', `rotate(${a.toFixed(3)})`)
      cab1.setAttribute('d', `M 0 20 V ${cable.toFixed(1)}`)
      bg.setAttribute('transform', `translate(0 ${cable.toFixed(1)}) rotate(${(-a * 0.35 + 2 * vent * Math.sin(t * 3)).toFixed(2)})`)
      gb.setAttribute('display', grand === 'ben' ? 'inline' : 'none')
      pb.setAttribute('display', petite === 'ben' ? 'inline' : 'none')
      if (grand === 'ben') gB.update(t, { x: 0, y: 96, scale: 0.46, brows: 'worried', mouth: 0.5 * Math.abs(Math.sin(t * 5)), look: [-0.4, 0.6], armL: [0.6, 1.5], armR: [0.6, 1.5], handL: 'fist', handR: 'fist', seed: 0.4 })
      if (petite === 'ben') pB.update(t, { x: 0, y: 108, scale: 0.42, brows: 'worried', mouth: 0.35 * Math.abs(Math.sin(t * 5)), look: [-0.8, -0.4], armL: [0.8, 2.1 + 0.2 * w], seed: 1.2 })
      const vk = vis(2240, -4600, 420)
      K.setAttribute('display', vis(2240, -4600, 500) ? 'inline' : 'none')
      const lach = elas > 0
      j1g.setAttribute('display', vk && !lach ? 'inline' : 'none')
      j2g.setAttribute('display', vk && lach ? 'inline' : 'none')
      const J = { x: 2130, y: -4560, scale: 0.72, brows: alarme > 0.3 && !lach ? 'worried' : 'determined', look: [lach || alarme > 0.3 ? 0.8 : -0.8, 0.1], turn: lach || alarme > 0.3 ? 0.4 : -0.35, mouth: bouche, tilt: 2 * Math.sin(t * 2), seed: 0.7, armR: geste ?? (lach ? [1.15, 1.1] : [0.5, 1.1]), handR: 'fist' }
      if (vk) (lach ? j2 : j1).update(t, J)
      const al = alarme * (elas >= 1 ? 0 : 1)
      op(kr, al * (0.25 + 0.25 * Math.sin(t * 16)))
      op(bh, al * (0.6 + 0.4 * Math.sin(t * 16)))
      kmh.textContent = String(calme ? 34 : Math.round(90 + 2 * Math.sin(t * 7)))
      bt.setAttribute('transform', `translate(0 ${elas >= 1 ? 5 : 0}) `)
      op(el, elas > 0 ? 1 : 0)
      if (elas > 0) {
        const u = ease.back(2)(clamp(elas))
        const X = lerp(210, 74, u)
        const Y = lerp(-60, 46, u)
        const d = elas < 0.5 ? `M ${-X} ${50 - Y * 0.3} C ${-X * 0.5} ${50 - 120} ${X * 0.5} ${50 - 120} ${X} ${50 - Y * 0.3} C ${X * 0.5} ${130} ${-X * 0.5} ${130} ${-X} ${50 - Y * 0.3}` : `M ${-X} ${50 - Y} L ${X} ${50 + Y} M ${-X} ${50 + Y} L ${X} ${50 - Y}`
        e1.setAttribute('d', d); e2.setAttribute('d', d)
      }
      for (const q of V) {
        const u = ((t * q.v + q.o) % 3000) - 900
        q.e.setAttribute('d', `M ${u.toFixed(0)} ${q.y.toFixed(0)} q ${q.l * 0.3} ${-22 * Math.sin(t * 3 + q.o)} ${q.l * 0.6} 0 t ${q.l * 0.4} 4`)
        op(q.e, 0.42 * vent)
      }
    },
  }
}

// ============================================ les plans du duel

/** 04 · l'anémomètre : 72 est la limite, l'aiguille passe à 90. */
export function anemo(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#5aa8f0'], [1, '#c8e8ff']]))
  const L = Array.from({ length: 9 }, (_, i) => svg('path', { fill: 'none', stroke: '#fff', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: 0.6 }, g))
  const c = G(g, -170, 50, 0.78)
  soft(c, 6, 0, 340, 330, 0.4)
  svg('circle', { r: 316, fill: '#1c2250', stroke: '#fff', 'stroke-width': 16 }, c)
  const arc = (a, b, col) => { const P = (x) => { const q = ((-210 + 240 * (x / 120)) * Math.PI) / 180; return `${(248 * Math.cos(q)).toFixed(1)} ${(248 * Math.sin(q)).toFixed(1)}` }; svg('path', { d: `M ${P(a)} A 248 248 0 ${((b - a) / 120) * 240 > 180 ? 1 : 0} 1 ${P(b)}`, fill: 'none', stroke: col, 'stroke-width': 52 }, c) }
  arc(0, 45, '#3fd08a'); arc(45, 72, '#ffc63a'); arc(72, 120, '#ff3f55')
  const lim = G(c, 0, 0, 1, -210 + 240 * 0.6)
  box(lim, 190, -7, 118, 14, '#fff')
  const ai = svg('path', { d: 'M -30 -13 L 236 0 L -30 13 Z', fill: '#fff' }, c)
  svg('circle', { r: 34, fill: '#ff8a2a' }, c)
  const v = txt(c, '0', { y: 150, 'font-size': 130, fill: '#fff' })
  const pan = G(g, 330, -20)
  const pq = svg('g', {}, pan)
  box(pq, -150, -170, 300, 330, '#fff', 20, { stroke: '#e5344e', 'stroke-width': 16 })
  txt(pq, 'STOP À', { y: -86, 'font-size': 60, fill: '#22306e' }); txt(pq, '72', { y: 64, 'font-size': 170, fill: '#e5344e' }); txt(pq, 'km/h', { y: 124, 'font-size': 50, fill: '#22306e' })
  return { g, update(t, { t0, a }) {
    L.forEach((e, i) => { const u = ((t * (900 + i * 90) + i * 400) % 1700) - 800; e.setAttribute('d', `M ${u.toFixed(0)} ${-290 + i * 74} q 60 ${-20 * Math.sin(t * 4 + i)} 130 0 t 110 0`) })
    const k = 90 * ease.back(1.4)(clamp((t - t0) / 1)) + 2.4 * Math.sin(t * 23)
    ai.setAttribute('transform', `rotate(${(-210 + 2 * k).toFixed(2)})`)
    v.textContent = String(Math.max(0, Math.round(k)))
    pq.setAttribute('transform', `scale(${pop(t, a).toFixed(3)}) rotate(4)`)
  } }
}

/** 05 · la porte, et 600 degrés derrière. */
export function porte(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#7a3a5a'], [1, '#4a2048']]))
  const h = glow(g, -140, 60, 520, '#ff8a2a', 1)
  const Fd = [-330, -230, -40, 60].map((x, i) => flamme(g, x, 300, 1.5, i * 2.1))
  box(g, -330, -320, 380, 660, lg([[0, '#fff0dc'], [1, '#d8a888']]), 12, { stroke: '#5a2a3a', 'stroke-width': 14 })
  for (const y of [-270, 20]) box(g, -280, y, 280, 240, '#fff', 10, { opacity: 0.35 })
  svg('circle', { cx: 6, cy: 20, r: 24, fill: '#ffb92e' }, g)
  const r = [box(g, -334, 326, 388, 22, '#ffd23a', 4), box(g, 42, -320, 14, 660, '#ffd23a', 4)]
  const T = G(g, 290, 0)
  box(T, -52, -290, 104, 480, '#fff', 52)
  svg('circle', { cy: 210, r: 92, fill: '#fff' }, T); svg('circle', { cy: 210, r: 68, fill: '#ff2f45' }, T)
  const m = box(T, -24, 0, 48, 200, '#ff2f45', 20)
  for (let k = 0; k < 9; k++) box(T, 60, -240 + k * 44, k % 2 ? 24 : 42, 8, '#fff', 4)
  const n = G(g, 290, -30)
  const nq = svg('g', {}, n)
  box(nq, -170, -78, 340, 146, '#e5344e', 28, { stroke: '#fff', 'stroke-width': 10 })
  txt(nq, '600°', { y: 36, 'font-size': 126, fill: '#fff' })
  return { g, update(t, { t0, a }) {
    Fd.forEach((f) => f.update(t)); op(h, 0.7 + 0.3 * Math.sin(t * 8)); r.forEach((e) => op(e, 0.6 + 0.4 * Math.sin(t * 11)))
    const u = ease.io3(clamp((t - t0) / Math.max(0.4, a - t0)))
    m.setAttribute('y', (160 - 420 * u).toFixed(1)); m.setAttribute('height', (50 + 420 * u).toFixed(1))
    nq.setAttribute('transform', `scale(${pop(t, a).toFixed(3)}) rotate(-5)`)
  } }
}

/** 06 · une benne pour du béton, à trente-cinq mètres. */
export function vide(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#4a9af0'], [1, '#ffe0b8']]))
  const v = svg('g', {}, g)
  city(v, { seed: 61, x0: -560, x1: 560, base: 360, hMin: 40, hMax: 130, color: '#8a7ac8', density: 0.4, win: 10 })
  svg('path', { d: 'M -200 -400 V -230', stroke: '#2a2848', 'stroke-width': 10 }, g)
  const q = G(g, -200, -240)
  const b = benne(q)
  const bet = svg('g', {}, b.passagers)
  svg('path', { d: 'M -166 170 Q -120 90 -50 112 Q 10 60 70 104 Q 130 96 166 170 Z', fill: '#a8a8bc' }, bet)
  const en = svg('g', {}, b.passagers)
  const e1 = makePerson(en, { ...GRAND, rim: '#fff' })
  const e2 = makePerson(en, { ...PETITE, rim: '#fff' })
  const R = G(g, 250, 0)
  box(R, -8, -270, 16, 560, '#fff', 8)
  for (const y of [-270, 290]) box(R, -60, y - 8, 120, 16, '#fff', 8)
  const m = svg('path', { d: 'M -30 -230 L 0 -266 L 30 -230 M -30 250 L 0 286 L 30 250', stroke: '#fff', 'stroke-width': 14, fill: 'none' }, R)
  const n = svg('g', {}, R)
  box(n, -170, -76, 340, 146, '#22306e', 28, { stroke: '#fff', 'stroke-width': 10 }); txt(n, '35 M', { y: 34, 'font-size': 124, fill: '#fff' })
  return { g, update(t, { a, b: b0 }) {
    const s = t > a
    op(bet, s ? 0 : 1); op(en, s ? 1 : 0)
    q.setAttribute('transform', `translate(-200 -240) rotate(${(5 * Math.sin(t * 2.2)).toFixed(2)}) scale(0.96)`)
    if (s) { e1.update(t, { x: -78, y: 80, scale: 0.42, brows: 'worried', mouth: 0.2, look: [0.2, 0.8], seed: 0.4 }); e2.update(t, { x: 80, y: 96, scale: 0.38, brows: 'worried', mouth: 0.2, look: [-0.2, 0.8], seed: 1.2 }) }
    n.setAttribute('transform', `scale(${pop(t, b0).toFixed(3)}) rotate(-4)`); void m
  } }
}

/** 09 · l'heure d'évacuation, et le chef qui dit de rester. */
export function chef(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#ffd08a'], [1, '#f08a5a']]))
  for (let k = 0; k < 6; k++) svg('path', { d: `M ${-560 + k * 220} 360 V -360 M ${-560 + k * 220} ${-200} H ${-340 + k * 220}`, stroke: '#fff', 'stroke-width': 14, opacity: 0.3 }, g)
  const H = G(g, -270, -40)
  const hq = svg('g', {}, H)
  box(hq, -210, -190, 420, 360, '#fff', 26, { stroke: '#e5344e', 'stroke-width': 16 })
  txt(hq, 'ÉVACUATION', { y: -116, 'font-size': 60, fill: '#e5344e' })
  svg('circle', { cy: 34, r: 112, fill: '#f4f6ff', stroke: '#22306e', 'stroke-width': 12 }, hq)
  const a1 = box(hq, -7, -60, 14, 100, '#22306e', 7, {})
  const a2 = box(hq, -5, -92, 10, 132, '#e5344e', 5, {})
  const c1 = svg('g', {}, g)
  const e = makePerson(c1, { ...CHEF, rim: '#fff0d0' })
  casque(e.head, '#ffffff', '#c8d0f0')
  const c2 = svg('g', {}, g)
  const k = makePerson(c2, { ...CORENTIN, rim: '#fff0d0' })
  casque(k.head, '#ffd23a', '#ffb92e')
  const bu = G(g, -100, -140)
  const bq = svg('g', {}, bu)
  svg('path', { d: 'M -250 -110 H 250 Q 290 -110 290 -70 V 40 Q 290 80 250 80 H 190 L 250 150 L 100 80 H -250 Q -290 80 -290 40 V -70 Q -290 -110 -250 -110 Z', fill: '#fff', stroke: '#22306e', 'stroke-width': 10 }, bq)
  txt(bq, 'TU RESTES !', { y: 16, 'font-size': 92, fill: '#e5344e' })
  return { g, update(t, { a }) {
    const s = t > a - 0.05
    op(hq, s ? 0 : 1)
    a1.setAttribute('transform', `rotate(${(300 + 30 * clamp((t - a + 1.6) / 1.2)).toFixed(1)} 0 34)`)
    a2.setAttribute('transform', `rotate(${(360 * clamp((t - a + 1.6) / 1.2)).toFixed(1)} 0 34)`)
    e.update(t, { x: 300, y: 150, scale: 0.92, brows: 'determined', look: [-0.9, 0.1], turn: -0.4, mouth: s ? 0.55 * Math.abs(Math.sin(t * 9)) : 0, armL: s ? [0.6, 1.5 + 0.1 * Math.sin(t * 10)] : null, handL: 'point', seed: 0.7 })
    c2.setAttribute('display', s ? 'inline' : 'none')
    if (s) k.update(t, { x: -280, y: 210, scale: 0.8, brows: 'worried', look: [0.9, -0.3], turn: 0.35, mouth: 0.05, seed: 1.1 })
    bq.setAttribute('transform', `scale(${(0.82 * pop(t, a)).toFixed(3)}) rotate(-3)`)
  } }
}

/** 10 · l'atelier : le rabot est posé, la manche est vide. */
export function atelier(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#e8b070'], [1, '#a8603a']]))
  for (let k = 0; k < 8; k++) box(g, -560, -360 + k * 92, 1120, 5, '#7a3a20', 0, { opacity: 0.35 })
  for (const [x, h] of [[-470, 210], [-400, 170], [-330, 190]]) { box(g, x, -320, 14, h, '#c8d0e8', 5); box(g, x - 14, -320 + h, 42, 80, '#7a3a20', 12) }
  svg('path', { d: 'M 250 -300 H 480 L 500 -210 L 480 -222 L 466 -204 L 450 -222 L 434 -204 L 418 -222 L 402 -204 L 386 -222 L 370 -204 L 354 -222 L 338 -204 L 322 -222 L 306 -204 L 290 -222 L 250 -210 Z', fill: '#dfe6f8' }, g)
  const m = motes(g, { seed: 3, n: 16, x: -540, y: -340, w: 1080, h: 600, color: '#fff0d0', size: 6 })
  const e = makePerson(g, { ...CORENTIN, rim: '#ffe6b8' })
  // La manche droite (à gauche de l'image), repliée et épinglée.
  const M = G(g, 0, 0)
  vol(M, 'M -56 -34 C -30 -70 40 -60 52 -16 L 44 118 Q 0 146 -42 118 Z', '#2f9a8a', { sh: 0.35 })
  box(M, -34, 82, 70, 14, '#e8ecf8', 7, { transform: 'rotate(-14)' })
  box(g, -560, 236, 1120, 150, '#e0a45a', 0); box(g, -560, 236, 1120, 16, '#fff0c8', 0, { opacity: 0.7 })
  const ra = G(g, 300, 210)
  vol(ra, 'M -120 30 V -30 H 90 L 130 30 Z', '#8a4a28', { hi: 0.3 }); vol(ra, 'M -70 -30 Q -80 -90 -40 -90 Q -10 -80 -20 -30 Z', '#5a2a18'); svg('circle', { cx: 60, cy: -46, r: 24, fill: '#5a2a18' }, ra)
  return { g, update(t, { a }) {
    m(t)
    const x = -90 + 3 * Math.sin(t)
    e.update(t, { x, y: 10, scale: 0.86, brows: t > a ? 'sad' : 'worried', look: [t > a ? -0.8 : 0.7, 0.7], tilt: t > a ? -5 : 3, mouth: 0, seed: 0.5 })
    tr(M, x - 158, 170, 0.86, 6 + 3 * Math.sin(t * 1.6))
  } }
}

/** 11 · le rapport des pompiers : trois minutes. */
export function rapport(p) {
  const g = svg('g', {}, p)
  box(g, -560, -360, 1120, 720, lg([[0, '#ff9a5a'], [1, '#c83a4a']]))
  const F = [-460, -300, 330, 480].map((x, i) => flamme(g, x, 380, 1.6, i * 1.7))
  const f = G(g, -170, 0, 0.78, -5)
  const q = svg('g', {}, f)
  soft(q, 10, 14, 290, 340, 0.5)
  box(q, -240, -310, 480, 640, '#fffaf0', 12)
  box(q, -240, -310, 480, 96, '#22306e', 12); txt(q, 'RAPPORT', { y: -242, 'font-size': 66, fill: '#fff' })
  const li = Array.from({ length: 6 }, (_, k) => box(q, -196, -176 + k * 48, 392 - (k % 3) * 60, 18, '#a8b0cc', 9))
  const s = G(q, 0, 190)
  const sq = svg('g', {}, s)
  box(sq, -214, -66, 428, 124, 'none', 18, { stroke: '#e5344e', 'stroke-width': 12 }); txt(sq, 'SANS LA GRUE : MORTS', { y: 14, 'font-size': 38, fill: '#e5344e' })
  const c = G(g, 300, -20)
  const cq = svg('g', {}, c)
  svg('circle', { r: 178, fill: '#fff', stroke: '#22306e', 'stroke-width': 18 }, cq); box(cq, -26, -222, 52, 36, '#22306e', 8)
  const pa = svg('path', { fill: '#e5344e' }, cq)
  txt(cq, '3', { y: 40, 'font-size': 190, fill: '#22306e' }); txt(cq, 'MINUTES', { y: 104, 'font-size': 50, fill: '#22306e' })
  return { g, update(t, { a, b, c: c0 }) {
    F.forEach((e) => e.update(t))
    li.forEach((e, k) => e.setAttribute('width', ((392 - (k % 3) * 60) * clamp((t - a) * 5 - k * 0.6)).toFixed(1)))
    const u = clamp((t - b + 0.08) / 0.18); op(sq, u > 0 ? 1 : 0); sq.setAttribute('transform', `rotate(-6) scale(${lerp(2.2, 1, ease.out3(u)).toFixed(3)})`)
    cq.setAttribute('transform', `scale(${pop(t, c0).toFixed(3)})`)
    const an = Math.PI * 2 * (1 - clamp((t - c0) / 1.1)) * 0.9999
    pa.setAttribute('d', `M 0 0 L 0 -166 A 166 166 0 ${an > Math.PI ? 1 : 0} 1 ${(166 * Math.sin(an)).toFixed(1)} ${(-166 * Math.cos(an)).toFixed(1)} Z`); op(pa, 0.35)
  } }
}

/** 12 · l'alarme : elle hurle, puis on la fait taire. */
export function alarme(p) {
  const g = svg('g', {}, p)
  const f1 = box(g, -560, -360, 1120, 720, lg([[0, '#ff6a6a'], [1, '#a81f4a']]))
  const f2 = box(g, -560, -360, 1120, 720, lg([[0, '#6a78c0'], [1, '#2a3070']]))
  const ray = svg('g', {}, g)
  for (const s of [0, 180]) svg('path', { d: 'M 0 0 L 900 -260 L 900 260 Z', fill: '#fff', opacity: 0.3, transform: `rotate(${s})` }, ray)
  const on = [1, 2, 3].map((k) => svg('g', {}, g))
  on.forEach((e, k) => { for (const s of [-1, 1]) svg('path', { d: `M ${s * (240 + k * 70)} ${-90 - k * 30} Q ${s * (300 + k * 84)} 0 ${s * (240 + k * 70)} ${90 + k * 30}`, fill: 'none', stroke: '#fff', 'stroke-width': 20, 'stroke-linecap': 'round' }, e) })
  const L = svg('g', {}, g)
  vol(L, 'M -190 170 V 120 Q -190 90 -160 90 H 160 Q 190 90 190 120 V 170 Z', '#3a3f6a', { hi: 0.3 })
  const du = vol(L, 'M -140 90 V -50 C -140 -210 140 -210 140 -50 V 90 Z', '#ff2f45', { hi: 0.5, sh: 0.3 }); void du
  const E = svg('g', {}, L)
  for (const d of ['M -166 -60 Q 0 20 166 -30', 'M -166 30 Q 0 -40 166 60']) { svg('path', { d, fill: 'none', stroke: '#c0206a', 'stroke-width': 34, 'stroke-linecap': 'round' }, E); svg('path', { d, fill: 'none', stroke: '#ff7ab8', 'stroke-width': 12, 'stroke-dasharray': '16 18' }, E) }
  const H = [-430, -330, 330, 430].map((x, i) => { const q = G(g, x, 290); vol(q, 'M -60 90 V 10 Q -60 -40 0 -40 Q 60 -40 60 10 V 90 Z', ['#ff8a2a', '#2f9a8a', '#ff8a2a', '#4f7dff'][i]); svg('circle', { cy: -76, r: 44, fill: '#eab88c' }, q); svg('path', { d: 'M -52 -84 Q -50 -136 0 -136 Q 50 -136 52 -84 Z', fill: '#ffd23a' }, q); return q })
  return { g, update(t, { a }) {
    const s = t > a
    op(f1, s ? 0 : 1); op(f2, s ? 1 : 0); op(ray, s ? 0 : 1); ray.setAttribute('transform', `translate(0 -40) rotate(${((t * 260) % 360).toFixed(1)})`)
    on.forEach((e, k) => op(e, s ? 0 : clamp(Math.sin(t * 12 - k * 0.9) * 2)))
    L.setAttribute('transform', `translate(${s ? 0 : (6 * Math.sin(t * 60)).toFixed(1)} -20)`)
    E.setAttribute('transform', `scale(${s ? pop(t, a + 0.05, 0.25).toFixed(3) : 0.001})`)
    H.forEach((q, i) => tr(q, [-430, -330, 330, 430][i], 290 - (s ? 0 : 8 * Math.abs(Math.sin(t * 8 + i)))))
  } }
}

/** 13 · les deux enfants dans leur couverture ; l'élastique sous scellé. 1080 × 1920. */
export function scelle(p) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, lg([[0, '#4a9af0'], [0.5, '#ffd8a0'], [1, '#ff9a7a']]))
  glow(g, 540, 820, 760, '#fff4d0', 0.9)
  city(g, { seed: 71, x0: -100, x1: 1200, base: 1150, hMin: 80, hMax: 300, color: '#9a8ad0', density: 0.3 })
  box(g, -400, 1140, 1900, 1200, lg([[0, '#7a78b0'], [1, '#3a3878']]))
  const m = motes(g, { seed: 9, n: 26, x: 0, y: 300, w: 1080, h: 1300, color: '#fff4d0', size: 8 })
  const E = svg('g', {}, g)
  const a = makePerson(E, { ...GRAND, robe: '#c8d4f4', rim: '#fff4d0' })
  const b = makePerson(E, { ...PETITE, robe: '#ffe27a', rim: '#fff4d0' })
  const S = svg('g', {}, g)
  const f = box(S, -400, -400, 1900, 2800, lg([[0, '#3a4aa8'], [1, '#141a50']])); void f
  glow(S, 540, 860, 620, '#8fb0ff', 0.9)
  const q = G(S, 540, 860)
  soft(q, 10, 40, 420, 500, 0.6)
  box(q, -330, -430, 660, 880, '#dff0ff', 24, { opacity: 0.92 })
  box(q, -330, -430, 660, 120, '#ff3f55', 24); txt(q, 'PIÈCE N° 1', { y: -340, 'font-size': 88, fill: '#fff' })
  for (let k = 0; k < 11; k++) box(q, -300 + k * 56, -306, 34, 10, '#8fb0d8', 4)
  const el = svg('g', {}, q)
  svg('ellipse', { cy: 40, rx: 170, ry: 150, fill: 'none', stroke: '#c0206a', 'stroke-width': 58 }, el)
  svg('ellipse', { cy: 40, rx: 170, ry: 150, fill: 'none', stroke: '#ff7ab8', 'stroke-width': 24, 'stroke-dasharray': '26 30' }, el)
  svg('path', { d: 'M -270 400 L -60 -280 H 40 L -170 400 Z', fill: '#fff', opacity: 0.4 }, q)
  box(q, -250, 300, 500, 100, '#fff', 14); txt(q, 'L’ARME DU CRIME ?', { y: 366, 'font-size': 52, fill: '#22306e' })
  return { g, update(t, { a: a0 }) {
    m(t)
    const u = ease.out3(clamp((t - a0 + 0.1) / 0.35))
    op(S, clamp(u * 3)); q.setAttribute('transform', `translate(540 ${lerp(-500, 860, ease.back(1.2)(clamp((t - a0 + 0.1) / 0.45))).toFixed(1)}) rotate(${(5 * Math.sin(t * 2.4)).toFixed(2)})`)
    el.setAttribute('transform', `rotate(${(8 * Math.sin(t * 2.4 + 1)).toFixed(2)})`)
    if (u < 1) { a.update(t, { x: 370, y: 900, scale: 1.05, brows: 'happy', smile: 0.8, mouth: 0.1, look: [0.5, 0.2], tilt: 4, seed: 0.4 }); b.update(t, { x: 740, y: 1000, scale: 0.92, brows: 'happy', smile: 0.9, mouth: 0.2, look: [-0.5, -0.2], tilt: -5, seed: 1.2 }) }
  } }
}
void mono; void rg
