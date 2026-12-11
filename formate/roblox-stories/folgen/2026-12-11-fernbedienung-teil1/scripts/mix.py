# Audio-Mix Glückszahl: Stimme vorne, TEMPOREX-Musik kräftig (leicht geduckt), echte SFX an Wort-Zeiten.
import json, subprocess, re, numpy as np
SR = 48000
TL = json.load(open('plan/timeline.json')); DUR = TL['duration']; N = int(DUR * SR); SE = TL['sentences']
norm = lambda s: re.sub(r'[^a-zäöüß-]', '', s.lower())
S = lambda i: SE[i]['start']
E = lambda i: SE[i]['end']
def W(i, w, end=False):
    for x in SE[i]['words']:
        if norm(w) in norm(x['w']): return x['end'] if end else x['start']
    raise KeyError(w)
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
D = DUR
seg('city_park', 0, S(13) - 0.04, 0.26)
seg('room_tone', S(13) - 0.04, S(17) - 0.04, 0.25); seg('drip', S(13) - 0.04, S(17) - 0.04, 0.3); seg('clock_tick', S(15) - 0.04, S(17) - 0.04, 0.12)
seg('city_park', S(17) - 0.04, S(34) - 0.04, 0.16); seg('people_indoor', S(17) - 0.04, S(20), 0.3)
seg('crowd_panic', S(20) + 0.2, S(23) - 0.04, 0.32)
seg('room_tone', S(34) - 0.04, S(36) - 0.04, 0.25)
seg('morning_birds', S(36) - 0.04, S(37) - 0.04, 0.3); seg('city_park', S(37) - 0.04, D - 0.1, 0.24)
def T(name): return float(open('plan/cues.json').read() and __import__('json').load(open('plan/cues.json'))[name])
import json as _j; CU = _j.load(open('plan/cues.json'))
# S0–S2
put('whoosh_air', CU['pot'] - 0.05, 0.35); put('pling', CU['catch'] + 0.05, 0.55, align=True)
put('thud', CU['trip'] + 0.1, 0.35, align=True); put('beep_fail', CU['trip'] + 0.3, 0.25)
# S3 Bäckerei
put('shopbell', S(3) - 0.04, 0.35); put('pling', CU['gift'] + 0.1, 0.45, align=True)
# S4–S5 Kevin
put('steps_stone', S(4), 0.25, dur=1.6); put('click', CU['coin'], 0.4, align=True); put('sparkle', CU['coin'] + 0.05, 0.4)
# S6–S7 Nils
put('beep_fail', S(6) + 0.05, 0.3)
# S8–S9
put('whoosh_air', CU['drop'], 0.35); put('splat', CU['land'], 0.6, align=True); put('fail_piano', W(9, 'weg'), 0.35)
# S10
put('swell', S(10), 0.3, dur=2.2)
# S13–S16 Küche
put('thud', CU['bucket2'], 0.3, align=True); put('tin_lid', CU['tinOpen'] + 0.2, 0.45, align=True); put('suspense', S(16), 0.3, dur=1.6)
# S17–S19 Glücksrad
k = 0; tt = CU['spin']
while tt < CU['win']:
    put('click', tt, 0.22 + 0.1 * (k % 2)); u = (tt - CU['spin']) / (CU['win'] - CU['spin']); tt += 0.05 + 0.35 * u ** 2; k += 1
put('whoosh_fast', CU['spin'] - 0.1, 0.35); put('bells', CU['win'], 0.55, align=True); put('cheer', CU['win'] + 0.05, 0.5, dur=2.4); put('pops', CU['win'] + 0.1, 0.35)
put('device_fail', CU['k1000'] + 0.05, 0.35)
# S20–S22 Rad reißt los
put('screw', CU['rel'], 0.55, align=True); put('impact_big', CU['rel'] + 0.35, 0.6, align=True); put('stomp', CU['rel'] + 0.7, 0.45, align=True); put('gasp_male', CU['rel'] + 0.2, 0.35)
put('riser', S(21), 0.3, dur=2.6)
# S23–S27 Zeitlupe
put('heartbeat', S(23) - 0.04, 0.55, dur=S(28) - S(23)); put('wind_swoosh', S(23) - 0.04, 0.25, dur=1.2); put('magic_trans', S(25) - 0.1, 0.25, dur=0.9); put('riser', S(27) - 0.4, 0.45, dur=1.5)
# S28–S29 Sprung, Gully, Brunnen
put('whoosh_fast2', S(28), 0.5); put('stomp', CU['hit'], 0.6, align=True); put('hammer', CU['hit'], 0.5, align=True); put('whoosh_air', CU['hit'] + 0.15, 0.45); put('whoosh_impact', CU['landF'] - 0.4, 0.4)
put('splash_big', CU['landF'], 0.75, align=True); put('impact_big', CU['landF'], 0.5, align=True)
# S30–S33
put('power_up', CU['hundert'] - 0.35, 0.45); put('achieve', CU['hundert'] + 0.1, 0.55, align=True); put('sparkle', CU['hundert'] + 0.15, 0.4); put('gasp_female', S(32), 0.3)
put('sob', S(33) + 0.1, 0.3, dur=1.0)
# S34–S35 Rückblende
put('magic_trans', S(34) - 0.35, 0.35, dur=1.0); put('heartbeat', S(34), 0.3, dur=S(36) - S(34)); put('pling', CU['spend'] + 0.7, 0.3)
# S36 Dach
put('hammer', S(36) + 0.4, 0.35, align=True); put('hammer', S(36) + 0.65, 0.3, align=True); put('pling', S(36) + 0.75, 0.5, align=True)
# S37–S38
put('whoosh_air', CU['drop2'], 0.35); put('splat', CU['land2'], 0.6, align=True); put('fail_piano', CU['land2'] + 0.2, 0.3); put('laugh_child', CU['land2'] + 0.6, 0.3, dur=1.4); put('pling', CU['wink'], 0.45)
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
