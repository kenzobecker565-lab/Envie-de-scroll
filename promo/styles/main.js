/**
 * Essais de styles : le même passage d'« Incendie » (répliques 04 et 05, voix et
 * son d'origine), dessiné de quatre façons. Deux styles sérieux, deux cartoon.
 */
import { clamp, ease, lerp, prog, rng } from '../engine.js'
import { clip, defs, lg, rg, svg, txt } from '../incendie/kit.js'
import { makeCues } from '../incendie/cues.js'
import { PAL, camion, carte, salle, ville } from './decor.js'
import { INK, circ, paint, rr } from './pinceaux.js'
import { perso } from './perso.js'

const C = makeCues(await (await fetch('../incendie/timeline.json')).json())
const LIP = await (await fetch('../incendie/levres.json')).json()
const { S, E, W: Wd } = C
export const T0 = S('04') - 0.1
const D = S('06') - 0.2 - T0
const CARD = 1.0
const NOMS = [['SÉRIEUX', 'LE FILM D’ANIMATION'], ['SÉRIEUX', 'LE PAPIER DÉCOUPÉ'], ['CARTOON', 'LE DESSIN ANIMÉ'], ['CARTOON', 'LES FIGURINES']]
const show = (e, on) => e.setAttribute('display', on ? 'inline' : 'none')
const back = ease.back(1.9)

// Les lèvres, comme dans « Incendie ».
const SH = { a: [0.1, 1], e: [0, 0.75], i: [0.85, 0.7], y: [0.85, 0.7], o: [-0.65, 0.9], u: [-1, 0.6], b: [0, 0], p: [0, 0], m: [0, 0.02], f: [0.2, 0.25], v: [0.2, 0.25] }
const VIS = {}
for (const l of C.lines) VIS[l.id] = l.words.map((w, i) => ({
  t0: w.t, t1: Math.min(l.words[i + 1]?.t ?? l.start + l.dur, w.t + 0.9),
  seq: [...(w.w.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '').replace(/eau|au/g, 'o').replace(/oi/g, 'ua').replace(/ou|eu/g, 'u').replace(/ai|ei/g, 'e').replace(/(.)e?[stdx]?$/, '$1') || 'e')].map((c) => SH[c] ?? [0.1, 0.45]),
}))
function lips(l, t) {
  if (t < l.start || t > l.start + l.dur + 0.1) return { mouth: 0, wide: 0 }
  const env = LIP[l.id] ?? []
  const i = (t - l.start) * 60
  const e = lerp(env[Math.floor(i)] ?? 0, env[Math.floor(i) + 1] ?? 0, i % 1)
  let wide = 0
  let open = 0
  for (let k = -3; k <= 3; k++) {
    const w = VIS[l.id].findLast((x) => t + k * 0.016 >= x.t0)
    const s = w ? w.seq[Math.min(w.seq.length - 1, Math.max(0, Math.floor(((t + k * 0.016 - w.t0) / (w.t1 - w.t0)) * w.seq.length)))] : [0, 0.4]
    wide += s[0] / 7
    open += s[1] / 7
  }
  return { mouth: Math.min(1, e * (0.3 + 0.95 * open)), wide: wide * Math.min(1, e * 2) }
}

const stage = document.getElementById('stage')
const ui = document.getElementById('ui')
const root = svg('svg', { width: 1080, height: 1920, viewBox: '0 0 1080 1920' }, stage)
root.append(defs)
const L4 = C.line('04')
const L5 = C.line('05')
const T_B = Wd('04', 'nexistait') - 0.15
const T_C = S('05') - 0.12

const FR = {
  // Cadre de l'encart : [x, y, w, h, rayon]
  1: [60, 334, 960, 410, 6], 2: [82, 330, 916, 404, 0], 3: [70, 326, 940, 404, 46], 4: [120, 342, 840, 396, 100],
}
function encart(st, parent) {
  const g = svg('g', {}, parent)
  const [x, y, w, h, r] = FR[st]
  const d = rr(-w / 2, -h / 2, w, h, r)
  if (st === 1) { svg('path', { d: rr(-w / 2, -h / 2 + 18, w, h, r), fill: '#000', opacity: 0.4 }, g) }
  if (st === 2) paint(2, g, `M ${-w / 2 - 22} ${-h / 2 - 20} L ${w / 2 + 20} ${-h / 2 - 26} L ${w / 2 + 26} ${h / 2 + 22} L ${-w / 2 - 18} ${h / 2 + 26} Z`, '#fbf4e4')
  if (st === 3) paint(3, g, `${d} M 40 ${h / 2 - 20} L 26 ${h / 2 + 50} L 150 ${h / 2 - 20} Z`, '#ffffff', { flat: true, lw: 15 })
  if (st === 4) paint(4, g, rr(-w / 2 - 34, -h / 2 - 34, w + 68, h + 68, r + 30), '#ffffff')
  const c = clip([['path', { d }]])
  const q = svg('g', { transform: 'scale(0.8)' }, svg('g', { 'clip-path': c.url }, g))
  const camG = svg('g', {}, q)
  const c0 = PAL[st]
  svg('rect', { x: -600, y: -400, width: 1200, height: 800, fill: lg(c0.sky) }, camG)
  const r1 = rng(4)
  const bl = svg('g', {}, camG)
  for (let i = 0; i < 16; i++) { const bh = 150 + r1() * 190; paint(st, bl, st === 4 ? rr(-600 + i * 130, 130 - bh, 112, bh + 40, 36) : `M ${-600 + i * 130} 160 V ${130 - bh} h 112 V 160 Z`, c0.b[1 + (i % 2)], { lw: 7, dx: 12 }); for (let k = 0; k < 4; k++) if (r1() > 0.4) svg('rect', { x: -576 + i * 130 + (k % 2) * 40, y: 166 - bh + Math.floor(k / 2) * 52, width: 22, height: 26, rx: st === 4 ? 8 : 1, fill: c0.win, opacity: 0.85 }, bl) }
  svg('rect', { x: -600, y: 130, width: 1200, height: 400, fill: c0.road }, camG)
  const cam = camion(st, camG)
  const map = carte(st, q)
  // « N'existait pas » : le feu barré.
  const no = svg('g', {}, camG)
  paint(st, no, 'M 0 86 C -70 86 -84 24 -52 -20 C -46 8 -28 6 -26 -14 C -28 -58 0 -80 14 -110 C 18 -66 66 -34 66 26 C 66 66 40 86 0 86 Z', '#ff8a2a', { lw: 10 })
  paint(st, no, 'M 2 86 C -34 86 -38 50 -16 26 C -8 40 4 34 8 8 C 32 34 42 86 2 86 Z', '#ffe27a', { flat: true, lw: 0 })
  const cross = svg('path', { d: 'M -96 -96 L 96 92 M 96 -96 L -96 92', fill: 'none', stroke: st === 3 ? INK : '#fff', 'stroke-width': 44, 'stroke-linecap': st === 1 ? 'butt' : 'round' }, no)
  const cross2 = svg('path', { d: 'M -96 -96 L 96 92 M 96 -96 L -96 92', fill: 'none', stroke: PAL[st].red, 'stroke-width': 26, 'stroke-linecap': st === 1 ? 'butt' : 'round' }, no)
  if (st === 1) svg('path', { d, fill: 'none', stroke: '#ffffff', 'stroke-width': 4, opacity: 0.7 }, g)
  if (st === 4) svg('path', { d: `M ${-w / 2 + 60} ${-h / 2 + 70} Q ${-w / 2 + 74} ${-h / 2 + 34} ${-w / 2 + 150} ${-h / 2 + 30}`, fill: 'none', stroke: '#fff', 'stroke-width': 18, 'stroke-linecap': 'round', opacity: 0.75 }, g)
  return (t, isMap, t0) => {
    const u = clamp((t - t0) / 0.36)
    const s = st === 1 ? ease.out3(u) : back(u)
    const dy = st === 1 ? 40 * (1 - s) : 0
    const rot = { 1: 0, 2: -1.6 + (1 - u) * -14, 3: 1.4 * Math.sin(t * 2.4), 4: 1.2 * Math.sin(t * 1.8) }[st]
    g.setAttribute('transform', `translate(${x + w / 2} ${(y + h / 2 + dy + (st > 2 ? 7 * Math.sin(t * 2) : 0)).toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${(st === 1 ? 1 : Math.max(0.001, s)).toFixed(4)})`)
    g.setAttribute('opacity', st === 1 ? s.toFixed(3) : 1)
    show(camG, !isMap)
    show(map.g, isMap)
    if (isMap) map.update(t, Wd('05', 'quatre'), Wd('05', 'quarante'))
    else {
      bl.setAttribute('transform', `translate(${(-(t * 90) % 260).toFixed(1)} 0)`)
      cam.g.setAttribute('transform', `translate(-130 196) scale(${st === 4 ? 0.98 : 0.74})`)
      cam.update(t)
      const a = Wd('04', 'nexistait')
      const k = clamp((t - a + 0.05) / 0.25)
      const kk = clamp((t - Wd('04', 'pas')) / 0.14)
      show(no, k > 0)
      no.setAttribute('transform', `translate(${st === 4 ? 350 : 400} -50) scale(${(Math.max(0.001, back(k)) * (1.35 + 0.05 * Math.sin(t * 9))).toFixed(3)})`)
      for (const e of [cross, cross2]) { show(e, kk > 0); e.setAttribute('transform', `scale(${lerp(2.2, 1, kk).toFixed(3)})`) }
    }
  }
}

const POS = { 1: [1156, 1.22], 2: [1166, 1.1], 3: [1216, 0.94], 4: [1196, 0.9] }
const STY = [1, 2, 3, 4].map((st) => {
  const g = svg('g', {}, root)
  const vi = ville(st, g)
  const mk = (who) => {
    const q = svg('g', {}, g)
    const fond = salle(st, q, who === 'procureur')
    const pe = perso(st, q, who, st === 1 ? (who === 'procureur' ? PAL[1].rimP : PAL[1].rimA) : null)
    if (st === 1) svg('rect', { x: -100, y: 1150, width: 1280, height: 900, fill: lg([[0, '#060a16', 0], [1, '#060a16', 0.75]]) }, q)
    return { q, fond, pe, enc: encart(st, q) }
  }
  const P = mk('procureur')
  const A = mk('avocate')
  // Finitions.
  if (st === 1) {
    svg('rect', { width: 1080, height: 1920, fill: rg([[0.45, '#04060f', 0], [1, '#04060f', 0.7]], [0.5, 0.5, 0.8]) }, g)
    svg('rect', { width: 1080, height: 380, fill: lg([[0, '#04060f', 0.7], [1, '#04060f', 0]]) }, g)
  }
  const box = document.createElement('div')
  box.className = `s${st}`
  ui.append(box)
  const div = (cls, s) => { const e = document.createElement('div'); e.className = cls; e.textContent = s; box.append(e); return e }
  const cards = [
    [S('04') + 0.02, T_B, 'ELLE A ENVOYÉ LES POMPIERS'], [T_B + 0.1, Wd('04', 'seul') - 0.1, 'POUR UN FEU INVENTÉ'], [Wd('04', 'seul') - 0.06, T_C, 'LE SEUL CAMION DE LA VILLE'],
    [T_C + 0.1, Wd('05', 'quatre') - 0.1, 'LE SEUL CAMION, OUI'], [Wd('05', 'quatre') - 0.06, Wd('05', 'quarante') - 0.1, 'À 4 MIN DU BÉBÉ'], [Wd('05', 'quarante') - 0.06, 99, 'L’AMBULANCE : 40 MIN'],
  ].map(([a, b, s]) => ({ a, b, e: div('card', s) }))
  const caps = []
  for (const l of [L4, L5]) {
    let c = null
    l.words.forEach((w, i) => {
      if (!c || c.w.length >= 3 || /[,.:;?!…]$/.test(l.words[i - 1]?.w ?? '')) { c = { w: [], a: w.t - 0.06, l }; if (caps.at(-1)) caps.at(-1).b = c.a; caps.push(c) }
      c.w.push(w)
    })
    caps.at(-1).b = l.start + l.dur + 0.15
  }
  for (const c of caps) { c.e = div('cap', ''); c.s = c.w.map((w) => { const e = document.createElement('span'); e.textContent = w.w; c.e.append(e); return e }) }
  const who = div('who', '')
  div('lab', `STYLE ${st} · ${NOMS[st - 1][1]}`)
  return { st, g, vi, P, A, box, cards, caps, who }
})

// Carton entre deux essais.
const gT = svg('g', {}, root)
svg('rect', { width: 1080, height: 1920, fill: '#141826' }, gT)
const tNum = txt(gT, '', { x: 540, y: 1000, 'font-size': 420, fill: '#ffd23f' })
const tGen = txt(gT, '', { x: 540, y: 600, 'font-size': 70, fill: '#ffffff' })
const tNom = txt(gT, '', { x: 540, y: 1160, 'font-size': 76, fill: '#ffffff' })

// Fibre du papier (style 2) et grain (style 1).
const cv = document.createElement('canvas')
cv.width = 540; cv.height = 960
cv.style.cssText = 'position:absolute;inset:0;width:1080px;height:1920px;z-index:2;pointer-events:none'
stage.append(cv)
const cx = cv.getContext('2d')
const rr0 = rng(9)
const im = cx.createImageData(540, 960)
for (let i = 0; i < im.data.length; i += 4) { const v = 90 + rr0() * 150; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255 }
cx.putImageData(im, 0, 0)
cx.globalAlpha = 0.25
for (let i = 0; i < 1500; i++) { const x = rr0() * 540; const y = rr0() * 960; const a = rr0() * 6.3; cx.strokeStyle = rr0() > 0.5 ? '#fff' : '#555'; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + 9 * Math.cos(a), y + 9 * Math.sin(a), x + 16 * Math.cos(a + 0.6), y + 16 * Math.sin(a + 0.6)); cx.stroke() }

function seek(g) {
  g = clamp(g, 0, 4 * (CARD + D) - 1e-6)
  const n = Math.floor(g / (CARD + D))
  const u = g - n * (CARD + D)
  const title = u < CARD
  show(gT, title)
  STY.forEach((s, i) => { show(s.g, !title && i === n); s.box.style.display = !title && i === n ? '' : 'none' })
  cv.style.display = title || n > 1 ? 'none' : ''
  cv.style.mixBlendMode = 'soft-light'
  cv.style.opacity = n === 1 ? 0.3 : 0.14
  if (title) {
    const k = back(clamp(u / 0.3))
    tNum.textContent = n + 1
    tGen.textContent = NOMS[n][0]
    tNom.textContent = NOMS[n][1]
    tNum.setAttribute('transform', `translate(540 860) scale(${Math.max(0.01, k).toFixed(3)}) translate(-540 -860)`)
    return
  }
  const X = STY[n]
  const st = X.st
  const tr = T0 + u - CARD
  // Le papier s'anime en douze images par seconde, comme en image par image.
  const t = st === 2 ? Math.floor(tr * 12) / 12 : tr
  const sc = tr < T_B ? 0 : tr < T_C ? 1 : 2
  show(X.vi.g, sc === 0)
  show(X.P.q, sc === 1)
  show(X.A.q, sc === 2)
  const t0 = [T0, T_B, T_C][sc]
  // La caméra : posée en style 1, à ressort dans les cartoons.
  const z = st === 1 ? 1.02 + 0.02 * (t - t0) : st === 2 ? 1.02 : 1 + 0.09 * (1 - back(clamp((t - t0) / 0.4)))
  const pan = st === 1 ? 14 * Math.sin(t * 0.5) : 0
  X.g.setAttribute('transform', `translate(${(540 + pan).toFixed(2)} 960) scale(${z.toFixed(4)}) translate(-540 -960)`)
  if (sc === 0) X.vi.update(t)
  else {
    const isP = sc === 1
    const V = isP ? X.P : X.A
    const l = isP ? L4 : L5
    V.fond.update(t)
    const [y, s] = POS[st]
    const pop = isP ? prog(t, Wd('04', 'seul') - 0.1, 0.18) * (1 - prog(t, Wd('04', 'seul') + 0.6, 0.3)) : prog(t, Wd('05', 'quarante') - 0.1, 0.18) * (1 - prog(t, Wd('05', 'quarante') + 0.7, 0.3))
    const inn = st > 2 ? 1 - back(clamp((t - t0) / 0.42)) : 0
    V.pe.update(t, {
      x: 540, y: y + inn * 500, scale: s, ...lips(l, st === 2 ? t : tr), sp: tr > l.start && tr < l.start + l.dur ? 1 : 0,
      up: ease.out3(clamp((t - t0 - 0.15) / 0.45)), pose: isP && t > Wd('04', 'seul') - 0.1 ? 'point' : 'open', pop, sad: isP ? 0.2 : 0.9,
      hop: st > 2 ? 34 * pop * Math.abs(Math.sin((t - t0) * 8)) : 0,
    })
    V.enc(t, !isP, t0 + 0.05)
  }
  for (const c of X.cards) {
    const on = tr >= c.a && tr < c.b
    c.e.style.display = on ? '' : 'none'
    if (!on) continue
    const k = clamp((tr - c.a) / 0.22)
    c.e.style.top = '216px'
    c.e.style.opacity = Math.min(1, k * 2)
    c.fit ??= Math.min(1, (st === 3 ? 960 : 1020) / c.e.offsetWidth)
    c.e.style.transform = `translate(-50%, -50%) rotate(${[0, -1.6, -3, 0][st - 1]}deg) scale(${(c.fit * (st === 1 ? 1.08 - 0.08 * ease.out3(k) : 1.7 - 0.7 * back(k))).toFixed(3)})`
  }
  for (const c of X.caps) {
    const on = tr >= c.a && tr < c.b
    c.e.style.display = on ? '' : 'none'
    if (!on) continue
    c.fit ??= Math.min(1, 960 / c.e.offsetWidth)
    c.e.style.top = st === 4 ? '1494px' : '1450px'
    c.e.style.transform = `translate(-50%, -50%) scale(${c.fit.toFixed(3)})`
    c.w.forEach((w, i) => {
      const k = clamp((tr - w.t + 0.05) / 0.14)
      const nx = c.w[i + 1]?.t ?? 1e9
      c.s[i].style.opacity = k > 0 ? 1 : 0
      c.s[i].className = tr >= w.t - 0.05 && tr < nx - 0.05 ? 'on' : ''
      c.s[i].style.transform = st === 1 ? '' : `scale(${(0.5 + 0.5 * back(k)).toFixed(3)}) rotate(${st === 2 ? (i % 2 ? 1.6 : -1.4) : 0}deg)`
    })
  }
  X.who.style.display = sc ? '' : 'none'
  X.who.textContent = sc === 1 ? 'LE PROCUREUR' : 'L’AVOCAT DE LA DÉFENSE'
  X.who.style.top = st === 4 ? '1392px' : '1346px'
  X.who.style.transform = 'translate(-50%, -50%)'
}

const ready = (async () => {
  await document.fonts.ready
  await document.fonts.load('900 80px "Figtree Variable"')
  seek(0)
})()
window.__promo = { ready, seek, duration: 4 * (CARD + D), fps: 60, T0, D, CARD }
