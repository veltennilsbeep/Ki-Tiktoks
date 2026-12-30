# 14 Tage bis zum Abiball (Staffel 2: Lena) – tägliche Produktion mit einem Tag Vorlauf

Gilt ab 21.12.2026 (Nils, 20.12. abends). Läufe „Studio 2f-A“ (~05:37) und „Studio 2f-B“ (~06:37), Europe/Warsaw.
Regeln der Staffel: `folgen/staffel2-lena/README.md` (hat Vorrang, dort stehen alle Vorgaben von Nils). Staffel 1 (Daniel) ist abgeschlossen.
Kanal ron.films, Metricool-Brand 8268711, TikTok + YouTube. **Jeden Tag 2 Folgen: 10:00 und 18:00.**

## Ausnahme 23.12. (Nils): F9–F15 in eigenen Chats
- F9 (24.12. 10:00), F10 (24.12. 18:00), F11 (25.12. 10:00), F12 (25.12. 18:00), F13 (26.12. 10:00), F14 (26.12. 18:00), F15 (27.12. 10:00) werden am 23.12. parallel in eigenen Läufen „Lena F<n>“ gebaut und eingeplant. **Die täglichen Läufe 2f-A/2f-B bauen nichts, solange eine dieser Folgen in folgen.json fehlt, „in arbeit“ ist oder ihr Slot belegt ist** – dann nur prüfen, ob die Folge für morgen eingeplant ist, und Nils per PushNotification Bescheid geben, falls nicht. F16 (Finale) nur nach Nils' Okay.

## Takt (einen Tag Vorlauf)
- Am Tag D bauen die Läufe die beiden Folgen für **D+1**: **Lauf A → D+1 10:00**, **Lauf B → D+1 18:00** (Folge n+1, baut auf Lenas Stand nach Folge n auf).
- Folge-Liste, Slots, Status: `folgen/staffel2-lena/plan/folgen.json`. Nächste Folge = höchste Nummer + 1. Ist der Ziel-Slot in Metricool (getScheduledPosts) oder in folgen.json schon belegt → nichts bauen, kurz loggen, Ende.
- **Lauf B** wartet, bis Lauf A seine Folge n mit Skript, geschnittener Stimme und `status: "skript"` (oder später) in folgen.json committet hat (bis 3 h, alle 5 Min. `git fetch`), damit Lenas Stand stimmt. Erst dann eigene Stimme erzeugen. Kommt nichts: Nils per PushNotification Bescheid geben und abbrechen.

## Abstimmungs-Rhythmus (wie Tims Haus)
- Folgen-Paar: **10:00 = Verlierer-Folge** der vorigen Abstimmung („Und jetzt das, was knapp verloren hat: …“), **18:00 = Gewinner-Folge** der nächsten Abstimmung („Ihr habt kommentiert: …“). Beide Folgen eines Tages enden mit derselben neuen Abstimmung laut Staffelplan im README.
  Beispiel: 21.12. 10:00 F3 Zimmer (Verlierer Abst. 1), 18:00 F4 Pickel (Gewinner Abst. 2, Ende Abst. 3 Brille/Monobraue) → 22.12. 10:00 F5 Zähne (Verlierer Abst. 2, Ende Abst. 3), 18:00 F6 = Gewinner Abst. 3 (Ende Abst. 4) → 23.12. 10:00 F7 = Verlierer Abst. 3 …
- Gewinner bestimmen: Kommentare unter den Posts mit dieser Abstimmung zählen (Metricool oder Browser, nur lesen). Wegen des Vorlaufs ist die Abstimmung oft noch nicht gelaufen → dann **Option A aus dem Staffelplan** nehmen (Ergebnis bzw. „Vorlauf, Option A“ in folgen.json + LERNLOG notieren).
- Nach Abstimmung 7 kommt das Finale (Ball) laut README. Danach nichts mehr bauen, Nils fragen.

## Bauen
- Ordner `folgen/staffel2-lena/`: `f<n>/` (Kopie von `f4/`: cut_voice.py, check_cut.py, snap_sync.py, check_sync.py, mix.py, export.sh), `src/video_f<n>.js` (Vorlage: neueste Folge, z. B. `src/video_f4.js`), `video<n>.html` (Kopie von `video4.html`, Nummer anpassen), Bilder in `out/frames<n>/` (nie committen). Lenas Stand nach jeder Folge als `LENA_*`-Objekt in der Folge fortschreiben (Änderungen bleiben dauerhaft).
- Aufbau (README): **Intro zeigt das Problem dieser Folge VORHER** („Das ist Lena. Sie …“ + scheitert an etwas) → „Und das war Lena vor X Tagen …“ (Rückblende 03:12, Brösel aufs Handy, „klar 😊“) → „Das Problem: … Ball ist in X Tagen“ → „Ihr habt kommentiert: …“ bzw. „Und jetzt das, was knapp verloren hat: …“ + Kommentar-Karte + Badge „TAG n“ → Probleme → „Verbesserung Nummer eins/zwei/drei“ mit Stempel → Gags mit Brösel → Vorher/Nachher-Wisch + Regler „STAND NACH TAG n“ (HOODIE-GOBLIN ↔ BALLKÖNIGIN) → Überleitung zum nächsten Problem → Abstimmung mit Hervorhebung (A hell/B dunkel, dann umgekehrt) → „Kommentiert ein Wort.“
- **Länge 1:00–1:08, ideal 1:01–1:02 (Nils 31.12., README „Feste Regeln … 31.12.“), Skript ~185–195 Wörter.** Nach dem kompakten Schnitt: Skript schreiben → Stimme (Richard LDCdGI9VBV7e0FNytPbb, eleven_v4, 1 Take) → Downloader-Auftrag → Wortzeiten (aus der Antwort oder Scribe `creative_transcribe_audio`) → `scripts/el2words.py` → `cut_voice.py` messen. Unter 60 s: Satz ergänzen, neu erzeugen, neu messen. Über 64 s: ganze Sätze an Satzgrenzen herausschneiden (kein neuer Take), bis 61–63 s. Erst dann Szenen bauen. Abstimmung immer vor Karo ohne Welt (`HU.root.visible = false`), Intro-Rückblende nach README (Michael selbst, dann Schublade von oben mit Dating-App).
- Nachrichten auf dem Handy ohne „Regel 1“ o. ä. vorlesen. Untertitel subtil, Wortmitte ~72 % Höhe. Welt vollständig bauen (neue Orte wie Zahnarzt, Optiker, Kleiderladen detailreich mit Umgebung). Musik animal_crossing_6am −27 LUFS (≥ 10 dB unter der Stimme). SFX nur aus `folgen/staffel2-lena/sfx/` bzw. `shared/sound-effects/`, nie ElevenLabs.
- Prüfen: Stills 540×960 (`node scripts/still.mjs video<n>.html out/v<n> 540 960`) + Kontaktblatt (`scripts/sheet2.py`), mindestens 3 Runden, alles Auffällige selbst beheben (Kamera in Wänden, Figur abgeschnitten, Requisit unsichtbar, Label über Gesicht).
- **Finaler Render nur in bester Qualität:** `SS=2 MAXN=60 nohup ../../../../studio/werkzeuge/render_hq.sh 0 <Bilder> out/frames<n> video<n>.html > out/hq<n>.log 2>&1 &` – **nur 1 Worker** (2 = Speicher voll), ≈ 15–16 s/Bild → 60-s-Folge ≈ 8–9 h. Danach `python3 ../../../../studio/werkzeuge/schwarzbild.py out/frames<n> <Bilder>`, dann `cd f<n> && FR=../out/frames<n> bash export.sh audio/mix.wav ../out/final_f<n>.mp4` (veryslow crf 12, ohne `timeout`).
- **Im Lauf bleiben, bis alles fertig ist:** Hintergrundprozesse sterben, wenn der Lauf endet. Während des Renders alle ~9 Min. mit `sleep 540; ls out/frames<n> | wc -l` den Fortschritt prüfen (hängt er > 15 Min., Chromium beenden – `render_hq.sh` macht weiter). Nicht vorher beenden. **Vor Nachrendern/Einplanen** immer `git fetch` + Metricool prüfen, ob eine andere Sitzung schon rendert oder eingeplant hat (21.12.: F4 sonst doppelt).
- Checks am fertigen MP4: `ffmpeg -v error -i X -f null -`, `scripts/flimmer.py`, ebur128 (−14 LUFS / −1 dBTP), Kontaktblatt 1 Bild/s, Musikabstand, Ende ≤ 0,3 s nach dem letzten Wort, < 95 MB.

## Hochladen + Einplanen (beide Läufe selbst)
- MP4 nach `veltennilsbeep/ki-tiktoks-uploads` `videos/<datum D+1>-14tage-lena-folge<n>.mp4` (vorher fetch + `reset --hard origin/main`, nur die eigene Datei), Raw-URL mit `curl -sI` prüfen.
- `createScheduledPost` Brand 8268711, Europe/Berlin, D+1 10:00 bzw. 18:00, tiktok + youtube. tiktokData {title "14 Tage bis zum Abiball – Tag n", isAigc true}, youtubeData {title "14 Tage bis zum Abiball – Tag n #shorts", type short, madeForKids false}. Text: 1–2 Sätze zur Folge + „<A> oder <B>? Kommentiert ein Wort!“ + #14tagebiszumabiball #glowup #abiball #fyp.
- folgen.json (status `eingeplant`, slot, metricool_id, dauer, musikabstand), `studio/tage/<D>/14-tage.json` (Video an `videos` anhängen, `geplant_fuer`), LERNLOG kurz, Code committen (kein MP4/WAV/PNG), Dashboard laut ABLAUF D, Datei an Nils (SendUserFile) + kurze Nachricht: welche Folge, wann sie läuft, wie die Abstimmung gewählt wurde.
- Der Upload-Lauf (C) plant für 14 Tage nichts ein.

## Staffel 3 „Michael, der Waldmann“ (in Vorbereitung, Nils 29.12.)
- Ordner `folgen/staffel3-michael/` (README dort), Story + Vorgaben im Format-README („Staffel 3 …“), Staffelplan `plan/STAFFELPLAN.md`, Skript Folge 0 `f0/SKRIPT.md`.
- Welt fertig: `src/huette.js` (Hütte, Zaun, Gehege, Dusche, Plumpsklo, Feuerstelle, Wald). Noch offen: Figuren Michael, Günther, Steffi – **vorher Bilder an Nils**.
- **Lauf A/B produzieren für Staffel 3 erst, wenn Nils Folge-0-Skript und Figuren freigegeben hat** (steht dann hier). Bis dahin wie gehabt nur loggen.
- **Start Staffel 3 (Nils 29.12. ~16 Uhr, Chat):** Folge 0 wird **30.12. 10:00** eingeplant (TikTok + YouTube, **keine Werbung** fürs lange Video – auf keiner Plattform), vom Chat, der sie rendert. **Teil 1 (BART, Gewinner Abst. 1, Vorlauf → Option A)** und **Teil 2 (ZÄHNE, Verlierer)** werden ab 29.12. parallel in eigenen Läufen „Michael Teil 1/2“ gebaut: Teil 1 → **30.12. 18:00**, Teil 2 → **31.12. 10:00**. Danach übernehmen die täglichen Läufe A/B im Takt (Lauf A = D+1 10:00, Lauf B = D+1 18:00) mit Teil 3 ff. laut `staffel3-michael/plan/STAFFELPLAN.md`.
- **Bart-Folge:** Nils mag den Bart – Ergebnis von Teil 1 ist ein **gepflegter, geformter Vollbart** (nicht rasiert), Günthers Nüsse/Nest raus.
