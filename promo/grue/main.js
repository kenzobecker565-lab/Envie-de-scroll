/**
 * ============================================================================
 *  « Affaire Classée ? » — L'élastique (1080 × 1920, 60 images/s)
 * ============================================================================
 *    regie.js   le tribunal, la fenêtre, la fiche, le vote, les textes
 *    commun.js  outils de décor, salle d'audience
 *    decors.js  le quartier (immeuble en feu, grue, chantier), les plans du duel
 *
 *  Deux enfants au douzième, une échelle qui s'arrête au huitième. Judith leur
 *  envoie une benne avec sa grue, malgré le vent ; elle coince l'alarme avec
 *  son élastique. Au deuxième tour, la benne fauche l'échafaudage de Corentin.
 */
import { clamp, ease, lerp, prog } from '../engine.js'
import { svg } from './kit.js'
import { jouer } from './regie.js'
import { chemin, sentence } from './commun.js'
import { CAB, ECH, FEN, JUDITH, alarme, anemo, atelier, chef, porte, quartier, rapport, scelle, vide } from './decors.js'

window.__promo = await jouer(({ S, E, Wd, SEC, gOuv, FF }) => {
  const Q = quartier(svg('g', {}, gOuv))
  const T = {
    douze: Wd('01', 'douzieme'), deux: Wd('01', 'deux'), ech: Wd('01', 'lechelle'), huit: Wd('01', 'huitieme'), face: Wd('02', 'face'), femme: Wd('02', 'femme'),
    envoye: Wd('02', 'envoye'), grue: Wd('02', 'grue'), vent: Wd('02', 'trop'), al: Wd('02', 'lalarme'), coince: Wd('02', 'coincee'), elas: Wd('02', 'elastique'),
  }
  const KIDS = { cx: FEN.x, cy: FEN.y + 20, z: 2.05 }
  const JUD = { cx: 2230, cy: CAB.y - 40, z: 1.45 }
  const BOI = { cx: 2440, cy: -4560, z: 3.0 }
  const CLES = [
    [0, { cx: 800, cy: -2550, z: 0.4 }], [T.douze - 0.45, { cx: 800, cy: -2750, z: 0.44 }], [T.douze + 0.4, KIDS], [T.ech - 0.1, { ...KIDS, z: 2.3 }],
    [T.ech + 0.75, { cx: ECH.x + 60, cy: ECH.y - 160, z: 1.12 }], [T.huit + 0.15, { cx: 800, cy: -2850, z: 0.62 }], [S('02') + 0.05, { cx: 900, cy: -2950, z: 0.6 }], [T.femme - 0.1, JUD], [T.envoye - 0.05, { ...JUD, z: 1.52 }],
    [T.envoye + 0.6, { cx: 1420, cy: -4150, z: 0.62 }], [T.vent - 0.2, { cx: 1300, cy: -4080, z: 0.66 }], [T.al - 0.05, { cx: 2400, cy: -4580, z: 2.2 }], [T.coince - 0.25, { cx: 2380, cy: -4580, z: 2.3 }], [T.elas + 0.1, BOI], [SEC.ecran.t1, { ...BOI, z: 3.3 }],
  ]
  /** Le quartier au tribunal : le deuxième tour (07), la rafale (08). */
  const scene = (p) => {
    const q = quartier(svg('g', {}, p))
    return { g: p, update(t, m) {
      if (m === 'tour') {
        const b = Wd('07', 'dedans')
        const at = Wd('07', 'attendu') - 0.2
        const u = ease.io3(clamp((t - at) / 1.5))
        q.update(t, {
          cam: chemin(t, [[S('07') - 0.2, { cx: FEN.x, cy: FEN.y + 20, z: 1.75 }], [Wd('07', 'petite') - 0.2, { cx: FEN.x, cy: FEN.y + 60, z: 1.55 }], [at, { cx: FEN.x, cy: FEN.y + 100, z: 1.35 }], [E('07') + 0.1, { cx: 1090, cy: FEN.y + 60, z: 0.95 }]]), sy: 930,
          vent: 0.5, chariot: 960 + 780 * u, cable: 1300 - 160 * u, pend: 1.2 * Math.sin(t * 2.4) + 4 * Math.sin(Math.PI * u), petite: t > b - 0.15 ? 'ben' : 'fen', grand: 'fen',
        })
      } else {
        const r = Wd('08', 'rafale')
        const f = Wd('08', 'fauche')
        const co = Wd('08', 'corentin')
        const h = clamp((t - r + 0.1) / (f - r + 0.1))
        const a = t < f ? lerp(1.5 * Math.sin(t * 2), 13, Math.sin((h * Math.PI) / 2)) * (h < 0.55 ? 1 : 1) - 26 * ease.in3(clamp((h - 0.45) / 0.55)) : -13 * Math.exp(-(t - f) * 1.2) * Math.cos((t - f) * 3.4)
        const ch = t < Wd('08', 'dessous') - 0.15 ? Math.max(-1, Math.min(t - f, 0.55 + (t - f) * 0.12)) : t < co - 0.3 ? 0.62 : 0.62
        q.update(t, {
          cam: chemin(t, [[S('08') - 0.2, { cx: 2900, cy: -1500, z: 0.7 }], [r, { cx: 2820, cy: -1400, z: 0.72 }], [f - 0.05, { cx: 2560, cy: -1180, z: 0.74 }], [Wd('08', 'dessous') - 0.1, { cx: 2400, cy: -960, z: 0.72 }], [co, { cx: 2140, cy: -420, z: 1.5 }], [E('08') + 0.2, { cx: 2140, cy: -420, z: 1.65 }]]), sy: 900,
          vent: prog(t, r - 0.2, 0.3), chariot: 3040, cable: 3560, pend: -a * 0.62, petite: null, grand: 'ben', chute: ch,
        })
      }
    } }
  }
  return {
    ouverture(t, [sx, sy]) {
      const v = ease.io3(clamp((t - T.envoye - 0.1) / (T.vent - T.envoye - 0.1)))
      Q.update(t, {
        cam: chemin(t, CLES), sx: 540 + sx, sy: 880 + sy, rot: 0.5 * Math.sin(t * 0.9), vent: prog(t, T.vent - 0.6, 0.4) * 0.9 + 0.1,
        chariot: lerp(1800, 1130, v), cable: lerp(560, 1080, v), pend: 3 * Math.sin(Math.PI * v) + 3.4 * prog(t, T.vent - 0.5, 0.4) * Math.sin(t * 3.1),
        alarme: prog(t, T.al - 0.1, 0.15), elas: t > T.elas - 0.15 ? clamp((t - T.elas + 0.15) / 0.4) * 1.0001 : 0,
        geste: t > T.coince - 0.1 && t < T.elas - 0.15 ? [1.4, 2.0] : null,
      })
    },
    fiche: {
      qui: { ...JUDITH }, lignes: [['JUDITH', 208, -300, 96, '#172656'], ['41 ANS', 208, -200, 72, '#172656'], ['GRUTIÈRE', 208, -88, 66, '#5a4a3c'], ['', 208, -30, 40, '#5a4a3c']],
      mots: ['judith', 'quarante', 'grutiere', 'grutiere'], bande: '16 ANS · 0 INCIDENT', bandeMot: 'seize', motif: ['BLESSURES INVOLONTAIRES', 52], risque: 'RISQUE 3 ANS',
    },
    cartons: [
      [[[0, 'UN IMMEUBLE BRÛLE', 'stamp', 76], [T.douze - 0.05, '12e ÉTAGE', 'pill', 96], [T.deux - 0.05, 'DEUX ENFANTS', 'white', 92], [T.ech - 0.05, 'L’ÉCHELLE…', 'pill', 88], [T.huit - 0.06, 'STOP AU 8e', 'stamp', 100]], SEC.accueil.t1 - 0.05],
      [[[S('02') + 0.05, 'EN FACE', 'pill', 92], [T.envoye - 0.05, 'UNE BENNE', 'white', 104], [T.vent - 0.05, 'TROP DE VENT', 'stamp', 90], [T.al - 0.05, 'ALARME : BLOQUÉ', 'pill', 72], [T.coince - 0.05, 'ELLE LA COINCE', 'white', 82], [T.elas - 0.05, 'UN ÉLASTIQUE', 'stamp', 90]], SEC.ecran.t1 - 0.1],
    ],
    duel: {
      '04': [[null, '90 KM/H DE VENT', 'pill', 78], ['soixantedouze', 'LIMITE : 72', 'stamp', 96], ['cest', 'C’EST ÉCRIT', 'white', 92]],
      '05': [[null, 'ET LE FEU ?', 'pill', 92], ['derriere', 'DERRIÈRE LA PORTE', 'white', 72], ['six', '600 DEGRÉS', 'stamp', 96]],
      '06': [[null, 'UNE BENNE', 'pill', 88], ['beton', 'POUR DU BÉTON', 'white', 84], ['enfants', 'PAS DES ENFANTS', 'stamp', 76], ['trentecinq', '35 MÈTRES', 'pill', 92]],
      '07': [[null, 'LE GRAND : 9 ANS', 'pill', 78], ['petite', 'SA SŒUR D’ABORD', 'white', 76], ['attendu', 'LUI, IL ATTEND', 'stamp', 80]],
      '08': [[null, '2e TOUR', 'pill', 96], ['rafale', 'UNE RAFALE', 'stamp', 96], ['lechafaudage', 'L’ÉCHAFAUDAGE', 'white', 82], ['corentin', 'CORENTIN, 20 ANS', 'stamp', 74]],
      '09': [[null, 'CHANTIER À ÉVACUER', 'pill', 66], ['une', 'DEPUIS 1 HEURE', 'white', 82], ['chef', 'SON CHEF !', 'stamp', 100]],
      10: [[null, 'APPRENTI MENUISIER', 'pill', 66], ['perdu', 'IL A PERDU…', 'white', 86], ['bras', 'SON BRAS DROIT', 'stamp', 80]],
      11: [[null, 'LES POMPIERS', 'pill', 84], ['sans', 'SANS LA GRUE…', 'white', 82], ['morts', 'MORTS EN 3 MINUTES', 'stamp', 66]],
      12: [[null, 'L’ALARME PROTÉGEAIT', 'pill', 64], ['taire', 'ELLE L’A FAIT TAIRE', 'white', 68], ['requiers', 'LE PROCUREUR REQUIERT', 'stamp', 54]],
      13: [[null, '2 ENFANTS VIVANTS', 'pill', 70], ['elastique', 'UN ÉLASTIQUE', 'white', 90], ['larme', 'L’ARME DU CRIME ?', 'stamp', 72]],
    },
    IMPACTS: [
      [0.1, 14], [T.douze + 0.3, 10], [T.huit - 0.06, 20], [T.vent - 0.05, 12], [T.al - 0.05, 18], [T.elas + 0.05, 20], [Wd('03', 'jugee') - 0.05, 16],
      [Wd('04', 'soixantedouze') - 0.06, 16], [Wd('05', 'six') - 0.06, 18], [Wd('06', 'enfants') - 0.06, 16], [Wd('06', 'trentecinq') - 0.06, 12], [Wd('07', 'dedans') - 0.1, 12],
      [Wd('08', 'rafale') - 0.06, 14], [Wd('08', 'fauche'), 34], [Wd('09', 'chef') - 0.06, 18], [Wd('10', 'bras') - 0.06, 18], [Wd('11', 'morts') - 0.06, 18],
      [Wd('12', 'taire') - 0.06, 16], [Wd('12', 'requiers') - 0.06, 20], [Wd('13', 'elastique') - 0.05, 16],
    ],
    BROW: { '04': 'neutral', '05': 'determined', '06': 'worried', '07': 'worried', '08': 'worried', '09': 'determined', 10: 'sad', 11: 'determined', 12: 'determined', 13: 'surprised' },
    HAND: { '04': 'point', '05': 'open', '06': 'open', '07': 'open', '08': 'open', '09': 'point', 10: 'open', 11: 'point', 12: 'point', 13: 'open' },
    TABS: { quartier: scene, anemo, porte, vide, chef, atelier, rapport, alarme, scelle, peine: (p) => sentence(p, '18 MOIS', 150) },
    REEL: {
      '04': [[S('04') - 0.1, 'anemo']],
      '05': [[S('05') - 0.1, 'porte']],
      '06': [[S('06') - 0.1, 'vide']],
      '07': [[S('07') - 0.1, 'quartier', FF, [0, E('07') + 1], FF]],
      '08': [[S('08') - 0.1, 'quartier', FF, [0, E('08') + 1], FF]],
      '09': [[S('09') - 0.1, 'chef']],
      10: [[S('10') - 0.1, 'atelier']],
      11: [[S('11') - 0.1, 'rapport']],
      12: [[S('12') - 0.1, 'alarme'], [Wd('12', 'requiers') - 0.12, 'peine']],
      13: [[S('13') - 0.1, 'scelle', { cx: 540, cy: 900, z: 0.88 }, [Wd('13', 'elastique') - 0.35, E('13') + 1], FF]],
    },
    TABARGS: {
      quartier: (t, id) => [id === '07' ? 'tour' : 'rafale'],
      anemo: () => [{ t0: S('04') + 0.1, a: Wd('04', 'soixantedouze') }],
      porte: () => [{ t0: Wd('05', 'derriere') - 0.2, a: Wd('05', 'six') }],
      vide: () => [{ a: Wd('06', 'enfants') - 0.1, b: Wd('06', 'trentecinq') }],
      chef: () => [{ a: Wd('09', 'chef') }],
      atelier: () => [{ a: Wd('10', 'perdu') }],
      rapport: () => [{ a: S('11'), b: Wd('11', 'morts'), c: Wd('11', 'trois') }],
      alarme: () => [{ a: Wd('12', 'fait') }],
      scelle: () => [{ a: Wd('13', 'elastique') }],
      peine: () => [{ a: Wd('12', 'dixhuit') - 0.05 }],
    },
    LUEURS: [['05', S('05'), '#ff7a2a', 0.22], ['12', S('12'), '#ff3a4a', 0.16]],
    flashs: [Wd('08', 'fauche') - 0.02],
  }
})
