# In dieser Stadt – Simon sagt
npm install
python3 scripts/cut_voice.py 1.12      # audio/voiceover_raw.mp3 -> audio/voiceover.wav + plan/timeline.json (Scribe-Zeiten: plan/scribe_raw.py)
node scripts/check_shots.mjs; node scripts/dump_cues.mjs
python3 scripts/mix.py; python3 scripts/captions.py   # Mix + Untertitel/Sprechblasen (out/captions.mov)
bash scripts/render_all.sh             # 1080x1920 PNG-Sequenz (2 Worker)
bash scripts/export.sh                 # out/final.mp4
Vorschau: node scripts/still.mjs out/x.png t:12.5 540 960
Vorläufige Timeline ohne Stimme: python3 scripts/scribe_prov.py
Neu in dieser Folge: Stadt „Stillbach“ (world.js: Backsteinkirche mit flachem Turm, Promenade, endlose Bank mit LOD-Figuren, Bahnhof, Bus, Markt, Kinderzimmer),
Gesichter baby/babycry/babyblink (faces.js), Frisur curl (hair.js), Oberteil onesie + shirt.priest (avatar.js), grey()-Specs für Bank-Figuren (cast.js), Sprechblasen in captions.py.
