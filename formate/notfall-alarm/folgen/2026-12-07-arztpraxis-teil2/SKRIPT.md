# Die Arztpraxis – Teil 2 (08.12., Frutiger Professor 10:00)

Setzt genau am Ende von Teil 1 an: Treppenhaus hinter dem Notausgang, Dr. Hartmann (echte Ärztin vom Plakat) steht auf der Treppe, Regel 5 „Geh NICHT mit ihr zurück“ ist gerade gekommen.

## Auflösung (Logik)
- Dr. Hartmann hat Regeln 1–4 wirklich geschickt: über das **SMS-Termin-System der Praxis** (deshalb „Unbekannte Nummer“), sie hat alles über die **Praxiskamera** gesehen und selbst am Empfang **angerufen** (= Signal aus Regel 4).
- Beweis im Video: Ben verlangt „Dann schreiben Sie mir jetzt“ → sie tippt, die Nachricht kommt von derselben Nummer.
- Regel 5–7 kamen, während ihre Hände leer waren → jemand anderes nutzt dasselbe System: die vom **Empfang** (sitzt am Praxis-PC). Sie will Ben in den **Hinterhof** locken.
- Wendung: Unten fliegt die Hinterhof-Tür auf, ein Mann ruft „Polizei! … Kommissar Brandt. Deine Ärztin hat uns angerufen.“ Hartmann flüstert: „Ich hab die Polizei noch gar nicht gerufen.“ – aber in Teil 1 sagte sie „Die Polizei ist gleich da“.
- Frage: A Dr. Hartmann (mit ihr rauf) / B Der Stimme unten („Kommissar Brandt“). Beides glaubwürdig.
- Hinweis für Teil 3: „Brandt“ hat dunkle Haare und dieselbe graue Hose wie der falsche Arzt aus Zimmer 3 (Teil 1) – kann Zufall sein (Zivilpolizist) oder der Mann aus Zimmer 3.

## Zeilen (Stimmen wie Teil 1)
| Key | Wer | Text |
|---|---|---|
| t01 | Ben (Gedanke) | Ihre Hände sind leer. Wer hat mir dann das geschickt? |
| R6 | Nachricht | Regel 6: Sie lügt. Lauf runter in den Hinterhof. JETZT. |
| t02 | Ben (Gedanke) | Die Nummer hat mich aus der Praxis gerettet. Und die Ärztin sagt, das war sie. |
| m02 | Ben | Wenn Sie mir geschrieben haben… dann schreiben Sie mir jetzt. |
| d03 | Hartmann | Okay. Schau her. |
| N | Nachricht | Ich bin’s. Dr. Hartmann. Ich stehe direkt vor dir. |
| d05 | Hartmann | Glaubst du mir jetzt? |
| t04 | Ben (Gedanke) | Dieselbe Nummer. Sie war es wirklich. |
| m05 | Ben | Und das Telefon am Empfang? |
| d06 | Hartmann | Das war ich. Damit du rauskommst. Ich hab alles über die Praxiskamera gesehen. |
| m07 | Ben | Und wer ist der Mann in Zimmer 3? |
| d08 | Hartmann | Keine Ahnung. Aber er trägt meinen Kittel. |
| t09 | Ben (Gedanke) | Aber wer hat dann Regel 6 geschickt? |
| d10 | Hartmann | Die Nummer gehört zur Praxis. Das ist unser Termin-System. |
| t11 | Ben (Gedanke) | Dann kann die vom Empfang auch damit schreiben… (Notausgang oben rüttelt) |
| R7 | Nachricht | Regel 7: Unten wartet die Polizei. Geh NICHT mit ihr rauf. |
| d12 | Hartmann | Das war ich nicht! Die wollen dich da runterlocken. |
| – | – | Hinterhof-Tür unten knallt auf, Gegenlicht, Mann in der Tür |
| t12 | Ben (Gedanke) | Unten. Die Tür zum Hinterhof. |
| c13 | Brandt | Polizei! Ben? Komm runter, du bist in Sicherheit! |
| m13 | Ben | Wer ist da? |
| c14 | Brandt | Kommissar Brandt. Deine Ärztin hat uns angerufen. |
| d14 | Hartmann (flüstert) | Ich hab die Polizei noch gar nicht gerufen. |
| t15 | Ben (Gedanke) | Aber eben hat sie gesagt, die Polizei ist gleich da. Wer lügt hier? |
| end | Karte | Wem vertraust du? Dr. Hartmann oder der Stimme unten? |

Stimmen: Ben = Daniel (FAwEESG8rjGW6mPw37Ds), Hartmann = Marlena Lark (MTTjXkEpZepLTqO0xH0f, atempo 1.1), Brandt = Marek – Rough, Dry & Direct (VatflTWtrbEh3nBzvwpy, neu). eleven_v4, je Zeile 1 Generierung. Wort-Zeitstempel: `audio/words.json`.
Untertitelfarbe Brandt: hellgrün `#a8e07a` (olivgrüne Jacke).

## Technik
- `code/teil2.html` (Szene aus Teil 1 + neue Timeline), `code/teil2_data.js` (Zeilen/Zeiten, erzeugt von `tools/build.py`), `code/mix.py`, `code/seq2.mjs`, `code/shots.mjs`.
- Kein Zeit-Stauchen mehr nötig: Zeilen werden direkt hintereinander gelegt (Lücken 0,2–0,3 s), Szene läuft in Videozeit. Untertitel = ElevenLabs-Wort-Zeitstempel, auf Energie-Einbrüche im Audio eingerastet.
