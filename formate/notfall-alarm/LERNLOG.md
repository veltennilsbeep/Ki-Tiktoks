# Lernlog Notfall-Alarm

## Folge 1 „Die Arztpraxis“
**v1 (06.12.)** – Nils: Sounds und Musik „richtig stark“ → Ton-Rezept festgeschrieben in `PRODUKTION.md`.
Probleme v1: Stimmen eine Zeile zu früh (atrim nach amix schnitt die Vorlauf-Stille weg → `apad` + `-t`), Untertitel als ganze Zeile, alle gleich weiß, Plakat der echten Ärztin nicht klar als Frau erkennbar, Kassenbon-Ende passte nicht zum Format.

**v2 (06.12.)** – umgesetzt:
- Nils’ Nachrichten-Sound bei jeder Nachricht + Schluss-Karte.
- Ben liest jede Nachricht komplett mit der Monolog-Stimme vor (ersetzt die Gedanken-Zeilen direkt nach der Nachricht).
- Untertitel Wort für Wort mit kleinem Pop, Farbe pro Sprecher (Empfang türkis, Lea rosé, Ärztin lavendel, Ben hellblau).
- Plakat: blonde, schulterlange Haare, Brille, Lippenstift; 3D-Ärztin mit blondem Bob.
- Ende: Notification „Wem vertraust du? A Dr. Hartmann / B Der Nachricht“, von Ben vorgelesen, Video endet 0,3 s nach dem letzten Wort.
- Stimme ohne Filter/Hall (neue Regel „Stimme nie dumpf filtern“).

**v2-Feedback (06.12. abends)** – Nils: Sound gut integriert. Aber: Anfang braucht Bewegung (Kamera erst in die Praxis, dann runter aufs Handy); überall kleine Lücken, in denen nur gewartet wird (z. B. nach dem Zurücksetzen 3 s bis Lea redet) → alles Schlag auf Schlag; bei 1:13 sah man die Ärztin hinter der Trennwand; Ärztin hätte schon fast oben sein sollen; Untertitel nicht ganz bündig; Grafik schärfer/detailreicher.
**v3** – Kamera-Hook, Lücken gestrafft (100 s → 80 s), Ärztin schon auf der Treppe und vorher unsichtbar, Wand ergänzt, Untertitel an Audio-Onsets ausgerichtet, schärferes Downsampling (2×2-Box + Unschärfemaske), JPEG 97, crf 16.
