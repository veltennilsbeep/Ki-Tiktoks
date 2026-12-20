# KI-TikToks – Arbeitsregeln für Claude

**Der Nutzer heißt Nils.** Immer mit „Nils“ ansprechen, nie mit „Ian“ (alter Name, steht noch in manchen Skills).

Nils’ Produktions-Repository für alle Kurzvideo-Formate (TikTok, YouTube Shorts). Nils spricht Deutsch, locker, duzt.

## Aufbau
- `formate/<format>/` – ein Ordner pro Format, Struktur wie in Nils’ Original-Ordner `D:\Projekte\Ki Tiktoks\`.
  - `folgen/<name>/` – komplette, lauffähige Projekte (src, lib/three, assets, scripts, plan, audio), aus den früheren `*_projekt.zip`.
  - übrige Unterordner (z. B. `Videos/06 Elefant/code`, `Superfest vd5/Code`, `level3/`) – Code und Audio älterer Folgen.
- `shared/sound-effects/` – gemeinsame SFX-Bibliothek (Mixkit/Pixabay, nach Folge sortiert). Zuerst hier suchen.
- `shared/texturen-3d/` – Poly-Haven-Modelle, -Texturen, HDRIs (`models/`, `textures/`, `hdri/`, `lib/`).

| Ordner | Format | Skills |
|---|---|---|
| wie-ueberlebst-du | **eingestellt** (Kanal wird zum Erfindungs-/„Wie funktioniert das?“-Kanal, siehe unten) | – (alte Skills nicht mehr benutzen) |
| backrooms | **pausiert seit 10.12.** (Nils überarbeitet das Format) – Backrooms (Fahrstuhl) | backrooms-skript, backrooms-format, backrooms-fahrstuhl |
| meine-schule | **pausiert seit 10.12. abends** (Nils überarbeitet das Format, keine automatische Produktion) – „Meine Schule liegt …“ (Roblox, Kanal Ronblox) | roblox-schule-skript, roblox-schule-video |
| in-dieser-stadt | „In dieser Stadt“ (Roblox, eingestellt 05.12.) | in-dieser-stadt-* |
| tier-doku | Tier-Doku – **seit 19.12. nur noch Rettungs-Reihe „Tiere retten“, Pflichtlektüre `formate/tier-doku/RETTUNGS-REIHE.md` (geht den Skills vor)** | tier-doku-skript, tier-doku-video |
| frutiger-aero | Frutiger Aero / Zukunft | aero-zukunft-skript, aero-zukunft-video |
| erfindungen | **eingestellt 08.12.** (Kanal ron.films pausiert, wartet auf neues Format von Nils) | – |
| raum-design | Raum Design | raumdesign-skript, raumdesign-video |
| twitch-papierkorb-clipbot | Twitch-Clips → Shorts (läuft lokal auf Nils’ PC) | twitch-papierkorb-clips |

## Feste Entscheidung von Nils (05.12.2026) – gilt dauerhaft
- **„Wie überlebst du?“-Videos werden NIE wieder produziert.** Kamen schlecht an, Nils findet sie selbst nicht gut. Skills wie-ueberlebst-du-format/-video nicht mehr verwenden, keine neuen Folgen, keine Themenvorschläge dafür.
- Der Kanal (Metricool-Brand 8268711, TikTok @ueberlebens_quiz, YouTube „Wie überlebst du“) wird umbenannt und ist jetzt **Testkanal für ein Erfindungs-/„Wie funktioniert das?“-Format**. Vorbild-Daten: das Toaster-Video („Wir erfinden den Toaster nach“, 03.12.) lief auf dem Kanal okay (265 TikTok-Views, 22 Likes, 3 Shares – besser interagiert als die Überlebens-Videos).
- **Entscheidung 05.12. (später am Tag):** Der Kanal macht **nur noch Erfindungen im Toaster-Stil** („Zack-D.-Films-Stil“ = blauer/Cyan-Hintergrund, Format `erfindungen`, Skills erfindungen-skript/-video). Täglich 1 Video, fertig bis 14 Uhr, Nils schaut bis 18 Uhr drüber, ohne Einwand wird um 18 Uhr für TikTok + YouTube eingeplant.
- Den Stil aus Nils’ Beispielvideos (EngineeredWithin, „How does a drill work“: Pixel-Art-3D, Schnitt auf den Beat, ohne Stimme; Instagram /p/DgNncIuxUZg, /p/DeoeR6dAacz, /p/Dgd3pwvysUe) nutzt Nils evtl. später auf einem anderen Kanal – nicht hier.
- Jedes Video soll besser werden als das vorige (Zahlen im Lernlog `formate/erfindungen/LERNLOG.md`).

- **Neue Entscheidung 08.12. (nachmittags): Erfindungen ist auch eingestellt** – performt nicht, kein Video ist wirklich gut gegangen. Für den Kanal (Brand 8268711, ron.films / TikTok @ueberlebens_quiz) **nichts mehr produzieren**, bis Nils ein neues Format vorgibt. Die Punkte oben zum Erfindungs-Format gelten nur noch als Historie.

## Regeln
- Neue Folge = neuer Ordner `formate/<format>/folgen/<name>/`. Als Vorlage die neueste Folge desselben Formats kopieren.
- Nie committen: `.mp4`, `.wav`, `out/`, `frames/`, Zugangsdaten. Einzeldateien müssen unter 95 MB bleiben (GitHub-Grenze).
- Soundeffekte nie mit ElevenLabs erzeugen (Skill keine-elevenlabs-sfx).
- **Video endet mit dem letzten gesprochenen Wort** (Nils, 05.12., alle Formate): höchstens ~0,2–0,3 s danach Schluss, kein Ausklang mit nur Musik. Die letzten Sekunden ohne Handlung schaut keiner, das drückt die Wiedergabe-Metriken. Musik am Ende kurz (≤ 0,3 s) ausblenden.
- **Musik immer mindestens 10 dB unter der Stimme** (Nils, 06.12., alle Formate, gilt dauerhaft): Abstand Musik ↔ Stimme nie unter 10 dB. Vor jedem Upload mit `python3 studio/werkzeuge/musikpegel.py <video.mp4>` am fertigen Video nachmessen (andere Musik als „Fallen Down“: `MUSIK=<musikdatei> python3 …`; geht nur, wenn die Musik ab Sekunde 0 läuft, sonst die fertige Musikspur beim Mischen mit `ebur128` messen); liegt es darunter, mit `studio/werkzeuge/leiser.py` absenken. Hintergrund: See v2 (2,4 dB) und Nebelwald v3 (3,1 dB) wurden auf YouTube wegen der Musik gesperrt.
- **Welt immer vollständig bauen** (Nils, 07.12., alle Formate, gilt dauerhaft): Es darf **keinen einzigen Moment** geben, in dem man sieht, dass die Welt nicht fertig gebaut ist – keine leeren Grünflächen bis zum Horizont, keine Kanten, kein „Ende der Welt“ hinter Fenstern, Türen oder am Bildrand. Draußen: rundherum Häuser/Gebäude, Straßen laufen weiter, ein Horizont-Ring aus Gebäuden/Hügeln. Orte, an die die Handlung geht (z. B. Tankstelle), detailreich ausbauen und im Bild zeigen. **Prüfpflicht:** im Kontaktblatt jede Einstellung darauf ansehen, besonders Blicke aus Fenstern, Fahrten und Kameraschwenks. Mühe geben: schön und detailreich bauen.
- **Stimme nie dumpf filtern** (Nils, 06.12., alle Formate, gilt dauerhaft): Soundeffekte dürfen (und sollen bei schrillen/lauten Stellen) dumpf gemacht werden (Tiefpass/Höhen absenken) – das Voice-over bleibt immer klar und unverändert. Nie einen fertigen Clip, in dem Stimme und Effekte zusammen gemischt sind, als Ganzes filtern; dann die Stimme neu erzeugen und die Effekte getrennt dumpf drunterlegen. Sonst klingt die Stimme dumpf und danach plötzlich normal.
- **Untertitel-Animation immer subtil** (Nils, 09.12., alle Formate, gilt dauerhaft): Wörter ploppen weiter sauber auf (klein → groß, leichtes Federn), aber ruhig: Start bei ~84 % Größe, höchstens ~2 % Überschwinger, Drehung unter 1°, weich einblenden (~0,07 s). Nichts Großes, Wackeliges, Unruhiges. Referenz: `formate/meine-schule/folgen/2026-12-09-zauberschule/zauber/captions.py` (`s = 1 - 0.16·e^(-13u)·cos(17u)`, `rot = 1.0·e^(-11u)·sin(19u)`, `a = min(1, u/0.07)`). Formate mit eigenem Untertitel-Code passen ihn beim nächsten Video daran an.
- **Untertitel etwas weiter unten** (Nils, 13.12., ALLE Formate, gilt dauerhaft): nicht in der Bildmitte, sondern im unteren Drittel – Wortmitte bei ca. 70–75 % der Bildhöhe (1080×1920: ca. y 1340–1440), aber über der TikTok-/Shorts-Bedienleiste (nicht tiefer als ~1600). Nur wenn eine Karte/ein Handy genau dort liegt, darunter oder darüber ausweichen.
- **Nachrichten vorlesen ohne Nummer** (Nils, 13.12., ALLE Formate, gilt dauerhaft): Kommt eine neue Nachricht/Regel aufs Handy, liest die Stimme **nur den Text** vor – nie „Regel 1“, „Regel 2“ … oder „Neue Nachricht:“ davor, direkt mit dem Inhalt anfangen. Die Karte im Bild darf die Nummer weiter zeigen.
- **Render-Qualität wie „Die Fernbedienung“ (Nils, 12.12., ALLE Formate, gilt dauerhaft – geht den Render-Angaben in den Skills vor):** Jedes finale Video so rendern, damit Kanten, Haare und Konturen sauber, rund und scharf sind:
  1. **Supersampling 2× (seit 16.12. abends, Nils: „bestmögliche Qualität“):** jedes Bild in 2160×3840 rendern und mit Lanczos auf 1080×1920 runterrechnen. Dafür `SS=2 MAXN=60 studio/werkzeuge/render_hq.sh <von> <bis>` im Projektordner starten (2 Worker parallel, je halber Bereich, mit `nohup … &`; nie mehr als 2 – sonst Speicher voll; MAXN=60 hält den Speicher frisch). Getestet bei Tier-Doku Rennmaus: ~5,6 s/Bild je Worker, keine Schwarzbilder. Braucht im Projekt `npm i sharp@0.33.5`.
  2. **SMAA** als letzter Pass im Composer (`new SMAAPass(W, H)` nach Grading/OutputPass).
  3. **Kein doppelter RenderPass:** Wird N8AO (`N8AOPass`) benutzt, rendert der die Szene selbst – den `RenderPass` davor weglassen (Bild identisch, halbe Renderzeit).
  4. **Schwarzbild-Schutz:** Bei Speichermangel geht der WebGL-Kontext verloren und alle folgenden Bilder werden schwarz. `render_hq.mjs` erkennt das und startet neu (max. 90 Bilder pro Prozess). Nach jedem Render `python3 studio/werkzeuge/schwarzbild.py out/frames <anzahl>` laufen lassen; bei Treffern mit `--loeschen` löschen und `render_hq.sh` erneut starten.
  5. **Export:** `libx264 -preset slow -tune animation -crf 14 -profile:v high -pix_fmt yuv420p -g 60`, bt709 (`scale=out_color_matrix=bt709:out_range=tv`, `-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv`), AAC 320k 48 kHz, `-movflags +faststart`. Datei < 95 MB (sonst crf 15–17).
  6b. **Allermaximalste Qualität (Nils, 18.12., ALLE Formate, gilt dauerhaft):** zusätzlich zu 1–5: Einzelbilder verlustfrei als PNG (nie JPEG zwischenspeichern), 4× MSAA im Composer-Render-Target (`samples: 4`) plus SMAA, Schatten-Maps 4096, Export `-preset veryslow -crf 12` (wird die Datei > 95 MB: crf 13–14). Kein schneller Vorschau-Render als Abgabe-Video.
  6. Zeit einplanen: ca. 10 s pro Bild, mit 2 Workern ~11 Bilder/min → ein 60-s-Video ≈ 2,5 h. Vorschauen/Kontaktblätter weiter klein (540×960) rendern, nur das Finale in Hochqualität.
- **Schwächen sofort selbst beheben, nicht nur melden** (Nils, 16.12. abends, ALLE Formate, gilt dauerhaft): Jedes Video vor der Abgabe **mindestens 3-mal** komplett durchgehen (Kontaktblatt 1 Bild/s + kritische Stellen in voller Größe). Alles, was nicht perfekt aussieht, direkt verbessern und neu prüfen – und so lange wiederholen, bis nichts mehr auffällt. In der Nachricht an Nils keine „Ehrlich: X sieht nicht gut aus“-Liste mit Dingen, die man selbst hätte fixen können. Nils: „Wenn du merkst, dass etwas nicht so gut ist, dann verbessere das doch.“ Melden nur, was sich wirklich nicht beheben lässt (z. B. braucht neue Stimme/Nils' Entscheidung), mit Grund.
- Vor jedem Upload mehrere Prüfdurchgänge: Standbilder ziehen und ansehen (Hook in den ersten 1–2 s, Licht, kein Flackern, Untertitel lesbar), Ton (Pegel, Sprache verständlich, Musik nicht zu laut).
- Fertiges Video: MP4 ins öffentliche Repo `veltennilsbeep/ki-tiktoks-uploads` (`videos/<id>.mp4`), Raw-URL an Metricool. Hochladen/Planen nur über den Metricool-Connector.
- **Einen Tag Vorlauf (Nils, 20.12. abends, ALLE aktiven Formate, gilt dauerhaft):** Wegen 2×-Supersampling (Render 3–9 h) wird jedes Video **mindestens einen Tag vorher** fertig produziert: Die Morgen-Läufe am Tag D bauen die Videos für **D+1** (10:00 und 18:00) und planen sie ein bzw. legen sie für den Upload-Lauf bereit. Es sollen regelmäßig Videos kommen, auch wenn Nils nichts sagt oder keine Zeit zum Anschauen hat. Alle finalen Videos mit 2× Supersampling (Render-Qualität oben).
- **Nils’ Änderungswünsche sofort speichern (Nils, 20.12. abends, ALLE Formate):** Sagt Nils im Chat, was er künftig anders will, wird das **noch im selben Chat** dauerhaft festgehalten – im Regel-Dokument des Formats (README/RETTUNGS-REIHE/PRODUKTION/LERNLOG „Nils’ Feedback“), bei formatübergreifenden Regeln hier in CLAUDE.md – und committet, damit der nächste automatische Lauf es umsetzt. Die Lauf-Aufträge verweisen auf diese Dateien; die Dateien gehen älteren Angaben in Skills/Aufträgen vor.
- **Fertige Videos nicht nachträglich umbauen (Nils, 20.12. abends, ALLE Formate):** Ist für ein Video die ElevenLabs-Stimme schon erzeugt oder der Render schon fertig, gilt eine neue Regel erst **ab dem nächsten Video**, das noch keine Stimme hat. Nur wenn Nils ausdrücklich sagt „bau dieses Video um“, wird es neu gemacht (spart ElevenLabs-Credits und Renderzeit).
- **Tagesroutine, Dashboard, Feedback:** siehe `studio/ABLAUF.md`. **Spricht Nils im Chat über ein Video oder Format → Abschnitt E dort.** Lernlog pro Format: `formate/<format>/LERNLOG.md`.

## Grenzen der Cloud-Umgebung
- Die Shell erreicht GitHub und npm/pip, aber NICHT ElevenLabs-Downloads, Poly Haven, Mixkit, Pixabay. Deshalb liegen Assets hier im Repository.
- **Downloader (statt BAT-Dateien für Nils):** Für jede Datei von dort einen Auftrag `downloads/auftraege/<name>.json` committen und pushen:
  `{"dateien": [{"url": "https://…", "ziel": "formate/<format>/folgen/<name>/audio/voiceover.mp3"}]}`
  GitHub Actions (`.github/workflows/downloader.yml`) lädt die Dateien in ca. 1 Minute und committet sie. Danach `git fetch --depth=5 origin main:refs/remotes/origin/main && git merge --ff-only origin/main`. Ergebnis pro Datei in `downloads/erledigt/<name>.json`. Erlaubte Hosts: elevenlabsusercontent.com, elevenlabs.io, polyhaven, mixkit, pixabay. Ziel nur unter `formate/` oder `shared/`, max. 95 MB. ElevenLabs-Links laufen nach ein paar Stunden ab, also sofort beauftragen.
- Nicht im Repository (über 95 MB, liegen nur auf Nils’ PC): Backrooms-Rohmodelle `arachnid-character.zip`, `async-backrooms-hazmat.zip`, `Yasu's_Backrooms_Material_Pack_v1.0.zip`; `Erfindungen bauen Format\3D Objekte\Blender.zip`; Poly-Haven-Bäume `fir_tree_01`, `pine_sapling_medium`, `pine_tree_01` (.bin).
