# Notfall-Alarm – so wird produziert (feste Regeln)

Format: Ego-Perspektive, eine durchgehende Einstellung ohne Schnitt. Eine „Unbekannte Nummer“ schickt Regeln, die Gefahr ist die Variable. Ende: „Wem vertraust du? A oder B“ für die Kommentare.
Look: Three.js, dünne schwarze Outlines, matte Materialien, cineastisches Licht. Vorlage = neueste Folge (`folgen/01-arztpraxis/code/`).

## Ton – „das musst du ab jetzt immer so machen“ (Nils, 06.12.)
Nils fand Sounds und vor allem die Musik von Folge 1 „richtig stark“. Genau so weitermachen:

1. **Musik:** Seit 06.12. abends Nils’ Track **„Day“** (`folgen/01-arztpraxis/audio/musik/musik_day.mp3`, 183 s, −15 LUFS, 2,1 s Stille am Anfang → `atrim=2.1:…`, Gain −15,5 dB). Ersatz, falls YouTube sperrt: Mixkit „Echoes“ (#188, `musik_echoes.mp3`, Gain −13 dB) – dunkel, tief, baut sich langsam auf.
   Läuft ab Sekunde 0 durch, 1,5 s Fade-in, endet mit dem letzten Wort (Fade ≤ 0,3 s).
   Pegel: **12 dB unter der Stimme** (Pflicht ≥ 10 dB, CLAUDE.md). Rohdatei −17 LUFS → im Mix −13 dB. Mit ebur128 nachmessen (Musik einzeln vs. Stimmen einzeln, `VOONLY=musik` / `VOONLY=vo` in mix.py).
2. **Nachrichten-Sound:** immer Nils’ Sound `audio/sfx/sfx_nachricht.mp3` (Text-Message-Notification), bei JEDER Nachricht und bei der Schluss-Karte. Stille vorn weg (silenceremove), auf 1,6 s gekürzt mit 0,3-s-Fade, Highpass 180 Hz, Gain 0 dB.
3. **Atmo-Schicht** leise unter allem: Raumton (−28 dB) + Uhr-Ticken (−32 dB), geloopt, bis der Ort wechselt.
4. **Handlungs-SFX** nur, wo etwas passiert (Mixkit): Schritte, Schlüssel, Tür, Telefon, Atmen beim Rennen, Herzschlag + Spannungs-Hit beim Twist (−14 / −18 dB). Nie mit ElevenLabs.
5. **Stimmen** (ElevenLabs, eleven_v4, je Zeile 1 Generierung, Wort-Zeitstempel aus der Antwort mitschreiben):
   - Hauptfigur Ben = Daniel (Conversational & Podcast), relativ hoch. **Nils 11.12.: Ben klang im Kaufhaus (T1+T2) monoton, in den Videos davor energischer und mit mehr Ausdruck.** Gleiche Stimme (FAwEESG8rjGW6mPw37Ds) und gleiches Modell (eleven_v4) wie vorher – gemessen war die Tonhöhen-Schwankung nicht kleiner, es liegt also an den Takes/den Texten. **Bestätigt 13.12. (Messung):** ohne Tags fiel Ben in eine tiefe, flache Lage (~120 Hz), mit Tags klingt er wie in Arztpraxis/Schulbus (~180–260 Hz). Ab jetzt IMMER: Ben-Zeilen mit englischen Regie-Tags generieren (`[panicked, shouting]`, `[breathless, panicked whisper]`, `[reading fast, tense]`, `[excited, energetic]` fürs Ende), Tags aus den Wortzeiten entfernen. Ab jetzt: Ben-Zeilen mit Regie-Tags generieren (eleven_v4 versteht sie): Gedanken `[aufgeregt]`/`[gehetzt]`/`[flüsternd, angespannt]`, beim Rennen `[außer Atem]`, Entdeckungen `[schockiert]`; Nachrichten nicht neutral vorlesen, sondern `[hastig]`. Satzzeichen mit Energie (! statt .), kurze Sätze. Pro Video eine Ben-Zeile vorab mit dem Rest vergleichen (Lautstärke-/Tonhöhen-Spanne), bevor alle Zeilen generiert werden.
   - Gegenspielerin = Lola Young (tiefer, unheimlich ruhig); Mädchen = Lotte; „gute“ Ärztin = Marlena Lark (atempo 1.1).
   - **Innerer Monolog UND jede eingehende Nachricht** liest Ben mit derselben Monolog-Stimme vor, komplett (nur kürzen, wenn sehr lang). Nur −3 dB leiser, **kein Filter, kein Hall** (CLAUDE.md: Stimme nie dumpf filtern).
   - Jede Stimmzeile `loudnorm I=-16:TP=-2`, Ende `loudnorm I=-14:TP=-1.5`.
   - Datei so platzieren, dass das erste Wort genau auf dem Zeilenstart liegt: `adelay = start − Offset/Tempo`. Danach `amix … ,apad` und `-t DUR` (nie `atrim` nach amix, das verschiebt alles = Fehler aus v1).
6. Nachricht → Lesen: Benachrichtigung bei t, Ben liest ab t+0,35–0,4 s, Karte bleibt bis Leseende +0,3 s, Handy so lange oben.

## Tempo – Schlag auf Schlag (Nils, 06.12. abends)
- **Hook:** Kamera schaut die ersten ~0,4 s in den Ort (Bewegung!), schwenkt dann runter aufs Handy, die erste Nachricht ploppt beim Schwenk auf.
- **Keine Leerlauf-Momente:** Nächster Satz kommt direkt (≤ 0,3 s) nach dem vorigen, eine neue Nachricht direkt nach dem letzten Satz. Gehen/Umdrehen passiert zügig, nicht in Echtzeit abwarten.
- Technik: Szene in „alter“ Zeit bauen, dann `audio/timeline.py` (GAPS-Liste) staucht jede Lücke; Sprache läuft 1:1, Lücken bis ~2,2× schneller. Seite rechnet per `n2o()` zurück, Mix platziert über `o2n()`.
- Figuren, die gleich auftauchen, sind schon unterwegs (Ärztin schon auf der Treppe, wenn die Tür aufgeht); niemand steht sichtbar wartend herum.
- Ziel-Länge ~75–85 s.

## Untertitel
- **Ein Wort auf einmal**, Zeiten aus den ElevenLabs-Wort-Zeitstempeln, aber am echten Stimmeinsatz im Audio nachjustiert (`timeline.py`, Energie-Onsets; die Zeitstempel liegen teils 0,2–0,4 s daneben), Wort 40 ms vor dem Laut zeigen, kleiner Pop (120 ms, Skalierung 0,9→1, leicht von unten).
- **Farbe pro Sprecher:** Ben (laut und Gedanken) hellblau `#cfe6ff`, Gedanken kursiv; Empfang türkis `#4fe0c8` (passend zum Outfit); Mädchen rosé `#ff9fcf`; Ärztin lavendel `#c9b8ff`. Betonte Wörter gelb `<b>` bzw. rot `<i>`. Neue Figuren: Farbe aus ihrem Outfit ableiten.
- Während Ben eine Nachricht vorliest, keine Untertitel (Text steht in der Karte).

## Ende
**Seit 11.12. (Nils): nur noch EIN kurzer Satz** – „Vertraust du <X> oder der Nachricht? Schreib es in die Kommentare und folge für den nächsten Teil!“ (Ben, Stimmzeile `fin`, `who='me'`, Untertitel Wort für Wort). Kein Vorlesen der Optionen, kein extra Appell-Satz. Notification-Karte „UNBEKANNTE NUMMER · WEM VERTRAUST DU?“ mit A/B bleibt als Bild. Video endet 0,3 s nach dem letzten Wort.

## Ablauf Technik
- Assets aus ElevenLabs/Mixkit per Downloader (`downloads/auftraege/*.json`, siehe CLAUDE.md), ElevenLabs-Links sofort beauftragen.
- Render: `PAGE=<folge>.html node seq2.mjs x <f0> <f1> frames` in 4 Prozessen, Mix: `python3 mix.py <audio-ordner> mix.wav`, Mux mit libx264 crf 18 + AAC 192k.
- Vor Abgabe: Standbilder (Hook in 1 s, Plakate/Karten lesbar), Ton-Pegel, Musikabstand, Stimmeinsätze prüfen.


## Animation + Kamera (Nils 13.12.)
- Figuren mit `walker2` aus `anim.js` bewegen (Vorlage: `folgen/2026-12-13-gondel-teil1/code/anim.js`), nicht mehr `walkerY`.
- Figuren ≥ 1,5 m vor der Kamera, Gesichter im oberen Drittel (Untertitel liegen bei 62 % Höhe).
- Drehungen ≤ 0,7 s, Kamera-Keys mit Yaw immer nachrechnen: Blickrichtung = (−sin yaw, −cos yaw).
- Pro Video mindestens 3 Kontaktblatt-Durchgänge (Testbilder bei ss=1) vor dem Finale.
