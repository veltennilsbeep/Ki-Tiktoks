# Upload-Server fuer "Wie ueberlebst du?"
# Stellt die fertigen Videos aus diesem Ordner NUR lokal (127.0.0.1) bereit,
# damit Claude sie im eingebauten Browser bei TikTok, Instagram und YouTube hochladen kann.
# Nur lesen, nur Videodateien, nur fuer die vier Upload-Seiten unten.
import json, os, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote

PORT = 47834
ROOT = os.path.dirname(os.path.abspath(__file__))
ERLAUBT = {
    "https://www.tiktok.com",
    "https://studio.youtube.com",
    "https://www.instagram.com",
    "https://business.facebook.com",
}
ENDUNGEN = (".mp4", ".mov")
EIGEN = "http://127.0.0.1:%d" % PORT

# Bruecke fuer Seiten, die Verbindungen zum PC blockieren (TikTok, Meta):
# Die Upload-Seite oeffnet dieses Fenster, es holt das Video und schickt es
# per postMessage NUR an die Seite zurueck, die es geoeffnet hat (falls erlaubt).
BRUECKE = """<!doctype html><meta charset="utf-8"><title>Upload-Bruecke</title>
<body style="font:16px sans-serif;background:#111;color:#eee;padding:20px">
<div id="s">Lade Video ...</div>
<script>
const ERLAUBT = %s;
const q = new URLSearchParams(location.search);
const datei = q.get('datei'), ziel = q.get('ziel');
const s = document.getElementById('s');
(async () => {
  try {
    if (!window.opener || !ERLAUBT.includes(ziel)) throw new Error('nicht erlaubt');
    const r = await fetch('/' + datei.split('/').map(encodeURIComponent).join('/'));
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const buf = await r.arrayBuffer();
    window.opener.postMessage({upload_bruecke: true, name: datei.split('/').pop(), buf}, ziel, [buf]);
    s.textContent = 'Fertig, Fenster schliesst sich.';
    setTimeout(() => window.close(), 500);
  } catch (e) {
    s.textContent = 'Fehler: ' + e.message;
    try { window.opener && ERLAUBT.includes(ziel) && window.opener.postMessage({upload_bruecke: true, fehler: e.message}, ziel); } catch (_) {}
  }
})();
</script>""" % json.dumps(sorted(ERLAUBT))


def videos():
    """Pro Gefahren-Ordner das neueste Video (bevorzugt aus 'Fertig')."""
    out = {}
    for gefahr in sorted(os.listdir(ROOT)):
        d = os.path.join(ROOT, gefahr)
        if not os.path.isdir(d):
            continue
        kandidaten = []
        for wurzel, _, dateien in os.walk(d):
            for f in dateien:
                if f.lower().endswith(ENDUNGEN):
                    p = os.path.join(wurzel, f)
                    fertig = "fertig" in os.path.relpath(wurzel, d).lower().split(os.sep)
                    kandidaten.append((fertig, os.path.getmtime(p), p))
        if kandidaten:
            kandidaten.sort()
            _, mt, p = kandidaten[-1]
            out[gefahr] = {
                "pfad": os.path.relpath(p, ROOT).replace(os.sep, "/"),
                "groesse": os.path.getsize(p),
                "geaendert": time.strftime("%Y-%m-%d %H:%M", time.localtime(mt)),
            }
    return out


class H(BaseHTTPRequestHandler):
    def _cors(self):
        o = self.headers.get("Origin", "")
        if o in ERLAUBT:
            self.send_header("Access-Control-Allow-Origin", o)
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Private-Network", "true")
            self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "*")
        return o in ERLAUBT

    def do_OPTIONS(self):
        ok = self.headers.get("Origin", "") in ERLAUBT
        self.send_response(204 if ok else 403)
        self._cors()
        self.end_headers()

    def do_GET(self):
        pfad = unquote(self.path.split("?")[0]).lstrip("/")
        origin = self.headers.get("Origin", "")
        site = self.headers.get("Sec-Fetch-Site", "")
        # erlaubt: die vier Upload-Seiten, oder Anfragen von der eigenen Brueckenseite
        eigen = origin in ("", EIGEN) and site in ("same-origin", "none")
        if pfad == "bruecke":
            if site not in ("none", "cross-site", "same-origin"):
                self.send_response(403); self.end_headers(); return
            body = BRUECKE.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if origin not in ERLAUBT and not eigen:
            self.send_response(403); self.end_headers(); return
        if pfad == "beenden":
            self.send_response(200); self._cors(); self.end_headers()
            self.wfile.write(b"ok")
            threading.Thread(target=self.server.shutdown, daemon=True).start()
            return
        if pfad in ("", "liste"):
            body = json.dumps(videos(), ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self._cors()
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        voll = os.path.realpath(os.path.join(ROOT, pfad))
        if (not voll.startswith(os.path.realpath(ROOT) + os.sep)
                or not voll.lower().endswith(ENDUNGEN) or not os.path.isfile(voll)):
            self.send_response(404); self._cors(); self.end_headers(); return
        self.send_response(200)
        self._cors()
        self.send_header("Content-Type", "video/mp4" if voll.lower().endswith(".mp4") else "video/quicktime")
        self.send_header("Content-Length", str(os.path.getsize(voll)))
        self.end_headers()
        with open(voll, "rb") as f:
            while True:
                b = f.read(1 << 20)
                if not b:
                    break
                self.wfile.write(b)
        print(time.strftime("%H:%M"), "gesendet:", pfad, flush=True)

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    print("Upload-Server fuer 'Wie ueberlebst du?' laeuft (Port %d)." % PORT)
    print("Fenster offen lassen, solange Claude hochlaedt. Zum Beenden einfach schliessen.")
    try:
        ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
    except OSError as e:
        print("Server laeuft schon oder Port belegt:", e)
        time.sleep(5)
