# max. Momentan-Lautheit (400 ms, LUFS) jeder SFX-Datei -> für gleiche Pegel im Mix
import pyloudnorm as pyln, numpy as np, subprocess, sys, io, soundfile as sf
def mmax(f):
    raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar','48000','-f','wav','-'],capture_output=True).stdout
    x, sr = sf.read(io.BytesIO(raw)); m = pyln.Meter(sr, block_size=0.4)
    x = np.pad(x, ((int(0.4*sr), int(0.4*sr)), (0, 0))); best = -99
    for i in range(0, len(x) - int(0.4*sr), int(0.05*sr)):
        seg = x[i:i+int(0.4*sr)]
        try: best = max(best, m.integrated_loudness(seg))
        except Exception: pass
    return best
if __name__ == '__main__':
    for f in sys.argv[1:]: print(f, round(mmax(f), 1))
