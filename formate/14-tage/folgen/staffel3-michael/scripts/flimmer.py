# Flacker-/Schwarzbild-Check am fertigen MP4: Helligkeit pro Bild, Einzelbild-Ausreißer (Sprung hin und sofort zurück) und Schwarzbilder
import subprocess, sys, numpy as np
f = sys.argv[1]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', 'scale=90:160,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.uint8).reshape(-1, 160 * 90).astype(float); m = x.mean(1)
black = np.where(m < 8)[0]; out = []
for i in range(1, len(m) - 1):
    a, b, c = m[i - 1], m[i], m[i + 1]
    if abs(b - a) > 12 and abs(b - c) > 12 and np.sign(b - a) == np.sign(b - c) and abs(a - c) < 6: out.append((i, round(a), round(b), round(c)))
print('Bilder', len(m), '| min. Mittelwert', round(m.min(), 1), '| Schwarzbilder', len(black), '| Einzelbild-Ausreißer', len(out), out[:10])
