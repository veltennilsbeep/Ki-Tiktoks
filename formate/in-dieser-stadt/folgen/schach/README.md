# „In dieser Stadt“ – Schachfiguren (Three.js, Roblox-Look)

## Neu rendern
```bash
npm install                                   # three 0.170, n8ao 1.9.3, postprocessing 6.36.4, playwright 1.49.1
python3 scripts/cut_voice.py 1.12              # audio/voiceover_raw.mp3 -> audio/voiceover.wav + plan/timeline.json
node scripts/check_shots.mjs                   # Shot-Liste prüfen (<= 2 s, keine Lücken)
node scripts/dump_cues.mjs                     # plan/cues.json (für SFX)
python3 scripts/mix.py                         # audio/mix.wav (-14 LUFS)
python3 scripts/captions.py                    # out/captions.mov (Untertitel mit Alpha)
node scripts/render.mjs 0 1895 540 960 out/frames   # Bildsequenz (Chrome + SwiftShader)
bash scripts/export.sh                         # out/final.mp4 (1080x1920, 30 fps, H.264 + AAC)
```
Vorschau einzelner Zeiten: `node scripts/still.mjs out/x.png t:12.5,30 540 960`, Kontaktblatt: `bash scripts/cs_full.sh name`.
Debug-Kamera (lokale Koordinaten der Bauernstadt): `EXTRA='&cam=x,y,z,tx,ty,tz,fov' node scripts/still.mjs …`.

## Dateien
- `src/world.js` Aufbau; `src/board.js` Brett, Figuren, Hand, Markierungen; `src/town.js` Städte, Rathaus, Effekte
- `src/story.js` Staging/Cues (alle Zeiten aus `plan/timeline.json`); `src/shots.js` Kamera (Shot je Satz)
- `src/avatar.js` Kit-Avatar + neue Option `bag` (Umhängetasche); `src/cast.js` Besetzung; `src/art.js` Look
- `plan/` Timeline, Shots, Cues, Szenenplan, Untertitel; `input/` die vier Variablen; `PASSLOG.md` Prüfdurchgänge
