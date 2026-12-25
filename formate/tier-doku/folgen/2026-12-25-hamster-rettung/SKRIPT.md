# Tiere retten – Folge 7: Hamster (für 26.12. 10:00)

**Titel:** Das gerettete Tier ist ein Hamster 🐹 · **Länge:** 187 Wörter, 55,5 s geschnitten (Stimme Daniel, ruhige Einstellungen, Take b: 115 Hz, Streuung 5,95 Halbtöne; Take a 113 Hz / 6,12)
**Grund für das Tier:** Verlierer der Abstimmung Schildkröte vs. Hamster (Folge 4 + 5) – Folge 6 war die Schildkröte.
**Telefon am Ende:** Chinchilla oder Meerschweinchen (gleiches Paar wie Folge 6, Abstimmung läuft über 2 Videos).

## Voice-over
Ihr habt kommentiert, und das gerettete Tier ist ein Hamster. Er zieht in dein Tierheim.
Doch die Kornnatter riecht ihn sofort. Für sie ist ein Hamster Futter. Also baust du ihm ein Glasgehege auf der anderen Seite des Zimmers, mit Gitterdach und Schloss. Das ist das Hamsterhaus.
Doch ein Hamster lebt unter der Erde. Also füllst du es mit Einstreu, so hoch wie ein Lineal. Darin gräbt er seine eigenen Gänge. Das ist der Hamsterbau.
Doch nachts läuft er kilometerweit. Also bekommt er ein großes Laufrad, in dem sein Rücken gerade bleibt.
Doch das Rad quietscht, und der Kanarienvogel wacht auf. Also läuft es auf Kugellagern, ganz leise. Das ist das Flüsterrad.
Doch er stopft sich die Backen voll und versteckt sein Futter. Also baust du ihm ein Haus mit zwei Kammern, eine zum Schlafen und eine für Vorräte. Das ist die Vorratskammer.
Doch nebenan wohnt das Frettchen und kratzt am Glas. Also kommt davor eine Wand aus Kork, und der Hamster schläft in Ruhe. Das ist die Sichtwand.
Das Telefon klingelt erneut. Nur ein Tier kann gerettet werden: Chinchilla oder Meerschweinchen? Schreib es in die Kommentare.

## Szenen (Bau-Werte in `code/rettung_timeline.js` → `hgAt`, Gehege `code/hamglas.js`, Hamster `outro_tiere.js` → `makeHamster`/`poseHamster`)
| # | Problem (Bild) | Lösung / Bau | Mitbewohner |
|---|---|---|---|
| 0 | Lootbox, Name im 1. Satz, Swoosh ins Tierheim, Hamster landet (Staubring) | – | – |
| 1 | Kornnatter hebt den Kopf, Zunge, Hamster macht erschrocken Männchen | Glasgehege in der rechten vorderen Ecke: Unterschrank → Boden → Pfosten → Glaswände → Schiebetüren → Gitterdach → Schloss | Kornnatter |
| 2 | Hamster scharrt am Glasboden | Einstreu rieselt auf 27 cm („30 cm“), Gänge mit Nestkammer hinter der Frontscheibe | – |
| 3 | Nacht: flitzt an der Scheibe hin und her | Laufrad Ø 30 cm (Standfuß + Rad), rennt darin | – |
| 4 | Rad quietscht (rote Striche + „QUIETSCH!“), Kanarienvogel wacht auf | Kugellager an der Achse + Kork-Sockel, Vogel schläft wieder | Kanarienvogel |
| 5 | Morgen: Backen werden am Napf dick | Zwei-Kammer-Haus (Boden, Wände, Trennwand, Heu-Nest, Vorräte), leert die Backen, Dach kommt drauf | – |
| 6 | Frettchen klettert ans Gitter und kratzt, Hamster erschrickt | Korkwand (3 Platten mit Efeu) außen an der Seitenscheibe, Hamster schläft (Zzz) | Frettchen |
| 7 | Rotes Telefon: Chinchilla oder Meerschweinchen | wie Folge 6 (`outro_tiere2.js`) | – |

## Platz im Tierheim (ab Folge 8 fest)
Hamster-Glasgehege `HG` = x 2,30 … 2,86, z 1,50 … 2,53 (Schrank 0,5 m, Glas 0,6 m, Einstreu bis y 0,79), Vorderseite nach −x. Die Zimmertür ist dafür 20 cm nach links gerückt (Mitte x = 1,8).
Innen: Gänge in der Front-Schicht (`HTUN`), Laufrad `HWHEEL` (x 2,6, z 2,24) mit Kork-Sockel + Kugellager, Zwei-Kammer-Haus `HHOUSE` (x 2,52 … 2,8, z 1,57 … 1,87, Schlafkammer z0-Seite), Napf `HBOWL`, Wasserflasche an der Scheibe z1, Korkwand außen an z0 (zum Frettchen-Zaun). Fertig-Zustand: alle Werte aus `hgAt` nach `OUTRO_T` (= 1).
Kameras im Gehege: unter dem Gitterdach bleiben (y < 1,07), nicht in Haus/Rad (`inHouse`/`inWheel` in der Timeline), Gänge und Schlafkammer von vorne durch die Frontscheibe (x ≈ 2,0–2,1).
