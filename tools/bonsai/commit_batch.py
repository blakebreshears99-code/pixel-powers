#!/usr/bin/env python3
"""One commit per country. Input: a JSON file {TAG: [rating, notes], ...} in the order to commit. The trees are
already assembled and checked; each commit holds that tree, the data rebuilt without the later ones, and its rating."""
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT / "tools" / "bonsai"))
from themes import BY_TAG  # noqa: E402
from make_jobs import country_name  # noqa: E402


def sh(*args):
    r = subprocess.run(args, cwd=ROOT, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit("%s failed:\n%s%s" % (" ".join(args), r.stdout[-2000:], r.stderr[-2000:]))
    return r.stdout


def main(path):
    batch = json.loads(Path(path).read_text(encoding="utf-8"))
    hold = ROOT / "local" / "bonsai" / "hold"
    hold.mkdir(parents=True, exist_ok=True)
    tracked = set(sh("git", "ls-files", "tools/focus").split())
    pending = [f for f in (ROOT / "tools" / "focus").glob("???.js") if "tools/focus/" + f.name not in tracked]
    for f in pending:
        shutil.move(f, hold / f.name)
    ratings = ROOT / "tools" / "bonsai" / "trees.json"
    try:
        for tag, (rating, notes) in batch.items():
            file = ROOT / "tools" / "focus" / (tag + ".js")
            shutil.move(hold / file.name, file)
            sh("node", "tools/build_focus.js")
            sh("node", "tools/bonsai/validate.js", tag)
            sh("node", "tests/focus-ideologies.test.js")
            sh("node", "tests/focus-new-trees.test.js")
            focuses = sum(1 for line in file.read_text(encoding="utf-8").splitlines() if line.startswith("    {\"id\""))
            trees = json.loads(ratings.read_text(encoding="utf-8"))
            trees[tag] = {"focuses": focuses, "rating": rating, "commit": "see git log", "notes": notes}
            ratings.write_text(json.dumps(trees, indent=1, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
            names = ", ".join(p[1].replace("_", " ").title() for p in BY_TAG[tag]["paths"])
            sh("git", "add", "tools/focus/%s.js" % tag, "src/game/focusData.js", "tools/bonsai/trees.json", "tools/bonsai/fixes.json")
            sh("git", "commit", "-q", "-m", "Focus tree for %s: %d focuses, paths %s; rated %s/10\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
               % (country_name(tag).removeprefix("the "), focuses, names, rating))
            print("committed", tag, focuses)
    finally:
        for f in hold.glob("???.js"):
            shutil.move(f, ROOT / "tools" / "focus" / f.name)
        sh("node", "tools/build_focus.js")


if __name__ == "__main__":
    main(sys.argv[1])
