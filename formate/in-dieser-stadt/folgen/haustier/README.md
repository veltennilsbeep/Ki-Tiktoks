# In dieser Stadt – Haustier
npm install
python3 scripts/cut_voice.py 1.12      # audio/voiceover_raw.mp3 -> audio/voiceover.wav + plan/timeline.json
node scripts/check_shots.mjs; node scripts/dump_cues.mjs
python3 scripts/mix.py; python3 scripts/captions.py
bash scripts/render_all.sh             # 1080x1920 PNG-Sequenz (2 Worker), danach schwarze Frames prüfen
bash scripts/export.sh                 # out/final.mp4
Vorschau: node scripts/still.mjs out/x.png t:12.5 540 960
Neu in dieser Folge: src/animals.js (Block-Tiere), avatar.js (beard, goggles, apron, flatcap, veil, dress), hair.js (Haargummi-Farbe), Kamera-Helfer nl() in shots.js
