# Tiere retten – Folge 6: Schildkröte (für 24.12. 10:00)

**Titel:** Das gerettete Tier ist eine Schildkröte 🐢 · **Länge:** ~215 Wörter, geschätzt ~64 s (Stimme Daniel, ruhige Einstellungen)
**Grund für das Tier:** Abstimmung Schildkröte vs. Hamster (Folge 4 + 5) – Kommentare aus der Cloud nicht auszählbar, Schildkröte zuerst genannt = Gewinner. Hamster kommt in Folge 7.
**Telefon am Ende:** Chinchilla oder Meerschweinchen (neues Paar, laut Plan 23.12.; Folge 7 endet mit derselben Frage).

**Stand 23.12. 08:00:** Stimme fehlt – ElevenLabs lehnt ab („failed or incomplete payment“, Abo `past_due`). Welt + Modell sind vorgebaut (siehe unten). Sobald die Zahlung durch ist: 2 Takes (Einstellungen RETTUNGS-REIHE §3), `stimmcheck.py`, schneiden, Timeline bauen, rendern.

## Voice-over
Ihr habt kommentiert, und das gerettete Tier ist eine Schildkröte. Sie zieht in dein Tierheim.
Doch das Frettchen beißt in alles, was sich bewegt, auch in Schildkröten. Also baust du ihr einen hohen Tisch aus Holz, mit Glasrand und einem Gitterdeckel. Das ist der Schildkrötentisch.
Doch eine Schildkröte kann sich nicht selbst wärmen. Ohne Sonne wird sie träge, und ihr Panzer wird weich. Also hängt über einer Ecke eine Lampe mit Wärme und UV-Licht. Darunter liegt ein flacher Stein. Das ist die Sonneninsel.
Doch die Lampe würde am Abend den Kanarienvogel wachhalten. Also bekommt sie eine Zeitschaltuhr und geht mit der Sonne aus.
Doch das Kaninchen bekommt Obst, und davon bekommt die Schildkröte Durchfall. Also frisst sie Wildkräuter vom Futterstein, dazu eine Sepiaschale für den Panzer. Das ist die Futterecke.
Doch Schildkröten trinken, indem sie ins Wasser steigen. Also kommt eine flache Wasserschale mit Rampe hinein.
Doch zum Schlafen gräbt sie sich ein. Also bekommt sie eine Ecke mit feuchter Erde und eine Höhle aus Kork. Das ist die Schlafhöhle.
Doch im Winter hält sie Winterstarre, und im warmen Zimmer geht das nicht. Also bekommt sie einen eigenen Kühlschrank, immer bei sechs Grad. Das ist der Winterstarre-Kühlschrank.
Das Telefon klingelt erneut. Nur ein Tier kann gerettet werden: Chinchilla oder Meerschweinchen? Schreib es in die Kommentare.

## Szenen (Bau-Werte in `code/tisch.js` → `applyTisch`, Pose in `code/turtle.js` → `poseTurtle`)
| # | Problem (Bild) | Lösung / Bau (Werte) | Mitbewohner |
|---|---|---|---|
| 0 | Lootbox, Name im 1. Satz, Swoosh ins Tierheim, Schildkröte landet (Staubring), zieht kurz den Kopf ein (`retract`) | – | – |
| 1 | Frettchen schnuppert an der Schildkröte, sie zieht sich ein (`startle`) | Tisch: `legs` → `box` → `sub` → `glass` → `lid` (senkt sich) → `lock` (Riegel) | Frettchen |
| 2 | Schildkröte träge, Augen halb zu (`squint`), Kopf hängt | `lamp` fährt runter, `stone`, `lampOn` 0→1 (Kegel + Lichtfleck), dann `bask` | – |
| 3 | Abend: Kanarienvogel blinzelt im Lampenlicht, Rollo halb unten | `timer` ploppt an die Zarge, `timerT` dreht, `lampOn` 1→0 (Sonnensymbol), Vogel schläft | Kanarienvogel |
| 4 | Kaninchen bekommt Apfelstück/Möhre; Schildkröte schaut rüber | `food` (Stein) + `leaves` (Kräuter wachsen ein) + `sepia`; `eat` + `leaf` | Zwergkaninchen |
| 5 | Schildkröte stapft zur Ecke, sucht Wasser | `water` → `waterFill` → `ramp`; steigt hinein, `drink` | – |
| 6 | Schildkröte scharrt im harten Boden (`dig`) | `earth` steigt, `cave` ploppt; gräbt sich ein (`sink`), `sleep` | – |
| 7 | Fenster: Schnee, Kalender Dezember | `fridge` wächst, `fridgeOpen`, `frBox`; Display 6 °C, Schneeflocke; Mini-Tannenbaum oben (Heiligabend) | – |
| 8 | Rotes Telefon: Chinchilla oder Meerschweinchen | fertig eingebaut: `code/outro_tiere2.js` (Chinchilla aus Folge 12.10., Meerschweinchen dreifarbig, macht Popcorn-Sprung bei seinem Namen), Prüfbild `plan/outro_check.jpg`; Namen werden über die Wörter „Chinchilla“/„Meerschwein…“ getaktet | – |

## Platz im Tierheim (ab Folge 7 fest)
Schildkrötentisch `TB` = x −0,95 … 0,35, z −1,5 … −0,75 (Beine 0,45 m, Innenboden y 0,48, Einstreu bis 0,54, Glasrand bis 0,80), zwischen Bartagamen-Terrarium (hinten) und Kaninchen-Gehege (vorne). Warm rechts (Lampe am Galgen hinten rechts, Sonnenstein `SUN` x 0,1 z −1,17), kühl links (feuchte Erde + Korkhöhle `CAVE` x −0,74). Futterstein `FOOD` vorne Mitte, Wasserschale `WAT` hinten Mitte. Kühlschrank `FR` bei x −1,3, z −1,2 (Tür nach +z, Scharnier links). Lichterkette an der vorderen Zarge, Zeitschaltuhr vorne rechts an der Zarge. Fertig-Zustand: `TB_FERTIG`.
Kameras im Tisch: unter dem Deckel bleiben (y < 0,78), von vorne schräg (z ≈ −0,85, y ≈ 0,66) – Beispiele im Prüfbild `plan/vorbau_checks.jpg`.
