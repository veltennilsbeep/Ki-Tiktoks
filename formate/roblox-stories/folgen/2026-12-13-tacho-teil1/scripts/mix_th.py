# Audio-Mix „Der Tacho“ Teil 1: Stimme vorne, Musik („Boys Don't Cry“, ab 6,69 s im Song) kräftig und leicht geduckt, SFX an Wortzeiten.
import json, subprocess, re, numpy as np
SR = 48000; MUSIC_START = 6.69
TL = json.load(open('plan/timeline.json')); DUR = TL['duration']; N = int(DUR * SR); SE = TL['sentences']
norm = lambda s: re.sub(r'[^a-zäöüß-]', '', s.lower())
S = lambda i: SE[i]['start']; E = lambda i: SE[i]['end']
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
mus = dec('audio/music_src.mp3', 2, f'atrim={MUSIC_START}:{MUSIC_START + DUR},asetpts=PTS-STARTPTS,equalizer=f=2000:t=o:w=1.6:g=-3,loudnorm=I=-32:TP=-9:LRA=11,afade=t=in:d=0.02,afade=t=out:st={DUR - 0.3}:d=0.3')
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
sb = np.zeros(N, np.float32); used = []
def put(name, t, gain=1.0, dur=None, align=False, skip=0.0, fade=0.15):
    a = sfx(name, gain, dur, fade=fade, skip=skip); used.append(name)
    off = int(np.argmax(np.abs(a[:int(0.5 * SR)]))) if align else 0
    i0 = max(0, int(t * SR) - off); n = min(len(a), N - i0)
    if n > 0: sb[i0:i0 + n] += a[:n]
seg = lambda name, t0, t1, g, skip=0.0: put(name, t0, g, dur=t1 - t0, skip=skip, fade=0.25) if t1 - t0 > 0.2 else None
# --- Atmo pro Ort ---
seg('people_indoor', 0, S(3) - 0.1, 0.26)                                 # Neueröffnung
seg('room_tone', S(3), S(4) + 1.0, 0.22); seg('tools', S(3) + 0.1, S(4) + 1.0, 0.3)
seg('lobby', W(4, 'Autohaus') - 0.04, S(6) - 0.04, 0.2, 3)
seg('room_tone', S(6) - 0.04, S(11) - 0.04, 0.2, 6)
seg('lobby', S(11) - 0.04, S(12) - 0.04, 0.2, 5)
seg('room_tone', W(14, 'meinen') - 0.04, S(15) - 0.04, 0.2, 2); seg('lobby', S(15) - 0.04, S(16) - 0.04, 0.2, 7)
seg('room_tone', S(16) - 0.04, S(17) - 0.04, 0.22, 9)
seg('people_indoor', S(17) - 0.04, DUR - 0.1, 0.26, 3)
# --- Hook ---
put('impact_cine', 0.0, 0.55, align=True)
put('applause', W(0, 'Auto') - 0.05, 0.35, dur=S(1) - W(0, 'Auto') + 0.6, skip=1.0)
put('whoosh_fast', W(0, 'Familie') - 0.15, 0.4); put('whoosh_air', W(0, 'Schlüssel') - 0.2, 0.35); put('whoosh_fast2', S(1) - 0.1, 0.4)
put('click', W(1, 'vierzigtausend') - 0.05, 0.3); put('whoosh_fast', S(2) - 0.1, 0.45); put('heart_hit', W(2, 'Diagnoseger'), 0.6, align=True)
# --- Rückblende ---
put('trans_boom', S(3) - 0.3, 0.7, dur=1.6); put('whoosh_impact', S(3) - 0.05, 0.4, align=True)
put('drill', S(4) - 0.04, 0.35, dur=1.0)
put('whoosh_fast', S(5) - 0.12, 0.35)
put('metal_hit', S(6) - 0.02, 0.4, align=True); put('hiss', S(7) - 0.04, 0.45, dur=E(7) - S(7) + 0.1)
put('popclick', S(8) + 0.05, 0.35)
for d in [0.1 + 0.07 * i for i in range(10)]: put('click', S(9) + d, 0.16)
put('beep_fail', W(10, 'musste'), 0.3)
put('pling', W(11, 'gekauft') - 0.1, 0.4)
put('horn', S(12) + 0.4, 0.35); put('whoosh_air', S(12) + 1.3, 0.35); put('hiss', S(13) - 0.04, 0.55, dur=0.9); put('impact_cine', S(13), 0.5, align=True)
put('gasp_male', W(14, 'meinen') + 0.05, 0.4)
put('laugh_man', W(15, 'gelacht') - 0.1, 0.55)
put('metal_hit', W(16, 'weiter') + 0.05, 0.3, align=True); put('paper', W(16, 'Gehalt') - 0.05, 0.6); put('beep_fail', W(16, 'gekürzt'), 0.4)
put('swell', S(17) - 0.3, 0.4)
for d in (0.0, 0.35, 0.7): put('shutter', S(18) + d, 0.35)
put('applause', S(17) - 0.04, 0.3, dur=E(19) - S(17) + 0.3, skip=2.5)
# --- Rückkehr ---
put('trans_boom', S(20) - 0.3, 0.7, dur=1.6); put('whoosh_impact', S(20) - 0.05, 0.4, align=True)
put('popclick', W(20, 'Gerät') + 0.05, 0.4); put('heart_hit', S(21), 0.8, align=True); put('heartbeat', S(21) + 0.3, 0.35, dur=1.4)
put('shutter', W(22, 'Reporterin') + 0.3, 0.3); put('riser', S(23) - 0.04, 0.3, dur=E(23) - S(23) + 0.2)
# --- Bus: SFX begrenzen und unter der Stimme ducken ---
sb *= db(-5); sb = np.tanh(sb / db(-12)) * db(-12)
duck = 1 - 0.55 * k; sb *= duck
mix = m * 1.0 + (v + sb)[:, None]
open('plan/sfx_used.json', 'w').write(json.dumps(sorted(set(used))))
tmp = 'audio/mix_pre.f32'; mix.astype(np.float32).tofile(tmp)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', tmp, '-af', 'alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=11', '-ar', str(SR), 'audio/mix.wav'], check=True)
print('Mix fertig', DUR, 's')
