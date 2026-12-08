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

const CASINO = new THREE.Group()
scene.add(CASINO)

// La moquette à motifs, rouge sombre : la couleur du lieu.
const moquette = canvasTex(128, 128, (g) => {
  g.fillStyle = '#5b1620'
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = '#6e1d28'
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) g.fillRect(i * 14, j * 14, 14, 14)
  g.fillStyle = '#8a2733'
  for (let i = 0; i < 70; i++) g.fillRect(rng(i * 3.1) * 128, rng(i * 7.7) * 128, 3, 3)
})
moquette.repeat.set(8, 8)
const solCasino = new THREE.Mesh(new THREE.BoxGeometry(44, 0.4, 40), mat('#ffffff', { map: moquette }))
solCasino.position.y = -0.2
solCasino.receiveShadow = true
CASINO.add(solCasino)

// Les murs : lambris sombre, et un plafond bas pour que ça pèse.
box(44, 7, 0.5, mat('#2a1a1e'), CASINO, 0, 3.3, -20)
box(0.5, 7, 40, mat('#2a1a1e'), CASINO, -22, 3.3, 0)
box(0.5, 7, 40, mat('#2a1a1e'), CASINO, 22, 3.3, 0)
box(44, 0.4, 40, mat('#1a1014'), CASINO, 0, 6.9, 0)

// Les machines à sous : quatre rangées. Un cadre vide est un cadre raté,
// donc on en met beaucoup et on mutualise les géométries.
const MACHINES = []
const corpsG = new RoundedBoxGeometry(1.1, 1.9, 0.9, 2, 0.1)
const ecranG = new THREE.PlaneGeometry(0.86, 0.72)
const MACH_COL = ['#c9342f', '#1f6fb0', '#d8a32a', '#2f9a62', '#8b3fae']
for (let r = 0; r < 4; r++) {
  for (let i = 0; i < 11; i++) {
    const m = new THREE.Group()
    const col = MACH_COL[(r + i) % MACH_COL.length]
    const corps = new THREE.Mesh(corpsG, mat(col))
    corps.position.y = 0.95
    corps.castShadow = true
    m.add(corps)
    box(1.2, 0.3, 1.0, mat('#1d1418'), m, 0, 2.05, 0)
    // l'écran, lumineux : c'est lui qui remplit le cadre
    const e = new THREE.Mesh(ecranG, mat('#ffd34d', { emissive: '#ffb21e', emissiveIntensity: 2.2 }))
    e.position.set(0, 1.3, 0.47)
    m.add(e)
    box(0.9, 0.12, 0.34, mat('#f0e6c8'), m, 0, 0.66, 0.4)
    box(0.07, 0.07, 0.3, mat('#d8d2c4'), m, 0.62, 1.1, 0.1)
    const tab = box(0.2, 0.2, 0.12, mat('#e23c2f', { emissive: '#e23c2f', emissiveIntensity: 1.4 }), m, 0.66, 1.26, 0.1)
    tab.rotation.z = 0.3
    m.position.set(-16 + i * 3.2, 0, -12 + r * 5.6)
    m.rotation.y = r % 2 ? Math.PI : 0
    MACHINES.push(m)
    CASINO.add(m)
  }
}

// La table de jeu, au premier plan : le tapis vert et les jetons.
const TABLE = new THREE.Group()
CASINO.add(TABLE)
TABLE.position.set(-6.5, 0, 9.5)
const feutre = canvasTex(256, 256, (g) => {
  g.fillStyle = '#17623a'
  g.fillRect(0, 0, 256, 256)
  g.fillStyle = '#12542f'
  for (let i = 0; i < 400; i++) g.fillRect(rng(i * 1.7) * 256, rng(i * 3.3) * 256, 2, 2)
  g.strokeStyle = '#e8d9a8'
  g.lineWidth = 3
  g.beginPath()
  g.arc(128, 210, 90, Math.PI, 0)
  g.stroke()
})
const plateau = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.18, 2.4), mat('#ffffff', { map: feutre }))
plateau.position.y = 1.0
plateau.receiveShadow = true
TABLE.add(plateau)
box(4.9, 0.22, 2.7, mat('#4a2a1c'), TABLE, 0, 0.88, 0)
for (const [dx, dz] of [[-2, -1], [2, -1], [-2, 1], [2, 1]]) box(0.2, 0.9, 0.2, mat('#3a2016'), TABLE, dx, 0.45, dz)
// Les piles de jetons : rouges, bleus, noirs.
const JETONS = []
const jetonG = new THREE.CylinderGeometry(0.17, 0.17, 0.035, 18)
const JET_COL = ['#c9342f', '#1f6fb0', '#1a1a20', '#e2e2e8']
for (let p = 0; p < 10; p++) {
  const h = 4 + Math.round(rng(p * 5.1) * 7)
  for (let k = 0; k < h; k++) {
    const j = new THREE.Mesh(jetonG, mat(JET_COL[p % JET_COL.length]))
    j.position.set(-1.7 + p * 0.38, 1.12 + k * 0.037, -0.5 + ((p * 0.31) % 1) * 0.9)
    j.castShadow = true
    TABLE.add(j)
    JETONS.push(j)
  }
}
// Le jeton du premier plan, celui qui roule : il vit à part.
const JETON = new THREE.Group()
scene.add(JETON)
const jRoule = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 22), mat('#c9342f'))
jRoule.rotation.x = Math.PI / 2
JETON.add(jRoule)
const jBord = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 6, 22), mat('#f2eadf'))
JETON.add(jBord)

// Les néons du plafond, et la lampe qui tombe sur la table.
const neonCasino = new THREE.PointLight(0xffc96b, 0, 56, 1.6)
neonCasino.position.set(0, 6.0, -2)
CASINO.add(neonCasino)
const lampeTable = new THREE.PointLight(0xfff0cc, 0, 18, 2.0)
lampeTable.position.set(-6.5, 3.4, 9.5)
CASINO.add(lampeTable)
// Un néon rouge d'enseigne, au fond : la couleur du braquage.
const neonRouge = new THREE.PointLight(0xff2a3a, 0, 40, 1.8)
neonRouge.position.set(0, 3.2, -17)
CASINO.add(neonRouge)

// L'enseigne « GRAND-PHARE », au mur du fond.
const enseigneTex = canvasTex(1024, 256, (g) => {
  g.fillStyle = '#140a0e'
  g.fillRect(0, 0, 1024, 256)
  g.font = '900 120px "Figtree Variable", sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.shadowColor = '#ff3a46'
  g.shadowBlur = 40
  g.fillStyle = '#ff6b72'
  g.fillText('GRAND-PHARE', 512, 100)
  g.shadowBlur = 0
  g.font = '700 54px "Figtree Variable", sans-serif'
  g.fillStyle = '#ffd34d'
  g.fillText('CASINO', 512, 196)
})
const ENSEIGNE = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.25), new THREE.MeshBasicMaterial({ map: enseigneTex }))
ENSEIGNE.position.set(0, 4.3, -19.6)
CASINO.add(ENSEIGNE)

// ============================================================= le quai
//
// Un quai de livraison : une porte métallique, un clavier à code, un néon.

const QUAI = new THREE.Group()
scene.add(QUAI)

const betonTex = canvasTex(128, 128, (g) => {
  g.fillStyle = '#4a4a52'
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = '#52525c'
  for (let i = 0; i < 160; i++) g.fillRect(rng(i * 2.3) * 128, rng(i * 5.9) * 128, 4, 3)
})
betonTex.repeat.set(6, 6)
const solQuai = new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 24), mat('#ffffff', { map: betonTex }))
solQuai.position.y = -0.2
solQuai.receiveShadow = true
QUAI.add(solQuai)
box(30, 9, 0.6, mat('#3e3e46'), QUAI, 0, 4.3, -9)
box(0.6, 9, 24, mat('#36363e'), QUAI, -15, 4.3, 0)

// La porte roulante, et son encadrement.
const PORTE_QUAI = new THREE.Group()
QUAI.add(PORTE_QUAI)
PORTE_QUAI.position.set(0, 0, -8.6)
const rideauTex = canvasTex(64, 256, (g) => {
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 ? '#6a6a74' : '#5c5c66'
    g.fillRect(0, i * 16, 64, 16)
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

// Des palettes et des caisses, pour remplir : un quai n'est jamais nu.
for (let i = 0; i < 7; i++) {
  const x = -12 + ((i * 3.7) % 20)
  const z = -6 + ((i * 2.9) % 9)
  box(1.5, 0.16, 1.1, mat('#8a6a42'), QUAI, x, 0.08, z)
  const n = 1 + Math.round(rng(i * 4.3) * 2)
  for (let k = 0; k < n; k++) box(1.2, 0.8, 0.9, mat(k % 2 ? '#b5905c' : '#a6834f'), QUAI, x, 0.56 + k * 0.82, z)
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
  g.fillStyle = '#6f7278'
  g.fillRect(0, 0, 128, 128)
  g.strokeStyle = '#5c5f65'
  g.lineWidth = 4
  g.strokeRect(0, 0, 128, 128)
  g.strokeRect(0, 0, 64, 64)
})
dalleTex.repeat.set(5, 5)
const solCoffre = new THREE.Mesh(new THREE.BoxGeometry(22, 0.4, 20), mat('#ffffff', { map: dalleTex }))
solCoffre.position.y = -0.2
solCoffre.receiveShadow = true
COFFRE.add(solCoffre)
for (const [x, z, w, d] of [[0, -10, 22, 0.5], [-11, 0, 0.5, 20], [11, 0, 0.5, 20]]) box(w, 6, d, mat('#8d9096'), COFFRE, x, 2.8, z)
box(22, 0.4, 20, mat('#6c6f75'), COFFRE, 0, 5.8, 0)

// L'escalier qui descend : on le voit au plan 7.
const ESCALIER = new THREE.Group()
COFFRE.add(ESCALIER)
ESCALIER.position.set(0, 0, 8.5)
for (let i = 0; i < 9; i++) box(3.4, 0.24, 0.6, mat('#7a7d83'), ESCALIER, 0, 2.2 - i * 0.26, -i * 0.62)
for (const dx of [-1.8, 1.8]) {
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 6.4, 8), mat('#c8ccd2'))
  r.rotation.set(-0.4, 0, 0)
  r.position.set(dx, 1.9, -2.6)
  ESCALIER.add(r)
}

// La porte blindée : un disque, deux serrures, un pavé numérique.
const PORTE_FORTE = new THREE.Group()
COFFRE.add(PORTE_FORTE)
PORTE_FORTE.position.set(0, 0, -9.4)
box(6.4, 5.2, 0.5, mat('#4e525a'), PORTE_FORTE, 0, 2.6, 0)
const battant = new THREE.Group()
PORTE_FORTE.add(battant)
battant.position.set(-2.6, 2.5, 0.3)
const vantail = box(5.0, 4.4, 0.42, mat('#9aa0a8'), battant, 2.5, 0, 0)
vantail.castShadow = true
const roue = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.1, 8, 24), mat('#d8dde4'))
roue.position.set(3.4, 0, 0.26)
battant.add(roue)
for (let i = 0; i < 4; i++) {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.44, 8), mat('#d8dde4'))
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
  const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.6, 10), mat('#d2ac4e'))
  k.add(tige)
  const tete = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.028, 7, 16), mat('#d2ac4e'))
  tete.position.y = 0.37
  k.add(tete)
  box(0.1, 0.05, 0.03, mat('#d2ac4e'), k, 0.05, -0.26, 0)
  box(0.07, 0.05, 0.03, mat('#d2ac4e'), k, 0.04, -0.14, 0)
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
  const sx = s === 0 ? -8.2 : 8.2
  for (let e = 0; e < 4; e++) {
    box(2.6, 0.12, 15, mat('#5c6068'), BUTIN, sx, 0.55 + e * 1.25, -2)
    for (let i = 0; i < 11; i++) {
      for (let k = 0; k < 3; k++) {
        const l = new THREE.Mesh(liasseG, liasseM)
        l.position.set(sx - 0.8 + ((i * 0.7) % 1.7), 0.7 + e * 1.25 + k * 0.17, -8.6 + i * 1.3 + (k % 2) * 0.1)
        l.rotation.y = rng(i * 3.1 + k) * 0.2 - 0.1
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

// ======================================================= la camionnette

const PARKING = new THREE.Group()
scene.add(PARKING)
const asphalte = canvasTex(128, 128, (g) => {
  g.fillStyle = '#2b2f38'
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = '#323742'
  for (let i = 0; i < 200; i++) g.fillRect(rng(i * 1.9) * 128, rng(i * 4.7) * 128, 3, 2)
})
asphalte.repeat.set(8, 8)
const solPark = new THREE.Mesh(new THREE.BoxGeometry(50, 0.4, 44), mat('#ffffff', { map: asphalte }))
solPark.position.y = -0.2
solPark.receiveShadow = true
PARKING.add(solPark)
box(50, 8, 0.6, mat('#2f3338'), PARKING, 0, 3.8, -16)
// Une bande blanche de place de parking.
for (let i = 0; i < 7; i++) box(0.16, 0.02, 5, mat('#d8dde4'), PARKING, -14 + i * 4.6, 0.01, 4)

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
const solSecu = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 18), mat('#2e3238'))
solSecu.position.y = -0.2
SECU.add(solSecu)
box(20, 8, 0.5, mat('#1e2228'), SECU, 0, 3.8, -8)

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
    g.fillStyle = `rgba(255,255,255,${rng(i * 1.7) * 0.07})`
    g.fillRect(rng(i * 2.3) * 640, rng(i * 5.1) * 480, 2, 2)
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
const videTex = canvasTex(320, 240, (g) => {
  g.fillStyle = '#20261f'
  g.fillRect(0, 0, 320, 240)
  g.fillStyle = '#2a3228'
  g.beginPath()
  g.moveTo(0, 240)
  g.lineTo(96, 120)
  g.lineTo(224, 120)
  g.lineTo(320, 240)
  g.closePath()
  g.fill()
  g.fillStyle = '#3c4639'
  g.fillRect(120, 70, 80, 50)
  for (let y = 0; y < 240; y += 3) {
    g.fillStyle = 'rgba(0,0,0,0.16)'
    g.fillRect(0, y, 320, 1)
  }
  g.font = '700 18px monospace'
  g.fillStyle = '#b8dcb8'
  g.fillText('00:04:12', 12, 28)
})

// Le mur : six colonnes par huit rangées, moins deux = quarante-six.
const ECRANS = []
const cadreG = new RoundedBoxGeometry(1.12, 0.88, 0.12, 2, 0.03)
const dalleG = new THREE.PlaneGeometry(1.0, 0.76)
const survM = new THREE.MeshBasicMaterial({ map: survTex })
const videM = new THREE.MeshBasicMaterial({ map: videTex })
let nEcr = 0
for (let r = 0; r < 8 && nEcr < 46; r++) {
  for (let c = 0; c < 6 && nEcr < 46; c++) {
    const e = new THREE.Group()
    SECU.add(e)
    e.position.set(-3.45 + c * 1.38, 1.3 + r * 1.06, -7.6)
    const cad = new THREE.Mesh(cadreG, mat('#15181c'))
    e.add(cad)
    const d = new THREE.Mesh(dalleG, nEcr === 20 ? survM : videM)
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

// Oriane Vasseur, chef d'équipe : c'est elle qu'on juge.
const ORIANE = makeBlocky({ shirt: '#3a4a60', pants: '#232a38', skin: '#e0a87e', hair: 'bun', hairColor: '#3a2416' })
scene.add(ORIANE.root)
ORIANE.root.visible = false

// Les deux avocats : les silhouettes de la chaîne, inchangées depuis le début.
// Le procureur, barbu, peau foncée, costume bleu ; l'avocate, blonde, costume noir.
const PROC = makeBlocky({ shirt: '#2f5fa8', pants: '#1b2740', skin: '#8a5636', hairColor: '#1d120b' })
box(0.72, 0.3, 0.1, mat('#1d120b'), PROC.neck, 0, 0.1, 0.355) // la barbe
box(0.3, 0.72, 0.08, mat('#f7f4ee'), PROC.body, 0, 1.3, 0.28)
box(0.14, 0.5, 0.06, mat('#c1402f'), PROC.body, 0, 1.2, 0.31) // la cravate
scene.add(PROC.root)
PROC.root.visible = false
const DEF = makeBlocky({ shirt: '#23232a', pants: '#15151a', skin: '#f6d2b5', hair: 'long', hairColor: '#e8c86a' })
box(0.3, 0.72, 0.08, mat('#f7f4ee'), DEF.body, 0, 1.3, 0.28)
scene.add(DEF.root)
DEF.root.visible = false
const JUGE = makeBlocky({ shirt: '#23232a', pants: '#15151a', skin: '#f2c49b', hair: 'bun', hairColor: '#6b6b74' })
box(0.42, 0.34, 0.08, mat('#f7f4ee'), JUGE.body, 0, 1.44, 0.29) // le rabat
scene.add(JUGE.root)
JUGE.root.visible = false

// L'équipe : six silhouettes en noir, cagoulées. Géométries mutualisées.
const EQUIPE = []
for (let i = 0; i < 6; i++) {
  const b = makeBlocky({
    shirt: '#262633',
    pants: '#1b1b26',
    skin: '#2a2a36',
    hair: 'short',
    hairColor: '#1b1b26',
    face: { eyes: 'open', brows: 'focus', mouth: 'flat' },
  })
  box(0.84, 0.44, 0.1, mat('#1b1b26'), b.neck, 0, 0.1, 0) // la cagoule, jusqu'au col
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
  neonCasino.intensity = 0
  lampeTable.intensity = 0
  neonRouge.intensity = 0
  neonQuai.intensity = 0
  secoursQuai.intensity = 0
  neonCoffre.intensity = 0
  faisceau.intensity = 0
  lueurSecu.intensity = 0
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
  neonCasino.intensity = 16
  lampeTable.intensity = 18
  neonRouge.intensity = 22
}
/** Le quai, la nuit : un néon froid et la lampe de secours rouge. */
function nuitQuai() {
  interieur()
  QUAI.visible = true
  neonQuai.intensity = 14
  secoursQuai.intensity = 10
}
/** Le sous-sol : lumière de néon blanche, dure. */
function sousSol() {
  interieur()
  COFFRE.visible = true
  neonCoffre.intensity = 20
}
/** Le parking, la nuit, phares allumés. */
function nuitParking() {
  ambiance('nuit')
  PARKING.visible = true
  faisceau.intensity = 40
}
/** Le poste de sécurité : la seule lumière vient des écrans. */
function posteSecu() {
  interieur()
  SECU.visible = true
  lueurSecu.intensity = 14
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
      face: { eyes: 'open', brows: 'focus', mouth: 'flat' },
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
  a.update(t, { x: 1.6, z: -7.6, ry: Math.PI, armR: [-1.5 - g * 0.3, 0.45], armL: [-1.4 - g * 0.3, -0.35], headPitch: -0.05, face: { eyes: 'open', brows: 'focus' } })
  b.update(t, { x: -1.1, z: -7.2, ry: Math.PI - 0.5, armR: [-1.3, 0.3], armL: [-0.5, -0.2], headYaw: 0.3, face: { eyes: 'open', brows: 'focus' } })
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
      face: { eyes: 'open', brows: 'focus' },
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
    push(t, sh, [0.4, 4.2, -13.0], [-0.3, 4.35, -13.6], [0, 4.3, -19.5], -0.03, 1.1, 4)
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
      b.update(t, { x: -4.2 + i * 1.6, z: -6.2 + (i % 2) * 0.8 + u * 0.5, ry: 0.1 + Math.sin(t * 0.4 + i) * 0.1, armR: [Math.sin(ph) * 0.35 - 0.1, 0.1], armL: [-Math.sin(ph) * 0.35 - 0.1, -0.1], walk: ph, face: { eyes: 'open', brows: 'focus' }, blinkSeed: i })
    }
    push(t, sh, [0.6, 1.72, -1.6], [0.3, 1.78, -2.4], [0, 1.5, -6.4], 0.02, 1.0, 3)
  },
  // 5 · La révélation du décor entier, à plat, sans inclinaison.
  salle(t, u, sh) {
    nuitCasino()
    push(t, sh, [0, 4.6, 16.5], [0, 4.6, 14.6], [0, 1.9, -6], 0, 0.8, 5)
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
      b.update(t, { x: -0.8 + i * 0.8, y: 1.3 - i * 0.42 - u * 0.3, z: 6.4 + i * 1.1 - u * 0.45, ry: Math.PI, armR: [-0.3, 0.2], armL: [-0.3, -0.2], walk: ph, headPitch: 0.18, face: { eyes: 'open', brows: 'focus' } })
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
    CAMIONNETTE.position.z = u * 9.5
    faisceau.position.z = 4.2 + u * 9.5
    faisceau.target.position.z = 24 + u * 9.5
    push(t, sh, [-7.4, 3.0, -9.0], [-7.8, 3.1, -9.6], [-0.6, 1.4, 1.5], 0.03, 1.1, 8)
    CAMIONNETTE.position.z = 0
    faisceau.position.z = 4.2
    faisceau.target.position.z = 24
  },
  // 13 · Le mur des quarante-six écrans : la preuve, et le vice.
  murecrans(t, u, sh) {
    posteSecu()
    push(t, sh, [0, 4.7, 1.0], [0, 4.7, -0.2], [0, 4.7, -7.6], 0, 0.8, 4)
  },
  // 14 · Oriane Vasseur, interpellée, entre deux gendarmes.
  oriane(t, u, sh) {
    nuitParking()
    faisceau.intensity = 0
    show(ORIANE, ...GEND)
    ORIANE.update(t, { x: -7.0, z: 1.0, ry: 0.1, armR: [-1.25, 0.46], armL: [-1.25, -0.46], headPitch: 0.04, face: { eyes: 'half', brows: 'focus', mouth: 'flat' } })
    GEND.forEach((g, i) => {
      g.update(t, { x: -7.0 + (i ? 1.35 : -1.35), z: 1.4, ry: 0.1 - (i ? 0.3 : -0.3), armR: [-0.55, 0.2], armL: [-0.55, -0.2], headYaw: (i ? -1 : 1) * 0.3, face: { brows: 'neutral' } })
    })
    push(t, sh, [-6.7, 1.8, 4.3], [-6.9, 1.78, 3.9], [-7.0, 1.65, 1.0], -0.02, 1.0, 11)
  },
  // 15 · Le carton qui claque : elle risquait dix ans.
  carton(t, u, sh) {
    nuitParking()
    faisceau.intensity = 0
    show(ORIANE)
    ORIANE.update(t, { x: -7.0, z: 1.0, ry: 0.06, armR: [-1.25, 0.46], armL: [-1.25, -0.46], face: { eyes: 'half', brows: 'focus', mouth: 'flat' } })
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
    ORIANE.update(t, { x: 0, z: 2.0, ry: Math.PI + 0.06, armR: [-0.22, 0.14], armL: [-0.22, -0.14], headPitch: -0.03, face: { brows: 'neutral', mouth: 'flat' } })
    publicAssis(t)
    const [hx, hy] = hand(t, 0.9)
    const k = ease.io3(clamp(u / Math.max(0.2, sh.t1 - sh.t0)))
    lookCam(hx, lerp(2.1, 1.95, k) + hy, lerp(-0.5, -0.1, k), 0, 1.75, 2.0, 0.02)
    key.position.set(camera.position.x, camera.position.y + 1.2, camera.position.z)
    key.intensity = 9
  },
  // 30 · Les douze millions, jamais retrouvés : le coffre, vide.
  millions(t, u, sh) {
    sousSol()
    BUTIN.visible = false
    ouvreCoffre(1)
    push(t, sh, [0.4, 2.5, 2.2], [0, 2.35, 0.8], [0, 1.4, -5.8], 0.02, 0.9, 8)
    BUTIN.visible = true
  },
  // 31 · La question, sur le prétoire vide : c'est au spectateur de parler.
  question(t, u, sh) {
    ambiance('tribunal')
    TRIBUNAL.visible = true
    publicAssis(t)
    const [hx, hy] = hand(t, 0.7)
    const k = ease.io3(clamp(u / Math.max(0.2, sh.t1 - sh.t0)))
    lookCam(hx, lerp(3.4, 3.2, k) + hy, lerp(6.0, 4.6, k), 0, 1.9, -9.0, 0)
    key.position.set(camera.position.x, camera.position.y + 1.2, camera.position.z)
    key.intensity = 7
  },
}

// ============================================================= les étiquettes

// L'ouverture : trois titres courts, un par coupe, jamais une pastille tenue 5 s.
tag('title', 'ILS AVAIENT LES CODES', { t0: 0.12, t1: SHOT.clavier.t0, y: 1300, from: 2.2 })
tag('title', 'ET LES DEUX CLÉS', { t0: SHOT.clavier.t0 + 0.04, t1: SHOT.six.t0, y: 1300, from: 2.2 })
tag('title', 'ILS SONT RESSORTIS LIBRES', { t0: SHOT.six.t0 + 0.04, t1: SHOT.salle.t0, y: 1300, from: 2.2 })

tag('stamp', '23 H 40', { t0: SHOT.salle.t0 + 0.05, t1: SHOT.escalier.t0, y: 420, rot: -5, from: 2.4 })
tag('label dark', 'SALLE DES COFFRES · SOUS-SOL', { t0: SHOT.porte.t0 + 0.06, t1: SHOT.tresor.t0, y: 1420, rot: -2 })
tag('counter green', '12 000 000 €', { t0: W('06', 'millions') - 0.05, t1: SHOT.depart.t0, y: 300, from: 1.4 })
tag('stamp', '0 H 11', { t0: SHOT.depart.t0 + 0.05, t1: SHOT.murecrans.t0, y: 420, rot: 4, from: 2.4 })
tag('label red', '46 CAMÉRAS', { t0: SHOT.murecrans.t0 + 0.07, t1: SHOT.oriane.t0, y: 1430, rot: 2, from: 2.3 })
tag('label dark', 'ORIANE VASSEUR · 34 ANS', { t0: SHOT.oriane.t0 + 0.08, t1: SHOT.carton.t0, y: 1420, rot: -2 })
tag('title', 'ELLE RISQUAIT 10 ANS.<br>ELLE EST RESSORTIE LIBRE.', { t0: SHOT.carton.t0 + 0.05, t1: SHOT.pretoire.t0, y: 1180, from: 2.4 })
tag('label yellow', 'AUTORISATION PÉRIMÉE DEPUIS 14 MOIS', { t0: W('13', 'expire') - 0.05, t1: SHOT.d3b.t0, y: 1420, rot: 2 })
tag('label red', '46 CAMÉRAS · 0 AUTORISATION', { t0: SHOT.d3b.t0 + 0.07, t1: SHOT.p3.t0, y: 1430, rot: -2, from: 2.3 })
tag('label dark', 'PREUVES ÉCARTÉES', { t0: W('16', 'illegales') - 0.05, t1: SHOT.p4.t0, y: 1420, rot: 2 })
tag('counter green', '12 000 000 €', { t0: SHOT.millions.t0 + 0.06, t1: SHOT.question.t0, y: 300, from: 1.4 })
tag('title', 'JUSTICE,<br>OU SCANDALE&nbsp;?', { t0: W('19', 'scandale') - 0.05, t1: C.duration + 1, y: 1150, from: 2.3 })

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
  for (const tx of [enseigneTex, clavierTex, flancTex, survTex, videTex, panTex]) tx.needsUpdate = true
  seek(0)
})()
window.__promo = { ready, seek, duration: C.duration, fps: FPS }
