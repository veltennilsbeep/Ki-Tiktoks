# Misst den Musik-Anteil (Fallen Down) in einem fertigen Video: Musik per Referenz-Subtraktion (STFT, Gain pro Band/0,5 s) trennen,
# dann Lautheit (ebur128) von Musik und Rest vergleichen. Optional: neue Tonspur mit Musik X dB unter dem Rest schreiben.
import numpy as np, soundfile as sf, subprocess, sys, json, os
from scipy.signal import stft, istft, correlate
import os as _os
# Musik-Referenz: Standard „Fallen Down“ (Meine Schule); für andere Formate Umgebungsvariable MUSIK=<pfad zur Musikdatei> setzen
M=_os.environ.get('MUSIK','/home/claude/ki-tiktoks/formate/in-dieser-stadt/Musik/undertale-fallen down but more comforting.mp3')
def wav(src,dst,extra=[]): subprocess.run(['ffmpeg','-v','error','-y','-i',src,*extra,'-vn','-ac','2','-ar','48000','-c:a','pcm_f32le',dst],check=True)
def lufs(f):
    o=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float(o[o.rfind(' I:'):].split()[1])
def split(video, tag):
    wav(video,f'{tag}_mix.wav'); x,sr=sf.read(f'{tag}_mix.wav')
    wav(M,f'{tag}_mus.wav',['-t',str(len(x)/sr+2)]); m,_=sf.read(f'{tag}_mus.wav')
    a=x[:sr*15].mean(1); b=m[:sr*16].mean(1)
    c=correlate(a,b[:len(a)+sr],mode='full',method='fft'); lag=int(np.argmax(c[len(a)+sr-1-sr:len(a)+sr-1+sr])-sr)
    ref=np.concatenate([np.zeros((lag,2)),m])[:len(x)] if lag>=0 else m[-lag:][:len(x)]
    ref=np.pad(ref,((0,len(x)-len(ref)),(0,0))); out=np.zeros_like(x); N=2048
    for ch in range(2):
        f,t,X=stft(x[:,ch],sr,nperseg=N); _,_,Mm=stft(ref[:,ch],sr,nperseg=N); G=np.zeros_like(X); B=np.linspace(0,len(f),49).astype(int); T=12
        for i in range(0,X.shape[1],T):
            for k in range(48):
                s=slice(B[k],B[k+1]); xs=X[s,i:i+2*T]; ms=Mm[s,i:i+2*T]; den=(np.abs(ms)**2).sum()
                G[s,i:i+T]=(xs*np.conj(ms)).sum()/den if den>1e-9 else 0
        _,r=istft(X-G*Mm,sr,nperseg=N); out[:,ch]=r[:len(x)]
    sf.write(f'{tag}_rest.wav',out,sr,subtype='FLOAT'); sf.write(f'{tag}_musik.wav',x-out,sr,subtype='FLOAT')
    lm,lr=lufs(f'{tag}_musik.wav'),lufs(f'{tag}_rest.wav')
    return lm,lr
if __name__=='__main__':
    for v in sys.argv[1:]:
        tag=os.path.basename(v).replace('.mp4','')
        lm,lr=split(v,tag); print(f'{tag:50s} Musik {lm:6.1f} LUFS | Stimme+SFX {lr:6.1f} LUFS | Abstand {lr-lm:5.1f} dB')
