# usage: python3 mix.py <ton_dir> <out.wav>
import sys, subprocess
D, OUT = sys.argv[1], sys.argv[2]
from timeline import build, o2n, NEW_END
DUR = round(NEW_END,2)
TL = build()
items = []
for i,v in TL.items():
    sp = 1.1 if i in ('12','13') else 1
    f = 'atempo=1.1,' if sp>1 else ''
    inner = i.startswith('m') or i.startswith('r') or i=='end'
    g = 2 if i=='04' else (-3 if inner else -1)
    # voice stays clear (Nils 06.12.: Stimme nie dumpf filtern)
    items.append((f'vo/vo_{i}.mp3', v['place'], g, f+'loudnorm=I=-16:TP=-2,'))
def sfx(n,t,g,flt='',trim=None,stretch=False):
    if trim:
        nl = o2n(t+trim)-o2n(t)
        if stretch and trim/nl>1.05: flt = f'atempo={min(trim/nl,2.0):.3f},' + flt
        trim = round(nl,3)
    t = o2n(t)
    tr = f'atrim=0:{trim},asetpts=PTS-STARTPTS,afade=t=out:st={max(trim-0.3,0)}:d=0.3,' if trim else ''
    items.append((f'sfx/sfx_{n}.mp3', t, g, 'silenceremove=start_periods=1:start_threshold=-45dB,'+tr+flt))
# Nils' notification sound on every incoming message + end card
for t in (0.55,31.6,49.2,61.8,89.6,95.3): sfx('nachricht',t,0,'highpass=f=180,',1.6)
sfx('telefon',66.4,-14,'aloop=loop=2:size=60000,',1.8)
sfx('schluessel',54.4,-12,'',1.6)
sfx('schritte',17.2,-14,'',6.8,True); sfx('schritte',34.4,-14,'',7.0,True)
sfx('schritte',69.6,-10,'atempo=1.6,',6.2)
sfx('schritte',74.5,-20,'lowpass=f=2500,aecho=0.8:0.7:60:0.3,',2.8)
sfx('tuer_zu',74.3,-10,'',1.5)
sfx('atmen',73.8,-12,'',4.4)
sfx('herz',89.6,-14,'aloop=loop=5:size=60000,',5.5)
sfx('tension',89.6,-18,'',4.0)
sfx('praxis_atmo',0.0,-28,'aloop=loop=-1:size=2e6,',72.6)
sfx('uhr',0.0,-32,'aloop=loop=-1:size=2e6,',72.6)
# music: Nils' track "Day" (from 06.12. on); skip its 2.1 s lead-in silence. Raw -15 LUFS -> -15.5 dB = ~12 dB under voice
items.append(('musik/musik_day.mp3',0.0,-15.5,f'atrim=2.1:{DUR+2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st={DUR-0.3}:d=0.3,'))
import os
if os.environ.get('VOONLY'): items=[x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp=[]; fc=[]; labs=[]
for k,(f,t,g,flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']
    ms = int(max(t,0)*1000)
    if os.environ.get('QUIET') and not f.startswith('vo/'): g=-90
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}:all=1[a{k}]'); labs.append(f'[a{k}]')
fc.append(''.join(labs)+f'amix=inputs={len(labs)}:normalize=0:duration=longest,apad,alimiter=limit=0.85[out]')
subprocess.run(['ffmpeg','-y',*inp,'-filter_complex',';'.join(fc),'-map','[out]','-t',str(DUR),'-ar','48000',OUT],check=True)
