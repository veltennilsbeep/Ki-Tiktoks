# Tier-Doku: Rettungs-Reihe „Tiere retten“ (feste Vorgabe von Nils, seit 19.12.2026)

**Gilt für JEDES neue Tier-Doku-Video, auch in den automatischen Morgen-Läufen.** Geht den Skills `tier-doku-skript` und `tier-doku-video` vor:
Hook „Dein X braucht KEIN …“, eine neue Welt pro Folge und die 3D-Split-Abfrage (`poll3d`-Bühne) gelten **nicht mehr**.
Was die Skills sonst sagen (Engine, Outline-Look, Bau-Animationen, Schnitt-Zeit, Prüfungen, Render-Qualität), gilt weiter.

**Vorlage = die fertige Folge `formate/tier-doku/folgen/2026-12-18-frettchen-rettung/`** (Nils: „gefällt mir richtig gut“, besonders, wie die anderen Tiere eingebunden sind, z. B. die Röhre über das Terrarium).
Neue Folge = diesen Ordner kopieren und weiterbauen (`code/tierheim.js`, `rettung_timeline.js`, `page_template.js` → `rettung_page.js`, `mix_rettung.py`).

## 1. Ablauf einer Folge
1. **Intro (~4,5 s), Lootbox:** Text: „Ihr habt kommentiert, und das gerettete Tier ist ein/eine **X**.“ Der Name fällt im **ersten Satz** (Hook).
   - Der Karton ploppt mit Rauch auf, fällt ~5 cm, rappelt sofort und bläht sich auf. Die Löcher glühen, oben drüber ploppen Kommentar-Blasen auf (echte Top-Kommentare aus der Abstimmung, sonst kurze, neutrale Platzhalter).
   - **Trommelwirbel schon unter der Stimme** (ab „und das gerettete Tier ist“). **Knall genau auf dem Tiernamen**: Deckel fliegt, Lichtstrahlen, Konfetti, Name groß in Gold + „GERETTET!“.
   - Gleich danach rauscht alles außer dem Tier mit **Bewegungsunschärfe nach links** weg, das Tierheim-Zimmer kommt von rechts. Das Tier wird sauber aus dem Karton gehoben, der Karton verschwindet, das Tier fällt ~30 cm auf den Boden (Staubring).
   - Dazu sagt die Stimme schon „Es zieht in dein Tierheim. Doch …“ – **keine Pause nach „Tierheim“** (Nils: da schalten die Zuschauer ab). Keine Stille einfügen.
   - Die Zeiten in `rettung_timeline.js` (`C`) hängen an den Wortzeiten (`WCUT[9]` = Tiername, `C.MAIN` = erstes „Doch“) – bei neuem Text die Indizes anpassen.
2. **Hauptteil: Problem → Lösung**, immer „Doch … Also …“, sachlich gebaut, je Bau ein Name („Das ist die Tunnelbahn.“).
   - **Das neue Tier muss mit den Tieren leben, die schon im Tierheim sind** (Symbiose). Mindestens 2–3 Probleme entstehen durch die Mitbewohner und werden gelöst (Beispiele Frettchen: Mäuse-Gehege nach oben mit Schloss, weil Frettchen Mäuse jagen; Deckel aufs Axolotl-Aquarium; Röhren über das Bartagamen-Terrarium; Fleischnapf weit weg vom Mäusefutter).
   - Die Mitbewohner im Bild zeigen und kurz nennen (die beliebtesten zuerst).
   - Das neue Tier bekommt eine eigene Ecke im Zimmer, die **ab dann fest zum Tierheim gehört**.
3. **Outro mit rotem Telefon:** „Das Telefon klingelt erneut. Nur ein Tier kann gerettet werden: X oder Y? Schreib es in die Kommentare.“
   - **Klingeln leise**, kompakt ohne Lücken. Hörer geht hoch, große weiße Sprechblase, links X, rechts Y, beide als 3D-Tier, „oder“ in der Mitte, Knopf „Schreib es in die Kommentare!“. Wort-Untertitel aus, solange der Knopf da ist.
   - Das gerade gerettete Tier ist **nie** in der eigenen Abfrage.
   - Abstimmung über 2 Videos: das Gewinner-Tier kommt in die nächste Folge, das Verlierer-Tier in die übernächste („wie andere Kanäle“).
   - Video endet ≤ 0,3 s nach dem letzten Wort.

## 2. Das Tierheim (fester Raum, wächst jede Folge)
- `code/tierheim.js`: helles, aufgeräumtes Zimmer (salbeigrüne Wand, Eichenboden, Fenster mit Garten und Nachbarhäusern, Vorhänge, Pflanzen, Bilder, Pendelleuchten, Sessel auf Beinen, runder Teppich).
- **Bewohner (Stand 19.12.):** Rennmäuse (Glasgehege, jetzt oben auf dem Regal mit Gitterdeckel + Schloss), Bartagame (Holz-Terrarium mit Lampe, Röhre läuft darüber), Axolotl (Aquarium links, fester Deckel), **Frettchen** (Revier rechts: Fliesen, Gitter mit Tür, Tunnelbahn mit Plattform, Futterecke, Hängematten, Bällebad).
- **Folge 2 (Kornnatter, `folgen/2026-12-20-kornnatter-rettung/`):** Schlangenhaus an der linken Wand vorne (`code/terra.js`, Gruppe `O.terra` bei `TOFF`), daneben Mini-Gefrierschrank + Futterbrett. Die Zimmertür ist dafür an die Vorderwand gewandert, der Sessel steht vorne in der Mitte. Ab Folge 3 ist alles davon fertig da (Bau-Werte = 1, Schlange liegt im Terrarium). Nächste Folgen: Kanarienvogel (Verlierer der Abstimmung Kornnatter vs. Kanarienvogel), danach Gewinner aus Zwergkaninchen vs. Degu.
- **Folge 3 (Kanarienvogel, `folgen/2026-12-21-kanarienvogel-rettung/`):** Zimmervoliere an der Vorderwand (`code/voliere.js`, Raum-Koordinaten x −0,1 … 1,35, z 1,9 … 2,5, Unterschrank + Wanne, Gitter mit feinem Drahtgeflecht, Tür mit Schloss links vorne, 3 Naturäste, Futterhaus mit Glaswänden + Keimfutter, Sternen-Nachtrollo mit Rollenkasten oben). Der Topf links davon steht jetzt bei x −0,8; über der Voliere hängen 2 Bilder. Ab Folge 4 ist alles fertig da (Bau-Werte = 1, Rollo oben, Badehaus abgehängt, kleiner Käfig weg); der Vogel sitzt auf einem Ast. Modell `makeCanaryHQ`/`poseCanary` (fly, hop, puff, sleep, peck, sing, shake, bump). Kameras in der Voliere: `INR(...)`, Bereich siehe `inVol` in der Timeline.
- **Folge 4 (Zwergkaninchen, `folgen/2026-12-22-zwergkaninchen-rettung/`, für 22.12. 10:00):** Bodengehege mitten im Zimmer auf dem runden Teppich (`code/gehege.js`, `KG` = x −1,78 … −0,18, z 0,28 … 1,62, Boden y 0,058, Wandhöhe 0,55): Holzsockel + Gitterstäbe (als Geometrie, kein Alpha-Gitter), Tür in der Vorderwand (x = −0,18, z 0,8 … 1,14) mit Schloss, Gitterdeckel, Etage hinten links mit Rampe entlang der Rückwand, Heuraufe an der Rückwand (x −0,62), Buddelkiste vorne links, Versteck mit zwei Bogen-Ausgängen in der Mitte (x −1,17 … −0,73), Granit-Kühlplatte vorne rechts, Wassernapf hinten rechts. Ab Folge 5 alles fertig (`applyGehege` mit fin = true bzw. alle Bau-Werte = 1); das Kaninchen (`code/kanin.js`, `makeRabbitHQ`/`poseRabbitHQ`: hop, dig, chew+hay, alert, startle, flat, pant, teeth) liegt z. B. auf der Kühlplatte oder sitzt auf der Etage. Kameras im Gehege: unter dem Deckel bleiben (y < 0,6), `inKG` in der Timeline; nie über den Versteck-/Buddelkisten-Bereich stellen (Wände im Vordergrund). Telefon-Paar ab Folge 4: **Schildkröte vs. Hamster** (`code/outro_tiere.js`), Folge 5 (Degu) endet mit derselben Frage. Die Kommentare unter Folge 2 waren aus der Cloud nicht auszählbar → Zwergkaninchen als zuerst genanntes Tier = Gewinner.
- **Zwei Folgen pro Tag mit einem Tag Vorlauf (Nils, 20.12. abends):** Täglich 10:00 und 18:00. Lauf 1 („Studio 2b“, ~06:17) baut Folge n für **morgen 10:00**, Lauf 2 („Studio 2b-2“, ~06:47) baut Folge n+1 für **morgen 18:00** auf dem Tierheim-Stand von Folge n (wartet auf deren Code, siehe ABLAUF B0a). Reihenfolge immer: Gewinner-Tier der Abstimmung, danach Verlierer-Tier; beide Folgen eines Paars enden mit derselben neuen Abstimmung. Ist die Abstimmung wegen des Vorlaufs noch nicht auswertbar (weniger als 5 Stimmen), das **zuerst genannte Tier** des Paars als Gewinner nehmen und es im Lernlog notieren. Nils’ Änderungen am Intro (Lootbox) und Ende (rotes Telefon) bleiben in jeder Folge.
- **Stand 20.12. abends:** Folge 4 (Gewinner Zwergkaninchen vs. Degu, Auszählung der Kommentare unter Folge 2 Kornnatter) wird am 20.12. abends für **21.12. 18:00** gebaut. Ab 21.12. übernehmen die beiden Morgen-Läufe (Folge 5 → 22.12. 10:00, Folge 6 → 22.12. 18:00 …).
- **Abstimmungs-Kette:** Folge 1 fragte Kornnatter vs. Kanarienvogel → Folge 2 (Gewinner) und Folge 3 (Verlierer) enden beide mit **Zwergkaninchen vs. Degu** → Folge 4 = Gewinner, Folge 5 = Verlierer, beide mit einem neuen Paar.
- Freie Plätze für neue Tiere: Vorderwand ist jetzt von der Voliere (x −0,1 … 1,35) und der Tür (x ≈ 2,0) belegt; frei sind die Raummitte (Teppich bei x −0,95, z 1,0) und die Ecke vorne links zwischen Sessel und Schlangenhaus nur knapp. Für größere Tiere (Kaninchen) eher ein Gehege auf der Raummitte/Teppich-Fläche planen.
- Neue Folge: Das Frettchen und alle Bauten der letzten Folge sind von Anfang an fertig da (Bau-Fortschritt = 1, keine Bau-Animation mehr). Das neue Tier bekommt seinen Platz dazu. Die Welt bleibt komplett gebaut (CLAUDE.md).
- Kamera nie hinter die Raumwände (z-Grenze ±2,6 m), nie durch Gitter/Zaun filmen, sondern innen.

## 3. Stimme (Nils 18.12.: „die Stimme damals war perfekt, so ruhig“)
- Daniel – Corporate Narration (`jdKpAe6rxAe99tFGbsAc`), `eleven_multilingual_v2`, de, **stability 0.55, similarity 0.85, style 0.15, speaker boost, speed 1.1**.
- **Keine Ausrufezeichen im Text** (machen die Stimme aufgedreht und schrill), Punkt statt „!“.
- **2 Takes** erzeugen und mit `python3 studio/werkzeuge/stimmcheck.py a.mp3 b.mp3` den ruhigeren nehmen: Tonhöhe (f0-Median) ~105–115 Hz, Streuung ≤ 6 Halbtöne. Die zu energische Version vom 18.12. lag bei 141 Hz / 7 Halbtönen.
- Pausen eng schneiden wie bisher (`cutvo2.py … 40,30,20 -36`), **keine Stille einfügen**.

## 4. Ton
- **Musik ab Sekunde 0** (auch unter Trommelwirbel und Knall), Better To Wait (`formate/tier-doku/Musik/Better To Wait - mono ausgeglichen (Tier-Doku).mp3`), `MVOL 0.9`, ≥ 10 dB unter der Stimme (gemessen 14,8 dB). Nachmessen: `MUSIK=<datei> python3 studio/werkzeuge/musikpegel.py video.mp4`.
- **Alle Soundeffekte auf EINEM Pegel** (Nils 18.12.): `mix_rettung.py` bringt jede SFX-Datei auf dieselbe maximale Momentan-Lautheit `T = -31 LUFS` (Stimme −16), über `studio/werkzeuge/sfxlevel.py`. Einzelne Effekte dürfen leiser sein, aber keiner lauter. Beim Knall nur Knall + leises Glitzer, kein zusätzlicher Pop.
- **Lootbox-Ton im Intro (Nils 19.12.: „wie bei einer Lootbox, richtig befriedigend“)**, fertig im Intro-Block von `folgen/2026-12-20-kornnatter-rettung/code/mix_rettung.py`, für jede neue Folge übernehmen:
  Erscheinen = Pop + Glitzer-Whoosh (`loot_erscheinen.mp3`, Mixkit 2350, ab 0,15 s); Aufbau = Glücksrad-Ticken immer schneller/höher (`loot_ticks.wav`, endet genau auf dem Knall) + Feen-Glitzer-Riser (`loot_riser.mp3`, Mixkit 869, Höhepunkt auf dem Namen), Trommelwirbel nur noch leise als Bett (−9);
  auf dem Tiernamen = satter Sub-Knall (`loot_knall.wav`) + Belohnungs-Jingle (`loot_reward.mp3`, Mixkit 952) + Feen-Glitzer (`loot_glitter.mp3`, Mixkit 867).
  **Ausnahme vom Einheitspegel:** diese Loot-Effekte liegen auf `T_LOOT = −24 LUFS` (statt −31), sonst gehen sie unter der Musik (−29) unter. Die `.wav` macht `intro-outro/code/sfx_synth.py`.
- SFX nie mit ElevenLabs: Trommelwirbel, Knall, Glitzer, Klingeln liegen synthetisch in `folgen/2026-12-18-frettchen-rettung/audio/sfx/` (`intro-outro/code/sfx_synth.py`), Pop + Whoosh aus der Bibliothek.

## 5. Technik-Lehren aus Folge 1
- `planShots` verschiebt Einstellungen: Verstecken/Teleport-Keys des Tiers ans **echte** Schnittende legen und danach mit einem Sprung-Check prüfen (Tierposition je Bild innerhalb einer Einstellung).
- Lauf-Keys nie über eine Pausen-Schnittstelle laufen lassen (im Schnitt sonst 6× zu schnell).
- Tiere auf Brettern/Plattformen: Füße auf Brett-Oberkante (`y + Dicke`), ganzer Körper auf dem Brett, Kamera von oben/seitlich, nicht von unten durchs Brett.
- Render: Maximalqualität (CLAUDE.md 6b). Der Render kann hängen, dann kommt kein neues Bild mehr: alle 5–10 min die Bildanzahl prüfen und bei Stillstand `render_hq.mjs`/Chromium beenden, `render_hq.sh` macht dann weiter.
