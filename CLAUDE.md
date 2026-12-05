# KI-TikToks – Arbeitsregeln für Claude

**Der Nutzer heißt Nils.** Immer mit „Nils“ ansprechen, nie mit „Ian“ (alter Name, steht noch in manchen Skills).

Nils’ Produktions-Repository für alle Kurzvideo-Formate (TikTok, YouTube Shorts). Nils spricht Deutsch, locker, duzt.

## Aufbau
- `formate/<format>/` – ein Ordner pro Format, Struktur wie in Nils’ Original-Ordner `D:\Projekte\Ki Tiktoks\`.
  - `folgen/<name>/` – komplette, lauffähige Projekte (src, lib/three, assets, scripts, plan, audio), aus den früheren `*_projekt.zip`.
  - übrige Unterordner (z. B. `Videos/06 Elefant/code`, `Superfest vd5/Code`, `level3/`) – Code und Audio älterer Folgen.
- `shared/sound-effects/` – gemeinsame SFX-Bibliothek (Mixkit/Pixabay, nach Folge sortiert). Zuerst hier suchen.
- `shared/texturen-3d/` – Poly-Haven-Modelle, -Texturen, HDRIs (`models/`, `textures/`, `hdri/`, `lib/`).

| Ordner | Format | Skills |
|---|---|---|
| wie-ueberlebst-du | „Wie überlebst du?“ | wie-ueberlebst-du-format, wie-ueberlebst-du-video |
| backrooms | Backrooms (Fahrstuhl) | backrooms-skript, backrooms-format, backrooms-fahrstuhl |
| in-dieser-stadt | „In dieser Stadt“ + „Meine Schule liegt …“ (Roblox) | in-dieser-stadt-*, roblox-schule-* |
| tier-doku | Tier-Doku | tier-doku-skript, tier-doku-video |
| frutiger-aero | Frutiger Aero / Zukunft | aero-zukunft-skript, aero-zukunft-video |
| erfindungen | Erfindungen bauen | erfindungen-skript, erfindungen-video |
| raum-design | Raum Design | raumdesign-skript, raumdesign-video |
| twitch-papierkorb-clipbot | Twitch-Clips → Shorts (läuft lokal auf Nils’ PC) | twitch-papierkorb-clips |

## Regeln
- Neue Folge = neuer Ordner `formate/<format>/folgen/<name>/`. Als Vorlage die neueste Folge desselben Formats kopieren.
- Nie committen: `.mp4`, `.wav`, `out/`, `frames/`, Zugangsdaten. Einzeldateien müssen unter 95 MB bleiben (GitHub-Grenze).
- Soundeffekte nie mit ElevenLabs erzeugen (Skill keine-elevenlabs-sfx).
- Vor jedem Upload mehrere Prüfdurchgänge: Standbilder ziehen und ansehen (Hook in den ersten 1–2 s, Licht, kein Flackern, Untertitel lesbar), Ton (Pegel, Sprache verständlich, Musik nicht zu laut).
- Fertiges Video: MP4 ins öffentliche Repo `veltennilsbeep/ki-tiktoks-uploads` (`videos/<id>.mp4`), Raw-URL an Metricool. Hochladen/Planen nur über den Metricool-Connector.
- **Tagesroutine, Dashboard, Feedback:** siehe `studio/ABLAUF.md`. **Spricht Nils im Chat über ein Video oder Format → Abschnitt E dort.** Lernlog pro Format: `formate/<format>/LERNLOG.md`.

## Grenzen der Cloud-Umgebung
- Die Shell erreicht GitHub und npm/pip, aber NICHT ElevenLabs-Downloads, Poly Haven, Mixkit, Pixabay. Deshalb liegen Assets hier im Repository.
- **Downloader (statt BAT-Dateien für Nils):** Für jede Datei von dort einen Auftrag `downloads/auftraege/<name>.json` committen und pushen:
  `{"dateien": [{"url": "https://…", "ziel": "formate/<format>/folgen/<name>/audio/voiceover.mp3"}]}`
  GitHub Actions (`.github/workflows/downloader.yml`) lädt die Dateien in ca. 1 Minute und committet sie. Danach `git fetch --depth=5 origin main:refs/remotes/origin/main && git merge --ff-only origin/main`. Ergebnis pro Datei in `downloads/erledigt/<name>.json`. Erlaubte Hosts: elevenlabsusercontent.com, elevenlabs.io, polyhaven, mixkit, pixabay. Ziel nur unter `formate/` oder `shared/`, max. 95 MB. ElevenLabs-Links laufen nach ein paar Stunden ab, also sofort beauftragen.
- Nicht im Repository (über 95 MB, liegen nur auf Nils’ PC): Backrooms-Rohmodelle `arachnid-character.zip`, `async-backrooms-hazmat.zip`, `Yasu's_Backrooms_Material_Pack_v1.0.zip`; `Erfindungen bauen Format\3D Objekte\Blender.zip`; Poly-Haven-Bäume `fir_tree_01`, `pine_sapling_medium`, `pine_tree_01` (.bin).
