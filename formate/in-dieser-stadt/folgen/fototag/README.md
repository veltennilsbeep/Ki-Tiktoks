# In dieser Stadt – Fototag
Neu rendern:
1. `npm install` (three 0.170.0, n8ao 1.9.3, postprocessing 6.36.4, playwright 1.49.1), Chrome unter /usr/bin/google-chrome
2. Voice-over: `python3 scripts/cut_voice.py 1.12` (audio/voiceover_raw.mp3 -> audio/voiceover.wav + plan/timeline.json)
3. Prüfen: `node scripts/check_shots.mjs`, Kontaktblatt `bash scripts/cs_full.sh name`
4. Frames: `node scripts/render.mjs <von> <bis> 1620 2880 out/frames2` (1,5x Supersampling)
5. `python3 scripts/mix.py`, `python3 scripts/captions.py`, `bash scripts/export.sh` -> out/final.mp4
Code: src/world.js (Welt), src/story.js (Staging), src/shots.js (Kamera), src/cast.js (Figuren), src/faces.js (neue Gesichter grim/blink/creepysmile)
