# Prüfprotokoll – Wüsten-Folge (Folge 7, „Meine Schule liegt in einer Wüste, die nachts wandert“)

**Prüfdurchgang 1 (Stand vor Korrekturen)**
1. **Komposition/Kamera:** Kontaktblatt aller 66 Einstellungen (Mittelbild, 360×640) in vier Runden, danach Kontaktblatt des fertigen MP4 (1 Bild/s). Korrigiert: Kameras *in* der Schule (Abend-Einstellungen „Düne kam näher“/„keiner hinsah“ und Kollaps – zeigten nur Lehmwand), Kamera im Wassertank-Gerüst („Zaun“-Einstellung), Hausmeister von hinten (Schaufeln, Schaufel fallen, Arm packen), Rutsch-Einstellung neu gerahmt, Laternen-Einstellung (Mast im Vordergrund), Kaya auf der höchsten Düne stand bei y = 0 im Sand (unsichtbar) → Gelände-Höhe, Augen-Totale („direkt vor mir“) oben abgeschnitten, Laterne verdeckte Schlussbild. Schnittlängen: 66 Einstellungen, Ø 1,2 s, keine über 2,0 s.
2. **Licht:** Tag (warm), Morgen, Sonnenuntergang, Nacht (Mond + Laternen + erleuchtete Fenster), Rückblende Sepia. Nacht nie schwarz (kleinster Bild-Mittelwert 29/255), Gesichter in allen Nacht-Einstellungen lesbar, Augen als zwei dunkle Höhlen mit Lichtpunkt + warmem Schein.
3. **Weltfehler:** `add(...).transform`-Check leer. Zwei `rotateX(...) && children`-Konstrukte im Weltcode gefunden (Balkenköpfe/Handlauf wurden nicht gedreht) → ersetzt. Fußspur war unsichtbar (transparente Decals + logarithmischer Tiefenpuffer) → als flache, matte Mulden neu gebaut. Bus hohl gebaut (Kind im Fenster sichtbar).
4. **Details/Tiefe:** Schule als Totale in Bild 1 + Schild „WÜSTENSCHULE“ in Bild 2; gepflanzte Details sichtbar: Laternen (Abend + höchste Düne), Sanddüne vor der Tür, Schaufel, Miras pinker Schuh, Spur endet im Hang, ausgeblichene Mütze = Emres rote Mütze in der Rückblende.
5. **Figuren/Sync:** Stimme 287 Wörter, Scribe-Wörterzahl identisch. Alle 52 Satzanfänge gegen die echten Einsätze im geschnittenen Audio geprüft: max. Abweichung 0,057 s. Bedrohung bis zur Wahrheit nur Düne + Augen; einmal ganz (Düne hebt sich).
6. **Polish/Ton:** Mix −14,1 LUFS, True Peak −0,9 dBFS, Spitze L/R 0,90/0,91, kein Sample > 0,999 (pro Kanal). Stimme −16,0 LUFS, Musik-Spur −26,0 LUFS (mit `ebur128` auf der fertigen Musikspur gemessen; einstufiges loudnorm lag 1,2 dB zu laut → korrigiert) = 10 dB Abstand + leichtes Ducken. Keine Wind-/Knister-Atmos, SFX nur einzelne Ereignisse (peak-normiert). Flacker-Check: keine Einzelbild-Ausreißer, keine Schwarzbilder.
   Gefunden: schneller Kameraschwenk bei „Als ich sie aufgemacht hab“ (Kamera folgte der Drehung) und zu schnelle Fahrt bei „Ihre Spur“ → beide neu gerendert. Videoende lag 0,37 s nach dem letzten Wort → auf 0,24 s gekürzt, Musik 0,2 s ausgeblendet.

**Prüfdurchgang 2 (korrigierter Stand):** Standbilder bei 0,2/1,0/1,8/18,6/19,0/44,3/45,2/56,8/62,5/66,0/78,6/79,1 s angesehen (Hook: Schule + Untertitel ab Bild 1, Untertitel 1 Wort, gelbe Schlüsselwörter lesbar), „Als ich sie aufgemacht hab“ noch einmal nachgebessert (Gesicht jetzt von vorn). Ton erneut gemessen: −14,1 LUFS / TP −0,9 dBFS. Dauer 79,17 s, Ende 0,24 s nach dem letzten Wort. Datei 67 MB (< 95 MB).

Bekannt, nicht behoben: Rutsch-Einstellung (Sport) wirkt etwas steif (Figuren sitzen ohne Brett); beim Zählen verdecken die Arme das Gesicht nur angedeutet.

## v2 (06.12. Chat mit Nils)
Änderungen: neue Stimme (Adam normal, ohne Pitch), erster Satz und „In der Nacht hat sich der Sand bewegt.“, Außentreppe neu (Stufen + Setzstufen, schräge Unterseite, Wangen, Geländer, Pfeiler, Kram darunter, näher an der Wand), Bus hohl (Boden, Wände, 12 Sitze, Glas), Kind kniet am Busfenster.
- **Durchgang 1:** Treppe/Bus als Einzelbilder geprüft (Kind sichtbar unter der Treppe, im Bus am Fenster). Satzanfänge: Scribe lag bei 37 Sätzen 0,04–0,2 s neben dem echten Einsatz → auf das Pausenende gesetzt, danach keine Abweichung über 0,08 s. Komplett neu gerendert (2.296 Bilder), MP4-Kontaktblatt 1 Bild/s angesehen.
- **Durchgang 2:** 0 Schwarzbilder, 0 Einzelbild-Ausreißer, Mix −14,1 LUFS / TP −0,9 dBFS, Spitze L/R 0,90/0,90, kein Sample > 0,999; Stimme −15,8 LUFS, Musik −26 LUFS; Sprachende 76,28 s, Video 76,53 s (0,25 s). 66 MB.

## v3 (06.12. Chat – „Voice-over abgehakt“)
Ursache: `plan/silence.txt` stammte noch von der alten Aufnahme (v1). `cut_voice.py` hat damit 59 Stücke an falschen Stellen herausgeschnitten (mitten in Wörtern), die echten Pausen der neuen Aufnahme blieben (46 Pausen > 0,12 s, bis 0,44 s).
Behoben: Pausenliste frisch aus `voiceover_raw_v2.mp3`, neu geschnitten (77,8 s), neues Skript `wueste/check_cut.py` (bricht ab, wenn die Pausenliste nicht zur Aufnahme passt oder Sprache fehlt) – bestanden. Danach nur noch 10 Pausen > 0,12 s (max. 0,17 s), alle Satzanfänge ohne Korrektur synchron. Komplett neu gerendert.
- **Durchgang 1:** Kontaktblatt 1 Bild/s, Treppe/Bus ok, keine Schwarz-/Flackerbilder.
- **Durchgang 2:** −14,1 LUFS / TP −0,9 dBFS, kein Sample > 0,999, Sprachende 77,60 s, Video 77,87 s (0,27 s). 67 MB.
