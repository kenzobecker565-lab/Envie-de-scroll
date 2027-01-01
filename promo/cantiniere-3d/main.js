/**
 * ============================================================================
 *  « Le procès de la cantinière » — version 3D blocs, 1080 × 1920, ≈ 1 min 18
 * ============================================================================
 *  Même affaire, même voix que promo/cantiniere/, mais en volumes : une cantine
 *  d'école en plein jour (couleurs franches, grandes fenêtres) puis un tribunal
 *  clair. Les personnages sont les blocs arrondis de promo/frere/.
 *
 *  Tout est une fonction du temps : window.__promo.seek(t) dessine l'instant t.
 *  Les instants viennent de la voix (timeline.json) via cues.js.
 */

import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { clamp, ease, lerp, prog, rng } from '../engine.js'
import { FPS, HEIGHT, WIDTH, makeCues, norm } from './cues.js'

await document.fonts.load('900 80px "Figtree Variable"')
const tl = await (await fetch('timeline.json')).json()
const C = makeCues(tl)
const { S, E, W } = C
const SHOT = Object.fromEntries(C.shots.map((s) => [s.id, s]))
const V3 = (x, y, z) => new THREE.Vector3(x, y, z)
const smooth = (t, t0, d) => prog(t, t0, d, ease.io3)
const pop = (t, t0, d = 0.35) => (t < t0 ? 0 : ease.back(2.2)(clamp((t - t0) / d)))

// ================================================================== rendu

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(1)
renderer.setSize(WIDTH, HEIGHT, false)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(42, WIDTH / HEIGHT, 0.1, 600)
// Rendu « haute qualité » (hq.html) : matières plastiques brillantes, ombres
// douces, halo des lumières, profondeur de champ.
const HQ = !!window.__HQ
let composer = null
let bokeh = null
if (HQ) {
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.28
  composer = new EffectComposer(renderer)
  composer.setPixelRatio(1)
  composer.setSize(WIDTH, HEIGHT)
  composer.addPass(new RenderPass(scene, camera))
  bokeh = new BokehPass(scene, camera, { focus: 8, aperture: 0.006, maxblur: 0.014 })
  composer.addPass(bokeh)
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(WIDTH / 2, HEIGHT / 2), 0.8, 0.5, 0.93))
  composer.addPass(new OutputPass())
}

// Ciels (fond fixe) : nuit étoilée, aube, jour, noir.
function skyTex(stops, stars = 0) {
  const c = document.createElement('canvas')
  c.width = 270
  c.height = 480
  const g = c.getContext('2d')
  const gr = g.createLinearGradient(0, 0, 0, 480)
  for (const [o, col] of stops) gr.addColorStop(o, col)
  g.fillStyle = gr
  g.fillRect(0, 0, 270, 480)
  const r = rng(7)
  for (let i = 0; i < stars; i++) {
    g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`
    const s = r() < 0.15 ? 2 : 1
    g.fillRect(r() * 270, r() * 300, s, s)
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
const SKY = {
  night: skyTex([[0, '#0b1030'], [0.55, '#1d2a66'], [1, '#3b3f8a']], 160),
  dawn: skyTex([[0, '#4a5aa8'], [0.5, '#f29a7a'], [1, '#ffd59a']], 10),
  day: skyTex([[0, '#5fb4f0'], [1, '#cfeeff']]),
  black: skyTex([[0, '#020308'], [1, '#05070f']], 40),
}

const hemi = new THREE.HemisphereLight(0x8aa0ff, 0x2a2030, 0.9)
const moon = new THREE.DirectionalLight(0xb8c6ff, 0.6)
moon.position.set(-40, 80, 30)
const key = new THREE.PointLight(0xffb36b, 0, 30, 1.6)
const fillL = new THREE.PointLight(0x9fd0ff, 0, 18, 1.6)
const torch = new THREE.SpotLight(0xfff0c0, 0, 70, 0.42, 0.45, 1.1)
scene.add(hemi, moon, key, fillL, torch, torch.target, moon.target)
if (HQ) {
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.bias = -0.002
  key.shadow.radius = 6
  moon.castShadow = true
  moon.shadow.mapSize.set(2048, 2048)
  Object.assign(moon.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 220 })
  moon.shadow.bias = -0.0015
  moon.shadow.radius = 4
}

// ============================================================ matières

const LAMB = new Map()
const mat = (color, o = {}) => {
  const k = color + JSON.stringify(o)
  if (!LAMB.has(k)) LAMB.set(k, HQ ? new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0, ...o }) : new THREE.MeshLambertMaterial({ color, ...o }))
  return LAMB.get(k)
}
const box = (w, h, d, m, parent, x = 0, y = 0, z = 0) => {
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
  me.position.set(x, y, z)
  me.castShadow = me.receiveShadow = HQ
  if (parent) parent.add(me)
  return me
}
const rbox = (w, h, d, r, m, parent, x = 0, y = 0, z = 0) => {
  const me = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, HQ ? 5 : 3, r), m)
  me.position.set(x, y, z)
  me.castShadow = me.receiveShadow = HQ
  if (parent) parent.add(me)
  return me
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}
// Effets globaux pilotés par plan (allumé = 1, panne = 0).
const GLOW = { windows: 1, lamps: 1, garland: 1, screens: 1 }

// ============================================================ les visages

const FACE_CACHE = new Map()
/** Visage dessiné (yeux noirs ovales, sourcils épais, bouche), fond transparent. */
function faceTex(o = {}) {
  const { eyes = 'open', brows = 'neutral', mouth = 'flat', look = [0, 0], mustache = false, glasses = false, blush = true } = o
  const k = JSON.stringify(o)
  if (FACE_CACHE.has(k)) return FACE_CACHE.get(k)
  const t = canvasTex(256, 256, (g) => {
    const ink = '#22160f'
    const ex = [84, 172]
    const ey = (HQ ? 138 : 120) + look[1] * 14
    if (blush) {
      g.fillStyle = 'rgba(255,120,110,0.35)'
      for (const x of [60, 196]) {
        g.beginPath()
        g.ellipse(x, 168, 20, 12, 0, 0, Math.PI * 2)
        g.fill()
      }
    }
    for (const x0 of ex) {
      const x = x0 + look[0] * 10
      if (eyes === 'closed' || eyes === 'happy') {
        g.strokeStyle = ink
        g.lineWidth = 9
        g.lineCap = 'round'
        g.beginPath()
        if (eyes === 'closed') g.arc(x, ey - 4, 16, 0.15 * Math.PI, 0.85 * Math.PI)
        else g.arc(x, ey + 10, 16, 1.15 * Math.PI, 1.85 * Math.PI)
        g.stroke()
      } else {
        const big = eyes === 'wide' ? 1.25 : eyes === 'half' ? 0.6 : 1
        g.fillStyle = ink
        g.beginPath()
        const E = HQ ? 1.3 : 1
        g.ellipse(x, ey, 17 * E * (eyes === 'wide' ? 1.15 : 1), 23 * E * big, 0, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = '#fff'
        g.beginPath()
        g.arc(x - 6 * E, ey - 9 * big * E, 7 * E, 0, Math.PI * 2)
        g.fill()
        if (eyes === 'half') {
          g.fillStyle = 'rgba(0,0,0,0)'
          g.clearRect(x - 22, ey - 32, 44, 22)
          g.strokeStyle = ink
          g.lineWidth = 7
          g.beginPath()
          g.moveTo(x - 20, ey - 10)
          g.lineTo(x + 20, ey - 10)
          g.stroke()
        }
      }
    }
    // Sourcils.
    g.strokeStyle = ink
    g.lineWidth = 12
    g.lineCap = 'round'
    const B = { neutral: [0, 0, 0], sad: [10, -6, 0], angry: [-10, 8, 0], up: [0, 0, -14], worried: [12, -8, -8], focus: [-6, 4, 2] }[brows] ?? [0, 0, 0]
    for (const [i, x] of ex.entries()) {
      const s = i === 0 ? 1 : -1
      const inner = x + s * 18
      const outer = x - s * 18
      g.beginPath()
      g.moveTo(outer, ey - 44 + B[2] + B[1] * 0.2)
      g.lineTo(inner, ey - 44 + B[2] - B[0])
      g.stroke()
    }
    if (mustache) {
      g.fillStyle = '#3a2416'
      g.beginPath()
      g.ellipse(108, 176, 26, 12, -0.2, 0, Math.PI * 2)
      g.ellipse(148, 176, 26, 12, 0.2, 0, Math.PI * 2)
      g.fill()
    }
    // Bouche.
    g.strokeStyle = ink
    g.fillStyle = '#5a1f1a'
    g.lineWidth = 9
    g.beginPath()
    const my = (mustache ? 200 : 192) + (HQ ? 12 : 0)
    if (mouth === 'smile') g.arc(128, my - 18, 24, 0.2 * Math.PI, 0.8 * Math.PI)
    else if (mouth === 'grin') {
      g.moveTo(98, my - 6)
      g.quadraticCurveTo(128, my + 26, 158, my - 6)
      g.closePath()
      g.fill()
    } else if (mouth === 'sad') g.arc(128, my + 14, 20, 1.2 * Math.PI, 1.8 * Math.PI)
    else if (mouth === 'o') g.ellipse(128, my, 10, 13, 0, 0, Math.PI * 2)
    else if (mouth === 'open') g.ellipse(128, my, 18, 14, 0, 0, Math.PI * 2)
    else {
      g.moveTo(112, my)
      g.lineTo(144, my)
    }
    if (mouth === 'o' || mouth === 'open') g.fill()
    else if (mouth !== 'grin') g.stroke()
    if (glasses) {
      g.strokeStyle = '#1b1b1b'
      g.lineWidth = 8
      for (const x of ex) {
        roundRect(g, x - 32, ey - 30, 64, 56, 14)
        g.stroke()
      }
      g.beginPath()
      g.moveTo(116, ey - 6)
      g.lineTo(140, ey - 6)
      g.stroke()
    }
  })
  FACE_CACHE.set(k, t)
  return t
}

// =================================================== personnages en blocs

const PAL = ['#e85d5d', '#4a90d9', '#f2b632', '#58b368', '#a066c8', '#ef8a3c', '#3cb8b0', '#d65a9c', '#6c7a89', '#c9a27e']
const SKINS = ['#f2c49b', '#e0a87e', '#b97a52', '#8a5636', '#f6d2b5']

/**
 * Personnage en blocs : jambes, torse, bras, grosse tête arrondie avec un
 * visage dessiné. update(t, état) pose le personnage.
 */
function makeBlocky(o = {}) {
  const shirt = o.shirt ?? '#4a90d9'
  const pants = o.pants ?? '#2b3550'
  const skin = o.skin ?? '#f2c49b'
  const root = new THREE.Group()
  const body = new THREE.Group()
  root.add(body)
  // Proportions « gros blocs » en HQ : membres épais, grosse tête.
  const K = HQ ? { lx: 0.31, lw: 0.6, lh: 1.0, ld: 0.62, tw: 1.26, th: 1.1, td: 0.66, ax: 0.94, aw: 0.6, ah: 0.8, ad: 0.62, sh: 2.02, nk: 2.1, hs: 1.38 } : { lx: 0.2, lw: 0.36, lh: 0.9, ld: 0.4, tw: 0.98, th: 0.84, td: 0.52, ax: 0.64, aw: 0.3, ah: 0.74, ad: 0.32, sh: 1.62, nk: 1.72, hs: 1 }
  const legs = [-K.lx, K.lx].map((x) => {
    const p = new THREE.Group()
    p.position.set(x, K.lh, 0)
    if (HQ) rbox(K.lw, K.lh - 0.1, K.ld, 0.08, mat(pants), p, 0, -(K.lh - 0.1) / 2, 0)
    else box(0.36, 0.86, 0.4, mat(pants), p, 0, -0.43, 0)
    box(K.lw + 0.04, 0.14, K.ld + 0.1, mat('#2a2220'), p, 0, -K.lh + 0.06, 0.05)
    body.add(p)
    return p
  })
  rbox(K.tw, K.th, K.td, HQ ? 0.12 : 0.08, mat(shirt), body, 0, K.lh + K.th / 2 - 0.05, 0)
  const arms = [-K.ax, K.ax].map((x) => {
    const p = new THREE.Group()
    p.position.set(x, K.sh, 0)
    rbox(K.aw, K.ah, K.ad, HQ ? 0.1 : 0.06, mat(shirt), p, 0, -K.ah / 2 + 0.06, 0)
    if (HQ) rbox(K.aw - 0.04, 0.32, K.ad - 0.04, 0.1, mat(skin), p, 0, -K.ah - 0.1, 0)
    else box(0.26, 0.2, 0.28, mat(skin), p, 0, -0.78, 0)
    body.add(p)
    return p
  })
  const neck = new THREE.Group()
  neck.position.set(0, K.nk, 0)
  neck.scale.setScalar(K.hs)
  body.add(neck)
  const head = rbox(0.92, 0.86, 0.82, HQ ? 0.3 : 0.2, mat(skin), neck, 0, 0.44, 0)
  const faceMat = HQ ? new THREE.MeshStandardMaterial({ map: faceTex({}), transparent: true, roughness: 0.38 }) : new THREE.MeshLambertMaterial({ map: faceTex({}), transparent: true })
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.82), faceMat)
  face.position.set(0, 0.42, 0.415)
  neck.add(face)
  // Coiffures et chapeaux.
  const hc = o.hairColor ?? '#3b2416'
  if (o.hat === 'beanie') {
    rbox(0.98, 0.42, 0.88, 0.16, mat(o.hatColor ?? '#2e9e5b'), neck, 0, 0.88, -0.01)
    box(1.0, 0.14, 0.9, mat(o.hatBand ?? '#26804a'), neck, 0, 0.72, 0)
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat('#f4f1ea'))
    pom.position.set(0, 1.14, 0)
    neck.add(pom)
    // Mèches qui dépassent sous le bonnet.
    if (HQ) for (let k = 0; k < 9; k++) {
      const a = -1.15 + (k / 8) * 2.3
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mat(o.hairColor ?? '#5a3420'))
      c.position.set(Math.sin(a) * 0.47, 0.66 - Math.abs(Math.sin(a)) * 0.06, Math.cos(a) * 0.4)
      c.castShadow = true
      neck.add(c)
    }
  } else if (o.hat === 'cap') {
    rbox(0.96, 0.26, 0.86, 0.1, mat(o.hatColor ?? '#2f5fa8'), neck, 0, 0.92, 0)
    box(0.7, 0.06, 0.36, mat(o.hatColor ?? '#2f5fa8'), neck, 0, 0.82, 0.55)
    box(0.98, 0.08, 0.88, mat('#ffd43b'), neck, 0, 0.8, 0)
  } else if (o.hair === 'bun') {
    rbox(0.98, 0.26, 0.88, 0.1, mat(hc), neck, 0, 0.9, -0.02)
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mat(hc))
    b.position.set(0, 1.0, -0.38)
    neck.add(b)
  } else if (o.hair === 'long') {
    rbox(0.98, 0.26, 0.88, 0.1, mat(hc), neck, 0, 0.9, -0.02)
    box(0.98, 0.8, 0.2, mat(hc), neck, 0, 0.45, -0.38)
  } else if (o.hair === 'bald') {
    box(0.95, 0.18, 0.5, mat(hc), neck, 0, 0.66, -0.2)
  } else if (o.hair !== 'none') {
    rbox(0.96, 0.24, 0.86, 0.1, mat(hc), neck, 0, 0.9, -0.02)
  }
  // Accessoires.
  const extra = {}
  if (o.sash) {
    const s = new THREE.Group()
    s.position.set(0, 1.32, 0.27)
    s.rotation.z = -0.75
    for (const [k, c] of ['#2850a8', '#f4f1ea', '#d63a3a'].entries()) box(0.12, 1.2, 0.04, mat(c), s, -0.12 + k * 0.12, 0, 0)
    body.add(s)
  }
  if (o.bag) {
    const b = box(0.5, 0.45, 0.22, mat('#7a4a28'), body, 0.62, 1.05, 0.1)
    b.rotation.z = 0.1
  }
  if (o.jacketStripe) box(1.0, 0.1, 0.54, mat(o.jacketStripe), body, 0, 1.12, 0)
  // Le téléphone (dans le repère du corps), écran lumineux.
  const phone = new THREE.Group()
  box(0.34, 0.58, 0.06, mat('#15171c'), phone)
  const screenMat = new THREE.MeshBasicMaterial({ color: 0x9fd8ff })
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.5), screenMat)
  screen.position.z = 0.032
  phone.add(screen)
  phone.visible = false
  body.add(phone)
  // Bandeau sur les yeux.
  const band = box(0.96, 0.2, 0.86, mat('#d63a3a'), neck, 0, 0.5, 0)
  band.visible = false
  // Lampe torche (main droite).
  const lamp = new THREE.Group()
  const lc = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.5, 12), mat('#2b2b30'))
  lc.rotation.x = Math.PI / 2
  lamp.add(lc)
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), new THREE.MeshBasicMaterial({ color: 0xfff2c0 }))
  lens.position.z = 0.26
  lamp.add(lens)
  lamp.visible = false
  body.add(lamp)
  // Badge doré (fin).
  const badge = new THREE.Group()
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 20), mat('#ffcc33', { emissive: 0x553300 }))
  disc.rotation.x = Math.PI / 2
  badge.add(disc)
  box(0.12, 0.2, 0.02, mat('#2850a8'), badge, -0.05, -0.2, -0.01).rotation.z = 0.3
  box(0.12, 0.2, 0.02, mat('#2850a8'), badge, 0.05, -0.2, -0.01).rotation.z = -0.3
  badge.position.set(-0.24, 1.48, 0.29)
  badge.visible = false
  body.add(badge)

  const faceBase = { mustache: !!o.mustache, glasses: !!o.glasses, blush: o.blush ?? true }
  let faceKey = ''
  function update(t, st = {}) {
    const { x = 0, y = 0, z = 0, ry = 0, scale = 1, walk = null, stride = 1, armR = null, armL = null, headPitch = 0, headYaw = 0, headRoll = 0, lean = 0, hold = null, face = {}, blinkSeed = 0 } = st
    root.position.set(x, y, z)
    root.rotation.y = ry
    root.scale.setScalar(scale)
    body.rotation.x = lean
    let bob = 0
    let la = [0, 0]
    let aa = [0, 0]
    if (walk !== null) {
      const s = Math.sin(walk)
      la = [s * 0.6 * stride, -s * 0.6 * stride]
      aa = [-s * 0.5 * stride, s * 0.5 * stride]
      bob = Math.abs(Math.cos(walk)) * 0.07 * stride
    }
    body.position.y = bob
    legs[0].rotation.x = la[0]
    legs[1].rotation.x = la[1]
    // Bras : [tangage (négatif = vers l'avant), roulis].
    const setArm = (a, v, def, side) => {
      a.rotation.x = v ? v[0] : def
      a.rotation.z = v ? v[1] * side : 0.06 * side
    }
    phone.visible = hold === 'phone' || hold === 'phoneUp' || hold === 'phoneOut'
    lamp.visible = hold === 'torch'
    if (hold === 'phone') {
      phone.position.set(0.05, 1.62, 0.62)
      phone.rotation.set(-0.35, Math.PI, 0)
      setArm(arms[0], [-1.25, -0.35], 0, -1)
      setArm(arms[1], [-1.25, -0.35], 0, 1)
    } else if (hold === 'phoneUp') {
      phone.position.set(0.55, 2.75, 0.35)
      phone.rotation.set(0.15, 0, 0)
      setArm(arms[0], armL ?? [0, 0], aa[0], -1)
      setArm(arms[1], [-2.75, 0.05], 0, 1)
    } else if (hold === 'phoneOut') {
      // Bras tendu, l'écran vers soi (on filme devant).
      phone.position.set(0.5, 1.75, 0.95)
      phone.rotation.set(0, Math.PI, 0)
      setArm(arms[0], armL ?? [0, 0], aa[0], -1)
      setArm(arms[1], [-1.5, -0.15], 0, 1)
    } else if (hold === 'torch') {
      lamp.position.set(0.66, 1.35, 0.62)
      lamp.rotation.set(-0.05, 0, 0)
      setArm(arms[0], armL ?? null, aa[0], -1)
      setArm(arms[1], [-1.45, 0.02], 0, 1)
    } else {
      setArm(arms[0], armL, aa[0], -1)
      setArm(arms[1], armR, aa[1], 1)
    }
    if (HQ) {
      for (const g of [phone, lamp]) {
        g.position.multiplyScalar(1.28)
        g.scale.setScalar(1.3)
      }
    }
    neck.rotation.set(headPitch, headYaw, headRoll)
    // Clignement : un battement de 0,12 s toutes les ~3 s.
    const blink = (((t + blinkSeed * 1.7) % 3.1) + 3.1) % 3.1 < 0.12
    const f = { ...faceBase, ...face }
    if (blink && !f.eyes) f.eyes = 'closed'
    const k = JSON.stringify(f)
    if (k !== faceKey) {
      faceMat.map = faceTex(f)
      faceMat.needsUpdate = true
      faceKey = k
    }
    screenMat.color.setRGB(0.62 * GLOW.screens + 0.02, 0.85 * GLOW.screens + 0.02, 1.0 * GLOW.screens + 0.03)
  }
  return { root, body, neck, arms, legs, phone, screenMat, band, lamp, badge, update }
}


const ui = document.getElementById('ui')
const el = (cls, html, parent = ui) => {
  const d = document.createElement('div')
  d.className = cls
  d.innerHTML = html
  parent.append(d)
  return d
}
const rec = el('', '<div class="dot"></div><div class="txt">REC</div><div class="time"></div>')
rec.id = 'rec'
const recTime = rec.querySelector('.time')
const fadeEl = el('', '')
fadeEl.id = 'fade'
const flashEl = el('', '')
flashEl.id = 'flash'
const vig = el('', '')
vig.id = 'vignette'
ui.prepend(vig)

/** Étiquettes : position fixe (x, y) ou accrochée à un point 3D (at). */
const TAGS = []
function tag(cls, html, { t0, t1, x = 540, y = 300, at = null, rot = 0, from = 1.6, count = null }) {
  const d = el(`tag ${cls}`, html)
  const T = { d, t0, t1, x, y, at, rot, from, count }
  TAGS.push(T)
  return T
}
const _v = new THREE.Vector3()
function project(p) {
  _v.copy(p).project(camera)
  return [(_v.x * 0.5 + 0.5) * WIDTH, (-_v.y * 0.5 + 0.5) * HEIGHT, _v.z < 1]
}
function updateTags(t) {
  for (const T of TAGS) {
    const out = t >= T.t1 ? clamp(1 - (t - T.t1) / 0.18) : 1
    const s = pop(t, T.t0, 0.32) * out
    if (s <= 0.01 || t < T.t0) {
      T.d.style.visibility = 'hidden'
      continue
    }
    T.d.style.visibility = ''
    let { x, y } = T
    if (T.at) {
      const [px, py, ok] = project(typeof T.at === 'function' ? T.at(t) : T.at)
      if (!ok) {
        T.d.style.visibility = 'hidden'
        continue
      }
      x = px + (T.dx ?? 0)
      y = py + (T.dy ?? 0)
    }
    if (T.count) T.d.querySelector('.n').textContent = T.count(t)
    const k = lerp(T.from, 1, ease.out3(clamp((t - T.t0) / 0.3))) * Math.min(1, s)
    T.d.style.opacity = String(Math.min(1, s * 1.4))
    T.d.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) rotate(${T.rot}deg) scale(${k.toFixed(3)})`
  }
}
const fmt = (v) => Math.round(v).toLocaleString('fr-FR').replace(/\s/g, ' ')
const counter = (t0, t1, to, unit, o = {}) =>
  tag(`counter ${o.cls ?? ''}`, `<span class="n">0</span>${unit ? `<small>${unit}</small>` : ''}`, { t0, t1, y: o.y ?? 260, x: o.x ?? 540, from: 1.3, count: (t) => (o.text ? o.text : fmt(to * ease.out3(clamp((t - t0) / (o.dur ?? 0.8))))) })

// Sous-titres : un mot à la fois.
const wordEl = el('word', '')
const WORDS = C.lines.flatMap((l) => l.words.map((w, i) => ({ w: w.w.replace(/[«»"]/g, ''), t: w.t, end: l.words[i + 1]?.t ?? l.start + l.dur + 0.15 })))
function updateWord(t) {
  const w = WORDS.findLast((x) => t >= x.t - 0.04 && t < x.end)
  if (!w) {
    wordEl.style.visibility = 'hidden'
    return
  }
  wordEl.style.visibility = ''
  if (wordEl.textContent !== w.w) wordEl.textContent = w.w
  const k = ease.back(3)(clamp((t - w.t + 0.04) / 0.14))
  wordEl.style.transform = `translate(-50%, -50%) scale(${(0.6 + 0.4 * k).toFixed(3)})`
}

scene.updateMatrixWorld(true)

// ======================================================= outils de pose

/** Angle pour que le personnage en (x, z) regarde le point (tx, tz). */
const towards = (x, z, tx, tz) => Math.atan2(tx - x, tz - z)
/** Mélange de deux angles (k = 0 → a, k = 1 → b), au plus court. */
const mixAng = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
function lookCam(px, py, pz, tx, ty, tz, roll = 0) {
  camera.position.set(px, py, pz)
  camera.up.set(Math.sin(roll), Math.cos(roll), 0)
  camera.lookAt(tx, ty, tz)
}
/** Petit tremblement « tenu à la main ». */
const hand = (t, amp = 1) => [Math.sin(t * 1.9) * 0.02 * amp, Math.cos(t * 1.37) * 0.015 * amp]

// ====================================================== la lumière du jour

scene.background = SKY.day
scene.fog = null
hemi.color.set(0xe6f6ff)
hemi.groundColor.set(0xd6c6a8)
hemi.intensity = 1.25
moon.color.set(0xfff3dd)
moon.intensity = 1.45
moon.position.set(-26, 54, 38)

/** Ambiance : jour franc (cantine) ou lumière haute de prétoire. */
function ambiance(kind) {
  if (kind === 'cantine') {
    hemi.color.set(0xe6f6ff)
    hemi.groundColor.set(0xd6c6a8)
    hemi.intensity = 1.3
    moon.intensity = 1.4
    moon.position.set(-18, 46, -34)
  } else if (kind === 'matin') {
    hemi.color.set(0xd6e6ff)
    hemi.groundColor.set(0xa8a8b8)
    hemi.intensity = 0.95
    moon.intensity = 0.8
    moon.position.set(-18, 46, -34)
  } else {
    hemi.color.set(0xfdf2e2)
    hemi.groundColor.set(0xc8ab86)
    hemi.intensity = 1.2
    moon.intensity = 1.25
    moon.position.set(26, 50, 26)
  }
}

// ============================================================== la cantine

const CANTINE = new THREE.Group()
scene.add(CANTINE)

// Sol en damier clair.
const damier = canvasTex(256, 256, (g) => {
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      g.fillStyle = (i + j) % 2 ? '#eef3f5' : '#dde7ea'
      g.fillRect(i * 64, j * 64, 64, 64)
    }
})
damier.wrapS = damier.wrapT = THREE.RepeatWrapping
damier.repeat.set(9, 8)
const solCantine = new THREE.Mesh(new THREE.BoxGeometry(36, 0.4, 32), mat('#ffffff', { map: damier }))
solCantine.position.set(0, -0.2, 0)
solCantine.receiveShadow = HQ
CANTINE.add(solCantine)

// Murs : bandeau vert d'eau en bas, crème au-dessus.
box(36, 2.2, 0.6, mat('#58b39f'), CANTINE, 0, 1.1, -12)
box(36, 8, 0.6, mat('#fdf2de'), CANTINE, 0, 6.2, -12)
box(0.6, 2.2, 32, mat('#58b39f'), CANTINE, -17.6, 1.1, 0)
box(0.6, 8, 32, mat('#fdf2de'), CANTINE, -17.6, 6.2, 0)
box(0.6, 2.2, 32, mat('#58b39f'), CANTINE, 17.6, 1.1, 0)
box(0.6, 8, 32, mat('#fdf2de'), CANTINE, 17.6, 6.2, 0)
box(36, 0.5, 32, mat('#fbf7ef'), CANTINE, 0, 10.4, 0)

// Trois grandes fenêtres : plein jour dehors.
const vitreMat = new THREE.MeshBasicMaterial({ color: 0xeafaff })
for (const x of [-9.6, 0, 9.6]) {
  box(6.4, 5.2, 0.3, mat('#f4f1ea'), CANTINE, x, 5.6, -11.6)
  const v = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.4), vitreMat)
  v.position.set(x, 5.6, -11.4)
  CANTINE.add(v)
  box(5.8, 0.18, 0.1, mat('#f4f1ea'), CANTINE, x, 5.6, -11.36)
  box(0.18, 4.5, 0.1, mat('#f4f1ea'), CANTINE, x, 5.6, -11.36)
  box(7, 0.3, 0.5, mat('#e8dcc4'), CANTINE, x, 2.9, -11.5)
}

// Le tableau du menu, l'horloge, une affiche d'enfants.
const menuTex = canvasTex(512, 384, (g) => {
  g.fillStyle = '#20302c'
  g.fillRect(0, 0, 512, 384)
  g.fillStyle = '#ffe9a8'
  g.font = '900 54px "Figtree Variable", sans-serif'
  g.textAlign = 'center'
  g.fillText('MENU', 256, 74)
  g.font = '800 40px "Figtree Variable", sans-serif'
  g.fillStyle = '#f4f1ea'
  g.fillText('PÂTES', 256, 164)
  g.fillText('PURÉE', 256, 226)
  g.fillText('COMPOTE', 256, 288)
})
const menu = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.9), new THREE.MeshLambertMaterial({ map: menuTex }))
menu.position.set(-17.2, 5.4, -3)
menu.rotation.y = Math.PI / 2
CANTINE.add(menu)
const horlogeTex = canvasTex(256, 256, (g) => {
  g.fillStyle = '#f4f1ea'
  g.beginPath()
  g.arc(128, 128, 120, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = '#22160f'
  g.lineWidth = 14
  g.beginPath()
  g.moveTo(128, 128)
  g.lineTo(128, 46)
  g.moveTo(128, 128)
  g.lineTo(196, 150)
  g.stroke()
})
const horloge = new THREE.Mesh(new THREE.CircleGeometry(1.1, 28), new THREE.MeshLambertMaterial({ map: horlogeTex }))
horloge.position.set(-14.4, 8.3, -11.55)
CANTINE.add(horloge)

// Le comptoir de service.
const comptoir = new THREE.Group()
comptoir.position.set(0, 0, -6.4)
CANTINE.add(comptoir)
rbox(17, 1.5, 1.9, 0.1, mat('#2fb3a0'), comptoir, 0, 0.75, 0)
box(17.5, 0.2, 2.3, mat('#dfe6e9'), comptoir, 0, 1.58, 0)
box(17.5, 0.14, 0.3, mat('#c9d2d6'), comptoir, 0, 1.68, 1.08)
for (let i = 0; i < 5; i++) box(2.5, 0.42, 1.4, mat('#b9c4c8'), comptoir, -6.4 + i * 3.2, 1.78, -0.25)
for (let i = 0; i < 5; i++) box(2.2, 0.16, 1.1, mat(['#f2b632', '#e8a04a', '#c9d84a', '#f2b632', '#e8e0c0'][i]), comptoir, -6.4 + i * 3.2, 1.96, -0.25)
// Pile de plateaux au bout du comptoir.
for (let i = 0; i < 7; i++) box(1.5, 0.1, 1.1, mat('#f2b632'), comptoir, -7.4, 1.74 + i * 0.11, 0.4)

/** Un plateau : plateau jaune, assiette, pâtes, verre. */
function plateau({ dessert = 0, vide = false } = {}) {
  const g = new THREE.Group()
  rbox(1.5, 0.12, 1.12, 0.05, mat('#f2b632'), g, 0, 0, 0)
  const a = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.1, 20), mat('#f7f4ee'))
  a.position.set(-0.18, 0.11, 0)
  g.add(a)
  if (!vide) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), mat('#f0c860'))
    p.position.set(-0.18, 0.2, 0)
    p.scale.set(1, 0.5, 1)
    g.add(p)
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mat('#c1402f'))
    s.position.set(-0.14, 0.26, 0.02)
    s.scale.set(1, 0.6, 1)
    g.add(s)
  }
  const verre = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.26, 14), mat('#cfe9f0'))
  verre.position.set(0.44, 0.19, -0.3)
  g.add(verre)
  for (let i = 0; i < dessert; i++) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.16, 16), mat('#f4f1ea'))
    d.position.set(0.42, 0.14, 0.25 - i * 0.42)
    g.add(d)
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.06, 16), mat('#e07a3c'))
    c.position.set(0.42, 0.23, 0.25 - i * 0.42)
    g.add(c)
  }
  return g
}
const PLATEAU = plateau({ dessert: 0 })
PLATEAU.position.set(-1.9, 1.74, -5.5)
CANTINE.add(PLATEAU)
const PLATEAU3 = plateau({ vide: true })
PLATEAU3.position.set(-0.6, 1.24, -0.78)
CANTINE.add(PLATEAU3)
const PLATEAU2 = plateau({ dessert: 2 })
PLATEAU2.position.set(-0.6, 1.24, -0.78)
PLATEAU2.rotation.y = 0.1
CANTINE.add(PLATEAU2)

// Le registre : des croix dans la colonne « ABSENT », cochées une à une.
const regCan = document.createElement('canvas')
regCan.width = 512
regCan.height = 384
const regCtx = regCan.getContext('2d')
const regTex = new THREE.CanvasTexture(regCan)
regTex.colorSpace = THREE.SRGBColorSpace
let regN = -1
function setCoches(n) {
  n = Math.max(0, Math.min(9, Math.round(n)))
  if (n === regN) return
  regN = n
  const g = regCtx
  g.fillStyle = '#fbf8f0'
  g.fillRect(0, 0, 512, 384)
  g.strokeStyle = '#9aa7b0'
  g.lineWidth = 3
  for (let i = 0; i <= 9; i++) {
    g.beginPath()
    g.moveTo(24, 70 + i * 32)
    g.lineTo(488, 70 + i * 32)
    g.stroke()
  }
  g.beginPath()
  g.moveTo(300, 40)
  g.lineTo(300, 358)
  g.stroke()
  g.fillStyle = '#22160f'
  g.font = '900 30px "Figtree Variable", sans-serif'
  g.textAlign = 'left'
  g.fillText('CANTINE', 24, 36)
  g.fillStyle = '#c1402f'
  g.fillText('ABSENT', 320, 36)
  g.strokeStyle = '#c1402f'
  g.lineWidth = 8
  g.lineCap = 'round'
  for (let i = 0; i < n; i++) {
    const y = 86 + i * 32
    g.beginPath()
    g.moveTo(354, y - 10)
    g.lineTo(378, y + 12)
    g.moveTo(378, y - 10)
    g.lineTo(354, y + 12)
    g.stroke()
  }
  regTex.needsUpdate = true
}
setCoches(0)
const REGISTRE = new THREE.Group()
box(2.1, 0.14, 1.55, mat('#8f2f2f'), REGISTRE, 0, -0.08, 0)
const regPage = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.42), new THREE.MeshLambertMaterial({ map: regTex }))
regPage.rotation.x = -Math.PI / 2
regPage.position.y = 0.01
REGISTRE.add(regPage)
REGISTRE.position.set(7.7, 1.73, -5.8)
REGISTRE.rotation.y = -0.22
CANTINE.add(REGISTRE)

// Trois tables et leurs bancs.
const TABLES = []
for (let i = 0; i < 3; i++) {
  const g = new THREE.Group()
  g.position.set(i === 1 ? 0.8 : i === 0 ? -0.4 : 0.2, 0, i * 4.4)
  rbox(10, 0.24, 2, 0.06, mat('#e8b366'), g, 0, 1.1, 0)
  for (const x of [-4.4, 4.4]) box(0.3, 1.1, 1.6, mat('#c98f45'), g, x, 0.55, 0)
  for (const z of [-1.7, 1.7]) {
    rbox(9.4, 0.2, 0.8, 0.05, mat(z < 0 ? '#4a90d9' : '#e8705d'), g, 0, 0.62, z)
    for (const x of [-4, 4]) box(0.24, 0.62, 0.7, mat('#9aa7b0'), g, x, 0.31, z)
  }
  CANTINE.add(g)
  TABLES.push(g)
}
// Plantes vertes dans les angles.
for (const [x, z] of [[-15.5, 2], [15.5, -2]]) {
  const p = new THREE.Group()
  p.position.set(x, 0, z)
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.45, 0.9, 14), mat('#c96a48'))
  pot.position.y = 0.45
  p.add(pot)
  for (let k = 0; k < 7; k++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), mat(k % 2 ? '#3f9e62' : '#58b368'))
    f.position.set(Math.cos(k * 1.7) * 0.5, 1.2 + k * 0.17, Math.sin(k * 1.7) * 0.5)
    f.scale.set(1, 0.7, 1)
    p.add(f)
  }
  CANTINE.add(p)
}

// ============================================================= le tribunal

const TRIBUNAL = new THREE.Group()
TRIBUNAL.position.set(0, 0, 0)
scene.add(TRIBUNAL)

const parquet = canvasTex(256, 256, (g) => {
  g.fillStyle = '#c2873f'
  g.fillRect(0, 0, 256, 256)
  g.strokeStyle = 'rgba(90,50,20,0.35)'
  g.lineWidth = 4
  for (let i = 0; i < 8; i++) {
    g.beginPath()
    g.moveTo(0, i * 32)
    g.lineTo(256, i * 32)
    g.stroke()
  }
})
parquet.wrapS = parquet.wrapT = THREE.RepeatWrapping
parquet.repeat.set(7, 7)
const solTrib = new THREE.Mesh(new THREE.BoxGeometry(34, 0.4, 36), mat('#ffffff', { map: parquet }))
solTrib.position.set(0, -0.2, 0)
TRIBUNAL.add(solTrib)
// Murs : lambris et crème.
box(34, 2.2, 0.6, mat('#bd7c3d'), TRIBUNAL, 0, 1.1, -14)
box(34, 10, 0.6, mat('#f6ead2'), TRIBUNAL, 0, 7.2, -14)
box(0.6, 12, 36, mat('#f6ead2'), TRIBUNAL, -16.6, 6, 0)
box(0.62, 2.2, 36, mat('#bd7c3d'), TRIBUNAL, -16.6, 1.1, 0)
box(0.6, 12, 36, mat('#f6ead2'), TRIBUNAL, 16.6, 6, 0)
box(0.62, 2.2, 36, mat('#bd7c3d'), TRIBUNAL, 16.6, 1.1, 0)
box(34, 0.5, 36, mat('#fbf5ea'), TRIBUNAL, 0, 12.2, 0)
box(34, 2.2, 0.6, mat('#bd7c3d'), TRIBUNAL, 0, 1.1, 18)
box(34, 10, 0.6, mat('#f6ead2'), TRIBUNAL, 0, 7.2, 18)
for (const x of [-3.1, 3.1]) {
  rbox(2.8, 5.4, 0.3, 0.06, mat('#8d5526'), TRIBUNAL, x, 2.7, 17.6)
  box(2.5, 0.16, 0.12, mat('#6f411c'), TRIBUNAL, x, 3.6, 17.42)
  const poignee = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mat('#ffcc33'))
  poignee.position.set(x + (x > 0 ? -1.05 : 1.05), 2.5, 17.4)
  TRIBUNAL.add(poignee)
}
// Deux hautes fenêtres derrière le juge.
for (const x of [-10.5, 10.5]) {
  box(4.6, 6.4, 0.3, mat('#f4f1ea'), TRIBUNAL, x, 6.6, -13.6)
  const v = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 5.7), vitreMat)
  v.position.set(x, 6.6, -13.4)
  TRIBUNAL.add(v)
  box(4, 0.16, 0.1, mat('#f4f1ea'), TRIBUNAL, x, 6.6, -13.36)
}
// L'estrade et le pupitre du juge.
box(14, 1.4, 5, mat('#a9682f'), TRIBUNAL, 0, 0.7, -11)
rbox(12, 2.2, 1.4, 0.08, mat('#8d5526'), TRIBUNAL, 0, 1.8, -9.2)
box(12.6, 0.2, 1.8, mat('#6f411c'), TRIBUNAL, 0, 2.95, -9.2)
// La balance, dorée, au centre du pupitre.
const balance = new THREE.Group()
balance.position.set(0, 3.05, -9.1)
const or = mat('#ffcc33')
const mat_ = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 10), or)
mat_.position.y = 0.55
balance.add(mat_)
const bras = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 10), or)
bras.rotation.z = Math.PI / 2
bras.position.y = 1.1
balance.add(bras)
for (const x of [-0.6, 0.6]) {
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.08, 14), or)
  pl.position.set(x, 0.86, 0)
  balance.add(pl)
  const f = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 6), or)
  f.position.set(x, 0.99, 0)
  balance.add(f)
}
const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.12, 16), or)
balance.add(socle)
TRIBUNAL.add(balance)
// Les deux pupitres des avocats, le box de l'accusée.
const pupitres = [3.9, -3.9].map((x) => {
  const g = new THREE.Group()
  g.position.set(x, 0, -3.1)
  rbox(2.5, 1.02, 0.86, 0.06, mat('#8d5526'), g, 0, 0.51, 0)
  box(2.7, 0.14, 1.06, mat('#6f411c'), g, 0, 1.09, 0)
  box(2.3, 0.1, 0.5, mat('#f7f4ee'), g, 0, 1.17, 0.1)
  TRIBUNAL.add(g)
  return g
})
const box_ = new THREE.Group()
box_.position.set(0, 0, 2.6)
for (const [w, d, x, z] of [[3.6, 0.22, 0, -1.1], [0.22, 2.2, -1.7, 0], [0.22, 2.2, 1.7, 0]]) {
  rbox(w, 0.95, d, 0.06, mat('#a9682f'), box_, x, 0.475, z)
  box(w + 0.2, 0.14, d + 0.2, mat('#8d5526'), box_, x, 1.02, z)
}
TRIBUNAL.add(box_)
// Bancs du public.
for (let i = 0; i < 3; i++)
  for (const x of [-5.6, 5.6]) {
    rbox(8.6, 0.24, 1, 0.06, mat('#8d5526'), TRIBUNAL, x, 1.2, 10 + i * 2.6)
    box(8.6, 1.1, 0.24, mat('#a9682f'), TRIBUNAL, x, 1.75, 10.5 + i * 2.6)
    for (const dx of [-3.8, 3.8]) box(0.26, 1.2, 0.9, mat('#6f411c'), TRIBUNAL, x + dx, 0.6, 10 + i * 2.6)
  }
// Panneau « RÉPUBLIQUE FRANÇAISE » au-dessus du juge.
const panTex = canvasTex(512, 160, (g) => {
  g.fillStyle = '#f6ead2'
  g.fillRect(0, 0, 512, 160)
  g.fillStyle = '#1b2740'
  g.font = '900 44px "Figtree Variable", sans-serif'
  g.textAlign = 'center'
  g.fillText('RÉPUBLIQUE', 256, 66)
  g.fillText('FRANÇAISE', 256, 122)
})
const pan = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 3.2), new THREE.MeshLambertMaterial({ map: panTex }))
pan.position.set(0, 5.6, -13.6)
TRIBUNAL.add(pan)

// ========================================================== les personnages

/** Nadia : blouse blanche, tablier, chignon. */
const NADIA = makeBlocky({ shirt: '#f4f1ea', pants: '#39506b', skin: '#e0a87e', hair: 'bun', hairColor: '#2b1d14' })
box(1.02, 0.95, 0.1, mat('#cfe3dc'), NADIA.body, 0, 1.35, 0.28)
box(0.5, 0.12, 0.08, mat('#cfe3dc'), NADIA.body, 0, 1.78, 0.3)
scene.add(NADIA.root)
/** Le procureur : barbu, peau foncée, costume bleu. */
const PROC = makeBlocky({ shirt: '#2f5fa8', pants: '#1b2740', skin: '#8a5636', hairColor: '#1d120b' })
box(0.72, 0.3, 0.1, mat('#1d120b'), PROC.neck, 0, 0.1, 0.355)
box(0.3, 0.72, 0.08, mat('#f7f4ee'), PROC.body, 0, 1.3, 0.28)
box(0.14, 0.5, 0.06, mat('#c1402f'), PROC.body, 0, 1.2, 0.31)
scene.add(PROC.root)
/** L'avocate de la défense : blonde, costume noir. */
const DEF = makeBlocky({ shirt: '#23232a', pants: '#15151a', skin: '#f6d2b5', hair: 'long', hairColor: '#e8c86a' })
box(0.3, 0.72, 0.08, mat('#f7f4ee'), DEF.body, 0, 1.3, 0.28)
scene.add(DEF.root)
/** La présidente : robe noire, rabat blanc. */
const JUGE = makeBlocky({ shirt: '#23232a', pants: '#15151a', skin: '#f2c49b', hair: 'bun', hairColor: '#6b6b74' })
box(0.42, 0.34, 0.08, mat('#f7f4ee'), JUGE.body, 0, 1.44, 0.29)
scene.add(JUGE.root)

/** Les neuf enfants, plus Yanis. */
const KIDS = []
for (let i = 0; i < 9; i++) {
  const k = makeBlocky({ shirt: PAL[i % PAL.length], pants: ['#2b3550', '#4a3a2a', '#2b4a3a'][i % 3], skin: SKINS[i % SKINS.length], hair: i % 4 === 1 ? 'long' : 'short', hairColor: ['#2b1d14', '#5a3420', '#c9a24a', '#1a1410'][i % 4] })
  scene.add(k.root)
  KIDS.push(k)
}
const YANIS = makeBlocky({ shirt: '#58b368', pants: '#2b3550', skin: '#b97a52', hairColor: '#1a1410' })
scene.add(YANIS.root)
/** Le public du tribunal. */
const PUBLIC = []
for (let i = 0; i < 10; i++) {
  const p = makeBlocky({ shirt: PAL[(i * 3 + 2) % PAL.length], pants: '#2b3550', skin: SKINS[(i * 2) % SKINS.length], hair: i % 3 === 0 ? 'long' : 'short', hairColor: ['#2b1d14', '#5a3420', '#6b6b74'][i % 3] })
  scene.add(p.root)
  PUBLIC.push(p)
}
const CAST = [NADIA, PROC, DEF, JUGE, YANIS, ...KIDS, ...PUBLIC]
const KID_SC = 0.68

// =============================================================== les plans

const hide = () => {
  for (const c of CAST) c.root.visible = false
  CANTINE.visible = false
  TRIBUNAL.visible = false
  PLATEAU.visible = true
  PLATEAU2.visible = true
  PLATEAU3.visible = false
  REGISTRE.visible = true
}
const show = (...cs) => cs.forEach((c) => (c.root.visible = true))
/** Pose assise : on casse les cuisses vers l'avant après update(). */
const assis = (c, t, st) => {
  c.update(t, st)
  c.legs[0].rotation.x = -1.5
  c.legs[1].rotation.x = -1.5
}
/** Les neuf enfants, en une seule rangée à la grande table : on les compte. */
function enfantsATable(t, { mange = true, sauf = -1, debut = 0, fin = 9 } = {}) {
  KIDS.forEach((k, i) => {
    if (i === sauf || i < debut || i >= fin) return
    const x = -4.8 + i * 1.12
    k.root.visible = true
    const b = mange ? Math.sin(t * 3.4 + i * 1.3) : 0
    assis(k, t, {
      x,
      y: 0.02,
      z: -1.7,
      ry: Math.sin(i * 2.1) * 0.12,
      scale: KID_SC,
      armR: [-1.1 - b * 0.35, 0.28],
      armL: [-0.6, 0.3],
      headPitch: 0.24 + b * 0.06,
      headYaw: Math.sin(t * 0.7 + i) * 0.14,
      face: { mouth: b > 0.6 ? 'open' : 'smile', eyes: 'happy' },
      blinkSeed: i,
    })
  })
}
/** Le public du tribunal, assis sur les bancs. */
function publicAssis(t) {
  PUBLIC.forEach((p, i) => {
    const rang = i % 3
    const cote = i < 5 ? -1 : 1
    const x = cote * 5.6 + (((i * 2.7) % 3) - 1) * 2.7
    p.root.visible = true
    assis(p, t, {
      x,
      y: 0.42,
      z: 10 + rang * 2.6,
      ry: Math.PI + Math.sin(i) * 0.1,
      armR: [-0.3, 0.12],
      armL: [-0.3, 0.12],
      headYaw: Math.sin(t * 0.5 + i) * 0.1,
      face: { brows: i % 2 ? 'worried' : 'neutral' },
      blinkSeed: i * 0.7,
    })
  })
}
/** Pose standard d'une plaidoirie : un geste de la main sur les mots forts. */
const plaide = (c, t, { x, z, cam, vers = [0, -9.5], tour = 0.5, gest = 0, face = {} }) => {
  const ry = mixAng(towards(x, z, vers[0], vers[1]), towards(x, z, cam[0], cam[2]), tour)
  const souffle = Math.sin(t * 1.15) * 0.05
  const g = Math.sin(t * 2.6) * 0.5 + 0.5
  c.root.visible = true
  c.update(t, {
    x,
    z,
    ry,
    armR: [-0.42 - gest * (0.38 + g * 0.34), 0.13 + gest * 0.05],
    armL: [-0.24, 0.16],
    headYaw: Math.sin(t * 0.8) * 0.1 + souffle,
    headPitch: -0.04 + Math.sin(t * 1.7) * 0.03,
    face,
  })
}
/** Caméra d'un plan de plaidoirie, avec un lent rapprochement. */
function plaidCam(t, u, P, dur) {
  const k = ease.io3(clamp(u / Math.max(0.1, dur)))
  const [hx, hy] = hand(t, 0.8)
  lookCam(lerp(P.a[0], P.b[0], k) + hx, lerp(P.a[1], P.b[1], k) + hy * 0.4, lerp(P.a[2], P.b[2], k), P.t[0], P.t[1], P.t[2], P.roll ?? 0)
  key.position.set(camera.position.x, camera.position.y + 1.2, camera.position.z)
  key.intensity = 9
  key.color.set(0xfff0dc)
}
const PROC_P = { x: 3.9, z: -4.0 }
const DEF_P = { x: -3.9, z: -4.0 }
/** Les dix positions de caméra du débat : accusation à gauche, défense à droite.
 *  On change de valeur de plan à chaque échange (moyen, contre-plongée,
 *  amorce d'épaule, plongée, très serré) pour que l'œil ne s'installe jamais. */
const CAMS = {
  p1: { a: [-1.27, 2.63, 0.51], b: [-0.94, 2.58, -0.23], t: [3.9, 1.95, -4.0] },
  p2: { a: [-0.12, 1.75, -0.47], b: [0.21, 1.78, -1.13], t: [3.9, 1.9, -4.0], roll: -0.025 },
  p3: { a: [-2.82, 2.5, -1.7], b: [-2.58, 2.45, -2.28], t: [3.9, 1.95, -4.0] },
  p4: { a: [1.11, 3.25, -0.97], b: [1.44, 3.15, -1.46], t: [3.9, 1.9, -4.0], roll: 0.03 },
  p5: { a: [0.5, 2.6, -0.8], b: [0.9, 2.54, -1.4], t: [3.9, 2.04, -4.0], roll: -0.035 },
  d1: { a: [1.27, 2.63, 0.51], b: [0.94, 2.58, -0.23], t: [-3.9, 1.95, -4.0] },
  d2: { a: [0.12, 1.75, -0.47], b: [-0.21, 1.78, -1.13], t: [-3.9, 1.9, -4.0], roll: 0.025 },
  d3: { a: [2.82, 2.5, -1.7], b: [2.58, 2.45, -2.28], t: [-3.9, 1.95, -4.0] },
  d4: { a: [-1.11, 3.25, -0.97], b: [-1.44, 3.15, -1.46], t: [-3.9, 1.9, -4.0], roll: -0.03 },
  d5: { a: [-0.5, 2.6, -0.8], b: [-0.9, 2.54, -1.4], t: [-3.9, 2.04, -4.0], roll: 0.035 },
}
/** Un plan d'audience : le plaidant, l'autre avocat de dos, le juge, le public. */
function audience(t, u, id, gest, face) {
  ambiance('tribunal')
  TRIBUNAL.visible = true
  const P = CAMS[id]
  const proc = id[0] === 'p'
  plaidCam(t, u, P, SHOT[id].t1 - SHOT[id].t0)
  plaide(proc ? PROC : DEF, t, { ...(proc ? PROC_P : DEF_P), cam: P.b, gest, face })
  // L'autre avocat, de dos, écoute.
  const autre = proc ? DEF : PROC
  const ap = proc ? DEF_P : PROC_P
  autre.root.visible = true
  autre.update(t, { x: ap.x, z: ap.z, ry: Math.PI + Math.sin(t * 0.5) * 0.08, armR: [-0.2, 0.14], armL: [-0.2, 0.14], headYaw: Math.sin(t * 0.6) * 0.14 })
  JUGE.root.visible = true
  JUGE.update(t, { x: 0, y: 1.4, z: -10.1, ry: 0, armR: [-1.35, 0.3], armL: [-1.35, -0.3], headPitch: 0.12, headYaw: proc ? 0.3 : -0.3, face: { brows: 'focus' } })
  NADIA.root.visible = true
  assis(NADIA, t, { x: 0, y: 0, z: 2.6, ry: Math.PI, armR: [-0.3, 0.1], armL: [-0.3, 0.1], headPitch: 0.1, headYaw: proc ? -0.2 : 0.2, face: { brows: 'sad', mouth: 'flat' } })
  NADIA.legs[0].rotation.x = 0
  NADIA.legs[1].rotation.x = 0
  publicAssis(t)
}

const SHOTS = {
  // 01 · Gros plan : un plateau, une assiette pleine. L'objet de l'affaire.
  plateau(t, u) {
    ambiance('cantine')
    CANTINE.visible = true
    const [hx, hy] = hand(t, 1.2)
    const p = smooth(t, 0, 1.8)
    lookCam(-1.55 + hx, 3.0 + hy, lerp(-1.1, -1.55, p), -1.9, 1.75, -5.42, 0.045)
    show(NADIA)
    NADIA.update(t, { x: -1.9, z: -7.9, ry: 0, armR: [-1.15, 0.3], armL: [-0.95, 0.26], headPitch: 0.3, face: { eyes: 'half', mouth: 'smile' } })
    key.position.set(-1.4, 3.4, -4)
    key.intensity = 7
  },
  // 01 · Elle sert : la file des enfants devant le comptoir.
  service(t, u) {
    ambiance('cantine')
    CANTINE.visible = true
    const [hx, hy] = hand(t, 0.9)
    lookCam(-4.6 + hx, 3.05 + hy, -0.7 - smooth(t, SHOT.service.t0, 2) * 0.7, -2.1, 1.92, -6.7, -0.03)
    show(NADIA)
    const g = Math.sin(t * 2.2) * 0.5 + 0.5
    NADIA.update(t, { x: -1.9, z: -7.9, ry: 0, armR: [-1.3 - g * 0.3, 0.34], armL: [-0.9, 0.26], headPitch: 0.26, face: { eyes: 'happy', mouth: 'smile' } })
    ;[0, 1, 2].forEach((i) => {
      const k = KIDS[i]
      k.root.visible = true
      k.update(t, { x: -3.6 + i * 1.75, z: -4.5 - (i % 2) * 0.5, ry: Math.PI + 0.15, scale: KID_SC, armR: [-0.95, 0.3], armL: [-0.3, 0.2], headPitch: -0.1, face: { eyes: 'wide', mouth: 'o' }, blinkSeed: i })
    })
    key.position.set(-3.6, 3.6, -2.4)
    key.intensity = 8
  },
  // 01 · Neuf enfants : le plan large de la salle, à plat.
  neuf(t, u) {
    ambiance('cantine')
    CANTINE.visible = true
    const p = smooth(t, SHOT.neuf.t0, 2.2)
    lookCam(lerp(-12.2, -11.2, p), lerp(5.4, 5.0, p), lerp(4.4, 3.9, p), 2.4, 2.25, -1.7)
    enfantsATable(t)
    show(NADIA)
    NADIA.update(t, { x: -1.9, z: -7.9, ry: 0, armR: [-0.6, 0.22], armL: [-0.6, 0.22], face: { mouth: 'smile' } })
    key.position.set(2, 7, 10)
    key.intensity = 6
  },
  // 02 · Le registre : « absent », coché neuf fois.
  registre(t, u) {
    ambiance('cantine')
    CANTINE.visible = true
    const [hx, hy] = hand(t, 1.1)
    setCoches(prog(t, SHOT.registre.t0 + 0.15, 1.7, ease.out3) * 9)
    const p = smooth(t, SHOT.registre.t0, 2)
    lookCam(7.5 + hx, 4.6 + hy, lerp(-1.4, -1.9, p), 7.7, 1.76, -5.8, -0.05)
    show(NADIA)
    NADIA.update(t, { x: 7.6, z: -7.9, ry: 0, armR: [-1.35, 0.26], armL: [-0.7, 0.2], headPitch: 0.42, face: { eyes: 'half', brows: 'focus', mouth: 'flat' } })
    key.position.set(5.4, 3.4, -4.2)
    key.intensity = 8
  },
  // 02 · Tous les midis : ils sont là, assiettes pleines, vue au ras de la table.
  midi(t, u) {
    ambiance('cantine')
    CANTINE.visible = true
    const p = smooth(t, SHOT.midi.t0, 3.4)
    const [hx, hy] = hand(t, 0.7)
    lookCam(lerp(11.4, 10.2, p) + hx, 3.25 + hy * 0.5, lerp(5.6, 5.0, p), -2.2, 1.6, -1.7, 0.02)
    enfantsATable(t)
    key.position.set(-3.4, 2.8, 3)
    key.intensity = 7
  },
  // 02 · Et parfois, un deuxième dessert.
  dessert(t, u) {
    ambiance('cantine')
    CANTINE.visible = true
    const [hx, hy] = hand(t, 1.3)
    lookCam(-5.6 + hx, 2.95 + hy, 2.6, -0.6, 1.32, -0.78, -0.06)
    enfantsATable(t, { debut: 2, fin: 6 })
    key.position.set(1.2, 2.6, 2.2)
    key.intensity = 9
  },
  // 03 · Nadia : le visage, en plan serré.
  nadia(t, u) {
    ambiance('cantine')
    CANTINE.visible = true
    const p = smooth(t, SHOT.nadia.t0, 4.6)
    const [hx, hy] = hand(t, 0.6)
    lookCam(lerp(-0.9, -1.15, p) + hx, 2.78 + hy * 0.5, lerp(-3.0, -3.8, p), -1.9, 2.14, -7.7)
    show(NADIA)
    NADIA.update(t, { x: -1.9, z: -7.9, ry: 0.1, armR: [-0.55, 0.2], armL: [-0.55, 0.2], headYaw: Math.sin(t * 0.6) * 0.08, face: { mouth: t > W('03', 'jugee') - 0.5 ? 'flat' : 'smile', eyes: t > W('03', 'jugee') - 0.5 ? 'half' : 'open', brows: t > W('03', 'jugee') - 0.5 ? 'sad' : 'neutral' } })
    key.position.set(-1.2, 3.2, -4.6)
    key.intensity = 10
  },
  // 03 · Aujourd'hui, elle est jugée : on découvre le prétoire.
  tribunal(t, u) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    const p = smooth(t, SHOT.tribunal.t0, 2.6)
    lookCam(0, lerp(4.6, 4.1, p), lerp(17.4, 15.2, p), 0, lerp(3.4, 3.1, p), -4.6)
    show(NADIA, PROC, DEF, JUGE)
    assis(NADIA, t, { x: 0, z: 2.6, ry: Math.PI, armR: [-0.3, 0.1], armL: [-0.3, 0.1], face: { brows: 'sad' } })
    NADIA.legs[0].rotation.x = 0
    NADIA.legs[1].rotation.x = 0
    PROC.update(t, { x: PROC_P.x, z: PROC_P.z, ry: Math.PI - 0.15, armR: [-0.25, 0.14], armL: [-0.25, 0.14] })
    DEF.update(t, { x: DEF_P.x, z: DEF_P.z, ry: Math.PI + 0.15, armR: [-0.25, 0.14], armL: [-0.25, 0.14] })
    JUGE.update(t, { x: 0, y: 1.4, z: -10.1, ry: 0, armR: [-1.35, 0.3], armL: [-1.35, -0.3], headPitch: 0.1, face: { brows: 'focus' } })
    publicAssis(t)
    key.position.set(0, 6, 8)
    key.intensity = 6
  },
  p1: (t, u) => audience(t, u, 'p1', 1, { brows: 'angry', mouth: 'flat' }),
  d1: (t, u) => audience(t, u, 'd1', 1, { brows: 'focus', mouth: 'flat' }),
  p2: (t, u) => audience(t, u, 'p2', 0.8, { brows: 'focus' }),
  d2: (t, u) => audience(t, u, 'd2', 0.9, { brows: 'neutral' }),
  p3: (t, u) => audience(t, u, 'p3', 1.1, { brows: 'angry' }),
  d3: (t, u) => audience(t, u, 'd3', 1.2, { brows: 'up', mouth: 'flat' }),
  p4: (t, u) => audience(t, u, 'p4', 0.7, { brows: 'neutral' }),
  d4: (t, u) => audience(t, u, 'd4', 0.9, { brows: 'sad' }),
  p5: (t, u) => audience(t, u, 'p5', 0.8, { brows: 'focus' }),
  d5: (t, u) => audience(t, u, 'd5', 1.1, { brows: 'sad', mouth: 'flat' }),
  // 11 · Yanis, sept ans, le ventre vide : une table de cantine déserte.
  yanis(t, u) {
    ambiance('matin')
    CANTINE.visible = true
    PLATEAU2.visible = false
    PLATEAU3.visible = true
    const p = smooth(t, SHOT.yanis.t0, 3)
    const [hx, hy] = hand(t, 0.8)
    lookCam(lerp(2.7, 2.2, p) + hx, 2.06 + hy * 0.6, lerp(2.6, 2.1, p), -0.6, 1.48, -1.5, 0.03)
    YANIS.root.visible = true
    assis(YANIS, t, { x: -0.6, y: 0.02, z: -1.7, ry: 0, scale: KID_SC, armR: [-1.05, 0.22], armL: [-1.05, -0.22], headPitch: 0.34, face: { eyes: 'half', brows: 'sad', mouth: 'flat' }, blinkSeed: 2 })
    key.position.set(1.6, 3, 3.4)
    key.intensity = 7
  },
  // 14 · Le verdict t'appartient : Nadia face à nous, par-dessus l'épaule du juge.
  vote(t, u) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    const p = smooth(t, SHOT.vote.t0, 2.4)
    lookCam(0, lerp(2.9, 3.1, p), lerp(-1.2, -2.0, p), 0, lerp(2.02, 1.98, p), 2.45)
    show(NADIA, PROC, DEF)
    assis(NADIA, t, { x: 0, z: 2.6, ry: Math.PI, armR: [-0.34, 0.12], armL: [-0.34, 0.12], headPitch: 0.06, face: { brows: 'sad', mouth: 'flat', eyes: 'open' } })
    NADIA.legs[0].rotation.x = 0
    NADIA.legs[1].rotation.x = 0
    PROC.update(t, { x: PROC_P.x, z: PROC_P.z, ry: Math.PI - 0.2, armR: [-0.22, 0.14], armL: [-0.22, 0.14] })
    DEF.update(t, { x: DEF_P.x, z: DEF_P.z, ry: Math.PI + 0.2, armR: [-0.22, 0.14], armL: [-0.22, 0.14] })
    publicAssis(t)
    key.position.set(0, 4.4, -5)
    key.intensity = 10
  },
  // 15 · Le verdict tombe demain : on s'éloigne d'elle.
  abonne(t, u) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    const p = smooth(t, SHOT.abonne.t0, 5.4)
    lookCam(0, lerp(3.1, 5.6, p), lerp(-2.0, -9.5, p), 0, lerp(1.98, 2.2, p), 2.45)
    show(NADIA, PROC, DEF, JUGE)
    assis(NADIA, t, { x: 0, z: 2.6, ry: Math.PI, armR: [-0.34, 0.12], armL: [-0.34, 0.12], face: { brows: 'sad', mouth: 'flat' } })
    NADIA.legs[0].rotation.x = 0
    NADIA.legs[1].rotation.x = 0
    PROC.update(t, { x: PROC_P.x, z: PROC_P.z, ry: Math.PI - 0.2, armR: [-0.22, 0.14], armL: [-0.22, 0.14] })
    DEF.update(t, { x: DEF_P.x, z: DEF_P.z, ry: Math.PI + 0.2, armR: [-0.22, 0.14], armL: [-0.22, 0.14] })
    JUGE.update(t, { x: 0, y: 1.4, z: -10.1, ry: Math.PI, armR: [-0.3, 0.14], armL: [-0.3, 0.14] })
    publicAssis(t)
    key.position.set(0, 4.6, -6)
    key.intensity = 9
  },
}

// ----------------------------------------------------------- les étiquettes

tag('title', 'PENDANT 2 ANS', { t0: 0.15, t1: SHOT.service.t0, y: 470, from: 2.2 })
tag('title', 'ELLE LES A NOURRIS', { t0: SHOT.service.t0 + 0.05, t1: SHOT.neuf.t0, y: 470, from: 2.2 })
counter(SHOT.neuf.t0 + 0.05, W('01', 'trois') - 0.1, 9, 'ENFANTS', { y: 420, dur: 0.6 })
counter(W('01', 'trois') - 0.1, SHOT.registre.t0, 3800, '€', { y: 420, dur: 0.9 })
tag('stamp', 'ABSENT', { t0: W('02', 'absent') - 0.05, t1: SHOT.midi.t0, y: 1430, rot: -8, from: 2.4 })
tag('label red', 'MAIS ILS ÉTAIENT LÀ', { t0: W('02', 'la') - 0.1, t1: SHOT.dessert.t0, y: 420, rot: -2 })
tag('label yellow', 'NADIA · 52 ANS', { t0: SHOT.nadia.t0 + 0.1, t1: W('03', 'adoree') - 0.1, y: 1310, rot: -2 })
tag('label yellow', '19 ANS DE CANTINE', { t0: W('03', 'cantiniere') - 0.1, t1: W('03', 'aujourdhui') - 0.1, y: 1430, rot: 2 })
tag('stamp', 'DÉTOURNEMENT', { t0: W('03', 'detournement') - 0.05, t1: SHOT.p1.t0, y: 1430, rot: -6, from: 2.4 })
tag('label red', 'ACCUSATION', { t0: SHOT.p1.t0 + 0.1, t1: SHOT.p1.t0 + 2.2, y: 300, rot: -3 })
tag('label', 'DÉFENSE', { t0: SHOT.d1.t0 + 0.1, t1: SHOT.d1.t0 + 2.2, y: 300, rot: 3 })
tag('label dark', 'ARGENT PUBLIC', { t0: W('04', 'public') - 0.1, t1: SHOT.d1.t0, y: 420, rot: 2 })
tag('label yellow', 'ZÉRO REPAS POUR ELLE', { t0: W('05', 'jamais') - 0.1, t1: SHOT.p2.t0, y: 420, rot: -2 })
counter(W('07', 'quarante') - 0.12, SHOT.p3.t0, 40, 'SUR 42', { y: 380, dur: 0.7 })
tag('label yellow', '« ELLE A BIEN FAIT »', { t0: W('07', 'elle') - 0.1, t1: SHOT.p3.t0, y: 500, rot: 2 })
tag('label red', 'REGISTRE FALSIFIÉ', { t0: W('08', 'falsifie') - 0.1, t1: SHOT.d3.t0, y: 420, rot: -3 })
tag('label dark', 'IL EXISTE DES AIDES', { t0: W('10', 'aides') - 0.1, t1: SHOT.d4.t0, y: 420, rot: 2 })
counter(W('11', 'trois') - 0.1, W('11', 'aucune') - 0.1, 3, 'COURRIERS', { y: 380, dur: 0.5 })
tag('stamp', 'AUCUNE RÉPONSE', { t0: W('11', 'aucune') - 0.08, t1: SHOT.yanis.t0, y: 1430, rot: -7, from: 2.4 })
tag('label yellow', 'YANIS · 7 ANS', { t0: SHOT.yanis.t0 + 0.15, t1: SHOT.p5.t0, y: 1330, rot: -2 })
tag('label dark', 'LE CŒUR NE FAIT PAS LA LOI', { t0: W('12', 'cur') - 0.1, t1: SHOT.d5.t0, y: 420, rot: -2 })
tag('label yellow', '19 ANS D\'ASSIETTES', { t0: W('13', 'dixneuf') - 0.1, t1: SHOT.vote.t0, y: 420, rot: 2 })
tag('title', 'TU ES LE JURÉ', { t0: SHOT.vote.t0 + 0.1, t1: W('14', 'coupable') - 0.1, y: 430, from: 2.2 })
tag('label red', 'COUPABLE ?', { t0: W('14', 'coupable') - 0.08, t1: SHOT.abonne.t0, y: 1300, rot: -3, from: 2 })
tag('label', 'NON COUPABLE ?', { t0: W('14', 'coupable', 1) - 0.08, t1: SHOT.abonne.t0, y: 1430, rot: 3, from: 2 })
tag('title', 'VERDICT DEMAIN', { t0: W('15', 'prochaine') - 0.1, t1: W('15', 'abonnetoi') - 0.1, y: 430, from: 2.2 })
tag('title', 'ABONNE-TOI', { t0: W('15', 'abonnetoi') - 0.08, t1: C.duration + 1, y: 430, from: 2.2 })

// ================================================================== seek

/** Les coupes qui portent un éclair blanc. */
const FLASHS = [SHOT.registre.t0, SHOT.nadia.t0, SHOT.tribunal.t0, SHOT.yanis.t0, SHOT.p5.t0, SHOT.vote.t0]

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  const sh = C.shots.findLast((s) => t >= s.t0) ?? C.shots[0]
  hide()
  key.intensity = 0
  key.color.set(0xfff0dc)
  fillL.intensity = 0
  SHOTS[sh.id](t, t - sh.t0)
  fillL.position.set(camera.position.x, camera.position.y + 0.4, camera.position.z)
  fillL.color.set(0xdfeeff)
  fillL.intensity = 4
  let f = 0
  for (const ft of FLASHS) if (t >= ft && t < ft + 0.09) f = Math.max(f, 0.8 * (1 - (t - ft) / 0.09) ** 2)
  flashEl.style.opacity = String(f)
  fadeEl.style.opacity = '0'
  rec.style.display = 'none'
  if (HQ) {
    const tgt = camera.position.clone().add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(6))
    moon.target.position.copy(tgt)
    bokeh.uniforms.focus.value = camera.position.distanceTo(tgt)
    composer.render()
  } else renderer.render(scene, camera)
  updateTags(t)
  updateWord(t)
}

const ready = (async () => {
  await document.fonts.ready
  await document.fonts.load('900 80px "Figtree Variable"')
  for (const tx of [menuTex, panTex]) tx.needsUpdate = true
  regN = -1
  setCoches(0)
  seek(0)
})()
window.__promo = { ready, seek, duration: C.duration, fps: FPS }
