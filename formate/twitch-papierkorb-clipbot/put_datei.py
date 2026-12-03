# -*- coding: utf-8 -*-
"""Lädt eine Datei per HTTP-PUT hoch (vorsignierte URL). put.json: {"url":..., "datei":"relativer Pfad", "mime":...}"""
import json, sys, os
if sys.stdout is None: sys.stdout = open(os.devnull, "w")
if sys.stderr is None: sys.stderr = open(os.devnull, "w")
from pathlib import Path
import requests
B = Path(__file__).resolve().parent
j = json.loads((B / (sys.argv[1] if len(sys.argv) > 1 else "put.json")).read_text(encoding="utf-8"))
r = requests.put(j["url"], data=(B / j["datei"]).read_bytes(), headers={"Content-Type": j["mime"]}, timeout=120)
(B / "put_ergebnis.txt").write_text(f"{r.status_code} {r.text[:300]}", encoding="utf-8")
