# Bildfolge für v2: neue Bildnummer -> altes Bild (neu gerenderte aus frames2n haben Vorrang), als Symlinks
import json, os, sys
R = '/home/claude/r2/out'; O = R + '/frames2v2'; os.makedirs(O, exist_ok=True)
M = json.load(open('plan/schnitt_v2.json'))['map']; neu = 0
for n, f in enumerate(M):
    src = f'{R}/frames2n/f_{f:05d}.png'
    if os.path.exists(src): neu += 1
    else: src = f'{R}/frames2/f_{f:05d}.png'
    assert os.path.exists(src), src
    dst = f'{O}/f_{n:05d}.png'
    if os.path.lexists(dst): os.remove(dst)
    os.symlink(src, dst)
print(len(M), 'Bilder,', neu, 'davon neu gerendert')
