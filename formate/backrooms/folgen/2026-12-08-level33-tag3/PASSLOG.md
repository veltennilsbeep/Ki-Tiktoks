# PASSLOG – Level 33 Tag 3 (Food-Court)

## Durchgang 1 – Standbilder je Einstellung (360×640, 6 Runden) + komplette Vorschau 540×960 (Kontaktblatt 2 Bilder/s)
- Kochmützen schwebten als braune Zylinder hinter den Köpfen, Schürze als Brett an der Hüfte (Knochenachsen des Eric-Rigs) → Mütze jedes Frame über die echte Kopf-Hochachse gesetzt, weißes Stoffmaterial, Schürze am Körper.
- Dampf über den Tabletts als große weiße Kugeln (verdeckte Visier und halbes Bild) → Sprites kleiner, schmaler, 0,24 statt 0,5 Deckkraft.
- Säulen versperrten 3 Totalen (Food-Court-Reihen, „beide schauen zur Theke“, „alle vier über den Tabletts“), „anderes Team“ zeigte gar keine Figur (Hochformat zu schmal) → 4 Kameras neu, jetzt über die Schulter des Grünen zu dir.
- Kühlraum fast schwarz (metallische Wände ohne Spiegelung) → Wände/Boden matt hell, Eis-Lampen in den Licht-Pool, Kaltlicht gedämpft (Anzug war neon-grün).
- Kamera steckte in der Küchen-Arbeitsplatte (Funkgerät-Einstellung) und in einem Regal (Kühlraum) → versetzt; Koch-Bein direkt vor der Linse beim Funkgerät → Koch versetzt.
- „Doch.“ zeigte nur deinen Rücken, der Grüne war verdeckt → Kamera seitlich versetzt.
- Grüner kam in der Küche erst nach dem Schnitt an → Lauf 0,4 s schneller, Kamera schaut zur Tür.
- Takt: 59 Einstellungen, alle ≤ 1,5 s, Ø 0,98 s, keine Lücken.
- Untertitel gegen den Audio-Einsatz an 12 Stellen gemessen: lagen ~1,2 Frames zu früh (alter −40-ms-Ausgleich passt hier nicht, weil die Wortzeiten exakt über die Schnitt-Map kommen) → Ausgleich raus, jetzt −0,3…+0,5 Frames.
- Ton: Stimme −14,3 LUFS, Musik −28,2 LUFS = **13,8 dB darunter**, Spitze −1,9 dBFS, SFX nie lauter als die Stimme, erste 2 s nur Raumton (−35,6 dB) + leises Flackern. Video endet 0,2 s nach „Tag 4“.

## Durchgang 2 – finale 1080er-Frames + Overlay (Kontaktblätter alle 0,3 s)
- Schrift im Bild angeschnitten (Nils: Text immer komplett lesbar): Regel-Tafel in 4 Einstellungen halb im Bild (Grüner dreht sich um, Schwingtüren, Köche kommen raus, Grüner rennt), KÜHLRAUM-Schild in 3 Einstellungen oben abgeschnitten → 7 Kameras neu, 234 Frames neu gerendert.
- B-Einstellung (Kühlraumtür von der Halle) zu dunkel/eng → weiter, Schild ganz im Bild.

## v2 – Standbild-Stil + aufgewertete Welt (Nils 08.12. abends: Bewegungen wirken unnatürlich, Welt „nicht geflasht“)
- Figuren frieren pro Einstellung ein (Moment `tf`), nur Kamera und Welt bewegen sich (Dampf, Neon-Flackern, Bodennebel, Funk-LED). Feste Kamerafahrten ×1,8, Verfolger-Einstellungen mit Push-in, Topf mitten im Fall eingefroren.
- Welt (`src/deko.js`): Fliesen-Sockel + Farbband rundum, Hängelampen mit Lichtkegeln über allen 16 Tischen (warme Lichtinseln), gestreifte Markisen, Metro-Fliesen hinter den Theken, Leuchtwerbung an den Säulen, Servietten/Ketchup/Senf auf den Tischen, Rutschgefahr-Aufsteller, Tablett-Rückgabe, echte Pflanzen + Mülleimer (Poly Haven), Küche mit Metro-Fliesen und Kellen, Kühlraum mit Streifenvorhang, Eiszapfen, Bodennebel; Puppenlack matter, Kühlraum-Licht weniger neon.
- Prüfung: Standbilder in 4 Runden (Hook neu komponiert, Lampenschirm vor der Linse, Regel-Tafel in 3 Einstellungen angeschnitten, Köche überbelichtet, Topf-Einstellung zu nah) → behoben; finale 1080er-Frames als Kontaktblätter (alle 0,2–0,3 s), 158 Frames nachgerendert. Keine Schwarzbilder, Ton unverändert (−14,6 LUFS, Musik 13,8 dB unter der Stimme). 82 MB.
