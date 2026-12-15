# Portfolio — Kenzo Becker

Site de portfolio en français : accueil, à propos, parcours, six études de cas, compétences, ambitions et contact.

C'est un site **statique**, sans étape de compilation : du HTML, du CSS et du JavaScript, plus les visuels en WebP. Les effets 3D et les animations utilisent deux bibliothèques chargées depuis cdnjs : **Three.js r128** (la spirale 3D de l'accueil) et **GSAP 3.12 + ScrollTrigger** (animations liées au défilement). Sans elles, ou si le système demande de réduire les animations, le site reste complet et lisible. Il peut donc être hébergé n'importe où (GitHub Pages, Netlify, Vercel, un hébergement classique…).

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
| `styles.css` | Le système visuel : noir #09090B, blanc cassé #F5F5F2, bleu électrique #3557FF, typographie Archivo |
| `app.js` | Rendu, 3D et animations : spirale WebGL, rubans, prisme, frise, panneaux de projets en défilement horizontal, constellation, transitions entre pages, carrousel 3D, visionneuse |
| `img/` | Les 47 visuels du kit, convertis en WebP, en deux tailles (700 et 1400 px de large) |

Pour modifier un texte ou un chiffre d'un projet, il suffit en général de changer `data.js`.

## Ce qui est fait

- **Accueil** plein écran : une spirale 3D (WebGL) de visuels des six projets tourne avec le défilement et suit la souris ; survoler un visuel affiche le nom du projet, cliquer ouvre son étude de cas. Le nom apparaît lettre par lettre. Sans WebGL, une mosaïque fixe la remplace.
- **Rubans** inclinés qui défilent et accélèrent avec la vitesse du défilement.
- **À propos** : les trois mots COMPÉTITEUR / AUTONOME / POLYVALENT sur un prisme 3D qui pivote (automatiquement ou au clic), le récit révélé mot à mot, les passions.
- **Parcours** : frise en trois pistes dont les barres se déploient ; un clic sur une étape affiche son détail et son statut.
- **Projets** : sur grand écran, la section s'épingle et les six univers défilent **horizontalement** ; chaque panneau a son grand titre en filigrane et une composition de visuels en 3D qui pivote à l'entrée et à la sortie, et s'incline sous la souris. Sur mobile, les panneaux s'empilent et pivotent à l'apparition.
- **Transitions** : passer à une étude de cas ouvre un cercle de la couleur du projet depuis le point cliqué, puis le rideau remonte.
- **Études de cas** (`#projet-scroll-up`, `#projet-kb-compagny`, `#projet-etoile`, `#projet-affaire-classee`, `#projet-lacoste`, `#projet-flunch`) : titre lettre par lettre, pile de visuels en 3D, chiffres qui défilent jusqu'à leur valeur, sections du contenu validé, barres animées, **carrousel 3D** des visuels (boutons, flèches du clavier, glisser), visionneuse plein écran, grand lien vers le projet suivant.
- **Compétences** : constellation inclinable qui relie les six domaines aux projets, liste filtrable. Outils et savoir-être à part, sans pourcentage de maîtrise.
- **Ambitions** : la trajectoire se dessine au défilement, puis la phrase de conclusion s'allume mot par mot.
- **Contact** : seuls les liens renseignés s'affichent.
- Curseur personnalisé et boutons « aimantés » sur ordinateur seulement (le curseur natif reste visible).
- Accessibilité : navigation au clavier, focus visible, textes alternatifs, défilement natif conservé, toutes les animations coupées si le système demande de les réduire. Vérifié à 390, 1280 et 1440 px de large, sans défilement horizontal parasite.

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
