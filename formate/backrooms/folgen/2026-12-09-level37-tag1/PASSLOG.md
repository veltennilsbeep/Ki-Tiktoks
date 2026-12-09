# PASSLOG – Level 37 Poolrooms, Tag 1 (Neustart nach Nils’ Feedback 09.12. abends)

Komplett neue Welt (`src/pool.js`): Kachelhallen H1/H2/H3 mit knöcheltiefem Wasser (Spiegelung + Fresnel + Ringwellen, „still“-Modus), Kaustik-Lichtmuster auf Boden und Wänden, Oberlichter mit Sonne (weiche Schatten, Lichtflecken im Wasser), Rundbögen, Lichtschacht, trockener Kachelgang mit hellem Bogen am Ende, Treppe in einen trockenen Raum, Fahrstuhl im Wasser. Kacheltexturen prozedural (`scripts/make_tex.py`). Entität nur als Silhouette (eine Einstellung), Spuren, Wellen, Platschen.

## Look-Check (vor dem Shot-Plan, 4 Runden Testbilder)
- Decke mit ExtrudeGeometry kaputt (Löcher falsch trianguliert) → Raster aus Kästen.
- Fog zu dicht (milchig), Kaustik zu grell, Lichtstrahlen (God Rays) als harte Prismen sichtbar → Fog 0,009, Kaustik halbiert, Strahlen aus.
- Licht flach → Sonne kräftiger, Himmel-/Umgebungslicht runter, Kontrast + Sättigung leicht hoch. Wasser türkiser.
- Gang: Silhouette wirkte nicht → Bogen mit hellem Gegenlicht am Gangende.

## Durchgang 1 – Standbild jeder Einstellung (270×480, 4 Runden) + komplette 540er-Vorschau
- ~20 Einstellungen zu nah am Anzug (Nahaufnahmen von Rücken/Beinen) → neue Kameras + automatische Mindestabstand-Sicherung (2,4 m, bleibt im eigenen Raum, nicht in Säulen).
- Kameras in Wand/Säule (Zettel-Totale, „Kommentiere“, „Kein Plätschern“) → neu.
- Fahrstuhlkabine als massiver Kasten (Figuren steckten darin) → hohle Kabine mit Licht.
- Fußspuren zu hell (spiegelten) → dunkler, matter.
- 6 Einstellungen > 1,5 s → geteilt (61 Einstellungen, Ø 0,98 s).
- Untertitel gegen Audio-Einsatz an 14 Stellen: −0,9 … +0,5 Frames (Ausnahme 1 Stelle +2,9 Frames bei leisem Anlaut).
- Ton: Stimme −14,2 LUFS, Musik −29,2 LUFS = 14,9 dB darunter; Musik aus, wenn das Wasser still wird; kein SFX lauter als die Stimme außer den (dumpfen) Original-Intro-Effekten. Ende 0,2 s nach „Tag 2“.

## Durchgang 2 – finale 1080er-Frames (Kontaktblätter) + fertiges MP4 (1 Bild/s)
- Seltene Schwarzbilder bei exakten Zeitpunkten (NaN im Post, nur bei ≥ 540 px) → Renderer erkennt sie und rendert 3 ms versetzt neu; danach keine Schwarzbilder.
- Treppen-Einstellung (du halb im Boden), Spuren-Einstellung mit Hand im Bild, Schluss-Einstellung angeschnitten → neue Kameras.
- Fertiges MP4: 1080×1920, 30 fps, 64,0 s, −14,5 LUFS, 83,6 MB.
