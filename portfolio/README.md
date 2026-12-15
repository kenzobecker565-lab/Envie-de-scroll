# Portfolio — Kenzo Becker

Site de portfolio en français : accueil, à propos, parcours, six études de cas, compétences, ambitions et contact.

C'est un site **statique**, sans étape de compilation : du HTML, du CSS et du JavaScript, plus les visuels en WebP. Tout le site est un **univers 3D continu** dessiné avec **Three.js r128** (chargé depuis cdnjs) : en défilant, on voyage dans l'espace, et chaque projet est une planète. Sans WebGL, ou si le système demande de réduire les animations, le site reste complet et lisible. Il peut donc être hébergé n'importe où (GitHub Pages, Netlify, Vercel, un hébergement classique…).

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
| `styles.css` | Le système visuel : nuit profonde #05051A, cyan #5CF2FF, magenta #FF5FD2, jaune #FFD23F, panneaux en verre dépoli, typographies Syne et DM Sans |
| `app.js` | L'univers 3D (nébuleuse, étoiles, planètes, cristaux, constellation, galaxie, lever de planète), la caméra pilotée par le défilement, les contenus, les transitions, les études de cas et la visionneuse |
| `img/` | Les 47 visuels du kit, convertis en WebP, en deux tailles (700 et 1400 px de large) |

Pour modifier un texte ou un chiffre d'un projet, il suffit en général de changer `data.js`.

## Ce qui est fait

- **Un seul univers** : une scène 3D fixe derrière tout le site. Le défilement déplace la caméra d'une « station » à l'autre ; la nébuleuse change de couleur au fil du voyage et des lignes de vitesse apparaissent quand on file. Un écran de chargement prépare la plongée, puis la caméra arrive de loin.
- **Départ** : une étoile vivante entourée d'un disque de lumière, le nom en très grand, la phrase d'accroche et les trois rôles.
- **Moi** : trois cristaux flottants, un par mot (compétiteur, autonome, polyvalent) ; choisir un mot fait briller son cristal. Projets en cours, motivations et passions en panneaux de verre.
- **Projets** : six planètes aux couleurs de chaque projet, avec leurs visuels en orbite (anneaux pour KB Compagny et l'Étoile, lunes pour d'autres). On passe devant chacune avec sa fiche ; survoler une planète affiche « Plonger », cliquer (sur la planète ou le bouton) fait **plonger la caméra dans la planète** avant d'ouvrir l'étude de cas.
- **Études de cas** (`#projet-scroll-up`, `#projet-kb-compagny`, `#projet-etoile`, `#projet-affaire-classee`, `#projet-lacoste`, `#projet-flunch`) : la planète du projet reste en fond et s'éloigne pendant la lecture ; chiffres qui défilent, sections du contenu validé, barres animées, galerie et visionneuse plein écran, planète précédente et suivante, retour à la station du projet.
- **Parcours** : une constellation qui se dessine pendant qu'on avance, à côté de la frise filtrable (formation, entrepreneuriat, projets).
- **Compétences** : une galaxie en spirale derrière six domaines reliés aux projets ; outils et savoir-être à part, sans pourcentage de maîtrise.
- **Ambitions** : trois étoiles qui montent (court, moyen, long terme) et la phrase de conclusion.
- **Contact** : un lever de planète ; seuls les liens renseignés s'affichent ; « Remonter à la surface » ramène au départ.
- Jauge de profondeur sur le côté (grand écran), curseur lumineux sur ordinateur (le curseur normal reste visible).
- Accessibilité : navigation au clavier, focus visible, textes alternatifs ; si le système demande de réduire les animations, la caméra se place directement à chaque station sans mouvement continu. Vérifié à 390, 1280 et 1440 px de large, sans défilement horizontal parasite.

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
