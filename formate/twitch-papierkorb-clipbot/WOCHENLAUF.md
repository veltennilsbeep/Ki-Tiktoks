# Twitch Papierkorb – Wochenlauf (seit 13.12.2026)

Fokus: **Timgioh** (twitch.tv/timgioh). Läuft lokal auf Nils' PC (`D:\Projekte\Ki Tiktoks\Clipbot`, Wächter über `auftrag.txt`). Details zum Clipbot: Skill `twitch-papierkorb-clips` und Projekt-Dokument `claude/clipbot-ablauf.md`.

1. Clips einer Woche (Mo–So) vorbereiten, ohne Titel:
   `befehl --vorbereiten 30 --streamer timgioh --von JJJJ-MM-TT --bis JJJJ-MM-TT --alle --min-dauer 20 --ohne-titel`
2. Vorschaubilder + Transkripte prüfen, in `warteschlange/hooks.json` Layout setzen, Schwaches mit `auslassen: true` raus. `rendern` → `fertig/vorschau/timgioh_<clipid>.mp4` (ohne Titel, Arbeitsdateien bleiben für das finale Rendern).
3. Nils Studio: Vorschauen (540×960) als `twitch/<name>.mp4` + `twitch.json` veröffentlichen (publish_files, patch). Nils wischt durch: Umsetzen/Abgelehnt, Titel, „Was stört dich?“ → DB `twitch/<clip-id>`.
4. Nach Nils' Bewertung: abgelehnt → `auslassen: true`; umsetzen → `hook` = Nils' Titel, `ohne_titel: false`, Wünsche aus `stoert` umsetzen; `rendern` → `fertig/`. Upload YouTube Studio, 1 Video pro Tag 12:00.
