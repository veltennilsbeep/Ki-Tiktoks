# PASSLOG – Haustier

## Durchgang 1 – Komposition und Kamera
- Kontaktblatt (1 Bild pro Einstellung): viele Nahaufnahmen von hinten/zu nah (Kopf füllt Bild), Katze und Dackel nur von hinten.
- Fix: neue Kamerafunktion `nl()` (Offsets im Blickrichtungs-Rahmen der Figur), Gesichtsabstand 1,3–1,6 m statt 0,8 m. Ergebnis: alle Nahaufnahmen von vorne, Gesichter vollständig.
- Hochzeit, Fernseher, Näpfe neu geschnitten (Einstellungen < 0,5 s beseitigt). Prüfskript: 61 Einstellungen, Ø 0,94 s, max 1,83 s – OK.

## Durchgang 2 – Licht und Schatten
- Licht auf Stand 27.11. umgestellt (Sonne 0xfff1dc / 2,8, Hemi 1,1, Rim 0,5, Vignette 0,17, Bloom 0,18). Nacht-Modus für die Kirmes mit Mondlicht + 3 warmen Punktlichtern, Raum-Modus mit Lampen + TV-Licht.
- Kirmes-Uhr war überstrahlt (Emissive 0,55 + Bloom): Emissive auf 0,12, Zeiger wieder lesbar.

## Durchgang 3 – Fehler in der Welt (inkl. Flimmertest)
- `parent.add(mesh).rotation` drehte ganze Gruppen (Gemüsestand, Sofa, Schulhof) → 4 Stellen umgebaut.
- Requisiten (Haargummi, Träne, Zwiebel, Foto, Tüte, Fahrrad, Hundemarke, Ranzen) waren nicht in der Szene → hinzugefügt.
- Wohnzimmer hatte keine Vorderwand (Blick in den Himmel) → Wand mit Tür, Fenster, Kommode gebaut.
- Geisterbahn-Wagen fuhr wegen negativer Zeitspanne sofort ins Gebäude → Fahrzeit fest 0,85 s.
- Schild „NICHT WEINEN“ stand genau neben dem Dackelmann im Bild → auf die andere Brunnenseite.
- Flimmertest (5 mm Kameraversatz, alle 61 Einstellungen): nur Textur-Rauschen auf Fell und Pflaster in Nahaufnahmen, keine Z-Fighting-Muster in Flächen.

## Durchgang 4 – Details und Tiefe
- Alle einfarbigen Flächen texturiert (Ian): Wiese/Hügel leafy_grass + forest_ground, Sofa/Teddys cotton_jersey, Teppich poly_wool_herringbone, Decke ceiling_interior, Straßen asphalt_02, Schulhof rubber_tiles, Rinde bark_platanus, Laub leafy_grass, Geisterbahn weathered_planks, Stühle wood_planks.
- Pfotenspuren von 18 auf 64 erhöht (Abstand 0,2 m) und größer – im Bild jetzt als Spur lesbar.

## Durchgang 5 – Figuren und Sync
- Händler stand auf der Klappe → seitlich versetzt. Kinder/Statisten verdeckten Hund, Mila, Leo → Positionen und Laufwege pro Szene ausgeblendet.
- Verwandlungen (Puff) auf den Wortzeiten der echten Stimme: „reicht“, „Lächeln“, „Hochzeit“, „Dann bin ich“, „leicht“, „Puff“, „geweint“.

## Durchgang 6 – Polish und Endkontrolle
- Mix: Stimme −18,3 dB RMS, Musik unter Stimme −24,7 (6,4 dB Abstand, wie abgenommen), Master −14,1 LUFS, TP −1,4 dBTP.
- Unpassende Mixkit-Treffer korrigiert (Orgel-Drone bei Hochzeit → Kirchenglocke, „fairy“ als Kirmes-Atmo → echte Jahrmarkt-Atmo).
- Endkontrolle des fertigen MP4: siehe unten.
- Endkontrolle: Kontaktblatt 1 Bild/s des fertigen MP4. Frames 805–861 waren schwarz (WebGL-Kontext am Ende von Worker 0 verloren) → neu gerendert, erneut exportiert und geprüft. 57,47 s, 1080×1920, 30 fps, −14,1 LUFS, TP −1,4 dBTP.

## Überarbeitung 27.11. abends (Ian: Avatare + Welt nach Skill)
- Avatar-Hierarchie korrigiert: avatar.js aus dem Glückszahl-ZIP hatte noch Arme und Kopf direkt an `root` (Oberkörper drehte sich allein um die Füße). Jetzt `root → hip → upper (= torso) → Rumpf, Arme, Kopf`. Seitenansicht geprüft (Bücken, Umarmen, Sitzen): kein Spalt mehr.
- Hinknien ersetzt durch Bücken nur über den Oberkörper (0,5 rad), Nahaufnahmen dafür von unten.
- Flimmerregeln 9a: Kirmes-Wiese 5 cm, Weg 11 cm (vorher 3/6 cm), Wiese endet vor der Straße (keine gleich hohen Flächen mehr), Fahrbahnmarkierungen/Zebrastreifen/Hüpfekästchen 2,5 cm über dem Belag (vorher 1–1,2 cm), Budenrückwand nicht mehr bündig mit den Seitenwänden, Fenster im Wohnzimmer 7 cm vor der Wand.
- Details nach 6a: Ampeln am Zebrastreifen, Verkehrsschilder (Tempo 30, Spielstraße), Bushaltestelle, Gehweg vor der Südzeile, Hecke am Schulzaun, Satellitenschüsseln, Fahrradständer am Platz, pickende Tauben (Mikro-Bewegung).
- Flimmertest wiederholt (alle 61 Einstellungen): sauber.
- Endkontrolle v2: 1724 Frames, keine schwarzen Bilder (Frames 758–861 nach Kontextverlust neu gerendert; render.mjs startet den Browser jetzt alle 300 Frames neu). 57,47 s, −14,1 LUFS, TP −1,4 dBTP.
