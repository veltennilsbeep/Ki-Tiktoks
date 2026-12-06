# Lernlog: tier-doku

Wird von der täglichen Analyse (studio/ABLAUF.md, Abschnitt A) fortgeschrieben.

## Zahlen pro Video
| Datum | Titel | Plattform | Views | Ø Wiedergabe | Ganz/Weiter | Notiz |
|---|---|---|---|---|---|---|
| 2026-11-30 | Igel (Milch) | TikTok | 93 | – | – | Stand 05.12. |
| 2026-12-01 | Kampffisch (Glas) | TikTok | 86 | – | – | Stand 05.12. |
| 2026-12-02 | Meerschweinchen (allein) | TikTok | 83 | – | – | Stand 05.12. |
| 2026-12-03 | Kaninchen (Käfig) | TikTok | 92 | – | – | Stand 05.12. |
| 2026-12-04 | Schildkröte (Kühlschrank) | TikTok | 94 | – | – | Stand 05.12. |
| 2026-12-05 | Elefant (verrücktes Tier, 91 s) | TikTok | 143 | noch nicht da | noch nicht da | 19 Likes, 1 Share nach ~13 h (Stand 06.12. 06:00) – schon über allen Haustier-Folgen |
| 2026-12-03 | (Kanal gesamt) | YouTube | 49.840 Kanal-Aufrufe an einem Tag | – | – | Metricool-Kanalwert 03.12., 141 Likes – das ist der virale Tag; Abos 268 → 411 (04.→06.12.) |

## Erkenntnisse
- 06.12. (Analyse): Metricool bestätigt Nils: YouTube-Kanal hatte am 03.12. **49.840 Aufrufe an einem Tag**, Abos 268 → 411 in zwei Tagen. TikTok bleibt Nebenschauplatz (~90 Views). Elefant hat auf TikTok nach 13 h schon 143 Views (+50 % ggü. Haustier-Folgen) – YouTube-Zahl entscheidet, ob Spezial-Tiere öfter kommen; die fehlt noch. Heute Katze wie geplant (normales Tier).
- 05.12.: TikTok (Metricool): alte Haustier-Folgen ~83–94 Views. **Achtung: Metricool liefert für diese Brand keine YouTube-Daten (leer)** – laut Nils laufen die normalen Folgen auf YouTube sehr gut, eine ist viral gegangen, die letzte hat sehr gute Metriken. Mein Morgen-Urteil „Haustiere ziehen nicht“ war deshalb falsch. YouTube-Zahlen künftig über YouTube Studio holen (ABLAUF C4), bevor ein Format umgebaut wird.

- 06.12. (Produktion Katze): Zurück zum normalen Haustier, aber mit dem Bau-Anteil der Spezial-Folgen (8 animierte Bauten) und mehr Gags pro Stufe (Sofa wird in Sisal gewickelt, 80-€-Bett vs. Karton, 3-Uhr-Nachtszene). Payoff als Frage („Wie viele Katzenklos? Zwei.“) – testen, ob die Frage am Ende mehr Kommentare bringt. Neue Welt: Wohnung 1. Stock mit Balkon (wiederverwendbar für Hund, Hamster, Wellensittich). 88 s, endet 0,27 s nach dem letzten Wort.

## Nils’ Feedback
- 05.12.: Pinguin (v2, Riesen-Iglu) auf „stopp“ – bleibt Reserve und wird nur hochgeladen, wenn der Elefant gut läuft. Nicht eingeplant (Upload-Lauf 05.12. 18:10).

- 06.12. (Chat, Katze v1): Flackern an mehreren Stellen (Box am Anfang, Fenster, Netz); Katze sah nicht wie eine Katze aus; Transportbox muss innen hohl sein (Katze kam „aus einer Fläche“); Katze hing nicht an der Gardine, sondern davor in der Luft; Zimmer ohne Decke wirkt unrealistisch → Decke zeigen. **Soundeffekte: nur noch Plopp, wenn etwas gebaut wird/aufploppt – alle anderen SFX (Miau, Kratzen, Holz, Klick, Wasser, Whoosh …) weglassen.** → v2 im Chat umgesetzt.

## Skill-Vorschläge (noch nicht gespeichert)
- tier-doku-video: Abspann nicht mehr 1,5–2 s stehen lassen – Video endet ≤ 0,3 s nach dem letzten Wort (CLAUDE.md-Regel 05.12.), Musik nur in den letzten 0,3 s ausblenden. In der Timeline DURATION = letztes Wort + 0,3.
- tier-doku-skript: Regel „ab 30.11. nur verrückte Tiere“ zurücknehmen → Standard wieder normale Haus-/Gartentiere (Stil Folgen 01–05), verrückte Tiere nur gelegentlich als Test. Bauten pro Folge dürfen trotzdem sauber animiert bleiben.
- tier-doku-video (06.12., Nils): SFX nur noch „pop“ auf Bau-/Aufplopp-Momente, keine anderen Effekte. Flacker-Check per Skript (zeitliche Ausreißer-Pixel je Sekunde, `flick2.py` im Katze-Ordner) statt nur Helligkeits-Check; feine Muster (Netze, Gitter, Streifen-Texturen) grob halten, nichts bündig/koplanar (auch Fensterbank ↔ Fensterloch), Bau-Teile erst ab Skalierung 0,03 zeigen. Innenräume mit Decke + vollen Wänden, wenn die Kamera im Raum ist (Puppenhaus-Schnitt nur für Totalen von oben). Behälter, aus denen Tiere kommen, immer hohl bauen.
- tier-doku-video: Fahrzeuge nie mit aufgemaltem Gesicht/sichtbarem Fahrer, Scheiben spiegelnd. Große Abschluss-Bauten nicht wiederholen (Straßenhalle gab es schon beim Elefanten).
