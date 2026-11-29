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
    generals = import_generals(D)
    (ROOT / "local/hoi4/portraits.js").write_text("window.PP_PORTRAITS = " + json.dumps({"named": named, "generic": generic, "generals": generals}) + ";\n", encoding="utf-8")
    print(len(named), "named portraits,", len(generic), "countries with generic ones,", sum(len(v) for v in generals.values()), "generals in", len(generals), "countries")

def blocks(text):
    """Top-level `key = { ... }` blocks of a Paradox script file, as (key, body) pairs."""
    text = re.sub(r"#[^\n]*", "", text)
    out, i, n = [], 0, len(text)
    for m in re.finditer(r"(\w+)\s*=\s*\{", text):
        if m.start() < i: continue
        depth, j = 1, m.end()
        while j < n and depth:
            depth += {"{": 1, "}": -1}.get(text[j], 0); j += 1
        out.append((m.group(1), text[m.end():j - 1])); i = j
    return out

def import_generals(D):
    """Each country's generals and field marshals (common/characters): name, portrait, skill, attack and defence."""
    loc = {}
    for f in (D / "localisation/english").glob("*.yml"):
        for m in re.finditer(r'^\s*([\w.]+):\d*\s*"(.*)"\s*$', f.read_text(encoding="utf-8-sig", errors="ignore"), re.M):
            loc.setdefault(m.group(1), m.group(2))
    gfx = {}
    for f in (D / "interface").glob("*.gfx"):
        for m in re.finditer(r'name\s*=\s*"?(GFX_\w+)"?\s*texturefile\s*=\s*"([^"]+)"', f.read_text(encoding="utf-8", errors="ignore")):
            gfx[m.group(1)] = m.group(2)
    out = {}
    for f in sorted((D / "common/characters").glob("*.txt")):
        tag = f.stem[:3]
        if not re.fullmatch(r"[A-Z]{3}", tag): continue
        try: text = f.read_text(encoding="utf-8-sig", errors="ignore")
        except OSError: continue
        top = blocks(text)
        chars = top[0][1] if top and top[0][0] == "characters" else text
        found = []
        for cid, body in blocks(chars):
            role = "fm" if re.search(r"\bfield_marshal\s*=", body) else "gen" if re.search(r"\bcorps_commander\s*=", body) else None
            if not role: continue
            if not cid.upper().startswith(tag + "_"): continue  # another country's general kept in this file
            cmd =dict(blocks(body)).get("field_marshal" if role == "fm" else "corps_commander", "")
            if re.search(r"\b(visible|allowed|available)\s*=", cmd) and re.search(r"has_government|has_country_flag|has_completed_focus|has_dlc", cmd):
                continue  # this general appears only under another government or after an event: not one of 1936's
            num =lambda k: int((re.search(r"\b" + k + r"\s*=\s*(\d+)", body) or [0, 1])[1])
            key = (re.search(r"\bname\s*=\s*\"?([\w.]+)", body) or [0, cid])[1]
            name = loc.get(key) or ""
            for _ in range(3):  # "$erwin_rommel$" refers to another key
                name = re.sub(r"\$([\w.]+)\$", lambda m: loc.get(m.group(1), m.group(1)), name)
            if not name.strip() or "$" in name: name = " ".join(w if w in ("von", "de", "van", "der", "di", "da") else w.capitalize() for w in key.split("_")[1:])
            pic = re.search(r"army\s*=\s*\{[^}]*large\s*=\s*\"?([\w./]+)", body)
            src = pic and (gfx.get(pic.group(1)) or (pic.group(1) if pic.group(1).endswith((".dds", ".tga", ".png")) else None))
            img = None
            if src and (D / src).exists():
                dst = OUT / ("gnl_%s_%s.png" % (tag, re.sub(r"\W", "", cid)[-40:]))
                try: save(D / src, dst); img = "local/hoi4/portraits/" + dst.name
                except Exception: img = None
            if not name.strip(): continue
            found.append({"id": tag + ":" + cid, "name": name, "img": img, "fm": role == "fm",
                          "skill": num("skill"), "atk": num("attack_skill"), "def": num("defense_skill")})
        if found:
            found.sort(key=lambda g: (-g["fm"], -g["skill"], -(g["atk"] + g["def"])))
            out[tag] = found[:16]
    return out

if __name__ == "__main__":
    main()
