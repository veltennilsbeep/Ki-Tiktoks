# Wie überlebst du? – Schneesturm

Three.js-Projekt (Look: stylized-low-poly, Figuren: Polygonmensch), komplett per Code. Kein KI-Bild-/Video-Generator.

## Befehle
- Abhängigkeiten: `three` und `n8ao` liegen in `lib/`; Render-Browser: Playwright + Chrome, `ffmpeg`, Python 3 mit `numpy`, `scipy`, `Pillow`; Figuren: `pip install bpy`.
- Figuren bauen: `python3 -I chars/winterize.py <in.fbx> <out.fbx> '<json>'` (Parameter siehe plan/annahmen.md / Kopf der Datei)
- Texturliste: `bash scripts/tex_index.sh`
- Audio: `python3 scripts/prep_audio.py audio/voiceover.mp3` (Satzpausen schneiden → `plan/timeline.json`), dann `python3 scripts/sfx_mix.py plan/timeline.json audio/voiceover_cut.wav`
- Einblendungen: `python3 scripts/captions_anim.py plan/timeline.json 63.3` → `out/captions.mov`
- Kontaktbogen: `bash scripts/contact.sh plan/timeline.json 1.0 out/c/a 0 64 270 480 && python3 scripts/csheet.py out/c/a 1.0 0`
- Einzelbilder: `scripts/frames.sh "12.0,30.5" out/t/x 540 960`
- Film rendern (fortsetzbar): `node scripts/render_film.mjs plan/timeline.json 1899 out/segs 1080 1920 100`
- Zusammenbauen: `bash scripts/assemble.sh`

## Aufbau
- `src/art.js` – Palette, Licht, Grading, Nebel, Maße der Hütte
- `src/world.js` – Gelände, Tannenwald (instanziert, Wind), Hütte innen/außen, Spuren, Lichtspalt
- `src/furnish.js` – Poly-Haven-Möbel, Funkgerät, Schaukelstuhl, Öllampe
- `src/snowfx.js` – Schneefall als Bewegungsstriche, Schnee-Schleier, Bodenverwehung, Schneebrocken, Atem, Lichtkegel
- `src/bear.js` – Low-Poly-Bär mit Gehzyklus und Augenreflex
- `src/film.js` – der ganze Film: Staging + Shot-Liste (Schnitte an den Wort-Zeitstempeln)
