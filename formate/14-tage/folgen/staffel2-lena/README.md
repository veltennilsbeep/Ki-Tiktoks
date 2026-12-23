# 14 Tage bis zum Abiball – Staffel 2: Lena

Gleiches Format wie Staffel 1 (Daniel), neue Figur (Nils, 19.12.): **Lena (18)**, gerade Abi bestanden, lebt im Hoodie mit Kapuze.
Ihr Kater **Brösel** springt nachts aufs Handy und schickt die Abiball-Einladung an ihren Schwarm **Jonas** ab – er sagt Ja.
Der Ball ist in 14 Tagen, und Jonas hat Lena noch nie ohne Kapuze gesehen. Die Community stimmt ab, was verbessert wird.

## Hook
- **Folge 1** (so von Nils abgenommen, mit „Und“): „Das ist Lena. Und Lena hat gerade aus Versehen ihren Schwarm Jonas zum Abiball eingeladen. Und er hat Ja gesagt. Der Ball ist in vierzehn Tagen. Und Jonas hat Lena noch nie ohne Kapuze gesehen.“
- **Ab Folge 2** (Schema wie Daniel F15b/F16b, Nils 19.12.): „Das ist Lena.“ + die *aktuelle* Lena mitten in einer komischen Handlung aus der aktuellen Phase (tanzt mit Papp-Jonas, schminkt sich und das Make-up sitzt noch schief …) → harter Schnitt: „Und das war Lena vor X Tagen, als sie ihren Schwarm Jonas aus Versehen zum Abiball eingeladen hat.“ (Tag-1-Lena, 03:12, Brösel aufs Handy, „klar 😊“) → „Das Problem: Er hat sie noch nie ohne Kapuze gesehen – und sie hat 14 Tage.“ → weiter mit der Folge. Jede Folge eine andere Eingangs-Handlung.

## Figuren
- Lena: `src/lena.js` (`LENA_TAG1`, `addLena(d, {hood})`, `d.userData.setHood(bool)`), Basis `src/daniel.js` (neu: `oberteil: 'hoodie'`, `haarFarbe`).
- Brösel: `makeCat()` (Posen stand/walk/sit/lie). Jonas: bisher nur Chat („jonas 🏀“).
- Zimmer: `buildZimmer(E, { lena: true })` – Altrosa-Tapete, Wäscheberg statt Flaschen, Tassen, Chipstüten, Poster „Midnight Cats“/„Level 99“, Türschild „außer Brösel“.

## Staffelplan (Nils, 19.12.: Optionen gefallen ihm)
| Abstimmung (am Ende von) | Option A | Option B |
|---|---|---|
| 1 (F1) | Haare (waschen, Friseur, Spliss) | Zimmer (Chips-Höhle, Pizza aus dem März) |
| 2 | Haut (Pickel, Skincare) | Zähne (Bleaching, Zahnseide-Schock) |
| 3 | Brille (Kontaktlinsen-Fail) | Augenbrauen (Monobraue weg) |
| 4 | Das Kleid (Shopping, Brösel liegt drauf) | High Heels (laufen lernen) |
| 5 | Tanzen (Walzer mit Papp-Jonas) | Schlaf (Gaming-Entzug, Augenringe) |
| 6 | Make-up (erst Clown-Fail, dann richtig) | Nägel |
| 7 | Haltung & Selbstbewusstsein (Kapuze ab!) | Ball-Vorbereitung (Frisur, Parfum, Anstecker) |
- Kein Abnehmen/Training bei Lena. Finale: der Ball (Aula, Jonas sprachlos), letzte Frage „Soll Lena Jonas sagen, dass die Einladung ein Versehen war?“ – Auflösung: Jonas wusste es („Du hast um 3:13 ‚NEIN WARTE‘ hinterhergeschickt“).
- Regler: HOODIE-GOBLIN ↔ BALLKÖNIGIN (`HUD.chadMeter(…, { links, rechts, emos })`).

## Produktion
- Stimme Richard (LDCdGI9VBV7e0FNytPbb, eleven_v4), Wortzeiten direkt aus der ElevenLabs-Antwort → `f<n>/plan/scribe_el.json` → `scripts/el2words.py`.
- Pipeline wie Staffel 1 (`f1/`: cut_voice, snap_sync, check_sync, mix, export.sh). Musik animal_crossing_6am −27 LUFS.

## Feste Vorgaben von Nils (19.12. abends) – gelten für die ganze Staffel
- **Lena richtig eklig** (Tag 1): Pickel voll, fettige Haut/Haare, Schuppen (Haare + Schultern), Chip in den Haaren, Ketchup im Mundwinkel, Krümel auf dem Hoodie und am Kinn, Schweißflecken, Ketchup/Soße/Mayo-Flecken, gelbe Zähne mit Lücke, Monobraue, 5 Fliegen, Stinklinien. Kein Bartflaum (sah wie Männerbart aus).
- **Hoodie „richtig“** (`daniel.js`, `oberteil: 'hoodie'`): weiter Schnitt (Abstand 0,026, unten ausgestellt), Rippbündchen unten, Kängurutasche als Fläche auf der Körperform (`torsoSurface`) mit schrägen Eingriffen und Nähten, Kragenwulst, Ösen + Kordeln aus dem Kragen (folgen der Brust), lange weite Ärmel mit Rippbündchen; Kapuze oben = Schale mit vorne offener Lücke + Mittelnaht, Kapuze unten = Kuppel auf dem Rücken mit Rand + Naht. Nie wieder als einfacher Torso-Überzug bauen.
- **Zimmer:** keine Wandborte über dem Fenster (bei Lena gar keine Borte; in `zimmer.js` auch für Daniel geteilt). Lenas Zimmer statt dessen mit Lichterkette, Fotowand überm Bett, rosa Flauschteppich, weißer Schreibtisch, rosa-weißer Stuhl, Spiegel mit Hoodie drüber.
- **Immer mit den besten Einstellungen rendern** (CLAUDE.md 1–6b): 2× Supersampling (2160×3840 → 1080×1920 Lanczos), 4× MSAA + SMAA, Schatten 4096, PNG-Einzelbilder, Export veryslow crf 12. Vorschau nur zum Anschauen, nie als Abgabe. Hier nur **ein** Worker (zwei = Speicher voll, getestet 19.12.), ≈ 15 s/Bild.

## Abstimmung ab Folge 2 (Nils 19.12. abends, wie bei „Tims Haus“)
- Abstimmung mit erklärenden Fragen: „Soll Lena …? Oder …? Kommentiert ein Wort.“ Während der Frage zu A leuchtet A auf und B ist abgedunkelt/ausgegraut (leiser Klick), bei der Frage zu B umgekehrt; bei „Kommentiert ein Wort“ beide hell.
- Folge 1 bleibt so, wie sie hochgeladen ist (19.12. 20:00, Metricool 476188083).

## Feste Vorgaben von Nils (20.12. abends) – gelten ab Folge 3
- **Intro zeigt das Problem VORHER**, nicht das Ergebnis: „Das ist Lena. Sie …“ + Lena im Zustand vor der Verbesserung dieser Folge, wie etwas daran scheitert (Haare: Kamm bleibt stecken; Zimmer: sucht ihr Handy mit der Handy-Taschenlampe im Wäscheberg; Pickel: Pflaster gehen aus; Brille: winkt einem Kissen statt Brösel; Monobraue: „sie hat leider nur eine“; Kleid: Hoodie mit Gürtel; Heels: zwei Meter in drei Minuten). Danach „Und das war Lena vor X Tagen …“.
- **Jede Folge über 1 Minute** (nach dem kompakten Schnitt, `cut_voice.py`). Erst Stimme erzeugen und schneiden, Länge messen; unter 60 s → Satz ergänzen, neu erzeugen, wieder messen; erst dann Szenen bauen und rendern.

## Feste Vorgaben von Nils (21.12. abends) – Haare
- **Lenas Haare neu und sauber programmieren** (Nils: „sehen nicht normal aus und sind richtig schlecht programmiert“). Die alten Haare aus einzelnen Röhren/Spaghetti-Strähnen (`frisur: 'lang'` in daniel.js + 72 Röhren in `addLena`) werden nicht mehr verwendet, sobald die neue Frisur fertig ist. Stattdessen: geschlossene, weiche Haarform (Oberkopf-Kappe mit Scheitel, Pony/Stirnsträhnen, seitliche und hintere Haarflächen, die natürlich auf Schultern/Rücken fallen) mit Strähnen-Textur, Glanz und leicht dunklerem Ansatz – keine Lücken, nichts schwebt, nichts steckt im Kopf oder in der Kapuze.
- **Gilt ab der nächsten Folge ohne Stimme** (CLAUDE.md: fertige Videos nicht umbauen). In der Folge kurz erklären ist nicht nötig – die Frisur gehört zu ihrem gepflegten Stand nach dem Friseur (F2).
- **Am Ende (Ball-Vorbereitung bzw. Finale) trägt Lena einen Dutt** – ordentlich gebaut: glatte, nach hinten gekämmte Haare am Kopf, runder Dutt am Hinterkopf mit sichtbarer Wicklung, eventuell zwei lockere Strähnen vorne am Gesicht. Vor dem Einsatz Vergleichsbilder (vorne, Seite, hinten, halbnah) bauen und genau prüfen.
- **Umsetzung (21.12., fertig gebaut und mit Vergleichsbildern geprüft):** `src/haare.js` → `addHaare(d, { stil: 'offen' | 'dutt', farbe: 0xd6a24a })`. Figur dafür mit `frisur: 'ohne'` anlegen und `addLena(d, { hood: false, chip: false, schuppen: false, haare: false })` (ohne die alten Röhren hinten); `fixHair` dann weglassen. Beispiel: `const d = addLena(person({ ...LENA_STAND, frisur: 'ohne' }), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen' });`. Kapuze auf (`setHood(true)`) blendet die Haare bis auf die Gesichtssträhnen aus. Vergleichsseite: `haartest.html` (`node scripts/still.mjs haartest.html out/ht 540 960`: alt/offen/dutt vorne, Seite, hinten, ¾, halbnah). **Ab der nächsten Folge ohne Stimme** für die aktuelle Lena `stil: 'offen'` verwenden (Rückblenden auf Tag 1 behalten die alten fettigen Haare); **`stil: 'dutt'` ab der Ball-Vorbereitung/Finale.**

## Feste Vorgaben von Nils (22.12. nachts, Chat) – gelten ab sofort, gehen dem Staffelplan oben vor
- **Neuer Restplan (von Nils bestätigt):**
  | Abstimmung | Option A (Gewinner, 18:00) | Option B (Verlierer, 10:00) |
  |---|---|---|
  | 4 (Ende F6/F7) | F8 Kleid (23.12. 18:00, fertig) | **F9 High Heels** (24.12. 10:00) |
  | 5 (Ende F8/F9, Karten „TANZEN“/„SCHLAF“) | F10 Tanzen (Walzer mit Papp-Jonas) | F11 **Selbstbewusstsein = Schlaf + Haltung** in einer Folge (schläft schlecht/wenig, wacht jeden Morgen mit krummem Rücken auf → Körperhaltung im Mittelpunkt) |
  | 6 (Ende F10/F11: MAKE-UP / NÄGEL) | F12 **Make-up** gewinnt (Clown-Fail, dann richtig + **Konturieren → Gesicht wirkt schmaler/markanter**) | F13 **Nägel** |
  | 7 (Ende F12/F13: „Finale Vorbereitungen – FRISUR oder PARFUM?“) | F14 **Frisur**: Dutt + **Kontaktlinsen statt goldener Brille** (fliegt beim Tanzen nicht runter) | F15 **Parfum** + Anstecker + Generalprobe |
  | Finale | F16 der Ball – danach das lange Video | |
- **Nägel-Folge (F13):** angekaute, eklige Nägel → selbst schneiden + lackieren → unter der UV-Lampe trocknen → Brösel springt drauf, alles verschmiert → Nagelstudio, richtige Gelnägel. **Vorher Probebilder aller Nagel-Zustände an Nils** (angekaut, geschnitten, selbst lackiert, verschmiert, Gelnägel) und erst nach seinem Okay produzieren.
- **Dutt:** vor dem Einsatz ein Bild an Nils, erst nach Okay verwenden. Die offenen Haare gefallen Nils nicht.
- **Goldene Brille gefällt Nils nicht** – bleibt bis F14 (Kontinuität), danach nur Kontaktlinsen.
- **Nicht Daniels Folgen kopieren** (Nils: Brillen-Folge war „1:1 dasselbe Video“ wie bei Daniel – Sehtest, Kontaktlinsen-Fail, Probe-Gestelle). Jede Lena-Folge braucht eigene Gags, eigene Orte und Abläufe, die zu Lena passen (Kater Brösel, Gaming/Hoodie, Chips, Jonas). Vor dem Skript Daniels Folge zum selben Thema lesen und bewusst anders machen. Nils will sich künftig mehr Gedanken zu Charaktereigenschaften machen.
- **Augenbrauen:** nach F7 zwei dünne, geschwungene Brauen (`browsOf(d, 'neu')` in video_f7.js).
- **So schnell wie möglich produzieren, trotzdem beste Qualität (2× SS).** Pro Sitzung nur 1 Render-Worker (2 = Speicher voll); parallel heißt: mehrere Sitzungen/Läufe gleichzeitig.
- **Langes Video** (Nils braucht wieder YouTube-Wiedergabestunden): nach dem Finale aus allen Lena-Folgen bauen, **Werbung dafür nur auf YouTube, NIE auf TikTok** (wie bei Daniel ab F9: eigene YouTube-Datei mit Endsequenz, getrennter Post).
- **Dutt (Nils 23.12. nachts, zum ersten Bild):** muss richtig dreidimensional sein, nicht wie eine aufgeklatschte Fläche: einzelne Haarsträhnen als echte Geometrie mit Rillen, die sich abheben und kleine Schatten werfen. Dutt **weiter oben** am Kopf, mit **pinker Schleife**, links und rechts je eine **dickere, stärker gelockte Strähne** am Gesicht. Wieder Bild an Nils vor dem Einsatz.
- **Nägel (Nils 23.12. nachts, zum ersten Bild):** Nägel immer auf der Handrücken-Seite; **kurze Nägel (angekaut, geschnitten, lackiert) ganz vorne ans Ende der Finger** (Nagelrand an der Fingerspitze), nicht mittig auf dem Finger. „Von Brösel verschmiert“: kein gleichmäßiges Muster – jeder Nagel anders, unregelmäßig/rissartig verschmiert, in der Mitte mehr, außen weniger (darf nicht gewollt/schön aussehen). Gelnägel so lassen. Wieder Bild an Nils vor dem Einsatz.
- **23.12. nachts: Nils hat Nägel v2 und Dutt v2 freigegeben** (`naegel.js`, `haare.js` stil 'dutt'). Locken vorne mit Strähnen-Textur (keine glatten „Spaghetti“). Kleinigkeiten, die noch verbessert werden dürfen: unterer Haarrand über dem Ohr, Schleife voller.
- **ElevenLabs-Abo:** Zahlung offen (Fehler „failed or incomplete payment“, 23.12. 00:10). Nils regelt das am 23.12. tagsüber. Bis dahin keine Stimmen möglich → Läufe ohne Stimme: Welten/Requisiten für ihre Folge vorbauen und committen, Nils per PushNotification Bescheid geben, nicht mehrfach probieren (jeder Versuch kostet nichts, aber spart nichts).
- **F9–F15 Skripte stehen in `f<n>/SKRIPT.md`** (geschrieben im Chat 23.12. nachts, von Nils grob abgesegnet). Läufe nehmen dieses Skript unverändert für die Stimme. Pro Folge darf ein eigener Chat/Lauf parallel produzieren (Nils: „für jede Folge einen Chat“), immer nur 1 Render-Worker pro Sitzung.
- **Vorbereitet für F9–F15 (Chat 23.12. nachts):** `src/laeden.js` (`buildLaden(E, kind, LX[kind])`: Schuhladen „Absatzliebe“ 650, Tanzschule „Taktgefühl“ 850, Drogerie „Röschen“ 1050, Nagelstudio „Glitzerhand“ 1250, Parfümerie „Duftzauber“ 1450 + Requisiten heelShoe, polish, uvLamp, vacuum, phoneJail, catBed, carton, sprayCan, flacon, scentStrip, rosePin, hairClip, makeupBag), `src/lena_outfit.js` (addHeels – **noch nicht fertig: Schuh sitzt falsch, Fuß muss gestreckt werden; vor F9 mit Bildern lösen**; addMakeup → `U.makeupSet('clown'|'schoen'|null)`, `U.slim(true)` = schmaleres Gesicht ab F12; contactShine), `src/naegel.js`, `src/lena_look.js` (Brauen 'neu', cleanUp), Prüfseiten `vt_<laden>.html` (src/vorbtest.js), `naegeltest.html`, `dutttest.html`. **Nie mehrere Läden gleichzeitig in einer Seite laden** (Speicher voll, 23.12. OOM).
- **Lenas Stand-Kette:** F7 Brauen 'neu' + goldene Brille + offene Haare + Hoodie → F8 Ballkleid (kleid.js, nur am Bügel/Anprobe) → F9 rote Heels → F10 kann Walzer → F11 Augenringe 0, buckel 0 (gerade Haltung) → F12 Make-up 'schoen' + slim → F13 Gelnägel (naegel.js 'gel') → F14 Kontaktlinsen (keine Brille mehr) + Dutt (haare.js 'dutt') → F15 Parfum, Anstecker, Generalprobe im Ballkleid.

## Feste Vorgaben von Nils (23.12. vormittags, Chat) – gelten ab sofort
- **ElevenLabs läuft wieder** (Abo aktiv, 23.12. ~09:45). Stimmen dürfen erzeugt werden.
- **Haare:** Nils findet Lenas überarbeitete offene Haare „deutlich besser“ – so lassen.
- **Jonas (neu, eigene Figur, darf NICHT wie Daniel aussehen):** braune Locken, die nach vorne in die Stirn fallen; Ball-Outfit = schwarzer Smoking: weißes Hemd, schwarzes Jackett, schwarze Hose, schwarze Schuhe, schwarze Fliege. Gebaut in `src/jonas.js` (`makeJonas()`, `makePappJonas()`); Bild an Nils zur Freigabe. Bis zur Freigabe kann sich jonas.js noch ändern → **vor jedem finalen Render `git pull`**, Jonas/Papp-Jonas immer aus `src/jonas.js` nehmen, nie eine eigene Jonas-Figur bauen.
- **Papp-Jonas:** das Foto auf dem Aufsteller ist ein gerendertes Bild des neuen Jonas (detaillierter als die alte Zeichnung) – `makePappJonas()` aus `src/jonas.js`.
- **Make-up-Folge (F12) und danach:** Lenas Gesicht mit Make-up etwas schöner, **Wangen per Kontur leicht schmaler** – dezent, kein Supermodel (`U.slim(true)` + Kontur in `addMakeup` 'schoen', vorher Vergleichsbild prüfen).
- **Produktion parallel:** Nils will für jede Folge einen eigenen Chat (23.12.: F9–F15 je ein einmaliger Lauf „Lena F<n>“). Jede Folge trägt sich SOFORT mit Slot und `status: "in arbeit"` in `plan/folgen.json` ein, damit sich nichts doppelt.
- **Jonas v2 (Nils 23.12. nachmittags):** Locken über den ganzen Kopf gleich dicht (hinten/Seiten wie vorne, keine dunkle Kappe mit einzelnen Spiralen), Fliege etwas größer und vollständig über dem Hemd. **Pappaufsteller bleibt genau wie v1** (Nils: „kannst du so lassen … in den anderen Folgen genau gleich“) – `makePappJonas()` rendert dafür absichtlich Jonas v1 (`makeJonas(person, JONAS, { v1: true })`). Nicht ändern.
- **Lenas Brauen höher (Nils 23.12. nachmittags):** lagen direkt auf den Augen. Jetzt Ansatz/Bogen ca. 2,4 cm höher (lena_look.js `BROW_DY` = 0,024; Inline-Kopien in video_f9/f10/f12: Basis 0,252 statt 0,229). Vergleichsbild `browtest.html`. Gilt für alle Folgen ab F9, die noch nicht fertig gerendert sind; ab jetzt immer `browsOf` aus lena_look.js benutzen, keine eigene Kopie.
- **Neues Ende der Staffel (Nils 23.12. nachmittags, ersetzt „Finale“ im Restplan):** F14 und F15 (letzte Vorbereitungsfolgen) enden beide mit EINER letzten Vorbereitungs-Abstimmung (Thema noch offen, Vorschläge an Nils) – nicht mehr mit der Versehen-Frage. Danach **zwei Finalfolgen**: F16 = nur die Gewinner-Option + Lena geht zum Abiball, Jonas sieht sie zum ersten Mal (schockiert/erstaunt); F16 endet mit der Frage „Soll Lena Jonas sagen, dass die Einladung ein Versehen war?“ (wie Daniels Schluss-Frage); F17 = Auflösung/Ende (Jonas wusste es: „Du hast um 3:13 ‚NEIN WARTE‘ hinterhergeschickt“). F14/F15 werden dafür mit neuem Ende neu vertont/gerendert (dabei auch die höheren Brauen), sobald Nils das Abstimmungs-Thema gewählt hat.

## Staffelende – fester Plan (Nils 23.12. abends, ersetzt alle älteren Finale-Angaben, auch „Jonas wusste es, 3:13“)
- **F14 + F15 enden mit der Spaß-Abstimmung „LIMOUSINE oder FAHRRAD (Brösel im Korb)?“** (Skripte f14/f15 v2). Erwartet: Limousine gewinnt.
- **F16 Der Abiball (Skript `f16/SKRIPT.md`):** Intro Lena im Ballkleid auf dem Fahrrad, Brösel im Korb. „Ihr habt kommentiert: Limousine“ → Sparschwein: 5 Cent + Knopf (Cartoon) → doch Fahrrad, **kurz halten, der Großteil der Folge gehört Jonas**. Aula mit Lichterketten, Jonas (src/jonas.js v2) im Smoking erkennt sie erst nicht, Kinnlade + Glas fallen, „Wow“. Punsch holen → hinter der Säule hört sie Jonas mit Freunden: nur Ja gesagt wegen verlorener Basketball-Wette. Gläser fallen, er sieht sie. Ende: **„Soll Lena trotzdem mit Jonas tanzen? Oder ihn stehen lassen und gehen?“ (TANZEN/GEHEN)**.
- **F17 Finale (Skript `f17/SKRIPT.md`):** „Ihr habt kommentiert: Gehen“ (Nils' Plan; Vorlauf → Option B). Lena weinend auf dem Schulhof, Wimperntusche läuft, Brösel im Fahrradkorb. Nachricht von **Noah** (saß 3 Jahre in Mathe neben ihr, gab ihr Chips ab, mochte sie auch mit Kapuze): wollte sie fragen, ob sie mit ihm tanzt. Noah an der Wand mit Handy, wird rot. „Ich hab deine Nachricht gelesen. Und ja.“ Walzer, kein Tritt auf den Fuß, Jonas lässt sein zweites Glas fallen. „Schönster Abend ihres Lebens.“ Schluss-Gag (Nils): Brösel hat auch eine Begleitung gefunden – **die blaugraue Katze vom Hausmeister** (rosa Halsband/Schleife), beide sitzen nebeneinander auf dem Vordach/vor dem Eingang.
- Neue Figuren: Noah (eigene Figur, nicht wie Daniel/Jonas – vorher Bild an Nils), Jonas' zwei Freunde (Nebenfiguren). Neue Orte: Aula mit Ball-Deko (Lichterketten, Bühne, Punsch-Tisch, Säulen), Schulhof bei Nacht mit Fahrradständer – Welt vollständig.
- **Finale-Figuren (23.12. abends, Bild an Nils):** `src/finale_figuren.js` – `makeNoah` (braune zerzauste Haare nach vorne, Sommersprossen, dunkelblauer Anzug, dunkle Krawatte), `makeFreund` (Jonas' Kumpel mit der Wette: blonder Seitenscheitel, hellgrauer Anzug, weinrote Fliege), `makeMieze` (Brösels Begleitung, blaugrau). Prüfseite `finaletest.html`. Jonas: `makeJonas` (v2). `addSmoking(d, false, { jacket, lapel, sleeve, pants, bow, krawatte })` für weitere Anzüge.
