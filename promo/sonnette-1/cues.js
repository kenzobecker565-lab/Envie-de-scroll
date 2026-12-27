/**
 * Instants clés de « La sonnette » (trois parties), calculés à partir de timeline.json
 * (écrit par voix.py). Partagés par l'image (main.js) et le son (audio.mjs).
 */

export const FPS = 60
export const WIDTH = 1080
export const HEIGHT = 1920

const norm = (s) =>
  s
    .toLowerCase().replace(/œ/g, 'oe')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '')

export function makeCues(tl) {
  const line = (id) => {
    const l = tl.lines.find((x) => x.id.startsWith(id))
    if (!l) throw new Error(`Réplique inconnue : ${id}`)
    return l
  }
  const has = (id) => tl.lines.some((x) => x.id.startsWith(id))
  const S = (id) => line(id).start
  const E = (id) => line(id).start + line(id).dur
  const W = (id, word, n = 0) => {
    const found = line(id).words.filter((w) => norm(w.w).startsWith(norm(word)))
    if (!found[n]) throw new Error(`Mot « ${word} » introuvable dans ${id}`)
    return found[n].t
  }
  const cut = (id) => S(id) - 0.15

  // Les scènes. « cut » : transition d'entrée.
  //   accueil, ecran — l'ouverture.
  //   fiche    — FICHE · PRÉVENUE (partie 1 seulement).
  //   tribunal — le duel.
  //   chute    — la révélation qui donne envie de voir la suite (réplique 20).
  //   vote     — la sortie : le vote, ou l'annonce de la partie suivante.
  const fiche = line('03').words.some((w) => norm(w.w) === 'jugee')
  const debat = E('03') + 0.1
  const sections = [
    { id: 'accueil', t0: 0, t1: cut('02') },
    { id: 'ecran', t0: cut('02'), t1: fiche ? cut('03') : debat },
    ...(fiche ? [{ id: 'fiche', t0: cut('03'), t1: debat, cut: 'flash' }] : []),
    { id: 'tribunal', t0: debat, t1: cut(has('20') ? '20' : '14'), cut: 'flash' },
    ...(has('20') ? [{ id: 'chute', t0: cut('20'), t1: cut('14'), cut: 'flash' }] : []),
    { id: 'vote', t0: cut('14'), t1: tl.duration, cut: 'flash' },
  ]
  // Signature de la marque (proces/marque.mjs).
  const signature = has('20') ? W('14', 'abonne') - 0.35 : W('14', 'coupable', 1) + 0.4
  const signatureY = 150
  return { S, E, W, has, line, sections, signature, signatureY, duration: tl.duration, lines: tl.lines }
}
