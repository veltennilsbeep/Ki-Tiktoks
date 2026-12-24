# Langes Video „14 Tage bis zum Abiball – Staffel 2 (Lena) komplett“ (16:9, 1920x1080) – genau wie Daniels lang/build.py (Nils 24.12.):
# Teile aus den fertigen Kurzvideos ohne den sich wiederholenden Einstieg („Das ist Lena …“ + Rückblende + „Das Problem“) und ohne das
# Abstimmungs-Ende („Soll Lena …? Oder …? Kommentiert ein Wort.“), Hintergrund = weichgezeichneter oberer Bildteil, Folge hochkant mittig.
# Vor Tag 2–15 der Tag-Nacht-Übergang an Lenas Haus (src/tagnacht_lena.js, 120 fps gerendert) mit „TAG n“ + Ansage (Richard, aus Staffel 1).
# Der Abiball (F16) und das Finale (F17) ohne Übergang (gleicher Tag), nur Kapitel.
# python3 lang/build.py [nur_bis_folge]   → lang/out/lang.mp4 (+ kapitel.json)
import json, os, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(D); UP = '/home/claude/lang_lena_src/'   # finale Kurzvideos aus ki-tiktoks-uploads (F1/F2 aus dem Git-Verlauf)
OUT = D + '/out/'; os.makedirs(OUT, exist_ok=True)
FONT = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
DANIEL = os.path.join(os.path.dirname(P), 'staffel1-daniel')
# Ordner der eingeplanten Fassung je Folge (v2 bei F14/F15; F7 und F13 v2 nutzen f7/f13)
ORD = {n: str(n) for n in range(1, 18)}; ORD[14] = '14v2'; ORD[15] = '15v2'
def src(n): return UP + f'f{ORD[n]}.mp4'
def TL(n): return json.load(open(f'{P}/f{ORD[n]}/plan/timeline.json'))
def S(n, i): return TL(n)['sentences'][i]['start']
def dur(n): return TL(n)['duration']
# (Start-Satz, End-Satz [exklusiv, None = bis Schluss]) – Start = „Ihr habt kommentiert:“ bzw. „Und jetzt das, was knapp verloren hat:“
CUT = {1: (None, 22), 2: (5, 22), 3: (6, 30), 4: (6, 32), 5: (6, 31), 6: (7, 31), 7: (6, 30), 8: (6, 29), 9: (6, 29), 10: (6, 22), 11: (7, 29), 12: (7, 28),
       13: (7, 30), 14: (7, 27), 15: (7, 29), 16: (7, 31), 17: (3, None)}
UEB = {n: f'TAG {n}' for n in range(2, 16)}
KAP = {16: 'Der Abiball', 17: 'Das Finale'}
ENC = ['-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '17', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '30', '-g', '60',
       '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2']
def run(a): r = subprocess.run(a, capture_output=True, text=True); assert r.returncode == 0, r.stderr[-2000:]
def segment(n, i):
    a, b = CUT[n]; t0 = 0.0 if a is None else S(n, a) - 0.04; t1 = dur(n) if b is None else S(n, b) - 0.04; d = t1 - t0
    fc = (f"[0:v]trim={t0:.3f}:{t1:.3f},setpts=PTS-STARTPTS,split[a][b];"
          f"[a]crop=1080:608:0:120,scale=192:108,boxblur=6:3,eq=brightness=-0.1:saturation=1.15,scale=1920:1080:flags=bicubic[bg];"
          f"[b]scale=-2:1080:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:0,format=yuv420p,scale=out_color_matrix=bt709:out_range=tv[v];"
          f"[0:a]atrim={t0:.3f}:{t1:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.12,afade=t=out:st={d - 0.3:.3f}:d=0.3[au]")
    o = f'{OUT}s{i:02d}_f{n}.mp4'
    if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(src(n)): return o, d
    run(['ffmpeg', '-y', '-v', 'error', '-i', src(n), '-filter_complex', fc, '-map', '[v]', '-map', '[au]', *ENC, o]); return o, d
ANS = json.load(open(DANIEL + '/lang/ansagen.json')); ANS_MP3 = DANIEL + '/audio/ansagen_tage.mp3'
FR = P + '/out/tnf'   # Bilder 100–206 von 240 aus tagnacht_lena.html (u 0,42 … 0,86): Nacht mit Mond → Morgen → Sonne oben
def uebergang(text, i, key):
    clip = f'{OUT}tn_lena.mp4'
    if not os.path.exists(clip):
        run(['ffmpeg', '-y', '-v', 'error', '-framerate', '120', '-start_number', '100', '-i', FR + '/f_%05d.png', '-frames:v', '107', '-vf', "scale=608:1080:flags=lanczos,tmix=frames=4:weights='1 2 2 1',framestep=4,setpts=N/30/TB", '-r', '30', '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', clip])
    cl = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', clip], capture_output=True, text=True).stdout)
    a = ANS[key]; vs = max(0, a['start'] - 0.03); vl = a['ende'] - vs + 0.08; vo = 0.06; d = round(vo + vl + 0.1, 3); tx = text.replace(':', '\\:')
    v0 = f"trim=start={max(0, cl - d):.3f},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={max(0, d - cl) + 0.1:.3f}"
    vf = f"split[q1][q2];[q1]scale=192:108,boxblur=6:3,eq=brightness=-0.1:saturation=1.15,scale=1920:1080:flags=bicubic[bgu];[bgu][q2]overlay=(W-w)/2:0,drawtext=fontfile={FONT}:text='{tx}':fontsize=130:fontcolor=white:borderw=9:bordercolor=0x1a1a24:x=(w-text_w)/2:y=(h-text_h)/2-170:alpha='if(lt(t,0.1),t/0.1,if(lt(t,{d - 0.08:.2f}),1,({d:.2f}-t)/0.08))',format=yuv420p"
    au = f"[1:a]atrim={vs:.3f}:{vs + vl:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={vl - 0.05:.3f}:d=0.05,adelay={int(vo * 1000)}|{int(vo * 1000)},apad,atrim=0:{d:.3f},aformat=channel_layouts=stereo[au]"
    o = f'{OUT}s{i:02d}_ueb.mp4'
    if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(clip): return o, d
    run(['ffmpeg', '-y', '-v', 'error', '-i', clip, '-i', ANS_MP3, '-filter_complex', f'[0:v]{v0},{vf},trim=0:{d:.3f}[vv];' + au, '-map', '[vv]', '-map', '[au]', '-t', f'{d:.3f}', *ENC, o]); return o, d
if __name__ == '__main__':
    bis = int(sys.argv[1]) if len(sys.argv) > 1 else 17; teile = []; t = 0; kap = []
    for n in range(1, bis + 1):
        if n in KAP: kap.append((t, KAP[n]))
        if n in UEB: o, d = uebergang(UEB[n], len(teile), str(n)); teile.append(o); kap.append((t, UEB[n].title())); t += d
        elif n == 1: kap.append((0, 'Tag 1'))
        o, d = segment(n, len(teile)); teile.append(o); t += d; print(f'F{n}: {d:.1f} s', flush=True)
    open(OUT + 'liste.txt', 'w').write(''.join(f"file '{x}'\n" for x in teile))
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', OUT + 'liste.txt', '-c', 'copy', '-movflags', '+faststart', OUT + 'lang.mp4'])
    json.dump(kap, open(OUT + 'kapitel.json', 'w')); print('Gesamt', round(t, 1), 's'); print('\n'.join(f'{int(a // 60)}:{int(a % 60):02d} {b}' for a, b in kap))
