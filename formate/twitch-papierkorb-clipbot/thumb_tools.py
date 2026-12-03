# -*- coding: utf-8 -*-
"""Thumbnail-Werkzeuge: KI-Hochskalieren (Real-ESRGAN) + KI-Freistellen (rembg).
  python thumb_tools.py einrichten          -> installiert rembg, lädt Real-ESRGAN + Montserrat Black Italic
  python thumb_tools.py verarbeiten <json>  -> [{"bild":..., "box":[x0,y0,x1,y1], "name":...}] in TPK Longform Footage/thumbnail
"""
import json, subprocess, sys, zipfile, io, traceback, os
if sys.stdout is None: sys.stdout = open(os.devnull, "w")
if sys.stderr is None: sys.stderr = open(os.devnull, "w")
from pathlib import Path

BASIS = Path(__file__).resolve().parent
WZ = BASIS / "werkzeuge"; WZ.mkdir(exist_ok=True)
TH = BASIS / "TPK Longform Footage" / "thumbnail"; TH.mkdir(parents=True, exist_ok=True)
LOG = TH / "werkzeuge_log.txt"


def log(*a):
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(" ".join(str(x) for x in a) + "\n")


def py():
    exe = Path(sys.executable)
    alt = exe.with_name("python.exe")
    return str(alt if alt.exists() else exe)


def lade(url):
    import requests
    r = requests.get(url, timeout=300, headers={"User-Agent": "TwitchPapierkorb/1.0"}); r.raise_for_status(); return r.content


def einrichten():
    LOG.write_text("", encoding="utf-8")
    r = subprocess.run([py(), "-m", "pip", "install", "--user", "rembg[cpu]", "onnxruntime", "pillow"],
                       capture_output=True, text=True)
    log("pip:", r.returncode, r.stdout[-1500:], r.stderr[-1500:])
    esr = WZ / "realesrgan"
    if not (esr / "realesrgan-ncnn-vulkan.exe").exists():
        try:
            z = lade("https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-windows.zip")
            zipfile.ZipFile(io.BytesIO(z)).extractall(esr)
            log("realesrgan ok", list(p.name for p in esr.iterdir())[:20])
        except Exception as e:
            log("realesrgan FEHLER", e)
    fonts = WZ / "fonts"; fonts.mkdir(exist_ok=True)
    for url in ["https://github.com/JulietaUla/Montserrat/raw/master/fonts/ttf/Montserrat-BlackItalic.ttf",
                "https://raw.githubusercontent.com/JulietaUla/Montserrat/master/fonts/ttf/Montserrat-BlackItalic.ttf"]:
        try:
            (fonts / "Montserrat-BlackItalic.ttf").write_bytes(lade(url)); log("font ok", url); break
        except Exception as e:
            log("font FEHLER", url, e)
    log("einrichten fertig")


def esrgan_exe():
    for p in (WZ / "realesrgan").rglob("realesrgan-ncnn-vulkan.exe"):
        return p


def verarbeiten(datei):
    from PIL import Image
    from rembg import remove, new_session
    jobs = json.loads((BASIS / datei).read_text(encoding="utf-8"))
    sess = None
    for modell in ("birefnet-portrait", "isnet-general-use", "u2net_human_seg", "u2net"):
        try:
            sess = new_session(modell); log("rembg modell", modell); break
        except Exception as e:
            log("modell nicht verfügbar", modell, e)
    exe = esrgan_exe()
    for j in jobs:
        try:
            src = TH / j["bild"]; name = j["name"]
            crop = TH / f"_{name}_crop.png"
            im0 = Image.open(src).convert("RGB")
            (im0.crop(tuple(j["box"])) if j.get("box") else im0).save(crop)
            if j.get("ohne_upscale"):
                im0.save(TH / f"_{name}_x4.png")
            up = TH / f"_{name}_x4.png"
            if exe and not j.get("ohne_upscale"):
                r = subprocess.run([str(exe), "-i", str(crop), "-o", str(up), "-n", "realesrgan-x4plus", "-s", "4"],
                                   cwd=str(exe.parent), capture_output=True, text=True)
                log("esrgan", name, r.returncode, r.stderr[-300:])
            if not up.exists():
                im = Image.open(crop); im.resize((im.width * 4, im.height * 4), Image.LANCZOS).save(up); log("esrgan fallback lanczos", name)
            big = Image.open(up).convert("RGB")
            if max(big.size) > 2400:
                s = 2400 / max(big.size); big = big.resize((int(big.width * s), int(big.height * s)), Image.LANCZOS)
            big.save(TH / f"{name}_hd.png")
            cut = remove(big, session=sess, post_process_mask=True)
            cut.save(TH / f"{name}_freigestellt.png")
            log("ok", name, big.size)
        except Exception:
            log("FEHLER", j, traceback.format_exc()[-1500:])
    log("verarbeiten fertig")


if __name__ == "__main__":
    try:
        if sys.argv[1] == "einrichten":
            einrichten()
        else:
            verarbeiten(sys.argv[2])
    except Exception:
        log("ABBRUCH", traceback.format_exc())
