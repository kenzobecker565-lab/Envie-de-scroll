/**
 * ============================================================================
 *  « Affaire Classée ? » — Incendie (1080 × 1920, 60 images/s)
 * ============================================================================
 *  Première affaire dans le rendu « HD » de la chaîne : personnages en aplats
 *  francs (ombre nette, liseré de lumière, mains, bouche calée sur les
 *  voyelles), décors complets et fenêtre illustrée qui s'ouvre en plein écran
 *  aux moments forts. À recopier pour les épisodes suivants :
 *    kit.js         dégradés, volumes, halos
 *    personnage.js  les personnages et le bébé
 *    decors.js      les tableaux et les petites scènes d'encart
 *    main.js        la caméra, les transitions, le texte
 *
 *  Un bébé ne respire plus, l'ambulance est à quarante minutes. Solène,
 *  opératrice aux urgences, tape « incendie » : le camion des pompiers, lui,
 *  est à quatre minutes. Onze minutes plus tard, un vrai feu.
 *
 *  Tout est une fonction du temps : window.__promo.seek(t) dispose l'instant t.
 */

import { clamp, ease, lerp, prog, rng } from '../engine.js'
import { FPS, HEIGHT as H, WIDTH as W, makeCues } from './cues.js'
import { G, clip, defs, glow, lg, mono, rg, soft, svg, txt, vol } from './kit.js'
import { makePerson } from './personnage.js'
import { SOLENE, birthday, control, court, fire, hands, mapScene, nursery, recording, room, sentence, software, street, terminal } from './decors.js'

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

const T_RESP = Wd('01', 'narrive')
const T_TEL = Wd('01', 'telephone')
const T_AMB = Wd('01', 'ambulance')
const T_TAPE = Wd('02', 'tape')
const T_INC = Wd('02', 'incendie')
const T_AUC = Wd('02', 'aucun')
const T_RED = T_INC + 0.42
const T_BOUG = Wd('13', 'souffler') + 0.12 // la bougie s'éteint sur « souffler »

// Fenêtre illustrée. `full` : [début, fin] du plein écran.
const WIN = { x: 70, y: 330, w: 940, h: 510 }
const LINES = C.lines.filter((l) => l.start >= SEC.tribunal.t0 - 0.5 && l.start < SEC.tribunal.t1)

// ----------------------------------------------------------- 1 · la chambre

const gChambre = svg('g', {}, root)
const NUR = nursery(gChambre)
const split = clip([['path', { d: '' }]])
const gSplit = svg('g', { 'clip-path': split.url }, gChambre)
const CTRL = control(gSplit)
const divGlow = svg('path', { fill: 'none', stroke: '#59d8ff', 'stroke-width': 60, opacity: 0.35, style: 'mix-blend-mode:screen' }, gChambre)
const divLine = svg('path', { fill: 'none', stroke: '#fff', 'stroke-width': 12 }, gChambre)
const onde = svg('path', { fill: 'none', stroke: '#8ff0ff', 'stroke-width': 7, 'stroke-linejoin': 'round' }, gChambre)

// ------------------------------------------------------------ 2 · l'écran

const gEcran = svg('g', {}, root)
const TERM = terminal(gEcran)
const recG = svg('g', {}, gEcran)

// ------------------------------------------------------------- 3 · la fiche

const gFiche = svg('g', {}, root)
const FI = (() => {
  svg('rect', { x: -400, y: -400, width: 1900, height: 2800, fill: lg([[0, '#3a2230'], [0.5, '#24141f'], [1, '#0d070e']]) }, gFiche)
  for (let k = 0; k < 9; k++) svg('path', { d: `M -400 ${-60 + k * 250} C 200 ${-90 + k * 250} 800 ${-20 + k * 250} 1500 ${-70 + k * 250}`, fill: 'none', stroke: '#0d070e', 'stroke-width': 10, opacity: 0.55 }, gFiche)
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
  const sol = makePerson(pg, { ...SOLENE, rim: '#ffffff' })
  for (const [c, w] of [['#6d7690', 13], ['#dfe6f4', 6]]) svg('path', { d: 'M -20 -160 V -250 A 24 24 0 0 1 28 -250 V -140 A 15 15 0 0 1 -2 -140 V -224', fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, ph)
  const rows = [['SOLÈNE', 208, -300, 92, '#172656'], ['38 ANS', 208, -200, 72, '#172656'], ['OPÉRATRICE', 208, -104, 52, '#5a4a3c'], ['AUX URGENCES', 208, -46, 48, '#5a4a3c']].map(([s, x, y, px, c]) => {
    const g = svg('g', {}, p)
    txt(g, s, { x, y, 'font-size': px, fill: c })
    return g
  })
  const an = svg('g', {}, p)
  svg('rect', { x: -380, y: 62, width: 760, height: 108, rx: 18, fill: '#e6f4ea', stroke: '#2f9f6a', 'stroke-width': 6 }, an)
  txt(an, '11 ANS · 0 INCIDENT', { y: 137, 'font-size': 62, fill: '#1f7a4e' })
  const ch = svg('g', {}, p)
  svg('rect', { x: -380, y: 206, width: 760, height: 250, rx: 22, fill: lg([[0, '#ff5a5f'], [1, '#b3142a']]) }, ch)
  txt(ch, 'JUGÉE POUR FAUSSE ALERTE', { y: 272, 'font-size': 46, fill: '#ffe3df' })
  const pr = svg('g', {}, ch)
  txt(pr, 'RISQUE 2 ANS', { y: 404, 'font-size': 108, fill: '#fff' })
  return { card, sol, rows, an, ch, pr }
})()

// ------------------------------------------------------------ 4 · le procès

const gTrib = svg('g', {}, root)
const PRO = court(gTrib, 'proc')
const AVO = court(gTrib, 'avo')
const hot = svg('rect', { x: -100, y: -100, width: 1280, height: 2120, fill: rg([[0, '#ff3a3a', 0], [0.6, '#c4142a', 0.35], [1, '#7a0a1c', 0.85]]), opacity: 0 }, gTrib)
const winShadow = svg('rect', { fill: '#03020c', opacity: 0.45 }, gTrib)
const winBack = svg('rect', { fill: '#0a0c1e' }, gTrib)
const wc = clip([['rect', {}]])
const winG = svg('g', { 'clip-path': wc.url }, gTrib)
const winHalo = svg('rect', { fill: 'none', 'stroke-width': 34, opacity: 0.28, style: 'mix-blend-mode:screen' }, gTrib)
const winEdge = svg('rect', { fill: 'none', 'stroke-width': 9 }, gTrib)
/** Un tableau dans la fenêtre. `big` : décor de 1080 × 1920, avec son cadrage. */
const tab = (make) => {
  const g = svg('g', { display: 'none' }, winG)
  return { g, s: make(g) }
}
const TAB = {
  camion: tab(street), levres: tab(nursery), feu: tab(fire), fete: tab(birthday),
  carte: tab(mapScene), audio: tab(recording), mains: tab(hands), logiciel: tab(software),
  salle: tab((g) => room(g)), appels: tab((g) => room(g, true)), peine: tab(sentence),
}

// ------------------------------------------------------------- 5 · le vote

const gVote = svg('g', {}, root)
const VO = (() => {
  svg('rect', { x: -400, y: -400, width: 1900, height: 2800, fill: lg([[0, '#2a3a9a'], [0.5, '#2c3c9c'], [1, '#0e1238']]) }, gVote)
  for (let j = 0; j < 17; j++) for (let i = 0; i < 7; i++) svg('rect', { x: -120 + i * 200 + (j % 2) * 100, y: j * 118, width: 192, height: 110, rx: 10, fill: '#4256c0', opacity: 0.4 }, gVote)
  const beam = svg('path', { d: 'M 380 -40 L 700 -40 L 1130 1900 L -50 1900 Z', fill: lg([[0, '#cfe0ff', 0.55], [0.7, '#cfe0ff', 0.1], [1, '#cfe0ff', 0]]), style: 'mix-blend-mode:screen' }, gVote)
  glow(gVote, 540, 980, 620, '#7f9cff', 0.5)
  const actor = svg('g', {}, gVote)
  const sol = makePerson(actor, { ...SOLENE, rim: '#cfe0ff' })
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
const slabG = svg('g', {}, root)
const slabs = [0, 1, 2].map(() => svg('path', { d: 'M -900 -200 L 900 -200 L 500 2120 L -1300 2120 Z' }, slabG))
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

cards([[0, 'UN BÉBÉ DE 3 MOIS', 'pill', 76], [T_RESP - 0.06, 'IL NE RESPIRE PLUS BIEN', 'white', 62], [T_TEL - 0.06, 'LES URGENCES RÉPONDENT', 'pill', 60], [T_AMB - 0.06, 'AMBULANCE : 40 MIN', 'stamp', 70]], SEC.accueil.t1 - 0.1)
cards([[S('02') + 0.02, 'L’OPÉRATRICE TAPE…', 'pill', 68], [Wd('02', 'seul') - 0.06, 'UN SEUL MOT', 'white', 96], [T_AUC - 0.08, 'IL N’Y AVAIT AUCUN FEU', 'stamp', 58]], SEC.ecran.t1 - 0.1)
cards([[Wd('03', 'jugee') - 0.05, 'JUGÉE', 'stamp', 96]], SEC.fiche.t1 - 0.1)

const duel = (id, list) => cards(list.map(([word, ...r]) => [word ? Wd(id, ...[].concat(word)) - 0.06 : S(id) + 0.05, ...r]), E(id) + 0.05)
duel('04', [[null, 'ELLE A ENVOYÉ LES POMPIERS', 'pill', 52], ['nexistait', 'POUR UN FEU INVENTÉ', 'white', 66], ['seul', 'LE SEUL CAMION DE LA VILLE', 'stamp', 50]])
duel('05', [[null, 'LE SEUL CAMION, OUI', 'pill', 64], ['quatre', 'À 4 MIN DU BÉBÉ', 'white', 82], ['quarante', 'L’AMBULANCE : 40 MIN', 'stamp', 62]])
duel('06', [[null, '11 MINUTES PLUS TARD', 'pill', 60], ['vrai', 'UN VRAI FEU', 'white', 100], ['camion', 'PLUS DE CAMION', 'stamp', 74], ['attendu', 'IL A ATTENDU 19 MINUTES', 'white', 60]])
duel('07', [[null, 'LES LÈVRES BLEUES', 'pill', 72], ['trois', 'DIT 3 FOIS AU TÉLÉPHONE', 'white', 58], ['enregistre', 'TOUT EST ENREGISTRÉ', 'stamp', 58]])
duel('08', [[null, 'MARC DELMAS, BOULANGER', 'pill', 56], ['mains', 'LES 2 MAINS BRÛLÉES', 'white', 66], ['plus', 'PLUS JAMAIS DE PAIN', 'stamp', 60]])
duel('09', [[null, '« NON PRIORITAIRE » ?', 'pill', 66], ['logiciel', 'CLASSÉ PAR UN LOGICIEL', 'white', 60], ['pas', 'PAS PAR UN MÉDECIN', 'stamp', 62]])
duel('10', [[null, 'UN MÉDECIN ?', 'pill', 80], ['meme', 'DANS LA MÊME SALLE', 'white', 68], ['trois', 'À 3 MÈTRES D’ELLE', 'stamp', 66]])
duel('11', [[null, 'APPELÉ 2 FOIS', 'pill', 82], ['deja', 'DÉJÀ EN LIGNE', 'white', 86], ['arret', 'UN ARRÊT CARDIAQUE', 'stamp', 60]])
duel('12', [[null, 'LES SECOURS DES UNS…', 'pill', 60], ['donner', '…DONNÉS AUX AUTRES', 'white', 66], ['requiers', 'LE PROCUREUR REQUIERT', 'stamp', 54]])
duel('13', [[null, '1 AN AVEC SURSIS', 'pill', 72], ['bebe', 'POUR UN BÉBÉ', 'white', 90], ['premiere', 'QUI A EU 1 AN', 'stamp', 80]])

const big = tag('TU ES LE JURÉ', 'big white', { t0: Wd('14', 'jure') - 0.15, y: 320, from: 1.4, dur: 0.5 })
big.el.style.fontSize = '116px'
tag('COUPABLE', 'vote red', { t0: Wd('14', 'coupable') - 0.1, y: 498, rot: -3 })
tag('NON COUPABLE', 'vote blue', { t0: Wd('14', 'coupable', 1) - 0.1, y: 706, rot: 2 })
tag('<span class="plus">+</span> ABONNE-TOI', 'subscribe', { t0: Wd('14', 'abonne') - 0.1, y: 1190 })
tag('LE VERDICT DEMAIN · 20 H', 'pill yellow', { t0: Wd('14', 'tombe') - 0.1, y: 1320 }).el.style.fontSize = '50px'

const rec = tag('<i></i> REC · POSTE 04', 'rec', { t0: SEC.ecran.t0, t1: SEC.ecran.t1 - 0.15, x: 540, y: 1236, from: 1, dur: 0.2 })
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
  [T_AMB - 0.06, 14], [T_RED, 20], [T_AUC - 0.08, 14], [Wd('03', 'jugee') - 0.05, 16],
  [Wd('04', 'seul') - 0.06, 14], [Wd('05', 'quatre') - 0.06, 12], [Wd('05', 'quarante') - 0.06, 14],
  [Wd('06', 'vrai') - 0.06, 22], [Wd('06', 'camion') - 0.06, 14], [Wd('07', 'enregistre') - 0.06, 14],
  [Wd('08', 'mains') - 0.06, 18], [Wd('08', 'plus') - 0.06, 14], [Wd('09', 'logiciel') - 0.06, 14], [Wd('09', 'pas') - 0.06, 12],
  [Wd('10', 'trois') - 0.06, 14], [Wd('11', 'arret') - 0.06, 14], [Wd('12', 'requiers') - 0.06, 20], [Wd('14', 'jure') - 0.15, 8],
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

const BROW = { '04': 'determined', '05': 'neutral', '06': 'angry', '07': 'worried', '08': 'sad', '09': 'surprised', 10: 'determined', 11: 'neutral', 12: 'angry', 13: 'determined' }
const HAND = { '04': 'open', '05': 'open', '06': 'point', '07': 'open', '08': 'open', '09': 'point', 10: 'point', 11: 'open', 12: 'point', 13: 'open' }
/** Ce que montre la fenêtre : [instant, tableau, cadrage {cx, cy, z}, plein écran]. */
const REEL = {
  '04': [[S('04') - 0.3, 'camion', { cx: 540, cy: 1010, z: 0.88 }, [S('04') - 0.3, Wd('04', 'nexistait') - 0.05]]],
  '05': [[S('05') - 0.1, 'carte']],
  '06': [[Wd('06', 'vrai') - 0.32, 'feu', { cx: 560, cy: 800, z: 0.87 }, [Wd('06', 'vrai') - 0.3, E('06') + 0.3]]],
  '07': [[S('07') - 0.3, 'levres', { cx: 380, cy: 1225, z: 2.1 }, [S('07') - 0.3, Wd('07', 'mere') - 0.12], { cx: 470, cy: 1110, z: 1.32 }], [Wd('07', 'mere') + 0.02, 'audio']],
  '08': [[S('08') - 0.1, 'mains']],
  '09': [[S('09') - 0.1, 'logiciel']],
  10: [[S('10') - 0.1, 'salle']],
  11: [[S('11') - 0.1, 'appels']],
  12: [[Wd('12', 'requiers') - 0.35, 'peine']],
  13: [[S('13') - 0.1, 'peine'], [Wd('13', 'bebe') - 0.3, 'fete', { cx: 540, cy: 1000, z: 0.9 }, [Wd('13', 'bebe') - 0.28, E('13') + 1]]],
}
const TABARGS = {
  camion: (t) => [{ x: lerp(420, 560, ease.out3(prog(t, S('04') - 0.3, 1.6))) }],
  levres: () => [],
  feu: (t) => [{ marcX: lerp(860, 800, prog(t, Wd('06', 'marc'), 1.5, ease.io2)), alone: prog(t, Wd('06', 'camion') - 0.1, 0.3), waitIn: ease.back(2)(clamp((t - Wd('06', 'attendu') + 0.1) / 0.3)), wait: prog(t, Wd('06', 'attendu'), Wd('06', 'dix') - Wd('06', 'attendu') + 0.3) }],
  fete: () => [{ blow: T_BOUG }],
  carte: () => [{ t0: S('05') - 0.1, a: Wd('05', 'quatre'), b: Wd('05', 'quarante') }],
  audio: () => [{ times: [Wd('07', 'trois') - 0.2, Wd('07', 'trois') + 0.05, Wd('07', 'fois') + 0.1] }],
  mains: () => [{ t0: Wd('08', 'boulanger') }],
  logiciel: () => [{ t0: S('09'), a: Wd('09', 'non'), b: Wd('09', 'pas') }],
  salle: () => [{ t0: S('10'), b: Wd('10', 'trois') }],
  appels: () => [{ t0: S('11'), a: Wd('11', 'deux'), b: Wd('11', 'fois'), c: Wd('11', 'arret') }],
  peine: (t) => [{ a: t > S('13') - 0.2 ? S('13') - 2 : Wd('12', 'an') }],
}

function setRect(el, r, grow = 0, dy = 0) {
  el.setAttribute('x', (r.x - grow).toFixed(1))
  el.setAttribute('y', (r.y - grow + dy).toFixed(1))
  el.setAttribute('width', Math.max(0, r.w + 2 * grow).toFixed(1))
  el.setAttribute('height', Math.max(0, r.h + 2 * grow).toFixed(1))
  el.setAttribute('rx', Math.max(0, r.rx + grow).toFixed(1))
}

function seekTrial(t) {
  const l = LINES.findLast((x) => t >= x.start - 0.12) ?? LINES[0]
  const id = l.id.slice(0, 2)
  const isP = l.who === 'procureur'
  show(PRO.g, isP)
  show(AVO.g, !isP)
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
  const both = id === '13'
  D.who.update(t, {
    x: 540, y: 1206 + 6 * punch, scale: 1.12, ...m, brows: BROW[id],
    look: [0.25 * Math.sin(t * 0.8), prog(t, l.start + 0.5, 0.2) * (1 - prog(t, l.start + 1.0, 0.2)) * -0.7],
    turn: (isP ? 0.16 : -0.16) + 0.14 * Math.sin(t * 0.9 + 1), tilt: 2.4 * Math.sin(t * 1.25) + (isP ? -1 : 1) * 1.2 * m.mouth, nod: 0.1 * m.mouth + 0.12 * punch,
    armR: isP || both ? arm : null, armL: !isP ? (both ? [arm[0] - 0.03, arm[1] - 0.1] : arm) : null,
    handR: HAND[id], handL: HAND[id], wristR: 8 * beat, wristL: -8 * beat, seed: isP ? 0.5 : 1.7, lean: 0.7 * Math.sin(t * 0.7),
  })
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
  T.s.update(t, ...(TABARGS[name](t) ?? []))
  const cxr = r.x + r.w / 2
  const cyr = r.y + r.h / 2
  if (shot) {
    const f = shotFull ?? { cx: 540, cy: 960, z: 1.0 }
    const push = 1 + 0.018 * (t - t0)
    const zz = lerp(shot.z * inn, f.z, k) * push
    frame(T.g, lerp(shot.cx, f.cx, k), lerp(shot.cy, f.cy, k), zz, cxr + sx * k, cyr + sy * k)
  } else frame(T.g, 0, 0, (r.w / 920) * (1 + 0.012 * (t - t0)), cxr, cyr)
  return { cine: k, id }
}

// ------------------------------------------------------------------ l'instant t

const GR = [gChambre, gEcran, gFiche, gTrib, gVote]
const IDS = ['accueil', 'ecran', 'fiche', 'tribunal', 'vote']
const GRADE = { accueil: ['#2a2aff', 0.05], ecran: ['#00b8ff', 0.04], fiche: ['#ff8a3a', 0.05], tribunal: ['#000', 0], vote: ['#3a5aff', 0.05] }
const SWEEPS = [
  [SEC.tribunal.t0, ['#2f48c8', '#8fa8ff', '#fff']],
  ...LINES.slice(1).map((l) => [l.start - 0.12, l.who === 'procureur' ? ['#c4242f', '#ff7a6e', '#fff'] : ['#b8384a', '#ffb24a', '#fff']]),
  [SEC.vote.t0, ['#2f48c8', '#8fa8ff', '#fff']],
]

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  const cur = C.sections.findLast((s) => t >= s.t0).id
  IDS.forEach((id, i) => show(GR[i], id === cur))
  const [sx, sy] = shakeAt(t)
  let light = 1

  if (cur === 'accueil') {
    // Un seul tableau, tenu : on part serré sur le bébé, on recule jusqu'à la
    // mère. Puis la salle des urgences monte par le bas, à l'autre bout du fil.
    const pull = prog(t, 0.5, 2.0, ease.io3)
    const k = prog(t, T_TEL - 0.25, 0.6, ease.io4)
    const cx = lerp(lerp(400, 540, pull), 520, k)
    const cy = lerp(lerp(1130, 960, pull), 985, k)
    const z = lerp(lerp(1.75, 1.04, pull) * (1 + 0.012 * t), 0.87 * (1 + 0.012 * (t - T_TEL)), k)
    frame(NUR.g, cx, cy, z, 540 + sx, lerp(960, 640, k) + sy, lerp(-1.6, 0, pull))
    NUR.update(t)
    show(gSplit, k > 0)
    for (const e of [divGlow, divLine, onde]) show(e, k > 0)
    if (k > 0) {
      const yl = lerp(2150, 1000, k)
      const yr = lerp(2010, 880, k)
      const d = `M -20 ${yl} L 1100 ${yr}`
      split.els[0].setAttribute('d', `${d} L 1100 2000 L -20 2000 Z`)
      divLine.setAttribute('d', d)
      divGlow.setAttribute('d', d)
      let o = ''
      for (let i = 0; i <= 70; i++) {
        const u = i / 70
        const a = 26 * Math.sin(Math.PI * u) * Math.sin(i * 1.3 + t * 30) * (0.4 + 0.6 * Math.abs(Math.sin(t * 11 + i * 0.4)))
        o += `${i ? 'L' : 'M'} ${lerp(-20, 1100, u).toFixed(1)} ${(lerp(yl, yr, u) + a).toFixed(1)} `
      }
      onde.setAttribute('d', o)
      frame(CTRL.g, 540, 1180, 1.05 * (1 + 0.02 * (t - T_TEL)), 540 + sx, lerp(2200, 1196, k) + sy)
      const talk = t > T_AMB - 0.05 && t < E('01') ? lips('narrateur', t) : { mouth: 0, wide: 0 }
      CTRL.update(t, { ...talk })
    }
  }

  if (cur === 'ecran') {
    const a = prog(t, SEC.ecran.t0, 1.0, ease.out3)
    const p = prog(t, T_TAPE - 0.3, T_INC - T_TAPE + 0.6, ease.io2)
    const o = prog(t, T_RED + 0.1, 0.7, ease.io3)
    const z = lerp(lerp(1.0, 1.05, a), 1.07, p) - 0.05 * o
    frame(TERM.g, 540, lerp(lerp(960, 940, a), 930, p), z * (1 + 0.008 * (t - SEC.ecran.t0)), 540 + sx, 960 + sy, lerp(1.6, 0, a) - 0.8 * p * (1 - o))
    TERM.update(t, { T0: T_TAPE - 0.1, T1: T_INC + 0.36, red: prog(t, T_RED, 0.12), sent: prog(t, T_RED + 0.22, 0.3) })
  }

  if (cur === 'fiche') {
    const u = t - SEC.fiche.t0
    const a = ease.out4(clamp(u / 0.5))
    frame(gFiche, 540, 960, 1.0 + 0.014 * u, 540 + sx, 960 + sy)
    place(FI.card, 540, lerp(2300, 880, a), 0.93, lerp(14, -2.2, a) + 0.4 * Math.sin(t))
    FI.sol.update(t, { x: 4, y: 74, scale: 0.72, brows: 'worried', look: [0.2, 0], turn: 0.1, seed: 0.8 })
    ;['solene', 'trente', 'operatrice', 'urgences'].forEach((w, k) => {
      const s = clamp((t - Wd('03', w) + 0.1) / 0.25)
      FI.rows[k].setAttribute('opacity', s)
      FI.rows[k].setAttribute('transform', `translate(${((1 - ease.out3(s)) * 70).toFixed(1)} 0)`)
    })
    place(FI.an, 0, 116 * (1 - slam(t, Wd('03', 'onze'))), slam(t, Wd('03', 'onze')))
    const c = slam(t, Wd('03', 'jugee'))
    place(FI.ch, 0, 330 * (1 - c), c)
    const q = slam(t, Wd('03', 'risque'))
    place(FI.pr, 0, 366 * (1 - q), q)
  }

  if (cur === 'tribunal') {
    const r = seekTrial(t)
    if (r.id === '13') light = 1 - 0.75 * r.cine
  }

  if (cur === 'vote') {
    const u = t - SEC.vote.t0
    frame(gVote, 540, 960, 1.0 + 0.012 * u, 540 + sx, 960 + sy)
    VO.sol.update(t, { x: 540, y: 1108, scale: 0.8, brows: 'worried', look: [0.15 * Math.sin(t), 0], lids: 0.05, tilt: 2 * Math.sin(t * 0.8), turn: 0.1 * Math.sin(t * 0.7), seed: 2.6, breathe: 1.4 })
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
  for (const s of C.sections.filter((x) => x.cut === 'flash')) if (t >= s.t0 && t < s.t0 + 0.28) f = Math.max(f, 0.95 * (1 - (t - s.t0) / 0.28) ** 2)
  for (const [t0, a] of IMPACTS) if (a >= 12 && t >= t0 && t < t0 + 0.12) f = Math.max(f, (a / 60) * (1 - (t - t0) / 0.12))
  if (t >= T_BOUG && t < T_BOUG + 0.25) f = Math.max(f, 0.3 * (1 - (t - T_BOUG) / 0.25))
  flash.setAttribute('opacity', f.toFixed(3))
  let sw = null
  for (const s of SWEEPS) if (Math.abs(t - s[0]) < 0.24) sw = s
  show(slabG, !!sw)
  if (sw) {
    const q = (t - sw[0]) / 0.22
    slabs.forEach((e, i) => {
      const o = [1, 0, 2][i]
      const p = q + (1 - o) * 0.05
      // Au milieu, la dalle couvre tout l'écran : la coupe se fait dessous.
      const x = p < 0 ? lerp(740, 2900, ease.in2(clamp(-p))) : lerp(740, -1500, ease.in2(clamp(p)))
      e.setAttribute('fill', [sw[1][1], sw[1][2], sw[1][0]][i])
      e.setAttribute('transform', `translate(${x.toFixed(1)} 0)`)
    })
  }

  updateTags(t)
  rec.el.classList.toggle('off', t % 1 > 0.55)
  const w = C.lines.find((l) => t >= l.start - 0.05 && t < l.start + l.dur && l.who !== 'narrateur')
  who.textContent = w ? (w.who === 'procureur' ? 'LE PROCUREUR' : 'L’AVOCAT DE LA DÉFENSE') : ''
  who.className = `tag who ${w ? w.who : ''}`
  who.style.visibility = w ? '' : 'hidden'
  who.style.transform = 'translate(540px, 1326px) translate(-50%, -50%)'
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
