# -*- coding: utf-8 -*-
"""Poly-Haven-Assets (CC0) für das News-Studio in den Ordner 'TPK Longform Footage'.

  python studio_assets2.py liste                     -> katalog.json (Stoffe, Böden, Nacht-Skylines)
  python studio_assets2.py lade slot=id slot=id ...  -> Texturen (2k) bzw. Skyline (hdri:<id>)
"""
import json
import sys
from pathlib import Path

import requests

BASIS = Path(__file__).resolve().parent
ZIEL = BASIS / "TPK Longform Footage" / "studio"
ZIEL.mkdir(parents=True, exist_ok=True)
H = {"User-Agent": "TwitchPapierkorb-Studio/1.0"}
API = "https://api.polyhaven.com"


def liste():
    tex = requests.get(f"{API}/assets?t=textures", headers=H, timeout=60).json()
    hdr = requests.get(f"{API}/assets?t=hdris", headers=H, timeout=60).json()
    out = {"stoffe": {}, "boeden": {}, "skylines": {}}
    for aid, a in tex.items():
        cats = set(a.get("categories", [])); tags = set(a.get("tags", []))
        info = {"name": a.get("name"), "tags": sorted(tags)[:12], "cats": sorted(cats)}
        if "fabric" in cats or "fabric" in tags:
            out["stoffe"][aid] = info
        if ("floor" in cats or "marble" in tags or "tiles" in cats) and ("clean" in tags or "marble" in tags or "white" in tags or "polished" in tags):
            out["boeden"][aid] = info
    for aid, a in hdr.items():
        cats = set(a.get("categories", [])); tags = set(a.get("tags", []))
        if ("night" in cats or "night" in tags) and ("urban" in cats or "city" in tags or "skyline" in tags or "urban" in tags):
            out["skylines"][aid] = {"name": a.get("name"), "tags": sorted(tags)[:12], "cats": sorted(cats)}
    (ZIEL / "katalog.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print({k: len(v) for k, v in out.items()})


def lade(paare):
    bericht = {}
    for p in paare:
        slot, aid = p.split("=", 1)
        f = requests.get(f"{API}/files/{aid.replace('hdri:', '')}", headers=H, timeout=60).json()
        if aid.startswith("hdri:"):
            url = f["tonemapped"]["url"]
            r = requests.get(url, headers=H, timeout=180); r.raise_for_status()
            (ZIEL / f"{slot}.jpg").write_bytes(r.content)
            bericht[slot] = {"id": aid, "url": url, "bytes": len(r.content)}
            continue
        teile = {"diff": f.get("Diffuse"), "nor": f.get("nor_gl"), "arm": f.get("arm")}
        for k, v in teile.items():
            if not v:
                continue
            url = v["2k"]["jpg"]["url"]
            r = requests.get(url, headers=H, timeout=120); r.raise_for_status()
            (ZIEL / f"{slot}_{k}.jpg").write_bytes(r.content)
        bericht[slot] = {"id": aid}
    alt = ZIEL / "assets.json"
    daten = json.loads(alt.read_text(encoding="utf-8")) if alt.is_file() else {}
    daten.update(bericht)
    alt.write_text(json.dumps(daten, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps(bericht, indent=1))


if __name__ == "__main__":
    if sys.argv[1] == "liste":
        liste()
    else:
        lade(sys.argv[2:])
