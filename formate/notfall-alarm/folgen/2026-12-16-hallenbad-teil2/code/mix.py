# Hallenbad Teil 2 mix: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik for ebur128 checks)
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
T_JUMP=EV['JUMP']; T_WATER=T_JUMP+1.2; T_KW=EV['KW']; T_SURF=EV['SURF']; T_OUT=EV['OUT']; T_BMJ=T_OUT+1.55; T_KEY=EV['KEY']; T_TDOOR=EV['TDOOR']; T_TR=EV['TR']; T_BTN=EV['BTN']; T_EH=EV['EH']
w=[l for l in T['lines'] if l[5]=='t06'][0]; FB0=w[1]+w[4][6]-0.12; FB1=w[1]+w[4][16]-0.12
for e in ('R5','CARD'): sfx('sfx_nachricht',EV[e],0,'highpass=f=180,',1.6)
# on the tower: hall room tone, heartbeat, she grabs, the jump
sfx('room_tone',0.0,-30,LOOP,T_WATER,0.2)
sfx('sfx_herz',0.0,-20,'aloop=loop=3:size=60000,',T_JUMP)
sfx('sfx_atmen',0.2,-20,'',T_JUMP)
sfx('body_hit',T_JUMP-0.05,-18,'lowpass=f=1800,',0.4)
sfx('whoosh_air',T_JUMP+0.2,-14,'',1.1)
sfx('platsch',T_WATER-0.03,-7,'',1.5)
# under water: everything dull (SFX only, the voice stays clear), bubbles, Kaya knocks on the glass
sfx('unterwasser',T_WATER,-6,LOOP+'lowpass=f=900,',T_SURF-T_WATER+0.15,0.1)
sfx('blasen',T_WATER+0.05,-14,'lowpass=f=2500,',1.6)
for i in range(3): sfx('body_hit',T_KW+0.05+i*0.22,-14,'lowpass=f=700,',0.4)
sfx('blasen',T_SURF-0.7,-16,'lowpass=f=2500,',0.9)
sfx('platsch',T_SURF-0.05,-20,'highpass=f=300,',0.8)
sfx('sfx_atmen',T_SURF+0.05,-15,'',1.6)
sfx('room_tone',T_SURF,-30,LOOP,T_TR-T_SURF,0.2)
sfx('tropfen',T_SURF,-27,LOOP,T_OUT+1.5-T_SURF,0.3)
# out of the pool, the Bademeister jumps in after him, the keypad, the steel door
sfx('platsch',T_OUT+0.6,-20,'',0.9)
sfx('platsch',T_BMJ+0.2,-11,'',1.5)
sfx('sfx_run_indoor',T_BMJ+0.6,-17,'',T_KEY-T_BMJ-0.6)
for i in range(4): sfx('keypad',T_KEY+0.05+i*0.3,-12,'',0.25)
sfx('sfx_schalter',T_KEY+1.4,-14,'',0.4)
sfx('tuer_knarr',T_TDOOR,-14,'lowpass=f=3500,',1.6)
sfx('steps_boots',T_TDOOR+1.1,-20,'',T_TR+1.5-T_TDOOR-1.1,0.1)
# Technikraum: pumps humming, the button, beacon, alarm, the grille coming down
sfx('machine_loop',T_TDOOR+0.6,-24,LOOP+'lowpass=f=1500,',T_EH-T_TDOOR-0.6,0.6)
sfx('sfx_herz',T_TR+1.0,-22,'aloop=loop=3:size=60000,',T_BTN-T_TR-1.0)
sfx('body_hit',T_BTN,-11,'lowpass=f=2500,',0.5)
sfx('sfx_schalter',T_BTN+0.02,-12,'',0.4)
sfx('alarm',T_BTN+0.2,-19,LOOP+'lowpass=f=3000,',T_EH-T_BTN-0.2,0.1)
sfx('machine_start',T_BTN+0.3,-20,'lowpass=f=2000,',2.2)
# entrance hall: whoosh cut, police siren outside, blue lights
sfx('whoosh_fast',T_EH-0.15,-16,'',0.7)
sfx('sfx_sirene',T_EH,-27,LOOP+'lowpass=f=2500,',DUR-T_EH,0.3)
sfx('room_tone',T_EH,-30,LOOP,DUR-T_EH,0.2)
# flashback in and out
sfx('whoosh_air',FB0-0.2,-18,'',0.8); sfx('whoosh_air',FB1-0.2,-19,'',0.8)
sfx('room_tone',FB0,-28,LOOP,FB1-FB0,0.1)
sfx('sfx_tension',FB1,-25,'',EV['CARD']-FB1+0.5)
items.append(('musik/musik_day.mp3',0.0,-15.5,f"atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,volume='if(between(t,{T_WATER:.2f},{T_SURF:.2f}),0.5,1)':eval=frame,afade=t=out:st={DUR-0.3}:d=0.3,"))
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t,0)*1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
