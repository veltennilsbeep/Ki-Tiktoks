# Satzanfänge auf den echten Spracheinsatz setzen (nur wenn davor eine echte Pause < -45 dB liegt), Wörter des Satzes mitschieben
import json, subprocess, numpy as np
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/voiceover_cut.wav', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(float) / 32768; hop = 80; n = len(x) // hop
e = 20 * np.log10(np.sqrt((x[:n * hop].reshape(-1, hop) ** 2).mean(1)) + 1e-9)
T = json.load(open('plan/timeline.json')); S = T['sentences']
for i, s in enumerate(S):
    c = int(s['start'] * 200); lo, hi = max(0, c - 50), min(n, c + 50); m = lo + int(np.argmin(e[lo:hi]))
    if e[m] > -45: print('keine Pause', i, round(e[m], 1), s['text'][:25]); continue
    on = m
    while on < n - 1 and e[on] < -38: on += 1
    t = on / 200 - 0.02; d = t - s['start']
    if abs(d) <= 0.03 or abs(d) > 0.3: continue
    ws = s['words']; end = ws[-1]['end']
    # Wörter linear vom neuen Start bis zum alten Ende
    a0 = ws[0]['start']
    for w in ws: w['start'] = round(t + (w['start'] - a0) * (end - t) / max(0.01, end - a0), 3)
    for j, w in enumerate(ws): w['end'] = round(ws[j + 1]['start'] if j + 1 < len(ws) else end, 3)
    s['start'] = ws[0]['start']
    if i > 0: S[i - 1]['end'] = min(S[i - 1]['end'], s['start']); S[i - 1]['words'][-1]['end'] = min(S[i - 1]['words'][-1]['end'], s['start'])
    print('verschoben', i, round(d, 3), s['text'][:25])
json.dump(T, open('plan/timeline.json', 'w'), ensure_ascii=False, indent=0)
