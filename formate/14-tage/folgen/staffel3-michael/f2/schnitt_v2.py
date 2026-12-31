# Tag 2 v2 (Nils 31.12.): ganze Sätze an Satzgrenzen rausschneiden, alte Bilder wiederverwenden.
# Schreibt plan/schnitt_v2.json (Bild-Zuordnung neu -> alt), plan/timeline_v2.json, audio/voiceover_v2.wav
import json, math, subprocess
T = json.load(open('plan/timeline.json')); SN = T['sentences']; FPS = 30; NF = round(T['duration'] * FPS)
RAUS = [9, 18, 19, 20, 22, 27, 28, 29, 30, 31, 35, 36, 37]   # Stock-Satz, Tee-Plan, „Noch eingepackt“, Gänsehaut, Günther-Tollwut, Hühner-Schlange, Lücke/Pfeifen
first = lambda i: 0 if i == 0 else (math.ceil((SN[i]['start'] - 0.04) * FPS) if i < len(SN) else NF)
cuts = []
for i in sorted(RAUS):
    a, b = first(i), first(i + 1)
    if cuts and cuts[-1][1] == a: cuts[-1][1] = b
    else: cuts.append([a, b])
keep = [f for f in range(NF) if not any(a <= f < b for a, b in cuts)]
def m(t):   # alte Zeit -> neue Zeit (None, wenn rausgeschnitten)
    f = t * FPS; rem = 0
    for a, b in cuts:
        if f >= b: rem += b - a
        elif f >= a: return None
    return (f - rem) / FPS
NT = {'fps': FPS, 'sentences': []}
for i, s in enumerate(SN):
    if i in RAUS: continue
    ws = [{'w': w['w'], 'start': round(m(w['start']), 3), 'end': round(m(min(w['end'], first(i + 1) / FPS - 1e-3)), 3)} for w in s['words']]
    NT['sentences'].append({'text': s['text'], 'start': ws[0]['start'], 'end': ws[-1]['end'], 'words': ws, 'alt': i})
NT['duration'] = round(len(keep) / FPS, 3)
json.dump(NT, open('plan/timeline_v2.json', 'w'), ensure_ascii=False, indent=0)
json.dump({'cuts_frames': cuts, 'map': keep}, open('plan/schnitt_v2.json', 'w'))
# Stimme: behaltene Abschnitte aneinander (5-ms-Blenden)
segs = []; t = 0
for a, b in cuts: segs.append((t, a / FPS)); t = b / FPS
segs.append((t, NF / FPS))
fc = ''.join(f'[0:a]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.005,afade=t=out:st={max(0, b - a - 0.005):.4f}:d=0.005[s{i}];' for i, (a, b) in enumerate(segs))
fc += ''.join(f'[s{i}]' for i in range(len(segs))) + f'concat=n={len(segs)}:v=0:a=1[o]'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/voiceover_cut.wav', '-filter_complex', fc, '-map', '[o]', '-ar', '48000', 'audio/voiceover_v2.wav'], check=True)
print('Schnitte (Bilder):', cuts, '| neu', len(keep), 'Bilder =', NT['duration'], 's | letztes Wort endet', NT['sentences'][-1]['end'])
