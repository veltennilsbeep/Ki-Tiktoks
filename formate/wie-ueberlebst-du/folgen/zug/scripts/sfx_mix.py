# Zug: echte Soundeffekte (Mixkit-Bibliothek in audio/sfx) an die Cue-Zeiten legen, Musik einsetzen,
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
END = 1899/30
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
Tk = Wt(9,'kracht')+0.05; tj = Wt(10,'springst')+0.25; tl = tj+0.8
T3c = Wt(17,'krachen'); Td = Wt(16,'löst')+0.1; Tstop = Wt(18,'Stehen')+0.15
# ---- Einstieg: Gefahr zuerst
add('impact_big', 0.02, 0.9); add('whoosh_air', 0.0, 0.6, align=False)
add('mixkit_3021', 0.05, 0.8, align=False, start=2.5, dur=2.6)          # Zug rast heran
add('mixkit_1654', 0.25, 0.75, align=False, dur=2.2)                     # Hupe in der Ferne
add('whoosh_fast', Wt(0,'rast'), 0.75); add('whoosh_impact', S[1], 0.8)
# ---- Fahrt innen (Rattern), draußen Wald
loop('mixkit_2680', S[1], S[10]+0.2, 0.28, lp=2200)
add('mixkit_911', Wt(2,'als')+0.15, 0.55)                                  # Durchsage-Gong
tA = Wt(2,'Achtung'); add('gasp_female', tA+0.35, 0.5); add('gasp_male', tA+0.6, 0.45)
loop('crowd_panic', tA+0.5, S[4], 0.18, lp=1500)
add('whoosh_fast2', Wt(2,'liegt'), 0.7); loop('heartbeat', S[3], S[4], 0.25)
add('whoosh_air', Wt(3,'der'), 0.5)
# ---- Option 1
add('whoosh_impact', S[4], 0.8); loop('run_indoor', Wt(4,'rennst'), S[5]+0.6, 0.35)
add('mixkit_1534', S[4]+1.6, 0.35); add('mixkit_1534', S[5]+0.05, 0.4)     # Übergangstüren
add('whoosh_fast2', Wt(5,'niemand'), 0.55)
add('riser', S[6], 0.45)
for k in range(5): add('mixkit_1117', Wt(7,'drückst')-0.6+k*0.18, 0.25, pan=0.3*(-1)**k)
add('mixkit_2585', Wt(7,'drückst')+0.15, 0.35)
loop('mixkit_1004', Wt(7,'drückst')+0.25, Tk, 0.22)
add('mixkit_1654', Wt(8,'hupt'), 0.95, align=False, dur=2.4)               # Zug hupt laut
add('mixkit_1632', S[8]+0.1, 0.5, align=False, start=6.0, dur=1.6)
loop('heartbeat', Wt(8,'bremst'), Tk, 0.3)
add('impact_big', Tk, 1.0); add('mixkit_1687', Tk, 0.9); add('mixkit_2958', Tk+0.05, 0.6, dur=1.0); add('mixkit_751', Tk+0.1, 0.6)
# ---- Option 2
add('whoosh_impact', S[10], 0.8); loop('run_indoor', S[10], Wt(10,'öffnest')+0.1, 0.35)
add('mixkit_200', Wt(10,'öffnest')+0.05, 0.55); add('mixkit_1637', Wt(10,'Tür')+0.1, 0.4)
add('body_hit', tj-0.25, 0.5); add('mixkit_736', tj-0.02, 0.6)           # Quetschen + Plopp
add('whoosh_air', tj, 0.6, align=False)
add('mixkit_1635', tj-0.6, 0.65, align=False, start=5.0, dur=9.0, fade=2.5)  # Zug draußen, fährt vorbei und weiter
add('mixkit_751', tl, 0.9); add('bodyfall', tl+0.05, 0.75); add('mixkit_2430', tl+0.25, 0.5)
add('gasp_male', Wt(11,'brichst')+0.25, 0.55)
loop('mixkit_1219', S[11]-0.4, S[14], 0.28)
add('bodyfall', Wt(12,'aufzustehen')+0.4, 0.4)
# ---- Option 3
add('whoosh_impact', S[14], 0.8)
loop('mixkit_2680', S[14], T3c, 0.26, lp=2200)
loop('run_indoor', Wt(14,'rennst'), S[15]+0.4, 0.35); add('mixkit_1534', Wt(14,'in')+0.6, 0.35)
add('whoosh_fast', Wt(14,'Waggon'), 0.55); add('riser', S[15]+0.3, 0.45)
tI = Wt(16,'ihn'); add('mixkit_2585', tI+0.03, 0.4); add('mixkit_2858', tI+0.08, 0.35)
loop('mixkit_991', tI+0.15, Td-0.1, 0.18)
add('mixkit_2302', Td, 0.9); add('mixkit_736', Td+0.05, 0.75); add('mixkit_2980', Td+0.02, 0.5)
add('impact_big', T3c, 1.0); add('mixkit_1687', T3c, 0.9); add('mixkit_2958', T3c+0.05, 0.7, dur=1.6); add('mixkit_751', T3c+0.12, 0.7)
add('mixkit_1629', S[18], 0.5, align=False, start=9.0, dur=3.6, fade=0.6)   # Bremsen
add('mixkit_2980', Tstop, 0.35)
loop('mixkit_1219', S[18], END, 0.26)
add('mixkit_1637', S[19]-0.15, 0.4); add('bodyfall', S[19]+0.95, 0.3)
add('whoosh_air', S[20], 0.4, align=False)

sfx = np.stack([L, R], 1)
# SFX-Bus: -5 dB und weich auf -12 dBFS begrenzen (tanh)
sfx *= 10**(-5/20); lim = 10**(-12/20); sfx = lim*np.tanh(sfx/lim)
def write(path, a):
    pcm = (np.clip(a, -1, 1)*32767).astype(np.int16)
    with wave.open(path, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
write('audio/sfx.wav', sfx)

# ---- Musik: Mystery Detective (ab gleichmäßigem Beat bei ~15 s), Einsatz bei "Wie überlebst du?"
M0 = float(sys.argv[3]) if len(sys.argv) > 3 else 15.0
mdur = END - S[1]
subprocess.run(['ffmpeg','-v','error','-y','-ss',str(M0),'-t',str(mdur),'-i','audio/music/mystery.mp3','-ac','2','-ar',str(SR),
  '-af',f'loudnorm=I=-33:TP=-9,afade=t=in:d=0.4,afade=t=out:st={mdur-1.4}:d=1.4,adelay={int(S[1]*1000)}|{int(S[1]*1000)},apad=whole_dur={END}','audio/music.wav'],check=True)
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
