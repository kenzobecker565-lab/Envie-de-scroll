# Portfolio — Kenzo Becker

Site de portfolio en français : accueil, à propos, parcours, six études de cas, compétences, ambitions et contact.

C'est un site **statique**, sans étape de compilation : du HTML, du CSS et du JavaScript, plus les visuels en WebP. La scène 3D de l'accueil utilise **Three.js r128**, chargé depuis cdnjs ; tout le reste (apparitions, inclinaisons 3D, transitions) est en CSS et JavaScript natifs. Sans WebGL, ou si le système demande de réduire les animations, le site reste complet et lisible. Il peut donc être hébergé n'importe où (GitHub Pages, Netlify, Vercel, un hébergement classique…).

> **Rien n'est en ligne.** Ce dossier vit seulement dans le dépôt. La mise en ligne se fera quand tu l'auras validée (voir [Avant la mise en ligne](#avant-la-mise-en-ligne)).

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
| `index.html` | Structure de la page et textes fixes (accueil, à propos, ambitions, contact) |
| `data.js` | **Toutes les données** : coordonnées, frise du parcours, compétences, ambitions et les six études de cas (textes, chiffres, couleurs, visuels) |
| `styles.css` | Le système visuel : aplats de couleurs vives (jaune soleil #FFD23F, bleu #2F45FF, corail #FF5A3C, rose, lilas, menthe) sur fond crème #FFFBF3, typographies Unbounded et DM Sans |
| `app.js` | Rendu et interactions : scène 3D de l'accueil, prisme, grille des projets, frise, compétences, escalier des ambitions, cube, transitions entre pages, études de cas, visionneuse |
| `img/` | Les 47 visuels du kit, convertis en WebP, en deux tailles (700 et 1400 px de large) |

Pour modifier un texte ou un chiffre d'un projet, il suffit en général de changer `data.js`.

## Ce qui est fait

- **Accueil** sur fond jaune soleil : à gauche le nom, la phrase d'accroche et les trois rôles ; à droite une **scène 3D** où chaque objet représente un projet (téléphone Scroll-up avec sa vraie maquette à l'écran, pièces KB Compagny, ballon Étoile 3×3, marteau Affaire Classée, feuille Lacoste, barres Flunch). Les objets flottent, suivent la souris et s'agrandissent au survol ; un clic sur un objet ou sur son étiquette ouvre le projet. Sans WebGL, des cartes illustrées les remplacent.
- **Bandeau** défilant de mots-clés.
- **Moi** en grille « bento » : présentation, prisme 3D qui fait tourner les trois mots (compétiteur, autonome, polyvalent), motivations, projets en cours avec leur statut, passions illustrées, parcours en bref. Chaque carte s'incline en 3D sous la souris, avec un reflet.
- **Projets** : grille de six cartes, chacune aux couleurs de son projet, avec ses visuels en relief qui bougent sous la souris.
- **Transitions** : la carte cliquée s'agrandit jusqu'à remplir l'écran (ou un cercle s'ouvre depuis le point cliqué), puis l'étude de cas apparaît.
- **Études de cas** (`#projet-scroll-up`, `#projet-kb-compagny`, `#projet-etoile`, `#projet-affaire-classee`, `#projet-lacoste`, `#projet-flunch`) : en-tête coloré avec la pile de visuels, chiffres qui défilent jusqu'à leur valeur, sections du contenu validé, barres animées, galerie et visionneuse plein écran (flèches du clavier, glisser), projets précédent et suivant.
- **Parcours** : frise en zigzag, filtrable (formation, entreprise, projets), avec l'étape suivante.
- **Compétences** : six domaines en cartes de couleur, outils et savoir-être à part, sans pourcentage de maîtrise.
- **Ambitions** : un escalier en trois marches (court, moyen, long terme) et la phrase de conclusion.
- **Contact** : seuls les liens renseignés s'affichent ; un cube 3D aux couleurs des six projets tourne à côté.
- Accessibilité : navigation au clavier, focus visible, textes alternatifs, toutes les animations coupées si le système demande de les réduire. Vérifié à 390, 1280 et 1440 px de large, sans défilement horizontal parasite.

## Respect du brief

- Les chiffres viennent de `CONTENU_SITE.md` et sont marqués « déclaré » quand ils le sont. Le relevé du 2 décembre 2026 d'Affaire Classée est présenté à part.
- Scroll-up est présenté en bêta, avec ses tarifs comme des hypothèses.
- Étoile 3×3 : présenté comme reporté. Les visuels sont signalés comme archives de la campagne initiale ; aucune nouvelle date, aucun QR actif.
- Lacoste : précisé comme projet universitaire collectif et non officiel ; aucun partage individuel des tâches.
- Flunch : pas de visuel interne. Un schéma du principe, signalé comme illustration, remplace les images. Le business plan et le service à table sont exclus.
- Le dossier `documents_prives` n'a pas été copié.

## Avant la mise en ligne

À fournir ou à valider par toi :

1. **Coordonnées** : renseigne `contact` en haut de `data.js` (LinkedIn, e-mail, CV, CV vidéo). Tant qu'un champ est vide, le lien n'apparaît pas.
2. **Chiffres déclarés** : KB Compagny (30 000 € de CA, 500+ ventes, ≈ 1 000 € de bénéfice mensuel : période et périmètre), Affaire Classée (2 900 abonnés, plus d'un million de vues).
3. **Diapositives Scroll-up 09 à 12** : elles portent la mention « Kenzo Becker & Lukas Guerrero · BUT GACO · Décembre 2026 ». Les légendes indiquent un travail en binôme. Vérifie que Lukas est d'accord pour leur publication, ou retire-les de `data.js`.
4. **Visuels Lacoste** : ils viennent d'un travail de groupe. Vérifie l'accord du groupe avant publication.
5. **Droits des visuels** : logos de partenaires sur les affiches de l'Étoile, visuels générés par IA (annonces KB Compagny, portraits Lacoste).
6. Facultatif : un vrai portrait, des captures de la bêta de Scroll-up, un visuel Flunch anonymisé.

## Mettre en ligne (quand tu seras prêt)

Le contenu de ce dossier `portfolio/` est le site complet. Par exemple :

- **Netlify** ou **Vercel** : glisse-dépose le dossier `portfolio/` sur leur site, ou connecte le dépôt en indiquant `portfolio` comme dossier à publier (aucune commande de build).
- **GitHub Pages** : publie le dossier `portfolio/` (par exemple en le plaçant à la racine d'un dépôt dédié).

Les polices viennent de Google Fonts. Si le site doit fonctionner sans connexion à Google, il faudra les héberger avec le site.
