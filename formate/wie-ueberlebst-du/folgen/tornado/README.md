# Wie überlebst du? – Tornado

Three.js-Projekt (Look: stylized-low-poly, Figuren: Polygonmensch), komplett per Code. Kein KI-Bild-/Video-Generator.

## Befehle
- Abhängigkeiten: `three` und `n8ao` liegen entpackt in `lib/`; Render-Browser: Playwright + Chrome, `ffmpeg`, Python 3 mit `numpy`, `scipy`, `Pillow`.
- Texturliste aktualisieren: `bash scripts/tex_index.sh`
- Standbilder: `node scripts/run.mjs 'window.renderList([["street",0],["cellar",0]])' out/t/a '?w=540&h=960'`
- Kontaktbogen: `bash scripts/contact.sh plan/timeline.json 0.6 out/c/a 0 51 270 480` → `python3 scripts/csheet.py out/c/a 0.6 0`
- Audio: `python3 scripts/prep_audio.py audio/voiceover.mp3` (Satzpausen schneiden → `audio/voiceover_cut.wav`, `plan/timeline.json`)
  → `python3 scripts/sfx_mix.py plan/timeline.json audio/voiceover_cut.wav 15.04` (SFX + Musik + Ducking → `audio/mix.wav`)
- Einblendungen: `python3 scripts/captions.py plan/timeline.json`
- Film rendern (fortsetzbar, Segmente à 100 Frames): `node scripts/render_film.mjs plan/timeline.json 1523 out/segs 540 960 100`
- Zusammenbauen: `bash scripts/assemble.sh` → `out/wie-ueberlebst-du_tornado.mp4`

## Aufbau
- `src/art.js` – Palette, Licht, Grading, Maße von Straße und Haus
- `src/tex.js` – Poly-Haven-Texturen, Welt-UVs
- `src/world.js` – Himmel, Straße, Häuser, Haus mit Flur/Kellertreppe/Keller + Ruine, Bäume, Fahrrad, Auto, Tornado, Trümmer
- `src/fx.js` – Blätter, Wind-Blätter, Staub, Stern, rieselnder Putz
- `src/stage.js` – Posen (u. a. Fahrrad, Kauern, Hände an den Ohren), Platzieren, Kamera
- `src/film.js` – der ganze Film als Funktion der Zeit, Schnitte an den Wort-Zeitstempeln
- `plan/words_raw.json` – Wort-Zeitstempel (ElevenLabs Scribe), `plan/timeline.json` – nach dem Pausenschnitt
