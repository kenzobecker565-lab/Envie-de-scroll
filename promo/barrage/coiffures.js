/**
 * Les coupes de cheveux, dessinées à la main.
 * Une mèche : [x0, y0, cx, cy, x1, y1, largeur], de la racine à la pointe.
 */
import { clip, lg, svg } from './kit.js'

const hx = (h) => { const a = parseInt(h.slice(1), 16); return [(a >> 16) & 255, (a >> 8) & 255, a & 255] }
const mix = (a, b, k) => `#${hx(a).map((x, i) => Math.round(x + (hx(b)[i] - x) * k).toString(16).padStart(2, '0')).join('')}`
const f1 = (n) => +n.toFixed(1)
const alea = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x) }

function feuille([x0, y0, cx, cy, x1, y1, w]) {
  const A = []
  const B = []
  for (let i = 0; i <= 14; i++) {
    const u = i / 14
    const v = 1 - u
    const x = v * v * x0 + 2 * v * u * cx + u * u * x1
    const y = v * v * y0 + 2 * v * u * cy + u * u * y1
    const dx = 2 * v * (cx - x0) + 2 * u * (x1 - cx)
    const dy = 2 * v * (cy - y0) + 2 * u * (y1 - cy)
    const n = Math.hypot(dx, dy) || 1
    const k = (w / 2) * Math.pow(Math.sin(Math.PI * Math.pow(u * 0.93 + 0.07, 0.72)), 0.75)
    A.push(`${f1(x - (dy / n) * k)} ${f1(y + (dx / n) * k)}`)
    B.unshift(`${f1(x + (dy / n) * k)} ${f1(y - (dx / n) * k)}`)
  }
  return `M ${[...A, ...B].join(' L ')} Z`
}

/**
 * Chaque coupe tient dans une silhouette nette (dessinée pour un crâne de
 * demi-largeur 100), des masses claires et des creux sombres.
 */
const COUPES = {
  // Raie sur le côté, courte et bien peignée.
  raie: {
    d: 'M -102 -196 C -107 -250 -102 -290 -78 -314 L -60 -322 C -34 -358 46 -370 84 -336 C 110 -312 107 -250 102 -196 L 91 -180 L 85 -216 C 74 -234 34 -238 -4 -246 C -28 -250 -46 -244 -58 -230 L -82 -216 L -91 -180 Z',
    clair: [[-52, -254, 6, -330, 92, -268, 24], [-54, -296, 14, -366, 92, -312, 20], [-68, -300, -98, -286, -99, -228, 14]],
    creux: [[-57, -232, -52, -280, -62, -326, 7], [-52, -272, 14, -342, 98, -286, 8], [-54, -238, 16, -292, 98, -226, 9], [-64, -262, -88, -266, -95, -206, 7]],
  },
  // Côtés courts, dessus long ramené vers l'arrière.
  volume: {
    d: 'M -101 -196 C -105 -244 -104 -276 -94 -302 C -86 -346 -34 -372 16 -368 C 62 -366 94 -340 100 -296 C 105 -260 103 -230 101 -196 L 91 -180 L 86 -212 L 72 -238 C 44 -246 20 -240 4 -232 C -16 -242 -46 -246 -70 -236 L -86 -212 L -91 -180 Z',
    clair: [[-58, -244, -88, -312, -34, -354, 20], [-22, -246, -42, -322, 10, -362, 20], [16, -242, 14, -316, 48, -358, 16]],
    creux: [[-40, -242, -66, -318, -14, -362, 9], [-4, -236, -18, -316, 30, -366, 9], [34, -242, 36, -310, 70, -352, 9], [60, -240, 76, -290, 90, -326, 8], [-76, -234, -96, -280, -84, -318, 7]],
  },
  // Courte et texturée, frange légère sur le côté.
  frange: {
    d: 'M -101 -194 C -107 -246 -102 -292 -76 -318 C -58 -342 -28 -338 -12 -352 C 18 -360 46 -346 60 -344 C 96 -328 108 -256 102 -194 L 91 -180 L 87 -208 C 86 -220 82 -228 74 -234 C 74 -222 70 -212 62 -206 C 58 -220 48 -232 34 -240 C 30 -230 22 -222 10 -218 C 4 -230 -8 -240 -24 -246 C -36 -242 -50 -238 -62 -236 C -76 -232 -84 -222 -87 -208 L -91 -180 Z',
    clair: [[-74, -250, -84, -312, -20, -334, 18], [-44, -254, -20, -322, 58, -232, 22], [-10, -330, 48, -334, 76, -246, 18]],
    creux: [[-56, -244, -58, -308, 6, -346, 8], [-34, -256, 4, -300, 36, -238, 8], [-20, -300, 40, -316, 68, -222, 9], [16, -338, 82, -324, 92, -230, 8], [-82, -226, -98, -270, -78, -306, 7]],
  },
  // Ondulée, volume sur le dessus, une mèche libre.
  ondulee: {
    d: 'M -101 -196 C -106 -240 -105 -268 -97 -290 C -110 -330 -76 -368 -36 -362 C -16 -390 42 -392 62 -368 C 98 -370 124 -330 107 -294 C 109 -262 104 -230 101 -196 L 91 -180 L 86 -212 L 74 -236 C 50 -226 32 -232 18 -248 C 4 -232 -18 -230 -36 -242 C -52 -234 -72 -234 -86 -212 L -91 -180 Z',
    clair: [[-64, -244, -112, -322, -38, -350, 24], [-22, -246, -60, -346, 32, -374, 24], [28, -246, 6, -336, 84, -352, 22]],
    creux: [[-42, -242, -84, -330, -12, -364, 10], [2, -242, -26, -340, 56, -368, 10], [48, -236, 32, -318, 104, -326, 10], [70, -238, 74, -280, 104, -290, 8]],
    libre: [4, -262, 40, -246, 26, -200, 13],
  },
  // Très courte et bouclée, contours nets.
  boucles: {
    d: 'M -100 -196 C -106 -246 -100 -296 -74 -318 C -34 -340 34 -340 74 -318 C 100 -296 106 -246 100 -196 L 91 -180 L 87 -218 L 76 -234 Q 0 -242 -76 -234 L -87 -218 L -91 -180 Z',
    clair: [], creux: [],
  },
  // Mi-longue, coiffée en arrière et dégagée du visage.
  longue: {
    d: 'M -104 -150 C -114 -230 -110 -296 -74 -332 C -44 -362 4 -350 16 -356 C 60 -366 98 -340 108 -296 C 116 -246 112 -200 104 -150 L 94 -140 C 95 -184 90 -212 74 -230 C 54 -246 30 -248 10 -238 C -14 -250 -46 -250 -70 -232 C -90 -212 -95 -184 -94 -140 Z',
    clair: [[-46, -246, -100, -290, -104, -186, 16], [-20, -248, -76, -350, -102, -238, 18], [30, -248, 70, -340, 104, -232, 16], [4, -246, 10, -330, 70, -338, 16]],
    creux: [[-34, -248, -92, -326, -105, -210, 8], [-4, -244, -44, -352, -96, -276, 8], [14, -242, 50, -350, 104, -262, 8], [46, -244, 94, -290, 104, -186, 8]],
    nuque: true,
  },
}

export function coiffer({ arriere, tete, devant, coupe, W, hc, skin, rim, simple = false }) {
  const C = COUPES[coupe]
  const k = W / 100
  const sombre = mix(hc, '#160a2a', 0.45)
  const clair = mix(hc, '#fff0d8', 0.2)
  const g = svg('g', { transform: `scale(${k} 1)` }, devant)
  // Tempes : dégradé du cheveu vers la peau.
  const net = coupe === 'boucles' || coupe === 'volume' || coupe === 'ondulee'
  for (const s of [-1, 1]) {
    const d = `M ${s * 80} -240 L ${s * 108} -240 L ${s * 107} -112 L ${s * 91} -116 L ${s * 92} -170 L ${s * 86} -212 Z`
    svg('path', { d, transform: `scale(${k} 1)`, fill: lg([[0, s > 0 ? sombre : hc], [0.35, mix(s > 0 ? sombre : hc, skin, net ? 0.3 : 0.08)], [1, mix(hc, skin, net ? 0.85 : 0.6)]], [0, 0, 0, 1]) }, tete)
  }
  if (C.nuque) for (const s of [-1, 1]) {
    const q = svg('g', { transform: `scale(${k} 1)` }, arriere)
    svg('path', { d: `M ${s * 60} -240 C ${s * 128} -230 ${s * 132} -140 ${s * 122} -84 C ${s * 118} -58 ${s * 126} -44 ${s * 134} -34 C ${s * 110} -24 ${s * 84} -30 ${s * 60} -44 Z`, fill: s > 0 ? sombre : mix(hc, '#160a2a', 0.3) }, q)
    svg('path', { d: feuille([s * 108, -180, s * 126, -110, s * 106, -44, 10]), fill: s > 0 ? mix(sombre, '#160a2a', 0.3) : sombre }, q)
  }
  const contre = mix(rim, '#ffffff', 0.15)
  const fond = svg('g', { transform: `scale(${k} 1)` }, arriere)
  svg('path', { d: C.d, fill: contre, transform: 'translate(5 -1)' }, fond)
  if (coupe === 'boucles') {
    // Le contour frisotte à peine.
    for (const [c, dx, ou] of [[contre, 4, fond], [hc, 0, g]]) for (let i = 0; i <= 20; i++) {
      const a = Math.PI * (0.93 - (i / 20) * 0.86)
      svg('circle', { cx: f1(Math.cos(a) * 95 + dx), cy: f1(-236 - Math.sin(a) * 94), r: 7 + 2.5 * alea(i), fill: c }, ou)
    }
  }
  const c = clip([['path', { d: C.d }]])
  const q = svg('g', { 'clip-path': c.url }, g)
  svg('path', { d: C.d, fill: lg([[0, mix(hc, clair, 0.35)], [1, mix(hc, sombre, 0.35)]], [0, 0, 0, 1]) }, q)
  for (const m of simple ? C.clair.slice(0, 2) : C.clair) svg('path', { d: feuille(m), fill: clair }, q)
  if (coupe === 'boucles') for (let i = 0; i < 46; i++) {
    const x = -90 + (i % 9) * 22 + 12 * alea(i)
    const y = -250 - Math.floor(i / 9) * 17 - 9 * alea(i + 60)
    const r = 5 + 3 * alea(i + 20)
    svg('path', { d: `M ${f1(x - r)} ${f1(y + 3)} C ${f1(x - r)} ${f1(y - r - 3)} ${f1(x + r)} ${f1(y - r - 2)} ${f1(x + r * 0.8)} ${f1(y + 3)}`, fill: 'none', stroke: mix(hc, '#fff0d8', 0.1 + 0.14 * alea(i + 5)), 'stroke-width': 3.6, 'stroke-linecap': 'round' }, q)
  }
  // Côté à l'ombre, puis les creux entre les masses.
  svg('path', { d: 'M 66 -400 C 40 -330 62 -280 56 -170 L 160 -170 L 160 -400 Z', fill: sombre, opacity: 0.55 }, q)
  for (const m of simple ? C.creux.slice(0, 2) : C.creux) svg('path', { d: feuille(m), fill: sombre }, q)
  if (C.libre) {
    svg('path', { d: feuille(C.libre), fill: mix(skin, '#160a2a', 0.3), transform: 'translate(5 5)' }, g)
    svg('path', { d: feuille(C.libre), fill: hc }, g)
  }
}
