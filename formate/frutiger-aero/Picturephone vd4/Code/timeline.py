# Wortzeiten (ElevenLabs Scribe, Rohaudio) -> Pausen kürzen + Tempo -> timeline.json  (Folge 4 Picturephone)
import json
from words_raw import W
MAXGAP, KEEP, TEMPO, LEAD = 0.2, 0.14, 1.10, 0.15
keep = []
cur_s = max(0.0, W[0][1] - LEAD); cur_e = W[0][2]
for (_, s, e) in W[1:]:
    if s - cur_e > MAXGAP: keep.append((cur_s, cur_e + KEEP / 2)); cur_s = s - KEEP / 2
    cur_e = e
keep.append((cur_s, cur_e + 0.6))
def remap(t):
    acc = 0.0
    for (a, b) in keep:
        if t <= b: return (acc + max(0.0, t - a)) / TEMPO
        acc += b - a
    return acc / TEMPO
total = sum(b - a for a, b in keep) / TEMPO
words = [{"w": w, "t": round(remap(s), 3), "e": round(remap(e), 3)} for (w, s, e) in W]
NUM = {'neunzehnhundertachtzig': '1980', 'zweihundertfünfzig': '250', 'Neunzehnhundertvierundsechzig': '1964', 'Neunzehnhundertsiebzig': '1970',
       'Achtunddreißig': '38', 'acht': '8', 'hundertsechzig': '160', 'dreißig': '30', 'dreiunddreißig': '33', 'Neunzehnhundertdreiundsiebzig': '1973',
       'fünfzigsten': '50.'}
subs = []; i = 0
while i < len(W):
    w = W[i][0]
    if w == 'eine' and W[i+1][0] == 'Million': subs.append({"w": "1", "t": words[i]["t"]}); subs.append({"w": "Mio.", "t": words[i+1]["t"]}); i += 2; continue
    if w == 'fünfhundert' and W[i+1][0] == 'Millionen': subs.append({"w": "500", "t": words[i]["t"]}); subs.append({"w": "Mio.", "t": words[i+1]["t"]}); i += 2; continue
    if w == 'hundertsechzig' and W[i+1][0] == 'Dollar': subs.append({"w": "160 $", "t": words[i]["t"]}); i += 2; continue
    subs.append({"w": NUM.get(w, w), "t": words[i]["t"]}); i += 1
def nth(word, n=1):
    k = 0
    for i, x in enumerate(W):
        if x[0] == word:
            k += 1
            if k == n: return i
SEG = [("hook", 0), ("vision", nth("So")), ("spiegel", nth("Spiegel")), ("trick", nth("Trick:") - 1), ("labor", nth("Neunzehnhundertvierundsechzig")),
       ("pitt", nth("Neunzehnhundertsiebzig")), ("bruch", nth("Doch")), ("ende", nth("Nach", 1) if W[nth("Nach",1)+1][0]=='einem' else nth("Nach", 2)),
       ("heute", nth("heute?") - 1), ("ironie", nth("Ironie:") - 1)]
T = lambda i: words[i]["t"]
segs = []
for k, (name, i0) in enumerate(SEG):
    st = 0.0 if k == 0 else round(T(i0) - 0.12, 3)
    en = round(total + 0.4, 3) if k == len(SEG) - 1 else round(T(SEG[k + 1][1]) - 0.12, 3)
    segs.append({"name": name, "start": st, "end": en})
json.dump({"words": subs, "raw": words, "segments": segs, "keep": keep, "tempo": TEMPO, "duration": round(total + 0.4, 3)}, open("/home/claude/pp/timeline.json", "w"), ensure_ascii=False, indent=1)
for s in segs: print(f"{s['name']:8s} {s['start']:6.2f} – {s['end']:6.2f}  ({s['end']-s['start']:.2f}s)")
print("Gesamt", round(total + 0.4, 2))
for s in segs:
    t = s['start']; k = 0
    while t < s['end'] - 0.05:
        ws = [x['w'] for x in words if t <= x['t'] < min(t + 1.5, s['end'])]
        print(f"  {s['name']}#{k} {t:5.1f}: {' '.join(ws)}"); t += 1.5; k += 1
