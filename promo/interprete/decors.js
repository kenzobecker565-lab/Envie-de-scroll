/**
 * Les décors de « L'interprète ».
 *   plateau   le journal télé : le présentateur, et Élodie dans sa bulle
 *   gros      Élodie de près : ses mains, et ce qu'elles disent
 *   chambre   Romy devant la télé, la porte aux trois verrous, la fenêtre
 *   dehors    la maison la nuit : la fenêtre, le camion de déménagement
 *   puis les plans du duel (fenêtre 1120 × 720, centrée sur 0, 0)
 */
import { clamp, ease, lerp, rng } from '../engine.js'
import { G, clip, glow, lg, shade, soft, svg, txt, vol } from './kit.js'
import { makeBaby, makePerson } from './personnage.js'
import { box, motes, op, pop, screen, sentence, stars, tr } from './commun.js'

export const ELODIE = { robe: '#26337a', hair: 'queue', hairColor: '#c4552a', female: true, skin: '#f0c09a' }
export const ZOE = { robe: '#ffc63a', hair: 'long', hairColor: '#2e1e30', skin: '#e8b48c', female: true, petite: true }
const BEAU = { robe: '#7a5a4a', hair: 'short', hairColor: '#5a5560', skin: '#e2ae88' }
const JUSTINE = { robe: '#ff7a9a', hair: 'bun', hairColor: '#d8a040', female: true, skin: '#f3c7a5' }
const PRESENTATEUR = { robe: '#3a4470', hair: 'mop', hairColor: '#4a3a34', skin: '#eebf98', shirt: '#ffffff' }
const POLICE = { robe: '#24408c', hair: 'short', hairColor: '#2a2030', skin: '#d9a57c' }
export const FICHE = {
  qui: ELODIE, lignes: [['ÉLODIE', 208, -300, 108, '#172656'], ['36 ANS', 208, -200, 72, '#172656'], ['INTERPRÈTE', 208, -104, 56, '#5a4a3c'], ['LANGUE DES SIGNES', 208, -40, 38, '#5a4a3c']],
  mots: ['elodie', 'trentesix', 'interprete', 'depuis'], bande: '12 ANS · 0 ERREUR', bandeMot: 'zero', motif: ['UN BÉBÉ EN DANGER', 62], risque: 'RISQUE 3 ANS',
}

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

/** Les mains d'Élodie : une suite de poses souples, une nouvelle tous les quarts de seconde. */
const POSES = [
  [0.3, 2.7, 0.3, 2.7, 'open', 'open'], [0.62, 3.75, 0.2, 2.75, 'point', 'open'], [0.5, 2.5, 0.5, 2.5, 'open', 'open'], [0.2, 2.9, 0.7, 3.9, 'fist', 'point'],
  [0.7, 3.8, 0.7, 3.8, 'open', 'open'], [0.25, 2.6, 0.6, 3.6, 'open', 'fist'], [0.35, 3.0, 0.35, 3.0, 'point', 'point'], [0.75, 3.95, 0.4, 2.5, 'open', 'open'],
]
export const signe = (t, vite = 1) => {
  const u = (t * 3.6 * vite) % POSES.length
  const i = Math.floor(u)
  const a = POSES[i]
  const b = POSES[(i + 1) % POSES.length]
  const k = ease.io3(clamp((u - i) / 0.62))
  const m = [0, 1, 2, 3].map((j) => lerp(a[j], b[j], k))
  const p = k > 0.5 ? b : a
  return { armL: [m[0], m[1]], armR: [m[2], m[3]], handL: p[4], handR: p[5], wristL: 14 * Math.sin(t * 9), wristR: -14 * Math.sin(t * 8 + 1), tilt: 4 * Math.sin(t * 3.1), nod: 0.15 * Math.sin(t * 5), turn: 0.16 * Math.sin(t * 2.3) }
}
/** Un robinet, bec en (0, 0). */
const robinet = (p, x, y, s) => { const q = G(p, x, y, s); const m = lg([[0, '#ffffff'], [0.5, '#b8c6e6'], [1, '#6a7aa8']]); svg('path', { d: 'M 0 0 V -60 Q 0 -120 -60 -120 H -230', fill: 'none', stroke: '#4a5686', 'stroke-width': 74 }, q); svg('path', { d: 'M 0 0 V -60 Q 0 -120 -60 -120 H -230', fill: 'none', stroke: m, 'stroke-width': 58 }, q); box(q, -150, -200, 34, 60, '#8a98c2', 8); box(q, -196, -226, 126, 36, '#e5344e', 18); return q }
const goutte = (p, c) => svg('path', { d: 'M 0 -60 C 34 -10 44 14 44 34 A 44 44 0 0 1 -44 34 C -44 14 -34 -10 0 -60 Z', fill: c }, p)

/** Le journal télévisé. alerte : 0…1, le bandeau rouge et le robinet s'affichent. */
export function plateau(p) {
  const g = svg('g', {}, p)
  box(g, -600, -600, 2300, 3200, lg([[0, '#1f3fd0'], [0.45, '#3f8cff'], [0.62, '#7ad8ff'], [0.63, '#2a3aa8'], [1, '#141a5a']]))
  const ba = Array.from({ length: 7 }, (_, i) => svg('path', { d: `M ${-300 + i * 260} -300 L ${-150 + i * 260} -300 L ${-650 + i * 260} 1300 L ${-800 + i * 260} 1300 Z`, fill: '#fff', opacity: 0.09 }, g))
  const V2 = svg('g', {}, g); for (let k = 0; k < 9; k++) { const h = 150 + ((k * 97) % 190); box(V2, -200 + k * 190, 1000 - h, 150, h + 80, '#2f62dc', 8, { opacity: 0.55 }); for (let j = 0; j < 6; j++) box(V2, -180 + k * 190 + (j % 3) * 42, 1020 - h + Math.floor(j / 3) * 60, 26, 34, '#ffe9a0', 4, { opacity: 0.8 }) }
  // Le mur d'images, derrière le présentateur.
  const mu = G(g, 300, 560); box(mu, -260, -150, 560, 300, '#0f1a5e', 30, { stroke: '#bfe8ff', 'stroke-width': 10 }); txt(mu, 'LE JOURNAL', { x: 20, y: 26, 'font-size': 82, fill: '#fff' })
  const al = svg('g', {}, mu); box(al, -255, -145, 550, 290, '#c4142a', 26); robinet(al, -40, 0, 0.62); const go = [0, 1, 2].map(() => goutte(al, '#9ae02a')); txt(al, 'ALERTE', { x: 150, y: -22, 'font-size': 62, fill: '#ffe27a' }); txt(al, 'EAU', { x: 150, y: 72, 'font-size': 92, fill: '#fff' })
  const pr = makePerson(g, { ...PRESENTATEUR, rim: '#bfe8ff' })
  // Le bureau.
  vol(g, 'M -200 1190 H 1300 L 1240 1290 V 1900 H -140 V 1290 Z', '#eaf2ff', { sh: 0.25 }); box(g, -200, 1176, 1500, 34, '#fff', 14); const li = box(g, -140, 1320, 1400, 18, '#3fd0ff', 9); const fe = G(g, 250, 1172); for (const a of [0, 1]) box(fe, -80 + a * 14, -14 - a * 8, 200, 18, a ? '#fff' : '#d0daf0', 4, { transform: 'rotate(-3)' })
  // La bulle de l'interprète.
  const bu = G(g, 760, 960); const bq = svg('g', {}, bu); const ha = glow(bq, 0, 0, 470, '#7affea', 0.7); soft(bq, 14, 34, 340, 330, 0.5)
  const cl = clip([['circle', { r: 290 }]]); const bg = svg('g', { 'clip-path': cl.url }, bq); box(bg, -300, -300, 600, 600, lg([[0, '#5af0d0'], [1, '#12a0b0']])); const el = makePerson(bg, { ...ELODIE, rim: '#fff' }); svg('circle', { r: 290, fill: 'none', stroke: '#fff', 'stroke-width': 18 }, bq)
  // Le direct, le bandeau qui défile.
  const di = G(g, 235, 1262); box(di, -170, -46, 340, 92, '#e5344e', 20, { stroke: '#fff', 'stroke-width': 7 }); const pt = svg('circle', { cx: -132, r: 16, fill: '#fff' }, di); txt(di, 'EN DIRECT', { x: 22, y: 17, 'font-size': 46, fill: '#fff' })
  const bd = svg('g', {}, g); box(bd, -400, 1212, 1900, 118, '#c4142a'); box(bd, -400, 1212, 1900, 10, '#ffe27a'); const de = svg('g', {}, bd); for (let k = 0; k < 4; k++) txt(de, 'NE BUVEZ PLUS L’EAU DU ROBINET  ·', { x: k * 1300, y: 1296, 'font-size': 70, fill: '#fff' })
  return { g, update(t, { c, sh, alerte = 0, parle = 1, el: e = {}, vite = 1, cy }) {
    cam(g, c, sh, cy)
    ba.forEach((b, i) => b.setAttribute('transform', `translate(${(60 * Math.sin(t * 0.5 + i)).toFixed(1)} 0)`)); op(li, 0.6 + 0.4 * Math.sin(t * 4))
    op(al, alerte); op(bd, alerte); op(di, 1 - alerte); op(pt, Math.sin(t * 7) > 0 ? 1 : 0.25); de.setAttribute('transform', `translate(${(-((t * 260) % 1300)).toFixed(1)} 0)`)
    go.forEach((q, i) => { const u = (t * 1.3 + i / 3) % 1; tr(q, -40, 20 + 110 * u, 0.3 * (1 - 0.3 * u)); op(q, 1 - u) })
    pr.update(t, { x: 300, y: 1010, scale: 1.0, brows: alerte > 0.5 ? 'worried' : 'neutral', mouth: parle * 0.55 * Math.abs(Math.sin(t * 9)) * (0.6 + 0.4 * Math.sin(t * 3.7)), look: [0, 0.1], seed: 0.6, tilt: 2 * Math.sin(t * 1.7), armR: [0.25, 0.9 + 0.1 * Math.sin(t * 4)] })
    tr(bq, 0, 6 * Math.sin(t * 1.4), 1 + 0.01 * Math.sin(t * 2)); op(ha, 0.6 + 0.3 * Math.sin(t * 3))
    el.update(t, { x: 0, y: -8, scale: 0.62, brows: 'neutral', look: [0, 0], seed: 1.2, ...signe(t, vite), ...e })
  } }
}

/** Élodie de près. mots : [[instant, texte, corps, couleur], …] ce que disent ses mains. */
export function gros(p) {
  const g = svg('g', {}, p)
  box(g, -600, -600, 2300, 3200, lg([[0, '#5af0d0'], [0.6, '#18a8b8'], [1, '#0f4a88']]))
  const ra = svg('g', { transform: 'translate(540 1050)' }, g); const rr = svg('g', {}, ra); for (let k = 0; k < 14; k++) svg('path', { d: 'M 0 0 L -130 -1700 L 130 -1700 Z', fill: '#fff', opacity: 0.1, transform: `rotate(${(k * 360) / 14})` }, rr)
  const ha = glow(g, 540, 1040, 640, '#fff6c0', 0.8)
  const el = makePerson(g, { ...ELODIE, rim: '#fff' })
  const po = motes(g, { seed: 4, n: 26, y: 300, h: 1300, color: '#fff', size: 6 })
  const B2 = svg('g', {}, g)
  const T = []
  return { g, mots(list) { list.forEach(([a, s, px, c]) => { const q = svg('g', {}, B2); const w = s.length * px * 0.64 + 110; soft(q, 8, 22, w * 0.6, px, 0.4); svg('path', { d: `M ${-w / 2} -${px * 0.95} Q 0 -${px * 1.12} ${w / 2} -${px * 0.95} Q ${w / 2 + 34} 0 ${w / 2} ${px * 0.85} Q 60 ${px} 40 ${px * 0.95} L 6 ${px * 1.55} L -30 ${px * 0.96} Q ${-w / 4} ${px} ${-w / 2} ${px * 0.85} Q ${-w / 2 - 34} 0 ${-w / 2} -${px * 0.95} Z`, fill: '#fff', stroke: c, 'stroke-width': 12, 'stroke-linejoin': 'round' }, q); txt(q, s, { y: px * 0.35, 'font-size': px, fill: c }); T.push({ q, a }) }) }, update(t, { c = { cx: 540, cy: 960, z: 1 }, sh, fin = 1e9, el: e = {} }) {
    cam(g, c, sh); po(t); rr.setAttribute('transform', `rotate(${(t * 14).toFixed(1)})`); op(ha, 0.7 + 0.2 * Math.sin(t * 4))
    T.forEach(({ q, a }, i) => { const b = T[i + 1]?.a ?? fin; const on = t >= a - 0.08 && t < b - 0.08; q.setAttribute('display', on ? 'inline' : 'none'); if (on) tr(q, 540, 520 + 6 * Math.sin(t * 5), pop(t, a), 2.5 * Math.sin(t * 3)) })
    el.update(t, { x: 540, y: 1060, scale: 1.0, brows: 'worried', look: [0, 0], seed: 1.2, ...signe(t, 1.15), ...e })
  } }
}

/** La chambre de Romy. verrou : 0…1 par verrou ; fen : la fenêtre s'ouvre. */
export function chambre(p) {
  const g = svg('g', {}, p)
  box(g, -900, -600, 3600, 2060, lg([[0, '#4a3ac0'], [0.6, '#7a5ae0'], [1, '#a884f0']])); for (let k = 0; k < 16; k++) for (let j = 0; j < 7; j++) svg('circle', { cx: -800 + k * 220 + (j % 2) * 110, cy: 160 + j * 190, r: 13, fill: '#ffe27a', opacity: 0.35 }, g)
  box(g, -900, 1360, 3600, 1500, lg([[0, '#8a5ab8'], [1, '#2c1c66']])); box(g, -900, 1340, 3600, 28, '#d8c4ff')
  svg('ellipse', { cx: 620, cy: 1560, rx: 640, ry: 130, fill: '#ff8ab0', opacity: 0.75 }, g); svg('ellipse', { cx: 620, cy: 1560, rx: 500, ry: 96, fill: '#ffc4d8', opacity: 0.7 }, g)
  // La porte, ses trois verrous.
  const po = G(g, 1330, 1350); box(po, -230, -830, 460, 836, '#3a2470', 14); vol(po, 'M -196 0 V -790 H 196 V 0 Z', '#c8743e', { hi: 0.3 }); for (const y of [-720, -340]) box(po, -140, y, 280, 270, '#a85a30', 14)
  const ve = [-600, -400, -200].map((y) => { const q = G(po, 150, y); box(q, -40, -34, 190, 68, '#c8d2ee', 12, { stroke: '#4a5686', 'stroke-width': 8 }); const b = svg('g', {}, q); box(b, -130, -18, 190, 36, '#8a96bc', 10); const ca = G(q, 116, 44); svg('path', { d: 'M -30 0 V -26 A 30 30 0 0 1 30 -26 V 0', fill: 'none', stroke: '#e8eeff', 'stroke-width': 15 }, ca); box(ca, -50, -4, 100, 84, '#ffc21f', 16, { stroke: '#8a5a10', 'stroke-width': 7 }); svg('circle', { cy: 32, r: 12, fill: '#5a3808' }, ca); return { b, ca } })
  // La télé.
  const te = G(g, 60, 1010); const lu = glow(g, 160, 1010, 1000, '#5af0ff', 0.4); box(te, -250, 200, 500, 150, '#ffb04a', 20); box(te, -330, -230, 660, 440, '#1a1438', 40, { stroke: '#6a5ab0', 'stroke-width': 10 }); const sc = svg('g', { 'clip-path': clip([['rect', { x: -300, y: -200, width: 600, height: 380, rx: 20 }]]).url }, te); box(sc, -300, -200, 600, 380, lg([[0, '#5af0d0'], [1, '#12a0b0']])); const el = makePerson(sc, { ...ELODIE, rim: '#fff' }); box(sc, -280, 112, 210, 50, '#e5344e', 12); txt(sc, 'EN DIRECT', { x: -175, y: 149, 'font-size': 34, fill: '#fff' })
  const zo = makePerson(g, { ...ZOE, rim: '#7af0ff' })
  // Le coussin, devant elle, et son lapin.
  vol(g, 'M 430 1530 Q 420 1390 560 1390 H 880 Q 1010 1390 1000 1530 Q 1000 1600 720 1600 Q 430 1600 430 1530 Z', '#3fb8f0', { hi: 0.35 })
  const la = G(g, 1000, 1500, 0.8); for (const s of [-1, 1]) svg('ellipse', { cx: s * 26, cy: -170, rx: 18, ry: 60, fill: '#fff', transform: `rotate(${s * 10} 0 -110)` }, la); svg('circle', { cy: -90, r: 58, fill: '#fff' }, la); svg('ellipse', { cy: 0, rx: 64, ry: 70, fill: '#f0e8ff' }, la); for (const s of [-1, 1]) svg('circle', { cx: s * 20, cy: -96, r: 7, fill: '#22144e' }, la); svg('circle', { cy: -78, r: 7, fill: '#ff7a9a' }, la)
  const mo = motes(g, { seed: 8, n: 22, x: -100, y: 500, w: 1100, h: 900, color: '#bffaff', size: 5 })
  return { g, update(t, { c, sh, verrou = null, zoe = {}, el: e = {} }) {
    cam(g, c, sh); mo(t); op(lu, 0.7 + 0.12 * Math.sin(t * 13) + 0.1 * Math.sin(t * 7.3))
    ve.forEach(({ b, ca }, i) => { const u = verrou ? clamp((t - verrou[i]) / 0.12) : 1; b.setAttribute('transform', `translate(${(100 * u).toFixed(1)} 0)`); const w = verrou && t > verrou[i] ? 16 * Math.exp(-(t - verrou[i]) * 4) * Math.sin((t - verrou[i]) * 26) : 0; ca.setAttribute('transform', `translate(116 44) rotate(${w.toFixed(1)})`) })
    el.update(t, { x: 40, y: -20, scale: 0.46, brows: 'worried', seed: 1.2, ...signe(t), ...e })
    zo.update(t, { x: 720, y: 1230, scale: 1.12, brows: 'worried', look: [-1, -0.1], turn: -0.4, seed: 0.4, tilt: 2 * Math.sin(t * 1.3), ...zoe })
  } }
}

/** La maison, la nuit. fen : 0…1, les battants ; camion : sa position ; zoe, el : les poses. */
export function dehors(p) {
  const g = svg('g', {}, p)
  const f0 = svg('g', {}, g); ciel(f0, '#1c2a90', '#4a4ac8', '#8a6ae0'); const st = stars(f0, 7, 60, -300, 250, 1900, 700); svg('circle', { cx: 860, cy: 520, r: 90, fill: '#fff3c0' }, f0); glow(f0, 860, 520, 420, '#fff3c0', 0.6)
  for (const [x, w, h, c] of [[-1100, 420, 420, '#5a4ab8'], [-560, 360, 340, '#4a5ac8'], [1500, 420, 400, '#5a4ab8'], [2100, 460, 480, '#4a5ac8']]) maisonnette(g, x, 1500, w, h, c, '#3a2a88')
  box(g, -2500, 1490, 6500, 1600, lg([[0, '#4a9a7a'], [0.08, '#3a6a88'], [0.3, '#2a2c70'], [1, '#141440']])); box(g, -2500, 1640, 6500, 40, '#8a88c8')
  // La maison.
  vol(g, 'M -160 760 L 460 440 L 1080 760 Z', '#d8504a', { hi: 0.25 }); box(g, -80, 750, 1080, 760, lg([[0, '#ffe2b0'], [1, '#e0a890']]), 8); box(g, 700, 1060, 220, 450, '#3f6a9a', 12); svg('circle', { cx: 880, cy: 1300, r: 14, fill: '#ffd23a' }, g)
  const cl = clip([['rect', { x: 130, y: 900, width: 420, height: 380 }]]); const fi = svg('g', { 'clip-path': cl.url }, g); box(fi, 130, 900, 420, 380, lg([[0, '#ffd98a'], [1, '#ff9a5a']])); const zo = makePerson(fi, { ...ZOE, rim: '#fff' })
  const ha = glow(g, 340, 1100, 620, '#ffd98a', 0.4)
  const bt = [0, 1].map((k) => { const q = svg('g', {}, g); box(q, 0, 0, 210, 380, '#8fb0ff', 0, { opacity: 0.55 }); svg('path', { d: 'M 40 0 H 100 L 40 200 V 0 Z', fill: '#fff', opacity: 0.35 }, q); svg('rect', { x: 5, y: 5, width: 200, height: 370, fill: 'none', stroke: '#fff', 'stroke-width': 16 }, q); return { q, k } })
  svg('rect', { x: 122, y: 892, width: 436, height: 396, fill: 'none', stroke: '#fff', 'stroke-width': 22 }, g); box(g, 96, 1278, 488, 40, '#fff', 10)
  // Le camion.
  const ca = svg('g', {}, g); soft(ca, 0, 4, 720, 46, 0.7); vol(ca, 'M -640 -80 V -640 H 300 V -80 Z', '#ff8a3a', { hi: 0.35 }); box(ca, -640, -230, 940, 36, '#fff'); txt(ca, 'DÉMÉNAGEMENT', { x: -170, y: -380, 'font-size': 112, fill: '#fff' }); vol(ca, 'M 310 -80 V -470 H 480 Q 540 -470 570 -400 L 630 -260 V -80 Z', '#3f7af0', { hi: 0.3 }); svg('path', { d: 'M 350 -430 H 470 Q 510 -430 530 -390 L 576 -280 H 350 Z', fill: '#bfe8ff' }, ca); box(ca, 590, -210, 44, 50, '#fff6c0', 10); for (const x of [-420, 440]) { svg('circle', { cx: x, cy: -70, r: 84, fill: '#17122c' }, ca); svg('circle', { cx: x, cy: -70, r: 42, fill: '#dfe4f6' }, ca) }; const ph = svg('path', { d: 'M 630 -190 L 1500 -330 V 40 Z', fill: lg([[0, '#fff6c0', 0.7], [1, '#fff6c0', 0]], [0, 0, 1, 0]), ...screen }, ca)
  const be = pied(g, BEAU, { pantalon: '#3a3a5a' }); const ct = svg('g', {}, g); box(ct, -90, -80, 180, 150, '#d8a05a', 8, { stroke: '#8a5a2a', 'stroke-width': 7 }); box(ct, -18, -80, 36, 150, '#f4d8a0')
  const elo = pied(g, ELODIE, { pantalon: '#22264e' })
  return { g, update(t, { c, sh, cy, fen = 0, camion = null, zoe = null, el = null, beau = null }) {
    cam(g, c, sh, cy); st.forEach((f) => f(t)); op(ha, 0.35 + 0.5 * fen)
    bt.forEach(({ q, k }) => { const s = 1 - 0.86 * fen; q.setAttribute('transform', k ? `translate(550 900) scale(${(-s).toFixed(3)} 1)` : `translate(130 900) scale(${s.toFixed(3)} 1)`) })
    zo.update(t, { x: 340, y: 1210, scale: zoe ? 0.86 : 0.001, brows: 'worried', look: [0.5, 0.3], seed: 0.4, ...zoe })
    ca.setAttribute('display', camion === null ? 'none' : 'inline'); if (camion !== null) { tr(ca, camion, 1700 + 2 * Math.sin(t * 40)); op(ph, 0.8 + 0.2 * Math.sin(t * 20)) }
    be.g.setAttribute('display', beau === null ? 'none' : 'inline'); ct.setAttribute('display', beau === null ? 'none' : 'inline'); if (beau !== null) { be.update(t, { x: beau, y: 1730, s: 0.95, bras: [[40, -262], [120, -262]], course: 0.35, tete: { brows: 'determined', look: [0.8, 0], turn: 0.35 } }); tr(ct, beau + 100, 1730 - 300 - 8 * Math.abs(Math.sin(t * 15)), 1, 3 * Math.sin(t * 9)) }
    elo.g.setAttribute('display', el ? 'inline' : 'none'); if (el) elo.update(t, { x: 720, y: 1700, s: 1.02, ...el })
  } }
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
const R = '#e5344e'; const B = '#2456d8'; const V = '#1f9a6a'
const chronoMini = (g, x, y, s) => { const q = G(g, x, y, s); box(q, -34, -330, 68, 70, '#c8d2ee', 12); svg('circle', { r: 260, fill: '#22306e' }, q); svg('circle', { r: 226, fill: '#fff' }, q); const ar = svg('path', { fill: 'none', stroke: R, 'stroke-width': 40 }, q); const n = txt(q, '9', { y: 74, 'font-size': 230, fill: '#22306e' }); return (v) => { const a = Math.PI * 2 * clamp(v, 0, 0.9999); ar.setAttribute('d', a < 0.01 ? '' : `M 0 -196 A 196 196 0 ${a > Math.PI ? 1 : 0} 1 ${(196 * Math.sin(a)).toFixed(1)} ${(-196 * Math.cos(a)).toFixed(1)}`); n.textContent = String(Math.round(9 * clamp(v))) } }
const berceau = (g) => { const mo = G(g, 330, -110); box(mo, -170, -130, 340, 230, '#22306e', 26, { stroke: '#fff', 'stroke-width': 11 }); const l = svg('path', { fill: 'none', stroke: '#6af0a0', 'stroke-width': 11 }, mo); box(g, -478, -330, 16, 430, '#c8d4ee'); box(g, -520, -320, 110, 150, '#bfeaff', 24, { stroke: '#fff', 'stroke-width': 9 }); const go = goutte(g, '#5ab0ff'); svg('path', { d: 'M -466 -160 C -466 40 -330 30 -240 60', stroke: '#8fd0ff', 'stroke-width': 11, fill: 'none' }, g); box(g, -330, 60, 440, 130, '#fff', 50); const b = makeBaby(g, { rim: '#fff' }); return (t) => { let d = ''; for (let x = -140; x <= 140; x += 8) { const u = (((x + 140) / 280 - t * 0.7) % 1 + 1) % 1; d += `${d ? 'L' : 'M'} ${x} ${(-14 - (u > 0.45 && u < 0.5 ? 70 : u >= 0.5 && u < 0.55 ? -50 : 0)).toFixed(0)} ` } l.setAttribute('d', d); const u = (t * 1.1) % 1; tr(go, -465, -200 + 60 * u, 0.24); op(go, 1 - u); b.update(t, { x: -120, y: 0, scale: 1.25, open: 0, tilt: -8 + 3 * Math.sin(t * 2), mouthO: 0.25 + 0.2 * Math.sin(t * 5), blue: 0.12 }) } }

export const PLANS = {
  chrono: plan({ fond: ['#ffd24a', '#f08a2a'], extra: (g) => { const f = chronoMini(g, -250, 10, 0.98); return (t, k) => f((t - k.a) / 0.9) }, gens: [[ELODIE, (t) => ({ x: 280, y: 110, scale: 1.0, brows: 'worried', look: [0, 0], ...signe(t) })]], plaques: [[0, 222, '1 PHRASE EN 12 ANS', 72, B, -2, 'b']] }),
  biberon: plan({ fond: ['#8af0e0', '#2a9ac0'], extra: (g) => { for (let k = 0; k < 9; k++) for (let j = 0; j < 4; j++) box(g, -640 + k * 146, -420 + j * 146, 136, 136, '#fff', 12, { opacity: 0.22 }) }, gens: [[JUSTINE, (t) => ({ x: 270, y: 90, scale: 1.0, brows: 'happy', smile: 0.6, look: [-0.8, 0.5], turn: -0.25, tilt: -3 })]], avant: (g) => { box(g, -720, 250, 1440, 200, '#e8f0ff'); box(g, -720, 240, 1440, 20, '#fff'); const fl = svg('path', { fill: 'none', stroke: '#8ae02a', 'stroke-width': 34, 'stroke-linecap': 'round' }, g); robinet(g, -270, -160, 1); const b = G(g, -270, 120); svg('path', { d: 'M -76 -90 H 76 V 100 Q 76 130 46 130 H -46 Q -76 130 -76 100 Z', fill: '#fff', opacity: 0.6 }, b); const cl = clip([['path', { d: 'M -68 -84 H 68 V 98 Q 68 122 44 122 H -44 Q -68 122 -68 98 Z' }]]); const e = box(svg('g', { 'clip-path': cl.url }, b), -80, 0, 160, 300, '#a8e83a'); svg('path', { d: 'M -76 -90 H 76 V 100 Q 76 130 46 130 H -46 Q -76 130 -76 100 Z', fill: 'none', stroke: '#fff', 'stroke-width': 12 }, b); for (const y of [-40, 0, 40, 80]) box(b, 34, y, 34, 9, '#22306e'); const m = svg('g', {}, g); const cr = G(m, 0, 0); svg('circle', { r: 62, fill: '#22264e', stroke: '#fff', 'stroke-width': 10 }, cr); txt(cr, '!', { y: 36, 'font-size': 104, fill: '#ffe27a' }); return (t, k) => { const u = clamp((t - k.a) / 0.15); fl.setAttribute('d', u ? `M -270 -140 V ${(-140 + 330 * u).toFixed(0)}` : ''); op(fl, 0.85); e.setAttribute('y', (124 - 190 * clamp((t - k.a) / 1.3)).toFixed(1)); tr(m, -90, 60, pop(t, k.b), 6 * Math.sin(t * 9)) } }, plaques: [[225, 222, 'ELLE N’A RIEN SU', 60, R, -3, 'c']] }),
  bebe: plan({ fond: ['#8fd8f0', '#3a6ac0'], extra: berceau, plaques: [[-190, 222, 'REINS ABÎMÉS', 76, R, -3, 'a'], [385, 214, 'À VIE', 92, '#22264e', 4, 'b']] }),
  riz: plan({ fond: ['#a88af0', '#4a2a98'], gens: [[ZOE, (t) => ({ x: 270, y: 170, scale: 1.08, brows: 'sad', look: [-0.7, 0.6], turn: -0.25, tilt: -4 + 2 * Math.sin(t * 1.4) })]], avant: (g) => { const q = svg('g', {}, g); soft(q, 0, 150, 260, 40, 0.5); svg('ellipse', { rx: 214, ry: 56, fill: '#2a5ad8' }, q); svg('ellipse', { rx: 192, ry: 42, fill: '#1a3a98' }, q); const r = rng(5); for (let k = 0; k < 26; k++) svg('ellipse', { cx: (r() - 0.5) * 190, cy: 6 + (r() - 0.5) * 34, rx: 17, ry: 8, fill: '#fffdf0', transform: `rotate(${(r() * 60 - 30).toFixed(0)})` }, q); svg('path', { d: 'M -214 0 C -206 130 -110 160 0 160 C 110 160 206 130 214 0 A 214 56 0 0 1 -214 0 Z', fill: '#3f7af0' }, q); svg('path', { d: 'M -180 60 Q 0 120 180 60', stroke: '#fff', 'stroke-width': 12, fill: 'none' }, q); return (t, k) => tr(q, -260, 10, pop(t, k.a) * 0.98, 1.5 * Math.sin(t * 3)) }, plaques: [[-240, 222, '1 PAR JOUR', 86, R, -3, 'b']] }),
  appel: plan({ fond: ['#ff7a6a', '#a82a6a'], extra: (g) => { const e = [glow(g, -420, -60, 520, '#3a7aff', 1), glow(g, 420, -60, 520, '#ff3a5a', 1)]; const q = svg('g', {}, g); box(q, -160, -300, 320, 560, '#14182e', 50, { stroke: '#fff', 'stroke-width': 12 }); box(q, -132, -262, 264, 480, '#eaf4ff', 26); txt(q, '17', { y: -40, 'font-size': 210, fill: B }); txt(q, 'POLICE', { y: 40, 'font-size': 62, fill: '#22306e' }); svg('circle', { cy: 136, r: 54, fill: V }, q); return (t) => { e.forEach((x, k) => op(x, Math.sin(t * 13 + k * 3.14) > 0 ? 0.9 : 0.1)); tr(q, 0, 0, 1, 5 * Math.sin(t * 44)) } }, plaques: [] }),
  tante: plan({ fond: ['#5a7af0', '#2a2c80'], extra: (g) => { box(g, -640, -400, 560, 800, '#ffe2b0'); box(g, -560, -300, 400, 700, '#2a2050', 10); return () => 0 }, gens: [[BEAU, (t, k) => ({ x: -360, y: 110, scale: 0.98, brows: 'happy', smile: t > k.b ? 0.7 : 0.3, mouth: t > k.b && t < k.c ? 0.4 * Math.abs(Math.sin(t * 9)) : 0, look: [0.8, 0], turn: 0.25 })], [POLICE, (t, k) => ({ x: 340 + 620 * ease.in3(clamp((t - k.c) / 0.7)), y: 185, scale: 0.9, brows: 'neutral', look: [t > k.c ? 0.9 : -0.8, 0], turn: t > k.c ? 0.4 : -0.25 })]], avant: (g) => { const ke = svg('g', {}, g); kepi(ke, 340, 185, 0.9); const b = svg('g', {}, g); svg('path', { d: 'M -150 -330 H 470 Q 506 -330 506 -294 V -196 Q 506 -160 470 -160 H -60 L -180 -90 L -130 -160 Q -186 -160 -186 -196 V -294 Q -186 -330 -150 -330 Z', fill: '#fff', stroke: '#22306e', 'stroke-width': 9 }, b); txt(b, '« CHEZ SA TANTE »', { x: 160, y: -222, 'font-size': 66, fill: '#22306e' }); return (t, k) => { ke.setAttribute('transform', `translate(${(620 * ease.in3(clamp((t - k.c) / 0.7))).toFixed(1)} 0)`); b.setAttribute('transform', `translate(-150 -66) scale(${pop(t, k.b).toFixed(3)}) translate(150 120)`) } }, plaques: [[-330, 222, '2 APPELS', 80, B, -3, 'a'], [250, 222, 'REPARTIE', 84, R, 3, 'c']] }),
  bande: plan({ fond: ['#7a8af8', '#3a2a98'], extra: (g) => { box(g, -560, -190, 1120, 260, '#1a1a4a', 24, { stroke: '#fff', 'stroke-width': 9 }); for (let k = 0; k < 14; k++) for (const y of [-172, 34]) box(g, -536 + k * 79, y, 44, 20, '#fff', 5); const a = svg('g', {}, g); box(a, -530, -138, 540, 156, V, 14); txt(a, 'SON MESSAGE', { x: -260, y: -72, 'font-size': 62, fill: '#fff' }); txt(a, '9 SECONDES', { x: -260, y: -10, 'font-size': 46, fill: '#d8ffe8' }); const b = svg('g', {}, g); svg('rect', { x: 36, y: -138, width: 494, height: 156, rx: 14, fill: '#fff', 'fill-opacity': 0.12, stroke: '#ffe27a', 'stroke-width': 9, 'stroke-dasharray': '26 18' }, b); txt(b, 'L’ALERTE ?', { x: 283, y: -34, 'font-size': 76, fill: '#ffe27a' }); const c = box(g, 0, -230, 12, 340, R, 6); return (t, k) => { b.setAttribute('transform', `translate(283 -60) scale(${pop(t, k.a).toFixed(3)}) translate(-283 60)`); c.setAttribute('x', lerp(-530, 283, ease.io3(clamp((t - k.t0) / (k.a - k.t0 + 0.1)))).toFixed(1)) } }, plaques: [[0, 210, 'ELLE NE L’A PAS FAIT', 74, R, -2, 'b']] }),
  mire: plan({ fond: ['#3a2a98', '#1c1650'], extra: (g) => { box(g, -470, -330, 940, 600, '#14102e', 50, { stroke: '#8a7ae0', 'stroke-width': 14 }); const s = svg('g', { 'clip-path': clip([['rect', { x: -430, y: -290, width: 860, height: 520, rx: 26 }]]).url }, g); ['#fff', '#ffe23a', '#3af0f0', '#4ae04a', '#f04af0', '#f03a3a', '#3a4af0'].forEach((c, i) => box(s, -430 + i * 123, -290, 124, 520, c)); box(s, -330, -130, 660, 200, '#14102e', 24); txt(s, 'FIN DU JOURNAL', { y: -8, 'font-size': 66, fill: '#fff' }); const n = box(s, -430, -290, 860, 60, '#fff', 0, { opacity: 0.25 }); return (t) => n.setAttribute('y', (-350 + ((t * 420) % 640)).toFixed(0)) }, plaques: [] }),
  peine: (p) => sentence(p, '1 AN', 190, 'DE PRISON'),
  poids: plan({ fond: ['#8a9af8', '#5a3ab8'], extra: (g) => { box(g, -560, 150, 520, 100, '#e8eeff', 30); box(g, -560, 150, 520, 30, '#fff', 15); const e = G(g, 280, -90); box(e, -250, -150, 500, 300, '#14182e', 40, { stroke: '#fff', 'stroke-width': 13 }); const n = txt(e, '0', { x: -40, y: 70, 'font-size': 210, fill: '#5affb0' }); txt(e, 'kg', { x: 172, y: 70, 'font-size': 90, fill: '#5affb0' }); return (t, k) => { n.textContent = String(Math.round(18 * ease.out3(clamp((t - k.a) / 0.7)))) } }, gens: [[ZOE, { x: -300, y: 60, scale: 0.98, brows: 'sad', look: [0.5, 0.2] }]], plaques: [[270, 186, 'À 9 ANS', 104, R, -3, 'b']] }),
  calin: plan({ fond: ['#ffb08a', '#e04a7a'], extra: (g) => { const h = glow(g, 0, -40, 560, '#fff3c0', 0.9); const c = Array.from({ length: 9 }, (_, i) => { const q = svg('g', {}, g); svg('path', { d: 'M 0 130 C -190 0 -170 -150 -70 -150 C -24 -150 0 -110 0 -90 C 0 -110 24 -150 70 -150 C 170 -150 190 0 0 130 Z', fill: i % 2 ? '#fff' : R }, q); return q }); return (t) => { op(h, 0.7 + 0.2 * Math.sin(t * 3)); c.forEach((q, i) => { const u = (t * 0.4 + i / 9) % 1; tr(q, -520 + i * 130 + 20 * Math.sin(t * 2 + i), 330 - 700 * u, 0.22, 12 * Math.sin(t * 3 + i)); op(q, 0.85 * Math.sin(Math.PI * u)) }) } }, gens: [[ELODIE, (t) => ({ x: -110, y: 120, scale: 1.08, brows: 'happy', smile: 0.7, dort: Math.sin(t * 1.3) > 0, tilt: 7, look: [0.5, 0.4] })], [ZOE, (t) => ({ x: 170, y: 220, scale: 0.98, brows: 'happy', smile: 0.7, dort: true, tilt: -10 })]] }),
}

