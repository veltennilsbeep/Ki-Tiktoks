# Wie überlebst du? – Vulkan (05.12.2026)

Three.js-Projekt (Look: stylized-low-poly, Figuren: Polygonmensch), komplett per Code, Basis = Tornado-Projekt. Kein KI-Bild-/Video-Generator.

## Befehle
- Audio: `python3 scripts/prep_audio.py audio/voiceover.mp3` (Satzpausen schneiden → `plan/timeline.json`, danach `duration` +0,75 s Ausklang) → `python3 scripts/sfx_mix.py plan/timeline.json audio/voiceover_cut.wav`
- Einblendungen: `python3 scripts/captions_anim.py plan/timeline.json 42.91` → `out/captions.mov`
- Einzelbilder: `bash scripts/frames.sh "3.0,12.5" out/t/x 540 960`
- Kontaktbogen: `bash scripts/contact.sh plan/timeline.json 1.0 out/c/a 0 43 270 480 && python3 scripts/csheet.py out/c/a 1.0 0`
- Schnitt-Prüfung (Einstellungslängen): `bash scripts/shotcheck.sh`
- Film rendern (fortsetzbar): `node scripts/render_film.mjs plan/timeline.json 1287 out/segs 1080 1920 100`
- Zusammenbauen: `bash scripts/assemble.sh`

## Neu gegenüber Tornado
- `src/volcano.js` – Vulkankegel mit Lavaströmen, Eruptionssäule (Instancing), Lava-Bomben, rollende Aschewand, Ascheregen, Motorrauch, Asche-Shader (`ashify`, Uniform `ASH`)
- `src/film.js` – neuer Film, Einstellungen per `cuts()`/`at()` im ~1,5-s-Takt
