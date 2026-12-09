# Mix Tierschule (Vorlage Zauberschule): Stimme -16 LUFS, Musik numbers/fallen_down je Abschnitt exakt gemessen (>= 10 dB unter der Stimme), SFX als einzelne Ereignisse
# Effekte: Spitzenpegel auf -6 dBFS normieren (kein loudnorm), relative Gains; Effekt-Bus ohne harten Begrenzer;
# Zwischenmix mit Reserve (x0.5, alimiter 0.7 ohne Pegelanhebung) als 32-bit-WAV, danach -14 LUFS / TP -1.
import json, os, re, subprocess, sys
TL = json.load(open('plan/timeline.json')); DUR = TL['duration']; SN = TL['sentences']
B = '/home/claude/ki-tiktoks/'
DIRS = ['../sfx/']
# Musik (Nils 07.12.): drei Tracks in formate/meine-schule/musik/ – fallen_down (traurig/gruselig, Markenzeichen), numbers (lustig/positiv, v. a. Anfänge),
# cry (Cigarettes After Sex – traurige Stellen, z. B. die Backstory am Ende). Darf innerhalb einer Folge wechseln.
# MUSIK = Liste von Abschnitten: (Datei, Start im Video, Ende im Video, Startpunkt im Song, Blende rein, Blende raus, Ziel-LUFS)
# Jeder Abschnitt wird einzeln auf sein Ziel gemessen und per Gain exakt eingestellt (ebur128), Standard -26 LUFS = >= 10 dB unter der Stimme (-16).
MDIR = B + 'formate/meine-schule/musik/'
MUSIK = None   # wird unten nach dem Timing gesetzt
VO = 'audio/voiceover_cut.wav'   # normale Stimme ohne Pitch (Nils 06.12.)
SFX_GAIN = 0.6
S = lambda i: SN[i]['start']
def shot(i, j, n):   # Zeitraum der Einstellung j (von n) in Satz i – wie im Video
    a = 0 if i == 0 else S(i) - 0.04; b = S(i + 1) - 0.04 if i + 1 < len(SN) else DUR
    return a + (b - a) * j / n, a + (b - a) * (j + 1) / n
def W(word, n=0):
    c = 0
    for s in SN:
        for w in s['words']:
            if re.sub(r'[^\wäöüß]', '', w['w'].lower()) == word.lower():
                if c == n: return w['start']
                c += 1
    raise KeyError(word)
def src(f):
    for d in DIRS:
        if os.path.exists(d + f): return d + f
    raise FileNotFoundError(f)
cues = []   # (Datei, Start, Gain, Optionen)
def q(f, t, g, **o): cues.append((f, t, g, o))
def at(i, k, j=0, n=1): a, b = shot(i, j, n); return a + (b - a) * k
# --- Hook: Tierschule, Anschuldigung ---
q('whoosh_fast.mp3', 0.05, 0.25); q('kids_laugh.mp3', 0.3, 0.1, length=1.8, lp=6000)
q('impact_cine.mp3', S(1), 0.3); q('gasp_female.mp3', S(1) + 0.35, 0.14, lp=5000)
q('giggle_kid.mp3', S(3) + 0.5, 0.12, length=1.0, lp=6000)
q('gasp_male.mp3', S(4) + 0.5, 0.14, lp=5000)
q('mk1045_tick_tock_clock_close_up.mp3', S(6), 0.22, length=2.2)
# --- Erinnerung: Hugo am Balken, ich renne los ---
q('door_open.mp3', S(7) + 0.05, 0.25)
q('run_indoor.mp3', S(10), 0.22, trim=(1.4, 2.6)); q('door_slam.mp3', S(11) - 0.2, 0.18, lp=5000)
# --- Direktorin Uhl (Kopf dreht sich) ---
q('whoosh_fast.mp3', at(11, 0.15), 0.18); q('boing.mp3', at(11, 0.55), 0.1, length=0.8)
q('impact_cine.mp3', S(13) + 0.25, 0.22)
q('mk1485_magic_sparkle_whoosh.mp3', S(14) + 0.25, 0.22)
# --- Verdächtige 1: Elsa ---
q('klick.mp3', S(15) - 0.05, 0.35, length=0.6)
q('mk1485_magic_sparkle_whoosh.mp3', S(16) + 0.3, 0.14)
q('whoosh_fast.mp3', at(17, 0.42), 0.25); q('mk1485_magic_sparkle_whoosh.mp3', at(17, 0.5), 0.2)
q('latch_click.mp3', S(18), 0.3); q('drawer.mp3', S(18) + 0.12, 0.28)
q('glitter.mp3', S(19), 0.12, length=1.6)
q('traurige_troete.mp3', S(20) + 0.2, 0.14)
# --- Verdächtiger 2: Moritz, Loch, Mensa ---
q('klick.mp3', S(22) - 0.05, 0.35, length=0.6)
q('impact_cine.mp3', S(24), 0.2)
q('hoch_whoosh.mp3', S(25), 0.18, length=1.0)
q('bubble_pop.mp3', S(26) + 0.15, 0.22); q('bubble_pop.mp3', S(26) + 0.45, 0.18)
q('boing.mp3', at(27, 0.12), 0.22, length=1.2); q('poof.mp3', S(27) + 0.12, 0.16, length=1.0, lp=3000)
q('giggle_kid.mp3', S(29) + 0.9, 0.1, length=0.9, lp=6000)
# --- Verdächtige 3: Cleo fehlt, Mitraten ---
q('klick.mp3', S(30) - 0.05, 0.35, length=0.6)
q('riser.mp3', S(34) - 1.6, 0.18, trim=(0.8, 2.4)); q('impact_cine.mp3', S(34), 0.32)
q('whoosh_fast.mp3', S(35), 0.18)
# --- Auflösung ---
q('heart_hit.mp3', S(38) + 0.1, 0.25)
q('run_indoor.mp3', S(39), 0.22, trim=(1.4, 2.8)); q('door_open.mp3', S(39), 0.2)
q('heart_hit.mp3', S(41) + 0.45, 0.3)
q('impact_cine.mp3', S(42), 0.3); q('gasp_male.mp3', S(42) + 0.2, 0.12, lp=5000)
q('mk1485_magic_sparkle_whoosh.mp3', at(44, 0.28), 0.3); q('hoch_glitzer.mp3', at(44, 0.3), 0.18, length=1.6)
q('wunsch_glitzer.mp3', S(48), 0.12, length=1.0)
# --- Schulfoto, Hugo ---
q('mk1430_camera_shutter_click.mp3', at(49, 0.02, 1, 2), 0.4); q('cheer.mp3', S(49), 0.14, length=2.2, lp=6000)
q('mk1045_tick_tock_clock_close_up.mp3', S(52), 0.18, length=2.6)

# Musik-Plan Tierschule: numbers (Hook, Hugo-Gag, Eule – lustig) -> fallen_down (Ermittlung, Verdächtige, Mitraten, Enthüllung, Cleos Grund – angespannt/nachdenklich)
#   -> numbers (Schulfoto, Hugo-Pointe). Kein „Cry“ (nicht traurig genug, YouTube-Risiko).
MUSIK = [('numbers.mp3', 0.0, S(14) + 0.3, 0.0, 0.2, 0.6, -27.0), ('fallen_down.mp3', S(14) - 0.3, S(49) + 0.3, 0.0, 0.4, 0.5, -29.0),
         ('numbers.mp3', S(49) - 0.2, None, 30.0, 0.4, 0.25, -27.0)]

def lufs(f):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
def music_bus():
    parts = []
    for n, (f, a, b, off, fi, fo, target) in enumerate(MUSIK):
        b = DUR if b is None else b; L = b - a; tmp = f'audio/_mu{n}.wav'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(off), '-i', MDIR + f, '-t', f'{L:.3f}', '-af', 'aresample=48000,aformat=channel_layouts=stereo', '-c:a', 'pcm_f32le', tmp], check=True)
        g = target - lufs(tmp)                                   # exakt auf Ziel-LUFS (Messung des ungeblendeten Abschnitts)
        parts.append((tmp, a, L, fi, fo, g))
    ins, fl = [], []
    for n, (tmp, a, L, fi, fo, g) in enumerate(parts):
        ins += ['-i', tmp]; d = int(a * 1000)
        fl.append(f'[{n}:a]volume={g:.2f}dB,afade=t=in:d={fi},afade=t=out:st={max(0, L - fo):.3f}:d={fo},adelay={d}|{d},apad=whole_dur={DUR}[m{n}]')
    fc = ';'.join(fl) + ';' + ''.join(f'[m{n}]' for n in range(len(parts))) + f'amix=inputs={len(parts)}:normalize=0,atrim=0:{DUR}[mo]'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', fc, '-map', '[mo]', '-c:a', 'pcm_f32le', 'audio/musik.wav'], check=True)
    for tmp, *_ in parts: os.remove(tmp)
    print('Musik-Spur:', round(lufs('audio/musik.wav'), 1), 'LUFS', '|', ' + '.join(f"{m[0]} {m[1]:.1f}-{(DUR if m[2] is None else m[2]):.1f}s" for m in MUSIK))
music_bus()

peak = {}
def norm_gain(f):
    if f not in peak:
        o = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
        mv = float(re.search(r'max_volume: ([-\d.]+) dB', o).group(1)); peak[f] = 10 ** ((-6 - mv) / 20)
    return peak[f]
NOVO = not os.path.exists(VO) or '--novo' in sys.argv
ins = (['-f', 'lavfi', '-t', str(DUR), '-i', 'anullsrc=r=48000:cl=stereo'] if NOVO else ['-i', VO]) + ['-i', 'audio/musik.wav']; flt = []; nin = 2
for i, (fn, t, g, o) in enumerate(cues):
    f = src(fn); n = nin; nin += 1; ins += ['-i', f]
    ch = f'[{n}:a]aresample=48000,aformat=channel_layouts=stereo'
    if 'trim' in o: ch += f",atrim={o['trim'][0]}:{o['trim'][1]},asetpts=PTS-STARTPTS,afade=t=out:st={o['trim'][1]-o['trim'][0]-0.04:.3f}:d=0.04"
    if 'length' in o: ch += f",atrim=0:{o['length']:.2f},afade=t=in:d=0.4,afade=t=out:st={max(0, o['length'] - 0.8):.2f}:d=0.8"
    ch += f',volume={norm_gain(f):.4f}'
    if 'lp' in o: ch += f",lowpass=f={o['lp']}"
    if o.get('echo'): ch += ',apad=pad_dur=0.6,aecho=0.8:0.6:60|130:0.35|0.2'
    ch += f',volume={g * SFX_GAIN:.3f},adelay={int(max(0, t) * 1000)}|{int(max(0, t) * 1000)}[s{i}]'; flt.append(ch)
fc = ';'.join(flt)
fc += (';[0:a]aresample=48000,asplit=3[v1][v2][v3]' if NOVO else f';[0:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-3,volume=1.9dB,apad=whole_dur={DUR}[vo];[vo]asplit=3[v1][v2][v3]')
fc += f';[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR},equalizer=f=2000:t=q:w=1.2:g=-2.5[mu]'
fc += ';[mu][v1]sidechaincompress=threshold=0.1:ratio=1.8:attack=20:release=400[mud]'
fc += ';' + ''.join(f'[s{i}]' for i in range(len(cues))) + f'amix=inputs={len(cues)}:normalize=0[sx];[sx][v2]sidechaincompress=threshold=0.05:ratio=2.5:attack=8:release=250[sxd]'
fc += ';[v3][mud][sxd]amix=inputs=3:normalize=0,volume=0.5,alimiter=limit=0.7:level=disabled[pre]'
open('/tmp/claude-0/mix_fc_m.txt', 'w').write(fc)
subprocess.run(['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex_script', '/tmp/claude-0/mix_fc_m.txt', '-map', '[pre]', '-t', str(DUR), '-ar', '48000', '-c:a', 'pcm_f32le', 'audio/pre.wav'], check=True)
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', 'audio/pre.wav', '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(m[m.rfind('{'):m.rfind('}') + 1])
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/pre.wav', '-af', f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true", '-ar', '48000', 'audio/mix.wav'], check=True)
print('SFX-Ereignisse:', len(cues))
# Abstand Musik <-> Stimme je Musik-Abschnitt (Nils' Regel: nie unter 10 dB, bei Fremdmusik besser 12+)
if not NOVO:
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', VO, '-af', f'aresample=48000,loudnorm=I=-16:TP=-3,volume=1.9dB', 'audio/_vo.wav'], check=True)
    for f, a, b, *_ in MUSIK:
        b = DUR if b is None else b
        cut = lambda src: subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(a), '-to', str(b), '-i', src, 'audio/_seg.wav'], check=True) and lufs('audio/_seg.wav')
        lm, lv = cut('audio/musik.wav'), cut('audio/_vo.wav')
        print(f'  {f} {a:.1f}-{b:.1f}s: Musik {lm:.1f} LUFS, Stimme {lv:.1f} LUFS -> Abstand {lv - lm:.1f} dB' + ('  !!! UNTER 10 dB' if lv - lm < 10 else ''))
    for x in ('audio/_vo.wav', 'audio/_seg.wav'): os.remove(x)
