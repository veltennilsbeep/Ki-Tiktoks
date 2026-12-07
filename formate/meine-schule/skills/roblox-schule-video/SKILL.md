---
name: "roblox-schule-video"
description: "Verfilmung für Nils’ TikTok-Format „Meine Schule …“ (Ronblox): Roblox-Block-Avatare, große realistische Schule, hell und satt (nicht cartoonig), Kamera im 1,5-s-Takt, Stimme, drei Musik-Tracks (numbers, fallen_down, cry) mit Wechseln, SFX, Untertitel, Prüfungen, Export. Nutzen, sobald ein Schul-Skript umgesetzt wird."
---

# „Meine Schule …“ – Video bauen

Setzt ein Skript aus **roblox-schule-skript** (Master-Fassung: `formate/meine-schule/BAUKASTEN.md`) als fertiges 9:16-Video um. Look, Avatare und Regie stammen aus „In dieser Stadt“ (Skill in-dieser-stadt-roblox). Bei Widersprüchen gilt dieser Skill. Ergebnis ist immer ein fertig exportiertes MP4 plus Quellcode im Repo.

**Messlatte (Nils, 07.12.):** Die Leuchtturm-Folge (`formate/meine-schule/folgen/2026-12-07-leuchtturm/`) hat Nils zu 100 % abgesegnet. Machart, Tempo, Untertitel, Prüfungen so beibehalten.

## 0. Eingabe
Die vier Variablen (VARIABLE 1 Voice-over wortgenau, 2 Welt/Orte, 3 Charaktere, 4 Szenennotizen + Musik-Abschnitte). Kleinigkeiten selbst entscheiden und als „Annahme“ markieren. Wortlaut von Variable 1 nie ändern.

## 1. Code-Basis = neueste Folge als Vorlage
Neue Folge = neuer Ordner `formate/meine-schule/folgen/<datum>-<thema>/`, die neueste Folge kopieren (Stand 07.12.: Leuchtturm):
- `src/engine.js` (Licht-Modi, Post, Grading), `src/avatar.js` (inkl. `raincoat`, `sweater`, `coat`, `glasses`, Posen), `src/faces.js`, `src/hair.js`, `src/clothes.js`, `src/tex.js` (prozedurale Texturen, `label()` für Schilder)
- `src/world_<ort>.js` (Welt + Figuren + `reset()`), `src/video_<ort>.js` (Shot-Plan pro Satz), `video.html`
- `scripts/vrender.mjs`, `vstill.mjs`, `contact.py`, `flimmer.py`, `browser.mjs`
- `<ort>/cut_voice.py`, `check_cut.py`, `snap_sync.py`, `check_sync.py`, `captions.py`, `mix.py`, `export.sh`
Harte Regeln: keine echten Roblox-Assets, kein Roblox-Logo, keine KI-Generatoren fürs Bild, deterministisch rendern.

## 2. Welt: das Schulkonzept sichtbar machen
- **Erste Einstellung zeigt das Schulkonzept** (Totale der Schule am Ort, oder das System auf einen Blick: Villa neben dem Schulhof und Karton im Fahrradkeller, Kinder mit Superkräften in der Luft …). Schulname auf einem Schild.
- Jeder Ort aus dem Skript wird so gebaut, wie er in echt aussähe, und die Welt wird in alle Richtungen gefüllt. Innenräume weit weg (x ≥ 300), außer man soll durch die Fenster die Welt sehen (dann echte Fensteröffnungen in der Wand).
- Übertriebene Requisiten fürs Konzept (Geldstapel, goldene Pulte, Pool mit Rutsche, Drachen, Monster-Mitschüler aus Kit-Blöcken mit Hörnern/Zähnen).

## 3. Look: hell, satt, realistisch – nicht cartoonig (Nils, 07.12. 18:25)
Die Zielgruppe ist jung, aber die Welt soll sich **echt** anfühlen („dass man in der Welt ankommt“). Tauben v1 wurde kritisiert: kleines buntes Haus als Schule, einzelne bunte Häuschen auf einer Grasfläche, alles knallbunt → wirkte schnell gebaut und unrealistisch.
- **Schule groß und realistisch:** mehrstöckiger Bau (3–4 Etagen, 40–70 m breit, Flügel/Anbauten), Fassade eher **weiß/hellgrau**, Fensterreihen mit Rahmen und Fensterbänken, Eingang mit Vordach, Treppe, Fahrradständer, Flachdach mit Technik/Geländer. **Schulname in bunter Schrift** groß an der Fassade. Nur kleine Schulen, wenn das Konzept es verlangt.
- **Gelände:** Schulhof mit Bänken, Bäumen, Mülleimern, Laternen; Sportplatz mit Rasen + Laufbahn; z. B. **oranger Basketballplatz** – Farbflächen intensiv, aber realistisch.
- **Umgebung dicht und echt:** Straßen mit Gehwegen, Bordsteinen, Zebrastreifen, Laternen, Autos, Bäumen; **Häuserblocks** (Mehrfamilienhäuser 3–6 Etagen, Reihenhäuser, Läden mit Schildern), Kirche/Rathaus als Landmarke, weiter hinten Hochhäuser/Hügel. **Keine Leerflächen**, keine verstreuten Einzelhäuser auf Gras.
- **Farben:** Sättigung allgemein etwas hoch (`sat` ~1.15–1.2), helles Tageslicht, aber Hauptflächen in realistischen Tönen (Weiß, Grau, Backstein, Grün); kräftige Farben nur als Akzente (Schrift, Sportplätze, Kleidung, Fest-Deko).
- Gefühle groß zeigen (Gesichter, Posen), Shake bei harten Momenten. Nacht/Nebel nur, wenn die Story es verlangt.

### Charaktere: viel Mühe ins Design (Nils, 07.12.)
Jede Hauptfigur bekommt ein durchdachtes, wiedererkennbares Outfit mit 2–3 Details (Jacke über Shirt, Print, Kappe/Stirnband/Haarspange, Brille, Rucksack, Sneaker-Farben, Uhr) und eine Silhouette, die man sofort unterscheidet. Farbe passend zur Rolle (Ich am auffälligsten). Vor dem Video ein **Figuren-Kontaktblatt** (alle Figuren nebeneinander, vorn + 3/4) rendern und prüfen. Nebenfiguren ebenfalls abwechslungsreich (nicht alle im selben Shirt).
**Nach Tauben v2 (Nils, 07.12. abends): noch detaillierter, coolere Kleidung.** Streetwear-Look statt Grundfarben-Blöcke: Sneaker mit weißer Sohle + Farbakzent, Jacken mit Reißverschluss/Kapuze/Ärmelstreifen/Print, Hosen mit Taschen/Umschlag, Caps (auch verkehrt), Ketten, Beanies, Muster (Karo, Camo, Farbblöcke), Logos/Patches, Frisuren mit mehr Form. Pro Hauptfigur mind. 4–5 Details.

## 4. Inszenierung
- Was der Erzähler gerade beschreibt, ist groß im Bild. Gags brauchen den Schnitt auf die Reaktion (Nahaufnahme).
- Bei Grusel-Szenen: Bedrohung nur in Teilen, einmal ganz. Verschwinden nicht zeigen (Schwarzbild, Wolke, Spur).
- Gepflanzte Hinweise kurz, aber klar ins Bild setzen.
- Rückblenden sepia (`sep` 0.7–0.85).

## 5. Avatare, Posen, Sprechen
6-Block-Avatare, Hierarchie `root → hip → upper → Rumpf, Arme, Kopf`, Kinder `scale 0.85`, Erwachsene 1,0. Sitzen: `root.y = Sitzhöhe − 1,5·S·scale`, Pose `sit` (+ `desk`). Mund per `setMouthOpen` beim Sprechen. Profil-Aufnahmen vermeiden (Decal-Gesichter brauchen eine Kamera von vorn bis ca. 35° seitlich). Kleidungswechsel als zweite Spec.

## 6. Kamera
9:16, FOV 42–56, **ca. 1,5 s pro Einstellung, nie über 2,0 s**, pro Einstellung eine ruhige Bewegung, harter Schnitt auf einen deutlich anderen Winkel, erste Einstellung ab Bild 0 in Bewegung. UI-Zonen frei halten (unten ~20 %, rechts). Optionen mit `k` (Blitz, `dark`, Shake) immer als Funktion `k => ({…})` übergeben, sonst ist `k` beim Aufbau undefiniert.

## 7. Stimme, Musik, SFX, Untertitel
- **Stimme (Nils, 06.12.):** ElevenLabs „Adam – Dominant, Firm“ (`pNInz6obpgDQGcFmaJgB`, `eleven_v4`), ein Take, **ohne Pitch**. Tags: `[confident, punchy narrator]` am Anfang, für lustige Folgen auch `[excited]`/`[playful]`, `[whispering]`/`[quietly]` für leise Stellen, danach wieder narrator, `[softly]` für traurige Teile. Kosten vorher mit `estimate_only` prüfen (~1.800 Credits für 276 Wörter).
- **Download:** über den Downloader (`downloads/auftraege/<name>.json`, siehe CLAUDE.md), nie BAT-Dateien. Links laufen nach ein paar Stunden ab, deshalb sofort beauftragen.
- **Timing:** Scribe (`creative_transcribe_audio`, `connect_from` = Sprach-Knoten) → `plan/scribe.txt` → `plan/timeline_lang.json` (Satzende auch bei `:`). Pausenliste **frisch** erzeugen (`silencedetect n=-42dB:d=0.09`), `cut_voice.py` (eng schneiden, atempo 1,1), **`check_cut.py` Pflicht**, dann `snap_sync.py` (Satzanfänge auf den echten Spracheinsatz) und `check_sync.py` (Ziel: 0 Sätze > 0,08 s daneben).
- **Musik (Nils, 07.12.):** drei Tracks in `formate/meine-schule/musik/`, frei kombinierbar, auch innerhalb einer Folge:
  - `numbers.mp3`: neutral/lustig/positiv, besonders für Anfänge und lustige Folgen
  - `fallen_down.mp3`: nur etwas melancholischer als Numbers (nicht traurig, nicht gruselig)
  - `cry.mp3` (Cigarettes After Sex – „Cry“): **für wirklich traurige Momente** – immer nehmen, wenn es traurig wird
  In `mix.py` die Liste `MUSIK = [(Datei, Start, Ende, Songstart, Blende rein, Blende raus, Ziel-LUFS), …]` setzen. Überblendungen 0,5–1,5 s überlappen lassen. Jeder Abschnitt wird einzeln exakt auf sein Ziel gemessen. Ziel −26 LUFS (Stimme −16), **`cry` −27 LUFS**. `mix.py` gibt den Abstand Stimme ↔ Musik pro Abschnitt aus. **Nie unter 10 dB** (Nils’ feste Regel), bei Fremdmusik besser 12 dB+.
  - **YouTube-Risiko:** „Fallen Down“ (Cover) wurde bei zu lauter Musik gesperrt. „Cry“ ist eine Original-Aufnahme eines Labels, Content ID erkennt solche Songs oft auch leise. Nach jeder Folge mit `cry` im Lernlog festhalten, ob YouTube sie sperrt; bei Sperre `cry` nur noch für TikTok verwenden und Nils Bescheid geben.
  - `studio/werkzeuge/musikpegel.py` funktioniert nur, wenn `fallen_down` ab Sekunde 0 durchläuft. Sonst gilt die Abschnitts-Messung aus `mix.py` (am fertigen Video zusätzlich Gesamt-LUFS/TP prüfen).
  - Musik am Ende ≤ 0,3 s ausblenden, Video endet mit dem letzten Wort.
- **SFX:** nur echte Aufnahmen (Mixkit/Pixabay/Nils’ Bibliothek `shared/sound-effects/` mit `index.txt` pro Ordner), nie ElevenLabs-SFX. In den Folgen-Ordner `sfx/` kopieren und `sfx_quellen.txt` schreiben. Keine rauschenden Atmos (Wind, Regen, Feuer) unter der Stimme, nur einzelne Ereignisse. Peak-normiert (−6 dBFS), kein loudnorm auf SFX. SFX dürfen dumpf gefiltert werden, die Stimme nie.
- **Untertitel:** genau ein Wort pro Einblendung, Poppins Bold ~100 px, weiß mit schwarzer Kontur, Pop-Animation, Schlüsselwörter gelb (`KEY` in `captions.py` pro Folge neu), kein Titel-Schriftzug.

## 8. Bekannte Fallen
- `parent.add(x).scale/rotation/position` verändert die Elterngruppe. Vor jedem Render: `grep -nE "\.add\([^;]*\)\)\.(scale|rotation|position|visible)" src/*.js` muss leer sein.
- Objekte in verschobenen Gruppen mit lokalen Koordinaten platzieren.
- Fenster brauchen echte Öffnungen. Glas mit `transparent` + `depthWrite: false`.
- Kameras nie in Wänden, unter Treppen, in Köpfen. Bei Wendeltreppen ein offenes Treppenauge bauen.
- **Lichtkegel als Kegel-Mesh:** Textur-Verlauf muss an der Spitze hell und zum Ende hin transparent sein, sonst erscheint ein heller „Mond“-Kreis. Den rückwärtigen Kegel ausblenden, wenn die Kamera auf dieser Seite steht.
- Starke Lichtquellen nah an Gesichtern (Lampe, Aufheller) überbelichten schnell. Aufheller 0,6–1,5, Lampenlicht ~35.
- Große Sprites (Glow/Halo) nicht nah vor die Kamera, sonst wird das ganze Bild weiß.
- Requisiten, die in einer Einstellung skaliert werden, in jeder Einstellung zurücksetzen (`reset()` oder explizit).
- Flimmern vermeiden (Schichten ≥ 3 cm).

## 9. Ablauf und Rendern
1. Skript + Musik-Plan prüfen, Ordner anlegen, Voice-over beauftragen (Downloader), Welt bauen, während die Stimme lädt.
2. Schnitt + Timing (Abschnitt 7), dann Shot-Plan: pro Satz eine Liste von Einstellungen, Anzahl ≈ aufrunden(Satzdauer / 1,9).
3. **Prüfdurchgang 1:** `node scripts/vstill.mjs out/vt shots 360 640` → Kontaktblatt (`scripts/contact.py`), alle Einstellungen ansehen, Fehler beheben, betroffene mit `idx:…` neu prüfen.
4. Rendern **720×1280** mit **genau 2 Workern** (`scripts/vrender.mjs` je Hälfte, `nohup … &`, mit `sleep` im Vordergrund warten). Ca. 0,7–0,8 Bilder/s zusammen, 76 s ≈ 45–50 min. Drei Worker auf 2 Kernen sind langsamer. Während des Renders: SFX, Mix, Untertitel, Texte.
5. Export: `export.sh` (Lanczos + leichtes Unsharp auf 1080×1920, CRF 18, AAC 48 kHz, faststart, `-t` = letztes Wort + 0,25 s).
6. MP4-Kontaktblatt (1 Bild/s) ansehen, Fehler-Einstellungen löschen und nur diese Bildbereiche neu rendern (vrender überspringt vorhandene Bilder).
7. **Prüfdurchgang 2:** Hook-Standbilder, `scripts/flimmer.py` (Schwarzbilder, Einzelbild-Ausreißer), Gesamt −14 LUFS / TP −1, Musikabstand, Ende ≤ 0,3 s nach dem letzten Wort, Datei < 95 MB. Alles in `PASSLOG.md`, nie Prüfungen melden, die nicht gemacht wurden.
8. Upload ins Repo `ki-tiktoks-uploads`: **vorher `git fetch` + `git reset --hard origin/main`** (nie `--soft`, sonst werden fremde Videos mit gelöscht), nur die eigene Datei hinzufügen, nach dem Push `git show --stat HEAD` prüfen (nur 1 Datei).

## 10. Checkliste
- [ ] Schulkonzept in der ersten Einstellung sichtbar, Schulname zu sehen
- [ ] Große realistische Schule, dichte Umgebung ohne Leerflächen, satte aber nicht cartoonige Farben, Gesichter lesbar
- [ ] Figuren-Kontaktblatt geprüft, jede Hauptfigur mit eigenem Design
- [ ] Kamera ≤ 2,0 s pro Einstellung, Ø ~1,5 s
- [ ] Adam ohne Pitch, `check_cut.py` + `check_sync.py` bestanden
- [ ] Musik nach Musik-Plan, jeder Abschnitt ≥ 10 dB unter der Stimme, SFX echte Aufnahmen
- [ ] Untertitel 1 Wort, Schlüsselwörter gelb, kein Titel-Schriftzug
- [ ] Kein `add(...).transform`-Fehler, kein Flimmern, keine Schwarzbilder
- [ ] Beide Prüfdurchgänge in PASSLOG, Projekt komplett im Repo (kein MP4/WAV)
