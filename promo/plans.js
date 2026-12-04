/**
 * Vocabulaire de plans du procès.
 *
 * Jusqu'aux « invendus » et à « la laverie », les dix répliques du procès
 * partageaient un seul cadrage (personnage à x 540 / y 1170 / échelle 1,4,
 * accessoire à x 540 / y ~600) : 55 % de la vidéo en un plan unique.
 *
 * Désormais chaque réplique porte un champ « plan » dans script.json, et
 * verifiePlans() refuse deux plans identiques à la suite.
 */

export const PLANS = {
  // Les deux camps dans le même cadre, depuis le fond de la salle.
  large: { cam: { zoom: 0.86, cy: 1120, push: 0.012, hand: 2.5 }, duo: true, actor: { x: 540, y: 1235, scale: 0.95 }, prop: { x: 540, y: 500, s: 0.5 } },
  // Le plan historique, face caméra.
  face: { cam: { zoom: 1.0, cy: 980, push: 0.025 }, actor: { x: 540, y: 1170, scale: 1.4 }, prop: { x: 540, y: 600, s: 0.6 } },
  // Très gros plan : pas d'accessoire, le visage porte la réplique.
  serre: { cam: { zoom: 1.42, cy: 1060, push: 0.032, hand: 1.2 }, actor: { x: 540, y: 1215, scale: 1.72 }, prop: null },
  // Personnage à gauche, accessoire à droite.
  coteG: { cam: { zoom: 1.04, cy: 1015, push: 0.02 }, actor: { x: 318, y: 1185, scale: 1.28 }, prop: { x: 756, y: 872, s: 0.56 } },
  // Personnage à droite, accessoire à gauche.
  coteD: { cam: { zoom: 1.04, cy: 1015, push: 0.02 }, actor: { x: 762, y: 1185, scale: 1.28 }, prop: { x: 324, y: 872, s: 0.56 } },
  // L'accessoire remplit le cadre : le monde du procureur, les documents.
  piece: { cam: { zoom: 1.22, cy: 780, push: 0.034, hand: 1.4 }, actor: { x: 540, y: 1468, scale: 1.04 }, prop: { x: 540, y: 700, s: 0.88 } },
  // L'accusée dans le box : plus bas, légèrement de biais.
  box: { cam: { zoom: 1.1, cy: 1085, push: 0.018, rot: 1.4 }, actor: { x: 540, y: 1250, scale: 1.22 }, prop: { x: 540, y: 625, s: 0.56 } },
}

// Le côté d'où l'on cadre chaque camp : la coupe garde une direction.
export const COTE = { procureur: 'coteG', avocate: 'coteD', accusee: 'box' }

/**
 * Refuse deux plans identiques à la suite, et tout plan inconnu.
 * Appelé au chargement : le rendu s'arrête avant la première image.
 */
export function verifiePlans(lines) {
  const faute = []
  let prec = null
  for (const l of lines) {
    if (!l.plan) continue
    if (!PLANS[l.plan]) faute.push(`${l.id} : plan « ${l.plan} » inconnu`)
    if (l.plan === prec) faute.push(`${l.id} : « ${l.plan} » deux fois de suite`)
    prec = l.plan
  }
  const avec = lines.filter((l) => l.plan).length
  const uniques = new Set(lines.filter((l) => l.plan).map((l) => l.plan)).size
  if (avec >= 6 && uniques < 4) faute.push(`seulement ${uniques} plans différents sur ${avec} répliques : il en faut au moins 4`)
  if (faute.length) throw new Error('Plans du procès :\n  - ' + faute.join('\n  - '))
  return { repliques: avec, plansDifferents: uniques }
}
