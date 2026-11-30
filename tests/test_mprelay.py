"""The multiplayer relay (tools/mprelay.py, served by tools/serve.py under /mp/): lobby, stamping and sequence, the host's
clock, validation, Server-Sent Events, hashes and resync, checkpoints, the host away, players leaving, a restart of the
server, and the account gate on the public link. Run: python -m unittest. Uses ports 8800-8803 and temporary folders."""
import functools, gzip, http.client, http.server, json, os, shutil, socket, sys, tempfile, threading, time, unittest, urllib.parse

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
import serve, mprelay  # noqa: E402

HOME, PUB, PUB_ADMIN = 8800, 8802, 8803


def call(port, method, path, body=None, token=None, cookie=None, raw=None, headers=None):
    h = {"Host": f"127.0.0.1:{port}"}
    if token:
        h["X-MP-Token"] = token
    if cookie:
        h["Cookie"] = f"pp_session={cookie}"
    data = raw
    if body is not None:
        data = json.dumps(body).encode()
        h["Content-Type"] = "application/json"
    h.update(headers or {})
    c = http.client.HTTPConnection("127.0.0.1", port, timeout=10)
    c.request(method, path, body=data, headers=h)
    r = c.getresponse()
    out = r.read()
    c.close()
    try:
        return r.status, json.loads(out.decode() or "null"), r.headers
    except ValueError:
        return r.status, out, r.headers


class Stream:
    """An SSE reader: events as dicts (with "_id"), the hello first."""
    def __init__(self, port, gid, token, frm=0, last_id=None, cookie=None):
        self.sock = socket.create_connection(("127.0.0.1", port), timeout=5)
        extra = f"Last-Event-ID: {last_id}\r\n" if last_id is not None else ""
        if cookie:
            extra += f"Cookie: pp_session={cookie}\r\n"
        self.sock.sendall(f"GET /mp/{gid}/stream?token={urllib.parse.quote(token)}&from={frm} HTTP/1.1\r\nHost: 127.0.0.1\r\n{extra}\r\n".encode())
        self.buf = b""
        head = self._until(b"\r\n\r\n")
        self.status = int(head.split(b" ")[1])

    def _until(self, sep):
        while sep not in self.buf:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise EOFError
            self.buf += chunk
        part, self.buf = self.buf.split(sep, 1)
        return part

    def next(self):
        while True:
            block = self._until(b"\n\n").decode()
            ev, eid, data = None, None, None
            for line in block.split("\n"):
                if line.startswith("event: "):
                    ev = line[7:]
                elif line.startswith("id: "):
                    eid = int(line[4:])
                elif line.startswith("data: "):
                    data = json.loads(line[6:])
            if data is not None:
                data["_id"] = eid
                if ev:
                    data["_event"] = ev
                return data

    def until(self, pred, n=200):
        for _ in range(n):
            e = self.next()
            if pred(e):
                return e
        raise AssertionError("event not seen")

    def close(self):
        self.sock.close()


class HomeRelay(unittest.TestCase):
    """At home (no accounts): players type a name."""
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.mkdtemp(prefix="pp-mp-")
        serve.PUBLIC["on"] = False
        serve.LOCAL = cls.tmp
        serve._mp["relay"] = None
        cls.srv = http.server.ThreadingHTTPServer(("127.0.0.1", HOME), functools.partial(serve.Handler, directory=serve.ROOT))
        threading.Thread(target=cls.srv.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.srv.shutdown()
        cls.srv.server_close()
        serve._mp["relay"] = None
        shutil.rmtree(cls.tmp, ignore_errors=True)

    def game(self, guests=("Bo",)):
        st, r, _ = call(HOME, "POST", "/mp/new", {"name": "Ann", "nation": 25, "params": {"seed": 77, "difficulty": "regular"}})
        self.assertEqual(st, 200, r)
        gid, host = r["id"], r["token"]
        toks = {"Ann": host}
        for i, name in enumerate(guests):
            st, j, _ = call(HOME, "POST", f"/mp/{gid}/join", {"name": name})
            self.assertEqual(st, 200, j)
            toks[name] = j["token"]
            self.assertEqual(call(HOME, "POST", f"/mp/{gid}/lobby", {"nation": 10 + i, "ready": True}, token=j["token"])[0], 200)
        return gid, toks

    def started(self, guests=("Bo",)):
        gid, toks = self.game(guests)
        st, r, _ = call(HOME, "POST", f"/mp/{gid}/start", {"day": 1000}, token=toks["Ann"])
        self.assertEqual(st, 200, r)
        return gid, toks

    def send(self, gid, tok, msg):
        return call(HOME, "POST", f"/mp/{gid}/send", msg, token=tok)

    def test_lobby(self):
        gid, toks = self.game()
        st, r, _ = call(HOME, "GET", "/mp/list")
        g = next(x for x in r["games"] if x["id"] == gid)
        self.assertEqual([p["name"] for p in g["players"]], ["Ann", "Bo"])
        self.assertEqual(g["host"], "Ann")
        # one human per nation; a name taken by someone playing is refused; bad names refused
        self.assertEqual(call(HOME, "POST", f"/mp/{gid}/lobby", {"nation": 25}, token=toks["Bo"])[0], 409)
        self.assertEqual(call(HOME, "POST", f"/mp/{gid}/join", {"name": "Bo"})[0], 409)
        self.assertEqual(call(HOME, "POST", f"/mp/{gid}/join", {"name": "<script>"})[0], 400)
        # not ready: no start; only the host starts
        st, j, _ = call(HOME, "POST", f"/mp/{gid}/join", {"name": "Cy"})
        self.assertEqual(call(HOME, "POST", f"/mp/{gid}/start", {"day": 1000}, token=toks["Ann"])[0], 409)
        call(HOME, "POST", f"/mp/{gid}/lobby", {"nation": 11, "ready": True}, token=j["token"])
        self.assertEqual(call(HOME, "POST", f"/mp/{gid}/start", {"day": 1000}, token=toks["Bo"])[0], 403)
        self.assertEqual(call(HOME, "POST", f"/mp/{gid}/start", {"day": 1000}, token=toks["Ann"])[0], 200)
        # a stranger can't join a started game; the token is the seat
        self.assertEqual(call(HOME, "POST", f"/mp/{gid}/join", {"name": "Dee"})[0], 409)
        self.assertEqual(self.send(gid, "nope", {"t": "hb"})[0], 403)

    def test_stamping_and_the_host_clock(self):
        gid, toks = self.started()
        ann, bo = toks["Ann"], toks["Bo"]
        st, r, _ = self.send(gid, bo, {"t": "order", "path": "build", "args": ["infra", 3]})
        self.assertEqual((st, r["seq"], r["day"]), (200, 1, 1000))  # paused: stamped with the released day
        self.assertEqual(self.send(gid, bo, {"t": "tick", "day": 1001})[0], 403)  # only the host keeps time
        self.assertEqual(self.send(gid, bo, {"t": "clock", "paused": False, "speed": 3})[0], 403)
        self.assertEqual(self.send(gid, ann, {"t": "tick", "day": 1001})[1]["ok"], False)  # paused: time stands still
        self.assertEqual(self.send(gid, ann, {"t": "clock", "paused": False, "speed": 4})[0], 200)
        self.assertEqual(self.send(gid, ann, {"t": "tick", "day": 1002})[0], 200)
        self.assertEqual(self.send(gid, ann, {"t": "tick", "day": 1500})[0], 400)  # no leaping ahead
        st, r, _ = self.send(gid, ann, {"t": "order", "path": "army.order", "args": [[1, 2], 77]})
        self.assertEqual((r["seq"], r["day"]), (2, 1002))
        # validation: the whitelist, the relay's own orders, the size of the arguments
        self.assertEqual(self.send(gid, bo, {"t": "order", "path": "$control", "args": [10, False]})[0], 400)
        self.assertEqual(self.send(gid, bo, {"t": "order", "path": "toSave", "args": []})[0], 400)
        self.assertEqual(self.send(gid, bo, {"t": "order", "path": "build", "args": ["x" * 20000]})[0], 400)
        # the stream: hello, then the log in order with ids; the nation comes from the seat, not the client
        s = Stream(HOME, gid, bo)
        hello = s.next()
        self.assertEqual(hello["_event"], "hello")
        self.assertEqual(hello["me"], "Bo")
        orders = []
        while len(orders) < 2:
            e = s.next()
            if e["t"] == "order" and e["path"] != "$control":
                orders.append(e)
        self.assertEqual([(o["seq"], o["day"], o["nation"], o["player"]) for o in orders], [(1, 1000, 10, "Bo"), (2, 1002, 25, "Ann")])
        last = orders[-1]["_id"]
        s.close()
        # resume after a drop: Last-Event-ID
        s = Stream(HOME, gid, bo, last_id=last)
        s.next()
        self.send(gid, bo, {"t": "chat", "text": "hello <b>"})
        e = s.until(lambda e: e["t"] == "chat")
        self.assertEqual((e["from"], e["text"]), ("Bo", "hello <b>"))
        self.assertGreater(e["_id"], last)
        s.close()

    def test_an_order_is_stamped_with_the_senders_seat(self):
        gid, toks = self.started()
        # Bo (France, 10) claims to be Ann (Germany, 25): the relay stamps the seat's player and nation anyway
        st, r, _ = self.send(gid, toks["Bo"], {"t": "order", "path": "build", "args": ["infra", 3], "nation": 25, "player": "Ann", "seq": 99, "day": 5})
        self.assertEqual((st, r["seq"], r["day"]), (200, 1, 1000))
        self.assertEqual(self.send(gid, "not-a-seat", {"t": "order", "path": "build", "args": []})[0] in (401, 403), True)
        s = Stream(HOME, gid, toks["Ann"])
        s.next()
        e = s.until(lambda e: e["t"] == "order" and e["path"] == "build")
        s.close()
        self.assertEqual((e["player"], e["nation"], e["seq"], e["day"]), ("Bo", 10, 1, 1000))

    def test_rate_limit(self):
        gid, toks = self.started()
        codes = [self.send(gid, toks["Bo"], {"t": "hb"})[0] for _ in range(int(mprelay.BURST) + 30)]
        self.assertIn(429, codes)

    def test_hashes_desync_and_checkpoint(self):
        gid, toks = self.started()
        ann, bo = toks["Ann"], toks["Bo"]
        self.send(gid, ann, {"t": "clock", "paused": False, "speed": 3})
        self.send(gid, ann, {"t": "tick", "day": 1001})
        self.send(gid, ann, {"t": "tick", "day": 1002})
        self.send(gid, bo, {"t": "hash", "day": 1000, "hash": "bbbb"})
        self.send(gid, ann, {"t": "hash", "day": 1000, "hash": "aaaa"})
        data = gzip.compress(b'{"version":1}')
        st, r, _ = call(HOME, "POST", f"/mp/{gid}/checkpoint?day=1000&hash=aaaa", raw=data, token=bo)
        self.assertEqual(st, 403)  # only the host
        self.assertEqual(call(HOME, "POST", f"/mp/{gid}/checkpoint?day=1000&hash=aaaa", raw=b"plain", token=ann)[0], 400)
        self.assertEqual(call(HOME, "POST", f"/mp/{gid}/checkpoint?day=1000&hash=aaaa", raw=data, token=ann)[0], 200)
        st, body, h = call(HOME, "GET", f"/mp/{gid}/checkpoint", token=bo)
        self.assertEqual((st, body, h["X-MP-Day"]), (200, data, "1000"))
        s = Stream(HOME, gid, bo)
        self.assertEqual(s.next()["checkpoint"]["day"], 1000)
        seen = []
        e = s.until(lambda e: seen.append(e) or e["t"] == "desync")
        self.assertEqual((e["player"], e["day"]), ("Bo", 1000))
        # the checkpoint's "from" is where the orders after its day begin: the release of the next day
        rel = next(e for e in seen if e["t"] == "release" and e["day"] == 1001)
        self.assertEqual(mp_relay().games[gid].checkpoint["from"], rel["_id"])
        s.close()

    def test_host_away_and_players_leaving(self):
        gid, toks = self.started(("Bo", "Cy"))
        R = mp_relay()
        g = R.games[gid]
        self.send(gid, toks["Ann"], {"t": "clock", "paused": False, "speed": 3})
        now = time.time()
        with R.cond:  # everyone was seen just now, except the host 7 seconds ago and Cy 16
            g.players["Ann"]["seen"] = now - 7
            g.players["Cy"]["seen"] = now - 16
        R.tick(now)
        self.assertTrue(g.away and g.paused)
        log = g.log
        self.assertTrue(any(e["t"] == "clock" and e.get("away") for e in log))
        ctl = [e for e in log if e["t"] == "order" and e["path"] == "$control"]
        self.assertEqual(ctl[-1]["args"], [11, False])  # Cy's nation to the computer
        # orders during the pause are stamped with the day everyone stands on
        r = self.send(gid, toks["Bo"], {"t": "order", "path": "build", "args": ["infra", 1]})[1]
        self.assertEqual(r["day"], g.released)
        # the host and Cy come back: the host still has to unpause; Cy takes the nation back
        self.send(gid, toks["Ann"], {"t": "hb"})
        self.assertFalse(g.away)
        self.assertTrue(g.paused)
        self.send(gid, toks["Cy"], {"t": "hb"})
        ctl = [e for e in g.log if e["t"] == "order" and e["path"] == "$control"]
        self.assertEqual(ctl[-1]["args"], [11, True])

    def test_games_survive_a_restart(self):
        gid, toks = self.started()
        self.send(gid, toks["Bo"], {"t": "order", "path": "build", "args": ["civ", 5]})
        again = mprelay.Relay(os.path.join(self.tmp, "mp"))
        g = again.games[gid]
        self.assertTrue(g.started and g.paused)
        self.assertEqual(g.released, 1000)
        self.assertEqual(g.seq, mp_relay().games[gid].seq)
        self.assertEqual([e["t"] for e in g.log], [e["t"] for e in mp_relay().games[gid].log])
        self.assertFalse(any(p["online"] for p in g.players.values()))


def mp_relay():
    return serve.mp_relay()


class PublicRelay(unittest.TestCase):
    """On the public link every /mp route needs a signed-in, approved account, and a seat belongs to its account."""
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.mkdtemp(prefix="pp-mp-pub-")
        with open(os.path.join(cls.tmp, "friends-password.txt"), "w", encoding="utf-8") as f:
            f.write("invite-xyz\n")
        serve.FAIL_DELAY = 0
        serve._mp["relay"] = None
        cls.servers = serve.start_public(PUB, PUB_ADMIN, local=cls.tmp)

    @classmethod
    def tearDownClass(cls):
        for s in cls.servers:
            s.shutdown()
            s.server_close()
        serve.PUBLIC["on"] = False
        serve._mp["relay"] = None
        shutil.rmtree(cls.tmp, ignore_errors=True)

    def login(self, name):
        form = lambda d: urllib.parse.urlencode(d).encode()
        h = {"Content-Type": "application/x-www-form-urlencoded"}
        call(PUB, "POST", "/signup", raw=form({"invite": "invite-xyz", "username": name, "password": "correct horse", "confirm": "correct horse"}), headers=h)
        c = http.client.HTTPConnection("127.0.0.1", PUB_ADMIN, timeout=10)
        c.request("GET", "/", headers={"Host": f"127.0.0.1:{PUB_ADMIN}"})
        page = c.getresponse().read().decode()
        import re
        csrf = re.search(r'name="csrf" value="([^"]+)"', page).group(1)
        c = http.client.HTTPConnection("127.0.0.1", PUB_ADMIN, timeout=10)
        c.request("POST", "/do", body=form({"csrf": csrf, "op": "approve", "user": name}), headers={"Host": f"127.0.0.1:{PUB_ADMIN}", **h})
        c.getresponse().read()
        st, _, hd = call(PUB, "POST", "/login", raw=form({"username": name, "password": "correct horse"}), headers=h)
        import re as _re
        return _re.search(r"pp_session=([A-Za-z0-9_-]*)", hd.get("Set-Cookie") or "").group(1)

    def test_accounts_gate_the_relay(self):
        self.assertEqual(call(PUB, "GET", "/mp/list")[0], 401)
        self.assertEqual(call(PUB, "POST", "/mp/new", {"name": "x", "nation": 1})[0], 401)
        ann, bob = self.login("ann"), self.login("bob")
        st, r, _ = call(PUB, "POST", "/mp/new", {"name": "Impostor", "nation": 25}, cookie=ann)
        self.assertEqual(st, 200)
        self.assertEqual(r["name"], "ann")  # the account's name, not the typed one
        gid, tok = r["id"], r["token"]
        st, j, _ = call(PUB, "POST", f"/mp/{gid}/join", {"name": "ann"}, cookie=bob)
        self.assertEqual(j["name"], "bob")
        # ann's seat token used from bob's account is refused; signed out, refused
        self.assertEqual(call(PUB, "POST", f"/mp/{gid}/send", {"t": "hb"}, token=tok, cookie=bob)[0], 403)
        self.assertEqual(call(PUB, "POST", f"/mp/{gid}/send", {"t": "hb"}, token=tok)[0], 401)
        self.assertEqual(call(PUB, "POST", f"/mp/{gid}/send", {"t": "hb"}, token=tok, cookie=ann)[0], 200)
        s = Stream(PUB, gid, j["token"], cookie=bob)
        self.assertEqual(s.status, 200)
        self.assertEqual(s.next()["me"], "bob")
        s.close()
        # the same account joining again gets its seat back
        self.assertEqual(call(PUB, "POST", f"/mp/{gid}/join", {}, cookie=bob)[1]["token"], j["token"])


if __name__ == "__main__":
    unittest.main()
