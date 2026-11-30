"""Accounts on the public link (tools/serve.py "public"): sign-up, approval, one session per account, the admin page.
Run: python -m unittest  (from the project folder). Uses ports 8790-8791 and a temporary folder for local/."""
import http.client, itertools, json, os, re, shutil, sys, tempfile, unittest, urllib.parse

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
import serve, accounts  # noqa: E402

GAME, ADMIN = 8790, 8791
INVITE = "test-invite-code"
_ips = itertools.count(1)


def fresh_ip():
    return f"203.0.113.{next(_ips)}"


def req(port, method, path, body=None, headers=None, host=None, ip=None, cookie=None, funnel=True):
    """One request. funnel=True dresses it like Tailscale Funnel does (X-Forwarded-For, the ts.net host)."""
    h = {"Host": host or ("pixel.example.ts.net" if funnel and port == GAME else f"127.0.0.1:{port}")}
    if funnel and port == GAME:
        h["X-Forwarded-For"] = ip or "198.51.100.7"
        h["X-Forwarded-Proto"] = "https"
    if cookie:
        h["Cookie"] = f"pp_session={cookie}"
    data = None
    if body is not None:
        data = urllib.parse.urlencode(body).encode()
        h["Content-Type"] = "application/x-www-form-urlencoded"
    h.update(headers or {})
    c = http.client.HTTPConnection("127.0.0.1", port, timeout=10)
    c.request(method, path, body=data, headers=h)
    r = c.getresponse()
    text = r.read().decode("utf-8", "replace")
    c.close()
    return r.status, r.headers, text


def token_of(headers):
    m = re.search(r"pp_session=([A-Za-z0-9_-]*)", headers.get("Set-Cookie") or "")
    return m.group(1) if m else None


class Accounts(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.mkdtemp(prefix="pp-accounts-")
        with open(os.path.join(cls.tmp, "friends-password.txt"), "w", encoding="utf-8") as f:
            f.write(INVITE + "\n")
        serve.FAIL_DELAY = 0
        serve._fails.clear()
        cls.servers = serve.start_public(GAME, ADMIN, local=cls.tmp)

    @classmethod
    def tearDownClass(cls):
        for s in cls.servers:
            s.shutdown()
            s.server_close()
        serve.PUBLIC["on"] = False
        shutil.rmtree(cls.tmp, ignore_errors=True)

    # ---- helpers ----
    def csrf(self):
        st, _, page = req(ADMIN, "GET", "/")
        self.assertEqual(st, 200)
        return re.search(r'name="csrf" value="([^"]+)"', page).group(1)

    def admin(self, op, user):
        return req(ADMIN, "POST", "/do", {"csrf": self.csrf(), "op": op, "user": user.lower()})

    def signup(self, name, pw="correct horse", invite=INVITE, ip=None):
        return req(GAME, "POST", "/signup", {"invite": invite, "username": name, "password": pw, "confirm": pw}, ip=ip or fresh_ip())

    def login(self, name, pw="correct horse", ip=None):
        return req(GAME, "POST", "/login", {"username": name, "password": pw}, ip=ip or fresh_ip())

    def approved(self, name):
        self.assertEqual(self.signup(name)[0], 200)
        self.assertEqual(self.admin("approve", name)[0], 303)
        st, h, _ = self.login(name)
        self.assertEqual(st, 303)
        return token_of(h)

    # ---- the tests ----
    def test_signed_out_visitors_get_only_the_sign_in_pages(self):
        st, h, _ = req(GAME, "GET", "/", headers={"Accept": "text/html"})
        self.assertEqual((st, h["Location"]), (302, "/login"))
        self.assertEqual(req(GAME, "GET", "/src/menu.js")[0], 401)
        self.assertEqual(req(GAME, "GET", "/api/me")[0], 401)
        self.assertEqual(req(GAME, "POST", "/llm/v1/chat/completions", {"x": "1"})[0], 401)
        self.assertEqual(req(GAME, "GET", "/login")[0], 200)
        self.assertEqual(req(GAME, "GET", "/signup")[0], 200)
        self.assertEqual(req(GAME, "GET", "/assets/fonts/PressStart2P-Regular.ttf")[0], 200)
        self.assertEqual(req(GAME, "GET", "/index.html", cookie="x" * 43, headers={"Accept": "text/html"})[0], 302)
        self.assertEqual(req(GAME, "GET", "/src/menu.js", headers={"Authorization": "Basic eDp5"})[0], 401)  # the old way is gone

    def test_signup_pending_approve_login_play(self):
        st, _, page = self.signup("Alice_1")
        self.assertEqual(st, 200)
        self.assertIn("Waiting for the owner", page)
        st, h, page = self.login("alice_1")
        self.assertEqual(st, 403)
        self.assertIn("Waiting for the owner", page)
        self.assertIsNone(token_of(h))
        self.assertIn("alice_1", req(ADMIN, "GET", "/")[2])
        self.assertEqual(self.admin("approve", "Alice_1")[0], 303)
        st, h, _ = self.login("ALICE_1")
        self.assertEqual((st, h["Location"]), (303, "/"))
        cookie = h["Set-Cookie"]
        for part in ("HttpOnly", "SameSite=Lax", "Path=/", "Secure"):
            self.assertIn(part, cookie)
        tok = token_of(h)
        st, h, page = req(GAME, "GET", "/", cookie=tok)
        self.assertEqual(st, 200)
        self.assertIn("PIXEL", page)
        self.assertIn("pp_session=" + tok, h["Set-Cookie"])  # refreshed: the cookie slides with the session
        self.assertEqual(req(GAME, "GET", "/src/menu.js", cookie=tok)[0], 200)
        st, _, me = req(GAME, "GET", "/api/me", cookie=tok)
        self.assertEqual((st, me), (200, '{"username": "Alice_1", "owner": false}'))

    def test_one_session_per_account(self):
        first = self.approved("bob")
        st, h, _ = self.login("bob")
        second = token_of(h)
        self.assertNotEqual(first, second)
        st, h, _ = req(GAME, "GET", "/", cookie=first, headers={"Accept": "text/html"})
        self.assertEqual((st, h["Location"]), (302, "/login?why=elsewhere"))
        self.assertIn("logged in somewhere else", req(GAME, "GET", "/login?why=elsewhere")[2])
        self.assertEqual(req(GAME, "GET", "/src/menu.js", cookie=first)[0], 401)
        self.assertEqual(req(GAME, "GET", "/src/menu.js", cookie=second)[0], 200)

    def test_disable_reenable_delete_and_log_out_everywhere(self):
        tok = self.approved("carol")
        self.assertEqual(self.admin("disable", "carol")[0], 303)
        self.assertEqual(req(GAME, "GET", "/src/menu.js", cookie=tok)[0], 401)
        st, _, page = self.login("carol")
        self.assertEqual(st, 403)
        self.assertIn("Account disabled", page)
        self.admin("enable", "carol")
        st, h, _ = self.login("carol")
        tok = token_of(h)
        self.assertEqual(req(GAME, "GET", "/src/menu.js", cookie=tok)[0], 200)
        self.admin("signout", "carol")
        self.assertEqual(req(GAME, "GET", "/src/menu.js", cookie=tok)[0], 401)
        self.admin("delete", "carol")
        self.assertEqual(self.login("carol")[0], 401)
        self.assertNotIn("<b>carol</b>", req(ADMIN, "GET", "/")[2])

    def test_logout(self):
        tok = self.approved("dave")
        st, h, _ = req(GAME, "GET", "/logout", cookie=tok)
        self.assertEqual((st, h["Location"]), (302, "/login?why=out"))
        self.assertIn("Max-Age=0", h["Set-Cookie"])
        self.assertEqual(req(GAME, "GET", "/api/me", cookie=tok)[0], 401)

    def test_signup_rules(self):
        st, _, page = self.signup("erin", invite="wrong")
        self.assertEqual(st, 403)
        self.assertIn("invite code is not right", page)
        self.assertEqual(self.signup("erin")[0], 200)
        st, _, page = self.signup("ERIN")
        self.assertEqual(st, 400)
        self.assertIn("taken", page)
        self.assertEqual(self.signup("ab")[0], 400)
        self.assertEqual(self.signup("frank", pw="short")[0], 400)
        st, _, page = req(GAME, "POST", "/signup", {"invite": INVITE, "username": "<script>x", "password": "correct horse", "confirm": "correct horse"}, ip=fresh_ip())
        self.assertEqual(st, 400)
        self.assertNotIn("<script>", page)
        self.assertIn("&lt;script&gt;", page)
        st, _, _ = req(GAME, "POST", "/signup", {"invite": INVITE, "username": "gina", "password": "correct horse", "confirm": "other horse"}, ip=fresh_ip())
        self.assertEqual(st, 400)
        # an unknown name and a wrong password answer the same
        self.signup("hank")
        self.admin("approve", "hank")
        a, b = self.login("hank", "wrong password"), self.login("nobody_here", "wrong password")
        self.assertEqual((a[0], a[2].replace("hank", "N")), (b[0], b[2].replace("nobody_here", "N")))

    def test_wrong_guesses_lock_out_that_address_only(self):
        ip = fresh_ip()
        for _ in range(serve.FAIL_LIMIT):
            self.assertEqual(self.login("nobody", "guess-guess", ip=ip)[0], 401)
        self.assertEqual(self.login("nobody", "guess-guess", ip=ip)[0], 429)
        self.assertEqual(self.signup("ivan", ip=ip)[0], 429)
        self.assertEqual(self.signup("ivan", ip="10.9.9.9, " + ip)[0], 429)  # a made-up first X-Forwarded-For entry does not help
        self.assertEqual(self.signup("ivan")[0], 200)  # someone else is fine
        ip2 = fresh_ip()
        for _ in range(serve.FAIL_LIMIT):
            self.signup("jack", invite="nope", ip=ip2)
        self.assertEqual(self.signup("jack", ip=ip2)[0], 429)

    def test_new_invite_code(self):
        st, h, _ = req(ADMIN, "POST", "/invite", {"csrf": self.csrf()})
        self.assertEqual(st, 303)
        try:
            self.assertEqual(self.signup("kate")[0], 403)
            with open(os.path.join(self.tmp, "friends-password.txt"), encoding="utf-8") as f:
                code = f.read().strip()
            self.assertIn(code, req(ADMIN, "GET", "/")[2])
            self.assertEqual(self.signup("kate", invite=code)[0], 200)
        finally:
            with open(os.path.join(self.tmp, "friends-password.txt"), "w", encoding="utf-8") as f:
                f.write(INVITE + "\n")

    def test_owner_account_from_the_admin_page(self):
        st, _, _ = req(ADMIN, "POST", "/owner", {"csrf": self.csrf(), "username": "TheOwner", "password": "owner pass 1", "confirm": "owner pass 1"})
        self.assertEqual(st, 303)
        st, h, _ = self.login("theowner", "owner pass 1")
        self.assertEqual(st, 303)
        self.assertEqual(req(GAME, "GET", "/api/me", cookie=token_of(h))[2], '{"username": "TheOwner", "owner": true}')

    def test_owner_admin_on_the_public_link(self):
        st, _, _ = req(ADMIN, "POST", "/owner", {"csrf": self.csrf(), "username": "Boss", "password": "boss pass 12", "confirm": "boss pass 12"})
        self.assertEqual(st, 303)
        boss = token_of(self.login("boss", "boss pass 12")[1])
        friend = self.approved("nina_f")
        # a friend (even signed in) gets "not found"; signed-out visitors get nothing
        self.assertEqual(req(GAME, "GET", "/admin", cookie=friend)[0], 404)
        self.assertEqual(req(GAME, "GET", "/admin")[0], 401)
        self.assertIn('"owner": false', req(GAME, "GET", "/api/me", cookie=friend)[2])
        # the owner sees the unlock form first; changes need the password again
        st, _, pg = req(GAME, "GET", "/admin", cookie=boss)
        self.assertEqual(st, 200)
        self.assertIn("Unlock", pg)
        csrf = re.search(r'name="csrf" value="([^"]+)"', pg).group(1)
        self.signup("olga")
        self.assertEqual(req(GAME, "POST", "/admin/do", {"csrf": csrf, "op": "approve", "user": "olga"}, cookie=boss)[0], 401)
        self.assertEqual(req(GAME, "POST", "/admin/unlock", {"csrf": "wrong", "password": "boss pass 12"}, cookie=boss)[0], 403)
        self.assertEqual(req(GAME, "POST", "/admin/unlock", {"csrf": csrf, "password": "nope nope"}, cookie=boss)[0], 401)
        self.assertEqual(req(GAME, "POST", "/admin/unlock", {"csrf": csrf, "password": "boss pass 12"}, cookie=boss,
                             headers={"Origin": "https://evil.example"})[0], 403)
        self.assertEqual(req(GAME, "POST", "/admin/unlock", {"csrf": csrf, "password": "boss pass 12"}, cookie=boss)[0], 303)
        st, _, pg = req(GAME, "GET", "/admin", cookie=boss)
        self.assertIn("olga", pg)
        self.assertNotIn("Add an approved account", pg)  # owner accounts are made on the PC only
        # a friend's session can't use the owner's token
        self.assertEqual(req(GAME, "POST", "/admin/do", {"csrf": csrf, "op": "approve", "user": "olga"}, cookie=friend)[0], 404)
        st, h, _ = req(GAME, "POST", "/admin/do", {"csrf": csrf, "op": "approve", "user": "olga"}, cookie=boss)
        self.assertEqual((st, h["Location"]), (303, "/admin?done=approved"))
        self.assertEqual(self.login("olga")[0], 303)
        # the owner can't lock itself out from away
        req(GAME, "POST", "/admin/do", {"csrf": csrf, "op": "disable", "user": "boss"}, cookie=boss)
        self.assertEqual(req(GAME, "GET", "/api/me", cookie=boss)[0], 200)

    def test_only_the_owner_can_wake_claude(self):
        calls = []
        real = serve.wake_claude
        serve.wake_claude = lambda rid: calls.append(rid) or True
        try:
            st, _, _ = req(ADMIN, "POST", "/owner", {"csrf": self.csrf(), "username": "Chief", "password": "chief pass 1", "confirm": "chief pass 1"})
            chief = token_of(self.login("chief", "chief pass 1")[1])
            friend = self.approved("pete_r")
            def report(tok, urgent=True):
                c = http.client.HTTPConnection("127.0.0.1", GAME, timeout=10)
                c.request("POST", "/api/report", body=json.dumps({"text": "broken", "urgent": urgent}).encode(),
                          headers={"Host": "pixel.example.ts.net", "X-Forwarded-For": "198.51.100.9", "X-Forwarded-Proto": "https",
                                   "Cookie": "pp_session=" + tok, "Content-Type": "application/json"})
                r = c.getresponse(); body = r.read(); c.close(); return r.status, json.loads(body or b"{}")
            self.assertEqual(report(friend)[1].get("woke"), False)
            self.assertEqual(calls, [], "a friend's urgent report does not wake Claude")
            self.assertEqual(report(chief, urgent=False)[1].get("woke"), False)
            st, res = report(chief)
            self.assertEqual((st, res.get("woke")), (200, True))
            self.assertEqual(len(calls), 1, "the owner's urgent report does")
        finally:
            serve.wake_claude = real

    def test_admin_page_is_not_on_the_public_port_and_guards_itself(self):
        tok = self.approved("liam")
        for path in ("/do", "/invite", "/owner"):
            st, _, _ = req(GAME, "POST", path, {"csrf": "x", "op": "approve", "user": "liam"}, cookie=tok)
            self.assertNotIn(st, (200, 303), path)
        self.assertEqual(req(GAME, "GET", "/font.ttf", cookie=tok)[0], 404)
        self.assertNotIn("Invite code", req(GAME, "GET", "/", cookie=tok)[2])
        # the admin server itself: only this PC by its own name, not through a proxy, and posts need the token
        self.assertEqual(req(ADMIN, "GET", "/", host="pixel.example.ts.net")[0], 403)
        self.assertEqual(req(ADMIN, "GET", "/", host="evil.example:8791")[0], 403)
        self.assertEqual(req(ADMIN, "GET", "/", headers={"X-Forwarded-For": "1.2.3.4"})[0], 403)
        self.signup("mia")
        self.assertEqual(req(ADMIN, "POST", "/do", {"op": "approve", "user": "mia"})[0], 403)
        self.assertEqual(req(ADMIN, "POST", "/do", {"csrf": "wrong", "op": "approve", "user": "mia"})[0], 403)
        self.assertEqual(req(ADMIN, "POST", "/do", {"csrf": self.csrf(), "op": "approve", "user": "mia"}, headers={"Origin": "https://evil.example"})[0], 403)
        self.assertEqual(self.login("mia")[0], 403)  # still pending
        st, h, _ = req(ADMIN, "POST", "/do", {"csrf": self.csrf(), "op": "approve", "user": "mia"}, headers={"Origin": f"http://127.0.0.1:{ADMIN}"})
        self.assertEqual((st, h["Location"]), (303, "/?done=approved"))  # the page's own form, as a browser sends it
        self.assertIn("frame-ancestors 'none'", req(ADMIN, "GET", "/")[1]["Content-Security-Policy"])

    def test_tailscale_address_forwards_to_the_live_cloudflare_link(self):
        f = os.path.join(self.tmp, "quick-tunnel.json")
        url = "https://some-words-here.trycloudflare.com"
        try:
            with open(f, "w", encoding="utf-8-sig") as fh:
                json.dump({"url": url, "pid": os.getpid()}, fh)
            st, h, _ = req(GAME, "GET", "/src/menu.js?v=1")
            self.assertEqual((st, h["Location"]), (302, url + "/src/menu.js?v=1"))
            # on the Cloudflare address itself (or this PC) nothing is forwarded: the login gate as usual
            self.assertEqual(req(GAME, "GET", "/src/menu.js", host="some-words-here.trycloudflare.com")[0], 401)
            # a stopped cloudflared or a link that is not a trycloudflare one: no forwarding
            with open(f, "w", encoding="utf-8") as fh:
                json.dump({"url": url, "pid": 999999999}, fh)
            self.assertEqual(req(GAME, "GET", "/src/menu.js")[0], 401)
            with open(f, "w", encoding="utf-8") as fh:
                json.dump({"url": "https://evil.example", "pid": os.getpid()}, fh)
            self.assertEqual(req(GAME, "GET", "/src/menu.js")[0], 401)
        finally:
            os.remove(f)

    def test_allow_list_still_applies_when_signed_in(self):
        tok = self.approved("noah")
        for path in ("/.git/HEAD", "/tools/serve.py", "/local/accounts.json", "/local/sessions.json",
                     "/local/friends-password.txt", "/local/play-password.txt", "/README.md", "/src/../tools/serve.py",
                     "/%2e%2e/README.md", "/src/%2e%2e/tools/serve.py", "/src%5c..%5ctools/serve.py", "//etc/passwd", "/docs/"):
            self.assertEqual(req(GAME, "GET", path, cookie=tok)[0], 404, path)
        self.assertEqual(req(GAME, "GET", "/style.css", cookie=tok)[0], 200)
        self.assertEqual(req(GAME, "GET", "/assets/icon.svg", cookie=tok)[0], 200)

    def test_cookie_is_secure_unless_typed_on_this_pc(self):
        self.signup("olga")
        self.admin("approve", "olga")
        st, h, _ = req(GAME, "POST", "/login", {"username": "olga", "password": "correct horse"}, funnel=False)
        self.assertEqual(st, 303)
        self.assertNotIn("Secure", h["Set-Cookie"])
        st, h, _ = req(GAME, "POST", "/login", {"username": "olga", "password": "correct horse"}, funnel=False, host="pixel.example.ts.net")
        self.assertIn("Secure", h["Set-Cookie"])

    def test_sessions_survive_a_restart_and_files_hold_no_secrets(self):
        tok = self.approved("pete")
        again = accounts.Store(self.tmp)
        self.assertEqual(again.check(tok), "pete")
        for name in ("accounts.json", "sessions.json"):
            with open(os.path.join(self.tmp, name), encoding="utf-8") as f:
                text = f.read()
            self.assertNotIn(tok, text)
            self.assertNotIn("correct horse", text)
        self.assertTrue(again.accounts["pete"]["hash"].startswith("scrypt$"))


class Passwords(unittest.TestCase):
    def test_hash_and_check(self):
        h = accounts.hash_password("hunter2hunter2")
        self.assertTrue(accounts.check_password("hunter2hunter2", h))
        self.assertFalse(accounts.check_password("hunter2hunter3", h))
        self.assertNotEqual(h, accounts.hash_password("hunter2hunter2"))  # salted
        self.assertFalse(accounts.check_password("x", "garbage"))


if __name__ == "__main__":
    unittest.main()
