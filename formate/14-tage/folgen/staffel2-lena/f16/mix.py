# Mix 14 Tage – Lena Folge 16 (Vorlage Meine Schule / Noten-Geld): Stimme -16 LUFS, Musik "Fallen Down" -26 LUFS (Nils 05.12.: leiser, eine Version für TikTok + YouTube) (geduckt, EQ-Mulde), SFX als einzelne Ereignisse (keine Atmo-Loops, Ian 01.12.)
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
MDIR = B + 'formate/14-tage/musik/'
MUSIK = None   # wird unten nach dem Timing gesetzt
VO = 'audio/voiceover_cut.wav'   # Richard, ohne Pitch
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
# --- Staffel 2 Lena, Folge 16 (Der Abiball: Fahrrad, Sparschwein, Jonas, Wette) ---
def Ws(i, word):
    for w in SN[i]['words']:
        if re.sub(r'[^\wäöüß-]', '', w['w'].lower()) == word: return w['start']
    return S(i)
b0, b1 = shot(3, 1, 3); c0, c1 = shot(3, 2, 3); LAND = b0 + (b1 - b0) * 0.62
q('swoosh_kurz.mp3', 0.05, 0.16); q('pop_klick.mp3', Ws(1, 'ballkleid') - 0.08, 0.14); q('pop_klick.mp3', Ws(1, 'fahrrad') - 0.08, 0.14)
q('swoosh_kurz.mp3', S(2) - 0.05, 0.18); q('miau.mp3', S(2) + 0.25, 0.12, lp=5000)
q('uebergang_swoosh.mp3', S(3) - 0.2, 0.25, length=1.2); q('swoosh_kurz.mp3', b0 + 0.15, 0.2); q('pop_whoosh.mp3', LAND - 0.03, 0.28); q('miau_cartoon.mp3', LAND + 0.08, 0.2, lp=6000)
q('nachricht.mp3', c0 + 0.05, 0.3); q('pop_klick.mp3', W('kapuze'), 0.22); q('uebergang_swoosh.mp3', S(6) - 0.2, 0.22, length=1.0); q('popup_karte.mp3', S(6) + 0.05, 0.22); q('glitzer.mp3', S(6) + 0.2, 0.12, lp=6000)
q('swoosh_kurz.mp3', S(7) - 0.05, 0.22); q('popup_karte.mp3', S(7) + 0.15, 0.22); q('swoosh_kurz.mp3', S(8) - 0.05, 0.2); q('funkeln.mp3', S(8) + 0.1, 0.14, lp=6000)
TS = S(10) - 0.32; q('swoosh_kurz.mp3', S(9) - 0.05, 0.2); q('swoosh_kurz.mp3', TS - 0.2, 0.18); q('hammer_klirr.mp3', TS - 0.03, 0.26, lp=5000)
q('muenzen.mp3', Ws(10, 'fünf') - 0.15, 0.14, trim=(0, 0.45), lp=6000); q('boing.mp3', Ws(10, 'knopf') - 0.2, 0.14, lp=5000); q('fail_ton.mp3', S(11) - 0.55, 0.13)
q('swoosh_kurz.mp3', S(11) - 0.05, 0.2); q('pop_whoosh.mp3', S(11) + 0.25, 0.18); q('bump.mp3', S(11) + 0.75, 0.14, lp=3000)
q('swoosh_kurz.mp3', S(12) - 0.05, 0.18); q('uebergang_swoosh.mp3', Ws(12, 'bergab') - 0.2, 0.2, length=1.0); q('miau_cartoon.mp3', Ws(12, 'kreischt') - 0.05, 0.22, lp=6000)
q('swoosh_kurz.mp3', S(13) - 0.05, 0.18); q('spray.mp3', Ws(13, 'zehn') - 0.1, 0.1, length=1.0, lp=5000); q('funkeln.mp3', Ws(13, 'dutt') - 0.05, 0.12, lp=6000)
q('uebergang_swoosh.mp3', S(14) - 0.15, 0.22, length=1.0); s14a, s14b = shot(14, 1, 2); q('glitzer.mp3', s14a + 0.05, 0.16, lp=6000); q('leute_innen.mp3', s14a, 0.06, length=1.4, lp=5000)
q('swoosh_kurz.mp3', S(15) - 0.05, 0.2); q('pop_klick.mp3', Ws(15, 'jonas') - 0.05, 0.14); q('pop_klick.mp3', Ws(15, 'smoking') - 0.05, 0.14)
q('herzschlag.mp3', S(16) + 0.1, 0.18, length=2.2, lp=3000); q('swoosh_kurz.mp3', S(17) - 0.05, 0.18); q('pop_klick.mp3', S(17) + 0.15, 0.12)
q('swoosh_kurz.mp3', S(18) - 0.05, 0.18); q('gasp_male.mp3', Ws(18, 'kinnlade') - 0.15, 0.14, lp=6000)
q('swoosh_kurz.mp3', S(19) - 0.05, 0.16); q('glas_bricht.mp3', S(19) + 0.65, 0.22, lp=6000)
q('glitzer.mp3', S(21) - 0.05, 0.16, lp=6000); q('pop_whoosh.mp3', S(21) - 0.05, 0.14)
q('swoosh_kurz.mp3', S(22) - 0.05, 0.18); q('boing.mp3', Ws(22, 'knallrot') - 0.05, 0.1, lp=4000); s22a, s22b = shot(22, 1, 2); q('swoosh_kurz.mp3', s22b, 0.16); q('wasser.mp3', s22b + 0.1, 0.08, length=0.9, lp=4000)
# Twist (Nils 23.12.): Plattenkratzer, Animal Crossing bricht ab, ab da „Cry“
TW = Ws(23, 'lachen') - 0.15
q('platte_kratzer.mp3', TW, 0.3); q('lachen_gruppe.mp3', TW + 0.35, 0.12, length=1.9, lp=5000)
q('lachen_mann.mp3', S(25) + 0.15, 0.1, lp=5000); s25a, s25b = shot(25, 1, 2); q('nachricht.mp3', Ws(25, 'ersten') - 0.25, 0.2)
GF = Ws(26, 'fallen') - 0.25 + 0.42; q('glas_bricht.mp3', GF - 0.02, 0.26, lp=6000); q('glas_bricht.mp3', GF + 0.09, 0.18, lp=5000)
q('swoosh_kurz.mp3', S(27) - 0.05, 0.14, lp=4000); q('herzschlag.mp3', S(28) - 0.05, 0.16, length=2.0, lp=3000)
q('uebergang_swoosh.mp3', S(31) - 0.15, 0.22, length=1.2); q('pop_klick.mp3', S(31) - 0.02, 0.16); q('pop_klick.mp3', S(32) - 0.02, 0.16); q('pop_cluster.mp3', S(33) + 0.05, 0.16)

# Musik: animal_crossing_6am (Nils 09.12.), ab Videostart
MUSIK = [('animal_crossing_6am.mp3', 0.0, TW + 0.12, 0.0, 0.0, 0.12, -27.0), ('cry.mp3', TW + 0.3, None, 0.0, 0.7, 0.25, -28.5)]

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
