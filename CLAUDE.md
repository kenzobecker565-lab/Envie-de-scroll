# Affaire Classée ? — règles de la chaîne

Chaîne TikTok **@affaireclassee0** : des affaires fictives en **motion design 3D en blocs**,
fabriquées en code (Three.js). Objectif : **10 000 abonnés**.

## Le format actuel : « le vice de procédure »

Une affaire spectaculaire, un coupable évident, et **une faille juridique réelle** qui
le fait ressortir libre. Le spectateur sait qu'il est coupable ; la loi le libère.
C'est ce désaccord qui fait les commentaires.

Trois temps :

1. **Le crime, joué en entier**, pendant que le narrateur raconte les faits. C'est la
   partie spectaculaire, et c'est elle qui retient : on voit l'action, on ne l'explique pas.
2. **Le carton qui claque** : « Il risquait X ans. Il est ressorti libre. »
3. **Comment l'avocat s'y est pris** : la faille, énoncée précisément, et la
   démonstration qui fait tomber les preuves.

La sortie est une question qui divise : **« Justice, ou scandale ? »**

Les règles d'écriture :

- **La faille doit être réelle et vérifiable.** Caméras non déclarées, perquisition
  avant l'heure légale, aveu sans notification des droits, preuve recueillie sans
  autorisation d'un juge, délai de procédure dépassé. Jamais un tour de passe-passe inventé :
  c'est ce qui fait dire « attends, c'est possible, ça ? », et c'est tout l'intérêt.
- **Le crime, lui, peut être démesuré.** Les affaires sont fictives, donc le casse
  peut être énorme. Le spectaculaire est dans le crime, la crédibilité dans la faille.
- **Une phrase.** L'affaire doit tenir en une phrase comprise sans contexte.
- **Viser un vote à 60/40.** Donner un vrai argument à chaque camp : celui qui crie
  au scandale et celui qui rappelle que la règle protège tout le monde.

## Interdits

- **Euthanasie et fin de vie** : jamais, sous aucune forme.
- **`#histoirevraie`** dans les légendes : les affaires sont fictives. La mention
  « affaire fictive » va en fin de légende.
- **Emoji et glyphes spéciaux dans les textes dessinés** (SVG `<text>` comme canvas 3D) :
  pas de police emoji dans le rendu. « Œ » et « € » passent en Figtree.
- **Jamais réutiliser un prénom** déjà employé :
  `grep -ho "s'appelle [A-ZÉÈÀÇ][a-zéèêëàâîïôûüç]*" promo/*/script.json`.

## Le rendu : 3D en blocs

**C'est le style officiel de la chaîne.** Référence technique à recopier :
`promo/gymnase/` (et `promo/cantiniere-3d/`, dont il descend).

Ce que le moteur fait déjà, dans `main.js` : `makeBlocky` (personnages en blocs
arrondis, visages dessinés sur canvas), bloom, profondeur de champ, ciels dégradés
(nuit, aube, jour, noir), sous-titres mot à mot au contour épais, pastilles et titres
HTML, mouvements de caméra avec tremblement à la main.

Les cinq réglages qui rapprochent le rendu des chaînes qui marchent :

1. **Des têtes plus grosses et plus arrondies** que la proportion actuelle.
2. **Des cadres pleins.** Billets en vol, lingots en rangées, liasses, bureaux,
   mobilier urbain. Un cadre vide est un cadre raté — c'est le vrai travail de chaque affaire.
3. **Des foules.** Au-delà de dix personnages, mutualiser les géométries.
4. **Des yeux plus grands**, ovales, avec un reflet, et des sourcils épais.
5. **Un gros chiffre à l'écran**, vert fluo à contour noir, quand l'affaire en a un
   (le montant du casse, la peine encourue). Le code existe dans `promo/compteur/`.

**Les objectifs.** 42 mm vertical sur 1080 × 1920 : hauteur visible = 0,767 × distance.
62 mm : hauteur visible = 1,20 × distance, largeur = 0,676 × distance. Un personnage
fait 2,6 unités, sa **tête fait à peu près 1 unité** — ne pas la sous-estimer en
calculant un gros plan. Visage serré : distance 1,8 à 2,0. Personnage en pied : 2,8 à 3,2.

## L'ouverture : les cinq premières secondes

Toute affaire ouvre sur un **montage de quatre ou cinq plans courts**, jamais sur un
plan large unique avec un lent travelling : c'est le pire profil de rétention, et ça
contredit notre propre constat (`promo/strategie-10k.md`, enseignement n° 2) — ce qui
accroche, c'est **un détail vu de près**, pas un décor vu de loin.

1. **Plan 1** : gros plan sur l'objet de l'affaire.
2. **Plans 2 et 3** : le signe du drame, puis un visage.
3. **Plan 4** : la révélation du décor entier, à plat, sans inclinaison.
4. Les coupes sont calées sur les **mots du narrateur**.
5. Chaque coupe porte un éclair blanc, un coup de zoom et une secousse.
6. Les cartons deviennent **trois titres successifs** qui suivent les coupes, pas une
   seule pastille tenue cinq secondes.

En 2D, le module `promo/ouverture.js` fait ce travail (`montage([…])`), référence
`promo/voisine/main.js`. En 3D, c'est la table de plans de `cues.js`, référence
`promo/gymnase/cues.js`.

## Publication

- **Une vidéo par jour, à 12 h 30.**
- **Jamais deux publications à moins de 6 h d'intervalle.**
- **Légende** : mots-clés en 1re ligne, la question en clair, « affaire fictive » à la fin.

## Ton attendu de l'assistant

**Être objectif et critique** sur ce que propose l'utilisateur. Dire quand une idée
casse une règle ci-dessus, avec la raison, avant de la construire.

## Fabrication d'un épisode

Un dossier par affaire : `promo/<nom>/` (script.json, voix.py, timeline.json, cues.js,
main.js, audio.mjs, style.css, index.html, media/). Les fichiers sont **recopiés depuis
l'épisode précédent** — il n'y a pas de gabarit partagé, les changements se propagent par copie.

Chaîne : voix ElevenLabs → mp3 → `ffmpeg -nostdin -ac 1 -ar 44100` → wav dans
`media/lignes/` → `python3 voix.py` → `timeline.json` + `voice/<id>.wav`. Puis enregistrer
l'épisode dans `promo/render.mjs` et lancer le rendu :

    cd promo && CHROMIUM=/opt/pw-browsers/chromium node render.mjs --ad=<nom> --workers=3
    node proces/marque.mjs --video=<nom>

**Vérifier les cadrages avec `--stills=t1,t2,…` (six au maximum) avant le rendu complet** :
une passe complète coûte sept minutes, une planche d'images en coûte deux.

`cues.js` doit exporter `signature`, sinon `proces/marque.mjs` échoue.
`main.js` doit commencer par `import * as THREE from 'three'`.

## L'ancien format : le procès en 2D (archive)

Cinquante épisodes en motion design 2D SVG, 18 répliques, quatre voix — narrateur,
procureur, avocate, accusée — et cinq scènes : `emeute` → `video` → `fiche` → `tribunal`
→ `vote`. Références : `promo/voisine/`, `promo/maitresse/`, `promo/surveillant/`.
Chaîne spécifique : `python3 ../demo-v2/levres.py <nom>` → `levres.json`, et
`personnage.js` pour les silhouettes.

**On n'écrit plus de nouvelles affaires dans ce format**, mais il reste disponible pour
un épisode « verdict » qui prolongerait une vidéo 2D qui a marché.

Son squelette, pour mémoire : 01–02 le geste daté et chiffré · 03 « Elle s'appelle X,
tant d'années, tel métier, aujourd'hui elle est jugée » · 04–07 deux passes procureur /
avocate · 08–15 l'interrogatoire serré (« en connaissance de cause » → « Oui. » →
« vous saviez » → « Je le savais. » → « Alors pourquoi ne pas avoir… ? » → la démarche
officielle qui a échoué → « Qui a décidé ? » → « Moi. ») · 16–17 la peine puis le chiffre
qui renverse · 18 « Tu es le juré. Coupable… ou non coupable ? »

## Essayé, puis abandonné — ne pas y revenir

Ces dossiers restent dans le dépôt, mais la chaîne ne les reprend pas. Ne pas les
reproposer : ce sont des décisions prises, pas des pistes ouvertes.

- **Le format à cinq paliers « À quel moment ça devient coupable ? »** (`promo/niveaux/`).
- **Le compteur d'euros qui monte** pendant le récit (`promo/compteur/`). Un gros chiffre
  posé à l'écran reste bienvenu ; c'est le compteur animé qui est écarté.
- **La narration « Dans cette ville » avec le narrateur en juré n° 7** (`promo/gymnase/`).
  Le dossier sert de référence **technique** pour le rendu 3D, pas d'exemple d'écriture.

## Questions ouvertes

- **Les avocats ont-ils des noms récurrents ?** Les deux silhouettes (barbu peau foncée
  en costume bleu, blond en costume noir) sont constantes depuis le début mais anonymes.
  Les nommer ferait d'eux des personnages qu'on suit. Non tranché.
- **Reste-t-il un narrateur dans le troisième temps**, ou les avocats portent-ils seuls
  la démonstration ? Non tranché.
