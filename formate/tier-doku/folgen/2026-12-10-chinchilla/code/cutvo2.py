# python3 cutvo2.py <mp3> <words.json> <words_cut.json> <cut.wav> [sent_ms,comma_ms,word_ms] [thresh_db]
# Tight pacing: measures the REAL silence in the audio (10-ms RMS frames below thresh_db) inside every
# gap between two words and shrinks it to the target (sentence end / comma / other), 6-ms fades.
import json, subprocess, sys, numpy as np
mp3, wj, outj, wav = sys.argv[1:5]
TS, TC, TO = [int(v) / 1000 for v in (sys.argv[5] if len(sys.argv) > 5 else '40,30,20').split(',')]
TH = float(sys.argv[6]) if len(sys.argv) > 6 else -42.0
sr = 48000
x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, dtype=np.float32)
fr = int(0.01 * sr)
rms = 20 * np.log10(np.sqrt(np.add.reduceat(x.astype(np.float64) ** 2, np.arange(0, len(x), fr)) / fr) + 1e-9)
silent = rms < TH
W = json.load(open(wj))
cuts = []                                    # (start, end) of audio to remove, original time
for i in range(len(W) - 1):
    w, s, e = W[i]; ns = W[i + 1][1]
    tgt = TS if w[-1] in '.?!:…' else TC if w[-1] in ',;' else TO
    # longest silent run inside [e-0.04, ns+0.04]
    a0, b0 = int(max(0, e - 0.04) / 0.01), int((ns + 0.04) / 0.01)
    best, cur = (0, 0), None
    for k in range(a0, min(b0, len(silent))):
        if silent[k]: cur = k if cur is None else cur
        if (not silent[k] or k == b0 - 1) and cur is not None:
            end = k if not silent[k] else k + 1
            if end - cur > best[1] - best[0]: best = (cur, end)
            cur = None
    sa, sb = best[0] * 0.01, best[1] * 0.01
    if sb - sa > tgt + 0.015:
        rem = (sb - sa) - tgt
        mid = sa + (sb - sa - rem) / 2       # keep tgt/2 of silence on each side
        cuts.append((mid, mid + rem))
dur = len(x) / sr
end_t = min(dur, W[-1][2] + 0.35)
keep, cur = [], 0.0
for a, b in cuts: keep.append((cur, a)); cur = b
keep.append((cur, end_t))
def map_t(t):
    out = 0
    for a, b in keep:
        if t >= b: out += b - a
        elif t >= a: return out + (t - a)
        else: return out
    return out
NW = [[w, round(map_t(s), 3), round(map_t(e), 3)] for w, s, e in W]
json.dump(NW, open(outj, 'w'), ensure_ascii=False)
parts = []; labels = []
for k, (a, b) in enumerate(keep):
    parts.append(f"[0:a]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st={max(0, b - a - 0.006):.4f}:d=0.006[p{k}]"); labels.append(f"[p{k}]")
open('cut_filter.txt', 'w').write(';'.join(parts) + ';' + ''.join(labels) + f"concat=n={len(keep)}:v=0:a=1[out]")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-filter_complex_script', 'cut_filter.txt', '-map', '[out]', '-ar', '48000', wav], check=True)
nd = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]))
print('cuts', len(cuts), 'orig', round(dur, 2), 'cut', round(nd, 2), 'last', NW[-1])
