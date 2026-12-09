# 14 Tage bis sie kommt – tägliche Produktion (Läufe „Studio 2f-A“ 06:37 und „Studio 2f-B“ 09:37, Europe/Warsaw)

Gilt ab 10.12.2026. Regeln, Staffelplan und Takt: `README.md` (hat Vorrang). Kanal ron.films, Metricool-Brand 8268711, TikTok + YouTube, Zeitzone Europe/Warsaw.

## Welche Folge?
- Folge-Liste und Status: `folgen/staffel1-daniel/plan/folgen.json` (`[{"n", "titel", "option", "abstimmung_ende", "slot", "metricool_id", "status"}]`). Fehlt sie, aus README + `studio/tage/*/14-tage.json` ableiten und anlegen.
- **Lauf A (ab 06:37):** Gewinner-Folge (gerade Nummer n) für **heute 18:00**. Ist der Slot heute 18:00 schon belegt (z. B. 10.12.: F2) → nichts tun, kurz loggen, Ende.
- **Lauf B (ab 09:37):** Verlierer-Folge n+1 für **morgen 10:00**. Wartet zuerst (bis 3 h, alle 5 Min. `git fetch`), bis Lauf A seine Folge n committet hat, denn Folge n+1 baut auf Daniels Stand nach Folge n auf. Ist der Slot morgen 10:00 belegt (z. B. 11.12. 10:00 = F3) → nichts tun.
- Nach F15 (17.12. 10:00) ist die Staffel vorbei: nichts mehr produzieren, Nils fragen, wie es weitergeht.

## Abstimmung auswerten (nur Lauf A)
- Die Abstimmung der beiden letzten Folgen (Paar) zählen: Kommentare unter den Posts auf TikTok und YouTube, die eines der beiden Wörter enthalten. Quellen: Metricool (Post-Daten/Kommentare, falls verfügbar), sonst eingebauter Browser bzw. Claude in Chrome, wenn in der Sitzung vorhanden (nur lesen, nichts posten).
- Weniger als 5 eindeutige Stimmen oder keine Quelle erreichbar → per Zufall wählen. Ergebnis + Zählung (oder „Zufall“) in `folgen/staffel1-daniel/plan/folgen.json` und `LERNLOG.md` notieren.
- Die Gewinner-Folge sagt „<Option> hat gewonnen“ bzw. „Ihr habt kommentiert: …“; die Verlierer-Folge (Lauf B) nimmt die andere Option („Und jetzt das, was knapp verloren hat“). Beide enden mit der nächsten Abstimmung laut Staffelplan.

## Bauen (beide Läufe)
- Ordner `folgen/staffel1-daniel/`: neue Folge = `f<n>/` (Kopie von `f3/` als Vorlage: cut_voice.py, check_cut.py, snap_sync.py, check_sync.py, mix.py, export.sh), `src/video_f<n>.js` (Vorlage `src/video_f3.js`), `video<n>.html`, Bilder in `frames<n>/` (nie committen).
- Daniels Stand: `src/daniel.js` Regler; Stand nach jeder Folge in `plan/zustaende.json` fortschreiben. Änderungen sind dauerhaft (Kettenreaktion): was einmal verbessert ist, bleibt so.
- Aufbau ~1 Minute: Hook mit Tag-1-Daniel im alten Zimmer → „In X Tagen kommt seine Discord-Freundin Lea … Sie weiß nicht, wie er wirklich aussieht … ihr müsst ihm helfen“ → aktuelle Version → „Ihr habt kommentiert: …“ + Kommentar-Karte → Probleme aufzählen → „Verbesserung Nummer eins/zwei/drei“ mit Stempel → Gag/Kettenreaktion → Regler „STAND NACH TAG n“ → Abstimmung (2 Optionen, Karte wie F2/F3) → „Kommentiert ein Wort.“
- Stimme Richard (LDCdGI9VBV7e0FNytPbb, eleven_v4), 1 Take, Tempo 1,08, Download über den Downloader aus CLAUDE.md, Scribe-Timing. Musik animal_crossing_6am −27 LUFS. SFX nur aus `sfx/` bzw. `shared/sound-effects/`. Wort „Verbesserung“, nie „Fix“. Barfuß: 5 Zehennägel. Welt vollständig bauen (neue Orte wie Friseur, Zahnarzt, Gym, Fahrschule detailreich, mit Umgebung).
- Untertitel-Animation subtil laut CLAUDE.md (Nils, 09.12.): Start ~84 % Größe, ≤ 2 % Überschwinger, Drehung < 1°, weich einblenden ~0,07 s – den Untertitel-Code in `src/hud.js`/`video_f<n>.js` beim ersten neuen Video daran anpassen.
- Rendern 720×1280 mit 2 Workern (`PAGE=video<n>.html node scripts/vrender.mjs …`), Export 1080×1920.
- Prüfen: Standbilder/Kontaktblatt (Hook, Licht, Untertitel, Welt fertig), `scripts/flimmer.py`, −14 LUFS / −1 dBTP, Musik ≥ 10 dB unter der Stimme, Ende ≤ 0,3 s nach dem letzten Wort. In `f<n>/PASSLOG.md` festhalten.

## Hochladen + Einplanen (beide Läufe, selbst)
- MP4 nach `veltennilsbeep/ki-tiktoks-uploads` `videos/<datum>-14tage-daniel-folge<n>.mp4` (vorher fetch + `reset --hard origin/main`, nur die eigene Datei, danach `git show --stat HEAD`).
- `createScheduledPost` Brand 8268711, tiktok + youtube, Lauf A heute 18:00, Lauf B morgen 10:00 (Europe/Berlin = gleiche Zeit). tiktokData {title "14 Tage bis sie kommt – Tag n", isAigc true}, youtubeData {title "… – Tag n #shorts", type short, madeForKids false}. Text: 1 Satz zur Folge + „<A> oder <B>? Kommentiert ein Wort!“ + #14tagebissiekommt #glowup #discord #fyp.
- `studio/tage/<heute>/14-tage.json` (Video an `videos` anhängen, status `eingeplant`, `geplant_fuer`, `metricool_id`), Code committen (kein MP4/WAV/PNG), Dashboard laut ABLAUF D.
- Nachricht an Nils (SendUserMessage): welche Folge, wann sie läuft, wie die Abstimmung ausging (oder Zufall), Link aufs Dashboard. Sagt Nils im Chat „stopp“, Post in Metricool zurückhalten.
