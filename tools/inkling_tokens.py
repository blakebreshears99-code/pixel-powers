"""Token usage of the local Inkling model, read from OpenCode's session database (read-only).

Usage: python tools/inkling_tokens.py            -> prints a table and writes local/inkling-tokens.md
Counts every assistant message whose model provider is "inkling-local": prompt tokens sent fresh,
prompt tokens served from the cache, generated tokens and reasoning tokens, per OpenCode session (one per task).
"""
import json, os, sqlite3, datetime
from pathlib import Path

DB = Path(os.path.expanduser("~/.local/share/opencode/opencode.db"))
OUT = Path("local/inkling-tokens.md")


def main():
    c = sqlite3.connect(f"file:{DB}?mode=ro", uri=True)
    titles = {sid: (title or sid) for sid, title in c.execute("select id, title from session_v2")}
    per = {}
    for sid, created, data in c.execute("select session_id, time_created, data from session_message where type = 'assistant'"):
        try:
            j = json.loads(data)
        except ValueError:
            continue
        model = j.get("model") or {}
        if not isinstance(model, dict) or model.get("providerID") != "inkling-local":
            continue
        t = j.get("tokens") or {}
        s = per.setdefault(sid, {"msgs": 0, "input": 0, "cache": 0, "output": 0, "reasoning": 0, "first": created, "last": created})
        s["msgs"] += 1
        s["input"] += t.get("input", 0) or 0
        s["cache"] += (t.get("cache") or {}).get("read", 0) or 0
        s["output"] += t.get("output", 0) or 0
        s["reasoning"] += t.get("reasoning", 0) or 0
        s["first"] = min(s["first"], created); s["last"] = max(s["last"], created)
    rows = sorted(per.items(), key=lambda kv: kv[1]["first"])
    stamp = lambda ms: datetime.datetime.fromtimestamp(ms / 1000).strftime("%m-%d %H:%M")
    lines = ["# Inkling token usage", "",
             f"From OpenCode's session log, updated {datetime.datetime.now():%Y-%m-%d %H:%M}. "
             "Prompt = fresh prompt tokens, Cached = prompt tokens reused from the server cache, Out = generated (incl. reasoning).", "",
             "| Started | Task (OpenCode session) | Calls | Prompt | Cached | Out | Reasoning |", "|---|---|---:|---:|---:|---:|---:|"]
    tot = {"msgs": 0, "input": 0, "cache": 0, "output": 0, "reasoning": 0}
    for sid, s in rows:
        lines.append(f"| {stamp(s['first'])} | {titles.get(sid, sid)[:60]} | {s['msgs']} | {s['input']:,} | {s['cache']:,} | {s['output']:,} | {s['reasoning']:,} |")
        for k in tot: tot[k] += s[k]
    lines.append(f"| | **Total ({len(rows)} tasks)** | **{tot['msgs']}** | **{tot['input']:,}** | **{tot['cache']:,}** | **{tot['output']:,}** | **{tot['reasoning']:,}** |")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines[-min(len(lines), 14):]))


if __name__ == "__main__":
    main()
