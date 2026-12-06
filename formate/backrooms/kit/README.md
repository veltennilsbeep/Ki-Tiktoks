# Backrooms-Kit (Cloud-tauglich, ohne Nils’ PC)

Damit die tägliche Studio-Routine Backrooms-Videos komplett in der Cloud bauen kann.

| Datei | Inhalt | Quelle / Lizenz |
|---|---|---|
| `assets/hazmat.glb` | Forscher im gelben Anzug (Texturen auf 2k verkleinert, 16,6 MB). Wird von `explorer.js` als `./assets/hazmat.glb` geladen | async-backrooms-hazmat (Sketchfab, aus Nils’ Download `async-backrooms-hazmat.zip`) |
| `assets/eric.glb` | Renderpeople „Eric“, geriggt (89 Knochen), Texturen 1k – Basis für umgefärbte Figuren (Level 3 Elektriker, Level 33 Schaufensterpuppen) | Renderpeople, CC BY 4.0 – Credit in die Videobeschreibung |
| `tex/*.jpg` | Yasu’s Backrooms Material Pack v1.0, 1k: Teppich, 9 Tapeten, 4 Decken (Color/Normal/Roughness/Emissive) | @mvyasu, CC BY 4.0 (`YASU_LICENSE.txt`) |
| `intro/backrooms_intro_original.mkv` | Original-Fahrstuhl-Intro (4,2 s, **nur 540×960**, Ton −13 LUFS mit schrillen Stellen bei ~1,8–2,3 s und ~3,0 s) | eigenes Render (Kit-Code nicht mehr vorhanden) |

Intro-Nutzung für Tag 1: nicht roh verwenden – auf 1080×1920 hochskalieren (lanczos) und Ton zähmen (Hochton-Absenkung 1,6–2,5 s, Kerbe bei 740 Hz um 3,0 s, Gesamtpegel runter). Siehe `folgen/2026-12-06-level33-tag1/scripts/intro.sh`. Mittelfristig: Intro in 1080 neu bauen.

Ältere Folgen (`folgen/level4`, `level5`, `levelfun`) erwarten ihre Assets unter `assets/` im Folgen-Ordner: einfach von hier kopieren.
