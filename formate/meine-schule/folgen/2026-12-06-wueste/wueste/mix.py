# Mix: Stimme -16 LUFS, Musik "Fallen Down" -26 LUFS (Nils 05.12.: leiser, eine Version für TikTok + YouTube) (geduckt, EQ-Mulde), SFX als einzelne Ereignisse (keine Atmo-Loops, Ian 01.12.)
# Effekte: Spitzenpegel auf -6 dBFS normieren (kein loudnorm), relative Gains; Effekt-Bus ohne harten Begrenzer;
# Zwischenmix mit Reserve (x0.5, alimiter 0.7 ohne Pegelanhebung) als 32-bit-WAV, danach -14 LUFS / TP -1.
import json, os, re, subprocess, sys
TL = json.load(open('plan/timeline.json')); DUR = TL['duration']; SN = TL['sentences']
B = '/home/claude/ki-tiktoks/'
DIRS = ['../sfx/', B + 'formate/meine-schule/Wald/sfx/', B + 'formate/meine-schule/Insel/sfx/', B + 'shared/sound-effects/', B + 'shared/sound-effects/tsunami/']
MUSIC = B + 'formate/in-dieser-stadt/Musik/undertale-fallen down but more comforting.mp3'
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
# --- Morgen / Alltag ---
q('whoosh_air.mp3', S(1) - 0.05, 0.2)
a, b = shot(2, 0, 2); q('schaufeln.mp3', a + 0.35, 0.45); q('schaufel_einzel.mp3', shot(2, 1, 2)[0] + 0.3, 0.4)
q('sand_swish.mp3', S(3) + 0.1, 0.45); q('sand_swish.mp3', shot(3, 1, 2)[0] + 0.1, 0.35)
# --- Die Düne ---
q('horror_drone.mp3', S(10) - 0.1, 0.3, length=S(22) - S(10))
q('schatten_sweep.mp3', W('düne', 1) - 0.3, 0.4, length=2.2)
a, b = shot(11, 0, 1); q('sand_aufprall.mp3', a + (b - a) * 0.62, 0.55); q('mixkit_2182.mp3', a + (b - a) * 0.62, 0.3, lp=2500)
q('horror_hit.mp3', S(13) - 0.05, 0.3)
q('whoosh_fast.mp3', S(15) - 0.05, 0.25); q('whoosh_fast.mp3', S(16) - 0.05, 0.22); q('whoosh_fast.mp3', S(17) - 0.05, 0.22)
q('bass_rumble.mp3', S(20) - 0.05, 0.4, length=2.4, lp=900)
q('sand_swish.mp3', shot(21, 0, 1)[0] + 0.5, 0.4, lp=4000)
# --- Nacht: Augen ---
q('horror_drone.mp3', S(22) - 0.1, 0.32, length=S(36) - S(22) - 0.1)
q('horror_hit.mp3', S(23) - 0.05, 0.45)
q('monster_atem.mp3', S(25) - 0.1, 0.35, length=1.6, lp=3000)
q('sand_swish.mp3', S(26), 0.4, lp=3500)
q('heartbeat.mp3', S(28), 0.35, length=S(35) - S(28))
q('sand_swish.mp3', S(33) + 0.1, 0.35)
# Stille: nichts außer Musik
q('bass_rumble.mp3', S(37) - 0.05, 0.6, length=3.2, lp=700)
q('steine_lawine.mp3', S(37) + 0.2, 0.35, lp=2500)
q('monster_atem.mp3', S(38) - 0.05, 0.5, lp=2500, length=2.2)
q('horror_hit.mp3', S(39) - 0.05, 0.45)
q('sand_lawine.mp3', S(40) - 0.02, 0.6); q('steine_lawine.mp3', S(40) + 0.1, 0.45, lp=3000); q('whoosh_deep.mp3', S(40) - 0.2, 0.35, length=2.0)
# --- Rückblende ---
q('whoosh_air.mp3', S(45) - 0.15, 0.25)
q('sand_wueste.mp3', S(49) - 0.05, 0.3, length=S(50) - S(49) + 0.2, lp=3000)
q('bass_rumble.mp3', S(49) - 0.05, 0.3, length=1.8, lp=600)
q('whoosh_air.mp3', S(51) - 0.15, 0.2)

peak = {}
def norm_gain(f):
    if f not in peak:
        o = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
        mv = float(re.search(r'max_volume: ([-\d.]+) dB', o).group(1)); peak[f] = 10 ** ((-6 - mv) / 20)
    return peak[f]
NOVO = not os.path.exists(VO) or '--novo' in sys.argv
ins = (['-f', 'lavfi', '-t', str(DUR), '-i', 'anullsrc=r=48000:cl=stereo'] if NOVO else ['-i', VO]) + ['-i', MUSIC]; flt = []; nin = 2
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
fc += f';[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR},loudnorm=I=-26:TP=-9,volume=-1.2dB,equalizer=f=2000:t=q:w=1.2:g=-2.5,afade=t=in:d=0.2,afade=t=out:st={DUR - 0.25:.2f}:d=0.25[mu]'
fc += ';[mu][v1]sidechaincompress=threshold=0.1:ratio=1.8:attack=20:release=400[mud]'
fc += ';' + ''.join(f'[s{i}]' for i in range(len(cues))) + f'amix=inputs={len(cues)}:normalize=0[sx];[sx][v2]sidechaincompress=threshold=0.05:ratio=2.5:attack=8:release=250[sxd]'
fc += ';[v3][mud][sxd]amix=inputs=3:normalize=0,volume=0.5,alimiter=limit=0.7:level=disabled[pre]'
open('/tmp/claude-0/mix_fc.txt', 'w').write(fc)
subprocess.run(['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex_script', '/tmp/claude-0/mix_fc.txt', '-map', '[pre]', '-t', str(DUR), '-ar', '48000', '-c:a', 'pcm_f32le', 'audio/pre.wav'], check=True)
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', 'audio/pre.wav', '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(m[m.rfind('{'):m.rfind('}') + 1])
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/pre.wav', '-af', f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true", '-ar', '48000', 'audio/mix.wav'], check=True)
print('SFX-Ereignisse:', len(cues))
