# Neues Ende ans Voice-over v1 hängen (nach Satz 18) und timeline.json anpassen.
import json, subprocess, numpy as np, sys
SR = 48000
def dec(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32)
t = json.load(open('plan/timeline_v2_frage.json'))
base = dec('audio/voiceover_v1.wav')
cut = t['sentences'][18]['end'] + 0.04
raw = dec(sys.argv[1]); segs = [(0.09, 2.92), (3.19, 4.33)]; gap = 0.06
words = [("Schreibt", .16, .48), ("in", .52, .56), ("die", .6, .64), ("Kommentare,", .72, 1.32), ("ob", 1.36, 1.44), ("ich", 1.48, 1.52), ("ihn", 1.6, 1.76), ("auffliegen", 1.84, 2.24), ("lassen", 2.32, 2.56), ("soll.", 2.6, 2.89),
         ("Folgt", 3.28, 3.52), ("für", 3.6, 3.68), ("Teil", 3.72, 3.92), ("zwei.", 4.0, 4.3)]
parts, offs, pos = [], [], 0.0
for i, (a, b) in enumerate(segs):
    x = raw[int(a * SR):int(b * SR)].copy(); f = int(0.008 * SR)
    x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    if i: parts.append(np.zeros(int(gap * SR), np.float32)); pos += gap
    offs.append(pos - a); parts.append(x); pos += len(x) / SR
open('/tmp/e.f32', 'wb').write(np.concatenate(parts).tobytes())
sp = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '/tmp/e.f32', '-af', 'atempo=1.1', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32)
st = cut + 0.12
out = np.concatenate([base[:int(cut * SR)], np.zeros(int(0.12 * SR), np.float32), sp])
open('/tmp/v.f32', 'wb').write(out.tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '/tmp/v.f32', 'audio/voiceover.wav'], check=True)
def mp(w):
    seg = 0 if w < 3.0 else 1
    return round(st + (w + offs[seg]) / 1.1, 3)
W = [{'w': w, 'start': mp(a), 'end': mp(b)} for w, a, b in words]
s19, s20 = W[:10], W[10:]
fps = t['fps']
def sent(ws): return {'text': ' '.join(x['w'] for x in ws), 'start': ws[0]['start'], 'end': ws[-1]['end'], 'f0': round(ws[0]['start'] * fps), 'f1': round(ws[-1]['end'] * fps), 'words': ws}
t['sentences'][19] = sent(s19); t['sentences'][20] = sent(s20)
t['audio'] = round(len(out) / SR, 3); t['duration'] = round(s20[-1]['end'] + 0.25, 2)
json.dump(t, open('plan/timeline.json', 'w'), ensure_ascii=False, indent=1)
print(t['sentences'][19]['start'], t['sentences'][19]['end'], t['sentences'][20]['start'], t['sentences'][20]['end'], t['duration'], t['audio'])
