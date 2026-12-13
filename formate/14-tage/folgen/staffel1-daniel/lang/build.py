# Langes Video „14 Tage bis sie kommt – Staffel 1 komplett“ (16:9, 1920x1080): Teile aus den fertigen Kurzvideos (ohne wiederholten Hook und ohne
# Abstimmungs-Ende) + Tag-Nacht-Übergänge („TAG n“) vor jeder Folge. Kurzvideos selbst bleiben unverändert (Nils 13.12.).
# python3 lang/build.py [nur_bis_folge]   → lang/out/lang.mp4
import json, os, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(D); UP = '/home/claude/lang_src/'   # Kopien von F1–F7 (aus ki-tiktoks-uploads bzw. dessen Git-Verlauf, dort werden alte Videos gelöscht)
OUT = D + '/out/'; os.makedirs(OUT, exist_ok=True)
FONT = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'; SFX = P + '/sfx/'
VID = {1: '2026-12-10-14tage-daniel-folge1', 2: '2026-12-10-14tage-daniel-folge2', 3: '2026-12-11-14tage-daniel-folge3', 4: '2026-12-11-14tage-daniel-folge4', 5: '2026-12-11-14tage-daniel-folge5',
       6: '2026-12-12-14tage-daniel-folge6', 7: '2026-12-12-14tage-daniel-folge7'}
def src(n): return UP + VID[n] + '.mp4' if n in VID else f'{P}/f{n}/final.mp4'
def S(n, i): return json.load(open(f'{P}/f{n}/plan/timeline.json'))['sentences'][i]['start']
def dur(n): return json.load(open(f'{P}/f{n}/plan/timeline.json'))['duration']
# (Folge, Start-Satz, End-Satz [exklusiv, None = bis Schluss], Übergang davor)
CUT = {1: (None, 29), 2: (None, 35), 3: (5, 34), 4: (6, 35), 5: (6, 34), 6: (6, 35), 7: (6, 36), 8: (6, 32), 9: (6, 33), 10: (6, 36), 11: (6, 34), 12: (6, 32), 13: (6, 33), 14: (6, 34), 15: (6, 32), 16: (5, 31), 17: (3, None)}
UEB = {n: ('zyklus', f'TAG {n}', f'LEA KOMMT IN {15 - n} TAGEN' if n < 14 else ('LEA KOMMT MORGEN' if n == 14 else 'LEA KOMMT HEUTE')) for n in range(2, 16)}; UEB[16] = ('abend', 'DAS DATE', 'TAG 15 · NACHMITTAGS'); UEB[17] = ('abend', 'DIE FRAGE', 'TAG 15 · ABENDS')
ENC = ['-c:v', 'libx264', '-preset', 'fast', '-tune', 'animation', '-crf', '17', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '30', '-g', '60',
       '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2']
def run(a): r = subprocess.run(a, capture_output=True, text=True); assert r.returncode == 0, r.stderr[-2000:]
def segment(n, i):
    a, b = CUT[n]; t0 = 0.0 if a is None else S(n, a) - 0.04; t1 = dur(n) if b is None else S(n, b) - 0.04; d = t1 - t0
    fc = (f"[0:v]trim={t0:.3f}:{t1:.3f},setpts=PTS-STARTPTS,split[a][b];"
          f"[a]scale=480:-2,crop=480:270,boxblur=7:2,eq=brightness=-0.08:saturation=1.15,scale=1920:1080:flags=bicubic[bg];"
          f"[b]scale=-2:1080:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:0,format=yuv420p,scale=out_color_matrix=bt709:out_range=tv[v];"
          f"[0:a]atrim={t0:.3f}:{t1:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.12,afade=t=out:st={d - 0.3:.3f}:d=0.3[au]")
    o = f'{OUT}s{i:02d}_f{n}.mp4'
    if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(src(n)): return o, d
    run(['ffmpeg', '-y', '-v', 'error', '-i', src(n), '-filter_complex', fc, '-map', '[v]', '-map', '[au]', *ENC, o]); return o, d
def uebergang(kind, text, sub, i):
    clip = f'{OUT}tn_{kind}.mp4'
    if not os.path.exists(clip):
        fr = '/tmp/claude-0/tnz' if kind == 'zyklus' else '/tmp/claude-0/tna'
        run(['ffmpeg', '-y', '-v', 'error', '-framerate', '30', '-i', fr + '/f_%05d.png', '-vf', 'scale=1920:1080:flags=lanczos', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', clip])
    d = 4.0 if kind == 'zyklus' else 3.0; t_in = d * (0.7 if kind == 'zyklus' else 0.35)
    tx = text.replace(':', '\\:')
    vf = (f"drawtext=fontfile={FONT}:text='{tx}':fontsize=170:fontcolor=white:borderw=10:bordercolor=0x1a1a24:x=(w-text_w)/2:y=(h-text_h)/2-40:"
          f"alpha='if(lt(t,{t_in}),0,if(lt(t,{t_in + 0.25}),(t-{t_in})/0.25,if(lt(t,{d - 0.25}),1,({d}-t)/0.25)))',"
          f"drawtext=fontfile={FONT}:text='{sub}':fontsize=46:fontcolor=0xffe066:borderw=6:bordercolor=0x1a1a24:x=(w-text_w)/2:y=(h-text_h)/2+110:"
          f"alpha='if(lt(t,{t_in + 0.1}),0,if(lt(t,{t_in + 0.35}),(t-{t_in + 0.1})/0.25,if(lt(t,{d - 0.25}),1,({d}-t)/0.25)))',format=yuv420p")
    au = (f"[1:a]volume=0.5,afade=t=out:st=0.6:d=0.3[w];[2:a]volume={0.22 if kind == 'zyklus' else 0.0},atrim=0:{d},afade=t=in:d=0.4,afade=t=out:st={d - 0.6}:d=0.6,adelay={int(d * 650)}|{int(d * 650)}[v];"
          f"[w][v]amix=inputs=2:normalize=0,apad,atrim=0:{d}[au]")
    o = f'{OUT}s{i:02d}_ueb.mp4'
    if os.path.exists(o): return o, d
    run(['ffmpeg', '-y', '-v', 'error', '-i', clip, '-i', SFX + 'uebergang_swoosh.mp3', '-i', SFX + 'voegel.mp3', '-filter_complex', f'[0:v]{vf}[vv];' + au, '-map', '[vv]', '-map', '[au]', '-t', str(d), *ENC, o]); return o, d
if __name__ == '__main__':
    bis = int(sys.argv[1]) if len(sys.argv) > 1 else 17; teile = []; t = 0; kap = []
    for n in range(1, bis + 1):
        if n in UEB: o, d = uebergang(*UEB[n], len(teile)); teile.append(o); kap.append((t, UEB[n][1].title())); t += d
        elif n == 1: kap.append((0, 'Tag 1'))
        o, d = segment(n, len(teile)); teile.append(o); t += d; print(f'F{n}: {d:.1f} s', flush=True)
    open(OUT + 'liste.txt', 'w').write(''.join(f"file '{x}'\n" for x in teile))
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', OUT + 'liste.txt', '-c', 'copy', '-movflags', '+faststart', OUT + 'lang.mp4'])
    json.dump(kap, open(OUT + 'kapitel.json', 'w')); print('Gesamt', round(t, 1), 's'); print('\n'.join(f'{int(a // 60)}:{int(a % 60):02d} {b}' for a, b in kap))
