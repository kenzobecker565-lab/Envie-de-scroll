/**
 * « 3 800 € » — l'affaire de la cantinière racontée comme un compteur.
 * Instants clés depuis timeline.json. Partagés par l'image et le son.
 *
 * Règle du format : une coupe par seconde environ, toujours sur un mot.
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
  const C = (id) => S(id) - 0.1
  const M = (id, w, n = 0) => W(id, w, n) - 0.06

  const list = [
    ['main', 0],
    ['file', M('01', 'arrive')],
    ['poche', M('01', 'pas')],
    ['sert', M('01', 'elle')],
    ['registre', C('02')],
    ['absent', M('02', 'absent')],
    ['porte', C('03')],
    ['copain', M('03', 'avec')],
    ['deux', C('04')],
    ['croix2', M('04', 'croix')],
    ['novembre', C('05')],
    ['cinq', M('05', 'cinq')],
    ['mars', M('05', 'mars')],
    ['neuf', M('05', 'neuf')],
    ['mangent', C('06')],
    ['cases', M('06', 'cases')],
    ['lettre', C('07')],
    ['boite1', M('07', 'une')],
    ['boite2', M('07', 'deux')],
    ['boite3', M('07', 'trois')],
    ['silence', C('08')],
    ['continue', M('08', 'alors')],
    ['deuxans', C('09')],
    ['repas', M('09', 'mille')],
    ['euros', M('09', 'trois')],
    ['controleur', C('10')],
    ['ouvre', M('10', 'ouvre')],
    ['arret', M('10', 'tout')],
    ['proces', C('11')],
    ['balance', M('11', 'proces')],
    ['box', C('12')],
    ['vole', C('13')],
    ['zero', M('14', 'zero')],
    ['assiette', M('14', 'repas')],
    ['parents', C('15')],
    ['mains', M('15', 'ont')],
    ['toi', C('16')],
    ['peine', M('16', 'zero')],
    ['fin', M('16', 'reponds')],
  ]
  const shots = list.map(([id, t0], i) => ({ id, t0: Math.max(0, t0), t1: i + 1 < list.length ? list[i + 1][1] : tl.duration }))
  // Le bandeau s'efface quand les trois choix arrivent : c'est la signature de fin.
  const signature = M('16', 'zero') + 0.2
  return { S, E, W, line, shots, signature, duration: tl.duration, lines: tl.lines }
}
