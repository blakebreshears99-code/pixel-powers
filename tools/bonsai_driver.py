#!/usr/bin/env python3
"""Keeps Bonsai 2.5 busy for as long as it runs (standard library only).

Takes jobs from local/bonsai/queue, then local/bonsai/fallback, and when both are empty writes a new round of review
jobs (tools/bonsai/make_reviews.py), so it never idles. Results go to local/bonsai/done (raw answer, tokens, timing),
one line per job to local/bonsai/jobs.jsonl. Restarts Bonsai through its start script when the server is down.
Stop it by creating local/bonsai/STOP. One copy only (it holds 127.0.0.1:8793).
"""
import ctypes
import json
import os
import re
import socket
import subprocess
import sys
import time
import traceback
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOX = ROOT / "local" / "bonsai"
API = "http://127.0.0.1:8081"
START = r"C:\Users\Administrator\.t3\projects\pixelhoi4\local\start-bonsai25.ps1"
MODEL = "bonsai-2.5-27b"
LOCK_PORT = 8793
BANNED = re.compile(r"\b(genocide|massacres?|purg\w+|labou?r camps?|prison camps?|re-?education|concentration camp|deport\w*|exterminat\w*|ethnic cleansing|jews?|jewish|aryan|racial|slaves?|slavery|"
                    r"lynch\w*|holocaust|hitler|stalin|mussolini|churchill|roosevelt|mao|trujillo|somoza|ubico|vargas|selassie|reza)\b", re.I)


def log(text):
    print(time.strftime("%Y-%m-%d %H:%M:%S"), text, flush=True)


def get(url, timeout=5):
    with urllib.request.urlopen(url, timeout=timeout) as r:
        return json.load(r)


def server_state():
    """"ok", "loading", "other" (another model holds the port: leave it alone) or "down"."""
    try:
        get(API + "/health")
    except urllib.error.HTTPError as e:
        return "loading" if e.code == 503 else "down"
    except Exception:
        return "down"
    try:
        names = [m.get("id", "") for m in get(API + "/v1/models").get("data", [])]
        return "ok" if any(MODEL in n for n in names) else "other"
    except Exception:
        return "down"


def ensure_server(stats):
    waited = time.time()
    while True:
        state = server_state()
        if state == "ok":
            break
        if (BOX / "STOP").exists():
            sys.exit(0)
        if state == "down":
            log("Bonsai is down: starting it")
            stats["restarts"] += 1
            subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", START], capture_output=True, timeout=300)
            for _ in range(60):
                time.sleep(5)
                if server_state() in ("ok", "other"):
                    break
        else:
            if state == "other":
                log("another model is serving port 8081: waiting (not touching it)")
            time.sleep(15 if state == "loading" else 60)
        beat(stats, "waiting for the server (%s)" % state)
    stats["idle"] += time.time() - waited


def beat(stats, current):
    data = dict(stats, current=current, time=time.strftime("%Y-%m-%d %H:%M:%S"), pid=os.getpid(),
                queue=len(list((BOX / "queue").glob("*.json"))), fallback=len(list((BOX / "fallback").glob("*.json"))))
    tmp = BOX / "heartbeat.tmp"
    tmp.write_text(json.dumps(data), encoding="utf-8")
    try:
        os.replace(tmp, BOX / "heartbeat.json")
    except OSError:
        pass


def parse_json(text):
    text = re.sub(r"<think>.*?</think>", "", text or "", flags=re.S)
    a, b = text.find("{"), text.rfind("}")
    return json.loads(text[a:b + 1]) if 0 <= a < b else None


def check(job, answer, finish):
    """(accepted, why, extra)"""
    try:
        data = parse_json(answer)
        assert isinstance(data, dict)
    except Exception:
        return False, "no JSON (%s)" % finish, None
    if job["kind"] == "focus":
        want = job["request"]["response_format"]["json_schema"]["schema"]["required"]
        missing = [k for k in want if not isinstance(data.get(k), dict) or not data[k].get("name") or not data[k].get("text")]
        if missing:
            return False, "missing slots %s" % ",".join(missing), None
        names = [data[k]["name"].strip().lower() for k in want]
        if len(set(names)) < len(names) - 1:
            return False, "repeated names", None
        bad = sorted({m.group(0).lower() for k in want for v in data[k].values() if isinstance(v, str) for m in BANNED.finditer(v)})
        if bad:
            return False, "banned words: " + ", ".join(bad), None
        return True, "all %d slots" % len(want), None
    findings = data.get("findings")
    if not isinstance(findings, list):
        return False, "no findings list", None
    source = (ROOT / job["file"]).read_text(encoding="utf-8", errors="replace").split("\n")
    squash = lambda s: re.sub(r"\s+", "", str(s))
    real = []
    for f in findings[:5]:
        if not isinstance(f, dict):
            continue
        quote, line = squash(f.get("code", "")), f.get("line")
        if len(quote) < 8 or not isinstance(line, int):
            continue
        for i in range(max(0, line - 4), min(len(source), line + 3)):
            if quote in squash(source[i]) or (len(squash(source[i])) > 12 and squash(source[i]) in quote):
                real.append(dict(f, line=i + 1))
                break
    return True, "%d findings, %d quote real code" % (len(findings), len(real)), real


def next_job():
    for folder in ("queue", "fallback"):
        files = sorted((BOX / folder).glob("*.json"))
        if files:
            return files[0]
    state = BOX / "review-round.txt"
    n = int(state.read_text()) + 1 if state.exists() else 0
    state.write_text(str(n))
    sys.path.insert(0, str(ROOT / "tools" / "bonsai"))
    import make_reviews
    log("queue empty: review round %d (%d jobs)" % (n, make_reviews.make(n)))
    return sorted((BOX / "fallback").glob("*.json"))[0]


def run(path, stats):
    job = json.loads(path.read_text(encoding="utf-8"))
    body = dict(job["request"], model=MODEL)
    beat(stats, path.name)
    started = time.time()
    req = urllib.request.Request(API + "/v1/chat/completions", json.dumps(body).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=900) as r:
        reply = json.load(r)
    seconds = time.time() - started
    choice = reply["choices"][0]
    answer = choice["message"].get("content") or ""
    usage, timings = reply.get("usage", {}), reply.get("timings", {})
    ok, why, real = check(job, answer, choice.get("finish_reason"))
    tries = job.get("tries", 0)
    stats["busy"] += seconds
    stats["jobs"] += 1
    stats["tokens"] += usage.get("completion_tokens", 0)
    row = dict(time=time.strftime("%Y-%m-%d %H:%M:%S"), file=path.name, kind=job["kind"], tag=job.get("tag"), branch=job.get("branch"),
               take=job.get("take"), source=job.get("file"), lines=[job.get("first"), job.get("last")] if job["kind"] == "review" else None,
               check=job.get("check"), tokens=usage.get("completion_tokens"), prompt_tokens=usage.get("prompt_tokens"),
               tps=round(timings.get("predicted_per_second", 0), 1), seconds=round(seconds, 1), accepted=ok, why=why)
    with open(BOX / "jobs.jsonl", "a", encoding="utf-8") as f:
        f.write(json.dumps(row) + "\n")
    if real:
        with open(BOX / "findings.jsonl", "a", encoding="utf-8") as f:
            for x in real:
                f.write(json.dumps(dict(x, file=job["file"], check=job["check"], job=path.name)) + "\n")
    done = BOX / ("done" if ok else "failed")
    done.mkdir(exist_ok=True)
    (done / path.name).write_text(json.dumps(dict(job=job, answer=answer, reasoning=choice["message"].get("reasoning_content"),
                                                  usage=usage, timings=timings, seconds=seconds, accepted=ok, why=why), ensure_ascii=False, indent=1), encoding="utf-8")
    if not ok and job["kind"] == "focus" and tries < 2:  # again with another seed, in place in the queue
        job["tries"] = tries + 1
        job["request"]["seed"] = job["request"].get("seed", 0) + 17
        path.write_text(json.dumps(job, ensure_ascii=False), encoding="utf-8")
    else:
        path.unlink(missing_ok=True)
    log("%s %s: %s tokens, %.1f s, %s (%s)" % (job["kind"], path.name, usage.get("completion_tokens"), seconds, "ok" if ok else "REJECTED", why))


def report():
    script = ROOT / "tools" / "bonsai" / "report.py"
    if script.exists():
        subprocess.run([sys.executable, str(script)], capture_output=True, timeout=60)


def main():
    lock = socket.socket()
    try:
        lock.bind(("127.0.0.1", LOCK_PORT))
    except OSError:
        print("a driver is already running")
        return
    for d in ("queue", "fallback", "done", "failed"):
        (BOX / d).mkdir(parents=True, exist_ok=True)
    if os.name == "nt":  # no system sleep while there is work (ES_CONTINUOUS | ES_SYSTEM_REQUIRED)
        ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)
    saved = BOX / "heartbeat.json"
    stats = dict(busy=0.0, idle=0.0, jobs=0, tokens=0, restarts=0, errors=0, since=time.strftime("%Y-%m-%d %H:%M:%S"))
    if saved.exists():
        try:
            old = json.loads(saved.read_text(encoding="utf-8"))
            stats.update({k: old[k] for k in stats if k in old})
        except Exception:
            pass
    log("driver started (pid %d)" % os.getpid())
    reported, errors_in_a_row = 0, 0
    while not (BOX / "STOP").exists():
        try:
            ensure_server(stats)
            path = next_job()
            run(path, stats)
            errors_in_a_row = 0
        except SystemExit:
            raise
        except Exception:
            stats["errors"] += 1
            errors_in_a_row += 1
            log(traceback.format_exc().strip().replace("\n", " | "))
            if errors_in_a_row >= 3:  # one job that keeps failing must not block the rest
                try:
                    bad = next_job()
                    (BOX / "failed").mkdir(exist_ok=True)
                    os.replace(bad, BOX / "failed" / bad.name)
                    errors_in_a_row = 0
                except Exception:
                    pass
            time.sleep(15)
            stats["idle"] += 15
        if time.time() - reported > 90:
            reported = time.time()
            try:
                report()
            except Exception as e:
                log("report: %s" % e)
    log("STOP file found: stopping")


if __name__ == "__main__":
    main()
