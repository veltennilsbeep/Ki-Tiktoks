# Lokaler Upload-Server für das Frutiger-Aero-Format (nur 127.0.0.1, Port 47835)
# Stellt die Videos aus diesem Ordner für YouTube Studio bereit. Beenden: http://127.0.0.1:47835/beenden
import json, os, threading
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import unquote

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = 47835

class H(BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Private-Network', 'true')
        self.send_header('Access-Control-Allow-Headers', '*')

    def do_OPTIONS(self):
        self.send_response(204); self._cors(); self.end_headers()

    def do_GET(self):
        p = unquote(self.path.split('?')[0]).lstrip('/')
        if p == 'beenden':
            self.send_response(200); self._cors(); self.end_headers(); self.wfile.write(b'ok')
            threading.Thread(target=self.server.shutdown).start(); return
        if p == 'liste':
            out = []
            for d, _, fs in os.walk(ROOT):
                for f in fs:
                    if f.lower().endswith(('.mp4', '.part0', '.part1', '.part2', '.part3')):
                        full = os.path.join(d, f)
                        out.append({'pfad': os.path.relpath(full, ROOT).replace('\\', '/'), 'groesse': os.path.getsize(full)})
            body = json.dumps(out, ensure_ascii=False).encode('utf-8')
            self.send_response(200); self._cors(); self.send_header('Content-Type', 'application/json; charset=utf-8'); self.end_headers(); self.wfile.write(body); return
        full = os.path.realpath(os.path.join(ROOT, p))
        if not full.startswith(os.path.realpath(ROOT) + os.sep) or not os.path.isfile(full) or not full.lower().endswith(('.mp4', '.part0', '.part1', '.part2', '.part3')):
            self.send_response(404); self._cors(); self.end_headers(); return
        self.send_response(200); self._cors()
        self.send_header('Content-Type', 'video/mp4'); self.send_header('Content-Length', str(os.path.getsize(full))); self.end_headers()
        with open(full, 'rb') as fh:
            while True:
                b = fh.read(1 << 20)
                if not b: break
                self.wfile.write(b)

    def log_message(self, *a): pass

if __name__ == '__main__':
    print(f'Upload-Server läuft auf http://127.0.0.1:{PORT}/ (Ordner: {ROOT}). Fenster offen lassen.')
    ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
