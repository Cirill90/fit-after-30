#!/usr/bin/env python3
# Lokaler Render-Server: liefert das Studio aus und speichert gerenderte Einzelbilder unter out/.
# Nur auf 127.0.0.1 erreichbar.
import http.server, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / 'out'

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(ROOT), **k)

    def do_POST(self):
        m = re.fullmatch(r'/save/([\w-]+)/([\w-]+\.(?:png|json))', self.path)
        if not m:
            self.send_error(400, 'Pfad ungültig')
            return
        folder = OUT / m.group(1)
        folder.mkdir(parents=True, exist_ok=True)
        data = self.rfile.read(int(self.headers.get('Content-Length', 0)))
        (folder / m.group(2)).write_bytes(data)
        self.send_response(204)
        self.end_headers()

    def log_message(self, *a):
        pass

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8770
http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler).serve_forever()
