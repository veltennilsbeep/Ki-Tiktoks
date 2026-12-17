# python3 mix_io.py intro|outro <video_silent.mp4> <out.mp4>
import subprocess, sys
part, vid, out = sys.argv[1:4]; A = '../audio/'
if part == 'intro':
    DUR = 5.5; voice = [('intro_a.mp3', 0.15), ('intro_b.mp3', 3.8)]
    sfx = [('sfx/trommelwirbel.wav', 2.55, 0.55), ('sfx/knall.wav', 3.75, 0.45), ('sfx/pop.mp3', 3.75, 0.5), ('sfx/glitzer.wav', 3.85, 0.3)]
else:
    DUR = 8.141; voice = [('outro.mp3', 0.55)]
    sfx = [('sfx/klingel.wav', 0.0, 0.45), ('sfx/klingel.wav', 0.8, 0.22), ('sfx/klingel_kurz.wav', 1.6, 0.2), ('sfx/pop.mp3', 2.35, 0.35), ('sfx/pop.mp3', 3.77, 0.3), ('sfx/pop.mp3', 4.57, 0.3)]
ins = ['-i', vid]; F = []; vb = []; sb = []; i = 1
for f, t in voice:
    ins += ['-i', A + f]; d = int(t * 1000); F.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={d}|{d}[v{i}]'); vb.append(f'[v{i}]'); i += 1
for f, t, g in sfx:
    ins += ['-i', A + f]; d = int(t * 1000); F.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g},adelay={d}|{d}[s{i}]'); sb.append(f'[s{i}]'); i += 1
F.append(''.join(vb) + f'amix=inputs={len(vb)}:normalize=0,loudnorm=I=-16:TP=-3,apad,atrim=0:{DUR}[vv]')
F.append(''.join(sb) + f'amix=inputs={len(sb)}:normalize=0,apad,atrim=0:{DUR}[ss]')
F.append('[vv][ss]amix=inputs=2:normalize=0,alimiter=limit=0.89[a]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', ';'.join(F), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-t', str(DUR), '-movflags', '+faststart', out], check=True)
print('ok', part, DUR)
