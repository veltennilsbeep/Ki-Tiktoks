# Musik in einem fertigen Video leiser machen: Musik-Schätzung (aus musikpegel.split) um so viel absenken,
# dass sie ZIEL dB unter Stimme+SFX liegt; danach -14 LUFS / TP -1, Bild unverändert kopieren.
import sys, subprocess, json, numpy as np, soundfile as sf
from musikpegel import split, lufs
video, out, ziel = sys.argv[1], sys.argv[2], float(sys.argv[3])
lm, lr = split(video, 'x')
a = 10 ** ((lr - ziel - lm) / 20)
m, sr = sf.read('x_musik.wav'); r, _ = sf.read('x_rest.wav')
y = r + a * m; sf.write('x_neu.wav', y, sr, subtype='FLOAT')
o = subprocess.run(['ffmpeg','-hide_banner','-i','x_neu.wav','-af','loudnorm=I=-14:TP=-1:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
j = json.loads(o[o.rfind('{'):o.rfind('}')+1])
subprocess.run(['ffmpeg','-v','error','-y','-i','x_neu.wav','-af',f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",'-ar','48000','x_final.wav'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',video,'-i','x_final.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','320k','-ar','48000','-shortest','-movflags','+faststart',out],check=True)
print(f'vorher: Musik {lm:.1f} / Rest {lr:.1f} LUFS (Abstand {lr-lm:.1f} dB) -> Musik um {20*np.log10(a):.1f} dB abgesenkt')
