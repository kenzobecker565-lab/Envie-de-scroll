/**
 * ============================================================================
 *  « Affaire Classée ? » — Quatorze feux (1080 × 1920, 60 images/s)
 * ============================================================================
 *    kit.js         dégradés, volumes, halos
 *    personnage.js  les personnages
 *    ville.js       le boulevard en perspective et ses véhicules
 *    decors.js      les tableaux et les petites scènes d'encart
 *    main.js        la caméra, les transitions, le texte
 *
 *  Un petit garçon s'étouffe dans une voiture bloquée. Estelle, qui règle les
 *  feux de la ville, les met tous au vert en tapant « convoi du président ».
 *  Au neuvième feu, un camion renverse Théo, à vélo.
 *
 *  Tout est une fonction du temps : window.__promo.seek(t) dispose l'instant t.
 */

import { clamp, ease, lerp, prog, rng } from '../engine.js'
import { FPS, HEIGHT as H, WIDTH as W, makeCues } from './cues.js'
import { G, clip, defs, glow, lg, rg, soft, svg, txt, vol } from './kit.js'
import { makePerson } from './personnage.js'
import { ECRAN, ESTELLE, barreaux, carrefour, casier, convoi, court, cycliste, habitacle, minutes, muette, piqure, porter, poste, radio, saisie, sansOrange, sentence } from './decors.js'
import { FEU, boulevard, camion } from './ville.js'

const timeline = await (await fetch('timeline.json')).json()
const C = makeCues(timeline)
const { S, E, W: Wd } = C
const SEC = Object.fromEntries(C.sections.map((s) => [s.id, s]))
const LIP = await (await fetch('levres.json')).json().catch(() => ({}))

// ------------------------------------------------------------ les lèvres
// L'enveloppe de la voix dit combien la bouche s'ouvre ; les lettres du mot
// disent la forme : rond pour « ou », étiré pour « i », fermé pour m, b, p.

const SHAPE = { a: [0.1, 1], e: [0, 0.75], i: [0.85, 0.7], y: [0.85, 0.7], o: [-0.65, 0.9], u: [-1, 0.6], b: [0, 0], p: [0, 0], m: [0, 0.02], f: [0.2, 0.25], v: [0.2, 0.25] }
const VIS = {}
for (const l of C.lines) {
  VIS[l.id] = l.words.map((w, i) => {
    const t1 = Math.min(l.words[i + 1]?.t ?? l.start + l.dur, w.t + 0.9)
    const s = w.w.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, (c) => (c === '́' || c === '̀' ? '´' : '')).replace(/e´/g, 'i').replace(/´/g, '')
    const k = s.replace(/[^a-z]/g, '').replace(/eau|au/g, 'o').replace(/oi/g, 'ua').replace(/ou|eu/g, 'u').replace(/ai|ei/g, 'e').replace(/[aeo]n|on/g, 'o').replace(/(.)e?[stdx]?$/, '$1')
    return { t0: w.t, t1, seq: [...(k || 'e')].map((c) => SHAPE[c] ?? [0.1, 0.45]) }
  })
}
function shapeAt(l, t) {
  const w = VIS[l.id].findLast((x) => t >= x.t0)
  if (!w) return [0, 0.5]
  return w.seq[Math.min(w.seq.length - 1, Math.max(0, Math.floor(((t - w.t0) / (w.t1 - w.t0)) * w.seq.length)))]
}
function lips(who, t) {
  const l = C.lines.find((x) => x.who === who && t >= x.start && t < x.start + x.dur + 0.12)
  if (!l) return { mouth: 0, wide: 0 }
  const env = LIP[l.id] ?? []
  const i = (t - l.start) * 60
  const e = lerp(env[Math.floor(i)] ?? 0, env[Math.floor(i) + 1] ?? 0, i % 1)
  let wide = 0
  let open = 0
  for (let k = -3; k <= 3; k++) {
    const s = shapeAt(l, t + k * 0.016)
    wide += s[0] / 7
    open += s[1] / 7
  }
  return { mouth: Math.min(1, e * (0.3 + 0.95 * open)), wide: wide * Math.min(1, e * 2) }
}
const speaking = (who, t) => C.lines.some((l) => l.who === who && t >= l.start && t < l.start + l.dur)

// ------------------------------------------------------------------ outils

const back = ease.back(1.8)
const popS = (t, t0, t1 = Infinity, dur = 0.4) => {
  const a = t < t0 ? 0 : back(clamp((t - t0) / dur))
  const b = t1 === Infinity ? 1 : 1 - ease.in3(clamp((t - t1) / 0.2))
  return Math.max(0, a * b)
}
const place = (el, x, y, s = 1, r = 0) => el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(3)}) scale(${Math.max(0.001, s).toFixed(4)})`)
const show = (el, on) => el.setAttribute('display', on ? 'inline' : 'none')
/** Cadre une scène de 1080 × 1920 : le point (cx, cy) vient en (sx, sy). */
const frame = (el, cx, cy, z, sx = 540, sy = 960, rot = 0) => el.setAttribute('transform', `translate(${sx.toFixed(2)} ${sy.toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${z.toFixed(4)}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`)

const stage = document.getElementById('stage')
const root = svg('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, stage)
root.append(defs)

// ------------------------------------------------------- les repères du récit

const T_ET = Wd('01', 'et')
const T_14 = Wd('01', 'quatorze')
const T_ROUGES = Wd('01', 'rouges')
const T_VERT = Wd('02', 'tous') - 0.1
const T_VAGUE = Wd('02', 'mis') + 0.05
const T_SAISIE = Wd('02', 'lordinateur') - 0.12
const T_CONVOI = Wd('02', 'convoi')
const T_PRES = Wd('02', 'president')
const T_PRISON = Wd('13', 'prison')

// Fenêtre illustrée. `full` : [début, fin] du plein écran.
const WIN = { x: 70, y: 330, w: 940, h: 510 }
const LINES = C.lines.filter((l) => l.start >= SEC.tribunal.t0 - 0.5 && l.start < SEC.tribunal.t1)

// ------------------------------------- 1 et 2 · le boulevard, la salle, l'écran

const COUL = ['#ffc63a', '#4f7dff', '#ff5a7a', '#2fb8a0', '#f2f5ff', '#8a5ad8', '#ff8a3a']
const bouchon = (n0, n1, z0 = 19) => [
  ...Array.from({ length: n0 }, (_, k) => ({ x: k % 2 ? 1.8 : 5.3, z: z0 + k * 8.2 + (k % 3), color: COUL[(k * 3 + 1) % 7] })),
  ...Array.from({ length: n1 }, (_, k) => ({ x: k % 2 ? -1.8 : -5.3, z: 10 + k * 14, color: COUL[(k * 2) % 7], face: true })),
]
const gEcran = svg('g', {}, root)
const gPoste = svg('g', {}, gEcran)
const POSTE = poste(gPoste)
const gSai = svg('g', {}, gEcran)
const SAI = saisie(gSai)
const bc = clip([['rect', { width: W, height: H }]])
const gBoul = svg('g', { 'clip-path': bc.url }, root)
const BOUL = boulevard(gBoul, { cars: [{ x: 1.8, z: 14, color: '#ffc63a', hero: true }, ...bouchon(26, 18)] })
const hc = clip([['rect', { width: W, height: H }]])
const gHabC = svg('g', { 'clip-path': hc.url }, root)
const HAB = habitacle(svg('g', {}, gHabC))

// ------------------------------------------------------------- 3 · la fiche

const gFiche = svg('g', {}, root)
const FI = (() => {
  svg('rect', { x: -400, y: -400, width: 1900, height: 2800, fill: lg([[0, '#ffb27a'], [0.5, '#e0607a'], [1, '#7a2f6a']]) }, gFiche)
  for (let k = 0; k < 9; k++) svg('path', { d: `M -400 ${-60 + k * 250} C 200 ${-90 + k * 250} 800 ${-20 + k * 250} 1500 ${-70 + k * 250}`, fill: 'none', stroke: '#fff', 'stroke-width': 10, opacity: 0.12 }, gFiche)
  glow(gFiche, 540, 760, 1050, '#ffb765', 0.6)
  const card = svg('g', {}, gFiche)
  soft(card, 30, 60, 640, 780, 0.75)
  vol(card, 'M -450 -560 L -190 -560 L -150 -620 L 160 -620 L 200 -560 L 450 -560 Q 470 -560 470 -540 V 580 Q 470 600 450 600 H -450 Q -470 600 -470 580 V -540 Q -470 -560 -450 -560 Z', '#d9a45c', { sh: 0.35, hi: 0.25, rim: '#ffe2a6', rimW: 8 })
  const p = G(card, 0, 10, 1, 0.8)
  svg('rect', { x: -424, y: -540, width: 848, height: 1100, rx: 10, fill: lg([[0, '#fffdf6'], [1, '#e9dfcd']]) }, p)
  svg('rect', { x: -424, y: -540, width: 848, height: 112, rx: 10, fill: lg([[0, '#28407e'], [1, '#172656']]) }, p)
  txt(p, 'FICHE · PRÉVENUE', { y: -464, 'font-size': 56, fill: '#fff' })
  // La photo, sous son trombone.
  const ph = G(p, -196, -200, 1, -4)
  soft(ph, 8, 16, 230, 250, 0.45)
  svg('rect', { x: -190, y: -214, width: 380, height: 430, rx: 8, fill: '#fff' }, ph)
  const pc = clip([['rect', { x: -168, y: -192, width: 336, height: 352 }]])
  const pg = svg('g', { 'clip-path': pc.url }, ph)
  svg('rect', { x: -168, y: -192, width: 336, height: 352, fill: lg([[0, '#8fd0e6'], [1, '#3d7fa8']]) }, pg)
  glow(pg, -60, -120, 200, '#ffffff', 0.5)
  const sol = makePerson(pg, { ...ESTELLE, rim: '#ffffff' })
  for (const [c, w] of [['#6d7690', 13], ['#dfe6f4', 6]]) svg('path', { d: 'M -20 -160 V -250 A 24 24 0 0 1 28 -250 V -140 A 15 15 0 0 1 -2 -140 V -224', fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, ph)
  const rows = [['ESTELLE', 208, -300, 92, '#172656'], ['36 ANS', 208, -200, 72, '#172656'], ['RÈGLE LES FEUX', 208, -104, 44, '#5a4a3c'], ['DE LA VILLE', 208, -46, 48, '#5a4a3c']].map(([s, x, y, px, c]) => {
    const g = svg('g', {}, p)
    txt(g, s, { x, y, 'font-size': px, fill: c })
    return g
  })
  const an = svg('g', {}, p)
  svg('rect', { x: -380, y: 62, width: 760, height: 108, rx: 18, fill: '#e6f4ea', stroke: '#2f9f6a', 'stroke-width': 6 }, an)
  txt(an, '9 ANS · 0 INCIDENT', { y: 137, 'font-size': 62, fill: '#1f7a4e' })
  const ch = svg('g', {}, p)
  svg('rect', { x: -380, y: 206, width: 760, height: 250, rx: 22, fill: lg([[0, '#ff5a5f'], [1, '#b3142a']]) }, ch)
  txt(ch, 'BLESSURES INVOLONTAIRES', { y: 276, 'font-size': 52, fill: '#ffe3df' })
  const pr = svg('g', {}, ch)
  txt(pr, 'RISQUE 2 ANS', { y: 404, 'font-size': 108, fill: '#fff' })
  return { card, sol, rows, an, ch, pr }
})()

// ------------------------------------------------------------ 4 · le procès

const gTrib = svg('g', {}, root)
const PRO = court(gTrib, 'proc')
const AVO = court(gTrib, 'avo')
const hot = svg('rect', { x: -100, y: -100, width: 1280, height: 2120, fill: rg([[0, '#ff3a3a', 0], [0.6, '#c4142a', 0.35], [1, '#7a0a1c', 0.85]]), opacity: 0 }, gTrib)
// La lueur des feux, rouge ou verte, qui baigne la salle et les visages.
const lueur = svg('rect', { x: -100, y: -100, width: 1280, height: 2120, opacity: 0, style: 'mix-blend-mode:screen' }, gTrib)
const winAll = svg('g', {}, gTrib)
const winShadow = svg('rect', { fill: '#03020c', opacity: 0.45 }, winAll)
const winBack = svg('rect', { fill: '#0a0c1e' }, winAll)
const wc = clip([['rect', {}]])
const winG = svg('g', { 'clip-path': wc.url }, winAll)
const winHalo = svg('rect', { fill: 'none', 'stroke-width': 34, opacity: 0.28, style: 'mix-blend-mode:screen' }, winAll)
const winEdge = svg('rect', { fill: 'none', 'stroke-width': 9 }, winAll)
/** Un tableau dans la fenêtre. `big` : décor de 1080 × 1920, avec son cadrage. */
const tab = (make) => {
  const g = svg('g', { display: 'none' }, winG)
  return { g, s: make(g) }
}
/** Le boulevard du procès, avec ce qu'on pose devant lui. */
const scene = (p) => {
  const b = boulevard(svg('g', {}, p), {
    seed: 11,
    cars: [{ kind: 'limo', x: 1.8, z: 0 }, ...[[0.2, 9], [3.6, 9], [0.2, -7], [3.6, -7]].map(([x, z]) => ({ kind: 'moto', x, z })), { x: 1.8, z: 0, color: '#ffc63a', hero: true }, { kind: 'ambul', x: -1.8, z: 0 }, ...bouchon(20, 20)],
  })
  const velo = cycliste(p)
  const mere = porter(p)
  const phares = glow(p, 1180, 1000, 1100, '#fff4c8', 1)
  const bars = barreaux(p)
  const F9 = FEU(8)
  return {
    g: p,
    update(t, m) {
      for (const [e, on] of [[velo.g, m === 'velo'], [mere.g, m === 'mere'], [bars.g, m === 'final'], [phares, m === 'velo']]) show(e, on)
      const jam = (i) => i > 6
      if (m === 'velo') {
        const t0 = Wd('06', 'neuvieme') - 0.35
        const u = clamp((t - t0) / (E('06') - t0 + 0.2))
        const peur = prog(t, E('06') - 0.42, 0.25)
        b.update(t, { cam: { x: 0.6, y: 2.4, z: F9 - 30 - 6 * u, hor: 860 }, etat: (k) => (k === 8 ? [0, 0, 1, Math.max(0, Math.sin(t * 7)) * 0.3] : [0, 0, 1]), brake: 0.3, pos: (i, v) => (jam(i) && v.face ? { z: v.z + F9 - 20 + 6 * u, roule: 1 } : { on: false }) })
        velo.update(t, { x: lerp(760, 430, ease.out2(u)), y: lerp(900, 905, u), s: lerp(0.34, 0.86, ease.io2(u)), peur })
        phares.setAttribute('opacity', (peur * 0.95).toFixed(3))
      } else if (m === 'camion') {
        const q = prog(t, Wd('07', 'rouge', 1) - 0.3, 0.55, ease.io3)
        b.update(t, { cam: { x: lerp(0.6, 3.3, q), y: lerp(2.6, 5.1, q), z: F9 - lerp(24, 7.6, q), hor: lerp(900, 1000, q) }, etat: (k) => (k === 8 ? [1, 0, 0, 0.35 * Math.max(0, Math.sin((t - Wd('07', 'rouge', 1)) * 11)) * q] : [1, 0, 0]), pos: () => ({ on: false }) })
      } else if (m === 'mere') {
        const u = t - S('11')
        const up = prog(t, Wd('11', 'porte') - 0.05, 0.75, ease.back(1.3))
        b.update(t, { cam: { x: 0, y: 6.2, z: FEU(5) - 34, hor: 820 }, pos: (i, v) => (jam(i) ? { z: v.z + FEU(5) - 34, on: v.z > 26 } : { on: false }) })
        mere.update(t, { up, y: lerp(260, 60, prog(t, S('11') - 0.1, 0.8, ease.out3)) - 6 * u })
      } else if (m === 'ambu') {
        const t0 = Wd('11', 'lambulance') - 0.15
        const u = t - t0
        const z = FEU(5) - 34
        b.update(t, { cam: { x: lerp(1.5, -1.6, ease.out3(clamp(u / 1.2))), y: lerp(8, 4.4, ease.out3(clamp(u / 1.2))), z: z + 3.2 * u, hor: 800 }, pos: (i, v) => (i === 6 ? { z: z + 25 } : jam(i) ? { z: v.z + z + (v.face && v.x > -3 && v.z === 24 ? -7.5 : 0) } : { on: false }) })
      } else if (m === 'final') {
        const t0 = S('13')
        const sw = prog(t, Wd('13', 'pour', 1) - 0.25, 0.7, ease.io3)
        const zc = 6 + 62 * (t - t0)
        const stop = prog(t, T_PRISON - 0.12, 0.2)
        b.update(t, {
          cam: { x: lerp(0.4, 1.2, sw), y: lerp(6.4, 3.2, sw), z: zc, hor: lerp(960, 900, sw) }, vite: 1 - stop,
          etat: (k) => (t > T_PRISON - 0.1 ? [1, 0, 0] : FEU(k) < zc + 40 + 420 * ease.out2(clamp((t - t0) / 0.9)) ? [0, 0, 1] : [1, 0, 0]), brake: 0.35 + 0.65 * stop,
          pos: (i, v) => (i === 0 ? { z: zc + 20 + 260 * sw * sw, roule: 1 } : i < 5 ? { z: zc + 20 + v.z + 260 * sw * sw, roule: 1 } : i === 5 ? { z: zc + lerp(-8, 10.5, sw), roule: 1, on: sw > 0.02 } : { on: false }),
        })
        bars.update(t, { a: T_PRISON })
      }
    },
  }
}
const TAB = {
  convoi: tab(convoi), piqure: tab(piqure), carrefour: tab(carrefour), scene: tab(scene), orange: tab(sansOrange), radio: tab(radio),
  minutes: tab(minutes), muette: tab(muette), casier: tab(casier), peine: tab(sentence),
}
// Le camion de la réplique 07, hors du cadre : il sort de la fenêtre.
const gJaillit = svg('g', {}, winAll)
const JAILLIT = camion(gJaillit)
// Le filé horizontal des panoramiques entre les deux avocats.
const file = svg('filter', { id: 'file', x: '-10%', y: '0%', width: '120%', height: '100%' }, defs)
const fileB = svg('feGaussianBlur', { stdDeviation: '0 0' }, file)

// ------------------------------------------------------------- 5 · le vote

const gVote = svg('g', {}, root)
const VO = (() => {
  svg('rect', { x: -400, y: -400, width: 1900, height: 2800, fill: lg([[0, '#2a3a9a'], [0.5, '#2c3c9c'], [1, '#0e1238']]) }, gVote)
  for (let j = 0; j < 17; j++) for (let i = 0; i < 7; i++) svg('rect', { x: -120 + i * 200 + (j % 2) * 100, y: j * 118, width: 192, height: 110, rx: 10, fill: '#4256c0', opacity: 0.4 }, gVote)
  const beam = svg('path', { d: 'M 380 -40 L 700 -40 L 1130 1900 L -50 1900 Z', fill: lg([[0, '#cfe0ff', 0.55], [0.7, '#cfe0ff', 0.1], [1, '#cfe0ff', 0]]), style: 'mix-blend-mode:screen' }, gVote)
  glow(gVote, 540, 980, 620, '#7f9cff', 0.5)
  const actor = svg('g', {}, gVote)
  const sol = makePerson(actor, { ...ESTELLE, rim: '#cfe0ff' })
  const du = svg('g', { style: 'mix-blend-mode:screen' }, gVote)
  const r = rng(71)
  const dust = Array.from({ length: 40 }, () => ({ e: svg('circle', { r: 1.5 + r() * 3.5, fill: '#dfe8ff' }, du), x: 160 + r() * 760, y: r() * 1500, f: r() * 9, v: 12 + r() * 26 }))
  const bars = svg('g', {}, gVote)
  for (let i = 0; i < 8; i++) {
    const x = -143 + i * 190
    svg('rect', { x: x + 14, y: -300, width: 40, height: 2700, fill: '#02030a', opacity: 0.45 }, bars)
    svg('rect', { x, y: -300, width: 36, height: 2700, fill: lg([[0, '#3c4768'], [0.3, '#f2f6ff'], [0.55, '#98a5c8'], [1, '#222a44']], [0, 0, 1, 0]) }, bars)
  }
  for (const y of [420, 1460]) svg('rect', { x: -400, y, width: 1900, height: 40, fill: lg([[0, '#e8eeff'], [0.4, '#8f9cc0'], [1, '#262e4a']]) }, bars)
  svg('rect', { x: -400, y: 1200, width: 1900, height: 1200, fill: lg([[0, '#080b26', 0], [0.4, '#080b26', 0.6], [1, '#080b26', 0.85]]) }, gVote)
  return { sol, dust, bars, beam }
})()

// ------------------------------------------ étalonnage, vignette, transitions

const wash = svg('rect', { width: W, height: H, fill: '#000', opacity: 0 }, root)
const vig = svg('rect', { width: W, height: H, fill: rg([[0.5, '#05020f', 0], [1, '#05020f', 0.42]], [0.5, 0.5, 0.86]) }, root)
// Le haut et le bas restent lisibles sous le bandeau et les sous-titres.
const bas = svg('rect', { y: 1240, width: W, height: 680, fill: lg([[0, '#05020f', 0], [0.4, '#05020f', 0.2], [1, '#05020f', 0.3]]) }, root)
svg('rect', { width: W, height: 360, fill: lg([[0, '#05020f', 0.45], [1, '#05020f', 0]]) }, root)
const flash = svg('rect', { width: W, height: H, fill: '#fff', opacity: 0 }, root)

// ------------------------------------------------------------------ le texte

const ui = document.getElementById('ui')
const tags = []
function tag(html, cls, { t0, t1 = Infinity, x = 540, y = 250, rot = 0, from = 1.8, dur = 0.3 }) {
  const el = document.createElement('div')
  el.className = `tag ${cls}`
  el.innerHTML = html
  ui.append(el)
  const T = { el, t0, t1, x, y, rot, from, dur }
  tags.push(T)
  return T
}
function updateTags(t) {
  for (const T of tags) {
    const s = T.t0 <= 0 && t < 0.3 ? 1 : popS(t, T.t0, T.t1, T.dur)
    T.el.style.visibility = s > 0.01 ? '' : 'hidden'
    if (s <= 0.01) continue
    const a = T.t0 <= 0 ? 1 : clamp((t - T.t0) / T.dur)
    const k = lerp(T.from, 1, ease.out3(a)) * Math.min(1, s)
    T.el.style.opacity = Math.min(1, s * 1.5)
    T.el.style.transform = `translate(${T.x}px, ${T.y + Math.sin(t * 2.2 + T.t0) * 3}px) translate(-50%, -50%) rotate(${T.rot}deg) scale(${k.toFixed(4)})`
  }
}
const KIND = { pill: { rot: -2 }, white: { rot: -3, from: 2.4, dur: 0.2 }, stamp: { rot: -4, from: 2.6, dur: 0.2 } }
/** Une suite de cartons : [instant, texte, genre, corps]. Chacun chasse le précédent. */
const cards = (list, end) => list.forEach(([t0, s, kind, px], k) => {
  const T = tag(s, kind === 'white' ? 'slam white' : kind, { t0, t1: list[k + 1] ? list[k + 1][0] - 0.06 : end, ...KIND[kind] })
  T.el.style.fontSize = `${px}px`
})


cards([[0, 'IL S’ÉTOUFFE', 'stamp', 92], [Wd('01', 'larriere') - 0.06, 'BLOQUÉ DANS LES BOUCHONS', 'pill', 54], [T_ET - 0.06, 'JUSQU’À L’HÔPITAL', 'white', 72], [T_14 - 0.06, '14 FEUX ROUGES', 'stamp', 84]], SEC.accueil.t1 - 0.1)
cards([[S('02') + 0.02, 'ELLE CONTRÔLE LES FEUX', 'pill', 58], [T_VERT - 0.02, 'TOUS AU VERT', 'white', 92], [T_SAISIE + 0.1, 'SUR L’ORDINATEUR…', 'pill', 66], [T_PRES - 0.06, 'CONVOI DU PRÉSIDENT', 'stamp', 62]], SEC.ecran.t1 - 0.1)
cards([[Wd('03', 'jugee') - 0.05, 'JUGÉE', 'stamp', 96]], SEC.fiche.t1 - 0.1)

const duel = (id, list) => cards(list.map(([word, ...r]) => [word ? Wd(id, ...[].concat(word)) - 0.06 : S(id) + 0.05, ...r]), E(id) + 0.05)
duel('04', [[null, 'AUCUN PRÉSIDENT', 'white', 78], ['menti', 'ELLE A MENTI', 'stamp', 88], ['reservee', 'ROUTE RÉSERVÉE', 'pill', 72]])
duel('05', [[null, 'PAS UN PRÉSIDENT…', 'pill', 68], ['enfant', 'UN ENFANT DE 5 ANS', 'white', 72], ['guepe', 'PIQUÉ PAR UNE GUÊPE', 'pill', 62], ['gorge', 'SA GORGE SE FERME', 'stamp', 68]])
duel('06', [[null, 'UN VRAI CONVOI', 'pill', 74], ['la', 'LÀ : PERSONNE', 'white', 84], ['neuvieme', '9e FEU', 'pill', 90], ['theo', 'THÉO, À VÉLO', 'stamp', 84]].map(([w, ...r]) => [w, ...r]))
duel('07', [[null, 'C’EST UN CAMION', 'pill', 74], ['grille', 'FEU ROUGE GRILLÉ', 'white', 76], ['quatre', '4 SECONDES !', 'stamp', 100]])
duel('08', [[null, 'ROUGE D’UN COUP', 'white', 78], ['sans', 'SANS ORANGE', 'stamp', 88], ['coupe', 'ELLE L’A COUPÉ', 'pill', 76], ['jambe', 'BRISÉE EN 3', 'stamp', 96]])
duel('09', [[null, 'AVEC LES BOUCHONS', 'pill', 66], ['vingtsix', '26 MINUTES', 'white', 98], ['verts', 'FEUX VERTS : 6', 'pill', 80], ['dix', 'À 10, IL ÉTAIT MORT', 'stamp', 66]])
duel('10', [[null, 'UNE SEULE IMAGE', 'pill', 72], ['sans', 'SANS LE SON', 'white', 94], ['savait', 'ELLE NE SAVAIT PAS', 'stamp', 66]])
duel('11', [[null, 'SA MÈRE, DEVANT LA CAMÉRA', 'pill', 50], ['bout', 'À BOUT DE BRAS', 'white', 80], ['lambulance', 'AMBULANCE BLOQUÉE', 'stamp', 68]])
duel('12', [[null, 'THÉO, FUTUR POMPIER', 'pill', 62], ['courra', 'NE COURRA PLUS JAMAIS', 'white', 58], ['requiers', 'LE PROCUREUR REQUIERT', 'stamp', 54]])
duel('13', [[null, '14 FEUX VERTS', 'pill', 82], ['president', 'PRÉSIDENT : NORMAL', 'white', 66], [['pour', 1], 'POUR UN ENFANT ?', 'pill', 76], ['prison', 'LA PRISON ?', 'stamp', 100]])
const rec = tag('<i></i>REC · CAM 06', 'rec', { t0: S('11') - 0.05, t1: Wd('11', 'lambulance') - 0.2, x: 250, y: 380, from: 1 })

const big = tag('TU ES LE JURÉ', 'big white', { t0: Wd('14', 'jure') - 0.15, y: 276, from: 1.4, dur: 0.5 })
big.el.style.fontSize = '116px'
tag('COUPABLE', 'vote red', { t0: Wd('14', 'coupable') - 0.1, y: 434, rot: -3 })
tag('NON COUPABLE', 'vote blue', { t0: Wd('14', 'coupable', 1) - 0.1, y: 628, rot: 2 })
tag('<span class="plus">+</span> ABONNE-TOI', 'subscribe', { t0: Wd('14', 'abonne') - 0.1, y: 1306 })

const who = document.createElement('div')
ui.append(who)

// Gros sous-titres mot à mot : le mot prononcé prend un bloc de couleur.
const capsEl = document.createElement('div')
capsEl.className = 'caps'
ui.append(capsEl)
const CHUNKS = []
for (const line of C.lines) {
  const mine = []
  let cur = null
  line.words.forEach((w, i) => {
    if (!cur || cur.words.length >= 3 || /[,.:;?!…»]$/.test(line.words[i - 1]?.w ?? '')) mine.push((cur = { words: [], who: line.who }))
    cur.words.push({ ...w })
  })
  mine.forEach((c, i) => {
    c.t0 = c.words[0].t - 0.06
    c.t1 = i < mine.length - 1 ? mine[i + 1].words[0].t - 0.06 : line.start + line.dur + 0.2
  })
  CHUNKS.push(...mine)
}
for (const c of CHUNKS) {
  c.el = document.createElement('div')
  c.el.className = `line ${c.who}`
  c.words.forEach((w, i) => {
    w.el = document.createElement('span')
    w.el.className = 'w'
    w.el.textContent = w.w
    w.next = c.words[i + 1]?.t ?? c.t1
    c.el.append(w.el)
  })
  capsEl.append(c.el)
}
function updateCaptions(t) {
  for (const c of CHUNKS) {
    const on = t >= c.t0 && t < c.t1
    c.el.style.display = on ? '' : 'none'
    if (!on) continue
    const enter = ease.back(2)(clamp((t - c.t0) / 0.18))
    c.el.style.transform = `translateY(${((1 - enter) * 40).toFixed(1)}px) scale(${(0.85 + 0.15 * enter).toFixed(3)})`
    for (const w of c.words) {
      const s = t < w.t - 0.05 ? 0 : ease.back(3)(clamp((t - (w.t - 0.05)) / 0.16))
      const on2 = t >= w.t - 0.05 && t < w.next - 0.05
      w.el.style.opacity = s > 0 ? '1' : '0'
      w.el.style.transform = `translateY(${((1 - s) * 30).toFixed(1)}px) scale(${((0.5 + 0.5 * s) * (on2 ? 1.05 : 1)).toFixed(3)}) rotate(${((1 - s) * -6).toFixed(1)}deg)`
      w.el.classList.toggle('on', on2)
    }
  }
}

// --------------------------------------------------------------- la caméra

const IMPACTS = [
  [T_14 - 0.06, 16], [T_VERT, 14], [T_PRES - 0.06, 14], [Wd('03', 'jugee') - 0.05, 16],
  [Wd('04', 'menti') - 0.06, 16], [Wd('05', 'guepe') - 0.06, 20], [Wd('06', 'la') - 0.06, 10], [E('06') - 0.02, 26],
  [Wd('07', 'rouge') - 0.02, 26], [Wd('07', 'quatre') - 0.06, 16], [Wd('08', 'sans') - 0.06, 14], [Wd('08', 'jambe') - 0.06, 18],
  [Wd('09', 'vingtsix') - 0.06, 12], [Wd('09', 'dix') - 0.06, 16], [Wd('10', 'savait') - 0.06, 12], [Wd('11', 'bout') - 0.06, 10],
  [Wd('12', 'courra') - 0.06, 14], [Wd('12', 'requiers') - 0.06, 20], [T_PRISON - 0.02, 28], [Wd('14', 'jure') - 0.15, 8],
]
function shakeAt(t, base = 3) {
  let x = 0
  let y = 0
  for (const [t0, a] of IMPACTS) {
    if (t < t0 || t > t0 + 0.6) continue
    const k = a * Math.exp(-(t - t0) * 8)
    x += k * Math.sin((t - t0) * 70)
    y += k * Math.sin((t - t0) * 53 + 1)
  }
  return [x + base * Math.sin(t * 1.3), y + base * Math.sin(t * 1.1 + 1)]
}
const slam = (t, t0) => Math.max(0.001, ease.back(2)(clamp((t - t0 + 0.08) / 0.28)))

// ------------------------------------------------- la mise en scène du procès

const BROW = { '04': 'determined', '05': 'worried', '06': 'sad', '07': 'surprised', '08': 'determined', '09': 'determined', 10: 'neutral', 11: 'worried', 12: 'sad', 13: 'surprised' }
const HAND = { '04': 'point', '05': 'open', '06': 'open', '07': 'point', '08': 'point', '09': 'open', 10: 'open', 11: 'open', 12: 'point', 13: 'open' }
/** Ce que montre la fenêtre : [instant, tableau, cadrage {cx, cy, z}, plein écran, cadrage plein]. */
const FF = { cx: 540, cy: 960, z: 1 }
const REEL = {
  '04': [[S('04') - 0.1, 'convoi']],
  '05': [[S('05') - 0.1, 'piqure', { cx: 540, cy: 1180, z: 0.78 }, [Wd('05', 'enfant') - 0.3, E('05') - 0.05], { cx: 540, cy: 1130, z: 1.08 }]],
  '06': [[S('06') - 0.1, 'carrefour'], [Wd('06', 'neuvieme') - 0.35, 'scene', { cx: 540, cy: 900, z: 0.9 }, [Wd('06', 'neuvieme') - 0.32, E('06') + 1], FF]],
  '07': [[S('07') - 0.1, 'scene', { cx: 540, cy: 880, z: 0.88 }, [Wd('07', 'rouge') - 0.25, E('07') + 1], FF]],
  '08': [[S('08') - 0.1, 'orange'], [Wd('08', 'theo') - 0.12, 'radio']],
  '09': [[S('09') - 0.1, 'minutes']],
  10: [[S('10') - 0.1, 'muette']],
  11: [[S('11') - 0.1, 'scene', FF, [0, E('11') + 1], FF]],
  12: [[S('12') - 0.1, 'casier'], [Wd('12', 'requiers') - 0.12, 'peine']],
  13: [[S('13') - 0.1, 'scene', { cx: 540, cy: 860, z: 0.88 }, [Wd('13', 'verts') - 0.2, E('13') + 1], FF]],
}
const TABARGS = {
  convoi: () => [{ t0: S('04') - 0.1, a: Wd('04', 'president') + 0.1, c: Wd('04', 'reservee') }],
  piqure: () => [{ a: Wd('05', 'guepe') - 0.02, b: Wd('05', 'gorge') }],
  carrefour: () => [{ t0: S('06') - 0.1, a: Wd('06', 'la') }],
  scene: (t, id) => [id === '06' ? 'velo' : id === '07' ? 'camion' : id === '11' ? (t < Wd('11', 'lambulance') - 0.15 ? 'mere' : 'ambu') : 'final'],
  orange: () => [{ r: S('08') + 0.02, o: Wd('08', 'orange'), c: Wd('08', 'coupe') }],
  radio: () => [{ a: Wd('08', 'jambe'), b: Wd('08', 'trois') }],
  minutes: () => [{ t0: S('09') - 0.1, a: Wd('09', 'vingtsix'), b: Wd('09', 'six', 0), c: Wd('09', 'dix') }],
  muette: () => [{ a: Wd('10', 'sans'), b: Wd('10', 'savait') }],
  casier: () => [{ t0: S('12') - 0.1, a: Wd('12', 'devenir'), b: Wd('12', 'courra') }],
  peine: () => [{ a: Wd('12', 'an') - 0.05, b: Wd('12', 'sursis') }],
}
/** La couleur des feux qui baigne la salle : [réplique, début, couleur, force]. */
const LUEURS = [['07', S('07'), '#ff2a3c', 0.34], ['08', S('08') + 0.02, '#ff2a3c', 0.3], ['09', Wd('09', 'verts') - 0.1, '#1fe07c', 0.16], ['09', Wd('09', 'dix') - 0.05, '#ff2a3c', 0.3], ['13', S('13'), '#1fe07c', 0.16]]

function setRect(el, r, grow = 0, dy = 0) {
  el.setAttribute('x', (r.x - grow).toFixed(1))
  el.setAttribute('y', (r.y - grow + dy).toFixed(1))
  el.setAttribute('width', Math.max(0, r.w + 2 * grow).toFixed(1))
  el.setAttribute('height', Math.max(0, r.h + 2 * grow).toFixed(1))
  el.setAttribute('rx', Math.max(0, r.rx + grow).toFixed(1))
}

/** Un côté de la salle : le décor et l'avocat qui parle pendant la réplique l. */
function cote(l, t, whip) {
  const id = l.id.slice(0, 2)
  const isP = l.who === 'procureur'
  const D = isP ? PRO : AVO
  const u = t - (l.start - 0.12)
  const last = l.words.findLast((w, i) => i > 0 && /[.!?…]$/.test(l.words[i - 1].w)) ?? l.words[0]
  const punch = prog(t, last.t - 0.12, 0.3, ease.out3)
  const [sx, sy] = shakeAt(t)
  const z = (1 + 0.012 * u) * lerp(1, 1.07, punch)
  const drift = (isP ? -1 : 1) * (18 - 9 * u)
  const par = (g, k) => frame(g, 540, 1000, 1 + (z - 1) * k, 540 + sx * k + drift * (1 - k), 1000 + sy * k)
  par(D.far, 0.35)
  par(D.wood, 0.65)
  par(D.actor, 1)
  D.update(t)
  const sp = speaking(l.who, t) ? 1 : 0
  const m = lips(l.who, t)
  const beat = Math.sin(t * 4.6) * 0.5 + Math.sin(t * 2.3 + 1) * 0.5
  // Il parle avec une main, puis l'autre ; il tourne la tête vers la fenêtre.
  const lift = ease.out3(clamp((u - 0.1) / 0.45)) * (1 - 0.5 * prog(t, E(id) - 0.15, 0.3))
  const arm = [lerp(0.12, 0.27, lift) + 0.05 * beat * sp, lerp(0.7, 2.62, lift) + 0.16 * beat * sp]
  const both = id === '13' || id === '11' || id === '05'
  const fort = IMPACTS.reduce((m2, [t0, a]) => (t > t0 && t < t0 + 0.7 && t0 > l.start ? Math.max(m2, (a / 20) * Math.exp(-(t - t0) * 5)) : m2), 0)
  D.who.update(t, {
    x: 540 + 10 * Math.sin(t * 1.1), y: 1206 + 6 * punch - 26 * fort, scale: 1.12 + 0.035 * fort, ...m, brows: BROW[id],
    look: [0.25 * Math.sin(t * 0.8), prog(t, l.start + 0.5, 0.2) * (1 - prog(t, l.start + 1.0, 0.2)) * -0.7],
    turn: (isP ? 0.16 : -0.16) + 0.14 * Math.sin(t * 0.9 + 1), tilt: 2.4 * Math.sin(t * 1.25) + (isP ? -1 : 1) * 1.2 * m.mouth, nod: 0.1 * m.mouth + 0.12 * punch,
    armR: isP || both ? arm : null, armL: !isP ? (both ? [arm[0] - 0.03, arm[1] - 0.1] : arm) : null,
    handR: HAND[id], handL: HAND[id], wristR: 8 * beat, wristL: -8 * beat, seed: isP ? 0.5 : 1.7, lean: 1.6 * Math.sin(t * 1.15) + whip,
  })
}

const PAN = 0.17
function seekTrial(t) {
  const l = LINES.findLast((x) => t >= x.start - 0.12) ?? LINES[0]
  const id = l.id.slice(0, 2)
  const isP = l.who === 'procureur'
  const [sx, sy] = shakeAt(t)
  const n = LINES.indexOf(l)
  // Le filé : la caméra pivote d'un avocat à l'autre, flou horizontal à l'appui.
  const T0 = l.start - 0.12
  const TN = (LINES[n + 1]?.start ?? 1e9) - 0.12
  const late = n > 0 && t < T0 + PAN
  const early = t > TN - PAN
  const p = late ? 0.5 + 0.5 * ease.out3((t - T0) / PAN) : early ? 0.5 * ease.in3((t - TN + PAN) / PAN) : 0
  const dir = (late ? isP : !isP) ? -1 : 1
  const autre = late ? LINES[n - 1] : early ? LINES[n + 1] : null
  const vit = late ? 1 - (t - T0) / PAN : early ? (t - TN + PAN) / PAN : 0
  const mien = !autre ? 0 : late ? dir * 1180 * (1 - p) : -dir * 1180 * p
  const sien = late ? mien - dir * 1180 : mien + dir * 1180
  show(PRO.g, isP || !!autre)
  show(AVO.g, !isP || !!autre)
  cote(l, t, -3 * dir * vit)
  if (autre) cote(autre, t, -3 * dir * vit)
  const mg = isP ? PRO.g : AVO.g
  const ag = isP ? AVO.g : PRO.g
  mg.setAttribute('transform', `translate(${mien.toFixed(1)} 0)`)
  ag.setAttribute('transform', `translate(${sien.toFixed(1)} 0)`)
  winAll.setAttribute('transform', `translate(${mien.toFixed(1)} 0)`)
  if (vit > 0.03) {
    fileB.setAttribute('stdDeviation', `${(70 * vit).toFixed(1)} 0`)
    gTrib.setAttribute('filter', 'url(#file)')
  } else gTrib.removeAttribute('filter')
  const lu = LUEURS.findLast((q) => q[0] === id && t >= q[1])
  lueur.setAttribute('fill', lu ? rg([[0, lu[2], 1], [1, lu[2], 0.25]], [0.5, 0.35, 0.9]) : 'none')
  lueur.setAttribute('opacity', lu ? (lu[3] * (0.85 + 0.15 * Math.sin(t * 5)) * prog(t, lu[1], 0.15)).toFixed(3) : 0)
  hot.setAttribute('opacity', (id === '12' ? 0.9 * prog(t, Wd('12', 'requiers') - 0.1, 0.25) : 0).toFixed(3))

  // La fenêtre. Un plein écran peut commencer juste avant la réplique : on
  // regarde donc aussi la suivante.
  const next = LINES[LINES.indexOf(l) + 1]
  const cand = [...(REEL[id] ?? []).filter(([t0]) => t >= t0)]
  const cur = cand.at(-1)
  for (const k in TAB) show(TAB[k].g, cur?.[1] === k)
  const on = !!cur
  for (const e of [winShadow, winBack, winG, winHalo, winEdge]) show(e, on)
  if (!on) return { cine: 0, id }
  const [t0, name, shot, full, shotFull] = cur
  let k = 0
  if (full) k = prog(t, full[0], full[0] < l.start ? 0.001 : 0.38, ease.io3) * (1 - prog(t, full[1], 0.42, ease.io3))
  const inn = full && full[0] < l.start ? 1 : cand.length > 1 ? 1 : ease.back(1.5)(clamp((t - t0) / 0.34))
  const bob = Math.sin(t * 1.7) * 5
  const penche = 1.1 * Math.sin(t * 1.3) * (1 - k)
  const w0 = { x: WIN.x + (WIN.w * (1 - inn)) / 2, y: WIN.y + (WIN.h * (1 - inn)) / 2 + bob, w: WIN.w * inn, h: WIN.h * inn, rx: 34 }
  const r = { x: lerp(w0.x, 0, k), y: lerp(w0.y, 0, k), w: lerp(w0.w, W, k), h: lerp(w0.h, H, k), rx: lerp(34, 0, k) }
  setRect(wc.els[0], r)
  setRect(winBack, r, 5)
  setRect(winShadow, r, 8, 26)
  setRect(winEdge, r, 1)
  setRect(winHalo, r, 8)
  const col = isP ? '#a9c0ff' : '#ffc58a'
  winEdge.setAttribute('stroke', isP ? '#e6edff' : '#fff0dc')
  winHalo.setAttribute('stroke', col)
  for (const e of [winEdge, winHalo, winShadow]) show(e, k < 0.98)
  const T = TAB[name]
  T.s.update(t, ...(TABARGS[name](t, id) ?? []))
  const cxr = r.x + r.w / 2
  const cyr = r.y + r.h / 2
  if (shot) {
    const f = shotFull ?? { cx: 540, cy: 960, z: 1.0 }
    const push = 1 + 0.018 * (t - t0)
    const zz = lerp(shot.z * inn, f.z, k) * push
    frame(T.g, lerp(shot.cx, f.cx, k), lerp(shot.cy, f.cy, k), zz, cxr + sx * k, cyr + sy * k)
  } else frame(T.g, 0, 0, (name === 'casier' ? 0.86 : 1) * (r.w / 990) * (1 + 0.012 * (t - t0)), cxr, cyr)
  // La fenêtre flotte ; le camion en sort pour foncer sur nous.
  winAll.setAttribute('transform', `translate(${mien.toFixed(1)} 0) rotate(${penche.toFixed(3)} 540 585)`)
  const jt = Wd('07', 'rouge')
  const jo = id === '07' && t < jt + 0.12
  show(gJaillit, jo)
  if (jo) {
    const q = clamp((t - S('07')) / (jt - S('07')))
    const e = q ** 2.6
    gJaillit.setAttribute('transform', `translate(${lerp(500, 540, e).toFixed(1)} ${(lerp(640, 1900, e) + 3 * Math.sin(t * 40)).toFixed(1)}) rotate(${(2.5 * Math.sin(t * 9) * (1 - e)).toFixed(2)}) scale(${(0.24 + 5.2 * e + 9 * clamp((t - jt) / 0.12)).toFixed(3)})`)
    JAILLIT.lum.setAttribute('opacity', (0.88 + 0.12 * Math.sin(t * 24)).toFixed(2))
  }
  return { cine: k, id }
}

// ------------------------------------------------------------------ l'instant t

const IDS = ['accueil', 'ecran', 'fiche', 'tribunal', 'vote']
const GRADE = { accueil: ['#ff4a5a', 0.02], ecran: ['#00b8ff', 0.02], fiche: ['#ff8a3a', 0.05], tribunal: ['#000', 0], vote: ['#3a5aff', 0.05] }
const rect = (e, x, y, w, h, rx) => setRect(e, { x, y, w, h, rx })

/** L'ouverture : l'enfant, puis on recule hors de la voiture et on s'élève. */
function ouverture(t) {
  const [sx, sy] = shakeAt(t)
  const TX = T_ET - 0.42
  const o = clamp((t - TX) / 0.55)
  show(gHabC, o < 1)
  show(gBoul, o > 0)
  // Le plan intérieur se referme sur la lunette arrière de la voiture jaune.
  if (o > 0) {
    const a = ease.io3(clamp((t - TX) / 1.25))
    const b = ease.io3(clamp((t - T_ET - 0.35) / 1.6))
    const cz = lerp(11.2, 0, a)
    const n = t < T_14 - 0.1 ? -1 : ((t - T_14 + 0.1) / Math.max(0.5, E('01') - T_14)) * 14
    const { P } = BOUL.update(t, {
      cam: { x: lerp(1.8, 0, a) + sx / 300, y: lerp(1.35, 5.2, a) + 7 * b - 0.5 * (t - T_ET), z: cz - 5 * b, hor: lerp(960, 1010, a) + 90 * b + sy },
      bend: 0.00074,
      etat: (k) => [1, 0, 0, n > k ? 1.6 * Math.exp(-(n - k) * 0.35) : 0],
      pos: (i, v) => ({ x: v.x + (i > 0 && !v.face && v.x < 3 ? 0 : 0) }),
    })
    if (o < 1) {
      const [px, py, ps] = P(1.8, 1.12, 14)
      const e = ease.io3(o)
      const w = lerp(W, ps * 1.1, e)
      const h = lerp(H, ps * 0.6, e)
      rect(hc.els[0], lerp(0, px - w / 2, e), lerp(0, py - h / 2, e), w, h, 90 * e)
      const z = lerp(1.13, (ps * 1.2) / W, e)
      frame(HAB.g, 540, 1010, z, lerp(540, px, e), lerp(960, py, e))
      gHabC.setAttribute('opacity', (1 - clamp((o - 0.7) / 0.3)).toFixed(3))
    }
  }
  if (o <= 0) {
    rect(hc.els[0], 0, 0, W, H, 0)
    gHabC.setAttribute('opacity', 1)
    const a = ease.out3(clamp(t / 1.1))
    frame(HAB.g, 540, lerp(1060, 1010, a), lerp(1.5, 1.05, a) + 0.035 * t, 540 + sx * 2, 960 + sy * 2, 1.2 * Math.sin(t * 1.9))
  }
  if (o < 1) HAB.update(t)
}

/** Ce que voit la caméra de la salle, plaqué dans l'écran central. */
function posteVers(t, a) {
  // a : 0 = le poste entier ; 1 = l'écran central remplit l'image.
  const z = lerp(1, W / ECRAN.w * 1.06, a)
  const cx = lerp(540, ECRAN.x + ECRAN.w / 2, a)
  const cy = lerp(960, ECRAN.y + ECRAN.h / 2, a)
  return { z, cx, cy, sx: 540, sy: 960, r: [540 + (ECRAN.x - cx) * z, 960 + (ECRAN.y - cy - 40 * (1 - a)) * z, ECRAN.w * z, ECRAN.h * z] }
}
function ecran(t) {
  const [sx, sy] = shakeAt(t)
  const t0 = SEC.ecran.t0
  const vague = t >= T_VAGUE && t < T_SAISIE
  const inn = clamp((t - t0) / 0.5)
  const out = clamp((t - T_VAGUE) / 0.34)
  show(gPoste, t < T_VAGUE + 0.34)
  show(gSai, t >= T_SAISIE)
  show(gBoul, inn < 1 || vague)
  if (t < T_VAGUE + 0.34) {
    const a = inn < 1 ? 1 - ease.io3(inn) : ease.in3(out)
    const v = posteVers(t, a * 0.9)
    frame(POSTE.g, v.cx, v.cy + 40 * (1 - a), v.z * (1.0 + 0.02 * (t - t0)), 540 + sx, 960 + sy, 0.8 * Math.sin((t - t0) * 0.9))
    POSTE.update(t, { t0, vert: T_VERT })
    const r = v.r
    const k = inn < 1 ? ease.io3(inn) : 1 - ease.io3(out)
    if (inn < 1 || vague) {
      rect(bc.els[0], lerp(0, r[0], k), lerp(0, r[1], k), lerp(W, r[2], k), lerp(H, r[3], k), 20 * k)
      gBoul.setAttribute('opacity', inn < 1 ? (1 - clamp((inn - 0.72) / 0.28)).toFixed(3) : clamp(out / 0.25).toFixed(3))
    }
  } else if (vague) {
    rect(bc.els[0], 0, 0, W, H, 0)
    gBoul.setAttribute('opacity', 1)
  }
  if (inn < 1 && t < T_VAGUE) {
    const u = t - T_ET
    BOUL.update(t, { cam: { x: 0, y: 12.2 - 0.5 * u, z: -5 - 10 * inn, hor: 1100 }, bend: 0.00074, etat: () => [1, 0, 0] })
  }
  if (vague) {
    // La vague verte : on remonte le boulevard, les feux basculent devant nous.
    const D = T_SAISIE - T_VAGUE
    const u = (t - T_VAGUE) / D
    const zc = 30 + 330 * u ** 1.5
    const front = zc + 60 + 300 * u
    BOUL.update(t, {
      cam: { x: 0.5 + 0.5 * Math.sin(u * 5), y: lerp(5.5, 3.2, u), z: zc, hor: 980 }, vite: clamp(u * 3), brake: 0.2, bend: 0.0009,
      etat: (k) => (FEU(k) < front ? [0, 0, 1, Math.exp(-(front - FEU(k)) / 40)] : [1, 0, 0]),
      pos: (i, v) => (i === 0 ? { x: 1.8, z: zc + lerp(17, 10, u), roule: 1 } : v.face ? { z: v.z + 130 * Math.floor((zc + 10) / 130), roule: 1 } : { x: 5.3, z: v.z * 1.3 + 60 + 90 * u, on: i % 3 === 0, roule: 1 }),
    })
  }
  if (t >= T_SAISIE) {
    const u = t - T_SAISIE
    const a = ease.out4(clamp(u / 0.45))
    const p = prog(t, T_PRES - 0.1, 0.4, ease.io3)
    const g = prog(t, SEC.ecran.t1 - 0.2, 0.2, ease.in3)
    frame(SAI.g, lerp(540, 540, p), lerp(lerp(860, 880, a), 930, p), lerp(1.5, 1, a) + 0.07 * p + 1.4 * g, 540 + sx, 960 + sy, lerp(-5, 0, a) + 1.2 * p)
    SAI.update(t, { a: T_CONVOI, b: T_PRES, fin: T_PRES + 0.38 })
  }
}

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  const cur = C.sections.findLast((s) => t >= s.t0).id
  show(gEcran, cur === 'ecran')
  show(gFiche, cur === 'fiche')
  show(gTrib, cur === 'tribunal')
  show(gVote, cur === 'vote')
  if (cur !== 'accueil') show(gHabC, false)
  if (cur !== 'accueil' && cur !== 'ecran') show(gBoul, false)
  const [sx, sy] = shakeAt(t)
  let light = 1
  let cine = 0
  if (cur === 'accueil') {
    rect(bc.els[0], 0, 0, W, H, 0)
    gBoul.setAttribute('opacity', 1)
    ouverture(t)
  }
  if (cur === 'ecran') ecran(t)

  if (cur === 'fiche') {
    const u = t - SEC.fiche.t0
    const a = ease.out4(clamp(u / 0.5))
    frame(gFiche, 540, 960, 1.0 + 0.014 * u, 540 + sx, 960 + sy)
    place(FI.card, 540, lerp(2300, 880, a), 0.93, lerp(14, -2.2, a) + 0.4 * Math.sin(t))
    FI.sol.update(t, { x: 4, y: 74, scale: 0.72, brows: 'worried', look: [0.2, 0], turn: 0.1, seed: 0.8 })
    ;['estelle', 'trentesix', 'regle', 'ville'].forEach((w, k) => {
      const s = clamp((t - Wd('03', w) + 0.1) / 0.25)
      FI.rows[k].setAttribute('opacity', s)
      FI.rows[k].setAttribute('transform', `translate(${((1 - ease.out3(s)) * 70).toFixed(1)} 0)`)
    })
    place(FI.an, 0, 116 * (1 - slam(t, Wd('03', 'neuf'))), slam(t, Wd('03', 'neuf')))
    const c = slam(t, Wd('03', 'jugee'))
    place(FI.ch, 0, 330 * (1 - c), c)
    const q = slam(t, Wd('03', 'risque'))
    place(FI.pr, 0, 366 * (1 - q), q)
  }

  if (cur === 'tribunal') {
    const r = seekTrial(t)
    cine = r.cine
    if (r.cine > 0) light = 1 - 0.8 * r.cine
  }

  if (cur === 'vote') {
    const u = t - SEC.vote.t0
    frame(gVote, 540, 960, 1.0 + 0.012 * u, 540 + sx, 960 + sy)
    VO.sol.update(t, { x: 540, y: 1012, scale: 0.8, brows: 'worried', look: [0.15 * Math.sin(t), 0], lids: 0.05, tilt: 2 * Math.sin(t * 0.8), turn: 0.1 * Math.sin(t * 0.7), seed: 2.6, breathe: 1.4 })
    VO.bars.setAttribute('transform', `translate(${(sx * 0.6).toFixed(1)} 0)`)
    VO.beam.setAttribute('opacity', (0.9 + 0.1 * Math.sin(t * 1.7)).toFixed(3))
    for (const d of VO.dust) {
      const y = (((d.y - d.v * t) % 1500) + 1500) % 1500
      d.e.setAttribute('cx', (d.x + Math.sin(t * 0.7 + d.f) * 24).toFixed(1))
      d.e.setAttribute('cy', (150 + y).toFixed(1))
      d.e.setAttribute('opacity', (0.8 * Math.sin((Math.PI * y) / 1500) * (0.6 + 0.4 * Math.sin(t * 2 + d.f))).toFixed(3))
    }
  }

  wash.setAttribute('fill', GRADE[cur][0])
  wash.setAttribute('opacity', GRADE[cur][1])
  vig.setAttribute('opacity', light.toFixed(3))
  bas.setAttribute('opacity', light.toFixed(3))

  // Transitions : un flash pour la preuve, un balayage en biais au changement de voix.
  let f = 0
  for (const s of [...C.sections.filter((x) => x.cut === 'flash'), { t0: T_VERT }, { t0: T_SAISIE }, { t0: E('06') - 0.02 }]) if (t >= s.t0 && t < s.t0 + 0.28) f = Math.max(f, 0.95 * (1 - (t - s.t0) / 0.28) ** 2)
  for (const [t0, a] of IMPACTS) if (a >= 12 && t >= t0 && t < t0 + 0.12) f = Math.max(f, (a / 60) * (1 - (t - t0) / 0.12))
  // Le bouton : un éclair vert, plus doux que les autres.
  const vert = t >= T_VERT && t < T_VERT + 0.28
  flash.setAttribute('fill', vert ? '#7dffb8' : '#fff')
  flash.setAttribute('opacity', (f * (vert ? 0.45 : 1)).toFixed(3))
  updateTags(t)
  const w = C.lines.find((l) => t >= l.start - 0.05 && t < l.start + l.dur && l.who !== 'narrateur')
  who.textContent = w ? (w.who === 'procureur' ? 'LE PROCUREUR' : 'L’AVOCAT DE LA DÉFENSE') : ''
  who.className = `tag who ${w ? w.who : ''}`
  who.style.visibility = w && cine < 0.5 ? '' : 'hidden'
  who.style.transform = 'translate(540px, 1326px) translate(-50%, -50%)'
  rec.el.classList.toggle('off', Math.sin(t * 8) < 0)
  updateCaptions(t)
  updateGrain(t)
}

// Grain fin, renouvelé 24 fois par seconde.
const GW = 540
const GH = 960
const grainC = document.createElement('canvas')
grainC.width = GW
grainC.height = GH
grainC.className = 'grain'
stage.append(grainC)
const gctx = grainC.getContext('2d')
const plates = []
for (let k = 0; k < 6; k++) {
  const r = rng(k + 3)
  const im = gctx.createImageData(GW, GH)
  for (let i = 0; i < im.data.length; i += 4) {
    im.data[i] = im.data[i + 1] = im.data[i + 2] = (r() + r()) * 127
    im.data[i + 3] = 20
  }
  plates.push(im)
}
let plate = -1
function updateGrain(t) {
  const k = Math.floor(t * 24) % plates.length
  if (k !== plate) gctx.putImageData(plates[(plate = k)], 0, 0)
}

const ready = (async () => {
  await document.fonts.ready
  await document.fonts.load('900 80px "Figtree Variable"')
  seek(0)
})()
window.__promo = { ready, seek, duration: C.duration, fps: FPS }
