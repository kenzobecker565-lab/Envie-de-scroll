/**
 * Les décors du « Ticket gagnant ».
 *   boutique  le bureau de tabac : la machine, la vendeuse, le client
 *   jackpot   le ticket en gros, sous une pluie d'or
 *   porte     le soir, le ticket change de main
 *   cuisine   le frigo et les trois assiettes, vides ou pleins
 *   puis les plans du duel (fenêtre 1120 × 720, centrée sur 0, 0)
 */
import { clamp, ease, lerp, rng } from '../engine.js'
import { G, clip, glow, lg, shade, soft, svg, txt, vol } from './kit.js'
import { makeBaby, makePerson } from './personnage.js'
import { box, motes, op, pop, screen, sentence, stars, tr } from './commun.js'

export const MARGAUX = { robe: '#1f9a8a', hair: 'long', hairColor: '#8a4a2a', female: true, skin: '#f0c4a0' }
const CLIENT = { robe: '#3f5ab8', hair: 'short', hairColor: '#b0562c', skin: '#f6d0b4' }
const BASILE = { robe: '#8a6a3a', hair: 'mop', hairColor: '#c8903a', skin: '#f3c8a4', shirt: '#ffffff' }
const FEMME = { robe: '#e0587a', hair: 'bun', hairColor: '#4a2e2a', female: true, skin: '#f3c8a8' }
const FILLE = { robe: '#ffc63a', hair: 'queue', hairColor: '#4a2e2a', skin: '#f6d0b4', female: true, petite: true }
const GARS = { robe: '#4ab06a', hair: 'enfant', hairColor: '#b0562c', skin: '#f6d0b4' }
export const FICHE = {
  qui: MARGAUX, lignes: [['MARGAUX', 206, -300, 76, '#172656'], ['34 ANS', 208, -200, 72, '#172656'], ['BURALISTE', 208, -104, 60, '#5a4a3c'], ['DEPUIS 9 ANS', 208, -36, 46, '#5a4a3c']],
  mots: ['margaux', 'trentequatre', 'buraliste', 'depuis'], bande: '0 ERREUR DE CAISSE', bandeMot: 'zero', motif: ['ESCROQUERIE', 84], risque: 'RISQUE 5 ANS',
}
const R = '#e5344e'; const B = '#2456d8'; const V = '#1f9a6a'

const cam = (g, c, [sx, sy] = [0, 0], cy = 960) => g.setAttribute('transform', `translate(${(540 + sx).toFixed(1)} ${(cy + sy).toFixed(1)}) scale(${c.z.toFixed(4)}) translate(${(-c.cx).toFixed(1)} ${(-c.cy).toFixed(1)})`)
const ciel = (p, a = '#4aa8ff', b = '#bfe8ff', c = '#ffe6bc') => box(p, -3000, -3000, 9000, 6000, lg([[0.3, a], [0.52, b], [0.66, c]]))
const nuage = (p, x, y, s) => { const q = G(p, x, y, s); q.setAttribute('opacity', 0.85); for (const [a, r] of [[-120, 56], [-40, 92], [60, 78], [140, 48]]) svg('circle', { cx: a, cy: -r * 0.4, r, fill: '#fff' }, q); box(q, -170, -20, 350, 30, '#fff', 15); return q }
const maisonnette = (p, x, y, w, h, c, r) => { vol(p, `M ${x} ${y} V ${y - h} H ${x + w} V ${y} Z`, c, { sh: 0.25, hi: 0.15 }); svg('path', { d: `M ${x - 24} ${y - h + 4} L ${x + w / 2} ${y - h - 110} L ${x + w + 24} ${y - h + 4} Z`, fill: r }, p); for (const f of [0.2, 0.62]) box(p, x + w * f, y - h * 0.72, 50, 60, '#fff6d0', 6) }
/** Une étiquette qui claque, centrée. */
const plaque = (p, x, y, s, px, fill, r = -3, col = '#fff') => { const q = G(p, x, y); const k = svg('g', {}, q); const w = s.length * px * 0.62 + 70; soft(k, 6, 14, w * 0.6, px, 0.45); box(k, -w / 2, -px * 0.82, w, px * 1.56, fill, px * 0.3, { stroke: '#fff', 'stroke-width': 9 }); txt(k, s, { y: px * 0.34, 'font-size': px, fill: col }); return (t, a) => k.setAttribute('transform', `scale(${pop(t, a).toFixed(3)}) rotate(${r})`) }
/** Une casquette de policier, posée sur une tête de makePerson (même x, y, échelle). */
export const kepi = (p, x, y, s) => { const q = G(p, x, y, s); vol(q, 'M -150 -200 C -214 -300 -130 -350 0 -352 C 130 -350 214 -300 150 -200 Z', '#1c2f78', { hi: 0.3 }); box(q, -150, -214, 300, 36, '#101a44', 8); svg('path', { d: 'M -140 -180 Q 0 -130 140 -180 Q 0 -196 -140 -180 Z', fill: '#0a1030' }, q); svg('circle', { cy: -262, r: 28, fill: '#ffd23a' }, q); return q }

/** Un personnage en pied, pieds en (0, 0), haut d'environ 570. */
export function pied(p, o, { casque = false, police = false, enfant = false, pantalon = '#33406e' } = {}) {
  const g = svg('g', {}, p)
  soft(g, 0, 2, 130, 20, 0.55)
  const c = svg('g', {}, g)
  const jb = [0, 1].map(() => svg('path', { fill: 'none', stroke: pantalon, 'stroke-width': 46, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, c))
  const sou = [0, 1].map(() => svg('path', { d: 'M -22 0 Q -24 -30 4 -30 Q 44 -26 48 0 Z', fill: '#20243e' }, c))
  const br = [0, 1].map(() => svg('path', { fill: 'none', stroke: shade(o.robe, -0.14), 'stroke-width': 40, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, c))
  const mn = [0, 1].map(() => svg('circle', { r: 23, fill: o.skin }, c))
  vol(c, 'M -64 -196 C -84 -270 -66 -372 0 -378 C 66 -372 84 -270 64 -196 Q 0 -172 -64 -196 Z', o.robe, { hi: 0.25 })
  c.append(br[1], mn[1])
  const hc = svg('g', { 'clip-path': clip([['rect', { x: -400, y: -900, width: 800, height: 528 }]]).url }, c)
  const ho = makePerson(hc, { ...o, rim: '#fff' })
  if (casque) { vol(hc, 'M -112 -506 C -112 -640 112 -640 112 -506 L 128 -494 H -128 Z', '#ffd23a', { hi: 0.4 }); box(hc, -26, -590, 52, 60, '#e5344e', 12) }
  if (police) kepi(hc, 0, -392, 0.66)
  return {
    g, hc,
    /** bras : [[x, y], [x, y]] la place des mains ; course : l'allure ; tete : la pose du visage. */
    update(t, { x = 0, y = 0, s = 1, r = 0, bras = [[-96, -210], [96, -210]], course = 0, tete = {}, face = 1 }) {
      g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${(s * face).toFixed(4)} ${s.toFixed(4)})`)
      const f = t * 15
      c.setAttribute('transform', course ? `translate(0 ${(-16 * Math.abs(Math.sin(f))).toFixed(1)}) rotate(6)` : '')
      jb.forEach((e, k) => {
        const q = Math.sin(f + k * Math.PI) * course
        const a = [k ? 28 : -28, -200]
        const m = [a[0] + 60 * q + (course ? 16 : 0), -104]
        const b = [a[0] + 120 * q - (course ? 20 : 0), -22 - 70 * Math.max(0, -q)]
        e.setAttribute('d', `M ${a} L ${m[0].toFixed(1)} ${m[1]} L ${b[0].toFixed(1)} ${b[1].toFixed(1)}`)
        sou[k].setAttribute('transform', `translate(${b[0].toFixed(1)} ${(b[1] + 22).toFixed(1)}) rotate(${(-26 * Math.max(0, -q)).toFixed(1)})`)
      })
      br.forEach((e, k) => {
        const m = course === 1 ? [70 * Math.sin(f + (1 - k) * Math.PI) + 50, -270] : bras[k]
        const a = [k ? 46 : -46, -340]
        const d = Math.hypot(m[0] - a[0], m[1] - a[1]); const pli = Math.max(0, 1 - d / 190) * 70
        e.setAttribute('d', `M ${a} Q ${((a[0] + m[0]) / 2 + (k ? pli : -pli)).toFixed(1)} ${((a[1] + m[1]) / 2 + pli * 0.6 + 8).toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`)
        mn[k].setAttribute('cx', m[0].toFixed(1)); mn[k].setAttribute('cy', m[1].toFixed(1))
      })
      ho.update(t, { x: 0, y: -392, scale: enfant ? 0.8 : 0.66, ...tete })
    },
  }
}

const OR = lg([[0, '#fff0a0'], [0.5, '#ffc83a'], [1, '#e58a1a']])
const piece = (p, r = 40) => { const q = svg('g', {}, p); svg('circle', { r, fill: '#c8720a' }, q); svg('circle', { cy: -r * 0.08, r: r * 0.94, fill: OR }, q); txt(q, '€', { y: r * 0.36, 'font-size': r * 1.1, fill: '#b8660a', 'font-family': 'Figtree' }); return q }
const billet = (p, s = 1) => { const q = G(p, 0, 0, s); box(q, -90, -46, 180, 92, '#3fc48a', 10, { stroke: '#eafff2', 'stroke-width': 7 }); svg('circle', { r: 28, fill: '#eafff2' }, q); txt(q, '€', { y: 15, 'font-size': 44, fill: '#1f9a6a', 'font-family': 'Figtree' }); return q }
/** Le ticket, centré : 560 × 340. */
const ticket = (p, x = 0, y = 0, s = 1) => {
  const o = G(p, x, y, s); const q = svg('g', {}, o)
  soft(q, 10, 40, 330, 180, 0.4)
  let d = 'M -280 -170 H 280 '; for (let k = 0; k < 8; k++) d += 'q -22 21 0 42 '; d += 'H -280 '; for (let k = 0; k < 8; k++) d += 'q 22 -21 0 -42 '
  vol(q, `${d}Z`, '#fff6d8', { sh: 0.12, hi: 0.3 }); box(q, -256, -148, 512, 84, '#e5344e', 14); txt(q, 'LOTO', { y: -82, 'font-size': 76, fill: '#fff' })
  ;[7, 12, 23, 34, 41].forEach((n, i) => { const b = G(q, -196 + i * 98, 0); svg('circle', { r: 42, fill: ['#2f7af0', '#ff8a2a', '#1fa872', '#a04ae0', '#ff4a8a'][i] }, b); svg('circle', { r: 27, fill: '#fff' }, b); txt(b, String(n), { y: 12, 'font-size': 34, fill: '#22306e' }) })
  for (let k = 0; k < 30; k++) box(q, -210 + k * 14, 80, 3 + (k * 7) % 8, 56, '#22306e')
  return { o, q }
}
/** La machine du comptoir. set(état, t) : 'attente' | 'gagne' ; muet : le haut-parleur barré. */
const machine = (p, x, y, s) => {
  const g = G(p, x, y, s); soft(g, 0, 190, 300, 40, 0.5)
  vol(g, 'M -230 190 L -210 -170 Q -206 -210 -166 -210 H 166 Q 206 -210 210 -170 L 230 190 Z', '#e5344e', { hi: 0.35 }); box(g, -176, -176, 352, 210, '#14182e', 24, { stroke: '#fff', 'stroke-width': 9 })
  const e = box(g, -164, -164, 328, 186, '#22306e', 16); const a = svg('g', {}, g); txt(a, 'LOTO', { y: -46, 'font-size': 84, fill: '#7ae0ff' }); const b = svg('g', {}, g); txt(b, 'GAGNÉ', { y: -88, 'font-size': 72, fill: '#fff' }); txt(b, '80 000 €', { y: -14, 'font-size': 70, fill: '#ffe23a' })
  box(g, -150, 70, 190, 24, '#5a0a1e', 12); const h = G(g, 130, 90); svg('circle', { r: 50, fill: '#fff' }, h); svg('path', { d: 'M -26 -11 H -10 L 10 -29 V 29 L -10 11 H -26 Z', fill: '#22306e' }, h); const on = svg('path', { d: 'M 18 -14 Q 28 0 18 14 M 27 -23 Q 43 0 27 23', stroke: '#22306e', 'stroke-width': 6, fill: 'none' }, h); const off = svg('path', { d: 'M -32 -32 L 32 32', stroke: '#e5344e', 'stroke-width': 13, 'stroke-linecap': 'round' }, h)
  return (t, { gagne = false, muet = false }) => { a.setAttribute('display', gagne ? 'none' : 'inline'); b.setAttribute('display', gagne ? 'inline' : 'none'); e.setAttribute('fill', gagne ? (Math.sin(t * 16) > 0 ? '#1fa872' : '#138a5a') : '#22306e'); b.setAttribute('transform', `translate(0 -50) scale(${(1 + 0.05 * Math.sin(t * 16)).toFixed(3)}) translate(0 50)`); op(on, muet ? 0 : 1); op(off, muet ? 1 : 0) }
}
const confettis = (p, n = 50, w = 1080, h = 1700) => { const L = Array.from({ length: n }, (_, i) => ({ e: box(p, -12, -8, 24, 16, ['#ffe23a', '#ff4a8a', '#3fd0ff', '#5af09a', '#fff'][i % 5], 4), i })); return (t, a = 1) => L.forEach(({ e, i }) => { const u = (t * (0.28 + (i % 5) * 0.05) + i * 0.137) % 1; e.setAttribute('transform', `translate(${((i * 197) % w + 40 * Math.sin(t * 2 + i)).toFixed(1)} ${(h * u - 60).toFixed(1)}) rotate(${((t * 200 + i * 50) % 360).toFixed(0)}) scale(1 ${Math.cos(t * 6 + i).toFixed(2)})`); op(e, a) }) }
const rayons = (p, x, y, c = '#fff', a = 0.16) => { const o = G(p, x, y); const r = svg('g', {}, o); for (let k = 0; k < 14; k++) svg('path', { d: 'M 0 0 L -140 -1800 L 140 -1800 Z', fill: c, opacity: a, transform: `rotate(${(k * 360) / 14})` }, r); return (t) => r.setAttribute('transform', `rotate(${(t * 16).toFixed(1)})`) }

/** Le bureau de tabac. gagne : l'écran s'allume ; perdu : l'instant où la bulle sort ; joue : il tend le ticket. */
export function boutique(p) {
  const g = svg('g', {}, p)
  box(g, -700, -600, 2500, 3200, lg([[0, '#ff9a4a'], [0.4, '#ffc85a'], [0.62, '#ffe6a8']])); for (let k = 0; k < 16; k++) box(g, -700 + k * 160, -600, 80, 2200, '#fff', 0, { opacity: 0.13 })
  const en = G(g, 540, 462, 0.78); soft(en, 0, 30, 420, 90, 0.4); box(en, -400, -84, 800, 168, '#c4142a', 40, { stroke: '#fff', 'stroke-width': 12 }); txt(en, 'TABAC · LOTO', { y: 40, 'font-size': 110, fill: '#fff' }); const am = Array.from({ length: 16 }, (_, k) => svg('circle', { cx: -372 + k * 49.6, cy: -84, r: 11, fill: '#ffe27a' }, en))
  // Les étagères.
  const C = ['#e5344e', '#2f7af0', '#1fa872', '#a04ae0', '#ff8a2a', '#3fd0ff', '#ff5a9a']
  for (const [x, w] of [[-560, 760], [330, 1200]]) for (let j = 0; j < 4; j++) { const y = 660 + j * 170; for (let k = 0; k < w / 84; k++) { const h = 84 + ((k * 31 + j * 17) % 46); box(g, x + 12 + k * 84, y - h, 66, h, C[(k * 3 + j * 2) % 7], 10); box(g, x + 22 + k * 84, y - h * 0.65, 46, h * 0.3, '#fff', 6, { opacity: 0.75 }) } box(g, x, y, w, 24, '#a85a2a', 6) }
  const co = confettis(g, 40, 1080, 1250); const ma = makePerson(g, { ...MARGAUX, rim: '#fff' })
  vol(g, 'M -700 1190 H 1800 L 1740 1300 V 2200 H -640 V 1300 Z', '#2f8ac8', { sh: 0.25 }); box(g, -700, 1170, 2500, 44, '#fff', 14); for (let k = 0; k < 12; k++) svg('circle', { cx: -560 + k * 200, cy: 1480, r: 60, fill: C[k % 7], opacity: 0.85 }, g)
  const ha = glow(g, 505, 1010, 420, '#9affc0', 1); const mc = machine(g, 505, 1000, 0.9)
  const cl = makePerson(g, { ...CLIENT, rim: '#fff' }); const mn = svg('g', {}, g); vol(mn, 'M -76 250 L -170 2200 H 170 L 76 250 Z', shade(CLIENT.robe, -0.08), { hi: 0.25 }); box(mn, -86, 232, 172, 46, '#fff', 20); svg('circle', { cy: 180, r: 84, fill: CLIENT.skin }, mn); const tk = ticket(g); const po = svg('g', {}, g); for (const [x, a] of [[-64, -16], [0, 0], [62, 16]]) box(po, x - 25, 96, 50, 104, CLIENT.skin, 25, { transform: `rotate(${a} ${x} 170)`, stroke: '#c98a68', 'stroke-width': 5 })
  const bu = svg('g', {}, g); svg('path', { d: 'M -230 -100 H 230 Q 264 -100 264 -66 V 66 Q 264 100 230 100 H 130 L 120 168 L 50 100 H -230 Q -264 100 -264 66 V -66 Q -264 -100 -230 -100 Z', fill: '#fff', stroke: R, 'stroke-width': 13 }, bu); txt(bu, 'PERDU', { y: 48, 'font-size': 134, fill: R })
  return { g, update(t, { c, sh, gagne = false, muet = true, perdu = 1e9, tend = 1e9, m = {}, k = {} }) {
    cam(g, c, sh); am.forEach((e, i) => op(e, Math.sin(t * 8 + i * 1.6) > 0 ? 1 : 0.35)); mc(t, { gagne, muet }); op(ha, gagne ? 0.75 + 0.25 * Math.sin(t * 10) : 0); co(t, gagne && t < perdu ? 1 : 0)
    ma.update(t, { x: 835, y: 990, scale: 0.98, brows: 'neutral', look: [-0.5, 0.2], turn: -0.15, seed: 1.2, tilt: 2 * Math.sin(t * 1.4), ...m })
    cl.update(t, { x: 130, y: 1130, scale: 1.0, brows: 'happy', smile: 0.4, look: [0.8, 0], turn: 0.3, seed: 0.3, tilt: 2 * Math.sin(t * 1.7), ...k })
    const u = ease.io3(clamp((t - tend) / 0.55)); const X = lerp(215, 490, u); const Y = lerp(1330, 1085, u) - 60 * Math.sin(Math.PI * u); const S2 = lerp(0.5, 0.3, u); const A = lerp(-10, 0, u); const b = ease.in3(clamp((t - tend - 0.6) / 0.35))
    tr(tk.o, X, Y, S2, A); op(tk.o, t > tend + 0.58 ? 0 : 1); for (const q of [mn, po]) tr(q, X - 60 * b, Y + 700 * b, S2, A)
    bu.setAttribute('transform', `translate(590 640) scale(${(t < perdu - 0.08 ? 0.001 : pop(t, perdu)).toFixed(3)}) rotate(${(2.5 * Math.sin(t * 5)).toFixed(1)})`)
  } }
}

/** Le ticket en gros, sous une pluie d'or. */
export function jackpot(p) {
  const g = svg('g', {}, p); box(g, -600, -600, 2300, 3200, lg([[0, '#ff5a8a'], [0.5, '#ff9a3a'], [1, '#c4286a']])); const ra = rayons(g, 540, 940, '#fff', 0.2); const ha = glow(g, 540, 900, 760, '#fff3a0', 1)
  const P = Array.from({ length: 22 }, (_, i) => ({ e: piece(g, 34 + (i % 4) * 9), i })); const tk = ticket(g); const et = svg('g', {}, g); soft(et, 0, 24, 440, 100, 0.5); box(et, -420, -100, 840, 200, '#1fa872', 44, { stroke: '#fff', 'stroke-width': 14 }); txt(et, '80 000 €', { y: 60, 'font-size': 168, fill: '#fff' }); const co = confettis(g)
  return { g, update(t, { c = { cx: 540, cy: 960, z: 1 }, sh, a = 0 }) { cam(g, c, sh); ra(t); co(t); op(ha, 0.75 + 0.25 * Math.sin(t * 6)); P.forEach(({ e, i }) => { const u = (t * (0.5 + (i % 4) * 0.1) + i * 0.21) % 1; e.setAttribute('transform', `translate(${(i * 263) % 1100} ${(-100 + 2100 * u).toFixed(0)}) scale(${Math.max(0.1, Math.abs(Math.cos(t * 7 + i))).toFixed(2)} 1)`) }); tr(tk.o, 540, 800 + 12 * Math.sin(t * 3), 1.55, -5 + 3 * Math.sin(t * 2.4)); et.setAttribute('transform', `translate(540 1210) rotate(-3) scale(${(t < a - 0.08 ? 0.001 : pop(t, a) * (1 + 0.03 * Math.sin(t * 12))).toFixed(3)})`) } }
}

/** Le pas de la porte, le soir : le ticket change de main. */
export function porte(p) {
  const g = svg('g', {}, p); ciel(g, '#2a2c9a', '#6a4ad0', '#ff8a8a'); const st = stars(g, 4, 60, -300, 240, 1700, 700); svg('circle', { cx: 900, cy: 420, r: 80, fill: '#fff3c0' }, g); glow(g, 900, 420, 360, '#fff3c0', 0.6)
  box(g, -500, 480, 1220, 1020, lg([[0, '#ffb07a'], [1, '#d8607a']])); svg('path', { d: 'M -560 490 L 110 180 L 780 490 Z', fill: '#8a2a6a' }, g); box(g, 60, 640, 480, 870, '#fff', 14); box(g, 90, 670, 420, 840, lg([[0, '#fff0b0'], [1, '#ffc46a']]), 8)
  const ha = glow(g, 300, 1050, 620, '#fff0b0', 0.7); box(g, -1500, 1500, 4200, 1400, lg([[0, '#4a3aa0'], [0.3, '#2a2068'], [1, '#141040']])); box(g, 20, 1490, 560, 40, '#fff', 10)
  const bu = (x, y, s) => { const q = G(g, x, y, s); for (const [a, r, c] of [[-60, 70, '#2a8a78'], [20, 90, '#3aa88a'], [90, 60, '#4ac49a']]) svg('circle', { cx: a, cy: -r * 0.7, r, fill: c }, q) }; bu(-40, 1510, 1.1); bu(660, 1510, 0.8)
  const fe = pied(g, FEMME, { pantalon: '#3a3a6a' }); const ma = pied(g, MARGAUX, { pantalon: '#22264e' }); const lu = glow(g, 0, 0, 260, '#fff3a0', 1); const tk = ticket(g); const mo = motes(g, { seed: 8, n: 22, color: '#fff3a0', size: 6 })
  return { g, update(t, { c, sh, a = 0 }) { cam(g, c, sh); st.forEach((f) => f(t)); mo(t); op(ha, 0.5 + 0.1 * Math.sin(t * 3)); const u = ease.io3(clamp((t - a) / 0.5)); const X = lerp(640, 490, u); const Y = 1210 - 50 * Math.sin(Math.PI * u)
    fe.update(t, { x: 310, y: 1530, s: 1.08, bras: [[-90, -215], [lerp(96, 150, u), lerp(-210, -290, u)]], tete: { brows: u > 0.6 ? 'surprised' : 'worried', look: [0.8, 0.2], turn: 0.3, mouth: u > 0.6 ? 0.3 : 0 } })
    ma.update(t, { x: 790, y: 1560, s: 1.12, face: -1, bras: [[-90, -215], [lerp(130, 190, 1 - 0.3 * u), -300]], tete: { brows: 'happy', smile: 0.6, look: [0.8, 0], turn: 0.3 } }); tr(tk.o, X, Y, 0.34, -6 + 4 * Math.sin(t * 4)); tr(lu, X, Y); op(lu, 0.7 + 0.3 * Math.sin(t * 7)) } }
}

/** La cuisine. plein : 0…1, le frigo et les assiettes se remplissent. */
export function cuisine(p) {
  const g = svg('g', {}, p); const f1 = box(g, -700, -600, 2500, 3200, lg([[0, '#4a8ae0'], [0.6, '#8ac0f8'], [1, '#3a5ab8']])); const f2 = box(g, -700, -600, 2500, 3200, lg([[0, '#ffb04a'], [0.6, '#ffe08a'], [1, '#ff8a5a']])); void f1
  for (let k = 0; k < 17; k++) for (let j = 0; j < 8; j++) box(g, -700 + k * 150, 120 + j * 150, 138, 138, '#fff', 12, { opacity: 0.14 })
  // Le frigo ouvert.
  const fr = G(g, 220, 900); soft(fr, 0, 420, 300, 50, 0.5); box(fr, -230, -520, 460, 930, '#e8f0ff', 40, { stroke: '#fff', 'stroke-width': 12 }); box(fr, -190, -480, 380, 850, lg([[0, '#a8dcf8'], [1, '#3f86cc']]), 20); svg('circle', { cy: -450, r: 24, fill: '#fffbd0' }, fr); for (const y of [-250, -20, 210]) box(fr, -190, y, 380, 16, '#fff'); vol(fr, 'M 230 -520 L 420 -450 V 480 L 230 410 Z', '#c8d8f4', { hi: 0.3 }); const lu = glow(fr, 0, -60, 520, '#eaffff', 0.5)
  const AL = [[-120, -250, '#e5344e', 70, 130], [-20, -250, '#fff', 60, 170], [90, -250, '#ffc63a', 120, 84], [-110, -20, '#1fa872', 110, 100], [40, -20, '#ff8a2a', 90, 120], [130, -20, '#a04ae0', 60, 150], [-90, 210, '#3f7af0', 130, 110], [80, 210, '#5ac46a', 150, 90]].map(([x, y, c, w, h], i) => { const q = svg('g', {}, fr); box(q, -w / 2, -h, w, h, c, 16); box(q, -w * 0.32, -h * 0.66, w * 0.64, h * 0.34, c === '#fff' ? '#3f7af0' : '#fff', 8, { opacity: 0.85 }); return { q, x, y, i } })
  const ar = G(fr, 0, 200); svg('path', { d: 'M -60 0 Q 0 -44 60 0', stroke: '#7a9ac8', 'stroke-width': 9, fill: 'none' }, ar)
  const E = [[FILLE, 430, 0.86], [GARS, 720, 0.84]].map(([o, x, s]) => ({ e: makePerson(g, { ...o, rim: '#fff' }), x, s })); const BE = [false, true].map((happy) => makeBaby(g, { rim: '#fff', happy }))
  vol(g, 'M 200 1330 H 1240 L 1300 1410 H 140 Z', '#c8743e', { hi: 0.35 }); box(g, 140, 1400, 1160, 56, '#9a4f28', 10); for (const x of [220, 1120]) box(g, x, 1450, 60, 700, '#8a4422')
  const A = [430, 690, 930].map((x) => { const q = G(g, x, 1352); svg('ellipse', { rx: 112, ry: 30, fill: '#fff' }, q); svg('ellipse', { rx: 76, ry: 18, fill: '#d8e4f8' }, q); const n = svg('g', {}, q); for (const [a, b, r] of [[-38, -12, 34], [30, -12, 36], [0, -36, 36]]) svg('circle', { cx: a, cy: b, r, fill: '#ffc63a' }, n); svg('circle', { cx: -18, cy: -44, r: 15, fill: '#e5344e' }, n); svg('circle', { cx: 26, cy: -34, r: 13, fill: '#5ac46a' }, n); const v = [0, 1].map((k) => svg('path', { fill: 'none', stroke: '#fff', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: 0.8 }, n)); return { q: n, v } })
  return { g, update(t, { c, sh, plein = -1e9 }) { cam(g, c, sh); const on = plein > 0 && t > plein; const u = plein > 0 ? clamp((t - plein) / 0.5) : 0; op(f2, u); op(lu, 0.35 + 0.1 * Math.sin(t * 9)); op(ar, 1 - u)
    AL.forEach(({ q, x, y, i }) => tr(q, x, y, plein > 0 ? pop(t, plein + i * 0.05) * (on ? 1 : 0) + 0.001 : 0.001)); A.forEach(({ q, v }, i) => { q.setAttribute('transform', `scale(${(plein > 0 ? pop(t, plein + 0.15 + i * 0.1) : 0.001).toFixed(3)})`); v.forEach((e, k) => { const o = 12 * Math.sin(t * 5 + k * 2 + i); e.setAttribute('d', `M ${-20 + k * 40} -66 q ${(o * 0.6).toFixed(1)} -14 0 -28 q ${(-o * 0.6).toFixed(1)} -12 0 -24`) }) })
    E.forEach(({ e, x, s }, i) => e.update(t, { x, y: 1130 - (on ? 14 * Math.abs(Math.sin(t * 7 + i)) : 0), scale: s, brows: on ? 'happy' : 'sad', smile: on ? 0.8 : 0, mouth: on ? 0.35 * Math.abs(Math.sin(t * 10 + i)) : 0, look: on ? [0, 0.5] : [-0.7, 0.1], turn: on ? 0 : -0.25, seed: i * 0.8, tilt: (on ? 5 : 2) * Math.sin(t * (on ? 6 : 1.4) + i) }))
    BE[0].root.setAttribute('display', on ? 'none' : 'inline'); BE[1].root.setAttribute('display', on ? 'inline' : 'none'); for (const be of BE) be.update(t, { x: 940, y: 1190, scale: 1.15, open: 1, smile: on ? 1 : 0, mouthO: on ? 0.2 : 0.35 + 0.2 * Math.sin(t * 7), tilt: 5 * Math.sin(t * 3) }) } }
}

/** Un plan du duel : un fond, des personnages, des étiquettes, un décor animé. */
export const plan = ({ fond = ['#6a8af0', '#2f3f98'], gens = [], plaques = [], extra, avant }) => (p) => {
  const g = G(p, 0, 0, 0.87)
  box(g, -720, -470, 1440, 940, lg([[0, fond[0]], [1, fond[1]]]))
  const ex = extra?.(g)
  const P = gens.map(([o, pose]) => ({ e: makePerson(g, { ...o, rim: '#fff' }), pose }))
  const av = avant?.(g)
  const L = plaques.map(([x, y, s, px, c, r, cle]) => ({ f: plaque(g, x, y, s, px, c, r), cle }))
  return { g, update(t, k) { ex?.(t, k); P.forEach(({ e, pose }, i) => e.update(t, { seed: i * 0.7, tilt: 2 * Math.sin(t * 1.6 + i), ...(typeof pose === 'function' ? pose(t, k) : pose) })); av?.(t, k); L.forEach(({ f, cle }) => f(t, k[cle])) } }
}
const notes = (p, n = 8) => { const L = Array.from({ length: n }, (_, i) => { const c = ['#ffe23a', '#fff', '#5affd0'][i % 3]; const q = svg('g', {}, p); svg('ellipse', { rx: 26, ry: 19, fill: c }, q); box(q, 18, -92, 9, 94, c); svg('path', { d: 'M 22 -92 q 40 14 34 52', stroke: c, 'stroke-width': 10, fill: 'none' }, q); return q }); return (t, x, y, a) => L.forEach((q, i) => { const u = (t * 0.7 + i / n) % 1; tr(q, x + (i % 2 ? 1 : -1) * (60 + 260 * u) + 20 * Math.sin(t * 4 + i), y - 260 * u, 1, 12 * Math.sin(t * 5 + i)); op(q, a * Math.sin(Math.PI * u)) }) }
const flux = (p, n, f) => { const L = Array.from({ length: n }, (_, i) => (f(i) ? billet(p, 0.8) : piece(p, 36))); return (t, x0, y0, x1, y1, a = 1) => L.forEach((q, i) => { const u = (t * 0.9 + i / n) % 1; q.setAttribute('transform', `translate(${lerp(x0 + (i % 3) * 50, x1, u).toFixed(1)} ${(lerp(y0 - (i % 2) * 70, y1, u) - 190 * Math.sin(Math.PI * u)).toFixed(1)}) rotate(${(t * 200 + i * 70) % 360}) scale(${(0.9 * (1 - 0.35 * u)).toFixed(2)})`); op(q, a * clamp(u * 8) * clamp((1 - u) * 8)) }) }

export const PLANS = {
  onze: plan({ fond: ['#a05af0', '#4a2aa8'], extra: (g) => { const ra = rayons(g, 250, 0, '#fff', 0.1); const m = machine(g, 250, -30, 1.1); const f = flux(g, 9, (i) => i % 2); return (t) => { ra(t); m(t, {}); f(t, -420, 60, 190, 60) } }, gens: [[CLIENT, (t) => ({ x: -330, y: 110, scale: 1.0, brows: 'happy', smile: 0.5, look: [0.9, 0], turn: 0.3, tilt: 3 * Math.sin(t * 6) })]], avant: (g) => { const q = svg('g', {}, g); box(q, -270, -66, 540, 132, '#fff', 30); const n = txt(q, '0', { y: 38, 'font-size': 108, fill: R }); return (t, k) => { tr(q, 240, 190, 1, -2); n.textContent = `${Math.round(1100 * ease.out3(clamp((t - k.a + 0.4) / 0.9))).toLocaleString('fr-FR').replace(/\s/g, ' ')} €` } } }),
  frigo: plan({ fond: ['#8ac8ff', '#2f62c8'], extra: (g) => { const fr = G(g, -230, 0); box(fr, -210, -330, 420, 760, '#e8f0ff', 30, { stroke: '#fff', 'stroke-width': 12 }); box(fr, -176, -296, 352, 700, lg([[0, '#a8dcf8'], [1, '#3f86cc']]), 18); for (const y of [-110, 70, 250]) box(fr, -176, y, 352, 15, '#fff'); vol(fr, 'M 210 -330 L 330 -280 V 480 L 210 430 Z', '#c8d8f4', { hi: 0.3 }); const mo = svg('g', {}, fr); svg('ellipse', { rx: 16, ry: 10, fill: '#22264e' }, mo); for (const s of [-1, 1]) svg('ellipse', { cx: s * 9, cy: -11, rx: 11, ry: 6, fill: '#fff', opacity: 0.8, transform: `rotate(${s * 24})` }, mo); return (t) => tr(mo, 110 * Math.sin(t * 2.4), -20 + 60 * Math.sin(t * 5.1)) }, plaques: [[280, -40, '0 €', 230, R, -4, 'b'], [280, 190, 'POUR MANGER', 66, B, 2, 'b']] }),
  deux: plan({ fond: ['#ffc84a', '#f0783a'], extra: (g) => { const ra = rayons(g, 0, -40, '#fff', 0.16); const L = [0, 1].map((k) => { const q = svg('g', {}, g); const i = svg('g', { 'clip-path': clip([['rect', { x: k ? 0 : -300, y: -260, width: 300, height: 520 }]]).url }, q); ticket(i); return q }); return (t, k) => { ra(t); const u = ease.out3(clamp((t - k.b) / 0.35)); tr(L[0], -190 * u, -60, 1.15, -8 * u); tr(L[1], 190 * u, -60, 1.15, 8 * u) } }, plaques: [[-290, 200, 'LE CLIENT', 70, B, -3, 'a'], [290, 200, 'BASILE', 84, R, 3, 'b']] }),
  auto: plan({ fond: ['#3a4ac0', '#1a1a5a'], extra: (g) => { const s = stars(g, 6, 40, -600, -400, 1200, 360); box(g, -720, 250, 1440, 260, '#2a2a68'); svg('path', { d: 'M -400 20 Q -330 -250 -200 -260 H 180 Q 310 -250 400 20 Z', fill: '#22305e', stroke: '#ff6a5a', 'stroke-width': 34, 'stroke-linejoin': 'round' }, g); return (t) => s.forEach((f) => f(t)) }, gens: [[BASILE, (t) => ({ x: 0, y: -20, scale: 0.68, dort: Math.sin(t * 1.4) > -0.5, brows: 'sad', tilt: 9, look: [0, 0.4] })]], avant: (g) => { vol(g, 'M -520 300 V 110 Q -520 20 -420 16 H 420 Q 520 20 520 110 V 300 Z', '#ff6a5a', { hi: 0.35 }); svg('path', { d: 'M -200 60 Q 0 -60 200 60 V 20 Q 0 -40 -200 20 Z', fill: '#3fb8a0' }, g); for (const x of [-420, 420]) { svg('circle', { cx: x, cy: 120, r: 48, fill: '#fff6c0' }, g); svg('circle', { cx: x, cy: 310, r: 76, fill: '#14122c' }, g) } const fl = Array.from({ length: 16 }, (_, i) => svg('circle', { r: 7 + (i % 3) * 3, fill: '#fff' }, g)); return (t) => fl.forEach((e, i) => { const u = (t * 0.35 + i * 0.13) % 1; e.setAttribute('cx', (-580 + ((i * 173) % 1160) + 20 * Math.sin(t * 2 + i)).toFixed(1)); e.setAttribute('cy', (-360 + 720 * u).toFixed(1)) }) }, plaques: [[0, 196, 'IL N’A RIEN EU', 78, R, -2, 'b']] }),
  sucre: plan({ fond: ['#ffa0c0', '#c83a8a'], extra: (g) => { const b = makeBaby(g, { rim: '#fff' }); return (t) => b.update(t, { x: 240, y: -40, scale: 1.7, open: 1, mouthO: 0.3 + 0.2 * Math.sin(t * 6), tilt: 5 * Math.sin(t * 2.6) }) }, avant: (g) => { const q = G(g, -270, -10); svg('path', { d: 'M -120 -200 H 120 L 92 200 H -92 Z', fill: '#fff', opacity: 0.4 }, q); svg('path', { d: 'M -108 -90 H 108 L 88 190 H -88 Z', fill: '#a8e4ff', opacity: 0.9 }, q); svg('path', { d: 'M -120 -200 H 120 L 92 200 H -92 Z', fill: 'none', stroke: '#fff', 'stroke-width': 14, 'stroke-linejoin': 'round' }, q); const S = [0, 1, 2].map((i) => { const c = svg('g', {}, q); box(c, -34, -34, 68, 68, '#fff', 10, { stroke: '#d8c4e8', 'stroke-width': 6 }); return { c, i } }); return (t, k) => S.forEach(({ c, i }) => { const u = clamp((t - k.a - i * 0.18) / 0.4); tr(c, -44 + i * 44, lerp(-420, 120 - (i % 2) * 60, u * u), 1, 40 * (1 - u) + i * 14); op(c, u > 0 ? 1 : 0) }) }, plaques: [[300, 222, 'SON DÎNER', 78, R, -3, 'b'], [-300, 224, 'EAU SUCRÉE', 62, B, 2, 'a']] }),
  social: plan({ fond: ['#4ad0c0', '#1f6ab0'], extra: (g) => { const o = Array.from({ length: 3 }, () => svg('circle', { fill: 'none', stroke: '#fff', 'stroke-width': 12 }, g)); const q = svg('g', {}, g); box(q, -200, -300, 400, 560, '#14182e', 50, { stroke: '#fff', 'stroke-width': 12 }); box(q, -172, -262, 344, 480, '#eaf4ff', 26); txt(q, 'SERVICES', { y: -130, 'font-size': 66, fill: '#22306e' }); txt(q, 'SOCIAUX', { y: -50, 'font-size': 74, fill: B }); svg('circle', { cy: 100, r: 66, fill: V }, q); svg('path', { d: 'M -28 84 Q -24 130 26 128 L 30 108 L 10 100 L 0 110 Q -12 104 -14 92 L -4 84 L -10 66 Z', fill: '#fff' }, q); return (t) => { o.forEach((e, i) => { const u = (t * 1.3 + i / 3) % 1; e.setAttribute('r', (260 + 360 * u).toFixed(0)); op(e, 0.8 * (1 - u)) }); tr(q, 0, 0, 1, 4 * Math.sin(t * 44)) } } }),
  rdv: plan({ fond: ['#ffb04a', '#d8486a'], extra: (g) => { const q = svg('g', {}, g); box(q, -250, -230, 500, 460, '#fff', 30); box(q, -250, -230, 500, 120, R, 30); const m = txt(q, 'JANVIER', { y: -146, 'font-size': 84, fill: '#fff' }); const n = txt(q, '1', { y: 120, 'font-size': 270, fill: '#22306e' }); for (const x of [-140, 140]) box(q, x - 14, -270, 28, 80, '#22306e', 12); return (t, k) => { const u = clamp((t - k.c) / 0.8); const i = Math.min(4, Math.floor(u * 5)); m.textContent = ['JANVIER', 'FÉVRIER', 'MARS', 'AVRIL', 'MAI'][i]; n.textContent = String(u > 0 && u < 1 ? 1 + Math.floor((t * 40) % 28) : 12); tr(q, 260, -30, 0.95, u > 0 && u < 1 ? 3 * Math.sin(t * 50) : 2) } }, gens: [[FEMME, { x: -330, y: 110, scale: 1.0, brows: 'worried', look: [0.8, 0], turn: 0.25 }]], plaques: [[-330, 218, '3 DEMANDES', 64, B, -3, 'a'], [265, 216, '4 MOIS D’ATTENTE', 52, R, 3, 'c']] }),
  son: plan({ fond: ['#5a6af8', '#2a1a88'], extra: (g) => { const ra = rayons(g, 0, -20, '#fff', 0.1); const m = machine(g, 0, -90, 1.15); const n = notes(g, 10); return (t, k) => { ra(t); const c = t > k.b; m(t, { gagne: !c, muet: c }); n(t, 0, -90, c ? 0 : 1) } }, plaques: [[0, 222, 'SON COUPÉ', 96, R, -3, 'b']] }),
  pleure: plan({ fond: ['#8a7af0', '#3a2a98'], extra: (g) => { const o = svg('g', { style: 'filter:brightness(0.85)' }, g); const c = makePerson(o, { ...CLIENT, rim: '#fff' }); const m = machine(g, 400, 20, 0.75); const n = notes(g, 8); return (t) => { c.update(t, { x: 80, y: 60, scale: 0.85, brows: 'happy', smile: 0.6, look: [0.9, 0], turn: 0.4 }); m(t, { gagne: true }); n(t, 380, 20, 1) } }, gens: [[FILLE, (t) => ({ x: -290, y: 130, scale: 1.12, brows: 'sad', look: [0, 0.5], tilt: -5 + 3 * Math.sin(t * 5), mouth: 0.2 + 0.15 * Math.sin(t * 8), tearT: (t * 0.8) % 1 })]], plaques: [[290, 222, 'IL VA REJOUER', 58, R, 3, 'b']] }),
  merite: plan({ fond: ['#ffd24a', '#e8703a'], extra: (g) => { const ra = rayons(g, 0, -60, '#fff', 0.18); const k = ticket(g); return (t) => { ra(t); tr(k.o, 0, -130 + 10 * Math.sin(t * 4), 0.72, 5 * Math.sin(t * 3)) } }, gens: [[CLIENT, { x: -390, y: 130, scale: 0.9, brows: 'worried', look: [0.8, -0.4], turn: 0.25 }], [BASILE, { x: 390, y: 130, scale: 0.9, brows: 'sad', look: [-0.8, -0.4], turn: -0.25 }]], plaques: [[-390, 214, 'LUI ?', 84, B, -3, 'a'], [380, 214, 'BASILE ?', 78, R, 3, 'a']] }),
  peine: (p) => sentence(p, '2 ANS', 190, 'DE PRISON'),
  rejoue: plan({ fond: ['#ff6a7a', '#8a1a6a'], extra: (g) => { const m = machine(g, 260, -20, 1.15); const f = flux(g, 12, () => true); return (t) => { m(t, {}); f(t, -480, 120, 200, 70) } }, plaques: [[-190, 216, '80 000 € ENVOLÉS', 62, R, -3, 'b']] }),
  rien: plan({ fond: ['#5ad8b0', '#1a7a98'], gens: [[MARGAUX, (t) => ({ x: -270, y: 110, scale: 1.05, brows: 'worried', smile: 0.2, look: [0.3, 0], armL: [0.3, 2.6], armR: [0.3, 2.6], handL: 'open', handR: 'open', tilt: 3 * Math.sin(t * 2) })]], plaques: [[280, -50, '0 €', 220, V, 3, 'a'], [280, 170, 'POUR ELLE', 72, B, -2, 'a']] }),
}
