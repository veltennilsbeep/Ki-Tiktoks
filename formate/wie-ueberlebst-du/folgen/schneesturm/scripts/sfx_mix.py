# Tornado: echte Soundeffekte (Mixkit-Bibliothek in audio/sfx) an die Cue-Zeiten legen, Musik einsetzen,
# alles unter dem Voice-over ducken und mastern.
# Aufruf: python3 scripts/sfx_mix.py plan/timeline.json audio/voiceover_cut.wav  -> audio/mix.wav
import json, sys, subprocess, numpy as np, wave
from scipy.signal import butter, lfilter
SR = 48000
TL = json.load(open(sys.argv[1])); VO = sys.argv[2]
LIB = 'audio/sfx/'
S = [s['s'] for s in TL['sentences']]; WD = TL['words']
def Wt(i, prefix, end=False):
    s = TL['sentences'][i]
    for w in WD:
        if w['s'] >= s['s']-1e-3 and w['e'] <= s['e']+1e-3 and w['w'].startswith(prefix): return w['e'] if end else w['s']
    raise KeyError((i, prefix))
END = TL['duration'] + 0.45
N = int(END*SR); L = np.zeros(N); R = np.zeros(N)
cache = {}
def load(name):
    """Sample laden und angleichen: lautestes 300-ms-Fenster auf -20 dBFS RMS, Spitzen max. -6 dBFS."""
    if name not in cache:
        raw = subprocess.run(['ffmpeg','-v','error','-i',LIB+name+'.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
        a = np.frombuffer(raw, np.float32).reshape(-1,2).astype(np.float64)
        m = a.mean(1); w = int(0.3*SR)
        if len(m) > w:
            c = np.convolve(m**2, np.ones(w)/w, 'valid'); rms = np.sqrt(c.max())
        else: rms = np.sqrt(np.mean(m**2))
        a *= (10**(-20/20))/max(rms,1e-6)
        pk = np.abs(a).max(); lim = 10**(-6/20)
        if pk > lim: a *= lim/pk
        env = np.abs(a).max(1); on = int(np.argmax(env > 0.3*env.max())) if env.max() > 0 else 0
        cache[name] = (a, on)
    return cache[name]
def lowpass(a, fc):
    b, aa = butter(2, fc/(SR/2)); return lfilter(b, aa, a, axis=0)
def add(name, t, gain=1.0, dur=None, fade=0.15, pan=0.0, align=True, lp=None, start=0.0):
    a, on = load(name); a = a[int(start*SR):].copy() if start else a.copy()
    if start: on = 0
    if dur: a = a[:int(dur*SR)+on]; f = min(int(fade*SR), len(a)); a[-f:] *= np.linspace(1,0,f)[:,None]
    if lp: a = lowpass(a, lp)
    i = int(t*SR) - (on if align else 0)
    if i < 0: a = a[-i:]; i = 0
    n = min(len(a), N-i)
    if n <= 0: return
    L[i:i+n] += a[:n,0]*gain*(1-max(0,pan)); R[i:i+n] += a[:n,1]*gain*(1+min(0,pan))
def loop(name, t0, t1, gain, lp=None, fade=0.3):
    a, _ = load(name); a = lowpass(a, lp) if lp else a; i0, i1 = int(t0*SR), min(N,int(t1*SR)); pos = i0
    seg = np.zeros((i1-i0,2))
    while pos < i1:
        n = min(len(a), i1-pos); seg[pos-i0:pos-i0+n] += a[:n]; pos += n
    f = min(int(fade*SR), len(seg)//2)
    seg[:f] *= np.linspace(0,1,f)[:,None]; seg[-f:] *= np.linspace(1,0,f)[:,None]
    L[i0:i1] += seg[:,0]*gain; R[i0:i1] += seg[:,1]*gain

# Kategorien (relative Gains): Knall/Impact 0.8-1.0, Whoosh 0.6-0.8, Klicks 0.3, Riser/Glocke 0.5-0.6, Loops 0.2-0.3
E = [s['e'] for s in TL['sentences']]
K = dict(back=Wt(4,'schaust'), back1=Wt(4,'niemand'), sturm=Wt(6,'Sturm'), riesig=Wt(7,'riesige'), baer=Wt(8,'Bär'), drueck=Wt(11,'drückst'),
         einE=Wt(15,'ein',True), rufW=Wt(17,'Rufzeichen'), wir=Wt(21,'Wir'), licht=Wt(21,'Licht',True))
DIN = S[12]
# ---- Einstieg: Schneesturm
loop('mixkit_1153', 0.0, S[2]+0.4, 0.42)
add('whoosh_impact', 0.02, 0.75); add('mixkit_1471', 0.9, 0.5, align=False); add('whoosh_impact', S[1], 0.7)
# ---- Szene 1/2: ruhige Wanderung, dann zieht der Sturm auf
loop('mixkit_1175', S[2], S[3]+0.5, 0.14); loop('mixkit_539', S[2], K['back']+0.3, 0.3)
loop('mixkit_1153', S[3], DIN, 0.36, fade=1.6); add('whoosh_air', S[3], 0.5, align=False); add('mixkit_1267', S[3]+0.6, 0.35)
# ---- Szene 3: allein
add('mixkit_1471', K['back'], 0.55, align=False); loop('heartbeat', K['back1'], S[6]+0.5, 0.22)
add('mixkit_1267', S[5], 0.45)
# ---- Szene 4: Spuren
loop('mixkit_539', S[6], S[7]+0.2, 0.28); add('mixkit_1471', K['sturm'], 0.6, align=False)
add('riser', K['riesig']-0.4, 0.45); loop('heartbeat', S[7], S[9], 0.26)
# ---- Szene 5: Bär
add('mixkit_3092', S[8]+0.1, 0.45, lp=2500); add('mixkit_95', K['baer']+0.05, 0.75, lp=2200); add('gasp_male', K['baer']+0.45, 0.45)
# ---- Szene 6: Flucht zur Hütte, freiräumen, Tür auf
loop('mixkit_1274', S[9], S[10]+0.6, 0.42); add('mixkit_378', S[10]+0.4, 0.35, dur=1.2)
for i in range(7):
    t0 = S[11]+i*0.5+0.12
    if t0 < K['drueck']-0.2: add('mixkit_535', t0, 0.3, dur=0.28, fade=0.08, pan=(0.3 if i%2 else -0.3))
add('mixkit_195', K['drueck']-0.1, 0.65); add('whoosh_air', K['drueck']+0.2, 0.4, align=False)
# ---- Szene 7: innen – Raumton, Tür fällt zu, Schaukelstuhl knarrt
loop('mixkit_1172', DIN-0.2, END, 0.22, fade=0.8); add('mixkit_190', DIN+0.8, 0.35, dur=1.0)
t = S[13]-0.3
while t < S[19]:
    add('mixkit_179' if int(t*10)%2 else 'mixkit_177', t, 0.22, align=False); t += 1.31
# ---- Szene 8: Funkgerät
add('mixkit_177', S[14]+0.5, 0.25, align=False); add('mixkit_179', S[14]+1.2, 0.22, align=False)
add('mixkit_2544', K['einE']-0.1, 0.45)
loop('mixkit_1446', K['einE'], S[18]+0.2, 0.3); add('mixkit_2559', S[16], 0.35)
for i in range(3): add('mixkit_2544', K['rufW']+i*0.45, 0.42)
add('mixkit_2561', S[18], 0.35)
# ---- Szene 9: etwas vor der Tür
loop('heartbeat', S[19], S[21]+0.4, 0.3)
add('mixkit_3157', S[19]+0.3, 0.7); add('mixkit_3157', S[19]+1.15, 0.6, pan=0.2); add('mixkit_3092', S[19]+0.6, 0.4, lp=1800)
add('mixkit_197', S[20], 0.85); add('door_slam', S[20]+0.35, 0.45, lp=2500)
t = S[19]
while t < S[21]:
    add('mixkit_177', t, 0.25, align=False); t += 0.98
# ---- Szene 10: Funkspruch, Lampen, Tür geht auf
add('mixkit_2561', K['wir']-0.25, 0.35); loop('mixkit_1446', K['wir']-0.1, K['licht']+0.2, 0.18)
add('mixkit_535', S[22]+0.3, 0.3, dur=1.4); add('whoosh_air', S[22], 0.35, align=False)
add('mixkit_195', S[23]+0.1, 0.65); add('mixkit_1471', S[23]+0.3, 0.5, align=False)
loop('mixkit_1175', S[22], END, 0.22)
add('mixkit_179', S[25]+0.2, 0.18, align=False)

sfx = np.stack([L, R], 1)
# SFX-Bus: -5 dB und weich auf -12 dBFS begrenzen (tanh)
sfx *= 10**(-3/20); lim = 10**(-12/20); sfx = lim*np.tanh(sfx/lim)
def write(path, a):
    pcm = (np.clip(a, -1, 1)*32767).astype(np.int16)
    with wave.open(path, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
write('audio/sfx.wav', sfx)

# ---- Musik: Mystery Detective (ab gleichmäßigem Beat bei ~15 s), Einsatz bei "Wie überlebst du?"
MST = WD[0]['e'] + 0.05; mdur = END - MST
subprocess.run(['ffmpeg','-v','error','-y','-t',str(mdur),'-i','audio/music/undertale-fallen down but more comforting.mp3','-ac','2','-ar',str(SR),
  '-af',f'loudnorm=I=-31:TP=-9,afade=t=in:d=0.4,afade=t=out:st={mdur-1.4}:d=1.4,adelay={int(MST*1000)}|{int(MST*1000)},apad=whole_dur={END}','audio/music.wav'],check=True)
# Voice-over: vorab auf -16 LUFS (TP -3)
subprocess.run(['ffmpeg','-v','error','-y','-i',VO,'-ac','2','-ar',str(SR),'-af',f'loudnorm=I=-16:TP=-3,apad=whole_dur={END}','audio/vo_st.wav'],check=True)
# Funkfilter (Bandpass + leichte Sättigung) nur auf dem Funkspruch – Wortlaut und Tempo bleiben unverändert
a0, a1 = K['wir']-0.03, K['licht']+0.12
raw = subprocess.run(['ffmpeg','-v','error','-i','audio/vo_st.wav','-f','f32le','-'],capture_output=True).stdout; v = np.frombuffer(raw,np.float32).reshape(-1,2).astype(np.float64).copy()
i0, i1 = int(a0*SR), int(a1*SR); seg = v[i0:i1].copy()
bb, ab = butter(4, [450/(SR/2), 2800/(SR/2)], btype='band'); r = lfilter(bb, ab, seg, axis=0); r = np.tanh(r*3.2)/3.2*1.9
f = int(0.012*SR); w = np.ones(len(seg)); w[:f] = np.linspace(0,1,f); w[-f:] = np.linspace(1,0,f)
v[i0:i1] = seg*(1-w[:,None]) + r*w[:,None]
write('audio/vo_st.wav', v)
# SFX + Musik gemeinsam unter der Stimme ducken, limitieren, auf -14 LUFS (2 Durchgänge)
fc = ('[0:a][1:a]amix=inputs=2:normalize=0[bed];[2:a]asplit=2[sc][vo];'
      '[bed][sc]sidechaincompress=threshold=0.03:ratio=4:attack=8:release=250[duck];[vo][duck]amix=inputs=2:normalize=0[m];[m]alimiter=limit=0.89[o]')
subprocess.run(['ffmpeg','-v','error','-y','-i','audio/sfx.wav','-i','audio/music.wav','-i','audio/vo_st.wav','-filter_complex',fc,'-map','[o]','audio/premix.wav'],check=True)
st = subprocess.run(['ffmpeg','-i','audio/premix.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
js = json.loads(st[st.rfind('{'):st.rfind('}')+1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(['ffmpeg','-v','error','-y','-i','audio/premix.wav','-af',af+',aresample=48000','-ar','48000','audio/mix.wav'],check=True)
print('mix ok', round(END,2))
