# Sicherheitsprüfung nach cut_voice.py: Es darf nur Stille wegfallen, keine Sprache.
# Vergleicht die Sprech-Dauer (> -42 dB, 20-ms-Fenster) von Rohaufnahme/1.1 und geschnittener Datei
# und prüft, dass silence.txt zur Rohaufnahme gehört.
import re, subprocess, sys, numpy as np
VO = re.search(r"^VO = '([^']+)'", open('cut_voice.py').read(), re.M).group(1)
def act(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.int16).astype(float) / 32768; n = len(x) // 320 * 320
    e = 20 * np.log10(np.sqrt((x[:n].reshape(-1, 320) ** 2).mean(1)) + 1e-9); return (e > -42).sum() * 0.02, len(x) / 16000
a, da = act(VO); b, db = act('audio/voiceover_cut.wav')
L = open('plan/silence.txt').read(); src = re.search(r"from '([^']+)'", L)
ok_src = src and src.group(1).endswith(VO.split('/')[-1])
ratio = b / (a / 1.08)
print(f'Sprache roh/1.1: {a/1.1:.2f} s | geschnitten: {b:.2f} s | Verhältnis {ratio:.3f} | silence.txt passt: {bool(ok_src)}')
if not ok_src or not 0.97 < ratio < 1.05: sys.exit('FEHLER: Schnitt hat Sprache entfernt oder falsche Pausenliste')
