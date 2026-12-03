# Wie überlebst du? – Zug

Three.js-Projekt (Look: stylized-low-poly, Figuren: Polygonmensch), komplett per Code. Kein KI-Bild-/Video-Generator.

## Befehle
- Abhängigkeiten: `three` und `n8ao` liegen entpackt in `lib/`; Render-Browser: Playwright + Chrome (`/usr/bin/google-chrome`), `ffmpeg`, Python 3 mit `numpy`, `scipy`, `Pillow`.
- Texturliste aktualisieren: `bash scripts/tex_index.sh`
- Standbilder prüfen: `node scripts/run.mjs 'window.renderList([["innen",0],["baum",0]])' out/t/a '?w=540&h=960'`
- Kontaktbogen: `bash scripts/contact.sh plan/timeline.json 0.5 out/c/a 0 63.3` → `python3 scripts/csheet.py out/c/a 0.5 0`
- Audio: `python3 scripts/prep_audio.py audio/voiceover.mp3` (Satzpausen schneiden → `audio/voiceover_cut.wav`, `plan/timeline.json`)
  → `python3 scripts/sfx_mix.py plan/timeline.json audio/voiceover_cut.wav 15.04` (SFX + Musik + Ducking → `audio/mix.wav`)
- Einblendungen: `python3 scripts/captions.py plan/timeline.json`
- Film rendern (fortsetzbar, Segmente à 100 Frames): `node scripts/render_film.mjs plan/timeline.json 1899 out/segs 540 960 100`
  (540×960 intern, Lanczos auf 1080×1920; für volle Auflösung `1080 1920` angeben)
- Zusammenbauen: `bash scripts/assemble.sh` → `out/wie-ueberlebst-du_zug.mp4`

## Aufbau
- `src/art.js` – Palette, Licht, Grading, Zug-Maße (alle Look-Konstanten)
- `src/tex.js` – Poly-Haven-Texturen (mit Ersatz, falls eine fehlt), Welt-UVs
- `src/world.js` – Wagen (Innenraum, Führerstand, roter Notfallknopf), Gleis, Gelände, Wald, umgestürzter Baum, Himmel, Licht
- `src/fx.js` – Blätter, Staub, Funken, Cartoon-Stern (deterministisch)
- `src/stage.js` – Posen, Platzieren von Figuren in Wagen/Welt, Fahrgäste
- `src/film.js` – der ganze Film als Funktion der Zeit, Schnitte an den Wort-Zeitstempeln der echten Aufnahme
- `src/shots.js` – Test-Einstellungen
- `plan/words_raw.json` – Wort-Zeitstempel (ElevenLabs Scribe) des Original-Takes, `plan/timeline.json` – nach dem Pausenschnitt
