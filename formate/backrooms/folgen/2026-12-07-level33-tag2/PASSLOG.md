# PASSLOG – Level 33 Tag 2 (Kino)

## Durchgang 1 – Standbilder je Einstellung (360×640, 3 Runden + Einzelkorrekturen vor dem 1080er-Render)
- Forscher standen beim Anhalten mit dem Rücken zur Kamera (Blickrichtung fiel im Stand auf 0 zurück) → feste Blickrichtung an allen Halte-Keys, auch Frame 0 (Hook zeigt jetzt die Visiere in der Tür).
- Taschenlampen viel zu hell (Puppen ausgefressen, Lichtkegel als weißer Block) → SpotLight 28 → 9, Abfall stärker, Kegel dezenter.
- Dunkle Szenen zu schwarz (Visiere/Figuren kaum lesbar) → kühles Führungslicht im Dunkeln 1,6 → 6, Grundlicht 0,05 → 0,12, grünes Notlicht + LED-Stufen bleiben an.
- Kamera steckte mehrfach in Köpfen/Sesseln (Film reißt, Plastikfüße, Sessel leer, Über-die-Schulter, Hook mit Puppenkopf < 1 m) → 9 Einstellungen neu gesetzt.
- „Gesichter schauen zu euch“: Puppen drehten nur den Kopf (max. 75°), von hinten sah man Hinterköpfe → Oberkörper dreht mit, Kamera seitlich vor die Reihe.
- Holzleiste lief mitten durch das Notausgang-Schild („NOTAUSG NG“) → Leisten/Wandleuchten neben der Tür entfernt.
- „Über die Schulter zur Leinwand“ war schwarz (Kamera hinter der Rückwand) → in den Saal gesetzt.
- Takt geprüft: 44 Einstellungen, alle ≤ 1,5 s, Ø 1,06 s, keine Lücken.
- Ton: Stimme −14,4 LUFS, Musik −27,7 LUFS (13,5 dB darunter), im Dunkeln Musik aus, Spitze −1,5 dBFS; am Anfang nur leiser Projektor/Raumton (−36/−40 LUFS, Tiefpass), kein schriller Effekt. Ende 0,03 s nach dem letzten Wort.

## Durchgang 2 – finale 1080er-Frames + Overlay (Kontaktblätter je 0,2–0,3 s, danach fertiges MP4 1 Bild/s)
- 8,1–8,3 s schwarz (Follow-Kamera startete hinter der Rückwand) → Kamera begrenzt, Frames neu.
- „Kollege rennt los“: Hauptfigur verdeckte von hinten das halbe Bild, Blau kaum zu sehen → Gegenschuss von vorn unten, Blau rennt mit Lampe auf die Kamera zu.
- „Lampe rollt“: Kamera stand zwischen Sesseln, Puppenbein füllte das Bild → Kamera im Gang, Lampe + Lichtspur sichtbar.
- „Du gehst rückwärts“: Puppenkopf direkt vor der Linse → Kamera vorn unten, Gang zwischen den erstarrten Puppen.
- Notausgang-Schild stieß oben an die Regel-Plakette → Plakette ab „Hinter dir drückst du die Tür auf“ aus (Regel erledigt).
- A/B-Optionen zu klein für das Handy → 44 → 56 px, untereinander; Regel-Plakette 36 → 44 px.
- Untertitel-Sync an 9 Stellen gegen den Audio-Einsatz gemessen: Untertitel lagen 1–2 Frames zu spät (Ø ~40 ms) → alle Wörter 40 ms früher.
- Automatisch: keine Schwarzbilder (blackdetect), Helligkeitssprünge nur an Schnitten + beim gewollten Filmriss (0,7 s).
- Final: 1080×1920, 30 fps, 46,57 s, 37,6 MB; Ton −14,6 LUFS, Spitze −1,5 dBFS, erste 2 s max. −3,8 dB (nur Stimme + leiser Projektor), Musik 13,5 dB unter der Stimme, Ende 0,03 s nach dem letzten Wort.

## v2 (Chat mit Nils, 07.12. nachmittags)
Nils: Einstieg „Du bist in den Backrooms gefangen. Tag 2.“ sprechen; keinen Countdown/Entscheidungs-Pause mit Soundeffekt bei der Frage, direkt auflösen; am Ende „Kommentiere, wenn du überlebt hättest.“ + „Folge für Tag 3.“
- Zusatz-Sätze neu mit Daniel erzeugt, gleich geschnitten (Pausen kurz, atempo 1,08), gleiche Lautheit wie das Haupt-VO.
- Bild: 2,7 s neuer Einstieg (Forscher kommen aus dem dunklen Vorraum durch die Kinotür, 2 Einstellungen), Countdown-Stück (2,3 s, alt 28,27–30,53 s) rausgeschnitten, Ende um 2,6 s verlängert (Tür fällt ins Schloss, du lehnst dich dagegen und rutschst runter, 3 Einstellungen). Alles dazwischen sind die geprüften Bilder aus v1 (`scripts/assemble_v2.py`).
- Ton: Ticken und Herzschlag bei der Frage raus, Atmen läuft bis zur Frage, Tür-Schlag am Ende dumpf. Ergebnis −14,6 LUFS, Spitze −1,5 dBFS, Musik 13,4 dB unter der Stimme.
- Prüfung: keine Schwarzbilder, Untertitel-Einsatz an 6 Stellen gemessen (Zusatz-Sätze lagen 3–4 Frames zu früh → korrigiert), Ende 0,21 s nach dem letzten Wort. 49,6 s.

## v3 (Nils 07.12.: Anfang zu langsam, zu wenig passiert)
- Einstieg neu: Forscher kommen zügig durch die Tür (1,2 m/s statt 0,5) und sind nach 4 s schon auf der Rampe; kein Herumstehen oben.
- Neue Ereignisse: Puppe am Gang hat den Kopf nach euch umgedreht (du zuckst, schaust hin) · Projektor flackert bei „Und der Film läuft noch“ auf · Blau zeigt auf die Leinwand · nach der Regel schaut dieselbe Puppe wieder nach vorn (sie hat sich bewegt, als keiner hinsah) mit dumpfem Schlag.
- Kamera: größere Fahrten/Push-ins im Einstieg, 9 Einstellungen in den ersten 16 s neu (alte Zeit −2,7–13,3 s, 481 Bilder neu gerendert).
- Prüfung: Standbilder je neue Einstellung + Kontaktblatt der ersten 18 s (2 Bilder/s), Ton −14,6 LUFS, Musik 13,4 dB unter der Stimme.
