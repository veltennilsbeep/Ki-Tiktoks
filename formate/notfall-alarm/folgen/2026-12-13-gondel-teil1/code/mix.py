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
    if who=='ann': g=-3          # loudspeaker announcement (level only, voice never filtered)
    items.append((f'vo/vo_{k}.mp3', v['place'], g, f+'loudnorm=I=-16:TP=-2,'))
def sfx(n,t,g,flt='',trim=None,fin=0):
    tr = f'atrim=0:{trim},asetpts=PTS-STARTPTS,afade=t=out:st={max(trim-0.3,0)}:d=0.3,' if trim else ''
    fi = f'afade=t=in:d={fin},' if fin else ''
    items.append((f'sfx/{n}.mp3', t, g, 'silenceremove=start_periods=1:start_threshold=-45dB,'+tr+fi+flt))
LOOP='aloop=loop=-1:size=2e6,'
LN2=LN
DEP=EV['DEPART']; T_GRAB=LN['f02'][0]+0.35; T_JUMP=DEP+4.1; RUNH=EV['RUNH']; T_HUTDOOR=RUNH+2.3; RUNS=EV['RUNS']; T_SKIDOOR=EV['read_r3'][1]+0.51; T_HIDE=RUNS+2.6; STOMP=EV['STOMP']; T_WIRT=LN['w02'][0]-1.2
for t in (EV['R1'],EV['R2'],EV['R3'],EV['R4'],EV['CARD']): sfx('sfx_nachricht',t,0,'highpass=f=180,',1.6)
# station: gong before the announcement, wind, cabins clacking over the rail
sfx('gong',0.0,-20,'',2.2)
sfx('whoosh_fast',0.0,-19,'',1.0)
sfx('wind_berg',0.0,-24,LOOP,T_HUTDOOR+0.4,0.2)
for i in range(9): sfx('sfx_schalter',0.6+i*2.4,-26,'lowpass=f=1800,',0.3)
sfx('gondeltuer',1.2,-21,'lowpass=f=3000,',1.3)
sfx('sfx_tension',LN['f01'][1],-22,'',6.0)
sfx('sfx_herz',EV['R1'],-18,'aloop=loop=14:size=60000,',LN['f02'][1]-EV['R1'])
sfx('body_hit',T_GRAB,-15,'lowpass=f=3000,',0.6)
sfx('whoosh_air',DEP,-15,'',0.8)
sfx('gondeltuer',T_JUMP+0.4,-18,'lowpass=f=3000,',1.3)
sfx('snow_steps',T_JUMP+0.4,-17,'',1.4)
sfx('steps_boots',EV['R2']+0.6,-19,'',2.4)
# run to the hut
sfx('whoosh_fast',RUNH,-17,'',1.2)
sfx('snow_steps',RUNH+0.2,-13,'',T_HUTDOOR-RUNH)
sfx('sfx_atmen',RUNH+0.6,-18,'',4.0)
sfx('tuer_knarr',T_HUTDOOR-1.0,-17,'',1.4)
# hut: fire, floorboards, Wirtin
sfx('kamin',T_HUTDOOR-0.6,-20,LOOP,RUNS+1.4-T_HUTDOOR+0.6,0.4)
sfx('wind',T_HUTDOOR,-31,LOOP+'lowpass=f=900,',DUR-T_HUTDOOR,0.5)
sfx('dielen',T_HUTDOOR+0.6,-16,'',0.6)
sfx('sfx_run_indoor',EV['read_r3'][0]+1.25,-14,'',T_HIDE-EV['read_r3'][0]-1.25)
sfx('tuer_knarr',T_SKIDOOR-0.3,-19,'',1.2)
# ski room: heartbeat, the door, Toni's boots, the Wirtin's steps
sfx('sfx_herz',T_HIDE,-17,'aloop=loop=30:size=60000,',EV['CARD']-T_HIDE)
sfx('sfx_atmen',T_HIDE+0.2,-22,'',3.0)
sfx('tuer_knarr',STOMP-0.6,-15,'',1.4)
sfx('steps_boots',STOMP-0.2,-13,'',1.8)
sfx('tuer_knarr',T_WIRT-3.6,-23,'',1.2)
sfx('dielen',T_WIRT-2.8,-21,'',0.6); sfx('dielen',T_WIRT-1.2,-20,'',0.6)
sfx('dielen',T_WIRT+0.4,-19,'',0.6)
sfx('sfx_tension',LN['w02'][1],-21,'',6.0)
items.append(('musik/musik_day.mp3',0.0,-15.5,f'atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={DUR-0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t,0)*1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
