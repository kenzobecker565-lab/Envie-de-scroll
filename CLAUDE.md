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
