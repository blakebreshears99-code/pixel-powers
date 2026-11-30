"""Serve the game on http://localhost:8765/ (Play.bat runs this).

- Versioned files (index.html loads them with ?v=...) are cached by the browser for a year; everything else is
  revalidated (a quick 304 when unchanged), so a refresh always gets new code without re-downloading the maps.
- Text files are gzipped (the map data shrinks to about a third - it matters over a slow link or a tunnel).
- /llm/... is relayed to the local diplomacy model server (llama-server, OpenAI API), so a browser on another
  device (a Chromebook through a tunnel) can talk to the model running on this PC. Set PP_LLM to change where
  it is (default http://127.0.0.1:8090).

- "public" (Play-Anywhere.bat): for a link from outside your home (Tailscale Funnel). Accounts approved by you:
  friends sign up at /signup with the invite code (local/friends-password.txt), you approve each one on the admin
  page (its own server on http://127.0.0.1:8768/, this PC only - Funnel does not reach it), and then they log in.
  One session per account (logging in elsewhere signs the other place out). Everything else needs a signed-in,
  approved account; wrong passwords / invite codes are slowed down and locked out; and only the game's own files
  can be fetched (no .git, drafts, models or anything else). Accounts: local/accounts.json, local/sessions.json.

Usage: python tools/serve.py [port] [lan|public [open]]   (PP_ADMIN_PORT: the admin port, PP_PUBLIC_URL: the link
shown on the admin page; "open" opens the admin page in the browser)"""
import http.server, sys, os, re, gzip, email.utils, urllib.request, urllib.error, urllib.parse, threading, hmac, secrets, time
import functools, html, json
import accounts  # tools/accounts.py
import mprelay  # tools/mprelay.py: multiplayer (lobby, order log, checkpoints) under /mp/

# Windows lets a second server bind a port that is already in use (SO_REUSEADDR), so an old copy could keep
# answering beside a new one: refuse instead, so a stale server is noticed at once
if os.name == "nt":
    http.server.HTTPServer.allow_reuse_address = False
    http.server.ThreadingHTTPServer.allow_reuse_address = False

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
LLM = os.environ.get("PP_LLM", "http://127.0.0.1:8090").rstrip("/")
TEXT = (".js", ".css", ".html", ".json", ".svg", ".txt", ".md")
_gz = {}  # path -> (mtime, gzipped bytes)
_gz_lock = threading.Lock()


PUBLIC = {"on": False, "store": None, "admin_url": "http://127.0.0.1:8768/"}
LOCAL = os.path.join(ROOT, "local")
# what a signed-in visitor may fetch: the page, its styles, the code, the assets, your imported map, the envoys' relay
ALLOWED = re.compile(r"^/(|index\.html|favicon\.ico|[a-z0-9_-]+\.css|assets/.*|src/.*|local/hoi4/.*|llm/.*|mp/.*)$")
OPEN_FILES = {"/assets/fonts/PressStart2P-Regular.ttf", "/assets/icon.svg"}  # the sign-in pages' font and icon
COOKIE = "pp_session"
FAIL_DELAY = 1.5  # seconds a wrong password or invite code waits (slows guessing)
FAIL_LIMIT, FAIL_WINDOW = 20, 900  # that many wrong guesses from one address -> locked out for the window
MAX_FORM = 8192
_fails = {}  # client -> [count, first failure time]
_fails_lock = threading.Lock()
_mp = {"relay": None}
_mp_lock = threading.Lock()


def mp_relay():
    """The multiplayer relay, made on first use (its games are kept in local/mp/)."""
    with _mp_lock:
        if _mp["relay"] is None:
            _mp["relay"] = mprelay.Relay(os.path.join(LOCAL, "mp"))
        return _mp["relay"]


def password_file(name="friends-password.txt"):
    path = os.path.join(LOCAL, name)
    if not os.path.isfile(path):
        new_invite_code(name)
    with open(path, encoding="utf-8") as f:
        return f.read().strip()


def new_invite_code(name="friends-password.txt"):
    abc = "abcdefghjkmnpqrstuvwxyz23456789"  # no look-alikes (l/1, o/0, i)
    code = "-".join("".join(secrets.choice(abc) for _ in range(4)) for _ in range(4))
    path = os.path.join(LOCAL, name)
    os.makedirs(LOCAL, exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(code + chr(10))
    os.replace(tmp, path)
    return code


# the invite code for sign-ups is local/friends-password.txt: re-read when it changes (edit or delete it, or press
# "New invite code" on the admin page), no restart needed. Empty or missing = sign-ups closed.
_invite_cache = [None, ""]


def invite_code():
    path = os.path.join(LOCAL, "friends-password.txt")
    try:
        m = os.stat(path).st_mtime_ns
    except OSError:
        return ""
    if _invite_cache[0] != m:
        with open(path, encoding="utf-8") as f:
            _invite_cache[:] = [m, f.read().strip()]
    return _invite_cache[1]


def esc(s):
    return html.escape(str(s if s is not None else ""), quote=True)


PAGE_CSS = """
@font-face { font-family: "Press Start 2P"; src: url("/assets/fonts/PressStart2P-Regular.ttf") format("truetype"); }
* { box-sizing: border-box; }
html, body { margin: 0; }
body { min-height: 100vh; background: #183452; color: #cfd8de; font-family: "Press Start 2P", monospace; font-size: 12px; line-height: 1.7;
  -webkit-font-smoothing: none; display: flex; align-items: center; justify-content: center; padding: 24px 16px; }
main { width: 100%; max-width: 440px; background: #2f3f4f; border: 3px solid #0b0b0b; box-shadow: inset 0 0 0 3px #4a5f72, 6px 6px 0 #0b0b0b; padding: 24px; }
h1 { margin: 0 0 6px; font-size: 26px; font-weight: normal; line-height: 1.2; color: #cfd8de;
  text-shadow: 3px 0 0 #0b0b0b, -3px 0 0 #0b0b0b, 0 3px 0 #0b0b0b, 0 -3px 0 #0b0b0b, 3px 6px 0 #4a5f72; }
h2 { margin: 14px 0 16px; font-size: 13px; font-weight: normal; color: #e8c878; }
label { display: block; margin: 12px 0 4px; color: #9fb0bc; font-size: 10px; text-transform: uppercase; }
input { width: 100%; font: inherit; font-size: 13px; padding: 10px; color: #ffffff; background: #183452; border: 3px solid #0b0b0b; box-shadow: inset 0 0 0 2px #4a5f72; border-radius: 0; }
input:focus { outline: 3px dashed #cfd8de; outline-offset: 2px; }
button, .btn { display: inline-block; margin-top: 18px; font: inherit; font-size: 13px; padding: 12px 16px; color: #0b0b0b; background: #c9a45a; border: 3px solid #0b0b0b; box-shadow: inset -3px -3px 0 #8a6d34, inset 3px 3px 0 #e8c878; cursor: pointer; text-decoration: none; }
button:hover, .btn:hover { background: #e8c878; }
button:focus-visible, .btn:focus-visible, a:focus-visible { outline: 3px dashed #ffffff; outline-offset: 2px; }
p { margin: 10px 0; }
.msg { padding: 10px; border: 3px solid #0b0b0b; background: #183452; }
.msg.bad { color: #ffb4a8; box-shadow: inset 0 0 0 2px #a8453a; }
.msg.good { color: #b8e0a0; box-shadow: inset 0 0 0 2px #4f7a3a; }
.small { font-size: 10px; color: #9fb0bc; }
a { color: #e8c878; }
"""


def page(title, inner, css=PAGE_CSS, h1="PIXEL<br>POWERS", icon="/assets/icon.svg"):
    return ("<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">"
            "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
            f"<title>{esc(title)} - Pixel Powers</title><link rel=\"icon\" href=\"{icon}\" type=\"image/svg+xml\">"
            f"<style>{css}</style></head><body><main><h1>{h1}</h1>{inner}</main></body></html>")


def msg(text, kind="bad"):
    return f'<p class="msg {kind}" role="{"alert" if kind == "bad" else "status"}">{esc(text)}</p>' if text else ""


def login_page(note="", note_kind="bad", username=""):
    return page("Log in", f"""<h2>Log in</h2>{msg(note, note_kind)}
<form method="post" action="/login">
<label for="u">Username</label><input id="u" name="username" value="{esc(username)}" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="20" required autofocus>
<label for="p">Password</label><input id="p" name="password" type="password" autocomplete="current-password" maxlength="200" required>
<button type="submit">Log in</button></form>
<p class="small">New here? <a href="/signup">Sign up with an invite code</a></p>""")


def signup_page(note="", username=""):
    return page("Sign up", f"""<h2>Sign up</h2>{msg(note)}
<p class="small">You need the invite code from the owner. They approve every account by hand.</p>
<form method="post" action="/signup">
<label for="i">Invite code</label><input id="i" name="invite" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="100" required autofocus>
<label for="u">Username</label><input id="u" name="username" value="{esc(username)}" autocomplete="username" autocapitalize="off" spellcheck="false" minlength="3" maxlength="20" pattern="[A-Za-z0-9_\\-]{{3,20}}" title="3-20 letters, digits, _ or -" required>
<label for="p">Password (8+ characters)</label><input id="p" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="200" required>
<label for="c">Password again</label><input id="c" name="confirm" type="password" autocomplete="new-password" minlength="8" maxlength="200" required>
<button type="submit">Create account</button></form>
<p class="small">Have an account? <a href="/login">Log in</a></p>""")


def waiting_page(username, just_made=False):
    head = "Account created!" if just_made else "Not approved yet"
    return page("Waiting for approval", f"""<h2>{head}</h2>
<p class="msg good" role="status">Waiting for the owner's approval, {esc(username)}.</p>
<p>Once they approve you, come back and log in. Your account is yours only: logging in somewhere else signs out the other place.</p>
<a class="btn" href="/login">Back to log in</a>""")


def disabled_page():
    return page("Account disabled", """<h2>Account disabled</h2>
<p class="msg bad" role="alert">Account disabled. Ask the owner if you think this is a mistake.</p>
<a class="btn" href="/login">Back to log in</a>""")


UNLOCK_SECONDS = 600
_last_wake = [0.0]


def _pid_alive(pid):
    try:
        pid = int(pid)
    except (TypeError, ValueError):
        return False
    if pid <= 0:
        return False
    if os.name == "nt":
        import ctypes
        k = ctypes.windll.kernel32
        h = k.OpenProcess(0x1000, False, pid)  # PROCESS_QUERY_LIMITED_INFORMATION
        if not h:
            return False
        code = ctypes.c_ulong()
        ok = k.GetExitCodeProcess(h, ctypes.byref(code))
        k.CloseHandle(h)
        return bool(ok) and code.value == 259  # STILL_ACTIVE
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def cloudflare_link(path=None):
    """The live temporary Cloudflare link (tools/quick-tunnel.ps1 writes local/quick-tunnel.json), or None when
    there is none or its cloudflared has stopped. A visit to the Tailscale address is sent there (a school filter
    blocked game files on the Tailscale address but not on Cloudflare)."""
    try:
        d = json.load(open(path or os.path.join(LOCAL, "quick-tunnel.json"), encoding="utf-8-sig"))
    except (OSError, ValueError):
        return None
    url = str(d.get("url") or "")
    if not re.match(r"^https://[a-z0-9-]+\.trycloudflare\.com$", url) or not _pid_alive(d.get("pid")):
        return None
    return url


def wake_claude(report_id):
    """Ping the T3 Code webhook (local/report-webhook.txt, never committed) so Claude reads the urgent report now."""
    try:
        with open(os.path.join(LOCAL, "report-webhook.txt"), encoding="utf-8") as f:
            url = f.read().strip()
    except OSError:
        return False
    if not url.startswith("https://") or time.time() - _last_wake[0] < 300:
        return False
    _last_wake[0] = time.time()

    def go():
        try:
            req = urllib.request.Request(url, data=json.dumps({"kind": "urgent-report", "report": report_id}).encode(),
                                         headers={"Content-Type": "application/json", "User-Agent": "PixelPowers-ReportRelay/1.0"}, method="POST")  # (the relay's firewall refuses Python's default agent: error 1010)
            urllib.request.urlopen(req, timeout=20).read()
            print(f"{time.strftime('%H:%M')} Claude woken for {report_id}", flush=True)
        except Exception as e:
            print(f"{time.strftime('%H:%M')} could not wake Claude: {e}", flush=True)
    threading.Thread(target=go, daemon=True).start()
    return True
_log_lock = threading.Lock()
_unlocks = {}  # session token hash -> time the owner's admin unlock ends


def unlock_page(csrf, note=""):
    body = f"""<h2>Owner admin</h2>{msg(note) if note else ""}
<p class="small">Enter your password again to approve or change accounts (stays unlocked for 10 minutes).</p>
<form method="post" action="/admin/unlock"><input type="hidden" name="csrf" value="{esc(csrf)}">
<label for="p">Password</label><input id="p" name="password" type="password" maxlength="200" autocomplete="current-password" required autofocus>
<button type="submit">Unlock</button></form>
<p><a href="/">Back to the game</a></p>"""
    return page("Owner admin", body)


def locked_page():
    return page("Slow down", """<h2>Too many tries</h2>
<p class="msg bad" role="alert">Too many wrong passwords or invite codes - try again in 15 minutes.</p>""")


LOGIN_NOTES = {
    "elsewhere": ("You were signed out because your account logged in somewhere else.", "bad"),
    "out": ("You are logged out.", "good"),
}


class Handler(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def end_headers(self):
        for k, v in getattr(self, "_extra", ()):
            self.send_header(k, v)
        self._extra = []
        if PUBLIC["on"]:
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "same-origin")
        super().end_headers()

    # ---- who is asking: Funnel connects from this PC and says who the visitor is in X-Forwarded-For ----
    def client_ip(self):
        xff = self.headers.get("X-Forwarded-For")
        if xff and self.client_address[0] in ("127.0.0.1", "::1"):
            return xff.split(",")[-1].strip()[:64]  # the last entry is the one the proxy added (earlier ones are the visitor's word)
        return self.client_address[0]

    def secure_cookie(self):
        # Secure unless this is a plain http request typed on this PC itself (testing on http://127.0.0.1:...):
        # anything that came through a proxy or names another host gets a Secure cookie (Funnel is HTTPS)
        proxied = any(self.headers.get(h) for h in ("X-Forwarded-For", "X-Forwarded-Proto", "X-Forwarded-Host", "Tailscale-Funnel-Request"))
        host = (self.headers.get("Host") or "").lower()
        host = host[1:].split("]")[0] if host.startswith("[") else host.rsplit(":", 1)[0]
        return proxied or host not in ("127.0.0.1", "localhost", "::1")

    def session_cookie(self, token, max_age=accounts.SESSION_SECONDS):
        c = f"{COOKIE}={token}; Path=/; Max-Age={max_age}; HttpOnly; SameSite=Lax"
        return c + "; Secure" if self.secure_cookie() else c

    def cookie_token(self):
        for part in (self.headers.get("Cookie") or "").split(";"):
            k, _, v = part.strip().partition("=")
            if k == COOKIE:
                return v.strip()
        return None

    def clean_path(self):
        """The decoded path without the query, or None when it tries to climb out (.., backslashes, NUL)."""
        raw = self.path.split("?", 1)[0].split("#", 1)[0]
        path = urllib.parse.unquote(raw)
        if not path.startswith("/") or ".." in path or "\\" in path or "\x00" in path or "//" in path:
            return None
        return path

    # ---- failures (wrong password / invite code): slowed down, and locked out after FAIL_LIMIT ----
    def locked(self):
        now = time.time()
        with _fails_lock:
            n, t0 = _fails.get(self.client_ip(), [0, now])
            return n >= FAIL_LIMIT and now - t0 <= FAIL_WINDOW

    def failed(self):
        who, now = self.client_ip(), time.time()
        with _fails_lock:
            n, t0 = _fails.get(who, [0, now])
            if now - t0 > FAIL_WINDOW:
                n, t0 = 0, now
            _fails[who] = [n + 1, t0]
            if len(_fails) > 10000:
                for k in [k for k, v in _fails.items() if now - v[1] > FAIL_WINDOW]:
                    del _fails[k]
        if FAIL_DELAY:
            time.sleep(FAIL_DELAY)

    # ---- small answers ----
    def send_page(self, status, body, extra=()):
        data = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self'; form-action 'self'; frame-ancestors 'none'")
        for k, v in extra:
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def send_json(self, status, obj):
        data = json.dumps(obj).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def redirect(self, where, extra=()):
        self.send_response(303 if self.command == "POST" else 302)
        self.send_header("Location", where)
        self.send_header("Content-Length", "0")
        self.send_header("Cache-Control", "no-store")
        for k, v in extra:
            self.send_header(k, v)
        self.end_headers()

    def read_form(self):
        try:
            n = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            n = -1
        if n < 0 or n > MAX_FORM:
            self.close_connection = True
            return None
        raw = self.rfile.read(n).decode("utf-8", "replace")
        self._body_read = True
        return {k: v[0] for k, v in urllib.parse.parse_qs(raw, keep_blank_values=True).items()}

    # ---- public mode: a signed-in, approved account and an allowed path, checked before anything else ----
    def gate(self):
        self._user = None
        if not PUBLIC["on"]:
            return True
        path = self.clean_path()
        if path is None:
            self.send_error(404)
            return False
        host = (self.headers.get("X-Forwarded-Host") or self.headers.get("Host") or "").lower().split(":")[0]
        if host.endswith(".ts.net") and self.command in ("GET", "HEAD"):
            cf = cloudflare_link()
            if cf:
                self.redirect(cf + self.path)
                return False
        if path in ("/login", "/signup", "/logout"):
            {"/login": self.login_route, "/signup": self.signup_route, "/logout": self.logout_route}[path]()
            return False
        if path in OPEN_FILES and self.command in ("GET", "HEAD"):
            return True
        store, token = PUBLIC["store"], self.cookie_token()
        user = store.check(token, self.client_ip())
        self._user = user
        if not user:
            if self.command in ("GET", "HEAD") and (path in ("/", "/index.html") or "text/html" in (self.headers.get("Accept") or "")):
                self.redirect("/login?why=elsewhere" if store.was_replaced(token) else "/login")
            else:
                self.send_json(401, {"error": "log in first"})
            return False
        if path in ("/", "/index.html", "/api/me"):  # keep the cookie as alive as the session (30 days from now)
            self._extra = [("Set-Cookie", self.session_cookie(token))]
        if path == "/api/me":
            self.send_json(200, {"username": user, "owner": PUBLIC["store"].role(user) == "owner"})
            return False
        if path == "/api/report" and self.command == "POST":
            self.report(user)
            return False
        if path == "/api/log" and self.command == "POST":
            self.client_log(user)
            return False
        if path == "/admin" or path.startswith("/admin/"):
            self.owner_admin(user, token, path)
            return False
        if not ALLOWED.match(path):
            self.send_error(404)
            return False
        return True

    # ---- the owner's admin on the public link: the owner account only, unlocked by re-entering its password
    #      (10 minutes), and every form carries a token tied to this session ----
    def owner_admin(self, user, token, path):
        store = PUBLIC["store"]
        if store.role(user) != "owner":
            return self.send_error(404)  # nobody else learns the page exists
        h = accounts.token_hash(token)
        csrf = hmac.new(ADMIN["csrf"].encode(), h.encode(), "sha256").hexdigest()
        now = time.time()
        unlocked = _unlocks.get(h, 0) > now
        if self.command in ("GET", "HEAD"):
            if path not in ("/admin", "/admin/"):
                return self.send_error(404)
            note = ADMIN_NOTES.get(urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query).get("done", [""])[0], "")
            return self.send_page(200, admin_page(note, "/admin", csrf, remote=True) if unlocked else unlock_page(csrf))
        if self.command != "POST":
            return self.send_error(405)
        origin = (self.headers.get("Origin") or "").lower()
        host = (self.headers.get("X-Forwarded-Host") or self.headers.get("Host") or "").lower()
        if origin and origin.split("://", 1)[-1] != host:
            self.close_connection = True
            return self.send_error(403)
        form = self.read_form()
        if form is None:
            return self.send_error(413)
        if not hmac.compare_digest(form.get("csrf", "").encode(), csrf.encode()):
            return self.send_error(403)
        if path == "/admin/unlock":
            if self.locked():
                return self.send_page(429, locked_page())
            if not store.verify(user, form.get("password", "")):
                self.failed()
                return self.send_page(401, unlock_page(csrf, "Wrong password."))
            _unlocks[h] = now + UNLOCK_SECONDS
            for k in [k for k, t in _unlocks.items() if t < now]:
                del _unlocks[k]
            return self.redirect("/admin")
        if not unlocked:
            return self.send_page(401, unlock_page(csrf, "Enter your password again to make changes."))
        done = "gone"
        if path == "/admin/do":
            key, op = form.get("user", ""), form.get("op", "")
            if store.role(key) == "owner" and op in ("disable", "delete", "signout"):
                return self.redirect("/admin")  # the owner can't lock itself out from a browser away from home
            ok = {"approve": lambda: store.set_status(key, "approved"), "disable": lambda: store.set_status(key, "disabled"),
                  "enable": lambda: store.set_status(key, "approved"), "delete": lambda: store.delete(key),
                  "signout": lambda: store.end_sessions(key)}.get(op, lambda: False)()
            if ok:
                done = {"approve": "approved", "disable": "disabled", "enable": "enabled", "delete": "deleted", "signout": "signedout"}[op]
                print(f"{time.strftime('%H:%M')} admin (owner, remote): {op} {key}", flush=True)
        elif path == "/admin/invite":
            new_invite_code()
            done = "invite"
        else:
            return self.send_error(404)
        self.redirect("/admin?done=" + done)

    # an in-game report ("Report" button / F8): what the player wrote, the game's context and a save of the moment,
    # filed under local/reports/<time>-<name>/ (report.json + save.txt) and listed in local/reports/index.txt
    def report(self, user):
        try:
            n = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            n = -1
        if n < 0 or n > 24_000_000:
            self.close_connection = True
            return self.send_error(413)
        raw = self.rfile.read(n)
        self._body_read = True
        try:
            data = json.loads(raw.decode("utf-8", "replace"))
            if not isinstance(data, dict) or not str(data.get("text", "")).strip():
                raise ValueError
        except ValueError:
            return self.send_error(400)
        stamp = time.strftime("%Y%m%d-%H%M%S")
        who = re.sub(r"[^A-Za-z0-9_-]", "", str(user or data.get("player") or "home"))[:20] or "home"
        folder = os.path.join(LOCAL, "reports", stamp + "-" + who)
        os.makedirs(folder, exist_ok=True)
        save = data.pop("save", None)
        meta = {"received": time.strftime("%Y-%m-%d %H:%M:%S"), "user": user, "ip": self.client_ip(), **{k: data[k] for k in list(data)[:30]}}
        meta["text"] = str(meta.get("text", ""))[:8000]
        with open(os.path.join(folder, "report.json"), "w", encoding="utf-8") as f:
            json.dump(meta, f, indent=1, ensure_ascii=False)
        if isinstance(save, str) and save:
            with open(os.path.join(folder, "save.txt"), "w", encoding="utf-8") as f:
                f.write(save)
        line = f"{meta['received']}  {who}  {meta.get('nation', '?')} {meta.get('gameDate', '')}  {meta['text'][:160].replace(chr(10), ' ')}"
        with _log_lock:
            with open(os.path.join(LOCAL, "reports", "index.txt"), "a", encoding="utf-8") as f:
                f.write(line + "\n")
        print(f"{time.strftime('%H:%M')} REPORT from {who}: {meta['text'][:100]}", flush=True)
        woke = False
        # "Urgent": wake Claude (a T3 Code webhook in local/report-webhook.txt). Only the owner - at home, or the owner
        # account on the public link - and at most once every 5 minutes (urgent reports in between are read in the same pass)
        on_this_pc = self.client_address[0] in ("127.0.0.1", "::1") and not self.headers.get("X-Forwarded-For")
        if data.get("urgent") and ((not PUBLIC["on"] and on_this_pc) or (PUBLIC["on"] and user and PUBLIC["store"].role(user) == "owner")):
            woke = wake_claude(stamp + "-" + who)
        self.send_json(200, {"ok": True, "id": stamp + "-" + who, "woke": woke})

    # how loading went on a player's device (index.html posts it): one line in local/client-log.txt, size-limited
    def client_log(self, user):
        try:
            n = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            n = -1
        if n < 0 or n > 8192:
            self.close_connection = True
            return self.send_error(413)
        raw = self.rfile.read(n)
        self._body_read = True
        try:
            data = json.loads(raw.decode("utf-8", "replace"))
            if not isinstance(data, dict):
                raise ValueError
        except ValueError:
            return self.send_error(400)
        line = json.dumps({"t": time.strftime("%Y-%m-%d %H:%M:%S"), "user": user, "ip": self.client_ip(), **{k: data[k] for k in list(data)[:16]}})[:4000]
        path = os.path.join(LOCAL, "client-log.txt")
        with _log_lock:
            try:
                if os.path.getsize(path) > 1_000_000:
                    os.replace(path, path + ".old")
            except OSError:
                pass
            with open(path, "a", encoding="utf-8") as f:
                f.write(line + "\n")
        bad = data.get("failed") or data.get("errors") or not data.get("map")
        print(f"{time.strftime('%H:%M')} {user}'s page: {'PROBLEM - see local/client-log.txt' if bad else 'loaded fine'} ({data.get('ms')} ms)", flush=True)
        self.send_response(204)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def login_route(self):
        if self.command != "POST":
            why = urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query).get("why", [""])[0]
            note, kind = LOGIN_NOTES.get(why, ("", "bad"))
            return self.send_page(200, login_page(note, kind))
        if self.locked():
            return self.send_page(429, locked_page())
        form = self.read_form()
        if form is None:
            return self.send_error(413)
        username, ip = form.get("username", "").strip(), self.client_ip()
        result, token, ended = PUBLIC["store"].login(username, form.get("password", ""), ip)
        if result == "bad":
            self.failed()
            return self.send_page(401, login_page("Wrong username or password.", username=username[:20]))
        if result == "pending":
            return self.send_page(403, waiting_page(username))
        if result == "disabled":
            return self.send_page(403, disabled_page())
        print(f"{time.strftime('%H:%M')} LOGIN {username} from {ip}" + (" (their other session was signed out)" if ended else ""), flush=True)
        self.redirect("/", [("Set-Cookie", self.session_cookie(token))])

    def signup_route(self):
        if self.command != "POST":
            return self.send_page(200, signup_page())
        if self.locked():
            return self.send_page(429, locked_page())
        form = self.read_form()
        if form is None:
            return self.send_error(413)
        code, given = invite_code(), form.get("invite", "").strip()
        username = form.get("username", "").strip()
        if not code or not hmac.compare_digest(given.encode("utf-8"), code.encode("utf-8")):
            self.failed()
            return self.send_page(403, signup_page("That invite code is not right.", username[:20]))
        problem = accounts.password_problem(form.get("password", ""), form.get("confirm", ""))
        problem = accounts.username_problem(username) or problem
        problem = problem or PUBLIC["store"].create(username, form.get("password", ""), self.client_ip())
        if problem:
            return self.send_page(400, signup_page(problem, username[:20]))
        print(f"{time.strftime('%H:%M')} NEW SIGN-UP waiting for approval: {username} - open {PUBLIC['admin_url']}", flush=True)
        self.send_page(200, waiting_page(username, just_made=True))

    def logout_route(self):
        PUBLIC["store"].logout(self.cookie_token())
        self.redirect("/login?why=out", [("Set-Cookie", self.session_cookie("", 0))])

    def log_message(self, fmt, *args):  # quiet: only errors
        if args and str(args[1])[:1] in "45":
            super().log_message(fmt, *args)

    # ---- static files: gzip + caching ----
    def do_GET(self):
        if not self.gate():
            return
        if not PUBLIC["on"] and self.path.split("?")[0] == "/api/me":
            return self.send_json(200, {"username": None})  # no accounts at home: nobody in particular
        if self.path.startswith("/llm/"):
            return self.relay("GET")
        if self.path.startswith("/mp/"):
            return mp_relay().handle(self, "GET", self._user)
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
        self._body_read = False
        if not self.gate():
            if not self._body_read:
                self.close_connection = True  # its body was never read: do not take it for the next request
            return
        if self.path.startswith("/llm/"):
            return self.relay("POST")
        if not PUBLIC["on"] and self.path.split("?")[0] == "/api/report":
            return self.report(None)
        if self.path.startswith("/mp/"):
            return mp_relay().handle(self, "POST", self._user)
        self.close_connection = True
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


# ---- the owner's admin page: its own server on 127.0.0.1 only (Funnel forwards to the game's port, never this one) ----
ADMIN = {"port": 8768, "csrf": secrets.token_urlsafe(32), "public_url": os.environ.get("PP_PUBLIC_URL", "")}
ADMIN_NOTES = {
    "approved": "Approved.", "disabled": "Disabled and signed out.", "enabled": "Re-enabled.", "deleted": "Deleted.",
    "signedout": "Signed out everywhere.", "invite": "New invite code made - the old one no longer works.",
    "created": "Account created and approved. Log in with it on the game's page.", "gone": "That account is gone.",
}
ADMIN_CSS = PAGE_CSS.replace('url("/assets/fonts/PressStart2P-Regular.ttf")', 'url("/font.ttf")') + """
body { display: block; font-family: system-ui, sans-serif; font-size: 15px; line-height: 1.45; }
main { max-width: 1100px; margin: 0 auto; }
h1 { font-family: "Press Start 2P", monospace; }
h2 { font-family: "Press Start 2P", monospace; font-size: 12px; margin-top: 26px; }
table { width: 100%; border-collapse: collapse; margin-top: 8px; }
th, td { text-align: left; padding: 8px 6px; border-bottom: 2px solid #4a5f72; vertical-align: top; }
th { color: #9fb0bc; font-size: 12px; text-transform: uppercase; }
td form { display: inline; }
td button, form.inline button { margin: 2px 4px 2px 0; padding: 6px 9px; font-size: 12px; font-family: "Press Start 2P", monospace; }
button.danger { background: #c97a6a; box-shadow: inset -3px -3px 0 #8a4434, inset 3px 3px 0 #e8a898; }
.st { font-family: "Press Start 2P", monospace; font-size: 10px; padding: 3px 6px; border: 2px solid #0b0b0b; }
.st.pending { background: #e8c878; color: #0b0b0b; } .st.approved { background: #6f9a52; color: #0b0b0b; } .st.disabled { background: #6a6a6a; color: #0b0b0b; }
.warn { color: #ffb4a8; }
code { font-size: 16px; color: #ffffff; background: #183452; padding: 2px 6px; border: 2px solid #0b0b0b; user-select: all; }
.row { display: flex; gap: 12px; flex-wrap: wrap; align-items: flex-end; }
.row label { margin-top: 0; } .row input { width: 200px; } .row button { margin-top: 0; }
.scroll { overflow-x: auto; }
"""


def ago(t, now=None):
    if not t:
        return "never"
    s = int((now or time.time()) - t)
    if s < 90:
        return "just now"
    for size, unit in ((86400, "day"), (3600, "hour"), (60, "min")):
        if s >= size:
            n = s // size
            return f"{n} {unit}{'s' if n > 1 and unit != 'min' else ''} ago"


def when(t):
    return time.strftime("%Y-%m-%d %H:%M", time.localtime(t)) if t else ""


def admin_page(note="", base="", csrf=None, remote=False):
    store, now = PUBLIC["store"], time.time()
    csrf = csrf or ADMIN["csrf"]
    rows = store.listing()
    pending = sum(1 for r in rows if r["status"] == "pending")

    def button(key, op, label, cls=""):
        return (f'<form method="post" action="{base}/do"><input type="hidden" name="csrf" value="{esc(csrf)}">'
                f'<input type="hidden" name="user" value="{esc(key)}"><input type="hidden" name="op" value="{op}">'
                f'<button type="submit"{" class=" + chr(34) + cls + chr(34) if cls else ""}>{label}</button></form>')

    trs = []
    for r in rows:
        key, st = r["key"], r["status"]
        acts = []
        if st == "pending":
            acts.append(button(key, "approve", "Approve"))
        if st == "approved":
            acts.append(button(key, "disable", "Disable"))
            if r["session"]:
                acts.append(button(key, "signout", "Log out everywhere"))
        if st == "disabled":
            acts.append(button(key, "enable", "Re-enable"))
        acts.append(button(key, "delete", "Delete", "danger"))
        recent = r.get("recent") or []
        places = len({ip for _, ip in recent})
        places_txt = f'<br><span class="{"warn" if places > 2 else "small"}">{places} different addresses in the last {len(recent)} logins</span>' if recent else ""
        sess = f'online, {esc(ago(r["last_seen"], now))}' if r["session"] else "not logged in"
        trs.append(
            f'<tr><td><b>{esc(r["username"])}</b>{" (owner)" if r.get("role") == "owner" else ""}</td>'
            f'<td><span class="st {esc(st)}">{esc(st)}</span></td>'
            f'<td title="{esc(when(r.get("created")))}">{esc(ago(r.get("created"), now))}'
            f'<br><span class="small">from {esc(r.get("signup_ip") or "-")}</span></td>'
            f'<td title="{esc(when(r.get("last_seen")))}">{esc(ago(r.get("last_seen"), now))}<br><span class="small">{sess}</span></td>'
            f'<td>{esc(r.get("last_ip") or "-")}{places_txt}</td>'
            f'<td>{int(r.get("logins") or 0)}</td><td>{"".join(acts)}</td></tr>')
    table = ('<div class="scroll"><table><thead><tr><th>Name</th><th>Status</th><th>Signed up</th><th>Last seen</th>'
             '<th>Last address</th><th>Logins</th><th>Actions</th></tr></thead><tbody>'
             + "".join(trs) + "</tbody></table></div>") if rows else '<p class="small">No accounts yet.</p>'
    signup_at = esc(ADMIN["public_url"].rstrip("/") + "/signup") if ADMIN["public_url"] else "the game link + /signup"
    code = invite_code()
    owner_hint = "" if store.has_owner() else msg("No owner account yet: make yours below, then log in with it on the game's page like everyone else.", "good")
    title = f"({pending}) Admin" if pending else "Admin"
    remote_end = '<p class="small">Owner admin on the public link. Making owner accounts is only possible on the PC.</p><!--END-->'
    body = f"""<h2>Accounts - {pending} waiting for approval</h2>{msg(note, "good")}{owner_hint}
<p><a href="{base}/">Refresh</a>{' &middot; <a href="/">Back to the game</a>' if remote else ''}</p>
{table}
<h2>Invite code</h2>
<p>Friends sign up at <code>{signup_at}</code> with the invite code <code>{esc(code) if code else "(sign-ups closed)"}</code>.
Every sign-up still waits for you to approve it.</p>
<form method="post" action="{base}/invite" class="inline"><input type="hidden" name="csrf" value="{esc(csrf)}">
<button type="submit">New invite code</button></form>
<p class="small">The old code stops working at once (accounts already made are not affected).</p>
{remote_end if remote else ""}<h2>Add an approved account (yours)</h2>
<form method="post" action="/owner"><input type="hidden" name="csrf" value="{esc(csrf)}"><div class="row">
<div><label for="u">Username</label><input id="u" name="username" maxlength="20" autocomplete="off" required></div>
<div><label for="p">Password (8+)</label><input id="p" name="password" type="password" minlength="8" maxlength="200" autocomplete="new-password" required></div>
<div><label for="c">Again</label><input id="c" name="confirm" type="password" minlength="8" maxlength="200" autocomplete="new-password" required></div>
<div><button type="submit">Create</button></div></div></form>
<p class="small">This page only opens on this PC ({esc(PUBLIC["admin_url"])}); the public link cannot reach it.</p>"""
    if remote:
        body = body.split("<!--END-->")[0]
        return page(title, body, css=ADMIN_CSS.replace('url("/font.ttf")', 'url("/assets/fonts/PressStart2P-Regular.ttf")'), h1="PIXEL POWERS")
    return page(title, body, css=ADMIN_CSS, h1="PIXEL POWERS", icon="/icon.svg")


class AdminHandler(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "PixelPowersAdmin"

    def log_message(self, fmt, *args):
        if args and str(args[1])[:1] in "45":
            super().log_message(fmt, *args)

    def allowed(self):
        """Only a browser on this PC talking to this port by its own name (stops DNS rebinding), never via a proxy,
        and form posts only from this page (the CSRF token, plus Origin when the browser sends one)."""
        port = self.server.server_address[1]
        hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}
        if (self.headers.get("Host") or "").lower() not in hosts or self.client_address[0] not in ("127.0.0.1", "::1"):
            return False
        if any(self.headers.get(h) for h in ("X-Forwarded-For", "X-Forwarded-Host", "X-Forwarded-Proto", "Tailscale-Funnel-Request")):
            return False
        if self.command == "POST":
            origin = self.headers.get("Origin")
            if origin and origin.lower() not in {"http://" + h for h in hosts}:
                return False
        return True

    def send_body(self, status, data, ctype, extra=()):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")  # (no-referrer would make Chrome send "Origin: null" on its own forms)
        self.send_header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self'; form-action 'self'; frame-ancestors 'none'")
        for k, v in extra:
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def deny(self):
        self.close_connection = True  # a post's body may be unread
        self.send_body(403, b"Forbidden", "text/plain")

    def do_GET(self):
        if not self.allowed():
            return self.deny()
        path, _, query = self.path.partition("?")
        if path == "/":
            note = ADMIN_NOTES.get(urllib.parse.parse_qs(query).get("done", [""])[0], "")
            return self.send_body(200, admin_page(note).encode("utf-8"), "text/html; charset=utf-8")
        if path in ("/font.ttf", "/icon.svg"):
            name, ctype = (("fonts", "PressStart2P-Regular.ttf"), "font/ttf") if path == "/font.ttf" else (("icon.svg",), "image/svg+xml")
            with open(os.path.join(ROOT, "assets", *name), "rb") as f:
                return self.send_body(200, f.read(), ctype)
        self.send_body(404, b"Not found", "text/plain")

    def do_HEAD(self):
        self.do_GET()

    def do_POST(self):
        if not self.allowed():
            return self.deny()
        try:
            n = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            n = -1
        if n < 0 or n > MAX_FORM:
            self.close_connection = True
            return self.send_body(413, b"Too large", "text/plain")
        form = {k: v[0] for k, v in urllib.parse.parse_qs(self.rfile.read(n).decode("utf-8", "replace")).items()}
        if not hmac.compare_digest(form.get("csrf", "").encode("utf-8"), ADMIN["csrf"].encode("utf-8")):
            return self.deny()
        store, path = PUBLIC["store"], self.path.split("?")[0]
        done = "gone"
        if path == "/do":
            key, op = form.get("user", ""), form.get("op", "")
            ok = {"approve": lambda: store.set_status(key, "approved"), "disable": lambda: store.set_status(key, "disabled"),
                  "enable": lambda: store.set_status(key, "approved"), "delete": lambda: store.delete(key),
                  "signout": lambda: store.end_sessions(key)}.get(op, lambda: False)()
            if ok:
                done = {"approve": "approved", "disable": "disabled", "enable": "enabled", "delete": "deleted", "signout": "signedout"}[op]
                print(f"{time.strftime('%H:%M')} admin: {op} {key}", flush=True)
        elif path == "/invite":
            new_invite_code()
            done = "invite"
        elif path == "/owner":
            problem = accounts.password_problem(form.get("password", ""), form.get("confirm", ""))
            problem = accounts.username_problem(form.get("username", "")) or problem
            problem = problem or store.create(form.get("username", ""), form.get("password", ""), "this PC", status="approved", role="owner")
            if problem:
                return self.send_body(400, admin_page("").replace("<h2>Accounts", msg(problem) + "<h2>Accounts", 1).encode("utf-8"), "text/html; charset=utf-8")
            done = "created"
        else:
            return self.send_body(404, b"Not found", "text/plain")
        self.send_response(303)
        self.send_header("Location", "/?done=" + done)
        self.send_header("Content-Length", "0")
        self.end_headers()


def start_public(port, admin_port, local=None, directory=None):
    """Public mode: the game on 127.0.0.1:port (for Funnel) and the admin page on 127.0.0.1:admin_port, both
    serving in threads. Returns the two servers."""
    global LOCAL
    if local:
        LOCAL = local
    PUBLIC["on"], PUBLIC["store"] = True, accounts.Store(LOCAL)
    PUBLIC["admin_url"] = f"http://127.0.0.1:{admin_port}/"
    password_file("friends-password.txt")  # the invite code, made on first run
    handler = functools.partial(Handler, directory=directory or ROOT)
    game = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    admin = http.server.ThreadingHTTPServer(("127.0.0.1", admin_port), AdminHandler)
    for srv in (game, admin):
        threading.Thread(target=srv.serve_forever, daemon=True).start()
    return game, admin


if __name__ == "__main__":
    os.chdir(ROOT)
    sys.stdout.reconfigure(line_buffering=True)  # sign-up notices show at once, even when the output is piped
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    # "lan": also reachable from other devices on your network (your Chromebook on the same Wi-Fi, or over Tailscale)
    lan = "lan" in sys.argv[2:]
    if "public" in sys.argv[2:]:
        # behind Tailscale Funnel (it connects from this PC), so listen on this PC only - never the open network
        admin_port = int(os.environ.get("PP_ADMIN_PORT", "8768"))
        start_public(port, admin_port)
        print(f"Pixel Powers (accounts) on http://127.0.0.1:{port}/ for the public link - friends sign up with the invite code")
        print(f"Admin page (this PC only): {PUBLIC['admin_url']}  - approve sign-ups, see who plays, change the invite code")
        if not PUBLIC["store"].has_owner():
            print("No owner account yet: make yours on the admin page, then log in with it like everyone else.")
        n = PUBLIC["store"].pending_count()
        if n:
            print(f"{n} sign-up(s) waiting for approval - open {PUBLIC['admin_url']}")
        if "open" in sys.argv[2:]:
            import webbrowser
            webbrowser.open(PUBLIC["admin_url"])
        try:
            threading.Event().wait()
        except KeyboardInterrupt:
            sys.exit(0)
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
