/**
 * ============================================================================
 *  L'ouverture : le « cold open » des premières secondes
 * ============================================================================
 *  Jusqu'ici, chaque affaire commençait par un plan large unique avec un lent
 *  travelling avant : cinq secondes sans une seule coupe. C'est le pire profil
 *  possible pour la rétention TikTok, et ça contredit notre propre constat
 *  (promo/strategie-10k.md, enseignement n° 2) : ce qui accroche, c'est un
 *  détail vu de près, pas un décor vu de loin.
 *
 *  Ce module découpe la même durée en quatre ou cinq plans courts :
 *   · on ouvre sur un gros plan du détail qui fait l'affaire ;
 *   · on coupe net au rythme des mots du narrateur ;
 *   · on ne révèle le décor entier qu'au troisième ou quatrième plan.
 *
 *  Chaque coupe porte deux effets qui font le « claquement » : un éclair blanc
 *  très court, et un coup de zoom qui retombe en 0,16 s.
 *
 *  Un plan : { t, cx, cy, zoom, rot?, push?, hand? }
 *   · t    : l'instant de la coupe, calé sur un mot (Wd('01', '…')) ;
 *   · cx, cy, zoom : le cadrage, dans les coordonnées du monde (1080 × 1920) ;
 *   · rot  : une inclinaison, en degrés, pour les plans nerveux du début ;
 *   · push : la dérive du zoom pendant le plan (0 = plan fixe) ;
 *   · hand : l'amplitude de la caméra portée.
 */

export function montage(plans) {
  const P = [...plans].sort((a, b) => a.t - b.t)
  if (!P.length) throw new Error('montage() : il faut au moins un plan')
  return {
    // L'instant du dernier plan : au-delà, la scène reprend sa mise en scène normale.
    fin: P.at(-1).t,
    plans: P,
    /** Le plan actif à l'instant t. */
    plan(t) {
      let i = 0
      while (i + 1 < P.length && t >= P[i + 1].t) i++
      return { rot: 0, push: 0.02, hand: 3, ...P[i], i }
    },
    /**
     * Le coup de zoom qui suit une coupe : il retombe en `duree`.
     * C'est lui qui fait sentir la coupe même sans l'éclair.
     */
    punch(t, amp = 0.07, duree = 0.16) {
      const p = this.plan(t)
      const u = (t - p.t) / duree
      return u >= 0 && u < 1 ? amp * (1 - u) ** 2 : 0
    },
    /** L'éclair blanc d'une coupe franche (0 sur le tout premier plan). */
    eclair(t, duree = 0.08) {
      let f = 0
      for (const p of P) if (p.t > 0 && t >= p.t && t < p.t + duree) f = Math.max(f, 0.85 * (1 - (t - p.t) / duree) ** 2)
      return f
    },
    /** Les secousses à ajouter à IMPACTS : une par coupe. */
    impacts(amp = 11) {
      return P.filter((p) => p.t > 0).map((p) => [p.t, amp])
    },
  }
}
