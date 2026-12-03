# Audio-Mix Fototag: Stimme vorne, TEMPOREX-Musik kräftig (leicht geduckt), echte SFX an Wort-Zeiten.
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
seg('city_park', 0, S(7) - 0.04, 0.26); seg('wind_night', S(7) - 0.04, S(9) - 0.04, 0.22); seg('crickets', S(7) - 0.04, S(9) - 0.04, 0.12)
seg('city_park', S(9) - 0.04, S(21) - 0.04, 0.24)
seg('wind_night', S(21) - 0.04, S(27) - 0.04, 0.22); seg('crickets', S(21) - 0.04, S(27) - 0.04, 0.12)
seg('horror_amb', S(27) - 0.04, W(40, 'Gully') - 0.15, 0.22); seg('room_tone', S(27) - 0.04, W(40, 'Gully') - 0.15, 0.2)
seg('morning_birds', W(40, 'Gully') - 0.15, D - 0.1, 0.24); seg('city_park', S(41) - 0.04, D - 0.1, 0.16)
# Countdown-Ticken unter jedem Countdown
for a, b in [(0.8, W(2, 'versinkt')), (W(3, 'runter'), W(4, 'tschüss')), (W(5, 'Ball'), S(6)), (S(10) + 0.3, W(11, 'steh')), (W(17, 'gefallen'), W(20, 'erwischt')),
             (W(21, 'gelegt'), S(26) + 0.1), (S(35) + 0.7, W(38, 'behalten')), (W(41, 'hin'), E(42))]:
    seg('clock_tick', a, b, 0.22)
blubb = lambda t, g=0.6: (put('poof', t, g, dur=1.0, align=True), put('whoosh_air', t - 0.12, g * 0.5))
# 0–2 Apfel
put('bodyfall', 0.7, 0.25, align=True); blubb(W(2, 'versinkt') + 0.05, 0.5)
# 3–4 Brötchen
put('door_open', S(3) - 0.1, 0.3); put('bodyfall', W(3, 'runter') + 0.3, 0.3, align=True); put('gasp_female', W(3, 'runter') + 0.35, 0.35); blubb(W(4, 'tschüss') + 0.15, 0.5)
# 5–6 Torwart
put('whoosh_fast', S(5) + 0.15, 0.55); put('bodyfall', W(5, 'Ball') + 0.0, 0.6, align=True); put('whoosh_impact', S(6) - 0.05, 0.5, align=True); put('gasp_male', S(6) + 0.2, 0.35)
# 7–8 Nacht: Gully klappert (Eimer)
put('drawer', S(7) + 0.2, 0.45, dur=2.0); put('suspense', S(7), 0.4, dur=3.0); put('door_slam', W(8, 'nach'), 0.35, align=True)
# 9–11 Tim fällt
put('whoosh_fast2', S(9) - 0.1, 0.4); put('bodyfall', S(9) + 0.35, 0.6, align=True); put('bodyfall', W(10, 'Tag') + 0.25, 0.6, align=True); put('pling', W(11, 'steh'), 0.45, align=True)
# 12–14 Mats
put('steps_stone', S(12), 0.3, dur=1.6); put('pling', W(14, 'hoch'), 0.35, align=True)
# 15–20 Dienstag
put('whoosh_air', S(15) - 0.15, 0.35); put('bodyfall', W(16, 'gestolpert') + 0.35, 0.6, align=True); put('bodyfall_heavy', W(17, 'gefallen') + 0.1, 0.6, align=True)
put('gasp_male', W(17, 'selbst'), 0.4); put('heartbeat', S(18), 0.5, dur=2.4); blubb(W(19, 'nicht'), 0.75); put('sob', W(20, 'erwischt') + 0.3, 0.4, dur=1.4)
# 21–26 Nacht, Zählen
put('steps_stone', S(21), 0.25, dur=1.0); put('heartbeat', W(21, 'gelegt'), 0.45, dur=S(26) - W(21, 'gelegt') + 0.3)
for i in range(22, 27): put('click', S(i), 0.35)
blubb(S(26) + 0.1, 0.8); put('whoosh_fast', S(26) + 0.3, 0.5)
# 27–31 Keller
put('bodyfall', S(27) + 0.35, 0.5, align=True); put('riser', S(28), 0.35, dur=2.4); put('steps_boots', S(28) + 0.2, 0.3, dur=2.4)
put('sob', S(31), 0.3, dur=1.0)
# 32–34 Augen an, Riese stampft, Tim wirft sich hin
put('power_up', S(32) + 0.02, 0.5); put('elec_hum', S(32) + 0.1, 0.25, dur=1.2)
for k in range(4): put('impact_cine', S(33) + k * 0.35, 0.35, align=True)
put('whoosh_fast2', W(33, 'fiel') - 0.1, 0.45); put('bodyfall', W(33, 'Füße'), 0.55, align=True)
# 35–39 Riese stürzt und versinkt
put('whoosh_impact', S(35), 0.5); put('bodyfall_heavy', S(35) + 0.75, 0.9, align=True); put('impact_big', S(35) + 0.75, 0.75, align=True); put('drawer', S(35) + 0.5, 0.35, dur=0.8)
put('pling', W(36, 'vier'), 0.45, align=True); put('moan', S(37), 0.35, dur=1.2); blubb(W(38, 'behalten') - 0.05, 0.9); put('impact_cine', W(38, 'behalten') + 0.4, 0.5, align=True)
put('sparkle', W(39, 'erwischt'), 0.45)
# 40 Türen, Gully, Morgen
put('door_creak', S(40), 0.45, dur=1.0); put('cheer2', S(40) + 0.4, 0.4, dur=1.4); put('door_open', W(40, 'Gully'), 0.4); put('magic_trans', W(40, 'Gully') - 0.3, 0.3, dur=1.0)
# 41–43 Schulweg
put('whoosh_air', S(41) - 0.1, 0.3); put('bodyfall', W(41, 'hin'), 0.35, align=True); blubb(E(42) - 0.1, 0.6)
put('door_open', S(43) + 0.05, 0.4); put('kids_laugh', S(43) + 0.4, 0.35, dur=1.6); put('pling', E(43) - 0.15, 0.45)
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
