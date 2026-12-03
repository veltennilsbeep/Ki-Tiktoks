# Wie überlebst du? – Tsunami

Three.js-Projekt (Look: stylized-low-poly, Figuren: Polygonmensch), komplett per Code. Kein KI-Bild-/Video-Generator.

## Befehle
- Abhängigkeiten: `three` und `n8ao` liegen entpackt in `lib/`; Render-Browser: Playwright + Chrome, `ffmpeg`, Python 3 mit `numpy`, `scipy`, `Pillow`.
- Texturliste aktualisieren: `bash scripts/tex_index.sh` (Achtung: schaltet auf die neu geladenen Tsunami-Texturen um, siehe unten)
- Standbilder: `bash scripts/stills.sh plan/timeline.json out/t/x 3.0 12.5 40.0`
- Kontaktbogen: `bash scripts/contact.sh plan/timeline.json 0.6 out/c/a 0 54 270 480` → `python3 scripts/csheet.py out/c/a 0.6 0`
- Audio: `python3 scripts/prep_audio.py audio/voiceover.mp3` (Satzpausen schneiden → `audio/voiceover_cut.wav`, `plan/timeline.json`; danach `duration` auf 53.491 setzen = 0,75 s Ausklang)
  → `python3 scripts/sfx_mix.py plan/timeline.json audio/voiceover_cut.wav` (SFX + Undertale-Musik + Ducking → `audio/mix.wav`)
- Einblendungen (Pop-Animation): `python3 scripts/captions_anim.py plan/timeline.json` → `out/captions.mov`
- Film rendern (fortsetzbar, Segmente à 100 Frames): `node scripts/render_film.mjs plan/timeline.json 1605 out/segs 540 960 100`
- Zusammenbauen: `bash scripts/assemble.sh audio/mix.wav out/wie-ueberlebst-du_tsunami.mp4`
- Figuren neu bauen (Blender/bpy): `python3 -I figuren/beach_char.py '<spec-json>' <ausgabe>` – Specs siehe `figuren/specs.md`

## Aufbau
- `src/art.js` – Palette, Licht (goldene Stunde, Sonne über dem Meer), Grading, Geometrie von Strand/Promenade/Treppe/Hügel
- `src/tex.js` – Poly-Haven-Texturen, Welt-UVs
- `src/world.js` – Himmel, Strand + Grube, Meer (CPU-animiert), Riesenwelle (brechendes Profil), Promenade, Ufermauer, Treppen, Hügel, Café, Sirene, Requisiten (Schirme, Liegen, Einhorn, Spaten, Brett), Meeresboden, Möwen
- `src/fx.js` – Gischt, Schaumkante, Spritzer, Blasen, Sand, Tropfen
- `src/film.js` – der ganze Film als Funktion der Zeit, Schnitte an den Wort-Zeitstempeln
- `plan/words_raw.json` – Wort-Zeitstempel (ElevenLabs Scribe), `plan/timeline.json` – nach dem Pausenschnitt
