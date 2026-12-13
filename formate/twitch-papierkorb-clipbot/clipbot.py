# -*- coding: utf-8 -*-
"""
Clipbot: holt die meistgesehenen Twitch-Clips der letzten Tage und macht daraus
fertige Hochformat-Videos (9:16) für TikTok / YouTube Shorts:
  - Facecam oben, Gameplay unten (bei 2 Personen: eine oben, eine unten)
  - Hook-Text in der Mitte (aus dem Clip-Titel)
  - automatische Untertitel (Spracherkennung läuft lokal auf deinem PC)
  - lange Sprechpausen werden rausgeschnitten, damit es schnell bleibt

Starten:
  python clipbot.py                 -> macht VIDEOS_PRO_LAUF neue Videos
  python clipbot.py --anzahl 5      -> macht 5 Videos
  python clipbot.py --nur-liste     -> zeigt nur, welche Clips gewählt würden
  python clipbot.py --clip LINK     -> verarbeitet genau diesen einen Clip
"""

import argparse
import datetime as dt
import json
import os
import re
import shutil
import statistics
import subprocess
import sys
import textwrap
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

BASIS = Path(__file__).resolve().parent
OHNE_FENSTER = {"creationflags": 0x08000000} if os.name == "nt" else {}   # keine schwarzen Fenster

# ============================ EINSTELLUNGEN ============================
VIDEOS_PRO_LAUF = 2        # wie viele fertige Videos pro Start
TAGE_ZURUECK = 7           # Clips aus den letzten X Tagen
MIN_DAUER = 25             # Sekunden: kürzere Clips werden ignoriert
MAX_DAUER = 60             # Sekunden: längere Videos werden gekürzt
MAX_PRO_STREAMER = 1       # höchstens so viele Videos pro Streamer und Lauf
NUR_SPRACHE = "de"         # nur deutsche Clips ("" = alle Sprachen)

WHISPER_MODELL = "small"   # Spracherkennung: "base" (schnell) / "small" / "medium" (genauer, langsamer)

PAUSE_AB = 1.2             # Sprechpausen länger als X Sekunden werden gekürzt ...
PAUSE_REST = 0.35          # ... auf diese Länge
ENDE_SCHUETZEN = 4.0       # die letzten X Sekunden werden nie geschnitten (Reaktionen!)

SCHRIFT = "Arial Black"
HOOK_BOX_FARBE = "&H00FFFFFF"   # ASS-Farbe &HAABBGGRR -> Weiß (Ersatz, falls das Titelbild nicht klappt)
HOOK_TEXT_FARBE = "&H00000000"  # Schwarz
HOOK_EMOJIS = ["\u2049\ufe0f", "\U0001F480", "\U0001F602"]   # ⁉️ 💀 😂
CAPTION_FARBE = "&H0000F0FF"    # Gelb
HOOK_GROESSE = 84                # Schriftgröße des Hook-Textes in der Mitte
CAPTION_GROESSE = 80             # Schriftgröße der Untertitel
ARBEITSDATEIEN_BEHALTEN = False
UNTERTITEL = False               # Nils 13.12.: keine Wort-Untertitel mehr, nur der große Titel
FACECAM_H = 640                  # Höhe der Facecam oben = 1/3 des Bildes (Nils 13.12. nachmittags)
GESICHT_ANTEIL = 0.42            # Tims Gesicht soll so viel der Facecam-Höhe füllen (Zoom auf ihn, mittig)
FACECAM_KI = True                # Facecam mit Real-ESRGAN hochskalieren (schärfer), braucht werkzeuge/realesrgan
KI_MODELL = "realesrgan-x4plus"  # oder "realesr-animevideov3-x4" (schneller, glatter)
KI_FPS = 30                      # Bildrate, wenn die Facecam hochskaliert wird (ganzes Video dann 30 fps)

# Musik: Dateien im Ordner "musik". Stimmung -> Teil des Dateinamens.
MUSIK = {
    "verstoerend": "Not a Human",   # gruselig / ironisch verstörend, jemand wird getrollt (Lieblingssong)
    "lustig": "Pmo",                # peinlich-lustig, jemand ist lost
    "ruhig": "Gymnop",              # ruhiger, leicht lustig
}
MUSIK_GEWICHT = {"verstoerend": 3, "lustig": 2, "ruhig": 1.5}   # für die automatische Auswahl
MUSIK_LAUTSTAERKE = 0.20         # 0.0 - 1.0 (Lautstärke der Musik unter dem Clip)
# =======================================================================

BREITE, HOEHE = 1080, 1920
OBEN_H = 760                     # Höhe des Facecam-Bereichs oben
ZOOM_UNSCHARF = 1.3              # Bildschirm-Clips ohne Facecam: so viel größer (Ränder links/rechts fallen weg)
SPLIT_H = 960                    # Höhe je Person bei 2 Personen
KAMERA_H = 980                   # Höhe des Kamera-Bereichs, wenn die Kamera das Hauptbild ist (mit Chat)
KAMERA_H_OHNE_CHAT = 1240        # ... und ohne Chat (Kamera größer)
CHAT_ANZEIGEN = False            # Chat-Fenster bei Kamera-Clips (braucht ein VOD)
CHAT_VERZOEGERUNG = 3            # Sekunden, die der Chat später reagiert

ORDNER_FERTIG = BASIS / "fertig"
ORDNER_ARBEIT = BASIS / "arbeit"
ORDNER_WARTESCHLANGE = BASIS / "warteschlange"
ORDNER_MUSIK = BASIS / "musik"
HOOKS_DATEI = ORDNER_WARTESCHLANGE / "hooks.json"
UEBERSICHT_DATEI = ORDNER_WARTESCHLANGE / "fuer_claude.txt"
VERLAUF_DATEI = BASIS / "verlauf.json"
STREAMER_DATEI = BASIS / "streamer.txt"
VORSCHAU_ORDNER = ORDNER_FERTIG / "vorschau"   # Vorschauen ohne Titel (Nutzer wählt aus)
LAUF = {"streamer": None, "von": None, "bis": None, "alle": False, "min_dauer": None, "ohne_titel": False}


LOG_DATEI = BASIS / "log.txt"


def info(text=""):
    print(text, flush=True)
    try:
        with open(LOG_DATEI, "a", encoding="utf-8") as f:
            f.write(f"{dt.datetime.now():%H:%M:%S} {text}\n")
    except Exception:
        pass


def abbruch(text):
    info("\nFEHLER: " + text)
    sys.exit(1)


# ----------------------------------------------------------------- Prüfung
def pruefe_werkzeuge():
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        abbruch("ffmpeg wurde nicht gefunden.\n"
                "  -> In PowerShell: winget install Gyan.FFmpeg\n"
                "  -> Danach PowerShell schließen und neu öffnen.")
    for modul, paket in (("requests", "requests"), ("yt_dlp", "yt-dlp")):
        try:
            __import__(modul)
        except ImportError:
            abbruch(f"Python-Paket '{paket}' fehlt. Starte einmal installieren.bat")
    try:
        import faster_whisper  # noqa: F401
    except ImportError:
        info("WARNUNG: faster-whisper fehlt -> Videos bekommen KEINE Untertitel. (installieren.bat ausführen)")
    try:
        import PIL  # noqa: F401
    except ImportError:
        info("Installiere Pillow (für Titel mit Emojis) ...")
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "pillow"], capture_output=True, **OHNE_FENSTER)
    try:
        import cv2  # noqa: F401
    except ImportError:
        info("WARNUNG: opencv fehlt -> keine Facecam-Erkennung. (installieren.bat ausführen)")


def lade_zugangsdaten():
    """Akzeptiert 'TWITCH_CLIENT_ID=..', 'Client-ID: ..' oder einfach zwei Zeilen (ID, dann Secret)."""
    cid = sec = ""
    nackt = []
    for name in ("zugangsdaten.txt", "zugangsdaten.txt.txt", ".env"):
        pfad = BASIS / name
        if not pfad.is_file():
            continue
        for zeile in pfad.read_text(encoding="utf-8-sig", errors="replace").splitlines():
            zeile = zeile.strip()
            if not zeile or zeile.startswith("#"):
                continue
            m = re.match(r"^([A-Za-z_\- ]+?)\s*[=:]\s*(.+)$", zeile)
            if m:
                k, v = m.group(1).upper(), m.group(2).strip().strip('"').strip("'")
                if "SECRET" in k:
                    sec = v
                elif "ID" in k:
                    cid = v
                continue
            nackt.append(zeile.strip('"').strip("'"))
        break
    if not cid and nackt:
        cid = nackt.pop(0)
    if not sec and nackt:
        sec = nackt.pop(0)
    if not cid or not sec or "deine" in cid.lower() or "dein" in sec.lower():
        abbruch("In zugangsdaten.txt fehlen Client-ID und/oder Secret.\n"
                "  Format (zwei Zeilen):\n  TWITCH_CLIENT_ID=abc...\n  TWITCH_CLIENT_SECRET=xyz...")
    return cid, sec


def lade_streamer():
    if not STREAMER_DATEI.is_file():
        abbruch("streamer.txt fehlt.")
    logins = []
    for zeile in STREAMER_DATEI.read_text(encoding="utf-8-sig", errors="replace").splitlines():
        zeile = zeile.split("#", 1)[0].strip().lower()
        zeile = re.sub(r"^(https?://)?(www\.)?twitch\.tv/", "", zeile).strip("/ ")
        if zeile and zeile not in logins:
            logins.append(zeile)
    if not logins:
        abbruch("streamer.txt ist leer.")
    return logins


def lade_verlauf():
    if VERLAUF_DATEI.is_file():
        try:
            return json.loads(VERLAUF_DATEI.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {}


def speichere_verlauf(verlauf):
    VERLAUF_DATEI.write_text(json.dumps(verlauf, indent=1, ensure_ascii=False), encoding="utf-8")


# ------------------------------------------------------------------ Twitch
class Twitch:
    API = "https://api.twitch.tv/helix/"

    def __init__(self, client_id, secret):
        import requests
        self.s = requests.Session()
        r = self.s.post("https://id.twitch.tv/oauth2/token",
                        data={"client_id": client_id, "client_secret": secret,
                              "grant_type": "client_credentials"}, timeout=30)
        if r.status_code != 200:
            abbruch("Twitch hat die Zugangsdaten abgelehnt. Prüfe Client-ID und Secret in zugangsdaten.txt.\n"
                    f"  Antwort von Twitch: {r.text[:200]}")
        self.s.headers.update({"Client-Id": client_id,
                               "Authorization": "Bearer " + r.json()["access_token"]})

    def get(self, pfad, params):
        r = self.s.get(self.API + pfad, params=params, timeout=30)
        r.raise_for_status()
        return r.json()

    def nutzer(self, logins):
        ergebnis = {}
        for i in range(0, len(logins), 100):
            daten = self.get("users", [("login", l) for l in logins[i:i + 100]])
            for u in daten.get("data", []):
                ergebnis[u["login"].lower()] = u
        return ergebnis

    def clips(self, broadcaster_id, start, ende, maximal=1000):
        alle, cursor = [], None
        while len(alle) < maximal:
            params = {"broadcaster_id": broadcaster_id, "started_at": start, "ended_at": ende, "first": 100}
            if cursor:
                params["after"] = cursor
            antwort = self.get("clips", params)
            alle += antwort.get("data", [])
            cursor = (antwort.get("pagination") or {}).get("cursor")
            if not cursor or not antwort.get("data"):
                break
        return alle

    def chat(self, video_id, von, bis):
        """Chat-Nachrichten aus dem VOD (inoffizielle Twitch-Schnittstelle, kann sich ändern)."""
        import requests
        nachrichten, cursor = [], None
        for _ in range(40):
            var = {"videoID": str(video_id)}
            if cursor:
                var["cursor"] = cursor
            else:
                var["contentOffsetSeconds"] = max(int(von), 0)
            body = [{"operationName": "VideoCommentsByOffsetOrCursor", "variables": var,
                     "extensions": {"persistedQuery": {"version": 1, "sha256Hash":
                                    "b70a3591ff0f4e0313d126c6a1502d79a1c02baebb288227c582044aa76adf6a"}}}]
            r = requests.post("https://gql.twitch.tv/gql", json=body, timeout=20,
                              headers={"Client-Id": "kimne78kx3ncx6brgo4mv6wki5h1ko"})
            r.raise_for_status()
            antwort = r.json()[0]
            if antwort.get("errors"):
                raise RuntimeError(str(antwort["errors"])[:200])
            kommentare = (((antwort.get("data") or {}).get("video") or {}).get("comments") or {})
            kanten = kommentare.get("edges") or []
            if not kanten:
                break
            for k in kanten:
                n = k.get("node") or {}
                msg = n.get("message") or {}
                text = "".join((f or {}).get("text", "") for f in (msg.get("fragments") or []))
                name = (n.get("commenter") or {}).get("displayName") or "?"
                nachrichten.append((float(n.get("contentOffsetSeconds") or 0), name, msg.get("userColor"), text))
            if nachrichten[-1][0] > bis or not (kommentare.get("pageInfo") or {}).get("hasNextPage"):
                break
            cursor = kanten[-1].get("cursor")
            if not cursor:
                break
        return [m for m in nachrichten if von <= m[0] <= bis]

    def clip(self, clip_id):
        daten = self.get("clips", {"id": clip_id}).get("data", [])
        return daten[0] if daten else None


def rfc3339(zeit):
    return zeit.strftime("%Y-%m-%dT%H:%M:%SZ")


def sammle_kandidaten(tw, logins, verlauf):
    jetzt = dt.datetime.now(dt.timezone.utc)
    start, ende = rfc3339(jetzt - dt.timedelta(days=TAGE_ZURUECK)), rfc3339(jetzt)
    if LAUF["von"]:   # fester Zeitraum (deutsche Zeit, "bis" ist der letzte Tag inklusive)
        tz = dt.timezone(dt.timedelta(hours=1))
        v = dt.datetime.fromisoformat(LAUF["von"]).replace(tzinfo=tz)
        b = dt.datetime.fromisoformat(LAUF["bis"]).replace(tzinfo=tz) + dt.timedelta(days=1)
        start, ende = rfc3339(v.astimezone(dt.timezone.utc)), rfc3339(b.astimezone(dt.timezone.utc))
        info(f"Zeitraum: {start} bis {ende}")
    nutzer = tw.nutzer(logins)
    unbekannt = [l for l in logins if l not in nutzer]
    if unbekannt:
        info("Diese Namen gibt es auf Twitch nicht (in streamer.txt prüfen): " + ", ".join(unbekannt))
    kandidaten = []
    for login, u in nutzer.items():
        try:
            clips = tw.clips(u["id"], start, ende)
        except Exception as e:
            info(f"  Clips von {login} konnten nicht geladen werden: {e}")
            continue
        for c in clips:
            if c["id"] in verlauf:
                continue
            if float(c.get("duration") or 0) < (LAUF["min_dauer"] or MIN_DAUER):
                continue
            if NUR_SPRACHE and c.get("language") and c["language"] != NUR_SPRACHE:
                continue
            c["_login"] = login
            kandidaten.append(c)
    kandidaten.sort(key=lambda c: c.get("view_count", 0), reverse=True)
    info(f"{len(nutzer)} Streamer geprüft, {len(kandidaten)} passende neue Clips gefunden.")
    return kandidaten


def clip_id_aus_link(link):
    m = re.search(r"(?:clips\.twitch\.tv/|/clip/)([A-Za-z0-9_-]+)", link)
    return m.group(1) if m else link.strip()


# --------------------------------------------------------- Video-Werkzeuge
def ffmpeg(args, cwd=None):
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"] + args
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace", **OHNE_FENSTER)
    if r.returncode != 0:
        raise RuntimeError("ffmpeg-Fehler: " + r.stderr.strip()[-800:])


def probe(pfad):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0",
                        "-show_entries", "stream=width,height:format=duration", "-of", "json", str(pfad)],
                       capture_output=True, text=True, check=True, **OHNE_FENSTER)
    d = json.loads(r.stdout)
    s = d["streams"][0]
    return int(s["width"]), int(s["height"]), float(d["format"]["duration"])


def lade_herunter(url, ziel):
    r = subprocess.run([sys.executable, "-m", "yt_dlp", "-q", "--no-warnings", "--no-part",
                        "-f", "best[ext=mp4]/best", "-o", str(ziel), url],
                       capture_output=True, text=True, encoding="utf-8", errors="replace", **OHNE_FENSTER)
    if r.returncode != 0 or not Path(ziel).is_file():
        raise RuntimeError("Download fehlgeschlagen: " + (r.stderr or r.stdout).strip()[-400:])


_modell = None


def transkribiere(pfad):
    """Gibt eine Liste von (start, ende, wort) zurück."""
    global _modell
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        return []
    if _modell is None:
        info("  Lade Spracherkennung (beim allerersten Mal wird das Modell heruntergeladen, dauert etwas) ...")
        _modell = WhisperModel(WHISPER_MODELL, device="cpu", compute_type="int8")
    import numpy as np
    roh = subprocess.run(["ffmpeg", "-v", "error", "-i", str(pfad), "-vn", "-ac", "1", "-ar", "16000",
                          "-f", "f32le", "-"], capture_output=True, check=True, **OHNE_FENSTER).stdout
    audio = np.frombuffer(roh, dtype=np.float32).copy()
    segmente, _ = _modell.transcribe(audio, language=NUR_SPRACHE or None,
                                     word_timestamps=True, vad_filter=True)
    woerter = []
    for seg in segmente:
        for w in (seg.words or []):
            t = w.word.strip()
            if t:
                woerter.append((float(w.start), float(w.end), t))
    return woerter


# ------------------------------------------------------------- Schnittplan
def schnittplan(woerter, dauer):
    """Liste von (start, ende) Abschnitten, die behalten werden."""
    ende_max = min(dauer, MAX_DAUER) if not woerter else dauer
    if not woerter:
        return [(0.0, ende_max)]
    schutz_ab = dauer - ENDE_SCHUETZEN
    plan, start, letztes_ende = [], 0.0, 0.0
    for s, e, _ in woerter:
        if s - letztes_ende > PAUSE_AB and letztes_ende < schutz_ab:
            plan.append((start, letztes_ende + PAUSE_REST / 2))
            start = max(s - PAUSE_REST / 2, 0.0)
        letztes_ende = max(letztes_ende, e)
    plan.append((start, dauer))
    plan = [(a, b) for a, b in plan if b - a >= 0.15]
    laenge = sum(b - a for a, b in plan)
    if laenge < MIN_DAUER:            # zu viel geschnitten -> lieber Original
        plan = [(0.0, dauer)]
    # auf MAX_DAUER kürzen (hinten abschneiden)
    gekuerzt, summe = [], 0.0
    for a, b in plan:
        if summe + (b - a) > MAX_DAUER:
            gekuerzt.append((a, a + (MAX_DAUER - summe)))
            break
        gekuerzt.append((a, b))
        summe += b - a
    return gekuerzt


def zeit_neu(t, plan):
    versatz = 0.0
    for a, b in plan:
        if t < a:
            return versatz
        if t <= b:
            return versatz + (t - a)
        versatz += b - a
    return versatz


def schneide(quelle, plan, ziel):
    teile, labels = [], ""
    for i, (a, b) in enumerate(plan):
        teile.append(f"[0:v]trim=start={a:.3f}:end={b:.3f},setpts=PTS-STARTPTS[v{i}]")
        teile.append(f"[0:a]atrim=start={a:.3f}:end={b:.3f},asetpts=PTS-STARTPTS[a{i}]")
        labels += f"[v{i}][a{i}]"
    fc = ";".join(teile) + f";{labels}concat=n={len(plan)}:v=1:a=1[v][a]"
    ffmpeg(["-i", str(quelle), "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-c:a", "aac", "-b:a", "192k", str(ziel)])


# ---------------------------------------------------------- Gesichter/Layout
def finde_gesichter(video, W, H, proben=30):
    """Sucht Gesichter, die in vielen Bildern an derselben Stelle sind (Facecams)."""
    try:
        import cv2
    except ImportError:
        return []
    kaskade = os.path.join(getattr(getattr(cv2, "data", None), "haarcascades", ""),
                           "haarcascade_frontalface_default.xml")
    if not os.path.isfile(kaskade):
        info("  WARNUNG: Gesichtserkennung nicht verfügbar (opencv-python Version 4 installieren).")
        return []
    erkenner = cv2.CascadeClassifier(kaskade)
    cap = cv2.VideoCapture(str(video))
    gesamt = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) or 1
    funde, genutzt = [], 0
    for i in range(proben):
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(gesamt * (i + 0.5) / proben))
        ok, bild = cap.read()
        if not ok:
            continue
        genutzt += 1
        faktor = 960.0 / bild.shape[1]
        klein = cv2.resize(bild, (960, int(bild.shape[0] * faktor)))
        grau = cv2.equalizeHist(cv2.cvtColor(klein, cv2.COLOR_BGR2GRAY))
        mind = max(24, int(klein.shape[0] * 0.04))
        for (x, y, w, h) in erkenner.detectMultiScale(grau, 1.1, 6, minSize=(mind, mind)):
            funde.append((i, (x + w / 2) / faktor, (y + h / 2) / faktor, w / faktor, h / faktor))
    cap.release()
    if not genutzt:
        return []
    gruppen = []
    for (i, cx, cy, w, h) in funde:
        for g in gruppen:
            if abs(g["cx"] - cx) < 0.12 * W and abs(g["cy"] - cy) < 0.15 * H and 0.5 < w / g["w"] < 2.0:
                g["punkte"].append((cx, cy, w, h))
                g["bilder"].add(i)
                n = len(g["punkte"])
                g["cx"] += (cx - g["cx"]) / n
                g["cy"] += (cy - g["cy"]) / n
                g["w"] += (w - g["w"]) / n
                break
        else:
            gruppen.append({"cx": cx, "cy": cy, "w": w, "punkte": [(cx, cy, w, h)], "bilder": {i}})
    stabil = []
    for g in gruppen:
        anteil = len(g["bilder"]) / genutzt
        if anteil >= 0.35:
            p = g["punkte"]
            stabil.append({"cx": statistics.median(q[0] for q in p), "cy": statistics.median(q[1] for q in p),
                           "w": statistics.median(q[2] for q in p), "h": statistics.median(q[3] for q in p),
                           "anteil": anteil})
    stabil.sort(key=lambda g: g["anteil"], reverse=True)
    return stabil[:2]


def gesicht_in_cam(video, cam, proben=30):
    """Median-Mitte und -Größe des Gesichts innerhalb der Facecam-Box (Pixel im Quellbild) oder None."""
    try:
        import cv2
    except ImportError:
        return None
    kaskade = os.path.join(getattr(getattr(cv2, "data", None), "haarcascades", ""), "haarcascade_frontalface_default.xml")
    if not os.path.isfile(kaskade):
        return None
    erkenner = cv2.CascadeClassifier(kaskade)
    x0, y0, x1, y1 = [int(v) for v in cam]
    cap = cv2.VideoCapture(str(video))
    gesamt = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) or 1
    funde = []
    for i in range(proben):
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(gesamt * (i + 0.5) / proben))
        ok, bild = cap.read()
        if not ok:
            continue
        teil = bild[y0:y1, x0:x1]
        if teil.size == 0:
            continue
        f = 640.0 / teil.shape[1]
        gross = cv2.resize(teil, (640, int(teil.shape[0] * f)))
        grau = cv2.equalizeHist(cv2.cvtColor(gross, cv2.COLOR_BGR2GRAY))
        treffer = erkenner.detectMultiScale(grau, 1.1, 5, minSize=(int(gross.shape[0] * 0.18),) * 2)
        if len(treffer):
            x, y, w, h = max(treffer, key=lambda t: t[2] * t[3])
            funde.append((x0 + (x + w / 2) / f, y0 + (y + h / 2) / f, h / f))
    cap.release()
    if len(funde) < 4:
        return None
    return tuple(statistics.median(q[k] for q in funde) for k in range(3))


def zoom_auf_gesicht(cam, gesicht, seitenverh, W, H):
    """Ausschnitt in der Facecam: Tim mittig und groß (Gesicht ~GESICHT_ANTEIL der Höhe)."""
    x0, y0, x1, y1 = cam
    cx, cy, fh = gesicht
    ch = min(max(fh / GESICHT_ANTEIL, (y1 - y0) * 0.5), y1 - y0)
    cw = ch * seitenverh
    if cw > x1 - x0:
        cw = x1 - x0
        ch = cw / seitenverh
    mx = min(max(cx, x0 + cw / 2), x1 - cw / 2)
    my = min(max(cy + 0.08 * ch, y0 + ch / 2), y1 - ch / 2)
    return ausschnitt(mx, my, cw, ch, W, H)


def gerade(x, minimum=2):
    return max(minimum, int(x) // 2 * 2)


def ausschnitt(mx, my, cw, ch, W, H):
    cw, ch = min(cw, W), min(ch, H)
    x = min(max(mx - cw / 2, 0), W - cw)
    y = min(max(my - ch / 2, 0), H - ch)
    return gerade(cw), gerade(ch), gerade(x, 0), gerade(y, 0)


def um_gesicht(g, seitenverh, faktor, W, H):
    cw = max(g["w"] * faktor, 160)
    ch = cw / seitenverh
    if ch > H:
        ch, cw = H, H * seitenverh
    if cw > W:
        cw, ch = W, W / seitenverh
    return ausschnitt(g["cx"], g["cy"] + 0.12 * ch, cw, ch, W, H)


def plane_layout(gesichter, W, H):
    if not gesichter:
        return {"typ": "unscharf"}
    if len(gesichter) >= 2:
        g1, g2 = sorted(gesichter[:2], key=lambda g: (g["cx"], g["cy"]))
        sv = BREITE / SPLIT_H
        return {"typ": "zwei_personen", "oben": um_gesicht(g1, sv, 3.0, W, H), "unten": um_gesicht(g2, sv, 3.0, W, H)}
    g = gesichter[0]
    mittig = abs(g["cx"] - W / 2) < 0.2 * W
    if g["h"] > 0.20 * H or (mittig and g["h"] > 0.09 * H):   # Kamera ist das Hauptbild (Just Chatting / IRL)
        # Kamera ist das Hauptbild: Streamer groß über das ganze Hochformat
        ch = min(0.86 * H, H)                      # unten die Untertitel-Leiste des Streamers abschneiden
        cw = ch * 9 / 16
        y = min(max(g["cy"] - 0.42 * ch, 0), max(0.86 * H - ch, 0))
        x = min(max(g["cx"] - cw / 2, 0), W - cw)
        crop = (gerade(cw), gerade(ch), gerade(x, 0), gerade(y, 0))
        faktor = HOEHE / crop[1]
        return {"typ": "kamera", "oben": crop,
                "gesicht_unten": int((g["cy"] + g["h"] * 0.6 - crop[3]) * faktor)}
    oben = um_gesicht(g, BREITE / OBEN_H, 3.4, W, H)
    sv_unten = BREITE / (HOEHE - OBEN_H)
    gh = H
    gw = gh * sv_unten
    unten = ausschnitt(W / 2, H / 2, gw, gh, W, H)
    return {"typ": "facecam", "oben": oben, "unten": unten}


def _bereich_px(box, W, H):
    x0, y0, x1, y1 = [float(v) for v in box]
    if max(x0, y0, x1, y1) <= 1.0:                       # Anteile 0..1 -> Pixel
        x0, x1, y0, y1 = x0 * W, x1 * W, y0 * H, y1 * H
    x0, x1 = sorted((max(0, x0), min(W, x1)))
    y0, y1 = sorted((max(0, y0), min(H, y1)))
    return x0, y0, x1, y1


def _fuellen(box, seitenverh, W, H):
    """Größter Ausschnitt mit dem Seitenverhältnis, der in box passt (mittig)."""
    x0, y0, x1, y1 = box
    bw, bh = x1 - x0, y1 - y0
    if bw / bh > seitenverh:
        cw, ch = bh * seitenverh, bh
    else:
        cw, ch = bw, bw / seitenverh
    return ausschnitt((x0 + x1) / 2, (y0 + y1) / 2, cw, ch, W, H)


def layout_von_claude(eintrag, W, H, gesicht=None):
    """Layout aus hooks.json: 'layout': 'facecam' mit 'cam' (+ 'inhalt'), 'kamera' mit 'cam', oder 'unscharf'."""
    art = eintrag.get("layout")
    if art in ("unscharf", "kamera_aus"):
        return {"typ": "unscharf"}
    if art == "facecam" and eintrag.get("cam"):
        cam = _bereich_px(eintrag["cam"], W, H)
        seitenverh = (cam[2] - cam[0]) / max(cam[3] - cam[1], 1)
        oben_h = int(min(max(float(eintrag.get("cam_hoehe") or FACECAM_H), 600), 1100)) // 2 * 2
        inhalt = _bereich_px(eintrag.get("inhalt") or [0, 0, 1, 1], W, H)
        oben = zoom_auf_gesicht(cam, gesicht, BREITE / oben_h, W, H) if gesicht else _fuellen(cam, BREITE / oben_h, W, H)
        return {"typ": "facecam", "oben_h": oben_h,
                "oben": oben,
                "unten": _fuellen(inhalt, BREITE / (HOEHE - oben_h), W, H)}
    if art == "kamera" and eintrag.get("cam"):
        x0, y0, x1, y1 = _bereich_px(eintrag["cam"], W, H)
        band = int(eintrag.get("band") or 0) // 2 * 2   # Balken oben für den Titel (Pixel), damit er nichts verdeckt
        seitenverh = BREITE / (HOEHE - band)
        ch = min(H, max((y1 - y0) * 1.1, (x1 - x0) / seitenverh * 0.9))
        cw = ch * seitenverh
        crop = ausschnitt((x0 + x1) / 2, (y0 + y1) / 2, cw, ch, W, H)
        faktor = (HOEHE - band) / crop[1]
        gesicht = eintrag.get("gesicht_unten")          # Anteil 0..1 im Quellbild, optional
        y_g = float(gesicht) * H if gesicht else y0 + 0.55 * (y1 - y0)
        return {"typ": "kamera", "oben": crop, "band": band, "gesicht_unten": int(band + (y_g - crop[3]) * faktor)}
    return None


def bereich_mitte(layout, W, H):
    """y-Position, an der der Hook-Text sitzt (Nahtstelle bzw. über dem Video)."""
    typ = layout["typ"]
    if typ == "facecam":
        return layout.get("oben_h", OBEN_H)
    if typ == "zwei_personen":
        return SPLIT_H
    if typ == "vollbild":
        return 520
    vh = BREITE * H / W * ZOOM_UNSCHARF
    return int((HOEHE - vh) / 2 - 40)


def filter_fuer(layout, W, H, ass_name):
    typ = layout["typ"]
    if typ in ("facecam", "zwei_personen"):
        h1 = layout.get("oben_h", OBEN_H) if typ == "facecam" else SPLIT_H
        (a, b, c, d), (e, f, g, h) = layout["oben"], layout["unten"]
        return (f"[0:v]split=2[o][u];[o]crop={a}:{b}:{c}:{d},scale={BREITE}:{h1}:flags=lanczos,unsharp=5:5:0.6,setsar=1[top];"
                f"[u]crop={e}:{f}:{g}:{h},scale={BREITE}:{HOEHE - h1}:flags=lanczos,setsar=1[bot];"
                f"[top][bot]vstack=inputs=2,ass={ass_name}[v]")
    if typ == "kamera":
        a, b, c, d = layout["oben"]
        band = layout.get("band") or 0
        if not band:
            return f"[0:v]crop={a}:{b}:{c}:{d},scale={BREITE}:{HOEHE}:flags=lanczos,setsar=1,ass={ass_name}[v]"
        return (f"[0:v]split=2[h][o];[h]scale={BREITE}:{HOEHE}:force_original_aspect_ratio=increase,"
                f"crop={BREITE}:{HOEHE},boxblur=30:2,eq=brightness=-0.3[bg];"
                f"[o]crop={a}:{b}:{c}:{d},scale={BREITE}:{HOEHE - band}:flags=lanczos,setsar=1[k];"
                f"[bg][k]overlay=0:{band},ass={ass_name}[v]")
    if typ == "vollbild":
        a, b, c, d = layout["crop"]
        return f"[0:v]crop={a}:{b}:{c}:{d},scale={BREITE}:{HOEHE},setsar=1,ass={ass_name}[v]"
    return (f"[0:v]split=2[h][f];[h]scale={BREITE}:{HOEHE}:force_original_aspect_ratio=increase,"
            f"crop={BREITE}:{HOEHE},boxblur=25:2,eq=brightness=-0.12[bg];"
            f"[f]scale={int(BREITE * ZOOM_UNSCHARF) // 2 * 2}:-2,crop={BREITE}:ih,setsar=1[fg];"
            f"[bg][fg]overlay=(W-w)/2:(H-h)/2,ass={ass_name}[v]")


# ---------------------------------------------------------------- Texte
def saeubern(text):
    text = re.sub(r"[^\w\s.,!?\-'\"&%:;()#+/]", "", text or "")
    return re.sub(r"\s+", " ", text).strip()


def ass_text(text):
    return text.replace("\\", "").replace("{", "(").replace("}", ")")


def ass_zeit(t):
    cs = int(round(max(t, 0) * 100))
    return f"{cs // 360000}:{(cs // 6000) % 60:02d}:{(cs // 100) % 60:02d}.{cs % 100:02d}"


def hook_aus_titel(clip):
    titel = saeubern(clip.get("title", ""))
    schlecht = (len(titel) < 8 or " " not in titel or re.search(r"(?i)clip by|^test|^clip\b", titel))
    if schlecht:
        titel = f"{clip.get('broadcaster_name', '')} kann es nicht fassen"
    return titel


def hook_zeilen(text, skala=1.0):
    zeilen = textwrap.wrap(saeubern(text).upper(), width=int(18 / skala))
    if len(zeilen) > 4:
        zeilen = zeilen[:4]
        zeilen[-1] = zeilen[-1].rstrip(".,!? ") + "..."
    return zeilen


def caption_bloecke(woerter, plan):
    bloecke, akt = [], []
    for s, e, t in woerter:
        if akt and (len(akt) >= 3 or len(" ".join(x[2] for x in akt)) + len(t) > 16 or s - akt[-1][1] > 0.5):
            bloecke.append(akt)
            akt = []
        akt.append((s, e, t))
        if re.search(r"[.!?,]$", t):
            bloecke.append(akt)
            akt = []
    if akt:
        bloecke.append(akt)
    events = []
    for j, b in enumerate(bloecke):
        st, en = zeit_neu(b[0][0], plan), zeit_neu(b[-1][1], plan)
        if j + 1 < len(bloecke):
            naechst = zeit_neu(bloecke[j + 1][0][0], plan)
            if naechst - en < 0.4:
                en = naechst
        en = max(en, st + 0.25)
        text = saeubern(" ".join(x[2] for x in b)).upper().rstrip(".,")
        if text:
            events.append((st, en, ass_text(text)))
    return events


def ass_farbe(hexfarbe, name):
    if not hexfarbe or not re.match(r"^#[0-9A-Fa-f]{6}$", hexfarbe):
        palette = ["#FF4500", "#1E90FF", "#00FF7F", "#FF69B4", "#DAA520", "#9ACD32", "#B22222", "#5F9EA0"]
        hexfarbe = palette[sum(map(ord, name)) % len(palette)]
    return f"&H00{hexfarbe[5:7]}{hexfarbe[3:5]}{hexfarbe[1:3]}&"


def chat_events(chat, oben, dauer):
    """Chat-Fenster: dunkler Kasten, neueste Nachricht unten."""
    if not chat:
        return []
    unten = HOEHE - 30
    if unten - oben < 160:
        return []
    ev = [f"Dialogue: 0,{ass_zeit(0)},{ass_zeit(dauer)},Chat,,0,0,0,,"
          f"{{\\an7\\pos(30,{oben})\\p1\\1c&H000000&\\1a&H50&\\bord0\\shad0}}"
          f"m 0 0 l 1020 0 l 1020 {unten - oben} l 0 {unten - oben}{{\\p0}}",
          f"Dialogue: 1,{ass_zeit(0)},{ass_zeit(dauer)},Chat,,0,0,0,,"
          f"{{\\an7\\pos(60,{oben + 14})\\fs30\\1c&HFF4691&}}TWITCH-CHAT"]
    max_zeilen = max(int((unten - oben - 70) / 50), 1)
    zeilen = []
    for t, name, farbe, text in chat:
        text = saeubern(text)
        if not text:
            continue
        rest = 44 - len(name)
        if len(text) > rest:
            text = text[:max(rest - 1, 3)] + "…"
        zeilen.append((max(t, 0.0), f"{{\\1c{ass_farbe(farbe, name)}}}{ass_text(name)}: {{\\1c&HFFFFFF&}}{ass_text(text)}"))
    zeilen.sort(key=lambda z: z[0])
    for k, (t, _) in enumerate(zeilen):
        ende = zeilen[k + 1][0] if k + 1 < len(zeilen) else dauer
        if ende <= t:
            continue
        sichtbar = [z[1] for z in zeilen[max(0, k - max_zeilen + 1):k + 1]]
        ev.append(f"Dialogue: 1,{ass_zeit(t)},{ass_zeit(ende)},Chat,,0,0,0,,"
                  f"{{\\an1\\pos(60,{unten - 18})}}" + r"\N".join(sichtbar))
    return ev


# ---------------------------------------------------------------- Titelbild (weiße Box + Emojis)
ORDNER_EMOJI = BASIS / "emoji"


def _schrift(namen, groesse):
    from PIL import ImageFont
    ordner = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts"
    for n in namen:
        for p in (ordner / n, Path(n)):
            if p.is_file():
                try:
                    return ImageFont.truetype(str(p), groesse)
                except Exception:
                    pass
    return None


def _bunt(bild):
    px = list(bild.convert("RGBA").getdata())
    farbig = sum(1 for r, g, b, a in px if a > 100 and max(r, g, b) - min(r, g, b) > 60)
    return farbig > 30


def lade_emojis(groesse):
    from PIL import Image, ImageDraw
    # 1. Windows-Emojis (Segoe UI Emoji) bzw. Noto Color Emoji
    for name, feste_groesse in (("seguiemj.ttf", None), ("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)):
        try:
            schrift = _schrift([name], feste_groesse or groesse)
            if not schrift:
                continue
            bilder = []
            for e in HOOK_EMOJIS:
                gr = feste_groesse or groesse
                b = Image.new("RGBA", (gr * 2, gr * 2), (0, 0, 0, 0))
                ImageDraw.Draw(b).text((gr // 2, gr // 2), e, font=schrift, embedded_color=True)
                b = b.crop(b.getbbox()) if b.getbbox() else b
                if b.height != groesse:
                    b = b.resize((max(1, round(b.width * groesse / b.height)), groesse), Image.LANCZOS)
                bilder.append(b)
            sichtbar = all(b.getbbox() for b in bilder)
            if sichtbar and sum(_bunt(b) for b in bilder) >= 2:   # 💀 ist fast nur weiß/grau
                return bilder
        except Exception:
            pass
    # 2. Twemoji (einmal herunterladen und merken)
    try:
        import urllib.request
        ORDNER_EMOJI.mkdir(exist_ok=True)
        bilder = []
        for e in HOOK_EMOJIS:
            code = "-".join(f"{ord(z):x}" for z in e if z != "\ufe0f")
            datei = ORDNER_EMOJI / f"{code}.png"
            if not datei.is_file():
                urllib.request.urlretrieve(f"https://cdn.jsdelivr.net/gh/jdecked/twemoji@latest/assets/72x72/{code}.png", datei)
            b = Image.open(datei).convert("RGBA")
            bilder.append(b.resize((round(b.width * groesse / b.height), groesse), Image.LANCZOS))
        return bilder
    except Exception:
        return []


TITEL_MAX_BREITE = 860   # Titel schmal halten (Pixel von 1080)
TITEL_MAX_ZEILEN = 2     # Nils 13.12. abends: höchstens 2 Textzeilen, Emojis als eigene 3. Zeile
TITEL_UEBERLAPP = 0      # Titel beginnt genau unter der Facecam-Linie (Nils 13.12. abends)
TITEL_GROESSEN = (72, 66, 60, 56, 52, 48, 44)   # kleiner als früher (84)


def _titel_umbruch(woerter, n, breite):
    """Wörter auf n Zeilen verteilen, sodass die breiteste Zeile möglichst schmal ist."""
    import itertools
    if n == 1:
        return [" ".join(woerter)]
    bestes, beste_b = None, 1e9
    for schnitte in itertools.combinations(range(1, len(woerter)), n - 1):
        teile = [" ".join(woerter[a:b]) for a, b in zip((0,) + schnitte, schnitte + (len(woerter),))]
        b = max(breite(t, i == n - 1) for i, t in enumerate(teile))
        b += 400 * sum(1 for t in teile if len(t) < 5)      # kein einzelnes Mini-Wort allein in einer Zeile
        if b < beste_b:
            bestes, beste_b = teile, b
    return bestes


def hook_bild(text, pfad, skala=1.0):
    """Weiße Boxen mit schwarzer Schrift, insgesamt höchstens 3 Zeilen, schmal.
    2 Textzeilen -> ⁉️💀😂 als eigene 3. Zeile; braucht der Text 3 Zeilen -> Emojis hinten an der 3. Zeile."""
    try:
        from PIL import Image, ImageDraw
    except ImportError:
        return None
    woerter = saeubern(text).upper().split()
    if not woerter:
        return None
    fonts = ["ariblk.ttf", "arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
    wahl = None
    for eigene_zeile, n_max, groessen in ((True, 2, (72, 66, 60, 56, 52, 48, 44)), (False, 3, (60, 56, 52, 48, 44))):
        for gr in [int(g * skala) for g in groessen]:
            schrift = _schrift(fonts, gr)
            if not schrift:
                return None
            emojis = lade_emojis(gr)
            ew = sum(e.width for e in emojis) + 8 * max(len(emojis) - 1, 0)
            textb = lambda t, s_=schrift: s_.getbbox(t)[2] - s_.getbbox(t)[0]
            breite = lambda t, letzte, tb=textb, ew_=ew, eig=eigene_zeile: tb(t) + ((16 + ew_) if (letzte and not eig and ew_) else 0)
            for n in range(1, min(n_max, len(woerter)) + 1):
                if not eigene_zeile and n < 3:
                    continue
                z = _titel_umbruch(woerter, n, breite)
                waise = n > 1 and any(len(t) < 5 for t in z)
                if not waise and max(breite(t, i == len(z) - 1) for i, t in enumerate(z)) <= TITEL_MAX_BREITE:
                    wahl = (z, gr, schrift, emojis, eigene_zeile, textb, breite)
                    break
            if wahl:
                break
        if wahl:
            break
    if not wahl:   # sehr langer Titel: kleinste Schrift, 3 Zeilen, notfalls breiter
        z = _titel_umbruch(woerter, min(3, len(woerter)), breite)
        wahl = (z, gr, schrift, emojis, False, textb, breite)
    zeilen, gr, schrift, emojis, eigene_zeile, textb, breite = wahl
    pad_x, pad_y, zh = int(20 * gr / 72), int(10 * gr / 72), int(gr * 1.22)
    emoji_h = (max(e.height for e in emojis) + 10) if (emojis and eigene_zeile) else 0
    hoehe = len(zeilen) * zh + 2 * pad_y + emoji_h + 6
    bild = Image.new("RGBA", (BREITE, hoehe), (0, 0, 0, 0))
    zeichnen = ImageDraw.Draw(bild)
    posen = []
    for i, z in enumerate(zeilen):
        letzte = i == len(zeilen) - 1
        gesamt = breite(z, letzte)
        x0, y0 = (BREITE - gesamt) // 2, pad_y + i * zh
        zeichnen.rounded_rectangle([x0 - pad_x, y0 - 4, x0 + gesamt + pad_x, y0 + zh + 4], radius=14, fill="white")
        posen.append((x0, y0, z))
    for x0, y0, z in posen:
        oben = schrift.getbbox(z)[1]
        zeichnen.text((x0, y0 + (zh - gr) // 2 - oben // 2), z, font=schrift, fill="black")
    if emojis:
        if eigene_zeile:
            gesamt = sum(e.width for e in emojis) + 8 * (len(emojis) - 1)
            x, y = (BREITE - gesamt) // 2, pad_y + len(zeilen) * zh + 10
        else:
            x0, y0, z = posen[-1]
            x, y = x0 + textb(z) + 16, y0 + (zh - emojis[0].height) // 2
        for e in emojis:
            bild.alpha_composite(e, (int(x), int(y)))
            x += e.width + 8
    bild.save(pfad)
    return hoehe


def schreibe_ass(pfad, hook, captions, layout, W, H, dauer, chat=None, hook_hoehe=None, y_fest=None):
    zeilen_hook = hook_zeilen(hook)
    halbe_hoehe = hook_hoehe / 2 if hook_hoehe else len(zeilen_hook) * HOOK_GROESSE * 1.2 / 2 + 18
    chat_ev = []
    if layout["typ"] == "kamera":
        # Streamer groß, Titel oben drüber, Untertitel unter dem Gesicht
        y_hook = int(layout["band"] / 2) if layout.get("band") else int(170 + halbe_hoehe)
        y_cap = layout.get("gesicht_unten", 1100) + 90
        y_cap = int(min(max(y_cap, y_hook + halbe_hoehe + CAPTION_GROESSE), 1600))
    else:
        y_hook = bereich_mitte(layout, W, H)
        y_cap = int(y_hook + halbe_hoehe + CAPTION_GROESSE * 0.5 + 40)
    if y_fest:                                   # Titel per hooks.json verschoben
        y_hook = int(y_fest)
        y_cap = int(y_hook + halbe_hoehe + CAPTION_GROESSE * 0.5 + 40)
        if y_cap > HOEHE - 120:                  # unten kein Platz -> Untertitel über den Titel
            y_cap = int(y_hook - halbe_hoehe - CAPTION_GROESSE * 0.5 - 40)
    kopf = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {BREITE}
PlayResY: {HOEHE}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Hook,{SCHRIFT},{HOOK_GROESSE},{HOOK_TEXT_FARBE},&H00FFFFFF,{HOOK_BOX_FARBE},{HOOK_BOX_FARBE},-1,0,0,0,100,100,0,0,3,18,0,5,30,30,0,1
Style: Caption,{SCHRIFT},{CAPTION_GROESSE},{CAPTION_FARBE},&H00FFFFFF,&H00000000,&H90000000,-1,0,0,0,100,100,0,0,1,7,3,5,40,40,0,1
Style: Chat,Arial,36,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,2,0,1,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    hook_ass = r"\N".join(ass_text(z) for z in zeilen_hook)
    zeilen = chat_ev + ([] if (hook_hoehe or not hook) else [f"Dialogue: 2,{ass_zeit(0)},{ass_zeit(dauer)},Hook,,0,0,0,,"
                        f"{{\\pos(540,{y_hook})\\fscx70\\fscy70\\t(0,150,\\fscx100\\fscy100)}}{hook_ass}"])
    for st, en, text in captions:
        zeilen.append(f"Dialogue: 3,{ass_zeit(st)},{ass_zeit(en)},Caption,,0,0,0,,"
                      f"{{\\pos(540,{y_cap})\\fscx80\\fscy80\\t(0,90,\\fscx100\\fscy100)}}{text}")
    Path(pfad).write_text(kopf + "\n".join(zeilen) + "\n", encoding="utf-8")
    return y_hook


def schreibe_beschreibung(pfad, clip, login, hook, song):
    name = clip.get("broadcaster_name", login)
    titel = saeubern(hook).capitalize() if hook.isupper() else saeubern(hook)
    text = (f"TITEL (zum Kopieren):\n{titel} | {name} #shorts\n\n"
            f"BESCHREIBUNG:\nClip von {name}: https://twitch.tv/{login}\n"
            f"Original-Clip: {clip.get('url', '')}\n\n#shorts #{login} #twitch #twitchclips #deutsch\n\n"
            f"(Info: {clip.get('view_count', 0)} Aufrufe auf Twitch, Musik: {song or 'keine'})\n")
    Path(pfad).write_text(text, encoding="utf-8")


# ---------------------------------------------------------------- Musik
def musik_dateien():
    if not ORDNER_MUSIK.is_dir():
        return {}
    dateien = [p for p in ORDNER_MUSIK.iterdir() if p.suffix.lower() in (".mp3", ".wav", ".m4a", ".ogg", ".aac")]
    zuordnung = {}
    for stimmung, teil in MUSIK.items():
        for p in dateien:
            if teil.lower() in p.name.lower():
                zuordnung[stimmung] = p
                break
    return zuordnung


def waehle_musik(wunsch, zuletzt=None):
    """wunsch: Stimmung ('lustig'...), Teil eines Dateinamens, 'keine' oder leer (= automatisch)."""
    import random
    vorhanden = musik_dateien()
    if not vorhanden:
        return None
    w = (wunsch or "").strip().lower()
    if w in ("keine", "ohne", "none"):
        return None
    if w in vorhanden:
        return vorhanden[w]
    for p in vorhanden.values():
        if w and w in p.name.lower():
            return p
    auswahl = [k for k in vorhanden if vorhanden[k] != zuletzt] or list(vorhanden)
    k = random.choices(auswahl, weights=[MUSIK_GEWICHT.get(x, 1) for x in auswahl])[0]
    return vorhanden[k]


# ---------------------------------------------------------------- Ablauf
def ordner_fuer(clip):
    return ORDNER_WARTESCHLANGE / re.sub(r"[^A-Za-z0-9_-]", "_", clip["id"])


def hole_chat(tw, clip, dauer):
    vid, off = clip.get("video_id"), clip.get("vod_offset")
    if not CHAT_ANZEIGEN or not vid or off is None:
        info("  Kein VOD zu diesem Clip -> kein Chat-Fenster.")
        return []
    try:
        roh = tw.chat(vid, off - 20, off + dauer + CHAT_VERZOEGERUNG + 2)
    except Exception as e:
        info(f"  Chat konnte nicht geladen werden ({e}) -> kein Chat-Fenster.")
        return []
    chat = []
    for t, name, farbe, text in roh:
        zeit = t - off - CHAT_VERZOEGERUNG
        if zeit <= dauer:
            chat.append((max(zeit, 0.0), name, farbe, text))
    info(f"  Chat: {len(chat)} Nachrichten.")
    return chat


def bereite_vor(clip, nummer, tw=None):
    """Download, Spracherkennung, Schnitt und Layout. Ergebnis landet in der Warteschlange."""
    login = clip.get("_login") or clip.get("broadcaster_name", "streamer").lower()
    ordner = ordner_fuer(clip)
    shutil.rmtree(ordner, ignore_errors=True)
    ordner.mkdir(parents=True, exist_ok=True)
    info(f"\n[{nummer}] {clip.get('broadcaster_name')}: \"{saeubern(clip.get('title'))}\" "
         f"({clip.get('view_count', 0)} Aufrufe, {float(clip.get('duration') or 0):.0f}s)")
    quelle = ordner / "quelle.mp4"
    info("  Lade Clip herunter ...")
    lade_herunter(clip["url"], quelle)
    W, H, dauer = probe(quelle)
    info("  Erkenne Sprache für Untertitel ...")
    woerter = transkribiere(quelle)
    plan = schnittplan(woerter, dauer)
    neue_dauer = sum(b - a for a, b in plan)
    info(f"  Schnitt: {dauer:.1f}s -> {neue_dauer:.1f}s ({len(plan)} Teile)")
    schneide(quelle, plan, ordner / "schnitt.mp4")
    quelle.unlink(missing_ok=True)
    layout = plane_layout(finde_gesichter(ordner / "schnitt.mp4", W, H), W, H)
    try:   # Vorschaubild für Claude (Layout prüfen)
        ffmpeg(["-ss", f"{neue_dauer * 0.4:.2f}", "-i", str(ordner / "schnitt.mp4"), "-frames:v", "1",
                "-vf", "scale=640:-2", "-q:v", "4", str(ordner / "vorschau.jpg")])
    except Exception:
        pass
    info(f"  Layout: {layout['typ']}")
    chat = hole_chat(tw, clip, dauer) if (tw and layout["typ"] == "kamera") else []
    daten = {"clip": clip, "login": login, "W": W, "H": H, "dauer": neue_dauer,
             "woerter": woerter, "plan": plan, "layout": layout, "chat": chat}
    (ordner / "daten.json").write_text(json.dumps(daten, ensure_ascii=False), encoding="utf-8")
    return ordner


def lade_hooks():
    if HOOKS_DATEI.is_file():
        try:
            return json.loads(HOOKS_DATEI.read_text(encoding="utf-8-sig"))
        except Exception as e:
            info(f"WARNUNG: hooks.json ist kaputt ({e}), nehme automatische Hooks.")
    return {}


def schreibe_uebersicht():
    """Schreibt fuer_claude.txt (Transkripte) und eine hooks.json-Vorlage für alle Clips in der Warteschlange."""
    hooks = lade_hooks()
    teile = ["Clips in der Warteschlange. Für jede ID in hooks.json 'hook' (Text in der Mitte) und "
             "'musik' (verstoerend / lustig / ruhig / keine) eintragen, schwache Clips mit 'auslassen': true, Layout mit 'layout' ('facecam' + 'cam' [+ 'inhalt'] / 'kamera' + 'cam' / 'unscharf'), Bereiche als Anteile [x0,y0,x1,y1] - siehe vorschau.jpg. Titel: 'titel_skala' (z. B. 0.5) und 'titel_y' (Pixel 0-1920).\n"]
    for ordner in sorted(p for p in ORDNER_WARTESCHLANGE.iterdir() if (p / "daten.json").is_file()):
        d = json.loads((ordner / "daten.json").read_text(encoding="utf-8"))
        c = d["clip"]
        satz = " ".join(f"[{zeit_neu(s, d['plan']):.0f}s] {t}" if i % 8 == 0 else t
                        for i, (s, e, t) in enumerate(d["woerter"]))
        teile.append(f"ID: {c['id']}\nStreamer: {c.get('broadcaster_name')} | Titel: {c.get('title')} | "
                     f"Dauer: {d['dauer']:.0f}s | Layout: {d['layout']['typ']}\n"
                     f"Transkript: {satz or '(kein Text erkannt)'}\n")
        hooks.setdefault(c["id"], {"streamer": c.get("broadcaster_name"), "twitch_titel": c.get("title"),
                                   "hook": "", "musik": ""})
    UEBERSICHT_DATEI.write_text("\n".join(teile), encoding="utf-8")
    HOOKS_DATEI.write_text(json.dumps(hooks, ensure_ascii=False, indent=1), encoding="utf-8")


def cam_hochskalieren(ordner, layout):
    """Facecam-Ausschnitt mit Real-ESRGAN x4 hochskalieren -> cam_hq.mp4 (wird wiederverwendet)."""
    esr = BASIS / "werkzeuge" / "realesrgan" / "realesrgan-ncnn-vulkan.exe"
    if not esr.is_file():
        return None
    a, b, c, e = layout["oben"]
    kennung = f"{a}:{b}:{c}:{e}:{KI_MODELL}:{KI_FPS}"
    ziel, info_datei = ordner / "cam_hq.mp4", ordner / "cam_hq.txt"
    if ziel.is_file() and info_datei.is_file() and info_datei.read_text() == kennung:
        return ziel
    ein, aus = ordner / "ki_ein", ordner / "ki_aus"
    for p in (ein, aus):
        shutil.rmtree(p, ignore_errors=True)
        p.mkdir()
    try:
        info(f"  Facecam hochskalieren ({KI_MODELL}) ...")
        ffmpeg(["-i", str(ordner / "schnitt.mp4"), "-vf", f"crop={a}:{b}:{c}:{e},fps={KI_FPS}", str(ein / "%05d.png")])
        r = subprocess.run([str(esr), "-i", str(ein), "-o", str(aus), "-n", KI_MODELL, "-s", "4", "-f", "jpg"],
                           capture_output=True, text=True, cwd=str(esr.parent), **OHNE_FENSTER)
        if r.returncode != 0 or len(list(aus.glob("*.jpg"))) < len(list(ein.glob("*.png"))):
            raise RuntimeError((r.stderr or "")[-300:])
        ffmpeg(["-framerate", str(KI_FPS), "-i", str(aus / "%05d.jpg"), "-c:v", "libx264", "-preset", "veryfast",
                "-crf", "14", "-pix_fmt", "yuv420p", str(ziel)])
        info_datei.write_text(kennung)
        return ziel
    except Exception as ex:
        info(f"  Hochskalieren nicht möglich ({ex}), nehme normale Facecam.")
        return None
    finally:
        shutil.rmtree(ein, ignore_errors=True)
        shutil.rmtree(aus, ignore_errors=True)


def rendere(ordner, hooks, zuletzt_musik=None):
    d = json.loads((ordner / "daten.json").read_text(encoding="utf-8"))
    clip, login, W, H = d["clip"], d["login"], d["W"], d["H"]
    eintrag = hooks.get(clip["id"], {})
    gesicht = None
    if eintrag.get("layout") == "facecam" and eintrag.get("cam") and not eintrag.get("kein_zoom"):
        kennung = json.dumps(eintrag["cam"])
        if d.get("gesicht_fuer") != kennung:
            d["gesicht"] = gesicht_in_cam(ordner / "schnitt.mp4", _bereich_px(eintrag["cam"], W, H))
            d["gesicht_fuer"] = kennung
            (ordner / "daten.json").write_text(json.dumps(d, ensure_ascii=False), encoding="utf-8")
        gesicht = d.get("gesicht")
    manuell = layout_von_claude(eintrag, W, H, gesicht)
    if manuell:
        d["layout"] = manuell
    if eintrag.get("auslassen"):
        info(f"\nAusgelassen: {clip.get('broadcaster_name')} ({clip.get('title')})")
        shutil.rmtree(ordner, ignore_errors=True)
        hooks.pop(clip["id"], None)
        return None, zuletzt_musik
    ohne_titel = bool(eintrag.get("ohne_titel"))
    if eintrag.get("fertig"):
        return None, zuletzt_musik            # schon fertig gerendert; für neue Fassung 'fertig' aus hooks.json löschen
    if ohne_titel and eintrag.get("vorschau"):
        return None, zuletzt_musik            # Vorschau gibt es schon, wartet auf Titel vom Nutzer
    hook = "" if ohne_titel else ((eintrag.get("hook") or "").strip() or hook_aus_titel(clip))
    song = waehle_musik(eintrag.get("musik"), zuletzt_musik)
    info(f"\nRendere {clip.get('broadcaster_name')}: Hook \"{hook}\", Musik: {song.name if song else 'keine'}")

    chat = [(zeit_neu(t, d["plan"]), n, f, x) for t, n, f, x in d.get("chat", [])]
    hook_hoehe = None
    if hook:
        try:
            hook_hoehe = hook_bild(hook, ordner / "titel.png", float(eintrag.get("titel_skala") or 1.0))
        except Exception as e:
            info(f"  Titelbild nicht möglich ({e}), nehme Text-Titel.")
    captions = caption_bloecke(d["woerter"], d["plan"]) if UNTERTITEL else []
    y_fest = eintrag.get("titel_y")
    if not y_fest and hook_hoehe and d["layout"]["typ"] == "facecam":   # Titel unter die Facecam, nicht aufs Gesicht
        y_fest = d["layout"].get("oben_h", OBEN_H) - TITEL_UEBERLAPP + hook_hoehe / 2
    y_hook = schreibe_ass(ordner / "untertitel.ass", hook, captions,
                          d["layout"], W, H, d["dauer"], chat, hook_hoehe, y_fest)
    ORDNER_FERTIG.mkdir(exist_ok=True)
    heute = dt.date.today().isoformat()
    nr = len(list(ORDNER_FERTIG.glob(f"{heute}_*.mp4"))) + 1
    ziel = ORDNER_FERTIG / f"{heute}_{nr}_{login}.mp4"
    if ohne_titel:
        VORSCHAU_ORDNER.mkdir(parents=True, exist_ok=True)
        ziel = VORSCHAU_ORDNER / f"{login}_{re.sub(r'[^A-Za-z0-9_-]', '_', clip['id'])}.mp4"

    von = float(eintrag.get("von") or 0)          # z. B. "von": 15 -> erste 15 s wegschneiden
    laenge = max(d["dauer"] - von, 1.0)
    ss = ["-ss", f"{von:.3f}"] if von else []
    args = ss + ["-i", str(ordner / "schnitt.mp4")]
    fc = filter_fuer(d["layout"], W, H, "untertitel.ass")
    naechster = 1
    fps_args = []
    ki = (FACECAM_KI and not ohne_titel) or bool(eintrag.get("ki"))      # KI nur fürs fertige Video (langsam)
    cam_hq = cam_hochskalieren(ordner, d["layout"]) if (ki and d["layout"]["typ"] == "facecam") else None
    if cam_hq:
        h1 = d["layout"].get("oben_h", OBEN_H)
        e, f, g, h = d["layout"]["unten"]
        args += ss + ["-i", str(cam_hq)]
        fc = (f"[1:v]scale={BREITE}:{h1}:flags=lanczos,setsar=1[top];"
              f"[0:v]fps={KI_FPS},crop={e}:{f}:{g}:{h},scale={BREITE}:{HOEHE - h1}:flags=lanczos,setsar=1[bot];"
              f"[top][bot]vstack=inputs=2,ass=untertitel.ass[v]")
        naechster = 2
        fps_args = ["-r", str(KI_FPS)]
    if hook_hoehe:
        args += ["-loop", "1", "-i", "titel.png"]
        fc = fc[:-len("[v]")] + "[v0]"
        fc += (f";[{naechster}:v]format=rgba,fade=t=in:st=0:d=0.25:alpha=1[t];"
               f"[v0][t]overlay=0:{int(y_hook - hook_hoehe / 2)}:shortest=1[v]")
        naechster += 1
    if song:
        ende = max(laenge - 1.5, 0)
        args += ["-stream_loop", "-1", "-i", str(song)]
        fc += (f";[{naechster}:a]volume={MUSIK_LAUTSTAERKE},afade=t=in:d=0.3,afade=t=out:st={ende:.2f}:d=1.5[m];"
               f"[0:a][m]amix=inputs=2:duration=first:normalize=0[a]")
        audio = "[a]"
    else:
        audio = "0:a"
    ffmpeg(args + ["-filter_complex", fc, "-map", "[v]", "-map", audio, "-t", f"{laenge:.3f}"] + fps_args + [
                   "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
                   "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(ziel)], cwd=str(ordner))
    if ohne_titel:                            # Arbeitsdateien behalten: später mit Titel neu rendern
        eintrag["vorschau"] = ziel.name
        eintrag["musik"] = eintrag.get("musik") or (next((k for k, v in musik_dateien().items() if v == song), "") if song else "keine")
        info(f"  VORSCHAU: {ziel.name}")
        return ziel, song
    schreibe_beschreibung(ziel.with_suffix(".txt"), clip, login, hook, song.name if song else "")
    if login == "timgioh" or eintrag.get("ohne_titel") is not None:   # Wochenlauf: Arbeitsdateien behalten (schnell neu rendern)
        eintrag["fertig"] = ziel.name
        info(f"  FERTIG: {ziel.name}")
        return ziel, song
    if not ARBEITSDATEIEN_BEHALTEN:
        shutil.rmtree(ordner, ignore_errors=True)
    hooks.pop(clip["id"], None)
    info(f"  FERTIG: {ziel.name}")
    return ziel, song


def vorbereiten(tw, anzahl, clip_link=None):
    verlauf = lade_verlauf()
    if clip_link:
        clip = tw.clip(clip_id_aus_link(clip_link))
        if not clip:
            abbruch("Diesen Clip findet Twitch nicht.")
        kandidaten, anzahl = [clip], 1
    else:
        kandidaten = sammle_kandidaten(tw, [LAUF["streamer"]] if LAUF["streamer"] else lade_streamer(), verlauf)
    fertig, pro_streamer, letzte_fehler = 0, {}, []
    for clip in kandidaten:
        if fertig >= anzahl:
            break
        login = clip.get("_login", "")
        if not clip_link and not LAUF["alle"] and pro_streamer.get(login, 0) >= MAX_PRO_STREAMER:
            continue
        try:
            bereite_vor(clip, fertig + 1, tw)
        except Exception as e:
            info(f"  Übersprungen wegen Fehler: {e}")
            shutil.rmtree(ordner_fuer(clip), ignore_errors=True)
            letzte_fehler.append(str(e)[:120])
            if len(letzte_fehler) >= 3 and len(set(letzte_fehler[-3:])) == 1:
                abbruch("Derselbe Fehler 3x hintereinander, ich höre auf. Bitte log.txt an Claude geben.")
            continue
        letzte_fehler = []
        fertig += 1
        pro_streamer[login] = pro_streamer.get(login, 0) + 1
        verlauf[clip["id"]] = {"datum": dt.date.today().isoformat(), "streamer": login}
        speichere_verlauf(verlauf)
    schreibe_uebersicht()
    if LAUF["ohne_titel"]:
        hooks = lade_hooks()
        for e in hooks.values():
            e.setdefault("ohne_titel", True)
        HOOKS_DATEI.write_text(json.dumps(hooks, ensure_ascii=False, indent=1), encoding="utf-8")
    info(f"\n{fertig} Clip(s) vorbereitet (Ordner 'warteschlange').")
    if fertig < anzahl:
        info("Es gab nicht genug passende neue Clips. Mehr Streamer in streamer.txt eintragen oder TAGE_ZURUECK erhöhen.")


def alle_rendern():
    if not ORDNER_WARTESCHLANGE.is_dir():
        info("Warteschlange ist leer.")
        return
    hooks = lade_hooks()
    zuletzt, anzahl = None, 0
    for ordner in sorted(p for p in ORDNER_WARTESCHLANGE.iterdir() if (p / "daten.json").is_file()):
        try:
            ziel, zuletzt = rendere(ordner, hooks, zuletzt)
            anzahl += 1 if ziel else 0
        except Exception as e:
            info(f"  Fehler beim Rendern von {ordner.name}: {e}")
    HOOKS_DATEI.write_text(json.dumps(hooks, ensure_ascii=False, indent=1), encoding="utf-8")
    info(f"\n{anzahl} Video(s) fertig im Ordner 'fertig'.")


# ---------------------------------------------------------------- Freigabe für YouTube Studio
FREIGABE_PORT = 47832
FREIGABE_STOPP = BASIS / "freigabe_stopp.txt"


def freigabe(minuten=30):
    """Stellt die fertigen Videos kurz NUR für studio.youtube.com auf diesem PC bereit (127.0.0.1)."""
    import http.server
    import time
    import urllib.parse

    class Handler(http.server.BaseHTTPRequestHandler):
        def _kopf(self):
            self.send_header("Access-Control-Allow-Origin", "https://studio.youtube.com")
            self.send_header("Access-Control-Allow-Private-Network", "true")
            self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "*")

        def do_OPTIONS(self):
            self.send_response(204)
            self._kopf()
            self.end_headers()

        def do_GET(self):
            name = urllib.parse.unquote(self.path.lstrip("/").split("?")[0])
            datei = ORDNER_FERTIG / name
            if ("/" in name or "\\" in name or not datei.is_file()
                    or datei.suffix.lower() not in (".mp4", ".txt", ".jpg", ".png")):
                self.send_response(404)
                self._kopf()
                self.end_headers()
                return
            daten = datei.read_bytes()
            self.send_response(200)
            self._kopf()
            self.send_header("Content-Type", {".mp4": "video/mp4", ".jpg": "image/jpeg", ".png": "image/png"}.get(datei.suffix.lower(), "text/plain; charset=utf-8"))
            self.send_header("Content-Length", str(len(daten)))
            self.end_headers()
            self.wfile.write(daten)

        def log_message(self, *a):
            pass

    server = http.server.ThreadingHTTPServer(("127.0.0.1", FREIGABE_PORT), Handler)
    server.timeout = 1
    FREIGABE_STOPP.unlink(missing_ok=True)
    ende = time.time() + minuten * 60
    info(f"Freigabe läuft (bis zu {minuten} Minuten).")
    while time.time() < ende and not FREIGABE_STOPP.is_file():
        server.handle_request()
    FREIGABE_STOPP.unlink(missing_ok=True)
    server.server_close()
    info("Freigabe beendet.")


# ---------------------------------------------------------------- Wächter
AUFTRAG_DATEI = BASIS / "auftrag.txt"
STATUS_DATEI = BASIS / "status.txt"


def setze_status(text):
    STATUS_DATEI.write_text(f"{dt.datetime.now():%Y-%m-%d %H:%M:%S} {text}\n", encoding="utf-8")


def fuehre_auftrag_aus(zeile):
    """Startet für jeden Auftrag einen frischen Prozess, damit immer die neueste clipbot.py läuft."""
    teile = zeile.split()
    befehl = teile[0].lower() if teile else ""
    zahl = teile[1] if len(teile) > 1 and teile[1].isdigit() else None
    if befehl == "vorbereiten":
        args = ["--vorbereiten", zahl or "14"]
    elif befehl == "clip" and len(teile) > 1:
        args = ["--vorbereiten", "1", "--clip", teile[1]]
    elif befehl == "rendern":
        args = ["--rendern"]
    elif befehl == "automatisch":
        args = ["--anzahl", zahl or str(VIDEOS_PRO_LAUF)]
    elif befehl == "liste":
        args = ["--nur-liste"]
    elif befehl == "freigabe":
        args = ["--freigabe"]
    elif befehl == "befehl":
        args = teile[1:]
    elif befehl == "skript" and len(teile) > 1 and re.fullmatch(r"[A-Za-z0-9_]+\.py", teile[1]):
        r = subprocess.run([sys.executable, str(BASIS / teile[1])] + teile[2:], cwd=str(BASIS), **OHNE_FENSTER)
        return r.returncode == 0
    else:
        info(f"Unbekannter Auftrag: {zeile}")
        return False
    r = subprocess.run([sys.executable, str(Path(__file__).resolve())] + args, cwd=str(BASIS), **OHNE_FENSTER)
    return r.returncode == 0


def waechter():
    """Läuft unsichtbar im Hintergrund und arbeitet auftrag.txt ab."""
    import socket
    import time
    sperre = socket.socket()
    for _ in range(20):
        try:
            sperre.bind(("127.0.0.1", 47831))  # verhindert, dass der Wächter doppelt läuft
            break
        except OSError:
            time.sleep(1)
    else:
        return
    eigene_datei = Path(__file__).resolve()
    stand = eigene_datei.stat().st_mtime
    setze_status("bereit")
    while True:
        try:
            if eigene_datei.stat().st_mtime != stand and not AUFTRAG_DATEI.is_file():
                time.sleep(3)                  # neue Version von clipbot.py -> Wächter startet sich neu
                sperre.close()
                subprocess.Popen([sys.executable, str(eigene_datei), "--waechter"], cwd=str(BASIS), **OHNE_FENSTER)
                return
            if AUFTRAG_DATEI.is_file():
                zeilen = [z.strip() for z in AUFTRAG_DATEI.read_text(encoding="utf-8-sig").splitlines() if z.strip()]
                AUFTRAG_DATEI.unlink()
                for zeile in zeilen:
                    if zeile.lower() == "stopp":
                        setze_status("gestoppt")
                        return
                    setze_status(f"laeuft: {zeile}")
                    info(f"\n=== Auftrag: {zeile} ({dt.datetime.now():%Y-%m-%d %H:%M}) ===")
                    try:
                        ok = fuehre_auftrag_aus(zeile)
                        setze_status(f"{'fertig' if ok else 'fehler'}: {zeile}" + ("" if ok else " (siehe log.txt)"))
                    except Exception as e:
                        import traceback
                        info("FEHLER:\n" + traceback.format_exc())
                        setze_status(f"fehler: {zeile}: {e}")
        except Exception:
            pass
        time.sleep(5)


def main():
    p = argparse.ArgumentParser(description="Clipbot")
    p.add_argument("--waechter", action="store_true", help="unsichtbar im Hintergrund auf auftrag.txt warten")
    p.add_argument("--freigabe", action="store_true", help="fertige Videos kurz für YouTube Studio bereitstellen")
    p.add_argument("--anzahl", type=int, default=VIDEOS_PRO_LAUF, help="komplett automatisch: so viele Videos")
    p.add_argument("--vorbereiten", type=int, metavar="N", help="nur N Clips vorbereiten (Hooks schreibt Claude)")
    p.add_argument("--rendern", action="store_true", help="alle vorbereiteten Clips fertig rendern")
    p.add_argument("--nur-liste", action="store_true")
    p.add_argument("--clip", help="Link zu einem bestimmten Twitch-Clip")
    p.add_argument("--streamer", help="nur diesen Streamer (statt streamer.txt)")
    p.add_argument("--von", help="Zeitraum ab Tag JJJJ-MM-TT")
    p.add_argument("--bis", help="Zeitraum bis Tag JJJJ-MM-TT (inklusive)")
    p.add_argument("--alle", action="store_true", help="beliebig viele Clips pro Streamer")
    p.add_argument("--min-dauer", type=float)
    p.add_argument("--ohne-titel", action="store_true", help="Vorschauen ohne Titel (Titel kommt vom Nutzer)")
    args = p.parse_args()
    LAUF.update(streamer=(args.streamer or "").lower() or None, von=args.von, bis=args.bis or args.von,
                alle=args.alle, min_dauer=args.min_dauer, ohne_titel=args.ohne_titel)

    if args.waechter:
        waechter()
        return
    if args.freigabe:
        freigabe()
        return
    pruefe_werkzeuge()
    if args.rendern:
        alle_rendern()
        return
    tw = Twitch(*lade_zugangsdaten())
    if args.nur_liste:
        kandidaten = sammle_kandidaten(tw, lade_streamer(), lade_verlauf())
        info("\nTop-Clips (meiste Aufrufe zuerst):")
        for c in kandidaten[:30]:
            info(f"  {c.get('view_count', 0):>8}  {c['_login']:<18} {float(c.get('duration') or 0):>4.0f}s  "
                 f"{saeubern(c.get('title'))}")
        return
    if args.vorbereiten:
        vorbereiten(tw, args.vorbereiten, args.clip)
        return
    vorbereiten(tw, args.anzahl, args.clip)    # komplett automatisch
    alle_rendern()


if __name__ == "__main__":
    try:
        with open(LOG_DATEI, "a", encoding="utf-8") as f:
            f.write(f"\n=== Start {dt.datetime.now():%Y-%m-%d %H:%M} ===\n")
    except Exception:
        pass
    try:
        main()
    except SystemExit:
        raise
    except BaseException:
        import traceback
        info("\nUNERWARTETER FEHLER:\n" + traceback.format_exc())
        raise
    info("=== Ende ===")
