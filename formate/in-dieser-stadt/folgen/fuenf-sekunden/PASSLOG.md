# PASSLOG – Fünf-Sekunden-Folge

Geprüft wurde der ganze Film als Kontaktblatt in 540×960: ein Bild pro Einstellung (`scripts/cs_shots.sh`) und ein Bild alle 1,5 s (`scripts/cs_full.sh`).

## Durchgang 1 – Komposition und Kamera (cs1)
- **Apfel:** Er war nur als flache rote Scheibe zu sehen. Die Rollbewegung hat sich um den Fußpunkt gedreht und die Kugel unter das Pflaster gedrückt. Jetzt liegt die Kugel in der Gruppenmitte, ist um 1,35 vergrößert und wird von näher und tiefer gefilmt.
- **Countdown-Zahlen:** Sie waren viel zu groß (füllten das halbe Bild). Die Größe ist jetzt 0,3–0,5 statt 0,55, kleine Requisiten haben eine eigene, kleinere Zahl.
- **Torwart-Hechtsprung:** Die Kamera stand in einem Baum (12,5/−12,5). Der Baum ist versetzt, die Kamera steht jetzt auf der Seite, auf der der Torwart nicht auf sie zufällt.
- **Leeres Tor:** Die Kamera steckte im Schützen. Schütze und Kinder stehen jetzt anders.
- **Keller-Fächer:** Die Gefangenen schauten zur Wand, und die Fach-Kamera filmte die Rückwand. Die Blickrichtung der Fächer (`cg.ry`) ist korrigiert, jetzt schauen alle durch das Gitter nach vorn.
- **Tim liegend:** Er lag mit dem Kopf im Brunnenbecken. Jetzt fällt er vom Brunnen weg.
- **Weitere Fixes:** Mehrere Nahaufnahmen steckten in Figuren (Hochziehen, Schlüssel, Käfig-Tür, Morgen). Radius und Höhe sind größer, die Seite ist gewechselt.

## Durchgang 2 – Fehler in der Welt (cs2/cs3, pass1)
- **„Dienstag“:** Tim lief beim Losgehen durch Mats hindurch. Startpunkt und Mats' Position sind verlegt (Mats steht jetzt neben dem Weg), die Mütze fliegt in eine freie Ecke.
- **Gully nachts:** Der Lichtschein lag als Halbmond über dem Deckel. Jetzt ist es ein Lichtring um den Deckel.
- **Eiswagen/Brunnen:** Nichts schwebt, alle Figuren haben Bodenkontakt (Ring-Kontrolle über die Mulde).

## Durchgang 3 – Flimmertest (9a) + Figuren
- **Flimmertest:** Mittel-Frame jeder der 49 Einstellungen, Kamera um 5 mm verschoben, Differenz-Heatmap (`scripts/flicker.mjs`, `scripts/flicker_sheet.py`, `out/flicker.png`). Gefunden wurden nur feine Linien an Kanten und im Fischgrät-Pflaster, keine körnigen Flächen. Der Platz liegt 10 cm über dem Grund, der Steinring 5 cm darüber. Fenster und Brunnen stammen aus dem bereinigten Akku-v2-Code. **Ergebnis: sauber.**
- **Hausmeister:** Die Augen waren zu schwach. Jetzt hat er größere Leuchtpunkte in schwarzen Augenhöhlen, emissiv 3,0.
- **Bäcker-Szene:** Der Arm der Kundin verdeckte das Bild. Die Kamera steht jetzt vorne rechts, Bäcker und Brötchen sind gleichzeitig im Bild.

## Durchgang 4 – Licht
- **Tageslicht:** Hell und neutral, Roblox-Look nach Skill (Sonne 2,6 weiß, Hemi 1,35, Vignette 0,08, Bloom 0,1, kein Grading).
- **Nacht und Keller:** Das ist die Ausnahme laut Szenennotiz. Die Gesichter bleiben durch Hemi 0,7 bzw. Glühbirnen-Punktlichter lesbar.

## Durchgang 5 – Sync
- **Zeiten:** Alle Aktionen hängen an Wortzeiten aus `plan/timeline.json`, z. B. Aufstehen bei „vier“, Versinken bei „versinkt“, „Fünf“ und „behalten“, Greifen bei „erwischt“, Zwinkern am Schluss.
- **Zählen:** Beim Zählen „Eins … Fünf“ springt die Zahl über Tim bei jedem gesprochenen Wort (5 → 4 → … → 0 = versinkt).

## Durchgang 6 – Endkontrolle
Erfolgt nach dem Vollrender (Kontaktblatt 1 Bild/s des fertigen MP4).

## Offen / bewusst so gelassen
- **Gardine:** Statt „Gardine zuziehen“ gehen bei „Keiner schaut nach“ alle beleuchteten Fenster aus.
- **Tims Stürze:** Zwei Stürze statt drei, damit „steht bei vier wieder auf“ lesbar bleibt.

---
# Überarbeitung v2 – eigene Stadt „Uhrenstadt“ (Ians Feedback 26.11.)
Ians Feedback: dieselbe Altstadt wie in den letzten Folgen, zu wenig Details, leerer Hintergrund, Torwart mitten in der Stadt.
- **Neue Stadt (`src/town.js`):** moderne Innenstadt statt Altstadt.
  - Fußgängerzone aus hellem Granit mit dunklem 4-m-Fugenraster.
  - Wahrzeichen: riesige Bahnhofsuhr (Ø 2,6 m, doppelseitig, der Sekundenzeiger tickt mit der Zeit), passend zur Fünf-Sekunden-Regel. Darum eine runde Sitzbank mit Pflanzring und ein Terrakotta-Ring im Boden.
  - Moderne Flachdach-Blöcke (4–6 Geschosse) mit Fensterbändern, Glasbalkonen und Pflanzen, Attika, Dachaufbauten und Satellitenschüsseln.
  - Ladenfronten mit Schildern: Apotheke, Bäckerei, Kiosk, Café, Blumen, Eis, Buchladen, Pizza.
  - Dazu Litfaßsäule, Mülleimer, Hochbeete, moderne Mastleuchten und Bäume mit Baumscheiben.
- **Bolzplatz statt Tor auf dem Pflaster:**
  - Kunstrasen mit Mähstreifen, alle Spielfeldlinien, Mittelkreis und Strafräume, zwei Tore mit Netz.
  - 5-m-Ballfangzaun hinter dem Tor, niedriger Zaun rundum, vier Flutlichtmasten.
  - Spielerbank mit Sporttasche, Baumreihe hinter dem Zaun, Wohnblöcke dahinter.
- **Schule:** eigenes Gebäude (Backstein, Fensterbänder, Schild) direkt am Bolzplatz, mit Fahrradständern und Fahrrädern.
- **Hintergrund nach allen Seiten:**
  - Gehwege, Ringstraßen mit Mittellinien und parkenden Autos, Straßenbäume.
  - Zweite Reihe aus echten Blöcken (Fenster, Balkone).
  - Dritte Reihe und Skyline aus Fassadenkachel-Blöcken (14–90 m, 120 Stück) bis 175 m, dazu ein Fernsehturm am Horizont.
  - Nachts leuchten zufällige Fenster (Emissive-Masken).
- **Kontaktblätter cs4, pass5, pass6:**
  - Wahrzeichen-Einstellung bei „Für alles“ ergänzt.
  - Uhrzeiger wurden durch `bakeStatic` eingebacken, jetzt sind sie dynamisch.
  - Die Fassadentextur wirkte fleckig, jetzt Stuck statt Putz.
  - Kamera am Morgen (Tim am Bildrand) und bei „Bis Dienstag“ (Mats verdeckte Tim) korrigiert.
- **Flimmertest:** Er fand einen echten Fehler. Die neue Asphaltfläche (700 m) reichte bis unter den Keller bei x = 300, der Kellerboden flimmerte vollflächig (Score 440). Jetzt ist die Fläche 480 m groß, Max-Score 12 (nur Texturdetail). Sauber.

---
# Überarbeitung v3 (Ians Feedback 27.11.)
- **Flackernde Fenster:**
  - Ursache: Der Fensterrahmen war eine massive Box, deren Vorderseite genau in derselben Ebene lag wie die Glasscheibe (beide bei z = 0,09). Bei jeder Kamerabewegung hat der Tiefenpuffer pixelweise zwischen Rahmen und Glas gewechselt. Bei Ladenfronten und Türen war es dasselbe.
  - Fix: Rahmen jetzt aus 4 Leisten (−2 … +14 cm), Glas 5 cm vor der Wand und 9 cm hinter der Rahmenkante, Sprosse 4 cm vor dem Glas, Fensterbank davor.
  - Test: Vollauflösungs-Differenzbild der Fassaden-Einstellungen (Tag 2,5 s, Nacht 15,2 s) zeigt nur noch Kanten.
- **Bodenfugen:** Die Längs- und Querfugen überlappten sich an jeder Kreuzung mit 4 mm Höhenunterschied. Jetzt sind die Querfugen in Stücke geteilt und überlappen nicht mehr. Der Terrakotta-Ring liegt 5 cm darüber.
- **Figuren:** Neue Hierarchie `root → hip → upper (= torso) → Rumpf, Arme, Kopf`. Beim Bücken (Mats zieht Tim hoch, Tim hebt Mütze und Schlüssel auf) bleiben Kopf und Arme am Oberkörper. Kontrolle: 21,2 s / 46,3 s.
- **Mütze:** Die Locken stachen durch die Mütze. Jetzt ist die Mütze etwas größer und die Frisur darunter um die Kopfmitte gestaucht. Locken-Kugeln werden unter der Mütze ausgeblendet. Gilt für Mats und für Tim, wenn er nachts Mats' Mütze trägt.
- **Keller:**
  - Die „blaue Wand“ war der Nachthimmel. Die Gewölbeschale war um 90° gedreht und deckte nur eine Seite ab. Jetzt ist es eine korrekte obere Halbschale aus Ziegeln.
  - Die Zellen-Rückwände waren grau. Jetzt sind sie aus derselben Ziegeltextur wie die Kellerwand.
- **Fassade:** Die Apotheke hatte fleckigen Beton, jetzt ist sie hell verputzt.
- **Flimmertest:** 49 Einstellungen, max. Score 17 (nur Kanten und Textur). Sauber.
