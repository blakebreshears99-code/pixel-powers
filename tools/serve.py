"""Serve the game on http://localhost:8765/ with caching off, so a normal refresh always loads the newest code.
Usage: python tools/serve.py [port]   (Play.bat runs this)"""
import http.server, sys, os

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
print(f"Pixel Powers: http://localhost:{port}/  (close this window to stop)")
http.server.ThreadingHTTPServer(("127.0.0.1", port), NoCache).serve_forever()
