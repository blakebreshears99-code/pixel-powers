"""Compare the local worker models (Inkling, Bonsai 2.5, ...) task by task, from OpenCode's session log (read-only).

Usage: python tools/local_models.py      -> prints and writes local/model-compare.md
Per task (one OpenCode session): model, time taken (first request to last answer, tool runs included), calls, prompt /
cached / output tokens, output speed (output tokens / time spent generating), time reading prompts, and Claude's rating
from local/model-ratings.json ({"<task title>": {"score": 0-10, "note": "..."}}), then a summary per model.
"""
import json, os, sqlite3, datetime, statistics
from pathlib import Path

DB = Path(os.path.expanduser("~/.local/share/opencode/opencode.db"))
OUT = Path("local/model-compare.md")
RATINGS = Path("local/model-ratings.json")
NAMES = {"inkling-2-mini-sq-10": "Inkling 2 Mini", "bonsai-2.5-27b": "Bonsai 2.5 27B"}


def main():
    c = sqlite3.connect(f"file:{DB}?mode=ro", uri=True)
    titles = {sid: (title or sid) for sid, title in c.execute("select id, title from session_v2")}
    ratings = json.loads(RATINGS.read_text(encoding="utf-8")) if RATINGS.exists() else {}
    per = {}
    for sid, data in c.execute("select session_id, data from session_message where type = 'assistant' order by time_created"):
        try:
            j = json.loads(data)
        except ValueError:
            continue
        m = j.get("model") or {}
        if not isinstance(m, dict) or m.get("providerID") != "inkling-local":
            continue
        t, tm = j.get("tokens") or {}, j.get("time") or {}
        s = per.setdefault(sid, {"model": m.get("id"), "calls": 0, "input": 0, "cache": 0, "output": 0, "gen_ms": 0, "read_ms": 0,
                                 "start": tm.get("created"), "end": tm.get("completed") or tm.get("created")})
        s["calls"] += 1
        s["input"] += t.get("input", 0) or 0
        s["cache"] += (t.get("cache") or {}).get("read", 0) or 0
        s["output"] += (t.get("output", 0) or 0) + (t.get("reasoning", 0) or 0)
        if tm.get("firstToken") and tm.get("created"):
            s["read_ms"] += max(0, tm["firstToken"] - tm["created"])
        if tm.get("firstToken") and tm.get("completed"):
            s["gen_ms"] += max(0, tm["completed"] - tm["firstToken"])
        s["end"] = max(s["end"] or 0, tm.get("completed") or tm.get("created") or 0)
    rows = sorted(per.items(), key=lambda kv: kv[1]["start"] or 0)
    stamp = lambda ms: datetime.datetime.fromtimestamp(ms / 1000).strftime("%m-%d %H:%M")
    mins = lambda s: (s["end"] - s["start"]) / 60000 if s["start"] and s["end"] else 0
    lines = ["# Local models compared", "",
             f"From OpenCode's session log, updated {datetime.datetime.now():%Y-%m-%d %H:%M}. Time = first request to last answer "
             "(script runs included). Out tok/s = output (incl. thinking) / time generating. Rating = Claude's review (0-10).", "",
             "| Started | Model | Task | Time | Calls | Prompt | Cached | Out | Out tok/s | Reading | Rating |",
             "|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|"]
    summary = {}
    for sid, s in rows:
        title = titles.get(sid, sid)
        rate = s["output"] / (s["gen_ms"] / 1000) if s["gen_ms"] else 0
        r = ratings.get(title, {})
        model = NAMES.get(s["model"], s["model"])
        lines.append(f"| {stamp(s['start'])} | {model} | {title} | {mins(s):.1f} min | {s['calls']} | {s['input']:,} | {s['cache']:,} | "
                     f"{s['output']:,} | {rate:.0f} | {s['read_ms'] / 1000:.0f} s | {r.get('score', '')} {r.get('note', '')} |")
        z = summary.setdefault(model, {"tasks": 0, "mins": [], "rates": [], "scores": []})
        z["tasks"] += 1; z["mins"].append(mins(s))
        if rate: z["rates"].append(rate)
        if isinstance(r.get("score"), (int, float)): z["scores"].append(r["score"])
    lines += ["", "## Per model", "", "| Model | Tasks | Median time per task | Mean out tok/s | Mean rating (rated tasks) |", "|---|---:|---:|---:|---|"]
    for model, z in summary.items():
        med = statistics.median(z["mins"]) if z["mins"] else 0
        rate = statistics.mean(z["rates"]) if z["rates"] else 0
        sc = f"{statistics.mean(z['scores']):.1f} ({len(z['scores'])})" if z["scores"] else "-"
        lines.append(f"| {model} | {z['tasks']} | {med:.1f} min | {rate:.0f} | {sc} |")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines[-(len(summary) + 3):]))


if __name__ == "__main__":
    main()
