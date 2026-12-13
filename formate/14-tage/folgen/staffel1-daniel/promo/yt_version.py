# YouTube-Fassung einer Folge (Nils 14.12.): Kurzvideo + Endsequenz (promo/out/promo.mp4), Musik läuft durch.
# Mischt den Ton der Folge mit verlängerter Dauer neu (gleiche Cues aus fN/mix.py) + Promo-Stimme + Plopps → fN/final_yt.mp4. NUR für YouTube!
import os, sys, subprocess, json, re
n = int(sys.argv[1]); P = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F = f'{P}/f{n}'; Y = f'{F}/yt'
PD = 6.0; POPS = [0.2, 0.5, 1.6, 3.1, 3.5]; VO_LEAD = 0.15
os.makedirs(Y + '/audio', exist_ok=True)
if not os.path.exists(Y + '/plan'): os.symlink(F + '/plan', Y + '/plan')
D = json.load(open(F + '/plan/timeline.json'))['duration']
# Stimme: Folge + Promo-Ansage dahinter
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', F + '/audio/voiceover_cut.wav', '-i', P + '/audio/promo_lang.mp3', '-filter_complex',
  f'[0:a]aresample=48000,aformat=channel_layouts=mono,apad,atrim=0:{D:.3f}[a];[1:a]aresample=48000,aformat=channel_layouts=mono,adelay={int(VO_LEAD * 1000)}[b];[a][b]concat=n=2:v=0:a=1[o]',
  '-map', '[o]', Y + '/audio/voiceover_cut.wav'], check=True)
src = open(F + '/mix.py').read()
src = src.replace("DIRS = ['../sfx/']", f"DIRS = ['{P}/sfx/']")
src = src.replace("DUR = TL['duration'];", f"DUR = TL['duration'] + {PD};", 1)
assert f"+ {PD};" in src
cues_extra = ''.join(f"q('pop_klick.mp3', {D + t:.3f}, 0.3)\n" for t in POPS)
src = src.replace("# Musik: animal_crossing_6am", cues_extra + "# Musik: animal_crossing_6am", 1)
open(Y + '/mix_yt.py', 'w').write(src)
r = subprocess.run(['python3', 'mix_yt.py'], cwd=Y, capture_output=True, text=True); print(r.stdout[-400:], r.stderr[-800:])
# Bild: Folge + Endsequenz, Ton: neue Mischung, Schluss 0,2 s ausblenden
T = D + PD
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', F + '/final.mp4', '-i', P + '/promo/out/promo.mp4', '-i', Y + '/audio/mix.wav', '-filter_complex',
  f'[0:v]trim=0:{D:.3f},setpts=PTS-STARTPTS,fps=30[a];[1:v]trim=0:{PD},setpts=PTS-STARTPTS,fps=30[b];[a][b]concat=n=2:v=1:a=0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v];[2:a]afade=t=out:st={T - 0.2:.3f}:d=0.2[au]',
  '-map', '[v]', '-map', '[au]', '-t', f'{T:.3f}', '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '15', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', '60',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', F + '/final_yt.mp4'], check=True)
print(f'F{n} YouTube-Fassung', round(T, 2), 's', os.path.getsize(F + '/final_yt.mp4') // 1e6, 'MB')
