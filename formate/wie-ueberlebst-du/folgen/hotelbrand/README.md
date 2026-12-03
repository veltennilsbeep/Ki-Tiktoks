# Wie überlebst du? – Hotelbrand

Three.js-Projekt (Look: stylized-low-poly, Figuren: Polygonmensch), komplett per Code. Kein KI-Bild-/Video-Generator.

## Befehle
- Abhängigkeiten: `three` und `n8ao` liegen in `lib/`; Render-Browser: Playwright + Chrome, `ffmpeg`, Python 3 mit `numpy`, `scipy`, `Pillow`.
- Texturliste aktualisieren: `bash scripts/tex_index.sh`
- Kontaktbogen: `bash scripts/contact.sh plan/timeline.json 0.6 out/c/a 0 48.5 270 480` → `python3 scripts/csheet.py out/c/a 0.6 0`
- Audio: `python3 scripts/prep_audio.py audio/voiceover.mp3` (Satzpausen schneiden → `audio/voiceover_cut.wav`, `plan/timeline.json`)
  → `python3 scripts/sfx_mix.py plan/timeline.json audio/voiceover_cut.wav 48.5` (SFX + Musik + Ducking → `audio/mix.wav`)
- Einblendungen (Pop-Animation, Alpha-Ebene): `python3 scripts/captions_anim.py plan/timeline.json 48.5` → `out/captions.mov`
- Film rendern (fortsetzbar, Segmente à 50 Frames): `node scripts/render_film.mjs plan/timeline.json 1455 out/segs 540 960 50`
- Zusammenbauen: `bash scripts/assemble.sh` → `out/wie-ueberlebst-du_hotelbrand.mp4`

## Aufbau
- `src/art.js` – Palette (Nacht/Feuer), Licht, Grading, Maße von Gebäude, Zimmer, Flur, Fallrohr
- `src/tex.js` – Poly-Haven-Texturen, Welt-UVs
- `src/world.js` – Nachthimmel, Hotel-Fassade (15 Etagen, Balkone), Zimmer 1207 mit Bad, Flur mit Fahrstuhl, Fallrohr mit Halterungen/Schrauben, Straße, Park, Stadt
- `src/fire.js` – Flammen (Shader), Rauch, Funken, Wasserstrahl/Tropfen
- `src/gear.js` – Feuerwehr-Ausrüstung (Helm, Maske, Flasche, Reflexstreifen, Helmlampe)
- `src/stage.js` – Posen (Bett, Klettern, Sturz, Knien, Telefon …), Kamera
- `src/film.js` – der ganze Film als Funktion der Zeit, Schnitte an den Wort-Zeitstempeln
- `plan/words_raw.json` – Wort-Zeitstempel (ElevenLabs Scribe), `plan/timeline.json` – nach dem Pausenschnitt
