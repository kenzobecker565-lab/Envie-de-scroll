# Pub complète Scroll-up (53 s, 1080×1920, 60 i/s)

Motion design avec voix off, musique et bruitages. Le fichier final est `scroll-up-pub-complete.mp4`.

| Temps | Scène |
|---|---|
| 0 – 9 s | 23h47, le fil défile de plus en plus vite. « T'as retenu quoi ? » Silence. « Voilà. » |
| 9 – 14 s | Le pouce démange, on scrolle vers le HAUT, Minuton décolle |
| 14 s | Le logo, pile sur la montée du « Grand défilé » |
| 15,7 – 21 s | La vraie app : 5, 15 ou 30 minutes, puis 3 idées |
| 21 – 30 s | Dessine, joue, écris, bouge, enquête : une mesure de musique chacun |
| 30 – 35 s | Le dessin encadré, « il n'existait pas il y a 15 minutes » |
| 35 – 42 s | Minutons, niveau, tenues, galerie |
| 42 – 46 s | 15 min par jour = 365 créations par an |
| 46 – 53 s | « Scrolle moins. Crée plus. », logo, « En test, gratuitement, sur Telegram » |

## Refaire la vidéo

L'image est une fonction du temps : `window.frame(t)` dans `main.js`. Tout est calé sur une grille à 136 BPM (`B(k)` = début de la mesure k après le logo).

```bash
npm i playwright            # et pip install numpy scipy
python3 voix.py voix cues.json .                                   # → voix.wav, à partir des prises de voix/
python3 audio.py ../../app/public/music/le-grand-defile.mp3 voix.wav mix.wav
mkdir -p out
node rendu.mjs stills 1,14.3,25 controle.jpg                       # images de contrôle
node rendu.mjs video 0 53.6 60 image.mp4                           # (si tu découpes en morceaux, recolle les flux .h264 bruts, sinon les temps se décalent)
ffmpeg -i image.mp4 -i mix.wav -c:v copy -af volume=-2.8dB -c:a aac -b:a 256k scroll-up-pub-complete.mp4
```

Aperçu en direct, sans le son : servir le dossier et ouvrir `index.html#play`.

## Droits

- Musique : « Le grand défilé », générée par `promo/ambiances/grand-defile.mjs`. Aucune licence à payer.
- Bruitages : tous synthétisés dans `audio.py`.
- Voix : ElevenLabs, voix « Hugo – Punchy French Creator », compte **gratuit**. Pas d'usage commercial et mention d'ElevenLabs obligatoire. Avant toute pub payante : régénérer la voix avec un abonnement, ou enregistrer sa propre voix (mêmes phrases, mêmes temps, dans `cues.json`).
- Illustrations et écrans : ceux de la branche `develop` (design violet et crème), pas ceux du bot des testeurs (`v1-test`).
