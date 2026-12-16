# Hallenbad Teil 1 mix: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik for ebur128 checks)
# SFX only from the library (no ElevenLabs SFX). Voice never filtered (only loudnorm/level).
import sys, subprocess, json, os, re
D, OUT = sys.argv[1], sys.argv[2]
T = json.loads(re.sub(r'^window\.T2=|;\s*$','',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'data.js')).read().strip()))
EV, DUR = T['events'], T['DUR']; LN = {l[5]:(l[1],l[2],l[0]) for l in T['lines']}
WHO = {l[5]:l[0] for l in T['lines']}
items = []
for k,v in T['vo'].items():
    if not os.path.exists(f'{D}/vo/vo_{k}.mp3'): print('fehlt', k); continue
    who = WHO.get(k,'read'); f = f"atempo={v['tempo']}," if v['tempo']!=1 else ''
    g = -3 if who in ('think','read') else -1
    items.append((f'vo/vo_{k}.mp3', v['place'], g, f+'loudnorm=I=-16:TP=-2,'))
def sfx(n,t,g,flt='',trim=None,fin=0):
    tr = f'atrim=0:{trim},asetpts=PTS-STARTPTS,afade=t=out:st={max(trim-0.3,0)}:d=0.3,' if trim else ''
    fi = f'afade=t=in:d={fin},' if fin else ''
    items.append((f'sfx/{n}.mp3', t, g, 'silenceremove=start_periods=1:start_threshold=-45dB,'+tr+fi+flt))
LOOP='aloop=loop=-1:size=4e6,'
def ramp(expr): return f"volume='{expr}':eval=frame,"
T_GRAB=LN['m02'][0]+0.15; T_FREE=LN['b01'][0]+0.05; T_WALK=LN['b01'][0]+0.3
T_DG=EV['DG']; T_PF2=EV['PF2']; T_RUN=EV['RUN']; T_TOWER=EV['TOWER']; T_TOP=EV['TOP']; T_DOOR=EV['DOOR']
for e in ('R1','R2','R3','R4','CARD'): sfx('sfx_nachricht',EV[e],0,'highpass=f=180,',1.6)
# the empty hall: echoing room tone, drips, the whistle right at the start
sfx('room_tone',0.0,-30,LOOP,DUR,0.2)
sfx('tropfen',0.0,-27,LOOP,DUR,0.3)
sfx('pfiff',0.08,-9,'',1.2)
sfx('sfx_herz',EV['R1'],-21,'aloop=loop=4:size=60000,',EV['read_r1'][1]-EV['R1'])
sfx('body_hit',T_GRAB+0.05,-16,'lowpass=f=2500,',0.5)
sfx('body_hit',T_FREE,-20,'lowpass=f=1800,',0.5)
# walk to the shower corridor, showers running there
sfx('steps_boots',T_WALK+0.2,-24,'lowpass=f=2500,',3.4,0.2)
sfx('dusche',T_DG-1.5,-22,LOOP+ramp('min(1,t/1.5)'),T_RUN+1.4-(T_DG-1.5),0.5)
sfx('sfx_tension',EV['R2'],-25,'',LN['t03'][1]-EV['R2'])
sfx('pfiff',T_PF2-0.05,-8,'',1.2)
sfx('sfx_herz',EV['R3'],-19,'aloop=loop=3:size=60000,',T_RUN-EV['R3'])
# the run along the deck to the tower
sfx('whoosh_fast',T_RUN+0.35,-17,'',0.8)
sfx('sfx_run_indoor',T_RUN+0.2,-14,'',T_TOWER-T_RUN-0.1)
sfx('sfx_atmen',T_RUN+0.4,-18,'',T_TOP-T_RUN+1.2)
for i in range(6): sfx('body_hit',T_TOWER+0.15+i*(T_TOP-T_TOWER-0.2)/6,-23,'highpass=f=500,lowpass=f=3500,',0.4)   # rungs
sfx('body_hit',T_TOP+0.1,-17,'lowpass=f=2000,',0.5)
# the glass door bangs open: the Badleiterin
sfx('tuer_knarr',T_DOOR+0.05,-20,'',1.4)
sfx('body_hit',T_DOOR+0.35,-16,'lowpass=f=1500,',0.5)
sfx('sfx_schalter',EV['R4']+0.6,-17,'',0.4)
sfx('sfx_tension',EV['R4'],-23,'',DUR-EV['R4'])
items.append(('musik/musik_day.mp3',0.0,-15.5,f'atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={DUR-0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t,0)*1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
