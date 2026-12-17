# YouTube-Endsequenz (nur YouTube, nie TikTok – Nils 14.12.): verpixelte Date-Szenen aus F16, Thumbnail fliegt rein und wackelt leicht,
# Pfeil + Text, Ansage Richard „Alle vierzehn Tage und das große Finale – jetzt als langes Video auf dem Kanal!“. → promo/out/promo.mp4 (1080x1920, 30 fps)
import os, math, subprocess, glob
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = P + '/promo/out/'; FR = OUT + 'frames/'; os.makedirs(FR, exist_ok=True)
W, H, FPS = 1080, 1920, 30
VO = P + '/audio/promo_lang.mp3'; VO_END = 5.6; DUR = round(VO_END + 0.25 + 0.15, 2)   # 0,15 s Vorlauf, endet 0,25 s nach dem letzten Wort
THUMB = P + '/promo/thumbnail.png'
AN = '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'; PB = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
SRCD = os.environ.get('PROMO_SRC', P + '/frames16'); SH = int(os.environ.get('PROMO_SHIFT', 0))   # F16b: PROMO_SHIFT=50 (neues Intro 1,65 s länger)
CLIPS = [(a + SH, b + SH) for a, b in [(1160, 1225), (775, 840), (1060, 1125)]]   # Date-Szenen: Restaurant (Lea nah), Park, Kerzenlicht
def bg(t):
    seg = DUR / len(CLIPS); i = min(len(CLIPS) - 1, int(t / seg)); a, b = CLIPS[i]; f = a + int(((t - i * seg) / seg) * (b - a))
    im = Image.open(f'{SRCD}/f_{f:05d}.png').convert('RGB').resize((W, H), Image.BILINEAR)
    px = im.resize((W // 45, H // 45), Image.BILINEAR).resize((W, H), Image.NEAREST).filter(ImageFilter.GaussianBlur(6))   # verpixelt, nicht zu erkennen
    return Image.blend(px, Image.new('RGB', (W, H), (12, 10, 24)), 0.45)
def rounded(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), radius=r, fill=255); o = Image.new('RGBA', im.size); o.paste(im, (0, 0), m); return o
th0 = Image.open(THUMB).convert('RGB').resize((960, 540), Image.LANCZOS)
card = Image.new('RGBA', (960 + 24, 540 + 24), (0, 0, 0, 0)); ImageDraw.Draw(card).rounded_rectangle((0, 0, card.width - 1, card.height - 1), radius=40, fill=(255, 255, 255, 255)); card.alpha_composite(rounded(th0, 30), (12, 12))
def ease_back(u): c1 = 1.70158; c3 = c1 + 1; u = min(1, max(0, u)); return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2
def txt(im, s, x, y, size, fill, font=AN, k=1.0, stroke=10):
    if k <= 0: return
    L = Image.new('RGBA', im.size, (0, 0, 0, 0)); f = ImageFont.truetype(font, int(size * (0.84 + 0.16 * min(1, k))))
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
N = int(round(DUR * FPS))
for n in range(N):
    t = n / FPS; im = bg(t).convert('RGBA')
    u = (t - 0.1) / 0.55; s = 0.15 + 0.85 * ease_back(u) if u > 0 else 0
    if s > 0:
        wob = 2.2 * math.sin(t * 4.2) * min(1, max(0, (t - 0.6) / 0.4)); br = 1 + 0.018 * math.sin(t * 3.1)   # leichtes Wackeln + Atmen
        rot = (1 - min(1, max(0, u))) * -18 + wob
        c = card.resize((max(1, int(card.width * s * br)), max(1, int(card.height * s * br))), Image.BICUBIC).rotate(rot, Image.BICUBIC, expand=True)
        fy = (1 - min(1, max(0, u))) * 600   # fliegt von unten rein
        cx, cy = W // 2, int(880 + fy + 8 * math.sin(t * 2.6))
        sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.paste((0, 0, 0, 170), (cx - c.width // 2, cy - c.height // 2 + 22), c.split()[3]); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(22)))
        im.alpha_composite(c, (cx - c.width // 2, cy - c.height // 2))
    txt(im, 'ALLE 14 TAGE', W // 2, 300, 150, (255, 255, 255, 255), k=(t - 0.2) / 0.25)
    txt(im, '+ DAS GROSSE FINALE', W // 2, 450, 92, (255, 226, 60, 255), k=(t - 1.6) / 0.25)
    txt(im, 'JETZT AUF DEM KANAL', W // 2, 1290, 96, (255, 255, 255, 255), k=(t - 3.1) / 0.25)
    txt(im, 'GANZES VIDEO', 640, 1500, 84, (255, 226, 60, 255), font=AN, k=(t - 3.5) / 0.25)
    pfeil(im, t, (t - 3.5) / 0.25)
    im.convert('RGB').save(FR + 'p_%05d.png' % n)
# Ton: Stimme (unverändert), Swoosh beim Reinfliegen, Pop, Musik leise drunter (≥ 10 dB unter der Stimme)
SFX = P + '/sfx/'; MUS = '/home/claude/ki-tiktoks/formate/14-tage/musik/animal_crossing_6am.mp3'
# Nils 14.12.: kein Swoosh, kein eigener Karten-Ton – Karte und jeder Text bekommen denselben Plopp
POPS = [0.2, 0.5, 1.6, 3.1, 3.5]
fc = (f"[1:a]adelay=150|150,loudnorm=I=-15:TP=-1.5,apad[v];"
      + "".join(f"[{2 + k}:a]atrim=0:0.35,volume=0.32,adelay={int(t * 1000)}|{int(t * 1000)},apad[p{k}];" for k, t in enumerate(POPS))
      + f"[{2 + len(POPS)}:a]atrim=30:{30 + DUR},asetpts=PTS-STARTPTS,loudnorm=I=-29,afade=t=in:d=0.2,afade=t=out:st={DUR - 0.3}:d=0.3[m];"
      + "[v]" + "".join(f"[p{k}]" for k in range(len(POPS))) + f"[m]amix=inputs={2 + len(POPS)}:normalize=0,atrim=0:{DUR},afade=t=out:st={DUR - 0.2}:d=0.2,aresample=48000[a]")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(FPS), '-i', FR + 'p_%05d.png', '-i', VO, *sum([['-i', SFX + 'pop_klick.mp3'] for _ in POPS], []), '-i', MUS,
  '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-t', str(DUR), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
  '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '15', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', '60', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
  '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', OUT + 'promo.mp4'], check=True)
print('promo', DUR, 's')
