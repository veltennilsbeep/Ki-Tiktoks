# Pausen eng schneiden (Ian 01.12.: „tak, tak, tak“), danach atempo 1.1; Wortzeiten neu abbilden und pro Satz neu verteilen
import json, re, subprocess
VO = '../audio/voiceover_raw.mp3'   # Adam normal, ohne Pitch (Nils 06.12.)
TEMPO = 1.1
TL = json.load(open('plan/timeline_lang.json')); S = TL['sentences']
L = open('plan/silence.txt').read()
sil = list(zip([float(x) for x in re.findall(r'silence_start: ([\d.]+)', L)], [float(x) for x in re.findall(r'silence_end: ([\d.]+)', L)]))
words = [w for s in S for w in s['words']]
SAD = 1e9                                          # keine längeren Pausen (spannend/lustig)
def gap_for(a, b):
    # Welches Wort endet vor dieser Pause? Satzende -> 0.04 (Wahrheit 0.18), Komma -> 0.05, sonst 0.05
    prev = [w for w in words if w['start'] < a + 0.05]
    p = prev[-1]['w'] if prev else '.'
    end = bool(re.search(r'[.?!:]["“]?$', p)); comma = p.endswith(',')
    if a >= SAD: return 0.18 if end else 0.08
    # Tierschule: Hugos Faultier-Sätze („Die … Wand …“, „Die Wand … hat … den Pokal.“) behalten ihre langsamen Pausen
    si = max([i for i, s in enumerate(S) if s['words'][0]['start'] <= a + 0.05] or [0])
    if si in (9, 52) and not (end and si == 9 and a > S[9]['words'][-1]['end'] - 0.05): return min(b - a, 0.45)
    if p.endswith('Na?'): return 0.22
    if p == 'zurück.' : return 0.28
    return 0.04 if end else 0.05
cuts = []
for a, b in sil:
    g = gap_for(a, b)
    if b - a > g + 0.01: cuts.append((a + g / 2, b - g / 2))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VO], capture_output=True, text=True).stdout)
keep = []; t = 0
for a, b in cuts: keep.append((t, a)); t = b
keep.append((t, dur))
def m(x):
    removed = 0
    for a, b in cuts:
        if x >= b: removed += b - a
        elif x > a: removed += x - a
    return (x - removed) / TEMPO
fc = ''.join(f'[0:a]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.005,afade=t=out:st={max(0, b - a - 0.005):.4f}:d=0.005[s{i}];' for i, (a, b) in enumerate(keep))
fc += ''.join(f'[s{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1,atempo={TEMPO}[o]'
open('/tmp/claude-0/fc.txt', 'w').write(fc)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', VO, '-filter_complex_script', '/tmp/claude-0/fc.txt', '-map', '[o]', '-ar', '48000', 'audio/voiceover_cut.wav'], check=True)
newdur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'audio/voiceover_cut.wav'], capture_output=True, text=True).stdout)
# Satzanfänge abbilden, Wörter pro Satz neu verteilen (Scribe setzt das letzte Wort oft zu spät)
ends = [b for a, b in sil]
def snap(st):
    c = [e for e in ends if st - 0.3 <= e <= st + 0.05]
    return max(c) if c else st
starts = [m(snap(s['words'][0]['start'])) for s in S]
syl = lambda w: max(1, len(re.findall(r'[aeiouäöüy]+', w.lower())))
NT = {'provisional': False, 'fps': 30, 'sentences': []}
for i, s in enumerate(S):
    a = starts[i]; nxt = starts[i + 1] if i + 1 < len(S) else newdur
    e = min(m(s['words'][-1]['end']), nxt - 0.03); e = max(e, a + 0.12 * len(s['words']))
    ws = s['words']; tot = sum(syl(w['w']) for w in ws); acc = 0; out = []
    for j, w in enumerate(ws):
        sy = a + (e - a) * acc / tot; sc = m(w['start']); st = (sy + sc) / 2 if j else a
        if out: st = max(st, out[-1]['start'] + 0.09)
        out.append({'w': w['w'], 'start': round(st, 3)}); acc += syl(w['w'])
    for j, w in enumerate(out): w['end'] = round(out[j + 1]['start'] if j + 1 < len(out) else e, 3)
    NT['sentences'].append({'text': s['text'], 'start': out[0]['start'], 'end': out[-1]['end'], 'words': out})
NT['duration'] = round(NT['sentences'][-1]['end'] + 0.25, 2)
json.dump(NT, open('plan/timeline.json', 'w'), ensure_ascii=False, indent=0)
print('Stimme alt', round(dur, 2), 's -> neu', round(newdur, 2), 's | Video', NT['duration'], 's |', len(cuts), 'Pausen gekürzt')
