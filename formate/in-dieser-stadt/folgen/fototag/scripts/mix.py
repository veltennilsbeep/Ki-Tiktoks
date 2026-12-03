# Audio-Mix Fototag: Stimme vorne, TEMPOREX-Musik kräftig (leicht geduckt), echte SFX an Wort-Zeiten.
import json, subprocess, re, numpy as np
SR = 48000
TL = json.load(open('plan/timeline.json')); DUR = TL['duration']; N = int(DUR * SR); SE = TL['sentences']
norm = lambda s: re.sub(r'[^a-zäöüß-]', '', s.lower())
S = lambda i: SE[i]['start']
def W(i, w, end=False):
    for x in SE[i]['words']:
        if norm(w) in norm(x['w']): return x['end'] if end else x['start']
    raise KeyError(w)
FZ = [W(3, 'verschwindet') + 0.12, W(11, 'böse', True) - 0.25, W(15, 'blinzle') + 0.1, S(16) + 0.08, W(16, 'Foto') + 0.05, W(21, 'erwischt') + 0.15, W(30, 'ihr') + 0.05, W(46, 'Augen') + 0.05]
BLITZ = S(35) + 0.02
def dec(path, ch=1, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-']
    a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
    return a.reshape(-1, ch) if ch > 1 else a
db = lambda x: 10 ** (x / 20)
voice = dec('audio/voiceover.wav', 1, 'highpass=f=80,equalizer=f=3000:t=o:w=1.4:g=2,loudnorm=I=-16:TP=-3:LRA=11')
v = np.zeros(N, np.float32); v[:min(N, len(voice))] = voice[:N]
mus = dec('audio/music/temporex.mp3', 2, f'atrim=0:{DUR},equalizer=f=2000:t=o:w=1.6:g=-3,loudnorm=I=-18.5:TP=-6:LRA=11,afade=t=in:d=0.2,afade=t=out:st={DUR-1.0}:d=1.0')
m = np.zeros((N, 2), np.float32); m[:min(N, len(mus))] = mus[:N]
win = int(0.05 * SR); env = np.sqrt(np.convolve(v ** 2, np.ones(win) / win, 'same'))
def smooth(e, att, rel):
    a, r = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); y = 0.0; step = 48; ys = []
    for i in range(0, len(e), step):
        x = e[i]; c = a if x > y else r; c = c ** step; y = c * y + (1 - c) * x; ys.append(y)
    return np.repeat(np.array(ys, np.float32), step)[:len(e)]
envS = smooth(env, 0.02, 0.4); k = np.clip(envS / 0.05, 0, 1)
m *= (1 - (1 - db(-3)) * k)[:, None]
def sfx(name, gain=1.0, dur=None, fade=0.15, skip=0.0):
    a = dec(f'audio/sfx/{name}.mp3')[int(skip * SR):]
    if dur:
        n = int(dur * SR)
        if len(a) < n: a = np.tile(a, n // len(a) + 1)
        a = a[:n].copy(); f = min(int(fade * SR), n // 2); a[-f:] *= np.linspace(1, 0, f); a[:f // 3] *= np.linspace(0, 1, f // 3)
    w = int(0.3 * SR); rms = np.sqrt(np.convolve(a ** 2, np.ones(w) / w, 'valid')).max() if len(a) > w else np.sqrt((a ** 2).mean())
    a = a * db(-20) / max(rms, 1e-6); pk = np.abs(a).max()
    if pk > db(-6): a *= db(-6) / pk
    return a * gain
sb = np.zeros(N, np.float32); used = set()
def put(name, t, gain=1.0, dur=None, align=False, skip=0.0):
    a = sfx(name, gain, dur, skip=skip); used.add(name)
    off = int(np.argmax(np.abs(a[:int(0.5 * SR)]))) if align else 0
    i0 = max(0, int(t * SR) - off); n = min(len(a), N - i0)
    if n > 0: sb[i0:i0 + n] += a[:n]
seg = lambda name, t0, t1, g: put(name, t0, g, dur=t1 - t0) if t1 - t0 > 0.2 else None
# Atmo pro Ort
town = [(0, S(1)), (S(8), S(11)), (S(12), S(15)), (S(31), S(38)), (S(39), DUR - 0.1)]
for a, b in town: seg('city_park', a - 0.04, b - 0.04, 0.26); seg('wind', a - 0.04, b - 0.04, 0.12)
for a, b in [(S(1), S(6)), (S(15), S(18)), (S(21), S(24)), (S(29), S(31))]: seg('kids_play', a - 0.04, b - 0.04, 0.14)
seg('room_tone', S(6) - 0.04, S(8) - 0.04, 0.22); seg('room_tone', S(38) - 0.04, S(39) - 0.04, 0.22)
seg('people_indoor', S(11) - 0.04, S(12) - 0.04, 0.18)
seg('room_tone', S(18) - 0.04, S(21) - 0.04, 0.22); seg('clock_tick', S(18) - 0.04, S(21) - 0.04, 0.2)
seg('wind_night', S(24) - 0.04, S(29) - 0.04, 0.22); seg('clock_tick', S(24) - 0.04, S(29) - 0.04, 0.18)
# Blitze: Auslöser + Funkeln
for i, f in enumerate(FZ):
    put('shutter', f - 0.05, 0.8, dur=0.9, align=True); put('sparkle', f, 0.35)
# 1–5 Schulhof
put('click', W(2, 'Klick'), 0.45, dur=0.6); put('suspense', W(3, 'breitesten'), 0.35, dur=2.2)
put('poof', FZ[0] + 0.05, 0.5, dur=1.0); put('paper', FZ[0] + 0.3, 0.5, dur=0.9); put('glass_hit', S(4), 0.35, dur=1.6)
put('wind_swoosh', S(6) - 0.2, 0.4)
put('heart_hit', S(7) + 0.1, 0.35)
put('horn', FZ[1] + 0.25, 0.25, dur=0.7)
put('whoosh_air', S(12) - 0.15, 0.4); put('steps_stone', S(12), 0.35, dur=1.8); put('suspense', S(13), 0.4, dur=1.4)
put('teen_laugh', S(17) + 0.1, 0.45, dur=1.4)
# Zimmer
put('wind_swoosh', S(18) - 0.15, 0.3)
# Emil
put('poof', FZ[5] + 0.05, 0.5, dur=1.0); put('gasp_male', FZ[5] + 0.3, 0.45); put('paper', FZ[5] + 0.35, 0.5, dur=0.9); put('heart_hit', S(22), 0.45)
# Flur nachts
put('steps_stone', S(24), 0.25, dur=1.4); put('floor_creak', S(24) + 0.4, 0.35, dur=1.0); put('click', S(25) + 0.05, 0.3, dur=0.4)
put('glass_hit', S(27), 0.3, dur=1.6)
# Rückblende
put('magic_trans', S(29) - 0.25, 0.35, dur=1.4); put('poof', FZ[6] + 0.05, 0.45, dur=1.0); put('magic_trans', S(31) - 0.3, 0.3, dur=1.2)
# Stadtfoto
put('suspense', S(32), 0.4, dur=3.6); put('heartbeat', S(33), 0.45, dur=2.6); put('flash_charge', W(34, 'Spiegel') - 0.6, 0.4, dur=1.6)
put('shutter_hard', BLITZ - 0.05, 0.9, align=True); put('impact_cine', BLITZ, 0.9, align=True); put('glass_hit', BLITZ + 0.05, 0.6, dur=2.5)
put('poof', BLITZ + 0.1, 0.55, dur=1.2); put('bodyfall', BLITZ + 0.75, 0.55, align=True); put('paper', BLITZ + 0.3, 0.5, dur=1.0)
put('wind_swoosh', S(38) - 0.15, 0.35)
put('choir', S(39), 0.45); put('kids_laugh', S(40) - 0.3, 0.4); put('gasp_female', S(41) + 0.05, 0.3)
put('cheer', S(44) + 0.2, 0.55, dur=DUR - S(44) - 0.3); put('kids_laugh', W(44, 'lachen'), 0.4)
kS = np.clip(envS / 0.03, 0, 1); sb *= db(-5) * (1 - (1 - db(-8)) * kS)
lim = db(-12); sb = np.tanh(sb / lim) * lim
mix = m + (v + sb)[:, None]
open('audio/mix_pre.f32', 'wb').write(mix.astype(np.float32).tobytes())
raw = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'audio/mix_pre.f32']
m1 = subprocess.run(['ffmpeg', '-v', 'info'] + raw + ['-af', 'alimiter=limit=0.89,loudnorm=I=-14:TP=-1.4:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
js = json.loads(m1[m1.rindex('{'):m1.rindex('}') + 1])
ln = f"loudnorm=I=-14:TP=-1.4:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-y', '-v', 'error'] + raw + ['-af', f'alimiter=limit=0.89,{ln},aresample=48000', '-c:a', 'pcm_s16le', 'audio/mix.wav'], check=True)
def rmsdb(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
sp = envS > 0.03; print('Stimme RMS:', round(rmsdb(v[sp]), 1), '| Musik dort:', round(rmsdb(m[sp].mean(1)), 1), '| Musik Pausen:', round(rmsdb(m[~sp].mean(1)), 1), '| SFX max:', round(rmsdb(sb[sp]), 1))
print('SFX genutzt:', sorted(used)); json.dump(sorted(used), open('plan/sfx_used.json', 'w'))
