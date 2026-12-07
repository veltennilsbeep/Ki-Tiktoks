"""Wortzeiten (ElevenLabs Scribe, Roh-Audio) -> geschnittenes Audio -> finale Timeline mit Intro-Offset und Denkpause.
python3 scripts/build_timeline.py"""
import json, subprocess, numpy as np, re
SR = 48000; INTRO = 0.12; PAUSE = 2.4
M = json.load(open('audio/vo_cut.wav.map.json')); TEMPO = M['tempo']; MAP = M['map']
W = json.load(open('plan/words_raw.json')); W = W['words'] if isinstance(W, dict) else W
W = [w for w in W if w.get('type', 'word') == 'word']
def cut(t, end=False):
    for a, b, p in MAP:
        if a - 1e-3 <= t <= b + 1e-3: return (p + (min(max(t, a), b) - a)) / TEMPO
    nxt = [m for m in MAP if m[0] > t]; prv = [m for m in MAP if m[1] < t]
    if end and prv: a, b, p = prv[-1]; return (p + b - a) / TEMPO
    a, b, p = nxt[0]; return p / TEMPO
words = [[w['text'], cut(w['start']), cut(w['end'], True)] for w in W]
# Pause nach der Frage
qi = next(i for i, w in enumerate(words) if w[0].endswith('?'))
split = (words[qi][2] + words[qi + 1][1]) / 2
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/vo_cut.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32)
k = int(split * SR); y = np.concatenate([np.zeros(int(INTRO * SR), np.float32), x[:k], np.zeros(int(PAUSE * SR), np.float32), x[k:]])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', 'audio/vo_final.wav'], input=y.tobytes(), check=True)
for i, w in enumerate(words):
    sh = INTRO + (PAUSE if i > qi else 0)
    w[1] = round(w[1] + sh, 3); w[2] = round(w[2] + sh, 3)
sents = []; cur = []
for w in words:
    cur.append(w)
    if re.search(r'[.?!:]$', w[0]): sents.append(cur); cur = []
if cur: sents.append(cur)
out = {'dur': round(len(y) / SR, 3), 'intro': INTRO, 'pause': [round(split + INTRO, 3), round(split + INTRO + PAUSE, 3)],
       'sentences': [{'i': i, 'text': ' '.join(w[0] for w in s), 't0': s[0][1], 't1': s[-1][2], 'words': s} for i, s in enumerate(sents)]}
json.dump(out, open('plan/timeline.json', 'w'), ensure_ascii=False, indent=1)
print('dur', out['dur'], 'pause', out['pause'])
for s in out['sentences']: print(f"{s['i']:2d} {s['t0']:6.2f}-{s['t1']:6.2f} {s['text']}")
