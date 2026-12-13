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

## Untertitel (Nils 13.12. – ersetzt die alte Fassung)
- **Stil wie die neueste Backrooms-Folge:** Schrift **Anton**, weiß/farbig mit dicker schwarzer Kontur + weichem Schatten, Pop `s = 1 − 0,16·e^(−13u)·cos(17u)`, Einblenden 0,07 s, **ein Wort auf einmal**, aber **normale Groß-/Kleinschreibung** (keine Versalien).
- **Eine feste Farbe pro Sprecher, keine Sonderfarben für Schlüsselwörter** (`<b>`/`<i>` im Skript erben die Sprecherfarbe). Ben (laut und Gedanken, nicht kursiv) **gelb `#ffd23f`**; Skilehrer/Toni **blau `#5fb4ff`**; Wirtin **rosa `#ff8fc8`**; Durchsage hellgrau; Kaufhaus: Weihnachtsmann rot `#ff6b5e`, Frau Roth lila `#c9a2ff`, Frau Yilmaz türkis `#5ee6d0`. Neue Figuren: eigene, gut unterscheidbare Farbe, innerhalb einer Serie nie wechseln.
- Umsetzung: `werkzeuge/untertitel_stil.py` im make-Skript aufrufen (`stil(html, {sprecher: farbe})`) – setzt CSS, Schrift und verkleinert zu lange Wörter automatisch.
- Zeiten aus den ElevenLabs-Wort-Zeitstempeln, am echten Stimmeinsatz nachjustiert, Wort 40 ms vor dem Laut.
- Position: **weiter unten** (Nils 13.12.) – top 1310 px, Wortmitte ~72 % Höhe; ab der Schlusskarte top 1440 unter die Karte.
- Während Ben eine Nachricht vorliest, keine Untertitel (Text steht in der Karte). **Vorgelesen wird nur der Text, ohne „Regel 1“ davor** (Nils 13.12.).

## Ende
**Seit 11.12. (Nils): nur noch EIN kurzer Satz** – „Vertraust du <X> oder der Nachricht? Schreib es in die Kommentare und folge für den nächsten Teil!“ (Ben, Stimmzeile `fin`, `who='me'`, Untertitel Wort für Wort). Kein Vorlesen der Optionen, kein extra Appell-Satz. Notification-Karte „UNBEKANNTE NUMMER · WEM VERTRAUST DU?“ mit A/B bleibt als Bild. Video endet 0,3 s nach dem letzten Wort.

## Ablauf Technik
- Assets aus ElevenLabs/Mixkit per Downloader (`downloads/auftraege/*.json`, siehe CLAUDE.md), ElevenLabs-Links sofort beauftragen.
- **Finale immer in Höchstqualität (Nils 12./13.12.):** `PAGE="<folge>.html?ss=2" Q=100 node seq2.mjs x <f0> <f1> out/hq` in **2 Prozessen** (2 Kerne), danach das erste Bild des 2. Prozesses mit Vorlauf neu rendern. Export: `libx264 -preset slow -tune animation -crf 15 -profile:v high -pix_fmt yuv420p -g 60`, bt709-Flags, AAC 320k 48 kHz, `+faststart`, < 95 MB. Vorlage: `/home/user/render_beide.sh` vom 13.12. (Kopie in `werkzeuge/render_hq_notfall.sh`). Mix: `python3 mix.py <audio-ordner> mix.wav`.
- Vor Abgabe: Standbilder (Hook in 1 s, Plakate/Karten lesbar), Ton-Pegel, Musikabstand, Stimmeinsätze prüfen.


## Animation + Kamera (Nils 13.12.)
- Figuren mit `walker2` aus `anim.js` bewegen (Vorlage: `folgen/2026-12-13-gondel-teil1/code/anim.js`), nicht mehr `walkerY`.
- Figuren ≥ 1,5 m vor der Kamera, Gesichter im oberen Drittel (Untertitel liegen bei 62 % Höhe).
- Drehungen ≤ 0,7 s, Kamera-Keys mit Yaw immer nachrechnen: Blickrichtung = (−sin yaw, −cos yaw).
- Pro Video mindestens 3 Kontaktblatt-Durchgänge (Testbilder bei ss=1) vor dem Finale.

## KONTROLLGÄNGE BEWEGUNG + KOLLISION (Nils 13.12. – Pflicht vor JEDEM Finale, mehrere Durchgänge)
Nils: „Bewegungen natürlich, nicht erst langsam und dann plötzlich schnell; niemand läuft durch Stände, Figuren und Objekte nie ineinander; Ein-/Aussteigen logisch (Türen gehen auf, Füße stehen auf dem Boden).“
1. **Automatischer Kontrollgang** (nach jedem Umbau, bis sauber):
   `python3 werkzeuge/probe_inject.py <seite>.html` → `node werkzeuge/kontrolle.mjs <seite>_probe.html 15` (Server im code-Ordner, Port per `PORT=`). Meldet Tempo-Sprünge (Kamera = Ben und jede Figur, > 2,2 m/s Sprung), Kamera/Hüfte von Ben in Objekten, Figuren in Objekten, Füße im Boden, Figuren ineinander (< 0,5 m). Erlaubt sind nur bewusst versteckte Teleports (Figur unsichtbar), Rückblenden-Schnitte und gewollte Berührungen (Vorhang) – jeden verbleibenden Treffer im Bild nachprüfen und im Lernlog begründen.
2. **Logik-Durchgang im Kontaktblatt:** jede Handlung mit Türen/Fahrzeugen/Gondeln ansehen: Tür ist offen, BEVOR jemand durchgeht; Ein-/Aussteigen im Gehtempo (Kabine kriecht, Schritt hinunter auf den Bahnsteig); Füße auf dem Boden der Kabine/Ebene (Bodenoberkante nachmessen, z. B. Gondel 0,28 m); wer etwas greift, steht seitlich, verdeckt die sprechende Figur nicht.
3. **Tempo-Durchgang:** Kamera-Keys so legen, dass Ben gleichmäßig läuft (Rennen 3,5–4,5 m/s, Gehen 1,3–2 m/s), keine zwei Keys mit fast gleicher Zeit an verschiedenen Orten, Verfolger laufen dieselbe Route im selben Tempo mit Abstand. Wege um Tische/Stände/Pfeiler mit ≥ 0,6 m Abstand planen.
4. Nach jedem Fix Durchgang 1–3 wiederholen; erst wenn zwei Durchgänge hintereinander nichts Neues finden, das Finale rendern.
