# python3 scripts/provisional_tl.py <n> [sek_pro_silbe]  – vorläufige Timeline aus f<n>/SKRIPT.md (ohne Stimme), Tempo wie F8 (~5,1 Silben/s)
import json, re, sys
n = sys.argv[1]; SPS = float(sys.argv[2]) if len(sys.argv) > 2 else 0.196
txt = open(f'f{n}/SKRIPT.md').read().split('\n', 1)[1].strip()
sents = re.findall(r'[^.?!]+[.?!]', txt)
syl = lambda w: max(1, len(re.findall(r'[aeiouäöüy]+', w.lower())))
t = 0.0; out = []
for s in sents:
    ws = s.strip().split(); a = t; W = []
    for w in ws:
        d = max(0.17, syl(w) * SPS) + (0.06 if w.endswith(',') else 0)
        W.append({'w': w, 'start': round(t, 3), 'end': round(t + d - 0.02, 3)}); t += d
    out.append({'text': s.strip(), 'start': W[0]['start'], 'end': W[-1]['end'], 'words': W}); t += 0.12
TL = {'provisional': True, 'fps': 30, 'sentences': out, 'duration': round(out[-1]['end'] + 0.25, 2)}
json.dump(TL, open(f'f{n}/plan/timeline.json', 'w'), ensure_ascii=False, indent=0)
for i, s in enumerate(out): print(i, round(s['start'], 2), s['text'])
print('Dauer', TL['duration'])
