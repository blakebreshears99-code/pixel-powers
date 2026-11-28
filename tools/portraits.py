# Adviser portraits: the pictures of the advisers (Politics screen) from YOUR HOI4 install - the leaders' portraits
# (gfx/leaders) or, failing that, their idea icons (gfx/interface/ideas). Like the map and the flags they belong to
# Paradox, so they are never shipped: this writes them into the git-ignored local/hoi4/portraits/ with a list,
# local/hoi4/portraits.js. A named adviser gets a picture only when both their first and last name match a file;
# everyone else gets one of HOI4's generic portraits (their own country's where it has some, else Europe's).
#   python tools/portraits.py [path-to-HOI4]
import json, re, sys, unicodedata
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from import_hoi4 import find_hoi4  # noqa: E402

OUT = ROOT / "local/hoi4/portraits"
W, H = 78, 105  # half of HOI4's 156x210 portrait

def norm(t):
    return re.sub(r"[^a-z]", "", unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower())

def people():
    """[(id, slot, name)] from src/game/advisers.js (the same order the game numbers them in)."""
    src = (ROOT / "src/game/advisers.js").read_text(encoding="utf-8")
    out = []
    for tag, body in re.findall(r"\n    ([A-Z]{3}): \[(.*?)\n    \],", src, re.S):
        for i, (slot, name) in enumerate(re.findall(r'\["(army|air|navy|pol)", "([^"]+)"', body)):
            out.append((tag + ":" + str(i), slot, name))
    return out

def save(src, dst):
    im = Image.open(src).convert("RGBA")
    im.thumbnail((W, H), Image.LANCZOS)
    im.save(dst)

def main():
    D = Path(sys.argv[1]) if len(sys.argv) > 1 else find_hoi4()
    if not D or not (D / "gfx/leaders").exists(): sys.exit("HOI4 not found - pass its folder: python tools/portraits.py <path>")
    OUT.mkdir(parents=True, exist_ok=True)
    leaders = [(norm(p.stem), p) for p in (D / "gfx/leaders").rglob("*") if p.suffix.lower() in (".dds", ".tga")]
    ideas = [(norm(p.stem), p) for p in (D / "gfx/interface/ideas").glob("*") if p.suffix.lower() in (".dds", ".tga")]
    named = {}
    for aid, slot, name in people():
        parts = [norm(x) for x in name.replace(".", " ").split() if len(norm(x)) > 2]
        first, last = parts[0], parts[-1]
        hit = next((p for s, p in leaders if first in s and last in s), None) or next((p for s, p in ideas if first in s and last in s), None)
        if not hit: continue
        dst = OUT / (aid.replace(":", "_") + ".png")
        try: save(hit, dst)
        except Exception as e: print("skipped", name, e); continue
        named[aid] = "local/hoi4/portraits/" + dst.name
    # generic portraits per country folder (and Europe's for everyone else): army, navy, politicians
    generic = {}
    for folder in sorted(p for p in (D / "gfx/leaders").iterdir() if p.is_dir()):
        key = folder.name if re.fullmatch(r"[A-Z]{3}", folder.name) else ("_" if folder.name == "Europe" else None)
        if not key: continue
        files = sorted(p for p in folder.iterdir() if "generic" in p.name.lower() and p.suffix.lower() in (".dds", ".tga"))
        kinds = {"army": [p for p in files if "_land_" in p.name.lower()], "navy": [p for p in files if "_navy_" in p.name.lower()],
                 "pol": [p for p in files if re.search(r"generic_\d+\.", p.name.lower())]}
        if not any(kinds.values()): continue
        g = {}
        for k, ps in kinds.items():
            for i, p in enumerate(ps[:4]):
                dst = OUT / ("gen_%s_%s_%d.png" % (key, k, i))
                try: save(p, dst)
                except Exception as e: print("skipped", p.name, e); continue
                g.setdefault(k, []).append("local/hoi4/portraits/" + dst.name)
        if g: generic[key] = g
    (ROOT / "local/hoi4/portraits.js").write_text("window.PP_PORTRAITS = " + json.dumps({"named": named, "generic": generic}) + ";\n", encoding="utf-8")
    print(len(named), "named portraits,", len(generic), "countries with generic ones")

if __name__ == "__main__":
    main()
