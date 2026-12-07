"""v2 (Nils 07.12.): Zusatz-Sätze schneiden wie das Haupt-VO (Pausen kurz, atempo 1.08) -> audio/vo_intro.wav, audio/vo_ende.wav + Wortzeiten."""
import subprocess, json, numpy as np
SR = 48000; TEMPO = 1.08
W = [["Du",0,0.151],["bist",0.197,0.383],["in",0.441,0.499],["den",0.522,0.639],["Backrooms",0.697,1.149],["gefangen.",1.184,1.695],["Tag",1.788,2.043],["2.",2.101,2.554],
     ["Kommentiere,",2.879,3.622],["wenn",3.669,3.82],["du",3.843,3.901],["überlebt",3.947,4.296],["hättest.",4.319,4.818],["Folge",5.062,5.468],["für",5.561,5.759],["Tag",5.805,6.026],["3.",6.06,6.594]]
x = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/vo_zusatz.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout, np.float32).copy()
def part(words, a, b):
    # Wörter als Segmente, Pausen zwischen Sätzen auf 0.045 s, sonst max 0.11 s; Rand 25/30 ms
    out = []; times = []; pos = 0
    for i, (w, t0, t1) in enumerate(words):
        s0 = max(a, t0 - 0.025); s1 = min(b, t1 + 0.03)
        if i > 0:
            gap = t0 - words[i-1][2]; keep = 0.045 if words[i-1][0][-1] in '.,' else min(gap, 0.11)
            out.append(np.zeros(int(keep * SR), np.float32)); pos += int(keep * SR)
        seg = x[int(s0*SR):int(s1*SR)].copy(); f = int(0.006*SR); seg[:f] *= np.linspace(0,1,f); seg[-f:] *= np.linspace(1,0,f)
        times.append([w, (pos + int((t0 - s0)*SR)) / SR, (pos + len(seg)) / SR - 0.03]); out.append(seg); pos += len(seg)
    y = np.concatenate(out)
    y = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ac','1','-ar',str(SR),'-i','-','-af',f'atempo={TEMPO}','-f','f32le','-'],input=y.tobytes(),capture_output=True).stdout, np.float32)
    return y, [[w, round(t0/TEMPO,3), round(t1/TEMPO,3)] for w, t0, t1 in times]
yi, wi = part(W[:8], 0, 2.7); ye, we = part(W[8:], 2.7, 6.7)
for n, y in (('intro', yi), ('ende', ye)): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','1','-ar',str(SR),'-i','-',f'audio/vo_{n}.wav'],input=y.astype(np.float32).tobytes(),check=True)
json.dump({'intro': {'dur': len(yi)/SR, 'words': wi}, 'ende': {'dur': len(ye)/SR, 'words': we}}, open('plan/zusatz.json','w'), ensure_ascii=False, indent=1)
print(len(yi)/SR, wi); print(len(ye)/SR, we)
