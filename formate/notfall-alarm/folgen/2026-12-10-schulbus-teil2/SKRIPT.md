# Der Schulbus – Teil 2 (10.12., Lauf 1, Slot 11.12. 10:00, Frutiger Professor)

Setzt genau am Ende von Teil 1 an: Ben steht auf der Dorfstraße vor der Bäckerei, Herr Kowalski will ihn in sein Auto holen, Regel 4 sagt „Steig in KEIN Auto“, der Schulbus wendet.
Voting angenommen: **B (der Nachricht)** – Ben sagt Nein, der Bus kommt zurück und zwingt ihn zur Flucht in die Bäckerei.
Neueinsteiger: Hook-Satz von Kowalski + Bens Zusammenfassung (t01) reichen, um alles zu verstehen. Namen: Ben, Kowalski, Mia (Bäckerin und Fahrer ohne Namen).

## Ablauf (~80 s, 4 Orte: Dorfstraße → Laden → Backstube → Hinterhof/Gärten)
| Key | Wer | Text | Bild |
|---|---|---|---|
| k01 | Kowalski | Ben! Er kommt zurück! Steig sofort in mein Auto! | Hook: Blick die Straße runter, der Schulbus kommt, Ben weicht zurück; Dreh zu Kowalski an der offenen Autotür |
| b01 | Ben | Nein! Ich steig in kein Auto! | Voting B, Ben weicht zurück |
| t01 | Ben (Gedanke) | Ein Fremder hat unseren Schulbus geklaut. Ich bin hinten rausgesprungen. Und jetzt kommt er zurück. | Zusammenfassung, Schwenk über die Bäckerei zum Bus |
| R5 | Nachricht | Regel 5: Lauf in die Bäckerei. Sofort. | Handy |
| k02 | Kowalski | Ben, nicht! Da drin kann ich dich nicht beschützen! | Ben rennt zur Ladentür (Glocke) |
| bk01 | Bäckerin | Schnell, hinter die Theke! Mir hat auch jemand geschrieben, dass du kommst. | winkt ihn hinter die Theke |
| — | | | Bus hält gegenüber, der Fahrer steigt aus |
| t02 | Ben (Gedanke) | Moment. Kowalski redet ganz ruhig mit dem Fahrer. Als würden die sich kennen. | Wendung: durchs Schaufenster, Kowalski und der Fahrer reden ruhig |
| bk02 | Bäckerin | Jetzt zeigt er auf meinen Laden. Ab in die Backstube, los! | Kowalski zeigt auf die Bäckerei, Bäckerin schickt Ben nach hinten (gezwungen) |
| R6 | Nachricht | Regel 6: Versteck dich in der Backstube. Kein Laut. | Backstube: Ofenglut, Mehlsäcke |
| drv01 | Fahrer | Ich such einen Jungen. Der ist hier reingerannt. | Ladenglocke, Fahrer an der Theke (durch die Tür gesehen) |
| bk03 | Bäckerin | Hier war keiner. Nur ich und die Brötchen. | |
| drv02 | Fahrer | Dann schau ich mal hinten nach. | Fahrer kommt zur Tür der Backstube |
| t03 | Ben (Gedanke) | Er kommt. Raus hier! | Hintertür, Hinterhof |
| m01 | Mia | Ben! Ich bin auch aus dem Bus raus! Kowalski und der Fahrer gehören zusammen! | Mia kommt durchs Gartentor |
| m02 | Mia | Komm mit! Durch die Gärten kommen wir zur Schule! | winkt Richtung Gärten |
| R7 | Nachricht | Regel 7: Geh NICHT mit Mia. Sie hat ihm verraten, wo du sitzt. | Handy |
| t04 | Ben (Gedanke) | Mia ist meine beste Freundin. Aber woher wusste der Fahrer, wie ich heiße? | Blick zurück: die Hintertür geht auf, der Fahrer |
| R8 / r8 | Nachricht (Ben liest) | POLIZEI: Polizei. Wir sind da. Bleib, wo du bist. | Auflösung: Martinshorn, Blaulicht, zwei Beamte rennen durchs Gartentor |
| t05 | Ben (Gedanke) | Die Nachrichten kamen die ganze Zeit von der Polizei. Kowalski und der Fahrer wurden festgenommen. Mia hatten sie gezwungen. Und ich kam zum ersten Mal zu spät zur Schule. | Fahrer hebt die Hände, Beamter packt ihn; Mia schaut zu Boden; Rückfahrt, „DER SCHULBUS · ENDE“ |

**Änderung 10.12. (Nils):** statt A/B-Karte endet die Geschichte mit Teil 2 – klare Auflösung in den letzten ~10 s (Wunsch von Nils). Die alte Zeile `end` (vo_end.mp3) wird nicht mehr benutzt.

Logik: Teil 1 offene Frage „Woher kennt der falsche Fahrer Bens Namen?“ wird zur Entscheidungsfrage. Beide Seiten glaubwürdig: Mia hat Ben in Teil 1 gewarnt, aber jemand muss dem Fahrer Bens Namen und Sitzplatz gesagt haben. Kowalski ist seit Teil 2 verdächtig (redet ruhig mit dem Fahrer). Für Teil 3 (letzter Teil): auflösen, wer schreibt (jemand, der alles sieht – z. B. die Bäckerin? oder Mia selbst?), Kowalski + Fahrer gehören zusammen.

Stimmen (ElevenLabs eleven_v4, je Zeile 1 Generierung): Ben = Daniel (FAwEESG8rjGW6mPw37Ds), Mia = Lotte (Hd5gIq4mVkoFXV4qmsRZ), Fahrer = Leonard Berger (Lpl4mdZ3QP3R1V6iShDZ), Kowalski = Bastian (l1MmkbjOiSIpNzsgSH4R), Bäckerin = Hannah (zvyy63RNSf5TkjmNRMDJ, neu).
Untertitel-Farben: Mia mint `#9ff0d0`, Fahrer hellrot `#ff8f8f`, Kowalski orange `#ffab5e`, Bäckerin lila `#d4b8ff` (lila Shirt).

## Technik
`tools/build.py` → `code/data.js`, `tools/assemble.sh` → `code/schulbus.html` (Engine aus Arztpraxis Teil 3 + `part_timeline.js` + `part_world.js`), `code/mix.py audio mix.wav`, Render `PAGE='schulbus.html?ss=2' node seq2.mjs x f0 f1 frames`.
Neu: Bäckerei hohl gebaut (Laden mit Theke/Vitrine/Brotregal, Backstube mit Etagenofen, Mehlsäcken, Blechwagen), Hinterhof mit Ziegelmauern, Tonnen, Kisten, Fahrrad, Zaun mit Gartentor, dahinter Gärten bis zur Häuserreihe. Bus hat eine Fahrertür. Untertitel-Pop subtil (CLAUDE.md 09.12.).

## v2 (10.12. nachmittags, Nils' Feedback im Chat)
- **Hook neu:** k00 Kowalski (neu, Bastian): „Ben, steig in mein Auto! Der Bus fährt direkt auf dich zu!“ – Ben steht vor Kowalskis Auto, bei „Der Bus“ Dreh (0,7 s) zum Bus, der 14 m weg ist und mit ~10 m/s heranrast, knapp an Ben vorbeischert (Hupe, Whoosh) und direkt neben ihm bremst. Dann b01 „Nein! Ich steig in kein Auto!“ zu Kowalski, Regel 5. t01 (Zusammenfassung) gestrichen. Bäckerei bei 13,3 s statt 17,1 s; ab dort alles wie v1.
- **Ende:** t05k = t05 nur bis „…wurden festgenommen.“ (aus vo_t05.mp3 geschnitten), dann cta (neu, Daniel): „Hättest du den Nachrichten vertraut? Kommentier und folg für die nächste Geschichte!“ mit Chip „DER SCHULBUS · ENDE / Kommentieren · Folgen ▼“. 76 s.
- Bus: Windschutzscheibe, geschlossene Frontecken, Zielanzeige „7 SCHULE“ (für die Nahaufnahme im Hook).
