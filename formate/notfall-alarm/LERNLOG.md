# Lernlog Notfall-Alarm

## Folge 1 „Die Arztpraxis“
**v1 (06.12.)** – Nils: Sounds und Musik „richtig stark“ → Ton-Rezept festgeschrieben in `PRODUKTION.md`.
Probleme v1: Stimmen eine Zeile zu früh (atrim nach amix schnitt die Vorlauf-Stille weg → `apad` + `-t`), Untertitel als ganze Zeile, alle gleich weiß, Plakat der echten Ärztin nicht klar als Frau erkennbar, Kassenbon-Ende passte nicht zum Format.

**v2 (06.12.)** – umgesetzt:
- Nils’ Nachrichten-Sound bei jeder Nachricht + Schluss-Karte.
- Ben liest jede Nachricht komplett mit der Monolog-Stimme vor (ersetzt die Gedanken-Zeilen direkt nach der Nachricht).
- Untertitel Wort für Wort mit kleinem Pop, Farbe pro Sprecher (Empfang türkis, Lea rosé, Ärztin lavendel, Ben hellblau).
- Plakat: blonde, schulterlange Haare, Brille, Lippenstift; 3D-Ärztin mit blondem Bob.
- Ende: Notification „Wem vertraust du? A Dr. Hartmann / B Der Nachricht“, von Ben vorgelesen, Video endet 0,3 s nach dem letzten Wort.
- Stimme ohne Filter/Hall (neue Regel „Stimme nie dumpf filtern“).

**v2-Feedback (06.12. abends)** – Nils: Sound gut integriert. Aber: Anfang braucht Bewegung (Kamera erst in die Praxis, dann runter aufs Handy); überall kleine Lücken, in denen nur gewartet wird (z. B. nach dem Zurücksetzen 3 s bis Lea redet) → alles Schlag auf Schlag; bei 1:13 sah man die Ärztin hinter der Trennwand; Ärztin hätte schon fast oben sein sollen; Untertitel nicht ganz bündig; Grafik schärfer/detailreicher.
**v3** – Kamera-Hook, Lücken gestrafft (100 s → 80 s), Ärztin schon auf der Treppe und vorher unsichtbar, Wand ergänzt, Untertitel an Audio-Onsets ausgerichtet, schärferes Downsampling (2×2-Box + Unschärfemaske), JPEG 97, crf 16.

**v4-Feedback (06.12. 23:22)** – Untertitel am Ende zu spät (Ursache: WSTART-Schlüssel '92.0' ≠ JS-Zahl 92 → Wortzeiten griffen bei 45/59/71/92 nicht), Strichleiste an der Wand flackerte (Kantenerkennung an 1-cm-Stufe → jetzt echte schwarze Leiste), Laufen „in Zügen“ (Smoothstep pro Keyframe + harte Tempowechsel → jetzt monotone kubische Kamera-Interpolation + weiche Tempo-Rampen), Wand links im Treppenhaus fehlte (jetzt geschlossen).
**Final** – eingeplant 07.12. 10:00 auf Frutiger Professor (TikTok + YouTube, Metricool 456957288). Teil 2 macht der Morgen-Lauf.

## Folge 1 „Die Arztpraxis“ – Teil 2 (gebaut 07.12., für 08.12. 10:00)
- Setzt genau am Cliffhanger an (Treppenhaus, Hartmann auf der Treppe, Regel 5). Hook: Kamera fährt auf ihre leeren Hände + „Ihre Hände sind leer. Wer hat mir dann das geschickt?“, Regel 6 nach 3,6 s.
- Rückblick-Satz für Neueinsteiger: „Die Nummer hat mich aus der Praxis gerettet. Und die Ärztin sagt, das war sie.“
- Auflösung: Hartmann schreibt über das SMS-Termin-System der Praxis (Beweis: sie tippt, Nachricht kommt von derselben Nummer), hat über die Praxiskamera zugesehen und selbst am Empfang angerufen (= Signal aus Regel 4). Regel 5–7 kommen von jemandem am Praxis-PC (Empfang). Wendung: „Kommissar Brandt“ ruft von unten, Hartmann sagt, sie habe die Polizei noch gar nicht gerufen (widerspricht Teil 1).
- Technik neu: keine Zeit-Stauchung mehr (Zeilen direkt hintereinander, Szene in Videozeit), Untertitel aus ElevenLabs-Wort-Zeitstempeln (stehen in der Statusantwort unter `media[].words`) + Einrasten auf Audio-Einbrüche, Wortzeiten als Arrays statt WSTART-Schlüssel (kein '92.0'-Problem mehr). Neue Stimme Brandt = Marek (VatflTWtrbEh3nBzvwpy).
- Prüfdurchgang 1: 18 s fast gleiche Einstellung (Ärztin redet) → Kamera-Schritt, Blickwechsel und Gesten ergänzt. Kein Flackern (max. Helligkeitssprung 8/255 beim Schwenk), keine Schwarzbilder.
- Länge 74 s (knapp unter Ziel 75–85).
- Für Teil 3 (letzter Teil am Ort): Brandt hat dieselbe graue Hose/dunkle Haare wie der falsche Arzt – auflösen, ob er Zivilpolizist oder der Mann aus Zimmer 3 ist; danach neue Geschichte an neuem Ort.

**Nils' Feedback 07.12. ~17:00 (Chat) → Teil 2 komplett neu (v2):**
- Teil 1 hat ihn gestört: Man sieht am Anfang nicht klar, WO man ist und WAS man tun soll. Erst Situation + Aufforderung zeigen (z. B. Arztpraxis, „Ben, Zimmer 3“), DANN die Nachricht, die etwas anderes sagt.
- Teil 2 v1: spielt die ganze Zeit an einem Ort, unklar wo, nur Diskussion im Gang. Muss ohne Teil 1 verständlich sein.
- Hook = etwas Aufregendes in den ersten Sekunden, das gleichzeitig erklärt (Ben: „Frau Dr. Hartmann, was ist hier los?!“), dann fasst eine Figur die Lage zusammen, dann die Nachricht.
- In jedem Teil muss etwas passieren (Ortswechsel, Handlung), am besten wird Ben gezwungen (Drohung) statt selbst zu entscheiden. Voting einfach annehmen (was die Leute wahrscheinlich schreiben).
- Ende wie gehabt: A/B-Frage.
→ dauerhaft in `FORMAT.md` („FESTE REGELN FÜR JEDEN TEIL“) eingetragen.
**v2 umgesetzt:** Treppenhaus (neue Treppe nach oben mit verschlossener Tür) → Hinterhof mit Streifenwagen + Blaulicht → Fahrt (Schild „← POLIZEI / Tankstelle →“, Auto biegt rechts ab) → Tankstelle. Neue Regeln 6–8, Hartmann droht, Brandt telefoniert „Ich hab den Jungen“. 62 s (kürzer als Ziel 75–85, dafür ohne Leerlauf).

**Nils zu v2 (07.12. 18:55):** Plot „richtig gut“, Treppe nach oben „unnormal geil, clean, Lichteinfall, grüner Handlauf“, Rausgehen mit Polizei passt. ABER: Welt draußen nicht fertig gebaut (z. B. 0:30 Blick rechts aus dem Fenster, beim Fahren hinten/links nur grüne Fläche), Tankstelle zu wenig ausgebaut/gezeigt. → Regel „Welt immer vollständig bauen“ in CLAUDE.md + FORMAT.md. v3: Stadt rundherum (Raster aus Häusern, Horizont-Ring, Straßen laufen weiter), Tankstelle ausgebaut und beim Reinfahren gezeigt.

## Neue Geschichte „Der Schulbus“ – Teil 1 (gebaut 09.12., Lauf 1, Slot 10.12. 10:00)
- Arztpraxis hatte ihre 3 Teile → neue Geschichte (Nils 09.12. 07:15 im Chat bestätigt: „maximal 3 Teile pro Story Line“; der Plan vom 09.12. wollte Teil 4 „Bahnhof“ – gilt nicht).
- Basis: Nils’ Probeszene Schulbus (Look aus `probeszene-schulbus/scene.html`), Engine/Post/Overlays aus Arztpraxis Teil 3 per `tools/assemble.sh` zusammengesetzt (Teile `part_timeline.js` + `part_world.js`).
- Ablauf: Bus bremst an der Haltestelle (Hook mit Bewegung + „Ben! Das ist nicht unser Busfahrer!“) → fremder Fahrer fordert Ben zum Aussteigen auf → Regel 1–3 → Drohung „oder ich hol dich“ → roter Hebel, Hecktür, Sprung raus → Dorfstraße → Bäckerei, echter Fahrer Kowalski (Schnurrbart) will ihn ins Auto holen → Regel 4 → Bus wendet → A Kowalski / B Nachricht. 3 Orte, 75 s.
- Welt: ganze Dorfstraße mit Häuserreihen (2 Reihen hinten), Querstraßen mit Häusern, Hügelring + Kirchturm, Häuserriegel am Straßenende, Haltestelle „Lindenweg“, Bäckerei Krause mit Markise/Schaufenster.
- Prüfdurchgang 1 (Vorschau ss1, 1 Bild/s + Helligkeitssprung-Skript): Mia zu nah → Kamera weiter weg; Fensterblick zeigte Rückwand der Haltestelle → Haltestelle verschoben, Blick auf leere Bank; Kamera-Wischer (180° in 0,2–0,4 s) beim Umdrehen draußen und am Ende → langsamer; Türrahmen der Hecktür flimmerte (gleiche Ebene wie Wand) → nach vorn gesetzt.
- Neue Stimmen: Mia = Lotte, falscher Fahrer = Leonard Berger (Lpl4mdZ3QP3R1V6iShDZ), Kowalski = Bastian (l1MmkbjOiSIpNzsgSH4R). SFX neu aus dem Repo: Notalarm (zug/mixkit_991), Tür (mixkit_1637), Bremse (hydraulic_hiss), Vögel, Kinder im Bus (people_indoor).
- Render: 1 fps bei ss2 in 4 Prozessen (diese Umgebung hat 4 Kerne) → 2251 Bilder ≈ 45 min.

**Nils’ Feedback 10.12. ~15:40 (Chat) → Schulbus Teil 2 v2:**
- Story und Animation ab der Bäckerei „sehr schön“ → unverändert gelassen (nur zeitlich nach vorn gerückt).
- Hook war langweilig: leere Straße, Bus 50 m weit weg mit 1 km/h, langsamer Kameradreh, Erklär-Satz. → Neu: Ben steht vor Kowalskis Auto, Kowalski „Ben, steig in mein Auto! Der Bus fährt direkt auf dich zu!“, Dreh in 0,7 s, der Bus ist 14 m weg, rast mit ~10 m/s heran, schert knapp an Ben vorbei und bremst neben ihm (Hupe, Whoosh, Bremse). Zusammenfassung t01 gestrichen. Bäckerei jetzt bei 13,3 s statt 17,1 s.
- Ende: nach der Festnahme sofort Schluss („Mia hatten sie gezwungen“ und „zu spät zur Schule“ raus), dann Appell „Hättest du den Nachrichten vertraut? Kommentier und folg für die nächste Geschichte!“ + Chip „DER SCHULBUS · ENDE / Kommentieren · Folgen“.
- **Neue Dauerregel:** jedes neue Video endet mit Kommentar- + Folgen-Appell (FORMAT.md Regel 8–10).
- Technik: Bus hatte kein Frontglas und offene Frontecken (war nur für Innen-/Fernansicht gebaut) → Windschutzscheibe, Eckwände, Zielanzeige „7 SCHULE“ ergänzt. Fahrer sitzt im Weltkoordinatensystem → bei fahrendem/lenkendem Bus über Bus-Position + Drehung mitführen. Kamera-Yaw nach dem neuen Hook um 2π verschoben (gleiches Bild, Drehung läuft stetig weiter). Nur 2 neue Stimmzeilen (85 Credits), t05 aus der alten Datei geschnitten.

**Nils’ Feedback 10.12. ~20:15 → v3:** Hook-Satz braucht Kontext → „Der Busfahrer, der dich entführen wollte, fährt direkt auf dich zu!“ (statt nur „Der Bus …“). Bus nicht so nah vorbeirasen lassen: weiter weg, er rollt noch, wenn Ben sich zu Kowalski zurückdreht. **Rendern immer in bestmöglicher Qualität:** 1080×1920, ss=2, 2-Pass x264 `-preset slow -b:v 9000k -maxrate 14000k` (≈ 88 MB bei 77 s, unter 95 MB). Metricool-Post 11.12. 10:00 nach 18 Uhr per `updateScheduledPost` umgestellt (neue ID 462994737).

**Nils' Feedback 13.12. ~00:50 (Chat) → Kaufhaus T3 + Gondel T1 (Produktion im Chat):**
- „Qualität allgemein verbessern“: Bewegungen clean + natürlich (T2: Weihnachtsmann auf der Treppe und Frau Roth direkt vor der Kamera sahen buggy aus), Design clean, mehr Details, mehrere Kontrolldurchgänge, kreativ.
- **Stimme:** wieder wie Bus/Arztpraxis. Messung: Ben (gleiche Voice-ID, gleiches Modell) lag im Kaufhaus T1 bei ~110–135 Hz Grundton (flach, „Podcast“), in Arztpraxis T2/Schulbus bei ~180–260 Hz – Arztpraxis T2 war mit englischen Regie-Tags generiert (`[panicked, out of breath] …`). Neue Zeilen mit Tags: 175–256 Hz, Tonhöhen-Streuung 4–6 Halbtöne → **Ben immer mit Regie-Tags generieren** (PRODUKTION.md).
- **Animation 2 (`anim.js`, `walker2`)** statt `walkerY`: Schrittphase aus der gelaufenen Strecke (Füße rutschen nicht), Knie beugt sich in der Schwungphase, Arme gegengleich, Rennen mit Vorlage, Blickrichtung aus geglätteter Geschwindigkeit und geglättetem Blickziel (kein Umschnappen), Atmen/Gewichtsverlagerung im Stand, Kopf dreht sich in Halsgrenzen zur Kamera, Handgesten beim Sprechen. Option `still` für Figuren, die mitfahren (Gondel).
- **Abstand:** Figuren ≥ 1,5–2 m vor der Kamera (Roth stand in T2 zu nah, füllte das Bild). Hand-/Arm-Requisiten im Kameraraum klein halten (der rote „Ärmel“ von Santa im Hook war ein riesiger Zylinder vor der Kamera → gekürzt).
- Kaufhaus T3: Taschenlampen-Blendung als Overlay an der projizierten Lampenposition, Rückblende (Sepia + Vignette + „3 STUNDEN VORHER“) per CSS am Canvas, Polizei-Set-Ausweis fliegt in den Schnee vor Ben (lesbar). Fehler beim Bauen: Tram aus T2 stand ohne T2-Timeline mitten im EG (unsichtbar schalten!), Nachbarhäuser von T2 standen in der Seitengasse (Patch gehört in `k2_world`, nicht `k3_world`).
- Gondel T1: komplett neue Welt (Bergstation mit Umlauf-Gondeln, Seilscheibe, Webcam, Dämmerungs-Himmel, Bergring, Tal-Lichter; Skihütte mit Kamin, Bar, Stühle auf Tischen; Skiraum mit Ski-Regalen, Notausgang). Gondeln mit echter Türöffnung (sonst steht der Mann hinter einer Wand), Kabinen kriechen in der Station (0,08 m/s), draußen ×30.
- Render: dieses Engine rendert intern schon 2× (2160×3840) mit eigenem Outline/AO-Pass und rechnet im Shader runter – das ist mehr als die 1,5× aus CLAUDE.md. Export jetzt nach der neuen Regel (crf 15, `-tune animation`, bt709, AAC 320k).

**Nils’ Feedback 11.12. ~11:00 (Chat) → Kaufhaus Teil 1 + 2 v2:**
- **Stimme Ben zu monoton** (vorher energischer, mehr Ausdruck). Für diese zwei Videos bleibt sie (Credits sparen), ab dem nächsten Video wieder mit mehr Energie → Regie-Tags, siehe PRODUKTION.md „Stimmen“. Gleiche Voice-ID + Modell wie vorher; Tonhöhen-Spanne gemessen nicht kleiner – also Take/Text.
- **Teil 1:** Tüte stand im Lager plötzlich auf einem Karton, obwohl Ben sie trägt → jetzt hält Ben die Tüte mit der linken Hand hoch ins Bild, die rechte greift hinein (Seidenpapier zur Seite), zieht das Etui heraus, hält es auf der Handfläche, Nahaufnahme mit Preisschild, beim Umdrehen zu Roth sinken beide Hände. Technik: Tüte + Etui als Kinder der Kamera (Kameraraum), Hand-Pfad mit Keyframes, Etui sitzt auf der Handfläche; Kamera dabei ohne Zoom (fov ~56–58), sonst wirken Hand-Objekte riesig.
- **Teil 2:** Spiegelung im Schaufenster sah nicht gut aus → Ben schaut nach links durch den Vorhangspalt und sieht Weihnachtsmann + Roth direkt (beide in den Sichtkegel des Spalts gestellt, Roth x 5,6 / Santa x 6,5, Blick-Yaw 2π+2,33). Spiegel-Fokus aus.
- **Ende viel zu lang** (4 Sätze) → nur noch „Vertraust du X oder der Nachricht? Schreib es in die Kommentare und folge für den nächsten Teil!“ (1 Zeile, 52–56 Credits). Teil 1 jetzt 71 s, Teil 2 76 s. Dauerregel in FORMAT.md 8, 11, 12.

## Zahlen (Kanal Frutiger Professor, Brand 8578997)
| Datum | Titel | Plattform | Views | Ø Wiedergabe | Ganz/Weiter | Notiz |
|---|---|---|---|---|---|---|
| 30.11.–04.12. | 5 alte Frutiger-Aero-Videos (Vergleichsbasis) | TikTok | 206–277 | – | – | 5–18 Likes |
| 30.11.–04.12. | dieselben | YouTube | 233–1.425 | Ø 11–32 s (Metricool) | – | DDR-Glas 1.425, Plastikhaus 1.188; Kanal 7 Abos |
| 07.12. | Arztpraxis Teil 1 (80 s) | TikTok + YouTube | geht 10:00 raus | – | – | erstes Video im neuen Format |
| 07.12. | **Arztpraxis Teil 1 (80 s)** | TikTok | **1.161** | – | – | **98 Likes, 5 Kommentare, 3 Shares** nach ~20 h – 4× jedes Aero-Video (Stand 08.12. 06:00) |
| 07.12. | Arztpraxis Teil 1 | YouTube | noch nicht da | – | – | Metricool hängt ~48 h hinterher; Kanal 7 Abos |
| 07.12. | Arztpraxis Teil 1 | TikTok | 1.391 | – | – | 108 Likes, 5 Kommentare (Stand 09.12.) |
| 08.12. | **Arztpraxis Teil 2 v3 (62 s, 10:00)** | TikTok | **3.597** | – | – | **197 Likes, 37 Kommentare, 8 Shares** nach ~20 h – bestes Video des Kanals, 2,6× Teil 1 |
| 07./08.12. | Teil 1, Teil 2 | YouTube | noch nicht da | – | – | Metricool zeigt YouTube-Videos nur bis 04.12.; Kanal 7 Abos |
| 09.12. | **Arztpraxis Teil 3 „Tankstelle“ (70 s, 10:00)** | TikTok | **979** | – | – | 52 Likes, 3 Kommentare, 1 Share nach ~20 h – nur ein Viertel von Teil 2 |
| 08.12. | Arztpraxis Teil 2 | TikTok | 3.691 | – | – | 203 Likes, 38 Kommentare, 8 Shares (Stand 10.12.) |
| 07.12. | Arztpraxis Teil 1 | TikTok | 1.438 | – | – | 109 Likes (Stand 10.12.) |
| 10.12. | **Schulbus Teil 1 (75 s, 10:00)** | TikTok | **3.787** | – | – | 86 Likes, 7 Kommentare, 1 Share nach ~20 h – gleiche Reichweite wie Arztpraxis Teil 2, aber viel weniger Kommentare |
| 09.12. | Arztpraxis Teil 3 | TikTok | 1.024 | – | – | 52 Likes, 3 Kommentare (Stand 11.12.) |
| 08.12. | Arztpraxis Teil 2 | TikTok | 3.767 | – | – | 205 Likes, 38 Kommentare |
| 07.12. | Arztpraxis Teil 1 | TikTok | 1.499 | – | – | 111 Likes |
| 07.–10.12. | alle Notfall-Teile | YouTube | noch nicht da | – | – | Metricool zeigt Teil 1 mit 0; **Kanal-Abos laut Metricool 7 → 391 am 11.12.** – entweder ein Short zieht auf YouTube oder Metricool-Datenfehler, prüfen |
| 11.12. | Schulbus Teil 2 – Ende (76 s, 10:00) | TikTok | 1.628 | – | – | 67 Likes, 2 Kommentare, 1 Share nach ~20 h – Abschluss-Teil wie Arztpraxis T3 deutlich unter dem Start |
| 10.12. | Schulbus Teil 1 | TikTok | 3.875 | – | – | 87 Likes, 7 Kommentare (Stand 12.12.) |
| 08.12. | Arztpraxis Teil 2 | TikTok | 3.817 | – | – | 208 Likes, 39 Kommentare |
| 07.–09.12. | Arztpraxis T1–T3 | YouTube | 1 / 1 / 2 | – | – | Metricool-Videowerte offensichtlich kaputt (Abos steigen trotzdem) |
| 12.12. | (Kanal gesamt) | YouTube | – | – | – | **Abos 391 → 903 (+512)** – irgendein Short zieht auf YouTube; welcher, sieht man nur in YouTube Studio |

## Erkenntnisse
- 12.12. (Analyse): **Schluss-Teile fallen ab:** Schulbus T2 1.628 / 2 Kommentare (Start-Teil 3.875), Arztpraxis T3 lag genauso bei ~1k. Story-Starts holen 3,8k, Enden die Hälfte → Miniserien kurz halten (2–3 Teile), Neustarts bringen die Reichweite. **YouTube:** Abos laut Metricool 7 → 391 → **903** in zwei Tagen – auf YouTube läuft eindeutig etwas, aber Metricool zeigt pro Video 1–2 Views (Daten kaputt). Nils sollte in YouTube Studio schauen, welcher Short das ist. Heute Kaufhaus T1 10:00 + T2 18:00. Skript für morgen (Kaufhaus T3 + Gondel T1) wartet auf Nils' Freigabe – ohne Freigabe keine Produktion.
- 11.12. (Analyse): **Schulbus Teil 1 = 3.787 TikTok-Views nach ~20 h** – ein neuer Story-Start mit ordentlicher Reichweite (2,5× Arztpraxis Teil 1). Aber nur 7 Kommentare (Teil 2 Arztpraxis: 38) und 86 Likes (2,3 %) – die A/B-Frage hat weniger gezogen. YouTube: Metricool meldet plötzlich **391 Abos (gestern 7)**, Videodaten fehlen noch – wenn das stimmt, läuft ein Notfall-Short auf YouTube. Heute 10:00 Schulbus Teil 2 (Auflösung). **Problem bleibt:** Produktionslauf „Studio 2e“ hat keine Connectoren und lief am 10.12. wieder in 0 s durch – die von Nils freigegebenen **Kaufhaus Teil 1 + 2** werden heute ohne funktionierenden Lauf nicht automatisch gebaut.

- 10.12. (Analyse): **Teil 3 fiel ab: 979 Views / 3 Kommentare** gegen Teil 2 mit 3.597 / 37 im gleichen Zeitfenster. Vermutung: Teil 3 setzte zu viel Wissen voraus (Brandt = falscher Arzt, viele Figuren) – Neueinsteiger steigen aus; oder Teil 2 war ein Algorithmus-Glückstreffer. Format bleibt 3× über altem Aero-Niveau. Lehre: Jeder Teil muss ohne Vorwissen tragen, höchstens 3 Namen, A/B wirklich knapp. Heute startet Schulbus Teil 1 (neue Geschichte, gutes Timing). Produktionslauf „Studio 2e“ hat weiterhin **keine Connectoren** und lief am 09.12. in 0 s durch – bitte prüfen.

- 09.12. (Analyse): **Teil 2 = 3.597 TikTok-Views, 37 Kommentare in ~20 h** – die Serie wächst statt zu bröckeln (Teil 1: 1.391). Die A/B-Frage + „ohne Teil 1 verständlich“ (Nils’ Regeln vom 07.12.) funktionieren: 37 Kommentare sind 7× Teil 1. Teil 3 geht heute 10:00 raus. **Problem:** Für Notfall-Alarm gibt es keinen zweiten Produktionslauf (18:00-Slot heute leer), und der Produktionslauf „Studio 2e“ lief am 08.12. in 0 Sekunden durch und hat keine Connectoren (ElevenLabs/Metricool) eingetragen – Teil 3 kam offenbar trotzdem zustande, aber Nils sollte den Lauf prüfen. Inhaltlich: Kurs halten, Serie weiterziehen, nicht zu früh abschließen.
- 08.12. (Analyse): **Teil 1 = 1.161 TikTok-Views, 98 Likes, 5 Kommentare** – Messlatte (> 280) um das Vierfache geschlagen, bestes Video des Kanals auf TikTok und das erste mit echten Kommentaren. Die A/B-Frage am Ende zieht. Teil 2 v3 war von Nils um 20:49 im Studio freigegeben, aber nicht eingeplant (der Upload-Lauf um 18:15 hatte nur v1) → im Analyse-Lauf **für heute 08.12. 10:00 eingeplant** (Metricool 458837006, TikTok + YouTube). Lehre: Wenn ein Chat ein Video nach 18 Uhr fertig macht und Nils freigibt, muss der Chat es selbst einplanen.
- 07.12. (Analyse): Noch keine Daten zum neuen Format. Messlatte: TikTok > 280, YouTube > 1.400 wäre besser als alles Aero. Teil 2 wird heute gebaut, bevor Teil-1-Zahlen da sind → Teil 2 muss auch ohne Teil 1 verständlich sein (Backrooms-Lehre: Teil 2 ohne Kontext floppt).

- 07.12. 18:15 (Upload-Lauf): Teil 2 **nicht** eingeplant – im Uploads-Repo lag nur v1 (von Nils abgelehnt), v2 noch ohne fertige MP4/JSON. Wird eingeplant, sobald v2 fertig ist (Slot 08.12. 10:00).

- 08.12. (Produktion Lauf 1): **Teil 3 „Die Tankstelle“** gebaut (70 s, Slot 09.12. 10:00). Voting B angenommen, 4 Orte (Streifenwagen → Laden innen → Waschanlage → Fahrt zur Ampel), neue Figur Kassiererin (Stimme Hannah), Auflösung Brandt = falscher Arzt (Hose/Schuhe), Wendung „Frau Doktor“. Lehre Technik: `gruppe.add(x).rotation…` dreht die ganze Gruppe (add gibt die Gruppe zurück) – so lag die Ampel unsichtbar im Boden. Erst Teile bauen, dann adden. Rendern 2107 Bilder ss2 in 4 Prozessen ≈ 70 min; crf 17 → 108 MB, crf 19 → 77 MB.

- 10.12. (Produktion Lauf 1): **Schulbus Teil 2 – Schluss der Geschichte** (80 s, Slot 11.12. 10:00). 4 Orte am Stück (Dorfstraße → hohle Bäckerei mit Laden → Backstube → Hinterhof/Gärten), Wendung Kowalski + Fahrer gehören zusammen, Regel 7 gegen Mia. **Nils (10.12.):** Szenario war zu nah an seinem Beispiel kopiert und nicht wirklich gut → Geschichte endet hier mit Auflösung statt A/B-Karte: Nachricht „POLIZEI“, Martinshorn, zwei Beamte rennen durchs Gartentor, Fahrer hebt die Hände, Gedanke „Die Nachrichten kamen die ganze Zeit von der Polizei …“, Schild „DER SCHULBUS · ENDE“. Ab morgen neue Geschichte, **erst Skript an Nils zur Freigabe** (FORMAT.md). Lehren: (1) ElevenLabs-Guthaben war nach 6 von 18 Zeilen leer – vor dem Generieren Zeichen zählen und Guthaben prüfen (`account_get_usage`), Nils lädt auf. Erst final generieren, wenn das Skript steht (2 Schluss-Zeilen kosteten 134 Credits). (2) Martinshorn gibt es nicht in der SFX-Bibliothek → mit numpy synthetisiert (440/587 Hz im 0,65-s-Wechsel, Obertöne, Tiefpass, Echo): `audio/sfx/sfx_sirene.mp3`, wiederverwendbar. (3) Kamera-Keys außer Reihenfolge erzeugen Sprünge → Auto-Schieber mit console.warn in `part_world.js`. (4) Polizisten nie dicht an der Kamera vorbeilaufen lassen (Kopf füllte das Bild) – Wege ≥ 1,3 m von Ben planen. Musikabstand 12,2 dB (Stimme −16,6 LUFS, Musik −28,8 LUFS).

- 11.12. (Produktion Lauf 1): **Kaufhaus Teil 1 + 2** nach Nils' freigegebenem Skript gebaut (75 s Slot 11.12. 10:00 → eingeplant vom 18:00-Lauf; 81 s Slot 18:00). Neue komplette Kaufhaus-Welt (EG mit Parfüm, Rolltreppen, Lager, Personalflur, Lastenaufzug, Schaufenster „Winterzauber“, verschneite Straße mit Tram, Glühweinstand, Passanten). Lehren: (1) **Türen in Außenwänden** brauchen eine echte Öffnung in der Wand (Wand segmentieren) – sonst fährt die Kamera durch grüne/graue Fläche; Flacker-Skript (Bild-Differenz pro Frame) findet so etwas sofort. (2) Kamerawege um **Regal-Enden** mit ≥ 0,6 m Abstand planen. (3) Nach Fixes nur den betroffenen **Frame-Bereich neu rendern** (`seq2.mjs x f0 f1 dir`) statt alles – spart ~1 h. (4) **Spiegelung im Schaufenster**: three/addons `Reflector` mit eigenem Shader (opacity/focus), Figuren dahinter von hinten beleuchten (PointLight hinter dem Vorhang), Bens Spiegel-Körper auf Layer 3, den nur die Reflexionskamera sieht. (5) **Teleport zwischen zwei gleichen Aufzugkabinen** (Lager → EG) mit festem DELTA-Versatz: zwei Kamera-Key-Sets, Schnitt unsichtbar bei geschlossener Tür. (6) Statische Einstellungen > 3 s im Kontaktblatt suchen – 14 s Lager-Totale bekam einen Blick nach unten auf die Tüte. Musikabstand Teil 2: 12,5 dB (Stimme −16,3, Musik −28,8 LUFS).
  Nachtrag Prüfrunde 2 Teil 2: (7) `R` ist in diesen Welten **π**, nicht π/2 – `rotation.y=R` dreht eine Fläche um 180°; die Aufzug-Anzeige stand deshalb quer in der Wand. (8) Beim Teleport zwischen zwei Kabinen muss auch das **Licht** gleich sein (Taschenlampe, Lager-Lampe, Außenlichter leuchten durch Wände) – sonst Lichtsprung; Lichter während der geschlossenen Fahrt ausblenden und erst beim Türöffnen hochfahren. (9) Das **erste Bild jedes `seq2.mjs`-Prozesses** ist oft falsch (Zustand vom Laden) – beim Nachrendern immer ein Bild früher starten und das erste wegwerfen.
