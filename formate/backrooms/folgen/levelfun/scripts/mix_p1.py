import sys; sys.path.insert(0, '/home/claude/br5/scripts')
from mixlib import *
DUR = 65.2; OFF = 2.69
B = Bus(DUR); MUS = Bus(DUR); V = Bus(DUR)
vo = dec(A + 'vo_p1_cut.wav'); V.put(vo[s(OFF - 0.04):], -0.04 + 0.04, 1.0, fin=0.0, fout=0.02)
# Grammophon-Jazz: alt, dünn, aus dem Raum
jz = dec(A + 'jazz_lady.mp3', af='highpass=f=280,lowpass=f=3800,acompressor=threshold=0.1:ratio=3,aecho=0.8:0.6:40:0.25')
jz = norm(jz, rms_db=-20)[s(12):]  # Einstieg nach dem Intro der Platte
jz = jz[:s(35.55 - 0.3)]; jz = tapestop(jz, 0.55)
MUS.put(jz, 0.3, 0.42, fin=1.2, fout=0.01)
# Drone-Unterlage (Ians Track) + Horror-Drone
dr = norm(dec(A + 'music_drone.mp3'), rms_db=-20)
MUS.put(dr, 0.0, 0.22, fin=1.5, fout=1.0, dur=35.6)
MUS.put(dr, 35.6, 0.5, fin=0.3, fout=1.5, offset=60, dur=DUR - 35.6)
MUS.put(sfx('mixkit_2749.mp3'), 15.0, 0.25, fin=2.0, fout=1.0, dur=20.5)
MUS.put(sfx('mixkit_2750.mp3'), 36.0, 0.35, fin=0.5, fout=2.0, dur=29)
# Raumton Hotel
B.put(sfx('room_tone.mp3'), 0, 0.25, fin=0.5, fout=0.5, dur=12.4); B.put(sfx('room_tone.mp3'), 12.3, 0.25, fin=0.3, fout=0.5, dur=12.4); B.put(sfx('room_tone.mp3'), 24.6, 0.25, fin=0.3, fout=0.5, dur=12.4)
# Fahrstuhl: Türen fahren an und klemmen, Ruckeln
B.put(sfx('mixkit_1534.mp3'), 0.1, 0.7, dur=0.85, fout=0.08); B.put(sfx('mixkit_2980.mp3'), 0.92, 0.45, dur=0.5)
B.put(sfx('mixkit_1534.mp3'), 3.0, 0.35, offset=0.6, dur=0.7)
B.put(sfx('mixkit_2863.mp3'), 0.0, 0.25)
# Schritte (Teppich) beim Rausgehen / zur Rezeption
st = sfx('steps_boots.mp3', rms_db=-26)
for t in [1.3, 4.6, 7.6, 15.6]: B.put(st, t, 0.35, dur=2.2, fout=0.4)
# Räder quietschen: kurze Knarz-Stücke im Takt der Räder
cr = [sfx('mixkit_176.mp3'), sfx('mixkit_178.mp3')]
def squeak(t0, t1, period, gain):
    t = t0; i = 0
    while t < t1:
        c = cr[i % 2]; B.put(c, t, gain * (0.8 + 0.2 * ((i * 7) % 3) / 2), offset=0.2 + (i % 3) * 0.12, dur=0.28, fin=0.01, fout=0.06); t += period; i += 1
squeak(15.15, 22.3, 0.55, 0.5); squeak(25.9, 30.2, 0.42, 0.55); squeak(38.2, 44.6, 0.24, 0.75); squeak(46.3, 49.8, 0.5, 0.45); squeak(54.0, 55.3, 0.6, 0.25)
B.put(sfx('mixkit_773.mp3'), 21.62, 0.6)  # Reveal "Der Page"
B.put(sfx('whoosh_air.mp3'), 26.5, 0.35, dur=1.2)  # Wagen streift
B.put(sfx('mixkit_2240.mp3'), 23.2, 0.25, dur=2.5, fout=0.6)  # Atem des Pagen
# Stimme hinter euch: hall (Erzähler spricht, wir geben nur Atmo)
B.put(sfx('riser.mp3'), 33.0, 0.45, dur=2.4, fin=0.3)
B.put(sfx('impact_big.mp3'), 35.48, 0.55, dur=2.0, fout=0.8)
# Rennen
B.put(sfx('run_indoor.mp3'), 36.35, 0.6, dur=8.0, fin=0.05, fout=0.5)
B.put(sfx('mixkit_187.mp3'), 37.0, 0.55, dur=0.9, fout=0.2); B.put(sfx('mixkit_187.mp3'), 37.62, 0.5, offset=1.2, dur=0.6, fout=0.2)
# Rohrbruch
B.put(sfx('mixkit_2980.mp3'), 40.88, 0.9); B.put(sfx('mixkit_2958.mp3'), 40.9, 0.35, dur=1.5, fout=0.5)
B.put(sfx('mixkit_1323.mp3'), 40.92, 0.7, fin=0.05, fout=1.5, dur=11)
B.put(sfx('mixkit_536.mp3'), 42.55, 0.6, dur=1.6, fout=0.3); B.put(sfx('mixkit_1311.mp3'), 42.7, 0.4)
B.put(sfx('heartbeat.mp3'), 43.4, 0.4, dur=6.5, fin=0.4, fout=1.0)
B.put(sfx('mixkit_379.mp3'), 47.4, 0.35, dur=4.5, fin=0.3, fout=0.8)
# Zimmer 507
B.put(sfx('mixkit_195.mp3'), 50.9, 0.4, dur=1.0)
B.put(sfx('mixkit_194.mp3'), 52.42, 0.9); B.put(sfx('mixkit_2842.mp3'), 52.75, 0.6, dur=0.9)
B.put(sfx('mixkit_2232.mp3'), 53.2, 0.4, dur=4.8, fin=0.2, fout=1.0)
B.put(sfx('mixkit_179.mp3'), 54.6, 0.25)
kn = sfx('mixkit_197.mp3', rms_db=-16)
for t in [55.55, 55.8, 56.05]: B.put(kn, t, 1.0, dur=0.13, fout=0.03)
B.put(sfx('mixkit_498.mp3'), 57.3, 0.55); B.put(sfx('mixkit_498.mp3'), 60.4, 0.55)
B.put(sfx('mixkit_2240.mp3'), 58.2, 0.35, dur=3.5, fout=0.8)
B.put(sfx('riser.mp3'), 60.6, 0.5, dur=2.3, fin=0.4)
B.put(sfx('mixkit_773.mp3'), 62.84, 0.7)
master(V.x, B.x, MUS.x, A + 'mix_p1.wav')
print('ok')
