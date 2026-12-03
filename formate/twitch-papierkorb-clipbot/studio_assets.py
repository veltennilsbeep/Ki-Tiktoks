# -*- coding: utf-8 -*-
"""Lädt Poly-Haven-Texturen (CC0) und Three.js-Dateien für das News-Studio nach studio/."""
import json
from pathlib import Path

import requests

BASIS = Path(__file__).resolve().parent
ZIEL = BASIS / "studio"
TEX = ZIEL / "tex"
JS = ZIEL / "js"
TEX.mkdir(parents=True, exist_ok=True)
JS.mkdir(parents=True, exist_ok=True)
H = {"User-Agent": "TwitchPapierkorb-Studio/1.0"}

SLOTS = {
    "boden": ["marble_01", "white_marble_03", "marble_tiles", "marble_cliff_01"],
    "wand": ["plaster_grey_04", "white_plaster_rough_01", "painted_plaster_wall", "plastered_wall_04"],
    "tisch": ["wood_table_001", "light_wood", "plywood", "kitchen_wood"],
    "metall": ["metal_plate", "brushed_concrete", "metal_plate_02", "corrugated_iron"],
    "stoff": ["poly_wool_herringbone", "denim_fabric", "fabric_pattern_05", "cotton_jersey"],
    "teppich": ["dirty_carpet", "fabric_leather_02", "rough_wood"],
}
HDRIS = ["shanghai_bund", "potsdamer_platz", "rooftop_night", "hamburg_canal", "venice_sunset", "cape_hill"]
THREE = "https://cdn.jsdelivr.net/npm/three@0.160.0/"
THREE_FILES = [
    "build/three.module.js",
    "examples/jsm/postprocessing/EffectComposer.js", "examples/jsm/postprocessing/RenderPass.js",
    "examples/jsm/postprocessing/ShaderPass.js", "examples/jsm/postprocessing/MaskPass.js",
    "examples/jsm/postprocessing/Pass.js", "examples/jsm/postprocessing/UnrealBloomPass.js",
    "examples/jsm/postprocessing/OutputPass.js", "examples/jsm/shaders/CopyShader.js",
    "examples/jsm/shaders/LuminosityHighPassShader.js", "examples/jsm/shaders/OutputShader.js",
    "examples/jsm/environments/RoomEnvironment.js",
]


def lade(url, pfad):
    r = requests.get(url, headers=H, timeout=60)
    r.raise_for_status()
    pfad.parent.mkdir(parents=True, exist_ok=True)
    pfad.write_bytes(r.content)
    return len(r.content)


bericht = {"texturen": {}, "himmel": None, "fehler": []}
for slot, ids in SLOTS.items():
    for aid in ids:
        try:
            r = requests.get(f"https://api.polyhaven.com/files/{aid}", headers=H, timeout=30)
            if r.status_code != 200:
                continue
            f = r.json()
            karten = {"diff": f.get("Diffuse"), "nor": f.get("nor_gl"), "arm": f.get("arm")}
            if not karten["diff"]:
                continue
            for k, v in karten.items():
                if v:
                    lade(v["1k"]["jpg"]["url"], TEX / f"{slot}_{k}.jpg")
            bericht["texturen"][slot] = aid
            break
        except Exception as e:
            bericht["fehler"].append(f"{slot}/{aid}: {e}")
for hid in HDRIS:
    try:
        n = lade(f"https://cdn.polyhaven.com/asset_img/primary/{hid}.png?height=1024", TEX / "himmel.png")
        if n > 20000:
            bericht["himmel"] = hid
            break
    except Exception as e:
        bericht["fehler"].append(f"himmel/{hid}: {e}")
for f in THREE_FILES:
    try:
        lade(THREE + f, JS / f)
    except Exception as e:
        bericht["fehler"].append(f"{f}: {e}")
(ZIEL / "assets.json").write_text(json.dumps(bericht, indent=1), encoding="utf-8")
print(json.dumps(bericht, indent=1))
