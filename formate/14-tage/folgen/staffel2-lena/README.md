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

## Feste Vorgaben von Nils (22.12. abends, Chat) – gelten ab sofort, gehen dem Staffelplan oben vor
- **HALT für Lauf A/B:** Bis Nils die neue Reihenfolge bestätigt hat, wird **keine High-Heels-Folge** gebaut (Heels kommen erst kurz vor dem Finale). Steht hier noch keine bestätigte Reihenfolge, nimmt Lauf A am 23.12. für 24.12. 10:00 **Tanzen** (Walzer mit Papp-Jonas), Lauf B **Schlaf** (beide aus Abstimmung 5 am Ende von F8).
- **Restplan (Vorschlag, wartet auf Nils' Bestätigung):** F9 Tanzen · F10 Schlaf · F11 Make-up (Clown-Fail, dann richtig + **Konturieren: Gesicht wirkt schmaler/markanter**) · F12 Haltung / Kapuze ab · F13 Vorbereitung 1 (**Kontaktlinsen statt Brille**, damit sie beim Tanzen nicht runterfliegt; **Probe-Dutt**) · F14 Vorbereitung 2 (Parfum, Anstecker, Generalprobe) · F15 High Heels · dann Finale (Ball). Nägel fällt voraussichtlich weg.
- **Goldene Brille gefällt Nils nicht** – sie bleibt bis zur Vorbereitungsfolge (Kontinuität), danach nur noch Kontaktlinsen. Nie wieder neue Folgen mit dieser Brille im Vergleich/Endstand.
- **Lenas Endbild:** leaneres, markanteres Gesicht (über Make-up/Kontur in der Make-up-Folge, kein Sport/Abnehmen), **Dutt** (die offenen Haare gefallen Nils nicht) – Dutt vorher mit Vergleichsbildern sauber bauen und Nils zeigen.
- **Augenbrauen:** Lena hat nach F7 **zwei dünne, geschwungene Brauen** (`browsOf(d, 'neu')` in video_f7.js). Logik F7: Wachs nur in der Mitte, die äußeren Hälften werden gezupft/geformt.
- Nils wünscht wieder ein **langes Video** (Details offen, im Chat geklärt).
