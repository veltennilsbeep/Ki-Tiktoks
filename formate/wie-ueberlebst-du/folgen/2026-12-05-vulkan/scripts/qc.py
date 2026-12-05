# QC: Schwarzbilder + Flackern (Helligkeitssprünge innerhalb einer Einstellung) eines Videos prüfen
# python3 scripts/qc.py <video.mp4> [out/shots.json]
import sys, json, subprocess, numpy as np
v = sys.argv[1]
w, h = 54, 96
raw = subprocess.run(['ffmpeg','-v','error','-i',v,'-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
fr = np.frombuffer(raw,np.uint8).reshape(-1,h,w).astype(np.float32); m = fr.mean((1,2))
cuts = set()
if len(sys.argv) > 2:
    s = json.loads(json.load(open(sys.argv[2]))); cuts = {round(t*30) for t,_ in s}
black = [round(i/30,2) for i,x in enumerate(m) if x < 8]
d = np.abs(np.diff(m)); flick = []
for i in range(1,len(d)-1):
    if any(abs(i+1-c) <= 1 for c in cuts): continue
    if d[i] > 12 and d[i+1] > 12 and np.sign(m[i+1]-m[i]) != np.sign(m[i+2]-m[i+1]): flick.append(round((i+1)/30,2))
print(f'{len(m)} Frames, Helligkeit min {m.min():.0f} / Ø {m.mean():.0f} / max {m.max():.0f}')
print('Schwarzbilder:', black[:20] or 'keine'); print('Flacker-Verdacht:', flick[:20] or 'keiner')
