/**
 * « Affaire Classée ? » — La sonnette, partie 3 sur 3 (1080 × 1920, 60 images/s).
 *   Le carnet : onze soirs, onze lignes. Puis le vote.
 * Les décors, la régie et les personnages sont dans ../sonnette-1/.
 */
import { clamp, ease, lerp } from '../engine.js'
import { svg } from '../sonnette-1/kit.js'
import { jouer } from '../sonnette-1/regie.js'
import { chemin } from '../sonnette-1/commun.js'
import { FICHE, PLANS, carnet, facade, hopital, maison, rue } from '../sonnette-1/decors.js'

window.__promo = await jouer(({ S, E, Wd, SEC, gOuv, FF }) => {
  const parle = (t, on = true) => (on ? 0.4 * Math.abs(Math.sin(t * 9)) : 0)
  const calque = () => svg('g', {}, gOuv)
  /** Une seule vue à la fois. */
  const vues = (L) => (nom) => { for (const [k, v] of Object.entries(L)) v.g.parentNode.setAttribute('display', k === nom ? 'inline' : 'none') }
  const Q = { lun: Wd('03', 'lundi'), jeu: Wd('03', 'jeudi'), ven: Wd('03', 'vendredi'), onze: Wd('03', 'onze'), lig: Wd('03', 'lignes') }
  const V = { hop: hopital(calque()), rue: rue(calque()), fac: facade(calque()), mai: maison(calque()), car: carnet(calque(), [[Q.lun, 'LUNDI', 'mal à la tête'], [Q.jeu, 'JEUDI', 's’endort dans le car'], [Q.ven, 'VENDREDI', 'elle vomit']]) }
  const voir = vues(V)
  const T = { mais: Wd('01', 'mais'), tue: Wd('01', 'rien'), emm: Wd('02', 'emmene'), sans: Wd('02', 'sans'), acc: Wd('02', 'accuse'), faux: Wd('02', 'cetait'), cha: Wd('02', 'chaudiere') }
  return {
    partie: 'PARTIE 3/3',
    ouverture(t, sh) {
      if (t < T.mais - 0.05) {
        voir('hop'); V.hop.update(t, { sh, c: chemin(t, [[0, { cx: 480, cy: 1040, z: 1.25 }], [T.mais, { cx: 470, cy: 1050, z: 1.4 }]]) })
      } else if (t < S('02') - 0.1) {
        voir('rue'); V.rue.update(t, { sh, bus: { x: 0, gaelle: { brows: 'worried', look: [0, 0.4] } }, c: chemin(t, [[T.mais - 0.1, { cx: 742, cy: -410, z: 2.3 }], [S('02'), { cx: 742, cy: -410, z: 2.9 }]]) })
      } else if (t < T.acc - 0.3) {
        voir('rue')
        const h = t > T.emm - 0.15
        const x = h ? lerp(5300, 6900, ease.out3(clamp((t - T.emm + 0.15) / 1.3))) : -900 + 800 * (t - S('02'))
        V.rue.update(t, { sh, bus: { x, v: h && t > T.emm + 1 ? 0 : 1, nina: { look: [0.6, 0] } }, c: h ? chemin(t, [[T.emm - 0.2, { cx: 6500, cy: -260, z: 0.85 }], [T.acc - 0.3, { cx: 7000, cy: -380, z: 0.95 }]]) : { cx: x + 480, cy: -240, z: 1.0 } })
      } else if (t < T.faux - 0.1) {
        voir('fac'); V.fac.update(t, { sh, police: 1, menottes: true, pere: { x: 540, y: 1560, s: 1.02, bras: [[-22, -238], [22, -238]], tete: { brows: 'worried', look: [0, 0.2], mouth: 0.3 } }, c: chemin(t, [[T.acc - 0.3, { cx: 540, cy: 1300, z: 1.2 }], [T.faux, { cx: 540, cy: 1290, z: 1.4 }]]) })
      } else if (t < S('03') - 0.1) {
        voir('mai'); V.mai.update(t, { sh, gaz: clamp((t - T.faux) / 0.5), c: chemin(t, [[T.faux - 0.1, { cx: 520, cy: 900, z: 1.15 }], [T.cha - 0.2, { cx: 520, cy: 890, z: 1.2 }], [T.cha + 0.15, { cx: 820, cy: 850, z: 2.1 }], [S('03'), { cx: 800, cy: 850, z: 2.2 }]]) })
      } else {
        voir('car'); V.car.update(t, { sh, t0: S('03') - 0.1, compte: Q.onze - 0.1, c: chemin(t, [[S('03') - 0.1, { cx: 540, cy: 960, z: 1 }], [Q.lun - 0.2, { cx: 540, cy: 850, z: 1.12 }], [Q.jeu, { cx: 540, cy: 930, z: 1.18 }], [Q.ven, { cx: 540, cy: 1060, z: 1.2 }], [Q.onze - 0.1, { cx: 540, cy: 1130, z: 1.18 }], [E('03') + 0.2, { cx: 540, cy: 1060, z: 1.04 }]]) })
      }
    },
    fiche: FICHE,
    fin: { titre: ['toi', 'TU ES LE JURÉ', 116], tags: [['coupable', 0, 'COUPABLE', 'vote red', 434, -3], ['coupable', 1, 'NON COUPABLE', 'vote blue', 628, 2]] },
    cartons: [
      [[[0, '2 ENFANTS SAUVÉS', 'pill', 80], [T.mais, 'ELLE SAVAIT', 'stamp', 100], [Wd('01', 'trois') - 0.1, 'DEPUIS 3 SEMAINES', 'white', 74], [T.tue - 0.1, 'ELLE N’A RIEN DIT', 'stamp', 80]], SEC.accueil.t1 - 0.05],
      [[[S('02') + 0.05, 'GAËLLE, 44 ANS', 'pill', 84], [T.emm - 0.1, 'NINA À L’HÔPITAL', 'white', 78], [T.sans - 0.05, 'SANS PRÉVENIR', 'stamp', 86], [T.acc - 0.1, 'ELLE L’ACCUSE', 'stamp', 90], [T.faux - 0.1, 'C’ÉTAIT FAUX', 'pill', 92], [T.cha - 0.1, 'LA CHAUDIÈRE', 'stamp', 92], [S('03') + 0.05, 'SON CARNET', 'pill', 96], [Q.ven - 0.05, 'ÇA EMPIRE', 'white', 100], [Q.onze - 0.1, '11 SOIRS', 'stamp', 112]], SEC.ecran.t1 - 0.1],
    ],
    duel: {
      '04': [[null, '11 LIGNES !', 'stamp', 104], ['voyait', 'CHAQUE SOIR', 'pill', 92], ['metre', 'À 1 MÈTRE', 'white', 100], ['rien', 'ELLE NE DIT RIEN', 'stamp', 80]],
      '05': [[null, 'ELLE A PRÉVENU', 'pill', 84], ['deux', '2 APPELS', 'stamp', 108], ['repondu', 'LA RÉPONSE…', 'white', 90]],
      '06': [[null, 'UNE SEULE PHRASE', 'pill', 78], ['monsieur', 'AU PÈRE', 'white', 104], ['medecin', 'UN MÉDECIN !', 'stamp', 92]],
      '07': [[null, 'ELLE LE CROYAIT', 'pill', 84], ['previent', 'LE PRÉVENIR ?', 'white', 88], ['peur', 'LA PEUR', 'stamp', 112]],
      '08': [[null, 'MALO, 3 ANS', 'pill', 92], ['gaz', 'LE CERVEAU TOUCHÉ', 'white', 70], ['chantait', 'IL CHANTAIT', 'pill', 92], ['parle', 'PLUS UN MOT', 'stamp', 96]],
      '09': [[null, 'MAIS IL RESPIRE', 'pill', 82], ['nuit', 'UNE NUIT DE PLUS', 'white', 78], ['famille', 'TOUTE LA FAMILLE', 'stamp', 76]],
      12: [[null, 'UN ŒIL', 'pill', 110], ['enfant', 'UNE VOIX', 'pill', 104], ['requiers', 'LE PROCUREUR REQUIERT', 'stamp', 54]],
      13: [[null, 'UN TÉMOIN', 'pill', 96], ['pere', 'C’EST LE PÈRE', 'stamp', 90], ['grace', '« GRÂCE À ELLE »', 'white', 84], ['vivants', 'ILS SONT VIVANTS', 'stamp', 76]],
    },
    IMPACTS: [[T.mais, 18], [T.tue - 0.1, 18], [T.acc - 0.1, 14], [T.cha, 18], [Q.lun, 8], [Q.jeu, 8], [Q.ven, 10], [Q.onze, 18], [Wd('04', 'rien') - 0.05, 20], [Wd('05', 'deux') - 0.05, 12], [Wd('05', 'volant') - 0.1, 20], [Wd('06', 'medecin') - 0.05, 16], [Wd('07', 'peur') - 0.05, 16], [Wd('08', 'parle') - 0.05, 24], [Wd('09', 'famille') - 0.05, 18], [Wd('12', 'oeil') - 0.05, 14], [Wd('12', 'requiers') - 0.06, 20], [Wd('13', 'pere') - 0.1, 22], [Wd('13', 'vivants') - 0.05, 18]],
    BROW: { '04': 'worried', '05': 'determined', '06': 'sad', '07': 'worried', '08': 'sad', '09': 'determined', 12: 'sad', 13: 'happy' },
    HAND: { '04': 'point', '05': 'open', '06': 'open', '07': 'open', '08': 'open', '09': 'point', 12: 'open', 13: 'open' },
    TABS: { unmetre: PLANS.unmetre, ecole: PLANS.ecole, phrase: PLANS.phrase, crainte: PLANS.crainte, muet: PLANS.muet, coeurs: PLANS.coeurs, borgne: PLANS.borgne, peine: PLANS.peine, temoin: PLANS.temoin },
    REEL: { '04': [[S('04') - 0.1, 'unmetre']], '05': [[S('05') - 0.1, 'ecole']], '06': [[S('06') - 0.1, 'phrase']], '07': [[S('07') - 0.1, 'crainte']], '08': [[S('08') - 0.1, 'muet']], '09': [[S('09') - 0.1, 'coeurs']], 12: [[S('12') - 0.1, 'borgne'], [Wd('12', 'enfant') - 0.15, 'muet'], [Wd('12', 'requiers') - 0.12, 'peine']], 13: [[S('13') - 0.1, 'temoin']] },
    TABARGS: {
      unmetre: () => [{ a: Wd('04', 'metre') - 0.2, b: Wd('04', 'rien') - 0.1 }],
      ecole: () => [{ a: S('05') + 0.1, b: Wd('05', 'deux'), c: Wd('05', 'occupez') - 0.1 }],
      phrase: () => [{ a: S('06') + 0.2, b: Wd('06', 'monsieur') - 0.1 }],
      crainte: () => [{ a: Wd('07', 'cetait') - 0.1, b: Wd('07', 'peur') - 0.1 }],
      muet: (t, id) => [id === '12' ? { b: -9, c: -9 } : { b: Wd('08', 'avant'), c: Wd('08', 'aujourdhui') - 0.05 }],
      coeurs: () => [{ a: S('09') + 0.05, b: Wd('09', 'famille') - 0.1 }],
      borgne: () => [{ a: -9, b: -5, c: Wd('12', 'oeil') - 0.1 }],
      peine: () => [{ a: Wd('12', 'deux') - 0.05 }],
      temoin: () => [{ a: Wd('13', 'pere') - 0.1, b: Wd('13', 'grace') - 0.1 }],
    },
    LUEURS: [['08', Wd('08', 'aujourdhui'), '#5a6aff', 0.14], ['12', S('12'), '#8a5aff', 0.12]],
    flashs: [T.mais - 0.05, T.acc - 0.3, T.faux - 0.1],
  }
})
