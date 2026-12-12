# Untertitel-Taktung ohne Voice-over: Lesetempo ~3,1 Wörter/s, Pausen an Satzzeichen
import json, re
START = 7.85
txt = open('plan/script.txt', encoding='utf-8').read().split()
t = START; words = []
extra = {'Regel': 0.15, 'Pfiff.': 0.3, 'Pfiff,': 0.1, 'erstarre.': 0.3, 'weg.': 0.35, 'zu.': 0.25, 'Gefahr.': 0.35, 'Zettel.': 0.25, 'Notausgang.': 0.35, 'an.': 0.3, 'Kommentare.': 0.6}
for w in txt:
    core = re.sub(r'[^\wäöüÄÖÜß]', '', w)
    d = 0.15 + 0.021 * len(core)
    words.append({'w': w, 's': round(t, 3), 'e': round(t + d, 3)})
    t += d
    if w[-1] in '.?!': t += 0.16
    elif w[-1] in ':': t += 0.16
    elif w[-1] == ',': t += 0.08
    t += extra.get(w, 0)
json.dump({'cuts': [], 'tempo': 1.0, 'words': words, 'dur': round(t, 3)}, open('plan/timeline.json', 'w'), ensure_ascii=False, indent=0)
print('Ende', round(t, 2), 'Wörter', len(words))
