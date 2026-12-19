# Spielshow S1 · Gondel Teil 3 – Tonmischung: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik für Pegelmessung)
# SFX nur aus der Bibliothek (keine ElevenLabs-SFX). Stimmen werden nie gefiltert, nur links/rechts verteilt.
import sys, subprocess, os, json, math
D, OUT = sys.argv[1], sys.argv[2]
T = dict(SNAP=0.55, YANK=0.62, FALLB=0.8, UP=5.7, G3GO=11.0, G3STOP=18.5, BGO=16.6, PIN=18.2, RGO=19.3, RGRAB=20.3, DRAG=20.5, OUT=22.2,
         JOLT2=30.95, LUNGE=31.6, RTURN=32.4, HANDS=34.5, CARD=36.8)
VO = {'timo_danke': 1.6, 'ansage_geld': 5.4, 'rocco_vier': 10.3, 'rocco_bulle': 13.9, 'mira_raus': 16.2, 'rocco_suesse': 19.5, 'kalle_los': 22.6,
      'ruth_hilf': 25.2, 'rocco_vorbei': 27.4, 'mira_hilf': 31.5, 'ansage_fuenf': 33.6, 'frage': T['CARD'] + 0.2}
DUR = round(VO['frage'] + 4.64 + 0.3, 2)
PAN = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voicepan.json')))
HALL = 'highpass=f=230,aecho=0.85:0.72:70|150|280|450:0.40|0.28|0.18|0.10,'
items = []
for k, t in VO.items():
    flt = 'loudnorm=I=-16:TP=-2,'
    if k.startswith('ansage'): flt += HALL; g = 1
    elif k == 'frage': g = 0
    else:
        pv = PAN.get(k, {'pan': 0, 'dist': 1}); x = max(-1, min(1, pv['pan'])) * 0.7
        th = (x + 1) * math.pi / 4; L, R = math.cos(th) * 1.414, math.sin(th) * 1.414
        flt += f'pan=stereo|c0={L:.3f}*c0|c1={R:.3f}*c1,'
        g = -min(4.0, max(0.0, 3 * math.log2(max(pv['dist'], 1.0) / 1.5)))
    items.append((f'vo/{k}.mp3', t, g, flt))
def sfx(n, t, g, flt='', trim=None, fin=0, fout=0.3, srm=True):
    tr = f'atrim=0:{trim},asetpts=PTS-STARTPTS,afade=t=out:st={max(trim - fout, 0)}:d={fout},' if trim else ''
    fi = f'afade=t=in:d={fin},' if fin else ''
    items.append((f'sfx/{n}.mp3', t, g, ('silenceremove=start_periods=1:start_threshold=-45dB,' if srm else '') + tr + fi + flt))
LOOP = 'aloop=loop=-1:size=2e6,'
FAR = 'lowpass=f=2400,aecho=0.8:0.85:120|260|420:0.4|0.25|0.12,'
# Grundton: Kabine, Halle weit weg (lange Betten, keine kurzen Schleifen)
sfx('room_tone', 0, -26, LOOP, DUR, 0.05)
sfx('people_indoor', 0, -30, 'lowpass=f=1800,', T['CARD'], 0.05, 0.6)
# Hook: Seillitze reißt, Gondel fällt, Timo wird reingerissen, Julian knallt auf den Boden
sfx('riss', T['SNAP'] - 0.02, -6, 'lowpass=f=6000,', 1.6)
sfx('metall_crash', T['SNAP'], -10, 'lowpass=f=3500,', 2.0)
sfx('ruck', T['SNAP'] + 0.03, -5, '', 2.0)
sfx('knarzen', T['SNAP'] + 0.1, -9, 'asetrate=44100*0.6,aresample=44100,lowpass=f=2000,', 2.2)
sfx('whoosh_fast', T['YANK'], -19, '', 0.6)   # Wusch nur, wo wirklich etwas durch die Luft fliegt
sfx('gasp_male', T['YANK'] + 0.05, -10, '', 0.9)
sfx('body_hit', T['YANK'] + 0.55, -9, 'lowpass=f=3000,', 0.6)
sfx('body_hit', T['FALLB'] + 0.45, -8, 'lowpass=f=2500,', 0.6)
sfx('gasp_female', T['SNAP'] + 0.25, -12, '', 1.0)
sfx('scream_crowd', T['SNAP'] + 0.3, -22, FAR, 1.4, 0.05, 0.7)
sfx('sfx_atmen', 1.2, -15, '', 4.0, 0.2, 0.8)
sfx('sfx_tension', T['UP'], -21, '', T['PIN'] - T['UP'], 1.0, 0.6)
# Gondel 3 rollt hinterher
sfx('rollen', T['G3GO'], -21, 'lowpass=f=1200,', T['G3STOP'] - T['G3GO'], 0.8, 0.6)
# Bulle drückt Julian an die Scheibe
sfx('steps_boots', T['BGO'], -15, '', 1.6)
sfx('body_hit', T['PIN'] + 0.55, -8, 'lowpass=f=2500,', 0.6)
sfx('glass_hit', T['PIN'] + 0.57, -16, 'lowpass=f=4000,', 1.0)
sfx('heartbeat', T['PIN'], -16, '', T['CARD'] - T['PIN'], 0.4, 0.3)
sfx('sfx_atmen', T['PIN'] + 0.4, -14, '', T['JOLT2'] - T['PIN'], 0.3, 0.5)
# Rocco packt Mira, drückt sie raus
sfx('body_hit', T['RGRAB'], -12, 'lowpass=f=2500,', 0.5)
sfx('gasp_female', T['RGRAB'] + 0.05, -11, '', 1.0)
sfx('steps_boots', T['DRAG'], -14, '', 1.5)
sfx('whoosh_fast', T['OUT'] - 0.05, -19, '', 0.6)
sfx('crowd_panic', T['OUT'] + 0.3, -21, FAR, 2.4, 0.1, 1.0)
# Kalle und Ruth hämmern gegen die Scheibe von Gondel 3 (dumpf, weit)
for k in range(9): sfx('glass_hit', T['G3STOP'] - 0.3 + k * 1.1 + (k % 2) * 0.35, -24, 'lowpass=f=1500,', 0.5, 0, 0.2)
# Ruck: Bulle rutscht weg
sfx('ruck', T['JOLT2'], -7, 'lowpass=f=4500,', 1.6)
sfx('knarzen', T['JOLT2'] + 0.03, -9, 'asetrate=44100*0.6,aresample=44100,lowpass=f=2000,', 1.6)
sfx('body_hit', T['JOLT2'] + 0.45, -10, 'lowpass=f=2500,', 0.6)
sfx('steps_boots', T['LUNGE'], -14, '', 0.9)
# Karte: Klick + Pop, wenn die Frage die Option nennt (Rocco 0,56 s, nur Mira 1,973 s)
for dt in (0.56, 1.973):
    sfx('klick', VO['frage'] + dt - 0.02, -8, '', 0.35, 0, 0.1)
    sfx('pop', VO['frage'] + dt, -13, '', 0.5, 0, 0.1)
# Musik: Nils' Track „Day“ (No, I'm Not a Human OST), 2,1 s Stille am Anfang abschneiden, ≥ 10 dB unter der Stimme
items.append(('musik/musik_day.mp3', 0.0, -15.5, f'atrim=2.1:{DUR + 2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st={DUR - 0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items = [x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp, fc, labs = [], [], []
for k, (f, t, g, flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t, 0) * 1000)
    fc.append(f'[{k}:a]aformat=channel_layouts=stereo,{flt}aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo,volume={g}dB,adelay={ms}|{ms},asetpts=N/SR/TB,apad=whole_dur={DUR},atrim=duration={DUR}[a{k}]'); labs.append(f'[a{k}]')
fc.append(f"{''.join(labs)}amix=inputs={len(labs)}:duration=longest:normalize=0:dropout_transition=0,asetpts=N/SR/TB,atrim=duration={DUR},alimiter=limit=0.95[out]")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inp, '-filter_complex', ';'.join(fc), '-map', '[out]', '-ar', '48000', OUT], check=True)
print('ok', OUT)
