# YouTube-Fassung einer Lena-Folge mit Werbung fürs lange Video – NUR YouTube, NIE TikTok (Nils 14.12. + 24.12.).
# Neu gegenüber Daniel (Nils 24.12.): „Kommentiert ein Wort.“ fällt weg. Direkt nach der zweiten Frage fahren die beiden Abstimmungs-Hälften an der
# weißen Mittellinie nach links/rechts raus (0,38 s), dahinter erscheint sofort die verpixelte Finale-Vorschau (F16/F17), dann wie bei Daniel:
# Thumbnail fliegt rein und wackelt, „ALLE 14 TAGE“ / „+ DAS GROSSE FINALE“ / „JETZT AUF DEM KANAL“ / „GANZES VIDEO“ + Pfeil, Plopps,
# Ansage Richard („Alle vierzehn Tage und das große Finale – jetzt als langes Video auf dem Kanal!“, aus Staffel 1). Musik läuft durch.
# python3 promo/yt_lena.py <ordner, z. B. 11 oder 14v2> <finales Kurzvideo.mp4>  → f<ordner>/yt/final_yt.mp4
import os, sys, math, json, subprocess, shutil
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops, ImageEnhance
n, SRC = sys.argv[1], sys.argv[2]
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F = f'{P}/f{n}'; Y = F + '/yt'; FR = Y + '/frames'; os.makedirs(FR, exist_ok=True); os.makedirs(Y + '/audio', exist_ok=True)
DAN = os.path.join(os.path.dirname(P), 'staffel1-daniel'); PVO = DAN + '/audio/promo_lang.mp3'; LANG = '/home/claude/lang_lena_src/'
W, H, FPS = 1080, 1920, 30; DIV = 542
TL = json.load(open(F + '/plan/timeline.json')); SN = TL['sentences']
if SN[-1]['text'].startswith('Kommentiert'):
    T_CUT = round(SN[-1]['start'] - 0.04, 3)            # Stimme der Folge endet vor „Kommentiert ein Wort.“
    LW = SN[-2]['words'][-1]; T_SPLIT = round(LW['end'] - 0.25, 3)   # Nils 24.12.: Bild fährt schon auseinander, kurz bevor die Frage zu Ende ist
else:   # F17 (Staffelende, keine Abstimmung): Pointe ausreden lassen, dann sofort teilen
    LW = SN[-1]['words'][-1]; T_CUT = round(LW['end'] + 0.12, 3); T_SPLIT = T_CUT
VO_LEAD = 0.12; VO_END = 5.56; OFF = round(T_CUT - T_SPLIT + VO_LEAD - 0.15, 3)   # Texte/Plopps wie bei Daniel, relativ zur Ansage
PD = round(T_CUT - T_SPLIT + VO_LEAD + VO_END + 0.25, 2)   # endet 0,25 s nach dem letzten Wort
SLIDE = 0.38
THUMB = P + '/promo/thumbnail.jpg'
AN = '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
# ---------- Bild ----------
LIVE = Y + '/live'; shutil.rmtree(LIVE, ignore_errors=True); os.makedirs(LIVE)   # das laufende Abstimmungsbild (Untertitel „…lassen?“ läuft weiter), in Hälften geteilt
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{T_SPLIT:.3f}', '-t', '0.6', '-i', SRC, '-vf', 'fps=30', LIVE + '/l_%03d.png'], check=True)
LIVEF = sorted(os.listdir(LIVE))
def halves(i): im = Image.open(LIVE + '/' + LIVEF[min(i, len(LIVEF) - 1)]).convert('RGBA'); return im.crop((0, 0, DIV, H)), im.crop((DIV, 0, W, H))
# Finale-Vorschau: drei Szenen (Jonas wartet vor der Aula, „Wow“, Walzer) – verpixelt, nicht zu erkennen
PRE = Y + '/pre'; os.makedirs(PRE, exist_ok=True); CL = []
for k, (f, a, b) in enumerate([('f16', 29.5, 31.5), ('f16', 39.5, 41.5), ('f17', 43.1, 45.1)]):
    d = f'{PRE}/{k}'; os.makedirs(d, exist_ok=True)
    if not os.listdir(d): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(a), '-t', str(b - a), '-i', LANG + f + '.mp4', '-vf', 'fps=30,crop=680:1209:200:60,scale=540:960', d + '/f_%04d.png'], check=True)   # Ausschnitt über den Untertiteln (Nils 24.12.: ohne Untertitel)
    CL.append(sorted(os.listdir(d)))
def bg(t):
    seg = PD / len(CL); i = min(len(CL) - 1, int(t / seg)); fs = CL[i]; f = fs[min(len(fs) - 1, int((t - i * seg) / seg * len(fs)))]
    im = Image.open(f'{PRE}/{i}/{f}').convert('RGB')
    im = ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(1.22)).enhance(1.35)   # Nils 24.12.: hell, einladend statt trist
    px = im.resize((W // 40, H // 40), Image.BILINEAR).resize((W, H), Image.NEAREST).filter(ImageFilter.GaussianBlur(3.5))
    return ImageEnhance.Contrast(px).enhance(1.08).convert('RGBA')
# Glanz-Ebene über der Vorschau: warmes Licht von oben, Bokeh-Lichter, Funkeln (bewegt sich leicht)
import random
rnd = random.Random(7); BOK = [(rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(18, 60), rnd.choice([(255, 214, 120), (255, 160, 200), (190, 170, 255), (255, 240, 200)]), rnd.uniform(0, 6.28)) for _ in range(34)]
GL = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(GL)
for r_ in range(0, 900, 6): gd.ellipse((W / 2 - r_ * 1.3, -520 - r_ * 0.2, W / 2 + r_ * 1.3, r_ * 1.05 - 120), outline=(255, 220, 160, max(0, int(46 * (1 - r_ / 900)))), width=7)
GL = GL.filter(ImageFilter.GaussianBlur(30))
def glanz(im, t):
    im.alpha_composite(GL); L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for x, y, r, c, ph in BOK:
        a = int(70 + 60 * math.sin(t * 2.2 + ph)); yy = (y - t * 40) % H; d.ellipse((x - r, yy - r, x + r, yy + r), fill=c + (a,))
    im.alpha_composite(L.filter(ImageFilter.GaussianBlur(6)))
    for k, (x, y, sz) in enumerate([(150, 640, 1.0), (940, 560, 1.3), (880, 1700, 0.9), (190, 1640, 0.8), (520, 1780, 0.6)]):
        f = 0.5 + 0.5 * math.sin(t * 5 + k * 1.7); funkel(im, x, y, sz * (0.6 + 0.6 * f), int(200 * f + 55))
def funkel(im, x, y, s, a):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L); pts = []
    for i in range(8): ang = i * math.pi / 4; rr = (52 if i % 2 == 0 else 12) * s; pts.append((x + math.cos(ang) * rr, y + math.sin(ang) * rr))
    d.polygon(pts, fill=(255, 248, 220, a)); im.alpha_composite(L.filter(ImageFilter.GaussianBlur(1.2)))
def rounded(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), radius=r, fill=255); o = Image.new('RGBA', im.size); o.paste(im, (0, 0), m); return o
th0 = Image.open(THUMB).convert('RGB').resize((960, 540), Image.LANCZOS)
card = Image.new('RGBA', (984, 564), (0, 0, 0, 0)); ImageDraw.Draw(card).rounded_rectangle((0, 0, 983, 563), radius=40, fill=(255, 255, 255, 255)); card.alpha_composite(rounded(th0, 30), (12, 12))
def ease_back(u): c1 = 1.70158; c3 = c1 + 1; u = min(1, max(0, u)); return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2
def txt(im, s, x, y, size, fill, k=1.0, stroke=10):
    if k <= 0: return
    L = Image.new('RGBA', im.size, (0, 0, 0, 0)); f = ImageFont.truetype(AN, int(size * (0.84 + 0.16 * min(1, k))))
    ImageDraw.Draw(L).text((x, y), s, font=f, fill=fill, anchor='mm', stroke_width=stroke, stroke_fill=(20, 18, 28, 255))
    if k < 1: L.putalpha(ImageChops.multiply(L.split()[3], Image.new('L', im.size, int(255 * min(1, k)))))
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.paste((0, 0, 0, 150), (0, 8), L.split()[3].filter(ImageFilter.GaussianBlur(8))); im.alpha_composite(sh); im.alpha_composite(L)
def pfeil(im, t, k):
    if k <= 0: return
    L = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L); bob = 14 * math.sin(t * 7)
    x, y0 = 300, 1330 + bob; pts = [(x + 40 * math.sin(i / 20 * 1.2), y0 + i * 11) for i in range(21)]
    for w, c in [(46, (20, 18, 28, 255)), (30, (255, 226, 60, 255))]:
        d.line(pts, fill=c, width=w, joint='curve'); tx, ty = pts[-1]; s = 1 if w == 30 else 1.35
        d.polygon([(tx - 50 * s, ty - 10 * s), (tx + 50 * s, ty - 10 * s), (tx, ty + 62 * s)], fill=c)
    L.putalpha(ImageChops.multiply(L.split()[3], Image.new('L', im.size, int(255 * min(1, k))))); im.alpha_composite(L)
def panels(im, t, i):   # Abstimmungs-Hälften fahren auseinander (beschleunigend), weiße Kante + Schatten an der Innenseite
    u = min(1, t / SLIDE); e = u ** 2.2 if u < 1 else 1
    if e >= 1: return
    LH, RH = halves(i)
    dx = int(e * (DIV + 60)); dxr = int(e * (W - DIV + 60))
    for half, x, edge in [(LH, -dx, DIV - 1), (RH, DIV + dxr, 0)]:
        sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); m = Image.new('L', half.size, 255)
        sh.paste((0, 0, 0, 170), (x + (14 if edge else -14), 0), m); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14)))
        a0, x0 = max(0, -x), max(0, x); a1 = min(half.width, W - x)   # sichtbarer Teil (alpha_composite kann keine negative Position, sonst rosa Streifen rechts)
        if a1 > a0: im.alpha_composite(half.crop((a0, 0, a1, H)), (x0, 0))
        ImageDraw.Draw(im).rectangle((x + edge - 3, 0, x + edge + 3, H), fill=(255, 255, 255, 255))
N = int(round(PD * FPS))
SKIP = len([f for f in os.listdir(FR) if f.startswith('p_')]) == N and os.environ.get('NEU') != '1'   # Bilder schon da → nicht neu rendern
for i in (range(int(SLIDE * FPS) + 2) if SKIP else range(N)):   # vorhandene Bilder: nur den Übergang neu
    t = i / FPS; im = bg(t); glanz(im, t)
    u = (t - 0.1) / 0.55; s = 0.15 + 0.85 * ease_back(u) if u > 0 else 0
    if s > 0:
        wob = 2.2 * math.sin(t * 4.2) * min(1, max(0, (t - 0.6) / 0.4)); br = 1 + 0.018 * math.sin(t * 3.1); rot = (1 - min(1, max(0, u))) * -18 + wob
        c = card.resize((max(1, int(card.width * s * br)), max(1, int(card.height * s * br))), Image.BICUBIC).rotate(rot, Image.BICUBIC, expand=True)
        cx, cy = W // 2, int(880 + (1 - min(1, max(0, u))) * 600 + 8 * math.sin(t * 2.6))
        sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.paste((0, 0, 0, 170), (cx - c.width // 2, cy - c.height // 2 + 22), c.split()[3]); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(22)))
        im.alpha_composite(c, (cx - c.width // 2, cy - c.height // 2))
    txt(im, 'ALLE 14 TAGE', W // 2, 300, 150, (255, 255, 255, 255), k=(t - OFF - 0.2) / 0.25)
    txt(im, '+ DAS GROSSE FINALE', W // 2, 450, 92, (255, 226, 60, 255), k=(t - OFF - 1.6) / 0.25)
    txt(im, 'JETZT AUF DEM KANAL', W // 2, 1290, 96, (255, 255, 255, 255), k=(t - OFF - 3.1) / 0.25)
    txt(im, 'GANZES VIDEO', 640, 1500, 84, (255, 226, 60, 255), k=(t - OFF - 3.5) / 0.25)
    pfeil(im, t, (t - OFF - 3.5) / 0.25); panels(im, t, i)
    im.convert('RGB').save(FR + '/p_%05d.png' % i)
# ---------- Ton: Folge neu mischen (gleiche Cues), Stimme bis T_CUT + Promo-Ansage, Cues ab „Kommentiert“ weg, Plopps der Werbung ----------
POPS = [0.2, 0.5, 1.6, 3.1, 3.5]
shutil.copytree(F + '/plan', Y + '/plan', dirs_exist_ok=True)
raw = f'{P}/audio/voiceover_f{ {"12": "12b"}.get(n, n)}_raw.mp3'; cut = F + '/cut_voice.py'   # F12 nutzt die zweite Aufnahme (f12b)
W2 = Y + '/vc'; os.makedirs(W2 + '/audio', exist_ok=True); shutil.copytree(F + '/plan', W2 + '/plan', dirs_exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-ar', '44100', W2 + '/audio/voiceover_raw.wav'], check=True)
subprocess.run(['python3', cut], cwd=W2, check=True, capture_output=True)   # schreibt nur in die Kopie (vc/plan)
D = T_SPLIT + PD
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', W2 + '/audio/voiceover_cut.wav', '-i', PVO, '-filter_complex',
  f'[0:a]aresample=48000,aformat=channel_layouts=mono,atrim=0:{T_CUT:.3f},afade=t=out:st={T_CUT - 0.03:.3f}:d=0.03,apad=whole_dur={T_CUT:.3f}[a];[1:a]aresample=48000,aformat=channel_layouts=mono,adelay={int(VO_LEAD * 1000)}[b];[a][b]concat=n=2:v=0:a=1[o]',
  '-map', '[o]', Y + '/audio/voiceover_cut.wav'], check=True)
src = open(F + '/mix.py').read()
src = src.replace("'../sfx/'", f"'{P}/sfx/'")   # alle relativen SFX-Ordner (F17 setzt DIRS zweimal)
src = src.replace("DUR = TL['duration'];", f"DUR = {D:.3f};", 1); assert f"DUR = {D:.3f};" in src
extra = f"cues[:] = [c for c in cues if c[1] < {T_CUT - 0.02:.3f}]\n" + ''.join(f"q('pop_klick.mp3', {T_SPLIT + OFF + t:.3f}, 0.3)\n" for t in POPS)
assert src.count("\nMUSIK = [(") == 1; src = src.replace("\nMUSIK = [(", "\n" + extra + "MUSIK = [(", 1)
open(Y + '/mix_yt.py', 'w').write(src)
r = subprocess.run(['python3', 'mix_yt.py'], cwd=Y, capture_output=True, text=True); print(r.stdout[-500:], r.stderr[-800:])
# ---------- zusammensetzen ----------
# Ton bis kurz vor dem Schnitt 1:1 aus dem Original-Kurzvideo (exakt lippensynchron), danach 0,1 s Überblendung auf die neue Mischung (Musik + Ansage)
X = T_CUT - 0.03
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', SRC, '-framerate', str(FPS), '-i', FR + '/p_%05d.png', '-i', Y + '/audio/mix.wav', '-filter_complex',
  f'[0:v]trim=0:{T_SPLIT:.3f},setpts=PTS-STARTPTS,fps=30[a];[1:v]trim=0:{PD},setpts=PTS-STARTPTS,fps=30,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[b];[a][b]concat=n=2:v=1:a=0,format=yuv420p[v];[0:a]aresample=48000,atrim=0:{X + 0.05:.3f},asetpts=PTS-STARTPTS[o];[2:a]aresample=48000,atrim={X - 0.05:.3f}:{D:.3f},asetpts=PTS-STARTPTS[p];[o][p]acrossfade=d=0.1:c1=tri:c2=tri,afade=t=out:st={D - 0.2:.3f}:d=0.2[au]',
  '-map', '[v]', '-map', '[au]', '-t', f'{D:.3f}', '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '14', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', '60',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', Y + '/final_yt.mp4'], check=True)
print(f'F{n} YouTube-Fassung', round(D, 2), 's (Bild teilt sich', T_SPLIT, ', Stimme bis', T_CUT, ')', os.path.getsize(Y + '/final_yt.mp4') // 1e6, 'MB')
# ---------- Prüfung: Ton bis zum Schnitt = Original (Stimme/Musik/SFX), Lautheit ----------
import numpy as np
def A(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True).stdout; return np.frombuffer(r, np.int16).astype(float)
a, b = A(Y + '/final_yt.mp4'), A(SRC)
def env(x): k = len(x) // 400; return np.sqrt((x[:k * 400].reshape(k, 400) ** 2).mean(1))   # Lautstärke-Hüllkurve, 50 ms
ea, eb = env(a), env(b); m = int((T_SPLIT - 0.3) * 20)
c = float(np.corrcoef(ea[:m], eb[:m])[0, 1]); print(f'Vergleich Hüllkurve 0-{T_SPLIT - 0.3:.1f} s: {c:.4f}'); assert c > 0.95, 'Ton weicht vom Original ab!'
