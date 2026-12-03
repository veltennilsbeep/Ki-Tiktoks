# In dieser Stadt – Akku-Folge
npm install
python3 scripts/cut_voice.py 1.12        # Voice-over schneiden + plan/timeline.json
node scripts/check_shots.mjs             # Shotliste prüfen
node scripts/dump_cues.mjs && python3 scripts/mix.py
python3 scripts/captions.py
node scripts/render.mjs 0 1648 1080 1920 out/frames
bash scripts/export.sh                   # -> out/final.mp4
