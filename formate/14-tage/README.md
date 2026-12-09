# 14 Tage bis sie kommt

Glow-up-Serie (Vorbild: Instagram „30days2_fix_kevin“, eigener Charakter): Eine ungepflegte Person hat 14 Tage, bis ihr Online-Date kommt. Die Community stimmt in den Kommentaren ab, was gefixt wird.
Plan, Staffelplan und Skripte: Claude-Doc „Format „14 Tage bis sie kommt“ – Staffel 1: Daniel“.

## Staffel 1: Daniel (`folgen/staffel1-daniel/`)
- `src/daniel.js` – Figur mit Gepflegtheits-Reglern (TAG1 / GEPFLEGT), Posen, Gesichter
- `src/zimmer.js` – Zimmer bei Mama + Straße vor dem Fenster, Regler muell/schimmel/rollladen/kakerlake/bettAlt
- `src/hud.js` – Untertitel, Pfeil-Labels, Chat, Zugticket, Polaroid, Abstimmungskarte, Zug-Einblendung, Regler UNGEPFLEGT ↔ CHAD
- `plan/zustaende.json` – Regler-Stand am Ende jeder Folge
- `look.html` / `figur.html` – Prüfseiten, `video.html` + `src/video_f1.js` – Folge 1
- `f1/` – Timing, Schnitt, Mix, Export von Folge 1 (Pipeline wie „Meine Schule“)

## Regeln (Nils, 09.12.)
- Kein Dauer-HUD. „Lea kommt in X Tagen“ nur kurz, wenn die Tage gesagt werden. Regler UNGEPFLEGT ↔ CHAD am Ende jeder Folge.
- Jede Folge endet mit genau einer Abstimmung mit zwei festen Optionen (Staffelplan).
- Untertitel 1–3 Wörter, klein geschrieben, Schlüsselwort farbig.
- Stimme: ElevenLabs „Richard – Calm Documentary Narrator“ (LDCdGI9VBV7e0FNytPbb), eleven_v4, Tempo 1,08.
- Musik: musik/animal_crossing_6am.mp3 (Animal Crossing 6 AM, mono; Test seit 09.12.), -27 LUFS (≥ 10 dB unter der Stimme), startet direkt mit dem Video.

## Ablauf und Regeln (Nils, 09.12. abends)
- **Kanal:** ron.films (Metricool-Brand 8268711, TikTok @ueberlebens_quiz + YouTube), 10:00 + 18:00 Uhr. Start: Folge 1 + 2 am 10.12.
- **Abstimmungen:** Video hochladen, nach 24 h in den Kommentaren nachsehen, was mehr Stimmen hat. Zu wenig Daten → per Zufall wählen. Die Gewinner-Option kommt im nächsten Video („X hat gewonnen“), die andere Option im Video danach (später am selben Tag).
- **Hook (ab Folge 3):** Direkt am Anfang Daniel im Zimmer, ungepflegt, Fliegen, Stink-Linien. Dazu: „In 14 Tagen kommt Daniels Discord-Freundin – und ihr müsst ihm helfen, gut auszusehen. Sie weiß nicht, wie er wirklich aussieht.“ Damit jeder sofort weiß, worum es geht.
- **Ergebnis-Einstieg:** „Ihr habt kommentiert, dass …“ + eingeblendeter Kommentar (fiktiver Name, Likes), dann die Schäden/Probleme aufzählen.
- **Wortwahl:** „Verbesserung“ statt „Fix“ („Verbesserung Nummer eins: erledigt“).
- **Länge:** ~1 Minute, möglichst schnell gesprochen wie Folge 1 (Tempo 1,08, kurze Pausen) – dafür genug Inhalt einplanen.
- **Füße barfuß:** fünf Zehennägel pro Fuß.
