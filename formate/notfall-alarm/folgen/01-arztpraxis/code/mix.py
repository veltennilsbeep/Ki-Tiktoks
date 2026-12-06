# usage: python3 mix.py <ton_dir> <out.wav>
import sys, subprocess
D, OUT = sys.argv[1], sys.argv[2]
DUR = 99.9
# (file, start_s, gain_dB, extra_filter)
VO = [  # key, line start, offset of first word in file
 ('00',4.6,0.24),('01',8.2,0.32),('02',11.6,0.24),('03',14.6,0.08),('04',25.6,0.08),('05',36.9,0.24),('06',38.6,0.16),
 ('07',45.0,0.32),('08',47.4,0.72),('09',59.0,0.16),('10',68.2,0.08),('11',71.0,0.16),('12',82.5,0.08),('13',86.8,0.08),
 ('m2',17.3,0.16),('m4',55.6,0.16),('m6',75.3,0.16),('m7',92.0,0.16),
 # readings of the incoming messages (Ben, inner voice) + end question
 ('r1',0.8,0.086),('r2',31.95,0.16),('r3',49.55,0.086),('r4',62.15,0.089),('r5',89.95,0.09),('end',95.6,0.16)]
items = []
for i,t,off in VO:
    sp = 1.1 if i in ('12','13') else 1
    f = 'atempo=1.1,' if sp>1 else ''
    inner = i.startswith('m') or i.startswith('r') or i=='end'
    g = 2 if i=='04' else (-3 if inner else -1)
    # inner voice stays clear (Nils 06.12.: Stimme nie dumpf filtern)
    items.append((f'vo/vo_{i}.mp3', t-off/sp, g, f+'loudnorm=I=-16:TP=-2,'))
def sfx(n,t,g,flt='',trim=None):
    tr = f'atrim=0:{trim},asetpts=PTS-STARTPTS,afade=t=out:st={max(trim-0.3,0)}:d=0.3,' if trim else ''
    items.append((f'sfx/sfx_{n}.mp3', t, g, 'silenceremove=start_periods=1:start_threshold=-45dB,'+tr+flt))
# Nils' notification sound on every incoming message + end card
for t in (0.4,31.6,49.2,61.8,89.6,95.3): sfx('nachricht',t,0,'highpass=f=180,',1.6)
sfx('telefon',66.4,-14,'aloop=loop=2:size=60000,',1.7)
sfx('schluessel',54.4,-12,'',1.6)
sfx('schritte',17.2,-14,'',6.8); sfx('schritte',34.4,-14,'',7.0)
sfx('schritte',69.6,-10,'atempo=1.6,',6.2)
sfx('schritte',78.3,-22,'lowpass=f=2500,aecho=0.8:0.7:60:0.3,',3.9)
sfx('tuer_zu',74.3,-10,'',1.5)
sfx('atmen',73.8,-12,'',4.4)
sfx('herz',89.6,-14,'aloop=loop=5:size=60000,',5.5)
sfx('tension',89.6,-18,'',4.0)
sfx('praxis_atmo',0.0,-28,'aloop=loop=-1:size=2e6,',72.6)
sfx('uhr',0.0,-32,'aloop=loop=-1:size=2e6,',72.6)
items.append(('musik/musik_echoes.mp3',0.0,-13,'atrim=0:99.9,asetpts=PTS-STARTPTS,afade=t=in:d=1.5,afade=t=out:st=99.6:d=0.3,'))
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
