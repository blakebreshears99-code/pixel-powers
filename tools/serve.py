"""Serve the game on http://localhost:8765/ (Play.bat runs this).

- Versioned files (index.html loads them with ?v=...) are cached by the browser for a year; everything else is
  revalidated (a quick 304 when unchanged), so a refresh always gets new code without re-downloading the maps.
- Text files are gzipped (the map data shrinks to about a third - it matters over a slow link or a tunnel).
- /llm/... is relayed to the local diplomacy model server (llama-server, OpenAI API), so a browser on another
  device (a Chromebook through a tunnel) can talk to the model running on this PC. Set PP_LLM to change where
  it is (default http://127.0.0.1:8090).

Usage: python tools/serve.py [port]"""
import http.server, sys, os, re, gzip, email.utils, urllib.request, urllib.error, threading

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
LLM = os.environ.get("PP_LLM", "http://127.0.0.1:8090").rstrip("/")
TEXT = (".js", ".css", ".html", ".json", ".svg", ".txt", ".md")
_gz = {}  # path -> (mtime, gzipped bytes)
_gz_lock = threading.Lock()


class Handler(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):  # quiet: only errors
        if args and str(args[1])[:1] in "45":
            super().log_message(fmt, *args)

    # ---- static files: gzip + caching ----
    def do_GET(self):
        if self.path.startswith("/llm/"):
            return self.relay("GET")
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            index = os.path.join(path, "index.html")
            if not self.path.split("?")[0].endswith("/"):
                return super().do_GET()
            path = index
        if not os.path.isfile(path):
            return super().do_GET()
        st = os.stat(path)
        versioned = "?v=" in self.path or "&v=" in self.path
        last = email.utils.formatdate(st.st_mtime, usegmt=True)
        ims = self.headers.get("If-Modified-Since")
        if ims and not versioned and not path.endswith("index.html"):  # the page itself: always re-stamped
            try:
                if int(st.st_mtime) <= email.utils.parsedate_to_datetime(ims).timestamp():
                    self.send_response(304)
                    self.send_header("Cache-Control", "no-cache")
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
            except (TypeError, ValueError):
                pass
        ctype = self.guess_type(path)
        body = None
        gz = path.endswith(TEXT) and "gzip" in (self.headers.get("Accept-Encoding") or "")
        if path.endswith("index.html"):
            # stamp every ?v= link with its file's own modification time, so a changed file is never served stale
            with open(path, "rb") as f:
                html = f.read().decode("utf-8")
            def stamp(m):
                f = os.path.join(ROOT, m.group(2).split("?")[0])
                try:
                    return m.group(1) + m.group(2) + "?v=" + format(int(os.stat(f).st_mtime), "x") + m.group(4)
                except OSError:
                    return m.group(0)
            html = re.sub(r'((?:src|href)=")([^"?#]+)(\?v=[^"]*)?(")', lambda m: stamp(m) if m.group(3) else m.group(0), html)
            body = html.encode("utf-8")
            if gz:
                body = gzip.compress(body, 6)
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-cache")
            self.send_header("Vary", "Accept-Encoding")
            if gz:
                self.send_header("Content-Encoding", "gzip")
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)
            return
        if gz:
            with _gz_lock:
                hit = _gz.get(path)
                if not hit or hit[0] != st.st_mtime:
                    with open(path, "rb") as f:
                        hit = (st.st_mtime, gzip.compress(f.read(), 6))
                    _gz[path] = hit
            body = hit[1]
        else:
            with open(path, "rb") as f:
                body = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Last-Modified", last)
        self.send_header("Vary", "Accept-Encoding")
        self.send_header("Cache-Control", "public, max-age=31536000, immutable" if versioned else "no-cache")
        if gz:
            self.send_header("Content-Encoding", "gzip")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def do_HEAD(self):
        self.do_GET()

    def do_POST(self):
        if self.path.startswith("/llm/"):
            return self.relay("POST")
        self.send_error(405)

    # ---- the diplomacy model: pass requests through, stream the answer back as it is written ----
    def relay(self, method):
        url = LLM + self.path[len("/llm"):]
        data = None
        if method == "POST":
            data = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        req = urllib.request.Request(url, data=data, method=method, headers={"Content-Type": "application/json"})
        try:
            up = urllib.request.urlopen(req, timeout=120)
        except urllib.error.HTTPError as e:
            body = e.read()
            self.send_response(e.code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        except Exception:
            body = b'{"error":"the diplomacy model is not running"}'
            self.send_response(503)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        self.send_response(200)
        self.send_header("Content-Type", up.headers.get("Content-Type", "application/json"))
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Accel-Buffering", "no")
        self.send_header("Transfer-Encoding", "chunked")
        self.end_headers()
        try:
            while True:
                chunk = up.read1(4096) if hasattr(up, "read1") else up.read(4096)
                if not chunk:
                    break
                self.wfile.write(b"%x\r\n%s\r\n" % (len(chunk), chunk))
                self.wfile.flush()
            self.wfile.write(b"0\r\n\r\n")
        except (BrokenPipeError, ConnectionResetError):
            pass
        finally:
            up.close()


if __name__ == "__main__":
    os.chdir(ROOT)
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    # "lan": also reachable from other devices on your network (your Chromebook on the same Wi-Fi, or over Tailscale)
    lan = "lan" in sys.argv[2:]
    print(f"Pixel Powers: http://localhost:{port}/  (close this window to stop)")
    if lan:
        import socket
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.connect(("192.0.2.1", 9)); ip = s.getsockname()[0]; s.close()
        except OSError:
            ip = "<this PC's address>"
        print(f"On your other devices (same Wi-Fi): http://{ip}:{port}/")
        print(f"Over Tailscale (any network, Tailscale on both devices): http://{socket.gethostname().lower()}:{port}/")
    http.server.ThreadingHTTPServer(("0.0.0.0" if lan else "127.0.0.1", port), Handler).serve_forever()
