# Voice-over-Plan: Intro-Sätze an feste Roulette-Momente, Geschichte mit Pausenschnitt + atempo ab dem Schnitt ins Bad.
# Schreibt plan/timeline.json (Wortzeiten im Video) und plan/vo_segments.json (welche Stücke wohin).
import json
TEMPO = 1.12
RL = {'sel': 4.15, 'rise0': 5.25, 'push1': 7.75}
W = []
for ln in open('plan/words_raw2.txt', encoding='utf-8'):
    p = ln.split()
    if len(p) == 3: W.append([p[0], float(p[1]), float(p[2])])
iStory = 11  # erstes "Du"
intro, story = W[:iStory], W[iStory:]
# Intro: drei Stücke, jeweils schneller abgespielt und an feste Zeiten gelegt
IA = [0.30, RL['sel'] + 0.02, RL['rise0'] + 0.05]
groups = [intro[0:5], intro[5:7], intro[7:11]]
segs, iw = [], []
for g, at in zip(groups, IA):
    a, b = g[0][1] - 0.03, g[-1][2] + 0.06
    segs.append({'src': [a, b], 'at': at, 'tempo': TEMPO})
    for w, s, e in g: iw.append({'w': w, 's': round(at + (s - a) / TEMPO, 3), 'e': round(at + (e - a) / TEMPO, 3)})
# Geschichte: Pausen kürzen
S0 = story[0][1] - 0.03; END = story[-1][2] + 0.25
keep = []; cur = S0
for i in range(len(story) - 1):
    a, b = story[i], story[i + 1]; gap = b[1] - a[2]; w = a[0]
    if w.endswith(('.', '?', '!')): tgt = 0.07
    elif w.endswith(':'): tgt = 0.15
    elif w.endswith(','): tgt = 0.10
    else: tgt = 0.05
    if w in ('Dann:',): tgt = 0.3
    if w == 'Pfiff.': tgt = 0.35
    if w in ('weg.', 'zu.', 'erstarre.', 'Gefahr.'): tgt = 0.2
    if gap > tgt + 0.02:
        s = a[2] + min(0.04, tgt * 0.6); e = b[1] - (tgt - min(0.04, tgt * 0.6))
        if e > s: keep.append([cur, s]); cur = e
keep.append([cur, END])
STORY0 = RL['push1'] + 0.1
def mapt(t):
    acc = 0.0
    for a, b in keep:
        if t <= b: return STORY0 + (acc + max(0, t - a)) / TEMPO
        acc += b - a
    return STORY0 + acc / TEMPO
words = [{'w': w, 's': round(mapt(s), 3), 'e': round(mapt(e), 3)} for w, s, e in story]
dur = mapt(END)
json.dump({'tempo': TEMPO, 'words': words, 'intro': iw, 'dur': round(dur, 3)}, open('plan/timeline.json', 'w'), ensure_ascii=False, indent=0)
json.dump({'intro': segs, 'story': {'keep': keep, 'at': STORY0, 'tempo': TEMPO}}, open('plan/vo_segments.json', 'w'), indent=0)
print('Geschichte endet', round(dur, 2), 'Stücke', len(keep))
for x in iw: print(f"  intro {x['s']:6.2f} {x['w']}")
