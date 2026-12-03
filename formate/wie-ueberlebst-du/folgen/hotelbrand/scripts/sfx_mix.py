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
END = float(sys.argv[3]) if len(sys.argv) > 3 else TL['duration']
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
# ---- Prolog: Feuer zuerst, Kamera schießt ins Zimmer
add('impact_big', 0.02, 0.9); add('mixkit_1343', 0.0, 0.6); loop('mixkit_1331', 0.0, S[1]+0.2, 0.3)
add('whoosh_fast', 0.45, 0.7); add('whoosh_impact', S[1], 0.8)
loop('mixkit_1330', S[1], S[3], 0.12, lp=900)            # gedämpftes Knistern hinter der Tür
loop('room_tone', S[1], S[4], 0.2)
for k in range(9): add('mixkit_988', Wt(2,'wachst')+0.05+k*0.55, 0.32, dur=0.3)   # Rauchmelder piept
add('gasp_male', Wt(2,'wachst')+0.1, 0.5)
add('whoosh_fast2', Wt(3,'Flur')-0.2, 0.7); loop('mixkit_1331', Wt(3,'Flur')-0.15, Wt(3,'und'), 0.3)
add('whoosh_air', Wt(3,'und')-0.05, 0.6, align=False); add('riser', Wt(3,'zwölften')-0.5, 0.45)
loop('mixkit_1645', Wt(3,'und'), S[4], 0.12, lp=2500)    # ferne Sirene draußen
# ---- Option 1: Flur
add('whoosh_impact', S[4], 0.8); add('mixkit_189', Wt(4,'öffnest')+0.05, 0.4, dur=1.0)
loop('mixkit_1331', Wt(4,'öffnest')+0.2, S[9], 0.3); loop('mixkit_1335', S[5], S[9], 0.22)
add('mixkit_1328', S[5]+0.05, 0.6); add('heartbeat', S[5], 0.25, dur=2.0)
loop('run_indoor', S[6]+0.1, Wt(6,'doch'), 0.4)
add('mixkit_112', Wt(6,'doch')-0.05, 0.4, dur=1.0); add('mixkit_1523', Wt(6,'doch')+0.05, 0.4)
add('mixkit_1343', Wt(6,'doch')+0.22, 0.9); add('impact_big', Wt(6,'doch')+0.25, 0.7); add('gasp_male', Wt(6,'auch')+0.15, 0.5)
add('whoosh_fast', S[7]+0.1, 0.55); add('mixkit_1327', S[8], 0.6); add('mixkit_1333', S[8]+0.3, 0.5); loop('heartbeat', S[7], S[9], 0.28)
add('mixkit_379', S[8]+0.4, 0.4, dur=1.3)
# ---- Option 2: Fallrohr
add('whoosh_impact', S[9], 0.8); loop('mixkit_1645', S[9], S[13], 0.15, lp=3000); loop('room_tone', S[9], S[13], 0.12)
add('mixkit_3158', Wt(9,'am')+0.1, 0.35); add('mixkit_2232', Wt(9,'Wasserrohr'), 0.3, dur=1.5)
tSch = S[11]
for k in range(6): add('mixkit_820', tSch+0.6+k*0.28, 0.3, dur=0.25)          # Schrauben drehen sich
add('mixkit_835', S[12]+0.25, 0.35); add('mixkit_835', S[12]+0.4, 0.3, pan=0.3)
add('heartbeat', tSch, 0.3, dur=2.3)
tK = Wt(12,'kracht'); add('mixkit_2980', tK, 0.9); add('impact_big', tK, 0.8); add('mixkit_2958', tK+0.05, 0.5, dur=1.2)
add('gasp_male', tK+0.2, 0.5); add('mixkit_395', Wt(12,'stürzt')-0.1, 0.5); add('whoosh_air', Wt(12,'stürzt'), 0.5, align=False)
# ---- Option 3: Bad, Türspalt, Anruf, Warten, Feuerwehr
add('whoosh_impact', S[13], 0.8); loop('mixkit_1819', S[13]+0.2, Wt(13,'und'), 0.35); add('mixkit_1879', Wt(13,'nass'), 0.35)
loop('mixkit_1331', Wt(13,'damit'), S[14], 0.32); add('mixkit_1345', Wt(13,'Feuer'), 0.5)
loop('mixkit_1354', S[14]+0.15, Wt(14,'und'), 0.22); add('mixkit_1393', S[14], 0.25, dur=0.6)
loop('mixkit_1330', Wt(14,'und'), S[15], 0.14, lp=700); loop('mixkit_1645', Wt(14,'und'), Wt(15,'kommt'), 0.12, lp=1500)
loop('mixkit_1063', S[15], Wt(15,'kommt'), 0.3); add('whoosh_fast2', S[15], 0.5)
add('door_slam', Wt(15,'kommt')+0.12, 0.9); add('impact_big', Wt(15,'kommt')+0.12, 0.5)
loop('steps_boots', Wt(15,'kommt')+0.35, Wt(15,'und')+0.3, 0.35); loop('mixkit_2232', Wt(15,'die'), Wt(15,'und'), 0.18)
loop('mixkit_543', Wt(15,'und'), END, 0.22); loop('room_tone', Wt(15,'und'), END, 0.2); loop('mixkit_1645', Wt(15,'und'), END, 0.1, lp=2000)
add('whoosh_air', S[16], 0.45, align=False)

sfx = np.stack([L, R], 1)
# SFX-Bus: -5 dB und weich auf -12 dBFS begrenzen (tanh)
sfx *= 10**(-5/20); lim = 10**(-12/20); sfx = lim*np.tanh(sfx/lim)
def write(path, a):
    pcm = (np.clip(a, -1, 1)*32767).astype(np.int16)
    with wave.open(path, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
write('audio/sfx.wav', sfx)

# ---- Musik: Undertale-Track von Anfang an, Einsatz direkt nach "Achtung" (Wortende + 0,05 s), -31 LUFS
M_START = WD[0]['e'] + 0.05; mdur = END - M_START
subprocess.run(['ffmpeg','-v','error','-y','-t',str(mdur),'-i','audio/music/undertale.mp3','-ac','2','-ar',str(SR),
  '-af',f'loudnorm=I=-31:TP=-9,afade=t=in:d=0.4,afade=t=out:st={mdur-1.4}:d=1.4,adelay={int(M_START*1000)}|{int(M_START*1000)},apad=whole_dur={END}','audio/music.wav'],check=True)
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
