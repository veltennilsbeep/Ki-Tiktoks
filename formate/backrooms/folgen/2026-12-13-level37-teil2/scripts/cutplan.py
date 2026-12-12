# Pausenschnitt-Plan aus Wort-Zeiten: entfernt Stille, berechnet neue Wortzeiten (nach atempo)
import json, sys
TEMPO = 1.12
W = []
for ln in open('plan/words_raw.txt', encoding='utf-8'):
    p = ln.split();
    if len(p) == 3: W.append([p[0], float(p[1]), float(p[2])])
cuts = []  # (start, end) im Original
for i in range(len(W) - 1):
    a, b = W[i], W[i + 1]; gap = b[1] - a[2]; w = a[0]
    # Ziel-Pause (vor dem Tempo)
    if w.endswith(('.', '?', '!')): tgt = 0.06
    elif w.endswith(':'): tgt = 0.14
    elif w.endswith(','): tgt = 0.10
    else: tgt = 0.05
    # dramatische Ausnahmen (bewusst stehen lassen)
    if w in ('Dann:',): tgt = 0.28
    if gap > tgt + 0.02:
        s = a[2] + min(0.04, tgt * 0.6); e = b[1] - max(0.0, tgt - min(0.04, tgt * 0.6))
        if e > s: cuts.append((s, e))
def mapt(t):
    rem = sum(min(e, t) - s for s, e in cuts if t > s)
    return (t - rem) / TEMPO
words = [{'w': w, 's': round(mapt(s), 3), 'e': round(mapt(e), 3)} for w, s, e in W]
json.dump({'cuts': cuts, 'tempo': TEMPO, 'words': words, 'dur': round(mapt(83.69), 3)}, open('plan/timeline.json', 'w'), ensure_ascii=False, indent=0)
print('Dauer', round(mapt(83.69), 2), 'Schnitte', len(cuts))
for x in words: print(f"{x['s']:7.2f} {x['w']}")
