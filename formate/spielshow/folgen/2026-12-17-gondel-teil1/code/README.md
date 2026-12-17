# Spielshow S1 · Spiel 1 „Die Gondel“ · Teil 1

Three.js, headless Chromium, eine durchgehende Ego-Einstellung (Skill spielshow-video).

- Setup: `npm i three@0.170 playwright-core`, Schriften Anton/Montserrat nach `fonts/`.
- Standbilder: `./run.sh stills /tmp/st 3 12 22`
- Kamera-Check: `./run.sh trace /tmp/trace.json && python3 camcheck.py /tmp/trace.json` (0 auffällig)
- Rendern: `./run.sh clip out/a.mp4 0 22.6` und `node render.mjs clip out/b.mp4 22.6 45.3`
- Ton: `python3 mix.py ../audio /tmp/mix.wav`
- Zeiten der Stimmen: `VO` + `DL` in video.js (aus den ElevenLabs-Wortzeiten).
- video.js wird aus v2_head/cast/frame/cardparts/apply.js zusammengesetzt: `cat v2_head.js v2_cast.js v2_frame.js v2_cardparts.js v2_apply.js > video.js`
