# Spielshow S1 · Gondel Teil 1 – Tonmischung: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik für Pegelmessung)
# SFX nur aus der Bibliothek (keine ElevenLabs-SFX). Stimme wird nie gefiltert.
import sys, subprocess, os
D, OUT = sys.argv[1], sys.argv[2]
DUR = 45.3
T = dict(GONG1=0.0, G1_IN0=0.9, G1_IN1=6.6, G1_OPEN=7.1, RUSH=8.9, GO=13.5, E1=15.84, G1_CLOSE=17.7, G1_DEP=18.4, LURCH=20.9, SNAP=21.8,
         GONG2=26.75, G2_IN0=26.2, G2_IN1=30.3, G2_OPEN=30.7, RB_GO=28.0, CARD=38.0)
T['IMPACT'] = T['SNAP'] + 2.6
VO = {'ansage1': 0.35, 'mira1': 10.55, 'kalle': 15.9, 'rocco': 24.1, 'ansage2': 27.0, 'ruth': 31.2, 'mira2': 35.3, 'frage': T['CARD'] + 0.2}
# Durchsage aus einem Lautsprecher in einer großen Halle: Hall + leicht ausgedünnte Tiefen (Stimme bleibt klar, kein Tiefpass)
HALL = 'highpass=f=230,aecho=0.85:0.72:70|150|280|450:0.40|0.28|0.18|0.10,'
items = []
for k, t in VO.items():
    g = 1 if k.startswith('ansage') else 0
    items.append((f'vo/{k}.mp3', t, g, 'loudnorm=I=-16:TP=-2,' + (HALL if k.startswith('ansage') else '')))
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
sfx('people_indoor', T['IMPACT'] + 0.6, -27, 'lowpass=f=1800,', T['CARD'] - T['IMPACT'] - 0.6, 1.0, 0.5)
# Gondel 2, Rocco + Bulle stapfen zur Tür
sfx('rollen', T['G2_IN0'], -16, 'lowpass=f=1400,', T['G2_IN1'] - T['G2_IN0'] + 0.6, 0.8, 0.9)
sfx('steps_boots', T['RB_GO'], -16, '', 3.0)
sfx('tuer_metall', T['G2_OPEN'], -11, 'lowpass=f=4000,', 1.6)
sfx('heartbeat', T['G2_OPEN'], -15, '', T['CARD'] - T['G2_OPEN'], 0.5, 0.4)
sfx('whoosh_impact', T['CARD'], -10, '', 2.0)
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
