import subprocess, json, sys
VO = "/home/claude/ki-tiktoks/formate/erfindungen/Audio 14 Mikrowelle/voiceover.mp3"
o = subprocess.run(['ffmpeg','-nostats','-i',VO,'-af','silencedetect=n=-40dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
S=[];st=None
for l in o.splitlines():
    if 'silence_start' in l: st=float(l.split('silence_start: ')[1])
    if 'silence_end' in l: S.append((st,float(l.split('silence_end: ')[1].split()[0])))
KEEP=0.10
# Abschnitte behalten: von Ende vorheriger Kürzung bis Beginn der nächsten
cuts=[]  # (a,b) wegschneiden: Mitte der Stille
for a,b in S:
    if b>67.95: continue
    d=b-a
    if d>KEEP+0.02:
        m=a+ (KEEP/2); cuts.append((m, b-KEEP/2))
segs=[];p=0.0
for a,b in cuts: segs.append((p,a)); p=b
END=68.15; segs.append((p,END))
json.dump({'cuts':cuts,'segs':segs},open('/tmp/work/audio/cuts.json','w'))
fl=[]; 
for i,(a,b) in enumerate(segs): fl.append(f"[0:a]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={max(0,b-a-0.008):.4f}:d=0.008[s{i}]")
fl.append(''.join(f'[s{i}]' for i in range(len(segs)))+f"concat=n={len(segs)}:v=0:a=1[o]")
subprocess.run(['ffmpeg','-y','-v','error','-i',VO,'-filter_complex',';'.join(fl),'-map','[o]','-ar','44100','/tmp/work/audio/vo_cut.wav'],check=True)
tot=sum(b-a for a,b in segs); print('neu',round(tot,3),'cuts',len(cuts))
