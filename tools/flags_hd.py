# Full-quality flags: the large flags from YOUR HOI4 install (gfx/flags, 82x52), unshrunk, in one sheet beside the
# pixel sheet - a row per nation (the map's order), a column per ideology. Writes local/hoi4/flags_hd.png and adds
# its entry to local/hoi4/worldmap.js. Like the rest of local/hoi4 it stays on your computer (never committed).
#   python tools/flags_hd.py [path-to-HOI4]
import json, re, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from import_hoi4 import find_hoi4  # noqa: E402

W, H = 82, 52
IDEO = [("fascist", "fascism"), ("democratic", "democratic"), ("communist", "communism"), ("nonaligned", "neutrality")]

def main():
    D = Path(sys.argv[1]) if len(sys.argv) > 1 else find_hoi4()
    if not D or not (D / "gfx/flags").exists(): sys.exit("HOI4 not found - pass its folder: python tools/flags_hd.py <path>")
    wm = ROOT / "local/hoi4/worldmap.js"
    src = wm.read_text(encoding="utf-8")
    nations = json.loads(re.search(r'nations:\s*(\[\[.*?\]\])\s*,\s*\n', src, re.S).group(1))
    sheet = Image.new("RGBA", (W * len(IDEO), H * len(nations)), (0, 0, 0, 0))
    found = 0
    for row, n in enumerate(nations):
        tag = n[2]
        for c, (_, suffix) in enumerate(IDEO):
            f = D / "gfx/flags" / f"{tag}_{suffix}.tga"
            if not f.exists(): f = D / "gfx/flags" / f"{tag}.tga"
            if not f.exists(): continue
            try:
                im = Image.open(f).convert("RGBA")
            except OSError:
                continue
            if im.size != (W, H): im = im.resize((W, H), Image.LANCZOS)
            sheet.paste(im, (c * W, row * H)); found += 1
    sheet.save(ROOT / "local/hoi4/flags_hd.png", optimize=True)
    entry = f'hd: {{ file: "local/hoi4/flags_hd.png", w: {W}, h: {H} }}'
    if "flags_hd.png" not in src:
        src = re.sub(r'(flags:\s*\{[^}]*?cols:\s*\[[^\]]*\])', r'\1, ' + entry.replace("\\", "\\\\"), src, count=1)
        wm.write_text(src, encoding="utf-8")
    print(f"full-quality flags: {found} of {len(nations) * len(IDEO)} -> local/hoi4/flags_hd.png")

if __name__ == "__main__":
    main()
