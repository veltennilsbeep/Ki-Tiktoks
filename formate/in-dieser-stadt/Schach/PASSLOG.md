# PASSLOG – „In dieser Stadt“: Schachfiguren

## Durchgang 1 – Komposition und Kamera (Kontaktblätter cs1 → cs4, ein Bild pro Einstellung)
Schwächen gefunden:
1. 2,2 s / 11,8 s / 36,4 s / 41,0 s / 55,9 s / 59,7 s: Kamera steckte in Hauswänden, Dächern, im Bauern b6 oder hinter einer Laterne.
2. 26,3–35,0 s: Brett-Nahaufnahmen von der Nordseite → Brett stand für den Zuschauer auf dem Kopf; Kamera teils im Kopf des Erzählers.
3. 13,1 s / 21,4 s / 57,2 s: Zweier-Einstellungen auf dem Dach zeigten im schmalen 9:16-Bild nur zwei Arme.
4. 14,4 s: Springer-Sprung von oben unlesbar (Figur als schwarzer Zylinder).
5. 39,0 s / 16,6 s: Dame hinter Rathaus/Laterne verdeckt.
Änderungen: alle Kamerapositionen neu berechnet (Freiraum geprüft), Brett-Shots von der Südseite über die Schulter, Nahaufnahmen auf ein Gesicht, Sprung seitlich auf Brett-Höhe, Haus Nordost (11/−8,8 → 9/−11,6) und Laterne (9,8/−3 → 6,6/−7) verschoben, damit der Blick zur Dame/zum Springer frei ist.
Ergebnis: cs4 – alle Einstellungen zeigen ein lesbares Motiv; Shot-Prüfung OK (51 Einstellungen, Ø 1,24 s, max 1,64 s).

## Durchgang 2 – Licht und Schatten
Schwächen gefunden:
1. Licht war cinematisch (dunkler Raum, warme Lampe, Teal/Orange-Grading, starke Vignette) – Ian: Roblox-Spiele sind hell und neutral.
2. Schwarzer Springer vor dunklem Hintergrund kaum lesbar (11,8 s, 52 s).
3. Hintergrund-Streifen im Raum-Shader wirkten wie Bildfehler.
4. Fenster/Laternen mit starkem Bloom überstrahlten Gesichter (42,4 s).
Änderungen: hellblauer Himmel mit Block-Wolken, neutrale hohe Sonne, starkes Hemisphere-Licht, NeutralToneMapping, kein Grading, Vignette 0,1, Bloom 0,12, AO 1,5, Fenster hellblau / nur dezent leuchtend, Innenlicht Rathaus 14 → 4.
Ergebnis: cs5 – heller Roblox-Look, schwarze Figuren vor hellem Himmel klar lesbar.

## Durchgang 3 – Fehler in der Welt (Kontaktblätter p3_0/p3_1: alle 1,5 s + jede Einstellung, 540×960)
Schwächen gefunden:
1. 7,5 s: geschlagener Läufer hing deutlich neben der Hand statt zwischen den Fingern.
2. 45,0–45,6 s: Dame wurde erst kurz vor der Landung gegriffen → Springer und Damen-Stadt durchdrangen sich fast.
3. 62,5–63,0 s: Schlussbild zeigte nur fremde Figuren, Springer abgeschnitten.
4. 7,0 s: Kamera steckte im weißen Bauern f2.
Änderungen: Greifpunkt der Hand korrigiert und Figur mit Oberkante an die Finger gehängt; Dame wird 1,25 s vor der Landung gegriffen und 0,8 s vorher angehoben (nach Norden weg); Schlussbild neu (Bauern- und Springer-Stadt nebeneinander, Pull-out); Kamera 7,0 s auf die freie Ostseite des Bretts.
Ergebnis: Springer landet auf dem freien Feld, Dame hängt in der Hand; Schlussbild zeigt beide Städte. Läufer-Griff besser, aber noch nicht perfekt (Hand und Figur wirken leicht versetzt) – ehrlich vermerkt.

## Durchgang 4 – Details und Tiefe
Schwächen gefunden:
1. 25,2 s: Rathaus-Innenraum leer wirkend (Tisch ohne Stühle).
2. 15,7–17,7 s: Platz der Bauernstadt mit großen leeren Pflasterflächen.
3. Statisten standen im Stand komplett starr.
Änderungen: vier Stühle um den Tisch, Marktstand mit Obst + vier Blumenkästen auf dem Platz, leichtes Oberkörper-Wippen der stehenden Statisten.
Ergebnis: Innenraum und Platz wirken belebter (Vergleich 25,3 s).

## Durchgang 5 – Figuren und Sync
Geprüft (Einzelbilder an den Schlüsselwörtern aus timeline.json): Besetzung in allen Szenen identisch (eine Spec je Figur in src/cast.js), Gesichtswechsel: „bebten“ (15,4 s) → scared, „verstand“ (32,9 s) → shocked, „ferngehalten“ (37,7 s) → smile, Nia „stand“ (50,1 s) → smile. Münder bleiben zu (nur Erzähler spricht).
Schwächen gefunden:
1. 16,5 s („rücksichtslos“): erste Einstellung zeigte die Bewohner nur von hinten – ihr Ärger war nicht lesbar.
2. 13,1–21,4 s: Erzähler und Nia standen beim Umdrehen zur Dame mit falscher Drehrichtung (schauten nach Süden statt Nordost).
3. 23,0–23,6 s: Nia und Erzähler kamen ab Satz 23 nicht mehr sichtbar vom Platz zum Rand (Teleport mitten in der Einstellung).
Änderungen: Reihenfolge der Einstellungen in Satz 6 getauscht (zuerst frontal auf die zeigenden, wütenden Bewohner), Drehung zur Dame korrigiert (−2,36 rad), Positionswechsel zum Rand auf eine Satzgrenze (= Schnitt) gelegt.
Ergebnis: Reaktionen sitzen auf den Wörtern, keine sichtbaren Sprünge innerhalb einer Einstellung.

## Durchgang 6 – Polish und Endkontrolle (fertiges MP4, Kontaktblatt 1 Bild/s: out/final_sheet.png)
Geprüft: 1080×1920, 30 fps, 63,17 s, H.264 High + AAC 48 kHz, faststart; keine schwarzen Frames (blackdetect: 0); Lautheit −14,0 LUFS, True Peak −1,1 dBFS; Untertitel synchron, max. 2 Wörter, Schlüsselwörter gelb, Safe Zones frei; heller Roblox-Look durchgehend.
Gefundene Restschwächen (NICHT mehr neu gerendert, da Testvideo – ehrlich vermerkt):
1. 59–60 s: Blick über die Schulter zur Springer-Stadt wird zu großen Teilen von der dunklen Seite des Springerkopfs gefüllt.
2. 10–11 s und 51–52 s: Springerkopf als dunkle Fläche dominant; Springer-Stadt nur oben im Bild.
3. 7 s: Läufer hängt leicht versetzt neben der Hand.
4. Staub beim Beben ist im 9:16-Bild kaum sichtbar (Beben wirkt v. a. über Wackeln, fallende Ziegel und Ton).
Render: 540×960 (Ians Wunsch für dieses Testvideo), mit Lanczos + leichtem Schärfen auf 1080×1920 skaliert.

## Nachbesserung nach Ians Abnahme (Streifen/Flackern, Musik)
Ursache gefunden: SwiftShader hat nur einen groben Tiefenpuffer. Dicht übereinanderliegende Flächen (Brettoberfläche/Brettblock, Stadtboden/Figuren-Deckfläche, Platz/Boden) flackerten deshalb in weiten Einstellungen als Streifen ineinander (Z-Fighting). Nachweis: Streifen blieben auch ohne Schatten, ohne AO und ohne Nebel und verschwanden, sobald die Brettfläche ausgeblendet wurde.
Änderungen: logarithmicDepthBuffer im Renderer; Near-Ebene abstandsabhängig; Brettblock 0,4 m unter die Feldfläche, Stadtboden 0,12 m über die Figur-Deckfläche, Platz 0,07 m über dem Boden. Zusätzlich gegen Moiré: Fischgrät-/Pflaster-/Dach-/Tischtexturen gröber gekachelt und leicht weichgezeichnet; Schatten-Frustum pro Einstellung fest.
Musik: Ziel −17,5 → −18,5 LUFS (1 dB leiser, auf Ians Wunsch). Messung: Stimme −18,1 dB RMS, Musik unter der Stimme −24,7 dB RMS; Master −14,0 LUFS, True Peak −1,3 dBFS (nach AAC).
