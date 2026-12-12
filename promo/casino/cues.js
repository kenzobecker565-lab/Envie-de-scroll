/**
 * « Le casse du Grand-Phare » — format « le vice de procédure ».
 * Instants clés depuis timeline.json. Partagés par l'image et le son.
 *
 * Trois temps, trois rythmes de coupe :
 *  - l'ouverture (0 à 6 s) : cinq plans courts, un détail vu de près à chaque fois ;
 *  - le crime joué (6 à 25 s) : une coupe par phrase, parfois deux, on ne commente pas ;
 *  - le prétoire (25 à 66 s) : une coupe par réplique, la faille énoncée au milieu.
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
  const M = (id, w, n = 0) => W(id, w, n) - 0.07

  const list = [
    // --- L'ouverture : cinq plans courts, jamais un plan large tenu
    ['jeton', 0], //                            1 · macro : un jeton qui roule sur le tapis vert
    ['enseigne', M('01', 'casino')], //         2 · l'enseigne du Grand-Phare, de près
    ['clavier', C('02')], //                    3 · une main gantée sur le clavier du quai
    ['six', M('02', 'quai')], //                4 · six silhouettes dans le néon rouge
    ['salle', M('02', 'codes')], //             5 · la salle des machines, révélée à plat
    // --- Le crime, joué en entier
    ['traversee', M('03', 'traversent')], //    6 · ils traversent, sans courir
    ['escalier', C('04')], //                   7 · la descente au sous-sol
    ['porte', M('04', 'cles')], //              8 · la porte du coffre, deux serrures
    ['cles', C('05')], //                       9 · les deux clés qui tournent
    ['tresor', C('06')], //                    10 · liasses en rangées et lingots
    ['camionnette', M('06', 'camionnette')], //11 · la camionnette de blanchisserie
    ['depart', C('07')], //                    12 · elle s'en va, zéro heure onze
    ['murecrans', C('08')], //                 13 · le mur des quarante-six écrans
    ['oriane', C('09')], //                    14 · Oriane Vasseur, interpellée
    ['carton', M('09', 'risquait')], //        15 · le carton : elle risquait dix ans
    // --- Le prétoire
    ['pretoire', C('10')], //                  16 · le procureur, large
    ['p1b', M('10', 'visage')], //             17 · « son visage, sans masque »
    ['p1c', M('10', 'dossier')], //            18 · « le dossier le plus simple de ma carrière »
    ['d1', C('11')], //                        19 · l'avocate pose sa question
    ['p2', C('12')], //                        20 · « Cinq ans. »
    ['d2', C('13')], //                        21 · l'autorisation du Grand-Phare
    ['d2b', M('13', 'personne')], //           22 · « personne ne l'a renouvelée »
    ['d3', C('14')], //                        23 · quatorze mois
    ['d3b', M('14', 'quatorze', 1)], //        24 · « quatorze mois sans autorisation »
    ['p3', C('15')], //                        25 · « c'est la victime, pas elle »
    ['d4', C('16')], //                        26 · « on ne condamne personne avec des preuves illégales »
    ['d4b', M('16', 'meme')], //               27 · « même quand on sait »
    ['p4', C('17')], //                        28 · « à cause d'un formulaire »
    ['libre', C('18')], //                     29 · elle sort libre
    ['millions', M('18', 'millions')], //      30 · les douze millions jamais retrouvés
    ['question', C('19')], //                  31 · « Justice, ou scandale ? »
  ]
  const shots = list.map(([id, t0], i) => ({ id, t0: Math.max(0, t0), t1: i + 1 < list.length ? list[i + 1][1] : tl.duration }))
  // Le bandeau s'efface quand la question tombe : c'est la signature de fin.
  const signature = M('19', 'scandale') + 0.2
  return { S, E, W, line, shots, signature, duration: tl.duration, lines: tl.lines }
}
