# Teil 2 mix: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik for ebur128 checks)
import sys, subprocess, json, os, re
D, OUT = sys.argv[1], sys.argv[2]
T = json.loads(re.sub(r'^window\.T2=|;\s*$','',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'teil2_data.js')).read().strip()))
EV, DUR = T['events'], T['DUR']; LN = {l[5]:(l[1],l[2],l[0]) for l in T['lines']}
WHO = {l[5]:l[0] for l in T['lines']}
items = []
for k,v in T['vo'].items():
    who = WHO.get(k,'read'); f = f"atempo={v['tempo']}," if v['tempo']!=1 else ''
    g = -3 if who in ('think','read') else (-2 if who=='cop' else -1)
    # voice stays clear (Nils 06.12.: Stimme nie dumpf filtern) -> no filter, no reverb
    items.append((f'vo/vo_{k}.mp3', v['place'], g, f+'loudnorm=I=-16:TP=-2,'))
def sfx(n,t,g,flt='',trim=None):
    tr = f'atrim=0:{trim},asetpts=PTS-STARTPTS,afade=t=out:st={max(trim-0.3,0)}:d=0.3,' if trim else ''
    items.append((f'sfx/{n}.mp3', t, g, 'silenceremove=start_periods=1:start_threshold=-45dB,'+tr+flt))
for t in (EV['R6'],EV['N'],EV['R7'],EV['CARD']): sfx('sfx_nachricht',t,0,'highpass=f=180,',1.6)
RAT0 = LN['t11'][1]+0.05
sfx('sfx_tuer_zu',RAT0,-13,'lowpass=f=3000,',0.5); sfx('sfx_tuer_zu',RAT0+0.38,-12,'lowpass=f=3000,',0.5); sfx('sfx_schluessel',RAT0,-16,'',0.9)
sfx('door_slam',EV['SLAM'],-8,'lowpass=f=3500,',1.6)
sfx('sfx_tension',EV['SLAM'],-18,'',4.0)
sfx('steps_boots',EV['SLAM']+0.15,-18,'lowpass=f=3000,',0.9); sfx('steps_boots',LN['c14'][0],-19,'lowpass=f=3000,',0.9)
sfx('sfx_schritte',LN['t02'][0]+0.2,-16,'',1.1)
sfx('sfx_herz',LN['d14'][0],-14,'aloop=loop=5:size=60000,',DUR-LN['d14'][0])
sfx('room_tone',0.0,-28,'aloop=loop=-1:size=2e6,',DUR)
items.append(('musik/musik_day.mp3',0.0,-15.5,f'atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={DUR-0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t,0)*1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
