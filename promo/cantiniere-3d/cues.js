/**
 * « Le procès de la cantinière » (version 3D blocs) : instants clés calculés
 * depuis timeline.json (écrit par voix.py). Partagés par l'image (main.js) et
 * le son (audio.mjs).
 */

export const FPS = 30
export const WIDTH = 1080
export const HEIGHT = 1920

export const norm = (s) =>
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
  const S = (id) => line(id).start
  const E = (id) => line(id).start + line(id).dur
  const W = (id, word, n = 0) => {
    const found = line(id).words.filter((w) => norm(w.w).startsWith(norm(word)))
    if (!found[n]) throw new Error(`Mot « ${word} » introuvable dans ${id}`)
    return found[n].t
  }
  const cut = (id) => S(id) - 0.12
  // Les plans : [nom, début]. Chaque plan dure jusqu'au suivant.
  const list = [
    ['plateau', 0],
    ['service', W('01', 'nourri') - 0.2],
    ['neuf', W('01', 'neuf') - 0.15],
    ['registre', cut('02')],
    ['midi', W('02', 'midis') - 0.15],
    ['dessert', W('02', 'deuxieme') - 0.2],
    ['nadia', cut('03')],
    ['tribunal', W('03', 'jugee') - 0.3],
    ['p1', cut('04')],
    ['d1', cut('05')],
    ['p2', cut('06')],
    ['d2', cut('07')],
    ['p3', cut('08')],
    ['d3', cut('09')],
    ['p4', cut('10')],
    ['d4', cut('11')],
    ['yanis', W('11', 'yanis') - 0.2],
    ['p5', cut('12')],
    ['d5', cut('13')],
    ['vote', cut('14')],
    ['abonne', cut('15')],
  ]
  const shots = list.map(([id, t0], i) => ({ id, t0: Math.max(0, t0), t1: i + 1 < list.length ? list[i + 1][1] : tl.duration }))
  // Signature de la marque : après « Coupable… ou non coupable ? ».
  const signature = W('14', 'coupable', 1) + 0.4
  return { S, E, W, line, shots, signature, duration: tl.duration, lines: tl.lines }
}
