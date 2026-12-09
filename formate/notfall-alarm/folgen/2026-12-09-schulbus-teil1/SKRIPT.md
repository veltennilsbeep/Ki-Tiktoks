# Der Schulbus – Teil 1 (09.12., Lauf 1, Slot 10:00, Frutiger Professor)

Neue Geschichte: Die Arztpraxis hatte ihre 3 Teile (Regel: höchstens 3 Teile pro Ort/Geschichte).
Basis der Bus-Szene: Nils’ Probeszene `probeszene-schulbus` (Look), Engine/Post/Overlays aus Arztpraxis Teil 3 (`tools/assemble.sh`).

## Ablauf (75 s, 3 Orte: Schulbus innen → Notausstieg/Dorfstraße → Bäckerei mit Kowalskis Auto)
| Key | Wer | Text | Bild |
|---|---|---|---|
| l01 | Mia | Ben! Das ist nicht unser Busfahrer! | Hook: Bus bremst an der Haltestelle (Bewegung draußen), Kamera schnappt zu Mia |
| f01 | Fahrer | Ben? Du steigst hier aus. Deine Mutter wartet draußen auf dich. | Aufforderung: fremder Fahrer steht auf, kommt den Gang runter |
| R1 | Nachricht | Regel 1: Steig NICHT aus. Egal, was er sagt. | Handy |
| b01 | Ben | Äh, Moment! Mein Rucksack klemmt fest. | Ausrede |
| f02 | Fahrer | Dann beeil dich. Ich hab nicht ewig Zeit. | verschränkt die Arme |
| l02 | Mia (flüstert) | Unser Fahrer ist Herr Kowalski. Der hat einen Schnurrbart. Der da nicht. | Entdeckung |
| t01 | Ben (Gedanke) | Und an der Haltestelle wartet niemand. Mama ist um die Zeit auf der Arbeit. | Blick aus dem Fenster: leere Haltestelle „Lindenweg“ |
| R2 | Nachricht | Regel 2: Lass dir nichts anmerken. Setz dich ganz nach hinten. | Ben steht auf, geht nach hinten |
| f03 | Fahrer | Hey! Ich hab gesagt, du steigst aus. Entweder du kommst freiwillig, oder ich hol dich. | Drohung, Fahrer kommt nach hinten (Ben wird gezwungen) |
| R3 | Nachricht | Regel 3: Roter Hebel am Notausstieg. Zieh. JETZT. | Hebel, Alarm, Tür auf, Sprung raus |
| f04 | Fahrer | Bleib sofort stehen! | Fahrer in der Hecktür |
| t02 | Ben (Gedanke) | Weg hier. Nur weg. Bis zur Bäckerei. | Rennen die Dorfstraße runter, Bus fährt ab |
| k01 | Kowalski | Ben! Ich bin's, Herr Kowalski! Der Typ hat mich heute früh im Depot eingesperrt und meinen Bus geklaut! | steigt vor der Bäckerei aus seinem Auto |
| k02 | Kowalski | Steig ein, schnell! Wir fahren hinterher und rufen die Polizei. | zeigt aufs Auto |
| t03 | Ben (Gedanke) | Schnurrbart. Das ist wirklich unser Fahrer. | Zoom auf den Schnurrbart |
| R4 | Nachricht | Regel 4: Steig in KEIN Auto. Auch nicht in seins. | Handy |
| k03 | Kowalski | Ben, worauf wartest du? Er dreht um! | Blick zurück: Schulbus wendet am Ende der Straße |
| t04 | Ben (Gedanke) | Er ist unser Fahrer. Aber die Nummer hatte bis jetzt immer recht. | |
| end | Karte | Wem vertraust du? Herrn Kowalski oder der Nachricht? | A Herr Kowalski (ins Auto steigen) / B Der Nachricht (zu Fuß weglaufen) |

Stimmen (ElevenLabs eleven_v4, je Zeile 1 Generierung): Ben = Daniel (FAwEESG8rjGW6mPw37Ds), Mia = Lotte (Hd5gIq4mVkoFXV4qmsRZ),
falscher Fahrer = Leonard Berger (Lpl4mdZ3QP3R1V6iShDZ), Herr Kowalski = Basti/Bastian (l1MmkbjOiSIpNzsgSH4R).
Untertitel-Farben: Mia mint `#9ff0d0` (Shirt), Fahrer hellrot `#ff8f8f` (weinrote Jacke), Kowalski orange `#ffab5e` (Warnweste).

Für Teil 2: Voting wahrscheinlich B (Nachricht) → Ben rennt zu Fuß weg, Kowalski / Bus folgen. Offene Fragen: Woher kennt der falsche Fahrer Bens Namen? Wer schreibt (jemand, der Bus und Haltestelle sieht)? Mia ist noch im Bus.

## Technik
`tools/build.py` → `code/data.js` (Timeline), `tools/assemble.sh` → `code/schulbus.html`, `code/mix.py audio mix.wav`, Render `PAGE='schulbus.html?ss=2' node seq2.mjs x f0 f1 frames`.
