# Kaufhaus Teil 2 mix: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik for ebur128 checks)
# SFX only from the library / own numpy synth (no ElevenLabs SFX). Voice never filtered.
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
    if who=='ann': g=-4          # loudspeaker announcement, a bit further away (level only, no filter)
    items.append((f'vo/vo_{k}.mp3', v['place'], g, f+'loudnorm=I=-16:TP=-2,'))
def sfx(n,t,g,flt='',trim=None,fin=0):
    tr = f'atrim=0:{trim},asetpts=PTS-STARTPTS,afade=t=out:st={max(trim-0.3,0)}:d=0.3,' if trim else ''
    fi = f'afade=t=in:d={fin},' if fin else ''
    items.append((f'sfx/{n}.mp3', t, g, 'silenceremove=start_periods=1:start_threshold=-45dB,'+tr+fi+flt))
LOOP='aloop=loop=-1:size=2e6,'
LN2=LN
ELEV=EV['ELEV']; T_PUSH=ELEV+1.45; T_CLOSE=ELEV+2.9; T_GLOVE=ELEV+3.1; T_OPEN=EV['OPEN']; T_TELE=LN['t05'][0]+0.8; CURT=EV['CURT']; IN_WIN=CURT+2.4
for t in (EV['R5'],EV['R6'],EV['R7'],EV['CARD']): sfx('sfx_nachricht',t,0,'highpass=f=180,',1.6)
# Lager: hook, room tone, heartbeat, Santa's bell + boots in the stairwell
sfx('whoosh_fast',0.0,-17,'',1.2)
sfx('room_tone',0.0,-28,LOOP,T_TELE,0.1)
sfx('sfx_tension',0.3,-21,'',6.0)
sfx('sfx_herz',LN['r05'][0],-17,'aloop=loop=10:size=60000,',EV['R5']-LN['r05'][0])
sfx('sfx_gloeckchen',EV['BELL']-0.1,-15,'',2.5)
sfx('steps_boots',EV['BELL']+0.3,-16,'',3.4)
# run to the lift, trolley out, doors, Santa's glove
sfx('whoosh_fast',ELEV,-17,'',1.2)
sfx('sfx_run_indoor',ELEV+0.1,-13,'',T_PUSH-ELEV+0.2)
sfx('sfx_rollgitter',T_PUSH,-22,'',0.9)
sfx('steps_boots',ELEV+0.6,-14,'',T_GLOVE-ELEV-0.4)
sfx('sfx_gloeckchen',T_GLOVE-0.6,-19,'',1.6)
sfx('sfx_tuer_auf',T_CLOSE,-15,'',1.4)
sfx('sfx_schalter',T_GLOVE,-12,'',0.6)
sfx('sfx_atmen',T_GLOVE+0.5,-20,'',3.0)
sfx('room_tone',T_CLOSE+0.6,-22,LOOP+'lowpass=f=400,',T_OPEN-T_CLOSE-0.4,0.3)
sfx('sfx_gong',T_OPEN-0.5,-21,'',1.6)
sfx('sfx_tuer_auf',T_OPEN,-17,'',1.4)
# EG: steps, bell from upstairs
sfx('room_tone',T_OPEN,-30,LOOP,DUR-T_OPEN,0.4)
sfx('sfx_schritte',T_OPEN+0.6,-14,'',LN['t06'][1]-T_OPEN-0.4)
sfx('sfx_gloeckchen',LN['t06'][1]-1.2,-25,'',1.6)
sfx('sfx_schritte',EV['read_r6'][1]-1.6,-15,'',CURT+2.2-(EV['read_r6'][1]-1.6))
sfx('whoosh_fast',CURT+1.4,-22,'',1.0)
# window: street murmur through the glass, heartbeat while the two talk, knocks, Santa steps in
sfx('sfx_menge',IN_WIN-1.0,-31,LOOP+'lowpass=f=1800,',DUR-IN_WIN+1.0,0.6)
sfx('sfx_herz',LN['w02'][0]-0.3,-17,'aloop=loop=14:size=60000,',LN['t07'][1]-LN['w02'][0]+0.3)
for d in (0.0,0.16,0.32): sfx('sfx_schalter',LN['k02'][0]-0.1+d,-13,'highpass=f=600,',0.25)
sfx('sfx_tension',EV['TURN'],-20,'',6.0)
sfx('steps_boots',LN['w03'][0]-0.3,-17,'',1.4)
sfx('sfx_herz',LN['w03'][0],-16,'aloop=loop=12:size=60000,',EV['CARD']-LN['w03'][0]+0.3)
items.append(('musik/musik_day.mp3',0.0,-15.5,f'atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={DUR-0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t,0)*1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
