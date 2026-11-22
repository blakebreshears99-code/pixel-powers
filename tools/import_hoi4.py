"""Import the map from your own Hearts of Iron IV install, for local play.

Usage: python tools/import_hoi4.py "C:/Program Files (x86)/Steam/steamapps/common/Hearts of Iron IV"

Reads map/provinces.bmp, map/definition.csv, history/states, common/country_tags and
common/countries/colors.txt, and writes local/hoi4/ (worldmap.js + painted tiles).
local/ is git-ignored: the HOI4 map belongs to Paradox, so it stays on the machine of the person who
owns the game and is never committed or shipped. Without local/hoi4 the game uses the bundled map.
"""
import base64, colorsys, json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import build_worldmap as bw  # noqa: E402  (shared painter, tiles and RLE)

OUT = Path("local/hoi4")

# names the rest of the game uses for the majors (nations.js) where HOI4's file names differ
RENAME = {"USA": "United States", "HOL": "Netherlands", "MAN": "Manchukuo", "RAJ": "British Raj",
          "LUX": "Luxembourg", "SPR": "Spain", "SAF": "South Africa", "NZL": "New Zealand"}

# lon/lat fit of HOI4's map (Miller-style rows, lon linear); see fit_projection()
PROJ = {"kind": "miller", "lon0": -179.948, "sx": 361.075, "y0": 1396.95, "k": 912.08}


def read_text(path):
    return path.read_text(encoding="utf-8-sig", errors="replace")


def strip_comments(t):
    return re.sub(r"#[^\n]*", "", t)


def block(t, key):
    """Body of the first top-level `key = { ... }` block (brace-matched) or None."""
    m = re.search(r"\b" + key + r"\s*=\s*\{", t)
    if not m:
        return None
    i, depth = m.end(), 1
    while i < len(t) and depth:
        depth += {"{": 1, "}": -1}.get(t[i], 0)
        i += 1
    return t[m.end():i - 1]


def depth0(t):
    """Text at nesting depth 0 only (drops dated history blocks such as 1939.1.1 = { ... })."""
    out, depth = [], 0
    for ch in t:
        if ch == "{": depth += 1
        elif ch == "}": depth -= 1
        elif depth == 0: out.append(ch)
    return "".join(out)


def parse_color(body):
    m = re.search(r"color\s*=\s*(rgb|hsv|HSV|RGB)?\s*\{\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\}", body)
    if not m:
        return None
    kind, a, b, c = (m.group(1) or "rgb").lower(), float(m.group(2)), float(m.group(3)), float(m.group(4))
    if kind == "hsv":
        r, g, b2 = colorsys.hsv_to_rgb(a, b, c)
        return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(b2 * 255))
    return "#%02x%02x%02x" % (round(a), round(b), round(c))


def main(hoi4):
    D = Path(hoi4)
    # ---- provinces: colour -> id, land/sea/lake ----
    rgb = np.asarray(Image.open(D / "map/provinces.bmp").convert("RGB"))
    H, W = rgb.shape[:2]
    keys, ids, kinds = [], [], {}
    for line in read_text(D / "map/definition.csv").splitlines():
        p = line.split(";")
        if len(p) < 5 or not p[0].strip().isdigit():
            continue
        pid = int(p[0])
        keys.append((int(p[1]) << 16) | (int(p[2]) << 8) | int(p[3])); ids.append(pid); kinds[pid] = p[4]
    keys, ids = np.array(keys, np.int64), np.array(ids, np.int64)
    order = np.argsort(keys); keys, ids = keys[order], ids[order]
    pk = (rgb[..., 0].astype(np.int64) << 16) | (rgb[..., 1].astype(np.int64) << 8) | rgb[..., 2]
    idx = np.clip(np.searchsorted(keys, pk), 0, len(keys) - 1)
    prov = np.where(keys[idx] == pk, ids[idx], 0)
    del rgb, pk, idx
    max_id = int(prov.max()) + 1

    # ---- states: provinces and 1936 owner ----
    prov_state = np.zeros(max_id, np.int64)
    prov_owner = np.full(max_id, "", object)
    for f in sorted((D / "history/states").glob("*.txt")):
        t = strip_comments(read_text(f))
        sid = re.search(r"\bid\s*=\s*(\d+)", t)
        provs = block(t, "provinces")
        hist = block(t, "history")
        if not (sid and provs):
            continue
        owner = re.search(r"\bowner\s*=\s*(\w+)", depth0(hist)) if hist else None
        for pid in map(int, provs.split()):
            if pid < max_id:
                prov_state[pid] = int(sid.group(1))
                prov_owner[pid] = owner.group(1) if owner else ""

    # ---- countries: names and map colours ----
    files = {}
    for f in (D / "common/country_tags").glob("*.txt"):
        for m in re.finditer(r'^\s*(\w{3})\s*=\s*"([^"]+)"', strip_comments(read_text(f)), re.M):
            files.setdefault(m.group(1), m.group(2))
    colors_txt = strip_comments(read_text(D / "common/countries/colors.txt"))
    tags = sorted({t for t in prov_owner if t})
    nations, tag_index = [], {}
    for tag in tags:
        body = block(colors_txt, tag) or ""
        col = parse_color(body)
        if col is None and tag in files and (D / "common" / files[tag]).exists():
            col = parse_color(strip_comments(read_text(D / "common" / files[tag])))
        name = RENAME.get(tag) or (Path(files[tag]).stem if tag in files else tag)
        tag_index[tag] = len(nations) + 2
        nations.append([name, col or "#808080", tag])
    assert len(nations) + 2 < 256

    # ---- grids ----
    kind_land = np.zeros(max_id, bool)
    for pid, k in kinds.items():
        if pid < max_id: kind_land[pid] = k == "land"
    owner_of_prov = np.zeros(max_id, np.int64)
    for pid in range(max_id):
        if kind_land[pid] and prov_owner[pid]:
            owner_of_prov[pid] = tag_index[prov_owner[pid]]
    owner = owner_of_prov[prov]          # 0 sea/lake/unowned, >= 2 nation
    state = prov_state[prov]
    # the shared helpers read the map size from module globals
    bw.W, bw.H = W, H
    mask = bw.line_mask(owner, prov, state)

    # ---- paint ----
    yy, xx = np.mgrid[0:H, 0:W]
    grid = np.zeros((H, W), bool)
    for lon in range(-180, 181, 15):
        x = int(round((lon - PROJ["lon0"]) * W / PROJ["sx"])) % W
        grid[:, x] = True
    for lat in range(-75, 76, 15):
        y = int(round(PROJ["y0"] - PROJ["k"] * 1.25 * np.log(np.tan(np.pi / 4 + 0.4 * np.radians(lat)))))
        if 0 <= y < H: grid[y, :] = True
    painted = bw.paint(owner, mask, [n[:2] for n in nations], grid=grid)
    plain = bw.paint(owner, np.zeros_like(mask), [n[:2] for n in nations], grid=grid)
    tiles_bytes = bw.write_tiles(painted, OUT / "map", plain=plain)

    data = owner.astype(np.uint8).tobytes()
    out, i = bytearray(), 0
    while i < len(data):
        v, n = data[i], 1
        while i + n < len(data) and data[i + n] == v and n < 255:
            n += 1
        out += bytes([v, n]); i += n
    js = (
        "// Generated by tools/import_hoi4.py from your local Hearts of Iron IV install. Do not commit.\n"
        "window.WORLDMAP = {\n"
        f"  source: \"hoi4\", width: {W}, height: {H}, pxPerDeg: {W / 360:.3f}, latTop: 80,\n"
        f"  proj: {json.dumps(PROJ)},\n"
        f"  // grid values: 0 water, n >= 2 -> nations[n - 2] ([name, colour, tag])\n"
        f"  nations: {json.dumps(nations)},\n"
        f"  rle: \"{base64.b64encode(out).decode()}\",\n"
        f"  tiles: {{ w: {bw.TILE_W}, h: {bw.TILE_H}, cols: {-(-W // bw.TILE_W)}, rows: {-(-H // bw.TILE_H)}, overview: {bw.OVERVIEW}, base: \"local/hoi4/map/\" }},\n"
        "};\n"
    )
    (OUT / "worldmap.js").write_text(js, encoding="utf-8")
    print(f"{W}x{H}, {len(nations)} nations, {len(kinds)} provinces, {len(js)//1024} KB data, {tiles_bytes//1024} KB tiles -> {OUT}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else r"C:\Program Files (x86)\Steam\steamapps\common\Hearts of Iron IV")
