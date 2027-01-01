/**
 * ============================================================================
 *  Bande-son de « La sonnette », partie 2 : musique, bruitages, voix.
 * ============================================================================
 *  - Musique : la même ambiance de thriller judiciaire que les autres affaires
 *    (identité de la série).
 *  - Bruitages calés sur cues.js : le poison, l’arrestation, le détecteur qui hurle, le carnet.
 *  - Voix : voice/<id>.wav (vidIQ), placées d'après timeline.json ;
 *    une légère réverbération de salle sur les avocats.
 *  Sonie : −14 LUFS. Le bus `sfx` est normalisé à −24 LUFS et ducké à 0,45
 *  sous la voix : sans ça il dérive à chaque épisode et couvre les répliques.
 *  Les sons tenus (le feu, la sirène, la salle) sont 8 dB sous les impacts.
 *
 *   node sonnette-2/audio.mjs [sortie.wav]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Biquad, SR, TAU, clamp, compress, expInterp, filterBus, limit, loudness, mtof, polyblep, readWav, resample, reverb, voiceEnvelope, writeWav } from '../dsp.mjs'
import { makeCues } from './cues.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const BUILD = path.join(HERE, '..', 'build', 'sonnette-2')
const C = makeCues(JSON.parse(fs.readFileSync(path.join(HERE, 'timeline.json'), 'utf8')))
const { S, E, W } = C
const DURATION = C.duration
const SEC = (id) => C.sections.find((s) => s.id === id)
// Le choc des deux chiffres : la musique se tait un temps.
const IMPACT = W('20', 'innocent')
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

/** Une touche du clavier : deux chocs brefs, jamais tout à fait la même. */
function touche(t0, gain = 0.09) {
  const f = 1900 + 900 * rand()
  const bp = new Biquad('bandpass', f, 1.2)
  const pan = rand() * 0.6 - 0.3
  place([[B.sfx, gain], [B.verb, gain * 0.1]], t0, 0.09, (i, t) => bp.process(noise()) * 2.4 * (Math.exp(-t / 0.006) + (t > 0.045 ? 0.4 * Math.exp(-(t - 0.045) / 0.006) : 0)) + Math.sin(TAU * 170 * t) * 0.35 * Math.exp(-t / 0.02), pan)
}

/** La sirène deux tons, qui passe de droite à gauche. Son tenu, discret. */
function sirene(t0, len, gain = 0.03) {
  for (const [side, p0] of [[-1, 0], [1, 1]]) {
    const lp = new Biquad('lowpass', 1500, 0.7)
    let ph = 0
    place([[B.sfx, gain], [B.verb, gain * 0.6]], t0, len, (i, t) => {
      const p = t / len
      const dop = 1.03 - 0.06 * p
      ph = (ph + ((Math.floor(t / 0.48) % 2 ? 435 : 580) * dop) / SR) % 1
      const vol = Math.sin(Math.PI * p) ** 0.8 * (p0 ? 1 - p : p)
      return lp.process(Math.sin(TAU * ph) + 0.3 * Math.sin(TAU * 3 * ph)) * vol
    }, side * 0.7)
  }
}

/** Le moteur du camion. */
function moteur(t0, len, gain = 0.05) {
  const lp = new Biquad('lowpass', 320, 0.8)
  let ph = 0
  place([[B.sfx, gain]], t0, len, (i, t) => {
    ph = (ph + (58 + 14 * Math.sin(Math.PI * (t / len))) / SR) % 1
    return lp.process((2 * ph - 1) * 0.8 + noise() * 0.5) * Math.sin(Math.PI * (t / len))
  })
}

/** Le feu : un souffle grave et des craquements. Tenu bas sous la voix. */
function feu(t0, len, gain = 0.03) {
  const lp = new Biquad('lowpass', 420, 0.6)
  place([[B.sfx, gain]], t0, len, (i, t) => lp.process(noise()) * 2.2 * (0.8 + 0.2 * Math.sin(TAU * 2.3 * t)) * Math.min(1, t / 0.25) * Math.min(1, (len - t) / 0.35))
  for (let t = 0.05; t < len - 0.2; t += 0.05 + rand() * 0.2) {
    const bp = new Biquad('bandpass', 1400 + rand() * 2600, 2)
    const g = gain * (0.6 + rand() * 1.4)
    place([[B.sfx, g]], t0 + t, 0.03, (i, u) => bp.process(noise()) * 3 * Math.exp(-u / 0.005), rand() * 1.2 - 0.6)
  }
}

/** Un pas de course sur le trottoir. */
function pas(t0, gain = 0.09, pan = 0) {
  const lp = new Biquad('lowpass', 900, 0.9)
  place([[B.sfx, gain], [B.verb, gain * 0.3]], t0, 0.12, (i, t) => (lp.process(noise()) * 2.2 + Math.sin(TAU * 92 * t) * 0.7) * Math.exp(-t / 0.024), pan)
}

/** Le rideau de fer : il roule, puis il claque. */
function rideau(t0, len, gain = 0.05) {
  const bp = new Biquad('bandpass', 1500, 0.9)
  place([[B.sfx, gain], [B.verb, gain * 0.4]], t0, len, (i, t) => bp.process(noise()) * 2.6 * (0.45 + 0.55 * Math.abs(Math.sin(TAU * 17 * t))) * Math.min(1, t / 0.05))
}

/** Petit carillon clair : une bonne nouvelle. */
function carillon(t0, notes = [74, 78, 81, 86], gain = 0.07) {
  notes.forEach((m, k) => place([[B.sfx, gain], [B.verb, gain * 0.9]], t0 + k * 0.07, 1.2, (i, t) => Math.sin(TAU * mtof(m) * t) * Math.exp(-t / 0.3) * Math.min(1, t / 0.003), k * 0.2 - 0.3))
}

/** Bip d'appel ou de machine. */
function bip(t0, f = 1000, len = 0.12, gain = 0.04) {
  place([[B.sfx, gain], [B.verb, gain * 0.3]], t0, len, (i, t) => Math.sin(TAU * f * t) * Math.min(1, t / 0.004) * Math.min(1, (len - t) / 0.02), 0.15)
}

/** Alerte de départ : trois coups de corne. */
function alerte(t0, gain = 0.09) {
  for (let k = 0; k < 3; k++) {
    const lp = new Biquad('lowpass', 1800, 0.7)
    place([[B.sfx, gain], [B.verb, gain * 0.4]], t0 + k * 0.17, 0.12, (i, t) => lp.process(Math.sign(Math.sin(TAU * 620 * t)) * 0.5 + Math.sin(TAU * 930 * t) * 0.4) * Math.min(1, t / 0.004) * Math.min(1, (0.12 - t) / 0.02))
  }
}

const hit = (t0, g = 0.36, f0 = 60, f1 = 30, d = 0.85) => {
  stamp(t0, g)
  boom(t0, g + 0.04, f0, f1, d)
}
const whoosh = (t0, g = 0.16) => sweep(t0 - 0.2, 0.44, { f0: 400, f1: 3200, gain: g })

/** Un klaxon : deux notes, au loin dans le bouchon. */
function klaxon(t0, len = 0.3, gain = 0.04, pan = 0, f = 392) {
  const lp = new Biquad('lowpass', 1700, 0.7)
  place([[B.sfx, gain], [B.verb, gain * 0.6]], t0, len, (i, t) => lp.process(Math.sign(Math.sin(TAU * f * t)) * 0.4 + Math.sign(Math.sin(TAU * f * 1.26 * t)) * 0.35) * Math.min(1, t / 0.012) * Math.min(1, (len - t) / 0.03), pan)
}
/** Crissement de pneus. */
function pneus(t0, len = 0.5, gain = 0.1) {
  const bp = new Biquad('bandpass', 1900, 7)
  place([[B.sfx, gain], [B.verb, gain * 0.4]], t0, len, (i, t) => {
    if (i % 32 === 0) bp.set('bandpass', 1900 + 240 * Math.sin(TAU * 11 * t) - 300 * (t / len), 7)
    return bp.process(noise()) * 6 * Math.min(1, t / 0.03) * Math.min(1, (len - t) / 0.1)
  })
}

/** Le vent, un souffle modulé. Son tenu : toujours bas. */
function vent(t0, len, gain = 0.035, f = 700) {
  const bp = new Biquad('bandpass', f, 0.8)
  place([[B.sfx, gain]], t0, len, (i, t) => {
    if (i % 64 === 0) bp.set('bandpass', f * (1 + 0.35 * Math.sin(TAU * 0.7 * t) + 0.12 * Math.sin(TAU * 1.9 * t)), 0.8)
    return bp.process(noise()) * 2.6 * Math.min(1, t / 0.3) * Math.min(1, (len - t) / 0.4)
  })
}
/** L'eau qui coule : un bruit plus grave et des gouttes. Son tenu. */
function eau(t0, len, gain = 0.035) {
  const lp = new Biquad('lowpass', 1500, 0.6)
  const hp = new Biquad('highpass', 260, 0.6)
  place([[B.sfx, gain]], t0, len, (i, t) => hp.process(lp.process(noise())) * 2 * (0.8 + 0.2 * Math.sin(TAU * 1.7 * t)) * Math.min(1, t / 0.2) * Math.min(1, (len - t) / 0.35))
  for (let t = 0.1; t < len - 0.2; t += 0.12 + rand() * 0.22) pop(t0 + t, gain * 1.3, 500 + rand() * 500, 900 + rand() * 500, rand() - 0.5)
}
/** Une alarme de cabine : deux notes sèches qui se répondent. */
function alarmeSon(t0, len, gain = 0.05) {
  for (let t = 0, k = 0; t < len; t += 0.16, k++) bip(t0 + t, k % 2 ? 740 : 990, 0.11, gain)
}
/** Deux coups frappés à la porte. */
const toc = (t0, g = 0.3) => { boom(t0, g, 180, 90, 0.05); tick(t0, g * 0.4, 700) }

/** Corne de brume, lointaine : le bateau qui n'existe pas. */
function corne(t0, len = 1.1, gain = 0.09) {
  const lp = new Biquad('lowpass', 620, 0.8)
  let ph = 0
  place([[B.sfx, gain], [B.verb, gain * 1.4]], t0, len, (i, t) => {
    ph = (ph + (104 - 5 * (t / len)) / SR) % 1
    return lp.process((2 * ph - 1) * 0.8 + Math.sin(TAU * 1.5 * ph)) * Math.min(1, t / 0.12) * Math.min(1, (len - t) / 0.4)
  })
}
/** Le treuil : un moteur grave et des cliquets. Son tenu, discret. */
function treuil(t0, len, gain = 0.07) {
  moteur(t0, len, gain)
  for (let t = 0; t < len; t += 0.085) tick(t0 + t, gain * 0.8, 1100 + 200 * rand())
}

function score() {
  for (const sec of C.sections.slice(1)) if (sec.cut === 'flash') flashHit(sec.t0)
  for (const l of C.lines) if (l.who !== 'narrateur' && !l.id.startsWith('04')) whoosh(l.start - 0.12, 0.19)
  /** La sonnette du car : le son de la série. */
  const ding = (t, g = 0.17) => { bip(t, 1568, 0.1, g * 0.7); carillon(t, [91], g); tick(t, 0.1, 1200) }
  const portes = (t) => { sweep(t - 0.16, 0.3, { f0: 3200, f1: 500, gain: 0.16 }); clang(t + 0.1, 0.2); boom(t + 0.1, 0.36, 80, 34, 0.5) }
  boom(0.05, 0.36, 50, 25, 1.4)
  whoosh(W('01', 'grande') - 0.05, 0.22)
  for (const t of [W('02', 'sonne') - 0.08, W('02', 'trois') + 0.06, W('02', 'fois') + 0.06]) ding(t)
  boom(W('02', 'peur') - 0.05, 0.3, 50, 25, 1.1)
  hit(W('02', 'rendue') - 0.05, 0.3, 60, 30, 0.8)
  moteur(W('02', 'emmenee') - 0.2, 1.3, 0.07)
  for (let k = 0; k < 4; k++) bip(S('03') + 0.1 + k * 0.5, 940, 0.09, 0.05)
  stamp(W('03', 'empoisonnee') - 0.05, 0.36)
  boom(W('03', 'empoisonnee'), 0.4, 54, 26, 1.1)
  sirene(W('03', 'police') - 0.1, 1.5, 0.05)
  clang(W('03', 'arrete') - 0.1, 0.26)
  whoosh(W('04', 'deux') - 0.1, 0.2)
  sweep(W('04', 'nuit') - 0.2, 1.2, { f0: 900, f1: 300, gain: 0.12 })
  hit(W('04', 'morts') - 0.05, 0.38, 50, 25, 1.2)
  bip(W('05', 'message') - 0.05, 1320, 0.09, 0.08)
  bip(W('05', 'message') + 0.08, 1760, 0.12, 0.08)
  for (let k = 0; k < 5; k++) pop(W('05', 'tous') - 0.05 + k * 0.12, 0.13, 900 + 120 * k, 1500)
  hit(W('05', 'empoisonne') - 0.05, 0.32, 58, 29, 0.8)
  sirene(W('06', 'tout'), 1.2, 0.04)
  clang(W('06', 'police') - 0.05, 0.22)
  for (let k = 0; k < 3; k++) boom(W('07', 'trois') + k * 0.12, 0.26, 60, 30, 0.4)
  boom(W('07', 'frappe'), 0.5, 80, 30, 0.6)
  crash(W('07', 'frappe') + 0.02, 0.12)
  piano(W('07', 'oeil'), 62, 0.14)
  pop(W('08', 'poison') - 0.05, 0.16, 500, 1100)
  hit(W('08', 'chez') - 0.05, 0.32, 60, 30, 0.8)
  hit(W('09', 'mais'), 0.42, 50, 25, 1.4)
  for (let k = 0; k < 5; k++) pas(S('20') - 0.05 + k * 0.24, 0.17, -0.2 + 0.08 * k)
  for (let k = 0; k < 3; k++) bip(W('20', 'detecteur') - 0.4 + k * 0.4, 1500, 0.06, 0.05)
  for (let k = 0; k < 8; k++) bip(W('20', 'hurler') - 0.15 + k * 0.11, k % 2 ? 2100 : 1700, 0.09, 0.085)
  whoosh(W('20', 'derriere') + 0.1, 0.2)
  hit(W('20', 'chaudiere'), 0.42, 54, 26, 1.1)
  sweep(W('20', 'fuit'), 1.8, { f0: 5200, f1: 4200, q: 0.8, gain: 0.07 })
  hit(W('20', 'innocent') - 0.05, 0.46, 48, 23, 1.6)
  cloth(W('20', 'carnet') - 0.5, 0.45, 0.13)
  stamp(W('20', 'carnet') - 0.05, 0.28)
  boom(W('20', 'savait') - 0.05, 0.36, 50, 25, 1.2)
  boom(W('20', 'semaines') - 0.1, 0.4, 44, 22, 1.6)
  // La suite : la question, la théorie, l'abonnement.
  boom(W('14', 'quest') - 0.15, 0.4, 60, 30, 1.2)
  pop(W('14', 'dis') - 0.1, 0.18, 800, 1500)
  pop(W('14', 'abonne') - 0.1, 0.18, 1200, 600)
  stamp(W('14', 'partie') - 0.05, 0.34)
  for (const k of [0, 0.3, 0.6]) ding(E('14') + 0.2 + k, 0.14)
}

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
