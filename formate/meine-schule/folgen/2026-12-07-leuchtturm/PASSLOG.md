# Prüfprotokoll – Leuchtturm-Folge (Folge 8, „Meine Schule ist ein Leuchtturm. Mitten im Meer.“)

**Vor dem Render:** Pausenliste frisch aus `voiceover_raw.mp3`, `check_cut.py` bestanden (Sprache roh/1,1 65,98 s vs. geschnitten 67,86 s, Verhältnis 1,028), nur 10 Pausen > 0,12 s. `check_sync.py`: 15 Satzanfänge um 0,03–0,25 s auf den echten Spracheinsatz gesetzt (`snap_sync.py`), danach 0 von 54 Sätzen > 0,08 s daneben. `add(...).transform`-Check leer. Scribe-Wörter = Skript-Wörter (276).

**Prüfdurchgang 1 (Standbilder + MP4)**
1. Kontaktblatt aller 66 Einstellungen (360×640) in 4 Runden. Korrigiert: „Wir sind ganz oben“ (Kamera in der Turmwand), „Zweihundert Stufen“ (Kamera unter den Stufen → Wendeltreppe mit offenem Treppenauge, Blick von unten nach oben), „Seit siebzig Jahren“ (zeigte nur das Schild), Sturm-Klassenzimmer ohne Kinder, Kamera in Ichs Kopf („Er ging zum Fenster“), Ärmel-Packen von hinten, Brillen-Großaufnahme zu nah, „Riesig“/„Voller Augen“ (Kamera im Lichtkegel), „Er wusste von nichts“ (nur Wand), Archiv (Arm im Vordergrund), Foto zu groß, Lars beim Anmachen von hinten + überbelichtet, Vater am Steg außerhalb des Bilds.
2. MP4-Kontaktblatt 1 Bild/s: Lichtkegel des Leuchtturms erschien als heller „Mond“-Kreis (Textur-Verlauf verkehrt herum, hinterer Kegel zeigte zur Kamera) → Verlauf gedreht, hinteren Kegel bei Meer-Einstellungen aus; Ich beim Hochschauen + Lars beim Anmachen überbelichtet → Lampenlicht 60 → 35, Aufheller runter. 769 Bilder neu gerendert.
3. Licht: Tag, Sturm (grau), Stromausfall (blau, Gesichter lesbar), Nacht am Meer, Sepia-Rückblende, Morgenrot. Kleinster Bild-Mittelwert 27,6/255, 0 Schwarzbilder.

**Prüfdurchgang 2 (korrigierter Stand, final.mp4)**
- Hook: Bild 0,2 s Leuchtturm im Meer + Untertitel „MEINE“, 1,0 s „LEUCHTTURM“ – Ort sofort klar. Untertitel 1 Wort, gelbe Schlüsselwörter lesbar.
- Flacker-Check (`scripts/flimmer.py`): 3 Ausreißer, alle gewollt (Blitz bei „Sturm“, Bild 633–635; Aufflackern der Lampe bei „Da ging oben das Licht wieder an“, Bild 1277).
- Ton: −14,1 LUFS, True Peak −0,9 dBFS. Stimme −16,0 LUFS, Musik-Spur −26,0 LUFS (ebur128). **`musikpegel.py` am fertigen Video: Musik 13,0 dB unter Stimme+SFX** (Regel ≥ 10, Sicherheit ≥ 12 erfüllt).
- Ende: letztes Wort endet 75,66 s, Video 75,93 s (0,27 s), Musik 0,2 s ausgeblendet.
- 75,9 s, 1080×1920, 30 fps, H.264 High, AAC 48 kHz, 76,7 MB (< 95 MB).

Bekannt, nicht behoben: Lars auf dem Archiv-Foto wirkt eher wie ein Bild „live“ als wie ein altes Foto (nur sepia getönt); Vater am Steg ist eine Silhouette von hinten.
