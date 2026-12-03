# Audio-Mix Simon sagt: Stimme vorne, TEMPOREX-Musik kräftig (leicht geduckt), echte SFX an Wort-Zeiten.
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
# Mixkit-Ergänzungen (von Ians PC geladen): erstes passendes File nach Stichwort, sonst Ersatz aus der Bibliothek
import glob, os
MK = sorted(glob.glob('audio/sfx/mk*.mp3'))
def mk(keys, fallback=None, avoid=()):
    for k in keys:
        for f in MK:
            n = os.path.basename(f).lower()
            if k in n and not any(a in n for a in avoid): return os.path.basename(f)[:-4]
    return fallback
def put2(name, t, gain=1.0, dur=None, align=False):
    if name: put(name, t, gain, dur, align)
CU = json.load(open('plan/cues.json'))
D = DUR
POOF = mk(['magic_poof', 'poof', 'puff'], 'poof')
FEED = mk(['megaphone', 'feedback', 'microphone'], 'elec_glitch', ('applause',))
BOING = mk(['boing_hit_sound', 'boing', 'spring', 'bounce', 'jump'], 'bounce', ('basketball',))
HICK = mk(['hiccup'], 'pops')
HORN = mk(['bus_horn', 'car_horn', 'honk', 'horn'], 'horn', ('clown', 'air_horn', 'circus'))
CHURCH = 'mk627_high_church_bell_calling'
MARKET = mk(['market', 'crowd_talk', 'people_talking'], 'mk349_people_in_fair_ambience_and_laughter')
CHEER = mk(['crowd_cheer', 'cheer', 'applause'], 'cheer2', ('church',))
PIANO = mk(['sad_piano', 'piano'], 'fail_piano')
CREAK = mk(['wood_creak', 'creak'], 'floor_creak', ('door',))
GIANT = mk(['giant', 'stomp', 'heavy_footstep'], 'stomp')
# Atmo pro Ort
seg('city_park', 0, CU['room'], 0.26); seg('room_tone', CU['room'], CU['market'], 0.3)
seg(MARKET, CU['market'], CU['freeze'], 0.24); seg('wind', CU['freeze'], CU['party'], 0.12); seg('city_park', CU['freeze'], CU['party'], 0.14)
seg('city_park', CU['party'], D - 0.1, 0.24)
# S0–S4 Hook, Regel
put('whoosh_fast', CU['freeze0'], 0.35); put('sparkle', W(2, 'Megafon'), 0.35)
put(FEED, CU['raise'] + 0.3, 0.35, dur=0.9); put(CREAK, CU['zuck'] + 0.1, 0.45, dur=0.6); put(POOF, CU['ploff4'], 0.6, align=True)
# S7–S9 Hüpfen, Bus
put(FEED, S(7), 0.35, dur=0.6)
k = 0; tt = CU['hup']
while tt < CU['wed'] - 0.3: put(BOING, tt, 0.32 if k % 2 else 0.4, dur=0.35); tt += 1 / 2.6; k += 1
put(HORN, S(9) + 0.15, 0.4, dur=0.8)
# S10–S11 Hochzeit
put(CHURCH, CU['wed'], 0.3, dur=1.6); put(POOF, CU['ploffG'], 0.6, align=True); put('gasp_female', CU['ploffG'] + 0.15, 0.4)
# S12–S14 Bank, Papa
put('suspense', CU['bench'], 0.3, dur=CU['walk15'] - CU['bench']); put(PIANO, S(13), 0.3, dur=2.2)
# S15–S18 Denkmal, Mama, Philipp
put('whoosh_air', S(15) + 0.1, 0.3); put('pops', CU['mamaPat'], 0.3); put('giggle_kid', S(17) + 0.1, 0.35); put(FEED, CU['raise18'] + 0.2, 0.3, dur=0.6)
# S19–S22 Kinderzimmer
put('whoosh_air', CU['curtain'], 0.3); put('giggle_kid', W(20, 'Spring'), 0.35); put(BOING, CU['jump'], 0.5, align=True); put('kids_laugh', S(22) + 0.2, 0.3, dur=1.0)
# S23–S28 Markt, Einfrieren, Schluckauf, Bank
put(FEED, W(24, 'Simon'), 0.35, dur=0.6); put('whoosh_fast2', CU['freeze'], 0.35); put('clock_tick', S(25), 0.3, dur=1.0)
put(HICK, CU['hick'], 0.6, align=True); put(CREAK, CU['turn'], 0.45, dur=1.0); put('heartbeat', CU['turn'], 0.4, dur=CU['ploffP'] - CU['turn'])
put(POOF, CU['ploffP'], 0.6, align=True); put('gasp_male', CU['ploffP'] + 0.2, 0.35); put('suspense', S(29), 0.28, dur=1.8)
# S30–S31 Rückblende, Entschluss
put('magic_trans', CU['flash'], 0.3, dur=0.8); put(BOING, CU['flash'] + 0.3, 0.3); put('riser', S(31), 0.35, dur=CU['call'] - S(31) + 0.2)
# S32–S37 Megafon, Befreiung, Hände runter
put('thud', CU['flinch'], 0.35, align=True); put('whoosh_fast', CU['jumpDown'], 0.4); put('impact_big', CU['land'], 0.7, align=True); put(GIANT, CU['land'] + 0.05, 0.4)
put('whoosh_air', CU['give'], 0.3); put('pling', CU['inHands'] + 0.05, 0.45, align=True)
put(FEED, S(34), 0.3, dur=0.5); put('achieve', CU['stand'], 0.45); put(CHEER, CU['stand'] + 0.2, 0.35, dur=1.6); put('sparkle', CU['papa'], 0.4); put('laugh_child', CU['papa'] + 0.4, 0.35, dur=1.0)
put(FEED, S(36), 0.3, dur=0.5); put('whoosh_air', CU['up'], 0.35); put('whoosh_fast2', CU['down'], 0.35); put(POOF, CU['ploffS'], 0.8, align=True); put('impact_cine', CU['ploffS'], 0.5, align=True)
# S38–S39 Party, außer Simon
put(CHEER, CU['party'], 0.4, dur=2.4); put('pops', CU['party'] + 0.2, 0.35); put(CREAK, CU['onBench'], 0.45, dur=0.9); put('sob', CU['onBench'] + 0.2, 0.25, dur=0.8); put('pling', CU['blink'], 0.45)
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
