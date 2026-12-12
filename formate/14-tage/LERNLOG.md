# 14 Tage bis sie kommt – Lernlog

## Abstimmungen
| Abstimmung | Optionen | Stimmen | Ergebnis |
|---|---|---|---|
| 1 (F1) | Duschen / Aufräumen | – (vor Start festgelegt) | Duschen |
| 2 (F2 + F3) | Haare / Zähne | nicht zählbar (Metricool liefert keine Kommentartexte, kein Browser in der Cloud) → **Zufall** | Haare (F4 11.12. 18:00), Zähne → F5 |
| 3 (F4 + F5) | Haut / Brille | nicht zählbar (keine Kommentar-Quelle, Nils hat kein Ergebnis im Chat genannt) → **Zufall** | Haut (F6 12.12. 18:00), Brille → F7 |

## Zahlen
| Datum | Folge | Plattform | Views | Ø Wiedergabe | Ganz/Weiter | Notiz |
|---|---|---|---|---|---|---|
| 08./09.12. | Vergleichsbasis: letzte Erfindungen (Staubsauger, Wasserkocher, Mikrowelle) | TikTok | 207–234 | – | – | 7–10 Likes; bester Wert des Kanals: Föhn 1.645 |
| 10.12. | F1 Daniel – Vorstellung (10:00), F2 Duschen (18:00) | TikTok + YouTube | geht heute raus | – | – | erste Zahlen im Analyse-Lauf 11.12. |
| 10.12. | **F1 Daniel – Vorstellung (38 s, 10:00)** | TikTok | **455.505** | – | – | **11.349 Likes, 252 Kommentare, 5.287 Shares nach ~20 h – VIRAL, mit Abstand bestes Video aller Kanäle** |
| 10.12. | F2 Duschen (57 s, 18:00) | TikTok | 41.123 | – | – | 1.985 Likes, 174 Kommentare, 91 Shares nach ~13 h – zieht auf F1-Welle mit |
| 09.12. | Erfindungen Mikrowelle / Wasserkocher (letzte) | TikTok | 5.341 / 2.066 | – | – | Nachzieher durch den F1-Effekt aufs Profil |
| 10.12. | F1, F2 | YouTube | noch nicht da | – | – | YouTube-Abos ron.films 27 → 34 |
| 10.12. | **F1 Daniel – Vorstellung** | TikTok | **941.785** | – | – | **24.605 Likes, 435 Komm., 9.740 Shares** (Stand 12.12., ~44 h) |
| 10.12. | F2 Duschen | TikTok | 145.622 | – | – | 4.497 Likes, 269 Komm., 292 Shares (Stand 12.12.) |
| 11.12. | F3 Zimmer aufräumen (53 s, 10:00) | TikTok | 56.467 | – | – | 2.030 Likes, 130 Komm., 82 Shares nach ~20 h |
| 11.12. | **F4 Haare (53 s, 18:00)** | TikTok | **109.998** | – | – | **3.930 Likes, 484 Komm., 984 Shares nach ~13 h** – stärkste Folge nach F1 |
| 10.–11.12. | F1–F4 | YouTube | noch nicht da | – | – | **Abos ron.films 34 → 198 (+164)** |

- 12.12. (Analyse): **F1 nähert sich 1 Mio. (942k, 9,7k Shares), und die Serie trägt:** F2 146k, F3 56k (in 20 h), **F4 Haare 110k in 13 h mit 484 Kommentaren** – die Abstimmung zieht (F4 = „Ihr habt kommentiert“ + nächste Wahl). F3 (Aufräumen, „Verlierer“-Folge um 10:00) ist die schwächste – die 18:00-Gewinner-Folgen laufen 2× besser. YouTube-Abos +164 an einem Tag. Kein Umbau, Takt halten. Kommentare HAUT/BRILLE weiterhin nicht zählbar aus der Cloud → Nils bitte Ergebnis im Chat sagen, sonst entscheidet der Lauf nach Gefühl.
- 11.12. (Analyse): **F1 ist viral: 455.505 TikTok-Views, 11.349 Likes, 5.287 Shares, 252 Kommentare in ~20 h.** Messlatte (> 1.000) um das 450-Fache geschlagen. F2 (Duschen) 41k in 13 h. Das Format trifft. Wichtig jetzt: (1) Takt halten – jede Folge muss raus, solange F1 Leute aufs Profil spült; (2) Folge 1 ist der Einstieg für alle Neuen → in jeder Folge Daniel Tag 1 + „Lea kommt in X Tagen“ klar im Hook (steht schon im README); (3) die Abstimmung HAARE/ZÄHNE hat jetzt echte Kommentare – Lauf A soll sie wirklich zählen (F2-Kommentare), nicht würfeln. Kein Themen-Plan (Staffelplan gilt).
- 10.12. (Analyse): Start heute. Messlatte: > 250 TikTok-Views wäre besser als die letzten Erfindungen, > 1.000 wäre ein echtes Signal. Kommentare zählen hier doppelt – die Abstimmung braucht sie.

- 11.12. (Lauf A): F4 Haare gebaut – neuer Ort Friseursalon „Schnittpunkt“ mit Straße. Abstimmung HAARE/ZÄHNE konnte trotz 174 F2-Kommentaren nicht gezählt werden (keine Quelle für Kommentartexte in der Cloud) → Zufall. Für echte Auswertung braucht der Lauf Browser-Zugriff (Aufgabe auf Nils’ PC mit „Require this computer“) oder Nils sagt das Ergebnis im Chat. Untertitel jetzt subtil (captionSoft in hud.js). Achtung Renderfehler: Kameras im Kinderzimmer, die frontal auf Daniel schauen (z ~1,7–2,4), lieferten bei 720p reproduzierbar schwarze Einzelbilder → immer flimmer.py am MP4.

- 11.12. (Lauf B): F5 Zähne gebaut (58 s, eingeplant 12.12. 10:00, Metricool 463650639). Neuer Ort Zahnarztpraxis `src/zahnarzt.js` (ZX = 250) mit Straße; Bauteile aus `friseur.js` jetzt exportiert (facade, tree, car, lamp, …) – für Fahrschule/Gym/Optiker wiederverwenden. Kettenreaktion führt direkt in die nächste Abstimmung (weiße Zähne → Pickel fallen auf → HAUT). Lehren: (1) helle Innenräume mit weißen Wänden brennen aus – Wände leicht getönt, exp ~0,8, Bloom ≤ 0,08; (2) Requisiten am Mund (Zahnseide, Lampe, Pizza) an den Kopf des Patienten hängen statt in die Hand, sonst schweben sie daneben; (3) Kamera nie durch die Behandlungslampe/Bäume – Personen für Großaufnahmen vom Stuhl wegstellen; (4) Kamera bei x −0,65 im Kinderzimmer steckt in einem Möbel (schwarzes Bild). Render 1745 Bilder ≈ 30 Min. mit 2 Workern.

- 12.12. (Lauf A): F6 Haut gebaut (58 s, eingeplant 12.12. 18:00, Metricool 464939503). Neuer Ort `src/hautarzt.js` (HX = 350, aus zahnarzt.js abgeleitet: Lupenleuchte, Pflegewagen, Hautanalyse, andere Läden) + Bad + Zimmer abends. Erstes Video mit Render-Regel 12.12. (1620×2880 → 1080×1920, SMAA in `engine.js`, RenderPass entfernt): 1747 Bilder ≈ 1 h 55 min mit 2 Workern. Lehren: (1) render_hq.mjs nimmt das ERSTE Canvas → Ausgabe-Canvas mit `document.body.prepend(out)` einsetzen; (2) Pfeil-Labels nie bei y 1200–1350 (liegen unter dem Untertitel) – oben (≤ 560) oder unten (≥ 1450); (3) Gesichts-Großaufnahmen mit ≥ 0,85 m Abstand, sonst füllt die Brille das Bild; (4) Bad-Spiegel steht an der Wand – Daniel für Gesichtsaufnahmen vom Spiegel wegdrehen; (5) Lupenleuchte im Behandlungsraum steht zwischen Fenster-Kamera und Ärztin – von der Schrank-Seite filmen; (6) Requisiten am Gesicht an den Kopf hängen (wie F5). Kettenreaktion leitet auf Brille (F7) über.

- 12.12. (Lauf B): F7 Brille gebaut (66 s, eingeplant 13.12. 10:00, Metricool 465099047). Neuer Ort `src/optiker.js` (OX = 450, aus hautarzt.js: Gestell-Wand, Sehtafel, Phoropter, Garderobenständer, Theke mit Spiegel; exportiert `glasses('rund'|'stern'|'ski'|'monokel'|'schwarz')`, `lensDisc`, `tapeOnArm`). `daniel.js` kennt jetzt `brille: 'keine'` (zum Anprobieren). Lehren: (1) Mehrteilige Einstellungen, die zu Wörtern passen müssen (Aufzählungen wie „Sternchen, Ski, Monokel“), auf Wortzeiten schneiden, nicht in gleiche Teile – sonst läuft das Bild dem Wort voraus; (2) Requisiten, die man zeigen will (Glas), frei vor die Figur setzen statt in die Hand – die Faust verdeckt sie; (3) Kamerawinkel im Laden mit Blickrichtung rechnen (9:16 = nur ~37° Breite bei fov 60) – zwei Dinge nebeneinander brauchen Abstand zur Kamera; (4) Text etwas zu lang (66 s statt 58 s) – nächstes Mal ~175 Wörter einplanen. Render 1972 Bilder ≈ 2 h 40 min mit 2 Workern.

## Nils’ Feedback
- 13.12. (Chat, F7): Das neue Gestell (dünnes, eckiges `brille: 'neu'`) sah für Nils „richtig scheiße“ aus, schlechter als die alte Brille. Er hat Clubmaster/Wayfarer/Schildpatt abgelehnt („nicht gut modelliert“, Wayfarer zu dick). **Gilt ab jetzt für Daniel:** `brille: 'boston'` (schwarz, oben gerade und etwas kräftiger, unten rund, Schlüsselloch-Steg bündig mit der Fassung, zwei Silbernieten, kleiner Schwung am Endstück) + `augen: 'schoen'` (Hunter Eyes: schmaler, gerades Oberlid, leicht angehobenes Unterlid, äußere Winkel höher, Brauen tiefer und gerade). Beides in `src/daniel.js`. Lehre: Brillen/Gesichtsdetails für Daniel immer erst als Vergleichsbild (vorne + Seite + halbnah) bauen und genau ansehen – schwebende Teile (Steg) fallen Nils sofort auf.

