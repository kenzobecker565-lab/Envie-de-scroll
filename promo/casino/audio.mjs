/**
 * ============================================================================
 *  Bande-son de « Le casse du Grand-Phare » : le casse, le carton, puis le prétoire.
 * ============================================================================
 *  - Musique : la même ambiance de thriller judiciaire que les autres affaires
 *    (identité de la série).
 *  - Bruitages calés sur cues.js : papier, rue de nuit et sirène lointaine,
 *    mois qui défilent, tampons, marteau, booms des phrases-chocs, abonnement.
 *  - Voix : voice/<id>.wav (Chatterbox, voir ../voix-libres), placées d'après
 *    timeline.json ; une légère réverbération de salle sur les avocats.
 *  Sonie : −14 LUFS.
 *
 *   node casino/audio.mjs [sortie.wav]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Biquad, SR, TAU, clamp, compress, expInterp, filterBus, limit, loudness, mtof, polyblep, readWav, resample, reverb, voiceEnvelope, writeWav } from '../dsp.mjs'
import { makeCues } from './cues.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const BUILD = path.join(HERE, '..', 'build', 'casino')
const C = makeCues(JSON.parse(fs.readFileSync(path.join(HERE, 'timeline.json'), 'utf8')))
const { S, E, W } = C
const DURATION = C.duration
const SHOT = Object.fromEntries(C.shots.map((s) => [s.id, s]))
const SEC = (id) => SHOT[id]
// Le trou d'air : le gymnase, la nuit, quand ils dorment. La musique se tait.
// Le trou d'air : le carton qui claque. La musique se tait, le chiffre reste seul.
const CREUX = [SHOT.carton.t0, SHOT.pretoire.t0]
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
  const debat = SHOT.pretoire.t0
  const sortie = SHOT.libre.t0
  const fin = SHOT.question.t0
  for (let bar = 0, t = 0; t < DURATION - 0.4; bar++, t += BAR) {
    const ch = CH[bar % 4]
    // Trois régimes : le conte (tendu mais tenu), le débat (nerveux), la sortie (suspendue).
    const mort = t > CREUX[0] - 0.2 && t < CREUX[1] - 0.2
    const inten = t < 3 ? 0.45 : t > debat ? 1 : 0.65 + 0.3 * clamp((t - 3) / 24)
    strings(t, Math.min(BAR, DURATION - t), [ch[1], ch[2], ch[3]], (mort ? 0.018 : 0.055) * inten, { cutoff: 900 + inten * 900 })
    if (mort || t > sortie - 0.2) continue
    for (let k = 0; k < 8; k++) {
      const tt = t + k * (BEAT / 2)
      if (tt >= DURATION - 0.3) break
      pulse(tt, ch[0] + 12 * (k % 2), (k % 2 ? 0.055 : 0.1) * inten)
      if (k % 2 === 1 && t > debat - BAR) hat(tt, 0.035 * inten)
    }
    for (const b of [0, 2]) if (t + b * BEAT < DURATION - 0.3) drum(t + b * BEAT, (t > debat ? 0.28 : 0.2) * inten)
  }
  // La sortie : plus de rythme, une nappe grave et un piano très espacé.
  strings(sortie, DURATION - sortie, [26, 38, 45], 0.07, { attack: 0.7, cutoff: 820 })
  for (let k = 0; k < 6; k++) {
    const tt = sortie + k * (BAR / 2)
    if (tt < DURATION - 1) piano(tt, CH[k % 4][4] + 12, 0.055, k % 2 ? 0.35 : -0.35)
  }
  strings(fin, DURATION - fin, [31, 43], 0.05, { attack: 0.5, cutoff: 900 })
}

/** Tampon encreur. */
function stamp(t0, gain = 0.3) {
  boom(t0, gain, 120, 55, 0.12)
  const bp = new Biquad('bandpass', 1200, 0.9)
  place([[B.sfx, gain * 0.6]], t0, 0.08, (i, t) => bp.process(noise()) * 2 * Math.exp(-t / 0.015))
}

/** Vent de janvier : bruit filtré qui ondule, la rue vide. */
function wind(t0, len, gain = 0.05) {
  const bp = new Biquad('bandpass', 500, 0.6)
  place([[B.sfx, gain]], t0, len, (i, t) => {
    if (i % 32 === 0) bp.set('bandpass', 320 + 260 * Math.sin(TAU * 0.27 * t), 0.6)
    return bp.process(noise()) * 1.7 * Math.min(1, t / 0.4) * Math.min(1, (len - t) / 0.4)
  })
}

/** Le trousseau : plusieurs petits chocs métalliques très proches. */
function cles(t0, gain = 0.26) {
  for (let k = 0; k < 7; k++) {
    const d = k * 0.035 + rand() * 0.02
    const bp = new Biquad('bandpass', 2600 + rand() * 2600, 7)
    place([[B.sfx, gain * (0.5 + rand() * 0.5)], [B.verb, gain * 0.3]], t0 + d, 0.22, (i, t) => bp.process(noise()) * 6 * Math.exp(-t / 0.035))
  }
}

/** La serrure, puis le battant du portail qui grince et claque. */
function portail(t0) {
  const bp = new Biquad('bandpass', 1500, 5)
  place([[B.sfx, 0.3], [B.verb, 0.2]], t0, 0.14, (i, t) => bp.process(noise()) * 5 * Math.exp(-t / 0.02))
  const grince = new Biquad('bandpass', 900, 9)
  place([[B.sfx, 0.14], [B.verb, 0.3]], t0 + 0.14, 1.1, (i, t) => {
    if (i % 16 === 0) grince.set('bandpass', 700 + 500 * Math.sin(TAU * 1.6 * t) + 180 * Math.sin(TAU * 7 * t), 9)
    return grince.process(noise()) * 7 * Math.sin(Math.PI * clamp(t / 1.1)) ** 0.8
  })
  boom(t0 + 1.1, 0.26, 110, 44, 0.3)
}

/** Les néons du gymnase : le claquement du starter, puis le bourdonnement. */
function neon(t0, len) {
  for (const d of [0, 0.09, 0.2]) tick(t0 + d, 0.11, 1800)
  place([[B.sfx, 0.028]], t0 + 0.26, len, (i, t) => (Math.sin(TAU * 100 * t) * 0.6 + Math.sin(TAU * 200 * t) * 0.25 + noise() * 0.12) * Math.min(1, t / 0.2) * Math.min(1, (len - t) / 0.4))
}

/** Respirations lentes : les quatre qui dorment. */
function souffles(t0, len) {
  const bp = new Biquad('bandpass', 420, 0.7)
  place([[B.sfx, 0.05]], t0, len, (i, t) => {
    const c = (Math.sin(TAU * 0.28 * t) + 1) / 2
    if (i % 64 === 0) bp.set('bandpass', 320 + 240 * c, 0.7)
    return bp.process(noise()) * 2.4 * (0.25 + 0.75 * c ** 2) * Math.min(1, t / 0.4) * Math.min(1, (len - t) / 0.4)
  })
}

/** Le moteur de la caméra de surveillance, et son bip. */
function camera(t0) {
  const bp = new Biquad('bandpass', 1900, 6)
  place([[B.sfx, 0.09]], t0, 0.7, (i, t) => bp.process(noise()) * 3 * Math.sin(Math.PI * clamp(t / 0.7)))
  for (const d of [0.08, 0.5]) tick(t0 + d, 0.1, 3600)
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

/** Le bulletin : le papier qu'on plie, puis la fente de l'urne. */
function bulletin(t0) {
  const hp = new Biquad('highpass', 2600, 0.8)
  place([[B.sfx, 0.16]], t0, 0.45, (i, t) => hp.process(noise()) * 2.2 * Math.exp(-t / 0.12) * (0.4 + 0.6 * Math.abs(Math.sin(TAU * 7 * t))))
  pop(t0 + 0.5, 0.18, 1400, 520)
}

// ============================================================ les bruitages

function score() {
  // Le casse : une coupe par phrase. Les changements de lieu portent un éclair.
  const grands = new Set(['jeton', 'clavier', 'six', 'salle', 'escalier', 'cles', 'tresor', 'camionnette', 'murecrans', 'oriane', 'carton', 'pretoire', 'd1', 'd3b', 'p3', 'libre', 'millions', 'question'])
  for (const s of C.shots) {
    if (s.t0 <= 0) continue
    if (grands.has(s.id)) flashHit(s.t0)
    else tick(s.t0 - 0.01, 0.07, 2800 + ((s.t0 * 977) % 5) * 300)
  }
  // La salle des machines : la rumeur du casino et les néons tiennent tout le casse.
  crowd(0, SHOT.escalier.t0, 0.05)
  neon(0.04, SHOT.clavier.t0 - 0.04)
  neon(SHOT.salle.t0 + 0.06, SHOT.escalier.t0 - SHOT.salle.t0)
  // Le jeton qui roule : des petits clics de plus en plus serrés.
  for (let k = 0; k < 7; k++) tick(0.1 + k * (0.14 - k * 0.012), 0.05, 2600 + k * 160)
  // Le clavier à code : quatre bips, et le déclic de la gâche.
  for (let k = 0; k < 4; k++) tick(SHOT.clavier.t0 + 0.14 + k * 0.17, 0.11, 2200 + k * 240)
  pop(SHOT.six.t0 - 0.08, 0.2, 700, 280)
  // Le sous-sol : les deux clés dans les serrures, puis la porte qui cède.
  cles(SHOT.porte.t0 + 0.12, 0.2)
  cles(SHOT.cles.t0 + 0.08, 0.3)
  portail(SHOT.tresor.t0 - 0.1)
  boom(SHOT.tresor.t0 + 0.04, 0.46, 62, 30, 1.1)
  // Les douze millions : le gros chiffre a droit à son coup.
  boom(W('06', 'millions') - 0.05, 0.5, 68, 32, 1.0)
  // La camionnette : le moteur qui démarre, puis s'éloigne.
  moteur(SHOT.camionnette.t0 + 0.2, SHOT.murecrans.t0 - SHOT.camionnette.t0 - 0.2)
  stamp(SHOT.depart.t0 + 0.08, 0.32)
  // Le mur d'écrans : le bourdonnement des tubes, et le clic de la caméra.
  camera(SHOT.murecrans.t0 + 0.06)
  place([[B.sfx, 0.05]], SHOT.murecrans.t0, SHOT.oriane.t0 - SHOT.murecrans.t0, (i, t) => noise() * 0.5 * Math.min(1, t / 0.1))
  // L'interpellation, puis le carton : un boom, et le silence.
  siren(SHOT.oriane.t0 - 0.1, 2.6, 0.04)
  boom(SHOT.carton.t0 + 0.02, 0.58, 56, 26, 1.5)
  // Le prétoire : marteau, puis la salle qui s'installe.
  gavel(SHOT.pretoire.t0 + 0.12)
  gavel(SHOT.pretoire.t0 + 0.44, 0.45)
  crowd(SHOT.pretoire.t0 + 0.2, 2.2, 0.05)
  // Le procureur : un coup sec sous chacune de ses répliques.
  for (const id of ['pretoire', 'p1b', 'p1c', 'p3', 'p4']) boom(SHOT[id].t0 + 0.04, 0.2, 90, 44, 0.45)
  // L'avocate : un pop plus clair, c'est elle qui ouvre les portes.
  for (const id of ['d1', 'd2', 'd2b', 'd3', 'd4', 'd4b']) pop(SHOT[id].t0 + 0.04, 0.16, 820, 360)
  // « Cinq ans. » : le procureur donne lui-même le chiffre qui le tue.
  crash(SHOT.p2.t0 - 0.05, 0.12)
  // Quatorze mois sans autorisation : retour au mur d'écrans, un boom creux.
  boom(SHOT.d3b.t0 + 0.03, 0.44, 60, 28, 1.2)
  place([[B.sfx, 0.05]], SHOT.d3b.t0, SHOT.p3.t0 - SHOT.d3b.t0, (i, t) => noise() * 0.5 * Math.min(1, t / 0.1))
  // Elle sort libre : la salle réagit, puis le coffre vide.
  crowd(SHOT.libre.t0, SHOT.millions.t0 - SHOT.libre.t0, 0.06)
  boom(SHOT.millions.t0 + 0.04, 0.42, 58, 28, 1.3)
  // La question : un dernier boom, le marteau, et le silence.
  boom(SHOT.question.t0 + 0.05, 0.5, 58, 28, 1.4)
  gavel(SHOT.question.t0 + 0.05, 0.5)
}

/** Un moteur diesel qui tourne, puis s'éloigne : la camionnette. */
function moteur(t0, len) {
  let ph = 0
  const lp = new Biquad('lowpass', 420, 1.1)
  place([[B.sfx, 0.09], [B.verb, 0.04]], t0, len, (i, t) => {
    const f = 46 + 6 * Math.sin(TAU * 0.8 * t) + 10 * clamp(t / len)
    ph += (TAU * f) / SR
    const away = 1 - 0.65 * clamp((t - len * 0.5) / Math.max(0.2, len * 0.5))
    return lp.process(Math.sin(ph) * 0.8 + Math.sin(ph * 2.02) * 0.3 + noise() * 0.25) * Math.min(1, t / 0.2) * away
  })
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
  setLoudness(B.music, -25, 1, SHOT.libre.t0)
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
