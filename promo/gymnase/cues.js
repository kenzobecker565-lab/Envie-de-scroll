/**
 * « La nuit du gymnase » — format « Dans cette ville ».
 * Instants clés depuis timeline.json. Partagés par l'image et le son.
 *
 * Trois rythmes de coupe dans la même vidéo, volontairement :
 *  - le conte (0 à 35 s) : une coupe par seconde environ, comme promo/compteur ;
 *  - le débat (35 à 62 s) : une coupe par réplique, parfois deux ;
 *  - la sortie (62 à 75 s) : on ralentit, c'est au spectateur de parler.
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
    // --- Le conte : « Dans cette ville »
    ['cles', 0],                       // 1 · macro sur le trousseau
    ['facade', M('01', 'ecole')],      // 2 · le portail vert, de près
    ['awa', M('01', 'femme')],         // 3 · le visage d'Awa
    ['balai', M('01', 'awa')],         // 4 · elle ferme, serpillière
    ['thermo', C('02')],               // 5 · le thermomètre : −9
    ['rue', M('02', 'moins')],         // 6 · la rue vide, la nuit
    ['famille', M('02', 'voit')],      // 7 · la mère et les trois enfants
    ['petit', M('02', 'trois')],       // 8 · le plus petit, gros plan
    ['dehors', M('02', 'dorment')],    // 9 · les sacs, le carton par terre
    ['trousseau', C('03')],            // 10 · la main et les clés devant la serrure
    ['portail', M('03', 'entrer')],    // 11 · le portail qui s'ouvre
    ['gymnase', M('03', 'installe')],  // 12 · le gymnase, tapis au sol
    ['dormir', C('04')],               // 13 · les quatre endormis
    ['sortir', M('04', 'sortir')],     // 14 · ils sortent, il fait encore nuit
    ['eleves', M('04', 'eleves')],     // 15 · les élèves arrivent, cour de jour
    ['vu', M('04', 'personne')],       // 16 · la cour vide, rien à voir
    ['encore', C('05')],               // 17 · retour au portail, autre soir
    ['onzenuits', M('05', 'onze')],    // 18 · les onze nuits
    ['camera', C('06')],               // 19 · la caméra au-dessus du portail
    ['ecran', M('06', 'filme')],        // 20 · l'image de la caméra, en noir et blanc
    ['gendarmes', M('06', 'gendarmes')], // 21 · deux gendarmes devant l'école
    // --- Le tribunal
    ['salle', C('07')],                // 21 · le prétoire, large
    ['box', M('07', 'awa')],           // 22 · Awa dans le box
    ['chef', M('07', 'inconnus')],     // 23 · le chef d'accusation
    ['prison', M('07', 'risque')],     // 24 · deux ans
    ['jure', C('08')],                 // 25 · le banc des jurés, de l'intérieur
    // --- Le débat
    ['q1', C('09')],                   // 26 · le procureur se lève
    ['r1', C('10')],                   // 27 · Awa : « Non. »
    ['q2', C('11')],                   // 28 · le procureur : « dans une école »
    ['q2b', M('11', 'onze')],          // 29 · « onze nuits. Sans prévenir personne. »
    ['d1', C('12')],                   // 29 · l'avocat : « elle a prévenu »
    ['d1a', M('12', 'cent')],          // 30 · le 115 : le combiné, la nuit
    ['d1b', M('12', 'onze')],          // 30 · « onze fois, pas de place »
    ['q3', C('13')],                   // 31 · « l'école des autres ? »
    ['d2', C('14')],                   // 32 · « moins neuf »
    ['d2b', M('14', 'petit')],         // 33 · le petit de deux ans
    ['q4', C('15')],                   // 34 · « et si l'un de ces adultes avait un casier ? »
    ['q4b', M('15', 'lauriez')],        // 35 · « vous l'auriez su, vous ? »
    ['r2', C('16')],                   // 35 · l'avocat : « Non. »
    ['q5', C('17')],                   // 36 · « trois cents enfants »
    ['vide', M('17', 'personne')],     // 37 · la cour d'école, vide
    // --- La sortie
    ['avis', C('18')],                 // 38 · le juré, son stylo
    ['urne', C('19')],                 // 39 · l'urne
    ['secret', M('19', 'dirai')],      // 40 · il ne dira pas
    ['toi', C('20')],                  // 41 · la place vide à côté de lui
    ['question', M('20', 'coupable')], // 42 · coupable ou non coupable
  ]
  const shots = list.map(([id, t0], i) => ({ id, t0: Math.max(0, t0), t1: i + 1 < list.length ? list[i + 1][1] : tl.duration }))
  // Le bandeau s'efface quand la question tombe : c'est la signature de fin.
  const signature = M('20', 'coupable') + 0.2
  return { S, E, W, line, shots, signature, duration: tl.duration, lines: tl.lines }
}
