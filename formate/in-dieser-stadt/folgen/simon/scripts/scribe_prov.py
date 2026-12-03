# Vorläufige Timeline aus Scribe-Zeiten: Satzpausen auf 0.035 s, Komma-Pausen max 0.12 s, atempo 1.12
import json, re
exec(open('plan/scribe_raw.py').read())
words = open('input/voiceover.md', encoding='utf-8').read().split()
T = 1.12; out = []; cur = []; acc = 0.0; prev_end = None; FPS = 30
for k, w in enumerate(words):
    a, b = ST[k], EN[k]
    if prev_end is None: acc = 0.05 - a
    else:
        gap = a - prev_end; endsent = re.search(r'[.!?]$', words[k - 1])
        lim = 0.035 if endsent else 0.12
        if gap > lim: acc -= gap - lim
    cur.append({'w': w, 'start': round((a + acc) / T, 3), 'end': round((b + acc) / T, 3)}); prev_end = b
    if re.search(r'[.!?]$', w):
        out.append({'text': ' '.join(x['w'] for x in cur), 'start': cur[0]['start'], 'end': cur[-1]['end'], 'f0': round(cur[0]['start'] * FPS), 'f1': round(cur[-1]['end'] * FPS), 'words': cur}); cur = []
d = out[-1]['end']
json.dump({'provisional': True, 'duration': round(d + 0.9, 2), 'audio': d, 'fps': FPS, 'sentences': out}, open('plan/timeline.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('Dauer', round(d, 2))
for i, s in enumerate(out): print(i, s['start'], s['end'], s['text'][:50])
