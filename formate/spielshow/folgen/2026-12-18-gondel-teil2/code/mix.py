# Spielshow S1 · Gondel Teil 2 – Tonmischung: python3 mix.py <audio_dir> <out.wav>   (VOONLY=vo / VOONLY=musik für Pegelmessung)
# SFX nur aus der Bibliothek (keine ElevenLabs-SFX). Stimmen werden nie gefiltert, nur links/rechts verteilt.
import sys, subprocess, os, json, math
D, OUT = sys.argv[1], sys.argv[2]
T = dict(DEP=0.3, JUMP=0.85, CATCH=1.15, PULL0=2.75, PULL1=3.55, DCLOSE=3.75, SAG=4.6, LEVER=15.0, BGRAB=16.55, BPUSH=16.85, BREL=19.55,
         RGO=23.15, RGRAB=24.35, DRAG=24.75, PUSH=26.0, HANG=26.5, KNEEL=26.35, BOOT=31.5, SLIP=39.9, REACH=40.1, CARD=41.6)
VO = {'mira_halt': 0.7, 'ansage_ueber': 5.0, 'mira_fuenf': 7.75, 'timo_leicht': 11.3, 'rocco_neue': 15.1, 'mira_los': 17.5, 'timo_bitte': 19.6,
      'rocco_dann': 23.1, 'timo_hoch': 27.9, 'rocco_lass': 31.0, 'mira_seil': 34.2, 'ansage_zehn': 37.0, 'frage': T['CARD'] + 0.2}
DUR = round(VO['frage'] + 4.0 + 0.3, 2)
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
# Grundton: Halle + Menge weit weg
sfx('room_tone', 0, -26, LOOP, DUR, 0.05)
sfx('people_indoor', 0, -29, LOOP + 'lowpass=f=1800,', T['CARD'], 0.05, 0.6)
# Hook: Sprint, Sprung, Aufprall auf der Kabinenkante, Wind beim Hängen
sfx('run_indoor', 0, -13, '', T['JUMP'] + 0.05, 0, 0.1)
sfx('sfx_atmen', 0.0, -15, '', 3.6, 0.05, 0.6)
sfx('whoosh_fast', T['JUMP'] - 0.05, -19, '', 0.8)   # Wusch nur beim Sprung und beim Stoß, 8 dB leiser (Nils, 19.12.)
sfx('body_hit', T['CATCH'] - 0.02, -7, 'lowpass=f=3200,', 0.7)
sfx('wind', T['CATCH'], -23, '', 1.6, 0.2, 0.6)   # einmal kurz beim Hängen, keine Schleife
sfx('knarzen', T['DEP'], -15, 'asetrate=44100*0.8,aresample=44100,lowpass=f=2600,', 2.0)
sfx('rollen', T['DEP'], -18, 'lowpass=f=1200,', T['SAG'] - T['DEP'] + 0.2, 0.4, 0.15)
sfx('tuer_metall', T['DCLOSE'], -12, 'lowpass=f=4000,', 1.4)
# Übergewicht: Ruck, Knarzen, Schreie unten auf dem Bahnsteig, Alarm-Piepen
sfx('ruck', T['SAG'], -5, 'lowpass=f=5000,', 2.2)
sfx('knarzen', T['SAG'] + 0.05, -8, 'asetrate=44100*0.65,aresample=44100,lowpass=f=2200,', 2.4)
sfx('gasp_female', T['SAG'] + 0.12, -11, '', 1.0)
sfx('scream_crowd', T['SAG'] + 0.2, -21, FAR, 1.6, 0.05, 0.8)
sfx('alarm', T['SAG'] + 0.15, -25, LOOP + 'lowpass=f=3000,', T['CARD'] - T['SAG'] - 0.15, 0.05, 0.4)
sfx('sfx_tension', T['SAG'], -21, '', T['CARD'] - T['SAG'], 1.0, 0.4)
# Rocco reißt den Hebel, Tür auf, Wind rein
sfx('tuer_metall', T['LEVER'] + 0.3, -10, 'lowpass=f=4000,', 1.4)
sfx('heartbeat', VO['rocco_neue'], -16, '', T['CARD'] - VO['rocco_neue'], 0.6, 0.3)
# Bulle packt Julian, drückt ihn an die Tür
sfx('body_hit', T['BGRAB'] + 0.02, -12, 'lowpass=f=2500,', 0.6)
sfx('steps_boots', T['BGRAB'] - 0.45, -15, '', 1.2)
sfx('sfx_atmen', T['BPUSH'], -14, '', T['BREL'] - T['BPUSH'] + 0.6, 0.2, 0.5)
# Rocco stößt Timo raus: Gerangel, Stoß, kurzer Schrei, Hände klatschen auf die Kante, Ruck
sfx('steps_boots', T['RGO'], -15, '', 1.3)
sfx('body_hit', T['RGRAB'], -12, 'lowpass=f=2500,', 0.5)
sfx('steps_boots', T['DRAG'], -14, '', 1.2)
sfx('whoosh_fast', T['PUSH'] - 0.05, -18, '', 0.7)
sfx('scream_fall', T['PUSH'] + 0.05, -9, 'lowpass=f=4200,', 0.55, 0, 0.12)
sfx('body_hit', T['HANG'] - 0.02, -8, 'lowpass=f=3500,', 0.6)
sfx('knarzen', T['PUSH'] + 0.08, -10, 'asetrate=44100*0.7,aresample=44100,lowpass=f=2200,', 1.8)
sfx('crowd_panic', T['PUSH'] + 0.3, -20, FAR, 2.4, 0.1, 1.0)
sfx('gasp_female', T['PUSH'] + 0.2, -11, '', 1.0)
sfx('steps_boots', T['BOOT'] - 0.1, -14, '', 0.5, 0, 0.15)
# Timo rutscht ab
sfx('ruck', T['SLIP'], -7, 'lowpass=f=4500,', 1.6)
sfx('knarzen', T['SLIP'] + 0.03, -8, 'asetrate=44100*0.6,aresample=44100,lowpass=f=2000,', 1.6)
sfx('scream_fall', T['SLIP'] + 0.06, -10, 'lowpass=f=4200,', 0.7, 0, 0.2)
sfx('gasp_male', T['SLIP'] + 0.25, -12, '', 1.0)
# Karte: Wusch, dann Klick + Pop, wenn die Frage die Option nennt (Timo 0,587 s, loslassen 1,8 s)
for dt in (0.587, 1.8):
    sfx('klick', VO['frage'] + dt - 0.02, -8, '', 0.35, 0, 0.1)
    sfx('pop', VO['frage'] + dt, -13, '', 0.5, 0, 0.1)
# Musik: Nils' Track „Day“ (No, I'm Not a Human OST) wie im Notfall-Format, 2,1 s Stille am Anfang abschneiden, ≥ 10 dB unter der Stimme
items.append(('musik/musik_day.mp3', 0.0, -15.5, f'atrim=2.1:{DUR + 2.1},asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st={DUR - 0.3}:d=0.3,'))
if os.environ.get('VOONLY'): items = [x for x in items if x[0].startswith(os.environ['VOONLY'])]
inp, fc, labs = [], [], []
for k, (f, t, g, flt) in enumerate(items):
    inp += ['-i', f'{D}/{f}']; ms = int(max(t, 0) * 1000)
    fc.append(f'[{k}:a]aformat=channel_layouts=stereo,{flt}aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo,volume={g}dB,adelay={ms}|{ms},asetpts=N/SR/TB,apad=whole_dur={DUR},atrim=duration={DUR}[a{k}]'); labs.append(f'[a{k}]')
fc.append(f"{''.join(labs)}amix=inputs={len(labs)}:duration=longest:normalize=0:dropout_transition=0,asetpts=N/SR/TB,atrim=duration={DUR},alimiter=limit=0.95[out]")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inp, '-filter_complex', ';'.join(fc), '-map', '[out]', '-ar', '48000', OUT], check=True)
print('ok', OUT)
