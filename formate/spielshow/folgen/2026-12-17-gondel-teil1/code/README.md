# Spielshow S1 · Spiel 1 „Die Gondel“ · Teil 1

Three.js, headless Chromium, eine durchgehende Ego-Einstellung (Skill spielshow-video).

- Setup: `npm i three@0.170 playwright-core`, Schriften Anton/Montserrat nach `fonts/`.
- Standbilder: `./run.sh stills /tmp/st 3 12 22`
- Kamera-Check: `./run.sh trace /tmp/trace.json && python3 camcheck.py /tmp/trace.json` (0 auffällig)
- Rendern: `./run.sh clip out/a.mp4 0 27` und `node render.mjs clip out/b.mp4 27 54.25`
- Ton: `python3 mix.py ../audio /tmp/mix.wav`
- Zeiten der Stimmen: `VO` + `DL` in video.js (aus den ElevenLabs-Wortzeiten).
