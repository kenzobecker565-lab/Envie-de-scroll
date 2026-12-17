# La maîtresse

Affaire fictive. Pascale, 43 ans, institutrice depuis 19 ans, a pris 740 € dans la
caisse de la classe pour habiller quatre enfants pendant l'hiver. Le voyage scolaire
de fin d'année a été annulé : 28 enfants ne sont pas partis.

## Ce qui change par rapport aux affaires précédentes

**1. L'accusée parle.** Cinq répliques (09, 11, 13, 15), face au procureur, dans un
box gris froid qui n'est ni le bleu de l'accusation ni l'ocre de la défense. Les deux
avocats restent : la défense plaide, l'accusée répond. L'interrogatoire tient en 18 s
(répliques 08 à 15), c'est le passage le plus serré de la série.

**2. Un vocabulaire de plans.** Voir `promo/plans.js`. Jusqu'aux « invendus » et à
« la laverie », les dix répliques du procès partageaient un seul cadrage — personnage
à x 540 / y 1170 / échelle 1,4, accessoire à x 540 / y ~600 — soit 55 % de la vidéo
en un plan unique. Chaque réplique porte désormais un champ `plan` dans `script.json`,
et `verifiePlans()` lève une erreur au chargement si deux répliques voisines partagent
un cadrage ou s'il y a moins de quatre plans distincts. Ici : 14 répliques, 6 plans.

| Plan    | Emploi                                          | Répliques      |
|---------|-------------------------------------------------|----------------|
| `piece` | l'accessoire remplit le cadre, l'acteur dessous  | 04, 16         |
| `coteD` | personnage à droite, accessoire à gauche         | 05, 17         |
| `face`  | le plan historique                               | 06, 14         |
| `serre` | très gros plan, pas d'accessoire                 | 07, 15         |
| `coteG` | personnage à gauche                              | 08, 10, 12     |
| `box`   | l'accusée, plus bas, légèrement de biais         | 09, 11, 13     |

**3. Plus de « verdict demain ».** 31 vidéos ont promis un verdict ; deux seulement
l'ont eu. Le bandeau et l'appel final disent maintenant ce qui est vrai :
« une nouvelle affaire chaque jour à midi trente ».

**4. La scène 2 n'est plus une caméra de surveillance** (invraisemblable dans une
classe de CE1) mais une pièce à conviction : la boîte de la caisse, et le compteur
qui monte à 740 €.

## Voix (ElevenLabs, eleven_v4, sans balises audio)

| Rôle      | Voix                            | ID                     |
|-----------|---------------------------------|------------------------|
| Narrateur | Nicolas - Narrator              | `aQROLel5sQbj1vuIVi6B`  |
| Procureur | Dorian - Parisian               | `R2zfCl7xyI0UyX6zoGu4`  |
| Défense   | Imrane                          | `Jz6CeJpSltCE3dOtpcCo`  |
| Accusée   | Corinne - Grounded and Candid   | `b9MUGtGAP6nQ8OvTjnzf`  |

Paul K (procureur) et Ilan (défense) sont retirés : Paul K était étiqueté « Deep
French Narrator » et enchaînait sur Nicolas, ce qui faisait entendre deux narrateurs
d'affilée. Un essai avec balises audio (`[softly]`, `[sighs]`, `[short pause]`) a été
écarté : les balises rallongent les répliques jusqu'à +42 % et ressortent dans le
tableau `words` renvoyé par l'API, donc dans les sous-titres.

`voix.py` ne presse pas l'accusée : tempo 1,05 contre 1,22 pour les avocats et 1,15
pour le narrateur, et ses pauses de moins de 0,45 s sont conservées (0,2 s ailleurs).

## Prénoms

Pascale et Gabin — aucun des deux n'a servi sur la chaîne.

## Durée

69,8 s (la laverie : 65,4 s). La réplique 18 porte à elle seule l'appel au vote et
l'abonnement, là où la laverie les séparait en deux répliques.
