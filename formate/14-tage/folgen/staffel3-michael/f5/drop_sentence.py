# Ganze Sätze an Satzgrenzen herausschneiden (Nils 31.12.: über 64 s → Sätze raus, keine neue Stimme)
# python3 drop_sentence.py <satz-index> ... (mehrere absteigend), arbeitet auf audio/voiceover_cut.wav + plan/timeline.json (Sicherung *_vor_drop)
import json, sys, subprocess, shutil, os
T = json.load(open('plan/timeline.json'))
if not os.path.exists('plan/timeline_vor_drop.json'): shutil.copy('plan/timeline.json', 'plan/timeline_vor_drop.json'); shutil.copy('audio/voiceover_cut.wav', 'audio/voiceover_cut_vor_drop.wav')
for i in sorted(map(int, sys.argv[1:]), reverse=True):
    S = T['sentences']; a = (S[i-1]['end'] + S[i]['start']) / 2 if i else 0; b = (S[i]['end'] + S[i+1]['start']) / 2
    d = b - a; print('raus', i, S[i]['text'], f'{a:.3f}-{b:.3f} ({d:.2f} s)')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/voiceover_cut.wav', '-af', f"aselect='not(between(t,{a},{b}))',asetpts=N/SR/TB", 'audio/tmp.wav'], check=True); os.replace('audio/tmp.wav', 'audio/voiceover_cut.wav')
    del S[i]
    for s in S[i:]:
        s['start'] -= d; s['end'] -= d
        for w in s['words']: w['start'] -= d; w['end'] -= d
    T['duration'] = round(T['duration'] - d, 3)
json.dump(T, open('plan/timeline.json', 'w'), ensure_ascii=False, indent=0)
print('Dauer', T['duration'])
