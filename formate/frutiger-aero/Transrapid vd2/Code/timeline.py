# Wortzeiten (ElevenLabs-Transkription, Rohaudio) -> Pausen kürzen + Tempo -> timeline.json
import json
from words_raw import W
MAXGAP, KEEP, TEMPO, LEAD = 0.2, 0.14, 1.10, 0.15
# Behaltene Rohaudio-Abschnitte: Sprache + auf KEEP gekürzte Pausen
keep = []  # (raw_start, raw_end)
cur_s = max(0.0, W[0][1] - LEAD); cur_e = W[0][2]
for (_, s, e) in W[1:]:
    gap = s - cur_e
    if gap > MAXGAP:
        keep.append((cur_s, cur_e + KEEP / 2)); cur_s = s - KEEP / 2
    cur_e = e
keep.append((cur_s, cur_e + 0.6))
def remap(t):
    acc = 0.0
    for (a, b) in keep:
        if t <= b: return (acc + max(0.0, t - a)) / TEMPO
        acc += b - a
    return acc / TEMPO
total = sum(b - a for a, b in keep) / TEMPO
words = [{"w": w, "t": round(remap(s), 3)} for (w, s, e) in W]
NUM = {'zehn': '10', 'zehn.': '10.', 'fünfundvierzig': '45', 'neunzehnhundertvierundachtzig': '1984', 'zweitausendsechs': '2006', 'Dreiundzwanzig': '23', 'zweitausendacht': '2008', 'zweitausendvier': '2004'}
subs = []
i = 0
while i < len(W):
    w = W[i][0]
    if w == 'eins' and W[i+1][0] == 'Komma': subs.append({"w": "1,85", "t": words[i]["t"]}); i += 3; continue
    if w == 'drei' and W[i+1][0] == 'Komma': subs.append({"w": "3,4", "t": words[i]["t"]}); i += 3; continue
    if w == 'vierhunderteinunddreißig': subs.append({"w": "431", "t": words[i]["t"]}); subs.append({"w": "km/h.", "t": words[i+1]["t"]}); i += 4; continue
    subs.append({"w": NUM.get(w, w), "t": words[i]["t"]}); i += 1
idx = {w: i for i, w in enumerate([x[0] for x in W])}
def T(i): return words[i]["t"]
# Abschnitte (Wortindex des ersten Wortes) -> Szenen
def nth(word, n=1):
    k = 0
    for i, x in enumerate(W):
        if x[0] == word:
            k += 1
            if k == n: return i
SEG = [("hook", 0), ("vision", nth("So")), ("trick", nth("Trick:") - 1), ("labor", nth("Keine")), ("nebel", nth("Doch")), ("bruch", nth("Bayern", 2)), ("shanghai", nth("heute?") - 1)]
segs = []
for k, (name, i0) in enumerate(SEG):
    st = 0.0 if k == 0 else round(T(i0) - 0.12, 3)
    en = round(total + 0.4, 3) if k == len(SEG) - 1 else round(T(SEG[k + 1][1]) - 0.12, 3)
    segs.append({"name": name, "start": st, "end": en})
json.dump({"words": subs, "raw": words, "segments": segs, "keep": keep, "tempo": TEMPO, "duration": round(total + 0.4, 3)}, open("/home/claude/aero/timeline.json", "w"), ensure_ascii=False, indent=1)
for s in segs: print(f"{s['name']:9s} {s['start']:6.2f} – {s['end']:6.2f}  ({s['end']-s['start']:.2f}s)  erstes Wort: {words[[x[1] for x in SEG if x[0]==s['name']][0]]['w']}")
print("Gesamt", round(total + 0.4, 2))
