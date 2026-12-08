# Lernlog: meine-schule (Kanal Ronblox)

Seit 05.12. ist „Meine Schule liegt …“ das Hauptformat von Ronblox. „In dieser Stadt“ wird nicht mehr gemacht; die Zahlen unten sind die Ausgangsbasis des Kanals.

Wird von der täglichen Analyse (studio/ABLAUF.md, Abschnitt A) fortgeschrieben. Metricool-Brand 8579241, TikTok @ronblox.de + YouTube (seit 05.12. verbunden).

## Zahlen pro Video
| Datum | Titel | Plattform | Views | Ø Wiedergabe | Ganz/Weiter | Notiz |
|---|---|---|---|---|---|---|
| 28.11. | Simon sagt | TikTok | 859 | – | – | 55 s |
| 29.11. | 5-Sekunden-Regel | TikTok | 803 | – | – | 52 s |
| 30.11. | Haustier (wer weint, wird zum Haustier) | TikTok | 731 | – | – | 57 s |
| 01.12. | Fototag (wer am breitesten lächelt) | TikTok | 698 | – | – | 60 s |
| 02.12. | Akku über dem Kopf | TikTok | 732 | – | – | 54 s |
| 05.12. | Meine Schule liegt … See (82 s) | TikTok | 1.909 | – | – | 133 Likes, 3 Kommentare, 2 Shares nach ~14 h – mehr als das Doppelte jeder „In dieser Stadt“-Folge (Stand 06.12. 06:00) |
| 05.12. | See v3 (leise Musik) | YouTube | noch nicht da | – | – | bis 06:00 keine Sperre bekannt; Kanal 4 Abos |
| 05.12. | See (82 s) | TikTok | 1.948 | – | – | 139 Likes, 3 Kommentare, 2 Shares (Stand 07.12.) – nach 14 h schon 1.909, danach kaum Zuwachs |
| 06.12. | Nebelwald (65 s) | TikTok | 757 | – | – | 61 Likes, 2 Kommentare, 1 Share nach ~15 h – nur „In dieser Stadt“-Niveau |
| 05./06.12. | See v3, Nebelwald v4 | YouTube | noch nicht da | – | – | Metricool zeigt noch keine Ronblox-YouTube-Videos; Kanal 8 Abos (07.12.) |
| 06.12. | Nebelwald | TikTok | 768 | – | – | 63 Likes (Stand 08.12.) |
| 07.12. | Wüste (77 s, 16:00) | TikTok | 657 | – | – | 43 Likes nach ~14 h – schwächste „Meine Schule“-Folge |
| 07.12. | **Tauben-Superkraft v2 (67 s, 21:05)** | TikTok | **3.088** | – | – | **120 Likes nach ~9 h – bestes Video des Kanals**, erstes Video im neuen Story-System (Stand 08.12. 06:00) |
| 05.12. | **See v3** | YouTube | **10.228** | Ø 41 s von 82 s (50 %, Metricool) | – | 39 Likes – erster YouTube-Treffer von Ronblox |
| 06.12. | Nebelwald v4 | YouTube | 1.246 | Ø 21 s von 65 s (32 %) | – | 11 Likes; Kanal 10 Abos (08.12.) |

## Erkenntnisse
- 08.12. (Produktion Video 2, Noten-Geld): 226 Wörter → 67,1 s (Rohaufnahme 88,6 s, etwas langsamer gesprochen als Monster). Neu: Stromausfall-Licht über `blackout`-Uniform (0,22) + `env`/`fill` runter – nur Hemi/Exposure senken reicht nicht, die RoomEnvironment hellt sonst alles auf. Hochformat ist schmal (±15° horizontal bei FOV 50): zwei Figuren in einer Einstellung brauchen ~3,5 m Abstand oder eine Achse fast in Blickrichtung. Requisiten in Händen (Rechner, Karte) wirken in Nahaufnahme klobig → besser auf den Tisch legen und von oben filmen. Ketten-Torus vorn nach unten kippen (π/2 + 0,45), sonst sitzt er wie ein Goldbalken vor dem Mund.
- 08.12. (Produktion Video 1): Monsterschule gebaut – 226 Wörter → 62,5 s nach Schnitt (kürzer als Tauben 67,8 s). Neu: Monster-Figuren über Gesichts-Modifikatoren (`+one` Kyklop, `+wolf`, `+fangs`, `+stitch`) und Fell-/Bandagen-Texturen statt neuer Avatare; Pappe-Hörner müssen groß (1,05 S) und mit kurzer Frisur gebaut sein, sonst verschwinden sie im Stachelhaar. Musik: leise Stellen ([softly]/[quietly]) drücken die Stimme auf −17 bis −18 LUFS → fallen_down/cry dort auf −29/−30,5 LUFS, damit ≥ 12 dB bleiben. Innenräume bei x = 400 brauchen den Boden über dem Rasen (Oberkante +0,04), sonst schimmert die Wiese durch.
- 08.12. (Analyse): **Tauben v2 = 3.088 TikTok-Views in ~9 h** (See nach 14 h: 1.909) – das erste Video nach Nils’ neuem Story-System (Switch-up + Beziehung, Musikwechsel) schlägt sofort alles. Gleichzeitig ist die alte Grusel-Formel durch: **Wüste nur 657**, Nebelwald 768. Damit ist Nils’ Bauchgefühl vom 07.12. („Storys repetitiv“) mit Zahlen bestätigt. YouTube: See v3 hat 10.228 Aufrufe (Ø 50 %), Nebelwald nur 1.246 (Ø 32 %). Konsequenz: nur noch BAUKASTEN-Folgen, Tauben-v2-Machart (Story-Tiefe, Musikwechsel, detailreiche Figuren) ist die Messlatte. Leuchtturm (heute 16:00) ist die letzte Folge im alten Schema – nicht daran messen, ob das neue System trägt.
- 07.12. (Produktion): Leuchtturm gebaut – 276 Wörter → 75,8 s nach Schnitt, Hook nach See-Formel (Ort selbst gefährlich + Regel mit Sinnesreiz im Hook: „Wenn das Licht ausgeht, schaut niemals aufs Meer.“). Neu: Satzanfänge per `snap_sync.py` auf echte Spracheinsätze (vorher 11 Sätze > 0,08 s daneben). Lichtkegel als Kegel-Mesh: Textur-Verlauf muss zur Spitze hell sein, sonst heller Kreis am Ende. 3 Render-Worker auf 2 Kernen bringen nichts (langsamer pro Bild).
- 07.12. (Analyse): **Nebelwald 757 TikTok-Views nach 15 h** (See: 1.909 nach 14 h). Der zweite „Meine Schule“-Teil ist zurück auf altem Kanal-Niveau. Ehrlich: Format ist noch nicht bewiesen, See war (noch) ein Einzeltreffer. Unterschiede: Nebelwald war eine ältere Produktion (v3, vor den See-Lehren gebaut), Hook „Egal was ihr hört: Macht niemals die Tür auf“ ist generischer als „Wenn unter dir etwas klopft … klopf niemals zurück“ (konkretes Geräusch + Handlung + Ort, der selbst gefährlich ist: Eis). Hypothese: Der Ort muss selbst die Gefahr sein und die Regel ein ungewöhnliches, konkretes Verbot. Wüste (heute 16:00) ist der dritte Datenpunkt.
- 06.12. (Analyse): **See 1.909 TikTok-Views und 133 Likes in 14 h** – bestes Video des Kanals bisher, mehr als doppelt so viel wie „In dieser Stadt“ (700–860). Der Formatwechsel zahlt sich auf Anhieb aus. Grusel-Hook („klopf niemals zurück“) + konkreter, unmöglicher Ort funktionieren. YouTube-Sperre für v3 bis 06:00 nicht gemeldet (Metricool zeigt noch keine Video-Daten).
- Stand 05.12.: stabil 700–860 Views pro Video auf TikTok – bester TikTok-Kanal von Nils. Leicht fallend seit Simon sagt.
- Fertig, aber (laut Metricool) noch nicht auf TikTok: Glückszahl, Schach (v3), sowie „Meine Schule liegt …“ Insel/See/Wald. YouTube-Kanal ist neu, dort noch nichts.
- 06.12. (Produktion): Wüste gebaut – 287 Wörter → 79 s nach Schnitt (+2 Halbtöne). Musik-Spur nach einstufigem loudnorm real −24,8 LUFS statt −26 → per Gain korrigiert und mit ebur128 nachgemessen (immer so machen).

## Neues Story-System (Nils, 07.12. abends) – gilt ab der nächsten Folge
Regeln, Bauarten, Rotation und Ideen-Pool: `formate/meine-schule/BAUKASTEN.md` (hat Vorrang vor älteren Skill-Fassungen). Kurz: **Schulkonzept × Plot-Bauart**, nicht mehr Regel → Monster → Verschwinden → Backstory. Nils’ Favoriten: Noten-Geld (Switch-up), Tauben-Superkraft (Underdog ohne Rangliste), Krimi (Ich + Freund verdächtigt), rückwärts erzählt (starker Hook), einziger Mensch an der Monsterschule, anonymer Wunsch (Oma), Drachenrennen. Abgelehnt: Schulführung ohne Story; Grusel nur noch selten und nie in der alten Formel. Knallig, übertrieben, Zielgruppe Kinder. Musik: numbers / fallen_down / cry, siehe `formate/meine-schule/musik/README.md`.

## Bauart-Log (ab jetzt pflegen)
| Folge | Schulkonzept-Typ | Bauart | Stimmung | Backstory | Musik |
|---|---|---|---|---|---|
| Insel, See, Nebelwald, Wüste, Leuchtturm | Ort | Grusel (Regel → Monster/Verschwinden) | gruselig → traurig | ja | fallen_down |
| Tauben / Heldenschule v2 (07.12. abends, Extra-Folge) | Fähigkeiten (Superkraft mit 12) | B1 Switch-up + Beziehung (Freundschaft Ich/Lena, Rivale Ben) | lustig → traurig → warm | nein | numbers → cry → fallen_down → numbers |
| Monsterschule (08.12., Video 1 für 09.12. 10:00) | Bewohner (einziger Mensch an der Monsterschule) | B4 Perspektivwechsel + Beziehung (Außenseiter Tilo deckt mich; Bedrohung Fangmann kippt zum Verbündeten) | spannend → lustig → warm | nein (nur 1 Satz Twist) | numbers → fallen_down → numbers → fallen_down → cry → numbers |
| Noten-Geld / Talerschule (08.12., Video 2 für 09.12. 18:00) | System (für jede Note Geld) | B1 Switch-up + Beziehung (Ex-bester-Freund Emil: Cent → ich bezahle seine Sechs → halbes Pausenbrot) | lustig → traurig → spannend → warm | nein (2 Sätze Rückblende sepia) | numbers → cry → fallen_down → numbers → fallen_down → numbers |

## Folgen-Log (Achsen, gegen Wiederholung – Baukasten liegt in Nils’ Claude-Projekt, hier die Kurzfassung)
| Folge | Ort | A Motor | D Ich | E Lösung | F Traurigkeit |
|---|---|---|---|---|---|
| Wald (Nebelwald) | Nebelwald | Verwandlung/Durchhalten | Zeuge | Erwachsene handelt | Bedrohung war Beschützerin |
| Insel | schwimmende Insel | Durchhalten | Zeuge | Klasse gemeinsam (Glocke) | missverstandene Liebe/Abschied |
| See | zugefrorener See | Verfolgung | Opfer/Retter | Regel absichtlich gebrochen | Erwachsene haben aus Liebe gelogen |
| Wüste (06.12., für 07.12.) | Wüste, die nachts wandert | Entführung+Rettung als Versteckspiel | Verursacher + Retter | das Ich handelt („Ich hab dich gefunden!“) | Abschied/Schuld (Kayas verlorener Freund) |
| Leuchtturm (07.12., für 08.12.) | Leuchtturm mitten im Meer | Durchhalten (bis das Licht wiederkommt) | Zeuge (sieht als Einziger den Jungen) | jemand opfert sich / unsichtbarer Helfer (Lars) | Opfer (Lars rettete vor 70 J. seinen Vater) |
Nächste Folge: A nicht „Durchhalten“, F nicht „Opfer“, D/E wechseln (nicht Zeuge, nicht Opfer/Helfer); Ideen offen: Riesenrad („Wenn es nachts anhält, steig niemals aus“), Wal-Rücken (zu nah an Insel), Ideen aus dem Plan offen: Wal-Rücken (zu nah an Insel), Wasserfall („Antworte nicht, wenn das Rauschen deinen Namen sagt“).

## Nils’ Feedback
- 07.12. ~20:50 (Chat, Tauben v2): **Großes Kompliment**, im Studio freigegeben → Metricool-Post 458337499, heute 21:05 (TikTok + YouTube, erster Kommentar „Hättest du Ben verraten? 👀“). Gelobt: vor allem die **Musikauswahl** (numbers → cry → fallen_down → numbers) und die deutlich bessere, tiefere Story. Story darf **noch mehr Tiefe** haben, passt aber. **Nächster Schritt:** Charakter-Design **noch detaillierter** und **coolere Kleidung** (Streetwear-Details: Sneaker mit Sohle/Farbakzent, Jacken mit Reißverschluss/Kapuze/Print, Caps, Ketten, Muster, Accessoires) – v2-Machart ist die neue Messlatte. Offen: prüfen, ob YouTube den Cry-Abschnitt (Cigarettes After Sex) wegen Musikrechten sperrt.
- 07.12. 18:25 (Chat, Tauben v1): Story okay, aber **zu simpel** → mehr Tiefe: Charaktere mit Beziehung/Dynamik (Freundschaft, Rivalität), **smarterer Switch-up**. **Musik korrigiert:** „Cry“ ist DER Song für wirklich traurige Momente; „Fallen Down“ ist nur etwas melancholischer als Numbers (nicht traurig/gruselig); Numbers danach wieder = gut. **Bauten:** v1 sah schnell gebaut aus (kleines buntes Haus als Schule, einzelne bunte Häuschen auf Freifläche = unrealistisch). Ab jetzt: Schule **groß**, eher **weiß** mit **bunter Schrift**, realistisch; drumherum Rasen, Sportplatz, z. B. oranger Basketballplatz (intensive Farbe, aber nicht comic-haft); Umgebung **dicht und echt** (große Gebäude, Straßen, keine Leerflächen); Sättigung allgemein etwas hoch, hell und kinderfreundlich, aber **nicht übertrieben/cartoonig**. **Charaktere:** viel Zeit und Mühe ins Design (Outfits, Details, Wiedererkennung). → Tauben v2 komplett neu gebaut.
- 07.12. 18:15 (Upload-Lauf): Leuchtturm (Post 458099660, 08.12. 16:00) mit `firstCommentText` für TikTok + YouTube eingeplant, von Metricool ohne Fehler angenommen. Musik laut Produktion 13,0 dB unter Stimme+SFX.
- 07.12. (Chat, Leuchtturm): Qualität/Stil/Umsetzung **zu 100 % abgesegnet** – erstes Video, an dem er nichts ändern würde. Leuchtturm-Machart ist ab jetzt die Messlatte. Aber: **Storys werden repetitiv** – immer derselbe Aufbau (Alltag → Regel → Monster/Verschwinden → traurige Backstory). Schulthema bleibt, aber künftig auch nicht-gruselige Folgen (cool, lustig, Underdog/Switch-up, Status-Systeme wie „für gute Noten gibt’s Geld“, Superkräfte-Schule). Backstory-Idee mag er weiterhin, aber nicht als Pflicht. Strukturideen werden im Chat gesammelt.
- 06.12. 16:40 (Chat): Unter jedes Video als ersten Kommentar „Würdet ihr gerne auf diese Schule gehen? 👀“ (Kommentare rauslocken). Über Metricool `firstCommentText` – YouTube getestet (Nebelwald v4), TikTok noch unklar → ab Wüste (07.12.) prüfen, ob er auf TikTok erscheint.
- 06.12. 18:15 (Upload-Lauf): Wüste (Post 456619745, 07.12. 16:00) mit `firstCommentText` für TikTok + YouTube eingeplant – Metricool hat den Post ohne Fehler angenommen. Ob der Kommentar auf TikTok wirklich erscheint, nach Veröffentlichung prüfen. Musikpegel Wüste v3 am fertigen Video: 13,8 dB unter Stimme+SFX.
- 06.12. 16:30 (Chat): Nebelwald (06.12. 16:00) auf YouTube gesperrt. Gemessen (studio/werkzeuge/musikpegel.py, Musik vs. Stimme+SFX): See v2 2,4 dB (gesperrt), **Nebelwald 3,1 dB** (alte laute Musik, vor der −26-LUFS-Entscheidung gebaut), See v3 9,4 dB, Wüste 13,8 dB. → Nebelwald v4: nur die Musik um 9,9 dB abgesenkt (jetzt 12,6 dB Abstand), Bild unverändert, nur YouTube, Metricool-Post 456510149 um 17:00. Das gesperrte Video nimmt Nils selbst runter. Neue Regel in ABLAUF C2b: Abstand ≥ 12 dB vor jedem Einplanen.
- 06.12. (Chat, Wüste): Stimme mit +2 Halbtönen klingt roboterhaft → wieder normale Adam-Stimme wie See/Nebelwald. Erster Satz „Wüste, die nachts wandert“ versteht man nicht → konkret sagen, was passiert („in der sich der Sand nachts bewegt“). Verstecke müssen echt gebaut sein (Treppe fehlte, Bus innen nicht modelliert). Animation sonst gut.
- 06.12. (Chat, später): Hörproben (+2 sauber, 3 Voice-Design-Stimmen) alle abgelehnt → bei Adam normal bleiben. v2 klang „abgehakt“: Ursache war eine veraltete Pausenliste (alte Aufnahme) beim Schneiden → Stücke mitten aus Wörtern entfernt. v3 neu geschnitten + `check_cut.py` als Pflichtprüfung.
- 05.12. 16:20: See v2 auf YouTube gesperrt (Musik). Nils will die Fallen-Down-Musik behalten, aber leiser (war ihm eh zu laut). See v3 mit Musik bei -26 LUFS (vorher -18.5), Video unverändert, für 05.12. 17:00 TikTok + YouTube eingeplant. Nils (16:58): TikTok-Version v2 passt, dort nichts neu hochladen → v3 nur auf YouTube (TikTok rechtzeitig aus dem Post genommen).
- 05.12.: Neuorientierung auf „Meine Schule“ – der Ansatz hat ihm bisher am besten gefallen. Posting täglich 16:00.
- 05.12.: See (v2) für 05.12. 16:00 und Nebelwald (v3) für 06.12. 16:00 eingeplant (TikTok + YouTube). Insel v2 ist fertig, aber noch nicht eingeplant.

## Skill-Vorschläge (noch nicht gespeichert)
- roblox-schule-video (06.12., als neue SKILL.md an Nils geschickt): Stimme = Adam normal ohne Pitch (Nils: alle Pitch-/Voice-Design-Hörproben schlecht, „bleiben bei dem, was wir bisher gemacht haben“); Pausenliste vor jedem Schnitt frisch erzeugen + `check_cut.py`.
