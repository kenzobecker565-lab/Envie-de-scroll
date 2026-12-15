# Portfolio — Kenzo Becker

Site de portfolio en français, construit à partir du prototype de contenu de décembre 2026 : accueil, qui suis-je, ce qui me motive, ma vision, mon ADN, parcours, quatre dossiers projets (Scroll-Up, KB Compagny, Étoile de Charleville 3×3, Flunch), l'IA, compétences et contact.

L'idée : l'énergie d'une salle de marché, mais en couleurs. Le fil rouge est une **traversée de New York en 3D** : on part au ras d'une avenue de Midtown, au coucher du soleil dans l'axe des rues, entre taxis, feux de circulation et écrans géants, puis on s'élève entre les tours jusqu'au-dessus des toits. Plus on descend dans la page, plus on avance et plus on monte.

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
| `index.html` | Structure de la page et textes fixes (accueil, qui suis-je, motivation, vision, ADN, IA, contact) |
| `data.js` | Les données : coordonnées, parcours, compétences et les quatre dossiers projets (textes, chiffres, couleurs, visuels) |
| `styles.css` | Le système visuel : nuit #07080D, citron #D7FF3A, rose #FF3D7F, or #FFC233, bleu #2B5BFF, cyan #2EE6FF, rouge #FF4B2B ; titres Anton, texte Inter, chiffres JetBrains Mono |
| `city.js` | La ville 3D : quadrillage de Manhattan, immeubles avec fenêtres éclairées et retraits en gradins, tour Art déco illuminée, réservoirs d'eau sur les toits, circulation, lampadaires, écrans « Times Square » avec les chiffres du portfolio, et le trajet de la caméra |
| `app.js` | Le pilotage de la ville selon le défilement, l'ouverture, les animations pilotées par le défilement, le prisme, le parcours, la pile de dossiers, les dossiers plein écran et la visionneuse |
| `img/` | Les visuels en WebP (700 et 1400 px). `img/ambiance/skyline-*` vient du prototype |

## Ce qui est fait

- **Ouverture de séance** : compteur de 000 à 100, barres qui montent, puis « Rien ne m'est dû. » qui claque. Une seule fois par visite ; « Passer » ou un clic l'écourte.
- **Accueil** : avenue new-yorkaise en 3D, nom géant lettre par lettre, puis en défilant « Rien ne m'est dû. » et « Tout reste à construire. » plein écran.
- **Bandeaux de cotation** qui défilent entre les sections (plus vite quand on défile vite), avec de vrais faits du portfolio.
- **Qui suis-je** : le texte s'allume mot à mot, « la compétition », « défi », « progresser » et « un coup d'avance » se surlignent.
- **Ce qui me motive** : la ligne d'horizon du prototype, en zoom lent.
- **Vision** : un compteur qui roule de 2026 à 2036.
- **Mon ADN** : un prisme 3D à trois faces (Compétiteur, Déterminé, Ambitieux) qui tourne seul, au glisser ou avec les boutons.
- **Parcours** : défilement horizontal le long d'une courbe de croissance qui se dessine ; chaque étape liée à un projet ouvre son dossier.
- **Projets** : quatre cartes qui s'empilent ; un clic ouvre le dossier plein écran avec une transition en cercle (`#dossier-scroll-up`, `#dossier-kb-compagny`, `#dossier-etoile`, `#dossier-flunch`). Dedans : compteurs, cadran des séances Scroll-Up, citation géante, confettis pour la première victoire, « V2 » géant, planning illustratif Flunch, galerie et visionneuse, dossier suivant.
- **IA** : un terminal qui tape la méthode « essayer, corriger, aller plus loin », puis les trois usages concrets.
- **Contact** : tableau d'affichage à palettes pour les dates du stage.
- Accessibilité : clavier (Échap ferme le dossier, focus gardé dedans), textes alternatifs, mode « animations réduites » sans mouvement continu, aucun défilement horizontal parasite (vérifié à 390 et 1440 px).

## Respect du contenu

- Tous les textes viennent du prototype. Les titres ajoutés pour la mise en scène (« Une courbe qui monte. », « Quatre dossiers. Ouvrez-les. ») ne donnent aucune information nouvelle.
- KB Compagny : le chiffre d'affaires et le bénéfice sont présentés séparément, avec une note qui rappelle la différence.
- Flunch : le planning est signalé comme illustration, avec une équipe et des affectations fictives.
- Les chiffres flottants dans la ville 3D sont des faits du portfolio (500+ ventes, 30 000 €, 20 → 5, V2, 5 · 15 · 30 min, 2036).
- Affaire Classée et Lacoste ne sont plus présentés (absents du prototype). Leurs visuels restent dans `img/` mais ne sont pas utilisés.
- Le dossier `documents_prives` n'a pas été copié.

## Avant la mise en ligne

1. **Coordonnées** : renseigne `contact` en haut de `data.js` (e-mail, téléphone, LinkedIn, CV). Tant qu'un champ est vide, le bouton n'apparaît pas. Le bouton « Télécharger mon CV PDF » apparaît dès qu'un fichier est indiqué.
2. **Diapositives Scroll-Up** : deux diapositives de présentation (BUT GACO, en binôme) sont dans la galerie. Vérifie l'accord de ton binôme, ou retire-les de `data.js`.
3. **Visuels de l'Étoile** : ce sont les supports de la campagne de préparation (avec QR code et date). Vérifie qu'ils peuvent être montrés tels quels.
4. **Droits des visuels** : logos de partenaires sur les affiches, visuels générés par IA (annonces KB Compagny, ligne d'horizon).

## Mettre en ligne (quand tu seras prêt)

Le contenu de ce dossier `portfolio/` est le site complet. Par exemple :

- **Netlify** ou **Vercel** : glisse-dépose le dossier `portfolio/`, ou connecte le dépôt en indiquant `portfolio` comme dossier à publier (aucune commande de build).
- **GitHub Pages** : publie le dossier `portfolio/`.

Les polices viennent de Google Fonts et Three.js de cdnjs. Si le site doit fonctionner sans ces services, il faudra les héberger avec le site.
