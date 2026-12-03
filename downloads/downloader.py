"""Arbeitet Aufträge aus downloads/auftraege/*.json ab.

Auftrag (JSON):
{"dateien": [{"url": "https://...", "ziel": "formate/tier-doku/folgen/axolotl/audio/voiceover.mp3"}]}

Sicherheitsregeln: nur erlaubte Hosts, Ziel nur unter formate/ oder shared/, max. 95 MB.
Ergebnis steht danach in downloads/erledigt/<auftrag>.json (ok/fehler pro Datei).
"""
import json, os, pathlib, sys, urllib.parse, urllib.request

ERLAUBT = ("elevenlabsusercontent.com", "elevenlabs.io", "polyhaven.org", "polyhaven.com",
           "mixkit.co", "pixabay.com")
MAX = 95 * 1024 * 1024
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0 Safari/537.36")
ROOT = pathlib.Path(__file__).resolve().parent.parent

def host_ok(url):
    u = urllib.parse.urlparse(url)
    h = (u.hostname or "").lower()
    return u.scheme == "https" and any(h == d or h.endswith("." + d) for d in ERLAUBT)

def ziel_ok(ziel):
    p = (ROOT / ziel).resolve()
    return (".." not in pathlib.PurePosixPath(ziel).parts and
            (p.is_relative_to(ROOT / "formate") or p.is_relative_to(ROOT / "shared")))

def laden(url, ziel):
    ref = "https://" + urllib.parse.urlparse(url).hostname + "/"
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Referer": ref})
    with urllib.request.urlopen(req, timeout=120) as r:
        daten = r.read(MAX + 1)
    if len(daten) > MAX:
        raise ValueError("Datei größer als 95 MB")
    p = ROOT / ziel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(daten)
    return len(daten)

def main():
    ordner = ROOT / "downloads" / "auftraege"
    fertig = ROOT / "downloads" / "erledigt"
    fertig.mkdir(parents=True, exist_ok=True)
    for auftrag in sorted(ordner.glob("*.json")):
        ergebnis = []
        try:
            dateien = json.loads(auftrag.read_text(encoding="utf-8"))["dateien"]
        except Exception as e:
            dateien = []; ergebnis.append({"fehler": f"Auftrag unlesbar: {e}"})
        for d in dateien:
            url, ziel = d.get("url", ""), d.get("ziel", "")
            eintrag = {"ziel": ziel}
            if not host_ok(url):
                eintrag["fehler"] = "Host nicht erlaubt"
            elif not ziel_ok(ziel):
                eintrag["fehler"] = "Ziel nicht erlaubt (nur formate/ oder shared/)"
            else:
                try:
                    eintrag["bytes"] = laden(url, ziel); eintrag["ok"] = True
                except Exception as e:
                    eintrag["fehler"] = str(e)[:300]
            ergebnis.append(eintrag)
            print(eintrag)
        (fertig / auftrag.name).write_text(json.dumps(ergebnis, ensure_ascii=False, indent=1), encoding="utf-8")
        auftrag.unlink()

if __name__ == "__main__":
    main()
