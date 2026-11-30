#!/usr/bin/env python3
"""Fallback work for Bonsai: targeted code review, one function-sized chunk at a time, with a short checklist.
Writes jobs into local/bonsai/fallback. Each round uses the next checklist, so there is always more to do.
Usage: python tools/bonsai/make_reviews.py [round]
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
BOX = ROOT / "local" / "bonsai"
SKIP = {"focusData.js", "worldmap.js", "worldstates.js", "start1936.js", "advisers.js", "techs.js", "nations.js"}
FIRST = ["game.js", "ai.js", "army.js", "air.js", "navy.js", "supply.js", "occupation.js", "peace.js", "diplomacy.js", "production.js",
         "sync.js", "save.js", "stats.js", "campaign.js", "map.js", "simworker.js", "menu.js"]
CHECKLISTS = [
    ("speed", "work repeated inside loops that run every game hour or day or every frame (allocations, sorts, filters, find/indexOf in a loop making it O(n^2))"),
    ("guards", "missing guards that can really crash: a dead nation (no states), an empty array (Math.max of nothing, [0] of empty), a missing map entry, an out-of-range index"),
    ("numbers", "values that can become NaN, Infinity or negative: division by zero, undefined in arithmetic, a missing default"),
    ("state", "state that is not saved, not reset or not kept in step: caches never cleared, maps that only grow, a value changed on one side of a pair only"),
]
LIMIT = 14000  # characters of code per job
FUNC = re.compile(r"^ {0,4}(?:async )?function\s+([A-Za-z0-9_$]+)|^ {0,4}const\s+([A-Za-z0-9_$]+)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z0-9_$]+)\s*=>\s*\{")


def chunks(path):
    """[(label, first line number, lines)]: the file cut at function starts, small neighbours joined up to LIMIT."""
    lines = path.read_text(encoding="utf-8", errors="replace").split("\n")
    cuts = [0] + [i for i, l in enumerate(lines) if FUNC.match(l)] + [len(lines)]
    pieces = []
    for a, b in zip(cuts, cuts[1:]):
        while a < b:  # a very long function is cut into parts
            end, size = a, 0
            while end < b and size + len(lines[end][:400]) < LIMIT:
                size += len(lines[end][:400]) + 6
                end += 1
            end = max(end, a + 1)
            m = FUNC.match(lines[a])
            pieces.append(((m.group(1) or m.group(2)) if m else "", a, end, size))
            a = end
    out, cur = [], None
    for name, a, b, size in pieces:
        if cur and cur[3] + size <= LIMIT:
            cur = [cur[0] + ([name] if name else []), cur[1], b, cur[3] + size]
        else:
            if cur:
                out.append(cur)
            cur = [[name] if name else [], a, b, size]
    if cur:
        out.append(cur)
    return [(", ".join(names[:6]) or "(top level)", a + 1, lines[a:b]) for names, a, b, size in out if size > 600]


def sources():
    files = [p for p in list((ROOT / "src").glob("*.js")) + list((ROOT / "src" / "game").glob("*.js")) if p.name not in SKIP and p.stat().st_size < 600000]
    return sorted(files, key=lambda p: (FIRST.index(p.name) if p.name in FIRST else len(FIRST), p.name))


def make(round_no):
    key, what = CHECKLISTS[round_no % len(CHECKLISTS)]
    folder = BOX / "fallback"
    folder.mkdir(parents=True, exist_ok=True)
    n = 0
    for k, path in enumerate(sources()):
        rel = path.relative_to(ROOT).as_posix()
        for j, (label, first, lines) in enumerate(chunks(path)):
            code = "\n".join("%d| %s" % (first + i, l[:400]) for i, l in enumerate(lines))
            prompt = ("This is part of a plain-JavaScript strategy game (a world map, about 90 nations, thousands of provinces; the simulation ticks hourly).\n"
                      "File %s, lines %d-%d (%s):\n\n%s\n\nCheck ONLY for: %s.\n"
                      "Facts you can rely on (never report these): a nation is never removed from the nations list (a dead one has an empty states list); state and nation indexes kept in the game's own lists are valid; the graph's arrays always exist; every nation has a focus tree object; data files (start data, releasables) are complete. "
                      "Code that runs once (setup inside createGame or a create function, loading a save) or at most monthly over a short list is not a speed problem. "
                      "Report at most 3 findings you are really sure of from the code shown; most chunks have none. Do not report style, naming, "
                      "missing comments, or things that other code might already guarantee.\n"
                      'Answer with only a JSON object: {"findings": [{"line": <number>, "code": "<the exact code copied from that line>", '
                      '"problem": "<one sentence>", "when": "<a concrete situation that triggers it>", "severity": "low"|"medium"|"high"}]}. '
                      'No findings: {"findings": []}.') % (rel, first, first + len(lines) - 1, label, code, what)
            job = {"kind": "review", "file": rel, "first": first, "last": first + len(lines) - 1, "check": key, "label": label,
                   "request": {"messages": [{"role": "user", "content": prompt}], "temperature": 0.4 + 0.1 * (round_no // len(CHECKLISTS) % 4),
                               "max_tokens": 3000, "seed": round_no * 7919 + k * 101 + j}}
            (folder / ("%03d-%02d-%03d-%s-%s.json" % (round_no, k, j, path.stem, key))).write_text(json.dumps(job, ensure_ascii=False), encoding="utf-8")
            n += 1
    return n


if __name__ == "__main__":
    print("fallback review jobs:", make(int(sys.argv[1]) if len(sys.argv) > 1 else 0))
