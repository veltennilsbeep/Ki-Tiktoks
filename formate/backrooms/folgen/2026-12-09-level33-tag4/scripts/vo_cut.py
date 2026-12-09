"""Voice-over: Pausen schneiden (Satz 0.04 s, Komma <= 0.12 s), atempo, Satz-/Wortzeiten per Pausen-Alignment.
python3 scripts/vo_cut.py audio/vo_p1.mp3 plan/p1.txt audio/vo_p1_cut.wav plan/timeline_p1.json"""
import sys, subprocess, json, re, numpy as np
SR = 48000
src, txt, out, tl = sys.argv[1:5]; TEMPO = float(sys.argv[5]) if len(sys.argv) > 5 else 1.12
def dec(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def segments(x, thr_db=-40, minsil=0.08):
    w = int(0.01 * SR); n = len(x) // w; e = np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1) + 1e-12); db = 20 * np.log10(e)
    sp = db > thr_db; segs = []; i = 0
    while i < n:
        if sp[i]:
            j = i
            while j < n and sp[j]: j += 1
            segs.append([i * w, j * w]); i = j
        else: i += 1
    # kurze Lücken (< minsil) zusammenlegen
    m = [segs[0]]
    for a, b in segs[1:]:
        if (a - m[-1][1]) / SR < minsil: m[-1][1] = b
        else: m.append([a, b])
    return m
x = dec(src); segs = segments(x)
pad = int(0.025 * SR)
parts = []; MAP = []; pos = 0
for k, (a, b) in enumerate(segs):
    a2 = max(0, a - pad); b2 = min(len(x), b + int(0.03 * SR)); seg = x[a2:b2].copy()
    f = int(0.006 * SR); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    parts.append(seg); MAP.append([a2 / SR, b2 / SR, pos / SR]); pos += len(seg)
    if k < len(segs) - 1:
        gap = (segs[k + 1][0] - b) / SR
        keep = 0.045 if gap > 0.28 else min(gap, 0.11)
        parts.append(np.zeros(int(keep * SR), np.float32)); pos += int(keep * SR)
y = np.concatenate(parts)
json.dump({'tempo': TEMPO, 'map': MAP}, open(out + '.map.json', 'w'))
p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-af', f'atempo={TEMPO}', '-f', 'f32le', '-'], input=y.tobytes(), capture_output=True).stdout
y = np.frombuffer(p, np.float32).copy()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', out], input=y.tobytes(), check=True)
# Alignment
segs2 = [[a / SR, b / SR] for a, b in segments(y, minsil=0.06)]
text = open(txt).read().replace('\n', ' ').strip()
sents = [s.strip() for s in re.split(r'(?<=[.?!:])["“”]?\s+(?=[„A-ZÄÖÜ0-9])', text) if s.strip()]
PR = lambda w: w.replace('M.E.G.', 'EmEeGee').replace('4', 'vier')
lens = np.array([len(re.sub(r'[^\wÄÖÜäöüß]', '', PR(s))) for s in sents], float)
n, m = len(segs2), len(sents)
dur = np.array([b - a for a, b in segs2]); total_sp = dur.sum(); rate = total_sp / lens.sum()
# DP: Sätze auf zusammenhängende Segmentgruppen verteilen (jeder Satz >= 1 Segment)
INF = 1e18; C = np.full((m + 1, n + 1), INF); B = np.zeros((m + 1, n + 1), int); C[0, 0] = 0
cs = np.concatenate([[0], np.cumsum(dur)])
for i in range(1, m + 1):
    for j in range(i, n - (m - i) + 1):
        for k in range(i - 1, j):
            if C[i - 1, k] >= INF: continue
            d = cs[j] - cs[k]; exp = lens[i - 1] * rate
            c = C[i - 1, k] + ((d - exp) / max(exp, 0.3)) ** 2
            if c < C[i, j]: C[i, j] = c; B[i, j] = k
out_s = []; j = n
for i in range(m, 0, -1):
    k = B[i, j]; out_s.append((sents[i - 1], segs2[k][0], segs2[j - 1][1], segs2[k:j])); j = k
out_s.reverse()
res = []
for s, a, b, sg in out_s:
    words = s.split(); wl = np.array([len(re.sub(r'[^\wÄÖÜäöüß]', '', PR(w))) + 1 for w in words], float)
    spd = sum(e - f for f, e in sg); cum = 0; wt = []
    # Wortzeiten über die Sprechzeit der Segmente verteilen
    def at(u):
        acc = 0
        for f, e in sg:
            if acc + (e - f) >= u: return f + (u - acc)
            acc += e - f
        return sg[-1][1]
    for w, l in zip(words, wl):
        t0 = at(cum / wl.sum() * spd); cum += l; t1 = at(cum / wl.sum() * spd); wt.append([w, round(t0, 3), round(t1, 3)])
    res.append({'text': s, 't0': round(a, 3), 't1': round(b, 3), 'words': wt})
json.dump({'dur': round(len(y) / SR, 3), 'sentences': res}, open(tl, 'w'), ensure_ascii=False, indent=1)
print('dur', round(len(y) / SR, 2), 'segs', n, 'sents', m)
for r in res: print(f"{r['t0']:6.2f}-{r['t1']:6.2f}  {r['text'][:70]}")
