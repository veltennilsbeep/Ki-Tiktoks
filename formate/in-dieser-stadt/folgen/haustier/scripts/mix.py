# Audio-Mix Haustier: Stimme vorne, TEMPOREX-Musik kräftig (leicht geduckt), echte SFX an Wort-Zeiten.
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
BARK = mk(['small_dog_bark', 'dog_bark', 'bark'], None, ('big', 'aggressive', 'angry', 'growl'))
WHINE = mk(['whimper', 'whine', 'dog_cry'], None)
SNIFF = mk(['sniff'], None)
BIRD = mk(['parrot', 'budgie', 'bird_chirp', 'chirp', 'tweet'], None)
CARNI = 'mk349_people_in_fair_ambience_and_laughter'
GHOSTL = 'mk473_laughing_cartoon_creature'
TRUCK = mk(['truck', 'engine_start', 'engine'], None, ('race', 'formula'))
SCHOOLB = 'mk931_happy_bell_alert'
ORGAN = 'mk627_high_church_bell_calling'
MEOW = mk(['meow', 'cat'], None, ('cattle',))
SQUEAK = mk(['squeak', 'hamster', 'mouse'], None)
JINGLE = 'mk2589_fairy_magic_sparkle'
POOF = mk(['magic_poof', 'poof', 'puff'], 'poof')
# Atmo pro Ort
seg('city_park', 0, CU['room'], 0.26)
seg('room_tone', CU['room'], CU['yard'], 0.3); seg('kids_play', CU['yard'], CU['mila'], 0.3)
seg('room_tone', CU['mila'], CU['bike'], 0.3); seg('city_park', CU['bike'], CU['wag'], 0.26); seg('room_tone', CU['wag'], CU['kirmes'], 0.3)
seg('people_indoor', CU['kirmes'], CU['end'], 0.2); seg('crickets', CU['kirmes'], CU['end'], 0.12)
if CARNI: seg(CARNI, CU['kirmes'], CU['weinen'], 0.22)
seg('city_park', CU['end'], D - 0.1, 0.24); seg('kids_play', CU['end'], D - 0.1, 0.22)
# S0–S2
put('thud', CU['tearMan'] + 0.05, 0.4, align=True); put('sob', CU['tearMan'] + 0.25, 0.3, dur=0.7)
put(POOF, CU['puffMan'], 0.6, align=True); put2(WHINE, CU['puffMan'] + 0.4, 0.3, dur=0.8)
put2(BARK, CU['pet'] + 0.6, 0.4, align=True); put(POOF, CU['puffBack'], 0.55, align=True); put('pling', CU['puffBack'] + 0.15, 0.4, align=True)
# S3
put('door_creak', CU['flap'], 0.35, dur=0.8); put('paper', CU['flap'] + 0.7, 0.35)
# S4 Hochzeit
put(ORGAN, CU['wed'], 0.3, dur=1.4); put(POOF, CU['puffBride'], 0.6, align=True); put2(BIRD, CU['puffBride'] + 0.3, 0.4, dur=1.2); put('gasp_male', CU['puffBride'] + 0.2, 0.3); put('mk626_crowd_in_church_applauding', CU['ja'] + 0.1, 0.4, dur=1.4)
# S5–S9 Wohnzimmer
put2(JINGLE, S(7), 0.25, dur=1.6); put('sob', CU['tvTear'], 0.35, dur=0.9); put(POOF, CU['puffLeo'], 0.6, align=True)
put('mk59_happy_puppy_barks', CU['bello'], 0.45, dur=1.0); put('bounce', CU['bello'] + 0.35, 0.3)
# S10 Schulhof
put('kids_laugh', S(10), 0.45, dur=1.6); put2(WHINE, S(10) + 0.5, 0.3, dur=1.0)
# S11–S15
put('swell', S(11), 0.25, dur=2.2); put('bodyfall', CU['fall'] + 0.15, 0.45, align=True); put('giggle_kid', CU['up'] + 0.2, 0.35)
put('whoosh_air', CU['wag'] + 0.1, 0.3); put('laugh_child', CU['laugh'], 0.45, dur=1.5)
# S16–S22 Kirmes, Geisterbahn
put('wind_night', CU['kirmes'], 0.2, dur=2.0); put('roulette', CU['allein'] + 0.3, 0.3, dur=1.0); put2(GHOSTL, CU['inside'] - 0.1, 0.35, dur=1.6); put('door_creak', CU['inside'] - 0.2, 0.3, dur=0.6)
put('roulette', CU['out'], 0.25, dur=0.9); put('door_creak', CU['out'], 0.3, dur=0.6); put('gasp_male', E(19) - 0.5, 0.4); put('suspense', CU['leer'] + 0.8, 0.3, dur=2.0)
put('heartbeat', CU['tie'], 0.4, dur=CU['clock'] - CU['tie'])
# S23 Uhr
put('clock_tick', CU['clock'], 0.45, dur=1.8)
# S24–S25 Leo weint, Hund
put('sob', CU['tear2'] - 0.1, 0.3, dur=1.0); put('magic_trans', CU['puffDog'] - 0.4, 0.3, dur=0.8); put(POOF, CU['puffDog'], 0.6, align=True)
# S26–S30 Hundenase
for k in range(5): put2(SNIFF, CU['smell'] + 0.2 + k * 0.9, 0.35)
if not SNIFF: put('whoosh_air', CU['smell'] + 0.2, 0.2)
put('sparkle', CU['candy'], 0.3); put('sparkle', CU['wurst'], 0.3); put('magic_trans', CU['milaScent'], 0.35, dur=1.2)
# S31–S34
put('heartbeat', CU['teddy'], 0.4, dur=CU['raus'] - CU['teddy']); put('thud', CU['push'], 0.3, align=True); put2(SQUEAK, CU['push'] + 0.35, 0.3)
for k in range(6): put('whoosh_fast', CU['flog'] + k * 0.31, 0.22)
put2(TRUCK, CU['flog'] + 0.3, 0.3, dur=2.6); put('clock_tick', W(32, 'Lastwagen') - 0.25, 0.35, dur=0.9)
put('whoosh_fast2', CU['raus'] + 0.1, 0.35); put('whoosh_air', CU['wedel'] + 0.05, 0.35)
put('sparkle', CU['lach'] + 0.05, 0.4); put('pling', CU['auch'] + 0.05, 0.4)
# S37–S39 Puff, Mitternacht, Eltern
put(POOF, CU['puff2'], 0.75, align=True); put('mk1053_classic_melodic_clock_strike', CU['puff2'] + 0.05, 0.45, dur=2.4); put('pops', CU['puff2'] + 0.1, 0.4); put('achieve', CU['wir'], 0.4)
put('sob', CU['puffEl'] - 0.6, 0.3, dur=0.7); put(POOF, CU['puffEl'], 0.6, align=True); put2(MEOW, CU['puffEl'] + 0.35, 0.35); put('splash', CU['puffEl'] + 0.5, 0.3); put('laugh_child', CU['puffEl'] + 0.4, 0.35, dur=1.2)
# S40–S41
put(SCHOOLB, CU['end'], 0.35); put('mk2260_children_voices_in_school', CU['end'], 0.25, dur=3.0); put('cheer2', CU['end'] + 0.2, 0.35, dur=1.6); put2(BARK, S(41) + 0.3, 0.35, align=True); put('pling', CU['wink'], 0.45)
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
