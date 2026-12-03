/**
 * Personnage en motion design 2D (SVG) : buste, tête expressive, bras articulés.
 * Tout est dessiné avec des formes simples et des aplats, un côté ombré et un
 * liseré de lumière, comme dans les vidéos d'explication animées.
 *
 *   const p = makePerson(svgGroup, { robe: '#c0392b', hair: 'slick', ... })
 *   p.update(t, { mouth, brows: 'angry', look: [x, y], blink, armR: [épaule, coude], point: true })
 */

const NS = 'http://www.w3.org/2000/svg'
function svg(tag, attrs = {}, parent = null) {
  const el = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
  if (parent) parent.append(el)
  return el
}

const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

let UID = 0
export function makePerson(parent, o = {}) {
  const { skin = '#f1c6a0', robe = '#c0392b', jabot = true, hair = 'slick', hairColor = '#3b2416', beard = false, iris = '#3b2a1a', collar = null, female = false, vneck = null, mask = false, gloves = null, cap = null } = o
  const handColor = gloves ?? skin
  const root = svg('g', {}, parent)
  const body = svg('g', {}, root)
  const ink = shade(skin, -0.55)

  // Ombre portée douce derrière le personnage.
  svg('ellipse', { cx: 20, cy: 330, rx: 330, ry: 60, fill: '#000', opacity: 0.18 }, body)

  // Bras gauche (derrière), le torse, puis le bras droit (devant).
  const arm = (side) => {
    const g = svg('g', {}, body)
    const upper = svg('path', { fill: 'none', stroke: robe, 'stroke-width': 96, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g)
    // L'avant-bras est plus fin que le bras : sans ça le membre est un tube.
    const fore = svg('path', { fill: 'none', stroke: robe, 'stroke-width': 78, 'stroke-linecap': 'round' }, g)
    const upperShade = svg('path', { fill: 'none', stroke: shade(robe, -0.25), 'stroke-width': 40, 'stroke-linecap': 'round', opacity: 0.55 }, g)
    const cuff = svg('circle', { r: 33, fill: shade(robe, 0.38) }, g)
    const hand = svg('g', {}, g)
    // Un poing, pas une bille : le groupe est tourné pour que -y suive l'avant-bras.
    svg('rect', { x: -42, y: -48, width: 84, height: 94, rx: 34, fill: handColor }, hand)
    svg('ellipse', { cx: side * 15, cy: 20, rx: 27, ry: 28, fill: ink, opacity: 0.13 }, hand)
    svg('path', { d: 'M -19 -42 L -19 -14 M 4 -45 L 4 -14 M 26 -39 L 26 -13', fill: 'none', stroke: ink, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.22 }, hand)
    svg('path', { d: 'M -40 -24 Q -14 -36 14 -34', fill: 'none', stroke: shade(handColor, 0.3), 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.5 }, hand)
    const finger = svg('rect', { x: -14, y: -96, width: 28, height: 70, rx: 14, fill: handColor }, hand)
    return { g, upper, fore, upperShade, cuff, hand, finger, side }
  }
  const armL = arm(-1)
  // Torse : robe aux épaules arrondies.
  const torso = svg('g', {}, body)
  svg('path', { d: 'M -260 340 C -270 160 -230 40 -150 10 L 150 10 C 230 40 270 160 260 340 Z', fill: robe, stroke: shade(robe, -0.45), 'stroke-width': 8 }, torso)
  svg('path', { d: 'M 60 20 L 150 10 C 230 40 270 160 260 340 L 90 340 Z', fill: shade(robe, -0.22), opacity: 0.6 }, torso)
  svg('path', { d: 'M -240 300 C -250 170 -220 60 -150 20', fill: 'none', stroke: shade(robe, 0.35), 'stroke-width': 10, 'stroke-linecap': 'round', opacity: 0.7 }, torso)
  svg('path', { d: 'M -138 130 C -116 206 -108 274 -116 338 M 138 130 C 116 206 108 274 116 338', fill: 'none', stroke: shade(robe, -0.3), 'stroke-width': 9, 'stroke-linecap': 'round', opacity: 0.3 }, torso)
  // Revers, chemise et emmanchures : la structure du vêtement de la photo.
  svg('path', { d: 'M -150 10 L -30 10 L -58 196 L -126 150 Z M 150 10 L 30 10 L 58 196 L 126 150 Z', fill: shade(robe, -0.38) }, torso)
  svg('path', { d: 'M -150 14 C -172 60 -180 150 -172 250 M 150 14 C 172 60 180 150 172 250', fill: 'none', stroke: ink, 'stroke-width': 10, opacity: 0.18 }, torso)
  svg('path', { d: 'M -30 10 L 0 92 L 30 10 Z', fill: '#f4efe6' }, torso)
  // Tenue de bloc : col en V.
  if (vneck) svg('path', { d: 'M -70 12 L 0 120 L 70 12 Z', fill: vneck }, torso)
  if (collar) {
    svg('path', { d: 'M -90 10 Q 0 70 90 10 L 70 0 Q 0 40 -70 0 Z', fill: collar }, torso)
  }
  // Cou.
  svg('rect', { x: -48, y: -60, width: 96, height: 90, rx: 30, fill: skin }, torso)
  svg('rect', { x: -48, y: -20, width: 96, height: 40, rx: 16, fill: ink, opacity: 0.18 }, torso)
  if (jabot) {
    for (const s of [-1, 1]) svg('path', { d: `M ${s * 4} 20 L ${s * 44} 26 L ${s * 34} 150 L ${s * 6} 140 Z`, fill: '#fbf7ef' }, torso)
    svg('path', { d: 'M -44 26 L 0 60 L 44 26', fill: 'none', stroke: '#e5ddd0', 'stroke-width': 6 }, torso)
  }
  const armR = arm(1)

  // Tête.
  const head = svg('g', {}, root)
  const face = svg('g', { transform: 'translate(0 6) scale(0.78)' }, head)
  if (hair === 'bun') svg('circle', { cx: 10, cy: -335, r: 74, fill: hairColor }, face)
  // Oreilles.
  for (const s of [-1, 1]) {
    svg('ellipse', { cx: s * 132, cy: -120, rx: 30, ry: 42, fill: skin }, face)
    svg('ellipse', { cx: s * 134, cy: -118, rx: 14, ry: 22, fill: ink, opacity: 0.2 }, face)
  }
  // Crâne : un ovale large et doux.
  svg('path', { d: 'M 0 -304 C 116 -304 146 -224 144 -142 C 142 -84 130 -52 112 -24 C 92 8 54 26 0 26 C -54 26 -92 8 -112 -24 C -130 -52 -142 -84 -144 -142 C -146 -224 -116 -304 0 -304 Z', fill: skin, stroke: ink, 'stroke-width': 7, opacity: 1 }, face)
  // Côté à l'ombre (la lumière vient de la gauche).
  svg('path', { d: 'M 40 -298 C 130 -290 150 -210 148 -130 C 146 -40 100 20 0 22 C 70 0 110 -60 112 -140 C 114 -220 90 -280 40 -298 Z', fill: ink, opacity: 0.14 }, face)
  // Ombre du menton : le visage cesse d'être collé au cou.
  svg('ellipse', { cx: 0, cy: 6, rx: 96, ry: 26, fill: ink, opacity: 0.16 }, face)
  // Joues.
  for (const s of [-1, 1]) svg('ellipse', { cx: s * 82, cy: -70, rx: 30, ry: 18, fill: '#ff7b6b', opacity: 0.24 }, face)
  // Barbe.
  if (beard) svg('path', { d: 'M -140 -110 C -140 -10 -80 40 0 42 C 80 40 140 -10 140 -110 C 120 -60 90 -30 60 -40 C 30 -50 -30 -50 -60 -40 C -90 -30 -120 -60 -140 -110 Z', fill: hairColor }, face)
  // Yeux.
  const eyes = [-1, 1].map((s) => {
    const g = svg('g', { transform: `translate(${s * 54} -142)` }, face)
    const inner = svg('g', {}, g)
    svg('ellipse', { rx: 24, ry: 27, fill: '#f7f3ee' }, inner)
    const pupil = svg('g', {}, inner)
    svg('circle', { r: 14, fill: iris, stroke: '#120c08', 'stroke-width': 4, opacity: 0.95 }, pupil)
    svg('circle', { r: 7, fill: '#120c08' }, pupil)
    svg('circle', { r: 4.5, cx: 5, cy: -6, fill: '#ffffff' }, pupil)
    // Paupière supérieure : sans cette ligne l'œil reste une bille posée sur la joue.
    svg('path', { d: 'M -25 -10 Q 0 -34 25 -10', fill: 'none', stroke: ink, 'stroke-width': 10, 'stroke-linecap': 'round', opacity: 0.6 }, inner)
    svg('path', { d: 'M -18 21 Q 0 27 18 21', fill: 'none', stroke: ink, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.22 }, inner)
    if (female) svg('path', { d: `M ${-s * 38} -16 Q 0 -52 ${s * 40} -20 L ${s * 50} -34`, fill: 'none', stroke: '#1d1410', 'stroke-width': 7, 'stroke-linecap': 'round' }, inner)
    return { g, inner, pupil }
  })
  // Sourcils.
  const browEls = [-1, 1].map(() => svg('path', { fill: 'none', stroke: shade(hairColor, -0.2), 'stroke-width': 14, 'stroke-linecap': 'round' }, face))
  // Nez : une ombre sous l'aile, puis le trait.
  svg('ellipse', { cx: 8, cy: -64, rx: 22, ry: 11, fill: ink, opacity: 0.11 }, face)
  svg('path', { d: 'M -6 -112 Q -20 -70 -4 -62 Q 10 -58 22 -66', fill: 'none', stroke: ink, 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.5 }, face)
  // Bouche.
  const mouthG = svg('g', { transform: 'translate(0 -24)' }, face)
  const mouthOpen = svg('path', { fill: '#5a1a1c' }, mouthG)
  const teeth = svg('rect', { x: -26, width: 52, height: 12, rx: 5, fill: '#fffaf2' }, mouthG)
  const tongue = svg('ellipse', { rx: 20, ry: 9, fill: '#e06a6e' }, mouthG)
  const mouthLine = svg('path', { fill: 'none', stroke: '#5a1a1c', 'stroke-width': 9, 'stroke-linecap': 'round' }, mouthG)
  // Masque chirurgical baissé sous le menton.
  if (mask) {
    svg('path', { d: 'M -118 -10 Q 0 30 118 -10 L 104 60 Q 0 96 -104 60 Z', fill: '#bfe3ff' }, face)
    for (const y of [10, 34]) svg('path', { d: `M -96 ${y} Q 0 ${y + 30} 96 ${y}`, fill: 'none', stroke: '#8cc4ea', 'stroke-width': 5 }, face)
    for (const sd of [-1, 1]) svg('path', { d: `M ${sd * 116} -6 Q ${sd * 150} -70 ${sd * 132} -120`, fill: 'none', stroke: '#e9f5ff', 'stroke-width': 6 }, face)
  }
  // Larme.
  const tear = svg('path', { d: 'M 0 0 C 10 14 12 24 0 28 C -12 24 -10 14 0 0 Z', fill: '#8fd3ff', opacity: 0 }, face)
  // Les cheveux posent une ombre sur le front : on redessine la même silhouette
  // 18 px plus bas, en sombre, découpée au crâne. Marche pour les six coiffures.
  const cid = `cr${++UID}`
  const cp = svg('clipPath', { id: cid }, face)
  svg('path', { d: 'M 0 -304 C 116 -304 146 -224 144 -142 C 142 -84 130 -52 112 -24 C 92 8 54 26 0 26 C -54 26 -92 8 -112 -24 C -130 -52 -142 -84 -144 -142 C -146 -224 -116 -304 0 -304 Z' }, cp)
  const ombreCheveux = svg('g', { 'clip-path': `url(#${cid})`, opacity: 0.38 }, face)
  const hairShadow = (d) => svg('path', { d, fill: shade(hairColor, -0.6), transform: 'translate(0 20)' }, ombreCheveux)
  // Cheveux par-dessus.
  if (hair === 'slick') {
    hairShadow('M -150 -150 C -170 -270 -80 -330 10 -326 C 110 -322 170 -270 152 -150 C 140 -200 120 -230 60 -240 C 20 -200 -60 -210 -110 -230 C -130 -210 -140 -190 -150 -150 Z')
    svg('path', { d: 'M -150 -150 C -170 -270 -80 -330 10 -326 C 110 -322 170 -270 152 -150 C 140 -200 120 -230 60 -240 C 20 -200 -60 -210 -110 -230 C -130 -210 -140 -190 -150 -150 Z', fill: hairColor }, face)
    svg('path', { d: 'M -70 -300 C -20 -316 60 -310 100 -280', fill: 'none', stroke: shade(hairColor, 0.3), 'stroke-width': 10, 'stroke-linecap': 'round', opacity: 0.6 }, face)
  } else if (hair === 'bun') {
    hairShadow('M -152 -120 C -170 -260 -90 -318 0 -318 C 90 -318 170 -260 152 -120 C 140 -190 110 -236 30 -246 C -20 -236 -80 -222 -120 -200 C -140 -180 -148 -150 -152 -120 Z')
    svg('path', { d: 'M -152 -120 C -170 -260 -90 -318 0 -318 C 90 -318 170 -260 152 -120 C 140 -190 110 -236 30 -246 C -20 -236 -80 -222 -120 -200 C -140 -180 -148 -150 -152 -120 Z', fill: hairColor }, face)
    for (const s of [-1, 1]) svg('path', { d: `M ${s * 140} -170 C ${s * 160} -110 ${s * 150} -60 ${s * 130} -40`, fill: 'none', stroke: hairColor, 'stroke-width': 26, 'stroke-linecap': 'round' }, face)
  } else if (hair === 'cap') {
    // Calot de chirurgien.
    svg('path', { d: 'M -156 -150 C -170 -290 -80 -336 0 -334 C 90 -336 172 -290 156 -150 C 120 -170 60 -178 0 -178 C -60 -178 -120 -170 -156 -150 Z', fill: cap ?? '#2aa198' }, face)
    svg('path', { d: 'M -150 -168 C -80 -196 80 -196 150 -168', fill: 'none', stroke: '#1b6f69', 'stroke-width': 10, opacity: 0.6 }, face)
    for (let i = 0; i < 5; i++) svg('circle', { cx: -90 + i * 45, cy: -270 + (i % 2) * 30, r: 9, fill: '#ffffff', opacity: 0.35 }, face)
  } else if (hair === 'bob') {
    // Carré mi-long avec une frange de côté.
    hairShadow('M -160 -120 C -180 -280 -90 -330 0 -328 C 100 -330 182 -280 162 -120 L 172 30 C 140 40 120 30 118 -10 C 140 -120 120 -200 70 -236 C 10 -200 -70 -196 -126 -206 C -140 -150 -132 -60 -116 -10 C -120 30 -140 40 -172 30 Z')
    svg('path', { d: 'M -160 -120 C -180 -280 -90 -330 0 -328 C 100 -330 182 -280 162 -120 L 172 30 C 140 40 120 30 118 -10 C 140 -120 120 -200 70 -236 C 10 -200 -70 -196 -126 -206 C -140 -150 -132 -60 -116 -10 C -120 30 -140 40 -172 30 Z', fill: hairColor }, face)
    svg('path', { d: 'M -60 -300 C 0 -318 80 -306 120 -270', fill: 'none', stroke: shade(hairColor, 0.3), 'stroke-width': 10, 'stroke-linecap': 'round', opacity: 0.6 }, face)
  } else if (hair === 'messy') {
    // Cheveux en bataille (l'ami épuisé).
    hairShadow('M -152 -140 C -176 -230 -150 -300 -80 -320 L -60 -350 L -20 -322 L 20 -356 L 50 -318 L 100 -340 L 104 -300 C 160 -280 176 -220 152 -140 C 140 -200 110 -232 40 -238 C -10 -214 -80 -220 -120 -228 C -136 -200 -146 -170 -152 -140 Z')
    svg('path', { d: 'M -152 -140 C -176 -230 -150 -300 -80 -320 L -60 -350 L -20 -322 L 20 -356 L 50 -318 L 100 -340 L 104 -300 C 160 -280 176 -220 152 -140 C 140 -200 110 -232 40 -238 C -10 -214 -80 -220 -120 -228 C -136 -200 -146 -170 -152 -140 Z', fill: hairColor }, face)
  } else if (hair === 'short') {
    hairShadow('M -150 -160 C -160 -280 -70 -322 0 -320 C 80 -322 160 -280 150 -160 C 136 -220 110 -246 0 -250 C -110 -246 -136 -220 -150 -160 Z')
    svg('path', { d: 'M -150 -160 C -160 -280 -70 -322 0 -320 C 80 -322 160 -280 150 -160 C 136 -220 110 -246 0 -250 C -110 -246 -136 -220 -150 -160 Z', fill: hairColor }, face)
  }

  const BROWS = { neutral: [0, 0], angry: [14, 0.3], sad: [-6, -0.32], determined: [6, 0.16], surprised: [-18, -0.05] }

  function update(t, st = {}) {
    const { x = 0, y = 0, scale = 1, lean = 0, headTilt = 0, headNod = 0, mouth = 0, brows = 'neutral', look = [0, 0], blink = null, armR: armR_ = [0.15, 0.4], armL: armL_ = [0.15, 0.4], point = false, tearT = -1, seed = 0, breathe = 1 } = st
    const br = Math.sin(t * 2.2 + seed) * 3 * breathe
    root.setAttribute('transform', `translate(${x} ${y}) scale(${scale}) rotate(${lean * 57.3})`)
    body.setAttribute('transform', `translate(0 ${br * 0.4}) scale(1 ${1 + br * 0.002})`)
    head.setAttribute('transform', `translate(${headTilt * 20} ${-br + headNod * 30}) rotate(${headTilt * 57.3 * 0.25 + Math.sin(t * 1.3 + seed) * 1.2})`)
    // Bras : angle de l'épaule (0 = le long du corps, π/2 = à l'horizontale vers
    // l'extérieur, au-delà : levé) et pliure du coude, dans le même sens.
    for (const [A, [sh, el]] of [[armL, armL_], [armR, armR_]]) {
      const s = A.side
      const sx = s * 200
      const sy = 70
      const a1 = Math.PI / 2 - s * sh
      const ex = sx + Math.cos(a1) * 170
      const ey = sy + Math.sin(a1) * 170
      const a2 = Math.PI / 2 - s * (sh + el)
      const hx = ex + Math.cos(a2) * 160
      const hy = ey + Math.sin(a2) * 160
      A.upper.setAttribute('d', `M ${sx} ${sy} L ${ex} ${ey}`)
      A.fore.setAttribute('d', `M ${ex} ${ey} L ${hx} ${hy}`)
      A.upperShade.setAttribute('d', `M ${sx + 18 * s} ${sy + 10} L ${ex + 14 * s} ${ey}`)
      A.cuff.setAttribute('cx', hx)
      A.cuff.setAttribute('cy', hy)
      const deg = (a2 * 180) / Math.PI
      A.hand.setAttribute('transform', `translate(${hx + Math.cos(a2) * 34} ${hy + Math.sin(a2) * 34}) rotate(${deg + 90})`)
      A.finger.setAttribute('opacity', point && s === 1 ? 1 : 0)
    }
    // Sourcils : hauteur et inclinaison (positif = froncés vers le nez).
    const [bh, ba] = Array.isArray(brows) ? brows : BROWS[brows] ?? BROWS.neutral
    browEls.forEach((b, i) => {
      const s = i ? 1 : -1
      const yIn = -196 + bh + ba * 40
      const yOut = -204 + bh - ba * 40
      b.setAttribute('d', `M ${s * 20} ${yIn} Q ${s * 56} ${(yIn + yOut) / 2 - 10} ${s * 92} ${yOut}`)
    })
    // Clignements (toutes les ~3 s) ou paupières forcées.
    const period = 3.2 + (seed % 1)
    const ph = (t + seed * 1.7) % period
    const auto = ph < 0.13 ? Math.sin((ph / 0.13) * Math.PI) : 0
    const lid = Math.max(auto, blink ?? 0)
    for (const e of eyes) {
      e.inner.setAttribute('transform', `scale(1 ${Math.max(0.06, 1 - lid).toFixed(3)})`)
      e.pupil.setAttribute('transform', `translate(${look[0] * 12} ${look[1] * 12})`)
    }
    // Bouche.
    const m = Math.max(0, Math.min(1, mouth))
    const w = 64 + 10 * m
    const h = 4 + 52 * m
    const sad = brows === 'sad' ? 1 : 0
    if (m < 0.06) {
      mouthOpen.setAttribute('d', '')
      teeth.setAttribute('opacity', 0)
      tongue.setAttribute('opacity', 0)
      mouthLine.setAttribute('d', sad ? 'M -30 6 Q 0 -8 30 6' : 'M -30 0 Q 0 8 30 0')
    } else {
      mouthLine.setAttribute('d', '')
      mouthOpen.setAttribute('d', `M ${-w / 2} 0 Q 0 ${-h * 0.25} ${w / 2} 0 Q ${w * 0.35} ${h} 0 ${h} Q ${-w * 0.35} ${h} ${-w / 2} 0 Z`)
      teeth.setAttribute('y', -2)
      teeth.setAttribute('opacity', m > 0.25 ? 1 : 0)
      tongue.setAttribute('cy', h * 0.72)
      tongue.setAttribute('opacity', m > 0.4 ? 1 : 0)
    }
    // Larme qui coule.
    if (tearT >= 0) {
      tear.setAttribute('opacity', Math.min(1, tearT * 3) * (1 - Math.max(0, tearT - 1.5)))
      tear.setAttribute('transform', `translate(${-60} ${-110 + tearT * 70})`)
    } else tear.setAttribute('opacity', 0)
  }
  return { root, head, update }
}
