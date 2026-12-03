# Vorläufige Timeline (bis die echte Stimme da ist): Wortlängen geschätzt aus Silben/Zeichen.
# Gleiches Format wie scripts/align.py -> plan/timeline.json
import json, re
txt = open('input/voiceover.md', encoding='utf-8').read().strip()
sents = [s.strip() for s in re.split(r'(?<=[.!?])\s+|\n+', txt) if s.strip()]
t = 0.12; out = []; FPS = 30
for s in sents:
    words = s.split(); ws = []
    for w in words:
        core = re.sub(r'[^\wäöüÄÖÜß-]', '', w)
        d = 0.085 + 0.047 * len(core)
        ws.append({'w': w, 'start': round(t, 3), 'end': round(t + d, 3)}); t += d + 0.015
        if w.endswith(',') or w.endswith(':'): t += 0.09
    out.append({'text': s, 'start': ws[0]['start'], 'end': ws[-1]['end'], 'words': ws}); t += 0.08
for s in out:
    s['f0'] = round(s['start'] * FPS); s['f1'] = round(s['end'] * FPS)
json.dump({'provisional': True, 'duration': round(t + 0.6, 2), 'fps': FPS, 'sentences': out}, open('plan/timeline.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'Sätze, Dauer', round(t, 1))
for i, s in enumerate(out): print(i, s['start'], s['end'], s['text'][:50])
