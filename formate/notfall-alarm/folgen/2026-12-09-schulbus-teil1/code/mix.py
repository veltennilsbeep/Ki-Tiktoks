# Schulbus Teil 1 mix: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik for ebur128 checks)
import sys, subprocess, json, os, re
D, OUT = sys.argv[1], sys.argv[2]
T = json.loads(re.sub(r'^window\.T2=|;\s*$','',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'data.js')).read().strip()))
EV, DUR = T['events'], T['DUR']; LN = {l[5]:(l[1],l[2],l[0]) for l in T['lines']}
WHO = {l[5]:l[0] for l in T['lines']}
items = []
for k,v in T['vo'].items():
    who = WHO.get(k,'read'); f = f"atempo={v['tempo']}," if v['tempo']!=1 else ''
    g = -3 if who in ('think','read') else -1
    if k=='f04': g=-2      # driver shouting from the bus door, a few metres away
    # voice stays clear (Nils 06.12.: Stimme nie dumpf filtern) -> no filter, no reverb
    items.append((f'vo/vo_{k}.mp3', v['place'], g, f+'loudnorm=I=-16:TP=-2,'))
def sfx(n,t,g,flt='',trim=None,fin=0):
    tr = f'atrim=0:{trim},asetpts=PTS-STARTPTS,afade=t=out:st={max(trim-0.3,0)}:d=0.3,' if trim else ''
    fi = f'afade=t=in:d={fin},' if fin else ''
    items.append((f'sfx/{n}.mp3', t, g, 'silenceremove=start_periods=1:start_threshold=-45dB,'+tr+fi+flt))
LOOP='aloop=loop=-1:size=2e6,'
LV, JP, CAR = EV['LEVER'], EV['JUMP'], EV['CAR']
TD = LN['f04'][1] + 1.6
for t in (EV['R1'],EV['R2'],EV['R3'],EV['R4'],EV['CARD']): sfx('sfx_nachricht',t,0,'highpass=f=180,',1.6)
# inside the bus: braking hiss, engine idle, kids murmuring
sfx('sfx_motor',0.0,-22,LOOP+'lowpass=f=700,',JP+0.2,0.0)
sfx('sfx_bremse',0.75,-17,'lowpass=f=5000,',1.8)
sfx('sfx_kinder',0.0,-31,'',JP+0.3,0.3)
sfx('room_tone',0.0,-32,LOOP,JP+0.2,0.3)
sfx('steps_boots',1.9,-18,'',LN['f01'][0]-1.9)
sfx('sfx_tension',EV['R1'],-20,'',4.0)
sfx('sfx_schritte',EV['MOVE']+0.2,-16,'',1.8)
sfx('steps_boots',LN['f03'][0]+0.8,-15,'',4.6)
sfx('sfx_herz',EV['R3'],-16,'aloop=loop=6:size=60000,',LV-EV['R3']+0.6)
# emergency lever: alarm buzzer + pneumatic door, jump out
sfx('sfx_tuer_auf',LV+0.4,-12,'',1.6)
sfx('sfx_notalarm',LV+0.35,-24,'lowpass=f=3500,',3.6,0.05)
sfx('sfx_schritte',JP+0.05,-11,'',0.5)
# outside: village (birds + light traffic), running, breathing
sfx('sfx_voegel',JP-0.2,-27,LOOP,DUR-JP+0.2,0.4)
sfx('sfx_stadt',JP-0.2,-31,LOOP,DUR-JP+0.2,0.4)
sfx('sfx_schritte',LN['f04'][1]+0.2,-12,'',CAR+0.9-(LN['f04'][1]+0.2))
sfx('sfx_atmen',LN['f04'][1]+0.4,-16,'',CAR+2.5-(LN['f04'][1]+0.4))
sfx('sfx_motor',TD,-20,'lowpass=f=900,',6.0,0.4)
sfx('sfx_autotuer',CAR-0.05,-14,'',1.0)
sfx('steps_boots',CAR+0.5,-18,'',1.6)
sfx('sfx_tension',EV['R4'],-20,'',4.0)
sfx('sfx_motor',LN['k03'][0]-1.0,-27,'lowpass=f=600,',5.0,0.5)
sfx('sfx_herz',LN['t04'][0],-16,'aloop=loop=8:size=60000,',DUR-LN['t04'][0])
items.append(('musik/musik_day.mp3',0.0,-15.5,f'atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={DUR-0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t,0)*1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
