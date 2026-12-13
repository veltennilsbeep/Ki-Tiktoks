# Gondel Teil 3 mix: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik for ebur128 checks)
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
def ramp(expr): return f"volume='{expr}':eval=frame,"
T_GRAB=0.4; T_KICKF=EV['KICK']-0.5; T_LIFT=EV['LIFT']; T_OUT=T_LIFT+0.15; T_UP=T_OUT+0.7; T_BOARD=EV['BOARD']; T_STOP=20.77
T_GR_GO=T_BOARD+4.55; T_GR_END=T_GR_GO+8.9; T_ACC=LN['r01'][0]-0.3; T_FL0=LN['t08'][0]+2.2; T_FL1=T_FL0+1.8; T_STAND=LN['b01'][0]+1.75
sfx('sfx_nachricht',EV['R8'],0,'highpass=f=180,',1.6); sfx('sfx_nachricht',EV['CARD'],0,'highpass=f=180,',1.6)
# under the desk: heartbeat, the grab, the kick, he falls back
sfx('sfx_herz',0.0,-17,'aloop=loop=8:size=60000,',T_LIFT)
sfx('sfx_tension',0.0,-23,'',4.0)
sfx('body_hit',T_GRAB+0.05,-17,'lowpass=f=2500,',0.5)
sfx('whoosh_fast',T_KICKF-0.1,-18,'',0.8)
sfx('body_hit',T_KICKF+0.1,-12,'lowpass=f=3000,',0.6)
sfx('body_hit',EV['KICK']-0.15,-18,'lowpass=f=1200,',0.6)
sfx('sfx_atmen',0.3,-23,'',3.0)
# the lift starts: switch, motor, rattling chairs (loud in the station, fades on the ride)
sfx('sfx_schalter',T_LIFT-0.05,-14,'',0.4)
sfx('machine_start',T_LIFT,-15,'',2.5)
sfx('machine_loop',T_LIFT+0.6,-17,LOOP+ramp('if(lt(t,4.5),1,max(0.15,1-(t-4.5)/3))'),T_STOP-T_LIFT,0.4)
sfx('gondeltuer',T_LIFT+1.8,-22,'lowpass=f=2500,',1.3)
sfx('sfx_run_indoor',T_UP-0.1,-15,'',T_BOARD-T_UP-0.2)
sfx('sfx_atmen',T_UP,-19,'',3.5)
sfx('gondeltuer',T_BOARD-0.25,-16,'lowpass=f=2500,',1.2)
sfx('body_hit',T_BOARD+0.05,-19,'lowpass=f=1500,',0.5)
sfx('sfx_schalter',T_BOARD+1.05,-15,'lowpass=f=3000,',0.4)
# on the chair: wind, the groomer below chasing (gets louder), Regel 8, the Mittelstation
sfx('wind_berg',T_BOARD+0.8,-17,LOOP+ramp('min(1,t/2)'),T_STOP-T_BOARD+0.2,0.6)
sfx('blizzard',T_BOARD+2.0,-27,LOOP,T_STOP-T_BOARD-2.0,1.0)
sfx('groomer',T_BOARD+0.5,-17,LOOP+ramp('if(lt(t,4.0),0.5,min(1,0.5+(t-4.0)/2))'),T_STAND+1.6-T_BOARD,0.5)
sfx('groomer_gear',T_GR_GO-0.1,-17,'',1.5)
sfx('sfx_herz',EV['R8'],-21,'aloop=loop=6:size=60000,',EV['read_r8'][1]-EV['R8'])
sfx('sfx_sirene',EV['MS']-0.5,-30,LOOP+ramp('min(1,t/3)'),LN['b01'][1]-EV['MS']+0.8,1.0)
sfx('gondeltuer',T_STOP+0.6,-17,'lowpass=f=3000,',1.3)
sfx('sfx_schalter',LN['b01'][0]+0.2,-16,'lowpass=f=3000,',0.4)
sfx('snow_steps',T_STAND-0.4,-20,'',1.2)
# the call from the real Toni, the flashback
sfx('sfx_telefon',EV['CALL'],-14,'',T_ACC-EV['CALL']+0.15)
sfx('sfx_schalter',T_ACC,-22,'',0.3)
sfx('room_tone',T_ACC,-34,LOOP,EV['CARD']-T_ACC,0.3)
sfx('whoosh_air',T_FL0-0.25,-18,'',0.8)
sfx('whoosh_air',T_FL1-0.2,-20,'',0.8)
sfx('sfx_tension',LN['t08'][1]-0.4,-24,'',5.0)
items.append(('musik/musik_day.mp3',0.0,-15.5,f'atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={DUR-0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t,0)*1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
