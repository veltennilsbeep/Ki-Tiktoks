# Selbst synthetisierte SFX (keine ElevenLabs-SFX): Schlitten-Glöckchen, Rollgitter, Strom-aus-Wumms
import numpy as np, subprocess, sys, os
SR=48000; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../audio/sfx')
rng=np.random.default_rng(3)
def save(name,x):
    x=x/np.max(np.abs(x))*0.8; p=f'{OUT}/{name}.wav'
    import wave; w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes()); w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-b:a','192k',p[:-4]+'.mp3'],check=True); os.remove(p)
def bellhit(dur=0.5,f0=None):
    t=np.arange(int(SR*dur))/SR; f0=f0 or rng.uniform(2600,3400); y=np.zeros_like(t)
    for k,(m,a,d) in enumerate([(1,1,9),(2.76,.5,14),(5.4,.3,20),(8.9,.15,28)]):
        y+=a*np.sin(2*np.pi*f0*m*t+rng.uniform(0,6))*np.exp(-d*t)
    n=rng.normal(0,1,len(t))*np.exp(-60*t)*0.3; return y+n
def jingle(total=4.0, rate=3.2):
    y=np.zeros(int(SR*total))
    t=0.0
    while t<total-0.6:
        for j in range(rng.integers(3,6)):  # cluster of little bells per step
            s=int((t+rng.uniform(0,0.06))*SR); h=bellhit(0.55); e=min(len(y),s+len(h)); y[s:e]+=h[:e-s]*rng.uniform(0.4,1)
        t+=1/rate*rng.uniform(0.85,1.15)
    return y
save('sfx_gloeckchen', jingle(4.0))
# Rollgitter: rattle of slats (clicks ~25/s through bandpass) + motor hum, 3 s
def rollgitter(total=3.2):
    n=int(SR*total); t=np.arange(n)/SR; y=np.zeros(n)
    for c in np.arange(0.05,total-0.25,1/24):
        s=int((c+rng.uniform(-0.004,0.004))*SR); L=int(0.03*SR); k=np.arange(L)/SR
        h=rng.normal(0,1,L)*np.exp(-120*k)+0.6*np.sin(2*np.pi*rng.uniform(700,1400)*k)*np.exp(-90*k)
        y[s:s+L]+=h*rng.uniform(0.5,1)
    y+=0.25*np.sin(2*np.pi*95*t)*(1+0.3*np.sin(2*np.pi*7*t))
    env=np.minimum(1,t/0.15)*np.minimum(1,(total-t)/0.1); y*=env
    s=int((total-0.25)*SR); k=np.arange(int(0.25*SR))/SR; y[s:s+len(k)]+=2.2*(rng.normal(0,1,len(k))*0.5+np.sin(2*np.pi*120*k))*np.exp(-25*k)  # clunk at the bottom
    return y
save('sfx_rollgitter', rollgitter())
# Strom aus: low thump + falling hum
n=int(SR*1.6); t=np.arange(n)/SR
y=1.5*np.sin(2*np.pi*(55-20*t)*t)*np.exp(-5*t)+0.5*np.sin(2*np.pi*(100*np.exp(-2*t))*t)*np.exp(-1.5*t)+0.4*rng.normal(0,1,n)*np.exp(-30*t)
save('sfx_stromaus', y)
