/**
 * ============================================================================
 *  Bande-son de « L'épingle » : musique, bruitages, voix.
 * ============================================================================
 *  - Musique : la même ambiance de thriller judiciaire que les autres affaires
 *    (identité de la série).
 *  - Bruitages calés sur cues.js : le magasin fermé à 21 h 15, le ronflement
 *    des meubles réfrigérés, le néon, les boîtes posées sur l'étagère, le
 *    couvercle percé, le chariot de réassort, l'eau du robinet, les tampons,
 *    le marteau, les booms des phrases-chocs.
 *  - Voix : voice/<id>.wav (ElevenLabs), placées d'après timeline.json ;
 *    une légère réverbération de salle sur les avocats.
 *  Sonie : −14 LUFS. Le bus `sfx` est normalisé à −24 LUFS et ducké à 0,45
 *  sous la voix : sans ça il dérive à chaque épisode et couvre les répliques.
 *  Les sons tenus (froid, néon, chariot, eau) sont 8 dB sous les impacts.
 *
 *   node epingle/audio.mjs [sortie.wav]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Biquad, SR, TAU, clamp, compress, expInterp, filterBus, limit, loudness, mtof, polyblep, readWav, resample, reverb, voiceEnvelope, writeWav } from '../dsp.mjs'
import { makeCues } from './cues.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const BUILD = path.join(HERE, '..', 'build', 'epingle')
const C = makeCues(JSON.parse(fs.readFileSync(path.join(HERE, 'timeline.json'), 'utf8')))
const { S, E, W } = C
const DURATION = C.duration
const SEC = (id) => C.sections.find((s) => s.id === id)
// Le choc des deux chiffres : la musique se tait un temps.
const IMPACT = W('13', 'faim')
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
// Ré mineur, 96 BPM, ambiance thriller judiciaire : basse pulsée en croches,
// cordes (ré m – si♭ – sol m – la), percussions graves sur les temps forts.

const BPM = 96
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
  const len = 2.4
  place([[B.music, gain], [B.verb, gain * 0.6]], t0, len, (i, t) => {
    const I = 1.4 * Math.exp(-t / 0.25)
    const env = Math.exp(-t / 0.9) * Math.min(1, t / 0.004) * Math.min(1, (len - t) / 0.2)
    return (Math.sin(TAU * f * t + I * Math.sin(TAU * f * t)) + 0.25 * Math.sin(TAU * 2 * f * t) * Math.exp(-t / 0.4)) * env * 0.6
  }, pan)
}

function strings(t0, dur, midis, gain = 0.06, { attack = 0.6, release = 0.8, cutoff = 1500 } = {}) {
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
    return lp.process(2 * ph - 1 - polyblep(ph, f / SR)) * Math.exp(-t / 0.18) * Math.min(1, (len - t) / 0.01)
  })
}

/** Percussion grave (type taïko). */
function drum(t0, gain = 0.3) {
  let ph = 0
  const bp = new Biquad('bandpass', 180, 1)
  place([[B.music, gain], [B.verb, gain * 0.4]], t0, 0.8, (i, t) => {
    ph += (TAU * expInterp(95, 48, clamp(t / 0.15))) / SR
    return (Math.sin(ph) * 1.0 + bp.process(noise()) * 0.6 * Math.exp(-t / 0.03)) * Math.exp(-t / 0.22)
  })
}

function clockTick(t0, gain = 0.07, hi = true) {
  const bp = new Biquad('bandpass', hi ? 3200 : 2400, 4)
  place([[B.sfx, gain]], t0, 0.05, (i, t) => bp.process(noise()) * 4 * Math.exp(-t / 0.006))
}

function music() {
  const debat = SEC('tribunal').t0
  const vote = SEC('vote').t0
  const facts = C.sections[1].t0
  // L'accroche : coup grave, nappe tendue, tic-tac.
  drum(0.05, 0.45)
  strings(0.1, facts + 0.3, [38, 45, 50], 0.05, { attack: 0.8, cutoff: 900 })
  for (let t = 0.6; t < facts; t += 0.5) clockTick(t, 0.05, Math.round(t / 0.5) % 2 === 0)
  // Les faits, puis le procès : basse pulsée, cordes, percussions.
  for (let bar = 0, t = facts - 0.1; t < vote - 0.3; bar++, t += BAR) {
    const ch = CH[bar % 4]
    const len = Math.min(BAR, vote - 0.3 - t)
    strings(t, len, [ch[1], ch[2], ch[3]], 0.05, { cutoff: t > debat ? 1300 : 1700 })
    for (let k = 0; k < 8; k++) {
      const tt = t + k * (BEAT / 2)
      if (tt >= vote - 0.3) break
      // Silence d'un temps au moment du coup.
      if (tt > IMPACT - 0.1 && tt < IMPACT + 0.5) continue
      pulse(tt, ch[0] + 12 * (k % 2), k % 2 ? 0.07 : 0.1)
    }
    for (const b of t < debat ? [0, 1.5, 2, 3] : [0, 2]) if (t + b * BEAT < vote - 0.3) drum(t + b * BEAT, t < debat ? 0.3 : 0.22)
    if (t > debat) piano(t, ch[4] + 12, 0.06, 0.3)
  }
  // Le vote : drone grave, tic-tac lent, une note de piano qui revient.
  strings(vote, DURATION - vote - 0.5, [26, 38, 45, 50], 0.08, { attack: 1.2, cutoff: 800 })
  for (let t = vote + 0.4; t < DURATION - 1; t += 1) clockTick(t, 0.06, Math.round(t) % 2 === 0)
  for (let t = vote + 0.5; t < DURATION - 1.5; t += 2) piano(t, 74, 0.05, 0.2)
}

/** Tampon encreur. */
function stamp(t0, gain = 0.3) {
  boom(t0, gain, 120, 55, 0.12)
  const bp = new Biquad('bandpass', 1200, 0.9)
  place([[B.sfx, gain * 0.6]], t0, 0.08, (i, t) => bp.process(noise()) * 2 * Math.exp(-t / 0.015))
}

/** Le ronflement des meubles réfrigérés : un son tenu, très bas. */
function froid(t0, len, gain = 0.026) {
  const bp = new Biquad('bandpass', 420, 0.6)
  place([[B.sfx, gain]], t0, len, (i, t) => {
    if (i % 32 === 0) bp.set('bandpass', 340 + 160 * Math.sin(TAU * 0.21 * t), 0.6)
    return bp.process(noise()) * 1.6 * Math.min(1, t / 0.6) * Math.min(1, (len - t) / 0.5)
  })
}

/** Une boîte posée sur l'étagère métallique : le choc, puis la tôle. */
function boite(t0, gain = 0.07, pan = -0.2) {
  const bp = new Biquad('bandpass', 1500, 1.4)
  const lp = new Biquad('lowpass', 700, 0.8)
  place([[B.sfx, gain], [B.verb, gain * 0.25]], t0, 0.3, (i, t) =>
    (bp.process(noise()) * 2.6 * Math.exp(-t / 0.012) + lp.process(noise()) * 1.4 * Math.exp(-t / 0.03)
      + Math.sin(TAU * 820 * t) * 0.35 * Math.exp(-t / 0.08)) * Math.min(1, t / 0.0008), pan)
}

/** L'épingle qui traverse le couvercle : la pointe, puis l'air qui siffle. */
function epingle(t0, gain = 0.08, pan = 0.15) {
  const bp = new Biquad('bandpass', 5200, 3.2)
  place([[B.sfx, gain], [B.verb, gain * 0.2]], t0, 0.34, (i, t) =>
    (bp.process(noise()) * 6 * Math.exp(-t / 0.0035) + noise() * 0.5 * Math.exp(-t / 0.09)) * Math.min(1, t / 0.0004), pan)
}

/** Le chariot de réassort : les roues sur le carrelage. Son tenu. */
function chariot(t0, len, gain = 0.02) {
  const bp = new Biquad('bandpass', 900, 0.9)
  place([[B.sfx, gain]], t0, len, (i, t) => {
    if (i % 32 === 0) bp.set('bandpass', 720 + 380 * Math.sin(TAU * 1.7 * t), 0.9)
    const roue = Math.sin(TAU * (1180 + 90 * Math.sin(TAU * 2.3 * t)) * t) * 0.25 * Math.max(0, Math.sin(TAU * 0.8 * t))
    return (bp.process(noise()) * 1.4 + roue) * Math.min(1, t / 0.5) * Math.min(1, (len - t) / 0.4)
  }, 0.3)
}

/** Le filet d'eau du robinet. Son tenu, laissé sous la voix. */
function eau(t0, len, gain = 0.024) {
  const bp = new Biquad('bandpass', 1800, 0.8)
  place([[B.sfx, gain]], t0, len, (i, t) => {
    if (i % 32 === 0) bp.set('bandpass', 1500 + 700 * Math.sin(TAU * 3.3 * t), 0.8)
    return bp.process(noise()) * 1.8 * Math.min(1, t / 0.25) * Math.min(1, (len - t) / 0.3)
  }, -0.25)
}

/** Porte de casier métallique. */
function clang(t0, gain = 0.22) {
  const bp = new Biquad('bandpass', 2400, 2.4)
  place([[B.sfx, gain], [B.verb, gain * 0.6]], t0, 0.9, (i, t) =>
    (bp.process(noise()) * 2.4 * Math.exp(-t / 0.05) + Math.sin(TAU * 1180 * t) * 0.5 * Math.exp(-t / 0.22) + Math.sin(TAU * 740 * t) * 0.35 * Math.exp(-t / 0.3)) * Math.min(1, t / 0.0008))
}

/** Froissement de drap / de papier. */
function cloth(t0, len, gain = 0.1) {
  const bp = new Biquad('bandpass', 2800, 0.8)
  place([[B.sfx, gain]], t0, len, (i, t) => {
    if (i % 32 === 0) bp.set('bandpass', 2000 + 1800 * Math.sin(TAU * 3.1 * t), 0.8)
    return bp.process(noise()) * 2 * Math.sin(Math.PI * (t / len)) ** 1.2
  })
}


/** Choc aigu (impact, verre). */
function crash(t0, gain = 0.2) {
  const hp = new Biquad('highpass', 3800, 0.7)
  place([[B.sfx, gain], [B.verb, gain * 0.5]], t0, 1.2, (i, t) => hp.process(noise()) * Math.exp(-t / 0.35) * Math.min(1, t / 0.002))
}

function flashHit(t0) {
  sweep(t0 - 0.12, 0.3, { f0: 3000, f1: 800, gain: 0.12 })
  boom(t0, 0.25, 110, 50, 0.3)
}

// ---------------------------------------- les bruitages propres à l'affaire

/** Le néon du magasin : un ronflement de 100 Hz et des amorçages. Son tenu. */
function fluo(t0, len, gain = 0.018) {
  const bp = new Biquad('bandpass', 1900, 2.2)
  place([[B.sfx, gain]], t0, len, (i, t) => {
    const hum = Math.sin(TAU * 100 * t) * 0.5 + Math.sin(TAU * 300 * t) * 0.18
    const amorce = rand() < 0.0012 ? 3 : 0
    return (hum + bp.process(noise()) * amorce) * Math.min(1, t / 0.5) * Math.min(1, (len - t) / 0.4)
  })
}

/** Le stylo sur le bon de casse : un trait court, râpeux. */
function pen(t0, len = 0.26, gain = 0.06) {
  const bp = new Biquad('bandpass', 3400, 1.1)
  place([[B.sfx, gain]], t0, len, (i, t) => {
    if (i % 24 === 0) bp.set('bandpass', 2600 + 1400 * Math.abs(Math.sin(TAU * 7.3 * t)), 1.1)
    return bp.process(noise()) * 2.2 * Math.sin(Math.PI * (t / len)) ** 1.3
  }, -0.15)
}

// ============================================================ les bruitages

function score() {
  for (const sec of C.sections.slice(1)) {
    if (sec.cut === 'wipe') sweep(sec.t0 - 0.24, 0.5, { f0: 300, f1: 3500, gain: 0.18 })
    else flashHit(sec.t0)
  }
  // 1 · Le magasin fermé à 21 h 15 : le froid, le néon, les boîtes rangées.
  const co = C.sections[0]
  // Sons tenus, 8 dB sous les impacts, et laissés dans les respirations.
  froid(0, co.t1 + 0.4, 0.026)
  fluo(0, co.t1 + 0.4, 0.018)
  chariot(0.2, 3.2, 0.02)
  boom(0.05, 0.3, 56, 29, 0.95)
  crash(0.05, 0.05)
  for (let k = 0; k < 5; k++) boite(0.55 + k * 0.42 + (k % 3) * 0.04, 0.062)
  pop(W('01', 'donne') - 0.06, 0.1, 1400, 700)
  boom(W('01', 'donne') - 0.06, 0.34, 72, 35, 0.6)
  epingle(W('01', 'percait') - 0.26, 0.08)
  stamp(W('01', 'percait') - 0.05, 0.34)
  boom(W('01', 'percait') - 0.05, 0.36, 62, 31, 0.8)
  // 2 · La preuve : le trou d'épingle, et le bon de casse ligne après ligne.
  cloth(S('02') + 0.05, 0.6, 0.085)
  epingle(W('02', 'epingle') - 0.06, 0.09)
  boom(W('02', 'epingle') - 0.06, 0.34, 70, 34, 0.7)
  boite(W('02', 'couvercle') - 0.05, 0.06)
  for (let k = 0; k < 9; k++) tick(W('02', 'casse') - 0.05 + k * 0.15, 0.04, 2300 + k * 90)
  pen(W('02', 'bons') - 0.08, 0.26, 0.06)
  boom(W('02', 'jette') - 0.06, 0.3, 66, 33, 0.65)
  stamp(W('02', 'percee', 1) - 0.06, 0.4)
  boom(W('02', 'percee', 1) - 0.06, 0.44, 58, 29, 1.0)
  // 3 · La fiche : une ligne après l'autre, puis le tampon « JUGÉE ».
  for (const w of ['josiane', 'cinquante', 'vingt', 'rayon']) pop(W('03', w) - 0.1, 0.1, 1200, 600)
  stamp(W('03', 'risque') - 0.05, 0.42)
  boom(W('03', 'risque') - 0.05, 0.42, 64, 31, 0.9)
  gavel(SEC('tribunal').t0 + 0.3)
  gavel(SEC('tribunal').t0 + 0.62, 0.45)
  // 4 · Le duel : chaque réplique porte son objet.
  for (let k = 0; k < 8; k++) boite(S('04') + 0.3 + k * 0.13, 0.05)
  for (let k = 0; k < 4; k++) pop(W('04', 'six') - 0.1 + k * 0.09, 0.055, 1300, 720)
  boom(W('04', 'six') - 0.06, 0.34, 78, 38, 0.6)
  epingle(W('04', 'epingle') - 0.06, 0.075)
  cloth(S('05') + 0.05, 0.5, 0.08)
  for (let k = 0; k < 3; k++) pop(W('05', 'dixneuf') - 0.08 + k * 0.1, 0.055, 1050, 540)
  boom(W('05', 'dixneuf') - 0.06, 0.38, 64, 31, 0.85)
  for (let k = 0; k < 3; k++) tick(S('06') + 0.1 + k * 0.26, 0.05, 2000 + k * 320)
  stamp(W('06', 'delcroix') - 0.06, 0.34)
  boom(W('06', 'delcroix') - 0.06, 0.34, 76, 37, 0.6)
  boom(W('06', 'rien') - 0.06, 0.38, 60, 30, 0.9)
  for (let k = 0; k < 7; k++) boite(S('07') + 0.2 + k * 0.17, 0.055, k % 2 ? 0.35 : -0.35)
  boom(W('07', 'deux') - 0.06, 0.34, 72, 35, 0.65)
  stamp(W('07', 'personne') - 0.05, 0.3)
  for (let k = 0; k < 3; k++) tick(S('08') + 0.2 + k * 0.5, 0.04, 2800)
  boom(W('08', 'maya') - 0.06, 0.36, 66, 33, 0.75)
  boom(W('08', 'jours') - 0.06, 0.4, 58, 29, 0.95)
  eau(W('09', 'coupait') - 0.1, 1.9, 0.024)
  boom(W('09', 'robinet') - 0.06, 0.36, 62, 31, 0.8)
  cloth(S('10') + 0.08, 0.42, 0.07)
  boite(W('10', 'couvercle') - 0.05, 0.06)
  stamp(W('10', 'consommer') - 0.06, 0.34)
  boom(W('10', 'consommer') - 0.06, 0.4, 60, 30, 0.9)
  pop(W('10', 'trois') - 0.08, 0.06, 1200, 620)
  for (let k = 0; k < 7; k++) tick(W('11', 'meres') - 0.08 + k * 0.13, 0.04, 2200 + k * 70)
  boom(W('11', 'sept') - 0.06, 0.34, 68, 33, 0.7)
  for (let k = 0; k < 3; k++) pop(S('12') + 0.1 + k * 0.4, 0.055, 1100, 560)
  stamp(W('12', 'requiers') - 0.06, 0.4)
  boom(W('12', 'requiers') - 0.06, 0.44, 56, 28, 1.0)
  pop(W('13', 'cinq') - 0.1, 0.16, 1500, 800)
  boom(W('13', 'faim') - 0.06, 0.55, 52, 26, 1.35)
  // 5 · La sortie : le vote et l'abonnement, en une seule fois.
  boom(W('14', 'jure') - 0.15, 0.4, 60, 30, 1.2)
  boom(W('14', 'coupable') - 0.1, 0.25, 90, 45, 0.5)
  boom(W('14', 'coupable', 1) - 0.1, 0.25, 90, 45, 0.5)
  pop(W('14', 'vrai') - 0.15, 0.16, 1200, 600)
  pop(W('14', 'vrai'), 0.12, 1600, 900)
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
  setLoudness(B.music, -26, 1, SEC('vote').t0)
  // Le bus des bruitages est normalisé comme les deux autres : laissé à la
  // somme de ses gains, il monte à chaque épisode et finit par couvrir la voix.
  setLoudness(B.sfx, -24)
  const talk = voiceEnvelope(B.voice[0])
  const verb = reverb(B.verb, { room: 0.86, damp: 0.4 })
  const room = reverb(B.room, { room: 0.7, damp: 0.5 })
  const L = new Float32Array(N)
  const R = new Float32Array(N)
  const mix = [
    [B.music, 1, 0.4],
    [B.sfx, 1, 0.45],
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
