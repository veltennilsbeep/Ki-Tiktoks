# Notfall-Alarm – Format (Stand 06.12., Folge 1 „Die Arztpraxis“ ist die Vorlage)

**Idee:** Ego-Perspektive, eine durchgehende Einstellung ohne Schnitt. Eine „Unbekannte Nummer“ schickt dir Regeln aufs Handy. Wer die Gefahr ist, bleibt offen – am Ende musst du dich entscheiden: „Wem vertraust du? A oder B“ (für die Kommentare).

## TAGESABLAUF AB 13.12. (Nils, 13.12.) – hat Vorrang vor allem anderen, auch vor dem Text des geplanten Laufs
- **Immer einen Tag Vorlauf.** Jeden Tag liegen im Nils Studio: **2 fertige Videos** aus dem Skript vom Vortag (Slot 10:00 + 18:00 am nächsten Tag) **und 1 Skript (2 Teile) für morgen** zur Freigabe.
- Der Text des geplanten Laufs („Arztpraxis Teil 2 …“, „1 Video“) ist veraltet – es gilt dieser Abschnitt.
- **Jedes fertige Video sofort ins Studio:** MP4 ins Uploads-Repo, Vorschau, Eintrag in `studio/tage/<datum>/notfall-alarm.json` mit `"status": "wartet"` (**nie „fertig“** – das blendet die Seite ein; Kaufhaus T3/Gondel T1 lagen am 13.12. deshalb unsichtbar im Studio) plus `"skript": "skripte/<datei>.md"`. Nils prüft, verbessert oder gibt frei; der 18-Uhr-Lauf plant ein.
- **Sobald Nils ein Skript freigibt (Studio-Knopf oder Chat), sofort mit dem Bauen anfangen** – nicht bis zum nächsten Morgen warten, damit Puffer entsteht.

## TAGESABLAUF AB 11.12. (Nils, 10.12.) – gilt weiter, soweit oben nichts anderes steht
- **Der Schulbus ist mit Teil 2 (10.12., Slot 11.12. 10:00) abgeschlossen** – mit Auflösung (Polizei schrieb die Nachrichten, Kowalski + Fahrer festgenommen) statt A/B-Karte. Nils fand das Szenario zu nah an seinem Beispielvideo kopiert und nicht wirklich gut.
- **Jeden Morgen zwei Dinge:**
  1. **2 Videos produzieren** (Slot 10:00 und 18:00) – aus dem Skript, das Nils **am Vortag freigegeben** hat (z. B. Teil 1 + Teil 2 einer neuen Miniserie). Freigegebene Skripte liegen in `formate/notfall-alarm/skripte/<datum>-<story>.md` mit Zeile `Status: freigegeben` (oder Nils hat im Thread/Chat zugestimmt). Nichts anderes produzieren.
  2. **Eine neue Skriptidee für den nächsten Tag vorlegen** (nächste 2 Teile derselben Miniserie oder eine neue Miniserie): komplettes Skript als `formate/notfall-alarm/skripte/<morgen>-<story>.md` mit `Status: wartet auf Nils`, committen, Nils im Thread kurz zeigen. Nils bestätigt oder ändert im Laufe des Tages.
- **Freigabe im Nils Studio (Nils, 12.12.):** Skripte zur Freigabe stehen als Karte im Dashboard. Nils kann dort lesen, **bearbeiten** und **„Für Produktion freigeben“** klicken. Jeder Produktionslauf prüft zuerst die Dashboard-Datenbank: Collection `skripte`, Dokument `<skript-dateiname ohne .md>` → `entscheidung: "freigegeben"` zählt wie `Status: freigegeben`. Steht dort `text`, ist das Nils’ bearbeitete Fassung: sie ersetzt die Datei in `formate/notfall-alarm/skripte/` (committen) und wird so produziert. Der Klick weckt keinen Lauf auf – ein wartender Lauf schaut beim nächsten Wecken/Lauf nach.
- **Ohne freigegebenes Skript: keine ElevenLabs-Generierung, kein Render** (an dem Tag dann kein Notfall-Alarm-Video – okay). ElevenLabs-Credits sind der Engpass: jede Zeile genau 1× generieren, erst wenn das Skript final ist; vorher Guthaben prüfen.
- Story-Qualität: eigene Szenarien ausdenken, nicht die Beispielvideos nachbauen. Jede Miniserie braucht von Anfang an eine geplante Auflösung (wer schreibt die Nachrichten und warum), die in den letzten 5–10 s des letzten Teils klar erzählt wird.
- Die erste neue Story (Teil 1+2 für den 11.12.) entsteht am 10.12. in einer eigenen Aufgabe „Neue Notfall-Alarm-Story planen“.

## FESTE REGELN FÜR JEDEN TEIL (Nils, 07.12.) – haben Vorrang vor allem darunter
1. **Erst die Situation, dann die Nachricht.** Der Zuschauer muss in den ersten Sekunden sehen, WO er ist (Ort klar erkennbar: Schild, typische Möbel, Leute) und WAS er gerade tun soll (jemand fordert ihn zu etwas auf). **Erst danach** kommt die Nachricht und sagt ihm etwas anderes. So ist sofort klar: Du bist da, du sollst X, die Nachricht sagt Y.
2. **Hook = etwas Aufregendes in den ersten 1–2 s**, am besten ein Satz, der gleichzeitig erklärt (Teil 2 Arztpraxis: Ben „Frau Dr. Hartmann, was ist hier los?!“). Danach fasst eine Figur die Lage in 1–2 Sätzen zusammen („Ein Mann gibt sich als mich aus, ich hab die Polizei gerufen, komm mit“). **Jeder Teil muss ohne die vorigen Teile verständlich sein.**
3. **In jedem Teil passiert etwas – keine Diskussion an einem Ort.** Die Handlung geht weiter, der Ort wechselt (z. B. Treppenhaus → Hinterhof → Polizeiauto → Tankstelle). Mindestens 2 Orte pro Teil.
4. **Ben wird gezwungen, nicht er entscheidet.** Am Anfang eines Folgeteils wählt Ben (meist) nicht selbst: Eine Figur droht ihm / lässt ihm keine Wahl, und dadurch geht die Geschichte weiter. Das Voting aus dem vorigen Teil darf so „überstimmt“ werden.
5. **Voting aus dem vorigen Teil:** einfach die Antwort nehmen, die die Leute wahrscheinlich schreiben (nicht auf Kommentare warten), kurz aufgreifen (Ben will es so machen) – dann zwingt ihn die Situation in eine Richtung.
6. **Welt immer vollständig bauen** (Nils, 07.12.): nirgends darf man sehen, dass die Welt aufhört (leere Grünfläche hinterm Fenster, beim Fahren, am Rand). Rundherum Häuser, Horizont-Ring, Zielorte (Tankstelle …) detailreich und im Bild. Im Kontaktblatt jede Einstellung darauf prüfen.
7. **Ende:** wie immer die Nachricht/Karte „Wem vertraust du? A oder B“ mit einer neuen Entscheidung.
8. **Ende = EIN kurzer Satz (Nils, 11.12., ersetzt die Version vom 10.12.).** Keine 3–4 Sätze mehr (vorlesen „Wem vertraust du? A: … B: …“ + extra Appell war viel zu lang). Ben sagt nur noch: **„Vertraust du <Person X> oder der Nachricht? Schreib es in die Kommentare und folge für den nächsten Teil!“** – eine Stimmzeile (`fin`), Untertitel mit, Karte „WEM VERTRAUST DU?“ A/B bleibt als Bild stehen. Video endet 0,3 s danach (~6 s ab Karte). Letzter Teil einer Geschichte (keine A/B-Wahl): ebenso kurz, z. B. „Hättest du der Nachricht vertraut? Schreib es in die Kommentare und folge für die nächste Geschichte!“
9. **Hook mit Action ab Bild 1, kein Leerlauf (Nils, 10.12.).** Keine langsamen Kameraschwenks, keine Erklär-Sätze zu einer leeren Straße. Die Gefahr ist im ersten Blick nah und schnell (Bus 10–15 m weg und rast heran, nicht 50 m weit mit Schrittgeschwindigkeit). Ein Dreh zur Gefahr dauert ≤ 0,7 s. Es muss optisch immer etwas passieren.
10. **Letzter Teil einer Geschichte: nach der Auflösung sofort Schluss (Nils, 10.12.).** Sobald klar ist, dass die Polizei da ist / die Täter geschnappt sind und Ben sicher ist, ist die Spannung raus – höchstens noch 1 Satz Auflösung, dann der Schluss-Appell, Ende. Keine Nachklapp-Sätze („…und ich kam zu spät zur Schule“).
11. **Requisiten-Logik (Nils, 11.12.):** Was Ben bei sich trägt, bleibt in seiner Hand – es taucht nie plötzlich irgendwo abgestellt auf (Kaufhaus T1: Tüte stand im Lager auf einem Karton, obwohl Ben sie die ganze Zeit trug). Holt Ben etwas heraus: eine Hand hält die Tüte hoch ins Bild, die andere greift hinein und zieht das Ding heraus. Sauber animieren, im Kontaktblatt prüfen.
12. **Keine Spiegel-/Reflexions-Tricks (Nils, 11.12.):** Wichtige Figuren hinter Ben nicht über eine Spiegelung in einer Scheibe zeigen (sah nicht gut aus), sondern direkt: Ben schaut zur Seite, z. B. links durch einen Vorhangspalt.
13. **Kontrollgänge Bewegung + Kollision vor jedem Finale (Nils, 13.12.)** – natürliche Bewegungen ohne „erst langsam, dann plötzlich schnell“, nichts läuft durch Stände/Figuren, Ein- und Aussteigen logisch (Tür auf, Füße auf dem Boden). Ablauf + Werkzeug: PRODUKTION.md „KONTROLLGÄNGE“. Mehrere Durchgänge, bis zwei hintereinander sauber sind.
14. **Untertitel (Nils, 13.12.):** Backrooms-Stil (Anton, Pop), normale Groß-/Kleinschreibung, eine feste Farbe pro Sprecher, keine Schlüsselwort-Farben. Ben gelb, Wirtin rosa, Skilehrer blau. Details PRODUKTION.md.
15. **Finale immer in Höchstqualität** (ss=2, crf 15, siehe PRODUKTION.md „Ablauf Technik“).
16. **Nachricht vorlesen ohne „Regel X“ (Nils, 13.12.):** Die Stimme liest nur den Regeltext (z. B. „Steig NICHT mit Toni in die Gondel. Das ist nicht Toni.“), nie „Regel 1:“ davor. Im Skript die VO-Zeilen `r1`, `r2` … ohne Nummer schreiben; die Karte im Bild zeigt „REGEL 1“ weiter.
17. **Untertitel weiter unten (Nils, 13.12.):** top 1310 px (Wortmitte ~72 % Höhe), siehe `werkzeuge/untertitel_stil.py`.

## Aufbau (Folge 1 als Muster, ~75–85 s)
1. **Hook (0–1 s):** Kamera zeigt den Ort (Bewegung), jemand fordert Ben zu etwas auf (Regel 1 oben), DANN schwenkt sie aufs Handy, Regel 1 ploppt auf und widerspricht, Ben liest sie vor.
2. **Alltagsszene:** Leute um dich reden normal (Empfang, wartende Person …). Eine Person ruft dich / will etwas → Konflikt mit Regel 1. Ben weicht aus (Ausrede).
3. **Entdeckung:** Ben sieht etwas, das nicht passt (z. B. Foto der echten Person ≠ wer da ist). Innerer Monolog erklärt kurz.
4. **Regeln 2–4 eskalieren:** nichts anmerken lassen → eingesperrt → Fluchtweg bei Signal (Telefon klingelt …). Jede Nachricht direkt nach dem letzten Satz.
5. **Flucht:** Rennen, Tür, Atmen. „Geschafft. Und jetzt?“
6. **Twist:** Die „gute“ Person taucht auf und sagt: ICH hab dir geschrieben / komm mit zurück. Regel 5 widerspricht. Ben zweifelt (Monolog).
7. **Ende:** Notification-Karte „WEM VERTRAUST DU?“ A (Person) / B (Nachricht), Ben liest vor, Schluss 0,3 s nach dem letzten Wort.

## Variablen pro Folge (nie zwei Folgen gleich)
Ort (Arztpraxis ✓, danach z. B. Schule, Bahnhof, Kino, Hotel, Schwimmbad, Bus, Supermarkt …), wer die Bedrohung sein könnte, das Signal für die Flucht, der Twist am Ende. Logik muss halten: beide Optionen am Ende müssen glaubwürdig sein.

## Figuren / Stimmen
- Ben (Hauptfigur, Ego) = Daniel – Conversational & Podcast. Gedanken + vorgelesene Nachrichten in derselben Stimme, ohne Filter.
- Gegenspielerin = Lola Young (tiefer, ruhig unheimlich); Mädchen = Lotte; „gute“ Frau = Marlena Lark; älterer Mann = raue, tiefe deutsche Stimme; Basti Boom für energische Figuren.
- 4–5 Stimmen pro Video, nicht perfekt nötig.

## Look
Three.js, dünne schwarze Outlines, matte Materialien, cineastisches Licht, Papier-Schraffur, Ego-Hände mit Handy. Notification-Karten orange/weiß. Untertitel Wort für Wort, Farbe pro Sprecher.

Ton, Tempo und Technik: siehe `PRODUKTION.md`. Lernlog: `LERNLOG.md`.

## Serie in Teilen (Nils, 06.12.)
- Eine Geschichte läuft über mehrere Teile (Teil 1 Arztpraxis am 07.12., Teil 2 am 08.12. …). Teil N+1 setzt **genau am Cliffhanger** von Teil N an (gleicher Ort, gleiche Figuren, gleiche Stimmen, gleiche Sprecherfarben), Hook laut den festen Regeln oben (Ort zeigen, aufregender Satz, Zusammenfassung der Lage, dann Nachricht), danach Ortswechsel.
- Die Antwort aus den Kommentaren ist um 6 Uhr meist noch nicht da → die wahrscheinliche Antwort annehmen, Ben wird in eine Richtung gezwungen, die Handlung zieht an einen neuen Ort, eine Wendung, und endet wieder mit einer neuen „Wem vertraust du? A oder B“-Karte. Unterschrift unten „Teil N“.
- Ein Ort trägt höchstens 3 Teile, dann neue Geschichte an neuem Ort.
- Titel/Hashtags: „Teil N“ im YouTube-Titel und TikTok-Titel.
