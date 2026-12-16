# F15b (Nils 16.12.): neues Intro (audio/voiceover_f15_intro_v3.mp3, Wörter plan/intro_v3_el.json) + alte F15-Stimme ab „Und jetzt das, was knapp verloren hat“
# -> audio/voiceover_raw.wav + plan/scribe_words.json + plan/timeline_lang.json + plan/silence.txt
import json, re, subprocess
CUT_OLD = 15.95; INTRO = 14.08
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '../audio/voiceover_f15_intro_v3.mp3', '-ss', str(CUT_OLD), '-i', '../audio/voiceover_f15_raw.mp3',
  '-filter_complex', f'[0:a]aresample=44100,atrim=0:{INTRO},asetpts=PTS-STARTPTS[a];[1:a]aresample=44100,asetpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=0:a=1[o]', '-map', '[o]', '-ac', '1', 'audio/voiceover_raw.wav'], check=True)
iw = [{'w': w['text'], 'start': w['start'], 'end': w['end']} for w in json.load(open('plan/intro_v3_el.json'))['words']]
ow = [{'w': w['w'], 'start': round(w['start'] - CUT_OLD + INTRO, 3), 'end': round(w['end'] - CUT_OLD + INTRO, 3)} for w in json.load(open('../f15/plan/scribe_words.json')) if w['start'] >= CUT_OLD]
W = iw + ow; json.dump(W, open('plan/scribe_words.json', 'w'), ensure_ascii=False)
S = []; cur = []
for w in W:
    cur.append(w)
    if re.search(r'[.?!:]$', w['w']): S.append(cur); cur = []
if cur: S.append(cur)
TL = {'provisional': True, 'fps': 30, 'sentences': [{'text': ' '.join(x['w'] for x in s), 'start': s[0]['start'], 'end': s[-1]['end'], 'words': s} for s in S]}
TL['duration'] = round(S[-1][-1]['end'] + 0.25, 2)
json.dump(TL, open('plan/timeline_lang.json', 'w'), ensure_ascii=False, indent=0)
subprocess.run('ffmpeg -hide_banner -i audio/voiceover_raw.wav -af silencedetect=n=-42dB:d=0.09 -f null - 2> plan/silence.txt', shell=True)
for i, s in enumerate(TL['sentences']): print(i, round(s['start'], 2), s['text'])
