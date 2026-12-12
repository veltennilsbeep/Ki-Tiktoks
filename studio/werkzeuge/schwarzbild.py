# Prüft einen Bildordner (f_00000.png …) auf schwarze/fast schwarze Bilder und Lücken.
# python3 schwarzbild.py out/frames <anzahl> [--loeschen]  -> löscht schwarze Bilder, damit render_hq.sh sie neu rendert
import os, sys
import numpy as np
from PIL import Image
d, n = sys.argv[1], int(sys.argv[2]); los = '--loeschen' in sys.argv
fehl, schwarz = [], []
for i in range(n):
    f = f'{d}/f_{i:05d}.png'
    if not os.path.exists(f): fehl.append(i); continue
    if np.asarray(Image.open(f).convert('L').resize((54, 96))).mean() < 3:
        schwarz.append(i)
        if los: os.remove(f)
print('fehlend:', len(fehl), fehl[:10], '| schwarz:', len(schwarz), schwarz[:10])
sys.exit(1 if fehl or schwarz else 0)
