# -*- coding: utf-8 -*-
"""
Kompilation: sammelt Clips für lange Wochen-Videos (z. B. "Ausraster der Woche").
Nutzt Twitch-Zugang, Download und Spracherkennung aus clipbot.py.

  python kompilation.py suche              -> alle Clips der letzten 7 Tage von vielen DE-Streamern
  python kompilation.py pruefe             -> Clips aus kompilation/auswahl.txt laden und analysieren
"""
import datetime as dt
import json
import re
import subprocess
import sys
from pathlib import Path

import clipbot as cb

BASIS = Path(__file__).resolve().parent
ORDNER = BASIS / "kompilation"
LISTE = BASIS / "streamer_gross.txt"
TAGE = 7
MIN_DAUER = 6
LIVE_SEITEN = 3          # je 100 live deutsche Streams zusätzlich aufnehmen
LIVE_MIN_ZUSCHAUER = 300


def lade_liste():
    logins = []
    if LISTE.is_file():
        for z in LISTE.read_text(encoding="utf-8-sig").splitlines():
            z = z.split("#", 1)[0].strip().lower()
            if z and z not in logins:
                logins.append(z)
    return logins


def live_de(tw):
    out, cursor = {}, None
    for _ in range(LIVE_SEITEN):
        p = {"language": "de", "first": 100, "type": "live"}
        if cursor:
            p["after"] = cursor
        d = tw.get("streams", p)
        for s in d.get("data", []):
            if s.get("viewer_count", 0) >= LIVE_MIN_ZUSCHAUER:
                out[s["user_login"].lower()] = s.get("viewer_count", 0)
        cursor = (d.get("pagination") or {}).get("cursor")
        if not cursor:
            break
    return out


def suche():
    ORDNER.mkdir(exist_ok=True)
    tw = cb.Twitch(*cb.lade_zugangsdaten())
    liste = lade_liste()
    live = live_de(tw)
    logins = liste + [l for l in live if l not in liste]
    nutzer = tw.nutzer(logins)
    unbekannt = [l for l in logins if l not in nutzer]
    cb.info(f"Kompilation: {len(liste)} aus Liste, {len(live)} live, {len(nutzer)} gültige Kanäle. Unbekannt: {', '.join(unbekannt) or '-'}")
    jetzt = dt.datetime.now(dt.timezone.utc)
    start, ende = cb.rfc3339(jetzt - dt.timedelta(days=TAGE)), cb.rfc3339(jetzt)
    alle, spiele = [], set()
    for login, u in nutzer.items():
        cursor = None
        for _ in range(2):
            p = {"broadcaster_id": u["id"], "started_at": start, "ended_at": ende, "first": 100}
            if cursor:
                p["after"] = cursor
            try:
                d = tw.get("clips", p)
            except Exception as e:
                cb.info(f"  {login}: {e}")
                break
            for c in d.get("data", []):
                if float(c.get("duration") or 0) < MIN_DAUER:
                    continue
                if c.get("language") and c["language"] != "de":
                    continue
                spiele.add(c.get("game_id") or "")
                alle.append({k: c.get(k) for k in ("id", "url", "title", "view_count", "duration", "created_at",
                                                     "game_id", "broadcaster_name", "vod_offset")} | {"login": login})
            cursor = (d.get("pagination") or {}).get("cursor")
            if not cursor:
                break
    namen = {}
    ids = [g for g in spiele if g]
    for i in range(0, len(ids), 100):
        for g in tw.get("games", [("id", x) for x in ids[i:i + 100]]).get("data", []):
            namen[g["id"]] = g["name"]
    for c in alle:
        c["spiel"] = namen.get(c.get("game_id") or "", "")
    alle.sort(key=lambda c: c["view_count"] or 0, reverse=True)
    kanaele = {l: {"name": u.get("display_name"), "live_zuschauer": live.get(l)} for l, u in nutzer.items()}
    (ORDNER / "alle_clips.json").write_text(json.dumps({"stand": jetzt.isoformat(), "von": start, "bis": ende,
                                                        "kanaele": kanaele, "clips": alle}, ensure_ascii=False),
                                            encoding="utf-8")
    cb.info(f"Kompilation: {len(alle)} Clips von {len(nutzer)} Kanälen gespeichert (kompilation/alle_clips.json).")


def lautheit(pfad):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(pfad), "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace", **cb.OHNE_FENSTER)
    werte = [(float(t), float(m)) for t, m in re.findall(r"t:\s*([\d.]+)\s+TARGET.*?M:\s*(-?[\d.]+)", r.stderr)]
    if not werte:
        return {}
    ms = [m for _, m in werte]
    laut = [t for t, m in werte if m > -12]
    spitze_t = max(werte, key=lambda w: w[1])[0]
    return {"max_M": round(max(ms), 1), "median_M": round(sorted(ms)[len(ms) // 2], 1),
            "sek_laut": round(len(laut) * 0.1, 1), "spitze_bei": round(spitze_t, 1)}


def pruefe():
    ids = [z.strip() for z in (ORDNER / "auswahl.txt").read_text(encoding="utf-8-sig").splitlines() if z.strip()]
    daten = json.loads((ORDNER / "alle_clips.json").read_text(encoding="utf-8"))
    nach_id = {c["id"]: c for c in daten["clips"]}
    (ORDNER / "clips").mkdir(exist_ok=True)
    (ORDNER / "vorschau").mkdir(exist_ok=True)
    ziel = ORDNER / "pruefung.json"
    ergebnis = json.loads(ziel.read_text(encoding="utf-8")) if ziel.is_file() else {}
    for n, cid in enumerate(ids, 1):
        if cid in ergebnis and ergebnis[cid].get("text") is not None:
            continue
        c = nach_id.get(cid)
        if not c:
            continue
        cb.info(f"[{n}/{len(ids)}] {c['login']}: {c['title']}")
        datei = ORDNER / "clips" / f"{cid}.mp4"
        try:
            if not datei.is_file():
                cb.lade_herunter(c["url"], datei)
            W, H, dauer = cb.probe(datei)
            bilder = []
            for i, a in enumerate((0.15, 0.4, 0.65, 0.9)):
                b = ORDNER / "vorschau" / f"_{cid}_{i}.jpg"
                cb.ffmpeg(["-ss", f"{dauer * a:.2f}", "-i", str(datei), "-frames:v", "1", "-vf", "scale=480:-2", str(b)])
                bilder.append(b)
            cb.ffmpeg([x for b in bilder for x in ("-i", str(b))] +
                      ["-filter_complex", "[0][1][2][3]xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0", "-q:v", "5",
                       str(ORDNER / "vorschau" / f"{cid}.jpg")])
            for b in bilder:
                b.unlink(missing_ok=True)
            woerter = cb.transkribiere(datei)
            ergebnis[cid] = {"dauer": round(dauer, 1), "lautheit": lautheit(datei),
                             "text": " ".join(f"[{w[0]:.0f}s]{w[2]}" if i % 12 == 0 else w[2]
                                              for i, w in enumerate(woerter))}
        except Exception as e:
            cb.info(f"  Fehler: {e}")
            ergebnis[cid] = {"fehler": str(e)[:300], "text": None}
        ziel.write_text(json.dumps(ergebnis, ensure_ascii=False, indent=1), encoding="utf-8")
    cb.info(f"Prüfung fertig: {len(ergebnis)} Clips (kompilation/pruefung.json).")


if __name__ == "__main__":
    was = sys.argv[1] if len(sys.argv) > 1 else "suche"
    {"suche": suche, "pruefe": pruefe}[was]()
