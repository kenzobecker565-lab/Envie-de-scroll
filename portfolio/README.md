# Portfolio — Kenzo Becker

Site de portfolio en français, construit à partir du prototype de contenu de décembre 2026 : accueil, qui suis-je, ce qui me motive, ma vision, mon ADN, parcours, quatre dossiers projets (Scroll-Up, KB Compagny, Étoile de Charleville 3×3, Flunch), l'IA, compétences et contact.

Le concept : **« L'ascension »**. Entre maison de luxe, Wall Street et keynote, le portfolio est un seul voyage en 3D dans New York, piloté par le défilement : une avenue de Manhattan à l'heure bleue, l'entrée dans un gratte-ciel par ses portes vitrées, un hall en marbre noir et acier, puis l'envol le long de la tour jusqu'au sommet.

**Phase 1** : l'ouverture (aujourd'hui le tableau des départs), la rue, l'entrée dans la tour, le hall et la nouvelle identité.

**Phase 2** : « Mon ADN » devient une scène 3D à part (aujourd'hui une double hélice d'ADN géante) ; les projets deviennent Times Square, un immeuble et un écran géant par dossier, avec un accès direct aux quatre dossiers.

**Phase 3 (cette version)** : le parcours devient la « ligne KB », un métro sous la ville, une station par étape ; l'IA devient un laboratoire créatif au 56ᵉ étage, avec un fil « demande → résultat » de sept réalisations ; les compétences prennent place dans un bureau de direction au sommet ; la conclusion se joue sur le toit, face à Manhattan illuminée, avec le monogramme KB en lettres d'or, la signature et le stage recherché.

C'est un site **statique**, sans étape de compilation : du HTML, du CSS et du JavaScript, plus les visuels en WebP. La 3D utilise **Three.js r128** (chargé depuis cdnjs). Sans WebGL, ou si le système demande de réduire les animations, le site reste complet et lisible.

> **Rien n'est en ligne.** Ce dossier vit seulement dans le dépôt (et dans une page privée de prévisualisation). La mise en ligne publique se fera quand tu l'auras validée.

## Le voir sur ton ordinateur

Depuis ce dossier `portfolio/` :

```bash
python3 -m http.server 8000
```

Ouvre ensuite http://localhost:8000. (N'importe quel petit serveur fonctionne, par exemple `npx serve`.)

Ouvrir `index.html` directement par double-clic marche aussi, mais un serveur local reproduit mieux le site en ligne.

## Organisation

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure de la page et textes fixes (tableau des départs, couverture d'accueil, rue, hall, ADN, IA, contact, vue rapide) |
| `data.js` | Les données : coordonnées, parcours, compétences et les quatre dossiers projets (textes, chiffres, couleurs, visuels) |
| `styles.css` | Le système visuel « chromatique » : encre #08081C, une couleur par chapitre (cobalt #4F6BFF, violet #A35CFF, magenta #FF3D8E, corail #FF6A4D, violet #8A5CFF et lime #D7FF3A pour le labo IA, ambre #FFB23D, or #FFD23F) qui teinte interface et 3D au fil de l'ascension, spectre complet en filet de progression, style affiche (cartes à bandeau de couleur et ombre en aplat, étiquettes en pastilles pleines, titres à écho décalé en deux couleurs, lumières colorées et trame de points sur les bords), fenêtres et enseignes néon dans la ville 3D, blanc #F6F4FF, lavande #A9A3C9 ; titres en Anton (pleins et en contour), textes en Archivo étendue, étiquettes en JetBrains Mono |
| `ny-core.js` | Moteur de rendu : Three.js, rendu HDR, bloom, profondeur de champ, étalonnage, grain, brouillard, et trois niveaux de qualité qui s'adaptent seuls à la fluidité |
| `ny-city.js` | La ville : quadrillage de Manhattan, façades vitrées qui reflètent le ciel, bureaux éclairés, chaussée mouillée avec reflets, circulation, feux, lampadaires, vapeur, poussière, panneaux |
| `ny-tower.js` | La tour KB : socle en granit avec le nom lumineux, marquise en acier, portes vitrées automatiques, hall (marbre noir, laque bleu nuit, acier, monogramme KB, écrans des chiffres clés), et la tour à gradins jusqu'à sa flèche |
| `ny-gallery.js` | Mon ADN : double hélice d'ADN géante dressée au-dessus de la ville, entre les tours, trois tronçons (Compétiteur, Déterminé, Ambitieux) aux couleurs de leurs autocollants, qui s'allument tour à tour, anneau-scanner, poussière lumineuse |
| `ny-times.js` | Times Square : quatre immeubles et leurs écrans géants (visuel, nom, chiffre clé réel, prototype Flunch signalé comme tel), bandeaux défilants, écrans d'ambiance et bandeau des chiffres clés |
| `ny-metro.js` | Le parcours : la ligne KB, un métro sous la ville. Neuf stations carrelées (départ, sept étapes, terminus « Labo IA »), panneaux en mosaïque et enseignes suspendues générés à partir de `data.js`, quais, colonnes, tunnels en béton éclairés par des lampes, rails ; la rame freine à chaque station et le regard se tourne vers le panneau |
| `ny-sky.js` | Le haut de la tour : ascenseur panoramique sur la façade (rails, cabine vitrée, portes), laboratoire créatif (sept écrans en arc, console, hologramme et ses anneaux, néons muraux, plafond à fines lignes), bureau de direction (bureau en bois sombre, écrans des chiffres réels, table de réunion, bibliothèque), terrasse du toit et monogramme KB en or |
| `ny-director.js` | La mise en scène : trajet de la caméra selon le défilement, cinématique d'ouverture, ouverture des portes, passage jour → nuit, exposition dans le hall |
| `sound.js` | L'ambiance sonore, coupée par défaut : volets du tableau des départs et carillon, ville, portes, hall, métro (grondement et carillon de station), montée de la musique jusqu'au sommet puis apaisement. Tout est synthétisé dans le navigateur (aucun fichier audio, aucun droit à gérer) |
| `app.js` | Le pilotage : défilement, ouverture, compteurs, vue rapide, son, animations des sections, dossiers plein écran et visionneuse |
| `img/` | Les visuels en WebP (700 et 1400 px). `img/ambiance/skyline-*` sert de décor quand la 3D n'est pas disponible |

## Ce qui est fait

- **Défilement en diapos** (souris, pavé tactile, clavier) : un cran de molette, un geste, ↓ / ↑, Page suivante ou Espace amènent le panneau suivant au centre, et le voyage 3D se joue pendant le glissé (environ 0,6 s). Un panneau plus haut que l'écran se lit d'abord jusqu'à son bord. « Mon ADN » compte trois arrêts, un par trait. Au doigt, le défilement reste libre. La barre de défilement, Début / Fin et les chiffres 0 à 7 restent disponibles.
- **Transitions au rythme des diapos** : la carte quittée s'efface aussitôt du côté où elle sort, la suivante se pose pendant le glissé (elle démarre au tiers et finit juste après l'arrêt). En remontant, une carte revient par où elle est partie et celles qu'on n'a pas encore vues arrivent du haut. La couverture et les affiches « Qui suis-je » et « Mon ADN » suivent la même règle. Pendant un glissé, la caméra 3D serre le mouvement pour arriver en même temps que le panneau ; les fondus de changement de décor sont plus courts. Au doigt, les mêmes entrées et sorties suivent le sens du défilement.
- **Repères** : barre de progression du voyage en haut de l'écran, avec un repère par chapitre ; l'étape en cours dans le chapitre (remplissage du trait du rail sur ordinateur, « 3/5 » et trait de progression dans la barre de chapitres sur mobile).
- **Navigation par chapitres** : rail des sept chapitres sur ordinateur (le nom apparaît au survol), barre précédent / suivant sur mobile, touches 1 à 7, saut de chapitre par fondu de couleur, bouton Contact mis en avant.
- **Affiche éditoriale** : toutes les sections sont des pages de magazine posées sur la 3D (bandeau de titre avec numéro de chapitre, titres géants à écho, seconde ligne en contour jaune, chiffres en colonnes, autocollants, citations en bande). Chaque section a sa propre mise en page : couverture, chiffre vedette géant pour « En chiffres », sommaire numéroté pour les projets, fiche d'étage avec grand numéro pour le parcours, manifeste numéroté au labo. Les bandeaux de titre suivent tous le même ordre : chapitre, sous-titre, « Chap. 0N ». « Qui suis-je » en couverture (19 ans, déjà entrepreneur) ; « Mon ADN » en une seule affiche qui reste à l'écran pendant que la caméra monte en spirale autour de la double hélice, le trait en cours s'allume avec son autocollant de preuve.
- **Textes resserrés** : la devise n'apparaît qu'à l'accueil, plus aucun passage en double, page environ 40 % plus courte.
- **Compétences en cartes de collection holographiques** : chaque poste du bureau tient une main de trois cartes en éventail. Face : monogramme géant, numéro et signe, nom et preuve, reflet irisé qui suit la souris. Au clic, au toucher ou au clavier, la carte se retourne en 3D et son dos détaille ce qui a été fait. La main s'écarte autour de la carte survolée ; sur mobile, les cartes s'empilent.
- **Écran de chargement « Tableau des départs »** : un tableau à volets de la ligne KB. Le nom se pose lettre par lettre, l'horloge affiche l'heure réelle, et chaque chapitre (À propos, Mon ADN, Projets, Parcours, Labo IA, Compétences, Contact) passe de « En approche » à « À l'heure » à mesure que New York se charge. Un bouton « Embarquer avec le son » ou « sans le son » lance le départ.
- **Départ** (environ 6 s) : le tableau annonce « Départ immédiat » et l'embarquement avec un cliquetis de volets et un carillon, s'efface, puis deux portes de rame s'ouvrent sur l'avenue et la caméra fonce jusqu'au nom. Une fois par visite ; « Passer l'introduction », un clic, Échap, la molette ou un glissé l'écourtent.
- **Accueil en couverture de magazine** : bandeau « Portfolio · Édition 2026 », nom géant (KENZO en blanc, BECKER en jaune, double écho de couleur), pastille « 19 ans », la devise sur bande jaune, les deux boutons, et un sommaire cliquable vers quatre chapitres (en pastilles sur mobile).
- **La rue** : avenue à l'heure bleue, nom KENZO BECKER en lettres lumineuses sur le socle de la tour, « Rien ne m'est dû. » puis « Tout reste à construire. », et l'arrivée devant les portes vitrées qui s'ouvrent.
- **Le hall** : marbre noir, acier brossé, lumières froides, monogramme KB lumineux, signature ; présentation, motivation, chiffres clés (30 000 €, 500+, 6 000 €, 20, 5) sur des écrans cerclés d'acier et dans le panneau « En chiffres » (seul endroit où ils sont détaillés), vision 2036. L'accueil, la rue et les bandeaux présentent des rôles (fondateur, chef de projet, stage) plutôt que de répéter les chiffres.
- **Mon ADN et les projets** : la double hélice d'ADN, puis Times Square et ses quatre écrans géants.
- **Le parcours en métro** : on descend sur le quai de la ligne KB, la rame part ; à chaque station, une étape (bac, confiserie, BUT GACO, Flunch, KB Compagny, Scroll-Up, Étoile 3×3), avec son panneau en mosaïque. Chaque trajet entre deux stations a son ambiance : tunnel aux lampes ambrées, rame qui arrive en sens inverse, tunnel de néons, viaduc à ciel ouvert au-dessus de la ville, virage balisé de chevrons, caissons lumineux aux visuels de KB Compagny et Scroll-Up, express aux filets bleus, dernier tronçon guidé par un filet d'or. Terminus « Labo IA » : fondu vers le laboratoire du 56ᵉ étage. Un plan de ligne en haut de l'écran suit le trajet (station, prochain arrêt, vitesse).
- **Le labo IA : une idée, un prompt, un résultat** (violet et lime) : la couverture du chapitre tape ses demandes dans une barre de prompt, et les touches des quatre outils (ChatGPT, Claude, Claude Code, ElevenLabs) s'enfoncent à chaque lettre. Le fil montre sept réalisations : la demande s'écrit en grand dans une bulle, puis le résultat (la vraie image) est posé sur une pile de cartes, et l'écran correspondant s'allume dans le labo 3D. Il se joue seul quand il est à l'écran, s'arrête sinon ; pause et onglets 01 à 07 pour choisir. Les demandes résument l'objectif de chaque réalisation : ce ne sont pas des citations exactes de prompts, à reformuler si tu veux. Dernier panneau : « Mes prochaines demandes » (visualiser, automatiser, comparer), en touches Entrée.
- **Le bureau de direction** : neuf compétences en trois postes (le bureau, les écrans, la table de réunion), chacune reliée à une réalisation, sans pourcentage.
- **Le toit** : la ville entière, le monogramme KB qui s'allume en or, « Rien ne m'est dû. Tout reste à construire. », puis le stage recherché (19 avril → 12 juin 2027) et les contacts.
- **Vue rapide** (bouton en haut et sur l'accueil) : l'essentiel en une fenêtre pour un recruteur pressé — résumé, stage recherché, chiffres, accès direct aux quatre dossiers, compétences, contact.
- **Écran d'entrée** : le nom, une barre de préparation de la 3D, puis deux boutons « Entrer avec le son » / « Entrer sans le son ». Il n'apparaît qu'une fois par session (et jamais sur un lien direct).
- **Son** : bouton discret dans la barre. **Musique** : renseigner `music.src` dans `data.js` (fichier audio dans `audio/`) ; elle démarre avec le bouton « Entrer avec le son » et l'ambiance s'efface derrière elle. Un morceau commercial demande une licence avant toute mise en ligne publique.
- **Cartes animées** : chaque bloc de texte entre comme une carte (porte qui pivote dans le hall, cartes distribuées sur les chiffres, plaque de station qui tombe dans le métro, texte qui se tape au labo, éventail au bureau), titres mot à mot, reflet au passage de la souris.
- **Métro** : inertie de la rame (départ, freinage, petit rebond à l'arrêt), vibrations et champ élargi selon la vitesse, lampes du tunnel qui défilent, plan de ligne et vitesse en km/h, grondement qui monte avec la vitesse et carillon à chaque station.
- **Allègement** : les écrans 3D de Times Square utilisent les photos en 700 px (au lieu de 1 400 px), les affiches du métro ne sont chargées qu'à l'approche de la ligne, environ 22 % de données en moins au démarrage. La préparation 3D restante se fait dans les temps morts, dans l'ordre du voyage : jamais pendant un défilement ni pendant l'ouverture, plus vite pendant l'écran d'entrée. Les repères de navigation sont mesurés une fois (plus aucune lecture de mise en page à chaque image).
- **Chargement progressif** : la page s'affiche tout de suite ; pendant l'ouverture, chaque matériau 3D est préparé par petites tranches (compilation, puis un dessin d'essai invisible), et la ville apparaît en fondu quand le GPU a fini. Les décors suivants (hélice ADN, labo, bureau, toit) se préparent en arrière-plan, donc rien ne se fige en arrivant dessus. Un lien direct vers une section ou un dossier saute l'ouverture.
- **Qualité automatique** : la résolution et les effets baissent si l'appareil peine. Paramètre `?q=low`, `?q=mid` ou `?q=high` pour forcer un niveau.
- **Robustesse GPU** : calculs de shaders protégés (pas de `pow` sur négatif, pas de division par zéro) et post-traitement qui neutralise tout pixel invalide — supprime le grand carré noir observé sur certaines cartes graphiques Windows.
- Sans WebGL : décor photo de la ligne d'horizon. Animations réduites : pas d'ouverture, pas de mouvement continu, caméra sans inertie.
- Dossiers projets plein écran (`#dossier-scroll-up`, `#dossier-kb-compagny`, `#dossier-etoile`, `#dossier-flunch`), clavier (Échap, focus gardé), textes alternatifs, aucun défilement horizontal parasite (vérifié de 320 à 1920 px).

## Respect du contenu

- Tous les textes viennent du prototype. Les titres ajoutés pour la mise en scène (« Une courbe qui monte. », « Quatre dossiers. Ouvrez-les. ») ne donnent aucune information nouvelle.
- KB Compagny : le chiffre d'affaires et le bénéfice sont présentés séparément, avec une note qui rappelle la différence.
- Flunch : le planning est signalé comme illustration, avec une équipe et des affectations fictives (y compris dans le fil et au labo).
- Étoile : présenté comme une campagne de préparation et de prospection, sans dire que le tournoi a eu lieu.
- Les chiffres affichés dans la 3D (écrans du hall, bandeaux, écrans du bureau) sont des faits du portfolio (30 000 €, 500+ ventes, 6 000 €, 20 → 5, V2, 5 · 15 · 30 min, 2036).
- Affaire Classée et Lacoste ne sont plus présentés (absents du prototype). Leurs visuels restent dans `img/` mais ne sont pas utilisés.
- Le dossier `documents_prives` n'a pas été copié.

## Avant la mise en ligne

1. **Logo KB Compagny** : le nouveau logo n'a pas encore été fourni ; il sera intégré au dossier KB Compagny.
2. **Coordonnées** : renseigne `contact` en haut de `data.js` (e-mail, téléphone, LinkedIn, CV). Tant qu'un champ est vide, le bouton n'apparaît pas. Le bouton « Télécharger mon CV PDF » apparaît dès qu'un fichier est indiqué.
3. **Diapositives Scroll-Up** : deux diapositives de présentation (BUT GACO, en binôme) sont dans la galerie. Vérifie l'accord de ton binôme, ou retire-les de `data.js`.
4. **Visuels de l'Étoile** : ce sont les supports de la campagne de préparation (avec QR code et date). Vérifie qu'ils peuvent être montrés tels quels.
5. **Droits des visuels** : logos de partenaires sur les affiches, visuels générés par IA (annonces KB Compagny, ligne d'horizon).

## Mettre en ligne (quand tu seras prêt)

Le contenu de ce dossier `portfolio/` est le site complet. Par exemple :

- **Netlify** ou **Vercel** : glisse-dépose le dossier `portfolio/`, ou connecte le dépôt en indiquant `portfolio` comme dossier à publier (aucune commande de build).
- **GitHub Pages** : publie le dossier `portfolio/`.

Les polices viennent de Google Fonts et Three.js de cdnjs. Si le site doit fonctionner sans ces services, il faudra les héberger avec le site.
