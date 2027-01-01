/**
 * « Affaire Classée ? » — L'interprète (1080 × 1920, 60 images/s).
 *   Au journal télé, en direct, Élodie ne traduit pas l'alerte : elle parle à
 *   Romy, enfermée chez elle. Neuf secondes. Un bébé a bu l'eau.
 */
import { clamp, ease, lerp } from '../engine.js'
import { svg } from './kit.js'
import { jouer } from './regie.js'
import { chemin } from './commun.js'
import { FICHE, PLANS, chambre, dehors, gros, plateau } from './decors.js'

window.__promo = await jouer(({ S, E, Wd, SEC, gOuv, FF }) => {
  const calque = () => svg('g', {}, gOuv)
  const V = { pla: plateau(calque()), gro: gros(calque()), cha: chambre(calque()) }
  /** Une seule vue à la fois. */
  const voir = (nom) => { for (const [k, v] of Object.entries(V)) v.g.parentNode.setAttribute('display', k === nom ? 'inline' : 'none') }
  const T = { fem: Wd('01', 'cette'), sourds: Wd('01', 'sourds'), soir: Wd('01', 'ce', 1), dir: Wd('01', 'direct'), autre: Wd('01', 'tout'), zoe: Wd('02', 'romy'), ouvre: Wd('02', 'ouvre'), arr: Wd('02', 'jarrive'), neuf: Wd('02', 'romy', 1), sourde: Wd('02', 'sourde'), bp: Wd('02', 'son'), enf: Wd('02', 'lenfermait'), tele: Wd('02', 'avec', 1) }
  const verrou = [T.enf - 0.05, T.enf + 0.27, T.enf + 0.59]
  V.gro.mots([[T.zoe, 'ROMY', 170, '#2456d8'], [T.ouvre, 'OUVRE TA FENÊTRE', 78, '#8a3ae0'], [T.arr, 'J’ARRIVE', 140, '#e5344e']])
  /** Le plateau (04) et la maison (11, 13) en plein écran, au tribunal. */
  const scPlateau = (p) => { const q = plateau(p); return { g: p, update(t) {
    const a = Wd('04', 'alerte'); const non = Wd('04', 'elle', 1)
    q.update(t, { alerte: clamp((t - a + 0.1) / 0.2), c: chemin(t, [[S('04') - 0.2, { cx: 540, cy: 900, z: 1.0 }], [a - 0.2, { cx: 520, cy: 880, z: 1.05 }], [a + 0.2, { cx: 400, cy: 760, z: 1.32 }], [Wd('04', 'elle') - 0.1, { cx: 420, cy: 780, z: 1.36 }], [non - 0.2, { cx: 540, cy: 900, z: 1.02 }], [non + 0.25, { cx: 740, cy: 960, z: 1.6 }], [E('04') + 0.5, { cx: 745, cy: 965, z: 1.7 }]]), el: { brows: 'worried', look: [0, 0] } })
  } } }
  const scMaison = (p) => { const q = dehors(p); return { g: p, update(t, id) {
    if (id === '11') {
      const c = Wd('11', 'camion')
      q.update(t, { fen: 0, camion: lerp(-700, 1210, ease.out3(clamp((t - c + 0.4) / 1.1))), beau: t > c + 0.7 ? 60 + 260 * (t - c - 0.7) : null, zoe: { brows: 'sad', look: [0.7, 0.3] }, c: chemin(t, [[S('11'), { cx: 500, cy: 1160, z: 0.8 }], [c + 0.7, { cx: 700, cy: 1200, z: 0.72 }], [E('11') + 0.4, { cx: 660, cy: 1190, z: 0.8 }]]) })
    } else {
      const o = Wd('13', 'fenetre'); const f = ease.back(1.4)(clamp((t - o) / 0.4))
      q.update(t, { fen: f, camion: null, zoe: { brows: t > o + 0.3 ? 'happy' : 'worried', smile: t > o + 0.3 ? 0.7 : 0, look: [0.8, 0.4], turn: 0.3 }, el: { x: lerp(1150, 690, ease.out3(clamp((t - S('13')) / 0.9))), y: 1700, course: t < S('13') + 0.85 ? 1 : 0, face: -1, bras: [[-60, -400], [150, -450 + 10 * Math.sin(t * 6)]], tete: { brows: 'happy', smile: 0.6, look: [0.8, -0.4], turn: 0.3 } }, c: chemin(t, [[S('13') - 0.2, { cx: 540, cy: 1220, z: 0.98 }], [o - 0.1, { cx: 500, cy: 1210, z: 1.06 }], [o + 0.35, { cx: 440, cy: 1170, z: 1.36 }], [o + 2, { cx: 440, cy: 1170, z: 1.46 }]]) })
    }
  } } }
  return {
    ouverture(t, sh) {
      if (t < S('02') - 0.1) {
        voir('pla')
        V.pla.update(t, { sh, parle: t < T.autre ? 1 : 0.4, vite: t > T.autre ? 1.35 : 1, el: t > T.soir ? { brows: 'worried' } : { brows: 'happy', smile: 0.4 }, c: chemin(t, [[0, { cx: 540, cy: 900, z: 1.0 }], [T.fem - 0.1, { cx: 540, cy: 900, z: 1.05 }], [T.fem + 0.35, { cx: 740, cy: 940, z: 1.62 }], [T.sourds + 0.3, { cx: 745, cy: 945, z: 1.7 }], [T.soir + 0.15, { cx: 540, cy: 900, z: 1.04 }], [T.dir, { cx: 545, cy: 905, z: 1.08 }], [T.autre - 0.1, { cx: 600, cy: 915, z: 1.14 }], [T.autre + 0.25, { cx: 755, cy: 955, z: 1.85 }], [S('02'), { cx: 755, cy: 960, z: 2.0 }]]) })
      } else if (t < T.neuf - 0.12) {
        voir('gro')
        V.gro.update(t, { sh, c: chemin(t, [[S('02') - 0.1, { cx: 540, cy: 1130, z: 1.5 }], [T.zoe - 0.2, { cx: 540, cy: 1100, z: 1.4 }], [T.zoe, { cx: 540, cy: 960, z: 1.0 }], [T.neuf, { cx: 540, cy: 960, z: 1.07 }]]) })
      } else {
        voir('cha')
        V.cha.update(t, { sh, verrou, zoe: t > T.tele ? { look: [-1, -0.1], smile: 0 } : t > T.enf ? { look: [1, 0], turn: 0.4 } : { brows: 'surprised' }, c: chemin(t, [[T.neuf - 0.15, { cx: 560, cy: 1130, z: 1.0 }], [T.neuf + 0.5, { cx: 700, cy: 1130, z: 1.5 }], [T.bp - 0.1, { cx: 710, cy: 1130, z: 1.6 }], [T.enf - 0.05, { cx: 1310, cy: 950, z: 1.42 }], [T.tele - 0.35, { cx: 1320, cy: 950, z: 1.5 }], [T.tele + 0.2, { cx: 420, cy: 1130, z: 0.96 }], [S('03'), { cx: 410, cy: 1120, z: 1.02 }]]) })
      }
    },
    fiche: FICHE,
    fin: { titre: ['toi', 'TU ES LE JURÉ', 116], tags: [['coupable', 0, 'COUPABLE', 'vote red', 434, -3], ['coupable', 1, 'NON COUPABLE', 'vote blue', 628, 2]] },
    cartons: [
      [[[0, 'TU ES LE JURÉ', 'pill', 96], [T.fem - 0.1, 'L’INTERPRÈTE', 'white', 96], [T.soir - 0.1, 'EN DIRECT', 'pill', 104], [T.autre - 0.1, 'ELLE DIT AUTRE CHOSE', 'stamp', 66]], SEC.accueil.t1 - 0.05],
      [[[S('02') + 0.05, 'AVEC SES MAINS', 'pill', 84], [T.zoe - 0.05, 'MESSAGE SECRET', 'stamp', 82], [T.neuf - 0.05, 'ROMY, 9 ANS', 'pill', 100], [T.sourde - 0.05, 'ELLE EST SOURDE', 'white', 84], [T.enf - 0.1, 'ENFERMÉE', 'stamp', 112], [T.tele - 0.05, 'JUSTE UNE TÉLÉ', 'pill', 84]], SEC.ecran.t1 - 0.1],
    ],
    duel: {
      '04': [[null, 'CE SOIR-LÀ', 'pill', 96], ['alerte', 'UNE ALERTE', 'stamp', 104], ['empoisonnee', 'EAU EMPOISONNÉE', 'white', 78], [['elle', 1], 'PAS TRADUITE', 'stamp', 92]],
      '05': [[null, '9 SECONDES', 'stamp', 100], ['douze', 'EN 12 ANS', 'pill', 96], ['seule', 'LA SEULE FOIS', 'white', 92]],
      '06': [[null, 'JUSTINE, SOURDE', 'pill', 80], ['biberon', 'LE BIBERON', 'white', 98], ['bebe', 'SON BÉBÉ', 'pill', 104], ['vie', 'À VIE', 'stamp', 130]],
      '07': [[null, 'ET ROMY ?', 'pill', 104], ['mangeait', 'ELLE NE MANGE PLUS', 'stamp', 70], ['porte', 'ENFERMÉE À CLÉ', 'white', 82]],
      '08': [[null, 'ET LA POLICE ?', 'stamp', 88]],
      '09': [[null, 'ELLE A APPELÉ', 'pill', 86], ['repondu', 'IL MENT', 'stamp', 120], ['repartie', 'ILS REPARTENT', 'white', 84]],
      10: [[null, 'JUSTE APRÈS ?', 'pill', 88], [['elle', 1], 'ELLE A CHOISI', 'stamp', 88]],
      11: [[null, 'TROP TARD', 'stamp', 108], ['camion', 'IL L’EMMENAIT', 'white', 84]],
      12: [[null, 'TOUTE SA VIE', 'pill', 92], ['requiers', 'LE PROCUREUR REQUIERT', 'stamp', 54]],
      13: [[null, 'CETTE NUIT-LÀ', 'pill', 86], ['ouverte', 'ELLE OUVRE', 'stamp', 100], ['pesait', 'SON POIDS', 'white', 98], ['neuf', '9 SECONDES', 'pill', 96], ['derniere', 'SA DERNIÈRE CHANCE', 'stamp', 68]],
    },
    IMPACTS: [[T.autre, 18], [T.zoe, 14], [T.arr, 14], ...verrou.map((x) => [x + 0.08, 15]), [Wd('03', 'jugee') - 0.05, 16], [Wd('04', 'alerte'), 20], [Wd('04', 'elle', 1) + 0.1, 16], [S('05') + 0.1, 12], [Wd('06', 'biberon'), 10], [Wd('06', 'vie') - 0.05, 22], [Wd('07', 'mangeait') - 0.05, 14], [Wd('07', 'porte') + 0.05, 16], [S('08') + 0.1, 16], [Wd('09', 'chez'), 14], [Wd('10', 'elle', 1), 18], [S('11') + 0.1, 12], [Wd('11', 'camion') + 0.5, 14], [Wd('12', 'requiers') - 0.06, 20], [Wd('13', 'ouverte'), 16], [Wd('13', 'dixhuit'), 20], [Wd('13', 'derniere') - 0.05, 16]],
    BROW: { '04': 'worried', '05': 'determined', '06': 'sad', '07': 'worried', '08': 'surprised', '09': 'sad', 10: 'neutral', 11: 'determined', 12: 'sad', 13: 'happy' },
    HAND: { '04': 'point', '05': 'open', '06': 'open', '07': 'open', '08': 'open', '09': 'point', 10: 'point', 11: 'open', 12: 'open', 13: 'open' },
    TABS: { plateau: scPlateau, maison: scMaison, porte: (p) => { const q = chambre(p); return { g: p, update(t) { const a = Wd('07', 'porte') - 0.2; q.update(t, { verrou: [a, a + 0.22, a + 0.44], c: { cx: 1350, cy: 930, z: 1.02 } }) } } }, chrono: PLANS.chrono, biberon: PLANS.biberon, bebe: PLANS.bebe, riz: PLANS.riz, appel: PLANS.appel, tante: PLANS.tante, bande: PLANS.bande, mire: PLANS.mire, peine: PLANS.peine, poids: PLANS.poids, calin: PLANS.calin },
    REEL: {
      '04': [[S('04') - 0.1, 'plateau', FF, [Wd('04', 'journal') - 0.1, E('04') + 1], FF]], '05': [[S('05') - 0.1, 'chrono']],
      '06': [[S('06') - 0.1, 'biberon'], [Wd('06', 'son') - 0.1, 'bebe']], '07': [[S('07') - 0.1, 'riz'], [Wd('07', 'derriere') - 0.1, 'porte', FF]], '08': [[S('08') - 0.1, 'appel']], '09': [[S('09') - 0.1, 'tante']], 10: [[S('10') - 0.1, 'bande']],
      11: [[S('11') - 0.1, 'mire'], [Wd('11', 'camion') - 0.45, 'maison', FF, [Wd('11', 'camion') - 0.3, E('11') + 1], FF]],
      12: [[S('12') - 0.1, 'bebe'], [Wd('12', 'requiers') - 0.12, 'peine']],
      13: [[S('13') - 0.1, 'maison', FF, [S('13') + 0.15, Wd('13', 'romy') - 0.35], FF], [Wd('13', 'pesait') - 0.25, 'poids'], [Wd('13', 'neuf') - 0.1, 'calin']],
    },
    TABARGS: {
      plateau: () => [], maison: (t, id) => [id], porte: () => [],
      chrono: () => [{ a: S('05'), b: Wd('05', 'seule') - 0.1 }],
      biberon: () => [{ a: Wd('06', 'fait') - 0.1, b: Wd('06', 'biberon') + 0.2, c: Wd('06', 'rien') - 0.1 }],
      bebe: (t, id) => [id === '12' ? { a: 1e9, b: Wd('12', 'toute') } : { a: Wd('06', 'reins') - 0.1, b: Wd('06', 'vie') - 0.05 }],
      riz: () => [{ a: S('07') - 0.1, b: Wd('07', 'bol') }],
      appel: () => [{}],
      tante: () => [{ a: Wd('09', 'deux') - 0.05, b: Wd('09', 'romy') - 0.1, c: Wd('09', 'repartie') - 0.15 }],
      bande: () => [{ t0: S('10'), a: Wd('10', 'juste') - 0.1, b: Wd('10', 'elle', 1) }],
      mire: () => [{}],
      peine: () => [{ a: Wd('12', 'un', 1) - 0.05 }],
      poids: () => [{ a: Wd('13', 'pesait'), b: Wd('13', 'kilos') - 0.05 }],
      calin: () => [{}],
    },
    LUEURS: [['04', Wd('04', 'alerte'), '#ff3a4a', 0.12], ['08', S('08'), '#ff5a6a', 0.14], ['13', Wd('13', 'neuf'), '#ffd98a', 0.12]],
    flashs: [T.autre - 0.05, T.neuf - 0.12, Wd('06', 'son') - 0.1],
  }
})
