import json, subprocess
import sys
SRC = sys.argv[1] if len(sys.argv) > 1 else 'audio/voiceover.mp3'
WJ = sys.argv[2] if len(sys.argv) > 2 else 'words.json'
OUTW = sys.argv[3] if len(sys.argv) > 3 else 'words_cut.json'
OUTA = sys.argv[4] if len(sys.argv) > 4 else 'audio/voiceover_cut.wav'
SENT, COMMA, OTHER = (float(x) for x in (sys.argv[5].split(',') if len(sys.argv) > 5 else ['0.12', '0.18', '0.12']))
W = json.load(open(WJ))
if isinstance(W, dict) or (W and isinstance(W[0], dict)):
    W = W.get('words', W) if isinstance(W, dict) else W
    W = [[w['text'], w['start'], w['end']] for w in W if w.get('type', 'word') == 'word']
dur = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',SRC]))
keep = []  # (a,b) in original time
cur = 0.0
removed = []  # (orig_t, cumulative removed before) breakpoints
for i in range(len(W)-1):
    w, s, e = W[i]; ns = W[i+1][1]
    gap = ns - e
    if w[-1] in '.?!:…': target = SENT
    elif w[-1] in ',;': target = min(gap, COMMA)
    else: target = min(gap, OTHER)
    if gap > target + 0.02:
        a = e + 0.05; b = ns - 0.03            # removable window
        rem = min(gap - target, b - a)
        if rem > 0.02:
            mid_a = a + (b - a - rem) / 2
            keep.append((cur, mid_a)); cur = mid_a + rem
keep.append((cur, min(dur, W[-1][2] + 0.35)))
# new word times
def map_t(t):
    out = 0
    for a, b in keep:
        if t >= b: out += b - a
        elif t >= a: return out + (t - a)
        else: return out
    return out
NW = [[w, round(map_t(s),3), round(map_t(e),3)] for w, s, e in W]
json.dump(NW, open(OUTW,'w'), ensure_ascii=False)
# build ffmpeg filter
parts = []; labels = []
for k,(a,b) in enumerate(keep):
    parts.append(f"[0:a]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={max(0,b-a-0.008):.4f}:d=0.008[p{k}]"); labels.append(f"[p{k}]")
flt = ';'.join(parts) + ';' + ''.join(labels) + f"concat=n={len(keep)}:v=0:a=1[out]"
open('cut_filter.txt','w').write(flt)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',SRC,'-filter_complex_script','cut_filter.txt','-map','[out]','-ar','48000',OUTA], check=True)
nd = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',OUTA]))
print('orig', round(dur,2), 'cut', round(nd,2), 'segments', len(keep), 'last word', NW[-1])
