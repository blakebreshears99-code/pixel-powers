"""Accounts for the public link (Play-Anywhere.bat): friends sign up with the invite code, the owner approves each
one on the admin page, and an account has one session at a time (a new login ends the old one, so a shared
password shows up as people kicking each other out, and as different addresses on the admin page).

Kept in local/accounts.json and local/sessions.json (never committed). Passwords are scrypt hashes with a salt per
account; sessions are stored as SHA-256 hashes of the cookie token, so the file alone cannot be used to log in."""
import hashlib, hmac, json, os, re, secrets, threading, time

USERNAME = re.compile(r"^[A-Za-z0-9_-]{3,20}$")
TOKEN = re.compile(r"^[A-Za-z0-9_-]{43}$")  # secrets.token_urlsafe(32)
SESSION_SECONDS = 30 * 86400
MIN_PASSWORD, MAX_PASSWORD = 8, 200
MAX_ACCOUNTS = 200
RECENT = 10  # logins kept per account (time, address) for the admin page
SCRYPT_N, SCRYPT_R, SCRYPT_P = 2 ** 14, 8, 1
TOUCH_SAVE = 60  # seconds between saves caused only by activity (last seen, sliding expiry)


def hash_password(password, salt=None):
    salt = salt or secrets.token_bytes(16)
    h = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=SCRYPT_N, r=SCRYPT_R, p=SCRYPT_P, dklen=32)
    return f"scrypt${SCRYPT_N}${SCRYPT_R}${SCRYPT_P}${salt.hex()}${h.hex()}"


def check_password(password, stored):
    try:
        kind, n, r, p, salt, h = stored.split("$")
        if kind != "scrypt":
            return False
        want = bytes.fromhex(h)
        got = hashlib.scrypt(password.encode("utf-8"), salt=bytes.fromhex(salt), n=int(n), r=int(r), p=int(p),
                             dklen=len(want), maxmem=64 * 1024 * 1024)
    except (ValueError, TypeError):
        return False
    return hmac.compare_digest(got, want)


_DUMMY = hash_password(secrets.token_urlsafe(16))  # checked against for unknown names, so they take as long


def token_hash(token):
    return hashlib.sha256(token.encode("ascii")).hexdigest()


def password_problem(password, confirm=None):
    if len(password) < MIN_PASSWORD:
        return f"The password needs at least {MIN_PASSWORD} characters."
    if len(password) > MAX_PASSWORD:
        return "That password is too long."
    if confirm is not None and not hmac.compare_digest(password.encode("utf-8"), confirm.encode("utf-8")):
        return "The two passwords are different."
    return None


def username_problem(username):
    if not USERNAME.match(username or ""):
        return "Usernames are 3-20 letters, digits, _ or -."
    return None


class Store:
    def __init__(self, folder):
        self.folder = folder
        os.makedirs(folder, exist_ok=True)
        self.accounts_path = os.path.join(folder, "accounts.json")
        self.sessions_path = os.path.join(folder, "sessions.json")
        self.lock = threading.RLock()
        self.accounts = self._load(self.accounts_path)  # lower-case name -> record
        self.sessions = self._load(self.sessions_path)  # lower-case name -> {"h", "exp", "since", "ip"}
        self.replaced = {}  # token hash -> time: sessions ended by a newer login (to tell that browser why)
        now = time.time()
        for key in list(self.sessions):
            s = self.sessions[key]
            if not isinstance(s, dict) or s.get("exp", 0) < now or self.accounts.get(key, {}).get("status") != "approved":
                del self.sessions[key]
        self._by_hash = {s["h"]: key for key, s in self.sessions.items()}
        self._saved = now

    # ---- files: written whole to a temporary file, then swapped in (never half-written) ----
    def _load(self, path):
        try:
            with open(path, encoding="utf-8") as f:
                data = json.load(f)
            return data if isinstance(data, dict) else {}
        except FileNotFoundError:
            return {}
        except (ValueError, OSError):
            bad = path + ".broken-" + str(int(time.time()))
            os.replace(path, bad)
            print(f"WARNING: {os.path.basename(path)} could not be read - kept as {os.path.basename(bad)}, starting empty")
            return {}

    def _write(self, path, data):
        tmp = f"{path}.{os.getpid()}.{threading.get_ident()}.tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=1, sort_keys=True)
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp, path)

    def save(self):
        with self.lock:
            self._write(self.accounts_path, self.accounts)
            self._write(self.sessions_path, self.sessions)
            self._saved = time.time()

    # ---- accounts ----
    def create(self, username, password, ip="", status="pending", role="friend"):
        """-> None when created, else the reason it was not."""
        problem = username_problem(username) or password_problem(password)
        if problem:
            return problem
        hashed = hash_password(password)  # slow: outside the lock
        key = username.lower()
        with self.lock:
            if key in self.accounts:
                return "That username is taken - pick another."
            if len(self.accounts) >= MAX_ACCOUNTS:
                return "No more sign-ups are possible right now."
            now = int(time.time())
            self.accounts[key] = {"username": username, "hash": hashed, "status": status, "role": role,
                                  "created": now, "signup_ip": ip, "last_seen": None, "last_ip": None,
                                  "logins": 0, "recent": []}
            self.save()
        return None

    def login(self, username, password, ip=""):
        """-> (result, token, ended_other_session); result is ok, bad, pending or disabled. The status is only told
        to someone who knows the password, so the answer for a wrong password is the same for every name."""
        key = (username or "").lower()
        with self.lock:
            rec = self.accounts.get(key)
            stored = rec["hash"] if rec else _DUMMY
        good = check_password(password or "", stored) and rec is not None
        if not good:
            return "bad", None, False
        with self.lock:
            rec = self.accounts.get(key)
            if rec is None:
                return "bad", None, False
            if rec["status"] != "approved":
                return rec["status"], None, False
            token = secrets.token_urlsafe(32)
            now = int(time.time())
            old = self.sessions.get(key)
            if old:
                self._by_hash.pop(old["h"], None)
                self.replaced[old["h"]] = now
                if len(self.replaced) > 1000:
                    for h in sorted(self.replaced, key=self.replaced.get)[:500]:
                        del self.replaced[h]
            h = token_hash(token)
            self.sessions[key] = {"h": h, "exp": now + SESSION_SECONDS, "since": now, "ip": ip}
            self._by_hash[h] = key
            rec["logins"] = rec.get("logins", 0) + 1
            rec["last_seen"], rec["last_ip"] = now, ip
            rec["recent"] = (rec.get("recent") or [])[-(RECENT - 1):] + [[now, ip]]
            self.save()
            return "ok", token, bool(old)

    def check(self, token, ip=""):
        """The username of a valid session for an approved account, else None. Slides the expiry along."""
        if not token or not TOKEN.match(token):
            return None
        h = token_hash(token)
        with self.lock:
            key = self._by_hash.get(h)
            if key is None:
                return None
            s, rec = self.sessions.get(key), self.accounts.get(key)
            now = time.time()
            if not s or not hmac.compare_digest(s["h"], h) or s["exp"] < now or not rec or rec["status"] != "approved":
                self._end(key)
                return None
            s["exp"] = int(now) + SESSION_SECONDS
            rec["last_seen"], rec["last_ip"] = int(now), ip
            if now - self._saved > TOUCH_SAVE:
                self.save()
            return rec["username"]

    def was_replaced(self, token):
        if not token or not TOKEN.match(token):
            return False
        with self.lock:
            return token_hash(token) in self.replaced

    def logout(self, token):
        if not token or not TOKEN.match(token):
            return
        with self.lock:
            key = self._by_hash.get(token_hash(token))
            if key is not None:
                self._end(key)
                self.save()

    def _end(self, key):
        s = self.sessions.pop(key, None)
        if s:
            self._by_hash.pop(s["h"], None)

    # ---- the owner's actions (admin page) ----
    def set_status(self, key, status):
        assert status in ("pending", "approved", "disabled")
        with self.lock:
            rec = self.accounts.get(key)
            if not rec:
                return False
            rec["status"] = status
            if status != "approved":
                self._end(key)
            self.save()
            return True

    def end_sessions(self, key):
        with self.lock:
            if key not in self.accounts:
                return False
            self._end(key)
            self.save()
            return True

    def delete(self, key):
        with self.lock:
            if key not in self.accounts:
                return False
            self._end(key)
            del self.accounts[key]
            self.save()
            return True

    def listing(self):
        """Copies of the records (no hashes), pending first, then newest first; with their session if any."""
        order = {"pending": 0, "approved": 1, "disabled": 2}
        with self.lock:
            out = []
            for key, rec in self.accounts.items():
                r = {k: v for k, v in rec.items() if k != "hash"}
                r["key"] = key
                s = self.sessions.get(key)
                r["session"] = {k: s[k] for k in ("since", "exp", "ip")} if s else None
                out.append(r)
        return sorted(out, key=lambda r: (order.get(r["status"], 3), -(r.get("created") or 0)))

    def role(self, username):
        with self.lock:
            rec = self.accounts.get((username or "").lower())
            return rec.get("role") if rec else None

    def verify(self, username, password):
        """Is this the account's password? (no login, no side effects - the owner re-entering it to unlock admin)"""
        with self.lock:
            rec = self.accounts.get((username or "").lower())
            stored = rec["hash"] if rec else _DUMMY
        return check_password(password or "", stored) and rec is not None

    def pending_count(self):
        with self.lock:
            return sum(1 for r in self.accounts.values() if r["status"] == "pending")

    def has_owner(self):
        with self.lock:
            return any(r.get("role") == "owner" for r in self.accounts.values())
