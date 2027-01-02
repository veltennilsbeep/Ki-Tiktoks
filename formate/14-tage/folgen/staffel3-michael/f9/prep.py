# python3 f9/prep.py – timeline_lang aus scribe_words, WAV + Pausenliste, Schnitt, Sync
import json, re, subprocess, os
os.chdir('f9'); W = json.load(open('plan/scribe_words.json')); S = []; cur = []
for w in W:
    cur.append(w)
    if re.search(r'[.?!]$', w['w']): S.append(cur); cur = []
if cur: S.append(cur)
TL = {'provisional': True, 'fps': 30, 'sentences': [{'text': ' '.join(x['w'] for x in s), 'start': s[0]['start'], 'end': s[-1]['end'], 'words': s} for s in S]}
TL['duration'] = round(S[-1][-1]['end'] + 0.25, 2); json.dump(TL, open('plan/timeline_lang.json', 'w'), ensure_ascii=False, indent=0)
subprocess.run('ffmpeg -v error -y -i ../audio/voiceover_f9_raw.mp3 -ar 48000 audio/voiceover_raw.wav', shell=True, check=True)
subprocess.run('ffmpeg -hide_banner -i audio/voiceover_raw.wav -af silencedetect=n=-42dB:d=0.09 -f null - 2> plan/silence.txt', shell=True)
for c in ['cut_voice.py', 'check_cut.py', 'snap_sync.py', 'snap_sync.py', 'check_sync.py']:
    r = subprocess.run(['python3', c], capture_output=True, text=True); print(c, (r.stdout + r.stderr).strip().split('\n')[-1])
T = json.load(open('plan/timeline.json'))
for i, s in enumerate(T['sentences']): print(i, round(s['start'], 2), round(s['end']-s['start'],2), s['text'])
print('DAUER', T['duration'])
