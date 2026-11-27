"""Import the map from your own Hearts of Iron IV install, for local play.

Usage: python tools/import_hoi4.py "C:/Program Files (x86)/Steam/steamapps/common/Hearts of Iron IV" [--seas ne_10m_geography_marine_polys.geojson]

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
from pixel_flag import pixelate  # noqa: E402  (solid-colour pixel flags)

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


def undated(t):
    """History text without dated blocks (1939.1.1 = { ... }): the 1936 state only."""
    out, i = [], 0
    for m in re.finditer(r"\b\d{3,4}\.\d{1,2}\.\d{1,2}\s*=\s*\{", t):
        if m.start() < i:
            continue
        out.append(t[i:m.start()])
        j, depth = m.end(), 1
        while j < len(t) and depth:
            depth += {"{": 1, "}": -1}.get(t[j], 0)
            j += 1
        i = j
    out.append(t[i:])
    return "".join(out)


def num(t, key, cast=float, default=None):
    m = re.search(r"\b" + key + r"\s*=\s*(-?[\d.]+)", t)
    return cast(m.group(1)) if m else default


def read_loc(path):
    out = {}
    if path.exists():
        for m in re.finditer(r'^\s*([\w.]+):\d*\s*"(.*)"', read_text(path), re.M):
            out[m.group(1)] = m.group(2)
    return out


def rle16(values):
    """Runs of a uint16 array as base64 of (value lo, hi, count lo, hi) quadruples (count <= 65535)."""
    flat = values.ravel().astype(np.uint16)
    starts = np.concatenate([[0], np.flatnonzero(np.diff(flat)) + 1])
    lengths = np.diff(np.concatenate([starts, [flat.size]]))
    vals, counts = [], []
    for v, n in zip(flat[starts], lengths):
        while n > 0:
            c = min(int(n), 65535)
            vals.append(int(v)); counts.append(c); n -= c
    arr = np.empty(len(vals) * 2, np.uint16)
    arr[0::2], arr[1::2] = vals, counts
    return base64.b64encode(arr.astype("<u2").tobytes()).decode()


IDEOLOGY = {"fascism": "fascist", "democratic": "democratic", "communism": "communist", "neutrality": "nonaligned"}


def main(hoi4):
    D = Path(hoi4)
    # ---- provinces: colour -> id, land/sea/lake ----
    rgb = np.asarray(Image.open(D / "map/provinces.bmp").convert("RGB"))
    H, W = rgb.shape[:2]
    keys, ids, kinds, terrain = [], [], {}, {}
    for line in read_text(D / "map/definition.csv").splitlines():
        p = line.split(";")
        if len(p) < 5 or not p[0].strip().isdigit():
            continue
        pid = int(p[0])
        keys.append((int(p[1]) << 16) | (int(p[2]) << 8) | int(p[3])); ids.append(pid); kinds[pid] = p[4]
        terrain[pid] = p[6] if len(p) > 6 else "plains"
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
    loc = read_loc(D / "localisation/english/state_names_l_english.yml")
    state_info = {}
    for f in sorted((D / "history/states").glob("*.txt")):
        t = strip_comments(read_text(f))
        sid = re.search(r"\bid\s*=\s*(\d+)", t)
        provs = block(t, "provinces")
        hist = block(t, "history")
        if not (sid and provs):
            continue
        sid = int(sid.group(1))
        h36 = undated(hist) if hist else ""
        owner = re.search(r"\bowner\s*=\s*(\w+)", depth0(hist)) if hist else None
        plist = [int(x) for x in provs.split()]
        for pid in plist:
            if pid < max_id:
                prov_state[pid] = sid
                prov_owner[pid] = owner.group(1) if owner else ""
        b = depth0(block(h36, "buildings") or "")
        name_key = re.search(r'\bname\s*=\s*"([^"]+)"', t)
        cat = re.search(r"\bstate_category\s*=\s*(\w+)", t)
        vps = [[int(a), int(v)] for a, v in re.findall(r"victory_points\s*=\s*\{\s*(\d+)\s+(\d+)", h36)]
        state_info[sid] = {
            "id": sid, "name": loc.get(name_key.group(1), name_key.group(1)) if name_key else "State " + str(sid),
            "owner": owner.group(1) if owner else "", "manpower": num(t, "manpower", int, 0),
            "category": cat.group(1) if cat else "", "civ": num(b, "industrial_complex", int, 0),
            "mil": num(b, "arms_factory", int, 0), "dock": num(b, "dockyard", int, 0),
            "infra": num(b, "infrastructure", int, 0), "provinces": len(plist), "vp": vps,
        }
        if re.search(r"\bimpassable\s*=\s*yes", t):  # HOI4's wastes (deep Sahara, Amazonas, Sinkiang): no army crosses them
            state_info[sid]["impassable"] = True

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
    cloc = read_loc(D / "localisation/english/countries_l_english.yml")
    hist_files = {f.name.split(" - ")[0].strip(): f for f in (D / "history/countries").glob("*.txt")}
    info = []
    for name, col, tag in nations:
        t = strip_comments(read_text(hist_files[tag])) if tag in hist_files else ""
        top = depth0(t)  # outside if/DLC blocks: the base-game 1936 values
        pol = block(t, "set_politics") or ""
        party = re.search(r"ruling_party\s*=\s*(\w+)", pol)
        ideology = IDEOLOGY.get(party.group(1) if party else "", "nonaligned")
        info.append({
            "tag": tag, "fullName": cloc.get(tag + "_" + (party.group(1) if party else "neutrality")) or cloc.get(tag) or name,
            "ideology": ideology, "capital": num(top, "capital", int),
            # the country's name under each kind of government (HOI4 localisation), e.g. a communist "German Democratic Republic"
            "names": {i: cloc.get(tag + "_" + suf) for i, suf in (("fascist", "fascism"), ("democratic", "democratic"), ("communist", "communism"), ("nonaligned", "neutrality")) if cloc.get(tag + "_" + suf)},
            "stability": num(top, "set_stability", float, 0.5), "warSupport": num(top, "set_war_support", float, 0.5),
            "researchSlots": num(top, "set_research_slots", int, 3),
            # 1936 totals from the nation's states, so nation select shows the same numbers as the campaign
            "civ": sum(x["civ"] for x in state_info.values() if x["owner"] == tag),
            "mil": sum(x["mil"] for x in state_info.values() if x["owner"] == tag),
            "population": sum(x["manpower"] for x in state_info.values() if x["owner"] == tag),
        })

    # ---- flags: one sprite sheet, a row per nation, a column per ideology (from gfx/flags, your install) ----
    # pixel art: shrunk to 33x21 in solid colours, the shading taken out (tools/pixel_flag.py),
    # then shown scaled up with crisp pixels like the rest of the game
    FLAG_W, FLAG_H, FLAG_IDEO = 33, 21, [("fascist", "fascism"), ("democratic", "democratic"), ("communist", "communism"), ("nonaligned", "neutrality")]
    sheet = Image.new("RGBA", (FLAG_W * len(FLAG_IDEO), FLAG_H * len(nations)), (0, 0, 0, 0))
    found = 0
    for row, (name, col, tag) in enumerate(nations):
        for c, (_, suffix) in enumerate(FLAG_IDEO):
            f = D / "gfx/flags" / f"{tag}_{suffix}.tga"
            if not f.exists(): f = D / "gfx/flags" / f"{tag}.tga"
            if not f.exists(): continue
            try:
                im = pixelate(Image.open(f), FLAG_W, FLAG_H).convert("RGBA")
            except OSError:
                continue
            sheet.paste(im, (c * FLAG_W, row * FLAG_H)); found += 1
    sheet.save(OUT / "flags.png", optimize=True)
    print(f"flags: {found} of {len(nations) * len(FLAG_IDEO)}")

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

    # states in use (land, with an owner), compact indices 1..n for the per-pixel grid
    used = sorted(sid for sid in np.unique(state[owner >= 2]) if sid in state_info)
    sidx = {sid: i + 1 for i, sid in enumerate(used)}
    lut = np.zeros(int(state.max()) + 1, np.uint16)
    for sid, i in sidx.items(): lut[sid] = i
    state_grid = np.where(owner >= 2, lut[state], 0)
    states_out = [state_info[sid] for sid in used]

    prov_js = provinces(prov, owner, kinds, terrain, prov_state, sidx, state_info, used, D, {t: n for n, _, t in nations}, MARINE)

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
        f"  // per nation (same order): 1936 politics from history/countries\n"
        f"  info: {json.dumps(info)},\n"
        f"  // states: index (1-based into states) on a half-resolution grid (stateScale 2), as uint16 runs [value, count]\n"
        f"  // flags: sprite sheet, row = nation index, column = ideology\n"
        f"  flags: {{ file: \"local/hoi4/flags.png\", w: {FLAG_W}, h: {FLAG_H}, cols: {json.dumps([i for i, _ in FLAG_IDEO])} }},\n"
        f"  tiles: {{ w: {bw.TILE_W}, h: {bw.TILE_H}, cols: {-(-W // bw.TILE_W)}, rows: {-(-H // bw.TILE_H)}, overview: {bw.OVERVIEW}, base: \"local/hoi4/map/\" }},\n"
        "};\n"
    )
    (OUT / "worldmap.js").write_text(js, encoding="utf-8")
    # states load only when a campaign starts (src/menu.js), keeping the title screen light
    sjs = (
        "// Generated by tools/import_hoi4.py from your local Hearts of Iron IV install. Do not commit.\n"
        "window.WORLDSTATES = {\n"
    f"  states: {json.dumps(states_out, separators=(',', ':'))},\n"
    f"  stateScale: 2, stateRle: \"{rle16(state_grid[1::2, 1::2])}\",\n"
    f"  provinces: {prov_js},\n"
        "};\n"
    )
    (OUT / "worldstates.js").write_text(sjs, encoding="utf-8")
    print(f"{W}x{H}, {len(nations)} nations, {len(kinds)} provinces, {len(states_out)} states, {len(js)//1024} KB data, {tiles_bytes//1024} KB tiles -> {OUT}")


TERRAIN = ["plains", "forest", "hills", "mountain", "desert", "jungle", "urban", "marsh", "ocean"]


def b64u16(values):
    return base64.b64encode(np.asarray(values, np.uint16).astype("<u2").tobytes()).decode()


def provinces(prov, owner, kinds, terrain, prov_state, sidx, state_info, used, D, nation_name=None, marine=None):
    """The armies' (and later the navies') map: every owned land province and every sea province.

    Compact indices: land 1..L, then sea L+1..L+S. Written as base64 uint16 lists:
      state  - the state (1-based index into states) of each land province
      xy     - centre in map pixels, x and y interleaved (land and sea)
      pairs  - provinces that touch (at full resolution), a and b interleaved; land-sea pairs mark the coast
      straits- land provinces joined across a narrow sea (HOI4's adjacencies.csv)
      terrain- one letter code per land province (index into TERRAIN)
      vp     - victory points as (province, value) pairs
      rle    - half-resolution grid of province indices, for picking and painting on the map
    """
    H, W = prov.shape
    land_ids = [int(pid) for pid in np.unique(prov[owner >= 2]) if pid and kinds.get(int(pid)) == "land" and sidx.get(int(prov_state[pid]))]
    sea_ids = sorted(pid for pid, k in kinds.items() if k == "sea" and pid < prov_state.size)
    pidx = np.zeros(prov_state.size, np.int32)
    for i, pid in enumerate(land_ids + sea_ids):
        pidx[pid] = i + 1
    L, S = len(land_ids), len(sea_ids)
    g = pidx[prov]
    g[(owner < 2) & (g <= L)] = 0  # unowned land (and lakes) is not on the armies' map
    # centres (mean pixel); provinces never straddle the world's seam in HOI4's map
    n = L + S + 1
    yy, xx = np.mgrid[0:H, 0:W]
    cnt = np.bincount(g.ravel(), minlength=n)
    cx = np.bincount(g.ravel(), weights=xx.ravel(), minlength=n) / np.maximum(cnt, 1)
    cy = np.bincount(g.ravel(), weights=yy.ravel(), minlength=n) / np.maximum(cnt, 1)
    del yy, xx
    # touching pairs: right neighbour (wrapping round the world) and the one below
    pr = []
    for a, b in ((g, np.roll(g, -1, axis=1)), (g[:-1], g[1:])):
        m = (a != b) & (a > 0) & (b > 0)
        lo, hi = np.minimum(a[m], b[m]).astype(np.int64), np.maximum(a[m], b[m]).astype(np.int64)
        pr.append(np.unique(lo * 65536 + hi))
    keys = np.unique(np.concatenate(pr))
    # HOI4's own adjacency rules: crossings over narrow water, and borders nobody can cross (the Himalayas)
    straits, blocked = [], set()
    for line in read_text(D / "map/adjacencies.csv").splitlines()[1:]:
        q = line.split(";")
        if len(q) < 3 or not q[0].strip().lstrip("-").isdigit():
            continue
        a, b = int(q[0]), int(q[1])
        if a >= pidx.size or b >= pidx.size or not pidx[a] or not pidx[b]:
            continue
        a, b = sorted((int(pidx[a]), int(pidx[b])))
        if q[2] == "sea" and b <= L:
            straits += [a, b]
        elif q[2] == "impassable":
            blocked.add(a * 65536 + b)
    # (no border into an impassable state: its provinces stay on the map, owned, but nothing marches in or out)
    shut = {i + 1 for i, pid in enumerate(land_ids) if state_info.get(int(prov_state[pid]), {}).get("impassable")}
    print("impassable:", sum(1 for x in state_info.values() if x.get("impassable")), "states,", len(shut), "provinces closed")
    keys = np.array([k for k in keys.tolist() if k not in blocked and k // 65536 not in shut and k % 65536 not in shut], np.int64)
    pairs = np.empty(keys.size * 2, np.int64)
    pairs[0::2], pairs[1::2] = keys // 65536, keys % 65536
    state = [sidx[int(prov_state[pid])] for pid in land_ids]
    terr = "".join("abcdefghi"[TERRAIN.index(terrain.get(pid, "plains")) if terrain.get(pid, "plains") in TERRAIN else 0] for pid in land_ids)
    vp = []
    for sid in used:
        for pid, v in state_info[sid]["vp"]:
            if pid < pidx.size and 0 < pidx[pid] <= L:
                vp += [int(pidx[pid]), int(v)]
    xy = np.empty((L + S) * 2, np.int64)
    xy[0::2], xy[1::2] = np.round(cx[1:]), np.round(cy[1:])
    # named sea regions for the navies, from Natural Earth (tools/sea_regions.py) - optional
    sea_js = ""
    # HOI4's own sea regions (map/strategicregions: "100-Red Sea.txt"): exact on its stretched map
    strat = D / "map/strategicregions"
    if strat.exists():
        reg = np.zeros(S, np.int64); rnames = []
        for f in sorted(strat.glob("*.txt"), key=lambda f: int(f.stem.split("-")[0]) if f.stem.split("-")[0].isdigit() else 0):
            body = block(strip_comments(read_text(f)), "provinces") or ""
            seas = [int(pidx[int(x)]) - L - 1 for x in body.split() if x.isdigit() and int(x) < pidx.size and pidx[int(x)] > L]
            if not seas: continue
            rnames.append(f.stem.split("-", 1)[1].strip() if "-" in f.stem else f.stem)
            for i in seas: reg[i] = len(rnames)
        # a sea province no region claims: its neighbour's region
        for _ in range(3):
            for k in keys.tolist():
                a, b = int(k // 65536) - L - 1, int(k % 65536) - L - 1
                if a >= 0 and b >= 0:
                    if not reg[a] and reg[b]: reg[a] = reg[b]
                    elif not reg[b] and reg[a]: reg[b] = reg[a]
        sea_js = ",\n    seaRegion: \"%s\",\n    seaNames: %s" % (b64u16(reg), json.dumps(rnames, ensure_ascii=False))
        print(f"sea regions: {len(rnames)} (HOI4's strategic regions)")
        # and the land ones: air zones
        lreg = np.zeros(L, np.int64); lnames = []
        for f in sorted(strat.glob("*.txt"), key=lambda f: int(f.stem.split("-")[0]) if f.stem.split("-")[0].isdigit() else 0):
            body = block(strip_comments(read_text(f)), "provinces") or ""
            land = [int(pidx[int(x)]) - 1 for x in body.split() if x.isdigit() and int(x) < pidx.size and 0 < pidx[int(x)] <= L]
            if not land: continue
            lnames.append(f.stem.split("-", 1)[1].strip() if "-" in f.stem else f.stem)
            for i in land: lreg[i] = len(lnames)
        for _ in range(4):
            for k in keys.tolist():
                a, b = int(k // 65536) - 1, int(k % 65536) - 1
                if a < L and b < L:
                    if not lreg[a] and lreg[b]: lreg[a] = lreg[b]
                    elif not lreg[b] and lreg[a]: lreg[b] = lreg[a]
        lreg[lreg == 0] = 1
        # each region's weather by month (HOI4's periods): [tmin, tmax, clear, rain, heavy rain, snow, blizzard, mud, sandstorm]
        def climate(f):
            t = strip_comments(read_text(f)); out = []
            for m in re.finditer(r"period\s*=\s*\{", t):
                body = block(t[m.start():], "period") or ""
                tm = re.search(r"temperature\s*=\s*\{\s*(-?[\d.]+)\s+(-?[\d.]+)", body)
                g = lambda k: num(body, k, float, 0.0)
                out.append([round(float(tm.group(1))) if tm else 10, round(float(tm.group(2))) if tm else 20] + [round(g(k) * 100) for k in ("no_phenomenon", "rain_light", "rain_heavy", "snow", "blizzard", "mud", "sandstorm")])
            return out[:12] if len(out) >= 12 else None
        lclim, sclim = [], []
        for f in sorted(strat.glob("*.txt"), key=lambda f: int(f.stem.split("-")[0]) if f.stem.split("-")[0].isdigit() else 0):
            body = block(strip_comments(read_text(f)), "provinces") or ""
            ids = [int(x) for x in body.split() if x.isdigit() and int(x) < pidx.size]
            if any(0 < pidx[x] <= L for x in ids): lclim.append(climate(f))
            if any(pidx[x] > L for x in ids): sclim.append(climate(f))
        sea_js += ",\n    landClimate: %s,\n    seaClimate: %s" % (json.dumps(lclim, separators=(",", ":")), json.dumps(sclim, separators=(",", ":")))
        sea_js += ",\n    landRegion: \"%s\",\n    landNames: %s" % (b64u16(lreg), json.dumps(lnames, ensure_ascii=False))
        print(f"air zones over land: {len(lnames)}")
        marine = None
    if marine:
        import sea_regions
        def lonlat(x, y):
            lat = (2.5 * np.arctan(np.exp((PROJ["y0"] - y) / PROJ["k"] / 1.25)) - 0.625 * np.pi) * 180 / np.pi
            return ((PROJ["lon0"] + x * PROJ["sx"] / W + 180) % 360 - 180, lat)
        ll = [lonlat(cx[L + 1 + i], cy[L + 1 + i]) for i in range(S)]
        sp = [(int(k // 65536) - L - 1, int(k % 65536) - L - 1) for k in keys.tolist() if k // 65536 > L]
        coast = {}
        for k in keys.tolist():
            a, b = k // 65536, k % 65536
            if a <= L < b: coast.setdefault(int(b) - L - 1, (nation_name or {}).get(state_info[int(prov_state[land_ids[a - 1]])]["owner"], ""))
        reg, rnames = sea_regions.regions(ll, sp, coast, marine)
        sea_js = ",\n    seaRegion: \"%s\",\n    seaNames: %s" % (b64u16(reg), json.dumps(rnames, ensure_ascii=False))
        print(f"sea regions: {len(rnames)}")
    # railways (map/railways.txt: level, count, provinces along the line) and supply hubs (map/supply_nodes.txt)
    rail = np.zeros(L + 1, np.int64)
    if (D / "map/railways.txt").exists():
        for line in read_text(D / "map/railways.txt").splitlines():
            q = [int(x) for x in line.split() if x.isdigit()]
            if len(q) < 3: continue
            for pid in q[2:]:
                if pid < pidx.size and 0 < pidx[pid] <= L: rail[pidx[pid]] = max(rail[pidx[pid]], q[0])
    hubs = []
    if (D / "map/supply_nodes.txt").exists():
        for line in read_text(D / "map/supply_nodes.txt").splitlines():
            q = [int(x) for x in line.split() if x.isdigit()]
            if len(q) >= 2 and q[1] < pidx.size and 0 < pidx[q[1]] <= L: hubs.append(int(pidx[q[1]]))
    # rivers (map/rivers.bmp: river pixels are colour indices under 254, wider rivers higher): a border a river runs along
    riv = []
    if (D / "map/rivers.bmp").exists():
        rv = np.asarray(Image.open(D / "map/rivers.bmp"))
        river = (rv < 254) & (rv >= 3)
        big = (rv >= 6) & (rv < 254)
        from scipy.ndimage import binary_dilation
        near, nearBig = binary_dilation(river, iterations=2), binary_dilation(big, iterations=2)
        seen = {}
        for a, b, m1 in ((g, np.roll(g, -1, axis=1), near & np.roll(near, -1, axis=1)), (g[:-1], g[1:], near[:-1] & near[1:])):
            mm = (a != b) & (a > 0) & (b > 0) & (a <= L) & (b <= L) & m1
            lo, hi = np.minimum(a[mm], b[mm]).astype(np.int64), np.maximum(a[mm], b[mm]).astype(np.int64)
            k, c = np.unique(lo * 65536 + hi, return_counts=True)
            for kk, cc in zip(k.tolist(), c.tolist()): seen[kk] = seen.get(kk, 0) + cc
        bigs = set()
        for a, b, m1 in ((g, np.roll(g, -1, axis=1), nearBig & np.roll(nearBig, -1, axis=1)), (g[:-1], g[1:], nearBig[:-1] & nearBig[1:])):
            mm = (a != b) & (a > 0) & (b > 0) & (a <= L) & (b <= L) & m1
            bigs.update((np.minimum(a[mm], b[mm]).astype(np.int64) * 65536 + np.maximum(a[mm], b[mm]).astype(np.int64)).tolist())
        for kk, cc in seen.items():
            if cc >= 3: riv += [kk // 65536, kk % 65536, 2 if kk in bigs else 1]
    print(f"railways: {int((rail > 0).sum())} provinces, {len(hubs)} supply hubs, {len(riv) // 3} river crossings")
    print(f"provinces: {L} land, {S} sea, {keys.size} touching pairs, {len(straits) // 2} straits, {len(vp) // 2} with victory points")
    return ("{ land: %d, sea: %d, terrainCodes: %s, scale: 2,\n    state: \"%s\",\n    xy: \"%s\",\n    pairs: \"%s\",\n    straits: \"%s\",\n    terrain: \"%s\",\n    vp: \"%s\",\n    rle: \"%s\"%s,\n    rail: \"%s\",\n    hubs: \"%s\",\n    rivers: \"%s\" }"
            % (L, S, json.dumps(TERRAIN), b64u16(state), b64u16(xy), b64u16(pairs), b64u16(straits), terr, b64u16(vp), rle16(g[1::2, 1::2]), sea_js,
               b64u16(rail[1:]), b64u16(hubs), b64u16(riv)))


def find_hoi4():
    """Your HOI4 folder: Steam's install path from the registry, then every Steam library it lists."""
    roots = []
    try:
        import winreg
        for hive, key in ((winreg.HKEY_CURRENT_USER, r"Software\Valve\Steam"), (winreg.HKEY_LOCAL_MACHINE, r"SOFTWARE\WOW6432Node\Valve\Steam")):
            try:
                with winreg.OpenKey(hive, key) as k:
                    for name in ("SteamPath", "InstallPath"):
                        try:
                            roots.append(Path(winreg.QueryValueEx(k, name)[0]))
                        except OSError:
                            pass
            except OSError:
                pass
    except ImportError:  # not Windows
        roots += [Path.home() / ".steam/steam", Path.home() / ".local/share/Steam", Path.home() / "Library/Application Support/Steam"]
    roots += [Path(r"C:\Program Files (x86)\Steam"), Path(r"C:\Program Files\Steam")]
    libs = []
    for r in roots:
        libs.append(r)
        vdf = r / "steamapps/libraryfolders.vdf"
        if vdf.exists():
            libs += [Path(m.replace("\\\\", "\\")) for m in re.findall(r'"path"\s+"([^"]+)"', vdf.read_text(errors="replace"))]
    for lib in libs:
        d = lib / "steamapps/common/Hearts of Iron IV"
        if (d / "map/provinces.bmp").exists():
            return d
    return None


MARINE = None  # Natural Earth's named seas (ne_10m_geography_marine_polys.geojson): --seas <file>

if __name__ == "__main__":
    if "--seas" in sys.argv:
        i = sys.argv.index("--seas"); MARINE = sys.argv[i + 1]; del sys.argv[i:i + 2]
    where = Path(sys.argv[1]) if len(sys.argv) > 1 else find_hoi4()
    if not where or not (where / "map/provinces.bmp").exists():
        sys.exit("Couldn't find Hearts of Iron IV. Run it again with your HOI4 folder, e.g.\n"
                 '  python tools/import_hoi4.py "D:/SteamLibrary/steamapps/common/Hearts of Iron IV"')
    print("Importing the map from", where)
    main(where)
