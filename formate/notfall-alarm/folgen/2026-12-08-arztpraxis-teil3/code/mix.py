# Teil 3 mix: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik for ebur128 checks)
import sys, subprocess, json, os, re
D, OUT = sys.argv[1], sys.argv[2]
T = json.loads(re.sub(r'^window\.T2=|;\s*$','',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'teil3_data.js')).read().strip()))
EV, DUR = T['events'], T['DUR']; LN = {l[5]:(l[1],l[2],l[0]) for l in T['lines']}
WHO = {l[5]:l[0] for l in T['lines']}
items = []
for k,v in T['vo'].items():
    who = WHO.get(k,'read'); f = f"atempo={v['tempo']}," if v['tempo']!=1 else ''
    g = -3 if who in ('think','read') else (-2 if who=='cop' else -1)
    if k=='c04': g=-4   # Brandt on the phone, a few metres away
    # voice stays clear (Nils 06.12.: Stimme nie dumpf filtern) -> no filter, no reverb
    items.append((f'vo3/vo_{k}.mp3', v['place'], g, f+'loudnorm=I=-16:TP=-2,'))
def sfx(n,t,g,flt='',trim=None,fin=0):
    tr = f'atrim=0:{trim},asetpts=PTS-STARTPTS,afade=t=out:st={max(trim-0.3,0)}:d=0.3,' if trim else ''
    fi = f'afade=t=in:d={fin},' if fin else ''
    items.append((f'sfx/{n}.mp3', t, g, 'silenceremove=start_periods=1:start_threshold=-45dB,'+tr+fi+flt))
LOOP='aloop=loop=-1:size=2e6,'
DOOR, BACK, WASH, SEAT = EV['DOOR'], EV['BACK'], EV['WASH'], EV['SEAT']
for t in (EV['R9'],EV['R10'],EV['CARD']): sfx('sfx_nachricht',t,0,'highpass=f=180,',1.6)
# outside: running from the police car to the shop
sfx('sfx_stadt',0.0,-24,LOOP,DOOR+0.3)
sfx('sfx_schritte',0.0,-13,'',DOOR-0.1)
sfx('steps_boots',LN['c01'][0]+0.2,-17,'',1.8)
sfx('sfx_ding',DOOR-0.05,-12,'',1.4)
# inside the shop
sfx('sfx_laden',DOOR+0.1,-27,LOOP,BACK-DOOR+0.2,0.4)
sfx('room_tone',DOOR+0.1,-30,LOOP,BACK-DOOR+0.2,0.4)
sfx('sfx_tension',EV['R9'],-19,'',4.0)
sfx('sfx_schritte',LN['k03'][0],-14,'',BACK-LN['k03'][0])
sfx('sfx_tuer_zu',BACK-0.2,-14,'',0.8)
# behind the shop / in the car wash
sfx('sfx_stadt',BACK+0.1,-29,LOOP+'lowpass=f=2500,',WASH-BACK+0.6,0.5)
sfx('steps_boots',LN['c02'][0]-1.2,-16,'',1.4)
sfx('sfx_herz',LN['t02'][0],-16,'aloop=loop=8:size=60000,',LN['t02'][1]-LN['t02'][0]+0.4)
sfx('sfx_motor',WASH+0.6,-24,LOOP,SEAT+0.2-(WASH+0.6),0.4)
sfx('sfx_dusche',WASH+0.8,-21,LOOP,SEAT+0.2-(WASH+0.8),0.4)
sfx('sfx_vorbei',LN['d01'][0]-1.9,-18,'',2.0)
sfx('sfx_autotuer',LN['d01'][0]-0.1,-16,'',0.8)
sfx('sfx_autotuer',SEAT,-9,'',1.0)
# driving to the traffic light
sfx('sfx_motor',SEAT+0.6,-21,LOOP+'lowpass=f=900,',DUR-SEAT-0.6,0.5)
sfx('sfx_stadt',SEAT+0.6,-32,LOOP+'lowpass=f=1800,',DUR-SEAT-0.6,0.5)
sfx('sfx_tension',EV['R10'],-19,'',4.0)
sfx('sfx_herz',LN['t03'][0],-16,'aloop=loop=8:size=60000,',DUR-LN['t03'][0])
items.append(('musik/musik_day.mp3',0.0,-15.5,f'atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={DUR-0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t,0)*1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
