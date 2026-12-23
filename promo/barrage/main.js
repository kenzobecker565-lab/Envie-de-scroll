/**
 * ============================================================================
 *  « Affaire Classée ? » — Fissure (1080 × 1920, 60 images/s)
 * ============================================================================
 *    regie.js   le tribunal, la fenêtre, la fiche, le vote, les textes
 *    commun.js  outils de décor, salle d'audience
 *    decors.js  la vallée (barrage, rivière, ville) et les plans du duel
 *
 *  Zoé a le pied coincé, l'eau monte. Ingrid ferme le barrage et écrit
 *  « fissure » dans le registre pour en avoir le droit. La vallée est plongée
 *  dans le noir ; Louise, qu'on opérait, perd un œil.
 */
import { clamp, ease, lerp, prog } from '../engine.js'
import { svg } from './kit.js'
import { jouer } from './regie.js'
import { chemin, sentence } from './commun.js'
import { INGRID, POSTE, Z, air, attente, bloc, choix, faute, groupe, louise, regle, vallee } from './decors.js'

window.__promo = await jouer(({ S, E, Wd, SEC, gOuv, FF }) => {
  const V = vallee(svg('g', {}, gOuv))
  const T = {
    pied: Wd('01', 'pied'), riv: Wd('01', 'riviere'), eau: Wd('01', 'leau'), men: Wd('01', 'menton'), gar: Wd('02', 'gardienne'), arr: Wd('02', 'arrete'), pour: Wd('02', 'pour'),
    ecrit: Wd('02', 'ecrit'), reg: Wd('02', 'registre'), fis: Wd('02', 'fissure'), faux: Wd('02', 'faux'),
  }
  const ZO = { cx: Z.x, cy: Z.y - 90, z: 1.3 }
  const PO = { cx: -500, cy: -1270, z: 1.12 }
  const RE = { cx: -520, cy: -1200, z: 1.75 }
  const CLES = [
    [0, { cx: Z.x, cy: 60, z: 0.78 }], [T.pied, ZO], [T.riv - 0.1, { ...ZO, cy: Z.y - 70, z: 1.42 }], [T.eau - 0.1, { cx: Z.x - 60, cy: 110, z: 0.95 }], [T.men, { cx: Z.x, cy: Z.y - 80, z: 1.9 }], [S('02') - 0.1, { cx: Z.x, cy: Z.y - 80, z: 2.0 }],
    [T.gar + 0.3, PO], [T.arr - 0.15, { ...PO, z: 1.22 }], [T.arr + 0.3, { cx: -90, cy: 130, z: 0.7 }], [T.pour - 0.22, { cx: -40, cy: 150, z: 0.74 }], [T.pour + 0.25, { cx: Z.x, cy: Z.y - 20, z: 1.0 }], [T.ecrit - 0.35, { cx: Z.x, cy: Z.y - 20, z: 1.05 }], [T.ecrit + 0.2, RE], [T.fis - 0.3, { cx: -430, cy: -1200, z: 2.1 }], [SEC.ecran.t1, { cx: -425, cy: -1185, z: 2.4 }],
  ]
  /** La vallée au tribunal : la ville qui s'éteint (04), Zoé et la décrue (13). */
  const scene = (p) => {
    const q = vallee(svg('g', {}, p))
    return { g: p, update(t, m) {
      if (m === 'noir') {
        const c = Wd('04', 'coupe')
        const u = clamp((t - c) / (Wd('04', 'noir') + 0.15 - c))
        q.update(t, { cam: chemin(t, [[S('04') - 0.2, { cx: 7100, cy: -160, z: 0.5 }], [c, { cx: 7300, cy: -170, z: 0.52 }], [E('04') + 0.2, { cx: 8300, cy: -260, z: 0.42 }]]), sy: 960, eau: 420, debit: 0.3, nuit: 0.55 + 0.45 * prog(t, c - 0.1, 0.4), noir: t < c ? 0 : lerp(6200, 9900, u) })
      } else {
        const v = Wd('13', 'vous') - 0.25
        const u = ease.io3(clamp((t - v) / 1.1))
        q.update(t, { cam: chemin(t, [[S('13') - 0.2, { cx: Z.x, cy: Z.y - 70, z: 1.5 }], [v, { cx: Z.x, cy: Z.y - 70, z: 1.85 }], [E('13') + 0.2, { cx: Z.x, cy: Z.y - 60, z: 1.15 }]]), sy: 900, eau: lerp(262, 246, clamp((t - S('13')) / 1.6)) + 330 * u, debit: 1 - u, peur: u > 0.45 ? 0 : 1 })
      }
    } }
  }
  return {
    ouverture(t, [sx, sy]) {
      const f = clamp((t - T.arr - 0.15) / 0.5)
      V.update(t, {
        cam: chemin(t, CLES), sx: 540 + sx, sy: 880 + sy, rot: 0.6 * Math.sin(t * 0.8),
        eau: lerp(400, 268, ease.out2(clamp((t - 0.2) / (T.men - 0.2)))) + 300 * ease.io3(clamp((t - T.arr - 0.5) / 1.4)), debit: 1 - ease.io3(f),
        bouton: prog(t, T.arr - 0.2, 0.12) * (1 - prog(t, T.arr + 0.6, 0.2)), peur: t < T.pour + 0.3 ? 1 : 0,
        ingrid: t < T.arr + 0.4 ? { look: [t > T.arr - 0.6 ? 0.8 : -0.8, t > T.arr - 0.6 ? 0.6 : -0.2], turn: t > T.arr - 0.6 ? 0.35 : -0.3, armR: t > T.arr - 0.6 ? [0.95, 0.35 - 0.2 * prog(t, T.arr - 0.2, 0.12)] : null, handR: 'open' } : { look: [0.2, 0.9], nod: 0.6 },
        registre: (t - T.ecrit + 0.05) / 0.35, mot: (t - T.fis + 0.35) / 0.6, faux: (t - T.faux + 0.05) / 0.16,
      })
    },
    fiche: {
      qui: INGRID, lignes: [['INGRID', 208, -300, 100, '#172656'], ['45 ANS', 208, -200, 72, '#172656'], ['GARDIENNE', 208, -104, 58, '#5a4a3c'], ['DE BARRAGE', 208, -42, 52, '#5a4a3c']],
      mots: ['ingrid', 'quarantecinq', 'garde', 'barrage'], bande: '20 ANS · 0 INCIDENT', bandeMot: 'vingt', motif: ['FAUX ET BLESSURES', 62], risque: 'RISQUE 3 ANS',
    },
    cartons: [
      [[[0, 'LE PIED COINCÉ', 'stamp', 90], [T.riv - 0.05, 'LA RIVIÈRE MONTE', 'pill', 70], [T.men - 0.35, 'AU MENTON', 'stamp', 104]], SEC.accueil.t1 - 0.05],
      [[[S('02') + 0.05, 'LA GARDIENNE', 'pill', 80], [T.arr - 0.05, 'ELLE ARRÊTE TOUT', 'white', 76], [T.pour - 0.02, 'LE REGISTRE', 'pill', 86], [T.fis - 0.05, '« FISSURE »', 'white', 96], [T.faux - 0.05, 'C’ÉTAIT FAUX', 'stamp', 90]], SEC.ecran.t1 - 0.1],
    ],
    duel: {
      '04': [[null, 'TOUTE LA VALLÉE', 'pill', 78], ['coupe', 'ELLE A COUPÉ', 'stamp', 90], ['quarante', '40 000 PERSONNES', 'white', 74], ['noir', 'DANS LE NOIR', 'stamp', 90]],
      '05': [[null, 'SANS LUMIÈRE', 'pill', 86], ['zoe', 'ZOÉ, 7 ANS', 'white', 96], [['sans', 1], 'SANS AIR', 'stamp', 112]],
      '06': [[null, 'À LA CLINIQUE', 'pill', 82], ['operait', 'ON OPÈRE UN ŒIL', 'white', 78], ['louise', 'LOUISE MOREL', 'pill', 82], ['eteint', 'TOUT S’ÉTEINT', 'stamp', 90]],
      '07': [[null, 'UN GROUPE DE SECOURS', 'pill', 60], ['panne', 'EN PANNE', 'stamp', 110], ['mois', 'DEPUIS 1 MOIS', 'white', 86]],
      '08': [[null, '9 SECONDES', 'stamp', 104], ['main', 'LA MAIN GLISSE', 'white', 80], ['louise', 'LOUISE, 26 ANS', 'pill', 78], ['perdu', 'UN ŒIL PERDU', 'stamp', 88]],
      '09': [[null, 'LES POMPIERS', 'pill', 84], ['vingt', '20 MINUTES', 'stamp', 100], ['ingrid', 'INGRID…', 'white', 96], ['un', 'À UN BOUTON', 'stamp', 92]],
      10: [[null, 'LA RÈGLE', 'pill', 96], ['attend', 'ON ATTEND L’ACCORD', 'white', 68], ['mentir', 'ELLE A MENTI', 'stamp', 90]],
      11: [[null, 'ELLE A APPELÉ', 'pill', 84], ['deux', '2 FOIS !', 'stamp', 112], ['veuillez', '« VEUILLEZ PATIENTER »', 'white', 60]],
      12: [[null, 'UN FAUX MOT', 'pill', 86], ['femme', 'UN ŒIL EN MOINS', 'stamp', 78], ['requiers', 'LE PROCUREUR REQUIERT', 'stamp', 54]],
      13: [[null, '4 MINUTES', 'stamp', 108], ['zoe', 'IL RESTAIT ÇA', 'white', 84], ['auriez', 'VOUS AURIEZ PATIENTÉ ?', 'pill', 58]],
    },
    IMPACTS: [
      [0.1, 12], [T.men - 0.06, 18], [T.arr - 0.12, 24], [T.fis - 0.06, 16], [T.faux - 0.05, 20], [Wd('03', 'jugee') - 0.05, 16],
      [Wd('04', 'coupe') - 0.04, 20], [Wd('05', 'sans', 1) - 0.06, 14], [Wd('06', 'eteint') - 0.06, 18], [Wd('07', 'panne') - 0.06, 18], [Wd('08', 'glisse') - 0.05, 20], [Wd('08', 'perdu') - 0.06, 14],
      [Wd('09', 'vingt') - 0.06, 12], [Wd('09', 'bouton') - 0.05, 18], [Wd('10', 'mentir') - 0.06, 18], [Wd('11', 'deux') - 0.06, 14], [Wd('11', 'veuillez') - 0.06, 14], [Wd('12', 'requiers') - 0.06, 20], [S('13') + 0.02, 16],
    ],
    BROW: { '04': 'neutral', '05': 'worried', '06': 'worried', '07': 'surprised', '08': 'sad', '09': 'determined', 10: 'neutral', 11: 'surprised', 12: 'sad', 13: 'determined' },
    HAND: { '04': 'open', '05': 'open', '06': 'point', '07': 'open', '08': 'open', '09': 'point', 10: 'point', 11: 'open', 12: 'open', 13: 'point' },
    TABS: { vallee: scene, air, bloc, groupe, louise, choix, regle, attente, faute, peine: (p) => sentence(p) },
    REEL: {
      '04': [[S('04') - 0.1, 'vallee', FF, [Wd('04', 'elle') - 0.1, E('04') + 1], FF]],
      '05': [[S('05') - 0.1, 'air']],
      '06': [[S('06') - 0.1, 'bloc']],
      '07': [[S('07') - 0.1, 'groupe']],
      '08': [[S('08') - 0.1, 'bloc'], [Wd('08', 'louise') - 0.12, 'louise']],
      '09': [[S('09') - 0.1, 'choix']],
      10: [[S('10') - 0.1, 'regle']],
      11: [[S('11') - 0.1, 'attente']],
      12: [[S('12') - 0.1, 'faute'], [Wd('12', 'requiers') - 0.12, 'peine']],
      13: [[S('13') - 0.1, 'vallee', FF, [0, E('13') + 1], FF]],
    },
    TABARGS: {
      vallee: (t, id) => [id === '04' ? 'noir' : 'fin'],
      air: () => [{ a: Wd('05', 'zoe') - 0.12 }],
      bloc: (t, id) => [id === '06' ? { a: Wd('06', 'eteint') - 0.05 } : { a: 0, compte: [S('08'), Wd('08', 'glisse')] }],
      groupe: () => [{ a: Wd('07', 'panne'), b: Wd('07', 'mois') - 0.2 }],
      louise: () => [{ a: Wd('08', 'vingtsix') }],
      choix: () => [{ t0: S('09') - 0.2, a: Wd('09', 'vingt'), b: Wd('09', 'ingrid') - 0.1 }],
      regle: () => [{ l: [Wd('10', 'appelle') - 0.1, Wd('10', 'demande') - 0.1, Wd('10', 'attend') - 0.1], a: Wd('10', 'mentir') }],
      attente: () => [{ a: Wd('11', 'deux') - 0.05, b: Wd('11', 'veuillez') }],
      faute: () => [{ a: Wd('12', 'faux'), b: Wd('12', 'femme') }],
      peine: () => [{ a: Wd('12', 'an') - 0.05 }],
    },
    LUEURS: [['06', Wd('06', 'eteint') - 0.05, '#0a1040', 0.4], ['12', S('12'), '#8a5aff', 0.12]],
    flashs: [T.arr - 0.12],
  }
})
void POSTE
