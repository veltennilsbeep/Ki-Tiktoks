# Mix 14 Tage – Staffel 3 Michael, Folge 2 (Zähne) (Vorlage Meine Schule / Noten-Geld): Stimme -16 LUFS, Musik "Fallen Down" -26 LUFS (Nils 05.12.: leiser, eine Version für TikTok + YouTube) (geduckt, EQ-Mulde), SFX als einzelne Ereignisse (keine Atmo-Loops, Ian 01.12.)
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
# --- Staffel 3 Michael, Folge 1 (Tag 1, Bart): Animal Crossing durchgehend, SFX als Einzelereignisse ---
B2 = '/home/claude/ki-tiktoks/formate/'
DIRS = ['../../staffel2-lena/sfx/', B2 + 'tier-doku/folgen/2026-12-06-katze/audio/sfx/', B2 + 'meine-schule/Wald/sfx/', B + 'shared/sound-effects/']
def Ws(i, word):
    for w in SN[i]['words']:
        if re.sub(r'[^\wäöüß-]', '', w['w'].lower()) == word: return w['start']
    return S(i)
SOFT = dict(lp=6000)
# --- Folge 2 Zähne ---
import numpy as np
def pfiff(path, notes, dur=0.18):   # Pfiff synthetisch (Sinus mit Vibrato), keine ElevenLabs-SFX
    sr = 48000; out = []
    for f in notes:
        t = np.arange(int(sr * dur)) / sr; env = np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.04)
        out.append(0.4 * env * np.sin(2 * np.pi * (f * t + 0.012 * f * np.sin(2 * np.pi * 6 * t) / (2 * np.pi * 6)))); out.append(np.zeros(int(sr * 0.03)))
    x = np.concatenate(out); import wave; w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
os.makedirs('audio', exist_ok=True); pfiff('audio/pfiff_michael.wav', [1180, 1480, 1320, 1760]); pfiff('audio/pfiff_voegel.wav', [2300, 2700, 2500, 3000, 2600], 0.11)
DIRS = DIRS + ['audio/']
q('voegel.mp3', 0.1, 0.06, length=2.2, lp=7000)
q('pop_klick.mp3', Ws(1, 'lächelt') - 0.05, 0.12); q('glitzer.mp3', Ws(1, 'ziege') - 0.1, 0.06, lp=5000)
a1, b1 = shot(1, 1, 2); q('boing.mp3', a1 + 0.1, 0.08, lp=5000)
q('schritte_laub.mp3', S(2) + 0.1, 0.1, length=1.3, lp=5000); q('swoosh_kurz.mp3', Ws(2, 'rennt') - 0.05, 0.12)
q('uebergang_swoosh.mp3', S(3) - 0.2, 0.16, length=1.0); q('wecker_piep.mp3', S(3) + 0.15, 0.08, length=1.2, lp=900); a3, b3 = shot(3, 1, 2); q('gasp_male.mp3', a3 + 0.1, 0.1, lp=5000)
q('funkeln.mp3', Ws(4, 'steffi') - 0.3, 0.16, lp=7000); q('glitzer.mp3', Ws(4, 'steffi'), 0.1, lp=7000)
q('uebergang_swoosh.mp3', S(5) - 0.2, 0.14, length=1.0); q('fail_ton.mp3', S(5) + 0.05, 0.08, lp=5000)
q('pop_whoosh.mp3', Ws(6, 'zwölf') - 0.25, 0.14)
q('popup_karte.mp3', S(7) + 0.05, 0.2); q('pop_klick.mp3', S(8) - 0.05, 0.14)
q('kratzen.mp3', S(9) + 0.3, 0.08, length=1.8, lp=3000)
q('pop_klick.mp3', Ws(10, 'honig') - 0.25, 0.12)
q('pop_klick.mp3', Ws(11, 'fehlt') - 0.15, 0.12); a11, b11 = shot(11, 1, 2); q('swoosh_kurz.mp3', a11, 0.1); q('knabbern.mp3', a11 + 0.15, 0.1, length=0.7, lp=6000)
q('swoosh_kurz.mp3', S(12) - 0.05, 0.12); q('pop_klick.mp3', Ws(13, 'zweig') - 0.1, 0.12); q('pop_klick.mp3', Ws(13, 'tannennadeln') - 0.1, 0.12)
q('kratzen.mp3', S(14) + 0.1, 0.1, length=1.3, lp=3500); q('uhr_tick.mp3', Ws(14, 'drei') - 0.1, 0.05, length=0.9, lp=4000)
a14, b14 = shot(14, 1, 2); q('swoosh_kurz.mp3', a14, 0.1); q('fail_ton.mp3', Ws(14, 'tanne') - 0.2, 0.08, lp=5000)
q('swoosh_kurz.mp3', S(15) - 0.05, 0.12); q('holz.mp3', S(15) + 0.4, 0.12, lp=5000)
q('kratzen.mp3', S(16) + 0.15, 0.06, length=1.0, lp=2500)
q('pop_klick.mp3', Ws(17, 'gelb') - 0.2, 0.12); a17, b17 = shot(17, 1, 2); q('fail_ton.mp3', Ws(17, 'grau') + 0.25, 0.1, lp=5000)
q('swoosh_kurz.mp3', S(18) - 0.05, 0.12); q('wasser.mp3', S(19) + 0.1, 0.05, length=0.8, lp=5000)
q('blubb.mp3', Ws(20, 'gurgelt') - 0.05, 0.16, lp=4000); q('blubb.mp3', Ws(20, 'gurgelt') + 0.35, 0.12, lp=3500)
q('spray.mp3', Ws(20, 'spuckt') + 0.1, 0.1, length=0.5, lp=5000); q('platsch.mp3', Ws(20, 'spuckt') + 0.62, 0.14, lp=5000)
q('uebergang_swoosh.mp3', S(21) - 0.2, 0.14, length=1.0); q('tuer_knarzt.mp3', S(21) + 0.1, 0.08, length=0.9, lp=5000)
a21, b21 = shot(21, 1, 2); q('schublade.mp3', a21 + 0.05, 0.16); q('funkeln.mp3', S(22) + 0.05, 0.14, lp=7000)
q('pop_klick.mp3', S(23) + 0.05, 0.12); q('glitzer.mp3', S(23) + 0.2, 0.08, lp=7000); q('stempel.mp3', S(24) - 0.02, 0.3); q('kratzen.mp3', S(24) + 0.2, 0.06, length=1.0, lp=3000)
q('pop_klick.mp3', S(25) + 0.05, 0.12); q('blubb.mp3', S(25) + 0.6, 0.08, lp=4000); q('stempel.mp3', S(26) - 0.02, 0.3); q('kratzen.mp3', S(26) + 0.25, 0.06, length=1.2, lp=3000)
q('luft_cartoon.mp3', Ws(27, 'atmet') - 0.05, 0.12, lp=5000); a27, b27 = shot(27, 1, 2); q('boing.mp3', a27 + 0.05, 0.08, lp=4000); q('pop_klick.mp3', Ws(27, 'gänsehaut') - 0.35, 0.1)
q('insekt_rennt.mp3', S(28) + 0.05, 0.1, length=1.2, lp=5000); q('swoosh_kurz.mp3', Ws(28, 'klaut') - 0.1, 0.12)
q('blubb.mp3', Ws(29, 'schaum') - 0.1, 0.1, lp=4000); q('glitzer.mp3', Ws(29, 'schaum'), 0.05, lp=6000)
q('gasp_male.mp3', S(30) + 0.05, 0.1, lp=5000); q('herzschlag.mp3', Ws(30, 'tollwut') - 0.3, 0.08, length=0.9, lp=3000)
q('ding.mp3', Ws(31, 'minze') - 0.2, 0.12)
q('pop_klick.mp3', S(32) + 0.05, 0.12); q('stempel.mp3', S(33) - 0.02, 0.3)
q('pop_cluster.mp3', Ws(34, 'brombeerkerne') - 0.15, 0.12); a34, b34 = shot(34, 1, 2); q('swoosh_kurz.mp3', a34, 0.1)
q('swoosh_kurz.mp3', S(35) - 0.05, 0.12); q('pop_klick.mp3', Ws(35, 'schlange') - 0.3, 0.12)
q('glitzer.mp3', Ws(36, 'lücke') - 0.1, 0.08, lp=7000)
q('pfiff_michael.wav', Ws(37, 'pfeifen') - 0.15, 0.14, lp=6000); a37, b37 = shot(37, 1, 2); q('pfiff_voegel.wav', a37 + 0.1, 0.08, lp=7000); q('voegel.mp3', a37 + 0.05, 0.07, length=1.4, lp=7000)
q('uebergang_swoosh.mp3', S(38) - 0.15, 0.14, length=0.9); q('fail_ton.mp3', Ws(39, 'gartenzaun') - 0.2, 0.08, lp=5000)
q('uebergang_swoosh.mp3', S(40) - 0.1, 0.16, length=0.9); q('funkeln.mp3', S(40) + 0.35, 0.14, lp=7000)
q('pop_whoosh.mp3', S(42) + 0.05, 0.14); q('ding.mp3', Ws(43, 'bleibt') - 0.15, 0.1)
q('swoosh_kurz.mp3', S(44) - 0.05, 0.12); q('fliegen.mp3', S(44), 0.06, length=1.4, lp=5000)
q('swoosh_kurz.mp3', S(45) - 0.05, 0.12); q('fail_ton.mp3', Ws(45, 'haariger') - 0.1, 0.1, lp=5000)
q('uebergang_swoosh.mp3', S(46) - 0.15, 0.16, length=1.0); q('pop_klick.mp3', S(46) - 0.04, 0.12); q('pop_klick.mp3', S(47) - 0.04, 0.12); q('pop_cluster.mp3', S(48) - 0.05, 0.12)
# --- v2 (Nils 31.12.): Sätze rausgeschnitten -> Effekte auf neue Zeiten, Stimme v2, neue Länge ---
_S = json.load(open('plan/schnitt_v2.json')); _cuts = _S['cuts_frames']
def _m(t):
    f = t * 30; rem = 0
    for a_, b_ in _cuts:
        if f >= b_: rem += b_ - a_
        elif f >= a_: return None
    return (f - rem) / 30
cues = [(f, _m(t), g, o) for f, t, g, o in cues if _m(t) is not None]
DUR = json.load(open('plan/timeline_v2.json'))['duration']; VO = 'audio/voiceover_v2.wav'
MUSIK = [('animal_crossing_6am.mp3', 0.0, None, 0.0, 0.0, 0.25, -27.0)]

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
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/pre.wav', '-af', f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true", '-ar', '48000', 'audio/mix_v2.wav'], check=True)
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
