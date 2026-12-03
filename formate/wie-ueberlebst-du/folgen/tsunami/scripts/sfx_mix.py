# Tsunami: echte Soundeffekte (Mixkit-Bibliothek in audio/sfx) an die Wort-Zeitpunkte legen, Musik (Undertale) einsetzen,
# alles unter dem Voice-over ducken und mastern.
# Aufruf: python3 scripts/sfx_mix.py plan/timeline.json audio/voiceover_cut.wav  -> audio/mix.wav
import json, sys, subprocess, os, re, numpy as np, wave
from scipy.signal import butter, lfilter
SR = 48000
TL = json.load(open(sys.argv[1])); VO = sys.argv[2]
LIB = 'audio/sfx/'
WD = TL['words']; S = [s['s'] for s in TL['sentences']]
norm = lambda s: re.sub(r'[^a-zäöüß0-9]', '', s.lower())
def Wt(i, prefix, end=False):
    s = TL['sentences'][i]
    for w in WD:
        if w['s'] >= s['s']-1e-3 and w['e'] <= s['e']+1e-3 and norm(w['w']).startswith(norm(prefix)): return w['e'] if end else w['s']
    raise KeyError((i, prefix))
END = TL['duration']; N = int(END*SR); L = np.zeros(N); R = np.zeros(N)
# Index der Tsunami-Sounds (Kategorie, ID, Titel) -> Suche nach Titel-Stichworten
IDX = []
if os.path.exists('audio/sfx/index.txt'):
    for line in open('audio/sfx/index.txt', encoding='utf-8-sig'):
        p = line.rstrip('\r\n').split('\t')
        if len(p) == 3 and os.path.exists(f'{LIB}mixkit_{p[1]}.mp3'): IDX.append((p[0], p[1], p[2].lower()))
def find(*keys, avoid=(), fallback=None, nth=0):
    hits = []
    for c, i, t in IDX:
        if all(any(k in t for k in kk.split('|')) for kk in keys) and not any(a in t for a in avoid) and f'mixkit_{i}' not in hits: hits.append(f'mixkit_{i}')
    if len(hits) > nth: return hits[nth]
    if fallback: return fallback
    raise KeyError(keys)
USED = {}
cache = {}
def load(name):
    if name not in cache:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', LIB+name+'.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
        a = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
        m = a.mean(1); w = int(0.3*SR)
        rms = np.sqrt(np.convolve(m**2, np.ones(w)/w, 'valid').max()) if len(m) > w else np.sqrt(np.mean(m**2))
        a *= (10**(-20/20))/max(rms, 1e-6); pk = np.abs(a).max(); lim = 10**(-6/20)
        if pk > lim: a *= lim/pk
        env = np.abs(a).max(1); on = int(np.argmax(env > 0.3*env.max())) if env.max() > 0 else 0
        cache[name] = (a, on)
    return cache[name]
def lowpass(a, fc): b, aa = butter(2, fc/(SR/2)); return lfilter(b, aa, a, axis=0)
def add(name, t, gain=1.0, dur=None, fade=0.15, pan=0.0, align=True, lp=None, start=0.0):
    USED[name] = 1; a, on = load(name); a = a[int(start*SR):].copy() if start else a.copy()
    if start: on = 0
    if dur: a = a[:int(dur*SR)+on]; f = min(int(fade*SR), len(a)); a[-f:] *= np.linspace(1, 0, f)[:, None]
    if lp: a = lowpass(a, lp)
    i = int(t*SR)-(on if align else 0)
    if i < 0: a = a[-i:]; i = 0
    n = min(len(a), N-i)
    if n <= 0: return
    L[i:i+n] += a[:n, 0]*gain*(1-max(0, pan)); R[i:i+n] += a[:n, 1]*gain*(1+min(0, pan))
def loop(name, t0, t1, gain, lp=None, fade=0.3):
    USED[name] = 1; a, _ = load(name); a = lowpass(a, lp) if lp else a; i0, i1 = int(t0*SR), min(N, int(t1*SR)); pos = i0
    if i1 <= i0: return
    seg = np.zeros((i1-i0, 2))
    while pos < i1: n = min(len(a), i1-pos); seg[pos-i0:pos-i0+n] += a[:n]; pos += n
    f = min(int(fade*SR), len(seg)//2); seg[:f] *= np.linspace(0, 1, f)[:, None]; seg[-f:] *= np.linspace(1, 0, f)[:, None]
    L[i0:i1] += seg[:, 0]*gain; R[i0:i1] += seg[:, 1]*gain

# ---------- Sound-Auswahl (Mixkit, Titel siehe audio/sfx/index_tsunami.txt) ----------
WAVES='mixkit_1196'      # Sea waves loop
BATHERS='mixkit_348'     # People bathing in the sea ambience
GULLS='mixkit_1188'      # Sea birds squeak
SEA='mixkit_1185'        # Sea waves with birds loop
SIREN='mixkit_1008'      # City alert siren loop
BIGWAVE='mixkit_1206'    # Sea coast breaking waves
STORMSEA='mixkit_1199'   # Stormy sea waves loop
WAVEHIT='mixkit_781'     # Cinematic impact waves
SPLASH='mixkit_1198'     # Sea water splash
SPLASH2='mixkit_1311'    # Water splash
JUMPIN='mixkit_1304'     # Jumping into water
CARTSPL='mixkit_2884'    # Funny cartoon splash
UNDERW='mixkit_1209'     # Underwater white noise
SINK='mixkit_1178'       # Sinking in the sea
BUBBLES='mixkit_1321'    # Deep water bubbles
BUBBLES2='mixkit_3017'   # air tank bubbles
WATERRUSH='mixkit_2454'  # River water flowing
DIG='mixkit_1917'; DIG2='mixkit_1916'
CRACK='mixkit_2943'      # Tree branch break (Brett bricht)
SCREAMS='mixkit_351'     # screaming people
RUN='mixkit_1236'        # Man running
STEPS='mixkit_1270'      # Footsteps on stones loop
WINDG='mixkit_1471'; WINDG2='mixkit_1474'
TRAILER='mixkit_2919'
FISH='mixkit_2457'       # Fish flapping
SQUEAK='mixkit_1010'     # Cartoon panic squeak
CROWDS='scream_crowd'; PANIC='crowd_panic'; PHONE='mixkit_2354'

# ---------- Strand-Atmo (bis die Welle kommt) ----------
loop(WAVES, 0, S[5], 0.3); loop(BATHERS, S[2]-0.1, Wt(2,'sirene')+0.3, 0.22); loop(GULLS, S[2]-0.2, S[3]+0.5, 0.25)
# ---------- Einstieg: Gefahr zuerst ----------
add('impact_big', 0.02, 0.8); add(WAVEHIT, 0.0, 0.7); add(BIGWAVE, 0.0, 0.6, dur=3.0, start=1.0); add('whoosh_fast', 0.05, 0.7)
add('whoosh_impact', Wt(1, 'wie'), 0.75)
# ---------- Szene 1/2 ----------
add('mixkit_2409', Wt(2, 'als'), 0.35, dur=2.5); add(WATERRUSH, S[2]+0.1, 0.35, dur=2.2, lp=1400); add(FISH, Wt(2,'zurückweicht')-0.2, 0.4)
tSir = Wt(2, 'sirene'); loop(SIREN, tSir-0.05, S[9]+0.4, 0.3); add('whoosh_fast2', tSir-0.05, 0.55)
add('gasp_male', Wt(2, 'heult')+0.3, 0.35)
add('riser', S[3], 0.45); add(WAVEHIT, Wt(3, 'riesige')-0.05, 0.6); loop(STORMSEA, Wt(3,'riesige'), S[5], 0.25, lp=1800)
loop(PANIC, tSir+0.6, S[5], 0.3); add(SCREAMS, Wt(3, 'welle'), 0.35, dur=2.5)
loop(RUN, S[4], S[5], 0.3); loop(STEPS, S[4], S[5], 0.25)
add('whoosh_air', Wt(4, 'küste'), 0.55, align=False); loop('heartbeat', S[4]+0.5, S[5], 0.2)
# ---------- Option 1 ----------
add('whoosh_impact', S[5], 0.75); loop(STORMSEA, S[5], S[8]-0.2, 0.25, lp=1800)
add('mixkit_2894', Wt(5, 'einhorn')+0.2, 0.35); add(PHONE, Wt(5, 'filmst')+0.05, 0.35)
add(WINDG, S[6]-0.05, 0.75); add(WINDG2, Wt(6, 'reißt'), 0.6); add('mixkit_395', Wt(6, 'handy'), 0.35, dur=1.4)
add('riser', S[7]-0.4, 0.5); add(BIGWAVE, S[7]+0.05, 0.7, dur=2.0, start=2.0); loop('heartbeat', S[7], S[8], 0.25)
tHit1 = S[8]-0.15; add('impact_big', tHit1, 0.85); add(SPLASH, tHit1, 0.85); add(WAVEHIT, tHit1, 0.6)
add(SQUEAK, Wt(8, 'einhorn')+0.2, 0.3); loop(SEA, tHit1+0.3, Wt(8,'unter')-0.1, 0.25)
tU = Wt(8, 'unter'); add(JUMPIN, tU-0.1, 0.55); loop(UNDERW, tU-0.05, S[9], 0.4, lp=1200); add(SINK, tU, 0.4, dur=1.6); add(BUBBLES, tU+0.2, 0.5)
# ---------- Option 2 ----------
add('whoosh_impact', S[9], 0.75); loop(STORMSEA, S[9], S[11]+0.3, 0.22, lp=1800)
tG = Wt(9, 'gräbst')
for k in range(5): add(DIG if k%2==0 else DIG2, tG+k*0.42, 0.45, dur=0.45)
add('mixkit_3141', Wt(10, 'holzbrett'), 0.45); add('mixkit_199', Wt(10, 'öffnung'), 0.22, dur=0.8)
add('riser', S[11]-0.3, 0.45); add(BIGWAVE, Wt(11, 'kommt')-0.4, 0.6, dur=1.8, start=2.0)
add(SPLASH2, Wt(11, 'kommt')+0.1, 0.8); add(CRACK, Wt(11, 'bricht'), 0.9); add('mixkit_3141', Wt(11, 'brett')+0.15, 0.45)
add(WATERRUSH, S[12]-0.1, 0.55, dur=2.4); add(BUBBLES2, Wt(12, 'voll'), 0.45, dur=1.6); add(CARTSPL, S[12]+0.05, 0.35)
# ---------- Option 3 ----------
add('whoosh_impact', S[13], 0.75); loop(PANIC, S[13], S[14]+0.5, 0.3); loop('heartbeat', S[13]+0.5, S[14], 0.2)
loop(RUN, Wt(13, 'drängelst'), Wt(13, 'hügel'), 0.35); loop(STEPS, Wt(13, 'treppe'), Wt(13, 'hügel'), 0.35)
add('gasp_female', Wt(13, 'menschenmenge'), 0.3); add('whoosh_fast', Wt(13, 'vorbei'), 0.45)
add('riser', S[14]-0.6, 0.45); add(BIGWAVE, S[14]-0.2, 0.85, dur=3.5); add(WAVEHIT, Wt(14, 'strand')-0.1, 0.7)
add(SPLASH, Wt(14, 'strand')+0.4, 0.8); add(SPLASH2, Wt(14, 'doch'), 0.5); add(SCREAMS, S[14]+0.2, 0.25, dur=2.0)
loop(WATERRUSH, S[14]+0.3, END, 0.28, lp=2000)
add(TRAILER, S[15], 0.45, align=False); loop(GULLS, S[15]+0.3, END, 0.22)

sfx = np.stack([L, R], 1); sfx *= 10**(-1/20); lim = 10**(-12/20); sfx = lim*np.tanh(sfx/lim)
def write(path, a):
    pcm = (np.clip(a, -1, 1)*32767).astype(np.int16)
    with wave.open(path, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
write('audio/sfx.wav', sfx)
# ---------- Musik: Undertale von Anfang an, Einsatz direkt nach "Achtung" ----------
tM = WD[0]['e']+0.05; mdur = END-tM
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '0', '-t', str(mdur), '-i', 'audio/music/undertale.mp3', '-ac', '2', '-ar', str(SR),
  '-af', f'loudnorm=I=-31:TP=-9,afade=t=in:d=0.4,afade=t=out:st={mdur-1.4}:d=1.4,adelay={int(tM*1000)}|{int(tM*1000)},apad=whole_dur={END}', 'audio/music.wav'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', VO, '-ac', '2', '-ar', str(SR), '-af', f'loudnorm=I=-16:TP=-3,apad=whole_dur={END}', 'audio/vo_st.wav'], check=True)
fc = ('[0:a][1:a]amix=inputs=2:normalize=0[bed];[2:a]asplit=2[sc][vo];'
      '[bed][sc]sidechaincompress=threshold=0.03:ratio=4:attack=8:release=250[duck];[vo][duck]amix=inputs=2:normalize=0[m];[m]alimiter=limit=0.89[o]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/sfx.wav', '-i', 'audio/music.wav', '-i', 'audio/vo_st.wav', '-filter_complex', fc, '-map', '[o]', 'audio/premix.wav'], check=True)
st = subprocess.run(['ffmpeg', '-i', 'audio/premix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
js = json.loads(st[st.rfind('{'):st.rfind('}')+1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/premix.wav', '-af', af+',aresample=48000', '-ar', '48000', 'audio/mix.wav'], check=True)
json.dump(sorted(USED), open('audio/sfx_used.json', 'w'))
print('mix ok', round(END, 2), 'Sounds:', len(USED))
