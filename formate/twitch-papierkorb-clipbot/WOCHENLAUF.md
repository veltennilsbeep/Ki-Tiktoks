# Twitch Papierkorb – Wochenlauf (seit 13.12.2026)

Fokus: **Timgioh** (twitch.tv/timgioh). Läuft lokal auf Nils' PC (`D:\Projekte\Ki Tiktoks\Clipbot`, Wächter über `auftrag.txt`). Details zum Clipbot: Skill `twitch-papierkorb-clips` und Projekt-Dokument `claude/clipbot-ablauf.md`.

1. Clips einer Woche (Mo–So) vorbereiten, ohne Titel:
   `befehl --vorbereiten 30 --streamer timgioh --von JJJJ-MM-TT --bis JJJJ-MM-TT --alle --min-dauer 20 --ohne-titel`
2. Vorschaubilder + Transkripte prüfen, in `warteschlange/hooks.json` Layout setzen, Schwaches mit `auslassen: true` raus. `rendern` → `fertig/vorschau/timgioh_<clipid>.mp4` (ohne Titel, Arbeitsdateien bleiben für das finale Rendern).
3. Nils Studio: Vorschauen (540×960) als `twitch/<name>.mp4` + `twitch.json` veröffentlichen (publish_files, patch). Nils wischt durch: Umsetzen/Abgelehnt, Titel, „Was stört dich?“ → DB `twitch/<clip-id>`.
4. Nach Nils' Bewertung: abgelehnt → `auslassen: true`; umsetzen → `hook` = Nils' Titel, `ohne_titel: false`, Wünsche aus `stoert` umsetzen; `rendern` → `fertig/`. Upload YouTube Studio, 1 Video pro Tag 12:00.

## Look-Regeln (Nils, 13.12.2026)
- **Facecam = oberes Drittel** (`FACECAM_H = 640`, Nils 13.12. nachmittags; 860 war zu groß/zu weich). Pro Clip änderbar mit `cam_hoehe`.
- **Tim immer mittig und groß:** Der Clipbot sucht sein Gesicht in der Facecam-Box (`gesicht_in_cam`, Median über 30 Bilder) und zoomt so, dass das Gesicht ~42 % der Facecam-Höhe füllt (`GESICHT_ANTEIL`). Ohne Treffer: ganze Box. Abschalten pro Clip: `kein_zoom: true`. Facecam-Box ein paar Pixel nach innen setzen, sonst blitzt der weiße Overlay-Rahmen durch (GTA `[0.022,0.12,0.248,0.35]`, Mario Kart `[0.755,0.015,0.985,0.245]`, PS5-Menü `[0.024,0.055,0.281,0.29]`).
- Facecam im **fertigen** Video per Real-ESRGAN `realesrgan-x4plus` hochskaliert (deutlich schärfer, ~8 min pro Clip auf Nils' PC, Ausgabe dann 30 fps). Vorschauen ohne KI (nur Lanczos + leichtes Schärfen). `realesr-animevideov3` ist schnell, sieht bei Gesichtern aber wie Plastik aus → nicht nehmen.
- **Keine Wort-Untertitel** (`UNTERTITEL = False`), nur der große Titel.
- **Titel (Nils, 13.12. nachmittags):** Nils schreibt den Titel selbst. **Wörtlich übernehmen**, nur Rechtschreibung/Groß-Klein korrigieren (z. B. „Gta“ → „GTA“), nicht umformulieren. Emojis ⁉️💀😂 hängt der Clipbot hinten an die letzte Zeile.
- Titel **höchstens 3 Zeilen**, **schmal** (max. 780 px breit, `TITEL_MAX_BREITE`), Wörter ausgewogen verteilt, kein einzelnes Mini-Wort allein in einer Zeile (dann lieber kleinere Schrift).
- Titel sitzt als **Trennlinie** auf der Naht zwischen Facecam und Gameplay: ragt nur leicht (45 px, `TITEL_UEBERLAPP`) in die Facecam, Rest im Gameplay.
- Arbeitsdateien bleiben nach dem fertigen Rendern erhalten (`fertig` in hooks.json); neue Fassung = `fertig` löschen + `rendern` (KI-Facecam wird wiederverwendet).
- `inhalt` so wählen, dass der Rand der Facecam unten nicht ins Bild ragt (Ausschnitt ist bei 860er Facecam ca. 1100 px breit).

## Titel & Upload (Nils, 13.12. abends)
- Titel: insgesamt höchstens 3 Zeilen. Passt der Text in 2 Zeilen → ⁉️💀😂 als eigene 3. Zeile darunter; braucht er 3 Zeilen → Emojis hinten an der 3. Zeile. Kleiner als früher (72→44 px), max. 860 px breit. Titel beginnt **genau unter der Facecam-Linie** (`TITEL_UEBERLAPP = 0`).
- Schneiden: `"von": 15` in hooks.json schneidet die ersten 15 s weg.
- **Losschicken:** Knopf „Zur Produktion losschicken“ unten im Twitch-Bereich von Nils Studio → DB `twitch_auftrag/aktuell` (`status` losgeschickt → produktion → eingeplant, `woche`, `info`, `zeit`). Claude setzt den Status beim Produzieren/Einplanen weiter.
- **Upload-Takt:** jeden Tag **18:00** ein Video (YouTube, Öffentlich geplant). Zu wenige Clips → auf alle 2 Tage verteilen; zu viele → Warteschlange, neue Woche hängt sich hinten an. Plan steht in `upload_plan.json` (Clipbot-Ordner).
- Woche 30.11.–06.12. (7 Clips): Mo 14.12. Spielstand, Di 15.12. Flugzeug, Mi 16.12. Julia verschluckt sich, Do 17.12. Marli, Fr 18.12. Mario Kart gemobbt, Sa 19.12. Discord gemutet, So 20.12. eifersüchtig auf Lucia. Nächste Woche ab Mo 21.12. 18:00.
