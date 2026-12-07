"""v2: Bildfolge neu zusammensetzen (Symlinks): 81 neue Intro-Bilder + alt 0–847 + alt 917–1396 + neue Ende-Bilder (alt 1397–1475) -> out/frames_v2/%05d.jpg"""
import os
os.makedirs('out/frames_v2', exist_ok=True)
def src(m):
    if m < 481 and os.environ.get("V3"): return f'out/frames_v3/a{m:05d}.jpg'  # v3: Anfang neu (alt −2,7 … 13,3 s)
    if m < 81: return f'out/frames_neu/neu{m - 81:05d}.jpg'
    if m < 929: return f'out/frames/{m - 81:05d}.jpg'
    k = m - 929 + 917
    return f'out/frames/{k:05d}.jpg' if k <= 1396 else f'out/frames_neu/neu{k:05d}.jpg'
miss = []
for m in range(1488):
    p = src(m); d = f'out/frames_v2/{m:05d}.jpg'
    if os.path.lexists(d): os.remove(d)
    if not os.path.exists(p): miss.append(p); continue
    os.symlink(os.path.abspath(p), d)
print('fehlend', len(miss), miss[:3])
