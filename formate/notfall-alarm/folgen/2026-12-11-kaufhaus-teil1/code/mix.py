# Kaufhaus Teil 1 mix: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik for ebur128 checks)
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
RUN=EV['RUN']; LIGHTS=RUN+1.45; DR=EV['DOOR']; T_RL=LN['r03'][0]-0.7; T_LID=LN['t04'][0]+2.1
for t in (EV['R1'],EV['R2'],EV['R3'],EV['R4'],EV['CARD']): sfx('sfx_nachricht',t,0,'highpass=f=180,',1.6)
# Kaufhaus at closing time: gong + announcement, crowd murmur
sfx('sfx_gong',0.0,-17,'',3.0)
sfx('sfx_menge',0.0,-27,LOOP,LIGHTS+0.2,0.2)
sfx('whoosh_fast',0.0,-20,'',1.2)
sfx('sfx_tension',LN['t01'][0]-0.6,-22,'',5.0)
# Santa steps on the escalator, little bells
sfx('sfx_gloeckchen',EV['SANTA']-0.1,-17,'',3.5)
sfx('sfx_herz',EV['R2'],-17,'aloop=loop=8:size=60000,',RUN-EV['R2']+0.2)
# run: whoosh, running steps, power cut, grilles rattle down
sfx('whoosh_fast',RUN,-16,'',1.2)
sfx('sfx_run_indoor',RUN+0.1,-13,'',LN['w01'][0]-RUN-0.2)
sfx('sfx_stromaus',LIGHTS,-11,'',1.6)
sfx('sfx_rollgitter',LIGHTS+0.15,-15,'',3.2)
sfx('sfx_rollgitter',LIGHTS+0.9,-21,'',2.6)
sfx('sfx_atmen',LN['w01'][0]-0.4,-21,'',3.0)
# Santa walks along the shelf: boots + a bell now and then, heartbeat
sfx('steps_boots',LN['w01'][0]-0.5,-19,'',3.6)
sfx('sfx_gloeckchen',LN['w01'][0]+0.4,-25,'',2.0)
sfx('steps_boots',LN['t02'][0],-18,'',3.6)
sfx('sfx_herz',LN['w01'][0],-16,'aloop=loop=12:size=60000,',EV['R3']-LN['w01'][0]+0.3)
# staff door, stairs down, Lager
sfx('sfx_tuer_knarr',DR+0.8,-15,'',1.4)
sfx('sfx_schritte',DR+1.7,-12,'',LN['t03'][0]-DR-1.5)
sfx('room_tone',DR+1.95,-28,LOOP,DUR-DR-1.95,0.4)
sfx('sfx_atmen',LN['t03'][0]-0.3,-21,'',3.0)
sfx('sfx_tension',T_LID-0.2,-21,'',5.0)
# Roth in the Lager door: door, torch click, steps, heartbeat until the card
sfx('sfx_tuer_auf',T_RL-0.4,-17,'',1.6)
sfx('sfx_schalter',T_RL,-12,'',1.0)
sfx('sfx_schritte',T_RL+0.1,-19,'',1.2)
sfx('sfx_herz',LN['r03'][0],-16,'aloop=loop=12:size=60000,',EV['CARD']-LN['r03'][0]+0.4)
items.append(('musik/musik_day.mp3',0.0,-15.5,f'atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={DUR-0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t,0)*1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
