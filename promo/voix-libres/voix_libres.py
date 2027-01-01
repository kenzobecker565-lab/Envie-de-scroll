"""Voix gratuites des deux avocats (Qwen3-TTS, licence Apache 2.0, sur processeur).

Le narrateur vient de vidIQ (Nicolas) ; ce script ne fait que le procureur et l'avocat.
Leurs voix sont figées par les extraits de refs/ : ne pas les remplacer, sinon
les personnages changent de voix d'un épisode à l'autre.

    python3 -m venv ~/qv
    ~/qv/bin/pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
    ~/qv/bin/pip install qwen-tts
    ~/qv/bin/python voix-libres/voix_libres.py <episode> [--ids 04,05] [--sortie dossier]

Écrit <episode>/media/lignes/<id>.wav (44,1 kHz mono), que voix.py lit ensuite.
Compter environ cinq secondes de calcul par seconde de voix.
"""
import argparse
import json
import subprocess
import time
from pathlib import Path

import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

ICI = Path(__file__).resolve().parent
REFS = {
    'procureur': "Une benne, c'est fait pour du béton. Pas pour des enfants, à trente-cinq mètres du sol.",
    'avocat': "Et le feu, il s'arrête à combien ? Derrière leur porte, il faisait six cents degrés !",
}


def role(ligne):
    """Le personnage qui dit la ligne : paires au procureur, impaires à la défense."""
    n = int(ligne['id'][:2])
    if 'who' in ligne:
        return {'defense': 'avocat', 'avocate': 'avocat'}.get(ligne['who'], ligne['who'])
    return 'narrateur' if n <= 3 or n >= 14 else 'procureur' if n % 2 == 0 else 'avocat'


def main():
    p = argparse.ArgumentParser()
    p.add_argument('episode')
    p.add_argument('--ids', default='')
    p.add_argument('--sortie')
    a = p.parse_args()
    ep = ICI.parent / a.episode
    sortie = Path(a.sortie) if a.sortie else ep / 'media' / 'lignes'
    sortie.mkdir(parents=True, exist_ok=True)
    ids = [i for i in a.ids.split(',') if i]
    lignes = [l for l in json.loads((ep / 'script.json').read_text())['lines']
              if role(l) in REFS and (not ids or any(l['id'].startswith(i) for i in ids))]
    torch.manual_seed(7)
    modele = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cpu', dtype=torch.bfloat16)
    figees = {r: modele.create_voice_clone_prompt(ref_audio=str(ICI / 'refs' / f'{r}.wav'), ref_text=t) for r, t in REFS.items()}
    for l in lignes:
        t = time.time()
        ondes, sr = modele.generate_voice_clone(text=l['text'], language='French', voice_clone_prompt=figees[role(l)])
        brut = sortie / f"{l['id']}.brut.wav"
        sf.write(brut, ondes[0], sr)
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(brut), '-ac', '1', '-ar', '44100', str(sortie / f"{l['id']}.wav")], check=True)
        brut.unlink()
        print(f"{l['id']} ({role(l)}) : {len(ondes[0]) / sr:.1f} s en {time.time() - t:.0f} s", flush=True)


if __name__ == '__main__':
    main()
