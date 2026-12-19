# Ersetzt Sätze im geschnittenen Voiceover durch neu eingesprochene Sätze und verschiebt das Timing.
# python3 scripts/splice.py <folgen-ordner> <neu.mp3> <tempo> <json-ersetzungen>
#   ersetzungen: [[satz_von, satz_bis, clip_start, clip_ende, ["Wort", start, ende], ...], ...]  (Zeiten im Clip, roh)
# Schreibt <ordner>/audio/voiceover_cut.wav (alte Fassung -> voiceover_cut_alt.wav) und <ordner>/plan/timeline.json (alt -> timeline_alt.json)
import sys, json, subprocess, os, re, shutil
import numpy as np
D, CLIP, TEMPO, REP = sys.argv[1], sys.argv[2], float(sys.argv[3]), json.loads(sys.argv[4])
SR = 48000
def load(p, extra=[]):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, *extra, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, dtype=np.float32).copy()
vo_p, tl_p = f'{D}/audio/voiceover_cut.wav', f'{D}/plan/timeline.json'
if not os.path.exists(f'{D}/audio/voiceover_cut_alt.wav'): shutil.copy(vo_p, f'{D}/audio/voiceover_cut_alt.wav'); shutil.copy(tl_p, f'{D}/plan/timeline_alt.json')
vo = load(f'{D}/audio/voiceover_cut_alt.wav'); T = json.load(open(f'{D}/plan/timeline_alt.json')); S = T['sentences']
clip = load(CLIP, ['-af', f'atempo={TEMPO}'] if TEMPO != 1 else [])
# Lautheit des neuen Clips an die alte Stimme anpassen (RMS der gesprochenen Teile)
def rms(x): x = x[np.abs(x) > 0.01]; return float(np.sqrt(np.mean(x ** 2))) if len(x) else 1.0
g = rms(vo) / rms(clip); clip = clip * g
out, cur, newS, shift = [], 0.0, [], 0.0
REP = sorted(REP, key=lambda r: r[0]); ri = 0; i = 0
fade = lambda x, n=240: (x * np.concatenate([np.linspace(0, 1, n), np.ones(max(0, len(x) - 2 * n)), np.linspace(1, 0, n)])[:len(x)]) if len(x) > 2 * n else x
while i < len(S):
    if ri < len(REP) and REP[ri][0] == i:
        a, b, c0, c1, words = REP[ri][0], REP[ri][1], REP[ri][2], REP[ri][3], REP[ri][4:]
        cutA, cutB = S[a]['start'] - 0.03, S[b]['end'] + 0.04
        out.append(vo[int(cur * SR):int(cutA * SR)])
        t0 = sum(len(x) for x in out) / SR
        seg = clip[int((c0 - 0.03) / TEMPO * SR):int((c1 + 0.05) / TEMPO * SR)]; out.append(fade(seg))
        ws = [{'w': w, 'start': round(t0 + 0.03 + (st - c0) / TEMPO, 3), 'end': round(t0 + 0.03 + (en - c0) / TEMPO, 3)} for w, st, en in words]
        cur_s = []
        for w in ws:
            cur_s.append(w)
            if re.search(r'[.?!:]$', w['w']): newS.append({'text': ' '.join(x['w'] for x in cur_s), 'start': cur_s[0]['start'], 'end': cur_s[-1]['end'], 'words': cur_s}); cur_s = []
        cur = cutB; shift = sum(len(x) for x in out) / SR - cutB; i = b + 1; ri += 1; continue
    se = S[i]; newS.append({**se, 'start': round(se['start'] + shift, 3), 'end': round(se['end'] + shift, 3), 'words': [{**w, 'start': round(w['start'] + shift, 3), 'end': round(w['end'] + shift, 3)} for w in se['words']]}); i += 1
out.append(vo[int(cur * SR):]); y = np.concatenate(out)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', str(SR), vo_p], input=y.astype(np.float32).tobytes(), check=True)
T2 = {**T, 'sentences': newS, 'duration': round(newS[-1]['end'] + 0.25, 3)}; json.dump(T2, open(tl_p, 'w'), ensure_ascii=False, indent=0)
print('neu', round(len(y) / SR, 2), 's | Dauer', T2['duration'], '| Sätze', len(newS), '| Verschiebung am Ende', round(shift, 3), '| Pegel x', round(g, 2))
for se in newS:
    if any(w['w'].startswith(('Verbesserung', 'verbessert')) for w in se['words']): print(' ', se['start'], se['text'])
