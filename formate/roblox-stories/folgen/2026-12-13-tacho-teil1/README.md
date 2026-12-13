# „Der Tacho“ – Teil 1 (Roblox-Reddit-Story, 13.12.2026)
Kit wie „Die Fernbedienung“ (Ordner daneben): Texturen `tex/`, `node_modules` (three 0.170, n8ao, sharp) und SFX-Grundbestand von dort kopieren.
- Stimme: `audio/voiceover.mp3` (ElevenLabs Adam, eleven_v4) → `python3 scripts/cut_voice.py 1.1` → `plan/timeline.json`
- Musik: „Boys Don't Cry“ ab 6,69 s, −32 LUFS (`scripts/mix_th.py`)
- Prüfen: `node scripts/check_shots.mjs`, Standbilder `node scripts/frames.mjs out/cs "t:…" 216 384`
- HQ-Render: `bash scripts/worker.sh 0 790 & bash scripts/worker.sh 790 1590 &`, dann `scripts/export_fb.sh`
