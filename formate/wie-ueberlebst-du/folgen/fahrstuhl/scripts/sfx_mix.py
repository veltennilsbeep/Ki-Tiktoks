# Echte Soundeffekte (Mixkit/Pixabay-Bibliothek) an die Cue-Zeiten legen, unter dem Voice-over ducken, mastern.
# Aufruf: python3 scripts/sfx_mix.py plan/timeline.json audio/voiceover_cut.wav  -> audio/mix.wav
import json, sys, subprocess, numpy as np, wave
SR = 48000
TL = json.load(open(sys.argv[1])); VO = sys.argv[2]
LIB = '/mnt/user-data/uploads/Wie überlebst du Format/Sound effects/'
S = [s['s'] for s in TL['sentences']]; WD = TL['words']
def Wt(i, prefix, end=False):
    s = TL['sentences'][i]
    for w in WD:
        if w['s'] >= s['s']-1e-3 and w['e'] <= s['e']+1e-3 and w['w'].startswith(prefix): return w['e'] if end else w['s']
    raise KeyError((i, prefix))
END = TL['duration'] + 0.9
N = int(END*SR); L = np.zeros(N); R = np.zeros(N)
cache = {}
def load(name):
    if name not in cache:
        raw = subprocess.run(['ffmpeg','-v','error','-i',LIB+name+'.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
        a = np.frombuffer(raw, np.float32).reshape(-1,2).astype(np.float64)
        # Transient finden (erste Stelle > 30 % des Maximums), damit der Schlag genau auf dem Cue liegt
        env = np.abs(a).max(1); on = int(np.argmax(env > 0.3*env.max())) if env.max() > 0 else 0
        cache[name] = (a, on)
    return cache[name]
from scipy.signal import butter, lfilter
def lowpass(a, fc):
    b, aa = butter(2, fc/(SR/2)); return lfilter(b, aa, a, axis=0)
def add(name, t, gain=1.0, dur=None, fade=0.15, pan=0.0, align=True, lp=None):
    a, on = load(name); a = a.copy()
    if dur: a = a[:int(dur*SR)+on]; f = int(fade*SR); a[-f:] *= np.linspace(1,0,f)[:,None]
    if lp: a = lowpass(a, lp)
    i = int(t*SR) - (on if align else 0)
    if i < 0: a = a[-i:]; i = 0
    n = min(len(a), N-i)
    if n <= 0: return
    L[i:i+n] += a[:n,0]*gain*(1-max(0,pan)); R[i:i+n] += a[:n,1]*gain*(1+min(0,pan))
def loop(name, t0, t1, gain, lp=None):
    a, _ = load(name); a = lowpass(a, lp) if lp else a; i0, i1 = int(t0*SR), int(t1*SR); pos = i0
    while pos < i1:
        n = min(len(a), i1-pos); L[pos:pos+n] += a[:n,0]*gain; R[pos:pos+n] += a[:n,1]*gain; pos += n
    f = int(0.4*SR);
    for ch in (L, R): ch[i0:i0+f] *= np.linspace(0,1,f); ch[max(i0,i1-f):i1] *= np.linspace(1,0,min(f,i1-i0))

# ---- Grundierung: Raumton durchgehend, Herzschlag in den Spannungsphasen
loop('room_tone', 0, END, 0.22, lp=1800)
for a, b in ((Wt(3,'ruckelt'), S[5]), (S[5], Wt(8,'stoppt')), (S[9], Wt(11,'stoppt')), (S[12], Wt(14,'bleibt'))):
    loop('heartbeat', a, b, 0.32)
# ---- Einstieg
add('impact_big', 0.02, 1.0); add('whoosh_air', 0.0, 0.8, align=False); add('whoosh_fast', Wt(0,'stürzt'), 0.9)
add('whoosh_impact', S[1], 0.85)
# ---- Ruckeln, Flackern, Beschleunigen
tR = Wt(3,'ruckelt'); add('door_slam', tR, 0.9); add('impact_big', tR, 0.55); add('gasp_male', tR+0.25, 0.7)
add('whoosh_fast2', Wt(4,'der'), 0.8); add('riser', Wt(4,'Stockwerke'), 0.7)
# ---- Option 1
add('whoosh_impact', S[5], 0.9)
t = Wt(5,'hämmerst'); k = 0
while t < Wt(5,'Knöpfe', True)+0.2:
    add('gun_click', t, 0.45, pan=0.2*((-1)**k)); t += 1/3.2; k += 1
add('whoosh_fast', Wt(7,'Im'), 0.8)
add('drawer', Wt(7,'greifen'), 1.0, dur=1.2); add('drawer', Wt(7,'greifen')+0.35, 0.8, dur=1.0)
tS = Wt(8,'stoppt'); add('impact_big', tS, 1.0); add('door_slam2', tS, 0.9); add('bodyfall_heavy', Wt(8,'und')+0.25, 1.0)
# ---- Option 2
add('whoosh_impact', S[9], 0.9); add('whoosh_air', Wt(9,'Aufprall')-0.05, 0.7, align=False)
tS2 = Wt(11,'stoppt'); add('impact_big', tS2, 1.0); add('door_slam', tS2, 0.9); add('bodyfall_heavy', Wt(11,'stürzt')+0.3, 1.0); add('body_hit', Wt(11,'stürzt')+0.35, 0.7)
# ---- Option 3
add('whoosh_impact', S[12], 0.9); tN = Wt(12,'Notrufknopf'); add('gun_click', tN, 0.6); add('register_ding', tN+0.05, 0.75)
add('bodyfall', Wt(13,'Hocke'), 0.5)
tR2 = Wt(14,'ruckelt'); add('door_slam2', tR2, 0.85); add('impact_big', tR2, 0.6); add('gun_click', Wt(14,'bleibt'), 0.4)
loop('people_indoor', S[16]-0.2, S[17]+0.4, 0.55, lp=900)                                   # gedämpfte Stimmen vor der Tür
add('steps_boots', S[16], 0.45, lp=1200); add('drawer', Wt(16,'Rettungskräfte'), 0.9, dur=1.3)   # Tür wird aufgezogen
add('whoosh_fast', S[17], 0.8); add('whoosh_air', S[18], 0.5)

sfx = np.stack([L, R], 1)
def write(path, a):
    pcm = (np.clip(a, -1, 1)*32767).astype(np.int16)
    with wave.open(path, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
write('audio/sfx.wav', sfx*0.7)
# Voice-over (mono -> stereo) auf Gesamtlänge
subprocess.run(['ffmpeg','-v','error','-y','-i',VO,'-ac','2','-ar',str(SR),'-af',f'apad=whole_dur={END}','audio/vo_st.wav'],check=True)
# Ducking + Mix + Lautheit (2 Durchgänge)
fc = '[1:a]asplit=2[sc][vo];[0:a][sc]sidechaincompress=threshold=0.04:ratio=3:attack=10:release=220[duck];[vo][duck]amix=inputs=2:normalize=0:weights=1 1[m]'
subprocess.run(['ffmpeg','-v','error','-y','-i','audio/sfx.wav','-i','audio/vo_st.wav','-filter_complex',fc,'-map','[m]','audio/premix.wav'],check=True)
st = subprocess.run(['ffmpeg','-i','audio/premix.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
js = json.loads(st[st.rfind('{'):st.rfind('}')+1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(['ffmpeg','-v','error','-y','-i','audio/premix.wav','-af',af+',aresample=48000','-ar','48000','audio/mix.wav'],check=True)
print('mix ok', END)
