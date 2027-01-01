/**
 * ============================================================================
 *  « Affaire Classée ? » — L'emprunt (≈ 70 s, 1080 × 1920)
 * ============================================================================
 *  Motion design 2D vectoriel (SVG), gros sous-titres mot à mot, un encart
 *  graphique au-dessus de la tête à chaque réplique.
 *
 *  1. L'ouverture : la grille d'une école élémentaire, le matin. Un seul
 *     tableau, tenu : la caméra part serrée sur la petite, puis recule et
 *     découvre sa mère qui lui remonte la fermeture de son manteau.
 *     Cartons : 8 H 25 · ÉCOLE → 6 ANS → SOUS UN AUTRE NOM →
 *     LE NOM D'UNE ENFANT MORTE.
 *  2. La preuve : la fiche d'élève et la tombe, côte à côte, le même nom et
 *     la même date de naissance surlignés, tampon « MÊME NOM · MÊME DATE ».
 *  3. Sa fiche : HÉLÈNE, 41 ans, auxiliaire de puériculture depuis 14 ans,
 *     tampon rouge « JUGÉE », la peine encourue (cinq ans).
 *  4. Le procès : un encart par réplique (l'acte volé et la carte des trois
 *     déménagements, la radio du bras, le casier vide et les factures du
 *     détective, les deux plaintes classées et le certificat, la lettre de
 *     rentrée chez Mme Roussel, le carnet de santé, le dessin d'enfant, la
 *     table du juge, les barreaux, le choc des deux chiffres).
 *  5. La sortie : les barreaux, le vote, l'abonnement — en une seule fois.
 *
 *  Tout est une fonction du temps : window.__promo.seek(t) dispose l'instant t.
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
const mono = (parent, s, attrs) => txt(parent, s, { 'font-family': 'DejaVu Sans Mono, monospace', 'font-weight': 700, ...attrs })
const back = ease.back(1.8)
const popS = (t, t0, t1 = Infinity, dur = 0.4) => {
  const a = t < t0 ? 0 : back(clamp((t - t0) / dur))
  const b = t1 === Infinity ? 1 : 1 - ease.in3(clamp((t - t1) / 0.25))
  return Math.max(0, a * b)
}
const place = (el, x, y, s = 1, r = 0) => el.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${Math.max(0.001, s)})`)
const show = (el, on) => el.setAttribute('display', on ? 'inline' : 'none')
const pts = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

// ------------------------------------------------------------------ la scène

const stage = document.getElementById('stage')
const root = svg('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, stage)
const defs = svg('defs', {}, root)
const grad = (id, stops, attrs = {}) => {
  const g = svg(attrs.r ? 'radialGradient' : 'linearGradient', { id, ...attrs }, defs)
  for (const [o, c, a = 1] of stops) svg('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g)
}
// L'école, le matin : ciel pâle, façade crème, la grille verte.
grad('ciel', [[0, '#8fb9e2'], [0.7, '#d9e6ef'], [1, '#f4dcc0']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('facade', [[0, '#efe3c9'], [1, '#d8c7a6']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('trottoir', [[0, '#a7a9ae'], [1, '#6f737b']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('vitre', [[0, '#bcd6ee'], [1, '#7ea3c6']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('pierre', [[0, '#a4a8b0'], [0.5, '#c9ccd2'], [1, '#7f848e']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('metal', [[0, '#8e9bb2'], [0.5, '#dde4ef'], [1, '#6b778d']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('paper', [[0, '#fbf8f0'], [1, '#e7e2d6']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('radio', [[0, '#0d1a26'], [1, '#04080d']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('eau', [[0, '#3f6f9e'], [1, '#1d3a5c']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('soleil', [[0, '#fff1cf', 0.55], [1, '#fff1cf', 0]], { cx: 0.5, cy: 0.5, r: 0.5 })
// Le tribunal (identité de la série).
grad('court', [[0, '#27305a'], [1, '#121733']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('courtRed', [[0, '#5a1f1a'], [1, '#1e0b08']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('courtDark', [[0, '#141a33'], [1, '#05070f']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('spot', [[0, '#bcd2ff', 0.38], [1, '#bcd2ff', 0]], { cx: 0.5, cy: 0.35, r: 0.55 })
grad('beam', [[0, '#ffe7b0', 0.45], [1, '#ffe7b0', 0]], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('desk', [[0, '#9a6542'], [1, '#6a3f26']], { x1: 0, y1: 0, x2: 0, y2: 1 })
grad('bar', [[0, '#9aa6c4'], [0.5, '#e6ecff'], [1, '#6c7896']], { x1: 0, y1: 0, x2: 1, y2: 0 })
grad('vignette', [[0.55, '#000', 0], [1, '#000', 0.68]], { cx: 0.5, cy: 0.45, r: 0.75 })
{
  const p = svg('pattern', { id: 'dots', width: 22, height: 22, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(30)' }, defs)
  svg('circle', { cx: 11, cy: 11, r: 4, fill: '#ffffff' }, p)
}

const scenes = []
function scene(id, build) {
  const sec = SEC[id]
  const g = svg('g', {}, root)
  const L = { far: svg('g', {}, g), mid: svg('g', {}, g), actor: svg('g', {}, g), front: svg('g', {}, g), fx: svg('g', {}, g) }
  const s = { ...sec, g, L, ...build(L, sec, g) }
  scenes.push(s)
  return s
}
const bg = (L, fill) => svg('rect', { x: -800, y: -800, width: W + 1600, height: H + 1600, fill }, L.far)

const PROC = { robe: '#c43a2f', hair: 'slick', hairColor: '#1d140e', skin: '#f2c4a0', iris: '#2b1d12' }
const AVO = { robe: '#23262f', jabot: true, hair: 'short', hairColor: '#2a1a10', beard: true, skin: '#d9a07a', iris: '#2b1d12' }

// ------------------------------------- 1 · la grille de l'école, à 8 h 25
//
// Un seul tableau, tenu. La caméra part serrée sur la petite, puis recule et
// découvre sa mère, accroupie, qui lui remonte son manteau.
// Repères de `makePerson` : haut du crâne −336, bas du buste +340. Pour qu'un
// élément du décor recadre quelqu'un à la taille :
// y = (haut de l'élément) − 340 × échelle. Ici c'est la barrière du trottoir,
// dessinée APRÈS elles.

const BARRIERE = 1390 // la main courante de la barrière, au premier plan
const SOL = 1180

const HEL_S = 0.95
const HEL_X = 660
const HEL_Y = BARRIERE - 340 * HEL_S
const FILLE_S = 0.6
const FILLE_X = 330
const FILLE_Y = BARRIERE - 340 * FILLE_S

const HEL = { robe: '#7b4a3a', jabot: false, collar: '#efe2cf', hair: 'bob', hairColor: '#3a2618', female: true, skin: '#efc9a8', iris: '#3a2c1e' }
const HEL_BOX = { robe: '#6b7280', jabot: false, collar: '#e5e7eb', hair: 'bob', hairColor: '#3a2618', female: true, skin: '#efc9a8', iris: '#3a2c1e' }
const FILLE = { robe: '#e0677f', jabot: false, collar: '#ffd6df', hair: 'bun', hairColor: '#5a3a22', female: true, skin: '#f6d3b5', iris: '#2b1d12' }

// La façade de l'école, la cour derrière la grille, le trottoir.
function ecoleFond(L) {
  svg('rect', { x: -900, y: -600, width: 3000, height: 2200, fill: 'url(#ciel)' }, L.far)
  svg('circle', { cx: 900, cy: 260, r: 380, fill: 'url(#soleil)' }, L.far)
  // Le bâtiment : un étage de fenêtres, le toit d'ardoise.
  const ink = { stroke: '#2a2420', 'stroke-width': 7 }
  svg('path', { d: 'M -500 330 L 1580 330 L 1500 200 L -420 200 Z', fill: '#4a5368', ...ink }, L.far)
  svg('rect', { x: -500, y: 330, width: 2080, height: SOL - 330, fill: 'url(#facade)', ...ink }, L.far)
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 9; i++) {
      const x = -440 + i * 230
      const y = 420 + r * 250
      svg('rect', { x, y, width: 150, height: 180, rx: 6, fill: 'url(#vitre)', ...ink }, L.far)
      svg('path', { d: `M ${x + 75} ${y} L ${x + 75} ${y + 180} M ${x} ${y + 90} L ${x + 150} ${y + 90}`, stroke: '#efe3c9', 'stroke-width': 8 }, L.far)
      // Les dessins des élèves collés aux vitres.
      if ((i + r) % 3 === 1) svg('rect', { x: x + 14, y: y + 14, width: 50, height: 62, fill: ['#ffd166', '#ef8fa4', '#8fd0a8'][i % 3], opacity: 0.9 }, L.far)
    }
  }
  // Le fronton, avec son nom et le drapeau.
  const plaque = svg('g', {}, L.far)
  svg('rect', { x: 170, y: 336, width: 700, height: 74, rx: 8, fill: '#1f4e9c', ...ink }, plaque)
  txt(plaque, 'ÉCOLE ÉLÉMENTAIRE', { x: 520, y: 389, 'font-size': 46, fill: '#f2f6ff' })
  for (const [k, c] of [[0, '#2a4fa8'], [1, '#f4f4f4'], [2, '#d63a3a']]) svg('rect', { x: 900 + k * 34, y: 120, width: 34, height: 66, fill: c }, plaque)
  svg('rect', { x: 896, y: 112, width: 6, height: 230, fill: '#3a3a3a' }, plaque)
  // Le mur d'enceinte et la grille ouverte.
  svg('rect', { x: -900, y: 860, width: 3000, height: SOL - 860, fill: '#cdbb98', ...ink }, L.mid)
  for (let x = -880; x < 2000; x += 46) svg('rect', { x, y: 640, width: 14, height: 240, rx: 4, fill: '#2f6b4f' }, L.mid)
  svg('rect', { x: -900, y: 636, width: 3000, height: 16, fill: '#24543e' }, L.mid)
  // Le trottoir, et les marques de la marelle.
  svg('rect', { x: -900, y: SOL, width: 3000, height: 1200, fill: 'url(#trottoir)' }, L.mid)
  svg('rect', { x: -900, y: SOL, width: 3000, height: 12, fill: '#55595f' }, L.mid)
  for (let k = 0; k < 4; k++) svg('rect', { x: 120 + k * 90, y: SOL + 70, width: 80, height: 60, fill: 'none', stroke: '#f2f2f2', 'stroke-width': 5, opacity: 0.6 }, L.mid)
  // D'autres enfants, au loin, qui entrent avec leur cartable.
  const r = rng(41)
  for (let k = 0; k < 6; k++) {
    const x = -300 + k * 260 + r() * 80
    const c = ['#e5484d', '#2f7bd8', '#f0b24a', '#2f9f6a', '#8a5cd8', '#ef8fa4'][k]
    const g = svg('g', { transform: `translate(${x} ${SOL - 10}) scale(${0.85 + r() * 0.2})` }, L.mid)
    svg('circle', { cx: 0, cy: -150, r: 30, fill: '#e9b48d' }, g)
    svg('path', { d: 'M -36 0 C -40 -90 40 -90 36 0 Z', fill: c }, g)
    svg('rect', { x: 18, y: -98, width: 34, height: 52, rx: 8, fill: '#33415c' }, g)
  }
}

// La barrière du trottoir, au premier plan : c'est sa main courante qui les recadre.
function barriere(L) {
  const g = svg('g', {}, L.front)
  const ink = { stroke: '#0a0e18', 'stroke-width': 8 }
  svg('rect', { x: -400, y: BARRIERE + 30, width: 1900, height: 700, fill: '#6f737b' }, g)
  for (let x = -380; x < 1500; x += 70) svg('rect', { x, y: BARRIERE + 30, width: 18, height: 380, fill: '#2f6b4f', ...ink }, g)
  svg('rect', { x: -400, y: BARRIERE + 380, width: 1900, height: 22, fill: '#2f6b4f', ...ink }, g)
  svg('rect', { x: -400, y: BARRIERE, width: 1900, height: 40, rx: 20, fill: '#3f8a66', ...ink }, g)
  // Le cartable de la petite, posé sur la barrière, avec son étiquette.
  const cart = svg('g', { transform: `translate(110 ${BARRIERE - 70}) rotate(-4)` }, g)
  svg('rect', { x: -96, y: -90, width: 192, height: 170, rx: 22, fill: '#8a5cd8', ...ink }, cart)
  svg('path', { d: 'M -96 -30 L 96 -30', stroke: '#0a0e18', 'stroke-width': 6 }, cart)
  svg('rect', { x: -66, y: 0, width: 132, height: 52, rx: 6, fill: '#fbf8f0', stroke: '#0a0e18', 'stroke-width': 4 }, cart)
  mono(cart, 'CLÉMENCE R.', { x: 0, y: 34, 'font-size': 19, fill: '#1d2a5c' })
  return { cart }
}

const ECOLE = scene('ecole', (L) => {
  bg(L, '#d9e6ef')
  ecoleFond(L)
  const helene = makePerson(L.actor, HEL)
  const fille = makePerson(L.actor, FILLE)
  const B = barriere(L)
  // Les feuilles qui tombent, dans la lumière du matin.
  const r = rng(23)
  const motes = Array.from({ length: 18 }, () => ({
    el: svg('ellipse', { rx: 6 + r() * 6, ry: 3 + r() * 3, fill: ['#e0a040', '#c8702c', '#e6c25a'][Math.floor(r() * 3)] }, L.fx),
    x: r() * 1080,
    y: r(),
    sp: 0.03 + r() * 0.04,
    ph: r() * 6,
    a: 0.5 + r() * 0.4,
  }))
  return { helene, fille, B, motes }
})

// -------------------- 2 · la preuve : la fiche d'élève, et la tombe

const TOMBE = scene('tombe', (L, sec, G) => {
  bg(L, '#d9e6ef')
  ecoleFond(L)
  const helene = makePerson(L.actor, HEL)
  const fille = makePerson(L.actor, FILLE)
  barriere(L)
  const duo = svg('g', {}, G)
  const rg = svg('g', { transform: 'rotate(-1.5)' }, duo)
  // La fiche d'élève, à gauche.
  const fiche = svg('g', { transform: 'translate(-250 -20) rotate(-3)' }, rg)
  svg('rect', { x: -230, y: -300, width: 460, height: 600, rx: 10, fill: 'url(#paper)', stroke: '#10121a', 'stroke-width': 9 }, fiche)
  svg('rect', { x: -230, y: -300, width: 460, height: 96, rx: 10, fill: '#1f4e9c' }, fiche)
  txt(fiche, 'FICHE D’ÉLÈVE', { x: 0, y: -238, 'font-size': 40, fill: '#fff' })
  mono(fiche, 'CLASSE : CM2', { x: 0, y: -160, 'font-size': 26, fill: '#5b6372' })
  svg('rect', { x: -80, y: -130, width: 160, height: 150, rx: 10, fill: '#c9d6e8', stroke: '#10121a', 'stroke-width': 5 }, fiche)
  svg('circle', { cx: 0, cy: -70, r: 34, fill: '#f6d3b5' }, fiche)
  svg('path', { d: 'M -56 20 C -56 -30 56 -30 56 20 Z', fill: '#e0677f' }, fiche)
  const hlF = [svg('rect', { x: -206, y: 50, width: 412, height: 56, rx: 6, fill: '#f6d64a', opacity: 0 }, fiche), svg('rect', { x: -206, y: 150, width: 412, height: 56, rx: 6, fill: '#f6d64a', opacity: 0 }, fiche)]
  txt(fiche, 'CLÉMENCE ROUSSEL', { x: 0, y: 90, 'font-size': 36, fill: '#10121a' })
  mono(fiche, 'NÉE LE', { x: 0, y: 140, 'font-size': 20, fill: '#5b6372' })
  txt(fiche, '04 · 05 · 2016', { x: 0, y: 192, 'font-size': 38, fill: '#10121a' })
  // La tombe, à droite.
  const tombe = svg('g', { transform: 'translate(262 10) rotate(2)' }, rg)
  svg('path', { d: 'M -210 300 L -210 -150 C -210 -330 210 -330 210 -150 L 210 300 Z', fill: 'url(#pierre)', stroke: '#10121a', 'stroke-width': 9 }, tombe)
  svg('path', { d: 'M 0 -250 L 0 -170 M -34 -222 L 34 -222', stroke: '#5b606a', 'stroke-width': 12, 'stroke-linecap': 'round' }, tombe)
  const hlT = [svg('rect', { x: -186, y: -110, width: 372, height: 56, rx: 6, fill: '#f6d64a', opacity: 0 }, tombe), svg('rect', { x: -186, y: 2, width: 372, height: 56, rx: 6, fill: '#f6d64a', opacity: 0 }, tombe)]
  txt(tombe, 'CLÉMENCE ROUSSEL', { x: 0, y: -70, 'font-size': 32, fill: '#2a2d33' })
  txt(tombe, '04 · 05 · 2016', { x: 0, y: 44, 'font-size': 34, fill: '#2a2d33' })
  const mort = svg('g', { opacity: 0 }, tombe)
  txt(mort, '25 · 05 · 2016', { x: 0, y: 116, 'font-size': 34, fill: '#2a2d33' })
  svg('path', { d: 'M -120 84 L 120 84', stroke: '#2a2d33', 'stroke-width': 4 }, mort)
  mono(tombe, 'VIERZON', { x: 0, y: 220, 'font-size': 24, fill: '#4a4f58' })
  // Le tampon.
  const tampon = svg('g', { opacity: 0, transform: 'translate(0 390) rotate(-6)' }, rg)
  svg('rect', { x: -330, y: -66, width: 660, height: 132, rx: 14, fill: 'none', stroke: '#b3232b', 'stroke-width': 11 }, tampon)
  txt(tampon, 'MÊME NOM · MÊME DATE', { x: 0, y: 24, 'font-size': 60, fill: '#b3232b' })
  return { helene, fille, duo, hlF, hlT, mort, tampon }
})

// ------------------------------------------------------- 3 · la fiche de la prévenue

const FICHE = scene('fiche', (L) => {
  bg(L, '#0b0d14')
  svg('circle', { cx: 540, cy: 900, r: 820, fill: '#232a40', opacity: 0.7 }, L.far)
  const card = svg('g', {}, L.mid)
  svg('rect', { x: -420, y: -560, width: 840, height: 1120, rx: 30, fill: '#fbf8f0' }, card)
  svg('rect', { x: -420, y: -560, width: 840, height: 120, rx: 30, fill: '#1d2a5c' }, card)
  txt(card, 'FICHE · PRÉVENUE', { x: 0, y: -480, 'font-size': 48, fill: '#fff' })
  svg('rect', { x: -170, y: -400, width: 340, height: 380, rx: 16, fill: '#c9d6e8' }, card)
  const clip = svg('clipPath', { id: 'photoClip' }, defs)
  svg('rect', { x: -170, y: -400, width: 340, height: 380, rx: 16 }, clip)
  const photo = svg('g', { 'clip-path': 'url(#photoClip)' }, card)
  const helene = makePerson(photo, HEL_BOX)
  const rows = [
    ['HÉLÈNE', 76, '#1d2a5c'],
    ['41 ANS', 56, '#1d2a5c'],
    ['AUXILIAIRE DE PUÉRICULTURE', 38, '#1d2a5c'],
    ['14 ANS · 0 INCIDENT', 46, '#1d2a5c'],
  ].map(([s, size, fill], k) => {
    const g = svg('g', {}, card)
    txt(g, s, { x: 0, y: 50 + k * 96, 'font-size': size, fill })
    return g
  })
  // Le chef d'accusation et la peine encourue, au bas de la fiche.
  const charge = svg('g', { opacity: 0 }, card)
  svg('rect', { x: -374, y: 396, width: 748, height: 128, rx: 16, fill: '#fff', stroke: '#e5484d', 'stroke-width': 8 }, charge)
  txt(charge, 'SOUSTRACTION D’ENFANT', { x: 0, y: 444, 'font-size': 32, fill: '#e5484d' })
  txt(charge, 'ELLE RISQUE 5 ANS', { x: 0, y: 500, 'font-size': 44, fill: '#10121a' })
  return { card, helene, rows, charge }
})

// ---------------------------------------- 4 · le procès : un encart par réplique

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

  const ink = (w = 8) => ({ stroke: '#0a0e18', 'stroke-width': w })
  const panel = (g, stroke = '#5e9bf0', fill = '#0e1626') => svg('rect', { x: -330, y: -300, width: 660, height: 600, rx: 18, fill, stroke, 'stroke-width': 8 }, g)

  // 04 · l'acte volé, la carte des trois déménagements, le téléphone dans la Loire.
  const plan = prop((g) => {
    panel(g, '#5e9bf0', '#13202e')
    // La carte : la Loire en travers, trois points reliés.
    svg('path', { d: 'M -330 150 C -180 90 -60 210 90 140 C 210 84 280 150 330 120 L 330 210 C 280 240 210 170 90 230 C -60 300 -180 180 -330 240 Z', fill: 'url(#eau)' }, g)
    g.trajet = svg('path', { d: 'M -230 -120 L -20 -30 L 180 -150', fill: 'none', stroke: '#ffd166', 'stroke-width': 9, 'stroke-dasharray': '22 16', 'stroke-linecap': 'round' }, g)
    g.pins = [[-230, -120], [-20, -30], [180, -150]].map(([x, y], k) => {
      const p = svg('g', { transform: `translate(${x} ${y})`, opacity: 0 }, g)
      svg('path', { d: 'M 0 0 C -40 -40 -40 -90 0 -90 C 40 -90 40 -40 0 0 Z', fill: '#e5484d', ...ink(6) }, p)
      txt(p, String(k + 1), { x: 0, y: -48, 'font-size': 38, fill: '#fff' })
      return p
    })
    // L'acte de naissance, épinglé dans le coin.
    g.acte = svg('g', { transform: 'translate(-190 230) rotate(-6)' }, g)
    svg('rect', { x: -130, y: -80, width: 260, height: 160, rx: 6, fill: 'url(#paper)', ...ink(6) }, g.acte)
    txt(g.acte, 'ACTE DE', { x: 0, y: -26, 'font-size': 30, fill: '#1d2a5c' })
    txt(g.acte, 'NAISSANCE', { x: 0, y: 14, 'font-size': 30, fill: '#1d2a5c' })
    svg('path', { d: 'M -90 44 L 90 44', stroke: '#9aa', 'stroke-width': 4 }, g.acte)
    // Le téléphone qui tombe dans le fleuve.
    g.tel = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -34, y: -62, width: 68, height: 124, rx: 12, fill: '#1c1f26', ...ink(6) }, g.tel)
    svg('rect', { x: -24, y: -48, width: 48, height: 86, rx: 4, fill: '#4a6fa0' }, g.tel)
    g.ronds = svg('g', { opacity: 0 }, g)
    for (const r of [40, 76, 110]) svg('ellipse', { cx: 150, cy: 186, rx: r, ry: r * 0.3, fill: 'none', stroke: '#cfe0f5', 'stroke-width': 5 }, g.ronds)
  })

  // 05 · la radio du bras : trois ans, une fracture.
  const radio = prop((g) => {
    svg('rect', { x: -310, y: -310, width: 620, height: 620, rx: 14, fill: 'url(#radio)', stroke: '#8fb4cf', 'stroke-width': 8 }, g)
    // Les os de l'avant-bras, en blanc laiteux.
    const os = { fill: '#e8f2fb', opacity: 0.92 }
    svg('path', { d: 'M -60 -250 C -40 -250 -30 -230 -36 -200 L -10 160 C 0 200 -40 220 -60 190 L -90 -200 C -96 -230 -80 -250 -60 -250 Z', ...os }, g)
    svg('path', { d: 'M 40 -240 C 60 -240 70 -220 64 -196 L 74 170 C 80 210 40 222 30 190 L 16 -196 C 10 -222 22 -240 40 -240 Z', ...os }, g)
    for (let k = 0; k < 5; k++) svg('rect', { x: -100 + k * 44, y: 220, width: 30, height: 80, rx: 14, ...os }, g)
    g.frac = svg('path', { d: 'M -100 -10 L -66 -40 L -40 -6 L -10 -36', fill: 'none', stroke: '#e5484d', 'stroke-width': 12, 'stroke-linecap': 'round', opacity: 0 }, g)
    g.age = svg('g', { opacity: 0 }, g)
    svg('rect', { x: 120, y: -280, width: 170, height: 96, rx: 12, fill: '#fbf8f0' }, g.age)
    txt(g.age, '3 ANS', { x: 205, y: -214, 'font-size': 50, fill: '#10121a' })
    g.lit = svg('g', { opacity: 0, transform: 'translate(0 250) rotate(-3)' }, g)
    svg('rect', { x: -290, y: -60, width: 580, height: 120, rx: 14, fill: '#fbf8f0', stroke: '#b3232b', 'stroke-width': 8 }, g.lit)
    txt(g.lit, '« TOMBÉE DU LIT »', { x: 0, y: 20, 'font-size': 58, fill: '#b3232b' })
  })

  // 06 · le casier vide de M. Ferrand, et les factures du détective.
  const ferrand = prop((g) => {
    g.casier = svg('g', { transform: 'translate(0 -150) rotate(-2)' }, g)
    svg('rect', { x: -290, y: -150, width: 580, height: 300, rx: 10, fill: 'url(#paper)', ...ink(8) }, g.casier)
    svg('rect', { x: -290, y: -150, width: 580, height: 76, rx: 10, fill: '#1d2a5c' }, g.casier)
    txt(g.casier, 'CASIER JUDICIAIRE', { x: 0, y: -98, 'font-size': 36, fill: '#fff' })
    txt(g.casier, 'M. FERRAND', { x: 0, y: -12, 'font-size': 48, fill: '#10121a' })
    txt(g.casier, 'NÉANT', { x: 0, y: 92, 'font-size': 72, fill: '#2f9f6a' })
    g.factures = svg('g', { opacity: 0, transform: 'translate(0 190)' }, g)
    for (let k = 0; k < 4; k++) {
      const f = svg('g', { transform: `translate(${-60 + k * 40} ${-k * 16}) rotate(${-8 + k * 5})` }, g.factures)
      svg('rect', { x: -190, y: -110, width: 380, height: 220, rx: 6, fill: '#fbf8f0', ...ink(6) }, f)
      mono(f, 'DÉTECTIVE PRIVÉ', { x: 0, y: -60, 'font-size': 22, fill: '#5b6372' })
    }
    txt(g.factures, '41 000 €', { x: 60, y: 20, 'font-size': 84, fill: '#b3232b' })
  })

  // 07 · deux plaintes classées, et le certificat de la pédiatre.
  const plaintes = prop((g) => {
    g.dossiers = [-150, 150].map((x, k) => {
      const d = svg('g', { transform: `translate(${x} -150) rotate(${k ? 4 : -4})`, opacity: 0 }, g)
      svg('path', { d: 'M -130 -120 L -40 -120 L -20 -96 L 130 -96 L 130 130 L -130 130 Z', fill: '#d9b36a', ...ink(7) }, d)
      txt(d, 'PLAINTE', { x: 0, y: -30, 'font-size': 36, fill: '#5a3d12' })
      const st = svg('g', { transform: 'translate(0 60) rotate(-12)' }, d)
      svg('rect', { x: -120, y: -40, width: 240, height: 80, rx: 8, fill: 'none', stroke: '#b3232b', 'stroke-width': 7 }, st)
      txt(st, 'CLASSÉ', { x: 0, y: -2, 'font-size': 32, fill: '#b3232b' })
      txt(st, 'SANS SUITE', { x: 0, y: 30, 'font-size': 22, fill: '#b3232b' })
      return d
    })
    g.certif = svg('g', { opacity: 0, transform: 'translate(0 170) rotate(2)' }, g)
    svg('rect', { x: -300, y: -140, width: 600, height: 280, rx: 8, fill: 'url(#paper)', ...ink(8) }, g.certif)
    txt(g.certif, 'CERTIFICAT MÉDICAL', { x: 0, y: -84, 'font-size': 34, fill: '#1d2a5c' })
    g.hl = svg('rect', { x: -270, y: -40, width: 540, height: 110, rx: 8, fill: '#f6d64a', opacity: 0 }, g.certif)
    txt(g.certif, 'INCOMPATIBLE', { x: 0, y: 4, 'font-size': 42, fill: '#10121a' })
    txt(g.certif, 'AVEC UNE CHUTE', { x: 0, y: 54, 'font-size': 36, fill: '#10121a' })
    mono(g.certif, 'DR · PÉDIATRIE', { x: 150, y: 112, 'font-size': 20, fill: '#5b6372' })
  })

  // 08 · la lettre de rentrée, chez la vraie mère.
  const lettre = prop((g) => {
    g.env = svg('g', { transform: 'translate(0 160) rotate(-3)' }, g)
    svg('rect', { x: -300, y: -150, width: 600, height: 300, rx: 10, fill: '#f3ead6', ...ink(8) }, g.env)
    svg('path', { d: 'M -300 -150 L 0 40 L 300 -150', fill: 'none', ...ink(7) }, g.env)
    txt(g.env, 'MME ROUSSEL', { x: 0, y: 92, 'font-size': 44, fill: '#10121a' })
    mono(g.env, 'VIERZON', { x: 0, y: 128, 'font-size': 22, fill: '#5b6372' })
    g.feuille = svg('g', { opacity: 0, transform: 'translate(0 -140) rotate(2)' }, g)
    svg('rect', { x: -250, y: -170, width: 500, height: 320, rx: 6, fill: '#fbf8f0', ...ink(7) }, g.feuille)
    txt(g.feuille, 'RENTRÉE SCOLAIRE', { x: 0, y: -100, 'font-size': 38, fill: '#1f4e9c' })
    txt(g.feuille, 'CLÉMENCE', { x: 0, y: -10, 'font-size': 54, fill: '#10121a' })
    txt(g.feuille, 'ENTRE EN CM2', { x: 0, y: 64, 'font-size': 40, fill: '#10121a' })
    g.croix = svg('g', { opacity: 0 }, g)
    svg('path', { d: 'M -260 -300 L 260 20 M 260 -300 L -260 20', stroke: '#e5484d', 'stroke-width': 18, 'stroke-linecap': 'round' }, g.croix)
  })

  // 09 · le carnet de santé : six ans, rien.
  const carnet = prop((g) => {
    panel(g, '#2f9f6a', '#0f1f18')
    txt(g, 'CARNET DE SANTÉ', { x: 0, y: -226, 'font-size': 44, fill: '#bfe8cf' })
    g.ans = []
    for (let k = 0; k < 6; k++) {
      const x = -250 + k * 100
      const a = svg('g', { transform: `translate(${x} -80)`, opacity: 0 }, g)
      svg('rect', { x: -42, y: -60, width: 84, height: 120, rx: 10, fill: '#163326', stroke: '#2f9f6a', 'stroke-width': 6 }, a)
      txt(a, 'AN ' + (k + 1), { x: 0, y: -22, 'font-size': 22, fill: '#bfe8cf' })
      svg('path', { d: 'M -20 18 L -4 36 L 24 0', fill: 'none', stroke: '#6fe09a', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, a)
      g.ans.push(a)
    }
    g.zero = svg('g', { opacity: 0, transform: 'translate(0 150)' }, g)
    svg('rect', { x: -280, y: -80, width: 560, height: 170, rx: 16, fill: '#fbf8f0', stroke: '#2f9f6a', 'stroke-width': 9 }, g.zero)
    txt(g.zero, 'URGENCES', { x: -60, y: 26, 'font-size': 52, fill: '#1d5a3c' })
    txt(g.zero, '0', { x: 190, y: 44, 'font-size': 120, fill: '#2f9f6a' })
  })

  // 10 · le dessin de la petite : papa, au ciel.
  const dessin = prop((g) => {
    svg('rect', { x: -320, y: -290, width: 640, height: 580, rx: 6, fill: '#fffdf6', ...ink(8) }, g)
    // Le soleil, la maison, la mère et la petite, au crayon.
    const crayon = (d, c, w = 8) => svg('path', { d, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g)
    crayon('M -200 120 L -200 0 L -120 -70 L -40 0 L -40 120 Z', '#d8822f')
    crayon('M 30 40 m -26 0 a 26 26 0 1 0 52 0 a 26 26 0 1 0 -52 0 M 30 66 L 30 150 M 0 100 L 60 100 M 30 150 L 6 210 M 30 150 L 54 210', '#e0677f')
    crayon('M 140 70 m -18 0 a 18 18 0 1 0 36 0 a 18 18 0 1 0 -36 0 M 140 88 L 140 150 M 118 116 L 162 116 M 140 150 L 124 196 M 140 150 L 156 196', '#8a5cd8')
    // Le père, dessiné dans un nuage.
    crayon('M 30 -180 C 20 -240 100 -260 120 -220 C 150 -260 230 -230 210 -180 C 250 -160 220 -110 180 -120 L 60 -120 C 10 -110 0 -160 30 -180 Z', '#7fa8cc', 7)
    g.papa = svg('g', { opacity: 0.45 }, g)
    svg('circle', { cx: 120, cy: -190, r: 22, fill: 'none', stroke: '#3a4a5c', 'stroke-width': 7 }, g.papa)
    svg('path', { d: 'M 120 -168 L 120 -130', stroke: '#3a4a5c', 'stroke-width': 7 }, g.papa)
    txt(g, 'PAPA', { x: 120, y: -84, 'font-size': 36, fill: '#3a4a5c' })
    g.vivant = svg('g', { opacity: 0 }, g)
    svg('circle', { cx: 120, cy: -190, r: 64, fill: 'none', stroke: '#e5484d', 'stroke-width': 10 }, g.vivant)
  })

  // 11 · la table du juge, et la petite cachée dessous.
  const table = prop((g) => {
    panel(g, '#ffb36b', '#1a1024')
    g.plaque = svg('g', { transform: 'translate(0 -224)' }, g)
    svg('rect', { x: -230, y: -40, width: 460, height: 80, rx: 10, fill: '#fbf8f0' }, g.plaque)
    txt(g.plaque, 'BUREAU DU JUGE', { x: 0, y: 16, 'font-size': 40, fill: '#1a1024' })
    // La table.
    svg('rect', { x: -280, y: -110, width: 560, height: 44, rx: 8, fill: 'url(#desk)', ...ink(7) }, g)
    svg('rect', { x: -260, y: -66, width: 34, height: 300, fill: '#6a3f26', ...ink(6) }, g)
    svg('rect', { x: 226, y: -66, width: 34, height: 300, fill: '#6a3f26', ...ink(6) }, g)
    // La petite, recroquevillée sous la table, les mains sur la tête.
    g.petite = svg('g', { opacity: 0, transform: 'translate(0 130)' }, g)
    svg('path', { d: 'M -90 100 C -100 0 100 0 90 100 Z', fill: '#e0677f', ...ink(6) }, g.petite)
    svg('circle', { cx: 0, cy: -10, r: 52, fill: '#f6d3b5', ...ink(6) }, g.petite)
    svg('path', { d: 'M -52 -24 C -50 -76 50 -76 52 -24 C 30 -50 -30 -50 -52 -24 Z', fill: '#5a3a22' }, g.petite)
    svg('circle', { cx: -46, cy: -44, r: 22, fill: '#f6d3b5', ...ink(5) }, g.petite)
    svg('circle', { cx: 46, cy: -44, r: 22, fill: '#f6d3b5', ...ink(5) }, g.petite)
    svg('path', { d: 'M -22 0 L -8 0 M 8 0 L 22 0', stroke: '#2b1d12', 'stroke-width': 6, 'stroke-linecap': 'round' }, g.petite)
  })

  // 12 · les barreaux et la peine requise.
  const barreaux = prop((g) => {
    svg('rect', { x: -330, y: -250, width: 660, height: 500, rx: 16, fill: '#0b0f22', stroke: '#10121a', 'stroke-width': 9 }, g)
    for (let k = 0; k < 7; k++) svg('rect', { x: -288 + k * 92, y: -250, width: 26, height: 500, rx: 13, fill: 'url(#bar)', opacity: 0.85 }, g)
    g.peine = svg('g', { opacity: 0 }, g)
    svg('rect', { x: -250, y: -90, width: 500, height: 180, rx: 18, fill: '#e5484d', stroke: '#10121a', 'stroke-width': 9 }, g.peine)
    txt(g.peine, '3 ANS', { x: 0, y: 40, 'font-size': 130, fill: '#fff' })
  })

  // 13 · le choc des deux chiffres.
  const choc = prop((g) => {
    for (const [s, top, bot, fill, ts] of [[-1, '3', 'ANS DE PRISON', '#e5484d', 170], [1, '0', 'BLEU EN 6 ANS', '#ffd166', 170]]) {
      const b = svg('g', { transform: `translate(${s * 250} 0) rotate(${s * 4})` }, g)
      svg('rect', { x: -200, y: -190, width: 400, height: 380, rx: 26, fill: '#0b0f22', stroke: fill, 'stroke-width': 10 }, b)
      txt(b, top, { x: 0, y: 40, 'font-size': ts, fill })
      txt(b, bot, { x: 0, y: 130, 'font-size': 34, fill: '#fff' })
    }
    svg('path', { d: 'M -20 -210 L 30 -60 L -24 -40 L 26 210 L -10 60 L 36 40 Z', fill: '#fff', stroke: '#10121a', 'stroke-width': 7 }, g)
  })

  return { procBg, avoBg, hotBg, hotFill, proc, avo, plan, radio, ferrand, plaintes, lettre, carnet, dessin, table, barreaux, choc }
})

// ------------------------------------------------- 5 · la sortie : le vote, l'abonnement

const VOTE = scene('vote', (L) => {
  bg(L, 'url(#courtDark)')
  svg('ellipse', { cx: 540, cy: 900, rx: 560, ry: 900, fill: 'url(#spot)' }, L.far)
  const actor = makePerson(L.actor, HEL_BOX)
  for (let i = 0; i < 9; i++) svg('rect', { x: 20 + i * 130, y: -200, width: 26, height: 2100, rx: 13, fill: 'url(#bar)', opacity: 0.8 }, L.front)
  svg('rect', { x: -100, y: 1700, width: W + 200, height: 400, fill: '#0b0f22' }, L.front)
  return { actor }
})

// Transitions.
const fxTop = svg('g', {}, root)
const iris = svg('circle', { cx: 540, cy: 960, r: 0, fill: '#ffd166' }, fxTop)
const DOTS = []
for (let y = -1; y < 18; y++) for (let x = -1; x < 10; x++) DOTS.push({ el: svg('circle', { cx: x * 120 + (y % 2) * 60, cy: y * 120, r: 0, fill: '#ffd166' }, fxTop), d: (x + y) * 0.011 })
const flash = svg('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff', opacity: 0 }, fxTop)
svg('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#vignette)' }, root)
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
    const s = T.t0 <= 0 && t < 0.3 ? 1 : popS(t, T.t0, T.t1, T.dur)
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

// --- Le hook : quatre cartons sur un seul plan tenu.
const T_SIX = Wd('01', 'six')
const T_SOUS = Wd('01', 'sous')
const T_MORTE = Wd('01', 'enfant')
fs(tag('8 H 25 · DEVANT L’ÉCOLE', 'pill', { t0: 0, t1: T_SIX - 0.1, y: 250, rot: -2 }), 48)
fs(tag('6 ANS', 'slam white', { t0: T_SIX - 0.06, t1: T_SOUS - 0.1, y: 250, rot: -3, from: 2.4, dur: 0.2 }), 110)
fs(tag('SOUS UN AUTRE NOM', 'pill yellow', { t0: T_SOUS - 0.06, t1: T_MORTE - 0.1, y: 250, rot: -2 }), 56)
fs(tag('LE NOM D’UNE ENFANT MORTE', 'stamp', { t0: T_MORTE - 0.05, t1: SEC.ecole.t1, y: 246, rot: -5, from: 2.6, dur: 0.2 }), 54)

// --- La preuve : la fiche d'élève contre la tombe.
const T_PETITE = Wd('02', 'petite')
const T_VRAIE = Wd('02', 'vraie')
const T_VIERZON = Wd('02', 'enterree')
const T_SEMAINES = Wd('02', 'trois')
fs(tag('SUR LA LISTE DES CM2', 'pill', { t0: S('02') + 0.02, t1: T_VRAIE - 0.1, y: 250, rot: -2 }), 50)
fs(tag('LA VRAIE', 'slam white', { t0: T_VRAIE - 0.06, t1: T_VIERZON - 0.1, y: 250, rot: -3, from: 2.4, dur: 0.2 }), 92)
fs(tag('AU CIMETIÈRE', 'pill yellow', { t0: T_VIERZON - 0.06, t1: T_SEMAINES - 0.08, y: 252, rot: -2 }), 48)
fs(tag('ELLE AVAIT 3 SEMAINES', 'stamp', { t0: T_SEMAINES - 0.06, t1: SEC.tombe.t1, y: 252, rot: -6, from: 2.8, dur: 0.2 }), 56)

// --- La fiche.
fs(tag('JUGÉE', 'stamp', { t0: Wd('03', 'jugee') - 0.05, t1: SEC.fiche.t1, x: 790, y: 516, rot: -12, from: 2.8, dur: 0.2 }), 96)

// --- Le duel.
fs(tag('UN ACTE DE NAISSANCE VOLÉ', 'pill', { t0: S('04') + 0.05, t1: Wd('04', 'trois') - 0.1, y: 250, rot: -2 }), 44)
fs(tag('3 DÉMÉNAGEMENTS', 'slam white', { t0: Wd('04', 'trois') - 0.06, t1: Wd('04', 'telephone') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 70)
fs(tag('UN TÉLÉPHONE DANS LA LOIRE', 'pill', { t0: Wd('04', 'telephone') - 0.06, t1: Wd('04', 'paniqu') - 0.1, y: 250, rot: -2 }), 44)
fs(tag('ELLE A TOUT ORGANISÉ', 'stamp', { t0: Wd('04', 'paniqu') - 0.06, t1: E('04') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 58)
fs(tag('ORGANISÉ ? OUI.', 'pill', { t0: S('05') + 0.05, t1: Wd('05', 'bras') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('UN BRAS CASSÉ', 'slam white', { t0: Wd('05', 'bras') - 0.06, t1: Wd('05', 'pere') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 76)
fs(tag('LE PÈRE, AUX URGENCES', 'pill yellow', { t0: Wd('05', 'pere') - 0.06, t1: E('05') + 0.1, y: 250, rot: -2 }), 50)
fs(tag('L’ENQUÊTE L’A CRU', 'pill', { t0: S('06') + 0.05, t1: Wd('06', 'ferrand') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('JAMAIS CONDAMNÉ', 'slam white', { t0: Wd('06', 'ferrand') - 0.06, t1: Wd('06', 'depense') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 70)
fs(tag('POUR RETROUVER SA FILLE', 'pill yellow', { t0: Wd('06', 'depense') - 0.06, t1: E('06') + 0.1, y: 250, rot: -2 }), 48)
fs(tag('2 PLAINTES', 'slam white', { t0: S('07') + 0.02, t1: Wd('07', 'pediatre') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 92)
fs(tag('LA PÉDIATRE AVAIT ÉCRIT', 'pill yellow', { t0: Wd('07', 'pediatre') - 0.06, t1: E('07') + 0.1, y: 250, rot: -2 }), 50)
fs(tag('EN SEPTEMBRE', 'pill', { t0: S('08') + 0.05, t1: Wd('08', 'roussel') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('LA MÈRE DE LA VRAIE CLÉMENCE', 'slam white', { t0: Wd('08', 'roussel') - 0.06, t1: Wd('08', 'morte') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 46)
fs(tag('MORTE IL Y A 10 ANS', 'stamp', { t0: Wd('08', 'morte') - 0.06, t1: E('08') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 60)
fs(tag('1 ERREUR EN 6 ANS', 'pill', { t0: S('09') + 0.05, t1: Wd('09', 'platre') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('0 PLÂTRE', 'slam white', { t0: Wd('09', 'platre') - 0.06, t1: Wd('09', 'bleu') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 92)
fs(tag('0 BLEU', 'slam yellow', { t0: Wd('09', 'bleu') - 0.06, t1: E('09') + 0.1, y: 254, rot: -3, from: 2.6, dur: 0.2 }), 92)
fs(tag('« TON PÈRE EST MORT »', 'pill', { t0: S('10') + 0.05, t1: Wd('10', 'pleure') - 0.1, y: 250, rot: -2 }), 54)
fs(tag('ELLE L’A PLEURÉ', 'slam white', { t0: Wd('10', 'pleure') - 0.06, t1: Wd('10', 'vivant') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 70)
fs(tag('IL EST VIVANT', 'stamp', { t0: Wd('10', 'vivant') - 0.06, t1: E('10') + 0.1, y: 252, rot: -5, from: 2.6, dur: 0.2 }), 64)
fs(tag('ELLE L’A REVU EN MARS', 'pill', { t0: Wd('11', 'revu') - 0.1, t1: Wd('11', 'cachee') - 0.1, y: 250, rot: -2 }), 50)
fs(tag('SOUS LA TABLE', 'slam white', { t0: Wd('11', 'cachee') - 0.06, t1: Wd('11', 'dix') - 0.1, y: 254, rot: -3, from: 2.4, dur: 0.2 }), 80)
fs(tag('ELLE A 10 ANS', 'pill yellow', { t0: Wd('11', 'dix') - 0.06, t1: E('11') + 0.1, y: 250, rot: -2 }), 56)
fs(tag('UN FAUX NOM · UN PÈRE EFFACÉ · UNE MÈRE EN DEUIL', 'pill', { t0: S('12') + 0.05, t1: E('12') + 0.1, y: 250, rot: -2 }), 30)

// --- La sortie, en une seule fois.
fs(tag('TU ES LE JURÉ', 'big white', { t0: Wd('14', 'jure') - 0.15, y: 320, from: 1.4, dur: 0.5 }), 110)
tag('COUPABLE', 'vote red', { t0: Wd('14', 'coupable') - 0.1, y: 520, rot: -3 })
tag('NON COUPABLE', 'vote blue', { t0: Wd('14', 'coupable', 1) - 0.1, y: 706, rot: 3 })
tag('<span class="plus">+</span> ABONNE-TOI', 'subscribe', { t0: Wd('14', 'ecris') - 0.1, y: 1120 })
fs(tag('LE VERDICT DEMAIN · 20 H', 'pill yellow', { t0: Wd('14', 'commentaire') - 0.1, y: 1282 }), 52)

const who = document.createElement('div')
who.className = 'tag who'
ui.append(who)

// Gros sous-titres mot à mot, surlignage sur le mot prononcé.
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
      w.el.style.opacity = s > 0 ? '1' : '0'
      w.el.style.transform = `translateY(${((1 - s) * 30).toFixed(1)}px) scale(${(0.5 + 0.5 * s).toFixed(3)}) rotate(${((1 - s) * -6).toFixed(1)}deg)`
      w.el.classList.toggle('on', t >= w.t - 0.05 && t < w.next - 0.05)
    }
  }
}

// ------------------------------------------------------------------ l'instant t

const T_FREEZE = T_VRAIE + 0.25
const IMPACTS = [
  [0.05, 8],
  [T_SIX - 0.06, 14],
  [T_MORTE - 0.05, 16],
  [T_FREEZE, 12],
  [T_SEMAINES - 0.06, 16],
  [Wd('03', 'jugee') - 0.05, 16],
  [Wd('04', 'trois') - 0.06, 12],
  [Wd('04', 'paniqu') - 0.06, 12],
  [Wd('05', 'bras') - 0.06, 14],
  [Wd('06', 'ferrand') - 0.06, 12],
  [S('07') + 0.02, 12],
  [Wd('08', 'morte') - 0.06, 14],
  [Wd('09', 'platre') - 0.06, 12],
  [Wd('10', 'vivant') - 0.06, 14],
  [Wd('11', 'cachee') - 0.06, 12],
  [Wd('12', 'requiers') - 0.06, 14],
  [Wd('13', 'bleu') - 0.06, 16],
  [Wd('14', 'jure') - 0.15, 8],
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

// La mère, penchée vers la petite ; la petite qui la regarde. Partagé par les
// deux premières scènes, pour que le tableau reste le même.
function poseMere(s, t) {
  const zip = Math.sin(t * 3.1)
  s.helene.update(t, {
    x: HEL_X, y: HEL_Y, scale: HEL_S, lean: -0.08, brows: 'neutral',
    look: [0.45, 0.25], armR: [0.18 + 0.03 * zip, 0.45 - 0.05 * zip], armL: [0.15, 0.4],
    seed: 3.1, headTilt: -0.12, headNod: 0.03 * Math.sin(t * 1.4), breathe: 1.2,
  })
  s.fille.update(t, {
    x: FILLE_X, y: FILLE_Y, scale: FILLE_S, brows: 'neutral',
    look: [-0.5, -0.3], armR: [0.1, 0.5], armL: [0.15, 0.4],
    seed: 5.4, headTilt: 0.1, headNod: 0.02 * Math.sin(t * 2), breathe: 1.4,
  })
}
function feuilles(s, t) {
  s.motes.forEach((o) => {
    const u = (o.y + t * o.sp) % 1
    place(o.el, o.x + 60 * Math.sin(t * 0.8 + o.ph), lerp(300, 1500, u), 1, 120 * Math.sin(t + o.ph))
    o.el.setAttribute('opacity', (o.a * Math.sin(Math.PI * u)).toFixed(3))
  })
}

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  for (const s of scenes) s.g.setAttribute('display', t >= s.t0 && t < s.t1 ? 'inline' : 'none')
  const cur = scenes.find((s) => t >= s.t0 && t < s.t1) ?? scenes.at(-1)
  freeze.setAttribute('display', 'none')

  if (cur === ECOLE) {
    // Un seul plan tenu : la caméra part serrée sur la petite et son cartable,
    // puis recule jusqu'à découvrir sa mère, accroupie, qui lui ferme le manteau.
    const pull = prog(t, 0.25, 3.2, ease.io3)
    cam(ECOLE, t, {
      zoom: lerp(1.45, 1.06, pull),
      cx: lerp(280, 520, pull),
      cy: lerp(1150, 1040, pull),
      push: 0.006,
      hand: 1.6,
      rot: lerp(-0.6, 0, pull),
    })
    poseMere(ECOLE, t)
    feuilles(ECOLE, t)
  }

  if (cur === TOMBE) {
    // La fiche d'élève et la tombe, tenues plein cadre, l'école en fond.
    const frozen = t >= T_FREEZE && t < T_FREEZE + 0.35
    const tt = frozen ? T_FREEZE : t
    cam(TOMBE, tt, { zoom: 1.06, cx: 520, cy: 1040, push: 0.004, hand: 2 })
    const inn = Math.min(1, popS(tt, S('02') - 0.05, Infinity, 0.3))
    const out = prog(tt, E('02') - 0.3, 0.3, ease.in3)
    show(TOMBE.duo, inn > 0.01)
    if (inn > 0.01) place(TOMBE.duo, 540, lerp(2120, 860, inn) - 1100 * out + 8 * Math.sin(tt * 2.0), inn * 0.9, -1.5 + 1.2 * Math.sin(tt * 1.5))
    // Le nom surligné des deux côtés, puis la date ; la date de mort en dernier.
    const hn = tt > T_VRAIE - 0.05 ? 0.9 : 0
    const hd = tt > T_VIERZON - 0.05 ? 0.9 : 0
    TOMBE.hlF[0].setAttribute('opacity', hn)
    TOMBE.hlT[0].setAttribute('opacity', hn)
    TOMBE.hlF[1].setAttribute('opacity', hd)
    TOMBE.hlT[1].setAttribute('opacity', hd)
    TOMBE.mort.setAttribute('opacity', Math.min(1, popS(tt, T_SEMAINES - 0.1, Infinity, 0.25)).toFixed(3))
    const pa = Math.min(1, popS(tt, T_SEMAINES + 0.3, Infinity, 0.24))
    TOMBE.tampon.setAttribute('opacity', pa.toFixed(3))
    TOMBE.tampon.setAttribute('transform', `translate(0 390) rotate(-6) scale(${(0.7 + 0.3 * pa).toFixed(3)})`)
    poseMere(TOMBE, tt)
    freeze.setAttribute('display', frozen ? 'inline' : 'none')
  }

  if (cur === FICHE) {
    cam(FICHE, t, { zoom: 1.0, cy: 960, push: 0.02 })
    const a = popS(t, FICHE.t0 + 0.05, Infinity, 0.45)
    place(FICHE.card, 540, 858, a * 0.92, -2)
    FICHE.helene.update(t, { x: 0, y: -120, scale: 0.62, brows: 'sad', look: [0.1, 0.1], armR: [0.1, 0.6], armL: [0.1, 0.6], seed: 0.8 })
    const keys = ['helene', 'quarante', 'auxiliaire', 'quatorze']
    FICHE.rows.forEach((g, k) => {
      const s = Math.min(1, popS(t, Wd('03', keys[k]) - 0.1, Infinity, 0.3))
      g.setAttribute('opacity', s)
      g.setAttribute('transform', `translate(0 ${(1 - s) * 30})`)
    })
    FICHE.charge.setAttribute('opacity', Math.min(1, popS(t, Wd('03', 'jugee') - 0.1, Infinity, 0.3)))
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
      brows: isProc ? (['08', '10', '12'].includes(id) ? 'angry' : 'determined') : ['09', '13'].includes(id) ? 'determined' : ['05', '11'].includes(id) ? 'sad' : 'neutral',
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
    // 04 : l'acte, puis les trois déménagements, puis le téléphone dans la Loire.
    if (prop(TRIB.plan, id === '04', S('04') - 0.1, E('04') + 0.05, 540, 590, 0.68) > 0) {
      const u = prog(t, Wd('04', 'trois') - 0.1, 0.9, ease.out3)
      TRIB.plan.pins.forEach((p, k) => p.setAttribute('opacity', clamp(u * 3.2 - k).toFixed(3)))
      TRIB.plan.trajet.setAttribute('stroke-dashoffset', (-60 * t).toFixed(1))
      TRIB.plan.trajet.setAttribute('opacity', u > 0.3 ? 1 : 0)
      const f = prog(t, Wd('04', 'telephone') - 0.05, 0.7, ease.in3)
      TRIB.plan.tel.setAttribute('opacity', f > 0 && f < 1 ? 1 : 0)
      TRIB.plan.tel.setAttribute('transform', `translate(150 ${lerp(-60, 186, f)}) rotate(${lerp(0, 160, f)})`)
      TRIB.plan.ronds.setAttribute('opacity', f >= 1 ? (0.9 * Math.max(0, 1 - (t - Wd('04', 'telephone') - 0.65) / 1.5)).toFixed(3) : 0)
    }
    if (prop(TRIB.radio, id === '05', S('05') - 0.1, E('05') + 0.05, 540, 590, 0.68) > 0) {
      TRIB.radio.age.setAttribute('opacity', t > Wd('05', 'trois') - 0.1 ? 1 : 0)
      TRIB.radio.frac.setAttribute('opacity', t > Wd('05', 'bras') - 0.1 ? 1 : 0)
      TRIB.radio.lit.setAttribute('opacity', Math.min(1, popS(t, Wd('05', 'tombee') - 0.1, Infinity, 0.25)).toFixed(3))
    }
    if (prop(TRIB.ferrand, id === '06', S('06') - 0.1, E('06') + 0.05, 540, 590, 0.7) > 0) {
      TRIB.ferrand.factures.setAttribute('opacity', Math.min(1, popS(t, Wd('06', 'quarante') - 0.1, Infinity, 0.3)).toFixed(3))
    }
    if (prop(TRIB.plaintes, id === '07', S('07') - 0.1, E('07') + 0.05, 540, 590, 0.7) > 0) {
      TRIB.plaintes.dossiers.forEach((d, k) => d.setAttribute('opacity', t > (k ? Wd('07', 'deux', 1) : S('07')) - 0.1 ? 1 : 0))
      TRIB.plaintes.certif.setAttribute('opacity', Math.min(1, popS(t, Wd('07', 'pediatre') - 0.1, Infinity, 0.3)).toFixed(3))
      TRIB.plaintes.hl.setAttribute('opacity', t > Wd('07', 'incompatible') - 0.1 ? 0.9 : 0)
    }
    if (prop(TRIB.lettre, id === '08', S('08') - 0.1, E('08') + 0.05, 540, 640, 0.66) > 0) {
      TRIB.lettre.feuille.setAttribute('opacity', Math.min(1, popS(t, Wd('08', 'lettre') - 0.1, Infinity, 0.3)).toFixed(3))
      TRIB.lettre.croix.setAttribute('opacity', Math.min(1, popS(t, Wd('08', 'morte') - 0.1, Infinity, 0.2)).toFixed(3))
    }
    if (prop(TRIB.carnet, id === '09', S('09') - 0.1, E('09') + 0.05, 540, 590, 0.68) > 0) {
      const u = prog(t, Wd('09', 'six') - 0.1, 1.4, ease.out3)
      TRIB.carnet.ans.forEach((a, k) => a.setAttribute('opacity', clamp(u * 7 - k).toFixed(3)))
      TRIB.carnet.zero.setAttribute('opacity', Math.min(1, popS(t, Wd('09', 'urgences') - 0.1, Infinity, 0.3)).toFixed(3))
    }
    if (prop(TRIB.dessin, id === '10', S('10') - 0.1, E('10') + 0.05, 540, 590, 0.68) > 0) {
      const v = t > Wd('10', 'vivant') - 0.1
      TRIB.dessin.papa.setAttribute('opacity', v ? 1 : 0.45)
      TRIB.dessin.vivant.setAttribute('opacity', Math.min(1, popS(t, Wd('10', 'vivant') - 0.1, Infinity, 0.25)).toFixed(3))
    }
    if (prop(TRIB.table, id === '11', S('11') - 0.1, E('11') + 0.05, 540, 590, 0.68) > 0) {
      const c = popS(t, Wd('11', 'cachee') - 0.12, Infinity, 0.3)
      TRIB.table.petite.setAttribute('opacity', Math.min(1, c).toFixed(3))
      TRIB.table.petite.setAttribute('transform', `translate(${(3 * Math.sin(t * 19) * Math.min(1, c)).toFixed(1)} 130)`)
    }
    if (prop(TRIB.barreaux, id === '12', S('12') - 0.1, E('12') + 0.05, 540, 600, 0.76) > 0) {
      TRIB.barreaux.peine.setAttribute('opacity', t > Wd('12', 'requiers') - 0.1 ? 1 : 0)
    }
    prop(TRIB.choc, id === '13', S('13') - 0.08, E('13') + 0.1, 540, 600, 0.68)
  }

  if (cur === VOTE) {
    cam(VOTE, t, { zoom: 1.0, cy: 1000, push: 0.015 })
    VOTE.actor.update(t, { x: 540, y: 1360, scale: 1.1, brows: 'sad', look: [0, -0.2], armR: [0.1, 0.8], armL: [0.1, 0.8], seed: 2.6, headNod: 0.05 })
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
  updateGrain(t, cur === TOMBE ? 14 : cur === ECOLE ? 12 : 13)
}

// Grain (un peu plus fort sur la preuve).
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
  await document.fonts.ready
  await document.fonts.load('900 80px "Figtree Variable"')
  seek(0)
})()
window.__promo = { ready, seek, duration: C.duration, fps: FPS }
