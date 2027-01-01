/**
 * ============================================================================
 *  « La nuit du gymnase » — 1080 × 1920
 * ============================================================================
 *  Format « Dans cette ville » : le narrateur pose l'affaire comme un conte,
 *  puis se révèle juré n° 7, et le spectateur devient le juré n° 8.
 *
 *  Moteur et personnages repris de promo/cantiniere-3d/ (donc de promo/frere/).
 *  Objectif 62° comme promo/compteur/ : les personnages débordent du cadre.
 *
 *  Trois décors : la rue devant l'école la nuit, le gymnase, le tribunal.
 *  Le tribunal est repris tel quel ; les deux autres sont neufs.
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

/** Ambiance : nuit de janvier, petit matin gris, ou lumière haute de prétoire. */
function ambiance(kind) {
  if (kind === 'nuit') {
    scene.background = SKY.night
    hemi.color.set(0x7e93d8)
    hemi.groundColor.set(0x1b2036)
    hemi.intensity = 0.72
    moon.color.set(0xc3d2ff)
    moon.intensity = 0.95
    moon.position.set(-22, 50, 24)
  } else if (kind === 'matin') {
    scene.background = SKY.dawn
    hemi.color.set(0xd6e6ff)
    hemi.groundColor.set(0xa8a8b8)
    hemi.intensity = 1.1
    moon.color.set(0xffe6c4)
    moon.intensity = 1.0
    moon.position.set(-18, 46, 30)
  } else if (kind === 'jour') {
    scene.background = SKY.day
    hemi.color.set(0xe6f6ff)
    hemi.groundColor.set(0xd6c6a8)
    hemi.intensity = 1.3
    moon.color.set(0xfff3dd)
    moon.intensity = 1.4
    moon.position.set(-18, 46, -34)
  } else {
    scene.background = SKY.day
    hemi.color.set(0xfdf2e2)
    hemi.groundColor.set(0xc8ab86)
    hemi.intensity = 1.2
    moon.color.set(0xfff3dd)
    moon.intensity = 1.25
    moon.position.set(26, 50, 26)
  }
}

// ======================================================= la rue, devant l'école
//
// Orientation : l'école est au nord (z négatif), le trottoir en z ~ 0, la rue
// en z positif. Le portail vert est centré en x = 0.

const RUE = new THREE.Group()
scene.add(RUE)

// Le bitume, puis le trottoir.
const bitume = canvasTex(128, 128, (g) => {
  g.fillStyle = '#2f3440'
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = '#353b48'
  for (let i = 0; i < 90; i++) g.fillRect(Math.random() * 128, Math.random() * 128, 3, 3)
})
bitume.wrapS = bitume.wrapT = THREE.RepeatWrapping
bitume.repeat.set(10, 10)
box(80, 0.4, 44, mat('#ffffff', { map: bitume }), RUE, 0, -0.2, 14)
const dalle = canvasTex(128, 128, (g) => {
  g.fillStyle = '#9aa0a8'
  g.fillRect(0, 0, 128, 128)
  g.strokeStyle = '#848a92'
  g.lineWidth = 5
  g.strokeRect(0, 0, 128, 128)
})
dalle.wrapS = dalle.wrapT = THREE.RepeatWrapping
dalle.repeat.set(16, 3)
box(80, 0.5, 7, mat('#ffffff', { map: dalle }), RUE, 0, 0.05, -1.2)

// Le mur de l'école : un long bandeau crème, et derrière, le bâtiment.
box(80, 3.4, 0.7, mat('#e3d9c6'), RUE, 0, 1.7, -4.6)
box(80, 0.3, 1.0, mat('#b9ab92'), RUE, 0, 3.5, -4.6)
box(44, 9.5, 11, mat('#efe6d4'), RUE, 0, 4.75, -11)
box(46, 0.7, 12, mat('#9d6b4a'), RUE, 0, 9.7, -11)
// Les fenêtres de l'école, éteintes la nuit, allumées le jour (FENETRES.material).
const vitreMat = mat('#2a3350')
for (let i = 0; i < 7; i++) {
  if (i === 3) continue
  box(2.6, 2.2, 0.2, vitreMat, RUE, -16 + i * 5.4, 3.3, -5.45)
  box(2.6, 2.2, 0.2, vitreMat, RUE, -16 + i * 5.4, 7.1, -5.45)
}

// Le portail vert : deux battants, le détail que le narrateur plante à la phrase 1.
const PORTAIL = new THREE.Group()
PORTAIL.position.set(0, 0, -4.6)
RUE.add(PORTAIL)
const vert = mat('#2e7d52')
for (const sgn of [-1, 1]) {
  const b = new THREE.Group()
  b.position.set(sgn * 0.08, 0, 0)
  PORTAIL.add(b)
  box(0.26, 3.3, 0.26, mat('#1f5b3b'), b, sgn * 2.3, 1.65, 0)
  const pan = new THREE.Group()
  pan.position.set(sgn * 2.3, 0, 0)
  b.add(pan)
  box(2.3, 2.9, 0.14, vert, pan, -sgn * 1.15, 1.6, 0)
  for (let i = 0; i < 5; i++) box(0.12, 2.5, 0.2, mat('#256546'), pan, -sgn * (0.3 + i * 0.42), 1.6, 0.04)
  if (sgn > 0) box(0.5, 0.14, 0.3, mat('#d8d2c4'), pan, -1.95, 1.55, 0.14) // la poignée
  PORTAIL[sgn > 0 ? 'droit' : 'gauche'] = pan
}
box(5.0, 0.3, 0.5, mat('#b9ab92'), PORTAIL, 0, 3.45, 0)
// La plaque « ÉCOLE » au-dessus du portail.
const plaqueTex = canvasTex(512, 128, (g) => {
  g.fillStyle = '#1f3d5c'
  g.fillRect(0, 0, 512, 128)
  g.fillStyle = '#f7f3e8'
  g.font = '900 68px "Figtree Variable", sans-serif'
  g.textAlign = 'center'
  g.fillText('ÉCOLE', 256, 92)
})
const plaque = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshLambertMaterial({ map: plaqueTex }))
plaque.position.set(0, 4.3, -4.2)
RUE.add(plaque)

// La caméra de surveillance, au-dessus du portail : le point de bascule du récit.
const CAM_SURV = new THREE.Group()
CAM_SURV.position.set(2.9, 4.1, -4.1)
RUE.add(CAM_SURV)
box(0.18, 0.7, 0.18, mat('#58606b'), CAM_SURV, 0, 0.35, 0)
rbox(0.5, 0.42, 0.95, 0.1, mat('#30363f'), CAM_SURV, 0, 0, 0.2)
box(0.3, 0.3, 0.1, mat('#0d1016'), CAM_SURV, 0, 0, 0.72)
const ledCam = box(0.1, 0.1, 0.08, mat('#c1402f', { emissive: '#c1402f', emissiveIntensity: 2.4 }), CAM_SURV, 0.17, 0.14, 0.7)

// Le thermomètre de rue, sur le mur : « −9 ».
const thermoCan = document.createElement('canvas')
thermoCan.width = 256
thermoCan.height = 320
const thermoCtx = thermoCan.getContext('2d')
const thermoTex = new THREE.CanvasTexture(thermoCan)
thermoTex.colorSpace = THREE.SRGBColorSpace
function setTemp(txt) {
  const g = thermoCtx
  g.fillStyle = '#f4f1e8'
  g.fillRect(0, 0, 256, 320)
  g.fillStyle = '#20242b'
  g.fillRect(14, 14, 228, 292)
  g.fillStyle = '#5ee0a0'
  g.font = '900 118px "Figtree Variable", sans-serif'
  g.textAlign = 'center'
  g.fillText(txt, 128, 180)
  g.font = '900 44px "Figtree Variable", sans-serif'
  g.fillStyle = '#9fb3c8'
  g.fillText('14 JANV.', 128, 252)
  thermoTex.needsUpdate = true
}
setTemp('-9')
const THERMO = new THREE.Group()
THERMO.position.set(-6.4, 2.5, -4.22)
RUE.add(THERMO)
box(1.5, 1.85, 0.16, mat('#30363f'), THERMO, 0, 0, 0)
const thermoPlan = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.58), new THREE.MeshLambertMaterial({ map: thermoTex }))
thermoPlan.position.z = 0.1
THERMO.add(thermoPlan)

// Un réverbère : la seule source chaude de la rue.
const LAMPADAIRE = new THREE.Group()
LAMPADAIRE.position.set(5.6, 0, 1.4)
RUE.add(LAMPADAIRE)
box(0.26, 6.2, 0.26, mat('#3d444e'), LAMPADAIRE, 0, 3.1, 0)
box(1.5, 0.22, 0.26, mat('#3d444e'), LAMPADAIRE, -0.6, 6.1, 0)
box(0.8, 0.3, 0.6, mat('#ffe7b0', { emissive: '#ffd98a', emissiveIntensity: 1.8 }), LAMPADAIRE, -1.2, 5.9, 0)
const halo = new THREE.PointLight(0xffd08a, 0, 22, 1.8)
halo.position.set(4.4, 5.6, 1.4)
RUE.add(halo)

// Les affaires de la famille, contre le mur : deux sacs et un carton.
const AFFAIRES = new THREE.Group()
AFFAIRES.position.set(-2.6, 0.3, -3.6)
RUE.add(AFFAIRES)
rbox(1.1, 0.8, 0.6, 0.12, mat('#8d3f5a'), AFFAIRES, 0, 0.4, 0)
rbox(0.9, 0.7, 0.5, 0.1, mat('#2f5fa8'), AFFAIRES, 1.2, 0.35, 0.2)
box(1.0, 0.75, 0.7, mat('#b58a52'), AFFAIRES, 2.4, 0.38, 0.05)
box(1.9, 0.12, 1.3, mat('#6d4c3a'), AFFAIRES, 1.4, 0.03, 1.1) // le carton déplié par terre

// ============================================================== le gymnase

const GYMNASE = new THREE.Group()
scene.add(GYMNASE)

// Parquet sportif, avec les lignes de terrain.
const sportTex = canvasTex(512, 512, (g) => {
  g.fillStyle = '#d9a95f'
  g.fillRect(0, 0, 512, 512)
  g.strokeStyle = 'rgba(120,70,30,0.22)'
  g.lineWidth = 3
  for (let i = 0; i < 16; i++) {
    g.beginPath()
    g.moveTo(0, i * 32)
    g.lineTo(512, i * 32)
    g.stroke()
  }
  g.strokeStyle = '#2f5fa8'
  g.lineWidth = 9
  g.strokeRect(26, 26, 460, 460)
  g.beginPath()
  g.arc(256, 256, 96, 0, Math.PI * 2)
  g.stroke()
})
box(30, 0.4, 34, mat('#ffffff', { map: sportTex }), GYMNASE, 0, -0.2, 0)
// Murs : crème jusqu'à 2 m, puis blanc, et une charpente visible.
for (const [w, d, x, z] of [[30, 0.6, 0, -17], [30, 0.6, 0, 17], [0.6, 34, -15, 0], [0.6, 34, 15, 0]]) {
  box(w, 2.2, d, mat('#c9b48d'), GYMNASE, x, 1.1, z)
  box(w, 6.6, d, mat('#efe9dc'), GYMNASE, x, 5.5, z)
}
for (let i = -3; i <= 3; i++) box(30.4, 0.45, 0.45, mat('#b08552'), GYMNASE, 0, 8.4, i * 4.4)
box(30, 0.5, 34, mat('#f5f2ea'), GYMNASE, 0, 8.9, 0)
// Deux paniers de basket, pour qu'on sache tout de suite où on est.
for (const sgn of [-1, 1]) {
  box(0.3, 3.4, 0.3, mat('#6b7280'), GYMNASE, 0, 5.4, sgn * 16.2)
  box(2.3, 1.5, 0.16, mat('#f7f4ec'), GYMNASE, 0, 4.4, sgn * 15.6)
  const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 20), mat('#c1402f'))
  anneau.rotation.x = Math.PI / 2
  anneau.position.set(0, 3.8, sgn * 15.1)
  GYMNASE.add(anneau)
}
// Un espalier, et le banc du vestiaire.
for (let i = 0; i < 9; i++) box(0.22, 0.18, 2.6, mat('#c89a5e'), GYMNASE, -14.5, 1.0 + i * 0.52, -6)
box(4.6, 0.22, 0.8, mat('#c89a5e'), GYMNASE, 13.4, 0.62, 3)
box(0.3, 0.6, 0.7, mat('#7d848d'), GYMNASE, 11.4, 0.3, 3)
box(0.3, 0.6, 0.7, mat('#7d848d'), GYMNASE, 15.4, 0.3, 3)

// Les quatre tapis de gym, alignés : c'est là qu'ils dorment.
const TAPIS = []
for (let i = 0; i < 4; i++) {
  const t = new THREE.Group()
  t.position.set(-3.3 + i * 2.2, 0, 1.2)
  GYMNASE.add(t)
  rbox(1.9, 0.26, 4.0, 0.1, mat(['#2f5fa8', '#c1402f', '#2f7d58', '#8d6ca8'][i]), t, 0, 0.13, 0)
  // La couverture, repliée en travers.
  rbox(2.0, 0.14, 1.5, 0.06, mat(['#b9c6d8', '#d8c6a8', '#c8d8c0', '#d8c0c8'][i]), t, 0, 0.33, 0.6)
  TAPIS.push(t)
}

// Les néons du gymnase : allumés la nuit, c'est ce que la caméra verra.
const NEONS = []
for (let i = -1; i <= 1; i++) {
  const n = box(10, 0.3, 0.8, mat('#fff8e0', { emissive: '#ffeec0', emissiveIntensity: 1.1 }), GYMNASE, 0, 8.4, i * 7)
  NEONS.push(n)
}
const neonL = new THREE.PointLight(0xfff0d0, 0, 44, 1.5)
neonL.position.set(0, 7.6, 0)
GYMNASE.add(neonL)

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

/** Awa : agente d'entretien. Blouse bleue, foulard ocre, badge de l'école. */
const AWA = makeBlocky({ shirt: '#3f7fb8', pants: '#2b3550', skin: '#6b4226', hair: 'bun', hairColor: '#1a1008' })
box(0.9, 0.5, 0.22, mat('#d99b3f'), AWA.neck, 0, 0.22, 0) // le foulard noué
box(0.98, 0.9, 0.1, mat('#6ba3d8'), AWA.body, 0, 1.33, 0.28) // le tablier
box(0.26, 0.2, 0.06, mat('#f7f4ee'), AWA.body, -0.3, 1.58, 0.33) // le badge
scene.add(AWA.root)
const NADIA = AWA // le reste du moteur parle encore de NADIA : on garde l'alias.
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

/** La mère et ses trois enfants : les quatre « inconnus » du chef d'accusation. */
const MERE = makeBlocky({ shirt: '#8d3f5a', pants: '#3a3340', skin: '#c88c5e', hair: 'long', hairColor: '#2b1d14' })
box(1.0, 0.9, 0.16, mat('#5c4150'), MERE.body, 0, 1.3, 0.24) // un manteau trop grand
scene.add(MERE.root)
const KIDS = []
for (let i = 0; i < 3; i++) {
  const k = makeBlocky({
    shirt: ['#c1402f', '#2f7d58', '#e0b23f'][i],
    pants: ['#2b3550', '#4a3a2a', '#2b3550'][i],
    skin: ['#c88c5e', '#a8703f', '#d8a87e'][i],
    hair: i === 1 ? 'long' : 'short',
    hairColor: ['#1a1008', '#2b1d14', '#1a1410'][i],
  })
  box(0.74, 0.26, 0.16, mat(['#e8e2d2', '#d8c0c8', '#c8d8c0'][i]), k.neck, 0, 0.18, 0) // écharpe
  scene.add(k.root)
  KIDS.push(k)
}
/** Les deux gendarmes qui l'attendent devant le portail. */
const GEND = []
for (let i = 0; i < 2; i++) {
  const g = makeBlocky({ shirt: '#1b2740', pants: '#141c2e', skin: ['#f2c49b', '#8a5636'][i], hairColor: '#1d120b', hat: true })
  box(0.34, 0.16, 0.08, mat('#d9c56a'), g.body, -0.3, 1.5, 0.29) // l'écusson
  scene.add(g.root)
  GEND.push(g)
}

const KID_SC = 0.68

/** Le public du prétoire. */
const PUBLIC = []
for (let i = 0; i < 8; i++) {
  const p = makeBlocky({
    shirt: PAL[(i * 3 + 1) % PAL.length],
    pants: ['#2b3550', '#3a3340', '#4a3a2a'][i % 3],
    skin: SKINS[(i * 2) % SKINS.length],
    hair: i % 3 === 0 ? 'long' : 'short',
    hairColor: ['#1a1008', '#2b1d14', '#6b6b74', '#e8c86a'][i % 4],
  })
  scene.add(p.root)
  PUBLIC.push(p)
}

/** Les six autres jurés. Le septième, c'est le narrateur : on est à sa place,
 *  donc on ne le modélise pas. Le huitième siège reste vide : c'est le spectateur. */
const JURES = []
for (let i = 0; i < 6; i++) {
  const j = makeBlocky({
    shirt: ['#6c7a89', '#3cb8b0', '#d65a9c', '#ef8a3c', '#4a90d9', '#58b368'][i],
    pants: '#2b3550',
    skin: SKINS[(i * 3 + 1) % SKINS.length],
    hair: i % 2 ? 'long' : 'short',
    hairColor: ['#2b1d14', '#1a1008', '#6b6b74', '#e8c86a', '#1a1410', '#4a4a52'][i],
    glasses: i === 2,
  })
  scene.add(j.root)
  JURES.push(j)
}

const CAST = [AWA, PROC, DEF, JUGE, MERE, ...KIDS, ...GEND, ...PUBLIC]

// ================================================= accessoires de l'affaire

/** Le banc des jurés, le long du mur de gauche, tourné vers le prétoire.
 *  Huit places : six jurés, la nôtre (n° 7) et une vide (n° 8). */
const JURY = new THREE.Group()
JURY.position.set(-11.4, 0, 0)
scene.add(JURY)
const JZ = (i) => -3.2 + i * 1.25
box(1.3, 1.0, 11.0, mat('#8d5526'), JURY, 0.95, 0.5, 1.2) // le long pupitre
box(1.6, 0.14, 11.3, mat('#6f411c'), JURY, 0.95, 1.07, 1.2)
box(0.4, 1.9, 11.3, mat('#a9682f'), JURY, -1.1, 0.95, 1.2) // le dossier commun
for (let i = 0; i < 8; i++) {
  rbox(0.9, 0.16, 0.9, 0.05, mat('#bd7c3d'), JURY, -0.45, 0.78, JZ(i)) // l'assise
  box(0.12, 0.78, 0.12, mat('#6f411c'), JURY, -0.45, 0.39, JZ(i))
}
/** Le huitième siège : on le marque d'un carton numéroté, c'est la place du spectateur. */
const CARTON8 = new THREE.Group()
CARTON8.position.set(-11.85, 1.14, JZ(7))
scene.add(CARTON8)
const num8Tex = canvasTex(256, 160, (g) => {
  g.fillStyle = '#f7f3e8'
  g.fillRect(0, 0, 256, 160)
  g.strokeStyle = '#1b2740'
  g.lineWidth = 10
  g.strokeRect(10, 10, 236, 140)
  g.fillStyle = '#1b2740'
  g.font = '900 96px "Figtree Variable", sans-serif'
  g.textAlign = 'center'
  g.fillText('8', 128, 118)
})
const num8 = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.29), new THREE.MeshLambertMaterial({ map: num8Tex }))
num8.rotation.y = Math.PI / 2
num8.rotation.x = -0.5
CARTON8.add(num8)

/** Le trousseau de clés : l'objet du premier plan, et de la phrase 3. */
const TROUSSEAU = new THREE.Group()
scene.add(TROUSSEAU)
box(0.1, 0.16, 0.03, mat('#b9a24a'), TROUSSEAU, 0, 0.08, 0)
const anneauCle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 7, 18), mat('#c8b45a'))
TROUSSEAU.add(anneauCle)
for (let i = 0; i < 4; i++) {
  const c = new THREE.Group()
  c.position.set(0, -0.1, 0)
  c.rotation.z = -0.5 + i * 0.33
  TROUSSEAU.add(c)
  box(0.045, 0.3, 0.012, mat(['#c8b45a', '#9aa0a8', '#c8b45a', '#8d7a3a'][i]), c, 0, -0.15, 0)
  box(0.11, 0.09, 0.012, mat(['#c8b45a', '#9aa0a8', '#c8b45a', '#8d7a3a'][i]), c, 0.03, -0.3, 0)
}
box(0.07, 0.11, 0.03, mat('#2f5fa8'), TROUSSEAU, 0.14, -0.08, 0) // un badge en plastique

/** Le balai-serpillière : ce qu'elle a dans les mains quand elle sort. */
const BALAI = new THREE.Group()
scene.add(BALAI)
box(0.07, 1.6, 0.07, mat('#c89a5e'), BALAI, 0, 0.8, 0)
box(0.72, 0.12, 0.26, mat('#3d444e'), BALAI, 0, 0.06, 0)
box(0.78, 0.1, 0.34, mat('#d8d2c4'), BALAI, 0, -0.02, 0)

/** L'écran de la vidéosurveillance : noir et blanc, grain, horodatage. */
const ECRAN = new THREE.Group()
ECRAN.position.set(0, 2, 60)
scene.add(ECRAN)
box(26, 18, 0.6, mat('#07080d'), ECRAN, 0, 0, -1.2) // un fond noir, loin de tout
const survTex = canvasTex(640, 480, (g) => {
  g.fillStyle = '#20242a'
  g.fillRect(0, 0, 640, 480)
  g.fillStyle = '#2d3238'
  g.fillRect(0, 300, 640, 180) // le trottoir
  g.fillStyle = '#3a4047'
  g.fillRect(0, 150, 640, 150) // le mur
  g.fillStyle = '#4a5157'
  g.fillRect(230, 170, 190, 190) // le portail, ouvert
  g.fillStyle = '#15181c'
  g.fillRect(250, 180, 150, 180)
  // Quatre silhouettes qui entrent, de dos.
  const sil = [[262, 1], [300, 0.68], [330, 0.62], [360, 0.56]]
  for (const [x, s] of sil) {
    g.fillStyle = '#0d0f12'
    g.fillRect(x, 358 - 150 * s, 26 * s + 12, 150 * s)
    g.beginPath()
    g.arc(x + (26 * s + 12) / 2, 358 - 150 * s - 11 * s, 13 * s, 0, Math.PI * 2)
    g.fill()
  }
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = `rgba(255,255,255,${(Math.random() * 0.1).toFixed(3)})`
    g.fillRect(Math.random() * 640, Math.random() * 480, 2, 2)
  }
  for (let y = 0; y < 480; y += 4) {
    g.fillStyle = 'rgba(0,0,0,0.16)'
    g.fillRect(0, y, 640, 2)
  }
  g.fillStyle = '#e8ecef'
  g.font = '900 30px "Figtree Variable", sans-serif'
  g.fillText('CAM 02', 22, 46)
  g.textAlign = 'right'
  g.fillText('03:41:12', 618, 46)
  g.textAlign = 'left'
  g.fillText('24 JANV.', 22, 458)
})
const survPlan = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.6), new THREE.MeshBasicMaterial({ map: survTex }))
ECRAN.add(survPlan)
box(5.3, 4.1, 0.25, mat('#15181c'), ECRAN, 0, 0, -0.16)

/** L'urne et le bulletin plié : la sortie de la vidéo. */
const URNE = new THREE.Group()
URNE.position.set(0, 0, -6.4)
scene.add(URNE)
box(1.5, 0.95, 1.5, mat('#8d5526'), URNE, 0, 0.47, 0) // le guéridon
box(1.7, 0.12, 1.7, mat('#6f411c'), URNE, 0, 1.0, 0)
rbox(0.86, 0.72, 0.86, 0.05, mat('#23232a'), URNE, 0, 1.42, 0)
box(0.9, 0.08, 0.9, mat('#3a3f47'), URNE, 0, 1.8, 0)
box(0.42, 0.05, 0.1, mat('#07080d'), URNE, 0, 1.83, 0) // la fente
box(0.3, 0.2, 0.02, mat('#f7f3e8'), URNE, 0, 1.45, 0.44) // l'étiquette
const BULLETIN = new THREE.Group()
scene.add(BULLETIN)
box(0.3, 0.02, 0.22, mat('#f7f4ee'), BULLETIN, 0, 0, 0)
box(0.3, 0.02, 0.11, mat('#ebe6dc'), BULLETIN, 0, 0.021, -0.055)

// =============================================================== les plans

const hide = () => {
  for (const c of CAST) {
    c.root.visible = false
    c.root.rotation.x = 0
  }
  for (const j of JURES) j.root.visible = false
  RUE.visible = false
  GYMNASE.visible = false
  TRIBUNAL.visible = false
  ECRAN.visible = false
  JURY.visible = false
  CARTON8.visible = false
  TROUSSEAU.visible = false
  BALAI.visible = false
  URNE.visible = false
  BULLETIN.visible = false
  PHONE.visible = false
  STYLO.visible = false
  for (const tp of TAPIS) tp.visible = true
  halo.intensity = 0
  neonL.intensity = 0
  ouvrePortail(0)
}
const show = (...cs) => cs.forEach((c) => (c.root.visible = true))
/** Pose assise : on casse les cuisses vers l'avant après update(). */
const assis = (c, t, st) => {
  c.update(t, st)
  c.legs[0].rotation.x = -1.5
  c.legs[1].rotation.x = -1.5
}
/** Pose couchée : on bascule la figure entière vers l'arrière, sur le tapis. */
const couche = (c, t, st) => {
  c.update(t, st)
  c.root.rotation.x = -Math.PI / 2
  c.legs[0].rotation.x = 0.35
  c.legs[1].rotation.x = 0.2
}
/** Le portail : k de 0 (fermé) à 1 (grand ouvert vers la cour). */
function ouvrePortail(k) {
  PORTAIL.gauche.rotation.y = k * 1.5
  PORTAIL.droit.rotation.y = -k * 1.5
}
/** La rue, la nuit : le réverbère est la seule source chaude. */
function nuitRue() {
  ambiance('nuit')
  RUE.visible = true
  halo.intensity = 10
}
/** Le gymnase, néons allumés. */
function nuitGym() {
  ambiance('nuit')
  GYMNASE.visible = true
  neonL.intensity = 16
}
/** La mère et ses trois enfants, assis contre le portail, serrés. */
function familleDehors(t, { froid = 1 } = {}) {
  const tr = Math.sin(t * 6.5) * 0.02 * froid
  show(MERE, ...KIDS)
  assis(MERE, t, { x: -1.9, y: -0.45, z: -4.0, ry: 0.42 + tr, armR: [-1.25, 0.5], armL: [-1.25, -0.5], headPitch: 0.2, face: { eyes: 'half', brows: 'worried', mouth: 'flat' } })
  const px = [-0.75, 0.25, 1.1]
  KIDS.forEach((k, i) => {
    assis(k, t, {
      x: px[i],
      y: -0.26,
      z: -3.95 + (i % 2) * 0.16,
      ry: 0.3 - i * 0.22 + tr * (1 + i),
      scale: KID_SC,
      armR: [-1.3, 0.42],
      armL: [-1.3, -0.42],
      headPitch: 0.26 - i * 0.08,
      headYaw: Math.sin(t * 0.6 + i) * 0.12,
      face: { eyes: i === 2 ? 'wide' : 'half', brows: 'sad', mouth: 'flat' },
      blinkSeed: i * 1.3,
    })
  })
}
/** Les quatre endormis, sur les tapis du gymnase. */
function familleDort(t) {
  show(MERE, ...KIDS)
  const sz = [0, 1, 2, 3].map((i) => 2.9 + Math.sin(i * 2.3) * 0.12)
  couche(MERE, t, { x: -3.3, y: 0.42, z: sz[0], ry: 0.04, face: { eyes: 'shut', mouth: 'flat' } })
  KIDS.forEach((k, i) => {
    couche(k, t, { x: -1.1 + i * 2.2, y: 0.4, z: sz[i + 1] - 0.5, ry: -0.06 + i * 0.05, scale: KID_SC, face: { eyes: 'shut', mouth: 'flat' } })
  })
}
/** Le public du prétoire, sur les bancs. */
function publicAssis(t) {
  PUBLIC.forEach((p, i) => {
    p.root.visible = true
    assis(p, t, { x: (i < 4 ? -1 : 1) * 5.6 + (((i * 2.7) % 3) - 1) * 2.7, y: 0.42, z: 10 + (i % 3) * 2.6, ry: Math.PI + Math.sin(i) * 0.1, armR: [-0.3, 0.1], armL: [-0.3, 0.1], headYaw: Math.sin(t * 0.5 + i) * 0.1, face: { brows: i % 2 ? 'worried' : 'neutral' }, blinkSeed: i * 0.7 })
  })
}
/** Les six jurés, sur le banc, tournés vers le prétoire. */
function juresAssis(t, { regarde = 0 } = {}) {
  JURY.visible = true
  CARTON8.visible = true
  JURES.forEach((j, i) => {
    j.root.visible = true
    assis(j, t, { x: -11.85, y: 0.42, z: JZ(i), ry: Math.PI / 2, armR: [-0.36, 0.1], armL: [-0.36, 0.1], headYaw: Math.sin(t * 0.45 + i) * 0.1 + regarde, headPitch: 0.06, face: { brows: i % 2 ? 'focus' : 'neutral' }, blinkSeed: i * 0.9 })
  })
}
/** Awa dans le box, assise, droite. */
function awaBox(t, face = { brows: 'sad', mouth: 'flat' }) {
  show(AWA)
  assis(AWA, t, { x: 0, y: 0, z: 2.6, ry: Math.PI, armR: [-0.3, 0.1], armL: [-0.3, 0.1], headPitch: 0.08, face })
  AWA.legs[0].rotation.x = 0
  AWA.legs[1].rotation.x = 0
}
/** Pose standard d'une plaidoirie : un geste de la main sur les mots forts. */
const plaide = (c, t, { x, z, cam, vers = [0, -9.5], tour = 0.5, gest = 0, face = {} }) => {
  const ry = mixAng(towards(x, z, vers[0], vers[1]), towards(x, z, cam[0], cam[2]), tour)
  const g = Math.sin(t * 2.6) * 0.5 + 0.5
  c.root.visible = true
  c.update(t, {
    x,
    z,
    ry,
    armR: [-0.42 - gest * (0.38 + g * 0.34), 0.13 + gest * 0.05],
    armL: [-0.24, 0.16],
    headYaw: Math.sin(t * 0.8) * 0.1 + Math.sin(t * 1.15) * 0.05,
    headPitch: -0.04 + Math.sin(t * 1.7) * 0.03,
    face,
  })
}
/** Travelling : du point a au point b sur la durée du plan, avec tremblement. */
function push(t, sh, a, b, tg, roll = 0, amp = 0.9) {
  const k = ease.io3(clamp((t - sh.t0) / Math.max(0.2, sh.t1 - sh.t0)))
  const [hx, hy] = hand(t, amp)
  lookCam(lerp(a[0], b[0], k) + hx, lerp(a[1], b[1], k) + hy, lerp(a[2], b[2], k), tg[0], tg[1], tg[2], roll)
  key.position.set(camera.position.x, camera.position.y + 1.4, camera.position.z)
  key.intensity = 7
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
/** Les positions de caméra du débat. Les valeurs viennent de « cantiniere-3d »,
 *  tournée en 42 mm : ici l'objectif est à 62, donc on rapproche tout de 0,63. */
const K62 = 0.63
const serre = (o) => {
  const p = (v) => [o.t[0] + (v[0] - o.t[0]) * K62, o.t[1] + (v[1] - o.t[1]) * K62, o.t[2] + (v[2] - o.t[2]) * K62]
  return { ...o, a: p(o.a), b: p(o.b) }
}
const CAMS = Object.fromEntries(
  Object.entries({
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
  }).map(([k, v]) => [k, serre(v)]),
)
/** Un plan d'audience : le plaidant, l'autre avocat de dos, le juge, Awa, les jurés. */
function audience(t, u, shotId, camId, gest, face) {
  ambiance('tribunal')
  TRIBUNAL.visible = true
  const P = CAMS[camId]
  const proc = camId[0] === 'p'
  const sh = SHOT[shotId]
  plaidCam(t, u, P, sh.t1 - sh.t0)
  plaide(proc ? PROC : DEF, t, { ...(proc ? PROC_P : DEF_P), cam: P.b, gest, face })
  const autre = proc ? DEF : PROC
  const ap = proc ? DEF_P : PROC_P
  autre.root.visible = true
  autre.update(t, { x: ap.x, z: ap.z, ry: Math.PI + Math.sin(t * 0.5) * 0.08, armR: [-0.2, 0.14], armL: [-0.2, 0.14], headYaw: Math.sin(t * 0.6) * 0.14 })
  JUGE.root.visible = true
  JUGE.update(t, { x: 0, y: 1.4, z: -10.1, ry: 0, armR: [-1.35, 0.3], armL: [-1.35, -0.3], headPitch: 0.12, headYaw: proc ? 0.3 : -0.3, face: { brows: 'focus' } })
  awaBox(t)
  publicAssis(t)
  juresAssis(t)
}

/** Un téléphone et un stylo : les deux petits objets du débat et de la sortie. */
const PHONE = new THREE.Group()
scene.add(PHONE)
rbox(0.16, 0.3, 0.05, 0.02, mat('#1b2026'), PHONE, 0, 0, 0)
box(0.13, 0.24, 0.01, mat('#8fd8ff', { emissive: '#8fd8ff', emissiveIntensity: 1.6 }), PHONE, 0, 0, 0.03)
const STYLO = new THREE.Group()
scene.add(STYLO)
box(0.03, 0.03, 0.26, mat('#1d2a66'), STYLO, 0, 0, 0)
box(0.02, 0.02, 0.06, mat('#d8d2c4'), STYLO, 0, 0, 0.15)

const SHOTS = {
  // 01 · Le trousseau, en macro : l'objet de l'affaire.
  cles(t, u, sh) {
    nuitRue()
    TROUSSEAU.visible = true
    TROUSSEAU.position.set(1.2, 1.95, -3.9)
    TROUSSEAU.rotation.z = Math.sin(t * 1.6) * 0.12
    push(t, sh, [1.28, 2.1, -3.05], [1.24, 2.03, -3.18], [1.2, 1.93, -3.9], 0.05, 1.5)
  },
  // 01 · Le portail vert, de près : « il y a une école ».
  facade(t, u, sh) {
    nuitRue()
    push(t, sh, [0.75, 2.9, -1.5], [0.6, 2.8, -1.9], [0, 2.1, -4.5], -0.04, 1.3)
  },
  // 01 · Le visage d'Awa : troisième plan, le plus près.
  awa(t, u, sh) {
    nuitRue()
    push(t, sh, [1.62, 2.3, -1.08], [1.56, 2.26, -1.2], [1.4, 2.1, -2.6], 0.03, 1.4)
    show(AWA)
    AWA.update(t, { x: 1.4, z: -2.6, ry: 2.95, armR: [-0.3, 0.12], armL: [-0.3, 0.12], headYaw: Math.sin(t * 0.7) * 0.1, face: { eyes: 'half', brows: 'neutral', mouth: 'flat' } })
  },
  // 01 · Elle nettoie le soir : le plan large qui révèle le décor, à plat.
  balai(t, u, sh) {
    nuitRue()
    push(t, sh, [3.5, 2.1, -0.5], [3.3, 2.0, -0.75], [1.3, 1.45, -2.9], 0, 0.8)
    show(AWA)
    const b = Math.sin(t * 2.1)
    AWA.update(t, { x: 1.3, z: -2.9, ry: 2.6, armR: [-1.0 - b * 0.2, 0.3], armL: [-0.75, 0.22], headPitch: 0.3, face: { eyes: 'half', mouth: 'flat' } })
    BALAI.visible = true
    BALAI.position.set(1.3 + 0.55 + b * 0.18, 0.1, -2.35)
    BALAI.rotation.set(0, 0, -0.28)
  },
  // 02 · Le thermomètre : « moins neuf ».
  thermo(t, u, sh) {
    nuitRue()
    push(t, sh, [-6.25, 2.6, -2.3], [-6.3, 2.56, -2.42], [-6.4, 2.5, -4.15], 0.03, 1.3)
  },
  // 02 · La rue, la nuit : le seul plan large de l'ouverture.
  rue(t, u, sh) {
    nuitRue()
    push(t, sh, [0.6, 3.8, 10.5], [0.2, 3.6, 9.4], [0, 2.8, -4.6], 0, 0.5)
    familleDehors(t)
  },
  // 02 · La mère et ses trois enfants, contre le portail.
  famille(t, u, sh) {
    nuitRue()
    push(t, sh, [1.3, 3.1, 3.0], [1.1, 3.0, 2.5], [-0.6, 1.15, -4.0], -0.03, 0.9)
    familleDehors(t)
  },
  // 02 · Le plus petit, gros plan.
  petit(t, u, sh) {
    nuitRue()
    push(t, sh, [1.75, 1.55, -2.35], [1.68, 1.5, -2.5], [1.1, 1.2, -3.9], 0.06, 1.3)
    familleDehors(t)
  },
  // 02 · Les sacs et le carton déplié : trois jours dehors.
  dehors(t, u, sh) {
    nuitRue()
    push(t, sh, [-0.9, 1.7, -0.7], [-1.05, 1.6, -0.95], [-1.4, 0.45, -2.9], 0.06, 1.2)
    familleDehors(t)
  },
  // 03 · La main et les clés devant la serrure.
  trousseau(t, u, sh) {
    nuitRue()
    TROUSSEAU.visible = true
    TROUSSEAU.position.set(0.5, 1.72, -4.25)
    TROUSSEAU.rotation.z = 0.2 + Math.sin(t * 7) * 0.08
    push(t, sh, [0.75, 2.0, -3.25], [0.68, 1.92, -3.4], [0.46, 1.62, -4.4], -0.05, 1.5)
    show(AWA)
    AWA.update(t, { x: 1.55, z: -3.5, ry: 3.6, armR: [-1.5, 0.52], armL: [-0.4, 0.14], headPitch: 0.1, face: { eyes: 'half', brows: 'focus', mouth: 'flat' } })
  },
  // 03 · Le portail qui s'ouvre.
  portail(t, u, sh) {
    nuitRue()
    ouvrePortail(ease.io3(clamp((t - sh.t0) / 1.1)))
    push(t, sh, [0.35, 2.6, 1.8], [0.2, 2.5, 1.2], [0, 1.9, -4.6], 0.02, 0.9)
    show(AWA)
    AWA.update(t, { x: 1.9, z: -3.9, ry: 3.3, armR: [-0.9, 0.3], armL: [-0.3, 0.14], face: { eyes: 'half', mouth: 'flat' } })
  },
  // 03 · Le gymnase : le décor entier, découvert d'un coup.
  gymnase(t, u, sh) {
    nuitGym()
    push(t, sh, [0.5, 3.6, 13.5], [0.2, 3.4, 12.3], [0, 2.2, -1.0], 0, 0.6)
    show(MERE, ...KIDS)
    MERE.update(t, { x: -1.0, z: 5.4, ry: Math.PI + 0.1, armR: [-0.4, 0.2], armL: [-0.4, 0.2], headYaw: 0.2 })
    KIDS.forEach((k, i) => k.update(t, { x: -2.2 + i * 1.1, z: 6.2, ry: Math.PI - 0.1, scale: KID_SC, armR: [-0.3, 0.16], armL: [-0.3, 0.16], headYaw: Math.sin(t + i) * 0.2, face: { eyes: 'wide' }, blinkSeed: i }))
  },
  // 04 · Les quatre endormis, sur les tapis.
  dormir(t, u, sh) {
    nuitGym()
    neonL.intensity = 5
    push(t, sh, [6.9, 3.4, 8.8], [6.3, 3.2, 8.2], [0, 0.95, 1.6], -0.02, 0.6)
    familleDort(t)
  },
  // 04 · Six heures : ils ressortent, il fait encore nuit.
  sortir(t, u, sh) {
    nuitRue()
    ouvrePortail(1)
    push(t, sh, [2.6, 2.2, 1.4], [2.3, 2.1, 0.9], [0.2, 1.5, -4.0], 0.03, 1.1)
    show(AWA, MERE, ...KIDS)
    const p = clamp((t - sh.t0) / Math.max(0.4, sh.t1 - sh.t0))
    AWA.update(t, { x: 1.7, z: -4.0, ry: 3.4, armR: [-0.6, 0.2], armL: [-0.3, 0.14], face: { eyes: 'half', mouth: 'flat' } })
    MERE.update(t, { x: -0.5, z: lerp(-4.4, -2.4, p), ry: Math.PI * 0.08, walk: t * 7, stride: 0.8, armR: [-0.4, 0.3], armL: [-0.4, -0.3], headPitch: 0.14, face: { eyes: 'half', mouth: 'flat' } })
    KIDS.forEach((k, i) => k.update(t, { x: -1.3 + i * 0.85, z: lerp(-4.9, -2.9, p) + i * 0.2, ry: 0.1, scale: KID_SC, walk: t * 9 + i, stride: 0.9, headPitch: 0.1, face: { eyes: 'half', mouth: 'flat' }, blinkSeed: i }))
  },
  // 04 · Huit heures : les élèves arrivent, en pleine lumière.
  eleves(t, u, sh) {
    ambiance('jour')
    RUE.visible = true
    ouvrePortail(1)
    push(t, sh, [3.8, 2.5, 3.4], [3.4, 2.4, 2.9], [0, 1.6, -3.6], -0.03, 1.0)
    PUBLIC.slice(0, 6).forEach((p, i) => {
      p.root.visible = true
      p.update(t, { x: -2.6 + i * 1.05, z: -1.4 - (i % 3) * 1.2, ry: Math.PI * 0.03 + Math.sin(i) * 0.2, scale: KID_SC, walk: t * 8.5 + i * 1.7, stride: 1.0, headYaw: Math.sin(t * 0.8 + i) * 0.2, face: { eyes: 'happy', mouth: 'smile' }, blinkSeed: i })
    })
  },
  // 04 · « Personne n'a rien vu » : le gymnase, vide, rangé.
  vu(t, u, sh) {
    nuitGym()
    neonL.intensity = 10
    push(t, sh, [0.2, 1.5, 11.6], [0.1, 1.45, 10.7], [0, 1.2, 0], 0, 0.5)
  },
  // 05 · Elle recommence : le portail, un autre soir.
  encore(t, u, sh) {
    nuitRue()
    ouvrePortail(ease.io3(clamp((t - sh.t0) / 1.4)) * 0.85)
    push(t, sh, [-1.9, 2.3, 0.6], [-1.7, 2.25, 0.2], [0.2, 1.7, -4.4], 0.04, 1.0)
    show(AWA)
    AWA.update(t, { x: 1.7, z: -3.8, ry: 3.4, armR: [-1.1, 0.4], armL: [-0.3, 0.14], face: { eyes: 'half', brows: 'focus', mouth: 'flat' } })
  },
  // 05 · Onze nuits : vu d'en haut, les quatre tapis occupés.
  onzenuits(t, u, sh) {
    nuitGym()
    neonL.intensity = 5
    push(t, sh, [0.5, 7.6, 7.4], [0.3, 7.2, 6.8], [0, 0.6, 1.0], -0.03, 0.7)
    familleDort(t)
  },
  // 06 · La caméra au-dessus du portail : le point de bascule.
  camera(t, u, sh) {
    nuitRue()
    ledCam.material.emissiveIntensity = 2.0 + Math.abs(Math.sin(t * 3.2)) * 2.4
    push(t, sh, [2.45, 4.6, -1.95], [2.55, 4.5, -2.1], [2.9, 4.1, -3.5], 0.07, 1.4)
  },
  // 06 · L'image de la caméra : noir et blanc, 03:41.
  ecran(t, u, sh) {
    ambiance('tribunal')
    scene.background = SKY.black
    hemi.intensity = 0.3
    moon.intensity = 0.2
    ECRAN.visible = true
    push(t, sh, [0.15, 2.1, 67.2], [0, 2.05, 66.6], [0, 2, 60], 0.02, 0.8)
  },
  // 06 · Deux gendarmes devant l'école.
  gendarmes(t, u, sh) {
    ambiance('jour')
    RUE.visible = true
    push(t, sh, [3.4, 2.4, 1.6], [3.1, 2.3, 1.1], [0.6, 1.7, -3.7], -0.04, 1.0)
    GEND.forEach((g, i) => {
      g.root.visible = true
      g.update(t, { x: -0.5 + i * 1.9, z: -3.3 + i * 0.3, ry: 0.2 - i * 0.5, armR: [-0.22, 0.14], armL: [-0.22, 0.14], headYaw: Math.sin(t * 0.5 + i) * 0.12, face: { brows: 'focus', mouth: 'flat' } })
    })
  },
  // 07 · Le prétoire.
  salle(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [0.4, 3.8, 4.2], [0.2, 3.6, 3.2], [0, 2.6, -7.4], 0, 0.5)
    awaBox(t)
    show(PROC, DEF, JUGE)
    PROC.update(t, { x: PROC_P.x, z: PROC_P.z, ry: Math.PI, armR: [-0.2, 0.14], armL: [-0.2, 0.14] })
    DEF.update(t, { x: DEF_P.x, z: DEF_P.z, ry: Math.PI, armR: [-0.2, 0.14], armL: [-0.2, 0.14] })
    JUGE.update(t, { x: 0, y: 1.4, z: -10.1, ry: 0, armR: [-1.35, 0.3], armL: [-1.35, -0.3], headPitch: 0.12 })
    publicAssis(t)
    juresAssis(t)
  },
  // 07 · Awa dans le box.
  box(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [1.7, 2.5, 5.4], [1.5, 2.45, 5.1], [0.1, 2.05, 2.6], 0.03, 1.0)
    awaBox(t, { eyes: 'half', brows: 'sad', mouth: 'flat' })
    publicAssis(t)
  },
  // 07 · Le chef d'accusation : ses mains sur la barre.
  chef(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [1.0, 1.85, 4.0], [0.9, 1.8, 3.8], [0, 1.3, 1.6], -0.05, 1.2)
    awaBox(t, { eyes: 'half', brows: 'sad', mouth: 'flat' })
  },
  // 07 · Deux ans : la balance, en contre-plongée.
  prison(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [0.3, 2.3, -5.0], [0.2, 2.4, -5.4], [0, 3.3, -9.1], -0.03, 1.1)
    show(JUGE)
    JUGE.update(t, { x: 0, y: 1.4, z: -10.1, ry: 0, armR: [-1.35, 0.3], armL: [-1.35, -0.3], headPitch: 0.16, face: { brows: 'focus', mouth: 'flat' } })
  },
  // 08 · « Je suis juré numéro sept » : le banc, découvert.
  jure(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [-5.6, 3.2, 7.4], [-6.2, 3.1, 6.8], [-11.2, 1.9, 2.0], -0.04, 0.9)
    juresAssis(t)
    awaBox(t)
    publicAssis(t)
  },
  // 09 à 17 · Le débat.
  q1: (t, u) => audience(t, u, 'q1', 'p1', 1, { brows: 'focus', mouth: 'open' }),
  r1(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [0.9, 2.35, 4.5], [0.85, 2.3, 4.35], [0.05, 2.1, 2.6], 0.04, 1.2)
    awaBox(t, { eyes: 'wide', brows: 'sad', mouth: 'open' })
  },
  q2: (t, u) => audience(t, u, 'q2', 'p2', 1, { brows: 'angry', mouth: 'open' }),
  q2b: (t, u) => audience(t, u, 'q2b', 'p3', 1, { brows: 'angry', mouth: 'open' }),
  d1: (t, u) => audience(t, u, 'd1', 'd1', 1, { brows: 'focus', mouth: 'open' }),
  // 12 · Le 115 : elle appelle, dehors, la nuit.
  d1a(t, u, sh) {
    nuitRue()
    push(t, sh, [2.0, 2.4, -0.95], [1.9, 2.35, -1.1], [1.4, 2.1, -2.4], 0.05, 1.4)
    show(AWA)
    AWA.update(t, { x: 1.4, z: -2.4, ry: 2.9, armR: [-2.05, 0.3], armL: [-0.3, 0.12], headPitch: -0.04, face: { eyes: 'half', brows: 'worried', mouth: 'open' } })
    PHONE.visible = true
    PHONE.position.set(1.05, 2.22, -2.26)
    PHONE.rotation.set(0, 0.5, 0.25)
  },
  d1b: (t, u) => audience(t, u, 'd1b', 'd2', 1, { brows: 'focus', mouth: 'open' }),
  q3: (t, u) => audience(t, u, 'q3', 'p4', 1, { brows: 'angry', mouth: 'open' }),
  d2: (t, u) => audience(t, u, 'd2', 'd3', 1, { brows: 'worried', mouth: 'open' }),
  // 14 · Le petit avait deux ans : retour sur son visage.
  d2b(t, u, sh) {
    nuitRue()
    push(t, sh, [1.6, 1.52, -2.5], [1.55, 1.5, -2.62], [1.1, 1.2, -3.9], -0.06, 1.3)
    familleDehors(t)
  },
  q4: (t, u) => audience(t, u, 'q4', 'p5', 1, { brows: 'angry', mouth: 'open' }),
  q4b: (t, u) => audience(t, u, 'q4b', 'p2', 1, { brows: 'focus', mouth: 'open' }),
  r2: (t, u) => audience(t, u, 'r2', 'd4', 0, { brows: 'sad', mouth: 'flat' }),
  q5: (t, u) => audience(t, u, 'q5', 'p1', 1, { brows: 'angry', mouth: 'open' }),
  // 17 · Trois cents enfants : la cour, à huit heures.
  vide(t, u, sh) {
    ambiance('jour')
    RUE.visible = true
    ouvrePortail(1)
    push(t, sh, [0.2, 2.9, 5.6], [0.1, 2.8, 5.0], [0, 1.5, -3.4], 0.02, 0.8)
    PUBLIC.forEach((p, i) => {
      p.root.visible = true
      p.update(t, { x: -3.2 + i * 0.92, z: -1.0 - (i % 4) * 1.1, ry: Math.PI * 0.02 + Math.sin(i * 1.7) * 0.3, scale: KID_SC, walk: t * 8 + i * 2.1, stride: 0.95, headYaw: Math.sin(t * 0.9 + i) * 0.25, face: { eyes: 'happy', mouth: 'smile' }, blinkSeed: i })
    })
  },
  // 18 · Le juré : son bulletin, son stylo, vus de sa place.
  avis(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    JURY.visible = true
    BULLETIN.visible = true
    STYLO.visible = true
    BULLETIN.position.set(-10.55, 1.15, 4.3)
    const w = Math.sin(t * 2.3)
    STYLO.position.set(-10.4 + w * 0.1, 1.22, 4.18)
    STYLO.rotation.set(-0.7, 0.3 + w * 0.12, 0)
    push(t, sh, [-11.55, 2.55, 4.35], [-11.45, 2.4, 4.33], [-10.55, 1.18, 4.3], 0.04, 1.3)
  },
  // 19 · L'urne : le bulletin tombe dedans.
  urne(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    URNE.visible = true
    BULLETIN.visible = true
    const k = ease.io3(clamp((t - sh.t0) / 1.0))
    BULLETIN.position.set(0, lerp(2.5, 1.78, k), -6.4)
    BULLETIN.rotation.set(0, 0.2, 1.4)
    push(t, sh, [1.3, 2.3, -4.6], [1.15, 2.2, -4.8], [0, 1.55, -6.4], -0.04, 1.1)
  },
  // 19 · « Je peux plus le reprendre » : la fente, de tout près.
  secret(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    URNE.visible = true
    push(t, sh, [0.35, 2.35, -5.55], [0.3, 2.3, -5.62], [0, 1.84, -6.4], 0.06, 1.5)
  },
  // 20 · La place vide à côté de lui : la huitième.
  toi(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [-9.9, 2.0, 6.3], [-10.05, 1.95, 6.2], [-11.9, 1.15, 5.55], 0.05, 1.2)
    juresAssis(t)
  },
  // 20 · Coupable, ou non coupable ?
  question(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    push(t, sh, [0, 2.4, 6.4], [0, 2.35, 6.0], [0, 2.05, 2.6], 0, 0.6)
    awaBox(t, { eyes: 'half', brows: 'sad', mouth: 'flat' })
    publicAssis(t)
    juresAssis(t)
  },
}

// ============================================================= les étiquettes

// L'ouverture : trois titres courts, un par coupe, jamais une pastille tenue 5 s.
tag('title', 'ELLE A LES CLÉS', { t0: 0.12, t1: SHOT.awa.t0, y: 1300, from: 2.2 })
tag('title', "DE L'ÉCOLE", { t0: SHOT.awa.t0 + 0.04, t1: SHOT.thermo.t0, y: 1300, from: 2.2 })
tag('title', 'IL FAIT MOINS NEUF', { t0: SHOT.thermo.t0 + 0.04, t1: SHOT.famille.t0, y: 1300, from: 2.2 })

tag('label dark', '3 JOURS DEHORS', { t0: SHOT.dehors.t0 + 0.06, t1: SHOT.trousseau.t0, y: 1420, rot: -2 })
tag('stamp', '6 H 00', { t0: SHOT.sortir.t0 + 0.05, t1: SHOT.eleves.t0, y: 420, rot: -5, from: 2.4 })
tag('stamp', '8 H 00', { t0: SHOT.eleves.t0 + 0.05, t1: SHOT.vu.t0, y: 420, rot: 4, from: 2.4 })
tag('label yellow', 'ONZE NUITS', { t0: SHOT.onzenuits.t0 + 0.05, t1: SHOT.camera.t0, y: 1400, rot: 2, from: 2.2 })
tag('label red', "FAIT ENTRER 4 INCONNUS DANS UNE ÉCOLE", { t0: W('07', 'inconnus') - 0.05, t1: SHOT.prison.t0, y: 450, rot: -2 })
tag('label red', '2 ANS DE PRISON', { t0: W('07', 'ans') - 0.05, t1: SHOT.jure.t0, y: 1430, rot: 3, from: 2.4 })
tag('label dark', 'JURÉ N° 7', { t0: SHOT.jure.t0 + 0.08, t1: SHOT.q1.t0, y: 1430, rot: -2 })
tag('label yellow', '115 · ONZE APPELS, ZÉRO PLACE', { t0: W('12', 'onze', 1) - 0.05, t1: SHOT.q3.t0, y: 1420, rot: 2 })
tag('label dark', '300 ENFANTS', { t0: SHOT.vide.t0 + 0.06, t1: SHOT.avis.t0, y: 1420, rot: -2 })
tag('label dark', 'JURÉ N° 8 : TOI', { t0: SHOT.toi.t0 + 0.06, t1: C.duration + 1, y: 1420, rot: 2, from: 2.4 })
tag('title', 'COUPABLE,<br>OU NON COUPABLE&nbsp;?', { t0: SHOT.question.t0 + 0.05, t1: C.duration + 1, y: 1150, from: 2.3 })

// ================================================================== seek

/** Les coupes qui portent un éclair blanc : un changement de lieu ou de ton. */
const FLASHS = ['cles', 'thermo', 'trousseau', 'gymnase', 'eleves', 'encore', 'camera', 'ecran', 'gendarmes', 'salle', 'jure', 'q1', 'd1', 'd1a', 'vide', 'avis', 'toi'].map((id) => SHOT[id].t0)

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
  for (const tx of [plaqueTex, panTex, thermoTex, survTex, num8Tex]) tx.needsUpdate = true
  setTemp('-9')
  seek(0)
})()
window.__promo = { ready, seek, duration: C.duration, fps: FPS }
