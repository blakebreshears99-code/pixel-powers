"""The multiplayer relay (docs/multiplayer.md), served by tools/serve.py under /mp/. Python standard library only.

Deterministic lockstep: every player's browser runs the same game and only orders travel. The relay does not simulate:
it keeps the lobby, one ordered log per game (orders stamped with the released game day and a sequence number, the
host's day releases and clock, players coming and going, chat), the month hashes, and the host's latest checkpoint.
Clients read the log as Server-Sent Events (GET /mp/<game>/stream) and write with POSTs.

Games live in local/mp/<game>/ (game.json, log.jsonl, checkpoint.gz) and survive a restart of the server.
"""
import json, os, re, secrets, threading, time

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
MAX_PLAYERS = 6
MAX_GAMES = 40
MAX_BODY = 64 * 1024          # a JSON message
MAX_CHECKPOINT = 24 * 1024 * 1024
MAX_ARGS = 16 * 1024          # one order's arguments, as JSON
HOST_AWAY = 6.0               # seconds without the host's heartbeat: everyone pauses
PLAYER_GONE = 15.0            # seconds without a player's heartbeat: the computer plays their nation
PING = 15.0                   # SSE keep-alive
RATE, BURST = 25.0, 120.0     # messages a second per player (token bucket)
NAME = re.compile(r"^[A-Za-z0-9 _.-]{1,20}$")
GAME_ID = re.compile(r"^[a-f0-9]{8}$")


def order_paths():
    """The orders a player may give: the list in src/game/lockstep.js (the one whitelist, read from the game's code)."""
    with open(os.path.join(ROOT, "src", "game", "lockstep.js"), encoding="utf-8") as f:
        src = f.read()
    m = re.search(r"const ORDER_PATHS = \[(.*?)\];", src, re.S)
    return set(re.findall(r'"([A-Za-z.]+)"', m.group(1)))


class Game:
    def __init__(self, gid, folder):
        self.id, self.folder = gid, folder
        self.host = None          # the host's name
        self.params = {}          # the start: seed, difficulty, historicalAI, custom
        self.players = {}         # name -> {nation, ready, token, seen, online, ai}
        self.started = False
        self.log = []             # the events, in order; an event's index is its SSE id
        self.released, self.paused, self.speed, self.away, self.seq = None, True, 3, False, 0
        self.release_at = []      # [(day, log index)] of the releases, in order
        self.hashes = {}          # day -> {name: hash}
        self.desynced = {}        # name -> day already told to resync
        self.checkpoint = None    # {day, hash, from}
        self.buckets = {}         # name -> [tokens, time]
        self.created = time.time()

    # ---- what the lobby and the games list show ----
    def roster(self):
        return [{"name": n, "nation": p["nation"], "ready": p["ready"], "online": p["online"], "host": n == self.host, "ai": p.get("ai", False)}
                for n, p in self.players.items()]

    def summary(self):
        return {"id": self.id, "host": self.host, "players": self.roster(), "started": self.started, "released": self.released,
                "paused": self.paused, "away": self.away, "created": int(self.created)}

    def meta(self):
        return {"id": self.id, "host": self.host, "params": self.params, "players": self.players, "started": self.started, "created": self.created,
                "checkpoint": self.checkpoint}

    def state(self):
        return {"t": "hello", "game": self.summary(), "params": self.params, "humans": self.humans(), "released": self.released,
                "paused": self.paused, "speed": self.speed, "away": self.away, "length": len(self.log), "checkpoint": self.checkpoint}

    def humans(self):
        return {n: p["nation"] for n, p in self.players.items()}

    def primary(self):
        return self.players[self.host]["nation"] if self.host in self.players else None


class Relay:
    def __init__(self, folder):
        self.folder = folder
        self.games = {}
        self.cond = threading.Condition()
        self.paths = order_paths()
        self.load()
        threading.Thread(target=self.watch, daemon=True).start()

    # ---------- persistence ----------
    def load(self):
        if not os.path.isdir(self.folder):
            return
        for gid in os.listdir(self.folder):
            d = os.path.join(self.folder, gid)
            if not GAME_ID.match(gid) or not os.path.isfile(os.path.join(d, "game.json")):
                continue
            try:
                with open(os.path.join(d, "game.json"), encoding="utf-8") as f:
                    m = json.load(f)
                g = Game(gid, d)
                g.host, g.params, g.players, g.started, g.created = m["host"], m["params"], m["players"], m["started"], m.get("created", time.time())
                g.checkpoint = m.get("checkpoint")
                for p in g.players.values():
                    p["online"], p["seen"] = False, 0
                if os.path.isfile(os.path.join(d, "log.jsonl")):
                    with open(os.path.join(d, "log.jsonl"), encoding="utf-8") as f:
                        for line in f:
                            if line.strip():
                                self.replay(g, json.loads(line))
                g.paused = True  # a game loaded from disk waits for its host
                self.games[gid] = g
            except (OSError, ValueError, KeyError):
                continue

    def replay(self, g, ev):
        g.log.append(ev)
        t = ev.get("t")
        if t == "release":
            g.released = ev["day"]
            g.release_at.append((ev["day"], len(g.log) - 1))
        elif t == "clock":
            g.paused, g.speed = ev["paused"], ev.get("speed", g.speed)
        elif t == "order":
            g.seq = max(g.seq, ev["seq"])
        elif t == "players":
            for r in ev["players"]:
                if r["name"] in g.players:
                    g.players[r["name"]]["ai"] = r.get("ai", False)

    def save_meta(self, g):
        os.makedirs(g.folder, exist_ok=True)
        tmp = os.path.join(g.folder, "game.json.tmp")
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(g.meta(), f)
        os.replace(tmp, os.path.join(g.folder, "game.json"))

    def append(self, g, ev):
        """Add an event to a game's log (call with the lock held), write it down and wake the streams."""
        self.replay(g, ev)
        if g.started or ev.get("t") in ("lobby", "start"):
            os.makedirs(g.folder, exist_ok=True)
            with open(os.path.join(g.folder, "log.jsonl"), "a", encoding="utf-8") as f:
                f.write(json.dumps(ev, separators=(",", ":")) + "\n")
        self.cond.notify_all()

    def players_event(self, g):
        self.append(g, {"t": "players" if g.started else "lobby", "players": g.roster(), "host": g.host})

    # ---------- the watchman: the host's heartbeat, and players who left ----------
    def watch(self):
        while True:
            time.sleep(1.0)
            self.tick(time.time())

    def tick(self, now):
        with self.cond:
            for g in self.games.values():
                if not g.started:
                    continue
                h = g.players.get(g.host)
                if h and h["online"] and not g.away and now - h["seen"] > HOST_AWAY:
                    g.away = True
                    self.append(g, {"t": "clock", "paused": True, "speed": g.speed, "away": True})
                for name, p in g.players.items():
                    if p["online"] and now - p["seen"] > PLAYER_GONE:
                        p["online"] = False
                        self.control(g, name, False)
                        self.players_event(g)

    def control(self, g, name, human):
        """A nation handed to the computer (its player left) or back: a stamped order like any other."""
        p = g.players[name]
        if p.get("ai", False) == (not human) or g.released is None:
            return
        p["ai"] = not human
        g.seq += 1
        self.append(g, {"t": "order", "seq": g.seq, "day": g.released, "player": "", "nation": -1, "path": "$control", "args": [p["nation"], human]})

    def seen(self, g, name, now):
        p = g.players[name]
        p["seen"] = now
        if not p["online"]:
            p["online"] = True
            if g.started:
                self.control(g, name, True)
            self.players_event(g)
        if name == g.host and g.away:
            g.away = False
            self.append(g, {"t": "away", "away": False})

    # ---------- requests ----------
    def take(self, g, name, now):
        """The rate limit: False when this player sends too much."""
        tokens, t = g.buckets.get(name, (BURST, now))
        tokens = min(BURST, tokens + (now - t) * RATE)
        if tokens < 1:
            g.buckets[name] = (tokens, now)
            return False
        g.buckets[name] = (tokens - 1, now)
        return True

    def who(self, g, token, user):
        """The player a token belongs to (and, on the public link, to this account)."""
        if not isinstance(token, str) or not token:
            return None
        for name, p in g.players.items():
            if secrets.compare_digest(p["token"], token) and (user is None or name == user):
                return name
        return None

    def new_game(self, user, body):
        name = user or body.get("name")
        if not isinstance(name, str) or not NAME.match(name):
            return 400, {"error": "Type a name: letters, digits, spaces, up to 20"}
        params = body.get("params") or {}
        clean = {"seed": int(params.get("seed", 1)) & 0x7fffffff, "difficulty": str(params.get("difficulty", "regular"))[:12],
                 "historicalAI": bool(params.get("historicalAI", True)), "custom": params.get("custom") if isinstance(params.get("custom"), dict) else None,
                 "start": "1936"}
        nation = body.get("nation")
        if not isinstance(nation, int) or nation < 0 or nation > 10000:
            return 400, {"error": "Choose a nation"}
        with self.cond:
            live = [g for g in self.games.values()]
            if len(live) >= MAX_GAMES:
                return 429, {"error": "Too many games on this PC - delete old ones in local/mp"}
            gid = secrets.token_hex(4)
            g = Game(gid, os.path.join(self.folder, gid))
            g.host, g.params = name, clean
            tok = secrets.token_urlsafe(18)
            g.players[name] = {"nation": nation, "ready": True, "token": tok, "seen": time.time(), "online": True, "ai": False}
            self.games[gid] = g
            self.save_meta(g)
            self.players_event(g)
        return 200, {"id": gid, "token": tok, "name": name}

    def join(self, g, user, body):
        name = user or body.get("name")
        if not isinstance(name, str) or not NAME.match(name):
            return 400, {"error": "Type a name: letters, digits, spaces, up to 20"}
        with self.cond:
            if name in g.players:
                p = g.players[name]
                # the same account (public link), or the same name not playing right now (at home): take the seat back
                if user is None and p["online"] and not secrets.compare_digest(p["token"], str(body.get("token") or "")):
                    return 409, {"error": "Someone called " + name + " is already in this game"}
                self.seen(g, name, time.time())
                return 200, {"token": p["token"], "name": name, "nation": p["nation"]}
            if g.started:
                return 409, {"error": "This game has started: only its players can rejoin"}
            if len(g.players) >= MAX_PLAYERS:
                return 409, {"error": "This game is full (6 players)"}
            tok = secrets.token_urlsafe(18)
            g.players[name] = {"nation": None, "ready": False, "token": tok, "seen": time.time(), "online": True, "ai": False}
            self.save_meta(g)
            self.players_event(g)
            return 200, {"token": tok, "name": name, "nation": None}

    def lobby(self, g, name, body):
        with self.cond:
            if g.started:
                return 409, {"error": "Already started"}
            p = g.players[name]
            if "nation" in body:
                n = body["nation"]
                if n is not None and (not isinstance(n, int) or n < 0 or n > 10000):
                    return 400, {"error": "Bad nation"}
                if n is not None and any(q["nation"] == n for k, q in g.players.items() if k != name):
                    return 409, {"error": "Another player has that nation"}
                p["nation"] = n
                if n is None:
                    p["ready"] = False
            if "ready" in body:
                p["ready"] = bool(body["ready"]) and p["nation"] is not None
            self.save_meta(g)
            self.players_event(g)
        return 200, {"ok": True}

    def start(self, g, name, body):
        with self.cond:
            if name != g.host:
                return 403, {"error": "Only the host starts the game"}
            if g.started:
                return 409, {"error": "Already started"}
            if any(p["nation"] is None or not p["ready"] for p in g.players.values()):
                return 409, {"error": "Everyone must choose a nation and be ready"}
            day = body.get("day")
            if not isinstance(day, int):
                return 400, {"error": "Bad day"}
            g.started = True
            self.append(g, {"t": "start", "params": g.params, "humans": g.humans(), "primary": g.primary()})
            self.append(g, {"t": "release", "day": day})
            self.append(g, {"t": "clock", "paused": True, "speed": g.speed})
            self.save_meta(g)
        return 200, {"ok": True}

    def send(self, g, name, body, now):
        t = body.get("t")
        with self.cond:
            if not self.take(g, name, now):
                return 429, {"error": "Too fast"}
            self.seen(g, name, now)
            if t == "hb":
                return 200, {"ok": True}
            if t == "chat":
                text = str(body.get("text") or "").strip()[:200]
                if text:
                    self.append(g, {"t": "chat", "from": name, "text": text})
                return 200, {"ok": True}
            if not g.started:
                return 409, {"error": "Not started"}
            host = name == g.host
            if t == "order":
                path, args = body.get("path"), body.get("args", [])
                if path not in self.paths or not isinstance(args, list) or len(json.dumps(args)) > MAX_ARGS:
                    return 400, {"error": "Not an order"}
                p = g.players[name]
                g.seq += 1
                self.append(g, {"t": "order", "seq": g.seq, "day": g.released, "player": name, "nation": p["nation"], "path": path, "args": args})
                return 200, {"seq": g.seq, "day": g.released}
            if t == "tick":
                day = body.get("day")
                if not host:
                    return 403, {"error": "Only the host keeps time"}
                if not isinstance(day, int) or (g.released is not None and day > g.released + 10):
                    return 400, {"error": "Bad day"}
                if g.paused or g.away:
                    return 200, {"ok": False}  # (a tick sent before the pause: time stands still)
                if g.released is None or day > g.released:
                    ev, lead = {"t": "release", "day": day}, body.get("lead")
                    if isinstance(lead, int) and 1 <= lead <= 10:
                        ev["lead"] = lead  # (how far ahead the host releases: the others' catching-up mark)
                    self.append(g, ev)
                return 200, {"ok": True}
            if t == "clock":
                if not host:
                    return 403, {"error": "Only the host controls time"}
                speed = body.get("speed", g.speed)
                if not isinstance(speed, int) or not 1 <= speed <= 5:
                    return 400, {"error": "Bad speed"}
                self.append(g, {"t": "clock", "paused": bool(body.get("paused")), "speed": speed})
                return 200, {"ok": True}
            if t == "hash":
                day, h = body.get("day"), body.get("hash")
                if not isinstance(day, int) or not isinstance(h, str) or len(h) > 64:
                    return 400, {"error": "Bad hash"}
                g.hashes.setdefault(day, {})[name] = h
                for old in [d for d in g.hashes if d < day - 400]:
                    del g.hashes[old]
                self.compare(g, day)
                return 200, {"ok": True}
            if t == "resynced":
                g.desynced.pop(name, None)
                return 200, {"ok": True}
            return 400, {"error": "Unknown message"}

    def compare(self, g, day):
        """A player whose month hash differs from the host's must reload from the host's checkpoint."""
        hs = g.hashes.get(day, {})
        ref = hs.get(g.host)
        if ref is None:
            return
        for name, h in hs.items():
            if h != ref and name not in g.desynced:
                g.desynced[name] = day
                self.append(g, {"t": "desync", "player": name, "day": day})

    def put_checkpoint(self, g, name, day, h, data):
        with self.cond:
            if name != g.host:
                return 403, {"error": "Only the host files checkpoints"}
            if g.released is None or day >= g.released or (g.checkpoint and day < g.checkpoint["day"]):
                return 400, {"error": "Bad day"}
            start = next((i for d, i in g.release_at if d >= day + 1), len(g.log))
            os.makedirs(g.folder, exist_ok=True)
            tmp = os.path.join(g.folder, "checkpoint.gz.tmp")
            with open(tmp, "wb") as f:
                f.write(data)
            os.replace(tmp, os.path.join(g.folder, "checkpoint.gz"))
            g.checkpoint = {"day": day, "hash": h, "from": start}
            self.save_meta(g)
            self.append(g, {"t": "checkpoint", "day": day})
        return 200, {"ok": True}

    # ---------- HTTP (called by serve.py's handler) ----------
    def handle(self, req, method, user):
        """req: the http.server handler; user: the signed-in account on the public link, None at home."""
        path = req.clean_path() or ""
        query = dict(p.split("=", 1) for p in req.path.split("?", 1)[1].split("&") if "=" in p) if "?" in req.path else {}
        parts = path.strip("/").split("/")
        now = time.time()
        if parts == ["mp", "list"] and method == "GET":
            with self.cond:
                games = [g.summary() for g in sorted(self.games.values(), key=lambda g: -g.created)]
            return req.send_json(200, {"games": games, "me": user})
        if parts == ["mp", "new"] and method == "POST":
            body = self.body(req)
            if body is None:
                return req.send_json(400, {"error": "Bad request"})
            return req.send_json(*self.new_game(user, body))
        if len(parts) < 3 or parts[0] != "mp" or not GAME_ID.match(parts[1]):
            return req.send_json(404, {"error": "No such game"})
        g = self.games.get(parts[1])
        if not g:
            return req.send_json(404, {"error": "No such game"})
        action = parts[2]
        if action == "join" and method == "POST":
            body = self.body(req)
            if body is None:
                return req.send_json(400, {"error": "Bad request"})
            return req.send_json(*self.join(g, user, body))
        token = req.headers.get("X-MP-Token") or query.get("token")
        name = self.who(g, token, user)
        if not name:
            return req.send_json(403, {"error": "Not a player in this game"})
        if action == "stream" and method == "GET":
            return self.stream(req, g, name, query)
        if action == "checkpoint" and method == "GET":
            return self.get_checkpoint(req, g)
        if action == "checkpoint" and method == "POST":
            try:
                n = int(req.headers.get("Content-Length") or -1)
                day = int(query.get("day", "x"))
            except ValueError:
                n, day = -1, None
            if n < 0 or n > MAX_CHECKPOINT:
                req.close_connection = True
                return req.send_json(413, {"error": "Too big"})
            data = req.rfile.read(n)
            req._body_read = True
            if not data.startswith(b"\x1f\x8b"):
                return req.send_json(400, {"error": "Not gzip"})
            return req.send_json(*self.put_checkpoint(g, name, day, query.get("hash", "")[:64], data))
        if method != "POST":
            return req.send_json(405, {"error": "POST"})
        body = self.body(req)
        if body is None:
            return req.send_json(400, {"error": "Bad request"})
        if action == "lobby":
            return req.send_json(*self.lobby(g, name, body))
        if action == "start":
            return req.send_json(*self.start(g, name, body))
        if action == "send":
            return req.send_json(*self.send(g, name, body, now))
        return req.send_json(404, {"error": "No such action"})

    def body(self, req):
        try:
            n = int(req.headers.get("Content-Length") or 0)
        except ValueError:
            n = -1
        if n < 0 or n > MAX_BODY:
            req.close_connection = True
            return None
        raw = req.rfile.read(n)
        req._body_read = True
        try:
            v = json.loads(raw.decode("utf-8") or "{}")
        except (ValueError, UnicodeDecodeError):
            return None
        return v if isinstance(v, dict) else None

    def get_checkpoint(self, req, g):
        cp = g.checkpoint
        f = os.path.join(g.folder, "checkpoint.gz")
        if not cp or not os.path.isfile(f):
            return req.send_json(404, {"error": "No checkpoint yet"})
        with open(f, "rb") as fh:
            data = fh.read()
        req.send_response(200)
        req.send_header("Content-Type", "application/gzip")
        req.send_header("Content-Length", str(len(data)))
        req.send_header("Cache-Control", "no-store")
        req.send_header("X-MP-Day", str(cp["day"]))
        req.send_header("X-MP-From", str(cp["from"]))
        req.end_headers()
        req.wfile.write(data)

    def stream(self, req, g, name, query):
        """Server-Sent Events: a hello with the game's state, then the log from ?from= (or Last-Event-ID + 1)."""
        try:
            i = int(req.headers.get("Last-Event-ID")) + 1
        except (TypeError, ValueError):
            try:
                i = int(query.get("from", "0"))
            except ValueError:
                i = 0
        req.close_connection = True
        req.send_response(200)
        req.send_header("Content-Type", "text/event-stream")
        req.send_header("Cache-Control", "no-store")
        req.send_header("X-Accel-Buffering", "no")
        req.end_headers()
        with self.cond:
            self.seen(g, name, time.time())
            hello = g.state()
            hello["me"] = name
        try:
            req.wfile.write(("event: hello\ndata: " + json.dumps(hello) + "\n\n").encode())
            req.wfile.flush()
            while True:
                with self.cond:
                    if i >= len(g.log):
                        self.cond.wait(PING)
                    batch = g.log[i:i + 500]
                    if g.players.get(name) is None:
                        return
                if not batch:
                    req.wfile.write(b": ping\n\n")
                else:
                    out = []
                    for ev in batch:
                        out.append("id: %d\ndata: %s\n\n" % (i, json.dumps(ev, separators=(",", ":"))))
                        i += 1
                    req.wfile.write("".join(out).encode())
                req.wfile.flush()
        except (OSError, ValueError):
            return
