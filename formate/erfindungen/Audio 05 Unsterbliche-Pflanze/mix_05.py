# Tonmischung #05 Unsterbliche Pflanze – nur echte Aufnahmen (Mixkit/Ians Sammlungen), keine ElevenLabs-SFX
import subprocess
U="/mnt/user-data/uploads/Erfindungen bauen Format/"; A4=U+"Audio 04 Kuehlbox-Laptop/sfx/mixkit_%s.mp3"; A5=U+"Audio 05 Unsterbliche-Pflanze/sfx/mixkit_%s.mp3"
DUR=76.2
S={'pclick':A4%1124,'click':A4%1120,'steam':A4%1458,'pop':A4%2364,'phit':A4%3204,'plate':A4%3158,'sparkle':A4%2350,'drill':A4%855,'drip':A4%1879,'sglitch':A4%2595,'tick':A4%1045,'lock':A4%2858,'beep':A4%221,'impact':A4%2903,'air':A4%1489,
 'bpop':A5%2357,'leaves':A5%2430,'rain':A5%2474,'wheels':A5%2819,'birds':A5%1239,'city':A5%2465,'fill':A5%1819,'bubble':A5%1317,'glitter':A5%2352,
 'wf':U+'Sound effects/whoosh_fast.mp3','wa':U+'Sound effects/whoosh_air.mp3','thud':U+'Audio 01 Fliegendes Handy/sfx_thud.mp3','screw':U+'Audio 01 Fliegendes Handy/sfx_screw.mp3'}
W=lambda t0,t1,g=-18: [('wheels',t0+i*0.55,g,0.6,0) for i in range(max(1,int((t1-t0)/0.55)))]
ev=[('wf',0.05,-16,0.6,0),('thud',0.95,-15,0.4,0),('pop',1.0,-18,0.2,0),('thud',4.25,-11,0.4,0),('pop',4.27,-14,0.2,0),('glitter',5.4,-24,1.5,0),('tick',5.4,-18,1.7,0),('bpop',7.6,-15,0.3,0),
 ('bpop',8.4,-12,0.3,0),('bpop',8.9,-12,0.3,0),('bpop',9.4,-12,0.3,0),('air',10.6,-14,0.6,0),('wf',11.0,-16,0.6,0),
 ('wf',12.6,-16,0.6,0),('phit',13.45,-16,0.3,0),('wa',13.0,-20,0.5,0),('plate',13.7,-20,0.4,0),('wf',15.8,-19,0.5,0),('wf',16.2,-17,0.5,0),('phit',16.88,-14,0.3,0),('phit',17.45,-17,0.3,0),
 ('leaves',18.2,-21,2.0,0),('sparkle',20.5,-21,1.0,0),*[('bubble',20.9+i*0.55,-17,0.3,0) for i in range(4)],('fill',21.0,-25,1.6,0),('glitter',22.6,-24,1.5,0),('sparkle',24.8,-22,1.0,0),('leaves',25.6,-20,1.8,0),('phit',27.2,-20,0.3,0),
 ('sparkle',28.2,-22,1.0,0),('wa',30.3,-19,0.6,0),('wf',31.5,-16,0.6,0),('phit',32.3,-15,0.3,0),('lock',32.75,-14,0.3,0),('lock',33.05,-14,0.3,0),('drill',32.95,-19,1.0,0.2),*[('screw',33.0+i*0.22,-18,0.2,0) for i in range(4)],('phit',34.3,-15,0.3,0),
 ('wf',34.4,-19,0.5,0),('click',34.95,-12,0.15,0),('click',35.25,-12,0.15,0),('sparkle',36.3,-20,1.0,0),*W(36.9,38.8,-16),('steam',39.4,-19,1.6,0),
 ('wf',42.0,-17,0.5,0),('pclick',42.9,-12,0.12,0),('beep',45.2,-15,0.3,0),*W(45.7,47.2,-16),('tick',47.4,-19,2.9,0),*W(47.5,50.1,-20),('tick',50.5,-17,2.2,0),('leaves',51.6,-21,1.2,0),
 ('wf',53.0,-16,0.5,0),('lock',53.8,-13,0.3,0),('wf',54.6,-16,0.6,0),('drill',55.0,-17,0.6,0.2),('thud',55.95,-17,0.3,0),('wf',55.9,-18,0.5,0),*[('screw',56.35+i*0.08,-19,0.15,0) for i in range(4)],*W(56.0,57.0,-18),
 ('rain',56.6,-17,4.0,2),('air',57.0,-15,0.8,0),('drip',57.1,-17,0.6,0.3),('sglitch',57.55,-14,0.4,0),*W(58.0,59.4,-16),('phit',58.5,-18,0.25,0),('phit',59.05,-18,0.25,0),('fill',59.45,-17,1.2,0),
 ('city',60.62,-27,11.1,3),('birds',63.0,-26,8.7,2),*W(60.62,62.3,-19),*W(62.6,68.4,-19),('phit',63.95,-17,0.25,0),('phit',64.35,-17,0.25,0),('leaves',66.5,-18,1.2,0),('glitter',66.4,-24,1.4,0),
 ('impact',71.7,-15,1.2,0),('sparkle',72.0,-22,1.2,0)]
args=['ffmpeg','-y','-v','error']
for k,_,_,_,o in ev: args+=['-ss',str(o),'-i',S[k]]
fl=[]; lab=[]
for i,(k,st,g,d,o) in enumerate(ev):
    fl.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{d},afade=t=in:d=0.02,afade=t=out:st={max(0,d-0.15)}:d=0.15,volume={g}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}]"); lab.append(f"[s{i}]")
fl.append(''.join(lab)+f"amix=inputs={len(lab)}:normalize=0,apad=whole_dur={DUR},atrim=0:{DUR}[sfx]")
subprocess.run(args+['-filter_complex',';'.join(fl),'-map','[sfx]','-c:a','pcm_s16le','/tmp/work/audio5/sfx.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i',U+'Audio 05 Unsterbliche-Pflanze/voiceover.mp3','-af','loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,aformat=channel_layouts=stereo','/tmp/work/audio5/vo_n.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-stream_loop','-1','-i',U+'Musik/It s Not Me.mp3','-af',f'loudnorm=I=-25:TP=-3,aresample=44100,aformat=channel_layouts=stereo,atrim=0:{DUR},volume=\'if(gt(t,71.7),1.6,1)\':eval=frame,afade=t=out:st={DUR-1.6}:d=1.6','/tmp/work/audio5/mus.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/work/audio5/vo_n.wav','-i','/tmp/work/audio5/mus.wav','-i','/tmp/work/audio5/sfx.wav','-filter_complex',f'[0:a]apad=whole_dur={DUR}[v];[v][1:a][2:a]amix=inputs=3:normalize=0,alimiter=limit=0.95,atrim=0:{DUR}[a]','-map','[a]','-c:a','aac','-b:a','192k','/tmp/work/audio5/final_audio.m4a'],check=True)
print('mixed', len(ev), 'events')
