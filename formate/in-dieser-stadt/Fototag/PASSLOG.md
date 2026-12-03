# PASSLOG – Fototag

Geprüft wurde jedes Mal der ganze Film als Kontaktblatt: Standbild alle 1,5 s plus jede Einstellung, 540×960 (`scripts/cs_full.sh`).

## Durchgang 0 → 1 (Welt/Kamera, Fehler in der Welt)
- **Rathausflur stand um 90° gedreht.** `hall.add(tür).rotation.y` hat die ganze Flur-Gruppe gedreht; Kamera stand dadurch außerhalb. Behoben (Tür separat gedreht, Elterngruppen nie über `.add(...).rotation` drehen). Gleicher Fehler bei Taschenlampe und Spiegelrückseite, auch behoben.
- **Innenräume lagen auf dem Stadt-Boden** (Z-Fighting / Streifen im Flurboden). Flur, Zimmer und Omas Wohnzimmer nach x = 300–340 verschoben.
- **Foto-Karten auf dem Stadtplatz lagen unter dem Fischgrät-Pflaster** (Platz bei y = 0,07). Bodenhöhe pro Ort übergeben.
- „Witze verboten“: Rücken im Bild, Plakat verdeckt. Figuren gedreht, Kamera versetzt.
- Tortenshot zu nah (nur rosa Fläche). Kamera zurück.

## Durchgang 1 → 2 (Komposition, Figuren)
- Herr Klick beim Klassenfoto: Kamera steckte in seinem Kopf. Neu von vorne-seitlich.
- „Alle nennen mich Blinzel-Ben“: nur Hinterköpfe. Kamera höher, Ben sichtbar.
- Emil-Szene: zu nah, Köpfe angeschnitten. Kamera zurück und höher.
- Rückkehr der Kinder: Totale zeigte nur Ben. Weiter und höher.
- Umarmung Mama/Anni: von hinten. Orbit auf die Vorderseite.
- Bens Lach-Nahaufnahme am Ende zu eng. Weiter.

## Durchgang 2 → 3 (Licht, Details, Spiegel)
- Torte zeigte das böse Gesicht nur am Rand. Torte gedreht.
- Omas Wohnzimmer überbelichtet. Innenlichter und Hemisphere reduziert.
- Taschenspiegel: Reflexion zeigte Haare/Wand. Spiegel wird jetzt so gedreht, dass er genau zwischen Figur und Kamera spiegelt (Winkelhalbierende). Ergebnis: Bens Gesicht im Spiegel, im Finale Herr Klick hinter seiner Kamera im Spiegel.
- Flur nachts: Kamera stand in einem Rahmenkasten der Südwand. Versetzt. Mama mit Taschenlampe weiter vom Bild weg.
- Herr Klick hebt die Kamera: Arm verdeckte das Gesicht. Arm seitlich hoch, Kamera seitlich.

## Offen / bewusst so gelassen
- Das Messingschild „1996“ ist in der Nachtszene kaum lesbar. Statt einer Schild-Nahaufnahme zeigt die Einstellung Annis Bild mit dem Trikot „96“.
- Im Zimmer schwebt der Spiegel vor Bens Gesicht, Mamas Arm reicht nicht ganz hin.
