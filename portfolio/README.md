# Portfolio — Kenzo Becker

Site de portfolio en français : accueil, à propos, parcours, six études de cas, compétences, ambitions et contact.

C'est un site **statique**, sans étape de compilation : du HTML, du CSS et du JavaScript, plus les visuels en WebP. Il peut donc être hébergé n'importe où (GitHub Pages, Netlify, Vercel, un hébergement classique…).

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
| `app.js` | Rendu et interactions : frise, constellation, études de cas, visionneuse |
| `img/` | Les 47 visuels du kit, convertis en WebP, en deux tailles (700 et 1400 px de large) |

Pour modifier un texte ou un chiffre d'un projet, il suffit en général de changer `data.js`.

## Ce qui est fait

- **Accueil** plein écran : révélation du nom, accroche exacte, mur de visuels des projets qui défile lentement.
- **À propos** : récit, les trois mots COMPÉTITEUR / AUTONOME / POLYVALENT qui se succèdent (ou se choisissent), les passions.
- **Parcours** : frise en trois pistes (formation, entrepreneuriat, projets et expériences) ; un clic sur une étape affiche son détail et son statut (en cours, terminé, reporté…).
- **Projets** : un univers coloré par projet, Scroll-up en premier, puis une **page par étude de cas** avec un lien à partager (`#projet-scroll-up`, `#projet-kb-compagny`, `#projet-etoile`, `#projet-affaire-classee`, `#projet-lacoste`, `#projet-flunch`). Chaque page présente l'accroche, le rôle, les chiffres dans leur contexte, les sections du contenu validé, les compétences, la galerie (consultable en grand au clavier, à la souris ou au doigt), puis le projet précédent et le suivant.
- **Compétences** : constellation qui relie les six domaines aux projets, et une liste filtrable (seule affichée sur petit écran). Les outils et le savoir-être sont présentés à part, sans pourcentage de maîtrise.
- **Ambitions** : trajectoire court, moyen et long terme (banque, entrepreneuriat, ou les deux), puis la phrase de conclusion.
- **Contact** : seuls les liens renseignés s'affichent.
- Accessibilité : navigation au clavier, focus visible, textes alternatifs, animations coupées si le système demande de les réduire, lisible sans JavaScript pour les textes fixes. Vérifié à 390, 1280 et 1440 px de large, sans défilement horizontal.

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
