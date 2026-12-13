# Schneidet audio/voiceover_raw.mp3 exakt nach plan/cut_segments.json (Satzpausen weg) + atempo 1,12 -> audio/voiceover.wav
import json, subprocess
segs = json.load(open('plan/cut_segments.json')); T = 1.12
parts = []; flt = []
for i, (a, b) in enumerate(segs):
    flt.append(f"[0:a]atrim={max(0,a):.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st={b-max(0,a)-0.008:.3f}:d=0.008[s{i}]")
flt.append(''.join(f'[s{i}]' for i in range(len(segs))) + f'concat=n={len(segs)}:v=0:a=1,atempo={T}[o]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'audio/voiceover_raw.mp3', '-filter_complex', ';'.join(flt), '-map', '[o]', '-ar', '48000', '-ac', '1', 'audio/voiceover.wav'], check=True)
d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'audio/voiceover.wav'], capture_output=True, text=True).stdout
print('voiceover.wav', d.strip(), 's | erwartet', round(sum(b - a for a, b in segs) / T, 3))
