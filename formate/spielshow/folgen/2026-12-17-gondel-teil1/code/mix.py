# Spielshow S1 · Gondel Teil 1 – Tonmischung: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik für Pegelmessung)
# SFX nur aus der Bibliothek (keine ElevenLabs-SFX). Stimme wird nie gefiltert.
import sys, subprocess, os
D, OUT = sys.argv[1], sys.argv[2]
DUR = 54.25
GONG1, GONG2, CARD = 3.35, 33.7, 46.95
G1_IN0, G1_IN1, G1_OPEN, G1_CLOSE, G1_DEP = 3.9, 10.0, 10.6, 23.3, 24.4
LURCH, SNAP, GO, E1 = 27.7, 28.8, 19.9, 22.24
G2_IN0, G2_IN1, G2_OPEN = 34.0, 39.4, 39.9
VO = {'ansage1': 3.5, 'mira1': 15.22, 'kalle': 21.84, 'rocco': 31.04, 'ansage2': 34.0, 'ruth': 40.76, 'mira2': 44.24, 'frage': CARD + 0.2}
items = []
for k, t in VO.items():
    g = -2 if k.startswith('ansage') else 0
    items.append((f'vo/{k}.mp3', t, g, 'loudnorm=I=-16:TP=-2,'))
def sfx(n, t, g, flt='', trim=None, fin=0, fout=0.3, srm=True):
    tr = f'atrim=0:{trim},asetpts=PTS-STARTPTS,afade=t=out:st={max(trim - fout, 0)}:d={fout},' if trim else ''
    fi = f'afade=t=in:d={fin},' if fin else ''
    items.append((f'sfx/{n}.mp3', t, g, ('silenceremove=start_periods=1:start_threshold=-45dB,' if srm else '') + tr + fi + flt))
LOOP = 'aloop=loop=-1:size=2e6,'
# Grundton der Halle
sfx('room_tone', 0, -26, LOOP, DUR, 0.3)
sfx('people_indoor', 0, -27, LOOP + 'lowpass=f=2500,', 15.0, 0.3, 1.0)
# Durchsagen-Gong (Nils' Notification-Sound) + Schlusskarte
for t in (GONG1, GONG2, CARD): sfx('sfx_nachricht', t, 0, 'highpass=f=180,', 1.6)
# Gondel 1 rollt aus dem Tunnel
sfx('rollen', G1_IN0, -17, 'lowpass=f=1400,', G1_IN1 - G1_IN0 + 0.6, 0.8, 0.9)
sfx('tuer_metall', G1_OPEN, -12, 'lowpass=f=4000,', 1.6)
# Panik: alle rennen zur Tür
sfx('crowd_panic', 14.4, -21, 'lowpass=f=3500,', 10.0, 0.6, 1.2)
sfx('sfx_tension', 14.0, -20, '', 10.0, 0.5, 1.0)
sfx('whoosh_fast', GO - 0.1, -16, '', 1.0)
sfx('run_indoor', GO, -12, '', E1 - GO + 0.2)
sfx('sfx_atmen', GO + 0.3, -15, '', 4.5)
sfx('tuer_metall', G1_CLOSE, -11, 'lowpass=f=4000,', 1.6)
# Abfahrt: überladen, Metall quietscht
sfx('knarzen', G1_DEP, -9, 'asetrate=44100*0.72,aresample=44100,lowpass=f=2600,', 3.2)
sfx('rollen', G1_DEP, -20, 'lowpass=f=1000,', LURCH - G1_DEP + 0.3, 0.6)
sfx('knarzen', G1_DEP + 2.2, -10, 'asetrate=44100*0.6,aresample=44100,lowpass=f=2200,', 1.6)
sfx('sfx_tension', G1_DEP, -19, '', 14.0, 0.5, 1.5)
# Ruck, Schreie, Riss, Absturz – Schreie brechen ab
sfx('ruck', LURCH, -6, 'lowpass=f=5000,', 2.2)
sfx('scream_crowd', LURCH + 0.05, -10, 'lowpass=f=4500,', SNAP + 2.2 - LURCH, 0.1, 0.12)
sfx('riss', SNAP, -4, 'lowpass=f=6000,', 2.4)
sfx('metall_crash', SNAP + 0.05, -9, 'lowpass=f=2500,', 2.5)
sfx('whoosh_air', SNAP + 0.2, -10, '', 1.4)
sfx('gasp_female', SNAP + 0.15, -9, '', 1.1)
sfx('gasp_male', SNAP + 0.35, -10, '', 1.3)
sfx('impact_big', SNAP + 2.25, -15, 'lowpass=f=600,', 3.5)
sfx('heartbeat', SNAP + 0.6, -14, '', 5.0, 0.3, 1.0)
# Gondel 2 kommt, Rocco + Bulle stapfen zur Tür
sfx('rollen', G2_IN0, -17, 'lowpass=f=1400,', G2_IN1 - G2_IN0 + 0.6, 0.8, 0.9)
sfx('steps_boots', 37.0, -17, '', 3.0)
sfx('tuer_metall', G2_OPEN, -11, 'lowpass=f=4000,', 1.6)
sfx('heartbeat', 40.3, -15, '', CARD - 40.3, 0.5, 0.4)
sfx('whoosh_impact', CARD, -10, '', 2.0)
# Musik: Mixkit „Echoes“ (dunkel, baut sich auf), ≥ 10 dB unter der Stimme
items.append(('musik/musik_echoes.mp3', 0.0, -11, f'atrim=0:{DUR},asetpts=PTS-STARTPTS,afade=t=in:d=0.6,afade=t=out:st={DUR - 0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items = [x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp, fc, labs = [], [], []
for k, (f, t, g, flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t, 0) * 1000)
    fc.append(f'[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,{flt}volume={g}dB,adelay={ms}|{ms}[a{k}]'); labs.append(f'[a{k}]')
fc.append(f"{''.join(labs)}amix=inputs={len(labs)}:normalize=0:dropout_transition=0,atrim=0:{DUR},alimiter=limit=0.95[out]")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inp, '-filter_complex', ';'.join(fc), '-map', '[out]', '-ar', '48000', OUT], check=True)
print('ok', OUT)
