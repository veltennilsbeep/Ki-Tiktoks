# Teil 2 v2 mix: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik for ebur128 checks)
import sys, subprocess, json, os, re
D, OUT = sys.argv[1], sys.argv[2]
T = json.loads(re.sub(r'^window\.T2=|;\s*$','',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'teil2_data.js')).read().strip()))
EV, DUR = T['events'], T['DUR']; LN = {l[5]:(l[1],l[2],l[0]) for l in T['lines']}
WHO = {l[5]:l[0] for l in T['lines']}
items = []
for k,v in T['vo'].items():
    who = WHO.get(k,'read'); f = f"atempo={v['tempo']}," if v['tempo']!=1 else ''
    g = -3 if who in ('think','read') else (-2 if who=='cop' else -1)
    if k=='c12': g=-5   # on the phone outside the car
    # voice stays clear (Nils 06.12.: Stimme nie dumpf filtern) -> no filter, no reverb
    items.append((f'vo2/vo_{k}.mp3', v['place'], g, f+'loudnorm=I=-16:TP=-2,'))
def sfx(n,t,g,flt='',trim=None,fin=0):
    tr = f'atrim=0:{trim},asetpts=PTS-STARTPTS,afade=t=out:st={max(trim-0.3,0)}:d=0.3,' if trim else ''
    fi = f'afade=t=in:d={fin},' if fin else ''
    items.append((f'sfx/{n}.mp3', t, g, 'silenceremove=start_periods=1:start_threshold=-45dB,'+tr+fi+flt))
for t in (EV['R6'],EV['R7'],EV['R8'],EV['CARD']): sfx('sfx_nachricht',t,0,'highpass=f=180,',1.6)
DOWN, SEAT, OUTT = EV['DOWN'], EV['SEAT'], EV['OUT']
TSTART = SEAT+1.55
sfx('room_tone',0.0,-28,'aloop=loop=-1:size=2e6,',DOWN+1.6)
sfx('sfx_stadt',DOWN+0.4,-24,'',SEAT+0.6-(DOWN+0.4),0.6)
sfx('sfx_stadt',SEAT+0.55,-31,'lowpass=f=1800,',DUR-SEAT-0.55)
sfx('sfx_tension',EV['R6'],-18,'',4.0)
sfx('sfx_schritte',LN['t03'][0]+0.3,-14,'',1.6)
sfx('steps_boots',LN['d04'][0]-0.5,-18,'lowpass=f=3000,',0.9)
sfx('sfx_schritte',LN['t06'][0]+0.8,-16,'',2.6)
sfx('sfx_tuer_zu',DOWN+0.35,-15,'lowpass=f=3000,',0.6)
sfx('sfx_autotuer',DOWN+1.8,-18,'lowpass=f=3000,',0.6)
sfx('sfx_autotuer',SEAT+0.55,-8,'lowpass=f=3500,',1.2)
sfx('sfx_motor',TSTART-0.4,-21,'aloop=loop=-1:size=2e6,lowpass=f=700,',OUTT+0.2-(TSTART-0.4),0.5)
sfx('sfx_blinker',EV['SIGN']+0.2,-22,'',LN['m09'][1]-EV['SIGN'])
sfx('sfx_auto',LN['c10'][1]+0.4,-20,'lowpass=f=2500,',2.4)
sfx('sfx_autotuer',OUTT+0.1,-16,'lowpass=f=3000,',0.5)
sfx('sfx_autotuer',OUTT+1.25,-10,'lowpass=f=3000,',1.0)
sfx('sfx_herz',OUTT+0.6,-15,'aloop=loop=5:size=60000,',DUR-OUTT-0.6)
items.append(('musik/musik_day.mp3',0.0,-15.5,f'atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={DUR-0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t,0)*1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
