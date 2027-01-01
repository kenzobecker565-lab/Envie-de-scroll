/**
 * « Affaire Classée ? » — La sonnette, partie 2 sur 3 (1080 × 1920, 60 images/s).
 *   Les deux enfants sont empoisonnés, le père est arrêté ; puis les pompiers trouvent la chaudière.
 * Les décors, la régie et les personnages sont dans ../sonnette-1/.
 */
import { clamp, ease, lerp } from '../engine.js'
import { svg } from '../sonnette-1/kit.js'
import { jouer } from '../sonnette-1/regie.js'
import { chemin } from '../sonnette-1/commun.js'
import { FICHE, PLANS, carnet, facade, hopital, interieur, maison, rue } from '../sonnette-1/decors.js'

window.__promo = await jouer(({ S, E, Wd, SEC, gOuv, FF }) => {
  const parle = (t, on = true) => (on ? 0.4 * Math.abs(Math.sin(t * 9)) : 0)
  const calque = () => svg('g', {}, gOuv)
  /** Une seule vue à la fois. */
  const vues = (L) => (nom) => { for (const [k, v] of Object.entries(L)) v.g.parentNode.setAttribute('display', k === nom ? 'inline' : 'none') }
  const V = { fac: facade(calque()), int: interieur(calque()), rue: rue(calque()), hop: hopital(calque()), mai: maison(calque()), car: carnet(calque(), []) }
  const voir = vues(V)
  const T = { soeur: Wd('01', 'grande'), son: Wd('02', 'sonne'), peur: Wd('02', 'peur'), gae: Wd('02', 'gaelle'), pas: Wd('02', 'rendue'), emm: Wd('02', 'emmenee'), poi: Wd('03', 'empoisonnee'), pol: Wd('03', 'police'), malo: Wd('03', 'petit'), pere: Wd('03', 'pere') }
  const C3 = [T.son - 0.08, Wd('02', 'trois') + 0.06, Wd('02', 'fois') + 0.06]
  const Q = { det: Wd('20', 'detecteur'), hur: Wd('20', 'hurler'), der: Wd('20', 'derriere'), cha: Wd('20', 'chaudiere'), gaz: Wd('20', 'gaz'), pere: Wd('20', 'pere'), inn: Wd('20', 'innocent'), et: Wd('20', 'police'), car: Wd('20', 'carnet'), sav: Wd('20', 'savait'), sem: Wd('20', 'semaines') }
  return {
    partie: 'PARTIE 2/3',
    ouverture(t, sh) {
      if (t < T.soeur - 0.12) {
        voir('fac')
        V.fac.update(t, { sh, c: chemin(t, [[0, { cx: 745, cy: 955, z: 2.5 }], [T.soeur, { cx: 745, cy: 955, z: 2.95 }]]) })
      } else if (t < T.gae - 0.1) {
        voir('int')
        const s2 = S('02') - 0.1
        V.int.update(t, { sh, coups: t > s2 ? C3 : [], c: t < s2 ? chemin(t, [[T.soeur - 0.12, { cx: 680, cy: 1110, z: 1.65 }], [s2, { cx: 680, cy: 1110, z: 1.8 }]]) : chemin(t, [[s2, { cx: 540, cy: 1000, z: 1.2 }], [T.son - 0.3, { cx: 520, cy: 980, z: 1.24 }], [T.son, { cx: 420, cy: 930, z: 1.5 }], [T.peur - 0.3, { cx: 430, cy: 940, z: 1.54 }], [T.peur, { cx: 660, cy: 1100, z: 1.7 }], [T.gae, { cx: 670, cy: 1100, z: 1.78 }]]), nina: { look: t < s2 ? [0.9, -0.2] : [-0.6, 0] } })
      } else if (t < S('03') - 0.1) {
        voir('rue')
        const roule = t > T.emm - 0.2
        const u = clamp((t - T.emm + 0.2) / 1.1)
        V.rue.update(t, { sh, c: roule ? chemin(t, [[T.emm - 0.2, { cx: 6600, cy: -260, z: 0.85 }], [S('03'), { cx: 6990, cy: -380, z: 0.95 }]]) : chemin(t, [[T.gae - 0.1, { cx: 742, cy: -400, z: 2.4 }], [T.pas - 0.35, { cx: 742, cy: -400, z: 2.55 }], [T.pas, { cx: 760, cy: -90, z: 1.25 }], [T.emm, { cx: 790, cy: -90, z: 1.3 }]]),
          bus: roule ? { x: lerp(5400, 6900, ease.out3(u)), v: u < 0.9 ? 1 : 0, nina: { look: [0.6, 0] } } : { x: 0, gaelle: { brows: 'determined', look: [0.8, 0] } },
          pere: roule ? null : { x: 985, y: 440, s: 1.02, bras: [[-120, -520], [120, -520]], tete: { brows: 'surprised', look: [-0.8, 0], turn: -0.4, mouth: 0.45 } } })
      } else if (t < T.pol - 0.1) {
        voir('hop')
        V.hop.update(t, { sh, tampon: T.poi - 0.05, c: chemin(t, [[S('03') - 0.1, { cx: 560, cy: 960, z: 1.05 }], [T.poi - 0.2, { cx: 560, cy: 970, z: 1.12 }], [T.poi + 0.1, { cx: 540, cy: 1080, z: 1.18 }], [T.pol, { cx: 540, cy: 1080, z: 1.22 }]]) })
      } else {
        voir('fac')
        const arr = t > T.pere - 0.3
        V.fac.update(t, { sh, police: arr ? 1 : t > T.malo ? 0 : clamp((t - T.pol + 0.1) / 0.8), menottes: arr, pere: arr ? { x: 540, y: 1560, s: 1.02, bras: [[-22, -238], [22, -238]], tete: { brows: 'worried', look: [0, 0.2], mouth: 0.3 } } : null,
          c: chemin(t, [[T.pol - 0.1, { cx: 540, cy: 1150, z: 1.0 }], [T.malo - 0.15, { cx: 560, cy: 1120, z: 1.05 }], [T.malo + 0.15, { cx: 745, cy: 960, z: 2.6 }], [T.pere - 0.32, { cx: 745, cy: 960, z: 2.8 }], [T.pere - 0.05, { cx: 540, cy: 1300, z: 1.3 }], [E('03') + 0.3, { cx: 540, cy: 1300, z: 1.42 }]]) })
      }
    },
    chute(t, sh) {
      if (t < Q.pere - 0.25) {
        voir('mai')
        const u = clamp((t - S('20') + 0.2) / (Q.det - S('20')))
        V.mai.update(t, { sh, lits: false, gaz: clamp((t - Q.cha + 0.1) / 0.4), alarme: clamp((t - Q.hur + 0.15) / 0.5) * (t < Q.der ? 1 : 0.4), pompier: { x: lerp(200, 560, u), course: u < 1 ? 0.8 : 0 },
          c: chemin(t, [[S('20') - 0.2, { cx: 540, cy: 930, z: 0.96 }], [Q.det - 0.3, { cx: 520, cy: 1150, z: 1.3 }], [Q.hur - 0.2, { cx: 590, cy: 1300, z: 1.8 }], [Q.der - 0.1, { cx: 590, cy: 1300, z: 1.9 }], [Q.der + 0.2, { cx: 420, cy: 900, z: 1.6 }], [Q.cha - 0.15, { cx: 480, cy: 880, z: 1.5 }], [Q.cha + 0.15, { cx: 840, cy: 850, z: 2.2 }], [Q.gaz - 0.1, { cx: 830, cy: 840, z: 2.3 }], [Q.gaz + 0.4, { cx: 540, cy: 860, z: 1.4 }], [Q.pere, { cx: 520, cy: 860, z: 1.5 }]]) })
      } else if (t < Q.et - 0.35) {
        voir('fac')
        V.fac.update(t, { sh, vide: true, pere: { borgne: true, x: 540, y: 1560, s: 1.02, bras: [[-90, -190], [90, -190]], tete: { brows: 'sad', look: [0, 0.4], tilt: 0, breathe: 0 } }, c: chemin(t, [[Q.pere - 0.3, { cx: 540, cy: 1200, z: 1.2 }], [Q.inn, { cx: 540, cy: 1080, z: 1.9 }], [Q.et, { cx: 540, cy: 1080, z: 2.0 }]]) })
      } else {
        voir('car')
        V.car.update(t, { sh, t0: Q.et - 0.3, c: chemin(t, [[Q.et - 0.4, { cx: 540, cy: 960, z: 0.95 }], [Q.sav, { cx: 540, cy: 900, z: 1.1 }], [E('20') + 0.4, { cx: 560, cy: 800, z: 1.35 }]]) })
      }
    },
    fiche: FICHE,
    fin: {
      titre: ['quest', 'QU’A-T-ELLE ÉCRIT ?', 88],
      tags: [['dis', 0, 'TON IDÉE ?', 'vote red', 452, -3, 96], ['partie', 0, 'PARTIE 3 : TON VERDICT', 'stamp', 616, 2, 68]],
      scene(t, sh) { voir('car'); V.car.update(t, { sh, t0: -9, c: chemin(t, [[S('14') - 0.2, { cx: 540, cy: 760, z: 1.0 }], [E('14') + 1.6, { cx: 540, cy: 780, z: 1.14 }]]) }) },
    },
    cartons: [
      [[[0, 'IL NE DORT PAS', 'stamp', 92], [T.soeur - 0.1, 'ELLE L’A COMPRIS', 'pill', 80]], SEC.accueil.t1 - 0.05],
      [[[S('02') + 0.05, 'HIER, DANS LE CAR', 'pill', 78], [C3[2], '3 COUPS', 'stamp', 110], [T.peur - 0.15, 'J’AI PEUR', 'white', 104], [T.pas - 0.1, 'PAS RENDUE', 'stamp', 96], [T.emm - 0.1, 'À L’HÔPITAL', 'pill', 94], [S('03') + 0.05, 'LES MÉDECINS', 'pill', 86], [T.poi - 0.05, 'DU POISON', 'stamp', 108], [T.pol - 0.05, 'LA POLICE FONCE', 'pill', 80], [T.malo - 0.05, 'MALO, 3 ANS', 'white', 94], [T.pere - 0.1, 'LE PÈRE ARRÊTÉ', 'stamp', 82]], SEC.ecran.t1 - 0.1],
      [[[S('20') + 0.05, 'DANS LA MAISON', 'pill', 84], [Q.hur - 0.1, 'ÇA SONNE !', 'stamp', 108], [Q.der, 'DERRIÈRE LE MUR…', 'white', 78], [Q.cha - 0.05, 'LA CHAUDIÈRE', 'stamp', 92], [Q.gaz - 0.05, 'GAZ INVISIBLE', 'pill', 90], [Q.pere - 0.1, 'LE PÈRE…', 'pill', 96], [Q.inn - 0.05, 'INNOCENT', 'stamp', 112], [Q.et - 0.1, 'DANS LE CAR…', 'pill', 90], [Q.car - 0.05, 'UN CARNET', 'white', 104], [Q.sav - 0.1, 'ELLE SAVAIT', 'stamp', 100], [Q.sem - 0.3, 'DEPUIS 3 SEMAINES', 'stamp', 74]], SEC.chute.t1 - 0.05],
    ],
    duel: {
      '04': [[null, 'ELLE A ARRÊTÉ ÇA', 'pill', 80], ['deux', '2 ENFANTS', 'stamp', 106], ['nuit', 'UNE NUIT DE PLUS', 'white', 78], ['morts', 'ILS MOURAIENT', 'stamp', 84]],
      '05': [[null, 'AUTRE CHOSE', 'pill', 92], ['message', 'UN MESSAGE', 'white', 96], ['tous', 'À TOUS LES PARENTS', 'pill', 70], ['empoisonne', 'ELLE L’ACCUSE', 'stamp', 90]],
      '06': [[null, 'PROTÉGER', 'pill', 104], ['tout', 'ON L’A CRUE', 'white', 94], ['police', 'MÊME LA POLICE', 'stamp', 82]],
      '07': [[null, 'IL SORT LIBRE', 'pill', 90], ['trois', '3 HOMMES', 'stamp', 106], ['frappe', 'ILS LE FRAPPENT', 'white', 80], ['oeil', 'UN ŒIL PERDU', 'stamp', 90]],
      '08': [[null, 'C’EST AFFREUX', 'pill', 86], ['poison', 'MAIS LE POISON ?', 'white', 80], ['chez', 'CHEZ LUI !', 'stamp', 104]],
      '09': [[null, 'CHEZ LUI, OUI', 'pill', 88], ['mais', 'PAS DE LUI', 'stamp', 110]],
    },
    IMPACTS: [[0.05, 12], [T.soeur - 0.1, 14], ...C3.map((x) => [x, 14]), [T.pas - 0.05, 14], [T.poi, 22], [T.pol, 14], [T.pere - 0.1, 18], [Wd('04', 'morts') - 0.05, 20], [Wd('05', 'message') - 0.05, 12], [Wd('05', 'empoisonne') - 0.05, 18], [Wd('06', 'police') - 0.05, 16], [Wd('07', 'frappe'), 24], [Wd('07', 'oeil') - 0.05, 20], [Wd('08', 'chez') - 0.05, 16], [Wd('09', 'mais'), 20], [Q.hur - 0.1, 20], [Q.cha, 20], [Q.inn - 0.05, 22], [Q.car, 14], [Q.sav - 0.05, 18], [Q.sem - 0.2, 20]],
    BROW: { '04': 'worried', '05': 'neutral', '06': 'determined', '07': 'sad', '08': 'worried', '09': 'neutral' },
    HAND: { '04': 'open', '05': 'point', '06': 'open', '07': 'open', '08': 'point', '09': 'point' },
    TABS: { maison: (p) => { const q = maison(p); return { g: p, update: (t) => q.update(t, { gaz: 0.8 * clamp((t - Wd('04', 'nuit') + 0.3) / 0.6), c: chemin(t, [[S('04') - 0.2, { cx: 350, cy: 860, z: 1.5 }], [Wd('04', 'deux') - 0.2, { cx: 350, cy: 860, z: 1.55 }], [Wd('04', 'deux') + 0.2, { cx: 350, cy: 880, z: 1.75 }], [Wd('04', 'sous'), { cx: 380, cy: 880, z: 1.6 }], [Wd('04', 'nuit'), { cx: 520, cy: 850, z: 1.05 }], [E('04') + 0.3, { cx: 520, cy: 850, z: 1.1 }]]) }) } }, message: PLANS.message, cru: PLANS.cru, borgne: PLANS.borgne, fiole: PLANS.fiole, paslui: PLANS.paslui },
    REEL: { '04': [[S('04') - 0.1, 'maison', FF, [Wd('04', 'deux') - 0.25, E('04') + 1], FF]], '05': [[S('05') - 0.1, 'message']], '06': [[S('06') - 0.1, 'cru']], '07': [[S('07') - 0.1, 'borgne']], '08': [[S('08') - 0.1, 'fiole']], '09': [[S('09') - 0.1, 'paslui']] },
    TABARGS: {
      maison: () => [],
      message: () => [{ a: Wd('05', 'message') - 0.1, b: Wd('05', 'tous') - 0.05 }],
      cru: () => [{ b: Wd('06', 'police') - 0.1 }],
      borgne: () => [{ a: Wd('07', 'trois') - 0.1, b: Wd('07', 'frappe') + 0.15, c: Wd('07', 'oeil') - 0.1 }],
      fiole: () => [{ b: Wd('08', 'chez') - 0.1 }],
      paslui: () => [{ b: Wd('09', 'mais') + 0.1 }],
    },
    LUEURS: [['07', Wd('07', 'frappe'), '#ff2f45', 0.16]],
    flashs: [T.soeur - 0.12, S('03') - 0.1, Q.pere - 0.25, Q.et - 0.35],
  }
})
