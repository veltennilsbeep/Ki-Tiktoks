# Schulbus Teil 2 mix: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik for ebur128 checks)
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
    if k in ('drv01','drv02'): g=-3   # driver talks in the shop, Ben hides in the Backstube
    # voice stays clear (Nils 06.12.: Stimme nie dumpf filtern) -> no filter, no reverb
    items.append((f'vo/vo_{k}.mp3', v['place'], g, f+'loudnorm=I=-16:TP=-2,'))
def sfx(n,t,g,flt='',trim=None,fin=0):
    tr = f'atrim=0:{trim},asetpts=PTS-STARTPTS,afade=t=out:st={max(trim-0.3,0)}:d=0.3,' if trim else ''
    fi = f'afade=t=in:d={fin},' if fin else ''
    items.append((f'sfx/{n}.mp3', t, g, 'silenceremove=start_periods=1:start_threshold=-45dB,'+tr+fi+flt))
LOOP='aloop=loop=-1:size=2e6,'
IN, TB, BELL, OUTT = EV['IN'], EV['BUS'], EV['BELL'], EV['OUT']
for t in (EV['R5'],EV['R6'],EV['R7'],EV['R8']): sfx('sfx_nachricht',t,0,'highpass=f=180,',1.6)
# street: birds, light traffic, the bus engine coming closer
sfx('sfx_voegel',0.0,-27,LOOP,IN+0.3,0.3)
sfx('sfx_stadt',0.0,-30,LOOP,IN+0.3,0.3)
sfx('sfx_motor',0.0,-19,LOOP+'lowpass=f=900,',IN-0.6,0.0)
sfx('sfx_tension',0.0,-20,'',4.0)
sfx('sfx_herz',LN['b01'][0],-18,'aloop=loop=8:size=60000,',EV['read_r5'][1]-LN['b01'][0])
# v3 hook: the bus comes closer (roar, horn) while Kowalski shouts; it is still rolling when Ben turns back
sfx('sfx_motor',1.8,-12,LOOP,IN-1.8,0.5)
sfx('sfx_hupe',LN['k00b'][0]+2.4,-11,'',1.6)
sfx('sfx_schritte',LN['k00b'][0]+3.2,-14,'',1.0)
sfx('sfx_schritte',LN['k02'][0]+0.1,-11,'',IN-LN['k02'][0]+0.2)
sfx('sfx_atmen',LN['k02'][0]+0.4,-17,'',IN+1.0-(LN['k02'][0]+0.4))
# shop: bell, room tone; bus brakes outside (muffled), door
sfx('sfx_ladenglocke',IN-0.45,-15,'lowpass=f=6000,',1.6)
sfx('room_tone',IN-0.2,-30,LOOP,OUTT-IN+0.3,0.3)
sfx('sfx_motor',IN-0.6,-26,LOOP+'lowpass=f=500,',TB-IN+0.9,0.3)
sfx('sfx_bremse',TB-0.9,-22,'lowpass=f=2500,',1.8)
sfx('sfx_tuer_auf',TB+0.1,-26,'lowpass=f=2000,',1.4)
sfx('sfx_schritte',LN['bk01'][1]-1.0,-16,'',1.6)
sfx('sfx_tension',LN['t02'][0],-21,'',4.0)
sfx('sfx_schritte',LN['bk02'][1]-0.1,-15,'',1.4)
sfx('sfx_tuer_knarr',LN['bk02'][1]+0.1,-20,'',1.4)
# Backstube: oven hum, bell, boots of the driver, heartbeat
sfx('sfx_ofen',LN['bk02'][1]+0.2,-27,LOOP,OUTT-LN['bk02'][1]+0.4,0.4)
sfx('sfx_ladenglocke',BELL-0.4,-19,'lowpass=f=4000,',1.6)
sfx('steps_boots',BELL-0.2,-21,'lowpass=f=3000,',1.4)
sfx('sfx_herz',EV['R6'],-16,'aloop=loop=10:size=60000,',OUTT-EV['R6'])
sfx('steps_boots',LN['drv02'][1]-0.2,-17,'',LN['t03'][1]+0.6-(LN['drv02'][1]-0.2))
sfx('sfx_run_indoor',LN['t03'][0]+0.4,-15,'',OUTT+0.5-(LN['t03'][0]+0.4))
sfx('sfx_tuer_knarr',OUTT-0.35,-16,'',1.4)
# yard: birds again, gate, breathing, tension at the end
sfx('sfx_voegel',OUTT-0.3,-26,LOOP,DUR-OUTT+0.3,0.4)
sfx('sfx_stadt',OUTT-0.3,-33,LOOP,DUR-OUTT+0.3,0.4)
sfx('sfx_atmen',OUTT,-18,'',3.0)
sfx('sfx_tuer_knarr',OUTT-0.2,-22,'',1.4)
sfx('sfx_tension',EV['R7'],-20,'',4.0)
sfx('sfx_tuer_knarr',LN['t04'][0]+3.2,-15,'',1.6)
sfx('sfx_herz',LN['t04'][0],-16,'aloop=loop=8:size=60000,',EV['R8']+1.5-LN['t04'][0])
# Schluss: Polizei. Martinshorn (selbst synthetisiert, kein ElevenLabs) kommt hinter den Gärten näher, Beamte rennen durchs Tor
RS=EV['read_r8'][1]
sfx('sfx_sirene',EV['R8']+0.5,-17,'',DUR-EV['R8']-0.5)
sfx('sfx_tuer_knarr',RS+0.1,-18,'',1.2)
sfx('steps_boots',RS+0.3,-12,'',2.9)
sfx('sfx_atmen',RS+2.4,-20,'',2.5)
items.append(('musik/musik_day.mp3',0.0,-15.5,f'atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={DUR-0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t,0)*1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
