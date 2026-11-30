#!/usr/bin/env python3
"""A compact read of assembled trees: names by branch, capstones, red flags, and one path in full.
Usage: python tools/bonsai/review.py TAG [TAG ...]"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from assemble import assemble  # noqa: E402

FLAG = re.compile(r"\b(reich|f[uü]hrer|duce|nazi|(?:king|queen|president|general|colonel|doctor|dr\.|emperor|minister|governor|captain|sultan|sheikh|emir)\s+[A-Z][a-z]+|"
                  r"kill\w*|execut(?:e|ed|ion)\w*|blood\w*|crush\w*|cleans\w*|inferior|superior|tribe[s]? of|savage\w*|primitive\w*|harpa)\b|[^\x00-\x7fÀ-ÿ]", re.I)
SAFE = re.compile(r"^(king|queen|president|general|governor|sultan|sheikh|emir|emperor|minister|captain|colonel|doctor)\s+(of|and|the|in|to)\b", re.I)


def main(tags):
    sys.stdout.reconfigure(encoding="utf-8")
    for k, tag in enumerate(tags):
        focuses, report = assemble(tag)
        print("\n== %s %d | %s" % (tag, len(focuses), " | ".join(r for r in report if not re.match(r"^\w{3} take", r))))
        groups = {}
        for f in focuses:
            groups.setdefault(f.get("path") or f["branch"], []).append(f)
        for g, fs in groups.items():
            tail = ""
            for f in fs:
                r = f.get("reward", {})
                if r.get("spirit"):
                    tail = " => %s / %s" % (r["spirit"]["name"], r.get("rename", {}).get("name", "-"))
            print("[%s] %s%s" % (g, "; ".join(f["name"] for f in fs), tail))
        for f in focuses:
            blob = " ".join([f["name"], f["text"], json.dumps(f.get("reward", {}).get("spirit", {}), ensure_ascii=False)])
            for m in FLAG.finditer(blob):
                if not SAFE.match(m.group(0)) and not (m.group(1) or "x")[:1].isspace():
                    print("  FLAG %s %r: %s | %s" % (f["id"], m.group(0), f["name"], f["text"]))
                    break
        paths = [g for g, fs in groups.items() if fs[0].get("path")]
        pick = paths[k % len(paths)]
        for f in groups[pick]:
            print("  . %s: %s" % (f["name"], f["text"]))


if __name__ == "__main__":
    main(sys.argv[1:])
