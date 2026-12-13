import json, subprocess, numpy as np, sys
SR=48000
P=json.load(open('audio/music/plan.json')); vo=np.fromfile('/tmp/vo.f32',np.float32).reshape(-1,2)
def lufs(x):
    x.astype(np.float32).tofile('/tmp/_m.f32'); r=subprocess.run(['ffmpeg','-v','info','-f','f32le','-ar',str(SR),'-ac','2','-i','/tmp/_m.f32','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float([l for l in r.splitlines() if l.strip().startswith('I:')][-1].split()[1])
for m in P:
    mu=np.fromfile('/tmp/mus_'+m['file']+'.f32',np.float32).reshape(-1,2); a=int(m['t0']*SR); v=vo[a:a+len(mu)]
    print(m['file'], 'Stimme', lufs(v), 'Musik', lufs(mu), 'Abstand', round(lufs(v)-lufs(mu),1))
