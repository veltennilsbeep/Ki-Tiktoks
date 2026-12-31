# 14 Tage bis sie kommt

Glow-up-Serie (Vorbild: Instagram „30days2_fix_kevin“, eigener Charakter): Eine ungepflegte Person hat 14 Tage, bis ihr Online-Date kommt. Die Community stimmt in den Kommentaren ab, was gefixt wird.
Plan, Staffelplan und Skripte: Claude-Doc „Format „14 Tage bis sie kommt“ – Staffel 1: Daniel“.

## Staffel 1: Daniel (`folgen/staffel1-daniel/`)
- `src/daniel.js` – Figur mit Gepflegtheits-Reglern (TAG1 / GEPFLEGT), Posen, Gesichter
- `src/zimmer.js` – Zimmer bei Mama + Straße vor dem Fenster, Regler muell/schimmel/rollladen/kakerlake/bettAlt
- `src/hud.js` – Untertitel, Pfeil-Labels, Chat, Zugticket, Polaroid, Abstimmungskarte, Zug-Einblendung, Regler UNGEPFLEGT ↔ CHAD
- `plan/zustaende.json` – Regler-Stand am Ende jeder Folge
- `look.html` / `figur.html` – Prüfseiten, `video.html` + `src/video_f1.js` – Folge 1
- `f1/` – Timing, Schnitt, Mix, Export von Folge 1 (Pipeline wie „Meine Schule“)

## Regeln (Nils, 09.12.)
- Kein Dauer-HUD. „Lea kommt in X Tagen“ nur kurz, wenn die Tage gesagt werden. Regler UNGEPFLEGT ↔ CHAD am Ende jeder Folge.
- Jede Folge endet mit genau einer Abstimmung mit zwei festen Optionen (Staffelplan).
- Untertitel 1–3 Wörter, klein geschrieben, Schlüsselwort farbig.
- Stimme: ElevenLabs „Richard – Calm Documentary Narrator“ (LDCdGI9VBV7e0FNytPbb), eleven_v4, Tempo 1,08.
- Musik: musik/animal_crossing_6am.mp3 (Animal Crossing 6 AM, mono; Test seit 09.12.), -27 LUFS (≥ 10 dB unter der Stimme), startet direkt mit dem Video.

## Ablauf und Regeln (Nils, 09.12. abends)
- **Kanal:** ron.films (Metricool-Brand 8268711, TikTok @ueberlebens_quiz + YouTube), 10:00 + 18:00 Uhr. Start: Folge 1 + 2 am 10.12.
- **Abstimmungen:** Video hochladen, nach 24 h in den Kommentaren nachsehen, was mehr Stimmen hat. Zu wenig Daten → per Zufall wählen. Die Gewinner-Option kommt im nächsten Video („X hat gewonnen“), die andere Option im Video danach (später am selben Tag).
- **Hook (ab Folge 3):** Direkt am Anfang Daniel im Zimmer, ungepflegt, Fliegen, Stink-Linien. Dazu: „In 14 Tagen kommt Daniels Discord-Freundin – und ihr müsst ihm helfen, gut auszusehen. Sie weiß nicht, wie er wirklich aussieht.“ Damit jeder sofort weiß, worum es geht.
- **Ergebnis-Einstieg:** „Ihr habt kommentiert, dass …“ + eingeblendeter Kommentar (fiktiver Name, Likes), dann die Schäden/Probleme aufzählen.
- **Wortwahl:** „Verbesserung“ statt „Fix“ („Verbesserung Nummer eins: erledigt“).
- **Länge:** ~1 Minute, möglichst schnell gesprochen wie Folge 1 (Tempo 1,08, kurze Pausen) – dafür genug Inhalt einplanen.
- **Füße barfuß:** fünf Zehennägel pro Fuß.

## Abstimmungs-System + Staffelplan (Nils, 09.12. abends – gilt)
- **7 Abstimmungen, 14 Verbesserungs-Folgen + Folge 1 (Vorstellung) = 15 Folgen** (Nils: „stabiler Plan“). Folge n = Tag n, „Lea kommt in (15 − n) Tagen“. Folge 15 = letzte Verbesserung + Lea kommt, keine Abstimmung.
- Nach jeder Abstimmung zuerst die Folge mit der Gewinner-Option, danach die mit der Verlierer-Option. **Beide Folgen eines Paars enden mit derselben neuen Abstimmung.**
- Alle Optionen sind echte, sinnvolle Verbesserungen (keine Varianten derselben Sache wie „Wachs oder Rasierer“). Am Ende sieht Daniel wirklich gut aus.
- **Cartoon-Sketch, nicht realistisch:** Ergebnisse dürfen über Nacht kommen.
- **Intro NEU ab F15 (Nils, 16.12. – gilt auch für Staffel 2):** Nicht jede Folge mit denselben ~10 s anfangen (TikTok-Abfall ab F11, wahrscheinlich auch wegen des immer gleichen Intros). Stattdessen: „Das ist Daniel.“ + der **neue** Daniel mitten in einer komischen/neugierig machenden Handlung aus der aktuellen Phase (übt mit Papp-Lea, sitzt bei Kerzenlicht …) → harter Schnitt: „Und das war Daniel vor X Tagen, als er erfahren hat, dass seine Discord-Freundin Lea kommt.“ (Tag-1-Daniel, Fliegen, Lea-Chat „HAB GEBUCHT!!!“, Zug-Einblendung) → „Und sie weiß nicht, wie er wirklich aussieht.“ (Lea-Chat „du siehst bestimmt noch aus wie auf dem foto oder? 😳“ + Polaroid) → weiter mit der Folge. Jede Folge eine andere Eingangs-Handlung. Umsetzung: `src/video_f15b.js`, `src/video_f16b.js`.
- **Intro bis F14 (alt):** zuerst der Anfangsstand (Daniel Tag 1, Fliegen, Stink-Linien, altes vermülltes Zimmer, Badge „TAG 1“), dann direkt die aktuelle Version. Danach „Ihr habt kommentiert: …“ + Kommentar-Karte (fiktiver Name, Likes) – in der Verlierer-Folge z. B. „Und jetzt das, was knapp verloren hat: …“.

| Abstimmung (am Ende von) | Option A | Option B | Folgen | Regler |
|---|---|---|---|---|
| 1 (F1) | Duschen ✔ | Aufräumen ✔ | F2, F3 | 0 → 12 → 22 |
| 2 (F2 + F3) | Haare (Friseur, Mittelscheitel, Monobraue weg) | Zähne (Zahnarzt, Bleaching, Zahnseide-Schock) | F4, F5 | 28, 34 |
| 3 (F4 + F5) | Haut (Pickel, Hautarzt, Skincare-Routine) | Brille (Optiker, neue Brille/Kontaktlinsen) | F6, F7 | 40, 46 |
| 4 (F6 + F7) | Outfit (Gameshirt weg, Shopping, Hemd, Sneaker) | Bart & Körperhaare (trimmen, Rücken, Bauch) | F8, F9 | 52, 58 |
| 5 (F8 + F9) | Ernährung (keine Energys mehr, Umstellung → über Nacht richtig dünn; Klamotten plötzlich zu groß) | Training (Hanteln; Gag: Laufband vor den PC gestellt, moderiert weiter Discord → muskulös) | F10, F11 | 66, 74 |
| 6 (F10 + F11) | Führerschein (Crashkurs, um Lea abzuholen) | Schlaf (Gaming-Entzug, Augenringe weg) | F12, F13 | 80, 86 |
| 7 (F12 + F13) | Haltung & Selbstbewusstsein (Buckel weg, Reden üben) | Date-Vorbereitung (Parfum, Blumen, Restaurant) | F14, F15 (+ Lea kommt) | 92, 97 |

- Ernährung/Training: Kommt Ernährung zuerst → erst dünn, dann dünn + muskulös. Kommt Training zuerst → erst dick + muskulös, dann lean + muskulös.

## Posting-Takt + Produktion (Nils, 09.12. 22:06 – ab 10.12.)
- Eingeplant: F1 10.12. 10:00, F2 10.12. 18:00, F3 11.12. 10:00 (Metricool 461410505, 461410638, 461495236).
- Danach jeden Tag 2 Folgen, fortlaufend: **F4 11.12. 18:00, F5 12.12. 10:00, F6 12.12. 18:00, …, F15 17.12. 10:00.** Gewinner-Folgen (gerade Nummer) laufen um 18:00, Verlierer-Folgen (ungerade) am nächsten Tag um 10:00.
- **Jeden Morgen produzieren zwei Läufe** (siehe `PRODUKTION.md`): Lauf A macht die Gewinner-Folge für **heute 18:00** (Abstimmung kurz vorher auswerten), Lauf B die Verlierer-Folge desselben Paars für **morgen 10:00**. Beide planen ihr Video selbst über Metricool ein (der 18-Uhr-Upload-Lauf fasst 14 Tage nicht an).

## Neue Staffeln: spezifische Probleme aus der Lebenssituation (Nils, 29.12. – gilt für jede neue Staffel)
- Nicht mehr immer dieselben Standard-Probleme (stinkt, Pickel, fett). Jede Figur bekommt eine **konkrete Lebenssituation**, aus der ihre Probleme folgen – und die Probleme werden **in die Handlung eingebaut** (wie/womit sie gelöst werden, wohin die Figur geht).
- Nur Probleme, die zur Figur passen (Beispiel Nils: Waldmensch hat langen Bart, lange Körperhaare, alte dreckige Kleidung – aber **keine** Pickel).
- Beispiel von Nils: Mann lebt abgeschottet in einer Hütte im Wald, hat keine Hygieneartikel und baut alles selbst aus der Natur (Zahnbürste aus Ästen/Blättern …), lernt die normale Menschenwelt kennen (erstes Mal in der Mall, braucht Geld, verkauft dafür etwas).
- Staffel 3 noch nicht entschieden (Ideen im Chat 29.12.); vor dem Bau Figur + Staffelplan mit Nils abstimmen.
- **Namen (Nils, 29.12.):** Hauptfiguren bekommen immer beliebte Vornamen der Jahrgänge ~2010–2013 (Zielgruppe), damit viele „Ich heiße genauso“ kommentieren – hat bei Daniel/Lena gut geklappt. Schon benutzt: Daniel, Lena, Jonas, Noah (nicht wiederholen).
- **Staffel 3 = der Waldmann** (Nils, 29.12.): lebt abgeschottet in einer Hütte im Wald, Name/Grund für die 14 Tage/Staffelplan werden im Chat festgelegt.

## Staffel 3: Michael, der Waldmann (Nils, 29.12. – Vorgaben)
- Namen (Nils' Wahl, geht der Jahrgangs-Regel vor): **Michael** (Waldmann), **Steffi/Stefanie** (die Frau). Waschbär als Running Gag (wohnt bei ihm in der Hütte), mit eigenem Namen.
- **Welt:** Holzhütte im Wald, **Zaun rundherum**, **Gehege mit ein paar Tieren**, alles, was man zum Leben braucht; draußen eine **provisorische Dusch-Hütte** und eine **Toilette** (Plumpsklo). Rundherum **viele Bäume als Hintergrund** – keine riesige Fläche nötig, aber Hütte + Zaun + Bäume müssen **richtig gut und clean aussehen** (Nils: „lass dir da Zeit“). Welt-Regel gilt: nirgends ein Ende der Welt sichtbar.
- **Ablauf der Staffel:** erst sein Leben im Wald verbessern (selbstgebaute Lösungen aus der Natur), dann Schritt für Schritt in die normale Menschenwelt (erstes Mal Mall, erster Einkauf – z. B. kauft er sich eine echte Toilette/Dusche). **Eine Folge nur fürs Geldverdienen** (etwas bauen/schnitzen oder gejagtes Fleisch verkaufen).
- Abstimmungen wie bisher: immer 2 Optionen, eine Folge = Gewinner, die nächste = Verlierer. Wegen Vorlauf gibt **Nils vor, welche Option zuerst** kommt.

## Staffel 3: Story + Staffelplan (Nils, 29.12. – von Nils so vorgegeben, geht dem ersten Entwurf vor)
- **Grundstory:** Michael lebt **seit 5 Jahren** im Wald. Grund (lustig): Er hatte keine Lust mehr auf seinen Job und ist in den Wald gezogen, um nie wieder arbeiten zu müssen und sich selbst zu versorgen. **Vor 5 Jahren** hat er sich auf einer Dating-Plattform angemeldet – jetzt plötzlich ein **Match mit Steffi**, das **Date ist in 14 Tagen**.
- **Handy-Einstieg:** Das Handy lag 5 Jahre in der Schublade, klingelt plötzlich („neue Nachricht“), Michael weiß nicht mehr, wie man es benutzt.
- **Folge 0** (zählt nicht als Tag): stellt Michael, die Hütte, Günther, die Lage und das Match vor – alles zeigen und erklären.
- **Abstimmungen (Reihenfolge wie im Entwurf, Inhalte nach Nils):**
  1. BART oder ZÄHNE · 2. WASCHEN oder KÖRPERHAARE · 3. GELD oder FRISEUR (Leute schreiben bestimmt „er braucht erst Geld für den Friseur“)
  4. MALL (seit 5 Jahren zum ersten Mal unter Menschen/in einer richtigen Stadt, Gags wie im Entwurf) oder HANDY (schreibt Steffi, schickt ein Selfie, Günther macht Selfies)
  5. BAUMARKT (echte Dusche/Klo, Hütte sieht danach deutlich besser aus) oder RESTAURANT/ESSEN lernen
  6. REDEN oder DUFT – **Duft:** Parfümerie ist ihm viel zu stark/künstlich → sammelt im Wald echte duftende Sachen (recherchieren, was wirklich gut riecht), füllt sie mit einer Flüssigkeit in eine Flasche = sein eigenes Parfum
  7. OUTFIT (erster Anzug + Anstecker: seltener Käfer oder seltenes Blatt) oder GESCHENK – **Geschenk:** Rosen im Laden nicht schön genug → pflückt Blumen an seinem geheimen Platz (eigene Welt: **Blumenwiese, rundherum Bäume**) + schnitzt ihr eine **Holzfigur von Günther**, Günther muss Modell stehen (Gag)
- **Finale:** Das Date (Essen läuft gut, Witze, Günther am Fenster sagt/macht etwas, Steffi mag auch Natur und sammelt selbst etwas – passt gut). Letzte Frage: **CLUB oder STERNE im Wald anschauen?** Erwartet: Sterne → zur Hütte (nach Baumarkt deutlich schöner), Michael kennt alle Sternbilder, beide liegen auf einer Matte, zum Abschied Kuss auf die Wange, Happy End, Michael super glücklich. Schluss-Gag mit Günther (z. B. **Günther tanzt im Club**, weil die beiden nicht hingegangen sind) oder etwas anderes Lustiges.
- **Figuren (Nils 29.12. abends):** Günther = Waschbär im Serien-Stil (freie Gestaltung). Steffi: Aussehen egal, aber **etwas älter**, passend zu Michaels Alter. Michael mit allen Makeln, die in der Staffel gefixt werden: lange Haare überall (Kopf, Bart, Körper), **Stinkwolke**, alte, ranzige, geflickte Kleidung. Hütte passt so („sieht ordentlich aus“), muss aber zu seinem Zustand passen (verwildert, nach Baumarkt-Folge schöner).
- **Ablauf (Nils 29.12. abends):** Bilder der drei Figuren an Nils; **sagt er nichts dazu, Folge 0 einfach fertig bauen** (Skript `staffel3-michael/f0/SKRIPT.md`). Einplanen in Metricool erst nach Nils' Okay.
- **Figuren-Feedback (Nils 29.12. abends):** Steffi „sieht super aus“, Günther und Waldmann-Michael (lange verwuschelte Haare, Bart) passen. **Michael darf nie wie Daniel aussehen** (Gesicht/Frisur). **Büro-Michael (Rückblende vor 5 Jahren):** geleckter Seitenscheitel, Gesicht älter und anders geformt (kein Mittelscheitel); Augenringe dort okay. **Michaels Endlook (Staffelende):** rot kariertes Holzfällerhemd, keine Krawatte, Jeans, verwuschelter Seitenscheitel, **der Bart bleibt** (gefällt Nils), keine Augenringe (er hat keine Schlafprobleme), Gesicht älter als Steffi wirken lassen.

## Staffel 3: Nils' Feedback zu Tag 1 (30.12. abends – gilt ab der nächsten Folge ohne Stimme)
- **Rückblende im Intro** („Und das war Michael vor X Tagen, als nach fünf Jahren sein Handy geklingelt hat“): Bei „Und das war Michael vor X Tagen“ **Michael selbst zeigen** (Waldschrat-Michael Tag 0 in der Hütte), NICHT nur die vibrierende Schublade. Beim Teil „als sein Handy geklingelt hat“: **Schublade halb offen, von oben hineingefilmt**, das Handy darin klingelt/leuchtet, auf dem Display ein **Dating-App-Symbol (flammendes Herz o. ä.)**. Danach wie bisher: Michael reagiert, Handy in der Hand, Match mit Steffi – das passt.
- **Michael muss sich vom Hintergrund abheben** (bei Daniel/Lena im Zimmer klappte das, Michael „verschmilzt“ mit der Natur: braune Haare/Fell vor braunem Holz/Wald). Auch Dreck, Ungepflegtes und die **Stinkwolke müssen klar sichtbar** sein (grün auf grün geht unter). Nils' Idee: Intro-Szenen in der (etwas aufgeräumteren, helleren) Hütte, danach normal draußen. Umsetzung siehe Abschnitt „Abheben“ (wird nach Nils' Okay ergänzt).

## Feste Regeln von Nils (31.12. nachts, nach Tag 2 – gelten ab sofort für jede Folge)
- **Länge: 1:00 bis höchstens 1:08, ideal 1:01–1:02.** Nie unter 60 s, aber auch nicht deutlich drüber (Tag 2 mit 1:26 war „viel zu viel“). Gemessen nach dem kompakten Schnitt (`cut_voice.py`). Faustregel Richard: **~185–195 Wörter ≈ 61–63 s** (Tag 2: 261 Wörter = 86 s; Tag 1: 231 Wörter = 69 s). Liegt der Schnitt über 64 s: **vor dem Szenenbau ganze Sätze/Gags herausnehmen** (Stimme wird an Satzgrenzen geschnitten, keine neue Stimme nötig), bis 61–63 s erreicht sind. Unter 60 s: Satz ergänzen und neu vertonen.
- **Intro-Rückblende** (zusammen mit „Feedback zu Tag 1“ oben): bei „Und das war Michael vor X Tagen“ **Michael selbst** (Tag-0-Waldschrat in der Hütte, nachts), bei „als … sein Handy geklingelt hat“ die **halb offene Schublade von oben**, darin das Handy, vibriert und leuchtet, auf dem Display die **Dating-App „Flammy“ (flammendes Herz)**, Label „DATING-APP 🔥“. Danach Michael mit Handy + Match-Karte Steffi. Vorlage: `staffel3-michael/src/video_f2.js` `SH[3]`/`SH[4]` (`phoneScreen('dating')`).
- **Abstimmung am Ende immer vor dem Karo-Hintergrund, ohne Welt dahinter:** in `voteF` zuerst `HU.root.visible = false` (in `onHide` wieder `true`). Keine Bäume/Büsche zwischen oder hinter den zwei Optionen links/rechts. Auch die **Stinkwolke (grüne Kugeln) an den Abstimmungs-Figuren aus** (`setStink(0)` für beide) – die sieht vor dem Karo aus wie Büsche. Vor dem Render im Kontaktblatt prüfen.
- Gags, die Nils nicht mochte: **Günther mit Schaum vorm Maul / „Tollwut“** (Tag 2, rausgeschnitten) – keine Krankheits-Gags mit Günther.

## Staffel 3: Nils' Feedback 31.12. mittags (Hook, Schnitt, Stadt/Mall – gilt ab der nächsten Folge, die noch nicht gerendert ist)
- **Hook = krasser Kontrast:** Die ersten Sekunden (Gag „Das ist Michael. Er …“) spielen **vor einem sauberen, ordentlichen Hintergrund**, damit Stinkwolke, Fliegen, Haare, Bart und Lumpen richtig rausstechen. Grün auf Grün im Wald geht unter. Dafür in der Hütte eine **aufgeräumte, helle Ecke** einrichten (gekalkte/helle Wand, ordentliches Regal, Teppich, Pflanze, warmes Licht) – nicht übertrieben, aber deutlich sauberer als der Rest. Erst danach raus in den Wald.
- **Absurder Widerspruch als dritter Hook-Baustein:** über dem ekligen Michael **Herzen** (er denkt an Steffi) – „stinkender Mann mit Herzen über dem Kopf, was geht da ab?“ → Zuschauer bleiben dran.
- **Schneller schneiden:** mehr Schnitte, mehr Kamerafahrten, kurze Sequenzen, sauberere Übergänge, besserer Fluss – in kürzerer Zeit passiert mehr. Besonders die ersten Szenen müssen sich abheben.
- **Stadt/Mall (Folgen Geld, Friseur, Mall, Handy …):** Innenstadt wie bei Daniel/Lena bauen (Straße, links und rechts gut gebaute Geschäfte und Häuser – Vorlage dort). Die **Mall extra neu bauen**, Zeit lassen: Glasdecke mit schönem Lichteinfall, cleane moderne Fliesen, Läden, Leute laufen normal herum – Michael läuft in seinen alten Stinkklamotten durch die Gänge und sticht total raus.
