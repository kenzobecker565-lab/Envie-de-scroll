/**
 * ============================================================================
 *  Bande-son de « 3 800 € » : un compteur qui monte, une coupe par seconde : musique, bruitages, voix.
 * ============================================================================
 *  - Musique : la même ambiance de thriller judiciaire que les autres affaires
 *    (identité de la série).
 *  - Bruitages calés sur cues.js : papier, rue de nuit et sirène lointaine,
 *    mois qui défilent, tampons, marteau, booms des phrases-chocs, abonnement.
 *  - Voix : voice/<id>.wav (Chatterbox, voir ../voix-libres), placées d'après
 *    timeline.json ; une légère réverbération de salle sur les avocats.
 *  Sonie : −14 LUFS.
 *
 *   node cantiniere/audio.mjs [sortie.wav]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Biquad, SR, TAU, clamp, compress, expInterp, filterBus, limit, loudness, mtof, polyblep, readWav, resample, reverb, voiceEnvelope, writeWav } from '../dsp.mjs'
import { makeCues } from './cues.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const BUILD = path.join(HERE, '..', 'build', 'compteur')
const C = makeCues(JSON.parse(fs.readFileSync(path.join(HERE, 'timeline.json'), 'utf8')))
const { S, E, W } = C
const DURATION = C.duration
const SHOT = Object.fromEntries(C.shots.map((s) => [s.id, s]))
const SEC = (id) => SHOT[id]
// Le coup (la musique se tait un temps).
// Le silence après « Il m'interdit de mentir. » (la musique se tait un temps).
const IMPACT = SHOT.silence.t0
const N = Math.ceil(DURATION * SR)

let seed = 0x7a11
function rand() {
  seed = (seed + 0x6d2b79f5) >>> 0
  let t = seed
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const noise = () => rand() * 2 - 1
const lerp = (a, b, p) => a + (b - a) * p
const newBus = () => [new Float32Array(N), new Float32Array(N)]
const B = { music: newBus(), sfx: newBus(), verb: newBus(), voice: newBus(), room: newBus() }

function place(targets, t0, len, render, pan = 0) {
  const s0 = Math.round(t0 * SR)
  const n = Math.round(len * SR)
  const a = ((pan + 1) * Math.PI) / 4
  const gl = Math.SQRT2 * Math.cos(a)
  const gr = Math.SQRT2 * Math.sin(a)
  for (let i = 0; i < n; i++) {
    const j = s0 + i
    const v = render(i, i / SR)
    if (j < 0 || j >= N) continue
    for (const [bus, g] of targets) {
      bus[0][j] += v * g * gl
      bus[1][j] += v * g * gr
    }
  }
}

// ---------------------------------------------------------------- bruitages

function sweep(t0, len, { f0, f1, q = 1.4, gain = 0.3, pan = 0, send = 0.2 }) {
  const bp = new Biquad('bandpass', f0, q)
  place([[B.sfx, gain], [B.verb, gain * send]], t0, len, (i, t) => {
    const p = t / len
    if (i % 8 === 0) bp.set('bandpass', expInterp(f0, f1, p), q)
    return bp.process(noise()) * Math.sin(Math.PI * p) ** 1.6 * 2.2
  }, pan)
}

function pop(t0, gain = 0.18, f0 = 900, f1 = 300, pan = 0) {
  let ph = 0
  place([[B.sfx, gain], [B.verb, gain * 0.2]], t0, 0.12, (i, t) => {
    ph += (TAU * expInterp(f0, f1, clamp(t / 0.035))) / SR
    return Math.sin(ph) * Math.exp(-t / 0.04) * Math.min(1, t / 0.001)
  }, pan)
}

function tick(t0, gain = 0.06, f = 2400, pan = 0) {
  const hp = new Biquad('highpass', 3000)
  place([[B.sfx, gain]], t0, 0.04, (i, t) => (hp.process(noise()) * 0.6 + Math.sin(TAU * f * t)) * Math.exp(-t / 0.008), pan)
}

function boom(t0, gain = 0.5, f0 = 70, f1 = 36, decay = 0.8) {
  let ph = 0
  place([[B.sfx, gain], [B.verb, gain * 0.3]], t0, decay * 3, (i, t) => {
    ph += (TAU * expInterp(f0, f1, clamp(t / (decay * 1.2)))) / SR
    return Math.sin(ph) * Math.exp(-t / decay) * Math.min(1, t / 0.004)
  })
}

/** Coup de marteau : choc boisé (bruit filtré) + résonance du socle. */
function gavel(t0, gain = 0.6) {
  const bp = new Biquad('bandpass', 900, 1.6)
  const lp = new Biquad('lowpass', 2500, 0.7)
  place([[B.sfx, gain], [B.verb, gain * 0.7]], t0, 0.6, (i, t) => {
    const n = noise()
    return (bp.process(n) * 2.2 * Math.exp(-t / 0.018) + lp.process(n) * 0.5 * Math.exp(-t / 0.006) + Math.sin(TAU * 190 * t) * 0.8 * Math.exp(-t / 0.06) + Math.sin(TAU * 410 * t) * 0.3 * Math.exp(-t / 0.04)) * Math.min(1, t / 0.0008)
  })
}

// ================================================================== musique
// Ré mineur, 126 BPM : basse en croches qui ne s'arrête jamais, percussions
// sur les temps forts, cordes qui montent d'un cran à chaque palier du compteur.

const BPM = 126
const BEAT = 60 / BPM
const BAR = BEAT * 4
const CH = [
  [38, 50, 57, 62, 65],
  [34, 46, 53, 58, 62],
  [31, 43, 50, 55, 58],
  [33, 45, 52, 57, 61],
]

function piano(t0, midi, gain = 0.08, pan = 0) {
  const f = mtof(midi)
  const len = 1.8
  place([[B.music, gain], [B.verb, gain * 0.6]], t0, len, (i, t) => {
    const I = 1.4 * Math.exp(-t / 0.25)
    const env = Math.exp(-t / 0.7) * Math.min(1, t / 0.004) * Math.min(1, (len - t) / 0.2)
    return (Math.sin(TAU * f * t + I * Math.sin(TAU * f * t)) + 0.25 * Math.sin(TAU * 2 * f * t) * Math.exp(-t / 0.4)) * env * 0.6
  }, pan)
}

function strings(t0, dur, midis, gain = 0.06, { attack = 0.4, release = 0.6, cutoff = 1500 } = {}) {
  for (const m of midis) {
    for (const [det, pan] of [[-0.08, -0.7], [0.06, 0.7]]) {
      const f = mtof(m + det)
      const lp = new Biquad('lowpass', cutoff, 0.6)
      let ph = rand()
      place([[B.music, gain / midis.length], [B.verb, (gain / midis.length) * 0.5]], t0, dur + release * 4, (i, t) => {
        ph = (ph + f / SR) % 1
        const env = Math.min(1, t / attack) * (t < dur ? 1 : Math.exp(-(t - dur) / release)) * (1 + 0.05 * Math.sin(TAU * 5 * t))
        return lp.process(2 * ph - 1 - polyblep(ph, f / SR)) * env * 0.5
      }, pan)
    }
  }
}

/** Basse pulsée : une croche, dent de scie filtrée, attaque sèche. */
function pulse(t0, midi, gain = 0.1) {
  const f = mtof(midi)
  const lp = new Biquad('lowpass', 700, 1.2)
  let ph = 0
  const len = BEAT / 2
  place([[B.music, gain]], t0, len, (i, t) => {
    ph = (ph + f / SR) % 1
    if (i % 16 === 0) lp.set('lowpass', 250 + 900 * Math.exp(-t / 0.05), 1.2)
    return lp.process(2 * ph - 1 - polyblep(ph, f / SR)) * Math.exp(-t / 0.15) * Math.min(1, (len - t) / 0.01)
  })
}

/** Percussion grave (type taïko). */
function drum(t0, gain = 0.3) {
  let ph = 0
  const bp = new Biquad('bandpass', 180, 1)
  place([[B.music, gain], [B.verb, gain * 0.4]], t0, 0.7, (i, t) => {
    ph += (TAU * expInterp(95, 48, clamp(t / 0.15))) / SR
    return (Math.sin(ph) * 1.0 + bp.process(noise()) * 0.6 * Math.exp(-t / 0.03)) * Math.exp(-t / 0.2)
  })
}

/** Charleston : la petite pulsation qui donne la nervosité. */
function hat(t0, gain = 0.05) {
  const hp = new Biquad('highpass', 7000, 0.8)
  place([[B.sfx, gain]], t0, 0.06, (i, t) => hp.process(noise()) * 2 * Math.exp(-t / 0.012))
}

function clockTick(t0, gain = 0.07, hi = true) {
  const bp = new Biquad('bandpass', hi ? 3200 : 2400, 4)
  place([[B.sfx, gain]], t0, 0.05, (i, t) => bp.process(noise()) * 4 * Math.exp(-t / 0.006))
}

function music() {
  const silence = SHOT.silence.t0
  const reprise = SHOT.continue.t0
  const fin = SHOT.toi.t0
  // Tout du long : basse en croches et percussions, sauf le trou de « aucune réponse ».
  for (let bar = 0, t = 0; t < DURATION - 0.4; bar++, t += BAR) {
    const ch = CH[bar % 4]
    const mort = t > silence - 0.2 && t < reprise - 0.2
    const inten = t < 3 ? 0.5 : t > SHOT.euros.t0 ? 1 : 0.7 + 0.3 * clamp((t - 3) / 18)
    strings(t, Math.min(BAR, DURATION - t), [ch[1], ch[2], ch[3]], (mort ? 0.02 : 0.055) * inten, { cutoff: 900 + inten * 900 })
    if (mort) continue
    for (let k = 0; k < 8; k++) {
      const tt = t + k * (BEAT / 2)
      if (tt >= DURATION - 0.3) break
      pulse(tt, ch[0] + 12 * (k % 2), (k % 2 ? 0.06 : 0.1) * inten)
      if (k % 2 === 1) hat(tt, 0.035 * inten)
    }
    for (const b of [0, 2]) if (t + b * BEAT < DURATION - 0.3) drum(t + b * BEAT, 0.26 * inten)
    if (t > fin - BAR) piano(t, ch[4] + 12, 0.06, 0.3)
  }
  // La fin : nappe grave sous la question.
  strings(fin, DURATION - fin, [26, 38, 45], 0.075, { attack: 0.5, cutoff: 850 })
}

/** Tampon encreur. */
function stamp(t0, gain = 0.3) {
  boom(t0, gain, 120, 55, 0.12)
  const bp = new Biquad('bandpass', 1200, 0.9)
  place([[B.sfx, gain * 0.6]], t0, 0.08, (i, t) => bp.process(noise()) * 2 * Math.exp(-t / 0.015))
}

/** Vent (bruit filtré qui ondule) : le silence de la mairie. */
function wind(t0, len, gain = 0.05) {
  const bp = new Biquad('bandpass', 500, 0.6)
  place([[B.sfx, gain]], t0, len, (i, t) => {
    if (i % 32 === 0) bp.set('bandpass', 350 + 250 * Math.sin(TAU * 0.3 * t), 0.6)
    return bp.process(noise()) * 1.6 * Math.min(1, t / 0.4) * Math.min(1, (len - t) / 0.4)
  })
}

/** Choc aigu (impact, verre). */
function crash(t0, gain = 0.2) {
  const hp = new Biquad('highpass', 3800, 0.7)
  place([[B.sfx, gain], [B.verb, gain * 0.5]], t0, 1.0, (i, t) => hp.process(noise()) * Math.exp(-t / 0.3) * Math.min(1, t / 0.002))
}

function flashHit(t0) {
  sweep(t0 - 0.1, 0.26, { f0: 3200, f1: 900, gain: 0.11 })
  boom(t0, 0.22, 110, 50, 0.26)
}

/** Le cliquetis du compteur : le rythme suit la montée du chiffre. */
const PALIERS = [[2.4, 3.2], [8.05, 6.4], [10.3, 16], [11.7, 28.8], [14.6, 130], [17.9, 420], [20.05, 980], [21.3, 2100], [22.2, 3800]]
function montant(t) {
  if (t < PALIERS[0][0]) return 0
  for (let i = 0; i < PALIERS.length - 1; i++) {
    const [t0, v0] = PALIERS[i]
    const [t1, v1] = PALIERS[i + 1]
    if (t < t1) {
      const p = clamp((t - t0) / (t1 - t0))
      return v0 + (v1 - v0) * (1 - (1 - p) ** 3)
    }
  }
  return 3800
}

// ============================================================ les bruitages

function score() {
  // Une coupe par seconde : chaque coupe porte un petit coup, les grandes un éclair.
  const grands = new Set(['registre', 'porte', 'deux', 'novembre', 'cases', 'boite1', 'silence', 'deuxans', 'controleur', 'proces', 'box', 'zero', 'parents', 'toi'])
  for (const s of C.shots) {
    if (s.t0 <= 0) continue
    if (grands.has(s.id)) flashHit(s.t0)
    else tick(s.t0 - 0.01, 0.07, 2800 + ((s.t0 * 977) % 5) * 300)
  }
  crash(0.05, 0.12)
  // Le compteur : un clic à chaque dizaine d'euros franchie, de plus en plus serré.
  let seuil = 0
  let n = 0
  for (let t = 2.3; t < 22.3 && n < 110; t += 1 / 60) {
    const v = montant(t)
    if (v >= seuil) {
      tick(t, 0.045, 3400)
      n++
      seuil = v + Math.max(2.5, v * 0.055)
    }
  }
  boom(22.2, 0.55, 58, 28, 1.2)
  stamp(22.2, 0.4)
  // La cantine : brouhaha d'enfants jusqu'au contrôle.
  crowd(0, SHOT.proces.t0, 0.035)
  // Le registre, les croix, les plateaux.
  stamp(W('02', 'absent') - 0.04, 0.32)
  for (const [w, g] of [['deux', 0.2], ['croix', 0.26]]) pop(W('04', w) - 0.06, g, 950, 420)
  pop(SHOT.deux.t0 + 0.05, 0.22, 900, 380)
  pop(SHOT.deux.t0 + 0.3, 0.22, 860, 360)
  for (let k = 0; k < 9; k++) pop(SHOT.cases.t0 + 0.05 + k * 0.1, 0.05, 1300, 700)
  // Les trois courriers : la fente qui claque.
  for (const id of ['boite1', 'boite2', 'boite3']) {
    pop(SHOT[id].t0 + 0.42, 0.2, 1500, 600)
    tick(SHOT[id].t0 + 0.5, 0.1, 2200)
  }
  // Le silence de la mairie : rien, puis le vent.
  wind(SHOT.silence.t0, SHOT.continue.t0 - SHOT.silence.t0, 0.06)
  // La montée au-dessus de la grille.
  sweep(SHOT.euros.t0 - 0.1, 1.3, { f0: 400, f1: 4200, gain: 0.14 })
  // Le contrôle, le procès.
  pop(SHOT.ouvre.t0 + 0.05, 0.24, 1100, 420)
  boom(SHOT.arret.t0, 0.42, 70, 32, 1.0)
  gavel(SHOT.proces.t0 + 0.12)
  gavel(SHOT.proces.t0 + 0.44, 0.45)
  // Les deux chiffres.
  boom(SHOT.vole.t0 + 0.05, 0.38, 80, 38, 0.7)
  boom(SHOT.zero.t0, 0.45, 60, 30, 1.1)
  crowd(SHOT.mains.t0 - 0.1, 1.6, 0.05)
  // Les trois réponses possibles.
  for (const [i, w] of [[0, 'zero'], [1, 'six'], [2, 'deux']].entries()) {
    const tt = W('16', w[1], 0) - 0.05
    pop(tt, 0.2, 1200 + i * 250, 500)
    boom(tt, 0.22, 95, 46, 0.4)
  }
}

/** Rumeur de foule (bruit filtré qui gonfle et retombe). */
function crowd(t0, len, gain = 0.05) {
  const bp = new Biquad('bandpass', 700, 0.5)
  place([[B.sfx, gain], [B.verb, gain * 0.5]], t0, len, (i, t) => {
    if (i % 64 === 0) bp.set('bandpass', 600 + 250 * Math.sin(TAU * 0.7 * t) + 120 * Math.sin(TAU * 2.3 * t), 0.5)
    return bp.process(noise()) * 2 * (0.7 + 0.3 * Math.sin(TAU * 1.3 * t)) * Math.min(1, t / 0.3) * Math.min(1, (len - t) / 0.3)
  })
}

/** Sirène lointaine (deux tons, filtrée). */
function siren(t0, len, gain = 0.03) {
  let ph = 0
  const lp = new Biquad('lowpass', 1400, 0.7)
  place([[B.sfx, gain], [B.verb, gain * 0.8]], t0, len, (i, t) => {
    ph += (TAU * (Math.floor(t / 0.45) % 2 ? 640 : 880)) / SR
    return lp.process(Math.sign(Math.sin(ph)) * 0.6) * Math.min(1, t / 0.3) * Math.min(1, (len - t) / 0.3)
  }, 0.4)
}

// ===================================================================== voix

function voiceTrack() {
  for (const line of C.lines) {
    const { sr, x } = readWav(path.join(HERE, 'voice', `${line.id}.wav`))
    const y = sr === SR ? x : resample(x, sr, SR)
    const s0 = Math.round(line.start * SR)
    // Les avocats (voix Piper) sonnent « dans la salle » : un peu de réverbération.
    const room = line.who === 'narrateur' ? 0 : 0.22
    for (let i = 0; i < y.length && s0 + i < N; i++) {
      B.voice[0][s0 + i] += y[i]
      B.voice[1][s0 + i] += y[i]
      B.room[0][s0 + i] += y[i] * room
      B.room[1][s0 + i] += y[i] * room
    }
  }
  filterBus(B.voice, [['highpass', 80, 0.7], ['peaking', 250, 1, -2], ['peaking', 3200, 0.9, 2], ['highshelf', 8000, 0.7, -2]])
  for (const ch of B.voice) compress(ch, { threshold: -20, ratio: 2.6, makeup: 3 })
  filterBus(B.room, [['highpass', 200, 0.7], ['lowpass', 5000, 0.7]])
}

// ================================================================== mixage

function setLoudness(bus, lufs, from = 0, to = DURATION) {
  const a = Math.round(from * SR)
  const z = Math.round(to * SR)
  const g = 10 ** ((lufs - loudness(bus[0].subarray(a, z), bus[1].subarray(a, z))) / 20)
  for (const ch of bus) for (let j = 0; j < N; j++) ch[j] *= g
}

export function renderAudio() {
  seed = 0x7a11
  for (const bus of Object.values(B)) for (const ch of bus) ch.fill(0)
  music()
  score()
  voiceTrack()
  setLoudness(B.voice, -16)
  setLoudness(B.music, -25, 1, SHOT.toi.t0)
  const talk = voiceEnvelope(B.voice[0])
  const verb = reverb(B.verb, { room: 0.86, damp: 0.4 })
  const room = reverb(B.room, { room: 0.7, damp: 0.5 })
  const L = new Float32Array(N)
  const R = new Float32Array(N)
  const mix = [
    [B.music, 1, 0.4],
    [B.sfx, 1, 0.25],
    [verb, 0.5, 0.35],
    [B.voice, 1, 0],
    [room, 0.6, 0],
  ]
  for (const [bus, g, underVoice] of mix) {
    for (let j = 0; j < N; j++) {
      const d = g * (1 - underVoice * talk[j])
      L[j] += bus[0][j] * d
      R[j] += bus[1][j] * d
    }
  }
  const fadeStart = DURATION - 1.2
  for (let j = Math.round(fadeStart * SR); j < N; j++) {
    const g = Math.cos((Math.PI / 2) * Math.min(1, (j / SR - fadeStart) / 1.2)) ** 2
    L[j] *= g
    R[j] *= g
  }
  filterBus([L, R], [['highpass', 28, 0.7]])
  const ceiling = 10 ** (-1.8 / 20)
  for (let pass = 0; pass < 3; pass++) {
    const gain = 10 ** ((-14 - loudness(L, R)) / 20)
    for (let j = 0; j < N; j++) {
      L[j] *= gain
      R[j] *= gain
    }
    limit(L, R, ceiling, { truePeak: true })
  }
  return [L, R]
}

export function writeAudio(file) {
  const [L, R] = renderAudio()
  writeWav(file, L, R, rand)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2] ?? path.join(BUILD, 'audio.wav')
  const started = Date.now()
  writeAudio(out)
  console.log(`${out} (${((Date.now() - started) / 1000).toFixed(1)} s)`)
}
