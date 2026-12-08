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

## Le squelette d'une affaire : 18 répliques, quatre voix

**C'est le seul format de la chaîne.** Quatre voix — narrateur, procureur, avocate,
accusée — et cinq scènes : `emeute` → `video` → `fiche` → `tribunal` → `vote`.
Références : `promo/voisine/`, `promo/maitresse/`, `promo/surveillant/`.

| Répliques | Ce qu'elles font |
|---|---|
| 01–02 | le narrateur pose le geste, daté et chiffré |
| 03 | « Elle s'appelle Murielle. Cinquante-deux ans. Aide à domicile. Aujourd'hui, elle est jugée. » |
| 04–07 | deux passes procureur / avocate : la charge, puis l'image qui la retourne |
| 08–09 | « en connaissance de cause » → « Oui. » |
| 10–11 | « vous saviez que… » → « Je le savais. » |
| 12–13 | « Alors pourquoi ne pas avoir… ? » → la démarche officielle qui a échoué, avec son délai |
| 14–15 | « Et les autres ? Qui a décidé ? » → « Moi. » |
| 16–17 | la peine chiffrée, puis le chiffre d'après qui renverse |
| 18 | « Tu es le juré. Coupable… ou non coupable ? » |

**Les temps sont fixes, les mots ne le sont pas.** Dans les trois épisodes de référence,
les répliques 08 à 15 sont presque mot pour mot identiques (« Oui. » / « Je le savais. » /
« Moi. »). À une vidéo par jour, ceux qui suivent la chaîne le sentent. Garder la
mécanique exacte, réécrire la formulation à chaque affaire.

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

## Essayé, puis abandonné — ne pas y revenir

Ces dossiers restent dans le dépôt, mais la chaîne ne les reprend pas. Ne pas les
reproposer : ce sont des décisions prises, pas des pistes ouvertes.

- **Le style 3D en blocs** (`promo/cantiniere-3d/`, `promo/compteur/`, `promo/gymnase/`).
  On reste en motion design 2D SVG.
- **Le format à cinq paliers « À quel moment ça devient coupable ? »** (`promo/niveaux/`).
- **Le compteur d'euros à l'écran** qui monte pendant le récit (`promo/compteur/`).
- **La narration « Dans cette ville » avec le narrateur en juré n° 7** (`promo/gymnase/`).

La seule chose retenue de ces essais est **l'ouverture en montage**, décrite ci-dessus,
et elle existe déjà en 2D dans `promo/voisine/`.
