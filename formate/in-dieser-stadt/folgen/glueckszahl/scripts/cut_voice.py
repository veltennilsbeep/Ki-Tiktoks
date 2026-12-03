# Voice-over: Satzpausen fast komplett schneiden (Ian: "zack, zack, zack"), Komma-Pausen kürzen,
# dann tonhöhenneutral beschleunigen (atempo). Erzeugt audio/voiceover.wav + plan/timeline.json
import subprocess, re, json, sys
SRC, OUT, TEMPO = 'audio/voiceover_raw.mp3', 'audio/voiceover.wav', float(sys.argv[1]) if len(sys.argv) > 1 else 1.12
SENT_GAP, PARA_GAP, COMMA_MAX = 0.035, 0.06, 0.12
# Fünf-Sekunden-Folge: beim Zählen (Eins … Fünf) kurze, hörbare Pausen lassen; vor dem Keller kurz durchatmen
SPECIAL = {16: 0.15, 17: 0.12, 22: 0.15, 30: 0.12, 33: 0.15}  # Glückszahl: kurz durchatmen vor Stadtfest, Hauptgewinn, Erkenntnis, Hundert, Rückblende
exec(open('plan/scribe_raw.py').read())
txt = open('input/voiceover.md', encoding='utf-8').read().strip()
paras = [p.split() for p in txt.split('\n\n')]
words = [w for p in paras for w in p]; para_end = set(); n = 0
for p in paras: n += len(p); para_end.add(n - 1)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SRC], capture_output=True, text=True).stdout)
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', SRC, '-af', 'silencedetect=noise=-40dB:d=0.06', '-f', 'null', '-'], capture_output=True, text=True).stderr
ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
sil = []; i = 0
if se and (not ss or se[0] < ss[0]): sil.append((0.0, se[0])); se = se[1:]
for a, b in zip(ss, se): sil.append((a, b))
if len(ss) > len(se): sil.append((ss[-1], dur))
# Satzgrenzen: Satzende = Wort mit . ! ?
sent_last = [k for k, w in enumerate(words) if re.search(r'[.!?]$', w)]
sent_first = [0] + [k + 1 for k in sent_last[:-1]]
# Für jede Satzgrenze die Stille finden, die dem Scribe-Start des nächsten Satzes am nächsten liegt (lange Stille bevorzugt)
gaps = []
for k in sent_first[1:]:
    st = ST[k]; cand = [s for s in sil if s[1] - s[0] > 0.2]
    best = min(cand, key=lambda s: abs(s[1] - st)); gaps.append(best)
assert len(set(gaps)) == len(gaps), 'Satzgrenzen doppelt'
lead = sil[0][1] if sil[0][0] == 0 else 0
# Echte Satzintervalle
real = []; starts = [lead] + [g[1] for g in gaps]; ends = [g[0] for g in gaps] + [sil[-1][0] if sil[-1][1] >= dur - 0.01 else dur]
for a, b in zip(starts, ends): real.append((a, b))
# Wortanfänge pro Satz linear von Scribe auf echte Zeiten abbilden
wstart = [0.0] * len(words)
for si, (f, l) in enumerate(zip(sent_first, sent_last)):
    s0 = ST[f]; s1 = ST[sent_first[si + 1]] if si + 1 < len(sent_first) else EN[-1] + 0.1
    r0, r1 = real[si][0], (real[si + 1][0] if si + 1 < len(real) else real[si][1] + 0.1)
    for k in range(f, l + 1): wstart[k] = r0 + (ST[k] - s0) * (r1 - r0) / (s1 - s0)
# Behalten-Intervalle
keep = []; cur = max(0, lead - 0.015)
for si, g in enumerate(gaps):
    gap = PARA_GAP if sent_last[si] in para_end else SENT_GAP
    if si in SPECIAL: gap = SPECIAL[si]
    keep.append((cur, g[0] + gap * 0.6)); cur = g[1] - gap * 0.4
keep.append((cur, ends[-1] + 0.12))
# Komma-/Doppelpunkt-Pausen innerhalb von Sätzen kürzen
inner = [s for s in sil if s[1] - s[0] > COMMA_MAX + 0.03 and s not in gaps and s[0] > lead + 0.01 and s[1] < ends[-1]]
k2 = []
for a, b in keep:
    segs = [(a, b)]
    for s in inner:
        nxt = []
        for x, y in segs:
            if s[0] > x and s[1] < y: cut0 = s[0] + COMMA_MAX * 0.6; cut1 = s[1] - COMMA_MAX * 0.4; nxt += [(x, cut0), (cut1, y)]
            else: nxt.append((x, y))
        segs = nxt
    k2 += segs
keep = k2
def mapt(t):  # Rohzeit -> geschnittene Zeit
    acc = 0
    for a, b in keep:
        if t < a: return acc
        if t <= b: return acc + t - a
        acc += b - a
    return acc
# ffmpeg: Segmente mit 6-ms-Fades zusammensetzen, dann atempo
fc = ''.join(f'[0:a]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st={max(0,b-a-0.006):.4f}:d=0.006[s{i}];' for i, (a, b) in enumerate(keep))
fc += ''.join(f'[s{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1,atempo={TEMPO},aresample=48000[out]'
subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', SRC, '-filter_complex', fc, '-map', '[out]', '-ac', '1', OUT], check=True)
total = sum(b - a for a, b in keep) / TEMPO
# Timeline
FPS = 30; out = []
for si, (f, l) in enumerate(zip(sent_first, sent_last)):
    ws = []
    for k in range(f, l + 1):
        st = mapt(wstart[k]) / TEMPO
        en = (mapt(wstart[k + 1]) / TEMPO - 0.02) if k < l else mapt(real[si][1]) / TEMPO
        ws.append({'w': words[k], 'start': round(st, 3), 'end': round(max(en, st + 0.05), 3)})
    out.append({'text': ' '.join(words[f:l + 1]), 'start': ws[0]['start'], 'end': ws[-1]['end'], 'f0': round(ws[0]['start'] * FPS), 'f1': round(ws[-1]['end'] * FPS), 'words': ws})
for i in range(len(out) - 1):
    if out[i]['end'] > out[i + 1]['start'] - 0.01: out[i]['end'] = out[i]['words'][-1]['end'] = round(out[i + 1]['start'] - 0.02, 3); out[i]['f1'] = round(out[i]['end'] * FPS)
json.dump({'provisional': False, 'tempo': TEMPO, 'duration': round(total + 0.9, 2), 'audio': round(total, 3), 'fps': FPS, 'sentences': out}, open('plan/timeline.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'Roh {dur:.2f}s -> geschnitten {sum(b-a for a,b in keep):.2f}s -> mit atempo {TEMPO}: {total:.2f}s, {len(keep)} Segmente')
for s in out: print(f"{s['start']:6.2f} {s['end']:6.2f}  {s['text'][:60]}")
