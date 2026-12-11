# Vorläufige Timeline aus Scribe-Wortzeiten (simulierter Pausen-Schnitt + Tempo 1,12), bis das echte Audio da ist
import json, re
exec(open('plan/scribe_raw.py').read())
words = open('input/voiceover.md', encoding='utf-8').read().split(); T = 1.12
out = []; t = 0.0; cur = []; prev_end = None
for k, w in enumerate(words):
    if prev_end is not None:
        gap = ST[k] - prev_end; endsent = re.search(r'[.!?]$', words[k - 1]); comma = re.search(r'[,:]$', words[k - 1])
        t += min(gap, 0.035 if endsent else (0.12 if comma else gap))
    s = t; t += (EN[k] - ST[k]) * (0.75 if re.search(r'[.!?,:]$', w) else 1.0); prev_end = EN[k]
    cur.append({'w': w, 'start': round(s / T, 3), 'end': round(t / T, 3)})
    if re.search(r'[.!?]$', w): out.append(cur); cur = []
S = [{'text': ' '.join(x['w'] for x in ws), 'start': ws[0]['start'], 'end': ws[-1]['end'], 'f0': round(ws[0]['start'] * 30), 'f1': round(ws[-1]['end'] * 30), 'words': ws} for ws in out]
json.dump({'provisional': True, 'duration': round(t / T + 0.9, 2), 'audio': round(t / T, 3), 'fps': 30, 'sentences': S}, open('plan/timeline.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for i, s in enumerate(S): print(i, s['start'], s['end'], s['text'][:55])
print('Dauer', round(t / T, 2))
