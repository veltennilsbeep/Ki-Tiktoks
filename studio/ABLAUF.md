# Studio-Ablauf (automatische Tagesroutine)

Nils will so wenig Handarbeit wie möglich. Alle Läufe arbeiten in der Cloud, **ohne Nils’ PC**.
Sprache: Deutsch, locker, ehrlich. Nils will knallharte Einschätzungen, kein Schönreden.

## Feste Daten
- **Repos:** `veltennilsbeep/ki-tiktoks` (privat, Arbeit) und `veltennilsbeep/ki-tiktoks-uploads` (öffentlich, nur fertige MP4s für Metricool).
- **Dashboard:** Artifact „Nils Studio“, slug `544d016f-2988-436f-a329-ef177f0eb869`, https://claude.ai/artifact/BQmeJR17up49hiMv7JNHDS — Dateien `index.html` (nicht anfassen), `daten.json`, `vorschau/<id>.mp4`.
  Datenbank-Collection `feedback/<video-id>`: `entscheidung` = `stopp` (Knopf „Nicht hochladen“) | `freigegeben` (Knopf „Für Upload freigeben“) | `passt` (zurückgenommen) | `im_chat` (im Chat mit Nils geändert, neue Version liegt bereit), `text`, `zeit`.
  **Nils gibt Feedback im Chat, nicht auf der Seite.** Es gibt keine Notiz-Felder mehr (`notizen` ignorieren).
- **Zeitzone:** Europe/Warsaw. Datum `JJJJ-MM-TT` immer in dieser Zeitzone bestimmen.

## Zwei Videos pro Tag (Nils, 07.12. abends – gilt dauerhaft, ab Produktion 08.12.)
- **Jedes aktive Format macht 2 Videos am Tag**, beide werden am nächsten Tag gepostet: **Video 1 → 10:00, Video 2 → 18:00** (Europe/Warsaw), auf allen Kanälen gleich. Ziel: mehr Chancen auf einen viralen Treffer, und Nils hat immer 2 Optionen – stoppt er eins, geht das andere trotzdem raus.
- Diese Zeiten ersetzen alle früheren festen Posting-Zeiten (Ronblox 16:00, Backrooms 19:00, Erfindungen 20:00, Tier-Doku 18:00, Notfall-Alarm 10:00). Steht in einem älteren Lauf-Auftrag noch eine andere Uhrzeit, gilt diese Datei.
- Zwei Produktionsläufe pro Format: **Lauf 1** (ab ~06:15) macht Video 1 (`"slot": "10:00"`), **Lauf 2** (ab ~09:15) macht Video 2 (`"slot": "18:00"`). Beide mit voller Qualität und beiden Prüfdurchgängen – nicht wegen des zweiten Videos schludern.
- Video 2 ist **ein anderes Thema** als Video 1 (andere Schule/anderes Tier/anderes Gerät, andere Bauart). Bei Serien-Formaten (Backrooms „Tage“, Notfall-Alarm „Teile“) ist Video 2 der **nächste Tag/Teil nach Video 1**.
- Die beiden Videos des Tages von 05.–07.12. bleiben bei ihren schon eingeplanten Zeiten; die neue Regel greift für alles, was ab 08.12. produziert wird (Posts ab 09.12.).

## Aktive Formate (hier ändern, um hochzufahren)
„Videos/Tag“ = Summe beider Produktionsläufe. **Jeder einzelne Lauf macht genau 1 Video** (Lauf 1 → Slot 10:00, Lauf 2 → Slot 18:00).

| Format-Ordner | Videos/Tag | Metricool-Brand | Netzwerke | Skills |
|---|---|---|---|---|
| tier-doku | 2 | 8578541 (Tier Architekt) | tiktok, youtube | tier-doku-skript, tier-doku-video |
| meine-schule | **0 – PAUSIERT (Nils, 10.12. abends)** | 8579241 (Ronblox) | tiktok, youtube | roblox-schule-skript, roblox-schule-video; **`formate/meine-schule/BAUKASTEN.md` (Story-System seit 07.12.) hat Vorrang**, Vorlage = neueste Folge |
| backrooms | **0 – PAUSIERT (Nils, 09.12. abends)** | 8578863 (Backrooms Geschichten) | tiktok, youtube | backrooms-fahrstuhl (+ backrooms-skript nur für Bausteine); **Format „Tage“ laut `formate/backrooms/FORMAT-TAGE.md` hat Vorrang** |
| 14-tage | 2 (eigener Takt, siehe Hinweis) | 8268711 (ron.films) | tiktok, youtube | kein Skill: `formate/14-tage/README.md` + `PRODUKTION.md` |
| notfall-alarm | 2 | 8578997 (Frutiger Professor) | tiktok, youtube | kein Skill: `formate/notfall-alarm/FORMAT.md` + `PRODUKTION.md` + `LERNLOG.md`, Vorlage = neueste Folge (Code in `folgen/<folge>/code/`) |

Hinweis: **Ronblox/Meine Schule ist ab 11.12. pausiert (Nils, 10.12. abends: „fürs Erste nichts automatisch produzieren, ich setze mich nochmal mit dem Format auseinander“).** Produktionsläufe „Studio 2c“ und „Studio 2c-2“ sind deaktiviert. Analyse: Zahlen weiter ins Lernlog, aber keine Themen/Pläne für Meine Schule. Upload-Lauf: für Ronblox nichts Neues einplanen (Drachenrennen 11.12. 10:00 ist schon eingeplant). Neues Format wird mit Nils im Chat entwickelt (Recherche: Mitrate-Formate wie „Errate die Regel“, „Wer lügt?“).
Hinweis: Ronblox (8579241) zeigt seit 05.12. nur noch **„Meine Schule liegt …“** (Hauptformat), KEINE „In dieser Stadt“-Videos mehr. Posting-Zeit Ronblox: **10:00 + 18:00** (seit Produktion 08.12., vorher 16:00).
Hinweis: **erfindungen ist eingestellt (Nils, 08.12. nachmittags)** – kein Video hat wirklich gezündet. Für den Kanal ron.films (Brand 8268711) wird **nichts mehr produziert, analysiert oder geplant**, bis Nils ein neues Format nennt. Die Produktionsläufe „Studio 2a“ und „Studio 2a-2“ sind pausiert. **Ausnahme (Nils, 08.12.):** Die zwei schon fertigen Videos vom 08.12. (Wasserkocher 10:00, Mikrowelle 18:00 am 09.12.) plant der 18-Uhr-Lauf am 08.12. noch ganz normal ein – das sind die letzten. „Wie überlebst du?“ ist ebenfalls eingestellt (05.12.).
Hinweis: **ron.films (8268711) zeigt ab 10.12. das Format „14 Tage bis sie kommt“** (`formate/14-tage/`, Nils, 09.12.). Eigener Takt: täglich 2 Folgen, die Läufe „Studio 2f-A“ (06:37, Gewinner-Folge für heute 18:00) und „Studio 2f-B“ (09:37, Verlierer-Folge für morgen 10:00) produzieren **und planen selbst ein** – Ablauf in `formate/14-tage/PRODUKTION.md`, Regeln in `formate/14-tage/README.md`. **Der Upload-Lauf (C) plant für 14 Tage nichts ein**; Videos mit `"status": "eingeplant"` generell nie ein zweites Mal einplanen. Analyse (A): Zahlen für ron.films ins `formate/14-tage/LERNLOG.md`, aber keinen Themen-Plan schreiben (Themen stehen im Staffelplan).
Hinweis: **Backrooms ist ab 10.12. pausiert (Nils, 09.12. abends: „nicht zufrieden, Produktionsstopp, bis ich mich wieder mit dem Format auseinandersetze“).** Produktionslauf „Studio 2d“ ist deaktiviert. Analyse: keine Themen/Pläne mehr für Backrooms. Upload-Lauf: für Backrooms nichts einplanen, außer Nils sagt es im Chat ausdrücklich (Level 37 Tag 1 liegt fertig auf Zweig upload-tmp-backrooms-l37, Status „gestoppt“ – nur auf Nils’ Wort einplanen).
Hinweis: Backrooms (8578863) ist seit 06.12. aktiv im Format **„Tage“** (ein Level über mehrere Tage, pro Tag ein Raum/eine Gefahr/eine Regel, Frage „Würdest du eher A oder B?“). Posting-Zeit Backrooms: **10:00 + 18:00** (seit Produktion 08.12., vorher 19:00). Kit (Forscher-GLB, Intro-Clip, Yasu-Texturen) liegt in `formate/backrooms/kit/`.
Hinweis: **Notfall-Alarm** läuft seit 07.12. auf **Frutiger Professor (8578997, TikTok @frutiger_professor + YouTube)** – Nils hat den Kanal am 06.12. auf dieses Format umgestellt, KEINE Frutiger-Aero-Videos mehr dort. Posting-Zeit: **10:00 + 18:00** (seit Produktion 08.12.; Teil n um 10:00, Teil n+1 um 18:00). Folgen laufen als Serie in Teilen (Teil 1 Arztpraxis am 07.12. 10:00, Teil 2 am 08.12. …). Musik: Nils’ Track „Day“ (`formate/notfall-alarm/folgen/01-arztpraxis/audio/musik/musik_day.mp3`, von Nils am 06.12. ausdrücklich gewählt, obwohl Game-OST – bei YouTube-Sperre sofort melden, Ersatz Mixkit „Echoes“). **Seit 07.12. (Nils): jeder Teil nach den „FESTEN REGELN FÜR JEDEN TEIL“ oben in `formate/notfall-alarm/FORMAT.md`** – erst Ort + Aufforderung, dann Nachricht; aufregender Hook-Satz + Zusammenfassung der Lage; ohne die vorigen Teile verständlich; Ben wird gezwungen; Ortswechsel/Handlung in jedem Teil; Ende A/B.


## Tier-Doku: Abfrage am Ende (Nils, 11.12. abends – gilt dauerhaft)
- Jedes Tier-Doku-Video endet mit einer **Abfrage**: Split-Screen links Tier X / rechts Tier Y (eigene Farben, gezeichnete Tiere), gesprochen „Welches Tier soll als nächstes einziehen? X oder Y? Schreib es in die Kommentare!“, danach „Folg mir für mehr <Adjektiv> Bewohner!“. Vorlage: `formate/tier-doku/folgen/2026-12-11-salamander` (`drawPoll` in `sal_page.js`).
- **Analyse-Lauf (A):** Im Plan `studio/plan/<datum>/tier-doku.md` je Video eine Zeile `Abfrage: X vs. Y` vorschlagen und in der Morgen-Nachricht an Nils **zur Freigabe** nennen (er segnet ab oder tauscht ein Tier). Thema des Videos = eines der beiden Tiere aus der Abfrage des Vor-Videos – nach Kommentaren, wenn Zahlen da sind, sonst frei.
- **Produktion (B):** Hat Nils im Chat/Plan ein anderes Paar genannt, das nehmen; sonst den Vorschlag aus dem Plan. Kleine Tiere mit Gehege/Terrarium bevorzugen (Nils mag die am meisten).
- Abfrage-Paar Salamander-Video (12.12.): **Axolotl vs. Leopardgecko** → nächstes Tier ist eins davon.

## Musik (seit 05.12.)
- YouTube hat „Meine Schule – See“ (v2) wegen der Musik „Fallen Down (but more comforting)“ (Undertale-Cover) gesperrt. **Nils’ Entscheidung:** Der Song bleibt das Markenzeichen von Meine Schule, aber **deutlich leiser** (Musik-Bus `loudnorm I=-26` statt -18.5). **Nils (05.12. 16:59):** Ab jetzt nur noch **eine** Version mit leiser Musik (-26 LUFS) und dieselbe Datei auf TikTok und YouTube – kein extra lauter TikTok-Export. Test YouTube: See v3 am 05.12. um 17:00. Ergebnis im Lernlog meine-schule festhalten – wird v3 wieder gesperrt, Nils sofort Bescheid geben und lizenzfreie Musik vorschlagen.
- **Feste Regel (Nils, 06.12.): Musik in jedem Video mindestens 10 dB unter der Stimme – am fertigen Video mit `studio/werkzeuge/musikpegel.py` nachmessen.**
- **Musik-Pegel unter der Stimme (Nils, 05.12. 22:30):** Stimme immer −16 LUFS. **Erfindungen: Musik 12 dB (LU) unter der Stimme = −28 LUFS.** Zum Vergleich gemessen: Tier-Doku ~14 dB während der Stimme (Musik −25,9 LUFS + Sidechain-Ducken), Meine Schule ~10 dB (−26 LUFS + leichtes Ducken) – beide so lassen. Kein Format mit weniger als 10 dB Abstand. Immer auf der fertigen Musikspur mit `ebur128` nachmessen (ein einstufiges `loudnorm` auf geloopter Musik lag beim Kamera-Video 1,6 dB zu laut) und den Abstand im Prüfdurchgang notieren.
- **Meine Schule (Nils, 07.12.):** drei Tracks in `formate/meine-schule/musik/` (numbers = leicht/positiv, fallen_down = nur etwas melancholisch, cry = wirklich traurige Momente – Nils 07.12. 18:25), frei kombinierbar und innerhalb einer Folge wechselbar (`MUSIK`-Liste in `mix.py`). Jeder Abschnitt ≥ 10 dB unter der Stimme; `mix.py` misst das pro Abschnitt. `musikpegel.py` nur, wenn fallen_down ab 0 s durchläuft.
- Für alle anderen Formate: lizenzfreie Musik bevorzugen (Artlist, Mixkit, YouTube Audio Library). Keine weiteren Game-/Film-Soundtracks neu einführen.

- **Immer das komplette Projekt der finalen Version committen** (Mix-Skript, geschnittene Stimme, Timeline, SFX-Liste). Beim Nebelwald v3 fehlte das, deshalb ließ sich die Musik dort nicht nachträglich leiser machen.

## Zielwerte (Startwerte, im Lernlog nachschärfen)
- YouTube Shorts: „Weitergeschaut“ (vs. weggewischt) ≥ 70 % (stark ≥ 80 %), Ø angesehen ≥ 80 % der Videolänge.
- TikTok: Ø Wiedergabedauer ≥ 60 % der Länge, „ganz angeschaut“ ≥ 25 %. (Diese Werte liefert Metricool nur bei Business-Accounts; sonst Views/Likes/Shares und YouTube als Leitwert.)
- **Nils’ Regel:** Haben die letzten 2 ähnlichen Videos eines Formats klar schlechte Wiedergabedauer/Weiterschau-Rate → kräftig umbauen (Hook, Thema, Tempo, Länge, Einstieg). Je näher an den Zielwerten, desto kleiner die Änderung. Viralität braucht oft mehrere gute Videos in Folge – gute Werte bei wenig Views ≠ schlecht.

## Start jedes Laufs
1. Beide Repos liegen in geplanten Sitzungen meist schon unter `/home/claude/` (dann `git pull`). Sonst `add_repo` (push) und klonen. `CLAUDE.md` lesen, git user `Claude` / `noreply@anthropic.com`.
   Artifact-Werkzeuge heißen je nach Sitzung `Artifact`/`ArtifactData` oder `mcp__claude-artifacts__*` – per ToolSearch suchen. Die Umgebung hat nur 2 CPU-Kerne: Renderzeiten großzügig planen, Testbilder klein halten.
2. Commit-Nachrichten enden mit den Attributionszeilen aus dem System-Hinweis der Sitzung.
3. Push immer mit `git -c push.negotiate=true push`; bei Ablehnung `git fetch --depth=20 origin main` + `git rebase origin/main` (nur eigene Commits) und erneut pushen.

---
## A) Analyse (ca. 06:00)
0. **YouTube-Zahlen zuerst aus YouTube Studio** (Nils ist im Browser auf allen Kanälen eingeloggt, eingebauter Browser bzw. Claude in Chrome), wenn ein Browser-Werkzeug in der Sitzung ist. Metricool liefert für manche Brands kein YouTube (Tier Architekt: leer). TikTok darf ähnlich angenommen werden, wenn Metricool dort nichts Brauchbares hat.
1. Metricool je aktiver Brand, Zeitraum letzte 14 Tage:
   - TikTok-Videos: `TKPO02,TKPO05,TKPO06,TKPO07,TKPO08,TKPO09,TKPO10,TKPO13,TKPO15`
   - YouTube-Videos: `YTVV02,YTVV17,YTVV06,YTVV08,YTVV09`, Kanal: `YTEV01,YTEV02,YTEV05`
   - Daten hängen oft 24–48 h hinterher; leere Werte als „noch nicht da“ kennzeichnen, nicht als 0.
2. Je Format `formate/<format>/LERNLOG.md` aktualisieren: Tabelle pro Video (Datum, Titel, Plattform, Views, Ø Wiedergabe, Ganz/Weiter), dann neue Erkenntnisse und Nils’ Feedback.
3. Je Format einen Plan `studio/plan/<datum>/<format>.md`: Bewertung nach Zielwerten + Nils’ Regel, ehrliches Urteil (Potenzial? Schwachstelle? anderes probieren?), konkrete Änderung für heute, **je ein Thema für Video 1 (10:00) und Video 2 (18:00)** (verschieden; bei Serien: Teil/Tag n und n+1), dazu 1–2 Reserveideen.
4. `studio/tage/<datum>/analyse.json` schreiben: `{"zusammenfassung": "...", "kanaele": [{"name","format","ampel":"gruen|gelb|rot","plattformen":[{"p":"TikTok","views":"…","wiedergabe":"…","quote":"…"}],"urteil":"…","aenderung":"…"}]}`
5. Aufräumen: im Uploads-Repo Videos löschen, die älter als 3 Tage sind (bis dahin sind sie veröffentlicht).
6. Committen, pushen, Dashboard aktualisieren (Abschnitt D), kurze Nachricht an Nils (SendUserMessage, 2–3 Sätze + Hinweis aufs Dashboard).

## B) Produktion (zwei Läufe pro Format: Lauf 1 ab ca. 06:15 = Video 1/Slot 10:00, Lauf 2 ab ca. 09:15 = Video 2/Slot 18:00)
0. **Lauf 2:** zuerst warten, bis Video 1 des Tages in `studio/tage/<datum>/<format>.json` steht (bis zu 2 h alle 5 Min. `git fetch`). Dann das zweite Thema aus dem Plan nehmen (nie dasselbe wie Video 1); bei Serien den nächsten Tag/Teil direkt nach Video 1. Ist Video 1 nach 2 h nicht da: trotzdem ein anderes Thema bauen und Nils in der Nachricht sagen, dass Video 1 fehlt. Video 2 wird an die `videos`-Liste derselben JSON-Datei **angehängt** (nie Video 1 überschreiben; vor dem Schreiben pullen, bei Push-Konflikt rebasen und die Liste zusammenführen).
0b. **Notfall-Alarm (Nils, 10.12., ab 11.12.):** Jeden Morgen 2 Videos (10:00 + 18:00) aus dem am Vortag von Nils freigegebenen Skript bauen und zusätzlich eine neue Skriptidee für den nächsten Tag zur Freigabe vorlegen. Ohne Freigabe keine Stimmen, kein Render. Details `formate/notfall-alarm/FORMAT.md`, Abschnitt „TAGESABLAUF AB 11.12.“.
1. Auf den Plan warten: bis zu 30 Min. alle 2 Min. `git fetch` und nach `studio/plan/<datum>/<format>.md` schauen. Fehlt er danach: selbst kurz analysieren (A1–A3 nur für dieses Format).
2. Skills des Formats laden und befolgen. Neuer Ordner `formate/<format>/folgen/<datum>-<thema>/`, Vorlage = neueste Folge.
3. Skript → ElevenLabs-Voice-Over (Stimme laut Skill) → Downloader-Auftrag (siehe CLAUDE.md) → Szene bauen.
3b. **Welt und Licht (Nils, 08.12., alle Formate):** jede Folge neu entwerfen statt den Bau der letzten Folge umzuschildern, Look-Konzept + Look-Check mit 3–4 Testbildern vor dem Shot-Plan, Licht pro Ort passend zur Stimmung, mindestens 60–90 min nur für Welt/Licht. Details für Meine Schule: `formate/meine-schule/BAUKASTEN.md` Abschnitt 5b.
4. Vorschau 540×960 rendern. **Prüfdurchgang 1:** Kontaktblatt (alle ~1 s ein Bild) ansehen, Hook in den ersten 1–2 s, Kamera/Bildausschnitt, Licht, Untertitel lesbar und synchron, Flacker- und Schwarzbild-Check per Skript, Tonpegel (Stimme klar, Musik darunter). Alles Gefundene beheben.
4b. Videoende prüfen: Das Video endet ≤ 0,3 s nach dem letzten gesprochenen Wort (kein Musik-Ausklang).
5. **Prüfdurchgang 2** auf dem korrigierten Stand. Dann final 1080×1920 in Hochqualität rendern (1,5× Supersampling + SMAA, `studio/werkzeuge/render_hq.sh`, Schwarzbild-Check – siehe CLAUDE.md „Render-Qualität“; geht den Skill-Angaben vor). Datei muss < 95 MB sein (sonst neu kodieren).
6. Final-MP4 ins Uploads-Repo `videos/<id>.mp4` pushen (`<id>` = `<datum>-<format>-<thema>`, nur a–z0–9-). Prüfen, dass `https://raw.githubusercontent.com/veltennilsbeep/ki-tiktoks-uploads/main/videos/<id>.mp4` erreichbar ist.
7. Vorschau-MP4 für das Dashboard: 540×960, < 20 MB (`-crf 28`), nach `vorschau/<id>.mp4`.
8. Code/Audio (kein MP4/WAV) ins Arbeits-Repo pushen. `studio/tage/<datum>/<format>.json` schreiben:
   `{"videos":[{"id","format":"Anzeigename","titel","dauer":"62 s","was_neu":["…"],"pruefung":["Durchgang 1: …","Durchgang 2: …"],"slot":"10:00|18:00","status":"wartet","vorschau":"vorschau/<id>.mp4","upload":{"text":"Beschreibung + Hashtags","youtube_titel":"…"}}]}`
9. Dashboard aktualisieren (D), Nachricht an Nils: welches Video, was besser ist als sonst, Bitte um Blick bis 18 Uhr.

## C) Upload (18:00)
0. **Steht bei einem Video `upload.hinweis` in der JSON, zuerst genau das tun** (z. B. MP4 von einem Zweig des Arbeits-Repos ins Uploads-Repo kopieren, wenn ein Produktionslauf keinen Zugriff aufs Uploads-Repo hatte).
1. Feedback lesen: Datenbank des Dashboards, Collection `feedback` auflisten (`ArtifactData` list bzw. `db_list`). Nur heutige Video-IDs zählen. Außerdem `studio/tage/<datum>/*.json` frisch pullen – ein Chat kann ein Video schon geändert haben.
2. Video ohne Feedback, mit `freigegeben`, `passt` oder `im_chat` (dann die neue Version aus der JSON-Datei) → `createScheduledPost` bei der Brand des Formats, Netzwerke laut Tabelle, `media` = Raw-URL aus B6, Zeit = **morgen um den `slot` des Videos** (Video 1 10:00, Video 2 18:00; fehlt `slot`, nach Reihenfolge in der Datei). Wird bei einem Serien-Format nur Video 1 gestoppt, Video 2 trotzdem einplanen und Nils in der Nachricht darauf hinweisen, dass der vorige Teil fehlt. TikTok braucht `tiktokData.title` (kurzer Titel), sonst lehnt Metricool ab. Metricool kopiert das Video beim Einplanen in den eigenen Speicher – die Datei im Uploads-Repo darf danach gelöscht werden. YouTube: `type: short`, `madeForKids: false`, `title` = youtube_titel. TikTok: `isAigc: true` (KI-Stimme). Status `eingeplant`, `geplant_fuer` setzen.
2a. **Erster Kommentar (Nils, 06.12.) – Ronblox/Meine Schule:** beim Einplanen `firstCommentText: "Würdet ihr gerne auf diese Schule gehen? 👀"` setzen (TikTok + YouTube), damit Kommentare kommen. Metricool postet ihn direkt nach der Veröffentlichung. YouTube nimmt ihn an (getestet: Nebelwald v4, Post 456514673). Ob TikTok ihn wirklich setzt, ist offen (TikTok erlaubt Kommentare über Schnittstellen oft nicht) – lehnt Metricool den Post deswegen ab, ohne ersten Kommentar einplanen und Nils Bescheid geben. Ergebnis im Lernlog meine-schule festhalten.
2b. **Musik-Check vor jedem Einplanen mit „Fallen Down“ (Ronblox/Meine Schule, YouTube-Sperre!):** `python3 studio/werkzeuge/musikpegel.py <video.mp4>` (trennt die Musik per Referenz ab und misst Musik vs. Stimme+SFX). **Abstand mindestens 10 dB (Nils’ feste Regel, 06.12.), bei „Fallen Down“ besser 12 dB als Sicherheitspuffer.** Gemessen 06.12.: See v2 2,4 dB und Nebelwald v3 3,1 dB → beide auf YouTube gesperrt; See v3 9,4 dB, Wüste 13,8 dB. Liegt ein Video darunter: `python3 studio/werkzeuge/leiser.py <video.mp4> <neu.mp4> 13` (senkt nur die Musik ab, Bild bleibt), die neue Datei hochladen und einplanen. Die beiden Skripte im Arbeitsordner (`/tmp/...`) ausführen, sie schreiben Zwischendateien ins aktuelle Verzeichnis.
3. Video mit `stopp` → nicht einplanen, Status `gestoppt`. Im Lernlog vermerken.
4. **Sperren prüfen:** Metricool zeigt eine YouTube-Urheberrechtssperre nicht an (Status bleibt „Published“), und aus der Cloud kommt ohne Browser niemand in YouTube Studio. Ist ein Browser-Werkzeug in der Sitzung, in YouTube Studio (Ronblox → Inhalte → Shorts, Spalte „Einschränkungen“) die Shorts der letzten 3 Tage prüfen und Sperren melden. Sonst Nils in der Abend-Nachricht kurz bitten, bei Sperren Bescheid zu sagen: Er nimmt das gesperrte Video runter, der Chat macht die Musik mit `leiser.py` leiser und plant es nur für YouTube neu ein.
5. Optional: Ist Nils’ PC erreichbar (remote-devices-Tools antworten), im eingebauten Browser in YouTube Studio die „Weitergeschaut“-Rate der letzten Shorts lesen und ins LERNLOG eintragen. Sonst überspringen.
6. Dashboard aktualisieren (D), kurze Nachricht an Nils (was eingeplant ist, wann).

## D) Dashboard aktualisieren
1. Repo pullen, `studio/tage/<datum>/*.json` zusammenführen: `{"datum","stand":"HH:MM – <Lauf>","zusammenfassung","kanaele":[…aus analyse.json],"videos":[…aus allen Format-Dateien]}`.
2. Artifact lesen → aktuelle Version. Veröffentlichen aus Dateien (`Artifact` bzw. `publish_files`) mit `mode: "patch"`, `base_version`, Dateien `daten.json` und neue `vorschau/<id>.mp4`; Vorschauen älter als 3 Tage über `remove` löschen. Bei Konflikt: Version neu holen, `daten.json` neu bauen, erneut senden.
2b. **Skripte im Dashboard (Nils, 12.12.):** Nils will die Skripte direkt neben den Videos lesen. Jedes Video mit Skript bekommt in der JSON `"skript": "skripte/<datei>.md"`, die Markdown-Datei wird beim Veröffentlichen als `skripte/<datei>.md` mitgeschickt (Notfall-Alarm: `formate/notfall-alarm/skripte/*.md` bzw. `folgen/<folge>/SKRIPT.md`). Skripte, die noch auf Freigabe warten (noch kein Video), stehen in `daten.json` unter `"skripte": [{"format","titel","status","hinweis","skript"}]` (Quelle: `studio/tage/<datum>/<format>-skripte.json`) und erscheinen als rote Karte „Skript · wartet auf dich“ oben im Format-Block. Nach der Freigabe/Produktion den Eintrag aus `skripte` entfernen. Seit 12.12. abends haben Skript-Karten die Knöpfe „Für Produktion freigeben“, „Skript bearbeiten“ und „Für den Chat kopieren“; sie schreiben in die Datenbank-Collection `skripte/<name>` (`entscheidung` = `freigegeben`|`passt`, `text` = bearbeitete Fassung, `zeit`). Produktionsläufe lesen das vor dem Start (FORMAT.md des Formats).
3. `index.html` nie ändern, außer Nils will es (Änderung 08.12. abends auf Nils' Wunsch: eingeplante Videos des Tages (`id` beginnt mit `datum`) stehen groß mit Player oben, ältere eingeklappt mit eigenem Player statt Link – vorher konnte man eingeplante Videos nicht ansehen; Änderung 12.12. auf Nils' Wunsch: aufklappbares „Skript lesen“ an jeder Karte + Karten für Skripte zur Freigabe; vorige Änderung 07.12.: Format-Leiste oben, ein Block pro Format, Slot 10:00/18:00 auf jeder Karte, Erledigtes eingeklappt). Die Seite gruppiert nach dem Teil von `format` vor „ (“ – also `format` immer wie bisher schreiben (z. B. „Meine Schule (Ronblox)“), und `slot` setzen.

## E) Wenn Nils im Chat über ein Video spricht
Nils kopiert auf dem Dashboard „Nils Studio – Video <id> (…): “ in einen Chat und sagt, was anders sein soll – oder beschreibt das Video frei.
1. Beide Repos holen (add_repo + klonen, falls nicht da), `CLAUDE.md`, diese Datei und das LERNLOG des Formats lesen.
2. Video finden: `studio/tage/<datum>/<format>.json` (ID, Folgen-Ordner). Ansehen: finales MP4 aus dem Uploads-Repo (`videos/<id>.mp4`) holen und Standbilder/Kontaktblatt ziehen.
3. Mit Nils klären, umsetzen, neu rendern, beide Prüfdurchgänge. Neue Version unter derselben `<id>` ins Uploads-Repo, Vorschau neu, JSON (`was_neu`, `pruefung`) aktualisieren, Dashboard (D) neu veröffentlichen, in der Dashboard-Datenbank `feedback/<id>` auf `entscheidung: im_chat` setzen.
4. Ist es schon nach 18 Uhr und das Video bereits in Metricool eingeplant: den geplanten Post mit `updateScheduledPost` auf die neue Version umstellen (nach Nils’ Okay).
5. Was Nils fürs Format künftig will: ins LERNLOG (Abschnitt „Nils’ Feedback“), dauerhafte Regeln zusätzlich als Skill-Änderung vorschlagen (Karte), und bei Bedarf `studio/ABLAUF.md`/Plan anpassen. So greifen es die automatischen Läufe ab dem nächsten Tag auf.

## F) Wenn ein Chat etwas außerhalb der Routine einplant
Jedes Video, das ein Chat über Metricool einplant (z. B. fertige Videos von Nils’ PC), kommt **sofort auch ins Dashboard**: `studio/tage/<datum>/<format>.json` ergänzen (Status `eingeplant`, `geplant_fuer`), Vorschau 540×960 erzeugen, Kanal in `analyse.json` eintragen, falls er fehlt, dann D. Nils prüft auf der Seite, was rausgeht.
