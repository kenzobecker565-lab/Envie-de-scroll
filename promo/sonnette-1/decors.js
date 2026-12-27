/**
 * Les décors de « La sonnette », communs aux trois parties.
 *   rue        le car scolaire de profil, l'arrêt, le père sur le trottoir, l'hôpital
 *   interieur  dans le car : Nina, le bouton, le rétroviseur de Gaëlle
 *   facade     la maison vue du car : le père, et Malo derrière la vitre
 *   maison     la même maison en coupe : la chambre, la chaudière, le gaz
 *   carnet     les onze lignes de Gaëlle
 *   puis les plans du duel (fenêtre 1120 × 720, centrée sur 0, 0)
 */
import { clamp, ease, lerp, rng } from '../engine.js'
import { G, clip, glow, lg, shade, soft, svg, txt, vol } from './kit.js'
import { makePerson } from './personnage.js'
import { box, motes, op, pop, screen, sentence, tr } from './commun.js'

export const GAELLE = { robe: '#2f8fd8', hair: 'long', hairColor: '#7a3a26', female: true, skin: '#e8b48c', shirt: '#ffffff' }
export const NINA = { robe: '#ff6fa0', hair: 'queue', hairColor: '#4a2a1c', skin: '#f7d2b2', female: true, petite: true }
export const MALO = { robe: '#ffc63a', hair: 'enfant', hairColor: '#4a2a1c', skin: '#f3d6c0' }
export const PERE = { robe: '#3f8a6a', hair: 'short', hairColor: '#c08034', skin: '#eebf98', shirt: '#ffffff' }
const POLICE = { robe: '#24408c', hair: 'short', hairColor: '#2a2030', skin: '#d9a57c' }
const MEDECIN = { robe: '#f2f6ff', hair: 'long', hairColor: '#2a2030', female: true, skin: '#c98a62' }
export const FICHE = {
  qui: GAELLE, lignes: [['GAËLLE', 208, -300, 104, '#172656'], ['44 ANS', 208, -200, 72, '#172656'], ['CONDUCTRICE', 208, -104, 50, '#5a4a3c'], ['DE CAR SCOLAIRE', 208, -40, 40, '#5a4a3c']],
  mots: ['gaelle', 'quarantequatre', 'quinze', 'car'], bande: '15 ANS · 0 ACCIDENT', bandeMot: 'zero', motif: ['ENLÈVEMENT', 64], risque: 'RISQUE 5 ANS',
}

const cam = (g, c, [sx, sy] = [0, 0], cy = 960) => g.setAttribute('transform', `translate(${(540 + sx).toFixed(1)} ${(cy + sy).toFixed(1)}) scale(${c.z.toFixed(4)}) translate(${(-c.cx).toFixed(1)} ${(-c.cy).toFixed(1)})`)
const ciel = (p, a = '#4aa8ff', b = '#bfe8ff', c = '#ffe6bc') => box(p, -3000, -3000, 9000, 6000, lg([[0.3, a], [0.52, b], [0.66, c]]))
const nuage = (p, x, y, s) => { const q = G(p, x, y, s); q.setAttribute('opacity', 0.85); for (const [a, r] of [[-120, 56], [-40, 92], [60, 78], [140, 48]]) svg('circle', { cx: a, cy: -r * 0.4, r, fill: '#fff' }, q); box(q, -170, -20, 350, 30, '#fff', 15); return q }
const arbre = (p, x, y, s) => { const q = G(p, x, y, s); box(q, -13, -170, 26, 170, '#8a5a5a', 6); for (const [a, b, r, c] of [[0, -250, 110, '#2fa878'], [-60, -200, 76, '#2a9470'], [56, -196, 80, '#4fc48a'], [-14, -300, 66, '#6ad89a']]) svg('circle', { cx: a, cy: b, r, fill: c }, q) }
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
  const bd = bandage(hc, 0, -392, 0.66)
  if (police) kepi(hc, 0, -392, 0.66)
  return {
    g, hc,
    /** bras : [[x, y], [x, y]] la place des mains ; course : l'allure ; tete : la pose du visage. */
    update(t, { x = 0, y = 0, s = 1, r = 0, bras = [[-96, -210], [96, -210]], course = 0, tete = {}, face = 1, borgne = false }) {
      op(bd, borgne ? 1 : 0)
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

/** Le car scolaire, de profil ; il roule vers la droite, la porte est de notre côté. */
export function car(p) {
  const g = svg('g', {}, p)
  soft(g, 0, 4, 960, 50, 0.7)
  const c = svg('g', {}, g)
  vol(c, 'M -860 -90 V -590 Q -860 -650 -800 -650 H 780 Q 850 -650 868 -580 L 900 -300 V -90 Q 900 -64 874 -64 H -834 Q -860 -64 -860 -90 Z', '#ffc21f', { sh: 0.3, hi: 0.4, rim: '#fff3c8', rimW: 12 })
  box(c, -860, -300, 1760, 30, '#e5502e'); box(c, -860, -262, 1760, 12, '#fff'); box(c, -860, -110, 1760, 46, '#3a3560', 12)
  const vit = (x, w) => { const cl = clip([['rect', { x, y: -580, width: w, height: 220, rx: 20 }]]); const q = svg('g', { 'clip-path': cl.url }, c); box(q, x, -580, w, 220, lg([[0, '#8fd4ff'], [1, '#4a86d8']])); return q }
  const T = []
  for (let k = 0; k < 6; k++) {
    const x = -820 + k * 212; const q = vit(x, 186)
    if (k % 2 === 1 || k === 4) {
      const o = k === 5 ? NINA : { ...NINA, petite: k === 1, hair: k === 1 ? 'queue' : 'enfant', robe: ['#3f8cff', '#7ad06a', '#a06aff'][k % 3], hairColor: ['#8a4326', '#2a2030', '#d8a040'][k % 3], skin: ['#c98a62', '#f3c7a5', '#8a5a40'][k % 3] }
      T.push([makePerson(q, { ...o, rim: '#fff' }), x + 93, k])
    }
    svg('path', { d: `M ${x + 30} -580 H ${x + 76} L ${x + 10} -360 H ${x - 36} Z`, fill: '#fff', opacity: 0.25 }, q)
    svg('rect', { x, y: -580, width: 186, height: 220, rx: 20, fill: 'none', stroke: '#3a3560', 'stroke-width': 10 }, c)
  }
  // La porte : deux battants, et le marchepied derrière.
  box(c, 456, -590, 176, 500, '#2a2650', 12); const inn = svg('g', { 'clip-path': clip([['rect', { x: 456, y: -590, width: 176, height: 500 }]]).url }, c); for (let k = 0; k < 3; k++) box(inn, 456, -180 + k * 32, 176, 30, ['#6a62a0', '#544c88', '#3f3870'][k]); const enf = makePerson(inn, { ...NINA, rim: '#fff' })
  const bat = [0, 1].map((k) => { const q = svg('g', {}, c); box(q, 0, -590, 88, 500, '#ffd65a', 8, { stroke: '#3a3560', 'stroke-width': 8 }); box(q, 14, -570, 60, 330, '#9fdcff', 10); svg('path', { d: 'M 26 -570 H 46 L 24 -240 H 14 V -400 Z', fill: '#fff', opacity: 0.35 }, q); return { q, k } })
  // La cabine de Gaëlle.
  const cb = clip([['path', { d: 'M 660 -580 H 790 Q 806 -580 812 -560 L 846 -350 H 660 Z' }]]); const q = svg('g', { 'clip-path': cb.url }, c); box(q, 650, -590, 220, 250, lg([[0, '#8fd4ff'], [1, '#4a86d8']])); const ga = makePerson(q, { ...GAELLE, rim: '#fff' }); svg('path', { d: 'M 806 -400 L 850 -340', stroke: '#22264e', 'stroke-width': 16 }, q)
  svg('path', { d: 'M 660 -580 H 790 Q 806 -580 812 -560 L 846 -350 H 660 Z', fill: 'none', stroke: '#3a3560', 'stroke-width': 10 }, c)
  txt(c, 'CAR SCOLAIRE', { x: -200, y: -168, 'font-size': 88, fill: '#3a3560' })
  box(c, 866, -240, 32, 46, '#fffbd0', 10); const fr = box(c, -872, -240, 24, 60, '#ff2f45', 8)
  const R = [-560, 330].map((x) => { svg('path', { d: `M ${x - 116} -64 A 116 116 0 0 1 ${x + 116} -64 Z`, fill: '#2a2650' }, c); const w = G(g, x, -84); svg('circle', { r: 84, fill: '#17122c' }, w); const y = svg('g', {}, w); svg('circle', { r: 48, fill: '#dfe4f6' }, y); for (let k = 0; k < 5; k++) box(y, -6, -42, 12, 34, '#8a90b8', 3, { transform: `rotate(${k * 72})` }); return y })
  return { g, update(t, { x = 0, y = 0, s = 1, porte = 0, v = 0, nina = {}, gaelle = {}, marche = false }) {
    tr(g, x, y, s); c.setAttribute('transform', `translate(0 ${(3 * v * Math.sin(t * 34)).toFixed(1)}) rotate(${(-0.8 * v).toFixed(2)})`)
    R.forEach((w) => w.setAttribute('transform', `rotate(${(x * 0.68).toFixed(1)})`)); op(fr, v ? 0.5 : 1)
    bat.forEach(({ q: b, k }) => b.setAttribute('transform', `translate(${(456 + k * 88 + (k ? 1 : -1) * 70 * porte).toFixed(1)} 0)`))
    T.forEach(([e, tx, k]) => e.update(t, k === 5 ? { x: tx, y: -374, scale: marche ? 0.001 : 0.62, brows: 'worried', mouth: 0.05, look: [0.8, 0.2], seed: k, ...nina } : { x: tx, y: -372, scale: 0.6, brows: 'neutral', look: [Math.sin(t + k), 0], seed: k }))
    enf.update(t, { x: 544, y: -270, scale: marche ? 0.66 : 0.001, brows: 'worried', look: [0.6, 0.2], mouth: 0.05, seed: 2, ...nina })
    ga.update(t, { x: 742, y: -376, scale: 0.6, brows: 'determined', look: [0.8, 0], turn: 0.3, seed: 1, ...gaelle })
  } }
}

/** La rue. Le trottoir du père est devant nous ; l'hôpital est à x = 7000. */
export function rue(p) {
  const fond = svg('g', {}, p); ciel(fond)
  glow(fond, 860, 520, 520, '#fff6c0', 0.9); const nu = [0, 1, 2, 3].map((i) => nuage(fond, 0, 0, 1))
  const g = svg('g', {}, p)
  const r = rng(9)
  svg('path', { d: 'M -5000 0 V -300 Q -3500 -520 -2000 -320 T 1000 -360 T 4000 -300 T 7000 -380 T 10000 -300 V 0 Z', fill: '#8fd8a8' }, g)
  for (let k = 0; k < 30; k++) { const x = -4600 + k * 440; if (Math.abs(x - 7000) < 1000) continue; if (k % 3) maisonnette(g, x, -120, 250 + r() * 60, 260 + r() * 130, ['#ffb08a', '#ffe08a', '#a8dcf4', '#f4b0d0', '#c8b8ff'][k % 5], ['#e5604a', '#c8506a', '#7a5ac8'][k % 3]); else arbre(g, x + 100, -110, 1.6) }
  const ho = G(g, 7000, -110); vol(ho, 'M -760 0 V -900 H 760 V 0 Z', '#ffffff', { sh: 0.22 }); box(ho, -800, -960, 1600, 80, '#e5344e', 14); for (let j = 0; j < 3; j++) for (let k = 0; k < 6; k++) if (j || k < 1 || k > 4) box(ho, -680 + k * 240, -480 + (j - 1) * 220 + 60, 150, 130, '#8fd0ff', 10); box(ho, -300, -860, 600, 190, '#2456d8', 24, { stroke: '#fff', 'stroke-width': 12 }); txt(ho, 'HÔPITAL', { y: -724, 'font-size': 128, fill: '#fff' }); box(ho, -200, -300, 400, 300, '#5a86d0', 14); txt(ho, 'URGENCES', { y: -320, 'font-size': 72, fill: '#e5344e' })
  box(g, -6000, -130, 17000, 60, '#d8d4e8'); box(g, -6000, -78, 17000, 340, lg([[0, '#6a6494'], [1, '#4a4478']]))
  let D = ''; for (let x = -5900; x < 11000; x += 260) D += `M ${x} 160 h 140 `
  svg('path', { d: D, stroke: '#ffe9a0', 'stroke-width': 13 }, g)
  const bus = car(g)
  box(g, -6000, 250, 17000, 36, '#fff'); box(g, -6000, 280, 17000, 3000, lg([[0, '#e6dcf0'], [0.08, '#cfc2e2'], [0.3, '#8a7ab4'], [1, '#4a3f80']]))
  let J = ''; for (let x = -5900; x < 11000; x += 240) J += `M ${x} 286 l -90 300 `
  svg('path', { d: J, stroke: '#b4a6d0', 'stroke-width': 7 }, g)
  // L'abri et son panneau.
  const ar = G(g, 1080, 330); box(ar, -10, -640, 20, 640, '#4a4f80', 6); svg('circle', { cy: -680, r: 92, fill: '#2456d8', stroke: '#fff', 'stroke-width': 12 }, ar); txt(ar, 'ARRÊT', { y: -662, 'font-size': 52, fill: '#fff' })
  const pe = pied(g, PERE, { pantalon: '#3a4a7a' })
  const po = Array.from({ length: 10 }, (_, i) => ({ e: svg('circle', { fill: '#fff' }, g), i }))
  return { g, update(t, { c, sh, bus: b, pere = null, cy }) {
    cam(g, c, sh, cy)
    nu.forEach((q, i) => tr(q, ((((i * 380 + t * 14 - c.cx * c.z * 0.05) % 1700) + 1700) % 1700) - 300, 420 + (i % 2) * 190 + (i % 3) * 40, 1 + (i % 2) * 0.3))
    bus.update(t, b)
    pe.g.setAttribute('display', pere ? 'inline' : 'none'); if (pere) pe.update(t, pere)
    po.forEach(({ e, i }) => { const u = (t * 1.7 + i / 10) % 1; op(e, b.v ? 0.6 * (1 - u) : 0); e.setAttribute('cx', (b.x - 900 - 240 * u).toFixed(1)); e.setAttribute('cy', (-60 - 90 * u + (i % 3) * 16).toFixed(1)); e.setAttribute('r', (18 + 60 * u).toFixed(1)) })
  } }
}

/** Dans le car. coups : les instants où Nina appuie ; code : [un coup, trois coups] en 0…1. */
export function interieur(p) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, '#ffd24a')
  const w = svg('g', { 'clip-path': clip([['rect', { x: -60, y: 430, width: 560, height: 560, rx: 40 }], ['rect', { x: 560, y: 430, width: 640, height: 560, rx: 40 }]]).url }, g)
  box(w, -100, 400, 1400, 620, lg([[0, '#6ac0ff'], [0.7, '#ffe6bc']])); svg('path', { d: 'M -100 1000 V 860 Q 300 780 600 850 T 1300 830 V 1000 Z', fill: '#8fd8a8' }, w)
  const dec = svg('g', {}, w); for (let k = 0; k < 10; k++) (k % 2 ? maisonnette(dec, k * 320, 960, 200, 210, ['#ffb08a', '#a8dcf4', '#f4b0d0'][k % 3], '#e5604a') : arbre(dec, k * 320 + 90, 960, 0.9))
  for (const [x, W2] of [[-60, 560], [560, 640]]) { svg('rect', { x, y: 430, width: W2, height: 560, rx: 40, fill: 'none', stroke: '#3a3560', 'stroke-width': 20 }, g); svg('path', { d: `M ${x + 90} 440 H ${x + 190} L ${x + 40} 980 H ${x + 10} V 760 Z`, fill: '#fff', opacity: 0.2 }, g) }
  box(g, -400, 1040, 1900, 26, '#e5502e'); box(g, -400, 330, 1900, 60, '#e8a81a')
  // Le rétroviseur : les yeux de Gaëlle.
  const mi = G(g, 806, 478); box(mi, -8, -120, 16, 60, '#3a3560'); const mc = clip([['rect', { x: -196, y: -104, width: 392, height: 224, rx: 60 }]]); const mg = svg('g', { 'clip-path': mc.url }, mi); box(mg, -210, -120, 420, 250, lg([[0, '#8a9af0'], [1, '#4a4aa8']])); const ga = makePerson(mg, { ...GAELLE, rim: '#fff' }); svg('rect', { x: -196, y: -104, width: 392, height: 224, rx: 60, fill: 'none', stroke: '#2a2650', 'stroke-width': 20 }, mi)
  // Les sièges.
  for (const x of [-120, 760]) { vol(g, `M ${x} 1700 V 1160 Q ${x} 1080 ${x + 80} 1080 H ${x + 360} Q ${x + 440} 1080 ${x + 440} 1160 V 1700 Z`, '#3f6ad8', { sh: 0.35 }); box(g, x + 40, 1120, 360, 60, '#6a94ff', 24) }
  // La barre et le bouton.
  box(g, 222, 300, 40, 1800, lg([[0, '#fff'], [0.5, '#ffe27a'], [1, '#d8941a']], [0, 0, 1, 0]))
  const bo = G(g, 242, 900); box(bo, -92, -130, 184, 260, '#2a2650', 34, { stroke: '#fff', 'stroke-width': 10 }); txt(bo, 'STOP', { y: 104, 'font-size': 50, fill: '#fff' })
  const hb = glow(bo, 0, -26, 330, '#ff3a4a', 1); const bt = svg('g', {}, bo); svg('circle', { cy: -18, r: 66, fill: '#a8142e' }, bt); const bc = svg('g', {}, bt); svg('circle', { cy: -28, r: 62, fill: '#ff3a4a' }, bc); svg('ellipse', { cx: -18, cy: -52, rx: 22, ry: 12, fill: '#fff', opacity: 0.6 }, bc)
  const on = Array.from({ length: 3 }, () => svg('circle', { cx: 242, cy: 876, fill: 'none', stroke: '#ff3a4a', 'stroke-width': 14 }, g))
  const ni = makePerson(g, { ...NINA, rim: '#fff' })
  // Le bras de Nina, jusqu'au bouton.
  const bra = svg('path', { fill: 'none', stroke: shade(NINA.robe, -0.12), 'stroke-width': 74, 'stroke-linecap': 'round' }, g); const ma = svg('g', {}, g); svg('circle', { r: 46, fill: NINA.skin }, ma); svg('path', { d: 'M -20 -10 L -84 -26', stroke: NINA.skin, 'stroke-width': 30, 'stroke-linecap': 'round' }, ma)
  const cpt = Array.from({ length: 3 }, (_, k) => { const q = G(g, 90 + k * 150, 660); const i = svg('g', {}, q); svg('circle', { r: 62, fill: '#e5344e', stroke: '#fff', 'stroke-width': 10 }, i); txt(i, String(k + 1), { y: 27, 'font-size': 76, fill: '#fff' }); return i })
  const bul = [['1 COUP', 'JE DESCENDS', '#1f9a6a'], ['3 COUPS', 'J’AI PEUR', '#e5344e']].map(([a, b, c], k) => { const q = G(g, 540, 620 + k * 330); const i = svg('g', {}, q); soft(i, 8, 20, 480, 160, 0.5); box(i, -440, -134, 880, 268, '#fff', 48); box(i, -440, -134, 370, 268, c, 48); txt(i, a, { x: -255, y: 26, 'font-size': 78, fill: '#fff' }); txt(i, b, { x: 185, y: 24, 'font-size': 70, fill: '#22306e' }); return i })
  return { g, update(t, { c = { cx: 540, cy: 960, z: 1 }, sh, coups = [], v = 0, code = [0, 0], nina = {}, gaelle = {} }) {
    cam(g, c, sh); dec.setAttribute('transform', `translate(${(-((t * 900 * v) % 640) - 120).toFixed(1)} 0)`)
    const last = coups.filter((x) => t >= x - 0.08).at(-1); const u = last === undefined ? 9 : t - last; const app = Math.max(0, 1 - Math.abs(u) / 0.1)
    bc.setAttribute('transform', `translate(0 ${(16 * app).toFixed(1)})`); op(hb, u < 9 ? 0.25 + 0.75 * Math.exp(-u * 4) : 0)
    on.forEach((e, k) => { const q = clamp((u - k * 0.08) / 0.5); e.setAttribute('r', (70 + 300 * q).toFixed(1)); op(e, u < 1 && u > 0 ? 0.9 * (1 - q) : 0) })
    const cache = code[0] > 0
    cpt.forEach((e, k) => e.setAttribute('transform', `scale(${(!cache && coups[k] !== undefined ? pop(t, coups[k]) : 0.001).toFixed(3)})`))
    const d = coups.length && !cache ? clamp((t - coups[0] + 0.35) / 0.25) : 0
    const hx = lerp(560, 350, ease.out3(d)) - 40 * app; const hy = lerp(1380, 872, ease.out3(d))
    bra.setAttribute('d', `M 560 1400 Q ${lerp(500, 380, d).toFixed(0)} 1290 ${hx.toFixed(1)} ${hy.toFixed(1)}`); ma.setAttribute('transform', `translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${lerp(-60, 0, d).toFixed(1)})`)
    ni.update(t, { x: 680, y: 1230, scale: 1.42, brows: 'worried', look: [-0.5, 0], turn: -0.2, tilt: 2 * Math.sin(t * 2), mouth: 0.05, seed: 0.4, ...nina })
    ga.update(t, { x: 0, y: 96, scale: 0.72, brows: 'surprised', look: [-0.4, 0.3], mouth: 0, seed: 1.4, ...gaelle })
    bul.forEach((e, k) => e.setAttribute('transform', `scale(${(code[k] > 0 ? ease.back(1.8)(clamp(code[k])) : 0.001).toFixed(3)}) rotate(${k ? 1.5 : -1.5})`))
  } }
}

/** La maison, de face. cadre : vue depuis la porte du car ; rec : la caméra du car. */
export function facade(p) {
  const g = svg('g', {}, p)
  const f0 = svg('g', {}, g); ciel(f0, '#6a7af0', '#ffb8a0', '#ffe0a8'); nuage(f0, 200, 420, 0.9); nuage(f0, 860, 520, 0.7)
  svg('path', { d: 'M -600 1330 V 1060 Q -100 960 400 1040 T 1700 1000 V 1330 Z', fill: '#5ac090' }, g); arbre(g, -40, 1330, 1.7); arbre(g, 1130, 1330, 1.5)
  vol(g, 'M 90 1330 V 640 H 990 V 1330 Z', '#fff0d0', { sh: 0.22, hi: 0.2 }); vol(g, 'M 20 664 L 540 350 L 1060 664 Z', '#e5604a', { hi: 0.25 }); box(g, 760, 370, 84, 200, '#c8806a', 8)
  const fu = Array.from({ length: 5 }, (_, i) => ({ e: svg('circle', { fill: '#fff' }, g), i }))
  box(g, 190, 900, 230, 430, '#3f7a9a', 18, { stroke: '#fff', 'stroke-width': 14 }); svg('circle', { cx: 384, cy: 1120, r: 13, fill: '#ffd23a' }, g)
  // La fenêtre de Malo.
  const wc = clip([['rect', { x: 590, y: 800, width: 310, height: 290, rx: 14 }]]); const w = svg('g', { 'clip-path': wc.url }, g)
  box(w, 590, 800, 310, 290, lg([[0, '#ffd98a'], [1, '#ff9a5a']])); glow(w, 745, 900, 220, '#fff2b0', 0.8); const ma = makePerson(w, { ...MALO, rim: '#fff' }); const buee = svg('ellipse', { cx: 745, cy: 1030, rx: 90, ry: 50, fill: '#fff' }, w)
  svg('path', { d: 'M 640 800 H 700 L 610 1090 H 590 V 960 Z', fill: '#fff', opacity: 0.3 }, w); svg('rect', { x: 590, y: 800, width: 310, height: 290, rx: 14, fill: 'none', stroke: '#fff', 'stroke-width': 18 }, g); box(g, 566, 1088, 358, 28, '#fff', 8)
  const zz = svg('circle', { cx: 745, cy: 945, r: 196, fill: 'none', stroke: '#ff2f45', 'stroke-width': 16 }, g)
  box(g, -600, 1330, 2300, 1400, lg([[0, '#8fd8a8'], [0.1, '#6ac090'], [0.12, '#d8cee8'], [1, '#6a5a98']])); svg('path', { d: 'M 200 1330 H 410 L 470 1480 H 120 Z', fill: '#e8dcf0' }, g)
  const pe = pied(g, PERE, { pantalon: '#3a4a7a' }); const men = box(g, 0, 0, 74, 22, '#c8d0ee', 11, { stroke: '#4a5080', 'stroke-width': 6 })
  const P2 = [0, 1].map(() => pied(g, POLICE, { police: true, pantalon: '#1c2c66' }))
  const gy = [glow(g, 40, 1000, 900, '#3a6aff', 1), glow(g, 1040, 1000, 900, '#ff3a5a', 1)]
  const K = svg('g', {}, p); svg('path', { 'fill-rule': 'evenodd', d: 'M -200 -200 H 1280 V 2120 H -200 Z M 120 400 Q 60 400 60 460 V 1660 Q 60 1720 120 1720 H 960 Q 1020 1720 1020 1660 V 460 Q 1020 400 960 400 Z', fill: '#2a2650' }, K); svg('rect', { x: 60, y: 400, width: 960, height: 1320, rx: 60, fill: 'none', stroke: '#ffc21f', 'stroke-width': 22 }, K); svg('path', { d: 'M 200 410 H 380 L 80 1500 V 900 Z', fill: '#fff', opacity: 0.12 }, K)
  return { g, update(t, { c = { cx: 540, cy: 960, z: 1 }, sh, pere = null, malo = {}, cible = 0, police = 0, menottes = false, cadre = false, vide = false }) {
    cam(g, c, sh); op(K, cadre ? 1 : 0)
    ma.update(t, { x: 745, y: 1064, scale: 0.86, tilt: 13, dort: true, brows: 'neutral', breathe: 0.15, nod: 0.6, seed: 0.3, ...malo, ...(vide ? { scale: 0.001 } : {}) }); op(buee, vide ? 0 : 0.35 + 0.1 * Math.sin(t * 1.2))
    fu.forEach(({ e, i }) => { const u = (t * 0.35 + i / 5) % 1; e.setAttribute('cx', (802 + 90 * u).toFixed(1)); e.setAttribute('cy', (360 - 210 * u).toFixed(1)); e.setAttribute('r', (18 + 44 * u).toFixed(1)); op(e, 0.6 * (1 - u)) })
    op(zz, cible > 0 ? 1 : 0); zz.setAttribute('r', (lerp(420, 196, ease.out3(clamp(cible))) + 6 * Math.sin(t * 8)).toFixed(1))
    pe.g.setAttribute('display', pere ? 'inline' : 'none'); if (pere) pe.update(t, pere)
    op(men, menottes ? 1 : 0); if (menottes) { men.setAttribute('x', (pere.x - 37).toFixed(1)); men.setAttribute('y', (pere.y - 238 * pere.s).toFixed(1)) }
    P2.forEach((e, k) => { e.g.setAttribute('display', police > 0 ? 'inline' : 'none'); if (police > 0) e.update(t, { x: 540 + (k ? 1 : -1) * lerp(900, 250, ease.out3(clamp(police))), y: 1560, s: 0.98, course: police < 0.9 ? 1 : 0, face: k ? -1 : 1, bras: [[-90, -210], [130, -290]], tete: { brows: 'determined', look: [0.7, 0], seed: k } }) })
    gy.forEach((e, k) => op(e, police > 0 && Math.sin(t * 13 + k * Math.PI) > 0 ? 0.55 : 0))
  } }
}

/** La maison en coupe : la chambre en haut, la chaudière derrière le mur. */
export function maison(p) {
  const g = svg('g', {}, p)
  const f0 = svg('g', {}, g); ciel(f0, '#1c2a80', '#4a4ab8', '#8a6ac8'); for (let k = 0; k < 40; k++) svg('circle', { cx: (k * 173) % 1300 - 100, cy: 300 + (k * 97) % 640, r: 2 + (k % 3), fill: '#fff', opacity: 0.7 }, f0)
  box(g, -600, 1500, 2300, 1300, lg([[0, '#3f8a6a'], [0.1, '#6a4a88'], [1, '#2c2456']]))
  vol(g, 'M -40 640 L 540 330 L 1120 640 Z', '#e5604a', { hi: 0.25 }); box(g, 30, 630, 1020, 880, '#fff4e4', 10)
  // La chambre.
  const ch = svg('g', { 'clip-path': clip([['rect', { x: 60, y: 660, width: 580, height: 400 }]]).url }, g); box(ch, 60, 660, 580, 400, lg([[0, '#6a7af0'], [1, '#a88af0']])); for (let k = 0; k < 8; k++) svg('circle', { cx: 100 + k * 74, cy: 700 + (k % 2) * 34, r: 9, fill: '#ffe27a' }, ch)
  const li = [[NINA, 210, '#ff94b4'], [MALO, 490, '#ffd23a']].map(([o, x, c]) => { box(ch, x - 124, 850, 248, 180, '#c8885a', 22); box(ch, x - 100, 880, 200, 90, '#fff', 34); const e = makePerson(ch, { ...o, rim: '#fff' }); box(ch, x - 124, 968, 248, 100, c, 20); return { e, x } })
  // Le local de la chaudière.
  box(g, 672, 660, 350, 400, lg([[0, '#b8a8d0'], [1, '#7a6aa0']])); box(g, 640, 630, 32, 430, '#e8dcc8')
  const cha = G(g, 850, 860); box(cha, 40, -230, 44, 100, '#8a90b8'); const cz = svg('g', {}, cha); box(cz, -110, -150, 220, 300, '#fff', 26, { stroke: '#8a90b8', 'stroke-width': 10 }); box(cz, -70, -110, 140, 60, '#22306e', 14); txt(cz, 'CHAUDIÈRE', { y: -66, 'font-size': 23, fill: '#7ae0a0' }); svg('circle', { cy: 50, r: 46, fill: '#22264e' }, cz); const fl = svg('path', { d: 'M -26 78 Q -34 40 0 12 Q 34 40 26 78 Z', fill: '#ff9a2e' }, cz)
  const fis = svg('path', { d: 'M 92 -190 L 66 -176 L 84 -160 L 58 -146', stroke: '#e5344e', 'stroke-width': 9, fill: 'none' }, cha)
  // Le salon.
  box(g, 30, 1060, 1020, 28, '#d8c0a8'); box(g, 60, 1088, 960, 412, lg([[0, '#ffd0a0'], [1, '#f0a08a']])); box(g, 90, 1180, 170, 320, '#3f7a9a', 14); box(g, 640, 1330, 330, 170, '#5a7ae0', 40); box(g, 660, 1260, 290, 120, '#7a9aff', 40)
  const gaz = Array.from({ length: 34 }, (_, i) => ({ e: svg('circle', { fill: '#b6f04a', style: 'mix-blend-mode:hard-light' }, g), i }))
  const nap = box(ch, 60, 660, 580, 400, '#a8e83a', 0, { opacity: 0 })
  const po = pied(g, { ...POLICE, robe: '#2a3560', skin: '#eebf98' }, { casque: true, pantalon: '#2a3560' })
  const de = svg('g', {}, g); box(de, -46, -64, 92, 128, '#ffc21f', 18, { stroke: '#2a2650', 'stroke-width': 9 }); box(de, -30, -46, 60, 46, '#2a1020', 8); const dn = txt(de, '0', { y: -10, 'font-size': 38, fill: '#ff5a5a' }); const dl = svg('circle', { cy: 34, r: 15, fill: '#ff2f45' }, de)
  const on = Array.from({ length: 4 }, () => svg('circle', { fill: 'none', stroke: '#ff2f45', 'stroke-width': 12 }, g))
  const al = box(g, -600, -400, 2300, 3200, '#ff2f45', 0, { opacity: 0, style: 'mix-blend-mode:soft-light' })
  return { g, update(t, { c = { cx: 540, cy: 960, z: 1 }, sh, gaz: q = 0, pompier = null, alarme = 0, lits = true }) {
    cam(g, c, sh)
    li.forEach(({ e, x }, k) => e.update(t, { x, y: 966, scale: lits ? 0.62 : 0.001, dort: true, tilt: k ? 8 : -8, breathe: 0.5, brows: 'neutral', seed: k }))
    fl.setAttribute('transform', `translate(0 ${(3 * Math.sin(t * 20)).toFixed(1)}) scale(1 ${(1 + 0.12 * Math.sin(t * 17)).toFixed(3)})`); cz.setAttribute('transform', `translate(${(q * 2.5 * Math.sin(t * 60)).toFixed(1)} 0)`); op(fis, q)
    gaz.forEach(({ e, i }) => { const u = (t * 0.22 + i / 34) % 1; const X = lerp(918, 110, u); e.setAttribute('cx', X.toFixed(1)); e.setAttribute('cy', (lerp(690, 700 + (i * 53) % 300, Math.min(1, u * 1.7)) + 22 * Math.sin(t * 1.6 + i)).toFixed(1)); e.setAttribute('r', (20 + 64 * Math.sin(Math.PI * Math.min(1, u + 0.12))).toFixed(1)); op(e, q * 0.42 * Math.sin(Math.PI * u)) }); op(nap, 0.28 * q)
    po.g.setAttribute('display', pompier ? 'inline' : 'none'); op(de, pompier ? 1 : 0)
    if (pompier) { po.update(t, { y: 1500, s: 0.68, bras: [[-80, -220], [128, -300]], tete: { brows: alarme ? 'surprised' : 'neutral', look: [0.7, 0.2], turn: 0.3, seed: 1 }, ...pompier }); const X = pompier.x + 94; const Y = (pompier.y ?? 1500) - 214; tr(de, X, Y, 0.8, 3 * Math.sin(t * 30) * alarme); dn.textContent = alarme ? String(Math.min(999, Math.round(lerp(0, 999, clamp(alarme))))) : '0'; op(dl, alarme && Math.sin(t * 26) < 0 ? 0.2 : 1); on.forEach((e, k) => { const u = (t * 1.8 + k / 4) % 1; e.setAttribute('cx', X); e.setAttribute('cy', Y); e.setAttribute('r', (40 + 260 * u).toFixed(1)); op(e, alarme ? 0.9 * (1 - u) : 0) }) } else on.forEach((e) => op(e, 0))
    op(al, alarme ? 0.35 * (0.5 + 0.5 * Math.sin(t * 13)) : 0)
  } }
}

/** Le carnet, posé sur le siège du car. lignes : [instant, jour, texte]. */
export function carnet(p, L, { total = 11 } = {}) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, lg([[0, '#3f6ad8'], [1, '#22308c']])); for (let k = 0; k < 10; k++) svg('path', { d: `M -300 ${k * 230} Q 540 ${k * 230 - 70} 1400 ${k * 230}`, stroke: '#7a9aff', 'stroke-width': 10, fill: 'none', opacity: 0.35 }, g)
  glow(g, 540, 900, 900, '#ffe6a8', 0.6)
  const q = G(g, 540, 930); const k0 = svg('g', {}, q); soft(k0, 30, 50, 560, 760, 0.7)
  box(k0, -440, -560, 880, 1130, '#e5502e', 36); box(k0, -400, -530, 820, 1070, lg([[0, '#fffdf4'], [1, '#f0e6d0']]), 14); for (let y = -390; y < 520; y += 82) box(k0, -400, y, 820, 4, '#9fc0e8'); box(k0, -290, -530, 5, 1070, '#ff9aa8'); for (let y = -490; y < 540; y += 82) svg('circle', { cx: -356, cy: y, r: 13, fill: '#c8b8a0' }, k0)
  txt(k0, 'NINA', { x: 60, y: -420, 'font-size': 90, fill: '#22306e' })
  const rows = L.map(([a, j, s], k) => { const y = -240 + k * 164; const cl = svg('rect', { x: -280, y: y - 100, width: 0, height: 150 }); const cp = clip([['rect', { x: -280, y: y - 100, width: 0, height: 150 }]]); void cl; const r = svg('g', { 'clip-path': cp.url }, k0); txt(r, j, { x: -270, y: y - 40, 'font-size': 44, fill: '#e5344e', 'text-anchor': 'start' }); txt(r, s, { x: -270, y: y + 32, 'font-size': 66, fill: '#22306e', 'text-anchor': 'start', 'font-style': 'italic' }); return { a, el: cp.els[0] } })
  const pet = Array.from({ length: total }, (_, i) => box(k0, -270 + i * 58, 350, 40, 90, '#e5344e', 8))
  const stylo = svg('g', {}, k0); vol(stylo, 'M 0 0 L 40 -60 L 260 -300 L 300 -262 L 76 -26 Z', '#2456d8', { hi: 0.4 }); svg('path', { d: 'M 0 0 L 40 -60 L 76 -26 Z', fill: '#ffe0b0' }, stylo)
  return { g, update(t, { c = { cx: 540, cy: 960, z: 1 }, sh, t0 = 0, compte = 1e9 }) {
    cam(g, c, sh); const e0 = ease.out3(clamp((t - t0) / 0.4)); k0.setAttribute('transform', `translate(0 ${(1500 * (1 - e0)).toFixed(1)}) rotate(${(lerp(9, -2.5, e0) + 0.4 * Math.sin(t)).toFixed(2)})`)
    let px = 420; let py = 420
    rows.forEach(({ a, el }, k) => { const u = clamp((t - a) / 0.65); el.setAttribute('width', (680 * u).toFixed(1)); if (u > 0 && u < 1) { px = -270 + 640 * u; py = -210 + k * 164 + 14 * Math.sin(t * 40) } })
    tr(stylo, px, py); pet.forEach((e, i) => { const u = clamp((t - compte - i * 0.05) / 0.12); op(e, u); e.setAttribute('y', (350 - 40 * (1 - u)).toFixed(1)) })
  } }
}

/** La chambre d'hôpital de Nina. */
export function hopital(p) {
  const g = svg('g', {}, p)
  box(g, -400, -400, 1900, 2800, lg([[0, '#8fd8f0'], [0.55, '#dff6ff'], [0.56, '#a8c8e8'], [1, '#6a8ac8']])); box(g, 90, 420, 400, 440, '#fff', 20); box(g, 112, 442, 356, 396, lg([[0, '#6ab0ff'], [1, '#ffe0b8']]), 10); box(g, 282, 442, 14, 396, '#fff')
  const mo = G(g, 800, 640); box(mo, -190, -150, 380, 270, '#22306e', 30, { stroke: '#fff', 'stroke-width': 12 }); const tr0 = svg('path', { fill: 'none', stroke: '#6af0a0', 'stroke-width': 11, 'stroke-linejoin': 'round' }, mo)
  const me = makePerson(g, { ...MEDECIN, rim: '#fff' })
  box(g, 100, 1130, 900, 90, '#fff', 40); box(g, 60, 1000, 46, 640, '#c8d4ee', 20); box(g, 990, 1100, 40, 540, '#c8d4ee', 20); box(g, 150, 1010, 420, 190, '#fff', 80); const ni = makePerson(g, { ...NINA, robe: '#bfe6ff', rim: '#fff' }); box(g, 100, 1240, 900, 330, lg([[0, '#6ac0ff'], [1, '#3f7ad8']]), 50); box(g, 100, 1240, 900, 70, '#fff', 34)
  const st = G(g, 540, 1240); const s2 = svg('g', {}, st); box(s2, -420, -90, 840, 180, '#e5344e', 34, { stroke: '#fff', 'stroke-width': 13 }); txt(s2, 'EMPOISONNÉE', { y: 38, 'font-size': 108, fill: '#fff' })
  return { g, update(t, { c = { cx: 540, cy: 960, z: 1 }, sh, tampon = 1e9 }) {
    cam(g, c, sh); let d = ''; for (let x = -160; x <= 160; x += 8) { const u = (((x + 160) / 320 - t * 0.7) % 1 + 1) % 1; d += `${d ? 'L' : 'M'} ${x} ${(-14 - (u > 0.45 && u < 0.5 ? 90 : u >= 0.5 && u < 0.55 ? -60 : 0)).toFixed(0)} ` } tr0.setAttribute('d', d)
    me.update(t, { x: 790, y: 1060, scale: 0.98, brows: 'worried', look: [-0.7, 0.5], turn: -0.3, mouth: 0.3 * Math.abs(Math.sin(t * 8)), seed: 0.9 }); ni.update(t, { x: 360, y: 1210, scale: 1.05, dort: t < tampon - 1, brows: 'worried', look: [0.5, -0.2], tilt: -9, seed: 0.2 })
    const u = clamp((t - tampon + 0.05) / 0.2); op(s2, u > 0 ? 1 : 0); s2.setAttribute('transform', `rotate(-5) scale(${lerp(2.4, 1, ease.out3(u)).toFixed(3)})`)
  } }
}

// ============================================ les plans du duel (fenêtre 1120 × 720)

/**
 * Un plan : un fond, des personnages, des étiquettes, un décor animé.
 *   gens     [[qui, pose | (t, k) => pose], …]
 *   plaques  [[x, y, texte, corps, couleur, angle, cle], …] — cle : l'instant dans `k`
 *   extra    (g) => (t, k) => …   dessiné derrière ; `avant` : devant
 */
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
const sol = (g, y = 230) => { box(g, -720, y, 1440, 300, '#5a5488'); box(g, -720, y - 10, 1440, 12, '#fff') }
const bandage = (g, x, y, s = 1) => { const q = G(g, x, y - 74 * s, s); svg('path', { d: 'M -150 -34 L 150 -146 L 156 -122 L -148 -8 Z', fill: '#2a2438' }, q); svg('path', { d: 'M -78 -70 Q -40 -92 6 -76 Q 10 -8 -34 0 Q -80 -6 -78 -70 Z', fill: '#2a2438' }, q); return q }

export const PLANS = {
  // — partie 1
  jamais: plan({ fond: ['#8a6ae0', '#3a2a88'], extra: (g) => { const N = Array.from({ length: 60 }, (_, i) => { const q = G(g, -484 + (i % 12) * 88, -270 + Math.floor(i / 12) * 100); const c = box(q, -36, -40, 72, 80, i === 59 ? R : '#fff', 14); const s = txt(q, i === 59 ? '3' : '1', { y: 21, 'font-size': 56, fill: i === 59 ? '#fff' : '#8a8ab8' }); void c; void s; return q }); return (t, k) => N.forEach((q, i) => { const a = i === 59 ? k.b : k.a + i * 0.014; const u = pop(t, a); q.setAttribute('transform', `translate(${-484 + (i % 12) * 88} ${-270 + Math.floor(i / 12) * 100}) scale(${(u * (i === 59 ? 1.5 + 0.12 * Math.sin(t * 10) : 1)).toFixed(3)})`) }) }, plaques: [[-90, 222, '2 ANS : TOUJOURS 1 COUP', 50, B, -2, 'a2']] }),
  bouton: plan({ fond: ['#ffd24a', '#f0941a'], extra: (g) => { const h = glow(g, -220, 0, 420, '#ff3a4a', 1); box(g, -400, -230, 360, 460, '#2a2650', 50, { stroke: '#fff', 'stroke-width': 14 }); txt(g, 'STOP', { x: -220, y: 190, 'font-size': 84, fill: '#fff' }); svg('circle', { cx: -220, cy: -30, r: 130, fill: '#a8142e' }, g); const b = svg('g', {}, g); svg('circle', { cx: -220, cy: -50, r: 122, fill: '#ff3a4a' }, b); svg('ellipse', { cx: -260, cy: -100, rx: 40, ry: 22, fill: '#fff', opacity: 0.6 }, b); return (t) => { const u = Math.max(0, Math.sin(t * 7)); tr(b, 0, 22 * u); op(h, u) } }, gens: [[NINA, { x: 270, y: 130, scale: 1.1, brows: 'worried', look: [-0.8, 0], turn: -0.2 }]], plaques: [[250, 222, 'UN CAPRICE ?', 74, R, -3, 'b']] }),
  blanche: plan({ fond: ['#dff6ff', '#8ab8e8'], extra: (g) => { box(g, -540, -330, 420, 560, '#fff', 20); box(g, -500, -210, 340, 340, R, 40); box(g, -372, -170, 84, 222, '#fff', 10); box(g, -460, -82, 260, 84, '#fff', 10); return () => 0 }, gens: [[{ ...NINA, skin: '#f4eee6' }, (t) => ({ x: 210, y: 140, scale: 1.12, brows: 'worried', dort: Math.sin(t * 2.4) > 0.55, tilt: 12 * Math.sin(t * 1.5), look: [0, 0.6], mouth: 0.08 })]], plaques: [[240, 222, 'TOUTE BLANCHE', 66, B, -3, 'a'], [-330, 210, 'HÔPITAL', 88, R, 3, 'b']] }),
  ombre: plan({ fond: ['#e58a5a', '#5a2a6a'], extra: (g) => { const o = svg('g', { style: 'filter:brightness(0)' }, g); const e = makePerson(o, { ...PERE, robe: '#2a1440', skin: '#2a1440', hairColor: '#2a1440', rim: '#2a1440' }); return (t, k) => { op(o, 0.75 * clamp((t - k.b + 0.2) / 0.5)); e.update(t, { x: 230, y: 230, scale: 1.7 + 0.03 * Math.sin(t * 2), brows: 'neutral', tilt: 3 }) } }, gens: [[PERE, { x: -210, y: 120, scale: 1.05, brows: 'worried', look: [0.6, 0], turn: 0.2 }]], plaques: [[230, -20, '?', 220, R, 5, 'b'], [-200, 222, 'INQUIET ?', 72, B, -3, 'a']] }),
  vide: plan({ fond: ['#6a8af0', '#2f3f98'], extra: (g) => { vol(g, 'M -500 260 V -220 H -300 L -250 -270 H -30 V 260 Z', '#ffc63a', { hi: 0.3 }); box(g, -470, -160, 410, 400, '#fffdf4', 10); txt(g, 'CASIER', { x: -265, y: -80, 'font-size': 70, fill: '#22306e' }); txt(g, 'VIDE', { x: -265, y: 110, 'font-size': 130, fill: V }) }, gens: [[PERE, { x: 270, y: 60, scale: 0.94, brows: 'sad', look: [-0.3, 0] }]], plaques: [[260, 126, '0 PLAINTE', 70, B, -2, 'a'], [260, 222, '0 SIGNALEMENT', 58, B, 2, 'b']] }),
  peurmaison: (p) => { const g = G(p, 0, 0, 0.87); const q = svg('g', {}, g); const f = facade(q); const e = makePerson(g, { ...NINA, rim: '#fff' }); const pl = plaque(g, 170, -30, '?', 240, R, 6); return { g, update(t, k) { f.update(t, { vide: true, c: { cx: 540, cy: 960, z: 1 } }); q.setAttribute('transform', 'translate(-470 -560) scale(0.6) translate(300 60)'); e.update(t, { x: -330, y: 190, scale: 1.05, brows: 'worried', look: [0.8, -0.2], turn: 0.4, tilt: -3, mouth: 0.05 }); pl(t, k.b) } } },
  // — partie 2
  lits: (p) => { const g = G(p, 0, 0, 0.87); box(g, -720, -470, 1440, 940, lg([[0, '#5a6ae0'], [1, '#a88af0']])); svg('path', { d: 'M -540 -140 L 0 -345 L 540 -140', fill: 'none', stroke: R, 'stroke-width': 44, 'stroke-linejoin': 'round' }, g); const L2 = [[NINA, -250, '#ff94b4'], [MALO, 250, '#ffd23a']].map(([o, x, c]) => { box(g, x - 200, -20, 400, 300, '#c8885a', 34); box(g, x - 160, 20, 320, 150, '#fff', 50); const e = makePerson(g, { ...o, rim: '#fff' }); box(g, x - 200, 150, 400, 180, c, 30); return { e, x } }); const pl = plaque(g, 0, 222, 'UNE NUIT DE PLUS…', 72, R, -2); const b = [plaque(g, -250, 210, 'NINA, 7 ANS', 44, B, -2), plaque(g, 250, 210, 'MALO, 3 ANS', 44, B, 2)]; return { g, update(t, k) { L2.forEach(({ e, x }, i) => e.update(t, { x, y: 140, scale: 0.92, dort: true, tilt: i ? 7 : -7, breathe: 0.4, brows: 'worried', seed: i })); const s = t > k.b; b.forEach((f) => f(s ? 0 : t, k.a)); pl(t, k.b) } } },
  message: plan({ fond: ['#3fb8a0', '#1a5a78'], extra: (g) => { box(g, -330, -350, 660, 900, '#14182e', 60, { stroke: '#fff', 'stroke-width': 10 }); box(g, -300, -310, 600, 800, '#e8f4ee', 30); box(g, -300, -310, 600, 86, V, 30); txt(g, 'PARENTS DU CAR', { y: -250, 'font-size': 48, fill: '#fff' }); const m = svg('g', {}, g); box(m, -270, -196, 540, 236, '#fff', 34); txt(m, 'LE PÈRE DE NINA', { y: -118, 'font-size': 50, fill: '#22306e' }); txt(m, 'EMPOISONNE', { y: -48, 'font-size': 62, fill: R }); txt(m, 'SES ENFANTS', { y: 16, 'font-size': 50, fill: '#22306e' }); const vu = Array.from({ length: 5 }, (_, i) => { const q = G(g, -210 + i * 105, 130); svg('circle', { r: 44, fill: ['#ff9a5a', '#5a9aff', '#ff6fa0', '#ffc63a', '#8a6ae0'][i] }, q); txt(q, '!', { y: 24, 'font-size': 66, fill: '#fff' }); return q }); return (t, k) => { m.setAttribute('transform', `scale(${pop(t, k.a).toFixed(3)})`); vu.forEach((q, i) => tr(q, -210 + i * 105, 130, pop(t, k.b + i * 0.12))) } }, plaques: [[0, 222, 'ENVOYÉ À TOUS', 72, R, -3, 'b']] }),
  cru: plan({ fond: ['#5a7af0', '#22307a'], extra: (g) => { const e = [glow(g, -400, -100, 500, '#3a6aff', 1), glow(g, 400, -100, 500, '#ff3a5a', 1)]; return (t) => e.forEach((q, k) => op(q, Math.sin(t * 12 + k * 3.14) > 0 ? 0.9 : 0.1)) }, gens: [[POLICE, { x: -370, y: 110, scale: 0.9, brows: 'determined', look: [0.8, 0] }], [POLICE, { x: 370, y: 110, scale: 0.9, brows: 'determined', look: [-0.8, 0] }], [PERE, { x: 0, y: 130, scale: 1.05, brows: 'worried', mouth: 0.2, look: [0, 0.2] }]], avant: (g) => { for (const x of [-370, 370]) kepi(g, x, 110, 0.9) }, plaques: [[0, 222, 'ARRÊTÉ', 100, R, -3, 'b']] }),
  borgne: plan({ fond: ['#4a3a7a', '#1c1640'], extra: (g) => { const o = [-400, 0, 400].map((x) => { const q = svg('g', { style: 'filter:brightness(0)' }, g); return [q, makePerson(q, { ...POLICE, robe: '#120c2c', skin: '#120c2c', hairColor: '#120c2c', rim: '#120c2c' }), x] }); return (t, k) => o.forEach(([q, e, x], i) => { op(q, 0.85 * clamp((t - k.a - i * 0.12) / 0.2) * (1 - clamp((t - k.b) / 0.3))); e.update(t, { x, y: 180, scale: 1.35, brows: 'neutral' }) }) }, gens: [[PERE, (t, k) => ({ x: 0, y: 130, scale: lerp(0.8, 1.08, clamp((t - k.b) / 0.3)), brows: 'sad', tilt: 0, look: [0, 0.4], breathe: 0 })]], avant: (g) => { const q = bandage(g, 0, 130, 1.08); return (t, k) => op(q, clamp((t - k.b) / 0.1)) }, plaques: [[0, 222, 'IL A PERDU UN ŒIL', 66, R, -2, 'c']] }),
  fiole: plan({ fond: ['#8ad04a', '#1f6a5a'], extra: (g) => { const q = G(g, -290, 10); vol(q, 'M -50 -240 H 50 V -120 L 150 130 Q 164 210 90 210 H -90 Q -164 210 -150 130 L -50 -120 Z', '#e8fff0', { sh: 0.2 }); const l = svg('path', { d: 'M -112 40 L -146 130 Q -156 200 -90 200 H 90 Q 156 200 146 130 L 112 40 Q 0 80 -112 40 Z', fill: '#9ae02a' }, q); void l; box(q, -66, -270, 132, 44, '#8a5a3a', 10); svg('circle', { cy: 118, r: 46, fill: '#22264e' }, q); txt(q, '!', { y: 144, 'font-size': 76, fill: '#ffe27a' }); svg('path', { d: 'M -90 0 H 60 M 20 -50 L 80 0 L 20 50', stroke: '#fff', 'stroke-width': 26, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); maisonnette(g, 180, 200, 300, 300, '#fff0d0', R); return (t) => tr(q, -290, 10 + 8 * Math.sin(t * 3), 1, 5 * Math.sin(t * 4)) }, plaques: [[320, 222, 'CHEZ LUI', 84, R, -3, 'b']] }),
  paslui: plan({ fond: ['#8aa0f0', '#3a3a88'], gens: [[PERE, { x: 0, y: 110, scale: 1.12, brows: 'sad', look: [0, 0], breathe: 0, tilt: 0 }]], avant: (g) => { bandage(g, 0, 110, 1.12) }, plaques: [[0, 222, 'INNOCENT ?', 92, V, -3, 'b']] }),
  // — partie 3
  unmetre: plan({ fond: ['#ffc84a', '#e5803a'], gens: [[GAELLE, { x: -330, y: 110, scale: 0.98, brows: 'worried', look: [0.4, 0.5], turn: 0.1 }], [PERE, { x: 330, y: 110, scale: 0.98, brows: 'happy', smile: 0.5, look: [-0.8, 0], turn: -0.2 }]], extra: (g) => { svg('path', { d: 'M -130 -40 H 130 M -96 -74 L -134 -40 L -96 -6 M 96 -74 L 134 -40 L 96 -6', stroke: '#fff', 'stroke-width': 18, fill: 'none', 'stroke-linecap': 'round' }, g) }, plaques: [[0, -120, '1 MÈTRE', 70, B, -3, 'a'], [0, 222, '0 MOT', 120, R, -3, 'b']] }),
  ecole: plan({ fond: ['#6ac0f0', '#2a6ac0'], extra: (g) => { const q = G(g, -300, -20); const ph = svg('g', {}, q); box(ph, -130, -230, 260, 470, '#14182e', 44, { stroke: '#fff', 'stroke-width': 10 }); box(ph, -106, -196, 212, 400, '#eaf4ff', 20); txt(ph, 'ÉCOLE', { y: -120, 'font-size': 58, fill: '#22306e' }); const l = ['1er APPEL', '2e APPEL'].map((s, i) => { const r = G(ph, 0, -30 + i * 110); const j = svg('g', {}, r); box(j, -96, -40, 192, 80, V, 20); txt(j, s, { y: 13, 'font-size': 34, fill: '#fff' }); return j }); return (t, k) => { ph.setAttribute('transform', `rotate(${(t < k.b ? 5 * Math.sin(t * 40) : 0).toFixed(1)})`); l.forEach((j, i) => j.setAttribute('transform', `scale(${pop(t, i ? k.b : k.a).toFixed(3)})`)) } }, avant: (g) => { const b = svg('g', {}, g); svg('path', { d: 'M -60 -250 H 480 Q 520 -250 520 -210 V 130 Q 520 170 480 170 H -40 L -130 230 L -100 120 V -210 Q -100 -250 -60 -250 Z', fill: '#fff' }, b); txt(b, 'OCCUPEZ-VOUS', { x: 210, y: -120, 'font-size': 64, fill: '#22306e' }); txt(b, 'DE VOTRE', { x: 210, y: -20, 'font-size': 64, fill: '#22306e' }); txt(b, 'VOLANT', { x: 210, y: 100, 'font-size': 104, fill: R }); return (t, k) => b.setAttribute('transform', `translate(-100 150) scale(${pop(t, k.c).toFixed(3)}) translate(100 -150)`) } }),
  phrase: plan({ fond: ['#ffb08a', '#c8506a'], gens: [[GAELLE, { x: -360, y: 170, scale: 0.92, brows: 'worried', look: [0.7, 0], turn: 0.2 }], [PERE, { x: 370, y: 170, scale: 0.92, brows: 'surprised', look: [-0.7, 0], turn: -0.2 }]], avant: (g) => { const b = svg('g', {}, g); svg('path', { d: 'M -400 -320 H 400 Q 440 -320 440 -280 V -150 Q 440 -110 400 -110 H -170 L -250 -40 L -250 -110 H -400 Q -440 -110 -440 -150 V -280 Q -440 -320 -400 -320 Z', fill: '#fff', stroke: '#22306e', 'stroke-width': 10, 'stroke-dasharray': '30 18' }, b); txt(b, 'VOTRE FILLE A MAL À LA TÊTE', { y: -194, 'font-size': 50, fill: '#22306e' }); return (t, k) => b.setAttribute('transform', `translate(0 36) scale(${pop(t, k.b).toFixed(3)})`) }, plaques: [[0, 222, '1 PHRASE', 104, R, -3, 'a']] }),
  crainte: plan({ fond: ['#7a5ac8', '#24184e'], extra: (g) => { const o = svg('g', { style: 'filter:brightness(0)' }, g); const e = makePerson(o, { ...PERE, robe: '#1a1036', skin: '#1a1036', hairColor: '#1a1036', rim: '#1a1036' }); return (t) => { op(o, 0.8); e.update(t, { x: 240, y: 270, scale: 1.9 + 0.05 * Math.sin(t * 3), tilt: 4 }) } }, gens: [[GAELLE, { x: -250, y: 130, scale: 1.02, brows: 'worried', look: [0.9, -0.3], turn: 0.3, mouth: 0.1 }]], plaques: [[230, 0, 'C’ÉTAIT LUI ?', 70, R, 4, 'a'], [-200, 222, 'ELLE A PEUR', 76, B, -3, 'b']] }),
  muet: (p) => { const g = G(p, 0, 0, 0.87); const a = lg([[0, '#ffd98a'], [1, '#ff9a6a']]); const f = box(g, -720, -470, 1440, 940, a); const f2 = box(g, -720, -470, 1440, 940, lg([[0, '#8a9ac8'], [1, '#4a4a80']])); void f; const no = Array.from({ length: 8 }, (_, i) => { const q = svg('g', {}, g); svg('ellipse', { rx: 26, ry: 19, fill: ['#e5344e', '#2456d8', '#1f9a6a'][i % 3] }, q); box(q, 18, -92, 9, 94, ['#e5344e', '#2456d8', '#1f9a6a'][i % 3]); svg('path', { d: 'M 22 -92 q 40 14 34 52', stroke: ['#e5344e', '#2456d8', '#1f9a6a'][i % 3], 'stroke-width': 10, fill: 'none' }, q); return q }); const m = motes(g, { seed: 3, n: 16, x: -520, y: -340, w: 1040, h: 680, color: '#fff', size: 5 }); const e = makePerson(g, { ...MALO, rim: '#fff' }); const p1 = plaque(g, -340, 222, 'AVANT', 74, V, -4); const p2 = plaque(g, 0, 222, 'IL NE PARLE PLUS', 78, R, -2); return { g, update(t, k) { m(t); const s = t >= k.c; op(f2, s ? 1 : 0); no.forEach((q, i) => { const u = (t * 0.5 + i / 8) % 1; tr(q, (i % 2 ? 1 : -1) * (170 + 230 * u) + 20 * Math.sin(t * 3 + i), 60 - 340 * u, 1, 10 * Math.sin(t * 4 + i)); op(q, s || t < k.b - 0.3 ? 0 : 1 - u) }); e.update(t, s ? { x: 0, y: 150, scale: 1.15, brows: 'sad', look: [0, 0.5], tilt: -4, mouth: 0 } : { x: 0, y: 150, scale: 1.15, brows: 'happy', smile: 0.7, mouth: t > k.b - 0.3 ? 0.35 + 0.35 * Math.sin(t * 9) : 0.05, tilt: 6 * Math.sin(t * 5), look: [0, 0] }); p1(s ? -99 : t, k.b); p2(t, k.c) } } },
  coeurs: plan({ fond: ['#ff9a8a', '#a83a7a'], extra: (g) => { const H2 = [-370, 0, 370].map((x) => { const q = svg('g', {}, g); svg('path', { d: 'M 0 130 C -190 0 -170 -150 -70 -150 C -24 -150 0 -110 0 -90 C 0 -110 24 -150 70 -150 C 170 -150 190 0 0 130 Z', fill: R, stroke: '#fff', 'stroke-width': 12 }, q); return { q, x } }); return (t, k) => H2.forEach(({ q, x }, i) => { const b = Math.max(0, Math.sin(t * 8 - i * 0.4)) ** 3; tr(q, x, -20, 1.05 * pop(t, k.a + i * 0.18) * (1 + 0.12 * b)) }) }, gens: [[NINA, { x: -370, y: 60, scale: 0.6, brows: 'happy', smile: 0.6 }], [MALO, { x: 0, y: 60, scale: 0.6, brows: 'neutral' }], [PERE, { x: 370, y: 60, scale: 0.6, brows: 'neutral', smile: 0.3 }]], plaques: [[0, 222, 'TOUS VIVANTS', 92, V, -2, 'b']] }),
  temoin: plan({ fond: ['#e5a05a', '#8a3a5a'], extra: (g) => { for (let k = 0; k < 7; k++) box(g, -540 + k * 160, -340, 130, 460, '#b8683a', 10, { opacity: 0.5 }) }, gens: [[PERE, (t, k) => ({ x: 0, y: 70, scale: 1.05, brows: 'sad', smile: t > k.b ? 0.5 : 0, mouth: t > k.b ? 0.35 * Math.abs(Math.sin(t * 9)) : 0, tilt: 0, breathe: 0, look: [0, 0] })]], avant: (g) => { bandage(g, 0, 70, 1.05); vol(g, 'M -330 360 V 170 H 330 V 360 Z', '#8a4a2a', { hi: 0.3 }); box(g, -360, 150, 720, 40, '#c8804a', 12); svg('path', { d: 'M 150 160 Q 160 90 90 70', stroke: '#22264e', 'stroke-width': 12, fill: 'none' }, g); box(g, 56, 46, 44, 66, '#22264e', 20); txt(g, 'TÉMOIN', { y: 262, 'font-size': 88, fill: '#ffe6b0' }) }, plaques: [[-300, -196, 'LE PÈRE !', 76, R, -5, 'a']] }),
  peine: (p) => sentence(p, '2 ANS'),
}
