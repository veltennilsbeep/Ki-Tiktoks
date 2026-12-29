# python3 scripts/prep_episode.py <n>  – legt f<n>/ an (Skripte aus f6), baut timeline_lang aus plan/scribe_words.json, schneidet die Stimme, synchronisiert
import json, re, sys, os, shutil, subprocess
n = sys.argv[1]; D = f'f{n}'; os.makedirs(D + '/plan', exist_ok=True); os.makedirs(D + '/audio', exist_ok=True)
for f in ['cut_voice.py', 'check_cut.py', 'snap_sync.py', 'check_sync.py']:
    s = open('vorlage/' + f).read().replace('voiceover_f6_raw.mp3', f'voiceover_f{n}_raw.mp3'); open(f'{D}/{f}', 'w').write(s)
W = json.load(open(f'{D}/plan/scribe_words.json'))
S = []; cur = []
for w in W:
    cur.append(w)
    if re.search(r'[.?!:]$', w['w']): S.append(cur); cur = []
if cur: S.append(cur)
TL = {'provisional': True, 'fps': 30, 'sentences': [{'text': ' '.join(x['w'] for x in s), 'start': s[0]['start'], 'end': s[-1]['end'], 'words': s} for s in S]}
TL['duration'] = round(S[-1][-1]['end'] + 0.25, 2)
json.dump(TL, open(f'{D}/plan/timeline_lang.json', 'w'), ensure_ascii=False, indent=0)
os.chdir(D)
subprocess.run(f"ffmpeg -hide_banner -i ../audio/voiceover_f{n}_raw.mp3 -af silencedetect=n=-42dB:d=0.09 -f null - 2> plan/silence.txt", shell=True)
for c in ['cut_voice.py', 'check_cut.py', 'snap_sync.py', 'snap_sync.py', 'check_sync.py']:
    r = subprocess.run(['python3', c], capture_output=True, text=True); print(c, (r.stdout + r.stderr).strip().split('\n')[-1])
T = json.load(open('plan/timeline.json'))
for i, s in enumerate(T['sentences']): print(i, round(s['start'], 2), s['text'])
