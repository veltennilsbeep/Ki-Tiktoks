# Mix Noten-Geld (Vorlage Monsterschule) (Vorlage Tauben/Leuchtturm): Stimme -16 LUFS, Musik "Fallen Down" -26 LUFS (Nils 05.12.: leiser, eine Version für TikTok + YouTube) (geduckt, EQ-Mulde), SFX als einzelne Ereignisse (keine Atmo-Loops, Ian 01.12.)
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
# --- Hook / Noten-Kurs / Villa ---
q('whoosh_fast.mp3', 0.05, 0.25)
q('kaching.mp3', S(2) + 0.02, 0.4)
q('fail_klavier.mp3', S(3) + 0.45, 0.22, length=1.2)
q('giggle_kid.mp3', S(4) + 0.35, 0.15, length=1.0, lp=6000)
q('platsch.mp3', at(6, 0.25, 0, 2), 0.3, lp=5000); q('party_jubel.mp3', at(6, 0.05, 1, 2), 0.14, length=1.5, lp=5000)
# --- Keller, Mensa, Cent ---
q('register_ding.mp3', W('dreihundert', 0) + 0.15, 0.3)
q('money_bag.mp3', S(10) + 0.3, 0.25); q('money_bag.mp3', S(11) + 0.1, 0.18)
q('hoch_glitzer.mp3', S(14) + 0.3, 0.2, length=1.2)
q('whoosh_fast.mp3', at(18, 0.3), 0.2); q('pop_klick.mp3', at(18, 0.85), 0.3)
q('lachen.mp3', S(20) - 0.05, 0.28, length=1.2, lp=6000)
# --- Mathetest, Stromausfall ---
q('glocke.mp3', S(21) + 0.05, 0.18, length=1.6, lp=5000)
q('kaching.mp3', W('zehntausend', 0) + 0.2, 0.25)
q('spannung.mp3', S(23), 0.3, length=0.8)
q('strom_knall.mp3', S(24) - 0.02, 0.4, length=1.4, lp=4000); q('gasp_female.mp3', S(24) + 0.35, 0.22, lp=5000)
for i in (25, 26, 27): q('klick.mp3', S(i) + 0.3, 0.3)
q('gasp_male.mp3', S(30) + 0.1, 0.25, lp=5000)
q('fail_klavier.mp3', S(32) + 0.05, 0.18, length=1.0)
# --- Switch-up ---
q('glitter.mp3', S(37) + 0.3, 0.2, length=1.2)
q('jackpot.mp3', S(38) - 0.02, 0.3, length=1.6); q('party_jubel.mp3', S(38) + 0.1, 0.14, length=1.3, lp=5000)
q('fail_klavier.mp3', S(39) + 0.4, 0.2, length=1.1)
q('pop_klick.mp3', S(41) + 0.5, 0.25); q('pop_klick.mp3', S(41) + 0.72, 0.25)
q('lachen.mp3', S(42) - 0.02, 0.26, length=1.4, lp=6000)
q('money_bag.mp3', S(44) + 0.85, 0.25)
q('hoch_glitzer.mp3', S(51) + 0.6, 0.15, length=1.0)

# Musik-Plan Noten-Geld: numbers (Hook, Villa, Mensa, Taschenrechner) -> cry (Freundschaft zerbricht, Cent, Lachen) -> fallen_down (Mathetest, Stromausfall, Kopfrechnen)
#   -> numbers (Ich rechne, einzige Eins) -> fallen_down (Emils Sechs, Karte, allein, 1000 € hinlegen) -> numbers (Nachhilfe, Pausenbrot)
MUSIK = [('numbers.mp3', 0.0, S(15) + 0.4, 0.0, 0.2, 0.9, -27.0), ('cry.mp3', S(15) - 0.4, S(21) + 0.3, 0.0, 0.8, 0.5, -30.5), ('fallen_down.mp3', S(21) - 0.3, S(33) + 0.3, 0.0, 0.5, 0.4, -29.0),
         ('numbers.mp3', S(33) - 0.2, S(39) + 0.3, 15.0, 0.2, 0.5, -27.0), ('fallen_down.mp3', S(39) - 0.3, S(46) + 0.3, 30.0, 0.5, 0.5, -29.0), ('numbers.mp3', S(46) - 0.2, None, 30.0, 0.3, 0.25, -27.0)]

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
