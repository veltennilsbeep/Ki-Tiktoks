# Tonmischung #03 Rucksack-Schirm – nur echte Aufnahmen (Mixkit/Ians Sammlungen)
import subprocess
U="/mnt/user-data/uploads/Erfindungen bauen Format/"; A=U+"Audio 03 Rucksack-Schirm/schirm/"
DUR=81.6
S={'slide':A+'mixkit_1898.mp3','pop':A+'mixkit_2364.mp3','air':A+'mixkit_2605.mp3','tape':A+'mixkit_3102.mp3','pclick':A+'mixkit_1124.mp3','tclick':A+'mixkit_1131.mp3',
 'switch':A+'mixkit_2585.mp3','lock':A+'mixkit_2857.mp3','saw':A+'mixkit_827.mp3','spray':A+'mixkit_3215.mp3','fan':A+'mixkit_1833.mp3','woosh':A+'mixkit_1168.mp3','wind':A+'mixkit_2658.mp3',
 'rainU':A+'mixkit_1263.mp3','rain':A+'mixkit_1253.mp3','pant':A+'mixkit_58.mp3','bark':A+'mixkit_741.mp3','pant2':A+'mixkit_52.mp3','soggy':A+'mixkit_3167.mp3','steps':A+'mixkit_536.mp3',
 'tools':A+'mixkit_3202.mp3','clink':A+'mixkit_2183.mp3','drip':A+'mixkit_3179.mp3','motor':A+'mixkit_855.mp3','beep':A+'mixkit_221.mp3',
 'wf':U+'Sound effects/whoosh_fast.mp3','fall':U+'Sound effects/bodyfall.mp3','screw':U+'Audio 01 Fliegendes Handy/sfx_screw.mp3','thud':U+'Audio 01 Fliegendes Handy/sfx_thud.mp3'}
ev=[('wf',0.1,-16,0.6,0),('thud',1.12,-16,0.35,0),('wf',1.15,-18,0.5,0),*[('tape',x,-12,d,0) for x,d in ((1.45,0.5),(2.02,0.4),(2.48,0.4),(2.95,0.55))],('pop',3.38,-13,0.3,0),('air',3.38,-17,0.5,0),('pclick',5.95,-10,0.2,0),
 ('air',7.2,-16,0.6,0),('fall',7.72,-12,0.8,0),('tape',8.75,-10,0.35,0),('wf',9.0,-15,0.5,0),('air',9.3,-14,0.6,0),('thud',9.95,-18,0.4,0),
 ('wf',10.25,-15,0.6,0),('tools',10.6,-16,0.5,0),('wf',11.25,-17,0.5,0),('saw',11.35,-12,0.75,0),('thud',12.05,-17,0.4,0),('tclick',12.65,-14,0.3,0),('tclick',13.2,-14,0.3,0),
 ('screw',13.65,-15,0.55,0),('screw',14.25,-15,0.55,0),('slide',14.9,-14,0.8,0),('slide',15.8,-12,0.75,0),('slide',16.7,-15,0.75,0),('lock',17.45,-12,0.25,0),('screw',17.65,-15,1.0,0),
 ('pop',18.82,-12,0.3,0),('air',18.82,-16,0.5,0),('slide',19.0,-18,0.6,0),('switch',19.85,-10,0.2,0),('fan',19.95,-21,3.3,0),('wind',20.2,-16,3.0,0),('woosh',20.75,-12,0.8,0),
 ('fall',22.35,-14,0.7,0),('slide',22.5,-14,0.7,0),('pop',23.45,-14,0.3,0),
 ('wf',26.2,-15,0.6,0),('tools',26.55,-16,0.5,0),('wf',27.0,-17,0.5,0),('slide',27.1,-13,1.3,0),('slide',28.55,-16,0.7,0),
 *[('lock',29.8+i*0.137,-16,0.15,0) for i in range(8)],*[('pclick',31.1+i*0.112,-15,0.12,0) for i in range(8)],
 ('fan',32.15,-21,5.5,0),('wind',32.15,-16,5.5,0),('spray',33.95,-12,1.5,0),('drip',35.0,-16,0.6,0),('drip',36.7,-16,0.6,0),
 ('slide',37.8,-16,0.6,0),('lock',38.7,-10,0.25,0),('tclick',39.45,-12,0.3,0),('slide',39.8,-16,0.7,0),('pclick',40.6,-10,0.2,0),('pclick',40.85,-10,0.2,0),('tclick',41.6,-12,0.3,0),
 ('fan',42.75,-21,6.0,0),('wind',42.75,-16,5.7,0),('woosh',43.2,-16,0.8,0),('spray',46.4,-12,1.5,0),('drip',49.1,-14,0.6,0),
 ('slide',50.0,-14,1.0,0),('clink',51.0,-12,0.4,0),('clink',51.6,-18,0.3,0),
 ('tools',52.7,-16,0.6,0),('wf',54.9,-16,0.6,0),('drip',56.6,-11,0.6,0),('beep',57.0,-17,0.3,0),('wf',59.0,-16,0.6,0),('pclick',60.5,-10,0.2,0),
 ('tclick',61.75,-12,0.3,0),('lock',62.5,-12,0.25,0),('slide',63.1,-18,0.5,0),('slide',63.9,-14,0.7,0),('pclick',64.5,-12,0.2,0),('pclick',65.15,-12,0.2,0),('beep',65.25,-15,0.3,0),
 ('spray',65.85,-12,0.5,0),('beep',66.0,-16,0.3,0),('motor',66.42,-22,0.4,0),('pop',66.45,-12,0.3,0),('air',66.45,-16,0.5,0),('soggy',67.35,-12,0.7,0),('motor',68.2,-22,0.6,0),('air',68.3,-18,0.5,0),
 ('rainU',68.95,-13,8.9,0),('rain',68.95,-19,8.9,0),('steps',68.95,-16,3.6,0),('pant',68.95,-17,3.0,0),('woosh',71.0,-16,0.8,0),('motor',72.85,-22,0.6,0),('air',72.9,-18,0.5,0),
 ('pant2',74.1,-14,1.5,0),('soggy',75.7,-10,0.5,0),('soggy',76.1,-11,0.5,0),('pop',76.75,-10,0.3,0),('air',76.75,-14,0.5,0),('bark',77.1,-15,0.7,0),
 ('wf',77.85,-15,0.6,0),('soggy',78.0,-12,0.5,0),('pop',78.5,-12,0.3,0),('motor',78.45,-22,0.4,0),('bark',80.4,-17,0.6,0)]
args=['ffmpeg','-y','-v','error']
for k,_,_,_,o in ev: args+=['-ss',str(o),'-i',S[k]]
fl=[]; lab=[]
for i,(k,st,g,d,o) in enumerate(ev):
    fl.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{d},afade=t=in:d=0.02,afade=t=out:st={max(0,d-0.15)}:d=0.15,volume={g}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}]"); lab.append(f"[s{i}]")
fl.append(''.join(lab)+f"amix=inputs={len(lab)}:normalize=0,apad=whole_dur={DUR},atrim=0:{DUR}[sfx]")
subprocess.run(args+['-filter_complex',';'.join(fl),'-map','[sfx]','-c:a','pcm_s16le','/tmp/work/audio/sfx.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i',U+'Audio 03 Rucksack-Schirm/voiceover.mp3','-af','loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,aformat=channel_layouts=stereo','/tmp/work/audio/vo_n.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-stream_loop','-1','-i',U+'Musik/It s Not Me.mp3','-af',f'loudnorm=I=-25:TP=-3,aresample=44100,aformat=channel_layouts=stereo,atrim=0:{DUR},volume=\'if(gt(t,77.85),1.6,1)\':eval=frame,afade=t=out:st={DUR-1.6}:d=1.6','/tmp/work/audio/mus.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/work/audio/vo_n.wav','-i','/tmp/work/audio/mus.wav','-i','/tmp/work/audio/sfx.wav','-filter_complex',f'[0:a]apad=whole_dur={DUR}[v];[v][1:a][2:a]amix=inputs=3:normalize=0,alimiter=limit=0.95,atrim=0:{DUR}[a]','-map','[a]','-c:a','aac','-b:a','192k','/tmp/work/audio/final_audio.m4a'],check=True)
print('mixed', len(ev), 'events')
