# Tier-Doku: stellt die fertigen Videos lokal fuer den YouTube-Studio-Upload bereit (nur 127.0.0.1)
import http.server, json, os, socketserver, urllib.parse

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = 47835


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Private-Network', 'true')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204); self.end_headers()

    def do_GET(self):
        p = urllib.parse.unquote(self.path.split('?')[0])
        if p == '/beenden':
            self.send_response(200); self.end_headers(); self.wfile.write(b'ok')
            os._exit(0)
        if p == '/liste':
            out = []
            for d, _, fs in os.walk(os.path.join(ROOT, 'Videos')):
                for f in fs:
                    if f.lower().endswith('.mp4'):
                        full = os.path.join(d, f)
                        out.append({'pfad': os.path.relpath(full, ROOT).replace('\\', '/'), 'bytes': os.path.getsize(full)})
            b = json.dumps(out).encode()
            self.send_response(200); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(b)
            return
        if not p.lower().endswith('.mp4') and p != '/':
            self.send_error(404); return
        super().do_GET()


socketserver.ThreadingTCPServer.allow_reuse_address = True
with socketserver.ThreadingTCPServer(('127.0.0.1', PORT), H) as s:
    print(f'Tier-Doku Upload-Server laeuft auf http://127.0.0.1:{PORT}/  (Fenster offen lassen)')
    s.serve_forever()
