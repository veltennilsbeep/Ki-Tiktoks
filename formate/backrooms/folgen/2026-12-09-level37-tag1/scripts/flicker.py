"""Schwarzbild- und Flacker-Check: python3 scripts/flicker.py out/prev  (Helligkeit pro Frame, Sprünge innerhalb einer Einstellung)"""
import sys, os, json, numpy as np
from PIL import Image
d = sys.argv[1]; fs = sorted(f for f in os.listdir(d) if f.endswith('.jpg'))
L = np.array([np.asarray(Image.open(f'{d}/{f}').convert('L').resize((54, 96)), np.float32).mean() for f in fs])
cuts = set(json.load(open('plan/cuts.json'))) if os.path.exists('plan/cuts.json') else set()
dark = [i for i, v in enumerate(L) if v < 6]
jumps = [(i, round(float(L[i] - L[i - 1]), 1)) for i in range(1, len(L)) if abs(L[i] - L[i - 1]) > 12 and i not in cuts]
print('Frames', len(L), 'Ø', round(float(L.mean()), 1), 'min', round(float(L.min()), 1), 'Schwarz (<6):', dark[:20])
print('Sprünge >12 außerhalb Schnitten:', jumps[:30])
