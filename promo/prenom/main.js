/**
 * ============================================================================
 *  « Affaire Classée ? » — le prénom (≈ 88 s, 1080 × 1920) — satire d'un racisme ridicule
 * ============================================================================
 *  Style A : motion design 2D vectoriel en SVG, gros sous-titres animés.
 *
 *  1. Les deux messages : « Déjà loué » pour Moussa, « Visite demain » pour
 *     « Thomas », dix minutes plus tard. Bernard et Moussa dès la première image.
 *  2. La vidéo de la visite (cadre REC) : la porte s'ouvre… « Ah. C'est loué. »
 *  3. Sa fiche : 62 ans, propriétaire… tampon « JUGÉ ».
 *  4. Le procès (un accessoire par réplique, coupes rapides).
 *  5. Le vote, puis le nouvel appel à l'abonnement : une fausse carte de
 *     profil, un doigt qui appuie sur le « + », confettis, « ABONNÉ », la carte
 *     de juré officiel tamponnée « VALIDÉ », puis « À TOI DE JOUER ».
 *
 *  Tout est une fonction du temps : window.__promo.seek(t) dessine l'instant t.
 */

import { clamp, ease, lerp, prog, rng } from '../engine.js'
import { FPS, HEIGHT as H, WIDTH as W, makeCues } from './cues.js'
import { makePerson } from './personnage.js'

const timeline = await (await fetch('timeline.json')).json()
const C = makeCues(timeline)
const { S, E, W: Wd } = C
const SEC = Object.fromEntries(C.sections.map((s) => [s.id, s]))
const LIP = await (await fetch('levres.json')).json().catch(() => ({}))
function mouthOf(who, t) {
  const l = C.lines.find((x) => x.who === who && t >= x.start && t < x.start + x.dur + 0.1)
  if (!l) return 0
  const env = LIP[l.id] ?? []
  const i = (t - l.start) * 60
  const a = env[Math.floor(i)] ?? 0
  const b = env[Math.floor(i) + 1] ?? 0
  return a + (b - a) * (i % 1)
}
const speaking = (who, t) => C.lines.some((l) => l.who === who && t >= l.start && t < l.start + l.dur)

// ------------------------------------------------------------------ outils

const NS = 'http://www.w3.org/2000/svg'
function svg(tag, attrs = {}, parent = null) {
  const el = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
  if (parent) parent.append(el)
  return el
}
const txt = (parent, s, attrs) => {
  const el = svg('text', { 'text-anchor': 'middle', 'font-family': 'Figtree Variable', 'font-weight': 900, ...attrs }, parent)
  el.textContent = s
  return el
}
const back = ease.back(1.8)
const popS = (t, t0, t1 = Infinity, dur = 0.4) => {
  const a = t < t0 ? 0 : back(clamp((t - t0) / dur))
  const b = t1 === Infinity ? 1 : 1 - ease.in3(clamp((t - t1) / 0.25))
  return Math.max(0, a * b)
}
const place = (el, x, y, s = 1, r = 0) => el.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${Math.max(0.001, s)})`)
const show = (el, on) => el.setAttribute('display', on ? 'inline' : 'none')

// ------------------------------------------------------------------ la scène

const stage = document.getElementById('stage')
const root = svg('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, stage)
const defs = svg('defs', {}, root)
const grad = (id, stops, attrs = {}) => {
  const g = svg(attrs.r ? 'radialGradient' : 'linearGradient', { id, ...attrs }, defs)
  for (const [o, c, a = 1] of stops) svg('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g)
}
grad('nightFire', [[0, '#1a0f2a'], [0.55, '#5a1f1a'], [1, '#c4501c']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('fireGlow', [[0, '#ffb347', 0.75], [0.5, '#ff6a1f', 0.25], [1, '#ff6a1f', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('glowRed', [[0, '#ff2a3d', 0.85], [1, '#ff2a3d', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('glowBlue', [[0, '#2f6bff', 0.85], [1, '#2f6bff', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
grad('shopLight', [[0, '#d9f0ff', 0.35], [1, '#d9f0ff', 0]], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('aisle', [[0, '#26303f'], [1, '#0d1118']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('nuit', [[0, '#0b1230'], [0.6, '#1d2a5c'], [1, '#2a3350']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('garage', [[0, '#1b2130'], [0.6, '#2b3344'], [1, '#11151d']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('store', [[0, '#3a4766'], [0.6, '#232b40'], [1, '#141824']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('cctv', [[0, '#2c3a33'], [1, '#121a16']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('court', [[0, '#27305a'], [1, '#121733']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('courtRed', [[0, '#5a1f1a'], [1, '#1e0b08']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('courtDark', [[0, '#141a33'], [1, '#05070f']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('spot', [[0, '#bcd2ff', 0.38], [1, '#bcd2ff', 0]], { cx: 0.5, cy: 0.35, r: 0.55 })
grad('beam', [[0, '#ffe7b0', 0.45], [1, '#ffe7b0', 0]], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('desk', [[0, '#9a6542'], [1, '#6a3f26']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('bar', [[0, '#9aa6c4'], [0.5, '#e6ecff'], [1, '#6c7896']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('vignette', [[0.55, '#000', 0], [1, '#000', 0.6]], { cx: 0.5, cy: 0.45, r: 0.75 })
{
  const p = svg('pattern', { id: 'dots', width: 22, height: 22, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(30)' }, defs)
  svg('circle', { cx: 11, cy: 11, r: 4, fill: '#ffffff' }, p)
}

const scenes = []
function scene(id, build) {
  const sec = SEC[id]
  const g = svg('g', {}, root)
  const L = { far: svg('g', {}, g), mid: svg('g', {}, g), actor: svg('g', {}, g), front: svg('g', {}, g), fx: svg('g', {}, g) }
  const s = { ...sec, g, L, ...build(L, sec) }
  scenes.push(s)
  return s
}
const bg = (L, fill) => svg('rect', { x: -800, y: -800, width: W + 1600, height: H + 1600, fill }, L.far)

// Position (dans le repère du personnage) de la main d'un bras [épaule, coude] (voir personnage.js).
function handLocal([sh, el], side) {
  const a1 = Math.PI / 2 - side * sh
  const ex = side * 200 + Math.cos(a1) * 170
  const ey = 70 + Math.sin(a1) * 170
  const a2 = Math.PI / 2 - side * (sh + el)
  return [ex + Math.cos(a2) * 194, ey + Math.sin(a2) * 194]
}
const handAt = (x, y, s, arm, side) => {
  const [hx, hy] = handLocal(arm, side)
  return [x + hx * s, y + hy * s]
}

// Ici, la défense plaide pour le raciste : un avocat à l'air bien installé.
const PROC = { robe: '#c43a2f', hair: 'short', hairColor: '#1d140e', skin: '#c68a5e', iris: '#2b1d12' }
const AVO = { robe: '#23262f', jabot: true, hair: 'slick', hairColor: '#9a9a9a', skin: '#f0c4a0', iris: '#3b5b8a' }
const BERNARD = { robe: '#8a7a5a', jabot: false, collar: '#e5e7eb', hair: 'slick', hairColor: '#cfcfcf', skin: '#f2c4a0', iris: '#3b5b8a' }
const BERNARD_BOX = { ...BERNARD, robe: '#6b7280' }
const MOUSSA = { robe: '#1d3557', jabot: false, collar: '#ffffff', hair: 'short', hairColor: '#1d140e', beard: true, skin: '#5a3a24', iris: '#2b1d12' }

// Une bulle de messagerie.
function bulle(parent, { x = 0, y = 0, w = 300, h = 74, me = false, lines = [], who = '', heure = '' }) {
  const g = svg('g', { transform: `translate(${x} ${y})` }, parent)
  svg('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 22, fill: me ? '#3b82f6' : '#ffffff', stroke: '#10121a', 'stroke-width': 3 }, g)
  if (who) txt(g, who, { x: -w / 2 + 16, y: -h / 2 - 10, 'font-size': 18, fill: '#6b7280', 'text-anchor': 'start' })
  lines.forEach((l, k) => txt(g, l, { x: 0, y: -h / 2 + 38 + k * 34, 'font-size': 29, fill: me ? '#fff' : '#10121a', 'font-weight': 800 }))
  if (heure) txt(g, heure, { x: w / 2 - 12, y: h / 2 - 8, 'font-size': 15, fill: me ? '#dbe7ff' : '#9aa3b5', 'text-anchor': 'end', 'font-weight': 700 })
  return g
}
// Le téléphone de Bernard : les deux conversations.
function telephone(parent) {
  const g = svg('g', {}, parent)
  svg('rect', { x: -200, y: -330, width: 400, height: 660, rx: 46, fill: '#10121a' }, g)
  svg('rect', { x: -178, y: -300, width: 356, height: 600, rx: 24, fill: '#eef2f8' }, g)
  svg('rect', { x: -178, y: -300, width: 356, height: 70, rx: 24, fill: '#1d2130' }, g)
  txt(g, 'ANNONCE · T3 · 890 €', { x: 0, y: -256, 'font-size': 22, fill: '#fff' })
  g.b = [
    bulle(g, { x: -15, y: -172, w: 316, lines: ['Bonjour, le T3 est', 'toujours dispo ?'], h: 100, who: 'MOUSSA D.', heure: '14:02' }),
    bulle(g, { x: 60, y: -78, w: 220, lines: ['Déjà loué.'], h: 62, me: true, heure: '14:02' }),
    bulle(g, { x: -15, y: 45, w: 316, lines: ['Bonjour, le T3 est', 'toujours dispo ?'], h: 100, who: 'THOMAS M.', heure: '14:12' }),
    bulle(g, { x: 45, y: 172, w: 250, lines: ['Oui ! Visite', 'demain 10 h ?'], h: 100, me: true, heure: '14:12' }),
  ]
  g.dix = svg('g', { transform: 'translate(0 -20)' }, g)
  svg('rect', { x: -90, y: -20, width: 180, height: 40, rx: 20, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 3 }, g.dix)
  txt(g.dix, '+ 10 MIN', { x: 0, y: 10, 'font-size': 28, fill: '#10121a' })
  return g
}

// 1 · Le hook : deux messages, dix minutes d'écart.
const EMEUTE = scene('emeute', (L) => {
  svg('rect', { x: -400, y: -400, width: 980, height: H + 800, fill: '#e9dcc0' }, L.far)
  svg('rect', { x: 580, y: -400, width: 900, height: H + 800, fill: '#2f4f7a' }, L.far)
  svg('rect', { x: 560, y: -400, width: 40, height: H + 800, fill: '#10121a' }, L.far)
  // Chez Bernard : le panneau « À LOUER ».
  const pan = svg('g', { transform: 'translate(150 640) rotate(-4)' }, L.far)
  svg('rect', { x: -110, y: -60, width: 220, height: 120, rx: 10, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 6 }, pan)
  txt(pan, 'À LOUER', { x: 0, y: 16, 'font-size': 42, fill: '#c43a2f' })
  // Chez Moussa : un bureau, un diplôme.
  svg('rect', { x: 780, y: 560, width: 200, height: 140, rx: 8, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 6 }, L.far)
  txt(L.far, 'DIPLÔME', { x: 880, y: 615, 'font-size': 26, fill: '#1d2a5c' })
  txt(L.far, 'D’INGÉNIEUR', { x: 880, y: 650, 'font-size': 22, fill: '#1d2a5c' })
  svg('rect', { x: -400, y: 1310, width: W + 800, height: 1000, fill: '#3a3f4a' }, L.far)
  const bernard = makePerson(L.actor, BERNARD)
  const moussa = makePerson(L.actor, MOUSSA)
  const tel = svg('g', {}, L.fx)
  const T = telephone(tel)
  return { bernard, moussa, tel, T }
})

// 2 · La vidéo de la visite : la porte, « Ah. C'est loué. »
const VIDEO = scene('video', (L) => {
  svg('rect', { x: -400, y: -400, width: W + 800, height: H + 800, fill: '#c9b89a' }, L.far)
  for (let x = -400; x < W + 400; x += 120) svg('rect', { x, y: -400, width: 6, height: H + 800, fill: '#b8a688' }, L.far)
  svg('rect', { x: 290, y: 560, width: 500, height: 900, fill: '#5a3a2a', stroke: '#10121a', 'stroke-width': 10 }, L.far)
  svg('rect', { x: 310, y: 580, width: 460, height: 880, fill: '#2a2440' }, L.far)
  svg('rect', { x: -400, y: 1440, width: W + 800, height: 1000, fill: '#7a6a58' }, L.far)
  const bernard = makePerson(L.mid, BERNARD)
  // La porte qui s'ouvre et se referme.
  const porte = svg('g', {}, L.mid)
  svg('rect', { x: 0, y: 0, width: 460, height: 880, fill: '#8a5a3a', stroke: '#10121a', 'stroke-width': 8 }, porte)
  svg('rect', { x: 40, y: 60, width: 380, height: 300, rx: 10, fill: 'none', stroke: '#6a4428', 'stroke-width': 10 }, porte)
  svg('rect', { x: 40, y: 440, width: 380, height: 380, rx: 10, fill: 'none', stroke: '#6a4428', 'stroke-width': 10 }, porte)
  svg('circle', { cx: 400, cy: 460, r: 18, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 4 }, porte)
  svg('rect', { x: 160, y: 130, width: 140, height: 50, rx: 8, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 4 }, porte)
  txt(porte, 'M. B.', { x: 230, y: 166, 'font-size': 30, fill: '#10121a' })
  // Le paillasson « BIENVENUE ».
  const mat = svg('g', { transform: 'translate(540 1510)' }, L.front)
  svg('rect', { x: -230, y: -50, width: 460, height: 100, rx: 14, fill: '#a0703a', stroke: '#10121a', 'stroke-width': 6 }, mat)
  txt(mat, 'BIENVENUE', { x: 0, y: 20, 'font-size': 56, fill: '#5a3a1a' })
  // Le dossier dans la main de Moussa (premier plan).
  const dossier = svg('g', { transform: 'translate(860 1660) rotate(-12)' }, L.front)
  svg('rect', { x: -150, y: -110, width: 300, height: 220, rx: 14, fill: '#3b82f6', stroke: '#10121a', 'stroke-width': 7 }, dossier)
  txt(dossier, 'DOSSIER', { x: 0, y: -10, 'font-size': 46, fill: '#fff' })
  txt(dossier, 'COMPLET', { x: 0, y: 44, 'font-size': 36, fill: '#d0ffd8' })
  svg('circle', { cx: 120, cy: 120, r: 70, fill: '#5a3a24' }, dossier)
  for (let y = -200; y < H + 200; y += 12) svg('rect', { x: -400, y, width: W + 800, height: 3, fill: '#000', opacity: 0.12 }, L.fx)
  const ring = svg('circle', { cx: 0, cy: 0, r: 150, fill: 'none', stroke: '#e5484d', 'stroke-width': 12, 'stroke-dasharray': 950, 'stroke-dashoffset': 950 }, L.fx)
  return { bernard, porte, ring }
})

// 3 · Sa fiche : la photo, les mentions, puis « JUGÉ ».
const FICHE = scene('fiche', (L) => {
  bg(L, '#0b0d14')
  svg('circle', { cx: 540, cy: 900, r: 820, fill: '#232a40', opacity: 0.7 }, L.far)
  const card = svg('g', {}, L.mid)
  svg('rect', { x: -420, y: -560, width: 840, height: 1120, rx: 30, fill: '#fbf8f0' }, card)
  svg('rect', { x: -420, y: -560, width: 840, height: 120, rx: 30, fill: '#1d2a5c' }, card)
  txt(card, 'FICHE · PRÉVENU', { x: 0, y: -480, 'font-size': 48, fill: '#fff' })
  svg('rect', { x: -170, y: -400, width: 340, height: 380, rx: 16, fill: '#c9d6e8' }, card)
  const photo = svg('g', { 'clip-path': 'url(#photoClip)' }, card)
  const clip = svg('clipPath', { id: 'photoClip' }, defs)
  svg('rect', { x: -170, y: -400, width: 340, height: 380, rx: 16 }, clip)
  const ines = makePerson(photo, BERNARD)
  const rows = ['BERNARD', '62 ANS', '6 APPARTEMENTS', 'CASIER VIERGE'].map((s, k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 60 + k * 100, 'font-size': k === 0 ? 76 : 56, fill: '#1d2a5c' })
    return g
  })
  return { card, ines, rows }
})

// 4 · Le procès : chaque réplique a son plan et son accessoire.
const TRIB = scene('tribunal', (L) => {
  const procBg = svg('g', {}, L.far)
  svg('rect', { x: -600, y: -600, width: W + 1200, height: H + 1200, fill: 'url(#court)' }, procBg)
  svg('path', { d: 'M 640 220 L 640 760 L 960 760 L 960 220 A 160 160 0 0 0 640 220 Z', fill: '#3b4a86' }, procBg)
  svg('path', { d: 'M 800 120 L 800 760 M 640 450 L 960 450', stroke: '#27305a', 'stroke-width': 18 }, procBg)
  svg('path', { d: 'M 640 260 L 960 260 L 700 1900 L -200 1900 Z', fill: 'url(#beam)', opacity: 0.5 }, procBg)
  for (let i = 0; i < 9; i++) svg('rect', { x: -200 + i * 180, y: 900, width: 150, height: 1100, rx: 12, fill: '#1a2147', opacity: 0.9 }, procBg)
  const avoBg = svg('g', {}, L.far)
  svg('rect', { x: -600, y: -600, width: W + 1200, height: H + 1200, fill: 'url(#courtRed)' }, avoBg)
  const r = rng(9)
  for (let i = 0; i < 16; i++) svg('circle', { cx: r() * W, cy: 200 + r() * 1100, r: 30 + r() * 90, fill: '#ffb36b', opacity: 0.06 + r() * 0.08 }, avoBg)
  for (let i = 0; i < 6; i++) svg('circle', { cx: 60 + i * 200, cy: 1180, r: 70, fill: '#2a120a' }, avoBg)
  svg('rect', { x: -100, y: 1200, width: W + 200, height: 400, fill: '#2a120a' }, avoBg)
  const hotBg = svg('g', {}, L.far)
  const hotFill = svg('rect', { x: -800, y: -800, width: W + 1600, height: H + 1600, fill: '#b3232b' }, hotBg)
  svg('rect', { x: -800, y: -800, width: W + 1600, height: H + 1600, fill: 'url(#dots)', opacity: 0.12 }, hotBg)
  const proc = makePerson(L.actor, PROC)
  const avo = makePerson(L.actor, AVO)
  svg('rect', { x: -300, y: 1790, width: W + 600, height: 500, fill: 'url(#desk)' }, L.front)
  svg('rect', { x: -300, y: 1780, width: W + 600, height: 26, rx: 10, fill: '#b07a52' }, L.front)
  const P = svg('g', {}, L.fx)
  const prop = (build) => {
    const g = svg('g', { display: 'none' }, P)
    build(g)
    return g
  }
  // Le dossier de Moussa : parfait, refusé en dix minutes.
  const dossier = prop((g) => {
    svg('rect', { x: -280, y: -300, width: 560, height: 600, rx: 16, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 8 }, g)
    svg('rect', { x: -250, y: -270, width: 160, height: 190, rx: 10, fill: '#c9d6e8' }, g)
    const cl = svg('clipPath', { id: 'dosClip' }, defs)
    svg('rect', { x: -250, y: -270, width: 160, height: 190, rx: 10 }, cl)
    const ph = svg('g', { 'clip-path': 'url(#dosClip)' }, g)
    g.m = makePerson(ph, MOUSSA)
    txt(g, 'MOUSSA D.', { x: -60, y: -210, 'font-size': 46, fill: '#1d2a5c', 'text-anchor': 'start' })
    txt(g, '29 ANS', { x: -60, y: -150, 'font-size': 36, fill: '#6b7280', 'text-anchor': 'start' })
    g.rows = ['INGÉNIEUR · CDI', 'SALAIRE : 3 × LE LOYER', 'GARANT : OUI', 'AVIS D’IMPOSITION : OUI'].map((s, k) => {
      const r = svg('g', {}, g)
      svg('circle', { cx: -230, cy: -20 + k * 70, r: 18, fill: '#12a150' }, r)
      txt(r, s, { x: -195, y: -8 + k * 70, 'font-size': 34, fill: '#10121a', 'text-anchor': 'start' })
      return r
    })
    g.stamp = svg('g', { transform: 'translate(40 220) rotate(-10)' }, g)
    svg('rect', { x: -220, y: -55, width: 440, height: 110, rx: 14, fill: 'rgba(255,255,255,0.9)', stroke: '#e5484d', 'stroke-width': 10 }, g.stamp)
    txt(g.stamp, 'REFUSÉ · 10 MIN', { x: 0, y: 24, 'font-size': 60, fill: '#e5484d' })
  })
  // Le panneau « LOUÉ » qui se décolle.
  const panneau = prop((g) => {
    svg('rect', { x: -12, y: 0, width: 24, height: 330, fill: '#9aa3b5' }, g)
    svg('rect', { x: -300, y: -200, width: 600, height: 230, rx: 16, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 8 }, g)
    txt(g, 'À LOUER', { x: 0, y: -50, 'font-size': 110, fill: '#c43a2f' })
    g.sticker = svg('g', { transform: 'translate(0 -80) rotate(-8)' }, g)
    svg('rect', { x: -220, y: -60, width: 440, height: 120, rx: 12, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 6 }, g.sticker)
    txt(g.sticker, 'LOUÉ', { x: 0, y: 30, 'font-size': 84, fill: '#fff' })
  })
  // Les deux conversations, côte à côte.
  const deux = prop((g) => {
    for (const [k, nom, rep, h] of [[-1, 'MOUSSA D.', 'Déjà loué.', '14:02'], [1, 'THOMAS M.', 'Visite demain !', '14:12']]) {
      const c = svg('g', { transform: `translate(${k * 175} 0)` }, g)
      svg('rect', { x: -160, y: -260, width: 320, height: 520, rx: 30, fill: '#10121a' }, c)
      svg('rect', { x: -144, y: -236, width: 288, height: 472, rx: 18, fill: '#eef2f8' }, c)
      txt(c, nom, { x: 0, y: -190, 'font-size': 30, fill: '#1d2a5c' })
      svg('rect', { x: -110, y: -150, width: 220, height: 110, rx: 12, fill: '#3b82f6' }, c)
      txt(c, 'DOSSIER', { x: 0, y: -100, 'font-size': 30, fill: '#fff' })
      txt(c, 'IDENTIQUE', { x: 0, y: -62, 'font-size': 26, fill: '#dbe7ff' })
      c.rep = bulle(c, { x: 0, y: 60, w: 250, lines: [rep], h: 60, me: true, heure: h })
      c.rep.querySelector('rect').setAttribute('fill', k < 0 ? '#e5484d' : '#12a150')
    }
    txt(g, '=', { x: 0, y: -80, 'font-size': 120, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 8, 'paint-order': 'stroke' })
  })
  // La boîte aux lettres et son étiquette.
  const boite = prop((g) => {
    svg('rect', { x: -230, y: -200, width: 460, height: 400, rx: 18, fill: '#2f7a52', stroke: '#10121a', 'stroke-width': 8 }, g)
    svg('rect', { x: -160, y: -140, width: 320, height: 30, rx: 10, fill: '#10121a' }, g)
    g.tag = svg('g', { transform: 'translate(0 30)' }, g)
    svg('rect', { x: -170, y: -45, width: 340, height: 90, rx: 8, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 5 }, g.tag)
    g.nom = txt(g.tag, 'MOUSSA D.', { x: 0, y: 18, 'font-size': 50, fill: '#1d2a5c' })
    g.regle = svg('g', { transform: 'translate(0 120)' }, g)
    svg('rect', { x: -200, y: -20, width: 400, height: 40, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 4 }, g.regle)
    for (let k = 0; k <= 20; k++) svg('rect', { x: -200 + k * 20, y: -20, width: 3, height: k % 5 ? 14 : 24, fill: '#10121a' }, g.regle)
  })
  // Les lettres : six contre six.
  const lettres = prop((g) => {
    g.rows = ['MOUSSA', 'THOMAS'].map((mot, r) => {
      const row = svg('g', { transform: `translate(0 ${r * 170 - 90})` }, g)
      ;[...mot].forEach((c, k) => {
        const tile = svg('g', { transform: `translate(${-250 + k * 100} 0)` }, row)
        svg('rect', { x: -44, y: -60, width: 88, height: 120, rx: 12, fill: r ? '#dbe7ff' : '#ffe7b0', stroke: '#10121a', 'stroke-width': 6 }, tile)
        txt(tile, c, { x: 0, y: 26, 'font-size': 76, fill: '#10121a' })
      })
      txt(row, '= 6', { x: 400, y: 26, 'font-size': 70, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 8, 'paint-order': 'stroke' })
      return row
    })
  })
  // L'immeuble : les voisins derrière les rideaux.
  const voisins = prop((g) => {
    svg('rect', { x: -300, y: -320, width: 600, height: 640, fill: '#d9c8a8', stroke: '#10121a', 'stroke-width': 8 }, g)
    g.eyes = []
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const x = -200 + c * 200
      const y = -220 + r * 200
      svg('rect', { x: x - 70, y: y - 70, width: 140, height: 140, fill: '#2a2440', stroke: '#10121a', 'stroke-width': 6 }, g)
      svg('path', { d: `M ${x - 70} ${y - 70} L ${x - 10} ${y - 70} Q ${x - 30} ${y} ${x - 10} ${y + 70} L ${x - 70} ${y + 70} Z`, fill: '#f6b8c8' }, g)
      const e = svg('g', { transform: `translate(${x + 10} ${y - 10})` }, g)
      for (const dx of [-14, 14]) {
        svg('circle', { cx: dx, cy: 0, r: 12, fill: '#fff' }, e)
        svg('circle', { cx: dx + 3, cy: 0, r: 6, fill: '#10121a' }, e)
      }
      g.eyes.push(e)
    }
  })
  // « Raciste pour rendre service » : 3 ans, 45 000 €.
  const peine = prop((g) => {
    svg('rect', { x: -300, y: -260, width: 600, height: 520, rx: 20, fill: '#1d2130', stroke: '#10121a', 'stroke-width': 8 }, g)
    txt(g, '3 ANS', { x: 0, y: 40, 'font-size': 170, fill: '#e5484d' })
    for (let i = 0; i < 6; i++) svg('rect', { x: -270 + i * 104, y: -260, width: 22, height: 520, rx: 11, fill: 'url(#bar)' }, g)
    g.amende = svg('g', { transform: 'translate(40 190) rotate(-8)' }, g)
    svg('rect', { x: -210, y: -50, width: 420, height: 100, rx: 14, fill: '#ffffff', stroke: '#e5484d', 'stroke-width': 10 }, g.amende)
    txt(g.amende, '+ 45 000 €', { x: 0, y: 24, 'font-size': 64, fill: '#e5484d' })
  })
  // Le couscous du jeudi.
  const couscous = prop((g) => {
    svg('ellipse', { cx: 0, cy: 100, rx: 300, ry: 90, fill: '#c43a2f', stroke: '#10121a', 'stroke-width': 8 }, g)
    svg('ellipse', { cx: 0, cy: 70, rx: 250, ry: 70, fill: '#f2d28a' }, g)
    const r = rng(3)
    for (let k = 0; k < 40; k++) svg('circle', { cx: (r() - 0.5) * 440, cy: 70 + (r() - 0.5) * 100, r: 4, fill: '#e0b04a' }, g)
    for (const [x, c] of [[-80, '#ff9e4f'], [20, '#2fd27a'], [110, '#ff9e4f']]) svg('ellipse', { cx: x, cy: 40, rx: 50, ry: 22, fill: c, stroke: '#10121a', 'stroke-width': 4 }, g)
    g.cal = svg('g', { transform: 'translate(0 -170) rotate(4)' }, g)
    svg('rect', { x: -130, y: -90, width: 260, height: 180, rx: 14, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 6 }, g.cal)
    svg('rect', { x: -130, y: -90, width: 260, height: 50, rx: 14, fill: '#c43a2f' }, g.cal)
    txt(g.cal, 'JEUDI', { x: 0, y: 40, 'font-size': 64, fill: '#10121a' })
  })
  // Même dossier, même salaire, même sourire.
  const memes = prop((g) => {
    g.labs = []
    for (const [k, skin, lab] of [[-1, '#5a3a24', 'REFUSÉ'], [1, '#f2c4a0', 'ACCEPTÉ']]) {
      const c = svg('g', { transform: `translate(${k * 170} 0)` }, g)
      svg('rect', { x: -150, y: -260, width: 300, height: 520, rx: 20, fill: '#fbf8f0', stroke: '#10121a', 'stroke-width': 7 }, c)
      svg('circle', { cx: 0, cy: -130, r: 70, fill: skin, stroke: '#10121a', 'stroke-width': 5 }, c)
      svg('path', { d: 'M -30 -110 Q 0 -86 30 -110', fill: 'none', stroke: '#10121a', 'stroke-width': 6, 'stroke-linecap': 'round' }, c)
      for (let i = 0; i < 3; i++) svg('rect', { x: -110, y: -20 + i * 50, width: 220, height: 18, rx: 9, fill: '#c9d6e8' }, c)
      c.lab = svg('g', { transform: 'translate(0 190) rotate(-8)' }, c)
      svg('rect', { x: -120, y: -40, width: 240, height: 80, rx: 12, fill: '#fff', stroke: k < 0 ? '#e5484d' : '#12a150', 'stroke-width': 8 }, c.lab)
      txt(c.lab, lab, { x: 0, y: 20, 'font-size': 46, fill: k < 0 ? '#e5484d' : '#12a150' })
      g.labs.push(c.lab)
    }
  })
  // La boulangerie de « Mohamed ».
  const boulangerie = prop((g) => {
    svg('rect', { x: -310, y: -260, width: 620, height: 520, rx: 12, fill: '#f2e6c9', stroke: '#10121a', 'stroke-width': 8 }, g)
    svg('rect', { x: -310, y: -260, width: 620, height: 110, rx: 12, fill: '#2f7a52' }, g)
    txt(g, 'BOULANGERIE', { x: 0, y: -186, 'font-size': 62, fill: '#fff' })
    svg('rect', { x: -260, y: -110, width: 520, height: 280, fill: '#ffe7a0', stroke: '#6a4a20', 'stroke-width': 6 }, g)
    for (let k = 0; k < 5; k++) svg('rect', { x: -230 + k * 100, y: 120, width: 80, height: 30, rx: 15, fill: '#d9a35a', stroke: '#7a4a1a', 'stroke-width': 3 }, g)
    const b = svg('g', { transform: 'translate(0 40)' }, g)
    svg('circle', { cy: -80, r: 46, fill: '#8a5a3a' }, b)
    svg('path', { d: 'M -46 -140 Q 0 -190 46 -140 L 40 -116 L -40 -116 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 4 }, b)
    svg('path', { d: 'M -70 80 L -70 -20 Q -70 -36 0 -36 Q 70 -36 70 -20 L 70 80 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 4 }, b)
    g.badge = svg('g', { transform: 'translate(0 220)' }, g)
    svg('rect', { x: -150, y: -34, width: 300, height: 68, rx: 12, fill: '#fff', stroke: '#10121a', 'stroke-width': 5 }, g.badge)
    txt(g.badge, '« MOHAMED »', { x: 0, y: 14, 'font-size': 40, fill: '#1d2a5c' })
  })
  return { procBg, avoBg, hotBg, hotFill, proc, avo, dossier, panneau, deux, boite, lettres, voisins, peine, couscous, memes, boulangerie }
})

// 5 · Le vote, puis l'appel à l'abonnement : la démo du « + ».
const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, BERNARD_BOX)
  for (let i = 0; i < 9; i++) svg('rect', { x: 20 + i * 130, y: -200, width: 26, height: 2100, rx: 13, fill: 'url(#bar)', opacity: 0.8 }, L.front)
  svg('rect', { x: -100, y: 1700, width: W + 200, height: 400, fill: '#0b0f22' }, L.front)
  // Hors caméra : l'écran d'abonnement.
  const cta = svg('g', {}, L.fx.parentNode)
  const dim = svg('rect', { x: 0, y: 0, width: W, height: H, fill: '#05070f', opacity: 0 }, cta)
  // La carte de profil.
  const card = svg('g', {}, cta)
  svg('rect', { x: -400, y: -340, width: 800, height: 660, rx: 48, fill: '#000', opacity: 0.35, transform: 'translate(0 18)' }, card)
  svg('rect', { x: -400, y: -340, width: 800, height: 660, rx: 48, fill: '#ffffff' }, card)
  const avClip = svg('clipPath', { id: 'avClip' }, defs)
  svg('circle', { cx: 0, cy: -150, r: 140 }, avClip)
  svg('circle', { cx: 0, cy: -150, r: 152, fill: '#fe2c55' }, card)
  svg('circle', { cx: 0, cy: -150, r: 144, fill: '#ffffff' }, card)
  const avatar = svg('image', { x: -140, y: -290, width: 280, height: 280, 'clip-path': 'url(#avClip)', preserveAspectRatio: 'xMidYMid slice' }, card)
  const ripple = [0, 1, 2].map(() => svg('circle', { cx: 0, cy: -10, r: 46, fill: 'none', stroke: '#fe2c55', 'stroke-width': 10, opacity: 0 }, card))
  const plus = svg('g', { transform: 'translate(0 -10)' }, card)
  const plusDisc = svg('circle', { r: 46, fill: '#fe2c55', stroke: '#fff', 'stroke-width': 8 }, plus)
  const plusSign = svg('path', { d: 'M -20 0 L 20 0 M 0 -20 L 0 20', stroke: '#fff', 'stroke-width': 11, 'stroke-linecap': 'round' }, plus)
  const plusCheck = svg('path', { d: 'M -20 2 L -6 16 L 22 -14', fill: 'none', stroke: '#fe2c55', 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, plus)
  txt(card, '@affaireclassee0', { x: 0, y: 108, 'font-size': 60, fill: '#10121a' })
  txt(card, 'Affaire Classée ?', { x: 0, y: 160, 'font-size': 36, fill: '#6b7280', 'font-weight': 700 })
  const btn = svg('g', { transform: 'translate(0 248)' }, card)
  const btnBg = svg('rect', { x: -290, y: -52, width: 580, height: 104, rx: 18, fill: '#fe2c55' }, btn)
  const btnOn = txt(btn, 'S’ABONNER', { x: 0, y: 20, 'font-size': 56, fill: '#fff' })
  const btnDone = svg('g', {}, btn)
  txt(btnDone, 'ABONNÉ', { x: 26, y: 20, 'font-size': 56, fill: '#10121a' })
  svg('path', { d: 'M -150 0 L -130 20 L -96 -18', fill: 'none', stroke: '#12a150', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, btnDone)
  // Les confettis.
  const r = rng(77)
  const confetti = Array.from({ length: 34 }, (_, k) => ({
    el: svg('rect', { x: -9, y: -5, width: 18, height: 10, rx: 3, fill: ['#fe2c55', '#ffd166', '#2fd27a', '#3b82f6', '#ffffff'][k % 5], opacity: 0 }, cta),
    a: r() * Math.PI * 2,
    v: 420 + r() * 520,
    spin: (r() - 0.5) * 1400,
  }))
  // Le doigt qui appuie.
  const finger = svg('g', {}, cta)
  svg('path', { d: 'M -26 0 L -26 -150 Q -26 -178 0 -178 Q 26 -178 26 -150 L 26 -40 L 70 -50 Q 100 -52 104 -24 L 110 60 Q 110 150 40 160 L -30 160 Q -80 150 -90 100 L -110 30 Q -118 4 -92 -2 Q -70 -6 -56 18 L -26 54 Z', fill: '#f2c49b', stroke: '#10121a', 'stroke-width': 7, 'stroke-linejoin': 'round' }, finger)
  svg('path', { d: 'M -16 -150 Q 0 -166 16 -150', fill: 'none', stroke: '#fff', 'stroke-width': 6, opacity: 0.6, 'stroke-linecap': 'round' }, finger)
  // La carte de juré officiel.
  const jure = svg('g', {}, cta)
  svg('rect', { x: -380, y: -120, width: 760, height: 240, rx: 26, fill: '#ffd166', stroke: '#10121a', 'stroke-width': 8 }, jure)
  svg('rect', { x: -380, y: -120, width: 760, height: 46, rx: 22, fill: '#1d2a5c' }, jure)
  txt(jure, 'TRIBUNAL DES ABONNÉS', { x: 0, y: -86, 'font-size': 28, fill: '#ffd166' })
  const jClip = svg('clipPath', { id: 'jClip' }, defs)
  svg('circle', { cx: -270, cy: 30, r: 70 }, jClip)
  svg('circle', { cx: -270, cy: 30, r: 78, fill: '#10121a' }, jure)
  const avatar2 = svg('image', { x: -340, y: -40, width: 140, height: 140, 'clip-path': 'url(#jClip)', preserveAspectRatio: 'xMidYMid slice' }, jure)
  txt(jure, 'CARTE DE', { x: -170, y: -2, 'font-size': 40, fill: '#1d2a5c', 'text-anchor': 'start' })
  txt(jure, 'JURÉ OFFICIEL', { x: -170, y: 66, 'font-size': 58, fill: '#10121a', 'text-anchor': 'start' })
  const valide = svg('g', { transform: 'translate(292 -66) rotate(-12)' }, jure)
  svg('rect', { x: -130, y: -44, width: 260, height: 88, rx: 14, fill: 'rgba(255,255,255,0.85)', stroke: '#12a150', 'stroke-width': 9 }, valide)
  txt(valide, 'VALIDÉ', { x: 0, y: 20, 'font-size': 56, fill: '#12a150' })
  return { actor, cta, dim, card, avatar, avatar2, ripple, plus, plusDisc, plusSign, plusCheck, btnBg, btnOn, btnDone, confetti, finger, jure, valide }
})


// Transitions.
const fxTop = svg('g', {}, root)
const iris = svg('circle', { cx: 540, cy: 960, r: 0, fill: '#ffd166' }, fxTop)
const DOTS = []
for (let y = -1; y < 18; y++) for (let x = -1; x < 10; x++) DOTS.push({ el: svg('circle', { cx: x * 120 + (y % 2) * 60, cy: y * 120, r: 0, fill: '#ffd166' }, fxTop), d: (x + y) * 0.011 })
const flash = svg('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff', opacity: 0 }, fxTop)
svg('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#vignette)' }, root)
// Cadre « vidéo de téléphone ».
const rec = svg('g', { display: 'none' }, root)
svg('rect', { x: 40, y: 140, width: W - 80, height: H - 280, fill: 'none', stroke: '#ffffff', 'stroke-width': 4, opacity: 0.5, rx: 20 }, rec)
const recDot = svg('circle', { cx: 100, cy: 262, r: 16, fill: '#ff3b30' }, rec)
txt(rec, 'REC · VISITE DU T3', { x: 160, y: 274, 'font-size': 32, fill: '#ffffff', 'text-anchor': 'start' })
const recTime = svg('text', { x: W - 90, y: 274, 'text-anchor': 'end', 'font-family': 'DejaVu Sans Mono, monospace', 'font-weight': 700, 'font-size': 34, fill: '#ffffff' }, rec)
const freeze = svg('g', { display: 'none' }, root)
svg('rect', { x: 0, y: 0, width: W, height: H, fill: '#000', opacity: 0.35 }, freeze)

// ------------------------------------------------------------------ le texte (HTML)

const ui = document.getElementById('ui')
const tags = []
function tag(html, cls, { t0, t1 = Infinity, x = 540, y = 400, rot = 0, from = 1.8, dur = 0.3 }) {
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
    const s = T.t0 <= 0 && t < 0.3 ? (t < T.t1 ? 1 : 0) : Math.min(popS(t, T.t0, Infinity, T.dur), t < T.t1 ? 1 : 1 - clamp((t - T.t1) / 0.1))
    T.el.style.visibility = s > 0.01 ? '' : 'hidden'
    if (s <= 0.01) continue
    if (T.update) T.update(t)
    const a = T.t0 <= 0 ? 1 : clamp((t - T.t0) / T.dur)
    const k = lerp(T.from, 1, ease.out3(a)) * Math.min(1, s)
    T.el.style.opacity = Math.min(1, s * 1.5)
    T.el.style.transform = `translate(${T.x}px, ${T.y}px) translate(-50%, -50%) rotate(${T.rot}deg) scale(${k.toFixed(3)})`
  }
}
const fs = (T, px) => ((T.el.style.fontSize = `${px}px`), T)
function counterTag(t0, t1, to, unit, { y = 420, x = 540, fmt = (v) => String(v), dur = 0.7 } = {}) {
  const T = tag(`<span class="num">0</span><span class="unit">${unit}</span>`, 'counter', { t0, t1, y, x, from: 1.3 })
  T.update = (t) => (T.el.querySelector('.num').textContent = fmt(Math.round(to * ease.out3(clamp((t - t0) / dur)))))
  return T
}

// Le hook (titres dans la zone visible de la grille du profil, entre 240 et 1680 px).
const T_CONSOLE = Wd('02', 'loue') - 0.05
fs(tag('MÊME DOSSIER. AUTRE PRÉNOM.', 'pill red', { t0: 0, t1: Wd('01', 'deja') - 0.1, y: 290, rot: -2 }), 54)
fs(tag('« DÉJÀ LOUÉ. »', 'slam white', { t0: Wd('01', 'deja') - 0.06, t1: Wd('01', 'dix') - 0.05, y: 290, rot: -3, from: 2.4, dur: 0.2 }), 110)
tag('10 MINUTES PLUS TARD…', 'pill', { t0: Wd('01', 'dix') - 0.05, t1: Wd('01', 'meme') - 0.1, y: 290, rot: -2 })
fs(tag('LE MÊME DOSSIER, SIGNÉ « THOMAS »', 'pill yellow', { t0: Wd('01', 'meme') - 0.1, t1: Wd('01', 'libre') - 0.1, y: 290, rot: -2 }), 46)
fs(tag('L’APPART EST LIBRE !', 'slam yellow', { t0: Wd('01', 'libre') - 0.06, t1: Wd('01', 'lui') - 0.1, y: 290, rot: -3, from: 2.6, dur: 0.2 }), 100)
fs(tag('C’EST LUI QU’ON JUGE', 'stamp', { t0: Wd('01', 'lui') - 0.05, t1: SEC.emeute.t1, y: 300, rot: -6, from: 2.8, dur: 0.2 }), 80)
fs(tag('MOUSSA SE PRÉSENTE : « THOMAS »', 'pill', { t0: Wd('02', 'moussa') - 0.1, t1: Wd('02', 'regarde') - 0.1, y: 400, rot: -2 }), 48)
tag('IL LE REGARDE DE HAUT EN BAS…', 'pill red', { t0: Wd('02', 'regarde') - 0.1, t1: T_CONSOLE - 0.05, y: 480, rot: -2 }).el.style.fontSize = '48px'
fs(tag('« AH. C’EST LOUÉ. »', 'slam white', { t0: T_CONSOLE, t1: SEC.video.t1, y: 440, rot: -3, from: 2.4, dur: 0.2 }), 100)
fs(tag('JUGÉ', 'stamp', { t0: Wd('03', 'juge') - 0.05, t1: SEC.fiche.t1, y: 1130, rot: -10, from: 2.8, dur: 0.2 }), 150)
// Le badge qui reste à l'écran.
tag('<span class="dot"></span>VERDICT DEMAIN 20 H', 'badge', { t0: 2.9, t1: S('14') - 0.2, y: 192, from: 1.4, dur: 0.35 })
// Le procès.
tag('INGÉNIEUR · CDI', 'pill yellow', { t0: Wd('04', 'ingenieur') - 0.1, t1: Wd('04', 'dossier') - 0.1, y: 290, rot: -2 })
tag('UN DOSSIER PARFAIT…', 'pill', { t0: Wd('04', 'dossier') - 0.1, t1: Wd('04', 'refuse') - 0.1, y: 290, rot: -2 })
fs(tag('REFUSÉ EN 10 MIN.', 'slam white', { t0: Wd('04', 'refuse') - 0.06, t1: E('04') + 0.1, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 100)
tag('« L’APPART ÉTAIT LOUÉ… »', 'pill', { t0: Wd('05', 'lappartement') - 0.1, t1: Wd('05', 'deloue') - 0.1, y: 290, rot: -2 })
fs(tag('« … PUIS DÉ-LOUÉ. »', 'slam yellow', { t0: Wd('05', 'deloue') - 0.06, t1: E('05') + 0.1, y: 310, rot: -3, from: 2.6, dur: 0.2 }), 100)
tag('EN 10 MINUTES ?', 'pill red', { t0: S('06') - 0.05, t1: Wd('06', 'exactement') - 0.1, y: 290, rot: -2 })
fs(tag('LE MÊME DOSSIER.', 'slam white', { t0: Wd('06', 'exactement') - 0.06, t1: E('06') + 0.1, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 110)
tag('« TROP LONG POUR LA BOÎTE AUX LETTRES »', 'pill', { t0: Wd('07', 'boite') - 0.3, t1: Wd('07', 'pas') - 0.1, y: 290, rot: -2 }).el.style.fontSize = '40px'
fs(tag('« PAS DE COULEUR. »', 'slam yellow', { t0: Wd('07', 'pas') - 0.06, t1: E('07') + 0.1, y: 310, rot: -3, from: 2.6, dur: 0.2 }), 104)
fs(tag('6 LETTRES = 6 LETTRES', 'slam white', { t0: Wd('08', 'thomas') - 0.06, t1: Wd('08', 'vous') - 0.1, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 90)
tag('ON MESURE LA BOÎTE ?', 'pill yellow', { t0: Wd('08', 'vous') - 0.1, t1: E('08') + 0.1, y: 290, rot: -2 })
tag('« POUR LE PROTÉGER… »', 'pill', { t0: Wd('09', 'proteger') - 0.2, t1: Wd('09', 'lancienne') - 0.15, y: 290, rot: -2 })
fs(tag('VOISINS « À L’ANCIENNE »', 'slam yellow', { t0: Wd('09', 'lancienne') - 0.1, t1: E('09') + 0.15, y: 310, rot: -3, from: 2.6, dur: 0.2 }), 80)
fs(tag('RACISTE… POUR RENDRE SERVICE.', 'slam white', { t0: Wd('10', 'raciste') - 0.06, t1: Wd('10', 'trois') - 0.1, y: 310, rot: -3, from: 2.4, dur: 0.2 }), 62)
tag('3 ANS + 45 000 €', 'pill red', { t0: Wd('10', 'trois') - 0.1, t1: E('10') + 0.1, y: 290, rot: -2 })
tag('« PAS RACISTE… »', 'pill', { t0: Wd('11', 'raciste') - 0.2, t1: Wd('11', 'couscous') - 0.1, y: 290, rot: -2 })
fs(tag('« COUSCOUS LE JEUDI »', 'slam yellow', { t0: Wd('11', 'couscous') - 0.06, t1: E('11') + 0.2, y: 310, rot: -3, from: 2.6, dur: 0.2 }), 92)
tag('MÊME DOSSIER. MÊME SALAIRE.', 'pill', { t0: S('12') - 0.05, t1: Wd('12', 'seule') - 0.1, y: 300, rot: -2 })
fs(tag('CE N’ÉTAIT PAS LE PRÉNOM.', 'slam white', { t0: Wd('12', 'netait') - 0.06, t1: E('12') + 0.15, y: 320, rot: -3, from: 2.4, dur: 0.2 }), 72)
fs(tag('« UN AMI QUI S’APPELLE MOHAMED »', 'pill yellow', { t0: Wd('13', 'ami') - 0.1, t1: Wd('13', 'boulanger') - 0.15, y: 300, rot: -2 }), 44)
fs(tag('« … SON BOULANGER. »', 'slam yellow', { t0: Wd('13', 'boulanger') - 0.1, t1: E('13') + 0.15, y: 320, rot: -3, from: 3, dur: 0.2 }), 80)
// Le vote en trois choix.
const T_CTA = S('15')
const T_TAP = Wd('15', 'plus') - 0.02
const T_RESET = Wd('15', 'jamais') + 0.7
fs(tag('TU ES LE JURÉ', 'big white', { t0: Wd('14', 'jure') - 0.15, t1: T_CTA, y: 300, from: 1.4, dur: 0.5 }), 110)
fs(tag('1 · RELAXE', 'vote blue', { t0: Wd('14', 'un') - 0.1, t1: T_CTA, y: 480, rot: -2 }), 84)
fs(tag('2 · COUPABLE SANS PRISON', 'vote yellow', { t0: Wd('14', 'deux') - 0.1, t1: T_CTA, y: 650, rot: 2 }), 62)
fs(tag('3 · PRISON', 'vote red', { t0: Wd('14', 'trois') - 0.1, t1: T_CTA, y: 820, rot: -2 }), 84)
fs(tag('ÉCRIS 1, 2 OU 3 EN COMMENTAIRE', 'pill yellow', { t0: Wd('14', 'ecris') - 0.1, t1: T_CTA, y: 975, rot: -1 }), 44)
// L'abonnement.
fs(tag('LE VERDICT : DEMAIN 20 H', 'pill yellow', { t0: Wd('15', 'verdict') - 0.1, y: 250, rot: -1 }), 50)

const who = document.createElement('div')
who.className = 'tag who'
ui.append(who)

// Gros sous-titres animés (pas sur l'appel à s'abonner : le bouton le dit).
const capsEl = document.createElement('div')
capsEl.className = 'caps'
ui.append(capsEl)
const CHUNKS = []
for (const line of C.lines.filter((l) => l.id !== '15-abonne')) {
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
      w.el.style.opacity = s > 0 ? '1' : '0'
      w.el.style.transform = `translateY(${((1 - s) * 30).toFixed(1)}px) scale(${(0.5 + 0.5 * s).toFixed(3)}) rotate(${((1 - s) * -6).toFixed(1)}deg)`
      w.el.classList.toggle('on', t >= w.t - 0.05 && t < w.next - 0.05)
    }
  }
}

// ------------------------------------------------------------------ l'instant t

const IMPACTS = [
  [0.05, 10],
  [Wd('01', 'deja') - 0.06, 16],
  [Wd('01', 'libre') - 0.06, 14],
  [Wd('01', 'lui') - 0.05, 12],
  [T_CONSOLE, 16],
  [Wd('03', 'juge') - 0.05, 16],
  [Wd('04', 'refuse') - 0.06, 14],
  [Wd('05', 'deloue') - 0.06, 10],
  [Wd('06', 'exactement') - 0.06, 12],
  [Wd('07', 'pas') - 0.06, 10],
  [Wd('08', 'thomas') - 0.06, 12],
  [Wd('09', 'lancienne') - 0.1, 10],
  [Wd('10', 'raciste') - 0.06, 14],
  [Wd('11', 'couscous') - 0.06, 10],
  [Wd('12', 'netait') - 0.06, 16],
  [Wd('13', 'boulanger') - 0.1, 14],
  [Wd('14', 'jure') - 0.15, 8],
  [Wd('14', 'un') - 0.1, 5],
  [Wd('14', 'deux') - 0.1, 5],
  [Wd('14', 'trois') - 0.1, 5],
  [T_TAP, 6],
  [Wd('15', 'officiel') - 0.05, 8],
]
function shakeAt(t, base = 2) {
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
function cam(s, t, { zoom = 1, cx = 540, cy = 960, push = 0.02, hand = 2, rot = 0, from = s.t0 } = {}) {
  const [sx, sy] = shakeAt(t, hand)
  const z = zoom * (1 + push * Math.max(0, t - from))
  const par = (k) => `translate(${540 + sx * k} ${960 + sy * k}) rotate(${rot * k}) scale(${1 + (z - 1) * k}) translate(${-cx} ${-cy})`
  s.L.far.setAttribute('transform', par(0.4))
  s.L.mid.setAttribute('transform', par(0.75))
  s.L.actor.setAttribute('transform', par(1))
  s.L.front.setAttribute('transform', par(1.3))
  s.L.fx.setAttribute('transform', par(1))
}
const TLINES = C.lines.filter((l) => l.start >= SEC.tribunal.t0 - 0.5 && l.start < SEC.tribunal.t1)
const trialLine = (t) => [...TLINES].reverse().find((l) => t >= l.start - 0.12) ?? TLINES[0]
const HOT = { 12: '#1d2a5c', 13: '#b3232b' }

function runner(R, t, base = 0) {
  const u = (t - base - R.t0) / R.dur
  const on = u > 0 && u < 1
  R.w.g.setAttribute('display', on ? 'inline' : 'none')
  if (on) R.w.update(lerp(R.from, R.to, u), R.y, R.s, (t - base) * 14)
}

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  for (const s of scenes) s.g.setAttribute('display', t >= s.t0 && t < s.t1 ? 'inline' : 'none')
  const cur = scenes.find((s) => t >= s.t0 && t < s.t1) ?? scenes.at(-1)
  rec.setAttribute('display', cur === VIDEO ? 'inline' : 'none')
  freeze.setAttribute('display', 'none')

  if (cur === EMEUTE) {
    const B = EMEUTE
    cam(B, t, { zoom: 1.0 + 0.06 * prog(t, Wd('01', 'libre') - 0.2, 0.5, ease.io3), cx: 540, cy: 980, push: 0.01, hand: 3 })
    const libre = t > Wd('01', 'libre') - 0.1
    const deja = t > Wd('01', 'deja') - 0.1 && t < Wd('01', 'dix')
    B.bernard.update(t, { x: 140, y: 1180, scale: 0.62, brows: deja ? 'angry' : libre ? 'neutral' : 'neutral', look: [0.6, 0.4], mouth: libre && t < Wd('01', 'libre') + 0.6 ? 0.3 : 0, armR: [0.5, 1.3], armL: [0.15, 0.4], seed: 1.5, headTilt: deja ? -0.15 * Math.sin(t * 14) : 0.04 })
    B.moussa.update(t, { x: 945, y: 1180, scale: 0.62, brows: libre ? 'surprised' : deja ? 'sad' : 'neutral', look: [-0.6, 0.4], armR: [0.15, 0.4], armL: [0.5, 1.3], seed: 2.7, headTilt: libre ? 0.1 : 0 })
    place(B.tel, 540, 770, 1.25, 0)
    const steps = [-1, Wd('01', 'deja') - 0.15, Wd('01', 'meme') - 0.2, Wd('01', 'libre') - 0.2]
    B.T.b.forEach((b, k) => {
      const s = popS(t, steps[k], Infinity, 0.25)
      b.setAttribute('opacity', Math.min(1, s))
      b.setAttribute('transform', `${b.getAttribute('transform').replace(/ scale\([^)]*\)/, '')} scale(${Math.max(0.001, Math.min(1.1, s))})`)
    })
    const d = popS(t, Wd('01', 'dix') - 0.05, Infinity, 0.25)
    B.T.dix.setAttribute('transform', `translate(0 -20) scale(${Math.max(0.001, d)})`)
  }
  if (cur === VIDEO) {
    const B = VIDEO
    const k = t - VIDEO.t0
    const frozen = t >= T_CONSOLE && t < T_CONSOLE + 0.8
    const tt = frozen ? T_CONSOLE : t
    const open = prog(tt, Wd('02', 'ouvre') - 0.3, 0.5, ease.out3) * (1 - prog(tt, T_CONSOLE + 0.85, 0.4, ease.in3))
    const scan = prog(tt, Wd('02', 'regarde') - 0.1, 1.0)
    const seen = tt > Wd('02', 'regarde') - 0.1
    B.bernard.update(tt, { x: 540, y: 1180, scale: 0.85, brows: tt > Wd('02', 'ah') - 0.1 ? 'surprised' : seen ? 'neutral' : 'neutral', look: [0, seen ? lerp(-0.2, 0.9, Math.sin(scan * Math.PI)) : 0], mouth: !seen && open > 0.5 ? 0.35 : (tt > Wd('02', 'ah') - 0.05 && tt < Wd('02', 'loue') + 0.35 ? 0.3 : 0), armR: [0.2, 0.5], armL: [0.6, 1.2], seed: 0.6, headTilt: seen ? 0.06 : 0 })
    // La porte pivote vers la gauche (vue de face : elle s'amincit).
    B.porte.setAttribute('transform', `translate(310 580) scale(${Math.max(0.04, 1 - 0.92 * open)} 1)`)
    const zoomC = frozen ? 0.15 * ease.out3(clamp((t - T_CONSOLE) / 0.2)) : 0
    const focus = prog(tt, Wd('02', 'regarde') - 0.3, 1.2, ease.io3)
    cam(B, tt, { zoom: 1.0 + 0.2 * focus + zoomC, cx: 540, cy: lerp(1000, 960, focus), push: 0.006, hand: 1 })
    place(B.ring, 540, 980, 1, 0)
    B.ring.setAttribute('stroke-dashoffset', 950 * (1 - prog(t, T_CONSOLE + 0.05, 0.4, ease.out3)))
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
    recDot.setAttribute('opacity', Math.floor(t * 2) % 2 ? 0.2 : 1)
    recTime.textContent = `10:00:${String(10 + Math.floor(frozen ? T_CONSOLE - VIDEO.t0 : k)).padStart(2, '0')}`
  }
  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 920, a * 0.95, -2)
    FICHE.ines.update(t, { x: 0, y: -120, scale: 0.62, brows: 'neutral', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['bernard', 'soixantedeux', 'proprietaire', 'aujourdhui']
    FICHE.rows.forEach((g, k) => {
      const s = popS(t, Wd('03', keys[k]) - 0.1, Infinity, 0.3)
      g.setAttribute('opacity', Math.min(1, s))
      g.setAttribute('transform', `translate(0 ${(1 - Math.min(1, s)) * 30})`)
    })
  }
  if (cur === TRIB) {
    const l = trialLine(t)
    const id = l.id.slice(0, 2)
    const isProc = l.who === 'procureur'
    const hot = HOT[id]
    show(TRIB.procBg, isProc && !hot)
    show(TRIB.avoBg, !isProc && !hot)
    show(TRIB.hotBg, !!hot)
    if (hot) TRIB.hotFill.setAttribute('fill', hot)
    show(TRIB.proc.root, isProc)
    show(TRIB.avo.root, !isProc)
    const last = l.words.findLast((w, i) => i > 0 && /[.!?…]$/.test(l.words[i - 1].w)) ?? l.words[0]
    const punch = hot ? prog(t, l.start - 0.1, 0.25, ease.out3) + 0.6 * prog(t, last.t - 0.1, 0.25, ease.out3) : l.words.length > 6 ? prog(t, last.t - 0.15, 0.25, ease.out3) : 0
    cam(TRIB, t, { zoom: lerp(1.0, 1.14, punch), cy: lerp(980, 900, Math.min(1, punch)), push: 0.025, from: l.start - 0.12 })
    const sp = speaking(l.who, t)
    const beat = Math.sin(t * 5.3) * 0.5 + Math.sin(t * 2.1) * 0.5
    const P = isProc ? TRIB.proc : TRIB.avo
    const m = mouthOf(l.who, t)
    P.update(t, {
      x: 540,
      y: 1170,
      scale: 1.4,
      mouth: m,
      brows: isProc ? (['08', '10', '12'].includes(id) ? 'angry' : 'determined') : ['07', '13'].includes(id) ? 'sad' : ['11'].includes(id) ? 'determined' : 'neutral',
      look: [0, 0],
      armR: [0.35 + (sp ? 0.25 * m + 0.12 * beat : 0), 1.0 + (sp ? 0.3 * beat : 0)],
      armL: [0.25 + (sp ? 0.1 * beat : 0), 1.2 + (sp ? 0.25 * Math.sin(t * 4.1) : 0)],
      seed: isProc ? 0.5 : 1.7,
      headTilt: 0.04 * Math.sin(t * 1.2),
    })
    const prop = (el, on, t0, t1, x, y, s, r = 0) => {
      const v = on ? popS(t, t0, t1, 0.35) : 0
      show(el, v > 0.01)
      if (v > 0.01) place(el, x, y + 8 * Math.sin(t * 2), v * s, r)
      return v
    }
    if (prop(TRIB.dossier, id === '04', S('04') - 0.05, E('04') + 0.05, 540, 600, 0.7, -2) > 0) {
      TRIB.dossier.m.update(t, { x: 0, y: 150, scale: 0.42, brows: 'neutral', look: [0, 0], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 3 })
      TRIB.dossier.rows.forEach((r, k) => r.setAttribute('opacity', t > Wd('04', 'ingenieur') - 0.1 + k * 0.45 ? 1 : 0))
      const s = popS(t, Wd('04', 'refuse') - 0.06, Infinity, 0.22)
      TRIB.dossier.stamp.setAttribute('transform', `translate(40 220) rotate(-10) scale(${Math.max(0.001, lerp(2.2, 1, Math.min(1, s)) * (s > 0.01 ? 1 : 0))})`)
    }
    if (prop(TRIB.panneau, id === '05', S('05') - 0.05, E('05') + 0.05, 540, 585, 0.66) > 0) {
      const f = prog(t, Wd('05', 'deloue') - 0.2, 0.6, ease.in3)
      TRIB.panneau.sticker.setAttribute('transform', `translate(${60 * f} ${-80 + 520 * f}) rotate(${-8 + 70 * f})`)
      TRIB.panneau.sticker.setAttribute('opacity', 1 - f * 0.6)
    }
    if (prop(TRIB.deux, id === '06', S('06') - 0.05, E('06') + 0.05, 540, 610, 0.78) > 0) {}
    if (prop(TRIB.boite, id === '07', Wd('07', 'prenom') - 0.2, E('07') + 0.05, 540, 610, 0.74) > 0) {}
    if (prop(TRIB.lettres, id === '08', S('08') - 0.05, E('08') + 0.05, 500, 600, 0.75) > 0) {
      TRIB.lettres.rows.forEach((r, k) => r.setAttribute('opacity', k === 0 || t > Wd('08', 'thomas') - 0.2 ? 1 : 0))
    }
    if (prop(TRIB.voisins, id === '09', Wd('09', 'voisins') - 0.2, E('09') + 0.05, 540, 610, 0.62) > 0) {
      TRIB.voisins.eyes.forEach((e, k) => e.setAttribute('opacity', t > Wd('09', 'voisins') + k * 0.12 ? 1 : 0))
    }
    if (prop(TRIB.peine, id === '10', Wd('10', 'trois') - 0.15, E('10') + 0.05, 540, 560, 0.56) > 0) {
      const s = popS(t, Wd('10', 'quarantecinq') - 0.1, Infinity, 0.25)
      TRIB.peine.amende.setAttribute('transform', `translate(40 190) rotate(-8) scale(${Math.max(0.001, s)})`)
    }
    prop(TRIB.couscous, id === '11', Wd('11', 'couscous') - 0.25, E('11') + 0.05, 540, 600, 0.7)
    if (prop(TRIB.memes, id === '12', S('12') - 0.05, E('12') + 0.05, 540, 590, 0.62) > 0) {
      TRIB.memes.labs.forEach((l) => l.setAttribute('opacity', t > Wd('12', 'sourire') - 0.1 ? 1 : 0))
    }
    if (prop(TRIB.boulangerie, id === '13', Wd('13', 'ami') - 0.2, E('13') + 0.05, 540, 580, 0.6, 3) > 0) TRIB.boulangerie.badge.setAttribute('opacity', t > Wd('13', 'mohamed') - 0.1 ? 1 : 0)
  }
  if (cur === VOTE) {
    cam(VOTE, t, { zoom: 1.0, cy: 1000, push: 0.015 })
    VOTE.actor.update(t, { x: 540, y: 1360, scale: 1.1, brows: 'sad', look: [0, -0.2], armR: [0.1, 0.8], armL: [0.1, 0.8], seed: 2.6, headNod: 0.05 })
    VOTE.dim.setAttribute('opacity', 0.72 * prog(t, T_CTA - 0.1, 0.4, ease.out3))
    const cIn = popS(t, Wd('15', 'tombe') - 0.1, Infinity, 0.45)
    show(VOTE.card, cIn > 0.01)
    const reset = t > T_RESET
    const pulse = reset ? 1 + 0.06 * Math.max(0, Math.sin((t - T_RESET) * 7)) : 1
    place(VOTE.card, 540, 800, cIn * 0.95, 0)
    // Le doigt arrive, appuie sur le +, repart.
    const fin = prog(t, Wd('15', 'appuie') - 0.1, T_TAP - Wd('15', 'appuie') + 0.05, ease.io3)
    const out = prog(t, T_TAP + 0.35, 0.4, ease.in3)
    const press = t > T_TAP - 0.06 && t < T_TAP + 0.14 ? 0.86 : 1
    show(VOTE.finger, fin > 0.01 && out < 0.99)
    const fsc = 0.9 * press
    place(VOTE.finger, lerp(940, 540, fin) + 380 * out, lerp(1700, 790 + 178 * fsc, fin) + 600 * out, fsc, lerp(-25, 0, fin))
    const done = t > T_TAP + 0.06 && !reset
    VOTE.plusSign.setAttribute('opacity', done ? 0 : 1)
    VOTE.plusCheck.setAttribute('opacity', done ? 1 : 0)
    VOTE.plusDisc.setAttribute('fill', done ? '#ffffff' : '#fe2c55')
    VOTE.plus.setAttribute('transform', `translate(0 -10) scale(${(done ? 1 + 0.25 * Math.exp(-(t - T_TAP) * 6) : pulse).toFixed(3)})`)
    VOTE.btnBg.setAttribute('fill', done ? '#e5e7eb' : '#fe2c55')
    show(VOTE.btnOn, !done)
    show(VOTE.btnDone, done)
    VOTE.ripple.forEach((c, k) => {
      const base = reset ? T_RESET + Math.floor((t - T_RESET) / 1.2) * 1.2 : T_TAP
      const u = (t - base - k * 0.12) / 0.7
      const on = t > T_TAP && u > 0 && u < 1
      c.setAttribute('opacity', on ? (1 - u) * 0.8 : 0)
      c.setAttribute('r', 46 + 120 * u)
    })
    for (const p of VOTE.confetti) {
      const u = t - T_TAP
      const on = u > 0 && u < 1.6
      p.el.setAttribute('opacity', on ? Math.min(1, 2 * (1.6 - u)) : 0)
      if (!on) continue
      const x = 540 + Math.cos(p.a) * p.v * u
      const y = 790 + Math.sin(p.a) * p.v * u + 900 * u * u
      p.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(p.spin * u).toFixed(0)})`)
    }
    // La carte de juré.
    const j = prog(t, Wd('15', 'jure') - 0.2, 0.4, ease.out3)
    show(VOTE.jure, j > 0.01)
    place(VOTE.jure, 540, lerp(2100, 1330, j), 0.92, lerp(8, -3, j))
    const v = popS(t, Wd('15', 'officiel') - 0.05, Infinity, 0.22)
    VOTE.valide.setAttribute('transform', `translate(292 -66) rotate(-12) scale(${Math.max(0.001, lerp(2.4, 0.72, Math.min(1, v)) * (v > 0.01 ? 1 : 0))})`)
    VOTE.valide.setAttribute('opacity', v > 0.01 ? 1 : 0)
  }

  // Transitions.
  let f = 0
  for (const s of C.sections.filter((x) => x.cut === 'flash')) if (t >= s.t0 && t < s.t0 + 0.25) f = Math.max(f, 0.9 * (1 - (t - s.t0) / 0.25) ** 2)
  for (const [t0, a] of IMPACTS) if (a >= 10 && t >= t0 && t < t0 + 0.1) f = Math.max(f, 0.35 * (1 - (t - t0) / 0.1))
  flash.setAttribute('opacity', f.toFixed(3))
  for (const { el, d } of DOTS) {
    let r = 0
    for (const s of C.sections.filter((x) => x.cut === 'wipe')) {
      const u = t - (s.t0 - 0.24) - d
      if (u > 0 && u < 0.48) r = 96 * Math.sin(Math.PI * (u / 0.48))
    }
    el.setAttribute('r', r.toFixed(1))
  }
  let ir = 0
  for (const l of TLINES.slice(1)) {
    const q = t - (l.start - 0.12)
    if (q > -0.1 && q < 0.12) ir = q < 0 ? lerp(0, 1400, ease.in3(clamp((q + 0.1) / 0.1))) : lerp(1400, 0, ease.out3(clamp(q / 0.12)))
  }
  iris.setAttribute('r', ir)

  updateTags(t)
  const w = C.lines.find((l) => t >= l.start - 0.05 && t < l.start + l.dur && (l.who === 'procureur' || l.who === 'avocate'))
  who.textContent = w ? (w.who === 'procureur' ? 'LE PROCUREUR' : 'L’AVOCAT DE LA DÉFENSE') : ''
  who.className = `tag who ${w ? w.who : ''}`
  who.style.visibility = w ? '' : 'hidden'
  who.style.transform = 'translate(540px, 1310px) translate(-50%, -50%)'
  updateCaptions(t)
  updateGrain(t, cur === VIDEO ? 40 : 14)
}

// Grain (plus fort sur la vidéo du téléphone).
const grainC = document.createElement('canvas')
grainC.width = 270
grainC.height = 480
grainC.className = 'grain'
stage.append(grainC)
const gctx = grainC.getContext('2d')
const gimg = gctx.createImageData(270, 480)
function updateGrain(t, a) {
  const r = rng(Math.floor(t * FPS) + 3)
  for (let i = 0; i < gimg.data.length; i += 4) {
    const v = r() * 255
    gimg.data[i] = gimg.data[i + 1] = gimg.data[i + 2] = v
    gimg.data[i + 3] = a
  }
  gctx.putImageData(gimg, 0, 0)
}

const ready = (async () => {
  const blob = await (await fetch('../proces/marque/photo-profil-tiktok.jpg')).blob()
  const url = await new Promise((res) => {
    const r = new FileReader()
    r.onload = () => res(r.result)
    r.readAsDataURL(blob)
  })
  for (const im of [VOTE.avatar, VOTE.avatar2]) im.setAttribute('href', url)
  await document.fonts.ready
  await document.fonts.load('900 80px "Figtree Variable"')
  seek(0)
})()
window.__promo = { ready, seek, duration: C.duration, fps: FPS }
