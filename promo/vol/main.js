/**
 * ============================================================================
 *  « Affaire Classée ? » — Trois mots (1080 × 1920, 60 images/s)
 * ============================================================================
 *    regie.js   le tribunal, la fenêtre, la fiche, le vote, les textes
 *    commun.js  outils de décor, salle d'audience
 *    decors.js  l'avion en coupe et les plans du duel
 *
 *  Une petite fille meurt dans un avion ; son insuline est dans la soute. Le
 *  commandant refuse de se poser. Clara, hôtesse, écrit « bombe à bord ».
 *  Dans la même soute, le rein qu'attendait Achille est perdu.
 */
import { clamp, ease, lerp, prog } from '../engine.js'
import { svg } from './kit.js'
import { jouer } from './regie.js'
import { chemin, sentence } from './commun.js'
import { CLARA, X12, XBOX, avion, ciel, deux, fouille, medecin, message, piste, refus, savait } from './decors.js'

window.__promo = await jouer(({ S, E, Wd, SEC, gOuv, FF }) => {
  const LIS = { cx: X12, cy: -330, z: 1.55 }
  const SOU = { cx: X12, cy: 330, z: 1.5 }
  const COC = { cx: 760, cy: -330, z: 1.3 }
  const TOI = { cx: 1500, cy: -400, z: 1.42 }
  const CI = ciel(svg('g', {}, gOuv))
  const AV = avion(svg('g', {}, gOuv))
  const T = {
    fille: Wd('01', 'petite'), insu: Wd('01', 'son'), soute: Wd('01', 'soute'), cdt: Wd('02', 'commandant'), refuse: Wd('02', 'refuse'),
    alors: Wd('02', 'alors'), trois: Wd('02', 'trois'), bombe: Wd('02', 'bombe'), bord: Wd('02', 'bord'), aucune: Wd('02', 'il'),
  }
  const CLES = [
    [0, { cx: X12 - 40, cy: -80, z: 0.36 }], [T.fille - 0.5, { cx: X12 - 10, cy: -120, z: 0.42 }], [T.fille + 0.35, LIS], [T.insu - 0.1, { ...LIS, z: 1.72 }],
    [T.insu + 0.75, SOU], [S('02') - 0.2, { ...SOU, z: 1.75 }], [T.cdt + 0.35, COC], [T.alors - 0.1, { ...COC, z: 1.42 }], [T.alors + 0.55, TOI], [T.bombe - 0.35, { ...TOI, cx: 1520 }],
    [T.bombe + 0.12, { cx: 1575, cy: -470, z: 2.75 }], [T.aucune - 0.15, { cx: 1575, cy: -470, z: 2.95 }], [T.aucune + 0.5, { cx: 2700, cy: 200, z: 0.62 }], [SEC.ecran.t1, { cx: 3500, cy: 200, z: 0.56 }],
  ]
  /** L'avion au tribunal : la panique, Lison, la soute, la fin. */
  const scene = (p) => {
    const c = ciel(svg('g', {}, p))
    const a = avion(svg('g', {}, p))
    return { g: p, update(t, m) {
      c.update(t)
      if (m === 'peur') {
        const u = t - S('04')
        a.update(t, { cam: { cx: 4500 + 60 * u, cy: -330, z: 0.92 }, rot: 3 * Math.sin(t * 2.3), peur: prog(t, S('04') - 0.1, 0.3), sy: 900 })
      } else if (m === 'lison') {
        const l = Wd('05', 'lison')
        const cam = chemin(t, [[S('05') - 0.2, { cx: 5150, cy: -330, z: 0.95 }], [l - 0.35, { cx: 4600, cy: -330, z: 0.95 }], [l + 0.2, LIS], [Wd('05', 'douze') - 0.2, { ...LIS, z: 1.75 }], [Wd('05', 'douze') + 0.15, { cx: X12 + 60, cy: -400, z: 1.6 }]])
        a.update(t, { cam, sy: 900, peur: 1 - prog(t, l - 0.4, 0.3) })
      } else if (m === 'rein') {
        const r = Wd('08', 'rein')
        const cam = chemin(t, [[S('08') - 0.2, { cx: 3000, cy: 250, z: 0.72 }], [r - 0.35, { cx: 2900, cy: 260, z: 0.75 }], [r + 0.15, { cx: XBOX, cy: 390, z: 1.55 }], [E('08'), { cx: XBOX, cy: 390, z: 1.8 }]])
        a.update(t, { cam, sy: 880, rein: prog(t, r - 0.1, 0.3), insu: 0.4 })
      } else {
        const f = Wd('13', 'regarder') - 0.35
        const cam = chemin(t, [[S('13') - 0.2, { cx: 1575, cy: -470, z: 2.3 }], [Wd('13', 'sauver') - 0.45, { cx: 1575, cy: -470, z: 2.45 }], [Wd('13', 'petite') - 0.05, { cx: X12 - 140, cy: -350, z: 1.35 }], [f, { cx: X12 - 140, cy: -350, z: 1.5 }], [E('13') + 0.2, { cx: 3050, cy: 0, z: 0.17 }]])
        a.update(t, { cam, sy: 860, note: 1, noir: 0.35 * prog(t, f, 0.8), clara: { x: X12 - 330, y: -300, look: [0.8, 0.4], turn: 0.4, tilt: 5, brows: 'sad', armR: [0.75, 0.75], handR: 'open', mouth: 0 } })
      }
    } }
  }
  return {
    ouverture(t, [sx, sy]) {
      CI.update(t)
      const cam = chemin(t, CLES)
      const w = clamp((t - T.alors - 0.1) / 0.6)
      const pose = clamp((t - T.trois + 0.05) / 0.3)
      AV.update(t, {
        cam, sx: 540 + sx, sy: 860 + sy, rot: 1.2 * Math.sin(t * 0.8),
        mal: prog(t, Wd('01', 'perd') - 0.25, 0.6), insu: prog(t, T.insu + 0.3, 0.4), non: t > T.refuse - 0.1 && t < T.alors + 0.2 ? 1 : 0, cdtLook: 0.3,
        clara: t > T.alors - 0.3 && t < T.aucune + 0.4 ? { x: lerp(1080, 1345, ease.out3(w)), y: -322 - 10 * Math.abs(Math.sin(w * 9)) * (w < 1 ? 1 : 0), turn: 0.35, look: [0.8, 0], tilt: 3 * Math.sin(t * 2), armR: [lerp(0.5, 1.75, pose), lerp(1.6, 0.8, pose)], handR: 'open', brows: 'worried' } : null,
        note: (t - T.trois + 0.05) / 0.3, mot: clamp((t - T.bombe + 0.1) / Math.max(0.2, T.bord - T.bombe)), balai: t > T.aucune ? lerp(1500, 5400, prog(t, T.aucune + 0.1, SEC.ecran.t1 - T.aucune, (x) => x)) : null,
      })
    },
    GRADE: { ecran: ['#000', 0] },
    fiche: {
      qui: CLARA, lignes: [['CLARA', 208, -300, 104, '#172656'], ['34 ANS', 208, -200, 72, '#172656'], ['HÔTESSE', 208, -104, 62, '#5a4a3c'], ['DE L’AIR', 208, -42, 54, '#5a4a3c']],
      mots: ['clara', 'trentequatre', 'hotesse', 'lair'], bande: '11 ANS · 0 INCIDENT', bandeMot: 'onze', motif: ['FAUSSE ALERTE À LA BOMBE', 50], risque: 'RISQUE 2 ANS',
    },
    cartons: [
      [[[0, '10 000 MÈTRES D’ALTITUDE', 'pill', 60], [T.fille - 0.05, 'ELLE S’ÉVANOUIT', 'stamp', 84], [T.insu - 0.05, 'SON INSULINE…', 'white', 86], [T.soute - 0.06, 'DANS LA SOUTE', 'stamp', 88]], SEC.accueil.t1 - 0.05],
      [[[S('02') + 0.05, 'LE COMMANDANT', 'pill', 72], [T.refuse - 0.06, '« NON. »', 'stamp', 130], [T.alors - 0.05, 'ALORS L’HÔTESSE…', 'pill', 70], [T.trois - 0.05, 'TROIS MOTS', 'white', 104], [T.bombe - 0.06, 'BOMBE À BORD', 'stamp', 92], [T.aucune - 0.05, 'AUCUNE BOMBE', 'white', 92]], SEC.ecran.t1 - 0.1],
    ],
    duel: {
      '04': [[null, '180 PASSAGERS', 'pill', 80], ['cru', 'ONT CRU MOURIR', 'stamp', 80], ['homme', 'UN PÈRE ÉCRIT', 'pill', 74], ['adieu', 'ADIEU', 'white', 130]],
      '05': [[null, 'ILS ONT CRU MOURIR', 'pill', 66], ['lison', 'LISON, 8 ANS', 'white', 94], ['mourait', 'ELLE MOURAIT', 'stamp', 88], ['rang', 'RANG 12', 'pill', 96]],
      '06': [[null, 'UN MÉDECIN À LA RADIO', 'pill', 58], ['reponse', 'SA RÉPONSE', 'white', 88], ['tenir', 'ELLE PEUT TENIR', 'stamp', 76]],
      '07': [[null, 'IL NE L’A JAMAIS VUE', 'white', 66], ['clara', '3 DEMANDES', 'pill', 84], [['trois', 1], '3 FOIS NON', 'stamp', 100]],
      '08': [[null, 'LA MÊME SOUTE', 'pill', 78], ['rein', 'UN REIN', 'stamp', 116], ['achille', 'ACHILLE, 9 ANS', 'white', 88], ['greffe', '3 ANS D’ATTENTE', 'stamp', 78]],
      '09': [[null, 'PERSONNE NE L’A DIT', 'white', 66], ['commandant', 'LUI LE SAVAIT', 'pill', 78], ['tu', 'IL S’EST TU', 'stamp', 96]],
      10: [[null, 'L’AVION FOUILLÉ', 'pill', 74], ['toute', 'TOUTE LA NUIT', 'white', 88], ['perdu', 'REIN PERDU', 'stamp', 96], ['achille', 'ACHILLE ATTEND', 'pill', 80]],
      11: [[null, 'POSÉ EN…', 'pill', 84], ['onze', '11 MINUTES', 'white', 104], ['dix', '10 DE PLUS…', 'pill', 86], ['morte', 'ELLE ÉTAIT MORTE', 'stamp', 74]],
      12: [[null, 'UN ENFANT SAUVÉ', 'pill', 74], ['autre', 'UN AUTRE PAIE', 'white', 84], ['requiers', 'LE PROCUREUR REQUIERT', 'stamp', 54]],
      13: [[null, 'TROIS MOTS', 'pill', 90], ['petite', 'UNE PETITE FILLE', 'white', 74], ['devait', 'FAIRE QUOI ?', 'pill', 86], ['regarder', 'LA REGARDER PARTIR ?', 'stamp', 62]],
    },
    IMPACTS: [
      [T.fille + 0.3, 12], [T.soute - 0.06, 14], [T.refuse - 0.06, 18], [T.bombe - 0.06, 22], [T.bord - 0.06, 14], [Wd('03', 'jugee') - 0.05, 16], [Wd('04', 'cru') - 0.06, 16], [Wd('04', 'adieu') - 0.06, 12],
      [Wd('05', 'mourait') - 0.06, 18], [Wd('06', 'une') - 0.06, 14], ...[0, 1, 2].map((k) => [Wd('07', 'trois', 1) + k * 0.16 - 0.04, 14]), [Wd('08', 'rein') - 0.06, 18], [Wd('09', 'tu') - 0.06, 20],
      [Wd('10', 'perdu') - 0.06, 22], [E('11') - 0.15, 16], [Wd('12', 'autre') - 0.06, 14], [Wd('12', 'requiers') - 0.06, 20], [Wd('13', 'regarder') - 0.06, 14],
    ],
    BROW: { '04': 'worried', '05': 'determined', '06': 'neutral', '07': 'surprised', '08': 'sad', '09': 'determined', 10: 'sad', 11: 'determined', 12: 'determined', 13: 'worried' },
    HAND: { '04': 'open', '05': 'point', '06': 'point', '07': 'open', '08': 'open', '09': 'point', 10: 'open', 11: 'point', 12: 'point', 13: 'open' },
    TABS: { avion: scene, message, medecin, refus, savait, fouille, piste, deux, peine: (p) => sentence(p) },
    REEL: {
      '04': [[S('04') - 0.1, 'avion', { cx: 540, cy: 900, z: 0.9 }], [Wd('04', 'homme') - 0.12, 'message']],
      '05': [[S('05') - 0.1, 'avion', FF, [0, E('05') + 1], FF]],
      '06': [[S('06') - 0.1, 'medecin']],
      '07': [[S('07') - 0.1, 'refus']],
      '08': [[S('08') - 0.1, 'avion', { cx: 540, cy: 900, z: 0.88 }, [Wd('08', 'rein') - 0.35, E('08') + 1], FF]],
      '09': [[S('09') - 0.1, 'savait']],
      10: [[S('10') - 0.1, 'fouille', FF, [0, E('10') + 1], FF]],
      11: [[S('11') - 0.1, 'piste', { cx: 540, cy: 980, z: 0.88 }, [Wd('11', 'pose') - 0.25, E('11') + 1], FF]],
      12: [[S('12') - 0.1, 'deux'], [Wd('12', 'requiers') - 0.12, 'peine']],
      13: [[S('13') - 0.1, 'avion', FF, [0, E('13') + 1], FF]],
    },
    TABARGS: {
      avion: (t, id) => [{ '04': 'peur', '05': 'lison', '08': 'rein' }[id] ?? 'fin'],
      message: () => [{ a: Wd('04', 'enfants') - 0.1, b: Wd('04', 'pour') - 0.05, c: Wd('04', 'adieu') - 0.02 }],
      medecin: () => [{ a: Wd('06', 'elle'), b: Wd('06', 'une') }],
      refus: () => [{ l: [0, 1, 2].map((k) => Wd('07', 'trois', 1) + k * 0.16) }],
      savait: () => [{ a: Wd('09', 'commandant'), b: Wd('09', 'tu') }],
      fouille: () => [{ t0: S('10'), t1: Wd('10', 'perdu'), a: Wd('10', 'perdu') }],
      piste: () => [{ t0: S('11') - 0.1, t1: E('11') + 0.2 }],
      deux: () => [{ a: Wd('12', 'sauve'), b: Wd('12', 'autre') }],
      peine: () => [{ a: Wd('12', 'an') - 0.05 }],
    },
    LUEURS: [['04', S('04'), '#ff2a3c', 0.25], ['12', S('12'), '#ffb060', 0.12]],
    flashs: [T.bombe - 0.06, Wd('10', 'perdu') - 0.06],
  }
})
