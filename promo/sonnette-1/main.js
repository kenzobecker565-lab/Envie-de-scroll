/**
 * « Affaire Classée ? » — La sonnette, partie 1 sur 3 (1080 × 1920, 60 images/s).
 *   Nina sonne trois fois ; Gaëlle ne la rend pas à son père. À la fin : la fenêtre.
 * Les décors, la régie et les personnages sont dans ../sonnette-1/.
 */
import { clamp, ease, lerp } from '../engine.js'
import { svg } from './kit.js'
import { jouer } from './regie.js'
import { chemin } from './commun.js'
import { FICHE, PLANS, facade, interieur, rue } from './decors.js'

window.__promo = await jouer(({ S, E, Wd, SEC, gOuv, FF }) => {
  const parle = (t, on = true) => (on ? 0.4 * Math.abs(Math.sin(t * 9)) : 0)
  const calque = () => svg('g', {}, gOuv)
  /** Une seule vue à la fois. */
  const vues = (L) => (nom) => { for (const [k, v] of Object.entries(L)) v.g.parentNode.setAttribute('display', k === nom ? 'inline' : 'none') }
  const V = { rue: rue(calque()), int: interieur(calque()), fac: facade(calque()) }
  const voir = vues(V)
  const T = { ref: Wd('01', 'refuse'), fille: Wd('01', 'petite'), pere: Wd('01', 'pere'), pri: Wd('01', 'prison'), son: Wd('02', 'sonne'), un: Wd('02', 'un'), trois: Wd('02', 'trois', 1), alors: Wd('02', 'alors'), ferme: Wd('02', 'referme'), roule: Wd('02', 'roule') }
  const C3 = [T.son - 0.12, Wd('02', 'trois') + 0.06, Wd('02', 'fois') + 0.04]
  const PERE_X = 985
  const pereBras = (t) => [[-150 + 8 * Math.sin(t * 5), -300], [-70, -290 + 8 * Math.sin(t * 5 + 1)]]
  const Q = { reg: Wd('20', 'regarde'), pere: Wd('20', 'pere'), fen: Wd('20', 'fenetre'), petit: Wd('20', 'petit'), bouge: Wd('20', 'bouge') }
  /** La rue en plein écran, au tribunal : la porte (04), la course (08). */
  const scene = (p) => {
    const q = rue(p)
    return { g: p, update(t, id) {
      if (id === '04') {
        const f = Wd('04', 'ferme')
        q.update(t, { c: chemin(t, [[S('04') - 0.2, { cx: 780, cy: -30, z: 1.0 }], [f - 0.3, { cx: 780, cy: -30, z: 1.06 }], [f + 0.1, { cx: 760, cy: -90, z: 1.3 }], [E('04') + 0.6, { cx: 770, cy: -90, z: 1.38 }]]),
          bus: { x: 0, porte: 1 - ease.in3(clamp((t - f + 0.08) / 0.26)), marche: true, gaelle: { look: [-0.8, 0.2], turn: -0.3 } }, pere: { x: 960, y: 420, s: 0.98, bras: pereBras(t), tete: { brows: t > f ? 'surprised' : 'happy', smile: t > f ? 0 : 0.5, look: [-0.8, 0], turn: -0.4, mouth: parle(t, t > f) } } })
      } else {
        const c0 = Wd('08', 'courait') - 0.5
        const k = Wd('08', 'tombe')
        const x = (u) => 620 + 520 * (u - c0)
        const u = clamp((t - k + 0.05) / 0.32)
        const px = x(Math.min(t, k)) + 120 * ease.out3(u)
        q.update(t, { c: chemin(t, [[S('08') - 0.2, { cx: 900, cy: 0, z: 0.95 }], [c0, { cx: x(c0) + 260, cy: 0, z: 0.95 }], [k - 0.1, { cx: x(k) + 260, cy: 20, z: 0.95 }], [k + 0.3, { cx: x(k) + 400, cy: 190, z: 1.22 }], [E('08') + 0.5, { cx: x(k) + 410, cy: 200, z: 1.32 }]]),
          bus: { x: Math.max(0, 700 * (t - S('08')) ), v: 1 },
          pere: u > 0 ? { x: px, y: 440, s: 1.0, r: 84 * ease.out3(u), bras: [[-90, -450], [90, -480]], tete: { brows: 'sad', mouth: parle(t, t > Wd('08', 'hurlait') - 0.1), look: [0.5, -0.3] } } : { x: x(t), y: 440, s: 1.0, course: t > c0 - 0.6 ? 1 : 0, tete: { brows: 'worried', mouth: 0.5, look: [0.9, 0], turn: 0.4 } } })
      }
    } }
  }
  return {
    partie: 'PARTIE 1/3',
    ouverture(t, sh) {
      if (t < S('02') - 0.1) {
        voir('rue')
        const p = 1 - ease.in3(clamp((t - T.ref + 0.12) / 0.3))
        V.rue.update(t, { sh, c: chemin(t, [[0, { cx: 720, cy: -90, z: 1.1 }], [T.ref - 0.3, { cx: 720, cy: -90, z: 1.16 }], [T.ref + 0.1, { cx: 680, cy: -170, z: 1.36 }], [T.fille, { cx: 690, cy: -160, z: 1.36 }], [T.pere - 0.1, { cx: 760, cy: -60, z: 1.3 }], [T.pri - 0.2, { cx: 740, cy: -150, z: 1.3 }], [T.pri + 0.1, { cx: 742, cy: -400, z: 2.5 }], [S('02'), { cx: 742, cy: -400, z: 2.7 }]]),
          bus: { x: 0, porte: p, marche: true, gaelle: { brows: 'determined', look: t < T.pri ? [-0.8, 0.2] : [0, 0], turn: t < T.pri ? -0.3 : 0 } },
          pere: { x: PERE_X, y: 440, s: 1.02, bras: pereBras(t), tete: { brows: t > T.ref ? 'surprised' : 'happy', look: [-0.8, 0], turn: -0.4, mouth: parle(t, t > T.ref) } } })
      } else if (t < T.alors - 0.05) {
        voir('int')
        const code = [clamp((t - T.un + 0.1) / 0.25), clamp((t - T.trois + 0.1) / 0.25)]
        V.int.update(t, { sh, coups: C3, code, c: chemin(t, [[S('02') - 0.1, { cx: 660, cy: 1080, z: 1.34 }], [T.son - 0.4, { cx: 640, cy: 1070, z: 1.4 }], [T.son - 0.1, { cx: 420, cy: 930, z: 1.5 }], [T.un - 0.4, { cx: 440, cy: 930, z: 1.56 }], [T.un, { cx: 540, cy: 940, z: 1 }], [T.alors, { cx: 540, cy: 930, z: 1.05 }]]), nina: { look: t < T.son - 0.4 ? [0.8, 0] : [-0.6, -0.1] } })
      } else {
        voir('rue')
        const u = clamp((t - T.roule + 0.75) / 1.4)
        const x = 1500 * u * u
        V.rue.update(t, { sh, c: chemin(t, [[T.alors - 0.1, { cx: 742, cy: -400, z: 2.3 }], [T.ferme - 0.3, { cx: 742, cy: -400, z: 2.45 }], [T.ferme, { cx: 640, cy: -120, z: 1.25 }], [T.roule - 0.6, { cx: 660, cy: -110, z: 1.2 }], [T.roule + 0.4, { cx: 1000, cy: -120, z: 0.8 }]]),
          bus: { x, v: u > 0 ? 1 : 0, porte: 1 - ease.in3(clamp((t - T.ferme + 0.1) / 0.28)), marche: true, gaelle: { brows: 'determined', look: [0.8, 0] } },
          pere: { x: PERE_X + 140 * clamp((t - T.roule + 0.2) / 0.6), y: 440, s: 1.02, face: t > T.roule - 0.3 ? 1 : 1, bras: t > T.ferme ? [[-120, -520], [120, -520]] : pereBras(t), tete: { brows: 'surprised', look: [t > T.roule ? 0.9 : -0.8, 0], turn: t > T.roule ? 0.4 : -0.4, mouth: 0.5 } } })
      }
    },
    chute(t, sh) {
      if (t < Q.pere - 0.75) {
        voir('int')
        V.int.update(t, { sh, coups: [], c: chemin(t, [[S('20') - 0.2, { cx: 540, cy: 960, z: 1 }], [Q.reg - 0.2, { cx: 560, cy: 960, z: 1.06 }], [Q.reg + 0.25, { cx: 680, cy: 1110, z: 1.7 }], [Q.pere - 0.7, { cx: 680, cy: 1110, z: 1.85 }]]), nina: { look: [0.9, -0.25], turn: 0.3, brows: 'worried' } })
      } else {
        voir('fac')
        const der = Q.fen - 0.1
        V.fac.update(t, { sh, cadre: true, cible: t < Q.petit ? (t - der) / 0.35 : 0, pere: { x: 400, y: 1610, s: 1.12, bras: [[-140, -300], [140, -300 + 8 * Math.sin(t * 5)]], tete: { brows: 'worried', look: [0, 0.1], mouth: parle(t, t < der) } }, c: chemin(t, [[Q.pere - 0.8, { cx: 470, cy: 1080, z: 1.1 }], [der - 0.1, { cx: 480, cy: 1070, z: 1.16 }], [der + 0.3, { cx: 640, cy: 980, z: 1.5 }], [Q.petit - 0.1, { cx: 650, cy: 975, z: 1.56 }], [Q.petit + 0.3, { cx: 745, cy: 960, z: 2.5 }], [E('20') + 0.4, { cx: 745, cy: 960, z: 2.8 }]]) })
      }
    },
    fiche: FICHE,
    fin: {
      titre: ['quest', 'QUE SE PASSE-T-IL ICI ?', 76],
      tags: [['theorie', 0, 'TA THÉORIE ?', 'vote red', 452, -3, 96], ['partie', 0, 'PARTIE 2 : DEMAIN', 'stamp', 616, 2, 84]],
      scene(t, sh) { voir('fac'); V.fac.update(t, { sh, c: chemin(t, [[S('14') - 0.2, { cx: 540, cy: 1010, z: 1.0 }], [Wd('14', 'theorie'), { cx: 560, cy: 1060, z: 1.02 }], [E('14') + 1.6, { cx: 590, cy: 1055, z: 1.06 }]]), cible: 1 }) },
    },
    cartons: [
      [[[0, 'TU ES LE JURÉ', 'pill', 96], [T.ref - 0.1, 'ELLE A REFUSÉ', 'stamp', 92], [T.fille - 0.05, 'DE RENDRE L’ENFANT', 'white', 70], [T.pri - 0.05, 'PRISON OU PAS ?', 'stamp', 86]], SEC.accueil.t1 - 0.05],
      [[[S('02') + 0.05, 'NINA, 7 ANS', 'pill', 92], [T.son - 0.05, 'ELLE SONNE 3 FOIS', 'stamp', 74], [Wd('02', 'code') - 0.3, 'LEUR CODE SECRET', 'white', 74], [T.ferme - 0.1, 'PORTES FERMÉES', 'stamp', 84], [T.roule - 0.1, 'ELLE ROULE', 'pill', 96]], SEC.ecran.t1 - 0.1],
      [[[S('20') + 0.05, 'CAMÉRA DU CAR', 'pill', 84], [Q.reg - 0.05, 'REGARDE NINA', 'white', 88], [Q.pere - 0.6, 'PAS SON PÈRE', 'pill', 88], [Q.fen - 0.1, 'LA FENÊTRE', 'stamp', 100], [Q.petit - 0.1, 'SON PETIT FRÈRE', 'white', 78], [Q.bouge - 0.1, 'IL NE BOUGE PLUS', 'stamp', 80]], SEC.chute.t1 - 0.05],
    ],
    duel: {
      '04': [[null, 'LE PÈRE ÉTAIT LÀ', 'pill', 78], ['bras', 'BRAS TENDUS', 'white', 90], ['ferme', 'PORTE AU NEZ', 'stamp', 94]],
      '05': [[null, '3 COUPS', 'stamp', 110], ['deux', 'EN 2 ANS', 'pill', 96], ['jamais', 'JAMAIS AVANT', 'white', 88]],
      '06': [[null, 'ELLE A 7 ANS', 'pill', 90], ['appuie', 'UN SIMPLE BOUTON', 'white', 74], ['caprice', 'POUR ÇA ?', 'stamp', 104]],
      '07': [[null, 'NINA VA MAL', 'pill', 92], ['tenait', 'À PEINE DEBOUT', 'white', 84], ['conduite', 'DROIT À L’HÔPITAL', 'stamp', 74]],
      '08': [[null, 'ET LUI ?', 'pill', 104], ['courait', 'IL COURT DERRIÈRE', 'white', 72], ['tombe', 'IL TOMBE', 'stamp', 104]],
      '09': [[null, 'INQUIET…', 'pill', 100], [['pere', 1], 'OU COUPABLE ?', 'stamp', 90]],
      10: [[null, 'IL N’A RIEN FAIT', 'pill', 80], ['aucune', 'DOSSIER VIDE', 'white', 88], ['rien', 'RIEN !', 'stamp', 130]],
      11: [[null, 'ALORS POURQUOI ?', 'pill', 78], ['peur', 'PEUR DE RENTRER', 'stamp', 78]],
    },
    IMPACTS: [[T.ref + 0.1, 22], [T.pri - 0.05, 16], ...C3.map((x) => [x, 16]), [T.ferme + 0.1, 18], [Wd('03', 'jugee') - 0.05, 16], [Wd('04', 'ferme') + 0.1, 20], [Wd('05', 'jamais') - 0.05, 14], [Wd('06', 'caprice') - 0.05, 14], [Wd('07', 'lhopital') - 0.05, 14], [Wd('08', 'tombe') + 0.1, 22], [Wd('09', 'pere', 1), 14], [Wd('10', 'rien', 1) - 0.05, 18], [Wd('11', 'peur') - 0.05, 18], [Q.fen + 0.1, 16], [Q.petit + 0.2, 14], [Q.bouge - 0.05, 24]],
    BROW: { '04': 'worried', '05': 'determined', '06': 'surprised', '07': 'worried', '08': 'sad', '09': 'neutral', 10: 'neutral', 11: 'worried' },
    HAND: { '04': 'open', '05': 'point', '06': 'open', '07': 'open', '08': 'point', '09': 'open', 10: 'open', 11: 'open' },
    TABS: { rue: scene, jamais: PLANS.jamais, bouton: PLANS.bouton, blanche: PLANS.blanche, ombre: PLANS.ombre, vide: PLANS.vide, peurmaison: PLANS.peurmaison },
    REEL: { '04': [[S('04') - 0.1, 'rue', FF, [Wd('04', 'tendait') - 0.1, E('04') + 1], FF]], '05': [[S('05') - 0.1, 'jamais']], '06': [[S('06') - 0.1, 'bouton']], '07': [[S('07') - 0.1, 'blanche']], '08': [[S('08') - 0.1, 'rue', FF, [Wd('08', 'courait') - 0.2, E('08') + 1], FF]], '09': [[S('09') - 0.1, 'ombre']], 10: [[S('10') - 0.1, 'vide']], 11: [[S('11') - 0.1, 'peurmaison']] },
    TABARGS: {
      rue: (t, id) => [id],
      jamais: () => [{ a: S('05') + 0.1, b: Wd('05', 'jamais') - 0.1, a2: Wd('05', 'deux') - 0.1 }],
      bouton: () => [{ b: Wd('06', 'caprice') - 0.1 }],
      blanche: () => [{ a: Wd('07', 'blanche') - 0.3, b: Wd('07', 'lhopital') - 0.1 }],
      ombre: () => [{ a: S('09') + 0.1, b: Wd('09', 'pere', 1) }],
      vide: () => [{ a: Wd('10', 'plainte') - 0.1, b: Wd('10', 'signalement') - 0.1 }],
      peurmaison: () => [{ b: Wd('11', 'peur') - 0.05 }],
    },
    LUEURS: [['11', Wd('11', 'peur') - 0.05, '#8a5aff', 0.14]],
    flashs: [T.ref + 0.12, T.alors - 0.05],
  }
})
