# Affaire Classée ? — règles de la chaîne

Chaîne TikTok **@affaireclassee0** : des procès fictifs en motion design 2D (SVG).
Objectif : **10 000 abonnés**. Bio : « Une affaire. Deux avocats. Ton verdict en commentaire ⚖️ ».

## À faire avant d'écrire une nouvelle affaire

1. **Relire `promo/strategie-10k.md`**, section 4 : douze sujets y sont déjà écrits et validés.
   **Piocher dedans avant d'inventer.** Si on invente, le sujet doit passer les trois tests ci-dessous.
2. **Vérifier les prénoms** : `grep -ho "s'appelle [A-ZÉÈÀÇ][a-zéèêëàâîïôûüç]*" promo/*/script.json`.
   **Jamais réutiliser un prénom** déjà employé dans une vidéo.

## Les trois tests d'un sujet

| Test | Règle |
|---|---|
| **Une femme** | Les cinq meilleures vidéos ont une **femme qui protège quelqu'un de fragile**. |
| **Un besoin vital concret** | Manger, se soigner, dormir au chaud, un enfant en danger. **Pas une faute abstraite** (paperasse, faux rapport, règlement enfreint) : ça plafonne à 10 K vues. |
| **Une phrase** | L'affaire doit tenir en une phrase qu'on comprend sans contexte. Si ça demande deux phrases pour expliquer, c'est trop compliqué. |

Et **viser un vote à 60/40, pas 95/5** : garder l'héroïne sympathique, mais donner au
procureur un argument qui fait réellement douter. Le débat fait les commentaires,
les commentaires font la portée.

## Interdits

- **Euthanasie et fin de vie** : jamais, sous aucune forme.
- **`#histoirevraie`** dans les légendes : les affaires sont fictives.
- **Emoji et glyphes spéciaux dans les `<text>` SVG** : pas de police emoji dans le rendu.
  « Œ » et « € » passent en Figtree.

## Écriture et mise en scène

- Les avocats doivent **sonner naturels** ; éviter de reprendre les mêmes tournures d'une vidéo à l'autre.
- **Varier les carnations**, éviter les stéréotypes, et garder les deux avocats
  visuellement distincts (un barbu peau foncée en costume bleu, un blond en costume noir).
- Un **épisode « verdict »** seulement pour les vidéos qui ont marché.

## Publication

- **Une vidéo par jour, à 12 h 30.**
- **Jamais deux publications à moins de 6 h d'intervalle.**

## Ton attendu de l'assistant

**Être objectif et critique** sur ce que propose l'utilisateur. Dire quand une idée
casse une règle ci-dessus, avec la raison, avant de la construire.

## Fabrication d'un épisode

Un dossier par affaire : `promo/<nom>/` (script-brouillon.md, script.json, voix.py,
timeline.json, levres.json, cues.js, main.js, audio.mjs, personnage.js, style.css,
index.html, media/). `personnage.js` est **recopié depuis l'épisode précédent** —
il n'y a pas de gabarit partagé, les changements se propagent par copie.

Chaîne : voix ElevenLabs → wav dans `media/lignes/` → `python3 voix.py` → `timeline.json`
→ `python3 ../demo-v2/levres.py <nom>` → `levres.json`. Puis enregistrer l'épisode dans
`promo/render.mjs` et lancer le rendu.

## L'ouverture : les cinq premières secondes

Toute nouvelle affaire ouvre sur un **montage de quatre ou cinq plans courts**, pas sur
un plan large unique avec un lent travelling : c'est le pire profil de rétention, et ça
contredit notre propre constat (`promo/strategie-10k.md`, enseignement n° 2) — ce qui
accroche, c'est **un détail vu de près**, pas un décor vu de loin.

Le module `promo/ouverture.js` fait ce travail. `montage([…])` prend des plans
`{ t, cx, cy, zoom, rot?, push?, hand? }` et rend `plan(t)`, `punch(t)`, `eclair(t)`
et `impacts()`. La règle :

1. **Plan 1** : gros plan sur l'objet de l'affaire (la plaque « 42 », le guichet, le
   cageot). Zoom 2,5 à 3,5, une inclinaison de 2 ou 3 degrés.
2. **Plan 2 et 3** : le signe du drame (les arcs de pleurs), puis **le visage de l'héroïne**.
3. **Plan 4** : la révélation du décor entier, à plat, sans inclinaison.
4. Les coupes sont calées sur les **mots du narrateur** (`Wd('01', '…') - 0.05`).
5. Chaque coupe porte un éclair blanc, un coup de zoom et une secousse :
   `...OUV.impacts(12)` dans `IMPACTS`, et `OUV.eclair(t)` dans le bloc Transitions.
6. Les cartons de la scène 1 deviennent **trois titres HTML successifs** qui suivent les
   coupes (« 2 JOURS » → « UN BÉBÉ PLEURE » → « DERRIÈRE LE MUR DU VOISIN »), pas une
   seule pastille tenue cinq secondes.

Référence à recopier : `promo/voisine/main.js`, constante `OUV`.

## Le format « À quel moment ça devient coupable ? »

Deuxième pilier de la chaîne, à côté du procès. **42 s, un seul narrateur, cinq paliers.**
Référence : `promo/niveaux/`.

Le procès pose sa question une fois, vers la dixième seconde, et ne la rebouge plus :
passé ce point le spectateur peut déjà voter, donc il peut déjà partir. Ici **la
question se repose toutes les cinq secondes** et il ne peut pas y répondre sans aller
jusqu'au bout.

Les règles d'écriture :

1. **Seconde personne** : « Tu es cantinière. » Aucun prénom à inventer, donc aucun
   risque de doublon, et le spectateur est déjà dans le rôle.
2. **Chaque palier franchit une ligne de plus**, pas « la même chose en plus gros » :
   c'est à toi → ce n'est plus à toi → c'est un système → tu mens par écrit → un chiffre.
3. **Le palier qui doit couper l'audience en deux est le 4**, celui où l'héroïne cesse
   d'être généreuse pour devenir menteuse. Si le 4 ne divise pas, durcir le 5.
4. **Un accessoire par palier, et il apparaît dès la coupe** — jamais au mot qui le
   nomme, sinon on coupe sur un gros plan vide. Et **il disparaît au palier suivant** :
   quatre accessoires empilés ne se lisent plus.
5. **Une jauge à cinq crans**, vert vers rouge, fixée à l'écran : c'est le seul élément
   qui dit « ça devient plus dur » sans une ligne de dialogue.
6. **`voix.py` se règle autrement** : le narrateur porte toute la vidéo, donc
   `TEMPO_NARRATEUR` descend à 1.12 (au lieu de 1.26) et `MAX_PAUSE` monte à 0.34.
   Le silence après chaque palier est le moment où le spectateur décide.
7. **La sortie est un chiffre** : « Réponds avec le numéro. » Ça ne coûte rien à écrire
   et ça range le spectateur dans un camp, donc les camps se répondent.
