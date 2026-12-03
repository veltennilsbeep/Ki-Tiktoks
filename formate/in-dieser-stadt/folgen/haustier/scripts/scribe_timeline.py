# Timeline aus den Scribe-Zeiten. Das Voice-over wird mit scripts/cut_by_scribe.py EXAKT nach diesem Modell geschnitten
# (Satz = [ST(erstes Wort) - HEAD, EN(letztes Wort) + TAIL], Sätze direkt aneinander, dann atempo 1,12).
import json, re
exec(open('plan/scribe_raw.py').read())
words = open('input/voiceover.md', encoding='utf-8').read().split(); T = 1.12; FPS = 30
HEAD, TAIL = 0.02, 0.05
out = []; cur = []; segs = []; pos = 0.0; first = 0
for k, w in enumerate(words):
    cur.append(k)
    if re.search(r'[.!?]$', w):
        a0, a1 = ST[cur[0]] - HEAD, EN[cur[-1]] + TAIL; segs.append((a0, a1))
        out.append([{'w': words[j], 'start': round((pos + ST[j] - a0) / T, 3), 'end': round((pos + EN[j] - a0) / T, 3)} for j in cur])
        pos += a1 - a0; cur = []
json.dump(segs, open('plan/cut_segments.json', 'w'))
S = [{'text': ' '.join(x['w'] for x in s), 'start': s[0]['start'], 'end': s[-1]['end'], 'f0': round(s[0]['start'] * FPS), 'f1': round(s[-1]['end'] * FPS), 'words': s} for s in out]
d = S[-1]['end']
json.dump({'duration': round(pos / T + 0.9, 2), 'audio': round(pos / T, 3), 'fps': FPS, 'sentences': S}, open('plan/timeline.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for i, s in enumerate(S): print(i, s['start'], s['end'], s['text'][:50])
