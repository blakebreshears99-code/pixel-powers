#!/usr/bin/env python3
"""Rewrites the morning log (local/drafts/bonsai-log.md in the main checkout) from the job ledger, the tree ratings
(tools/bonsai/trees.json) and the supervisor's notes (local/bonsai/notes.md). The driver calls it as it works."""
import json
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
BOX = ROOT / "local" / "bonsai"
LOG = Path(r"C:\Users\Administrator\.t3\projects\pixelhoi4\local\drafts\bonsai-log.md")


def read_json(path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def main():
    rows = []
    ledger = BOX / "jobs.jsonl"
    if ledger.exists():
        for line in ledger.read_text(encoding="utf-8").split("\n"):
            try:
                rows.append(json.loads(line))
            except Exception:
                pass
    beat = read_json(BOX / "heartbeat.json", {})
    trees = read_json(ROOT / "tools" / "bonsai" / "trees.json", {})
    notes = (BOX / "notes.md").read_text(encoding="utf-8") if (BOX / "notes.md").exists() else ""
    busy, idle = beat.get("busy", 0), beat.get("idle", 0)
    tokens = sum(r.get("tokens") or 0 for r in rows)
    rejected = sum(1 for r in rows if not r.get("accepted"))
    kinds = {k: sum(1 for r in rows if r.get("kind") == k) for k in ("focus", "review", "verify")}
    ratings = [t["rating"] for t in trees.values() if t.get("rating")]
    out = ["# Bonsai overnight log", "", "_Rewritten automatically; last %s._" % time.strftime("%Y-%m-%d %H:%M"), "", "## Summary", "",
           "- Trees finished and committed: **%d of 47** (%d focuses%s)" % (len(trees), sum(t.get("focuses", 0) for t in trees.values()),
                                                                           ", average rating %.1f/10" % (sum(ratings) / len(ratings)) if ratings else ""),
           "- Bonsai jobs: %d (%d tree branches, %d code reviews, %d second looks at findings), %d rejected" % (len(rows), kinds["focus"], kinds["review"], kinds["verify"], rejected),
           "- Tokens written: %d; average %.0f tok/s" % (tokens, sum(r.get("tps") or 0 for r in rows) / max(1, len(rows))),
           "- Bonsai busy %.2f h, idle %.2f h (%.0f%% busy); %d server starts, %d request errors"
           % (busy / 3600, idle / 3600, 100 * busy / max(1, busy + idle), beat.get("restarts", 0), beat.get("errors", 0)),
           "- Driver: %s, doing `%s`, queue %s, fallback %s" % (beat.get("time", "?"), beat.get("current", "?"), beat.get("queue", "?"), beat.get("fallback", "?")),
           "", notes.strip(), "", "## Trees", "", "| Tree | Focuses | Rating | Commit | Notes |", "|---|---|---|---|---|"]
    out += ["| %s | %s | %s/10 | %s | %s |" % (tag, t.get("focuses"), t.get("rating"), t.get("commit", ""), t.get("notes", "")) for tag, t in trees.items()]
    out += ["", "## Jobs", "", "| Time | What | Take | Tokens | tok/s | s | Result |", "|---|---|---|---|---|---|---|"]
    for r in rows:
        what = "%s %s" % (r.get("tag"), r.get("branch")) if r.get("kind") == "focus" else "%s %s:%s-%s (%s)" % (r.get("kind"), r.get("source"), *(r.get("lines") or ["", ""]), r.get("check") or "second look")
        out.append("| %s | %s | %s | %s | %s | %s | %s: %s |" % (r.get("time", "")[5:], what, r.get("take") or "", r.get("tokens"), r.get("tps"), r.get("seconds"),
                                                                "accepted" if r.get("accepted") else "REJECTED", r.get("why")))
    LOG.parent.mkdir(parents=True, exist_ok=True)
    LOG.write_text("\n".join(out) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
