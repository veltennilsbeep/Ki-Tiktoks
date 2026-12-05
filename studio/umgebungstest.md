# Umgebungstest geplante Sitzung

Stand: 2026-12-05 09:24 (Europe/Berlin) / 08:24 UTC, geplante Cloud-Sitzung (kein Video, nichts gepostet).

| Prüfpunkt | Ergebnis |
|---|---|
| Metricool `getBrandSettings` | OK – 5 Marken (wieueberlebstdu, Tier Architekt, Backrooms Geschichten, Frutiger Professor, Ronblox) |
| ElevenLabs `account_get_usage` | OK – Creator-Abo aktiv, 68.816 / 122.181 Zeichen verbraucht |
| Artifact `get_artifact` (544d016f-…) | OK über das Werkzeug `Artifact` (action read) – Seite „Ians Studio“ gelesen. Die Werkzeuge `mcp__claude-artifacts__*` gibt es in dieser Sitzung NICHT (ToolSearch findet nichts) |
| Artifact `db_list` collection „feedback“ | OK über `ArtifactData` (action list) – Zugriff klappt, Sammlung derzeit leer |
| `add_repo` ki-tiktoks / ki-tiktoks-uploads | FEHLT als Werkzeug (ToolSearch findet `add_repo` nicht). Nicht nötig: beide Repos lagen beim Start schon geklont unter /home/claude (volle Historie, kein --depth 1) |
| Push-Rechte ki-tiktoks | OK – dieser Commit wurde gepusht |
| node | OK – v22.23.5 |
| ffmpeg | OK – 6.1.1 |
| python3 | OK – 3.13.18 |
| Playwright / Chromium | OK – Playwright 1.63.0 (Node + Python), Chromium 158 startet headless |
| CPU-Kerne | 2 |
| RAM | 7,8 GiB gesamt, ca. 7,2 GiB verfügbar |
