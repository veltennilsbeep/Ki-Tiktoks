# Tonmischung #04 Kühlbox-Laptop – nur echte Aufnahmen (Mixkit/Ians Sammlungen), keine ElevenLabs-SFX
import subprocess
U="/mnt/user-data/uploads/Erfindungen bauen Format/"; A=U+"Audio 04 Kuehlbox-Laptop/sfx/mixkit_%s.mp3"
DUR=84.4
m=lambda i: A%i
S={'pclick':m(1124),'click':m(1120),'steam':m(1458),'pop':m(2364),'fan':m(1833),'fanstart':m(1832),'glitch':m(2594),'phit':m(3204),'boxopen':m(3190),
 'boxclose':m(483),'toydrop':m(3088),'plate':m(3158),'screenon':m(2578),'sparkle':m(2350),'drill':m(855),'drip':m(1879),'splash':m(3179),'sglitch':m(2595),
 'bubble':m(2925),'tick':m(1045),'powerup':m(2602),'buzz':m(2593),'holesaw':m(1823),'lock':m(2858),'tap':m(2585),'beep':m(221),'clink':m(2836),'keys':m(2839),
 'beach':m(1193),'kids':m(2264),'impact':m(2903),'air':m(1489),'wood':m(3141),
 'wf':U+'Sound effects/whoosh_fast.mp3','wa':U+'Sound effects/whoosh_air.mp3','thud':U+'Audio 01 Fliegendes Handy/sfx_thud.mp3','screw':U+'Audio 01 Fliegendes Handy/sfx_screw.mp3'}
ev=[('wf',0.05,-16,0.6,0),('thud',1.05,-15,0.4,0),('wa',1.3,-17,0.6,0),('phit',2.3,-20,0.3,0),*[('pclick',2.45+i*0.11,-13,0.12,0) for i in range(8)],
 ('fanstart',6.3,-20,1.2,0),('fan',7.3,-21,3.9,0),('steam',6.5,-16,1.4,0),('steam',8.3,-17,1.4,0),('glitch',9.1,-17,0.5,0),('pop',11.25,-10,0.3,0),('air',11.3,-14,0.7,0),
 ('wa',12.9,-18,0.5,0),('wf',15.5,-18,0.5,0),('wf',15.8,-15,0.6,0),('phit',16.62,-12,0.4,0),('boxopen',16.55,-17,0.7,0),('toydrop',17.3,-14,0.4,0),('toydrop',17.65,-14,0.4,0),
 ('wa',18.2,-20,0.5,0),('plate',18.95,-14,0.5,0),('wf',19.2,-18,0.5,0),('phit',20.05,-17,0.3,0),*[('pclick',21.05+i*0.22,-11,0.12,0) for i in range(4)],('boxclose',22.88,-16,0.3,0),
 ('boxclose',23.98,-12,0.35,0),('boxopen',24.4,-16,0.7,0),('screenon',24.5,-20,0.5,0),('sparkle',25.7,-18,1.2,0),
 ('wf',29.1,-16,0.6,0),('click',30.65,-11,0.15,0),('click',30.85,-12,0.15,0),('wf',32.3,-18,0.5,0),*[('wa',33.0+i*0.25,-20,0.4,0) for i in range(3)],*[('phit',33.6+i*0.25,-16,0.25,0) for i in range(3)],
 ('drill',33.62,-18,1.35,0.2),*[('screw',33.7+i*0.22,-18,0.2,0) for i in range(6)],('steam',37.3,-20,1.5,0),('drip',38.7,-18,1.6,0.3),('splash',41.55,-12,0.6,0),('sglitch',41.65,-18,0.4,0),
 ('wf',42.9,-16,0.6,0),('phit',43.58,-17,0.3,0),('boxopen',43.6,-17,0.6,0),('bubble',44.0,-14,0.4,0),('sparkle',45.5,-19,1.2,0),*[('pclick',49.0+i*0.22,-13,0.12,0) for i in range(6)],('tick',51.7,-17,2.5,0),
 ('wa',54.5,-18,0.5,0),('wf',55.0,-17,0.5,0),('wf',55.25,-18,0.5,0),('wf',55.9,-16,0.6,0),('powerup',57.5,-18,1.2,0),('buzz',58.6,-22,1.3,0),('wf',59.9,-17,0.5,0),
 ('holesaw',60.1,-15,1.0,0),('keys',61.0,-20,0.4,0),('wf',61.5,-17,0.5,0),('lock',62.2,-12,0.3,0),('wf',63.2,-18,0.5,0),('tap',63.85,-12,0.2,0),('beep',64.2,-16,0.3,0),('fanstart',63.9,-24,1.0,0),('fan',64.9,-25,4.4,0),
 ('tick',64.6,-17,2.6,0),('wf',67.4,-17,0.5,0),('phit',68.25,-15,0.3,0),('clink',68.3,-14,0.4,0),
 ('beach',69.4,-19,10.2,0),('kids',69.4,-27,10.2,2),*[('clink',t+0.35,-13,0.4,0) for t in (75.0,75.3,76.15,76.45,76.75,76.95,77.75,77.95,78.15,78.35)],('wa',77.0,-18,0.6,0),('phit',77.7,-17,0.3,0),
 ('impact',79.55,-15,1.2,0),('wa',82.2,-19,0.5,0),('clink',82.65,-12,0.4,0)]
args=['ffmpeg','-y','-v','error']
for k,_,_,_,o in ev: args+=['-ss',str(o),'-i',S[k]]
fl=[]; lab=[]
for i,(k,st,g,d,o) in enumerate(ev):
    fl.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{d},afade=t=in:d=0.02,afade=t=out:st={max(0,d-0.15)}:d=0.15,volume={g}dB,adelay={int(st*1000)}|{int(st*1000)}[s{i}]"); lab.append(f"[s{i}]")
fl.append(''.join(lab)+f"amix=inputs={len(lab)}:normalize=0,apad=whole_dur={DUR},atrim=0:{DUR}[sfx]")
subprocess.run(args+['-filter_complex',';'.join(fl),'-map','[sfx]','-c:a','pcm_s16le','/tmp/work/audio/sfx.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i',U+'Audio 04 Kuehlbox-Laptop/voiceover.mp3','-af','loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,aformat=channel_layouts=stereo','/tmp/work/audio/vo_n.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-stream_loop','-1','-i',U+'Musik/It s Not Me.mp3','-af',f'loudnorm=I=-25:TP=-3,aresample=44100,aformat=channel_layouts=stereo,atrim=0:{DUR},volume=\'if(gt(t,79.55),1.6,1)\':eval=frame,afade=t=out:st={DUR-1.6}:d=1.6','/tmp/work/audio/mus.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/work/audio/vo_n.wav','-i','/tmp/work/audio/mus.wav','-i','/tmp/work/audio/sfx.wav','-filter_complex',f'[0:a]apad=whole_dur={DUR}[v];[v][1:a][2:a]amix=inputs=3:normalize=0,alimiter=limit=0.95,atrim=0:{DUR}[a]','-map','[a]','-c:a','aac','-b:a','192k','/tmp/work/audio/final_audio.m4a'],check=True)
print('mixed', len(ev), 'events')
