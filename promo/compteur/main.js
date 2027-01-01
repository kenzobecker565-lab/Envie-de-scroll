/**
 * ============================================================================
 *  « 3 800 € » — l'affaire de la cantinière en compteur, 1080 × 1920, 43,6 s
 * ============================================================================
 *  Même matière que promo/cantiniere/, racontée autrement : un seul narrateur,
 *  un chiffre qui monte à l'écran du début à la fin, et une coupe par seconde.
 *  Décors et personnages repris de promo/cantiniere-3d/ (donc de promo/frere/).
 *
 *  Deux différences de mise en image avec cantiniere-3d, voulues :
 *   - objectif grand-angle (62°) au lieu du 42° : les personnages sont énormes
 *     et débordent du cadre, comme dans la référence ;
 *   - trente-neuf plans au lieu de vingt-et-un, tous calés sur un mot.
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
const camera = new THREE.PerspectiveCamera(62, WIDTH / HEIGHT, 0.1, 600)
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

// ====================================================== accessoires du format

// Un deuxième plateau sur le comptoir (plan « Deux plateaux »).
const PLATEAU_B = plateau({ dessert: 0 })
PLATEAU_B.position.set(-0.25, 1.74, -5.5)
PLATEAU_B.rotation.y = 0.08
CANTINE.add(PLATEAU_B)

// La pile de tickets au bout du comptoir : l'objet du premier plan.
const TICKETS = new THREE.Group()
TICKETS.position.set(-4.6, 1.68, -5.85)
rbox(1.05, 0.22, 0.8, 0.04, mat('#2f5fa8'), TICKETS, 0, 0.11, 0)
for (let i = 0; i < 9; i++) box(0.86, 0.035, 0.6, mat(i % 2 ? '#ffd43b' : '#ffc61a'), TICKETS, 0, 0.23 + i * 0.038, (i % 3) * 0.012)
CANTINE.add(TICKETS)

// Le calendrier mural : le mois change.
const calCan = document.createElement('canvas')
calCan.width = 384
calCan.height = 512
const calCtx = calCan.getContext('2d')
const calTex = new THREE.CanvasTexture(calCan)
calTex.colorSpace = THREE.SRGBColorSpace
let calMois = ''
function setMois(mois) {
  if (mois === calMois) return
  calMois = mois
  const g = calCtx
  g.fillStyle = '#fbf8f0'
  g.fillRect(0, 0, 384, 512)
  g.fillStyle = '#c1402f'
  g.fillRect(0, 0, 384, 120)
  g.fillStyle = '#fff'
  g.font = '900 56px "Figtree Variable", sans-serif'
  g.textAlign = 'center'
  g.fillText(mois, 192, 84)
  g.fillStyle = '#9aa7b0'
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 7; c++) {
      g.fillStyle = (r * 7 + c) % 9 === 3 ? '#e8b73a' : '#dde5e9'
      g.fillRect(24 + c * 48, 156 + r * 68, 40, 56)
    }
  calTex.needsUpdate = true
}
setMois('NOVEMBRE')
const CALENDRIER = new THREE.Group()
CALENDRIER.position.set(-17.2, 5.2, 3.6)
CALENDRIER.rotation.y = Math.PI / 2
box(3.2, 4.2, 0.18, mat('#8d5526'), CALENDRIER, 0, 0, -0.1)
const calPlan = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3.86), new THREE.MeshLambertMaterial({ map: calTex }))
calPlan.position.z = 0.02
CALENDRIER.add(calPlan)
CANTINE.add(CALENDRIER)

// ------------------------------------------------------------- la mairie

const MAIRIE = new THREE.Group()
scene.add(MAIRIE)
const paveTex = canvasTex(128, 128, (g) => {
  g.fillStyle = '#b9bec4'
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = '#a9aeb4'
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 32 + 2, j * 32 + 2, 28, 28)
})
paveTex.wrapS = paveTex.wrapT = THREE.RepeatWrapping
paveTex.repeat.set(8, 8)
const trottoir = new THREE.Mesh(new THREE.BoxGeometry(40, 0.4, 30), mat('#ffffff', { map: paveTex }))
trottoir.position.set(0, -0.2, 6)
MAIRIE.add(trottoir)
// La façade : pierre claire, volets bleus, marches.
box(40, 14, 1, mat('#ece2cd'), MAIRIE, 0, 7, -5)
box(14, 1.2, 2.4, mat('#dcd0b6'), MAIRIE, 0, 0.6, -3.6)
box(13, 0.9, 1.6, mat('#e6dcc4'), MAIRIE, 0, 0.45, -2.6)
for (const x of [-7.4, 7.4]) box(1.4, 9, 1.4, mat('#f4ecd8'), MAIRIE, x, 5.7, -4.1)
box(18, 1.1, 1.8, mat('#f4ecd8'), MAIRIE, 0, 10.6, -4.2)
for (const x of [-11.5, 11.5]) {
  box(3.4, 4.2, 0.3, mat('#f4ecd8'), MAIRIE, x, 6.4, -4.4)
  box(3, 3.8, 0.1, mat('#2f5fa8'), MAIRIE, x, 6.4, -4.3)
}
// Les portes et la plaque.
for (const [x, s] of [[-1.7, 1], [1.7, -1]]) {
  rbox(3.2, 6.2, 0.3, 0.06, mat('#2a4f8a'), MAIRIE, x, 3.1, -4.4)
  const p = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat('#ffcc33'))
  p.position.set(x + s * 1.2, 3.2, -4.2)
  MAIRIE.add(p)
}
const plaqueTex = canvasTex(512, 160, (g) => {
  g.fillStyle = '#1b2740'
  g.fillRect(0, 0, 512, 160)
  g.fillStyle = '#ffd43b'
  g.font = '900 86px "Figtree Variable", sans-serif'
  g.textAlign = 'center'
  g.fillText('MAIRIE', 256, 116)
})
const plaque = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2), new THREE.MeshLambertMaterial({ map: plaqueTex }))
plaque.position.set(0, 8.1, -4.42)
MAIRIE.add(plaque)
// La boîte aux lettres, sur le mur, à droite des portes.
const BOITE = new THREE.Group()
BOITE.position.set(5.4, 2.6, -4.3)
rbox(1.9, 2.4, 0.9, 0.08, mat('#f2b632'), BOITE, 0, 0, 0)
box(1.3, 0.16, 0.12, mat('#2a2220'), BOITE, 0, 0.72, 0.46)
box(1.9, 0.2, 1.1, mat('#d99a22'), BOITE, 0, 1.3, 0.02)
MAIRIE.add(BOITE)
/** Une enveloppe. */
function enveloppe() {
  const g = new THREE.Group()
  rbox(0.9, 0.6, 0.05, 0.02, mat('#f7f4ee'), g)
  box(0.62, 0.05, 0.02, mat('#c9d2d6'), g, 0, 0.12, 0.03)
  box(0.3, 0.16, 0.02, mat('#c1402f'), g, 0.26, 0.17, 0.03)
  return g
}
const LETTRE = enveloppe()
MAIRIE.add(LETTRE)
const LETTRE_BUREAU = enveloppe()
LETTRE_BUREAU.position.set(5.8, 1.78, -5.7)
LETTRE_BUREAU.rotation.set(-Math.PI / 2, 0, 0.2)
LETTRE_BUREAU.scale.setScalar(1.6)
CANTINE.add(LETTRE_BUREAU)

// ------------------------------- la grille des mille cent repas

const GRILLE = new THREE.Group()
GRILLE.visible = false
scene.add(GRILLE)
{
  const solG = new THREE.Mesh(new THREE.BoxGeometry(200, 0.4, 200), mat('#e9eef0'))
  solG.position.y = -0.2
  GRILLE.add(solG)
  const jaune = mat('#f2b632')
  const blanc = mat('#f7f4ee')
  const pates = mat('#f0c860')
  const geoT = new THREE.BoxGeometry(1.5, 0.12, 1.12)
  const geoA = new THREE.CylinderGeometry(0.4, 0.33, 0.1, 10)
  const geoP = new THREE.SphereGeometry(0.25, 8, 6)
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 22; j++) {
      const x = (i - 7.5) * 2.1
      const z = (j - 8) * 1.7
      const t = new THREE.Mesh(geoT, jaune)
      t.position.set(x, 0.06, z)
      GRILLE.add(t)
      const a = new THREE.Mesh(geoA, blanc)
      a.position.set(x - 0.16, 0.17, z)
      GRILLE.add(a)
      const p = new THREE.Mesh(geoP, pates)
      p.position.set(x - 0.16, 0.25, z)
      p.scale.set(1, 0.45, 1)
      GRILLE.add(p)
    }
}

// --------------------------- les quarante-deux parents (figurines légères)

const PARENTS = new THREE.Group()
PARENTS.visible = false
scene.add(PARENTS)
const BRAS = []
{
  const solP = new THREE.Mesh(new THREE.BoxGeometry(80, 0.4, 80), mat('#dfe6e9'))
  solP.position.y = -0.2
  PARENTS.add(solP)
  const r = rng(11)
  for (let i = 0; i < 42; i++) {
    const g = new THREE.Group()
    g.position.set((((i % 7) - 3) * 2.6) + (r() - 0.5) * 0.5, 0, (Math.floor(i / 7) - 2.5) * 2.6 + (r() - 0.5) * 0.5)
    g.rotation.y = (r() - 0.5) * 0.5
    const sk = SKINS[Math.floor(r() * SKINS.length)]
    rbox(0.5, 0.9, 0.34, 0.08, mat(PAL[Math.floor(r() * PAL.length)]), g, 0, 1.25, 0)
    box(0.2, 0.8, 0.24, mat('#2b3550'), g, -0.14, 0.4, 0)
    box(0.2, 0.8, 0.24, mat('#2b3550'), g, 0.14, 0.4, 0)
    rbox(0.62, 0.58, 0.56, 0.14, mat(sk), g, 0, 2.0, 0)
    rbox(0.64, 0.16, 0.58, 0.06, mat(['#2b1d14', '#5a3420', '#6b6b74', '#1a1410'][Math.floor(r() * 4)]), g, 0, 2.3, -0.01)
    const bras = new THREE.Group()
    bras.position.set(0.33, 1.6, 0)
    rbox(0.18, 0.8, 0.2, 0.05, mat('#f0ece2'), bras, 0, -0.34, 0)
    rbox(0.2, 0.22, 0.22, 0.06, mat(sk), bras, 0, -0.78, 0)
    g.add(bras)
    rbox(0.18, 0.74, 0.2, 0.05, mat('#f0ece2'), g, -0.33, 1.25, 0)
    PARENTS.add(g)
    BRAS.push({ bras, leve: i < 40, seed: r() })
  }
}

// -------------------------------------------- le contrôleur et le compteur

const CTRL = makeBlocky({ shirt: '#6c7a89', pants: '#3a4049', skin: '#f2c49b', hairColor: '#4a4a52', glasses: true })
box(0.3, 0.72, 0.08, mat('#f7f4ee'), CTRL.body, 0, 1.3, 0.28)
box(0.14, 0.5, 0.06, mat('#2a2220'), CTRL.body, 0, 1.2, 0.31)
const MALLETTE = rbox(0.8, 0.6, 0.22, 0.04, mat('#5a3420'), CTRL.body, 0.78, 0.82, 0.12)
scene.add(CTRL.root)
CAST.push(CTRL)

/** Le compteur d'euros : la colonne vertébrale de la vidéo. */
const PALIERS = [
  [2.4, 3.2],
  [8.05, 6.4],
  [10.3, 16],
  [11.7, 28.8],
  [14.6, 130],
  [17.9, 420],
  [20.05, 980],
  [21.3, 2100],
  [22.2, 3800],
]
function montant(t) {
  if (t < PALIERS[0][0]) return 0
  for (let i = 0; i < PALIERS.length - 1; i++) {
    const [t0, v0] = PALIERS[i]
    const [t1, v1] = PALIERS[i + 1]
    if (t < t1) return lerp(v0, v1, ease.out3(clamp((t - t0) / (t1 - t0))))
  }
  return 3800
}
const euros = (v) =>
  v < 100
    ? v.toFixed(2).replace('.', ',') + ' €'
    : Math.round(v).toLocaleString('fr-FR').replace(/ | |\s/g, ' ') + ' €'
const cpt = el('cpt', '<span class="n">0 €</span>')
cpt.id = 'cpt'

// =============================================================== les plans

const hide = () => {
  for (const c of CAST) c.root.visible = false
  CANTINE.visible = false
  TRIBUNAL.visible = false
  MAIRIE.visible = false
  GRILLE.visible = false
  PARENTS.visible = false
  PLATEAU.visible = true
  PLATEAU_B.visible = false
  PLATEAU2.visible = false
  PLATEAU3.visible = false
  LETTRE.visible = false
  LETTRE_BUREAU.visible = false
  CALENDRIER.visible = true
  TICKETS.visible = true
}
const show = (...cs) => cs.forEach((c) => (c.root.visible = true))
/** Pose assise : on casse les cuisses vers l'avant après update(). */
const assis = (c, t, st) => {
  c.update(t, st)
  c.legs[0].rotation.x = -1.5
  c.legs[1].rotation.x = -1.5
}
/** Les enfants à la grande table. n : combien, de la gauche. */
function aTable(t, n = 9) {
  KIDS.forEach((k, i) => {
    if (i >= n) return
    const b = Math.sin(t * 3.4 + i * 1.3)
    k.root.visible = true
    assis(k, t, {
      x: -4.8 + i * 1.12,
      y: 0.02,
      z: -1.7,
      ry: Math.sin(i * 2.1) * 0.12,
      scale: KID_SC,
      armR: [-1.1 - b * 0.35, 0.22],
      armL: [-0.6, 0.24],
      headPitch: 0.24 + b * 0.06,
      headYaw: Math.sin(t * 0.7 + i) * 0.14,
      face: { mouth: b > 0.6 ? 'open' : 'smile', eyes: 'happy' },
      blinkSeed: i,
    })
  })
}
/** Le public du tribunal. */
function publicAssis(t) {
  PUBLIC.forEach((p, i) => {
    p.root.visible = true
    assis(p, t, { x: (i < 5 ? -1 : 1) * 5.6 + (((i * 2.7) % 3) - 1) * 2.7, y: 0.42, z: 10 + (i % 3) * 2.6, ry: Math.PI + Math.sin(i) * 0.1, armR: [-0.3, 0.1], armL: [-0.3, 0.1], headYaw: Math.sin(t * 0.5 + i) * 0.1, face: { brows: i % 2 ? 'worried' : 'neutral' }, blinkSeed: i * 0.7 })
  })
}
/** Nadia derrière le comptoir, en train de servir. */
function sertCam(t, { g = 1, face = { eyes: 'happy', mouth: 'smile' } } = {}) {
  const b = Math.sin(t * 2.4) * 0.5 + 0.5
  show(NADIA)
  NADIA.update(t, { x: -1.9, z: -7.9, ry: 0, armR: [-1.2 - b * 0.3 * g, 0.26], armL: [-0.85, 0.22], headPitch: 0.24, face })
}
/** Travelling : du point a au point b sur la durée du plan, avec tremblement. */
function push(t, sh, a, b, tg, roll = 0, amp = 0.9) {
  const k = ease.io3(clamp((t - sh.t0) / Math.max(0.2, sh.t1 - sh.t0)))
  const [hx, hy] = hand(t, amp)
  lookCam(lerp(a[0], b[0], k) + hx, lerp(a[1], b[1], k) + hy, lerp(a[2], b[2], k), tg[0], tg[1], tg[2], roll)
  key.position.set(camera.position.x, camera.position.y + 1.4, camera.position.z)
  key.intensity = 7
}
/** Un enfant qui court vers la caméra. */
function court(k, t, { x, z, ry = 0, sc = KID_SC, seed = 0, face = { eyes: 'wide', mouth: 'grin' } }) {
  k.root.visible = true
  k.update(t, { x, z, ry, scale: sc, walk: t * 11 + seed, stride: 1.25, headPitch: -0.08, headYaw: Math.sin(t * 3 + seed) * 0.1, face, blinkSeed: seed })
}

const SHOTS = {
  // 01 · Les tickets : l'objet de l'affaire, en macro.
  main(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    push(t, sh, [-3.55, 2.86, -4.3], [-3.82, 2.66, -4.68], [-4.6, 2.04, -5.85], 0.06, 1.4)
    sertCam(t)
  },
  // 01 · La file : plan large, grand-angle, au ras du sol.
  file(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    push(t, sh, [2.6, 1.3, 0.2], [2.25, 1.22, -0.5], [-1.6, 1.3, -4.6], -0.02)
    sertCam(t)
    ;[0, 1, 2, 3].forEach((i) => {
      const k = KIDS[i]
      k.root.visible = true
      k.update(t, { x: -3.9 + i * 1.7, z: -4.3 - (i % 2) * 0.6, ry: Math.PI + 0.12, scale: KID_SC, armR: [-0.9, 0.24], armL: [-0.3, 0.18], face: { eyes: 'wide' }, blinkSeed: i })
    })
  },
  // 01 · Pas de ticket : le visage de l'enfant, très près.
  poche(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    push(t, sh, [-2.2, 1.78, -3.18], [-2.3, 1.74, -3.34], [-3.2, 1.47, -4.6], 0.05, 1.3)
    const k = KIDS[0]
    k.root.visible = true
    k.update(t, { x: -3.2, z: -4.6, ry: 0.5, scale: KID_SC, armR: [-1.5, 0.1], armL: [-0.3, 0.16], headPitch: -0.12, face: { eyes: 'wide', brows: 'sad', mouth: 'flat' } })
  },
  // 01 · Elle le sert quand même : le plateau qui avance.
  sert(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    push(t, sh, [-0.5, 2.08, -3.75], [-0.75, 2.0, -4.0], [-1.9, 1.82, -5.5], -0.04, 1.2)
    sertCam(t)
    PLATEAU.position.z = lerp(-5.95, -5.25, ease.out3(clamp((t - sh.t0) / 0.7)))
  },
  // 02 · Le registre, vu du dessus.
  registre(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    setCoches(t > W('02', 'absent') - 0.04 ? 1 : 0)
    push(t, sh, [7.7, 4.3, -3.5], [7.7, 4.0, -3.8], [7.7, 1.78, -5.8], -0.03, 1.1)
    sertCam(t, { face: { eyes: 'half', brows: 'focus', mouth: 'flat' } })
    NADIA.update(t, { x: 7.6, z: -7.9, ry: 0, armR: [-1.4, 0.2], armL: [-0.7, 0.18], headPitch: 0.45, face: { eyes: 'half', brows: 'focus', mouth: 'flat' } })
  },
  // 02 · « Absent » : macro sur la croix rouge.
  absent(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    setCoches(1)
    push(t, sh, [8.25, 2.75, -5.15], [8.3, 2.62, -5.25], [8.4, 1.78, -5.72], 0.07, 1.5)
  },
  // 03 · Le lendemain : il court vers nous.
  porte(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    const kz = lerp(-6.6, -2.2, clamp((t - sh.t0) / (sh.t1 - sh.t0)))
    const [hx, hy] = hand(t, 1.3)
    lookCam(0.95 + hx, 1.38 + hy, 1.6, 0.4, 1.3, kz + 0.5, 0.02)
    court(KIDS[0], t, { x: 0.4, z: kz, seed: 0 })
    sertCam(t)
  },
  // 03 · Avec un copain : deux enfants, énormes dans le cadre.
  copain(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    push(t, sh, [0.1, 1.0, 1.4], [0.0, 0.94, 0.7], [0.0, 1.2, -3.2], -0.03, 1.5)
    const p = clamp((t - sh.t0) / (sh.t1 - sh.t0))
    court(KIDS[0], t, { x: -0.95, z: lerp(-5.6, -2.4, p), seed: 0 })
    court(KIDS[1], t, { x: 1.05, z: lerp(-6.1, -2.9, p), seed: 1.7 })
  },
  // 04 · Deux plateaux : ils claquent sur le comptoir.
  deux(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    PLATEAU_B.visible = true
    push(t, sh, [-1.05, 2.5, -3.5], [-1.05, 2.38, -3.72], [-1.08, 1.8, -5.5], 0.04, 1.2)
    const bump = (d) => 1.74 + Math.max(0, 0.5 - (t - sh.t0 - d) * 4) * (t > sh.t0 + d ? 1 : 0) * 0.5
    PLATEAU.position.set(-1.9, bump(0.05), -5.5)
    PLATEAU_B.position.set(-0.25, bump(0.3), -5.5)
    sertCam(t)
  },
  // 04 · Deux croix.
  croix2(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    setCoches(2)
    push(t, sh, [8.2, 2.9, -4.9], [8.24, 2.8, -5.0], [8.4, 1.78, -5.72], -0.06, 1.4)
  },
  // 05 · Le calendrier : novembre.
  novembre(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    setMois('NOVEMBRE')
    push(t, sh, [-12.4, 5.15, 3.6], [-12.9, 5.1, 3.6], [-17.1, 5.75, 3.6], 0.04, 1.1)
  },
  // 05 · Ils sont cinq.
  cinq(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    push(t, sh, [-2.6, 5.2, 4.0], [-2.5, 5.0, 3.7], [-2.6, 1.5, -1.5], 0.03)
    aTable(t, 5)
  },
  // 05 · Le calendrier : mars.
  mars(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    setMois('MARS')
    push(t, sh, [-12.7, 5.0, 3.2], [-13.1, 5.05, 3.35], [-17.1, 5.8, 3.6], -0.05, 1.1)
  },
  // 05 · Ils sont neuf : la rangée entière.
  neuf(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    push(t, sh, [-0.1, 6.4, 7.2], [-0.1, 6.0, 6.6], [-0.1, 1.5, -1.6], 0)
    aTable(t, 9)
  },
  // 06 · Neuf enfants qui mangent : un visage, de tout près.
  mangent(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    push(t, sh, [-1.2, 1.9, 0.5], [-1.45, 1.82, 0.05], [-2.45, 1.5, -1.7], 0.03, 1.2)
    aTable(t, 9)
  },
  // 06 · Neuf cases cochées : le registre se remplit.
  cases(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    setCoches(prog(t, sh.t0, 1.0, ease.out3) * 9)
    push(t, sh, [7.9, 3.9, -3.9], [7.8, 3.5, -4.3], [7.7, 1.78, -5.8], -0.03, 1.1)
  },
  // 07 · Elle écrit à la mairie.
  lettre(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    LETTRE_BUREAU.visible = true
    push(t, sh, [5.1, 2.9, -4.0], [5.3, 2.75, -4.2], [5.8, 1.8, -5.7], 0.05, 1.2)
    NADIA.root.visible = true
    NADIA.update(t, { x: 5.7, z: -7.9, ry: 0, armR: [-1.45 + Math.sin(t * 9) * 0.05, 0.16], armL: [-1.1, 0.16], headPitch: 0.5, face: { eyes: 'half', brows: 'worried', mouth: 'flat' } })
  },
  // 07 · Une fois, deux fois, trois fois : l'enveloppe dans la boîte.
  boite1: (t, u, sh) => boiteAuxLettres(t, sh, 0),
  boite2: (t, u, sh) => boiteAuxLettres(t, sh, 1),
  boite3: (t, u, sh) => boiteAuxLettres(t, sh, 2),
  // 08 · Aucune réponse : la façade, immobile.
  silence(t, u, sh) {
    ambiance('tribunal')
    MAIRIE.visible = true
    push(t, sh, [0.4, 4.2, 13.5], [0.2, 4.4, 12.6], [0, 5.4, -4.4], 0, 0.5)
  },
  // 08 · Alors elle continue.
  continue(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    push(t, sh, [-0.9, 2.5, -4.6], [-1.1, 2.42, -4.9], [-1.9, 2.1, -7.6], -0.03, 1.1)
    sertCam(t, { face: { brows: 'focus', mouth: 'flat' } })
  },
  // 09 · Deux ans : la grille de plateaux s'ouvre.
  deuxans(t, u, sh) {
    ambiance('cantine')
    GRILLE.visible = true
    push(t, sh, [0.4, 1.5, 3.4], [0.2, 2.6, 2.4], [0, 0.2, -3.0], 0.05, 1.3)
  },
  // 09 · Mille cent repas : la grille à perte de vue.
  repas(t, u, sh) {
    ambiance('cantine')
    GRILLE.visible = true
    push(t, sh, [1.2, 5.5, 9.0], [0.8, 9.5, 12.0], [0, 0.2, -4.0], -0.02, 0.6)
  },
  // 09 · Trois mille huit cents euros : on monte à la verticale.
  euros(t, u, sh) {
    ambiance('cantine')
    GRILLE.visible = true
    push(t, sh, [0.6, 14, 14], [0.2, 30, 20], [0, 0, -2.0], 0.02, 0.4)
  },
  // 10 · Le contrôleur entre.
  controleur(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    push(t, sh, [1.5, 1.5, 1.9], [1.25, 1.45, 0.95], [0.65, 1.75, -2.6], -0.04, 1.2)
    CTRL.root.visible = true
    const p = clamp((t - sh.t0) / (sh.t1 - sh.t0))
    CTRL.update(t, { x: 0.7, z: lerp(-6.2, -1.7, p), ry: 0, walk: t * 7, stride: 0.8, headPitch: -0.05, face: { brows: 'angry', mouth: 'flat' } })
    sertCam(t, { face: { eyes: 'wide', brows: 'worried', mouth: 'o' } })
  },
  // 10 · Il ouvre le registre.
  ouvre(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    setCoches(9)
    push(t, sh, [7.6, 3.4, -4.2], [7.65, 3.0, -4.5], [7.7, 1.78, -5.8], -0.05, 1.3)
  },
  // 10 · Tout s'arrête : son visage.
  arret(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    push(t, sh, [-1.65, 2.35, -6.0], [-1.68, 2.3, -6.15], [-1.9, 2.16, -7.7], 0.04, 0.3)
    show(NADIA)
    NADIA.update(t, { x: -1.9, z: -7.9, ry: 0, armR: [-0.35, 0.12], armL: [-0.35, 0.12], face: { eyes: 'wide', brows: 'worried', mouth: 'o' } })
  },
  // 11 · Procès : coupe franche sur le prétoire.
  proces(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [0, 3.6, 11.5], [0, 3.4, 10.0], [0, 2.9, -5.0], 0, 0.5)
    show(NADIA, PROC, DEF, JUGE)
    assis(NADIA, t, { x: 0, z: 2.6, ry: Math.PI, armR: [-0.3, 0.1], armL: [-0.3, 0.1], face: { brows: 'sad' } })
    NADIA.legs[0].rotation.x = NADIA.legs[1].rotation.x = 0
    PROC.update(t, { x: 3.9, z: -4.0, ry: Math.PI - 0.15, armR: [-0.25, 0.12], armL: [-0.25, 0.12] })
    DEF.update(t, { x: -3.9, z: -4.0, ry: Math.PI + 0.15, armR: [-0.25, 0.12], armL: [-0.25, 0.12] })
    JUGE.update(t, { x: 0, y: 1.4, z: -10.1, ry: 0, armR: [-1.35, 0.3], armL: [-1.35, -0.3], face: { brows: 'focus' } })
    publicAssis(t)
  },
  // 11 · La balance, en macro.
  balance(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [0.9, 4.2, -7.0], [0.75, 4.1, -7.3], [0, 3.9, -9.1], -0.05, 1.1)
    show(JUGE)
    JUGE.update(t, { x: 0, y: 1.4, z: -10.1, ry: 0, armR: [-1.35, 0.3], armL: [-1.35, -0.3], face: { brows: 'focus' } })
  },
  // 12 · Regarde les deux chiffres : elle, face à nous.
  box(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [0, 2.6, 0.2], [0, 2.55, -0.3], [0, 2.1, 2.5], 0, 0.5)
    show(NADIA)
    assis(NADIA, t, { x: 0, z: 2.6, ry: Math.PI, armR: [-0.34, 0.1], armL: [-0.34, 0.1], face: { brows: 'sad', mouth: 'flat' } })
    NADIA.legs[0].rotation.x = NADIA.legs[1].rotation.x = 0
    publicAssis(t)
  },
  // 13 · Trois mille huit cents euros d'argent public.
  vole(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    const mid = sh.t0 + 1.25
    if (t < mid) push(t, { t0: sh.t0, t1: mid }, [-0.3, 2.5, -0.1], [0.1, 2.46, -0.45], [0, 2.1, 2.5], 0.02, 0.5)
    else push(t, { t0: mid, t1: sh.t1 }, [1.95, 1.5, 0.3], [1.7, 1.46, 0.0], [0.05, 1.98, 2.6], -0.06, 0.7)
    show(NADIA)
    assis(NADIA, t, { x: 0, z: 2.6, ry: Math.PI, armR: [-0.34, 0.1], armL: [-0.34, 0.1], face: { brows: 'sad', mouth: 'flat' } })
    NADIA.legs[0].rotation.x = NADIA.legs[1].rotation.x = 0
    publicAssis(t)
  },
  // 14 · Et zéro.
  zero(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [0, 2.46, -0.9], [0, 2.44, -1.1], [0, 2.12, 2.5], -0.03, 0.4)
    show(NADIA)
    assis(NADIA, t, { x: 0, z: 2.6, ry: Math.PI, armR: [-0.34, 0.1], armL: [-0.34, 0.1], face: { brows: 'sad', eyes: 'half', mouth: 'flat' } })
    NADIA.legs[0].rotation.x = NADIA.legs[1].rotation.x = 0
  },
  // 14 · Zéro repas qu'elle a mangé : son plateau vide.
  assiette(t, u, sh) {
    ambiance('cantine')
    CANTINE.visible = true
    PLATEAU.visible = false
    PLATEAU3.visible = true
    push(t, sh, [-1.0, 2.3, 0.9], [-0.9, 2.2, 0.55], [-0.6, 1.32, -0.78], 0.05, 1.2)
  },
  // 15 · Les quarante-deux parents.
  parents(t, u, sh) {
    ambiance('cantine')
    PARENTS.visible = true
    BRAS.forEach((b) => (b.bras.rotation.x = 0))
    push(t, sh, [0.8, 8.2, 14.0], [0.4, 7.4, 12.4], [0, 1.6, 0], 0.02, 0.5)
  },
  // 15 · Quarante lèvent la main.
  mains(t, u, sh) {
    ambiance('cantine')
    PARENTS.visible = true
    BRAS.forEach((b, i) => {
      const k = b.leve ? ease.back(2.4)(clamp((t - sh.t0 - 0.05 - b.seed * 0.5) / 0.3)) : 0
      b.bras.rotation.x = -2.5 * k
    })
    push(t, sh, [0.4, 5.2, 12.5], [0.2, 4.3, 10.4], [0, 2.6, -1.0], 0, 0.5)
  },
  // 16 · Alors toi : son visage, plein cadre.
  toi(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [0, 2.3, 0.6], [0, 2.28, 0.35], [0, 2.14, 2.5], 0.02, 0.4)
    show(NADIA)
    assis(NADIA, t, { x: 0, z: 2.6, ry: Math.PI, armR: [-0.34, 0.1], armL: [-0.34, 0.1], face: { brows: 'sad', mouth: 'flat' } })
    NADIA.legs[0].rotation.x = NADIA.legs[1].rotation.x = 0
  },
  // 16 · Zéro, six mois, ou deux ans ?
  peine(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [0, 2.6, -0.2], [0, 2.7, -1.2], [0, 2.1, 2.5], 0, 0.4)
    show(NADIA, PROC, DEF)
    assis(NADIA, t, { x: 0, z: 2.6, ry: Math.PI, armR: [-0.34, 0.1], armL: [-0.34, 0.1], face: { brows: 'sad', mouth: 'flat' } })
    NADIA.legs[0].rotation.x = NADIA.legs[1].rotation.x = 0
    PROC.update(t, { x: 3.9, z: -4.0, ry: Math.PI - 0.2, armR: [-0.22, 0.12], armL: [-0.22, 0.12] })
    DEF.update(t, { x: -3.9, z: -4.0, ry: Math.PI + 0.2, armR: [-0.22, 0.12], armL: [-0.22, 0.12] })
    publicAssis(t)
  },
  // 16 · Réponds avec le chiffre.
  fin(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [0, 2.9, -1.4], [0, 4.4, -5.2], [0, 2.1, 2.5], 0, 0.3)
    show(NADIA, PROC, DEF, JUGE)
    assis(NADIA, t, { x: 0, z: 2.6, ry: Math.PI, armR: [-0.34, 0.1], armL: [-0.34, 0.1], face: { brows: 'sad', mouth: 'flat' } })
    NADIA.legs[0].rotation.x = NADIA.legs[1].rotation.x = 0
    PROC.update(t, { x: 3.9, z: -4.0, ry: Math.PI - 0.2, armR: [-0.22, 0.12], armL: [-0.22, 0.12] })
    DEF.update(t, { x: -3.9, z: -4.0, ry: Math.PI + 0.2, armR: [-0.22, 0.12], armL: [-0.22, 0.12] })
    JUGE.update(t, { x: 0, y: 1.4, z: -10.1, ry: Math.PI, armR: [-0.3, 0.12], armL: [-0.3, 0.12] })
    publicAssis(t)
  },
}

/** Les trois plans de la boîte aux lettres : l'enveloppe tombe dans la fente. */
function boiteAuxLettres(t, sh, n) {
  ambiance('tribunal')
  MAIRIE.visible = true
  LETTRE.visible = true
  const p = clamp((t - sh.t0) / (sh.t1 - sh.t0 - 0.12))
  LETTRE.position.set(5.4 + 0.9 - p * 0.95, 3.6 - p * 0.28, -3.3 + p * 0.55)
  LETTRE.rotation.set(0, 0, -0.5 + p * 0.45)
  const A = [
    { a: [6.9, 3.5, -1.5], b: [6.6, 3.45, -1.8], roll: 0.05 },
    { a: [4.2, 3.9, -1.9], b: [4.4, 3.8, -2.1], roll: -0.06 },
    { a: [5.9, 3.1, -2.4], b: [5.85, 3.2, -2.6], roll: 0.08 },
  ][n]
  push(t, sh, A.a, A.b, [5.4, 3.35, -3.9], A.roll, 1.4)
}

// ----------------------------------------------------------- les étiquettes

tag('title', 'PAS DE TICKET', { t0: SHOT.poche.t0 + 0.04, t1: SHOT.sert.t0, y: 500, from: 2.4 })
tag('stamp', 'ABSENT', { t0: W('02', 'absent') - 0.04, t1: SHOT.porte.t0, y: 1420, rot: -8, from: 2.6 })
tag('label yellow', 'JOUR 2', { t0: SHOT.porte.t0 + 0.05, t1: SHOT.deux.t0, y: 470, rot: -3 })
tag('label yellow', 'NOVEMBRE', { t0: SHOT.novembre.t0 + 0.05, t1: SHOT.cinq.t0, y: 1430, rot: 3 })
tag('title', '5', { t0: SHOT.cinq.t0 + 0.03, t1: SHOT.mars.t0, y: 470, from: 2.8 })
tag('label yellow', 'MARS', { t0: SHOT.mars.t0 + 0.05, t1: SHOT.neuf.t0, y: 1430, rot: -3 })
tag('title', '9', { t0: SHOT.neuf.t0 + 0.03, t1: SHOT.mangent.t0, y: 470, from: 2.8 })
tag('label red', '9 CASES « ABSENT »', { t0: SHOT.cases.t0 + 0.06, t1: SHOT.lettre.t0, y: 1420, rot: -2 })
tag('label dark', 'COURRIER 1', { t0: SHOT.boite1.t0 + 0.04, t1: SHOT.boite2.t0, y: 470, rot: -3 })
tag('label dark', 'COURRIER 2', { t0: SHOT.boite2.t0 + 0.04, t1: SHOT.boite3.t0, y: 470, rot: 3 })
tag('label dark', 'COURRIER 3', { t0: SHOT.boite3.t0 + 0.04, t1: SHOT.silence.t0, y: 470, rot: -2 })
tag('stamp', 'AUCUNE RÉPONSE', { t0: SHOT.silence.t0 + 0.06, t1: SHOT.continue.t0, y: 1400, rot: -6, from: 2.6 })
tag('label yellow', '1 100 REPAS', { t0: W('09', 'mille') - 0.05, t1: SHOT.controleur.t0, y: 1430, rot: 2 })
tag('stamp', 'CONTRÔLE', { t0: SHOT.ouvre.t0 + 0.04, t1: SHOT.proces.t0, y: 1420, rot: 7, from: 2.6 })
tag('label red', 'DÉTOURNEMENT DE FONDS', { t0: W('11', 'detournement') - 0.05, t1: SHOT.box.t0, y: 470, rot: -2 })
tag('label yellow', '40 SUR 42 : « ELLE A BIEN FAIT »', { t0: SHOT.mains.t0 + 0.1, t1: SHOT.toi.t0, y: 1420, rot: -2 })
tag('title', 'TU METS QUOI&nbsp;?', { t0: SHOT.toi.t0 + 0.05, t1: SHOT.peine.t0, y: 1270, from: 2.4 })
tag('choix', '<b>0</b> RIEN', { t0: W('16', 'zero') - 0.05, t1: C.duration + 1, y: 1200, rot: -2, from: 2.2 })
tag('choix', '<b>6</b> MOIS', { t0: W('16', 'six') - 0.05, t1: C.duration + 1, y: 1360, rot: 2, from: 2.2 })
tag('choix', '<b>2</b> ANS', { t0: W('16', 'deux') - 0.05, t1: C.duration + 1, y: 1520, rot: -1, from: 2.2 })
tag('label dark', 'RÉPONDS AVEC LE CHIFFRE', { t0: W('16', 'reponds') - 0.05, t1: C.duration + 1, y: 1690, rot: 0 })

// Le deuxième chiffre : zéro repas pour elle.
const zeroEl = el('cpt zero', '<span class="n">0</span><small>REPAS POUR ELLE</small>')

// ================================================================== seek

/** Les coupes qui portent un éclair blanc : un changement de lieu ou de ton. */
const FLASHS = ['registre', 'porte', 'deux', 'novembre', 'cases', 'boite1', 'silence', 'deuxans', 'controleur', 'proces', 'box', 'zero', 'parents', 'toi'].map((id) => SHOT[id].t0)

function seek(t) {
  t = clamp(t, 0, C.duration - 1e-6)
  const sh = C.shots.findLast((s) => t >= s.t0) ?? C.shots[0]
  hide()
  key.intensity = 0
  key.color.set(0xfff0dc)
  fillL.intensity = 0
  SHOTS[sh.id](t, t - sh.t0, sh)
  fillL.position.set(camera.position.x, camera.position.y + 0.4, camera.position.z)
  fillL.color.set(0xdfeeff)
  fillL.intensity = 4
  // Le compteur : il monte, puis il se fige en rouge.
  const v = montant(t)
  const fige = t > 22.2
  cpt.style.display = v > 0 ? 'block' : 'none'
  if (v > 0) {
    cpt.querySelector('.n').textContent = euros(v)
    const k = clamp(v / 3800)
    const bat = fige ? 1 + 0.03 * Math.sin(t * 7) : 1 + 0.05 * Math.max(0, 1 - ((t * 3) % 1))
    const gros = t > SHOT.vole.t0 ? lerp(1, 1.55, ease.out3(clamp((t - SHOT.vole.t0) / 0.3))) : 1
    cpt.style.borderColor = fige ? '#ff3b47' : `rgb(${Math.round(62 + k * 193)}, ${Math.round(224 - k * 150)}, ${Math.round(143 - k * 90)})`
    cpt.style.transform = `translate(-50%, 0) scale(${(bat * gros).toFixed(3)})`
  }
  // Le zéro, en vis-à-vis, à partir de « Et zéro ».
  const z0 = SHOT.zero.t0
  const zk = t >= z0 ? ease.back(2.6)(clamp((t - z0) / 0.3)) : 0
  zeroEl.style.display = zk > 0.01 ? 'block' : 'none'
  zeroEl.style.transform = `translate(-50%, 0) scale(${zk.toFixed(3)})`
  let f = 0
  for (const ft of FLASHS) if (t >= ft && t < ft + 0.07) f = Math.max(f, 0.85 * (1 - (t - ft) / 0.07) ** 2)
  flashEl.style.opacity = String(f)
  fadeEl.style.opacity = '0'
  rec.style.display = 'none'
  if (HQ) {
    const tgt = camera.position.clone().add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(5))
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
  for (const tx of [menuTex, panTex, plaqueTex]) tx.needsUpdate = true
  regN = -1
  setCoches(0)
  calMois = ''
  setMois('NOVEMBRE')
  seek(0)
})()
window.__promo = { ready, seek, duration: C.duration, fps: FPS }
