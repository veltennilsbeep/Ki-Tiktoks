import sys; sys.path.insert(0, '/home/claude/br5/scripts')
from mixlib import *
DUR = 73.6; LEAD = 0.15
B = Bus(DUR); MUS = Bus(DUR); V = Bus(DUR)
V.put(dec(A + 'vo_p2_cut.wav'), LEAD, 1.0, fout=0.02)
jz = norm(dec(A + 'jazz_lady.mp3', af='highpass=f=280,lowpass=f=3800,acompressor=threshold=0.1:ratio=3,aecho=0.8:0.6:40:0.25'), rms_db=-20)
seg1 = tapestop(jz[s(40):s(40 + 34.7 - 15.85)], 0.55); MUS.put(seg1, 15.85, 0.42, fin=0.25, fout=0.01)
jz2 = norm(dec(A + 'jazz_lady.mp3', af='highpass=f=350,lowpass=f=2200,aecho=0.8:0.7:60:0.35'), rms_db=-20)
MUS.put(jz2[s(70):], 43.0, 0.3, fin=0.4, fout=1.5, dur=DUR - 43.0)
dr = norm(dec(A + 'music_drone.mp3'), rms_db=-20)
MUS.put(dr, 0.0, 0.45, fin=0.2, fout=1.0, dur=16.5, offset=100)
MUS.put(dr, 23.0, 0.35, fin=1.0, fout=1.0, dur=21, offset=30)
MUS.put(dr, 44.5, 0.3, fin=1.0, fout=2.0, dur=DUR - 44.5, offset=140)
MUS.put(sfx('mixkit_2750.mp3'), 0.0, 0.3, fin=0.5, fout=1.0, dur=16)
MUS.put(sfx('mixkit_2749.mp3'), 34.7, 0.4, fin=0.3, fout=1.0, dur=8.5)
# Zimmer
B.put(sfx('room_tone.mp3'), 0, 0.25, fin=0.3, fout=0.5, dur=12.4); B.put(sfx('room_tone.mp3'), 12.3, 0.25, fin=0.3, fout=0.5, dur=11)
kn = sfx('mixkit_197.mp3', rms_db=-16)
for t in [0.95, 1.2, 1.45]: B.put(kn, t, 1.0, dur=0.13, fout=0.03)
B.put(sfx('heartbeat.mp3'), 0.3, 0.4, dur=9, fin=0.3, fout=1.0)
B.put(sfx('mixkit_2842.mp3'), 5.6, 0.6, dur=1.6, fout=0.3)
B.put(sfx('gasp_male.mp3'), 8.25, 0.55)
B.put(sfx('mixkit_773.mp3'), 9.2, 0.5)
B.put(sfx('mixkit_2240.mp3'), 11.9, 0.3, dur=2.2, fout=0.6)
cr = [sfx('mixkit_176.mp3'), sfx('mixkit_178.mp3')]
t = 13.9; i = 0
while t < 16.5:
    B.put(cr[i % 2], t, 0.55 * (1 - (t - 13.9) / 2.8), offset=0.2 + (i % 3) * 0.12, dur=0.28, fin=0.01, fout=0.06); t += 0.5; i += 1
B.put(sfx('mixkit_773.mp3'), 17.75, 0.7); B.put(sfx('riser.mp3'), 16.2, 0.35, dur=1.6, fin=0.4)
B.put(sfx('mixkit_195.mp3'), 19.3, 0.45, dur=1.5); B.put(sfx('mixkit_3157.mp3'), 21.0, 0.6, dur=1.4)
# Schacht
B.put(sfx('mixkit_2745.mp3'), 21.7, 0.4, fin=0.5, fout=1.0, dur=23)
rung = sfx('steps_boots.mp3', rms_db=-24)
for tt in [23.5, 25.3, 27.2, 29.0, 30.8]: B.put(rung, tt, 0.4, dur=1.5, fout=0.3)
B.put(sfx('mixkit_195.mp3'), 25.1, 0.55, dur=1.8)
B.put(sfx('mixkit_2240.mp3'), 26.5, 0.45, dur=4.5, fout=0.8)
B.put(sfx('riser.mp3'), 29.6, 0.45, dur=2.5, fin=0.5)
B.put(sfx('mixkit_2980.mp3'), 32.25, 0.95); B.put(sfx('gasp_male.mp3'), 32.35, 0.55); B.put(sfx('mixkit_2958.mp3'), 32.6, 0.3, dur=1.2, fout=0.5)
B.put(sfx('mixkit_379.mp3'), 33.0, 0.4, dur=5.0, fout=0.6); B.put(sfx('heartbeat.mp3'), 33.2, 0.45, dur=9.5, fout=1.0)
B.put(sfx('mixkit_773.mp3'), 36.9, 0.55)
B.put(sfx('mixkit_200.mp3'), 37.55, 0.7, dur=1.6); B.put(sfx('bodyfall.mp3'), 40.25, 0.7)
B.put(sfx('mixkit_194.mp3'), 42.3, 0.9); B.put(sfx('mixkit_2232.mp3'), 42.9, 0.45, dur=4.5, fout=1.0)
# Heizungsraum
B.put(sfx('mixkit_2746.mp3'), 44.4, 0.35, fin=0.6, fout=2.0, dur=DUR - 44.4)
B.put(sfx('mixkit_3126.mp3'), 50.4, 0.3, fin=0.8, fout=1.5, dur=23); B.put(sfx('mixkit_1879.mp3'), 51.8, 0.4, dur=8, fout=1)
B.put(sfx('run_indoor.mp3'), 53.6, 0.55, dur=2.2, fout=0.3)
B.put(sfx('mixkit_1534.mp3'), 56.1, 0.75, dur=1.0, fout=0.1); B.put(sfx('mixkit_2980.mp3'), 56.95, 0.6)
t = 57.3; i = 0
while t < 59.0:
    B.put(cr[i % 2], t, 0.7, offset=0.2 + (i % 3) * 0.12, dur=0.28, fin=0.01, fout=0.06); t += 0.32; i += 1
B.put(sfx('mixkit_773.mp3'), 57.2, 0.6); B.put(sfx('riser.mp3'), 58.0, 0.4, dur=2.0, fin=0.4)
B.put(sfx('whoosh_impact.mp3'), 60.15, 0.5, dur=1.5, fout=0.5); B.put(sfx('whoosh_air.mp3'), 62.75, 0.45, dur=1.0)
B.put(sfx('mixkit_536.mp3'), 64.6, 0.6, dur=3.7, fout=0.4); B.put(sfx('mixkit_536.mp3'), 68.2, 0.45, dur=2.4, fout=0.4)
B.put(sfx('mixkit_1311.mp3'), 64.9, 0.35)
B.put(sfx('mixkit_2863.mp3'), 68.0, 0.5); B.put(sfx('mixkit_112.mp3'), 68.95, 0.35, dur=2.0, fout=0.5)
B.put(sfx('mixkit_1534.mp3'), 69.0, 0.55, dur=0.9, fout=0.1); B.put(sfx('mixkit_1534.mp3'), 70.95, 0.55, dur=0.9, fout=0.1)
B.put(sfx('riser.mp3'), 71.0, 0.4, dur=2.4, fin=0.5)
master(V.x, B.x, MUS.x, A + 'mix_p2.wav')
print('ok')
