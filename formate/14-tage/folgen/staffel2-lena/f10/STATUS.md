# F10 Tanzen – Stand (Lauf B, 23.12. morgens)

**Vorgebaut, Stimme fehlt** (ElevenLabs-Abo „past_due“, Zahlung offen). Ziel-Slot: 24.12. 18:00 (noch frei in Metricool).

Fertig:
- `src/wohnzimmer.js` (neu, WX = −200): Sofa, Sideboard + TV, Bücherregal, **echter Spiegel (Reflector)**, Musikbox, Fenster mit Vorhängen (nacht) / leuchtenden Gardinen (morgen) – kein Blick nach draußen.
- `src/video_f10.js` + `video10.html`: alle 25 Sätze mit Shots (Staubsauger-Walzer, Siegestanz + Brösel guckt, lebensgroßer Papp-Jonas aus Foto + Umzugskarton (kippt um), Tanzschule „Taktgefühl“ mit Tanzlehrer (grauer Schnurrbart), 1-2-autsch, 7× auf den Fuß, Nacht im Wohnzimmer, Drehung am Morgen, Brösel jagt den Schwanz, Vorher/Nachher, Regler 77 → 83, Spiegel: blass + Wimpern, Abstimmung MAKE-UP/NÄGEL mit Hervorhebung).
- `f10/plan/timeline.json` = **vorläufig** (`scripts/provisional_tl.py 10`, Tempo wie F8 → ~62 s).
- `f10/mix.py` mit allen SFX-Cues (läuft mit `--novo` ohne Stimme), cut_voice/check_cut/snap_sync/check_sync/export.sh aus F9.
- 3 Prüfrunden mit Stills (Kameras, Figuren-Blickrichtung, Papp-Rückseite, Spiegel, Tanzschule innen).

Wenn ElevenLabs wieder geht:
1. Stimme aus `f10/SKRIPT.md` (Richard LDCdGI9VBV7e0FNytPbb, eleven_v4, 1 Take) → Downloader → `audio/voiceover_f10_raw.mp3`, Wortzeiten → `f10/plan/scribe_words.json` → `python3 scripts/prep_episode.py 10` (ersetzt die vorläufige Timeline).
2. Unter 60 s → einen Satz ergänzen. Dann Stills erneut prüfen (Timing der Wort-Labels), `cd f10 && python3 mix.py`, HQ-Render (1 Worker, ~9 h).
