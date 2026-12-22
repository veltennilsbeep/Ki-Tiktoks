# Satzanfänge gegen echte Spracheinsätze im geschnittenen Audio prüfen (Ziel ±0,08 s)
import json, subprocess, numpy as np
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/voiceover_cut.wav', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(float) / 32768; hop = 80; n = len(x) // hop
e = 20 * np.log10(np.sqrt((x[:n * hop].reshape(-1, hop) ** 2).mean(1)) + 1e-9)   # 5-ms-Raster
T = json.load(open('plan/timeline.json')); bad = []
for i, s in enumerate(T['sentences']):
    c = int(s['start'] * 200); lo, hi = max(0, c - 50), min(n, c + 50)
    seg = e[lo:hi]; m = lo + int(np.argmin(seg))                 # tiefste Stelle = Pause vor dem Satz
    on = m; 
    while on < n - 1 and e[on] < -38: on += 1
    d = s['start'] - on / 200
    if abs(d) > 0.08: bad.append((i, round(s['start'], 2), round(d, 3), s['text'][:28]))
for b in bad: print(*b)
print('Abweichungen > 0,08 s:', len(bad), 'von', len(T['sentences']))
