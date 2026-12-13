# Gondel Teil 2 mix: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik for ebur128 checks)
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
T_SEAT=4.1; T_START=5.2; T_DISM=EV['read_r6'][1]-0.1; T_RUN=max(EV['RUN'],EV['read_r6'][1]-0.1+0.9); T_CROUCH=T_RUN+3.5; T_TONI=7.55; T_DRV_OUT=20.0; T_DRV_IN=LN['p01'][0]-0.55
for t in (EV['R5'],EV['R6'],EV['R7'],EV['CARD']): sfx('sfx_nachricht',t,0,'highpass=f=180,',1.6)
# hook: the emergency exit flies open, blizzard roars in, the Wirtin grabs his sleeve, he rips free
sfx('tuer_knarr',0.0,-15,'',1.0)
sfx('whoosh_air',0.0,-16,'',0.9)
sfx('blizzard',0.0,-17,LOOP+ramp('if(lt(t,3.5),1,max(0.35,1-(t-3.5)/2))'),T_START+0.2,0.05)
sfx('body_hit',0.6,-20,'lowpass=f=2500,',0.5)
sfx('whoosh_fast',EV['RIP']-0.9,-17,'',1.0)
sfx('snow_steps',2.3,-14,'',T_SEAT-2.2)
sfx('sfx_atmen',2.4,-21,'',3.0)
sfx('body_hit',T_SEAT+0.05,-23,'lowpass=f=1500,',0.5)
# the snowmobile: start, ride, swerve, stop
sfx('sm_start',4.7,-12,'',2.6)
sfx('sm_loop',T_START+0.6,-14,LOOP+ramp('min(1,t/0.6)'),T_DISM-T_START-2.6,0.3)
sfx('wind_berg',T_START+1.0,-18,LOOP+ramp('if(lt(t,9),min(1,t/2),max(0.2,1-(t-9)/2))'),T_DISM-T_START-1.0,0.5)
sfx('sfx_tension',T_TONI-0.2,-24,'',5.0)
sfx('tuer_knarr',T_TONI-0.1,-26,'',0.9)
# the groomer: distant diesel getting louder, cuts in, gear clunk, idles; its driver gets out
sfx('groomer',EV['R5']-1.0,-15,LOOP+ramp('min(1,0.12+0.88*pow(min(t,6.4)/6.4,2))'),DUR-EV['R5']+1.0,0.8)
sfx('groomer_gear',16.8,-16,'',1.5)
sfx('whoosh_fast',15.4,-15,'',1.2)
sfx('snow_steps',15.6,-17,'',1.6)
sfx('sfx_herz',EV['GROOM'],-22,'aloop=loop=8:size=60000,',T_DISM-EV['GROOM'])
# off the sled, run into the dark station, under the desk
sfx('snow_steps',T_DISM+0.05,-14,'',2.1)
sfx('steps_boots',T_RUN+2.0,-16,'',1.3)
sfx('sfx_atmen',T_RUN+0.4,-19,'',4.0)
sfx('sfx_herz',T_CROUCH,-17,'aloop=loop=40:size=60000,',EV['CARD']-T_CROUCH)
# the driver: flashlight click, steps in the snow, then on the station floor
sfx('sfx_schalter',T_DRV_OUT+0.45,-20,'',0.3)
sfx('snow_steps',T_DRV_OUT+0.2,-24,ramp('min(1,0.4+t/6)'),4.2)
sfx('steps_boots',T_DRV_OUT+4.3,-18,'',T_DRV_IN-T_DRV_OUT-4.3)
sfx('dielen',T_DRV_IN+0.05,-21,'',0.6)
# radio: crackle + ping around Toni's voice (the voice itself stays clean)
sfx('funk_ping',EV['RADIO']-0.05,-20,'',0.6)
sfx('funk_knack',EV['RADIO']+0.05,-22,'highpass=f=300,',LN['f05'][1]-EV['RADIO']+0.5)
sfx('funk_ping',LN['f05'][1]+0.15,-22,'',0.5)
sfx('sfx_tension',LN['t05'][0],-21,'',6.0)
items.append(('musik/musik_day.mp3',0.0,-15.5,f'atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={DUR-0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t,0)*1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
