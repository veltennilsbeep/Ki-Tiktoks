# PASSLOG – Akku-Folge

## Vorab-Durchgänge (Kontaktblätter v1–v3, provisorische Timeline aus Scribe-Zeiten)
- v1: Kamera zielte auf Akku-Anzeigen mit einem Frame Verzug (matrixWorld nicht aktualisiert) -> in head()/bat() updateMatrixWorld.
- v1: Morgen-Mann-Shots zeigten Dächer von oben: Hilfsfunktion off() hat die Tür-Position mutiert (fehlendes clone) -> f() klont jetzt immer.
- v1: Kamera in Häusern (Szene 11 Orbit, Szene 12 Orbit) -> Kran über die Dächer bzw. Gassen-Position.
- v1: Luftkabel bei Tag als schwarze Linien quer durch den Himmel -> tagsüber ausgeblendet, nur Bodenkabel als dezentes Detail.
- v1: Kabel glühten durchgehend (Puls-Band 10 m lang) -> UV nach Kabellänge skaliert, Puls alle ~2 m, Grundglühen 0,04.
- v1: Statisten standen direkt vor der Kamera (Bernd-Bank, Schluss-Orbit) -> Positionen verschoben.
- v2: Kinderzimmer-Shots zu eng (Hochformat = nur ~29° horizontales Sichtfeld) -> FOV 56–64, Kamera in Zimmerecken.
- v2: Mama drehte sich im Sitzen weg von der Kamera -> sie steht auf und dreht sich zu Finn.
- v2: Zifferblatt-Lider klappten zur Kamera und verdeckten das Auge von unten -> öffnen jetzt wie Türen zur Seite.
- v3: Stecker-Szene: Finn zu klein, Stecker unlesbar -> Seitenansicht, mehr Licht am Stecker.

## Durchgänge am Kontaktblatt v4 (Timeline nach dem endgültigen Schnittmodell, 66,35 s)
1. Komposition/Kamera: Szene 12 (49,5 s) Finn nicht im Bild -> Blickziel auf Finn gelegt; Szene 12b (52,5 s) Mülltonne im Vordergrund -> Kamera versetzt; Szene 9 Akku-Nahaufnahme (33 s) Akku oben angeschnitten -> höher gezielt. Check: 55 Einstellungen, Ø 1,21 s, max 1,74 s.
2. Licht: Tag hell/neutral passt (Roblox-Look). Turm innen (55 s) zu dunkel, Stecker schwarz und unlesbar -> Hemisphere im Turm 0,6 -> 1,0, Stecker-Material heller. Nachtszenen: Gesichter lesbar, nichts geändert.
3. Welt: kein Schweben/Durchdringen mehr gefunden (Bank, Stühle, Bett, Luke geprüft). Kabel liegen auf dem Boden.
4. Details/Tiefe: Statisten, Tauben, Wasser, Kabelpulse bewegen sich; Comedy-Publikum mit vielen Akkus wirkt in 11,9 s etwas unruhig – bewusst so gelassen (Szene lebt von den fallenden Zahlen).
5. Figuren/Sync: Akkuwechsel auf "lachst", "Flachwitz", "fünf", "null", "fünfzig", "Neunundvierzig"; Gesichter: nervös/erschrocken/schockiert/weinend/entschlossen/Grinsen an den Cue-Wörtern. Gleiche Specs in allen Szenen.

## Nach dem Vollrender (Durchgang 6 – Endkontrolle am fertigen MP4)
- Echte Timeline aus dem Voice-over (silencedetect-Schnitt, atempo 1,12): 54,9 s statt 65 s – Shotliste neu: 47 Einstellungen, Ø 1,17 s, max 1,77 s; sehr kurze Sätze ("Ein Aufkleber", "Auch ich") mit dem vorigen Shot zusammengelegt.
- Kontaktblatt 1 Bild/s des fertigen MP4 geprüft: Untertitel in Safe Zone, keine schwarzen Frames, Akku-/Gesichtswechsel auf den Wörtern.
- Mix gemessen: -14,0 LUFS, Peak -1,4 dBFS; Musik unter der Stimme ca. 6,6 dB tiefer (wie Schach-Folge).
- Ehrlich offen: Turm-innen-Szene (ca. 44–45 s) bleibt dunkel/gelb dominiert; Comedy-Publikum mit vielen Akkus wirkt unruhig.

## Version 2 (Ian-Feedback 24.11.: pixelig, Texturen, Fontäne, Licht, Comedy-Bühne, Stecker-Shot)
- Render: 1,5-fach Supersampling (1620x2880 -> Lanczos auf 1080x1920), AO volle Auflösung, 16 Samples, Shadowmap 4096.
- Texturen: 18 komplette Poly-Haven-Sets (Farbe + Normal + ARM) aus "Wie überlebst du", Welt-Projektion in Metern (pbrW), Fassaden-Mix Putz/Stuck/Ziegel.
- Fontäne neu: Becken mit Rand, Wasser unter dem Rand, Schale mit 12 Überlauf-Bögen, die im Becken landen, Schaum + Wellenringe.
- Licht: warme, tiefere Sonne, kühles Gegenlicht, Spiegelungen (Glas, Wasser, Metall), Kontrast 1,08, Vignette 0,16, Bloom 0,2.
- Comedy-Bühne nur in den Comedy-Sätzen sichtbar, Vorhang gedämpft.
- Stecker-Szene: Kabel im Turm laufen nur noch an der Rückwand, kleinerer Stecker, Kamera schräg von oben -> Ziehen klar sichtbar.
- Tauben mit Kopf/Schnabel/Beinen statt grauer Steine.
