# Affaire Classée ? — règles de la chaîne

Chaîne TikTok **@affaireclassee0** : des procès fictifs en **motion design 2D vectoriel
(SVG)**, fabriqués en code. Objectif : **10 000 abonnés**.

## Le format : l'accusé qu'on défend

Quelqu'un de bien a enfreint une règle **pour protéger une personne fragile**. Il est
jugé pour ça. Le spectateur est **du côté de l'accusé, contre la loi** — et c'est en
cherchant à le défendre qu'il commente.

Références, dans l'ordre de ce qu'elles ont fait :

| Dossier | Affaire | Vues |
|---|---|---|
| `promo/cantiniere/` | nourrir des enfants dont les parents ne paient plus | **399 K** |
| `promo/preparatrice/` | donner l'insuline d'une petite fille | **133 K** |
| `promo/auxiliaire/` | emmener un homme de 90 ans voir la mer | 32 K |
| `promo/nageur/` | ouvrir la piscine aux gamins qui ne peuvent pas payer | 10 K |
| `promo/angela/` | un videur qui plaque l'homme au GHB | 9 K |

**Les deux dernières sont des échecs, pas des modèles.** L'écart se lit dans
`promo/strategie-10k.md` (enseignement n° 1) : ce qui marche, c'est **une femme qui
protège quelqu'un de fragile sur un besoin vital** — manger, se soigner, dormir au
chaud, un dernier rêve. Le nageur (un homme, « apprendre à nager ») et le videur
(un homme, une scène violente, et la victime du geste est l'agresseur) sortent de
cette règle et sont tombés à 10 K. Recopier la cantinière et la préparatrice, pas
celles-là.

### Les règles d'écriture

- **Un besoin vital, concret, immédiat.** Manger, se soigner, avoir chaud. Quand la
  faute est abstraite (changer une date, faire un faux rapport), on tombe à 10 K.
- **Le « truc » secret dans les huit premières secondes.** La cantinière, ce n'est pas
  « elle a nourri neuf enfants » : c'est « *sur le registre, elle cochait absent* ».
  Un registre, une étiquette, un mot de code, un faux carton. C'est ce détail qui rend
  l'histoire crédible et donne envie de la raconter.
- **Une phrase.** L'affaire doit tenir en une phrase comprise sans contexte.
- **Viser un vote à 60/40, pas à 95/5.** Voir « Le procureur doit gagner une manche »
  plus bas : c'est le point sur lequel les cinq épisodes de référence sont les plus
  faibles, et c'est le débat qui fait les commentaires.
- **L'accusé a un prénom jamais utilisé**, un âge, un métier et une ancienneté.

## Le squelette : quinze répliques

Trois voix : **narrateur**, **procureur**, **avocat de la défense**. **L'accusée ne
parle pas** : une réplique isolée au milieu d'un duel ne porte rien, et on l'a écartée.

| | Réplique |
|---|---|
| **01** | Le geste, daté et chiffré, en une phrase. « Pendant deux ans, une cantinière a nourri des enfants dont les parents ne payaient plus la cantine. » |
| **02** | **La preuve** : la caméra de surveillance, le registre, la photo. « Sur le registre, elle cochait "absent". Mais tous les midis, ils étaient là. » |
| **03** | **La fiche** : « Elle s'appelle X. N ans. Tel métier depuis N ans. Jamais un incident. Aujourd'hui, elle est jugée pour Y — **et elle risque Z ans.** » |
| **04–11** | **Huit répliques en miroir**, quatre pour le procureur, quatre pour la défense. La défense **reprend les derniers mots du procureur sous forme de question** — « Chez lui ? », « Dans son dos ? », « Falsifié ? » — mais **trois fois au maximum** (voir plus bas). |
| **12** | Le procureur **requiert** la peine et pose la formule froide : « Le cœur ne remplace pas la loi. » |
| **13** | La défense **fait entrer en collision deux chiffres** : « Dix ans… pour quarante-trois enfants qui savent nager. » |
| **14** | « Tu es le juré. Coupable… ou non coupable ? Écris ton verdict en commentaire. » |
| **15** | Fondu dans l'appel à l'abonnement. |

### Ce qu'il faut corriger par rapport aux cinq références

Les points ci-dessous ne décrivent pas ce que font les cinq épisodes : ce sont les
changements à appliquer à partir de maintenant.

1. **La question en écho est devenue un tic.** Elle apparaît jusqu'à six fois sur huit
   répliques. **Trois fois au maximum.** Les autres répliques de la défense contrent
   autrement : par un fait, par un chiffre, par une citation.
2. **Le procureur doit gagner une manche.** Aujourd'hui il n'a que du droit abstrait
   (« La loi ne connaît pas les canicules ») pendant que la défense a tout le concret
   et tout l'humain. Le vote n'est pas à 60/40, il est à 95/5. Il lui faut **un argument
   concret avec un innocent nommé qui a payé le geste** : la mère qui, elle, payait plein
   tarif et s'est endettée ; l'enfant qui a perdu sa place. Sans ça, il n'y a pas de débat,
   donc pas de commentaires.
3. **Des arguments, pas des postures.** Chaque réplique du duel porte un fait
   vérifiable : un nombre d'appels et ses relevés, une date, une somme, un nom. « C'est
   un drame, mais ce n'est pas à elle de décider » ne contre rien. « Le 115, la mère
   l'a appelé quarante et une fois ; trente-neuf fois "pas de place" » contre.
4. **Ne pas répéter la forme de la maxime.** « La loi ne connaît pas les canicules »,
   « Le cœur ne remplace pas la loi », « La colère, même juste, ne donne aucun droit » :
   trois fois la même tournure. Varier, ou couper court.
5. **La peine est annoncée à la fiche (03), pas à la 12.** Aujourd'hui on apprend à la
   56ᵉ seconde ce qu'elle risque : l'enjeu arrive après le départ de la moitié des
   spectateurs. À la 03 la peine est **encourue**, à la 12 le procureur la **requiert** :
   ce sont deux moments différents, on garde les deux.

## Le rythme

Mesures sur les cinq références (`timeline.json`) : total 69 à 83 s, répliques 01–03
de 6 à 8 s chacune, répliques 04–13 plates entre 3,4 et 6,7 s, puis 2,5 s + 3,3 s de
conclusion.

Deux défauts, et leur correction :

- **La mise en place prend 18 à 21 s**, soit le quart de la vidéo avant que le procès
  commence. **Viser 14 s pour 01–03.** La réplique 02 (la caméra) est la plus facile à
  raccourcir : elle redit ce que l'image montre déjà.
- **Le duel n'accélère pas.** Les dix répliques du procès font toutes 4 à 5 s, sans
  tendance. Elles doivent **se resserrer** : 04–07 autour de 5 s, 08–11 autour de 4 s,
  **12 et 13 sous 3,5 s**. Un duel qui accélère tient ; un duel métronome décroche.
- **La fin coûte 5,8 s de pur appel à l'action** (2,5 + 3,3) à l'endroit exact où la
  rétention meurt. Fondre 14 et 15 en une seule sortie d'environ 3,5 s.

Réglages de `voix.py` pour ce tempo : `TAIL = 3.2`, `MAX_PAUSE = 0.18`, `TEMPO = 1.18`,
`TEMPO_NARRATEUR = 1.2`.

## L'ouverture : les huit premières secondes

**Un seul tableau illustré, tenu, avec un lent zoom** — la piscine, le bar, le comptoir
de la pharmacie. C'est ce que font les deux épisodes à 399 K et 133 K. Ne pas ouvrir sur
un montage de plans courts : cette règle a été essayée et elle n'est pas celle des
vidéos qui marchent.

Ce qui tient le plan, ce n'est pas la coupe, c'est **le carton du haut qui change toutes
les deux secondes** et qui raconte une histoire à lui seul :

    PENDANT 2 ÉTÉS  →  GRATUIT  →  TOUS LES SOIRS
    UN SEUL MOT  →  « ANGELA »  →  30 SECONDES PLUS TARD  →  PLAQUÉ AU SOL

Puis **la preuve** (cadre `REC · CAM 01 · ENTRÉE` avec horodatage et lignes de balayage,
ou un polaroid, ou le registre), puis **la fiche** `FICHE · PRÉVENUE` : carte blanche,
photo, PRÉNOM, ÂGE, métier, « 0 INCIDENT », tampon rouge « JUGÉE pour … ».

## Le rendu : 2D vectoriel

**C'est le style officiel de la chaîne.** Référence visuelle à recopier :
**`promo/incendie/`** (décors lumineux et animés, personnages en caricature simple).
Pour l'animation, partir de **`promo/feux/`** : boulevard en vraie perspective
(`ville.js`), caméra continue d'un tableau à l'autre, filé horizontal entre les deux avocats.
`promo/cantiniere/` et `promo/preparatrice/` (les deux succès) restent la référence
pour l'écriture et le récit.

Ce qui est en place et qu'on garde :

- Bandeau **« AFFAIRE CLASSÉE ? »** en haut, sur toute la durée.
- **Sous-titres mot à mot**, gros, blancs à contour épais, **surlignage jaune sur le mot
  clé** de la phrase.
- **Les personnages récurrents, choisis par l'utilisateur**, en **costume trois pièces**
  et jamais en robe d'audience. Ils sont dans `promo/incendie/personnage.js`, option `qui` :
  - `applique`, **le procureur** : lunettes rondes, costume gris, cravate rouge ;
    fond bleu avec fenêtres ;
  - `nounours`, **l'avocat de la défense** : barbe et boucles brunes, costume bleu,
    cravate or ; fond bordeaux avec bokeh ;
  - `souriant`, **le second avocat** : roux, costume vert, cravate orange. Pour varier
    d'une affaire à l'autre, jamais dans le même épisode que le nounours sans raison.
  **Leurs voix, choisies par l'utilisateur en décembre 2026** (l'abonnement ElevenLabs est arrêté) :
  - narrateur : Nicolas `aQROLel5sQbj1vuIVi6B`, **par vidIQ** (`vidiq_voiceover_generate`,
    `scriptLines`, 14 crédits pour les quatre répliques, soit dix épisodes par mois sur les 150
    crédits gratuits). Demander le prix avec `quoteOnly` avant de lancer ;
  - `applique` et `nounours` : Qwen3-TTS, gratuit, lancé sur place par
    `promo/voix-libres/voix_libres.py <episode>`. Leurs voix sont figées par les deux extraits
    de `promo/voix-libres/refs/` : **ne jamais les remplacer**.
  Les voix de « La vétérinaire » (Honoré monté, Bass baissé) n'ont pas plu : ne pas y revenir.
  Pastille sous le menton : `LE PROCUREUR` / `L'AVOCAT DE LA DÉFENSE`.
- **Un encart graphique au-dessus de la tête, à chaque réplique, sans exception.**
  Chiffre géant, calendrier, balance, polaroid, enveloppes, panneau SORTIE, horloge,
  thermomètre, barreaux avec la peine en rouge, billets, fiole. C'est ce seul élément
  qui rend regardable une minute de têtes parlantes — **une réplique sans encart est une
  réplique ratée.**
- Sortie sur les barreaux : `TU ES LE JURÉ`, `COUPABLE` (rouge) / `NON COUPABLE` (bleu),
  tampon `AFFAIRE CLASSÉE ?`, `@affaireclassee0`, `ABONNE-TOI`, et le rappel du verdict.
- Visages : têtes rondes ou géométriques, petits yeux noirs avec un reflet, sourcils
  épais, joues roses, dessin simple. **Attitude douce et gentille, même chez le
  procureur** : pas de sourcils froncés ni de regard dur. Les sourcils passent devant
  les cheveux et la frange laisse le front dégagé, sinon l'inquiétude se lit comme de
  la colère.
- **Refusés par l'utilisateur, ne pas y revenir** : les avocats « film noir » ou
  gangster, les visages réalistes et anguleux, les coupes de cheveux en casque.

## Interdits

- **Euthanasie et fin de vie** : jamais, sous aucune forme.
- **`#histoirevraie`** dans les légendes : les affaires sont fictives. La mention
  « affaire fictive, inspirée de situations réelles » va en fin de légende.
- **Emoji et glyphes spéciaux dans les textes dessinés** (SVG `<text>` comme canvas) :
  pas de police emoji dans le rendu. « Œ » et « € » passent en Figtree. Le badge
  « verdict demain » se dessine **sans l'emoji balance** — en vectoriel, ou pas du tout.
- **Jamais réutiliser un prénom** déjà employé :
  `grep -ho "s'appelle [A-ZÉÈÀÇ][a-zéèêëàâîïôûüç]*" promo/*/script.json`

## Publication

- **Une vidéo par jour, à 12 h 30.** Les succès sont sortis entre 12 h et 13 h 20.
- **Le verdict le lendemain à 20 h** pour toute affaire qui dépasse 20 K vues en 48 h.
  Il ouvre sur « *73 % d'entre vous ont voté…* », montre deux ou trois vrais commentaires
  avec leurs j'aime, puis un rebondissement, et se termine sur le hook de l'affaire
  suivante. C'est le meilleur format de la chaîne pour l'engagement (12 % de j'aime).
- **Jamais deux publications à moins de 6 h d'intervalle.**
- **Légende** : gabarit et chiffres dans `promo/legendes.md`. En résumé —
  **300 caractères en tout**, mention et hashtags compris ; 1re ligne d'au plus
  70 caractères contenant « procès » et le métier, écrite comme un second hook et
  jamais comme une liste de mots-clés ; une seule ligne de corps, celle qui porte
  le chiffre du procureur ; **trois hashtags** (`#proces #justice #storytime`),
  pas sept ; un emoji ; les deux questions (« Coupable ou non coupable ? Et tu lui
  mets quoi : relaxe, amende, sursis ? ») ; mention « affaire fictive » à la fin.
  Commentaire épinglé annonçant le vote du lendemain.

## Ton attendu de l'assistant

**Être objectif et critique** sur ce que propose l'utilisateur. Dire quand une idée
casse une règle ci-dessus, avec la raison, avant de la construire.

## Fabrication d'un épisode

**Partir de `promo/grue/`** (ou `vol/`, `barrage/`) : `regie.js` (tribunal, filé, fiche, vote, cartons,
sous-titres) et `commun.js` se recopient tels quels ; seuls `script.json`, `decors.js`, `main.js` et
la fonction `score()` d'`audio.mjs` s'écrivent pour l'affaire.

Un dossier par affaire : `promo/<nom>/` (script.json, voix.py, timeline.json, cues.js,
main.js, personnage.js, audio.mjs, style.css, index.html, levres.json, media/). Les
fichiers sont **recopiés depuis l'épisode précédent** — il n'y a pas de gabarit partagé,
les changements se propagent par copie.

`script.json` tient `_doc`, `voices` et `lines` (quinze entrées `id` / `text`).

Chaîne : narrateur vidIQ + avocats `voix_libres.py` → mp3 → `ffmpeg -nostdin -ac 1 -ar 44100` → wav dans
`media/lignes/` → `python3 voix.py` → `timeline.json` + `voice/<id>.wav` →
`python3 ../demo-v2/levres.py <nom>` → `levres.json`. Puis enregistrer l'épisode dans
`promo/render.mjs` et lancer le rendu :

    cd promo && CHROMIUM=/opt/pw-browsers/chromium node render.mjs --ad=<nom> --workers=3
    node proces/marque.mjs --video=<nom>

**Vérifier les cadrages avec `--stills=t1,t2,…` (six au maximum) avant le rendu complet** :
une passe complète coûte sept minutes, une planche d'images en coûte deux.

`cues.js` doit exporter `signature`, sinon `proces/marque.mjs` échoue.

### Le son : les bruitages ne doivent jamais couvrir la voix

Mesuré sur `chambre` et `troisieme` : la voix est normalisée à −16 LUFS, la
musique à −26, **mais le bus `sfx` n'est normalisé nulle part** — il vaut la
somme des gains individuels, donc il dérive dès qu'on ajoute des sons, sans
que rien ne le signale. Il sort à environ −18,6 LUFS, soit **2,6 dB seulement
sous la voix**, quand la musique est 10 dB dessous. Et dans `mix`, il ne baisse
que de 25 % sous la voix (`[B.sfx, 1, 0.25]`) contre 40 % pour la musique.

À appliquer au prochain épisode :

- **Normaliser le bus `sfx`** comme les deux autres : `setLoudness(B.sfx, -24)`.
  Sans ça, chaque nouvel épisode monte un peu plus que le précédent.
- **Passer son ducking à `0.45`** dans `mix`, au moins autant que la musique.
- **Les sons tenus sont les coupables, pas les impacts.** Un tampon ou un boom
  dure 0,3 s et ne gêne rien ; le feu qui crépite, l'essence qui coule, la
  pluie, le vent, la rumeur de foule durent plusieurs secondes et masquent la
  voix en continu. Les tenir **8 dB sous les sons d'impact**, et les laisser
  surtout dans les respirations entre deux répliques.
- **Un bandpass dont la fréquence passe sous zéro diverge** et peut envoyer le
  bus à plusieurs centaines (vu sur `pour()` dans `troisieme`, pic à 791, toute
  la piste écrasée de 22 dB à la normalisation). Toute fréquence modulée doit
  rester franchement positive.
- **Vérifier avant de rendre** : la médiane du RMS par seconde doit tomber vers
  −16 dB, comme `chambre`. Nettement plus bas, un bus explose quelque part.

## Archive : le 3D en blocs

Trois épisodes ont été fabriqués en motion design 3D en blocs (Three.js) :
`promo/cantiniere-3d/`, `promo/gymnase/`, `promo/casino/`. **La chaîne n'écrit plus dans
ce style.** Les dossiers restent comme référence technique (moteur `makeBlocky`, bloom,
profondeur de champ, robes d'audience détaillées dans `casino/main.js`).

Repères d'objectif, si on y revient : 62 mm vertical sur 1080 × 1920 → hauteur visible
= 1,20 × distance, largeur = 0,676 × distance. Un personnage fait 2,6 unités, sa tête
à peu près 1 unité. Visage serré : distance 1,8 à 2,0. Personnage en pied : 2,8 à 3,2.
`main.js` doit commencer par `import * as THREE from 'three'`.

## Essayé, puis abandonné — ne pas y revenir

Ces dossiers restent dans le dépôt, mais la chaîne ne les reprend pas. Ne pas les
reproposer : ce sont des décisions prises, pas des pistes ouvertes.

- **Le format « vice de procédure »** (un coupable évident libéré par une faille,
  `promo/casino/`). Polarité inverse de ce qui marche : le spectateur attaque le verdict
  au lieu de défendre l'accusé.
- **Le format à cinq paliers « À quel moment ça devient coupable ? »** (`promo/niveaux/`).
- **Le compteur d'euros qui monte** pendant le récit (`promo/compteur/`). Un gros chiffre
  posé à l'écran reste bienvenu ; c'est le compteur animé qui est écarté.
- **La narration « Dans cette ville » avec le narrateur en juré n° 7** (`promo/gymnase/`).
- **Le vote en chiffres** (« 1 = coupable, 2 = non coupable »). Essayé : le chiffre
  remplace la phrase, les gens n'expliquent plus, le débat s'éteint. On veut des verdicts
  argumentés. *(À noter : `strategie-10k.md` se contredit sur ce point — l'enseignement
  n° 3 dit l'inverse de la recette v2, point 5. C'est la recette v2 qui fait foi.)*
- **Changer de style graphique** (`promo/styles/`, quatre extraits animés ; `promo/panel/`,
  neuf planches fixes). Tout a été montré, l'utilisateur garde le style actuel, celui de
  `promo/incendie/` et `promo/veterinaire/`.
- **Les affaires réelles et violentes** (`promo/thiais/`, `promo/prank/`, `promo/blocage/`).

## Questions ouvertes

- **Les avocats ont-ils des noms récurrents ?** Les deux silhouettes sont constantes
  depuis le début mais anonymes. Les nommer ferait d'eux des personnages qu'on suit.
  Non tranché.
- **Faut-il laisser l'audience proposer une peine ?** Sous la préparatrice, le
  commentaire le plus aimé est « non coupable mais elle paye une amende entre 30 et
  200 € » (1 500 j'aime). L'audience veut juger avec nuance, pas répondre oui ou non.
  Non tranché.
