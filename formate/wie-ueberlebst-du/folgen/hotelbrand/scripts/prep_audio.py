# Voice-over vorbereiten: Satzpausen Satz für Satz wegschneiden (Sprache selbst bleibt unverändert),
# Wort-Zeitstempel auf das geschnittene Audio umrechnen -> audio/voiceover_cut.wav + plan/timeline.json
# Aufruf: python3 scripts/prep_audio.py audio/voiceover_normal.mp3
import sys, json, subprocess, numpy as np
SR = 48000
src = sys.argv[1]
raw = subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
x = np.frombuffer(raw, np.float32).copy()
W = json.load(open('plan/words_raw.json'))

win = int(0.01*SR)
def rms_db(a, b):
    seg = x[max(0,int(a*SR)):max(int(a*SR)+1,int(b*SR))]
    return 20*np.log10(np.sqrt(np.mean(seg**2))+1e-9)
TH = -42
def last_loud(a, b):   # letzter lauter 10-ms-Block in [a,b]
    t = b
    while t > a:
        if rms_db(t-0.01, t) > TH: return t
        t -= 0.005
    return a
def first_loud(a, b):
    t = a
    while t < b:
        if rms_db(t, t+0.01) > TH: return t
        t += 0.005
    return b

# Satzgrenzen: Wort endet auf . ! ? oder ":" (Option X:)
cuts = []   # (cut_from, cut_to) in Originalzeit – deckungsgleich mit plan/timeline_est.json (Bild wird danach gerendert)
warn = []
for i in range(len(W)-1):
    w, n = W[i], W[i+1]
    if not w['w'][-1] in '.!?:': continue
    target = 0.10 if w['w'].endswith(':') else (0.12 if n['w'].startswith('Option') else 0.08)
    gap = n['s'] - w['e']
    if gap <= target: continue
    a0, b0 = w['e'] + target/2, n['s'] - target/2
    # Sicherheitscheck: im weggeschnittenen Bereich darf keine Sprache liegen
    if rms_db(a0, a0+0.03) > TH or rms_db(b0-0.03, b0) > TH: warn.append((w['w'], n['w'], round(rms_db(a0,a0+0.03),1), round(rms_db(b0-0.03,b0),1)))
    cuts.append((a0, b0))
# Schneiden ohne Längenverlust: kurze Aus-/Einblendung an jeder Schnittstelle (liegt in der Stille)
fd = int(0.006*SR); parts = []; pos = 0
for a0, b0 in cuts:
    seg = x[pos:int(a0*SR)].copy(); seg[-fd:] *= np.linspace(1,0,fd); parts.append(seg); pos = int(b0*SR)
    nxt_end = min(len(x), pos+fd); x[pos:nxt_end] *= np.linspace(0,1,nxt_end-pos)
parts.append(x[pos:]); y = np.concatenate(parts)
def remap(t):
    shift = 0.0
    for a, b in cuts:
        if t >= b: shift += (b - a)
        elif t > a: return a - shift
    return t - shift
words = [{'w':w['w'],'s':round(remap(w['s']),3),'e':round(remap(w['e']),3)} for w in W]
# Sätze
sents = []; cur = []
for w in words:
    cur.append(w)
    if w['w'][-1] in '.!?': sents.append({'text':' '.join(c['w'] for c in cur),'s':cur[0]['s'],'e':cur[-1]['e']}); cur = []
if cur: sents.append({'text':' '.join(c['w'] for c in cur),'s':cur[0]['s'],'e':cur[-1]['e']})
dur = len(y)/SR
json.dump({'words':words,'sentences':sents,'duration':round(dur,3),'cuts':[[round(a,3),round(b,3)] for a,b in cuts]},
          open('plan/timeline.json','w'), ensure_ascii=False, indent=1)
import wave
pcm = (np.clip(y, -1, 1)*32767).astype(np.int16)
with wave.open('audio/voiceover_cut.wav','wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
print('Warnungen:', warn)
print(f'Original {len(x)/SR:.2f}s -> geschnitten {dur:.2f}s, {len(cuts)} Schnitte, {len(sents)} Sätze')
for s in sents: print(f"{s['s']:6.2f}-{s['e']:6.2f}  {s['text']}")
