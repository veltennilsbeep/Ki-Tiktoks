# Vorläufige Timeline (geschätzt 0,29 s/Wort + 0,06 s Satzpause), bis die echte Stimme da ist
import json, re
txt = open('plan/skript.txt').read().strip()
sents = [s.strip() for s in re.split(r'(?<=[.!?:…“])\s+(?=[A-ZÄÖÜ„])', txt) if s.strip()]
t = 0.0; out = []
for s in sents:
    ws = s.split(); words = []
    for w in ws: d = 0.22 + 0.025 * len(w); words.append({'w': w, 'start': round(t, 3), 'end': round(t + d, 3)}); t += d
    out.append({'text': s, 'start': words[0]['start'], 'end': words[-1]['end'], 'words': words}); t += 0.06
json.dump({'provisional': True, 'fps': 30, 'sentences': out, 'duration': round(t + 0.2, 3)}, open('plan/timeline.json', 'w'), ensure_ascii=False, indent=0)
for i, s in enumerate(out): print(i, round(s['start'], 2), s['text'])
print('dauer', round(t, 1))
