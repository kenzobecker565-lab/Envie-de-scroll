/**
 * ============================================================================
 *  « Affaire Classée ? » — Le bateau fantôme (1080 × 1920, 60 images/s)
 * ============================================================================
 *    regie.js   le tribunal, la fenêtre, la fiche, le vote, les textes
 *    commun.js  outils de décor, salle d'audience
 *    decors.js  le fleuve (route, cabine, pont, frontière) et les plans du duel
 *
 *  Un homme a enlevé Lilou et file vers la frontière. Maud, gardienne du pont,
 *  annonce un bateau qui n'existe pas pour lever le tablier devant lui.
 *  Bastien, à moto derrière, n'a pas pu freiner.
 */
import { clamp, ease, lerp, prog } from '../engine.js'
import { svg } from './kit.js'
import { jouer } from './regie.js'
import { chemin, sentence } from './commun.js'
import { CAB, MAUD, RIVE, STOP, appel, bastien, camera, carte, fleuve, fuite, minute, passeport, piece } from './decors.js'

window.__promo = await jouer(({ S, E, Wd, SEC, gOuv, FF }) => {
  const V = fleuve(svg('g', {}, gOuv))
  const T = {
    homme: Wd('01', 'homme'), fro: Wd('01', 'frontiere'), pet: Wd('01', 'petite'), pont: Wd('02', 'pont'), gar: Wd('02', 'gardienne'), rec: Wd('02', 'reconnait'),
    ann: Wd('02', 'annonce'), lev: Wd('02', 'leve'), ce: Wd('02', 'ce'), ex: Wd('02', 'nexistait'),
  }
  const LEVE = 62
  /** La voiture : lancée, puis debout sur les freins à un mètre du vide. */
  const freinage = (t, tb) => {
    const xb = STOP - 1050
    const u = clamp((t - tb) / 0.7)
    return { x: t < tb ? xb - 2400 * (tb - t) : lerp(xb, STOP, 1 - (1 - u) ** 2), frein: t < tb ? 0 : 1 - 0.85 * clamp((t - tb - 0.7) / 0.5), trace: t > tb ? xb : 0, v: 0 }
  }
  const TB = T.lev + 0.2
  const X = (t) => -12200 + 1750 * t
  const suivi = (t) => {
    const x = X(t)
    const k = chemin(t, [[0, { cx: 90, cy: -330, z: 1.18 }], [T.fro - 0.25, { cx: 210, cy: -330, z: 0.98 }], [T.pet - 0.3, { cx: 160, cy: -320, z: 1.02 }], [T.pet + 0.12, { cx: -84, cy: -218, z: 3.1 }], [S('02') - 0.1, { cx: -84, cy: -218, z: 3.5 }]])
    return { ...k, cx: x + k.cx }
  }
  const CLES = [
    [S('02') - 0.1, { cx: -4300, cy: -520, z: 0.62 }], [T.pont - 0.1, { cx: -60, cy: -300, z: 0.56 }], [T.gar - 0.2, { cx: 0, cy: -320, z: 0.6 }], [T.gar + 0.3, { cx: CAB.x, cy: CAB.y - 20, z: 1.04 }], [T.ann - 0.05, { cx: CAB.x, cy: CAB.y - 30, z: 1.1 }],
    [T.ann + 0.25, { cx: CAB.x, cy: CAB.y - 330, z: 0.93 }], [T.lev - 0.2, { cx: CAB.x + 60, cy: CAB.y - 40, z: 1.1 }], [T.lev - 0.02, { cx: CAB.x + 120, cy: CAB.y, z: 1.2 }], [T.lev + 0.24, { cx: -640, cy: -420, z: 0.56 }], [T.ex - 0.22, { cx: -700, cy: -380, z: 0.66 }], [T.ex + 0.1, { cx: -10, cy: -10, z: 0.68 }], [SEC.ecran.t1, { cx: 0, cy: 10, z: 0.76 }],
  ]
  /** Le fleuve au tribunal : les barrières (04), un mètre (06). */
  const scene = (p) => {
    const q = fleuve(svg('g', {}, p))
    return { g: p, update(t, m) {
      if (m === 'barrieres') {
        const a = Wd('04', 'elle')
        const f = Wd('04', 'fermees')
        q.update(t, { cam: chemin(t, [[S('04') - 0.2, { cx: -200, cy: -360, z: 0.6 }], [Wd('04', 'barrieres') - 0.35, { cx: -200, cy: -360, z: 0.62 }], [Wd('04', 'barrieres') + 0.05, { cx: -1160, cy: -330, z: 0.95 }], [a, { cx: -1130, cy: -330, z: 1.0 }], [f + 0.1, { cx: -900, cy: -420, z: 0.8 }], [E('04') + 0.2, { cx: -880, cy: -430, z: 0.82 }]]), angle: LEVE * ease.io3(clamp((t - a) / 1.0)), rouge: t > Wd('04', 'barrieres'), croixT: (t - f + 0.05) / 0.22 })
      } else {
        const d = Wd('06', 'dans') - 0.1
        const u = Wd('06', 'qui')
        q.update(t, { cam: chemin(t, [[S('06') - 0.2, { cx: STOP + 60, cy: -260, z: 1.05 }], [d - 0.1, { cx: STOP, cy: -250, z: 1.15 }], [d + 0.25, { cx: STOP - 84, cy: -215, z: 3.0 }], [u - 0.05, { cx: STOP - 84, cy: -215, z: 3.2 }], [u + 0.4, { cx: -RIVE - 80, cy: -40, z: 0.92 }], [E('06') + 0.2, { cx: -RIVE - 40, cy: 0, z: 1.0 }]]), angle: LEVE, rouge: true, auto: { x: STOP + 3 * Math.sin(t * 2), rot: STOP, frein: 0.16, trace: STOP - 1050, lilou: { brows: 'worried', look: [0.7, 0.4] } }, metre: (t - Wd('06', 'un') + 0.05) / 0.25 })
      }
    } }
  }
  return {
    ouverture(t, [sx, sy]) {
      const roule = t < S('02') - 0.1
      const cam = roule ? suivi(t) : chemin(t, CLES)
      const lu = clamp((t - T.lev) / 0.22)
      V.update(t, {
        cam, sx: 540 + sx, sy: (roule ? 1010 : 980) + sy, rot: roule ? 0.5 * Math.sin(t * 1.3) : 0,
        auto: roule ? { x: X(t), v: cam.z < 1.6 ? 1 : 0.3, lilou: { mouth: 0.3 + 0.3 * Math.abs(Math.sin(t * 6)), look: [-0.2 + 0.4 * Math.sin(t * 1.6), 0] } } : t > T.lev - 0.2 ? freinage(t, TB) : null,
        angle: LEVE * ease.io2(clamp((t - T.lev - 0.12) / 1.25)), rouge: t > T.lev - 0.05, levier: lu,
        recon: t > T.rec - 0.1 ? 1 : 0, bulle: t < T.lev - 0.12 ? (t - T.ann + 0.05) / 0.25 : 0,
        maud: t < T.rec ? {} : t < T.ann ? { brows: 'surprised', look: [-0.9, -0.1], mouth: 0.3 } : t < T.lev - 0.25 ? { brows: 'determined', look: [0.7, 0.4], turn: 0.3, mouth: 0.45 * Math.abs(Math.sin(t * 11)) } : { brows: 'determined', look: [0.9, 0.5], turn: 0.4, armR: [lerp(0.8, 1.05, lu), 0.35 - 0.3 * lu], handR: 'fist' },
        fantome: prog(t, T.ex - 0.12, 0.25),
      })
    },
    fiche: {
      qui: MAUD, lignes: [['MAUD', 208, -300, 116, '#172656'], ['39 ANS', 208, -200, 72, '#172656'], ['GARDIENNE', 208, -104, 58, '#5a4a3c'], ['DE PONT', 208, -40, 56, '#5a4a3c']],
      mots: ['maud', 'trenteneuf', 'douze', 'pont'], bande: '12 ANS · 0 ACCIDENT', bandeMot: 'zero', motif: ['BLESSURES ET DANGER', 60], risque: 'RISQUE 3 ANS',
    },
    cartons: [
      [[[0, 'ALERTE ENLÈVEMENT', 'stamp', 76], [T.fro - 0.1, 'VERS LA FRONTIÈRE', 'pill', 70], [T.pet - 0.1, 'ELLE A 6 ANS', 'stamp', 96]], SEC.accueil.t1 - 0.05],
      [[[S('02') + 0.05, 'IL Y A UN PONT', 'pill', 78], [T.rec - 0.05, 'C’EST LUI', 'stamp', 104], [T.ann - 0.02, 'À LA RADIO', 'pill', 90], [T.lev - 0.05, 'ELLE LÈVE LE PONT', 'pill', 68], [T.ex - 0.05, 'IL N’EXISTE PAS', 'stamp', 82]], SEC.ecran.t1 - 0.1],
    ],
    duel: {
      '04': [[null, 'LA RÈGLE', 'pill', 96], ['barrieres', 'FERMER LES BARRIÈRES', 'white', 62], ['minute', '1 MINUTE', 'pill', 96], ['fermees', 'PAS FERMÉES', 'stamp', 92]],
      '05': [[null, '1 MINUTE ?', 'stamp', 104], ['passait', 'IL PASSAIT', 'white', 96], ['lilou', 'AVEC LILOU', 'pill', 90]],
      '06': [[null, 'ET LILOU ?', 'pill', 96], ['dans', 'DANS LA VOITURE', 'stamp', 78], ['metre', 'À 1 MÈTRE DU VIDE', 'white', 70]],
      '07': [[null, 'ELLE S’EST ARRÊTÉE', 'pill', 68], ['enfui', 'IL S’ENFUIT', 'stamp', 94], ['chez', 'LILOU EST RENTRÉE', 'white', 70]],
      '08': [[null, 'UNE MOTO DERRIÈRE', 'pill', 70], ['bastien', 'BASTIEN, 24 ANS', 'white', 78], ['freiner', 'TROP TARD', 'stamp', 104], ['marchera', 'IL NE MARCHERA PLUS', 'stamp', 64]],
      '09': [[null, 'C’EST TERRIBLE', 'pill', 82], ['rouge', 'FEU ROUGE', 'stamp', 104], ['neuf', 'DEPUIS 9 SECONDES', 'white', 70], ['filme', 'C’EST FILMÉ', 'pill', 90]],
      10: [[null, 'ET LA POLICE ?', 'pill', 84], ['apres', 'APPELÉE APRÈS', 'stamp', 86], ['metier', 'PAS SON MÉTIER', 'white', 80]],
      11: [[null, 'POLICE : 12 KM', 'pill', 84], [['frontiere', 0], 'FRONTIÈRE : 2 KM', 'stamp', 78]],
      12: [[null, 'PILE OU FACE', 'pill', 92], ['requiers', 'LE PROCUREUR REQUIERT', 'stamp', 54]],
      13: [[null, 'DANS LA VOITURE', 'pill', 78], ['faux', 'UN FAUX PASSEPORT', 'stamp', 68], ['photo', 'LA PHOTO DE LILOU', 'white', 70]],
    },
    IMPACTS: [
      [0.1, 14], [T.pet - 0.02, 16], [T.rec - 0.05, 14], [T.lev + 0.1, 22], [TB, 18], [TB + 0.6, 20], [T.ex - 0.05, 16], [Wd('03', 'jugee') - 0.05, 16],
      [Wd('04', 'fermees') - 0.05, 20], [Wd('05', 'lilou') - 0.1, 14], [Wd('06', 'dans') - 0.05, 16], [Wd('06', 'metre') - 0.05, 18], [Wd('07', 'enfui') - 0.05, 14], [Wd('08', 'freiner') - 0.05, 24], [Wd('08', 'marchera') - 0.05, 12],
      [Wd('09', 'rouge') - 0.05, 14], [Wd('09', 'neuf') - 0.05, 16], [Wd('10', 'apres') - 0.05, 18], [Wd('11', 'douze') - 0.05, 16], [Wd('11', 'deux') - 0.05, 24], [Wd('12', 'requiers') - 0.06, 20], [Wd('13', 'faux') - 0.05, 18], [Wd('13', 'photo') - 0.05, 20],
    ],
    BROW: { '04': 'neutral', '05': 'surprised', '06': 'worried', '07': 'determined', '08': 'sad', '09': 'worried', 10: 'neutral', 11: 'determined', 12: 'sad', 13: 'worried' },
    HAND: { '04': 'open', '05': 'open', '06': 'point', '07': 'open', '08': 'open', '09': 'point', 10: 'point', 11: 'open', 12: 'open', 13: 'point' },
    TABS: { fleuve: scene, minute, fuite, bastien, camera, appel, carte, piece, passeport, peine: (p) => sentence(p) },
    REEL: {
      '04': [[S('04') - 0.1, 'fleuve', FF, [Wd('04', 'ferme') - 0.1, E('04') + 1], FF]],
      '05': [[S('05') - 0.1, 'minute']],
      '06': [[S('06') - 0.1, 'fleuve', FF, [Wd('06', 'dans') - 0.25, E('06') + 1], FF]],
      '07': [[S('07') - 0.1, 'fuite']],
      '08': [[S('08') - 0.1, 'bastien']],
      '09': [[S('09') - 0.1, 'camera']],
      10: [[S('10') - 0.1, 'appel']],
      11: [[S('11') - 0.1, 'carte']],
      12: [[S('12') - 0.1, 'piece'], [Wd('12', 'requiers') - 0.12, 'peine']],
      13: [[S('13') - 0.1, 'passeport']],
    },
    TABARGS: {
      fleuve: (t, id) => [id === '04' ? 'barrieres' : 'metre'],
      minute: () => [{ t0: S('05'), a: Wd('05', 'passait'), b: Wd('05', 'frontiere') + 0.35 }],
      fuite: () => [{ a: Wd('07', 'enfui'), b: Wd('07', 'lilou') - 0.12, c: Wd('07', 'chez') }],
      bastien: () => [{ a: S('08') + 0.1, b: Wd('08', 'bastien') - 0.1, c: Wd('08', 'vingtquatre'), f: Wd('08', 'marchera') - 0.2 }],
      camera: () => [{ a: Wd('09', 'mais'), b: Wd('09', 'neuf') + 0.1, c: Wd('09', 'secondes') }],
      appel: () => [{ a: S('10') + 0.1, b: Wd('10', 'appelee') - 0.1, c: Wd('10', 'apres') }],
      carte: () => [{ a: Wd('11', 'douze') - 0.05, b: Wd('11', 'deux') - 0.05 }],
      piece: () => [{ a: S('12') - 0.1, b: Wd('12', 'face') }],
      peine: () => [{ a: Wd('12', 'an') - 0.05 }],
      passeport: () => [{ t0: S('13'), a: Wd('13', 'faux'), b: Wd('13', 'avec') - 0.08, c: Wd('13', 'photo') + 0.3 }],
    },
    LUEURS: [['09', Wd('09', 'rouge') - 0.05, '#ff2f45', 0.16], ['12', S('12'), '#8a5aff', 0.12]],
    flashs: [T.lev + 0.02],
  }
})
