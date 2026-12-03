import json, os, sys
import numpy as np
from PIL import Image
TL = json.load(open('timeline.json')); fps = 30
cuts = set()
for s in TL['segments']:
    t = s['start']
    while t < s['end'] + 0.01: cuts.add(int(np.ceil(t * fps))); t += 1.5
    cuts.add(int(np.ceil(s['end'] * fps)))
fs = sorted(f for f in os.listdir('frames_all'))
nums = [int(f[1:6]) for f in fs]
prev = None; diffs = []
for n, f in zip(nums, fs):
    a = np.asarray(Image.open('frames_all/' + f).convert('L').resize((270, 480)), np.float32)[385:480]  # unterer Rand (Boden), ohne Untertitel
    if prev is not None and prev[0] == n - 1 and not any(abs(n - c) <= 1 for c in cuts): diffs.append((n, float(np.abs(a - prev[1]).mean())))
    prev = (n, a)
d = np.array([x[1] for x in diffs]); med = np.median(d)
bad = [(n, round(v, 1)) for i, (n, v) in enumerate(diffs) if v > max(6, 3.5 * np.median(d[max(0, i - 8):i + 8]))]
print('Paare', len(diffs), 'Median', round(med, 2), 'Auffällig', bad[:40])
