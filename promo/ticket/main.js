/**
 * « Affaire Classée ? » — Le ticket gagnant (1080 × 1920, 60 images/s).
 *   Le ticket vaut 80 000 €. La buraliste dit « perdu », et le soir elle le donne
 *   à la femme du joueur. La moitié était à Basile, qui dort dans sa voiture.
 */
import { clamp } from '../engine.js'
import { svg } from './kit.js'
import { jouer } from './regie.js'
import { chemin } from './commun.js'
import { FICHE, PLANS, boutique, cuisine, jackpot, porte } from './decors.js'

window.__promo = await jouer(({ S, E, Wd, SEC, gOuv, FF }) => {
  const calque = () => svg('g', {}, gOuv)
  const V = { bou: boutique(calque()), jac: jackpot(calque()), por: porte(calque()), cui: cuisine(calque()) }
  /** Une seule vue à la fois. */
  const voir = (nom) => { for (const [k, v] of Object.entries(V)) v.g.parentNode.setAttribute('display', k === nom ? 'inline' : 'none') }
  const T = { tic: Wd('01', 'ce'), val: Wd('01', 'quatrevingt'), ven: Wd('01', 'la'), cli: Wd('01', 'client'), perdu: Wd('01', 'perdu'), donne: Wd('02', 'donne'), lui: Wd('02', 'lui'), courses: Wd('02', 'courses'), enf: Wd('02', 'et') }
  const mange = Wd('13', 'trois')
  const scBoutique = (p) => { const q = boutique(p); return { g: p, update(t) {
    const ga = Wd('04', 'gagne'); const ye = Wd('04', 'regarde'); const me = Wd('04', 'menti')
    q.update(t, { gagne: t > ga - 0.1 && t < ye, tend: S('04') + 0.1, perdu: me - 0.05, m: { brows: 'worried', look: [-0.7, 0.2], mouth: t > me ? 0.4 * Math.abs(Math.sin(t * 10)) : 0 }, k: t > me + 0.2 ? { brows: 'sad', smile: 0 } : {}, c: chemin(t, [[S('04') - 0.2, { cx: 540, cy: 960, z: 1.0 }], [ga - 0.2, { cx: 520, cy: 980, z: 1.08 }], [ga + 0.15, { cx: 480, cy: 960, z: 1.6 }], [ye - 0.1, { cx: 480, cy: 960, z: 1.66 }], [ye + 0.25, { cx: 760, cy: 900, z: 1.75 }], [me - 0.2, { cx: 770, cy: 900, z: 1.85 }], [me + 0.1, { cx: 560, cy: 930, z: 1.05 }], [E('04') + 0.5, { cx: 560, cy: 930, z: 1.1 }]]) })
  } } }
  const scCuisine = (p) => { const q = cuisine(p); return { g: p, update(t) { q.update(t, { plein: mange - 0.05, c: chemin(t, [[mange - 0.9, { cx: 560, cy: 1000, z: 1.16 }], [mange - 0.05, { cx: 570, cy: 1010, z: 1.24 }], [mange + 0.3, { cx: 540, cy: 980, z: 1.0 }], [E('13') + 0.6, { cx: 540, cy: 980, z: 1.06 }]]) }) } } }
  return {
    ouverture(t, sh) {
      if (t < T.tic - 0.08) {
        voir('bou')
        V.bou.update(t, { sh, c: chemin(t, [[0, { cx: 540, cy: 960, z: 1.0 }], [T.tic, { cx: 400, cy: 1120, z: 1.35 }]]) })
      } else if (t < T.ven - 0.08) {
        voir('jac')
        V.jac.update(t, { sh, a: T.val, c: chemin(t, [[T.tic - 0.1, { cx: 540, cy: 880, z: 1.3 }], [T.tic + 0.35, { cx: 540, cy: 960, z: 1.0 }], [T.ven, { cx: 540, cy: 960, z: 1.07 }]]) })
      } else if (t < S('02') - 0.1) {
        voir('bou')
        V.bou.update(t, { sh, gagne: t < T.perdu - 0.1, perdu: T.perdu, m: { brows: t < T.cli - 0.5 ? 'surprised' : 'worried', look: t < T.cli - 0.5 ? [-0.5, 0.7] : [-0.9, 0], turn: -0.25, mouth: t > T.perdu ? 0.4 * Math.abs(Math.sin(t * 11)) : 0 }, k: t > T.perdu + 0.25 ? { brows: 'sad', smile: 0 } : {}, c: chemin(t, [[T.ven - 0.1, { cx: 620, cy: 960, z: 1.45 }], [T.cli - 0.4, { cx: 720, cy: 940, z: 1.5 }], [T.cli, { cx: 540, cy: 960, z: 1.06 }], [T.perdu - 0.12, { cx: 540, cy: 950, z: 1.1 }], [T.perdu + 0.15, { cx: 560, cy: 900, z: 1.24 }], [S('02'), { cx: 560, cy: 900, z: 1.3 }]]) })
      } else if (t < T.lui - 0.08) {
        voir('por')
        V.por.update(t, { sh, a: T.donne + 0.15, c: chemin(t, [[S('02') - 0.1, { cx: 540, cy: 1000, z: 1.0 }], [T.donne - 0.1, { cx: 540, cy: 1040, z: 1.08 }], [T.donne + 0.5, { cx: 540, cy: 1130, z: 1.35 }], [T.lui, { cx: 540, cy: 1130, z: 1.42 }]]) })
      } else if (t < T.courses - 0.3) {
        voir('bou')
        V.bou.update(t, { sh, tend: T.lui + 0.15, c: chemin(t, [[T.lui - 0.1, { cx: 300, cy: 1050, z: 1.35 }], [T.courses, { cx: 380, cy: 1050, z: 1.5 }]]), m: { brows: 'worried' } })
      } else {
        voir('cui')
        V.cui.update(t, { sh, c: chemin(t, [[T.courses - 0.3, { cx: 260, cy: 880, z: 1.5 }], [T.enf - 0.1, { cx: 270, cy: 890, z: 1.56 }], [T.enf + 0.35, { cx: 640, cy: 1130, z: 1.3 }], [S('03'), { cx: 650, cy: 1130, z: 1.4 }]]) })
      }
    },
    fiche: FICHE,
    fin: { titre: ['toi', 'TU ES LE JURÉ', 116], tags: [['coupable', 0, 'COUPABLE', 'vote red', 434, -3], ['coupable', 1, 'NON COUPABLE', 'vote blue', 628, 2]] },
    cartons: [
      [[[0, 'TU ES LE JURÉ', 'pill', 96], [T.tic - 0.05, 'LE TICKET GAGNANT', 'white', 76], [T.ven - 0.05, 'ELLE L’A VU', 'pill', 100], [T.perdu - 0.05, 'ELLE MENT', 'stamp', 112]], SEC.accueil.t1 - 0.05],
      [[[S('02') + 0.05, 'LE SOIR MÊME', 'pill', 92], [Wd('02', 'femme') - 0.1, 'À SA FEMME', 'stamp', 100], [T.lui - 0.05, 'LUI, IL JOUE', 'pill', 100], [T.courses - 0.25, 'FRIGO VIDE', 'stamp', 104], [T.enf, '3 ENFANTS ONT FAIM', 'white', 74]], SEC.ecran.t1 - 0.1],
    ],
    duel: {
      '04': [[null, 'IL A PAYÉ', 'pill', 104], ['gagne', 'IL A GAGNÉ', 'white', 100], ['yeux', 'DANS LES YEUX', 'pill', 92], ['menti', 'MENTI !', 'stamp', 128]],
      '05': [[null, 'EN UN MOIS', 'pill', 100], ['frigo', 'ET LE FRIGO ?', 'stamp', 92]],
      '06': [[null, 'ACHETÉ À DEUX', 'stamp', 90], ['dort', 'SANS MAISON', 'pill', 96], ['rien', '0 €', 'stamp', 130]],
      '07': [[null, 'ELLE L’IGNORAIT', 'pill', 84], ['petit', '2 ANS', 'white', 130], ['sucree', 'DE L’EAU SUCRÉE', 'stamp', 82]],
      '08': [[null, 'DEMANDER DE L’AIDE ?', 'stamp', 64]],
      '09': [[null, 'LA MÈRE L’A FAIT', 'pill', 82], ['quatre', 'TROP LONG', 'stamp', 104]],
      10: [[null, 'LA MACHINE CHANTE', 'pill', 72], ['coupe', 'SON COUPÉ', 'stamp', 104], ['prevu', 'TOUT PRÉVU ?', 'white', 94]],
      11: [[null, 'À CHAQUE FOIS', 'pill', 92], ['fille', 'SA FILLE PLEURE', 'stamp', 82]],
      12: [[null, 'QUI MÉRITE ?', 'pill', 96], ['requiers', 'LE PROCUREUR REQUIERT', 'stamp', 54]],
      13: [[null, 'TOUT REJOUÉ', 'stamp', 96], ['margaux', 'RIEN POUR ELLE', 'pill', 84], ['trois', 'ILS MANGENT', 'stamp', 96]],
    },
    IMPACTS: [[T.val, 20], [T.perdu, 22], [T.donne + 0.4, 10], [T.enf, 12], [Wd('03', 'jugee') - 0.05, 16], [Wd('04', 'gagne'), 14], [Wd('04', 'menti'), 22], [S('05') + 0.1, 12], [Wd('05', 'zero') - 0.05, 20], [Wd('06', 'deux') + 0.05, 18], [Wd('06', 'rien'), 18], [S('07') + 0.1, 12], [Wd('07', 'sucree'), 14], [S('08') + 0.1, 16], [Wd('09', 'quatre'), 16], [Wd('10', 'coupe'), 20], [Wd('10', 'prevu') - 0.05, 16], [Wd('11', 'pleurait') - 0.05, 14], [Wd('12', 'requiers') - 0.06, 20], [S('13') + 0.1, 14], [Wd('13', 'centime') - 0.2, 14], [mange, 20]],
    BROW: { '04': 'worried', '05': 'determined', '06': 'sad', '07': 'worried', '08': 'surprised', '09': 'sad', 10: 'worried', 11: 'sad', 12: 'neutral', 13: 'happy' },
    HAND: { '04': 'point', '05': 'open', '06': 'open', '07': 'open', '08': 'open', '09': 'point', 10: 'point', 11: 'open', 12: 'open', 13: 'open' },
    TABS: { boutique: scBoutique, cuisine: scCuisine, ...PLANS },
    REEL: {
      '04': [[S('04') - 0.1, 'boutique', FF, [Wd('04', 'ticket') - 0.1, E('04') + 1], FF]], '05': [[S('05') - 0.1, 'onze'], [Wd('05', 'frigo') - 0.15, 'frigo']],
      '06': [[S('06') - 0.1, 'deux'], [Wd('06', 'dort') - 0.15, 'auto']], '07': [[S('07') - 0.1, 'sucre']], '08': [[S('08') - 0.1, 'social']], '09': [[S('09') - 0.1, 'rdv']], 10: [[S('10') - 0.1, 'son']], 11: [[S('11') - 0.1, 'pleure']],
      12: [[S('12') - 0.1, 'merite'], [Wd('12', 'requiers') - 0.12, 'peine']],
      13: [[S('13') - 0.1, 'rejoue'], [Wd('13', 'margaux') - 0.12, 'rien'], [mange - 0.8, 'cuisine', FF, [mange - 0.55, E('13') + 1], FF]],
    },
    TABARGS: {
      boutique: () => [], cuisine: () => [], social: () => [{}], son: () => [{ b: Wd('10', 'coupe') }],
      onze: () => [{ a: Wd('05', 'onze') }], frigo: () => [{ b: Wd('05', 'zero') - 0.1 }],
      deux: () => [{ a: S('06') + 0.3, b: Wd('06', 'deux') }], auto: () => [{ b: Wd('06', 'rien') - 0.05 }],
      sucre: () => [{ a: Wd('07', 'leau') - 0.5, b: Wd('07', 'diner') - 0.2 }],
      rdv: () => [{ a: Wd('09', 'trois') - 0.05, c: Wd('09', 'quatre') - 0.1 }],
      pleure: () => [{ b: Wd('11', 'rejouer') - 0.1 }], merite: () => [{ a: Wd('12', 'merite') - 0.1 }], peine: () => [{ a: Wd('12', 'deux') - 0.05 }],
      rejoue: () => [{ b: Wd('13', 'rejoue') - 0.15 }], rien: () => [{ a: Wd('13', 'garde') - 0.1 }],
    },
    LUEURS: [['04', Wd('04', 'gagne'), '#9affc0', 0.12], ['06', Wd('06', 'rien'), '#ff5a6a', 0.1], ['13', mange, '#ffd98a', 0.14]],
    flashs: [T.tic - 0.08, T.ven - 0.08, T.lui - 0.08, T.courses - 0.3, Wd('06', 'dort') - 0.15],
  }
})
