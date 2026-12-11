# Die Fernbedienung – Teil 1 (Roblox-Story-Format, 11.12.2026)
Rache-Story im Reddit-Stil, Roblox-Look, 2 Teile à ~60 s. Skript/Regeln: Projekt-Doc folge-fernbedienung-teil1.md.
- Texturen (tex/) aus D:\Projekte\Ki Tiktoks\Roblox in dieser Stadt Format\Glueckszahl\glueckszahl_projekt.zip kopieren.
- npm install && npm i sharp@0.33.5
- python3 scripts/cut_voice.py 1.1 -> plan/timeline.json
- Render: scripts/worker.sh <von> <bis> (2 Worker, 1,5x Supersampling + SMAA), dann scripts/mix_fb.py, scripts/captions.py, scripts/export_fb.sh
- Musik ab 15,38 s im Song, -27 LUFS (11 dB unter der Stimme).
