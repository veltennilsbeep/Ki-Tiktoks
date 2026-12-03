#!/usr/bin/env python3
"""Mix (cut) voice-over + music + SFX for Tier-Doku #1 (Igel) v2 and mux onto the silent video."""
import os, subprocess
import json, bisect
TM = json.load(open('/home/claude/tierdoku/timemap.json'))
DUR = TM['newDuration']
_A = TM['anchors']
def N(t_old):   # old timeline -> new time (first new time that reaches t_old)
    for (n0, o0), (n1, o1) in zip(_A, _A[1:]):
        if o0 <= t_old <= o1:
            return n0 if o1 == o0 else n0 + (n1 - n0) * (t_old - o0) / (o1 - o0)
    return _A[-1][0] + (t_old - _A[-1][1])
A = '/home/claude/tierdoku/audio'
sfx = lambda n: os.path.join(A, 'sfx', n + '.mp3')

scene_cuts = [10.27, 13.66, 14.8, 19.89, 24.01, 32.08, 35.01, 37.16, 45.22, 53.78, 58.79, 63.42, 74.29, 77.93, 80.0, 85.18, 91.93, 97.6, 98.28, 107.54, 117.47, 121.65]
pops = [26.4, 32.2, 34.0, 37.3, 40.4, 49.5, 60.7, 63.42, 80.0, 86.45, 94.2, 107.7, 115.9]
shots = [('auto', 13.6, 0.6), ('saege', 14.95, 0.55), ('platsch', 55.2, 0.6), ('laub', 92.0, 0.5), ('laub', 94.3, 0.45)]
shots += [('whoosh', c - 0.1, 0.2) for c in scene_cuts]
shots = [(n, N(t), g) for n, t, g in shots]
shots += [('pop', p, 0.36) for p in pops]
beds = [('grillen', 0, 24.0, 0.28), ('grillen', 53.78, 74.29, 0.28), 
        ('voegel', 24.0, 34.95, 0.2), ('voegel', 37.15, 53.78, 0.2), ('voegel', 74.29, 77.93, 0.2), ('voegel', 107.54, DUR, 0.2),
        ('regen', 34.95, 37.15, 0.5), ('maehroboter', 63.5, 67.8, 0.45)]

beds = [(n, N(a), N(b) if b < 124 else DUR, g) for n, a, b, g in beds]
inputs = ['-i', '/home/claude/tierdoku/out/video_silent.mp4', '-i', os.path.join(A, 'voiceover_cut_v2.wav'), '-i', os.path.join(A, 'musik.mp3')]
F = ['[1:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-3:LRA=11,asplit=2[v][vk]',
     f'[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR},volume=0.42,afade=t=in:d=0.5,afade=t=out:st={DUR-1.5}:d=1.5[m]']
bus = ['[m]']; i = 3
for n, t, g in shots:
    inputs += ['-i', sfx(n)]; d = int(max(0, t) * 1000)
    F.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g},adelay={d}|{d}[s{i}]'); bus.append(f'[s{i}]'); i += 1
for n, a, b, g in beds:
    inputs += ['-stream_loop', '-1', '-i', sfx(n)]; L = b - a; d = int(a * 1000)
    F.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{L:.3f},asetpts=PTS-STARTPTS,volume={g},afade=t=in:d=0.3,afade=t=out:st={max(0, L-0.4):.3f}:d=0.4,adelay={d}|{d}[s{i}]'); bus.append(f'[s{i}]'); i += 1
F.append(''.join(bus) + f'amix=inputs={len(bus)}:normalize=0,apad,atrim=0:{DUR}[bg]')
F.append('[bg][vk]sidechaincompress=threshold=0.05:ratio=2.5:attack=8:release=250[duck]')
F.append(f'[v]apad,atrim=0:{DUR}[vp]')
F.append('[vp][duck]amix=inputs=2:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.5[a]')
cmd = ['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', ';'.join(F),
       '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', str(DUR),
       '/home/claude/tierdoku/out/Igel_final.mp4']
subprocess.run(cmd, check=True)
print('ok', len(shots), 'shots', len(beds), 'beds')
