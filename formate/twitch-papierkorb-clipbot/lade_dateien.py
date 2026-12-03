# -*- coding: utf-8 -*-
"""Lädt Dateien aus einer Liste (laden.json: [{"url":..., "ziel": "relativer Pfad"}]) herunter."""
import json, sys
from pathlib import Path
import requests
BASIS = Path(__file__).resolve().parent
liste = json.loads((BASIS / (sys.argv[1] if len(sys.argv) > 1 else "laden.json")).read_text(encoding="utf-8"))
for e in liste:
    ziel = BASIS / e["ziel"]; ziel.parent.mkdir(parents=True, exist_ok=True)
    r = requests.get(e["url"], timeout=120); r.raise_for_status(); ziel.write_bytes(r.content)
    print(ziel, len(r.content))
