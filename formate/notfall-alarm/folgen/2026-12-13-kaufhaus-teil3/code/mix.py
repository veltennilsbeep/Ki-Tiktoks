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
JUMP=EV['JUMP']; T_SHOVE=JUMP-0.35; T_TOPPLE=JUMP-0.15; T_FLOOR=JUMP+1.15; ROTH=EV['ROTH']; RUN=EV['RUN']; DOOR=EV['DOOR']; OUTE=EV['OUT']; BADGE=EV['BADGE']
T_BELL=LN['t08'][0]+1.3; T_DOORK=LN['t09'][0]+0.9; T_SANTA_OUT=OUTE+1.7; T_GRAB=OUTE+2.35; T_DROP=BADGE+1.55; T_PARF=RUN+2.95
L10=[l for l in T['lines'] if l[5]=='t10'][0]; FB1=L10[1]+L10[4][8]-0.12; FB2e=L10[1]+L10[4][28]-0.1
for t in (EV['R8'],EV['CARD']): sfx('sfx_nachricht',t,0,'highpass=f=180,',1.6)
# hook in the window
sfx('whoosh_fast',0.0,-17,'',1.2)
sfx('room_tone',0.0,-28,LOOP,DOOR,0.1)
sfx('sfx_tension',0.2,-21,'',6.0)
sfx('sfx_gloeckchen',0.15,-22,'',1.4)
sfx('body_hit',T_SHOVE,-14,'lowpass=f=3000,',0.6)
sfx('bodyfall',T_TOPPLE+0.45,-13,'lowpass=f=2500,',1.0)
sfx('whoosh_air',JUMP+0.5,-16,'',0.9)
sfx('bodyfall',T_FLOOR-0.05,-18,'lowpass=f=1500,',0.6)
sfx('sfx_run_indoor',T_FLOOR+0.1,-13,'',ROTH+0.4-T_FLOOR)
sfx('sfx_atmen',ROTH+0.3,-19,'',5.0)
# Roth with keys + torch at the grille
sfx('keys',ROTH-0.3,-17,'',1.6)
sfx('sfx_schalter',ROTH+0.15,-12,'',0.5)
sfx('sfx_herz',LN['r08'][0],-17,'aloop=loop=10:size=60000,',EV['R8']-LN['r08'][0])
sfx('sfx_gloeckchen',T_BELL-0.1,-14,'',2.5)
sfx('steps_boots',T_BELL+0.2,-17,'',LN['t08'][1]-T_BELL)
# run through the EG, perfume, staff door, corridor
sfx('whoosh_fast',RUN,-17,'',1.2)
sfx('sfx_run_indoor',RUN+0.1,-12,'',LN['t09'][0]-RUN)
sfx('glas',T_PARF+0.25,-18,'lowpass=f=4500,',1.6)
sfx('door_slam',RUN+4.3,-17,'lowpass=f=3500,',0.8)
sfx('sfx_gloeckchen',RUN+2.0,-22,'',2.0)
sfx('steps_boots',RUN+1.5,-20,'',LN['t09'][0]-RUN-1.5)
sfx('sfx_atmen',LN['t09'][0]-0.3,-18,'',DOOR-LN['t09'][0]+0.6)
sfx('keys',T_DOORK-0.6,-16,'',1.2)
sfx('lock',T_DOORK,-13,'',1.0)
# outside: door, wind, siren, snow steps, Santa caught
sfx('sfx_tuer_auf',DOOR,-14,'',1.4)
sfx('wind',DOOR,-24,LOOP,DUR-DOOR,0.3)
sfx('siren',DOOR-0.2,-27,LOOP+'lowpass=f=2500,',DUR-DOOR+0.2,0.5)
sfx('snow_steps',OUTE,-15,'',1.6)
sfx('door_slam',T_SANTA_OUT-0.1,-15,'lowpass=f=3500,',0.8)
sfx('steps_boots',T_SANTA_OUT,-15,'',0.8)
sfx('body_hit',T_GRAB,-14,'lowpass=f=3000,',0.6)
sfx('sfx_herz',T_GRAB,-17,'aloop=loop=6:size=60000,',BADGE-T_GRAB+0.4)
sfx('whoosh_air',T_DROP,-20,'',0.6)
# flashback: soft whoosh in and out, shop murmur by day
sfx('whoosh_fast',FB1-0.15,-19,'',1.0)
sfx('sfx_menge',FB1,-28,'',FB2e-FB1,0.3)
sfx('whoosh_fast',FB2e-0.15,-20,'',1.0)
items.append(('musik/musik_day.mp3',0.0,-15.5,f'atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={DUR-0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t,0)*1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
