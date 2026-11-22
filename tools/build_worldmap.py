"""Build src/worldmap.js from Natural Earth data (public domain).

Usage: python tools/build_worldmap.py countries-10m.json admin1.geojson lakes.geojson
Sources:
  https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-10m.json
  https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
  https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_lakes.geojson

Modern countries are merged into their 1936 owners, then rasterized to a pixel owner grid.
Province lines: real states (admin-1) split into generated provinces (seeded, warped Voronoi
cells), stored as a deflated line mask (1 = province edge, 2 = state edge).
"""
import base64, hashlib, json, sys, zlib
import numpy as np
from scipy.spatial import cKDTree
from pathlib import Path
from PIL import Image, ImageDraw

PX_PER_DEG = 6
LAT_TOP, LAT_BOTTOM = 80, -72
W, H = 360 * PX_PER_DEG, (LAT_TOP - LAT_BOTTOM) * PX_PER_DEG

# 1936 owners -> list of Natural Earth names
OWNERS = {
    "United Kingdom": ["United Kingdom", "Isle of Man", "Guernsey", "Jersey", "Sudan", "S. Sudan", "Kenya", "Uganda",
        "Tanzania", "Zambia", "Zimbabwe", "Malawi", "Botswana", "Nigeria", "Ghana", "Sierra Leone", "Gambia",
        "Somaliland", "Malaysia", "Singapore", "Brunei", "Hong Kong", "Cyprus", "N. Cyprus", "Palestine", "Israel",
        "Jordan", "Yemen", "United Arab Emirates", "Qatar", "Bahrain", "Kuwait", "Guyana", "Belize", "Jamaica",
        "Bahamas", "Trinidad and Tobago", "Falkland Is.", "Malta", "Bermuda", "Fiji", "Solomon Is.", "Sri Lanka",
        "Maldives", "Mauritius", "Seychelles", "Lesotho", "eSwatini", "Cayman Is.", "Oman", "Barbados",
        "S. Geo. and the Is.", "Saint Helena", "Br. Indian Ocean Ter.", "Anguilla", "British Virgin Is.",
        "Montserrat", "Turks and Caicos Is.", "Saint Lucia", "Grenada", "Dominica", "St. Vin. and Gren.",
        "St. Kitts and Nevis", "Antigua and Barb.", "Pitcairn Is."],
    "British Raj": ["India", "Pakistan", "Bangladesh", "Myanmar", "Siachen Glacier"],
    "France": ["France", "Monaco", "Algeria", "Tunisia", "Morocco", "Mauritania", "Senegal", "Mali", "Guinea",
        "Côte d'Ivoire", "Burkina Faso", "Niger", "Chad", "Benin", "Togo", "Cameroon", "Central African Rep.",
        "Gabon", "Congo", "Madagascar", "Comoros", "Djibouti", "Vietnam", "Laos", "Cambodia", "Syria", "Lebanon",
        "New Caledonia", "Fr. Polynesia", "Wallis and Futuna Is.", "St. Pierre and Miquelon", "Fr. S. Antarctic Lands",
        "St-Martin", "St-Barthélemy", "Vanuatu"],
    "Spain": ["Spain", "Andorra", "W. Sahara", "Eq. Guinea"],
    "Portugal": ["Portugal", "Angola", "Mozambique", "Guinea-Bissau", "Cabo Verde", "Timor-Leste", "Macao",
        "São Tomé and Principe"],
    "Italy": ["Italy", "San Marino", "Vatican", "Libya", "Eritrea", "Ethiopia", "Somalia"],
    "Netherlands": ["Netherlands", "Indonesia", "Suriname", "Aruba", "Curaçao", "Sint Maarten"],
    "Belgium": ["Belgium", "Dem. Rep. Congo", "Rwanda", "Burundi"],
    "South Africa": ["South Africa", "Namibia"],
    "Soviet Union": ["Russia", "Ukraine", "Belarus", "Georgia", "Armenia", "Azerbaijan", "Kazakhstan", "Uzbekistan",
        "Turkmenistan", "Kyrgyzstan", "Tajikistan"],
    "Romania": ["Romania", "Moldova"],
    "Yugoslavia": ["Serbia", "Croatia", "Slovenia", "Bosnia and Herz.", "Montenegro", "Macedonia", "Kosovo"],
    "Czechoslovakia": ["Czechia", "Slovakia"],
    "Japan": ["Japan", "North Korea", "South Korea", "Taiwan", "N. Mariana Is.", "Palau", "Marshall Is.", "Micronesia"],
    "United States": ["United States of America", "Puerto Rico", "Guam", "American Samoa", "U.S. Virgin Is."],
    "Denmark": ["Denmark", "Greenland", "Faeroe Is."],
    "Australia": ["Australia", "Papua New Guinea", "Norfolk Island", "Ashmore and Cartier Is.", "Indian Ocean Ter.",
        "Heard I. and McDonald Is.", "Nauru"],
    "New Zealand": ["New Zealand", "Cook Is.", "Niue", "Samoa"],
    "Finland": ["Finland", "Åland"],
    "Germany": ["Germany"],
    "Poland": ["Poland"],
    "Switzerland": ["Switzerland", "Liechtenstein"],
}

COLORS = {  # HOI4-style palette
    "Germany": "#5d6157", "United Kingdom": "#b23a42", "British Raj": "#d39c4c", "France": "#3f5fae",
    "Spain": "#d9b65a", "Portugal": "#2e7a52", "Italy": "#4e8c3c", "Soviet Union": "#8c2424",
    "Poland": "#c27c94", "Sweden": "#3b6ea6", "Norway": "#a45a48", "Finland": "#dadada", "Denmark": "#b04c4c",
    "Iceland": "#86a6c8", "Czechoslovakia": "#5c8fc2", "Austria": "#e3e3e3", "Hungary": "#b27c56",
    "Romania": "#c9b234", "Yugoslavia": "#5470a0", "Bulgaria": "#5d8a48", "Greece": "#7aa9d8",
    "Turkey": "#b59f72", "Egypt": "#d8c98a", "Saudi Arabia": "#6f8f3a", "Iraq": "#a7865a", "Iran": "#4e9c6b",
    "Afghanistan": "#7da35c", "China": "#c4ad66", "Manchukuo": "#8b5aa0", "Japan": "#e8e0b4",
    "Mongolia": "#7a6a9a", "Thailand": "#3d6db0", "Netherlands": "#e0883a", "Philippines": "#6aa6d6",
    "Australia": "#2f6e3a", "New Zealand": "#3a8a6a", "United States": "#5f7bb8", "Canada": "#c4544a",
    "Mexico": "#5b8f56", "Cuba": "#5e9ad0", "Colombia": "#e0c84a", "Venezuela": "#b8604a", "Brazil": "#4caa54",
    "Peru": "#a36d58", "Bolivia": "#c8a85a", "Argentina": "#8ec6e8", "Chile": "#c86a7a", "Belgium": "#c8b04a",
    "South Africa": "#3f7a4a", "Liberia": "#c06a8a", "Ireland": "#4f9a5a", "Switzerland": "#c04848",
    "Estonia": "#4a8ac0", "Latvia": "#8a3a4a", "Lithuania": "#c8c060", "Albania": "#9a4a5a",
    "Ecuador": "#d0b050", "Paraguay": "#7aa0c8", "Uruguay": "#5a9ad8", "Nepal": "#b0705a",
}

def color_for(name):
    if name in COLORS:
        return COLORS[name]
    h = hashlib.md5(name.encode()).digest()
    r, g, b = (60 + h[0] % 120, 70 + h[1] % 110, 50 + h[2] % 110)
    return "#%02x%02x%02x" % (r, g, b)

def decode(topo):
    sc, tr = topo["transform"]["scale"], topo["transform"]["translate"]
    arcs = []
    for arc in topo["arcs"]:
        x = y = 0
        pts = []
        for dx, dy in arc:
            x += dx; y += dy
            pts.append((x * sc[0] + tr[0], y * sc[1] + tr[1]))
        arcs.append(pts)
    def ring(idx):
        out = []
        for i in idx:
            pts = arcs[i] if i >= 0 else arcs[~i][::-1]
            out.extend(pts if not out else pts[1:])
        return out
    for g in topo["objects"]["countries"]["geometries"]:
        if g["type"] == "Polygon":
            polys = [g["arcs"]]
        elif g["type"] == "MultiPolygon":
            polys = g["arcs"]
        else:
            continue
        # each polygon = outer ring + its holes (lakes, enclaves such as Lesotho or San Marino)
        yield g["properties"]["name"], [[ring(r) for r in p] for p in polys]

def fix_1936(v, lon, lat, index):
    """Approximate 1936 borders where they differ from modern outlines. Returns a new id or None."""
    g = lambda n: index.get(n)
    soviet, finland = g("Soviet Union"), g("Finland")
    # Finland held the Karelian Isthmus (Viipuri) and Petsamo: parts of modern states, so boxes
    if v == soviet:
        if 60.4 < lat < 62.2 and 27.8 < lon < 30.8: return finland
        if 68.8 < lat < 70.0 and 28.4 < lon < 31.5: return finland
    return None

def geo_polys(geom):
    if geom is None: return []
    if geom["type"] == "Polygon": return [geom["coordinates"]]
    if geom["type"] == "MultiPolygon": return geom["coordinates"]
    return []

def spacing(lon, lat):
    """Target province size in pixels: dense in Europe, coarse in deserts, tundra and ice."""
    if abs(lat) > 62: return 26
    if -12 < lon < 45 and 34 < lat < 62: return 9                                          # Europe
    if (-15 < lon < 32 and 14 < lat < 32) or (35 < lon < 60 and 15 < lat < 32): return 22   # Sahara, Arabia
    if 118 < lon < 145 and -32 < lat < -18: return 22                                       # Australian interior
    if 90 < lon < 115 and 38 < lat < 48: return 20                                          # Gobi
    if (lon < -100 and lat > 52) or (60 < lon < 180 and lat > 52): return 18                # Canada, Siberia
    return 13

def provinces(owner, state, seed=1936):
    """Province id per pixel: each admin-1 state split into warped Voronoi cells."""
    rng = np.random.default_rng(seed)
    land = owner >= 2
    ys, xs = np.nonzero(land)
    # seeds: one per jittered cell whose size follows spacing(); kept only on land
    seeds = []
    y = 0.0
    while y < H:
        la = LAT_TOP - y / PX_PER_DEG
        row = spacing(0, la)
        x = 0.0
        while x < W:
            sp = spacing(-180 + x / PX_PER_DEG, la)
            sx, sy = x + rng.uniform(0, sp), y + rng.uniform(0, sp)
            if rng.uniform() < min(1.0, row / sp) or sp <= row:
                ix, iy = int(sx) % W, min(H - 1, int(sy))
                if land[iy, ix]: seeds.append((sx % W, min(H - 1, sy)))
            x += sp
        y += 9
    seeds = np.array(seeds)
    # thin so vertical density follows the spacing as well (rows step by 9px)
    sp_at = np.array([spacing(-180 + a / PX_PER_DEG, LAT_TOP - b / PX_PER_DEG) for a, b in seeds])
    seeds = seeds[rng.uniform(size=len(seeds)) < 9 / sp_at]
    # domain warp: smooth noise so cell edges wander like hand-drawn provinces
    def noise(scale, amp, salt):
        gw, gh = W // scale + 3, H // scale + 3
        g = np.random.default_rng(seed + salt).uniform(-1, 1, (gh, gw))
        fx, fy = xs / scale, ys / scale
        x0, y0 = fx.astype(int), fy.astype(int)
        tx, ty = fx - x0, fy - y0
        tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
        a = g[y0, x0] * (1 - tx) + g[y0, x0 + 1] * tx
        b = g[y0 + 1, x0] * (1 - tx) + g[y0 + 1, x0 + 1] * tx
        return (a * (1 - ty) + b * ty) * amp
    wx = xs + noise(7, 2.6, 1) + noise(3, 0.9, 2)
    wy = ys + noise(7, 2.6, 3) + noise(3, 0.9, 4)
    st = state[ys, xs]
    seed_st = state[np.clip(seeds[:, 1].astype(int), 0, H - 1), seeds[:, 0].astype(int) % W]
    prov = np.zeros(len(xs), np.int64)
    next_id = 1
    order = np.argsort(st, kind="stable")
    bounds = np.flatnonzero(np.diff(st[order])) + 1
    seed_order = np.argsort(seed_st, kind="stable")
    seed_sorted = seed_st[seed_order]
    all_tree = cKDTree(seeds)
    for grp in np.split(order, bounds):
        sid = st[grp[0]]
        if sid == 0:  # land without state data: nearest of all seeds
            _, k = all_tree.query(np.c_[wx[grp], wy[grp]])
            prov[grp] = k + 10_000_000
            continue
        lo, hi = np.searchsorted(seed_sorted, sid), np.searchsorted(seed_sorted, sid, "right")
        if hi - lo <= 1:
            prov[grp] = next_id; next_id += 1
            continue
        _, k = cKDTree(seeds[seed_order[lo:hi]]).query(np.c_[wx[grp], wy[grp]])
        prov[grp] = next_id + k; next_id += hi - lo
    grid = np.zeros((H, W), np.int64)
    grid[ys, xs] = prov
    return grid

def line_mask(owner, prov, state):
    """1 = province edge, 2 = state edge; only inside one owner (country borders are drawn by the client)."""
    m = np.zeros((H, W), np.uint8)
    for dy, dx in ((0, 1), (1, 0)):
        o2 = np.roll(owner, (-dy, -dx), (0, 1)); p2 = np.roll(prov, (-dy, -dx), (0, 1)); s2 = np.roll(state, (-dy, -dx), (0, 1))
        if dy: o2[-1] = 0
        same = (owner >= 2) & (o2 == owner)
        m[same & (p2 != prov) & (m == 0)] = 1
        m[same & (s2 != state)] = 2
    return m

# whole modern states that had a different owner in 1936: (country, state) -> 1936 owner
STATE_1936 = {
    ("Poland", "West Pomeranian"): "Germany", ("Poland", "Lubusz"): "Germany",
    ("Poland", "Lower Silesian"): "Germany", ("Poland", "Opole"): "Germany",
    ("Poland", "Warmian-Masurian"): "Germany", ("Russia", "Kaliningrad"): "Germany",
    ("Belarus", "Grodno"): "Poland", ("Belarus", "Brest"): "Poland",
    ("Ukraine", "Volyn"): "Poland", ("Ukraine", "Rivne"): "Poland", ("Ukraine", "L'viv"): "Poland",
    ("Ukraine", "Ternopil'"): "Poland", ("Ukraine", "Ivano-Frankivs'k"): "Poland",
    ("Lithuania", "Vilniaus"): "Poland",
    ("Ukraine", "Chernivtsi"): "Romania", ("Ukraine", "Transcarpathia"): "Czechoslovakia",
    ("China", "Heilongjiang"): "Manchukuo", ("China", "Jilin"): "Manchukuo", ("China", "Liaoning"): "Manchukuo",
}

def main(src, admin_src, lakes_src):
    topo = json.loads(Path(src).read_text(encoding="utf-8"))
    owner_of = {n: o for o, names in OWNERS.items() for n in names}
    nations = []  # index 0 = ocean, 1 = ice
    index = {}
    def nid(name):
        if name not in index:
            index[name] = len(nations) + 2
            nations.append([name, color_for(name)])
        return index[name]

    img = Image.new("L", (W, H), 0)
    draw = ImageDraw.Draw(img)
    def px(lon, lat):
        return ((lon + 180) * PX_PER_DEG, (LAT_TOP - lat) * PX_PER_DEG)

    manchu = nid("Manchukuo")
    def unwrap(r):
        # unwrap rings that cross the date line so they can be drawn as one shape (plus +-360 copies)
        un, prev = [], r[0][0]
        for lon, lat in r:
            while lon - prev > 180: lon -= 360
            while lon - prev < -180: lon += 360
            un.append((lon, lat)); prev = lon
        return un

    for name, polys in decode(topo):
        value = 1 if name == "Antarctica" else nid(owner_of.get(name, name))
        for poly in polys:
            outer, holes = poly[0], [h for h in poly[1:] if len(h) >= 3]
            if len(outer) < 3:
                continue
            if not holes:
                for shift in (-360, 0, 360):
                    draw.polygon([px(lon + shift, lat) for lon, lat in unwrap(outer)], fill=value)
                continue
            # paint through a mask (outer minus holes) so a hole never overwrites an enclave
            # drawn earlier, and the result doesn't depend on feature order
            mask = Image.new("1", (W, H), 0)
            md = ImageDraw.Draw(mask)
            for shift in (-360, 0, 360):
                md.polygon([px(lon + shift, lat) for lon, lat in unwrap(outer)], fill=1)
                for h in holes:
                    md.polygon([px(lon + shift, lat) for lon, lat in unwrap(h)], fill=0)
            img.paste(value, mask=mask)
    # Modern names that need to be split before applying 1936 border fixes
    pix = img.load()
    china = index["China"]
    for y in range(H):
        lat = LAT_TOP - (y + 0.5) / PX_PER_DEG
        for x in range(W):
            lon = -180 + (x + 0.5) / PX_PER_DEG
            v = pix[x, y]
            if v == china and lon > 117.5 and lat > 41.5 and not (lat < 43 and lon > 121):
                pix[x, y] = manchu
            else:
                fixed = fix_1936(v, lon, lat, index)
                if fixed is not None:
                    pix[x, y] = fixed
    assert len(nations) + 2 < 256

    # larger lakes become water
    lakes = json.loads(Path(lakes_src).read_text(encoding="utf-8"))
    for f in lakes["features"]:
        if (f["properties"].get("scalerank") or 0) > 3: continue
        for poly in geo_polys(f["geometry"]):
            if len(poly[0]) >= 3: draw.polygon([px(lon, lat) for lon, lat in poly[0]], fill=0)

    # states (admin-1) rasterized to ids, then split into provinces
    admin = json.loads(Path(admin_src).read_text(encoding="utf-8"))
    simg = Image.new("I", (W, H), 0)
    sd = ImageDraw.Draw(simg)
    for i, f in enumerate(admin["features"], start=1):
        for poly in geo_polys(f["geometry"]):
            if len(poly[0]) < 3: continue
            for shift in (-360, 0, 360):
                sd.polygon([px(lon + shift, lat) for lon, lat in unwrap(poly[0])], fill=i)
    owner_np = np.array(img, dtype=np.int64)
    state_np = np.array(simg, dtype=np.int64)
    for i, f in enumerate(admin["features"], start=1):
        key = (f["properties"].get("admin"), f["properties"].get("name"))
        if key in STATE_1936:
            owner_np[(state_np == i) & (owner_np >= 2)] = index[STATE_1936[key]]
    del admin
    state_np[owner_np < 2] = 0
    prov = provinces(owner_np, state_np)
    mask = line_mask(owner_np, prov, state_np)
    lines = base64.b64encode(zlib.compress(mask.tobytes(), 9)).decode()

    # run-length encode as (value, count<=255) byte pairs
    data = owner_np.astype(np.uint8).tobytes()
    out = bytearray()
    i = 0
    while i < len(data):
        v, n = data[i], 1
        while i + n < len(data) and data[i + n] == v and n < 255:
            n += 1
        out += bytes([v, n]); i += n
    js = (
        "// Generated by tools/build_worldmap.py from Natural Earth data. Do not edit by hand.\n"
        f"window.WORLDMAP = {{\n  width: {W}, height: {H}, pxPerDeg: {PX_PER_DEG}, latTop: {LAT_TOP},\n"
        f"  // grid values: 0 ocean, 1 ice, n >= 2 -> nations[n - 2]\n"
        f"  nations: {json.dumps(nations)},\n"
        f"  rle: \"{base64.b64encode(out).decode()}\",\n"
        f"  // zlib-deflated W*H bytes: 1 province edge, 2 state edge\n"
        f"  lines: \"{lines}\",\n}};\n"
    )
    Path("src/worldmap.js").write_text(js, encoding="utf-8")
    print(f"{W}x{H}, {len(nations)} nations, {len(np.unique(prov)) - 1} provinces, {len(js)//1024} KB")

if __name__ == "__main__":
    main(*sys.argv[1:4])
