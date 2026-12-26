/**
 * ============================================================================
 *  Bande-son du « Troisième » : musique, bruitages, voix.
 * ============================================================================
 *  - Musique : la même ambiance de thriller judiciaire que les autres affaires
 *    (identité de la série).
 *  - Bruitages calés sur cues.js : la cage d'escalier la nuit, la minuterie,
 *    l'essence qui coule, le feu qui monte la cage, les coups aux portes,
 *    les pompiers, les tampons, le marteau, les booms des phrases-chocs.
 *  - Voix : voice/<id>.wav (ElevenLabs), placées d'après timeline.json ;
 *    une légère réverbération de salle sur les avocats.
 *  Sonie : −14 LUFS.
 *
 *   node troisieme/audio.mjs [sortie.wav]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Biquad, SR, TAU, clamp, compress, expInterp, filterBus, limit, loudness, mtof, polyblep, readWav, resample, reverb, voiceEnvelope, writeWav } from '../dsp.mjs'
import { makeCues } from './cues.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const BUILD = path.join(HERE, '..', 'build', 'troisieme')
const C = makeCues(JSON.parse(fs.readFileSync(path.join(HERE, 'timeline.json'), 'utf8')))
const { S, E, W } = C
const DURATION = C.duration
const SEC = (id) => C.sections.find((s) => s.id === id)
// Le choc des deux chiffres : la musique se tait un temps.
const IMPACT = W('13', 'quatorze')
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

/** Vent de nuit (bruit filtré qui ondule). */
function wind(t0, len, gain = 0.05) {
  const bp = new Biquad('bandpass', 500, 0.6)
  place([[B.sfx, gain]], t0, len, (i, t) => {
    if (i % 32 === 0) bp.set('bandpass', 350 + 250 * Math.sin(TAU * 0.3 * t), 0.6)
    return bp.process(noise()) * 1.6 * Math.min(1, t / 0.5) * Math.min(1, (len - t) / 0.4)
  })
}

/** Bip de clavier téléphonique (deux sinus, comme une tonalité DTMF). */
function dtmf(t0, f1, f2, gain = 0.07) {
  place([[B.sfx, gain]], t0, 0.12, (i, t) => (Math.sin(TAU * f1 * t) + Math.sin(TAU * f2 * t)) * 0.5 * Math.min(1, t / 0.004) * Math.min(1, (0.12 - t) / 0.02))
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

/** Pluie fine (bruit filtré, constant). */
function rain(t0, len, gain = 0.06) {
  const hp = new Biquad('highpass', 1800, 0.7)
  place([[B.sfx, gain]], t0, len, (i, t) => hp.process(noise()) * 1.4 * Math.min(1, t / 0.3) * Math.min(1, (len - t) / 0.3))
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

/** L'essence qui coule du bidon : un filet, pas une averse. */
function pour(t0, len, gain = 0.1) {
  const bp = new Biquad('bandpass', 1400, 0.8)
  place([[B.sfx, gain], [B.verb, gain * 0.25]], t0, len, (i, t) => {
    // La fréquence reste franchement positive : un bandpass qu'on pousse vers
    // zéro diverge, et le bus de bruitage part à plusieurs centaines.
    if (i % 32 === 0) bp.set('bandpass', 1150 + 500 * Math.sin(TAU * 2.7 * t) + 220 * Math.sin(TAU * 6.1 * t), 0.8)
    return bp.process(noise()) * 2.2 * Math.min(1, t / 0.25) * Math.min(1, (len - t) / 0.35)
  }, -0.2)
}

/** La flaque qui s'étale sur le carrelage : plus sourd, plus large. */
function puddle(t0, len, gain = 0.06) {
  const lp = new Biquad('lowpass', 900, 0.7)
  place([[B.sfx, gain]], t0, len, (i, t) => lp.process(noise()) * 1.6 * Math.sin(Math.PI * (t / len)) ** 1.4)
}

/** Le feu : un crépitement irrégulier, qui gonfle. */
function fire(t0, len, gain = 0.09) {
  const bp = new Biquad('bandpass', 1100, 0.6)
  const hp = new Biquad('highpass', 2600, 0.7)
  place([[B.sfx, gain], [B.verb, gain * 0.4]], t0, len, (i, t) => {
    const p = clamp(t / Math.max(0.3, len * 0.55))
    if (i % 48 === 0) bp.set('bandpass', 600 + 900 * p + 240 * Math.sin(TAU * 1.7 * t), 0.6)
    const crack = rand() < 0.004 + 0.012 * p ? 2.4 : 0
    return (bp.process(noise()) * 1.8 + hp.process(noise()) * crack) * (0.35 + 0.65 * p) * Math.min(1, t / 0.2) * Math.min(1, (len - t) / 0.4)
  })
}

/** Le souffle du feu qui s'engouffre dans la cage et monte. */
function whoosh(t0, len, gain = 0.16) {
  const bp = new Biquad('bandpass', 400, 1.1)
  place([[B.sfx, gain], [B.verb, gain * 0.5]], t0, len, (i, t) => {
    const p = t / len
    if (i % 16 === 0) bp.set('bandpass', expInterp(260, 2600, p), 1.1)
    return bp.process(noise()) * 2.6 * Math.sin(Math.PI * p) ** 1.1
  })
}

/** Des coups de poing sur une porte en bois. */
function knock(t0, n = 3, gain = 0.26, gap = 0.17) {
  for (let k = 0; k < n; k++) {
    const t = t0 + k * gap
    const lp = new Biquad('lowpass', 1200, 0.9)
    place([[B.sfx, gain], [B.verb, gain * 0.55]], t, 0.4, (i, tt) =>
      (lp.process(noise()) * 2.6 * Math.exp(-tt / 0.02) + Math.sin(TAU * 140 * tt) * 0.8 * Math.exp(-tt / 0.07) + Math.sin(TAU * 86 * tt) * 0.5 * Math.exp(-tt / 0.12)) * Math.min(1, tt / 0.0008))
  }
}

/** Le déclic sec de la minuterie du palier. */
function minuterie(t0, gain = 0.1) {
  const bp = new Biquad('bandpass', 1800, 3)
  place([[B.sfx, gain]], t0, 0.09, (i, t) => bp.process(noise()) * 5 * Math.exp(-t / 0.004) + Math.sin(TAU * 2600 * t) * 0.4 * Math.exp(-t / 0.01))
}

// ============================================================ les bruitages

function score() {
  for (const sec of C.sections.slice(1)) {
    if (sec.cut === 'wipe') sweep(sec.t0 - 0.24, 0.5, { f0: 300, f1: 3500, gain: 0.18 })
    else flashHit(sec.t0)
  }
  // 1 · La cage d'escalier, deux heures du matin : l'air froid, la minuterie,
  // l'essence qui coule au pied de la porte, et le fils qu'elle fait remonter.
  const co = C.sections[0]
  wind(0, co.t1 + 0.4, 0.05)
  crash(0.05, 0.06)
  boom(0.05, 0.3, 56, 29, 0.95)
  minuterie(0.3, 0.09)
  for (let t = 0.75; t < co.t1; t += 0.74) clockTick(t, 0.045, Math.round(t / 0.74) % 2 === 0)
  pour(0.55, Math.max(0.8, W('01', 'fils') - 0.75), 0.11)
  puddle(1.1, 2.0, 0.055)
  boom(W('01', 'feu') - 0.06, 0.3, 74, 36, 0.6)
  stamp(W('01', 'dealer') - 0.06, 0.34)
  minuterie(W('01', 'fils') - 0.3, 0.11)
  boom(W('01', 'fils') - 0.06, 0.28, 80, 40, 0.5)
  // 2 · La preuve : le ticket qui claque, puis le feu qui monte la cage.
  pop(W('02', 'ticket') - 0.12, 0.15, 1600, 760)
  stamp(W('02', 'ticket') - 0.06, 0.34)
  for (let k = 0; k < 3; k++) pop(W('02', 'douze') - 0.2 + k * 0.1, 0.06, 1400, 800)
  stamp(W('02', 'cinq') - 0.06, 0.4)
  boom(W('02', 'cinq') - 0.06, 0.4, 66, 33, 0.8)
  whoosh(W('02', 'quarante') - 0.18, 1.5, 0.17)
  fire(W('02', 'quarante') - 0.05, Math.max(1.2, E('02') - W('02', 'quarante') + 0.6), 0.1)
  boom(W('02', 'monte') - 0.06, 0.3, 70, 34, 0.7)
  minuterie(W('02', 'troisieme') - 0.26, 0.12)
  boom(W('02', 'troisieme') - 0.06, 0.42, 58, 29, 1.0)
  // 3 · La fiche : une ligne après l'autre, puis le tampon « JUGÉE ».
  for (const w of ['carole', 'trenteneuf', 'aidesoignante', 'jamais']) pop(W('03', w) - 0.1, 0.1, 1200, 600)
  stamp(W('03', 'aujourdhui') - 0.05, 0.42)
  boom(W('03', 'aujourdhui') - 0.05, 0.42, 64, 31, 0.9)
  gavel(SEC('tribunal').t0 + 0.3)
  gavel(SEC('tribunal').t0 + 0.62, 0.45)
  // 4 · Le duel : chaque réplique porte son objet.
  for (let k = 0; k < 5; k++) pop(W('04', 'vingttrois') - 0.1 + k * 0.08, 0.06, 1300, 720)
  pour(W('04', 'verse') - 0.12, 0.6, 0.085)
  boom(W('04', 'sortie') - 0.06, 0.3, 82, 40, 0.5)
  for (let k = 0; k < 7; k++) pop(S('05') + 0.1 + k * 0.1, 0.055, 1050, 540)
  stamp(W('05', 'neuf') - 0.06, 0.32)
  boom(W('05', 'plante') - 0.06, 0.34, 68, 33, 0.7)
  ;[[697, 1209], [697, 1336], [852, 1477]].forEach(([f1, f2], k) => dtmf(W('06', 'appele') + 0.02 + k * 0.16, f1, f2, 0.08))
  siren(W('06', 'pompiers') - 0.1, 1.6, 0.034)
  boom(W('06', 'porte') - 0.06, 0.32, 72, 35, 0.65)
  cloth(S('07') + 0.05, 0.5, 0.09)
  for (let k = 0; k < 3; k++) tick(W('07', 'trois') - 0.08 + k * 0.1, 0.05, 2400 + k * 140)
  boom(W('07', 'quatre') - 0.06, 0.3, 76, 37, 0.55)
  minuterie(W('08', 'lescalier') - 0.2, 0.09)
  pour(W('08', 'verse') - 0.1, 0.5, 0.09)
  boom(W('08', 'savait') - 0.06, 0.36, 62, 31, 0.8)
  knock(W('09', 'tape') - 0.12, 4, 0.26, 0.15)
  whoosh(W('09', 'fumee') - 0.2, 0.9, 0.1)
  boom(W('09', 'jours') - 0.06, 0.32, 70, 34, 0.65)
  knock(W('10', 'frappe') - 0.1, 2, 0.24, 0.17)
  boom(W('10', 'troisieme') - 0.06, 0.4, 58, 29, 0.95)
  for (let k = 0; k < 6; k++) tick(S('11') + 0.12 + k * 0.09, 0.05, 2200 + k * 130)
  siren(W('11', 'pompiers') - 0.08, 1.2, 0.03)
  boom(W('11', 'effondree') - 0.06, 0.38, 60, 30, 0.9)
  boom(W('12', 'immeuble') - 0.08, 0.36, 64, 32, 0.8)
  stamp(W('12', 'requiers') - 0.06, 0.4)
  boom(W('12', 'vingt') - 0.06, 0.44, 56, 28, 1.0)
  pop(W('13', 'vingt') - 0.1, 0.16, 1500, 800)
  boom(W('13', 'quatorze') - 0.06, 0.55, 52, 26, 1.35)
  // 5 · La sortie : le vote et l'abonnement, en une seule fois.
  boom(W('14', 'jure') - 0.15, 0.4, 60, 30, 1.2)
  boom(W('14', 'coupable') - 0.1, 0.25, 90, 45, 0.5)
  boom(W('14', 'coupable', 1) - 0.1, 0.25, 90, 45, 0.5)
  pop(W('14', 'vrai') - 0.15, 0.16, 1200, 600)
  pop(W('14', 'vrai'), 0.12, 1600, 900)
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
  setLoudness(B.music, -26, 1, SEC('vote').t0)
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
