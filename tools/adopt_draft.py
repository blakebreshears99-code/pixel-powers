"""Adopt a tested Inkling draft (CommonJS, local/drafts) into src/game as a browser+node module.

Usage: python tools/adopt_draft.py <draft name> <global name> [dependency=global ...]
  e.g. python tools/adopt_draft.py researchSystem PPResearchSystem research=PPResearch
Wraps the file so `require('./x.js')` keeps working in node and the browser gets window.<global>.
Its test is copied to tests/<name>.test.js with the require path pointed at src/game.
"""
import re
import sys
from pathlib import Path


def main(name, global_name, *deps):
    src = Path("local/drafts") / f"{name}.js"
    body = src.read_text(encoding="utf-8").replace("'use strict';\n", "").replace('"use strict";\n', "")
    deps = dict(d.split("=") for d in deps)
    for dep, g in deps.items():
        body = re.sub(r"require\(['\"]\./" + re.escape(dep) + r"\.js['\"]\)",
                      f'(typeof module !== "undefined" && module.exports ? require("./{dep}.js") : root.{g})', body)
    m = re.search(r"module\.exports\s*=\s*(\{[^;]*\});?\s*$", body, re.M)
    assert m, "no module.exports = {...} at the end"
    body = body[:m.start()] + body[m.end():]
    inner = "\n".join(("  " + line) if line.strip() else "" for line in body.strip("\n").splitlines())
    out = (f"// Adopted from Inkling 2 Mini's draft local/drafts/{name}.js (tested; see tests/{name}.test.js).\n"
           f"(function (root) {{\n  \"use strict\";\n{inner}\n\n  const api = {m.group(1)};\n"
           f"  if (typeof module !== \"undefined\" && module.exports) module.exports = api;\n"
           f"  else root.{global_name} = api;\n}})(typeof window !== \"undefined\" ? window : globalThis);\n")
    Path("src/game").joinpath(f"{name}.js").write_text(out, encoding="utf-8")
    test = Path("local/drafts") / f"{name}.test.js"
    if test.exists():
        t = test.read_text(encoding="utf-8")
        t = re.sub(r"require\(['\"]\./([\w]+)\.js['\"]\)", r'require("../src/game/\1.js")', t)
        Path("tests").joinpath(f"{name}.test.js").write_text(f"// Run: node tests/{name}.test.js\n" + t, encoding="utf-8")
    print("adopted", name)


if __name__ == "__main__":
    main(*sys.argv[1:])
