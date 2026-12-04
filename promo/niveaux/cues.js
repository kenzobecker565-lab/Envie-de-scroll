/**
 * Instants clés de « À quel moment ça devient coupable ? ».
 * Calculés à partir de timeline.json (écrit par voix.py).
 *
 * Ce format n'a pas de procès : un seul décor, la cantine, et cinq paliers.
 * Les paliers ne sont pas des scènes — ce sont des coupes de caméra à
 * l'intérieur de la même scène (voir OUV dans main.js).
 */

export const FPS = 30
export const WIDTH = 1080
export const HEIGHT = 1920

const norm = (s) =>
  s
    .toLowerCase()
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

  const sections = [
    { id: 'cantine', t0: 0, t1: cut('07') },
    { id: 'vote', t0: cut('07'), t1: tl.duration, cut: 'wipe' },
  ]
  const signature = tl.duration + 10
  return { S, E, W, has, line, sections, signature, duration: tl.duration, lines: tl.lines }
}
