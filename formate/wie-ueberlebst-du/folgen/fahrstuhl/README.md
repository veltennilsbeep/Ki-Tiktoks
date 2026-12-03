# Wie überlebst du? – Fahrstuhl

Three.js-Projekt (Look: stylized-low-poly, Figuren: Polygonmensch), komplett per Code.

## Befehle
- `npm install` (oder: three/n8ao liegen als `lib/*.tgz`-Entpackung in `lib/`)
- Vorschau-Standbilder: `node scripts/run.mjs 'window.renderList(window.PREVIEW)' out/f/p '?w=540&h=960'`
- Kontaktbogen des ganzen Films: `scripts/contact.sh plan/timeline_est.json 0.6 out/c/a`
- Audio: `python3 scripts/prep_audio.py audio/voiceover_normal.mp3` (Satzpausen schneiden) → `python3 scripts/sfx_mix.py plan/timeline.json audio/voiceover_cut.wav`
- Einblendungen: `python3 scripts/captions.py plan/timeline.json`
- Film rendern (fortsetzbar, Segmente): `node scripts/render_film.mjs plan/timeline_est.json <frames> out/segs 1080 1920 100`
- Zusammenbauen: `bash scripts/assemble.sh`

## Aufbau
- `src/art.js` – Palette, Licht, Grading (alle Look-Konstanten)
- `src/world.js` – Kabine, Flur (Etage 4), Schacht
- `src/cast.js` – Jacke (Reißverschluss, Taschen), rote Kreuze der Rettungskräfte
- `src/shots.js` – Posen, Lichtzustände, Testeinstellungen
- `src/film.js` – der ganze Film als Funktion der Zeit, Schnitte an Wort-Zeitstempeln
- `plan/words_raw.json` – Wort-Zeitstempel (ElevenLabs Scribe) des Original-Takes
