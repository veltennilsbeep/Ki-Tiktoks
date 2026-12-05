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
END = TL['duration']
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
# ---- Einstieg: Vulkan bricht aus (Vorgriff)
add('mixkit_2782', 0.02, 0.95); add('impact_big', 0.03, 0.7); loop('mixkit_1155', 0.0, S[2], 0.3); loop('mixkit_2297', 0.0, S[2]+0.2, 0.3)
add('whoosh_fast', Wt(0,'bricht'), 0.65); add('whoosh_impact', S[1], 0.75)
# ---- Szene 1: Boden bebt, Berg explodiert, Aschewolke
loop('mixkit_17', S[2], Wt(2,'bebt'), 0.25); loop('mixkit_2427', S[2], Wt(3,'explodiert'), 0.22)
tB = Wt(2,'bebt'); add('mixkit_1686', tB-0.1, 0.75); loop('mixkit_2297', tB-0.1, S[5], 0.32); add('mixkit_398', tB+0.1, 0.35)
tE = Wt(3,'explodiert'); add('mixkit_1278', tE, 0.9); add('mixkit_1703', tE+0.15, 0.7); add('impact_big', tE, 0.6)
loop('mixkit_2410', S[4], S[5]+0.2, 0.3); add('mixkit_2408', S[4]-0.1, 0.5); loop('heartbeat', Wt(4,'rollt'), S[5], 0.22)
# ---- Option 1: Fahrrad
add('whoosh_impact', S[5], 0.8); add('mixkit_1607', Wt(5,'Fahrrad')-0.1, 0.35)
loop('mixkit_1605', Wt(5,'Fahrrad')+0.1, Wt(7,'knallst')+0.25, 0.35)
loop('mixkit_2407', S[6], S[8], 0.32); add('mixkit_2408', S[6]-0.1, 0.55); loop('mixkit_1177', S[7], S[8], 0.3)
tK = Wt(7,'knallst')+0.25
add('mixkit_2980', tK, 0.85); add('mixkit_389', tK+0.05, 0.6); add('bodyfall', tK+0.45, 0.6); add('mixkit_746', tK+0.1, 0.5)
# ---- Option 2: Auto
add('whoosh_impact', S[8], 0.8); loop('mixkit_2411', S[8], S[12], 0.26); loop('mixkit_1177', S[8], S[12], 0.2)
add('mixkit_1539', Wt(9,'springst'), 0.45); add('mixkit_1564', Wt(9,'Rücksitz')+0.35, 0.55)
add('mixkit_1566', S[10]-0.6, 0.45, dur=1.6); add('mixkit_1538', S[10]-0.1, 0.35, dur=1.5)
add('mixkit_1540', Wt(10,'verstopft'), 0.6); add('mixkit_1540', Wt(11,'Das')+0.2, 0.5)
# ---- Option 3: ins Haus
add('whoosh_impact', S[12], 0.8); loop('mixkit_2410', S[12], S[13], 0.25)
loop('run_indoor', S[12]+0.1, Wt(12,'schließt')-0.4, 0.35); add('door_slam', Wt(12,'schließt')+0.1, 0.7); add('mixkit_196', Wt(12,'Türen')+0.05, 0.45)
loop('mixkit_1172', Wt(12,'schließt')+0.15, S[13], 0.2)
loop('mixkit_2411', S[13], S[14], 0.3, lp=1500); loop('mixkit_3199', S[13], S[14], 0.2)
add('whoosh_air', S[14], 0.5, align=False); add('mixkit_195', S[14]+0.1, 0.45, dur=1.2)
loop('mixkit_2427', S[14], END, 0.2); loop('mixkit_17', S[15], END, 0.12)
add('mixkit_2918', Wt(15,'grau'), 0.45); add('whoosh_air', S[16], 0.35, align=False)

sfx = np.stack([L, R], 1)
# SFX-Bus: -5 dB und weich auf -12 dBFS begrenzen (tanh)
sfx *= 10**(-5/20); lim = 10**(-12/20); sfx = lim*np.tanh(sfx/lim)
def write(path, a):
    pcm = (np.clip(a, -1, 1)*32767).astype(np.int16)
    with wave.open(path, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
write('audio/sfx.wav', sfx)

# ---- Musik: Undertale (Fallen Down, comforting) ab Songanfang, Einsatz direkt nach "Achtung"
MST = TL['words'][0]['e'] + 0.05; mdur = END - MST
subprocess.run(['ffmpeg','-v','error','-y','-t',str(mdur),'-i','audio/music/undertale.mp3','-ac','2','-ar',str(SR),
  '-af',f'loudnorm=I=-31:TP=-9,afade=t=in:d=0.4,afade=t=out:st={mdur-1.4}:d=1.4,adelay={int(MST*1000)}|{int(MST*1000)},apad=whole_dur={END}','audio/music.wav'],check=True)
# Voice-over: vorab auf -16 LUFS (TP -3)
subprocess.run(['ffmpeg','-v','error','-y','-i',VO,'-ac','2','-ar',str(SR),'-af',f'loudnorm=I=-16:TP=-3,apad=whole_dur={END}','audio/vo_st.wav'],check=True)
# SFX + Musik gemeinsam unter der Stimme ducken, limitieren, auf -14 LUFS (2 Durchgänge)
fc = ('[0:a][1:a]amix=inputs=2:normalize=0[bed];[2:a]asplit=2[sc][vo];'
      '[bed][sc]sidechaincompress=threshold=0.03:ratio=4:attack=8:release=250[duck];[vo][duck]amix=inputs=2:normalize=0[m];[m]alimiter=limit=0.89[o]')
subprocess.run(['ffmpeg','-v','error','-y','-i','audio/sfx.wav','-i','audio/music.wav','-i','audio/vo_st.wav','-filter_complex',fc,'-map','[o]','audio/premix.wav'],check=True)
st = subprocess.run(['ffmpeg','-i','audio/premix.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
js = json.loads(st[st.rfind('{'):st.rfind('}')+1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(['ffmpeg','-v','error','-y','-i','audio/premix.wav','-af',af+',aresample=48000','-ar','48000','audio/mix.wav'],check=True)
print('mix ok', round(END,2))
