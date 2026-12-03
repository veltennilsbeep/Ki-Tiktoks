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
# ---- Einstieg: Gefahr zuerst
add('impact_big', 0.02, 0.9); add('mixkit_1280', 0.05, 0.6)
loop('mixkit_2410', 0.0, S[2]+0.3, 0.32)
add('whoosh_fast', Wt(0,'kommt'), 0.7); add('whoosh_impact', S[1], 0.8)
# ---- Szene 1: Himmel wird dunkel, Tornado, Handy
loop('mixkit_2413', S[2], S[5]+0.2, 0.3)
add('mixkit_1298', Wt(2,'dunkel'), 0.55); add('mixkit_2408', S[3]-0.2, 0.55); loop('mixkit_2410', S[3], S[5], 0.22)
add('mixkit_1007', S[4]+0.05, 0.3, dur=1.8); add('mixkit_2354', S[4]+0.02, 0.35)
loop('heartbeat', Wt(4,'aber'), S[5], 0.25)
# ---- Option 1: Fahrrad
add('whoosh_impact', S[5], 0.8); add('mixkit_1607', Wt(5,'Fahrrad')+0.15, 0.4)
loop('mixkit_1605', Wt(5,'und'), Wt(7,'hebt'), 0.35)
loop('mixkit_2407', S[6], S[9], 0.32); loop('mixkit_2410', S[6], S[9], 0.3)
add('mixkit_2613', S[6]+0.4, 0.55); add('mixkit_2613', S[6]+1.1, 0.45, pan=0.4)
add('mixkit_1493', Wt(7,'hebt'), 0.7); add('gasp_male', Wt(7,'hebt')+0.25, 0.45)
add('mixkit_1614', Wt(7,'Luft'), 0.45); add('mixkit_1614', S[8]+0.6, 0.4)
add('mixkit_395', S[8]+0.1, 0.45)
# ---- Option 2: Auto der Nachbarn
add('whoosh_impact', S[9], 0.8); loop('mixkit_2411', S[9], S[13], 0.28)
loop('run_indoor', S[10], S[10]+0.75, 0.35)
tM = Wt(10,'mitzunehmen'); add('mixkit_1539', tM, 0.45); add('mixkit_3129', tM+0.8, 0.5)
add('mixkit_1559', S[11]-0.25, 0.45); add('mixkit_1538', Wt(11,'fährt')+0.2, 0.45)
add('mixkit_2943', Wt(11,'doch')+0.25, 0.75); add('whoosh_fast2', Wt(11,'Baum'), 0.6); add('mixkit_2958', Wt(11,'geschleudert'), 0.5, dur=1.2)
tK = Wt(12,'kracht')
add('impact_big', tK, 1.0); add('mixkit_1687', tK, 0.85); add('mixkit_2980', tK+0.02, 0.6); add('mixkit_746', tK+0.15, 0.55); add('mixkit_751', tK+0.1, 0.6)
# ---- Option 3: Keller
add('whoosh_impact', S[13], 0.8); loop('mixkit_2413', S[13], S[14], 0.3)
loop('run_indoor', S[13]+0.1, Wt(13,'versteckst'), 0.35); add('mixkit_199', Wt(13,'Keller')-0.6, 0.35, dur=1.0)
add('mixkit_201', Wt(13,'versteckst')+0.2, 0.7)
loop('mixkit_2297', S[14]-0.2, S[15], 0.35); loop('mixkit_2410', S[14], S[15], 0.2, lp=600)
add('mixkit_388', Wt(14,'poltert'), 0.7); add('mixkit_3141', Wt(14,'poltert')+0.4, 0.55); add('mixkit_2958', Wt(14,'kracht'), 0.7, dur=1.4, lp=1800)
add('mixkit_404', Wt(14,'kracht')+0.3, 0.5); add('mixkit_1280', S[14]+0.1, 0.45)
loop('mixkit_1060', S[15], Wt(15,'still')+0.4, 0.25); loop('mixkit_3199', S[15], S[16], 0.2)
add('mixkit_195', Wt(15,'still')+0.25, 0.4, dur=1.2)
loop('mixkit_17', S[16]+0.4, END, 0.22); loop('mixkit_2427', S[16], END, 0.22)
add('whoosh_air', Wt(16,'und'), 0.55, align=False); add('mixkit_2918', Wt(16,'weg'), 0.6)
add('whoosh_air', S[18], 0.4, align=False); add('mixkit_2354', S[18]+0.1, 0.3)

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
