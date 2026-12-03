# Audio-Mix: Stimme vorne, TEMPOREX-Musik kräftig (3-4 dB unter Stimme, leicht geduckt), echte SFX an Cue-Zeiten.
import json, subprocess, numpy as np
SR = 48000
C = json.load(open('plan/cues.json')); TL = json.load(open('plan/timeline.json')); DUR = TL['duration']; N = int(DUR * SR)
def dec(path, ch=1, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-']
    a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
    return a.reshape(-1, ch) if ch > 1 else a
db = lambda x: 10 ** (x / 20)
# Stimme: Präsenz +2 dB @3 kHz, -16 LUFS
voice = dec('audio/voiceover.wav', 1, 'highpass=f=80,equalizer=f=3000:t=o:w=1.4:g=2,loudnorm=I=-16:TP=-3:LRA=11')
v = np.zeros(N, np.float32); v[:min(N, len(voice))] = voice[:N]
# Musik: EQ-Mulde 1-4 kHz, -19.5 LUFS, Fades
mus = dec('audio/music/temporex.mp3', 2, f'atrim=0:{DUR},equalizer=f=2000:t=o:w=1.6:g=-3,loudnorm=I=-18.5:TP=-6:LRA=11,afade=t=in:d=0.2,afade=t=out:st={DUR-1.0}:d=1.0')
m = np.zeros((N, 2), np.float32); m[:min(N, len(mus))] = mus[:N]
# Hüllkurve der Stimme für Ducking
win = int(0.05 * SR); env = np.sqrt(np.convolve(v ** 2, np.ones(win) / win, 'same'))
def smooth(e, att, rel):
    out = np.zeros_like(e); a, r = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); y = 0.0
    step = 48; ys = []
    for i in range(0, len(e), step):
        x = e[i]; c = a if x > y else r; c = c ** step; y = c * y + (1 - c) * x; ys.append(y)
    return np.repeat(np.array(ys, np.float32), step)[:len(e)]
envS = smooth(env, 0.02, 0.4); k = np.clip(envS / 0.05, 0, 1)
m *= (1 - (1 - db(-3)) * k)[:, None]                      # Musik max. ca. -3 dB
# SFX
def sfx(name, gain=1.0, dur=None, fade=0.15):
    a = dec(f'audio/sfx/{name}.mp3')
    if dur: a = a[:int(dur * SR)].copy(); f = int(fade * SR); a[-f:] *= np.linspace(1, 0, f)
    w = int(0.3 * SR); rms = np.sqrt(np.convolve(a ** 2, np.ones(w) / w, 'valid')).max() if len(a) > w else np.sqrt((a ** 2).mean())
    a = a * db(-20) / max(rms, 1e-6); pk = np.abs(a).max();
    if pk > db(-6): a *= db(-6) / pk
    return a * gain
sb = np.zeros(N, np.float32); used = set()
def put(name, t, gain=1.0, dur=None, align=True):
    a = sfx(name, gain, dur); used.add(name)
    if align:  # am Transienten ausrichten: lautester Punkt der ersten 0,5 s liegt auf t
        off = int(np.argmax(np.abs(a[:int(0.5 * SR)]))) if name.startswith(('impact', 'bodyfall', 'elec_shock', 'whoosh_impact')) else 0
    else: off = 0
    i0 = int(t * SR) - off; i0 = max(0, i0); n = min(len(a), N - i0)
    if n > 0: sb[i0:i0 + n] += a[:n]
# Atmo: Tag (Stadt/Park), Zimmer (Uhr), Nacht (Grillen + Wind), Turm (Brummen), Morgen (Vögel)
def seg(name, t0, t1, g):
    if t1 - t0 > 0.2: put(name, t0, g, dur=t1 - t0, align=False)
seg('city_park', 0.0, C['night'], 0.28)
seg('room_tone', C['night'], C['alley'], 0.25); seg('clock_tick', C['night'], C['alley'], 0.22)
seg('crickets', C['alley'], C['tower'], 0.25); seg('wind_scary', C['alley'], C['tower'], 0.2)
seg('elec_hum', C['alley'], C['pull'], 0.18)
seg('morning_birds', C['morning'], DUR - 0.1, 0.3); seg('city_park', C['morning'], DUR - 0.1, 0.18)
# Szene 1-2: Morgen-Mann
put('pling', C['lachst'] + 0.15, 0.35); put('laugh_man', C['lachst'] - 0.05, 0.55, dur=1.6)
# Szene 3-4: Comedy
put('laugh_crowd', C['flach'] - 0.05, 0.45, dur=1.3); [put('pling', C['flach'] + 0.06 * i, 0.12) for i in range(0, 7, 2)]
put('laugh_crowd_big', C['fuenf'] + 0.05, 0.6, dur=2.6); [put('pling', C['fuenf'] + 0.15 + 0.06 * i, 0.12) for i in range(0, 7, 2)]
put('beep_fail', C['null'], 0.45, dur=0.8); put('bodyfall', C['fall'] + 0.33, 0.8)
put('snore', C['fall'] + 0.75, 0.45, dur=1.9)
# Szene 5-6: Finn, Mama
put('beep_fail', C['gelacht'] - 2.2, 0.25, dur=0.5)
put('laugh_woman', C['gelacht'] + 0.95, 0.5, dur=1.9)
# Szene 7-9: Zimmer
put('whoosh_air', C['night'] - 0.15, 0.5); put('gasp_male', C['aufwach'] + 0.05, 0.5)
put('elec_charge', C['situp'] - 1.2, 0.35, dur=2.4); put('heartbeat', C['situp'], 0.5, dur=4.5); put('gasp_male', C['situp'] + 0.1, 0.55)
put('tape_peel', C['peel0'], 0.6, dur=1.4)
# Szene 10: Luke, Gasse
put('door_creak', C['hatch'] - 0.1, 0.5, dur=1.4); put('floor_creak', C['down0'] + 0.1, 0.4, dur=1.0)
put('steps_stone', C['alley'], 0.35, dur=C['eyeOpen'] - 0.6 - C['alley'])
# Szene 11-12: Turm
put('riser', C['eyeOpen'] - 0.9, 0.55); put('terror_trans', C['eyeOpen'], 0.6, dur=2.2); put('horror_amb', C['roots'], 0.3, dur=C['tower'] - C['roots'])
put('laugh_child', C['laugh27'], 0.3, dur=1.2); put('elec_glitch', C['laugh27'] + 0.3, 0.45)
put('whoosh_fast', C['snake0'], 0.7); put('whoosh_air', C['snake0'] + 0.6, 0.55); put('elec_charge', C['contact'], 0.45, dur=1.5)
put('device_fail', C['nichts'], 0.6); put('whoosh_fast2', C['retract'], 0.6)
# Szene 13: Turm innen, Stecker
put('steps_stone', C['tower'], 0.5, dur=1.3); put('elec_shock', C['pull'] + 0.05, 0.9); put('device_fail', C['pull'] + 0.15, 0.55)
# Szene 14-16: Morgen
put('power_up', C['fifty'] - 0.1, 0.5); [put('pling', C['fifty'] + 0.1 + 0.12 * i, 0.15) for i in range(5)]
put('pling', C['n49'], 0.45); put('giggle_kid', C['lach35'] - 0.05, 0.6, dur=1.8); put('laugh_woman', C['lach35'] + 0.2, 0.3, dur=1.5)
# SFX-Bus: -5 dB, unter der Stimme ducken (bis ca. -8 dB), weich auf -12 dBFS begrenzen
kS = np.clip(envS / 0.03, 0, 1); sb *= db(-5) * (1 - (1 - db(-8)) * kS)
lim = db(-12); sb = np.tanh(sb / lim) * lim
mix = m + (v + sb)[:, None]
open('audio/mix_pre.f32', 'wb').write(mix.astype(np.float32).tobytes())
raw = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'audio/mix_pre.f32']
m1 = subprocess.run(['ffmpeg', '-v', 'info'] + raw + ['-af', 'alimiter=limit=0.89,loudnorm=I=-14:TP=-1.4:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
js = json.loads(m1[m1.rindex('{'):m1.rindex('}') + 1])
ln = f"loudnorm=I=-14:TP=-1.4:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-y', '-v', 'error'] + raw + ['-af', f'alimiter=limit=0.89,{ln},aresample=48000', '-c:a', 'pcm_s16le', 'audio/mix.wav'], check=True)
# Kontrolle: Musik vs. Stimme
def rmsdb(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
sp = envS > 0.03; print('Stimme (Sprechstellen) RMS dB:', round(rmsdb(v[sp]), 1), '| Musik dort:', round(rmsdb(m[sp].mean(1)), 1), '| Musik in Pausen:', round(rmsdb(m[~sp].mean(1)), 1))
print('SFX genutzt:', sorted(used))
json.dump(sorted(used), open('plan/sfx_used.json', 'w'))
