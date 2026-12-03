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
        off = int(np.argmax(np.abs(a[:int(0.5 * SR)]))) if name.startswith(('impact', 'bodyfall', 'door', 'whoosh_impact')) else 0
    else: off = 0
    i0 = int(t * SR) - off; i0 = max(0, i0); n = min(len(a), N - i0)
    if n > 0: sb[i0:i0 + n] += a[:n]
# Atmo
put('people_indoor', 0.0, 0.22, dur=DUR - 0.1)
put('room_tone', 0.0, 0.18, dur=DUR - 0.1)
# Szene 1: Hand, Turm, Läufer
put('whoosh_air', C['rookGrab'] - 0.9, 0.7); put('bodyfall_heavy', C['rookMove1'], 0.8); put('whoosh_fast', C['bishopLift0'] - 0.1, 0.7)
# Springer-Sprünge
for up, land in [('j1Up', 'j1Land'), ('j2Up', 'j2Land')]:
    put('whoosh_fast2', C[up], 0.7); put('impact_big', C[land], 0.95)
put('crowd_panic', C['j1Land'] + 0.05, 0.4, dur=1.6); put('gasp_female', C['j1Land'] + 0.25, 0.6)
put('crowd_panic', C['j2Land'] + 0.05, 0.35, dur=1.3)
# Dame rückt näher
put('whoosh_air', C['q1a'], 0.55); put('whoosh_air', C['q2a'], 0.6); put('heartbeat', C['danger0'] + 0.3, 0.55, dur=2.6)
# Rathaus
put('run_indoor', C['exit0'], 0.45, dur=1.8); put('gasp_male', C['realize'] - 0.1, 0.6)
# Keller, letzter Sprung, Dame verschwindet
put('scream_crowd', C['run0'], 0.35, dur=1.6); put('door_slam', C['run1'] + 0.7, 0.6)
put('riser', C['j3Up'] - 0.9, 0.55); put('whoosh_fast2', C['j3Up'], 0.75); put('whoosh_impact', C['j3Land'], 0.95)
put('whoosh_fast', C['qLift0'] + 0.3, 0.6); put('whoosh_air', C['qLightsOff'] - 0.2, 0.5)
# Rauskommen
put('door_slam', C['out0'] - 0.1, 0.4); put('steps_boots', C['out0'] + 0.6, 0.35, dur=2.0)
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
