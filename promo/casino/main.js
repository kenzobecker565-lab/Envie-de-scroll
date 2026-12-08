/**
 * ============================================================================
 *  « Le casse du Grand-Phare » — 1080 × 1920
 * ============================================================================
 *  Format « le vice de procédure » : le crime joué en entier pendant que le
 *  narrateur raconte, le carton qui claque, puis la faille juridique réelle.
 *
 *  Ici : quarante-six caméras filment tout, mais l'autorisation préfectorale
 *  de vidéoprotection du casino a expiré quatorze mois plus tôt (CSI
 *  art. L252-1, validité cinq ans). Preuves écartées, elle sort libre.
 *
 *  Moteur et personnages repris de promo/gymnase/ (donc de cantiniere-3d).
 *  Objectif 62° : les personnages débordent du cadre.
 *
 *  Cinq décors : la salle des machines, le quai de livraison, la salle des
 *  coffres, le parking, le poste de sécurité. Plus le tribunal, repris tel quel.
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
/** Bruit déterministe dans [0, 1) : rng() du moteur renvoie une fonction, pas un nombre. */
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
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
  interieur: skyTex([[0, '#05060a'], [1, '#0a0c14']]),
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


// ===================================================== le casino, la nuit
//
// Orientation : la salle des machines s'étend en x, la porte du quai est au
// nord (z négatif), la descente au coffre au sud (z positif).
//
// La couleur est le sujet de ce décor : moquette cramoisie à motif or, machines
// en cinq teintes saturées, et surtout des tubes néon magenta et cyan au
// plafond qui posent un liseré de couleur sur toutes les arêtes.

const CASINO = new THREE.Group()
scene.add(CASINO)

// La moquette : cramoisi profond, médaillons or. C'est elle qui donne le ton.
const moquette = canvasTex(256, 256, (g) => {
  g.fillStyle = '#7a1526'
  g.fillRect(0, 0, 256, 256)
  g.fillStyle = '#8f1b2e'
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32)
  // les médaillons dorés
  g.strokeStyle = '#d8a63c'
  g.lineWidth = 3
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const cx = 32 + i * 64
      const cy = 32 + j * 64
      g.beginPath()
      for (let a = 0; a < 8; a++) {
        const th = (a / 8) * Math.PI * 2
        const r = a % 2 ? 9 : 20
        const x = cx + Math.cos(th) * r
        const y = cy + Math.sin(th) * r
        a ? g.lineTo(x, y) : g.moveTo(x, y)
      }
      g.closePath()
      g.stroke()
    }
  }
  g.fillStyle = 'rgba(255,220,150,0.1)'
  for (let i = 0; i < 300; i++) g.fillRect(hash(i * 3.1) * 256, hash(i * 7.7) * 256, 3, 3)
})
moquette.repeat.set(8, 8)
const solCasino = new THREE.Mesh(new THREE.BoxGeometry(44, 0.4, 40), mat('#ffffff', { map: moquette }))
solCasino.position.y = -0.2
solCasino.receiveShadow = true
CASINO.add(solCasino)

// Les murs : bordeaux velours avec une cimaise dorée, pas du brun noir.
box(44, 7, 0.5, mat('#471220'), CASINO, 0, 3.3, -20)
box(44, 0.3, 0.6, mat('#c9962e'), CASINO, 0, 2.2, -19.7)
box(0.5, 7, 40, mat('#471220'), CASINO, -22, 3.3, 0)
box(0.3, 0.3, 40, mat('#c9962e'), CASINO, -21.7, 2.2, 0)
box(0.5, 7, 40, mat('#471220'), CASINO, 22, 3.3, 0)
box(0.3, 0.3, 40, mat('#c9962e'), CASINO, 21.7, 2.2, 0)
box(44, 0.4, 40, mat('#5a1d2e'), CASINO, 0, 6.9, 0)

// Les tubes néon du plafond : magenta d'un côté, cyan de l'autre. Ce sont eux
// qui colorent les arêtes et sauvent l'image du gris.
const TUBES = []
for (let i = 0; i < 6; i++) {
  const cyan = i % 2 === 0
  const col = cyan ? '#2ee8ff' : '#ff3ba7'
  const t = box(40, 0.14, 0.3, mat(col, { emissive: col, emissiveIntensity: 3.2 }), CASINO, 0, 6.5, -16 + i * 6.2)
  TUBES.push(t)
  const l = new THREE.PointLight(cyan ? 0x2ee8ff : 0xff3ba7, 0, 26, 2.0)
  l.position.set(i % 2 ? -9 : 9, 6.0, -16 + i * 6.2)
  CASINO.add(l)
  TUBES.push(l)
}
const NEON_LIGHTS = TUBES.filter((o) => o.isPointLight)

// Les machines à sous : quatre rangées, cinq teintes saturées, écran lumineux,
// fronton éclairé et bandeau de petites ampoules. Un cadre vide est un cadre raté.
const MACHINES = []
const corpsG = new RoundedBoxGeometry(1.1, 1.9, 0.9, 3, 0.12)
const frontonG = new RoundedBoxGeometry(1.24, 0.46, 0.96, 2, 0.08)
const ecranG = new THREE.PlaneGeometry(0.86, 0.72)
const MACH_COL = ['#e8342c', '#1f8fe0', '#f2b61e', '#28b265', '#a855e8']
// L'écran de jeu : trois rouleaux, des symboles, un bandeau de gain.
const reelTex = (seed) =>
  canvasTex(256, 216, (g) => {
    g.fillStyle = '#120a1e'
    g.fillRect(0, 0, 256, 216)
    // Pas de glyphes spéciaux dans un texte dessiné : la police de rendu n'en a pas.
    const sym = ['7', '77', 'BAR', 'X', 'V']
    for (let r = 0; r < 3; r++) {
      g.fillStyle = '#fdf4e0'
      roundRect(g, 14 + r * 78, 30, 66, 120, 8)
      g.fill()
      const s = sym[Math.min(4, Math.floor(hash(seed * 3.3 + r) * 5))]
      g.fillStyle = ['#e8342c', '#1f8fe0', '#f2b61e'][Math.min(2, Math.floor(hash(seed * 7.1 + r) * 3))]
      g.font = s.length > 1 ? '900 30px "Figtree Variable", sans-serif' : '900 62px "Figtree Variable", sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(s, 47 + r * 78, 92)
    }
    g.fillStyle = '#f2b61e'
    g.fillRect(0, 160, 256, 46)
    g.fillStyle = '#2a1206'
    g.font = '900 30px "Figtree Variable", sans-serif'
    g.textAlign = 'center'
    g.fillText('JACKPOT', 128, 192)
  })
const REELS = [0, 1, 2, 3, 4, 5].map((i) => new THREE.MeshBasicMaterial({ map: reelTex(i + 1) }))
for (let r = 0; r < 4; r++) {
  for (let i = 0; i < 11; i++) {
    const m = new THREE.Group()
    const col = MACH_COL[(r + i) % MACH_COL.length]
    const corps = new THREE.Mesh(corpsG, mat(col))
    corps.position.y = 0.95
    corps.castShadow = true
    m.add(corps)
    // le fronton, dans une teinte complémentaire et lumineux
    const fcol = MACH_COL[(r + i + 2) % MACH_COL.length]
    const fr = new THREE.Mesh(frontonG, mat(fcol, { emissive: fcol, emissiveIntensity: 0.9 }))
    fr.position.y = 2.14
    m.add(fr)
    // l'écran de jeu
    const e = new THREE.Mesh(ecranG, REELS[(r * 3 + i) % REELS.length])
    e.position.set(0, 1.3, 0.47)
    m.add(e)
    // le bandeau de commande, crème, et les ampoules du fronton
    box(0.9, 0.12, 0.34, mat('#f7efdc'), m, 0, 0.66, 0.4)
    for (let k = 0; k < 5; k++) box(0.1, 0.1, 0.06, mat('#fff0b8', { emissive: '#ffd84d', emissiveIntensity: 2.6 }), m, -0.44 + k * 0.22, 2.14, 0.5)
    // le bras et le bouton rouge
    box(0.07, 0.07, 0.3, mat('#d8d2c4'), m, 0.62, 1.1, 0.1)
    const tab = box(0.2, 0.2, 0.12, mat('#ff2e2e', { emissive: '#ff2e2e', emissiveIntensity: 1.8 }), m, 0.66, 1.26, 0.1)
    tab.rotation.z = 0.3
    // le bac à jetons, qui déborde
    box(0.5, 0.1, 0.26, mat('#2a1a1e'), m, 0, 0.5, 0.42)
    // l'allée centrale : les colonnes sautent x = 0, sinon une machine bouche l'axe
    m.position.set((i < 5 ? -17.6 + i * 3.2 : -14.4 + i * 3.2), 0, -12 + r * 5.6)
    m.rotation.y = r % 2 ? Math.PI : 0
    MACHINES.push(m)
    CASINO.add(m)
  }
}

// Une enseigne « JACKPOT » suspendue, en néon jaune : un repère coloré en hauteur.
const jackpotTex = canvasTex(512, 160, (g) => {
  g.fillStyle = 'rgba(0,0,0,0)'
  g.clearRect(0, 0, 512, 160)
  g.font = '900 104px "Figtree Variable", sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.shadowColor = '#ffd84d'
  g.shadowBlur = 36
  g.fillStyle = '#fff3c4'
  g.fillText('JACKPOT', 256, 84)
})
const JACKPOT = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.25), new THREE.MeshBasicMaterial({ map: jackpotTex, transparent: true }))
JACKPOT.position.set(-11, 4.6, -8)
JACKPOT.rotation.y = 0.5
CASINO.add(JACKPOT)

// La table de jeu, au premier plan : le tapis vert, le rebord cuir et les jetons.
const TABLE = new THREE.Group()
CASINO.add(TABLE)
TABLE.position.set(-6.5, 0, 9.5)
const feutre = canvasTex(512, 512, (g) => {
  g.fillStyle = '#148a4a'
  g.fillRect(0, 0, 512, 512)
  g.fillStyle = '#0f7a40'
  for (let i = 0; i < 900; i++) g.fillRect(hash(i * 1.7) * 512, hash(i * 3.3) * 512, 3, 3)
  g.strokeStyle = '#ffe8a8'
  g.lineWidth = 7
  g.beginPath()
  g.arc(256, 430, 190, Math.PI, 0)
  g.stroke()
  g.lineWidth = 4
  g.beginPath()
  g.arc(256, 430, 150, Math.PI, 0)
  g.stroke()
  g.fillStyle = '#ffe8a8'
  g.font = '900 44px "Figtree Variable", sans-serif'
  g.textAlign = 'center'
  g.fillText('GRAND-PHARE', 256, 200)
  g.font = '700 26px "Figtree Variable", sans-serif'
  g.fillText('BLACKJACK PAYS 3 TO 2', 256, 246)
})
const plateau = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.18, 2.4), mat('#ffffff', { map: feutre }))
plateau.position.y = 1.0
plateau.receiveShadow = true
TABLE.add(plateau)
box(4.9, 0.22, 2.7, mat('#6b2f1e'), TABLE, 0, 0.88, 0)
box(4.95, 0.1, 2.75, mat('#c9962e'), TABLE, 0, 0.77, 0)
for (const [dx, dz] of [[-2, -1], [2, -1], [-2, 1], [2, 1]]) box(0.2, 0.9, 0.2, mat('#4a2016'), TABLE, dx, 0.45, dz)
// Les piles de jetons : rouge, bleu, noir, blanc, et or pour les grosses.
const jetonG = new THREE.CylinderGeometry(0.17, 0.17, 0.035, 20)
const JET_COL = ['#e8342c', '#1f8fe0', '#1a1a20', '#f2eadf', '#e8b43c']
for (let p = 0; p < 12; p++) {
  const h = 4 + Math.round(hash(p * 5.1) * 8)
  for (let k = 0; k < h; k++) {
    const j = new THREE.Mesh(jetonG, mat(JET_COL[p % JET_COL.length]))
    j.position.set(-1.9 + p * 0.33, 1.12 + k * 0.037, -0.6 + ((p * 0.31) % 1) * 1.0)
    j.castShadow = true
    TABLE.add(j)
  }
}
// Deux cartes retournées sur le tapis, et le sabot.
for (const [cx, cz, rot] of [[0.6, 0.5, 0.2], [0.95, 0.62, -0.35]]) {
  const c = box(0.34, 0.012, 0.48, mat('#fdfaf2'), TABLE, cx, 1.1, cz)
  c.rotation.y = rot
}
box(0.42, 0.34, 0.6, mat('#2a1a1e'), TABLE, -2.1, 1.25, -0.6)

// Trois tabourets, pour que la table ne flotte pas seule.
for (let i = 0; i < 3; i++) {
  const st = new THREE.Group()
  CASINO.add(st)
  st.position.set(-8.4 + i * 1.9, 0, 11.6)
  const assise = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.18, 14), mat('#b02a36'))
  assise.position.y = 1.0
  st.add(assise)
  const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.0, 10), mat('#c9962e'))
  pied.position.y = 0.5
  st.add(pied)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 14), mat('#c9962e'))
  base.position.y = 0.04
  st.add(base)
}

// La roulette, à droite : une tache de couleur de plus, et un objet qu'on reconnaît.
const ROULETTE = new THREE.Group()
CASINO.add(ROULETTE)
ROULETTE.position.set(7.5, 0, 10.5)
const roueTex = canvasTex(256, 256, (g) => {
  for (let i = 0; i < 24; i++) {
    g.fillStyle = i % 2 ? '#c2182b' : '#17171d'
    g.beginPath()
    g.moveTo(128, 128)
    g.arc(128, 128, 124, (i / 24) * 6.2832, ((i + 1) / 24) * 6.2832)
    g.closePath()
    g.fill()
  }
  g.fillStyle = '#17a04a'
  g.beginPath()
  g.moveTo(128, 128)
  g.arc(128, 128, 124, 0, 0.26)
  g.closePath()
  g.fill()
  g.fillStyle = '#c9962e'
  g.beginPath()
  g.arc(128, 128, 56, 0, 6.2832)
  g.fill()
  g.fillStyle = '#2a1206'
  g.beginPath()
  g.arc(128, 128, 22, 0, 6.2832)
  g.fill()
})
const cuve = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.45, 0.4, 24), mat('#6b2f1e'))
cuve.position.y = 1.0
ROULETTE.add(cuve)
const disqueRoulette = new THREE.Mesh(new THREE.CircleGeometry(1.2, 28), new THREE.MeshLambertMaterial({ map: roueTex }))
disqueRoulette.rotation.x = -Math.PI / 2
disqueRoulette.position.y = 1.21
ROULETTE.add(disqueRoulette)
box(2.4, 0.9, 2.4, mat('#4a2016'), ROULETTE, 0, 0.45, 0)

// Le jeton du premier plan, celui qui roule : il a une valeur et des créneaux.
const jetonFaceTex = canvasTex(256, 256, (g) => {
  g.fillStyle = '#d4242c'
  g.beginPath()
  g.arc(128, 128, 126, 0, 6.2832)
  g.fill()
  // les créneaux blancs du bord
  g.fillStyle = '#fdfaf2'
  for (let i = 0; i < 8; i++) {
    g.save()
    g.translate(128, 128)
    g.rotate((i / 8) * 6.2832)
    g.fillRect(-20, -126, 40, 30)
    g.restore()
  }
  // l'anneau crème et la valeur
  g.strokeStyle = '#fdfaf2'
  g.lineWidth = 9
  g.beginPath()
  g.arc(128, 128, 84, 0, 6.2832)
  g.stroke()
  g.fillStyle = '#8c1016'
  g.beginPath()
  g.arc(128, 128, 76, 0, 6.2832)
  g.fill()
  g.fillStyle = '#ffe8a8'
  g.font = '900 72px "Figtree Variable", sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('100', 128, 122)
  g.font = '700 22px "Figtree Variable", sans-serif'
  g.fillText('GRAND-PHARE', 128, 176)
})
const JETON = new THREE.Group()
scene.add(JETON)
const jetonFaceM = new THREE.MeshLambertMaterial({ map: jetonFaceTex })
const jRoule = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 28), [mat('#b01c24'), jetonFaceM, jetonFaceM])
jRoule.rotation.x = Math.PI / 2
JETON.add(jRoule)

// Les lumières de la salle : néon chaud du plafond, lampe sur la table, et
// deux rasants colorés qui détachent les machines du fond.
const neonCasino = new THREE.PointLight(0xffd0a0, 0, 60, 1.5)
neonCasino.position.set(0, 6.0, -2)
CASINO.add(neonCasino)
const lampeTable = new THREE.PointLight(0xfff0cc, 0, 20, 1.9)
lampeTable.position.set(-6.5, 3.4, 9.5)
CASINO.add(lampeTable)
const neonRouge = new THREE.PointLight(0xff2a4a, 0, 44, 1.7)
neonRouge.position.set(0, 3.2, -17)
CASINO.add(neonRouge)
const rasantCyan = new THREE.PointLight(0x30d8ff, 0, 34, 1.6)
rasantCyan.position.set(-12, 2.4, 2)
CASINO.add(rasantCyan)
const rasantMagenta = new THREE.PointLight(0xff3ba7, 0, 34, 1.6)
rasantMagenta.position.set(12, 2.4, 2)
CASINO.add(rasantMagenta)

// L'enseigne « GRAND-PHARE », au mur du fond.
const enseigneTex = canvasTex(1024, 320, (g) => {
  g.fillStyle = '#1b0710'
  g.fillRect(0, 0, 1024, 320)
  g.strokeStyle = '#ff5c8a'
  g.lineWidth = 8
  g.shadowColor = '#ff2e6a'
  g.shadowBlur = 30
  roundRect(g, 18, 18, 988, 284, 28)
  g.stroke()
  g.font = '900 118px "Figtree Variable", sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.shadowColor = '#ff3a46'
  g.shadowBlur = 48
  g.fillStyle = '#ffd2dc'
  g.fillText('GRAND-PHARE', 512, 128)
  g.shadowColor = '#ffd84d'
  g.shadowBlur = 36
  g.font = '700 58px "Figtree Variable", sans-serif'
  g.fillStyle = '#ffe9a8'
  g.fillText('CASINO', 512, 234)
})
const ENSEIGNE = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.25), new THREE.MeshBasicMaterial({ map: enseigneTex }))
ENSEIGNE.position.set(0, 4.0, -19.6)
CASINO.add(ENSEIGNE)

// ============================================================= le quai
//
// Un quai de livraison : une porte métallique, un clavier à code, un néon.

const QUAI = new THREE.Group()
scene.add(QUAI)

const betonTex = canvasTex(128, 128, (g) => {
  g.fillStyle = '#3a4450'
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = '#44505e'
  for (let i = 0; i < 160; i++) g.fillRect(hash(i * 2.3) * 128, hash(i * 5.9) * 128, 4, 3)
  // le béton d'un quai est peint : une bande ocre d'usure
  g.fillStyle = 'rgba(214,160,60,0.1)'
  for (let i = 0; i < 60; i++) g.fillRect(hash(i * 8.1) * 128, hash(i * 2.7) * 128, 9, 3)
})
betonTex.repeat.set(6, 6)
const solQuai = new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 24), mat('#ffffff', { map: betonTex }))
solQuai.position.y = -0.2
solQuai.receiveShadow = true
QUAI.add(solQuai)
box(30, 9, 0.6, mat('#223040'), QUAI, 0, 4.3, -9)
box(0.6, 9, 24, mat('#1c2835'), QUAI, -15, 4.3, 0)
// Un soubassement vert bouteille et un liseré jaune : les murs d'un quai sont peints.
box(30, 1.9, 0.2, mat('#1c5248'), QUAI, 0, 0.95, -8.65)
box(30, 0.14, 0.22, mat('#e8b630'), QUAI, 0, 1.95, -8.64)
box(0.2, 1.9, 24, mat('#1c5248'), QUAI, -14.65, 0.95, 0)
// La bande d'avertissement au sol, jaune et noire.
for (let i = 0; i < 26; i++) box(0.9, 0.03, 0.5, mat(i % 2 ? '#1b1b20' : '#e8b630'), QUAI, -12 + i * 1.0, 0.02, -5.4)
// Le bloc de secours vert, au-dessus de la porte : un point de couleur en hauteur.
box(0.9, 0.34, 0.1, mat('#2bd97a', { emissive: '#2bd97a', emissiveIntensity: 3.4 }), QUAI, -3.9, 4.9, -8.6)

// La porte roulante, et son encadrement.
const PORTE_QUAI = new THREE.Group()
QUAI.add(PORTE_QUAI)
PORTE_QUAI.position.set(0, 0, -8.6)
const rideauTex = canvasTex(64, 256, (g) => {
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 ? '#2a6ba8' : '#235c92'
    g.fillRect(0, i * 16, 64, 16)
    g.fillStyle = 'rgba(255,255,255,0.12)'
    g.fillRect(0, i * 16, 64, 3)
  }
})
const rideau = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.4, 0.18), mat('#ffffff', { map: rideauTex }))
rideau.position.y = 2.2
PORTE_QUAI.add(rideau)
box(5.8, 0.3, 0.4, mat('#2c2c34'), PORTE_QUAI, 0, 4.55, 0)
box(0.3, 4.8, 0.4, mat('#2c2c34'), PORTE_QUAI, -2.8, 2.4, 0)
box(0.3, 4.8, 0.4, mat('#2c2c34'), PORTE_QUAI, 2.8, 2.4, 0)

// Le clavier à code : le détail du plan 3.
const clavierTex = canvasTex(256, 320, (g) => {
  g.fillStyle = '#1c2026'
  g.fillRect(0, 0, 256, 320)
  g.fillStyle = '#0d2a18'
  g.fillRect(24, 20, 208, 56)
  g.font = '900 40px "Figtree Variable", sans-serif'
  g.fillStyle = '#4dff8f'
  g.textAlign = 'right'
  g.fillText('****', 216, 60)
  g.textAlign = 'center'
  g.font = '700 34px "Figtree Variable", sans-serif'
  const t = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']
  for (let i = 0; i < 12; i++) {
    const cx = 56 + (i % 3) * 72
    const cy = 128 + Math.floor(i / 3) * 56
    g.fillStyle = '#343a44'
    roundRect(g, cx - 28, cy - 22, 56, 44, 8)
    g.fill()
    g.fillStyle = '#e8e8f0'
    g.fillText(t[i], cx, cy + 4)
  }
})
const CLAVIER = new THREE.Group()
QUAI.add(CLAVIER)
CLAVIER.position.set(1.9, 1.5, -8.28)
rbox(0.78, 1.0, 0.12, 0.04, mat('#171b20'), CLAVIER, 0, 0, 0)
const clavierPlan = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.92), new THREE.MeshBasicMaterial({ map: clavierTex }))
clavierPlan.position.z = 0.065
CLAVIER.add(clavierPlan)

// Une main gantée, seule dans le cadre : juste un avant-bras et des doigts.
const MAIN = new THREE.Group()
scene.add(MAIN)
rbox(0.16, 0.2, 0.1, 0.04, mat('#15151a'), MAIN, 0, 0, 0)
rbox(0.2, 0.3, 0.22, 0.07, mat('#15151a'), MAIN, 0, -0.26, -0.06)
for (let i = 0; i < 3; i++) rbox(0.045, 0.14, 0.05, 0.02, mat('#1b1b22'), MAIN, -0.045 + i * 0.045, 0.14, 0.02)

// Deux néons du quai, et la lampe de secours rouge.
const neonQuai = new THREE.PointLight(0xdce8ff, 0, 30, 1.7)
neonQuai.position.set(0, 5.6, -4)
QUAI.add(neonQuai)
const secoursQuai = new THREE.PointLight(0xff3030, 0, 18, 2.0)
secoursQuai.position.set(-4.5, 4.4, -8)
QUAI.add(secoursQuai)
// Une applique sodium, orange : elle réchauffe la moitié droite du quai.
const faceQuai = new THREE.PointLight(0xffd8b0, 0, 18, 1.5)
faceQuai.position.set(1.5, 3.0, 0.5)
QUAI.add(faceQuai)
const rimQuai = new THREE.PointLight(0x6fd4ff, 0, 20, 1.6)
rimQuai.position.set(0, 3.2, -8.2)
QUAI.add(rimQuai)
const sodiumQuai = new THREE.PointLight(0xffa23c, 0, 22, 1.8)
sodiumQuai.position.set(6.5, 4.2, -6)
QUAI.add(sodiumQuai)
box(1.0, 0.26, 0.4, mat('#ffcf8a', { emissive: '#ffa23c', emissiveIntensity: 3 }), QUAI, 6.5, 4.5, -8.5)

// Des palettes et des caisses, pour remplir : un quai n'est jamais nu.
for (let i = 0; i < 7; i++) {
  const x = -12 + ((i * 3.7) % 20)
  const z = -6 + ((i * 2.9) % 9)
  box(1.5, 0.16, 1.1, mat('#8a6a42'), QUAI, x, 0.08, z)
  const n = 1 + Math.round(hash(i * 4.3) * 2)
  // des bacs plastique de blanchisserie, en couleurs franches
  const BAC_COL = ['#2a6ba8', '#d94f2a', '#2bbd6e', '#e8b630']
  for (let k = 0; k < n; k++) {
    const c = BAC_COL[(i + k) % 4]
    box(1.2, 0.8, 0.9, mat(c), QUAI, x, 0.56 + k * 0.82, z)
    box(1.28, 0.1, 0.98, mat('#f2efe6'), QUAI, x, 0.94 + k * 0.82, z)
  }
}
// Un chariot, et des bacs de blanchisserie.
for (let i = 0; i < 3; i++) {
  const bac = new THREE.Group()
  QUAI.add(bac)
  bac.position.set(-8 + i * 2.4, 0, 2.6 + (i % 2) * 1.4)
  box(1.3, 0.9, 1.0, mat('#d8dde4'), bac, 0, 0.6, 0)
  box(1.2, 0.3, 0.9, mat('#eef1f5'), bac, 0, 1.12, 0)
  for (const dx of [-0.5, 0.5]) for (const dz of [-0.4, 0.4]) box(0.14, 0.18, 0.14, mat('#2e2e36'), bac, dx, 0.1, dz)
}

// ========================================================= la salle des coffres

const COFFRE = new THREE.Group()
scene.add(COFFRE)

const dalleTex = canvasTex(128, 128, (g) => {
  g.fillStyle = '#17262f'
  g.fillRect(0, 0, 128, 128)
  // Des joints d'acier, fins : à 10 répétitions sur 22 unités, 1 px vaut 1,7 cm.
  g.strokeStyle = '#2d4654'
  g.lineWidth = 2
  g.strokeRect(0, 0, 128, 128)
  g.strokeRect(0, 0, 64, 64)
  g.fillStyle = 'rgba(180,220,255,0.05)'
  for (let i = 0; i < 70; i++) g.fillRect(hash(i * 6.1) * 128, hash(i * 2.9) * 128, 3, 3)
})
dalleTex.repeat.set(10, 10)
const solCoffre = new THREE.Mesh(new THREE.BoxGeometry(22, 0.4, 20), mat('#ffffff', { map: dalleTex }))
solCoffre.position.y = -0.2
solCoffre.receiveShadow = true
COFFRE.add(solCoffre)
for (const [x, z, w, d] of [[0, -10, 22, 0.5], [-11, 0, 0.5, 20], [11, 0, 0.5, 20]]) box(w, 6, d, mat('#28414f'), COFFRE, x, 2.8, z)
box(22, 0.4, 20, mat('#16242d'), COFFRE, 0, 5.8, 0)
// Une cimaise dorée tout autour, et deux bandes lumineuses au plafond.
box(22, 0.22, 0.56, mat('#c9962e'), COFFRE, 0, 2.5, -9.74)
box(0.56, 0.22, 20, mat('#c9962e'), COFFRE, -10.74, 2.5, 0)
box(0.56, 0.22, 20, mat('#c9962e'), COFFRE, 10.74, 2.5, 0)
for (const bx of [-5.5, 5.5]) box(0.4, 0.12, 17, mat('#eaf6ff', { emissive: '#bfe4ff', emissiveIntensity: 2.4 }), COFFRE, bx, 5.5, -1)
// Le bandeau d'alarme, rouge, au-dessus de la porte.
box(7.2, 0.2, 0.12, mat('#ff2e3c', { emissive: '#ff2e3c', emissiveIntensity: 2.6 }), COFFRE, 0, 5.1, -9.1)

// L'escalier qui descend : on le voit au plan 7.
const ESCALIER = new THREE.Group()
COFFRE.add(ESCALIER)
ESCALIER.position.set(0, 0, 8.5)
for (let i = 0; i < 9; i++) box(3.4, 0.24, 0.6, mat(i % 2 ? '#2f4b5a' : '#355466'), ESCALIER, 0, 2.2 - i * 0.26, -i * 0.62)
for (const dx of [-1.8, 1.8]) {
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 6.4, 8), mat('#8f7226'))
  r.rotation.set(-0.4, 0, 0)
  r.position.set(dx, 1.9, -2.6)
  ESCALIER.add(r)
}

// La porte blindée : un disque, deux serrures, un pavé numérique.
const PORTE_FORTE = new THREE.Group()
COFFRE.add(PORTE_FORTE)
PORTE_FORTE.position.set(0, 0, -9.4)
box(6.4, 5.2, 0.5, mat('#1d2e38'), PORTE_FORTE, 0, 2.6, 0)
const battant = new THREE.Group()
PORTE_FORTE.add(battant)
battant.position.set(-2.6, 2.5, 0.3)
const vantail = box(5.0, 4.4, 0.42, mat('#3d5a6a'), battant, 2.5, 0, 0)
vantail.castShadow = true
const roue = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.1, 8, 24), mat('#d8ae46'))
roue.position.set(3.4, 0, 0.26)
battant.add(roue)
for (let i = 0; i < 4; i++) {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.44, 8), mat('#d8ae46'))
  b.rotation.z = (i * Math.PI) / 4
  b.position.set(3.4, 0, 0.26)
  battant.add(b)
}
// Les deux serrures, côte à côte : « deux clés et un code ».
const SERRURES = []
for (const dy of [0.55, -0.35]) {
  const s = new THREE.Group()
  battant.add(s)
  s.position.set(1.5, dy, 0.24)
  const rond = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 16), mat('#e8c35a'))
  rond.rotation.x = Math.PI / 2
  s.add(rond)
  box(0.05, 0.1, 0.06, mat('#1a1a20'), s, 0, 0, 0.06)
  SERRURES.push(s)
}
box(0.34, 0.46, 0.08, mat('#1c2026'), battant, 1.5, -1.3, 0.24)

// Les deux clés, longues, en laiton : l'objet du plan 9.
const CLES = new THREE.Group()
scene.add(CLES)
for (let i = 0; i < 2; i++) {
  const k = new THREE.Group()
  CLES.add(k)
  k.position.set(i * 0.34 - 0.17, 0, 0)
  k.rotation.z = i * 0.22 - 0.11
  const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.6, 10), mat('#e8b232', { emissive: '#704708', emissiveIntensity: 0.18 }))
  k.add(tige)
  const tete = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.028, 7, 16), mat('#e8b232', { emissive: '#704708', emissiveIntensity: 0.18 }))
  tete.position.y = 0.37
  k.add(tete)
  box(0.1, 0.05, 0.03, mat('#e8b232', { emissive: '#704708', emissiveIntensity: 0.18 }), k, 0.05, -0.26, 0)
  box(0.07, 0.05, 0.03, mat('#e8b232', { emissive: '#704708', emissiveIntensity: 0.18 }), k, 0.04, -0.14, 0)
}

// Le butin : des rangées de liasses, et des lingots. C'est le cadre plein.
const BUTIN = new THREE.Group()
COFFRE.add(BUTIN)
const liasseTex = canvasTex(128, 64, (g) => {
  g.fillStyle = '#bfae7e'
  g.fillRect(0, 0, 128, 64)
  for (let i = 0; i < 9; i++) {
    g.fillStyle = i % 2 ? '#cdbd8c' : '#b4a373'
    g.fillRect(0, i * 7, 128, 5)
  }
  g.fillStyle = '#c0392b'
  g.fillRect(44, 0, 20, 64)
})
const liasseG = new THREE.BoxGeometry(0.62, 0.16, 0.3)
const liasseM = mat('#ffffff', { map: liasseTex })
// Quatre étagères de chaque côté, chargées.
for (let s = 0; s < 2; s++) {
  const sx = s === 0 ? -4.6 : 4.6
  for (let e = 0; e < 4; e++) {
    box(2.6, 0.12, 15, mat('#5c6068'), BUTIN, sx, 0.55 + e * 1.25, -2)
    for (let i = 0; i < 11; i++) {
      for (let k = 0; k < 3; k++) {
        const l = new THREE.Mesh(liasseG, liasseM)
        l.position.set(sx - 0.8 + ((i * 0.7) % 1.7), 0.7 + e * 1.25 + k * 0.17, -8.6 + i * 1.3 + (k % 2) * 0.1)
        l.rotation.y = hash(i * 3.1 + k) * 0.2 - 0.1
        BUTIN.add(l)
      }
    }
  }
}
// Les lingots, en pyramide au centre : le détail qui brille.
const lingotG = new RoundedBoxGeometry(0.42, 0.16, 0.22, 2, 0.03)
const lingotM = mat('#f2c53d')
for (let r = 0; r < 5; r++) {
  for (let i = 0; i < 9 - r; i++) {
    const l = new THREE.Mesh(lingotG, lingotM)
    l.position.set(-1.8 + i * 0.46 + r * 0.23, 0.26 + r * 0.17, -3.4)
    l.castShadow = true
    BUTIN.add(l)
  }
}
// Deux palettes de liasses au sol, déjà prêtes à partir.
for (const px of [-3.2, 3.0]) {
  box(1.7, 0.14, 1.2, mat('#8a6a42'), BUTIN, px, 0.07, 1.6)
  for (let k = 0; k < 7; k++) for (let i = 0; i < 4; i++) {
    const l = new THREE.Mesh(liasseG, liasseM)
    l.position.set(px - 0.45 + (i % 2) * 0.66, 0.22 + k * 0.17, 1.2 + Math.floor(i / 2) * 0.42)
    BUTIN.add(l)
  }
}
const neonCoffre = new THREE.PointLight(0xe8f2ff, 0, 34, 1.6)
neonCoffre.position.set(0, 5.0, -2)
COFFRE.add(neonCoffre)
// Une lumière chaude posée sur l'or : sans elle, les lingots sont jaune plat.
const orCoffre = new THREE.PointLight(0xffc861, 0, 7.5, 2.2)
orCoffre.position.set(0, 1.5, -3.4)
COFFRE.add(orCoffre)
// Et un contre-jour froid côté escalier, qui détache les silhouettes.
const cleCoffre = new THREE.PointLight(0xfff0d8, 0, 20, 1.5)
cleCoffre.position.set(2.6, 3.6, 2.2)
COFFRE.add(cleCoffre)
const froidCoffre = new THREE.PointLight(0x5fd0ff, 0, 24, 1.7)
froidCoffre.position.set(0, 4.2, 7.0)
COFFRE.add(froidCoffre)

// ======================================================= la camionnette

const PARKING = new THREE.Group()
scene.add(PARKING)
const asphalte = canvasTex(128, 128, (g) => {
  g.fillStyle = '#2b2f38'
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = '#323742'
  for (let i = 0; i < 200; i++) g.fillRect(hash(i * 1.9) * 128, hash(i * 4.7) * 128, 3, 2)
})
asphalte.repeat.set(8, 8)
const solPark = new THREE.Mesh(new THREE.BoxGeometry(50, 0.4, 44), mat('#ffffff', { map: asphalte }))
solPark.position.y = -0.2
solPark.receiveShadow = true
PARKING.add(solPark)
box(50, 8, 0.6, mat('#2a2230'), PARKING, 0, 3.8, -16)
// Une bande blanche de place de parking.
for (let i = 0; i < 7; i++) box(0.16, 0.02, 5, mat('#d8dde4'), PARKING, -14 + i * 4.6, 0.01, 4)
// Des lampadaires sodium : la couleur du plan, et de quoi remplir le cadre.
const LAMPES_PARK = []
for (let i = 0; i < 5; i++) {
  const x = -20 + i * 10
  box(0.3, 7, 0.3, mat('#262a33'), PARKING, x, 3.5, -13)
  box(1.6, 0.26, 0.6, mat('#ffd9a0', { emissive: '#ffa23c', emissiveIntensity: 3.2 }), PARKING, x, 6.9, -12.4)
  const l = new THREE.PointLight(0xffa23c, 0, 24, 1.8)
  l.position.set(x, 6.6, -12.4)
  PARKING.add(l)
  LAMPES_PARK.push(l)
}
// L'enseigne du casino, au loin, en néon rose : elle colore le fond du parking.
box(11, 1.5, 0.2, mat('#ff3ba7', { emissive: '#ff3ba7', emissiveIntensity: 2.2 }), PARKING, -6, 6.2, -15.7)
const halo = new THREE.PointLight(0xff3ba7, 0, 30, 1.6)
halo.position.set(-6, 5.6, -14)
PARKING.add(halo)
LAMPES_PARK.push(halo)
// Quelques voitures garées : un parking vide est un cadre raté.
const VOIT_COL = ['#1f8fe0', '#d94f2a', '#2bbd6e', '#e8b630', '#8a52d8']
for (let i = 0; i < 6; i++) {
  const x = -16 + i * 4.6
  if (Math.abs(x) < 4) continue
  const v = new THREE.Group()
  PARKING.add(v)
  v.position.set(x, 0, 5.5)
  const c = VOIT_COL[i % 5]
  box(2.0, 0.85, 4.3, mat(c), v, 0, 0.75, 0)
  box(1.8, 0.7, 2.1, mat(c), v, 0, 1.45, -0.2)
  box(1.72, 0.5, 0.1, mat('#16202c', { emissive: '#16202c' }), v, 0, 1.45, 0.86)
  for (const [dx, dz] of [[-1.0, 1.4], [1.0, 1.4], [-1.0, -1.4], [1.0, -1.4]]) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 12), mat('#15151a'))
    r.rotation.z = Math.PI / 2
    r.position.set(dx, 0.38, dz)
    v.add(r)
  }
}

const CAMIONNETTE = new THREE.Group()
PARKING.add(CAMIONNETTE)
CAMIONNETTE.position.set(0, 0, 0)
// La caisse, blanche, avec le lettrage « BLANCHISSERIE ».
const caisse = box(2.6, 2.5, 5.0, mat('#eef1f5'), CAMIONNETTE, 0, 1.75, -0.4)
caisse.castShadow = true
box(2.5, 1.5, 2.1, mat('#e4e8ee'), CAMIONNETTE, 0, 1.3, 2.9)
box(2.3, 0.9, 0.2, mat('#2a3a56', { emissive: '#0d1626', emissiveIntensity: 0.3 }), CAMIONNETTE, 0, 1.75, 3.95)
const flancTex = canvasTex(512, 256, (g) => {
  g.fillStyle = '#eef1f5'
  g.fillRect(0, 0, 512, 256)
  g.fillStyle = '#1d5fa8'
  g.fillRect(0, 172, 512, 18)
  g.font = '900 62px "Figtree Variable", sans-serif'
  g.fillStyle = '#1d5fa8'
  g.textAlign = 'center'
  g.fillText('BLANCHISSERIE', 256, 108)
  g.font = '700 32px "Figtree Variable", sans-serif'
  g.fillStyle = '#6a7482'
  g.fillText('DU GRAND-PHARE', 256, 150)
})
for (const s of [1, -1]) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 2.45), new THREE.MeshLambertMaterial({ map: flancTex }))
  f.position.set(s * 1.31, 1.75, -0.4)
  f.rotation.y = (s * Math.PI) / 2
  CAMIONNETTE.add(f)
}
for (const [dx, dz] of [[-1.3, 2.3], [1.3, 2.3], [-1.3, -2.1], [1.3, -2.1]]) {
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.3, 16), mat('#1a1a20'))
  r.rotation.z = Math.PI / 2
  r.position.set(dx, 0.52, dz)
  CAMIONNETTE.add(r)
}
const phareG = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mat('#fff4d6', { emissive: '#fff0c0', emissiveIntensity: 3 }))
phareG.position.set(-0.85, 1.1, 4.0)
CAMIONNETTE.add(phareG)
const phareD = phareG.clone()
phareD.position.x = 0.85
CAMIONNETTE.add(phareD)
const faisceau = new THREE.SpotLight(0xfff0cc, 0, 36, 0.5, 0.6, 1.3)
faisceau.position.set(0, 1.2, 4.2)
faisceau.target.position.set(0, 0.4, 24)
PARKING.add(faisceau, faisceau.target)
// Les portes arrière, ouvertes : on voit les liasses dedans.
const PORTES_AR = new THREE.Group()
CAMIONNETTE.add(PORTES_AR)
PORTES_AR.position.set(0, 1.75, -2.9)
for (const s of [1, -1]) {
  const p = new THREE.Group()
  PORTES_AR.add(p)
  p.position.x = s * 1.25
  box(2.4, 2.3, 0.12, mat('#e4e8ee'), p, -s * 1.2, 0, 0)
  p.rotation.y = s * 1.9
}
for (let k = 0; k < 5; k++) for (let i = 0; i < 4; i++) {
  const l = new THREE.Mesh(liasseG, liasseM)
  l.position.set(-0.75 + (i % 2) * 0.7, 0.72 + k * 0.17, -1.8 + Math.floor(i / 2) * 0.45)
  CAMIONNETTE.add(l)
}

// ======================================================= le mur des écrans
//
// Le poste de sécurité : quarante-six écrans, dont un seul montre le coffre.

const SECU = new THREE.Group()
scene.add(SECU)
const solSecu = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 18), mat('#1f2a36'))
solSecu.position.y = -0.2
SECU.add(solSecu)
box(20, 8, 0.5, mat('#121a24'), SECU, 0, 3.8, -8)
// Un liseré bleu au sol et un bandeau rouge au plafond : le mur d'écrans seul est vert et plat.
box(20, 0.06, 0.3, mat('#2e9dff', { emissive: '#2e9dff', emissiveIntensity: 2.4 }), SECU, 0, 0.03, -2.4)
box(20, 0.18, 0.12, mat('#ff2e3c', { emissive: '#ff2e3c', emissiveIntensity: 2.2 }), SECU, 0, 7.3, -7.7)

const survTex = canvasTex(640, 480, (g) => {
  g.fillStyle = '#2a2f27'
  g.fillRect(0, 0, 640, 480)
  // le sol du coffre, en fausse perspective
  g.fillStyle = '#3a4038'
  g.beginPath()
  g.moveTo(0, 480)
  g.lineTo(190, 250)
  g.lineTo(450, 250)
  g.lineTo(640, 480)
  g.closePath()
  g.fill()
  // la porte blindée, au fond
  g.fillStyle = '#515848'
  g.fillRect(230, 150, 190, 110)
  g.fillStyle = '#6a7260'
  g.beginPath()
  g.arc(325, 206, 28, 0, 6.3)
  g.fill()
  // quatre silhouettes
  for (let i = 0; i < 4; i++) {
    g.fillStyle = '#171a16'
    const x = 180 + i * 80
    const y = 300 + (i % 2) * 24
    g.fillRect(x, y, 34, 70)
    g.beginPath()
    g.arc(x + 17, y - 14, 18, 0, 6.3)
    g.fill()
  }
  // le grain et les lignes de balayage
  for (let y = 0; y < 480; y += 3) {
    g.fillStyle = 'rgba(0,0,0,0.14)'
    g.fillRect(0, y, 640, 1)
  }
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = `rgba(255,255,255,${hash(i * 1.7) * 0.07})`
    g.fillRect(hash(i * 2.3) * 640, hash(i * 5.1) * 480, 2, 2)
  }
  // l'horodatage, et le numéro de caméra
  g.font = '700 26px monospace'
  g.fillStyle = '#d8ffd8'
  g.fillText('CAM 23  00:04:12', 18, 42)
  g.fillText('23/01  00:04:12', 18, 458)
  g.fillStyle = '#ff4040'
  g.beginPath()
  g.arc(600, 36, 11, 0, 6.3)
  g.fill()
})

// Un écran neutre, pour les quarante-cinq autres.
// Six vues différentes, et un vrai niveau de lumière : un mur de 46 rectangles
// éteints ne vaut rien à l'écran.
const VUE_COL = [
  ['#1e3a2a', '#2f6a46', '#58c489'],
  ['#1c2d45', '#2f5a8c', '#6fb0ef'],
  ['#3a2a18', '#7a5420', '#e8b55a'],
  ['#2a1c30', '#5a3a6a', '#c08ae0'],
  ['#1e3a3a', '#2f6a6a', '#58c4c4'],
  ['#3a1e26', '#7a3444', '#e06a84'],
]
const videTexs = VUE_COL.map(([fond, sol, trait], n) =>
  canvasTex(320, 240, (g) => {
    g.fillStyle = fond
    g.fillRect(0, 0, 320, 240)
    g.fillStyle = sol
    g.beginPath()
    g.moveTo(0, 240)
    g.lineTo(60 + n * 14, 110)
    g.lineTo(250 - n * 10, 110)
    g.lineTo(320, 240)
    g.closePath()
    g.fill()
    // une porte, un couloir, deux colonnes : de quoi différencier les vues
    g.fillStyle = trait
    g.globalAlpha = 0.35
    g.fillRect(100 + n * 12, 56, 70, 56)
    g.globalAlpha = 0.18
    for (let k = 0; k < 3; k++) g.fillRect(20 + k * 110 + n * 6, 120, 16, 90)
    g.globalAlpha = 1
    // une silhouette sur deux vues
    if (n % 3 === 0) {
      g.fillStyle = 'rgba(0,0,0,0.55)'
      g.fillRect(150, 140, 26, 60)
      g.beginPath()
      g.arc(163, 128, 14, 0, 6.3)
      g.fill()
    }
    for (let y = 0; y < 240; y += 3) {
      g.fillStyle = 'rgba(0,0,0,0.14)'
      g.fillRect(0, y, 320, 1)
    }
    g.font = '700 18px monospace'
    g.fillStyle = trait
    g.fillText('CAM ' + (n * 7 + 3), 12, 28)
    g.fillText('00:04:12', 12, 228)
  }),
)

// Le mur : six colonnes par huit rangées, moins deux = quarante-six.
const ECRANS = []
const cadreG = new RoundedBoxGeometry(1.12, 0.88, 0.12, 2, 0.03)
const dalleG = new THREE.PlaneGeometry(1.0, 0.76)
const survM = new THREE.MeshBasicMaterial({ map: survTex })
const videMs = videTexs.map((tx) => new THREE.MeshBasicMaterial({ map: tx }))
let nEcr = 0
for (let r = 0; r < 8 && nEcr < 46; r++) {
  for (let c = 0; c < 6 && nEcr < 46; c++) {
    const e = new THREE.Group()
    SECU.add(e)
    e.position.set(-3.45 + c * 1.38, 1.3 + r * 1.06, -7.6)
    const cad = new THREE.Mesh(cadreG, mat(nEcr === 20 ? '#ff2e3c' : '#242b36'))
    e.add(cad)
    const d = new THREE.Mesh(dalleG, nEcr === 20 ? survM : videMs[(r * 2 + c) % 6])
    d.position.z = 0.07
    e.add(d)
    ECRANS.push(e)
    nEcr++
  }
}
// L'écran du milieu, celui qui compte : plus grand, devant.
const GRAND_ECRAN = new THREE.Group()
scene.add(GRAND_ECRAN)
const grandCadre = new THREE.Mesh(new RoundedBoxGeometry(5.1, 3.9, 0.2, 2, 0.05), mat('#15181c'))
GRAND_ECRAN.add(grandCadre)
const grandPlan = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.6), survM)
grandPlan.position.z = 0.11
GRAND_ECRAN.add(grandPlan)
// La console, devant le mur.
box(13, 0.18, 1.6, mat('#2a2e34'), SECU, 0, 1.1, -5.4)
box(12.4, 0.9, 0.2, mat('#232730'), SECU, 0, 0.6, -4.7)
for (let i = 0; i < 4; i++) box(1.5, 0.06, 0.6, mat('#1a1d22'), SECU, -5 + i * 3.4, 1.22, -5.2)
const lueurSecu = new THREE.PointLight(0x9fd8b0, 0, 26, 1.7)
lueurSecu.position.set(0, 3.6, -5.6)
SECU.add(lueurSecu)
// Un appoint bleu derrière la console : les écrans seuls donnent une image verdâtre.
const bleuSecu = new THREE.PointLight(0x3a7cff, 0, 22, 1.8)
bleuSecu.position.set(0, 2.2, 0.5)
SECU.add(bleuSecu)

// ============================================================= le tribunal

const vitreMat = mat('#2a3350')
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
// Le mur derrière les avocats : lambris à panneaux, pendule, buste, rayonnages.
// Les plans du débat tiennent quarante secondes : un mur crème nu ne suffit pas.
for (const sx of [-1, 1]) {
  for (let i = 0; i < 4; i++) {
    const x = sx * (4.4 + i * 3.1)
    box(2.5, 3.0, 0.14, mat('#a9682f'), TRIBUNAL, x, 3.4, 17.72)
    box(2.1, 2.6, 0.1, mat('#95591f'), TRIBUNAL, x, 3.4, 17.78)
    box(2.5, 0.12, 0.2, mat('#6f411c'), TRIBUNAL, x, 4.96, 17.75)
  }
}
// Une pendule de prétoire, au-dessus de la porte.
const pendule = new THREE.Group()
pendule.position.set(0, 7.2, 17.5)
TRIBUNAL.add(pendule)
const cadran = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.18, 24), mat('#6f411c'))
cadran.rotation.x = Math.PI / 2
pendule.add(cadran)
const cadranTex = canvasTex(256, 256, (g) => {
  g.fillStyle = '#f7f1e2'
  g.beginPath()
  g.arc(128, 128, 124, 0, 6.3)
  g.fill()
  g.strokeStyle = '#2a2018'
  g.lineWidth = 7
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    g.beginPath()
    g.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100)
    g.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112)
    g.stroke()
  }
  g.lineWidth = 11
  g.beginPath()
  g.moveTo(128, 128)
  g.lineTo(128 + 52, 128 - 30)
  g.stroke()
  g.lineWidth = 8
  g.beginPath()
  g.moveTo(128, 128)
  g.lineTo(128 - 18, 128 - 86)
  g.stroke()
})
const cadranPlan = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 1.74), new THREE.MeshBasicMaterial({ map: cadranTex }))
cadranPlan.position.z = -0.1
cadranPlan.rotation.y = Math.PI
pendule.add(cadranPlan)
// Deux rayonnages de codes reliés, de part et d'autre du prétoire.
for (const sx of [-1, 1]) {
  const bib = new THREE.Group()
  bib.position.set(sx * 14.6, 0, -4)
  bib.rotation.y = -sx * Math.PI / 2
  TRIBUNAL.add(bib)
  box(7.4, 5.2, 0.6, mat('#7a4a22'), bib, 0, 2.6, 0)
  const DOS = ['#8d2b24', '#2b4f8d', '#1f6a46', '#6b4a1f', '#5a2b6a']
  for (let e = 0; e < 4; e++) {
    box(7.0, 0.14, 0.72, mat('#6f411c'), bib, 0, 0.6 + e * 1.22, 0.1)
    for (let i = 0; i < 26; i++) {
      const h = 0.72 + hash(e * 5.3 + i) * 0.22
      box(0.22, h, 0.5, mat(DOS[(e + i) % 5]), bib, -3.3 + i * 0.265, 0.67 + e * 1.22 + h / 2, 0.14)
    }
  }
}
// Le mur du fond, derrière la présidente : lambris haut à panneaux, corniche,
// frise de la République. C'est le fond de presque tous les plans du débat.
box(34, 0.26, 0.74, mat('#6f411c'), TRIBUNAL, 0, 2.3, -13.95)
for (let i = 0; i < 9; i++) {
  const x = -14.4 + i * 3.6
  if (Math.abs(Math.abs(x) - 10.5) < 2.6) continue
  box(2.9, 3.4, 0.16, mat('#a9682f'), TRIBUNAL, x, 4.2, -13.72)
  box(2.45, 2.95, 0.1, mat('#95591f'), TRIBUNAL, x, 4.2, -13.66)
}
box(34, 0.3, 0.8, mat('#6f411c'), TRIBUNAL, 0, 6.05, -13.9)
// La corniche, et la frise.
box(34, 0.4, 1.0, mat('#e8dcc2'), TRIBUNAL, 0, 11.4, -13.8)
box(34, 0.18, 1.14, mat('#c9a86e'), TRIBUNAL, 0, 11.1, -13.85)
const friseTex = canvasTex(1024, 128, (g) => {
  g.fillStyle = '#e8dcc2'
  g.fillRect(0, 0, 1024, 128)
  g.fillStyle = '#7a5a2a'
  g.font = '900 62px "Figtree Variable", sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('LIBERTÉ  ÉGALITÉ  FRATERNITÉ', 512, 68)
})
const frise = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.0), new THREE.MeshLambertMaterial({ map: friseTex }))
frise.position.set(0, 10.3, -13.55)
TRIBUNAL.add(frise)
// Deux drapeaux, de part et d'autre de l'estrade.
for (const sx of [-1, 1]) {
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 6.4, 8), mat('#6f411c'))
  h.position.set(sx * 6.6, 3.2, -12.6)
  TRIBUNAL.add(h)
  const pointe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat('#ffcc33'))
  pointe.position.set(sx * 6.6, 6.5, -12.6)
  TRIBUNAL.add(pointe)
  for (const [k, c] of ['#2850a8', '#f4f1ea', '#d63a3a'].entries()) {
    const pan = box(0.55, 2.4, 0.06, mat(c), TRIBUNAL, sx * 6.6 + 0.3 + k * 0.55, 5.0, -12.52)
    pan.rotation.y = -0.1
  }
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
  box(1.5, 0.07, 0.44, mat('#e4ddce'), g, -0.25, 1.15, 0.12)
  box(0.9, 0.05, 0.36, mat('#d8cfbd'), g, 0.62, 1.14, 0.16)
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

// Oriane Vasseur, chef d'équipe : c'est elle qu'on juge.
const ORIANE = makeBlocky({ shirt: '#6b4f7e', pants: '#2a2434', skin: '#e0a87e', hair: 'long', hairColor: '#4a2a16' })
// Le tailleur : deux revers sombres et une chemise claire entre les deux.
box(0.22, 0.4, 0.07, mat('#e4ddd0'), ORIANE.body, 0, 1.62, 0.3)
for (const sx of [-1, 1]) {
  const rev = box(0.28, 0.72, 0.08, mat('#4e3a5c'), ORIANE.body, sx * 0.23, 1.46, 0.31)
  rev.rotation.z = sx * 0.16
}
// Les mèches qui encadrent le visage : de face, un chignon ne se voit pas.
for (const sx of [-1, 1]) box(0.17, 0.8, 0.56, mat('#4a2a16'), ORIANE.neck, sx * 0.53, 0.28, -0.04)
scene.add(ORIANE.root)
ORIANE.root.visible = false

// Les deux avocats : les silhouettes de la chaîne, inchangées depuis le début.
// Le procureur, barbu, peau foncée, costume bleu ; l'avocate, blonde, costume noir.
// --------------------------------------------------- la robe d'audience
//
// Les trois robes sont le seul costume du troisième temps : elles tiennent tout
// l'écran pendant quarante secondes, donc elles sont détaillées. Robe longue
// évasée, parements de velours, rabat blanc à deux pans, manches en cloche,
// trente-trois boutons, et l'épitoge sur l'épaule gauche pour l'avocate.
//
// `c`       le personnage renvoyé par makeBlocky
// `drap`    la couleur du drap de la robe
// `velours` la couleur des parements (col, devant, poignets)
// `epitoge` une épitoge d'hermine sur l'épaule gauche
function robe(c, { drap = '#17171d', velours = '#0d0d12', epitoge = false, galon = null } = {}) {
  const D = mat(drap)
  const V = mat(velours)
  const BLANC = mat('#f7f4ee')
  const b = c.body

  // Le corps de la robe : deux volumes, le buste droit et la jupe évasée.
  rbox(1.38, 1.0, 0.78, 0.14, D, b, 0, 1.52, 0)
  rbox(1.6, 1.08, 0.9, 0.16, D, b, 0, 0.62, 0)
  box(1.66, 0.1, 0.96, V, b, 0, 0.12, 0) // l'ourlet, lesté

  // Les parements de velours, de l'épaule à l'ourlet, et le trait de couture.
  rbox(1.3, 0.22, 0.8, 0.1, D, b, 0, 1.9, 0) // la carrure, en drap, pas en velours
  for (const sx of [-1, 1]) {
    box(0.13, 1.76, 0.09, V, b, sx * 0.29, 1.0, 0.42)
    box(0.02, 1.76, 0.1, mat('#33333e'), b, sx * 0.36, 1.0, 0.425)
  }
  // Les boutons, serrés, sur le devant : c'est ce détail qu'on voit en gros plan.
  for (let i = 0; i < 14; i++) {
    const bt = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat('#2e2e38'))
    bt.position.set(0, 1.74 - i * 0.12, 0.455)
    bt.scale.z = 0.6
    b.add(bt)
  }

  // Le col officier, en velours, et le rabat : deux pans blancs sous la gorge.
  box(0.62, 0.15, 0.6, V, b, 0, 1.98, 0.03)
  for (const sx of [-1, 1]) {
    const pan = box(0.15, 0.4, 0.05, BLANC, b, sx * 0.095, 1.62, 0.43)
    pan.rotation.z = sx * 0.05
  }
  box(0.38, 0.09, 0.06, BLANC, b, 0, 1.84, 0.43) // la bande de cou du rabat

  // Les manches en cloche : étroites à l'épaule, larges au poignet.
  c.arms.forEach((arm, i) => {
    rbox(0.63, 0.48, 0.63, 0.12, D, arm, 0, -0.2, 0)
    rbox(0.72, 0.44, 0.7, 0.13, D, arm, 0, -0.6, 0)
    box(0.76, 0.08, 0.74, V, arm, 0, -0.82, 0) // le poignet de velours
    if (galon) box(0.78, 0.035, 0.76, mat(galon), arm, 0, -0.76, 0)
    void i
  })

  // L'épitoge : la bande d'hermine qui pend sur l'épaule gauche.
  if (epitoge) {
    const e = new THREE.Group()
    e.position.set(-0.64, 1.95, 0.12)
    e.rotation.z = 0.12
    b.add(e)
    box(0.26, 0.72, 0.14, D, e, 0, -0.3, 0)
    box(0.3, 0.26, 0.17, BLANC, e, 0, -0.74, 0)
    for (let k = 0; k < 3; k++) box(0.05, 0.1, 0.03, mat('#2a2a32'), e, -0.09 + k * 0.09, -0.8, 0.09)
  }
  // Et le galon de la robe, s'il y en a un (le président en porte un).
  if (galon) for (const sx of [-1, 1]) box(0.06, 1.86, 0.11, mat(galon), b, sx * 0.3, 1.05, 0.43)
}

// Le procureur : la robe rouge du parquet, parements de velours noir. C'est lui
// qu'on voit le plus : barbe taillée, tempes grises, nœud de rabat net.
const PROC = makeBlocky({ shirt: '#7e2126', pants: '#17171d', skin: '#8a5636', hairColor: '#1d120b' })
// Une barbe taillée qui épouse la mâchoire, pas une barre en travers du visage.
box(0.58, 0.2, 0.08, mat('#241609'), PROC.neck, 0, 0.09, 0.375)
for (const sx of [-1, 1]) box(0.09, 0.3, 0.1, mat('#241609'), PROC.neck, sx * 0.3, 0.16, 0.36)
robe(PROC, { drap: '#7e2126', velours: '#2a0c10' })
scene.add(PROC.root)
PROC.root.visible = false

// L'avocate : la robe noire et l'épitoge d'hermine. Chignon bas, pas de mèche
// qui traîne : la silhouette doit rester nette de dos comme de face.
const DEF = makeBlocky({ shirt: '#17171d', pants: '#15151a', skin: '#f6d2b5', hair: 'bun', hairColor: '#c9a648' })
robe(DEF, { drap: '#17171d', velours: '#09090d', epitoge: true })
scene.add(DEF.root)
DEF.root.visible = false

// La présidente : robe noire, galon rouge, rabat blanc.
const JUGE = makeBlocky({ shirt: '#17171d', pants: '#15151a', skin: '#f2c49b', hair: 'bun', hairColor: '#6b6b74' })
robe(JUGE, { drap: '#17171d', velours: '#09090d', galon: '#b4252b' })
scene.add(JUGE.root)
JUGE.root.visible = false

// L'équipe : six silhouettes en noir, cagoulées. Géométries mutualisées.
const EQUIPE = []
for (let i = 0; i < 6; i++) {
  const b = makeBlocky({
    shirt: '#39414f',
    pants: '#272e3a',
    skin: '#3d4350',
    hair: 'short',
    hairColor: '#272e3a',
    face: { eyes: 'half', brows: 'angry', mouth: 'flat', blush: false },
  })
  box(0.84, 0.44, 0.1, mat('#272e3a'), b.neck, 0, 0.1, 0) // la cagoule, jusqu'au col
  scene.add(b.root)
  b.root.visible = false
  EQUIPE.push(b)
}

// Le public du prétoire, et deux gendarmes.
const PUBLIC = []
for (let i = 0; i < 8; i++) {
  const p = makeBlocky({
    shirt: PAL[(i * 3) % PAL.length],
    pants: i % 2 ? '#2b2f3a' : '#3a3240',
    skin: SKINS[(i * 2) % SKINS.length],
    hair: i % 3 === 0 ? 'long' : i % 3 === 1 ? 'bun' : 'short',
    hairColor: ['#1d140e', '#4a3220', '#6b6b74', '#2b1d14'][i % 4],
  })
  scene.add(p.root)
  p.root.visible = false
  PUBLIC.push(p)
}
const GEND = []
for (let i = 0; i < 2; i++) {
  const g = makeBlocky({ shirt: '#1d2a40', pants: '#141c2c', skin: SKINS[i], hairColor: '#1d140e', hat: true })
  box(0.34, 0.16, 0.08, mat('#d9c56a'), g.body, -0.3, 1.5, 0.29) // l'écusson
  scene.add(g.root)
  g.root.visible = false
  GEND.push(g)
}

const CAST = [ORIANE, PROC, DEF, JUGE, ...EQUIPE, ...PUBLIC, ...GEND]

// =============================================================== le gros chiffre
//
// Le montant du casse, posé à l'écran : vert fluo, contour noir. Pas de compteur
// qui monte — c'est écarté — juste un chiffre qui claque.

// =============================================================== les plans

const hide = () => {
  for (const c of CAST) {
    c.root.visible = false
    c.root.rotation.x = 0
  }
  CASINO.visible = false
  QUAI.visible = false
  COFFRE.visible = false
  PARKING.visible = false
  SECU.visible = false
  TRIBUNAL.visible = false
  JETON.visible = false
  MAIN.visible = false
  CLES.visible = false
  GRAND_ECRAN.visible = false
  ENSEIGNE.visible = true
  BUTIN.visible = true
  CAMIONNETTE.position.z = 0
  faisceau.position.z = 4.2
  faisceau.target.position.z = 24
  neonCasino.intensity = 0
  lampeTable.intensity = 0
  neonRouge.intensity = 0
  rasantCyan.intensity = 0
  rasantMagenta.intensity = 0
  for (const l of NEON_LIGHTS) l.intensity = 0
  neonQuai.intensity = 0
  secoursQuai.intensity = 0
  sodiumQuai.intensity = 0
  rimQuai.intensity = 0
  faceQuai.intensity = 0
  neonCoffre.intensity = 0
  orCoffre.intensity = 0
  cleCoffre.intensity = 0
  froidCoffre.intensity = 0
  faisceau.intensity = 0
  for (const l of LAMPES_PARK) l.intensity = 0
  lueurSecu.intensity = 0
  bleuSecu.intensity = 0
  ouvreCoffre(0)
}
const show = (...cs) => cs.forEach((c) => (c.root.visible = true))
/** Pose assise : on casse les cuisses vers l'avant après update(). */
const assis = (c, t, st) => {
  c.update(t, st)
  c.legs[0].rotation.x = -1.5
  c.legs[1].rotation.x = -1.5
}
/** La porte du coffre : k de 0 (fermée) à 1 (ouverte vers la salle). */
function ouvreCoffre(k) {
  battant.rotation.y = k * 1.25
}
/** La salle des machines, néons allumés, néon rouge au fond. */
function interieur() {
  ambiance('nuit')
  scene.background = SKY.interieur
}
function nuitCasino() {
  interieur()
  CASINO.visible = true
  hemi.intensity = 1.1
  hemi.color.set(0xc08ab0)
  hemi.groundColor.set(0x5a1420)
  neonCasino.intensity = 22
  lampeTable.intensity = 20
  neonRouge.intensity = 24
  // Les tubes du plafond et les deux rasants : c'est eux qui donnent la couleur.
  rasantCyan.intensity = 20
  rasantMagenta.intensity = 20
  for (const l of NEON_LIGHTS) l.intensity = 13
}
/** Le quai, la nuit : un néon froid et la lampe de secours rouge. */
function nuitQuai() {
  interieur()
  QUAI.visible = true
  hemi.intensity = 0.9
  hemi.color.set(0x8ab4d8)
  hemi.groundColor.set(0x1c3a34)
  neonQuai.intensity = 14
  secoursQuai.intensity = 10
  sodiumQuai.intensity = 16
  rimQuai.intensity = 15
  faceQuai.intensity = 13
}
/** Le sous-sol : lumière de néon blanche, dure. */
function sousSol() {
  interieur()
  COFFRE.visible = true
  hemi.intensity = 0.95
  hemi.color.set(0x9fc8e8)
  hemi.groundColor.set(0x1d3340)
  neonCoffre.intensity = 26
  cleCoffre.intensity = 14
  froidCoffre.intensity = 18
}
/** Le parking, la nuit, phares allumés. */
function nuitParking() {
  ambiance('nuit')
  PARKING.visible = true
  hemi.intensity = 1.0
  hemi.color.set(0x9fb6e8)
  hemi.groundColor.set(0x3a3048)
  moon.intensity = 1.5
  moon.color.set(0xcfe0ff)
  faisceau.intensity = 40
  for (const l of LAMPES_PARK) l.intensity = 9
}
/** Le poste de sécurité : la seule lumière vient des écrans. */
function posteSecu() {
  interieur()
  SECU.visible = true
  hemi.intensity = 0.7
  hemi.color.set(0x7fb0d8)
  hemi.groundColor.set(0x121a24)
  lueurSecu.intensity = 14
  bleuSecu.intensity = 12
}
/** L'équipe en file, dans la salle des machines : ils marchent, ils ne courent pas. */
function equipeMarche(t, { x0 = -12, z = -4, pas = 2.3, av = 1.9, n = 6 } = {}) {
  for (let i = 0; i < n; i++) {
    const b = EQUIPE[i]
    b.root.visible = true
    const ph = t * 2.1 + i * 0.9
    b.update(t, {
      x: x0 + i * pas + t * av,
      z: z + (i % 2) * 0.7,
      ry: Math.PI / 2,
      armR: [Math.sin(ph) * 0.5 - 0.1, 0.12],
      armL: [-Math.sin(ph) * 0.5 - 0.1, -0.12],
      walk: ph,
      headYaw: Math.sin(t * 0.7 + i) * 0.14,
      face: { eyes: 'half', brows: 'angry', mouth: 'flat', blush: false },
      blinkSeed: i * 1.1,
    })
  }
}
/** Deux membres de l'équipe devant la porte forte, l'un à la roue, l'autre aux clés. */
function equipeCoffre(t, { ouverte = 0 } = {}) {
  const [a, b] = EQUIPE
  a.root.visible = true
  b.root.visible = true
  const g = Math.sin(t * 2.4) * 0.3 + 0.3
  a.update(t, { x: 1.6, z: -7.6, ry: Math.PI, armR: [-1.5 - g * 0.3, 0.45], armL: [-1.4 - g * 0.3, -0.35], headPitch: -0.05, face: { eyes: 'half', brows: 'angry', blush: false } })
  b.update(t, { x: -1.1, z: -7.2, ry: Math.PI - 0.5, armR: [-1.3, 0.3], armL: [-0.5, -0.2], headYaw: 0.3, face: { eyes: 'half', brows: 'angry', blush: false } })
  ouvreCoffre(ouverte)
}
/** L'équipe qui charge la camionnette, au parking. */
function equipeCharge(t, n = 4) {
  for (let i = 0; i < n; i++) {
    const b = EQUIPE[i]
    b.root.visible = true
    const ph = t * 2.6 + i * 1.4
    const sw = Math.sin(ph) * 0.5 + 0.5
    b.update(t, {
      x: -2.6 + i * 1.5,
      z: -4.2 + sw * 1.2,
      ry: Math.PI + Math.sin(ph * 0.5) * 0.4,
      armR: [-1.45, 0.42],
      armL: [-1.45, -0.42],
      headPitch: 0.14,
      walk: ph,
      face: { eyes: 'half', brows: 'angry', blush: false },
      blinkSeed: i * 1.7,
    })
  }
}
/** Le public du prétoire, sur les bancs. */
function publicAssis(t) {
  PUBLIC.forEach((p, i) => {
    p.root.visible = true
    assis(p, t, { x: (i < 4 ? -1 : 1) * 5.6 + (((i * 2.7) % 3) - 1) * 2.7, y: 0.42, z: 10 + (i % 3) * 2.6, ry: Math.PI + Math.sin(i) * 0.1, armR: [-0.3, 0.1], armL: [-0.3, 0.1], headYaw: Math.sin(t * 0.5 + i) * 0.1, face: { brows: i % 2 ? 'worried' : 'neutral' }, blinkSeed: i * 0.7 })
  })
}
/** Oriane dans le box, assise, droite. */
function orianeBox(t, face = { brows: 'focus', mouth: 'flat' }) {
  show(ORIANE)
  assis(ORIANE, t, { x: 0, y: 0, z: 2.6, ry: Math.PI, armR: [-0.3, 0.1], armL: [-0.3, 0.1], headPitch: 0.06, face })
  ORIANE.legs[0].rotation.x = 0
  ORIANE.legs[1].rotation.x = 0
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
function push(t, sh, a, b, tg, roll = 0, amp = 0.9, keyI = 5) {
  const k = ease.io3(clamp((t - sh.t0) / Math.max(0.2, sh.t1 - sh.t0)))
  const [hx, hy] = hand(t, amp)
  lookCam(lerp(a[0], b[0], k) + hx, lerp(a[1], b[1], k) + hy, lerp(a[2], b[2], k), tg[0], tg[1], tg[2], roll)
  key.position.set(camera.position.x, camera.position.y + 1.4, camera.position.z)
  key.intensity = keyI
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
/** Les positions de caméra du débat, reprises de « cantiniere-3d », tournée en
 *  42 mm : ici l'objectif est à 62, donc on rapproche tout de 0,63. */
const K62 = 0.81
const serre = (o) => {
  const p = (v) => [o.t[0] + (v[0] - o.t[0]) * K62, o.t[1] + (v[1] - o.t[1]) * K62, o.t[2] + (v[2] - o.t[2]) * K62]
  return { ...o, a: p(o.a), b: p(o.b) }
}
const CAMS = Object.fromEntries(
  Object.entries({
    p1: { a: [-1.27, 2.63, 0.51], b: [-0.94, 2.58, -0.23], t: [3.9, 2.34, -4.0] },
    p2: { a: [-0.12, 1.75, -0.47], b: [0.21, 1.78, -1.13], t: [3.9, 2.3, -4.0], roll: -0.025 },
    p3: { a: [-1.95, 2.46, -2.05], b: [-1.76, 2.42, -2.52], t: [3.9, 2.34, -4.0] },
    p4: { a: [1.11, 3.25, -0.97], b: [1.44, 3.15, -1.46], t: [3.9, 2.3, -4.0], roll: 0.03 },
    p5: { a: [0.5, 2.6, -0.8], b: [0.9, 2.54, -1.4], t: [3.9, 2.4, -4.0], roll: -0.035 },
    d1: { a: [1.27, 2.63, 0.51], b: [0.94, 2.58, -0.23], t: [-3.9, 2.34, -4.0] },
    d2: { a: [0.12, 1.75, -0.47], b: [-0.21, 1.78, -1.13], t: [-3.9, 2.3, -4.0], roll: 0.025 },
    d3: { a: [1.95, 2.46, -2.05], b: [1.76, 2.42, -2.52], t: [-3.9, 2.34, -4.0] },
    d4: { a: [-1.11, 3.25, -0.97], b: [-1.44, 3.15, -1.46], t: [-3.9, 2.3, -4.0], roll: -0.03 },
    d5: { a: [-0.5, 2.6, -0.8], b: [-0.9, 2.54, -1.4], t: [-3.9, 2.4, -4.0], roll: 0.035 },
  }).map(([k, v]) => [k, serre(v)]),
)
/** Un plan d'audience : le plaidant, l'autre avocat de dos, le juge, Oriane, le public. */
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
  orianeBox(t)
  publicAssis(t)
}

const SHOTS = {
  // 1 · Le jeton, en macro : l'objet de l'affaire, vu de très près.
  jeton(t, u, sh) {
    nuitCasino()
    JETON.visible = true
    JETON.position.set(-6.5 + u * 0.35, 1.26, 10.1)
    JETON.rotation.z = -t * 7.5
    JETON.rotation.y = 0.25
    push(t, sh, [-6.3, 1.46, 11.35], [-6.1, 1.42, 11.15], [-6.42, 1.25, 10.1], 0.05, 1.1, 9)
  },
  // 2 · L'enseigne, de près : on sait où on est en un dixième de seconde.
  enseigne(t, u, sh) {
    nuitCasino()
    push(t, sh, [0.4, 2.1, -5.4], [-0.25, 2.2, -6.3], [0, 4.1, -19.5], -0.03, 1.1, 4)
  },
  // 3 · Une main gantée sur le clavier : le code, qu'ils ont.
  clavier(t, u, sh) {
    nuitQuai()
    MAIN.visible = true
    const tap = Math.floor(t * 4) % 3
    MAIN.position.set(2.26, 1.62 - tap * 0.16, -8.0 + Math.sin(t * 9) * 0.015)
    MAIN.rotation.set(0.1, -0.5, 0.35)
    push(t, sh, [2.02, 1.56, -6.95], [2.0, 1.53, -7.12], [1.9, 1.5, -8.28], 0.04, 1.2, 9)
  },
  // 4 · Six silhouettes dans le néon rouge : le signe du drame.
  six(t, u, sh) {
    nuitQuai()
    secoursQuai.intensity = 26
    neonQuai.intensity = 5
    for (let i = 0; i < 6; i++) {
      const b = EQUIPE[i]
      b.root.visible = true
      const ph = t * 2.0 + i * 0.85
      b.update(t, { x: -4.2 + i * 1.6, z: -6.2 + (i % 2) * 0.8 + u * 0.5, ry: 0.1 + Math.sin(t * 0.4 + i) * 0.1, armR: [Math.sin(ph) * 0.35 - 0.1, 0.1], armL: [-Math.sin(ph) * 0.35 - 0.1, -0.1], walk: ph, face: { eyes: 'half', brows: 'angry', blush: false }, blinkSeed: i })
    }
    push(t, sh, [0.8, 2.25, 0.9], [0.3, 2.3, 0.0], [0, 1.45, -6.2], 0.02, 1.0, 3)
  },
  // 5 · La révélation du décor entier, à plat, sans inclinaison.
  salle(t, u, sh) {
    nuitCasino()
    push(t, sh, [0, 3.5, 15.0], [0, 3.45, 13.2], [0, 2.5, -6], 0, 0.8, 5)
  },
  // 6 · Ils traversent la salle des machines, sans courir.
  traversee(t, u, sh) {
    nuitCasino()
    equipeMarche(t - sh.t0, { x0: -5.2, z: -2.4, pas: 1.9, av: 1.4 })
    push(t, sh, [-0.6, 2.4, 4.4], [1.4, 2.3, 3.6], [0.2, 1.5, -2.2], -0.02, 1.0, 16)
  },
  // 7 · La descente au sous-sol.
  escalier(t, u, sh) {
    sousSol()
    for (let i = 0; i < 3; i++) {
      const b = EQUIPE[i]
      b.root.visible = true
      const ph = t * 2.3 + i * 1.1
      b.update(t, { x: -0.8 + i * 0.8, y: 1.3 - i * 0.42 - u * 0.3, z: 6.4 + i * 1.1 - u * 0.45, ry: Math.PI, armR: [-0.3, 0.2], armL: [-0.3, -0.2], walk: ph, headPitch: 0.18, face: { eyes: 'half', brows: 'angry', blush: false } })
    }
    push(t, sh, [3.9, 2.6, 1.2], [3.5, 2.5, 0.7], [0, 1.2, 6.4], 0.04, 1.1, 9)
  },
  // 8 · La porte du coffre, deux serrures : « deux clés et un code ».
  porte(t, u, sh) {
    sousSol()
    equipeCoffre(t, { ouverte: 0 })
    push(t, sh, [1.4, 2.3, -4.9], [1.5, 2.2, -5.5], [1.5, 2.3, -9.1], -0.03, 1.0, 7)
  },
  // 9 · Les deux clés, en macro, qui tournent.
  cles(t, u, sh) {
    sousSol()
    CLES.visible = true
    CLES.position.set(1.5, 2.45, -8.75)
    CLES.rotation.set(0.1, 0.2, 1.57 + Math.min(1.6, u * 2.2))
    push(t, sh, [1.56, 2.58, -7.9], [1.53, 2.52, -8.05], [1.5, 2.45, -8.8], 0.07, 1.5, 8)
  },
  // 10 · Le butin : des rangées de liasses et des lingots. Le cadre est plein.
  tresor(t, u, sh) {
    sousSol()
    orCoffre.intensity = 9
    cleCoffre.intensity = 26
    equipeCoffre(t, { ouverte: 1 })
    push(t, sh, [0.6, 2.9, 4.2], [0.2, 2.7, 2.4], [0, 1.6, -5.6], 0.02, 0.9, 11)
  },
  // 11 · La camionnette de blanchisserie, chargée.
  camionnette(t, u, sh) {
    nuitParking()
    equipeCharge(t)
    push(t, sh, [-4.6, 2.5, -7.4], [-3.6, 2.3, -6.4], [0, 1.7, -2.0], -0.025, 1.0, 6)
  },
  // 12 · Elle s'en va : zéro heure onze.
  depart(t, u, sh) {
    nuitParking()
    const av = ease.in2 ? ease.in2(clamp(u / 1.6)) * 14 : clamp(u / 1.6) ** 2 * 14
    CAMIONNETTE.position.z = av
    faisceau.position.z = 4.2 + av
    faisceau.target.position.z = 24 + av
    push(t, sh, [-8.6, 2.5, -6.0], [-9.2, 2.6, -6.8], [-0.6 + u * 4.5, 1.4, 1.5 + u * 7.0], 0.03, 1.1, 8)
  },
  // 13 · Le mur des quarante-six écrans : la preuve, et le vice.
  murecrans(t, u, sh) {
    posteSecu()
    push(t, sh, [0, 4.7, 1.0], [0, 4.7, -0.2], [0, 4.7, -7.6], 0, 0.8, 4)
  },
  // 14 · Oriane Vasseur, interpellée, entre deux gendarmes.
  oriane(t, u, sh) {
    // les gendarmes restent en retrait : leurs bras passaient devant l'objectif
    nuitParking()
    faisceau.intensity = 0
    show(ORIANE, ...GEND)
    ORIANE.update(t, { x: -7.0, z: 1.0, ry: 0.1, armR: [-0.95, 0.5], armL: [-0.95, -0.5], headPitch: 0.04, face: { eyes: 'half', brows: 'sad', mouth: 'flat' } })
    GEND.forEach((g, i) => {
      g.update(t, { x: -7.0 + (i ? 1.15 : -1.15), z: 0.1, ry: 0.1 - (i ? 0.34 : -0.34), armR: [-0.1, 0.12], armL: [-0.1, -0.12], headYaw: (i ? -1 : 1) * 0.3, face: { brows: 'neutral' } })
    })
    push(t, sh, [-6.7, 1.8, 4.3], [-6.9, 1.78, 3.9], [-7.0, 1.65, 1.0], -0.02, 1.0, 11)
  },
  // 15 · Le carton qui claque : elle risquait dix ans.
  carton(t, u, sh) {
    nuitParking()
    faisceau.intensity = 0
    show(ORIANE)
    ORIANE.update(t, { x: -7.0, z: 1.0, ry: 0.06, armR: [-0.18, 0.16], armL: [-0.18, -0.16], face: { eyes: 'half', brows: 'sad', mouth: 'flat' } })
    push(t, sh, [-6.95, 1.84, 3.05], [-7.0, 1.82, 2.85], [-7.0, 1.76, 1.0], 0.02, 0.8, 11)
  },
  // 16 · Le prétoire : le procureur, qui tient le dossier le plus simple de sa vie.
  pretoire(t, u, sh) {
    audience(t, u, 'pretoire', 'p1', 0.6, { brows: 'focus', mouth: 'open' })
  },
  p1b(t, u, sh) {
    audience(t, u, 'p1b', 'p2', 0.9, { brows: 'focus', mouth: 'open' })
  },
  p1c(t, u, sh) {
    audience(t, u, 'p1c', 'p4', 1.0, { brows: 'neutral', mouth: 'open' })
  },
  // 19 · L'avocate pose sa question : la faille commence là.
  d1(t, u, sh) {
    audience(t, u, 'd1', 'd1', 0.5, { brows: 'focus', mouth: 'open' })
  },
  // 20 · « Cinq ans. » C'est le procureur qui donne le chiffre.
  p2(t, u, sh) {
    audience(t, u, 'p2', 'p5', 0.2, { brows: 'neutral', mouth: 'open' })
  },
  d2(t, u, sh) {
    audience(t, u, 'd2', 'd2', 0.8, { brows: 'focus', mouth: 'open' })
  },
  d2b(t, u, sh) {
    audience(t, u, 'd2b', 'd4', 1.0, { brows: 'focus', mouth: 'open' })
  },
  d3(t, u, sh) {
    audience(t, u, 'd3', 'd3', 0.9, { brows: 'focus', mouth: 'open' })
  },
  // 24 · « Quatorze mois sans autorisation » : on revient au mur d'écrans.
  d3b(t, u, sh) {
    posteSecu()
    GRAND_ECRAN.visible = true
    GRAND_ECRAN.position.set(0, 2.9, -6.4)
    push(t, sh, [0.3, 2.95, -1.2], [0, 2.92, -1.8], [0, 2.9, -6.3], 0.02, 0.9, 3)
  },
  p3(t, u, sh) {
    audience(t, u, 'p3', 'p3', 0.7, { brows: 'worried', mouth: 'open' })
  },
  d4(t, u, sh) {
    audience(t, u, 'd4', 'd5', 1.0, { brows: 'focus', mouth: 'open' })
  },
  d4b(t, u, sh) {
    audience(t, u, 'd4b', 'd2', 0.6, { brows: 'neutral', mouth: 'open' })
  },
  // 28 · Le procureur, battu : « à cause d'un formulaire ».
  p4(t, u, sh) {
    audience(t, u, 'p4', 'p2', 0.4, { brows: 'worried', mouth: 'flat' })
  },
  // 29 · Elle sort libre : le box vide, puis elle, debout, de face.
  libre(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    show(ORIANE)
    ORIANE.update(t, { x: 0, z: 2.0, ry: Math.PI + 0.06, armR: [-0.22, 0.14], armL: [-0.22, -0.14], headPitch: -0.03, face: { eyes: 'open', brows: 'up', mouth: 'flat' } })
    publicAssis(t)
    const [hx, hy] = hand(t, 0.9)
    const k = ease.io3(clamp(u / Math.max(0.2, sh.t1 - sh.t0)))
    lookCam(hx, lerp(2.5, 2.35, k) + hy, lerp(-1.9, -1.4, k), 0, 2.15, 2.0, 0.02)
    key.position.set(camera.position.x, camera.position.y + 1.2, camera.position.z)
    key.intensity = 9
  },
  // 30 · Les douze millions, jamais retrouvés : le coffre, vide.
  millions(t, u, sh) {
    sousSol()
    cleCoffre.intensity = 26
    BUTIN.visible = false
    ouvreCoffre(1)
    push(t, sh, [0.4, 2.5, 2.2], [0, 2.35, 0.8], [0, 1.4, -5.8], 0.02, 0.9, 8)
  },
  // 31 · La question, sur le prétoire vide : c'est au spectateur de parler.
  question(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    publicAssis(t)
    const [hx, hy] = hand(t, 0.7)
    const k = ease.io3(clamp(u / Math.max(0.2, sh.t1 - sh.t0)))
    lookCam(hx, lerp(2.9, 2.7, k) + hy, lerp(7.0, 5.4, k), 0, 1.45, -6.5, 0)
    key.position.set(camera.position.x, camera.position.y + 1.2, camera.position.z)
    key.intensity = 7
  },
}

// ============================================================= les étiquettes

// L'ouverture : trois titres courts, un par coupe, jamais une pastille tenue 5 s.
tag('title', 'ILS AVAIENT LES CODES', { t0: 0.12, t1: SHOT.clavier.t0, y: 400, from: 2.2 })
tag('title', 'ET LES DEUX CLÉS', { t0: SHOT.clavier.t0 + 0.04, t1: SHOT.six.t0, y: 400, from: 2.2 })
tag('title', 'ILS SONT RESSORTIS LIBRES', { t0: SHOT.six.t0 + 0.04, t1: SHOT.salle.t0, y: 400, from: 2.2 })

tag('stamp', '23 H 40', { t0: SHOT.salle.t0 + 0.05, t1: SHOT.escalier.t0, y: 420, rot: -5, from: 2.4 })
tag('label dark', 'SALLE DES COFFRES · SOUS-SOL', { t0: SHOT.porte.t0 + 0.06, t1: SHOT.tresor.t0, y: 1420, rot: -2 })
tag('counter green', '12 000 000 €', { t0: W('06', 'millions') - 0.05, t1: SHOT.depart.t0, y: 300, from: 1.4 })
tag('stamp', '0 H 11', { t0: SHOT.depart.t0 + 0.05, t1: SHOT.murecrans.t0, y: 420, rot: 4, from: 2.4 })
tag('label red', '46 CAMÉRAS', { t0: SHOT.murecrans.t0 + 0.07, t1: SHOT.oriane.t0, y: 1430, rot: 2, from: 2.3 })
tag('label dark', 'ORIANE VASSEUR · 34 ANS', { t0: SHOT.oriane.t0 + 0.08, t1: SHOT.carton.t0, y: 1420, rot: -2 })
tag('title', 'ELLE RISQUAIT 10 ANS.<br>ELLE EST RESSORTIE LIBRE.', { t0: SHOT.carton.t0 + 0.05, t1: SHOT.pretoire.t0, y: 760, from: 2.4 })
tag('label yellow', 'PÉRIMÉE DEPUIS 14 MOIS', { t0: W('13', 'expire') - 0.05, t1: SHOT.d3b.t0, y: 1420, rot: 2 })
tag('label red', '46 CAMÉRAS ILLÉGALES', { t0: SHOT.d3b.t0 + 0.07, t1: SHOT.p3.t0, y: 1430, rot: -2, from: 2.3 })
tag('label dark', 'PREUVES ÉCARTÉES', { t0: W('16', 'illegales') - 0.05, t1: SHOT.p4.t0, y: 1420, rot: 2 })
tag('counter green', '12 000 000 €', { t0: SHOT.millions.t0 + 0.06, t1: SHOT.question.t0, y: 300, from: 1.4 })
tag('title', 'JUSTICE,<br>OU SCANDALE&nbsp;?', { t0: W('19', 'scandale') - 0.05, t1: C.duration + 1, y: 700, from: 2.3 })

// ================================================================== seek

/** Les coupes qui portent un éclair blanc : un changement de lieu ou de ton. */
const FLASHS = ['jeton', 'clavier', 'six', 'salle', 'escalier', 'cles', 'tresor', 'camionnette', 'murecrans', 'oriane', 'carton', 'pretoire', 'd1', 'd3b', 'p3', 'libre', 'millions', 'question'].map((id) => SHOT[id].t0)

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
  for (const tx of [enseigneTex, clavierTex, flancTex, survTex, ...videTexs, panTex]) tx.needsUpdate = true
  seek(0)
})()
window.__promo = { ready, seek, duration: C.duration, fps: FPS }
