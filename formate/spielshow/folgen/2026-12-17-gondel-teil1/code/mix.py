# Spielshow S1 · Gondel Teil 1 – Tonmischung: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik für Pegelmessung)
# SFX nur aus der Bibliothek (keine ElevenLabs-SFX). Stimme wird nie gefiltert.
import sys, subprocess, os
D, OUT = sys.argv[1], sys.argv[2]
import json
T = dict(GONG1=0.0, G1_IN0=0.9, G1_IN1=6.6, G1_OPEN=7.1, RUSH=8.9, GO=13.5, E1=15.84, G1_CLOSE=17.9, G1_DEP=18.6, LURCH=21.1, SNAP=22.0,
         GONG2=31.3, G2_IN0=30.8, G2_IN1=34.9, G2_OPEN=35.3, RB_GO=32.7, VRUN=32.9, KICK=35.55, GRAB2=37.6, PULL=38.05, RUTH_GO=37.4, CARD=47.7)
T['IMPACT'] = T['SNAP'] + 2.6; T['VFALL'] = T['KICK'] + 0.42; T['VIMPACT'] = T['VFALL'] + 2.3
VO = {'ansage1': 0.35, 'mira1': 10.55, 'kalle': 15.85, 'mira3': 25.3, 'rocco': 28.5, 'ansage2': 31.55, 'omg': T['KICK'] + 0.5,
      'rocco2': 37.0, 'mira4': 37.8, 'ruth2': 40.4, 'mira2': 45.0, 'frage2': T['CARD'] + 0.2}
DUR = round(VO['frage2'] + 6.64 + 0.3, 2)
# Stimmen kommen aus der Richtung der Figur (aus dem Bild berechnet: voicepan.json, pan -1 links … +1 rechts, dist in m)
PAN = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voicepan.json')))
# Durchsage aus einem Lautsprecher in einer großen Halle: Hall + leicht ausgedünnte Tiefen (Stimme bleibt klar, kein Tiefpass)
HALL = 'highpass=f=230,aecho=0.85:0.72:70|150|280|450:0.40|0.28|0.18|0.10,'
items = []
for k, t in VO.items():
    flt = 'loudnorm=I=-16:TP=-2,'
    if k.startswith('ansage'): flt += HALL; g = 1
    elif k.startswith('frage'): g = 0
    else:
        pv = PAN.get(k, {'pan': 0, 'dist': 1}); x = max(-1, min(1, pv['pan'])) * 0.7
        import math
        th = (x + 1) * math.pi / 4; L, R = math.cos(th) * 1.414, math.sin(th) * 1.414
        flt += f'pan=stereo|c0={L:.3f}*c0|c1={R:.3f}*c1,'
        g = -min(4.0, max(0.0, 3 * math.log2(max(pv['dist'], 1.0) / 1.5)))
    items.append((f'vo/{k}.mp3', t, g, flt))
def sfx(n, t, g, flt='', trim=None, fin=0, fout=0.3, srm=True):
    tr = f'atrim=0:{trim},asetpts=PTS-STARTPTS,afade=t=out:st={max(trim - fout, 0)}:d={fout},' if trim else ''
    fi = f'afade=t=in:d={fin},' if fin else ''
    items.append((f'sfx/{n}.mp3', t, g, ('silenceremove=start_periods=1:start_threshold=-45dB,' if srm else '') + tr + fi + flt))
LOOP = 'aloop=loop=-1:size=2e6,'
sfx('room_tone', 0, -26, LOOP, DUR, 0.1)
sfx('people_indoor', 0, -22, LOOP + 'lowpass=f=2500,', 9.8, 0.05, 1.2)
# Gong (Nils' Notification-Sound) mit Hallen-Hall, auch vor der 2. Durchsage und bei der Karte
# weit weg in der großen Halle: Direktschall gedämpft, langer Hall (SFX dürfen dumpf sein, Stimmen nicht)
FAR = 'highpass=f=200,lowpass=f=3200,aecho=0.8:0.88:110|240|390|580|820|1100:0.55|0.42|0.32|0.22|0.14|0.08,'
for t in (T['GONG1'], T['GONG2']): sfx('sfx_nachricht', t, -1, FAR, 3.0, 0, 1.2)
sfx('sfx_nachricht', T['CARD'], -2, 'highpass=f=180,', 1.6)
sfx('rollen', T['G1_IN0'], -16, 'lowpass=f=1400,', T['G1_IN1'] - T['G1_IN0'] + 0.6, 0.8, 0.9)
sfx('tuer_metall', T['G1_OPEN'], -11, 'lowpass=f=4000,', 1.6)
sfx('crowd_panic', T['RUSH'] - 0.2, -17, 'lowpass=f=3500,', T['G1_CLOSE'] - T['RUSH'] + 1.5, 0.5, 1.2)
sfx('run_indoor', T['RUSH'], -18, '', 5.0, 0.3, 1.0)
sfx('sfx_tension', T['RUSH'], -20, '', 12.0, 0.5, 1.0)
sfx('whoosh_fast', T['GO'] - 0.1, -16, '', 1.0)
sfx('run_indoor', T['GO'], -12, '', T['E1'] - T['GO'] + 0.2)
sfx('sfx_atmen', T['GO'] + 0.3, -15, '', 4.0)
sfx('tuer_metall', T['G1_CLOSE'], -11, 'lowpass=f=4000,', 1.6)
sfx('knarzen', T['G1_DEP'], -9, 'asetrate=44100*0.72,aresample=44100,lowpass=f=2600,', 3.0)
sfx('rollen', T['G1_DEP'], -20, 'lowpass=f=1000,', T['LURCH'] - T['G1_DEP'] + 0.3, 0.6)
sfx('knarzen', T['G1_DEP'] + 1.6, -10, 'asetrate=44100*0.6,aresample=44100,lowpass=f=2200,', 1.4)
sfx('sfx_tension', T['G1_DEP'], -19, '', 10.0, 0.5, 1.5)
# Ruck, Schreie, Riss, Sturz – Schreie werden leiser (fallen in die Tiefe) und brechen beim Aufprall ab
sfx('ruck', T['LURCH'], -6, 'lowpass=f=5000,', 2.2)
sfx('scream_crowd', T['LURCH'] + 0.05, -9, 'lowpass=f=4500,', T['IMPACT'] - T['LURCH'] - 0.02, 0.1, 1.6)
sfx('riss', T['SNAP'], -4, 'lowpass=f=6000,', 2.4)
sfx('metall_crash', T['SNAP'] + 0.05, -9, 'lowpass=f=2500,', 2.0)
sfx('whoosh_air', T['SNAP'] + 0.2, -9, '', 1.6)
sfx('gasp_female', T['SNAP'] + 0.15, -8, '', 1.1)
sfx('gasp_male', T['SNAP'] + 0.35, -9, '', 1.3)
# Aufprall tief unten: dumpf, weit weg, mit Hall
sfx('impact_big', T['IMPACT'], -6, 'lowpass=f=520,aecho=0.8:0.6:120|260:0.35|0.2,', 3.5)
sfx('metall_crash', T['IMPACT'] + 0.04, -13, 'lowpass=f=420,aecho=0.8:0.6:150|300:0.35|0.2,', 2.5)
sfx('heartbeat', T['SNAP'] + 0.6, -14, '', 5.0, 0.3, 1.0)
sfx('people_indoor', T['IMPACT'] + 0.6, -27, 'lowpass=f=1800,', T['G2_OPEN'] - T['IMPACT'] - 0.6, 1.0, 0.5)
# Gondel 2, Rocco + Bulle stapfen zur Tür
sfx('rollen', T['G2_IN0'], -16, 'lowpass=f=1400,', T['G2_IN1'] - T['G2_IN0'] + 0.6, 0.8, 0.9)
sfx('steps_boots', T['RB_GO'], -16, '', 3.0)
sfx('run_indoor', T['VRUN'], -20, '', 2.6, 0.3, 0.6)
sfx('tuer_metall', T['G2_OPEN'], -11, 'lowpass=f=4000,', 1.6)
# Tritt: dumpfer Treffer, Schrei im Fallen, Aufschlag tief unten weit weg
sfx('body_hit', T['KICK'] - 0.02, -6, 'lowpass=f=3000,', 0.8)
sfx('scream_fall', T['KICK'] + 0.12, -9, 'lowpass=f=4200,', 1.9, 0, 1.2)
sfx('gasp_female', T['KICK'] + 0.1, -9, '', 1.1)
sfx('gasp_male', T['KICK'] + 0.25, -10, '', 1.3)
sfx('crowd_panic', T['KICK'] + 0.2, -19, 'lowpass=f=3000,', 3.0, 0.2, 1.5)
sfx('bodyfall_heavy', T['VIMPACT'], -14, 'lowpass=f=450,aecho=0.8:0.6:150|300:0.35|0.2,', 2.0)
sfx('whoosh_fast', T['GRAB2'] - 0.1, -17, '', 0.8)
sfx('steps_boots', T['PULL'], -15, '', 2.6, 0.1, 0.6)
sfx('run_indoor', T['RUTH_GO'], -22, '', 3.0, 0.4, 0.8)
sfx('heartbeat', T['G2_OPEN'], -15, '', T['CARD'] - T['G2_OPEN'], 0.5, 0.4)
sfx('people_indoor', T['G2_OPEN'] + 3.0, -26, 'lowpass=f=1800,', T['CARD'] - T['G2_OPEN'] - 3.0, 1.0, 0.5)
sfx('whoosh_impact', T['CARD'], -10, '', 2.0)
# Abstimmung: Klick + Pop, wenn die Frage die Option nennt (Mira bei 0,9 s, Oma Ruth bei 3,26 s der Frage)
for dt in (0.9, 3.26):
    sfx('klick', VO['frage2'] + dt - 0.02, -8, '', 0.35, 0, 0.1)
    sfx('pop', VO['frage2'] + dt, -13, '', 0.5, 0, 0.1)
# Musik: Mixkit „Echoes“ (dunkel, baut sich auf), ≥ 10 dB unter der Stimme
items.append(('musik/musik_echoes.mp3', 0.0, -11, f'atrim=0:{DUR},asetpts=PTS-STARTPTS,afade=t=in:d=0.6,afade=t=out:st={DUR - 0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items = [x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp, fc, labs = [], [], []
for k, (f, t, g, flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t, 0) * 1000)
    fc.append(f'[{k}:a]aformat=channel_layouts=stereo,{flt}aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo,volume={g}dB,adelay={ms}|{ms},asetpts=N/SR/TB,apad=whole_dur={DUR},atrim=duration={DUR}[a{k}]'); labs.append(f'[a{k}]')
fc.append(f"{''.join(labs)}amix=inputs={len(labs)}:duration=longest:normalize=0:dropout_transition=0,asetpts=N/SR/TB,atrim=duration={DUR},alimiter=limit=0.95[out]")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inp, '-filter_complex', ';'.join(fc), '-map', '[out]', '-ar', '48000', OUT], check=True)
print('ok', OUT)
