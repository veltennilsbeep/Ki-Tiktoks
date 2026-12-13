# Voice-over-Plan: Intro-Sätze an feste Roulette-Momente, Geschichte mit Pausenschnitt + atempo ab dem Schnitt ins Bad.
# Schreibt plan/timeline.json (Wortzeiten im Video) und plan/vo_segments.json (welche Stücke wohin).
import json
TEMPO = 1.0
RL = {'sel': 3.75, 'rise0': 5.1, 'push1': 9.35}
W = []
_J = json.load(open('plan/words.json', encoding='utf-8'))
_J = _J['words'] if isinstance(_J, dict) else _J
for x in _J:
    tx = x.get('text', '')
    if x.get('type', 'word') != 'word' or tx.startswith('[') or tx.endswith(']'): continue
    W.append([tx, float(x['start']), float(x['end'])])
iStory = next(i for i, w in enumerate(W) if w[0] == 'cooked.') + 1
# Wortenden an echten Pausen der Aufnahme ausrichten (Zeitstempel-Enden sind etwas zu spät)
import subprocess, numpy as np
_b = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/voiceover.mp3', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
_x = np.frombuffer(_b, np.float32); _e = np.array([np.sqrt((_x[i:i + 160] ** 2).mean()) for i in range(0, len(_x) - 160, 160)]); _act = _e > _e.max() * 0.06
GAPS = []; i = 0
while i < len(_act):
    if not _act[i]:
        j = i
        while j < len(_act) and not _act[j]: j += 1
        if (j - i) * 0.01 >= 0.12: GAPS.append((i * 0.01, j * 0.01))
        i = j
    else: i += 1
for k in range(len(W) - 1):
    for g0, g1 in GAPS:
        if W[k][1] < g0 < W[k][2] and g1 >= W[k + 1][1] - 0.15: W[k][2] = g0 + 0.03; break
intro, story = W[:iStory], W[iStory:]
# Intro: gleiche Stimme (Daniel, eleven_v4), Anfang der Aufnahme unverändert ab 0,1 s
INTRO_AT = 0.1
segs = [{'src': [0, W[iStory - 1][2] + 0.15], 'at': INTRO_AT, 'tempo': 1.0, 'file': 'audio/voiceover.mp3'}]
iw = [{'w': w, 's': round(INTRO_AT + a, 3), 'e': round(INTRO_AT + b, 3)} for w, a, b in intro]
# Geschichte: Pausen kürzen
S0 = story[0][1] - 0.03; END = story[-1][2] + 0.25
keep = []; cur = S0
for i in range(len(story) - 1):
    a, b = story[i], story[i + 1]; gap = b[1] - a[2]; w = a[0]
    if w.endswith(('.', '?', '!')): tgt = 0.26
    elif w.endswith(':'): tgt = 0.24
    elif w.endswith(','): tgt = 0.10
    else: tgt = 0.05
    if w in ('Dann:',): tgt = 0.3
    if w == 'Pfiff.': tgt = 0.35
    if w in ('zu.', 'weg.'): tgt = 0.18
    if w in ('Kichern.', 'Stille.', 'immer.', 'gehört.', 'unter.', 'Dunkelheit.'): tgt = 0.4
    if w in ('Dann:',): tgt = 0.2
    if gap > tgt + 0.02:
        s = a[2] + min(0.04, tgt * 0.6); e = b[1] - (tgt - min(0.04, tgt * 0.6))
        if e > s: keep.append([cur, s]); cur = e
keep.append([cur, END])
STORY0 = RL['push1'] + 0.15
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
