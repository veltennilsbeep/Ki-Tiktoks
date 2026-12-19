# Spielshow S1 · Spiel 1 „Die Gondel“ · Teil 3 „Hunderttausend“

Three.js, headless Chromium, eine durchgehende Ego-Einstellung (Skill spielshow-video).
Hook: Julian springt in die abfahrende Gondel 2 und hängt über dem Abgrund. Drinnen: Rocco, Bulle, Mira, Timo (133, neu).
Übergewicht → Rocco will Julian rauswerfen, stößt dann Timo raus, Timo hängt an der Kante. Frage: Timo hochziehen oder loslassen?

- Setup: `npm i three@0.170 playwright-core`, Schriften Anton/Montserrat nach `fonts/`. Server: Port 8767 (run.sh startet ihn).
- video.js = `cat p3_head.js p3_cast.js p3_frame.js p3_cardparts.js p3_apply.js > video.js`
- Standbilder: `./run.sh stills /tmp/st 3 12 22` (Vorschau 1080, ohne Supersampling)
- Kamera-Check: `./run.sh trace /tmp/trace.json && python3 camcheck.py /tmp/trace.json`
- **Finale (Maximal-Qualität):** `node render.mjs hq out/c1.mkv 0 11.5` usw. – rendert `index.html?ss=2` (2160×3840, 4× MSAA, SMAA, Schatten 4096) als PNG, Lanczos auf 1080×1920, verlustfreies Zwischenvideo. Danach zusammenfügen und `libx264 -preset veryslow -tune animation -crf 12`.
- Ton: `python3 mix.py ../audio /tmp/mix.wav` (Stimmen-Richtung aus voicepan.json = `node pan.mjs`)
- Stimmen: Mira = Trixi, Rocco = Marek, Timo = Sam (cUNmvfLD2G6l2g628j6f), Durchsage = Laura Vox, Frage = Daniel.
