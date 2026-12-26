#!/usr/bin/env bash
# media/elevenlabs/<id>.mp3 → media/lignes/<id>.wav, avec la hauteur de chaque personnage.
# Eleven v4 lit toutes les voix d'homme entre 115 et 140 Hz : on décale pour les séparer.
#   l'Appliqué +2,5 demi-tons (plus jeune), le Nounours -3 (plus grave), narrateur inchangé.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p media/lignes
python3 -c "
import json
d={'procureur':2.5,'avocate':-3}
for l in json.load(open('script.json'))['lines']: print(l['id'],2**(d.get(l['who'],0)/12))" |
while read -r id r; do
  f=media/elevenlabs/$id.mp3
  [ -f "$f" ] || { echo "manque : $id"; continue; }
  ffmpeg -nostdin -v error -y -i "$f" -ac 1 -af "aresample=44100,asetrate=44100*$r,aresample=44100,atempo=$(python3 -c "print(1/$r)")" "media/lignes/$id.wav"
done
