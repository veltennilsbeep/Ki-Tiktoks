# In dieser Stadt – Fünf-Sekunden-Regel
Neu rendern:
1. `npm install` (three 0.170.0, n8ao 1.9.3, postprocessing 6.36.4, playwright 1.49.1), Chrome unter /usr/bin/google-chrome
2. Voice-over: `python3 scripts/cut_voice.py 1.10` (audio/voiceover_raw.mp3 + plan/scribe_raw.py -> audio/voiceover.wav + plan/timeline.json)
3. Prüfen: `node scripts/check_shots.mjs`, Kontaktblätter `bash scripts/cs_shots.sh` / `bash scripts/cs_full.sh name`, Flimmertest `node scripts/flicker.mjs && python3 scripts/flicker_sheet.py`
4. Frames: `bash scripts/render_all.sh` (1080x1920, 2 Worker -> out/frames)
5. `python3 scripts/mix.py`, `python3 scripts/captions.py`, `bash scripts/export.sh` -> out/final.mp4
Code: src/world.js (Stadt + Keller + Requisiten + Versink-Effekt), src/story.js (Staging, alle Zeiten aus der Stimme), src/shots.js (Kamera), src/cast.js (Figuren), src/faces.js (neu: blank/blankoff für den Hausmeister)
