# PASSLOG – Level 33 Tag 4 (Die Rolltreppe)

Neu gebaut (keine Umschilderung von Tag 3): endlose Rolltreppen-Halle `src/rolltreppe.js` – zwei 48-m-Rolltreppen (bewegte Einzelstufen, Glasbalustraden, Lichtbänder, Handläufe mit Bögen), 9 Galerie-Stockwerke links/rechts mit Läden (Glas/Rollgitter, Schilder, Ständer), Säulen, Downlights, Brücken mit Stockwerksnummern 11–17 und hängendem Regel-Schild auf jedem Stockwerk, Kugelleuchten, Landung unten (Absperrung, Info-Säule, Pflanzen), Ausstieg oben mit AUSGANG-Gang. Statische Geometrie wird pro Material zusammengeführt (Render ~1,2 s/Frame bei 540).

## Durchgang 1 – Standbild pro Einstellung (270×480, 3 Runden) + komplette Vorschau 540×960 (Kontaktblätter 2 Bilder/s)
- Regel-Schild hing auf Kopfhöhe (Puppenkopf vor der Schrift) → 0,43 m höher; Schrift lief über den Rand („AHRTRICHTUN“) → Schriftgröße misst jetzt die Textbreite.
- 9 Kameras steckten in Galerie-Decken, Brücken, Säulen, Treppen-Unterbau oder hinter Handläufen (schwarze/braune Bilder bei „Vierzehn“, „Dreizehn“, „seit Stunden“, „Er stolpert“, „Nach oben“, „Stufen werden schneller“, „Immer schneller“, Sprung seitlich) → neue Positionen + automatische Kamera-Sicherung (nie unter der Stufenlinie, nie in Galerieplatten/Brücken/Regel-Schildern).
- 6 Einstellungen zu nah (Bild voll gelber Anzug: „Direkt hinter dir“, „Stufen stehen“, „du drehst dich um“, „an dir vorbei“, „Zu den Puppen“, „schneller“) → weiter weg.
- Puppen auf der Gegenrolltreppe zeigten beim „Köpfe drehen“ den Hinterkopf (Vorzeichen) → Kopf dreht jetzt sichtbar zu euch.
- Taschenlampe war in 3 Einstellungen nicht zu sehen (von Puppenbeinen verdeckt) → liegt jetzt 2 Stufen unter den Puppen, 1,8× größer, Kamera von unten: Lampe + Füße im Bild.
- Kugelleuchte direkt vor der Linse (Totale) → wird ausgeblendet, wenn die Kamera näher als 1,6 m ist.
- Kollege rannte 11 m davon (unlogisch, „Stufen werden schneller“) → läuft jetzt quasi auf der Stelle, dann zieht ihn die Treppe zurück.
- Schluss-Ende oben: klobige Kästen als Treppenenden → Sockelblech + Glas + Handlauf-Halbbogen.
- Takt: 67 Einstellungen, alle ≤ 1,5 s, Ø 0,88 s, keine Lücken (SHOTCHECK).
- Untertitel gegen Audio-Einsatz an 13 Stellen gemessen: −1,0 … +0,7 Frames (Ausnahme „Folge“ −2,4 Frames wegen leisem F).
- Ton: Stimme −14,3 LUFS, Musik −27,9 LUFS = **13,6 dB darunter** (über alle drei Musik-Abschnitte gemessen), Spitze −2,3 dBFS, kein SFX lauter als die Stimme, erste 2 s nur Raumton/leises Klicken (−33 dB). Ende 0,22 s nach „Tag 5“.

## Durchgang 2 – korrigierte Vorschau komplett (Kontaktblatt 1 Bild/s + Schwarzbild-/Sprung-Check per Skript)
- Keine Schwarzbilder (min. Helligkeit 22,5).
- Helligkeitssprung bei 33,2 s (Kamera fuhr beim Runterfahren in eine Brücke) → Kamera neu, Brücken-Sicherung schiebt jetzt weiter nach unten.
- Licht sprang mitten in „Eine Puppe vor dir“ (Lampen-Pool wechselte, weil das Ziel mitfährt) → Licht pro Einstellung fest an der Shot-Mitte verankert (gilt für alle Einstellungen); Decke dort überstrahlt → Licht 0,65.
- „Direkt hinter dir“ zeigte nur die Puppe → Kamera seitlich, du + Puppe im Bild.

## Durchgang 2b – finale 1080er-Frames (Kontaktblätter alle 0,3 s während des Renders + Schwarzbild-/Sprung-Check am Ende)
- Kugelleuchten waren mit der Halle zusammengeführt und ließen sich nicht ausblenden (große Lichtkugel vor der Linse) → bleiben eigene Objekte, verschwinden unter 4 m Kameraabstand; Final-Render deshalb einmal neu gestartet.
- Seil einer Kugelleuchte lief durch die Regel-Schrift → Seil wird mit der Kugel ausgeblendet.
- Text im Bild angeschnitten (Nils: Schrift immer komplett lesbar): Regel-Schild in „Vierzehn“, „Sie hört nie auf“, „alle stehen still“, „Unten steigen aus“, „A: Treppe hoch“, „B: andere Rolltreppe“, „Frage von unten“ und in der Totale → Kameras neu, Schild ganz drin oder ganz draußen.
- „Nach unten“ und „du bleibst stehen“ zu nah bzw. Säule im Bild → neu.
- Nach dem Sprung stand die Figur auf der linken statt der rechten Rolltreppe (x blieb stehen) und die Puppen unten sanken in den Boden (Treppe lief weiter) → korrigiert, Sprung-Einstellungen zeigen jetzt den Moment über dem Geländer, Schluss-Einstellung neu (du oben, Blick die endlose Treppe hinab).
- Lichtsprung bei 50,4 s (Kamera fuhr in eine Brücke) → mit der Korrektur oben weg.
- Neu gerendert: ~450 Frames. Prüfung danach siehe unten.
- Nach den Korrekturen: Schwarzbild-/Sprung-Check auf allen 1768 finalen Frames ohne Befund; fertiges MP4 als Kontaktblatt (1 Bild/s) angesehen. Ton am fertigen MP4: −14,5 LUFS integriert. 1080×1920, 30 fps, H.264 + AAC 48 kHz, 61 MB, 58,9 s.
