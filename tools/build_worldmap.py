"""Build src/worldmap.js from Natural Earth data (public domain).

Usage: python tools/build_worldmap.py countries-10m.json admin1.geojson lakes.geojson [places.geojson NE1_50M_SR_W.tif SR_50M.tif marine.geojson]
Sources (all public domain):
  https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-10m.json
  https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
  https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_lakes.geojson
  https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_populated_places_simple.geojson
  https://naciscdn.org/naturalearth/50m/raster/NE1_50M_SR_W.zip (land cover, for terrain)
  https://naciscdn.org/naturalearth/50m/raster/SR_50M.zip (shaded relief, for hills and mountains)
  https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_geography_marine_polys.geojson (named seas)
With the last three, the armies' province map is written too (src/worldstates.js: provinces), our own
equivalent of the one tools/import_hoi4.py reads from a HOI4 install.

Modern countries are merged into their 1936 owners, then rasterized to a pixel owner grid.
Province lines: real states (admin-1) split into generated provinces (seeded, warped Voronoi
cells), stored as a deflated line mask (1 = province edge, 2 = state edge).
"""
import base64, hashlib, json, sys, zlib
import numpy as np
from scipy.spatial import cKDTree
from pathlib import Path
from PIL import Image, ImageDraw

PX_PER_DEG = 16  # about HOI4's map scale (5632 px around the world)
LAT_TOP, LAT_BOTTOM = 80, -60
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

def geo_polys(geom):
    if geom is None: return []
    if geom["type"] == "Polygon": return [geom["coordinates"]]
    if geom["type"] == "MultiPolygon": return geom["coordinates"]
    return []

def spacing(lon, lat):
    """Target province size in pixels: dense in Europe, coarse in deserts, tundra and ice."""
    if abs(lat) > 62: return 44
    if -12 < lon < 45 and 34 < lat < 62: return 12.5                                       # Europe
    if (-15 < lon < 32 and 14 < lat < 32) or (35 < lon < 60 and 15 < lat < 32): return 40   # Sahara, Arabia
    if 118 < lon < 145 and -32 < lat < -18: return 40                                       # Australian interior
    if 90 < lon < 115 and 38 < lat < 48: return 36                                          # Gobi
    if (lon < -100 and lat > 52) or (60 < lon < 180 and lat > 52): return 30                # Canada, Siberia
    return 18.5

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
    wx = xs + noise(18, 6.5, 1) + noise(7, 2.2, 2) + noise(3, 0.8, 5)
    wy = ys + noise(18, 6.5, 3) + noise(7, 2.2, 4) + noise(3, 0.8, 6)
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

TERRAIN = ["plains", "forest", "hills", "mountain", "desert", "jungle", "urban", "marsh", "ocean"]
# famous wetlands the land-cover image can't tell apart: (lon0, lat0, lon1, lat1)
MARSHES = [(23.5, 51.0, 30.5, 53.0), (29.0, 6.0, 32.5, 9.5), (-58.5, -20.5, -55.5, -16.0), (22.0, -20.0, 24.0, -18.5),
           (-81.5, 25.0, -80.3, 26.6), (46.0, 30.5, 48.0, 32.0), (75.0, 56.0, 82.0, 58.5), (88.0, 21.5, 90.0, 22.5)]


def b64u16(values):
    return base64.b64encode(np.asarray(values, np.uint16).astype("<u2").tobytes()).decode()


def sea_cells(water, spacing_px=56, seed=1937):
    """Sea provinces: plain Voronoi cells over the open water (jittered grid seeds, wider far from land)."""
    from scipy.ndimage import distance_transform_edt
    rng = np.random.default_rng(seed)
    far = distance_transform_edt(water)
    seeds = []
    for y in range(0, H, spacing_px // 2):
        for x in range(0, W, spacing_px // 2):
            sx, sy = x + rng.uniform(0, spacing_px // 2), min(H - 1, y + rng.uniform(0, spacing_px // 2))
            ix, iy = int(sx) % W, int(sy)
            if not water[iy, ix]: continue
            # dense along the coasts (where navies fight and land), sparse in mid-ocean
            keep = 1.0 if far[iy, ix] < 60 else 0.35 if far[iy, ix] < 200 else 0.15
            if rng.uniform() < keep * 0.5: seeds.append((sx, sy))
    seeds = np.array(seeds)
    ys, xs = np.nonzero(water)
    # wrap round the world: copies of the seeds either side
    big = np.r_[seeds, seeds + [W, 0], seeds - [W, 0]]
    _, k = cKDTree(big).query(np.c_[xs, ys])
    g = np.zeros((H, W), np.int64)
    g[ys, xs] = (k % len(seeds)) + 1
    return g


def lines_mask(path, keep, width_of):
    """Rasterise GeoJSON lines (railways, rivers) onto the map grid: value = the width class of the line."""
    m = Image.new("L", (W, H), 0); d = ImageDraw.Draw(m)
    for f in json.loads(Path(path).read_text(encoding="utf-8"))["features"]:
        p = f["properties"]
        if not keep(p): continue
        g = f["geometry"]; parts = [g["coordinates"]] if g["type"] == "LineString" else g["coordinates"] if g["type"] == "MultiLineString" else []
        w = width_of(p)
        for line in parts:
            pts = [((lon + 180) * PX_PER_DEG, (LAT_TOP - lat) * PX_PER_DEG) for lon, lat in line]
            if len(pts) >= 2: d.line(pts, fill=w, width=1)
    return np.array(m)


def province_data(prov, owner, state_grid, places_src, lc_src, sr_src, marine_src=None, states_out=None):
    """The armies' (and later the navies') map in the same format as tools/import_hoi4.py writes:
    land provinces 1..L (each inside one state), then sea provinces; which touch; straits; terrain;
    victory points and names from real cities."""
    from scipy.ndimage import label
    Image.MAX_IMAGE_PIXELS = None
    land = state_grid > 0
    # land: compact ids, keeping only pixels inside a state
    key = np.where(land, prov, 0)
    uniq, inv = np.unique(key, return_inverse=True)
    lg = inv.reshape(H, W).astype(np.int64)          # 0 = not land, 1..L
    if uniq[0] != 0: lg += 1
    L = int(lg.max())
    # water: the oceans and seas (big connected water); small enclosed lakes stay off the map
    water = (owner == 0)
    lab, n = label(water)
    sizes = np.bincount(lab.ravel())
    sizes[0] = 0
    ocean = sizes[lab] > 4000
    sg = sea_cells(ocean)
    S = int(sg.max())
    g = np.where(lg > 0, lg, np.where(sg > 0, sg + L, 0))
    n_all = L + S + 1
    yy, xx = np.mgrid[0:H, 0:W]
    cnt = np.bincount(g.ravel(), minlength=n_all)
    # centres: circular mean in x (provinces may straddle the seam)
    ang = xx.ravel() * (2 * np.pi / W)
    cxs = np.bincount(g.ravel(), weights=np.cos(ang), minlength=n_all)
    cxn = np.bincount(g.ravel(), weights=np.sin(ang), minlength=n_all)
    cx = (np.arctan2(cxn, cxs) % (2 * np.pi)) * W / (2 * np.pi)
    cy = np.bincount(g.ravel(), weights=yy.ravel(), minlength=n_all) / np.maximum(cnt, 1)
    del yy, xx, ang
    # state of each land province (its pixels' majority; provinces are cut inside states, so it is exact)
    st = np.zeros(L + 1, np.int64)
    m = lg > 0
    pairs_ls = np.unique(lg[m].astype(np.int64) * 65536 + state_grid[m])
    for k in pairs_ls: st[k // 65536] = k % 65536
    # touching pairs
    pr = []
    for a, b in ((g, np.roll(g, -1, axis=1)), (g[:-1], g[1:])):
        mm = (a != b) & (a > 0) & (b > 0)
        lo, hi = np.minimum(a[mm], b[mm]).astype(np.int64), np.maximum(a[mm], b[mm]).astype(np.int64)
        pr.append(np.unique(lo * 65536 + hi))
    keys = np.unique(np.concatenate(pr))
    # straits: land, at most 4 px (~25 km) of water, other land - along rows and columns
    touch = set(keys.tolist())
    straits = set()
    for arr in (lg, lg.T):
        for row in arr:
            nz = np.flatnonzero(row)
            if nz.size < 2: continue
            gap = np.diff(nz)
            for i in np.flatnonzero((gap > 1) & (gap <= 5)):
                a, b = int(row[nz[i]]), int(row[nz[i + 1]])
                if a != b:
                    k = min(a, b) * 65536 + max(a, b)
                    if k not in touch: straits.add(k)
    pairs = np.empty(keys.size * 2, np.int64)
    pairs[0::2], pairs[1::2] = keys // 65536, keys % 65536
    strait_list = [v for k in sorted(straits) for v in (k // 65536, k % 65536)]
    # ---- terrain, from the land-cover colours and the relief ----
    lc = Image.open(lc_src).convert("RGB"); sr = Image.open(sr_src).convert("L")
    RW, RH = lc.size
    # sample both rasters on our grid (equirectangular, 30 px/deg -> 16 px/deg)
    box = (0, (90 - LAT_TOP) * RH / 180, RW, (90 - LAT_BOTTOM) * RH / 180)
    lcs = np.asarray(lc.resize((W, H), Image.BILINEAR, box=box), np.float32)
    srs = np.asarray(sr.resize((W, H), Image.BILINEAR, box=box), np.float32)
    rough = np.abs(np.diff(srs, axis=1, append=srs[:, :1])) + np.abs(np.diff(srs, axis=0, append=srs[-1:]))
    r_, g_, b_ = lcs[..., 0], lcs[..., 1], lcs[..., 2]
    green = g_ - (r_ + b_) / 2            # vegetation
    arid = r_ - g_ + (r_ - b_) * 0.5     # tan and red: dry land
    bright = (r_ + g_ + b_) / 3
    lm = lg > 0
    def mean(v):
        return np.bincount(lg[lm], weights=v[lm], minlength=L + 1) / np.maximum(np.bincount(lg[lm], minlength=L + 1), 1)
    R, GR, AR, BR = mean(rough), mean(green), mean(arid), mean(bright)
    lat_c = LAT_TOP - cy[:L + 1] / PX_PER_DEG
    lon_c = -180 + cx[:L + 1] / PX_PER_DEG
    terr = np.zeros(L + 1, np.int64)                                  # plains
    rq = np.quantile(R[1:], [0.70, 0.83])
    terr[R >= rq[0]] = 2                                              # hills
    terr[R >= rq[1]] = 3                                              # mountain
    flat = terr == 0
    aq = np.quantile(AR[1:], 0.90)
    terr[flat & (AR >= aq) & (np.abs(lat_c) < 50)] = 4               # desert
    gq = np.quantile(GR[1:], 0.62)
    forest = flat & (GR >= gq) & (terr == 0)
    terr[forest] = 1                                                  # forest
    terr[forest & (np.abs(lat_c) < 14) & (GR >= np.quantile(GR[1:], 0.75))] = 5   # jungle: the lushest tropical forest
    for x0, y0, x1, y1 in MARSHES:
        terr[(terr <= 1) & (lon_c >= x0) & (lon_c <= x1) & (lat_c >= y0) & (lat_c <= y1)] = 7
    # ---- cities: victory points, names, cities make provinces urban ----
    places = json.loads(Path(places_src).read_text(encoding="utf-8"))["features"]
    vp = np.zeros(L + 1, np.int64)
    names = {}
    best = np.zeros(L + 1, np.float64)
    city_pop = np.zeros(L + 1, np.float64)   # every town counts toward a state's people
    for f in places:
        pp = f["properties"]
        fc = (pp.get("featurecla") or "").lower()
        lon0, lat0 = f["geometry"]["coordinates"][:2]
        if LAT_BOTTOM < lat0 < LAT_TOP:
            k0 = int(lg[min(H - 1, int((LAT_TOP - lat0) * PX_PER_DEG)), int((lon0 + 180) * PX_PER_DEG) % W])
            if k0: city_pop[k0] += float(pp.get("pop_max") or 0)
        if float(pp.get("pop_max") or 0) < 300_000 and "capital" not in fc: continue  # towns: no victory points
        lon, lat = f["geometry"]["coordinates"][:2]
        if not (LAT_BOTTOM < lat < LAT_TOP): continue
        x, y = int((lon + 180) * PX_PER_DEG) % W, int((LAT_TOP - lat) * PX_PER_DEG)
        k = int(lg[min(H - 1, y), x])
        if not k:  # a coastal city just off our coastline: the nearest land province within 3 px
            win = lg[max(0, y - 3):y + 4, max(0, x - 3):x + 4]
            if not win.any(): continue
            k = int(win[win > 0][0])
        pop = float(pp.get("pop_max") or 0)
        cap = "capital" in (pp.get("featurecla") or "").lower() and "admin-0" in (pp.get("featurecla") or "").lower()
        v = int(max(1, min(40, round(np.log10(max(pop, 5e4) / 5e4) * 12)))) + (10 if cap else 0)
        vp[k] = max(vp[k], v)
        if pop > best[k]:
            best[k] = pop; names[k] = pp.get("name") or pp.get("nameascii")
        if pop >= 1_500_000: terr[k] = 6                              # urban
    # capitals: each 1936 nation's capital city (its home country's modern capital, or the 1936 one where it moved)
    if states_out:
        CAP_1936 = {"China": "Nanjing", "Manchukuo": "Changchun", "Turkey": "Ankara", "Brazil": "Rio de Janeiro", "Australia": "Canberra"}
        home = {o: names_[0] for o, names_ in OWNERS.items()}
        best_cap = {}
        for f in places:
            pp = f["properties"]
            lon, lat = f["geometry"]["coordinates"][:2]
            if not (LAT_BOTTOM < lat < LAT_TOP): continue
            k = int(lg[min(H - 1, int((LAT_TOP - lat) * PX_PER_DEG)), int((lon + 180) * PX_PER_DEG) % W])
            if not k: continue
            owner = states_out[int(st[k]) - 1]["owner"]
            want = CAP_1936.get(owner)
            ok = pp.get("name") == want if want else ("Admin-0 capital" in (pp.get("featurecla") or "") and pp.get("adm0name") in (owner, home.get(owner)))
            if ok and float(pp.get("pop_max") or 0) >= best_cap.get(owner, (-1, 0))[0]: best_cap[owner] = (float(pp.get("pop_max") or 0), int(st[k]))
        for owner, (_, s_) in best_cap.items(): states_out[s_ - 1]["capital"] = True
        print(f"capitals: {len(best_cap)}")
    vpl = [v for k in np.flatnonzero(vp) for v in (int(k), int(vp[k]))]
    tcode = "".join("abcdefghi"[t] for t in terr[1:])
    xy = np.empty((L + S) * 2, np.int64)
    xy[0::2], xy[1::2] = np.round(cx[1:]) % W, np.round(cy[1:])
    counts = {TERRAIN[t]: int((terr[1:] == t).sum()) for t in range(8)}
    # per state: people (towns plus a rural share by how livable the land is), victory points, size
    livable = np.array([1.0, 0.8, 0.6, 0.25, 0.08, 0.35, 1.0, 0.3])[terr]
    area = np.bincount(lg[lm], minlength=L + 1).astype(np.float64)
    rural = area * livable * 260.0
    nst = int(state_grid.max())
    facts = {"weight": np.bincount(st, weights=city_pop + rural, minlength=nst + 1),
             "towns": np.bincount(st, weights=city_pop, minlength=nst + 1),
             "livable": np.bincount(st, weights=area * livable, minlength=nst + 1),
             "area": np.bincount(st, weights=area, minlength=nst + 1),
             "provinces": np.bincount(st[1:], minlength=nst + 1),
             "vp": {}}
    for k in np.flatnonzero(vp): facts["vp"].setdefault(int(st[k]), []).append([int(k), int(vp[k])])
    # named sea regions for the navies (tools/sea_regions.py)
    sea_js = ""
    if marine_src:
        import sea_regions
        lonlat = [(-180 + cx[L + 1 + i] / PX_PER_DEG, LAT_TOP - cy[L + 1 + i] / PX_PER_DEG) for i in range(S)]
        sp = [(int(a) - L - 1, int(b) - L - 1) for a, b in zip(pairs[0::2], pairs[1::2]) if a > L and b > L]
        coast = {}
        for a, b in zip(pairs[0::2], pairs[1::2]):
            if a <= L < b and states_out: coast.setdefault(int(b) - L - 1, states_out[int(st[a]) - 1]["owner"])
        reg, rnames = sea_regions.regions(lonlat, sp, coast, marine_src)
        sea_js = ",\n    seaRegion: \"%s\",\n    seaNames: %s" % (b64u16(reg), json.dumps(rnames, ensure_ascii=False))
        print(f"sea regions: {len(rnames)}, e.g. {rnames[:12]}")
    # railways: a province with track in it; two tracks or more (busy lines, junctions) count as a better line
    logi_js = ""
    rail_src = Path(places_src).with_name("ne_10m_railroads.geojson"); river_src = Path(places_src).with_name("ne_10m_rivers_lake_centerlines.geojson")
    if rail_src.exists() and river_src.exists():
        rm = lines_mask(rail_src, lambda p: True, lambda p: 1)
        on = (rm > 0) & (lg > 0)
        px = np.bincount(lg[on], minlength=L + 1)
        rail = np.where(px > 0, np.where(px >= 12, 3, np.where(px >= 5, 2, 1)), 0)
        # supply hubs: big railed cities and the capitals
        hubs = [int(k) for k in np.flatnonzero((rail > 0) & (vp >= 12))]
        # rivers: big ones (scalerank 0-6); a province border a river runs along is a river crossing
        vm = lines_mask(river_src, lambda p: p.get("featurecla") == "River" and (p.get("scalerank") or 9) <= 6, lambda p: 2 if (p.get("scalerank") or 9) <= 3 else 1)
        from scipy.ndimage import grey_dilation
        vm = grey_dilation(vm, size=(3, 3))
        seen, size = {}, {}
        for a, b, va, vb in ((lg, np.roll(lg, -1, axis=1), vm, np.roll(vm, -1, axis=1)), (lg[:-1], lg[1:], vm[:-1], vm[1:])):
            mm = (a != b) & (a > 0) & (b > 0) & (va > 0) & (vb > 0)
            k = np.minimum(a[mm], b[mm]).astype(np.int64) * 65536 + np.maximum(a[mm], b[mm]).astype(np.int64)
            w = np.maximum(va[mm], vb[mm])
            for kk, ww in zip(k.tolist(), w.tolist()): seen[kk] = seen.get(kk, 0) + 1; size[kk] = max(size.get(kk, 0), ww)
        riv = [v for kk, cc in seen.items() if cc >= 3 for v in (kk // 65536, kk % 65536, size[kk])]
        logi_js = ",\n    rail: \"%s\",\n    hubs: \"%s\",\n    rivers: \"%s\"" % (b64u16(rail[1:]), b64u16(hubs), b64u16(riv))
        print(f"railways: {int((rail > 0).sum())} provinces, {len(hubs)} hubs, {len(riv) // 3} river crossings")
    sea_js += logi_js
    print(f"provinces: {L} land, {S} sea, {keys.size} touching pairs, {len(straits)} straits, {len(vpl) // 2} with victory points; terrain {counts}")
    return facts, ("{ land: %d, sea: %d, terrainCodes: %s, scale: 2,\n    state: \"%s\",\n    xy: \"%s\",\n    pairs: \"%s\",\n    straits: \"%s\",\n    terrain: \"%s\",\n    vp: \"%s\",\n    names: %s,\n    rle: \"%s\"%s }"
            % (L, S, json.dumps(TERRAIN), b64u16(st[1:]), b64u16(xy), b64u16(pairs), b64u16(strait_list), tcode, b64u16(vpl),
               json.dumps({str(k): v for k, v in sorted(names.items()) if v}, ensure_ascii=False, separators=(",", ":")), rle16(g[1::2, 1::2]), sea_js))


def line_mask(owner, prov, state):
    """1 = province edge, 2 = state edge; only inside one owner (country borders are drawn by the client)."""
    m = np.zeros((H, W), np.uint8)
    for dy, dx in ((0, 1), (1, 0)):
        o2 = np.roll(owner, (-dy, -dx), (0, 1)); p2 = np.roll(prov, (-dy, -dx), (0, 1)); s2 = np.roll(state, (-dy, -dx), (0, 1))
        if dy: o2[-1] = 0
        same = (owner >= 2) & (o2 == owner)
        m[same & (p2 != prov) & (m == 0)] = 1
        # state edges on BOTH sides (2 px, like a country border) so states read clearly; provinces stay 1 px
        edge = same & (s2 != state)
        m[edge] = 2
        back = np.roll(edge, (dy, dx), (0, 1))
        if dy: back[0] = False
        m[back & (np.roll(o2, (dy, dx), (0, 1)) == owner)] = 2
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

# land shading factors (kept in step with PAINT_K in src/map.js)
K_COAST, K_BORDER, K_STATE, K_PROVINCE = 0.55, 0.6, 0.74, 0.9

TILE_W, TILE_H = 480, 448  # 12 x 5 tiles
OVERVIEW = 4  # the overview image is 1/OVERVIEW of the map in each direction
OCEAN_DEEP, OCEAN_SHALLOW, ICE = (24, 52, 82), (40, 78, 110), (214, 222, 226)

def hash01(x, y):
    """Same integer hash as rand() in src/map.js (deterministic grain)."""
    n = (x * 374761393 + y * 668265263) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return (n ^ (n >> 16)) / 4294967295.0

def paint(owner, mask, nations, grid=None):
    """The painted map: nation fills (toned toward grey), coast and border shading, province and
    state lines, shallow water near coasts, a 15-degree graticule and a soft 2x2 grain."""
    o = owner.astype(np.int16) - 2  # -2 ocean, -1 ice, >=0 nation
    ocean, ice, land = o == -2, o == -1, o >= 0
    cols = np.array([[int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16)] for _, c in nations], np.float32)
    grey = cols.mean(1, keepdims=True)
    cols = cols * 0.88 + grey * 0.12
    img = np.zeros((H, W, 3), np.float32)
    # grain in 2x2 blocks with a few levels: texture that still compresses
    yy, xx = np.mgrid[0:H, 0:W]
    bx, by = (xx // 2).astype(np.uint64), (yy // 2).astype(np.uint64)
    n = (bx * np.uint64(374761393) + by * np.uint64(668265263)) & np.uint64(0xFFFFFFFF)
    n = ((n ^ (n >> np.uint64(13))) * np.uint64(1274126177)) & np.uint64(0xFFFFFFFF)
    grain = (((n ^ (n >> np.uint64(16))) % np.uint64(3)).astype(np.float32) - 1)  # -1, 0, 1
    # neighbours (x wraps, y clamps)
    def nb(dy, dx):
        a = np.roll(o, -dx, 1)
        if dy: a = np.roll(a, -dy, 0); a[-1 if dy > 0 else 0] = o[-1 if dy > 0 else 0]
        return a
    E, Wn, S, N = nb(0, 1), nb(0, -1), nb(1, 0), nb(-1, 0)
    # land
    c = cols[np.clip(o, 0, None)] + (grain * 3)[..., None]
    k = np.ones((H, W), np.float32)
    # shading (src/map.js repaints annexed land with the same numbers): state lines clearly darker than provinces
    lines_k = np.where(mask == 2, K_STATE, np.where(mask == 1, K_PROVINCE, 1.0))
    border = np.zeros((H, W), bool)
    coast = np.zeros((H, W), bool)
    for a in (E, Wn, S, N):
        coast |= a == -2
        border |= (a >= 0) & (a != o)
    k = np.where(coast, K_COAST, np.where(border, K_BORDER, lines_k))
    img[land] = (c * k[..., None])[land]
    # ice
    ic = np.array(ICE, np.float32) - (grain[..., None] + 1) * 6 - np.where(N == -2, 60, 0)[..., None]
    img[ice] = ic[ice]
    # ocean: shallow within 4px of land, graticule every 15 degrees
    from scipy.ndimage import maximum_filter
    near = maximum_filter((o >= 0).astype(np.uint8), size=9, mode="wrap") > 0
    if grid is None:  # 15-degree graticule on the plain lon/lat grid
        G = 15 * PX_PER_DEG
        grid = (xx % G == 0) | ((yy - (LAT_TOP % 15) * PX_PER_DEG + G) % G == 0)
    base = np.where(near[..., None], np.array(OCEAN_SHALLOW, np.float32), np.array(OCEAN_DEEP, np.float32))
    oc = base + (grain * 1.5 + np.where(grid, 9, 0))[..., None]
    img[ocean] = oc[ocean]
    return np.clip(img, 0, 255).astype(np.uint8)

def write_tiles(rgb, out_dir, plain=None):
    """plain: the map painted without province lines, used for the overview (lines turn to speckle at 1/4)."""
    H, W = rgb.shape[:2]
    out_dir.mkdir(parents=True, exist_ok=True)
    for f in out_dir.glob("*.png"): f.unlink()
    total = 0
    for ty in range(0, H, TILE_H):
        for tx in range(0, W, TILE_W):
            t = Image.fromarray(rgb[ty:ty + TILE_H, tx:tx + TILE_W], "RGB")
            # an adaptive palette keeps the tiles small; the map has few distinct colours
            t = t.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
            path = out_dir / f"{tx // TILE_W}_{ty // TILE_H}.png"
            t.save(path, optimize=True)
            total += path.stat().st_size
    # whole-world overview at 1/4 size for the title screen: one small image instead of every tile
    src = rgb if plain is None else plain
    ov = Image.fromarray(src[OVERVIEW // 2::OVERVIEW, OVERVIEW // 2::OVERVIEW], "RGB")
    ov = ov.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    ov.save(out_dir / "overview.png", optimize=True)
    total += (out_dir / "overview.png").stat().st_size
    return total

def rle16(values):
    """Runs of a uint16 array as base64 of (value, count) uint16 pairs, little-endian (count <= 65535)."""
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

def main(src, admin_src, lakes_src, places_src=None, lc_src=None, sr_src=None, marine_src=None):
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
    a = np.array(img, dtype=np.uint8)
    LON = (-180 + (np.arange(W) + 0.5) / PX_PER_DEG)[None, :]
    LAT = (LAT_TOP - (np.arange(H) + 0.5) / PX_PER_DEG)[:, None]
    china, soviet, finland = index["China"], index["Soviet Union"], index["Finland"]
    # eastern Inner Mongolia (Rehe / Hulunbuir) went to Manchukuo; Manchuria itself is done by state below
    a[(a == china) & (LON > 117.5) & (LAT > 41.5) & ~((LAT < 43) & (LON > 121))] = manchu
    # Finland held the Karelian Isthmus (Viipuri) and Petsamo: parts of modern states, so boxes
    a[(a == soviet) & (LAT > 60.4) & (LAT < 62.2) & (LON > 27.8) & (LON < 30.8)] = finland
    a[(a == soviet) & (LAT > 68.8) & (LAT < 70.0) & (LON > 28.4) & (LON < 31.5)] = finland
    img = Image.fromarray(a, "L")
    draw = ImageDraw.Draw(img)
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
    # admin-1 polygons and country outlines don't line up exactly: land pixels a few px from any state
    # (seams between states, coast slivers) take the nearest state, so state-based 1936 changes and
    # province lines never leave thin stripes of the modern owner behind
    from scipy.ndimage import distance_transform_edt
    gap = (state_np == 0) & (owner_np >= 2)
    dist, (iy, ix) = distance_transform_edt(state_np == 0, return_indices=True)
    fill = gap & (dist <= 4)
    state_np[fill] = state_np[iy[fill], ix[fill]]
    for i, f in enumerate(admin["features"], start=1):
        key = (f["properties"].get("admin"), f["properties"].get("name"))
        if key in STATE_1936:
            owner_np[(state_np == i) & (owner_np >= 2)] = index[STATE_1936[key]]
    names = [f["properties"].get("name") or "State" for f in admin["features"]]
    del admin
    # slivers: modern outlines and state polygons disagree by a few pixels (e.g. along the Oder, where
    # Polish country pixels sit under a German state). Any strip of one nation at most 3 px wide with the
    # same other nation on both sides joins that nation.
    for _ in range(3):
        for d in (1, 2, 3):
            for axis in (0, 1):
                a_, b_ = np.roll(owner_np, d, axis), np.roll(owner_np, -d, axis)
                m = (a_ == b_) & (a_ != owner_np) & (a_ >= 2) & (owner_np >= 2)
                owner_np[m] = a_[m]
    state_np[owner_np < 2] = 0
    prov = provinces(owner_np, state_np)
    mask = line_mask(owner_np, prov, state_np)
    tiles_bytes = write_tiles(paint(owner_np, mask, nations), Path("assets/map"),
                              plain=paint(owner_np, np.zeros_like(mask), nations))

    # states for the campaign: each admin-1 region with its majority 1936 owner
    land = owner_np >= 2
    key = state_np[land] * 256 + owner_np[land]
    uk, cnt = np.unique(key, return_counts=True)
    best = {}
    for k, c in zip(uk, cnt):
        sid, o = divmod(int(k), 256)
        if sid and c > best.get(sid, (0, 0))[0]: best[sid] = (int(c), o)
    used = sorted(best)
    lut = np.zeros(int(state_np.max()) + 1, np.uint16)
    for i, sid in enumerate(used): lut[sid] = i + 1
    state_grid = np.where(land, lut[state_np], 0)
    states_out = [{"id": sid, "name": names[sid - 1], "owner": nations[best[sid][1] - 2][0], "manpower": 0, "category": "",
                   "civ": 0, "mil": 0, "dock": 0, "infra": 0, "provinces": 0, "vp": []} for sid in used]
    prov_js = ""
    if sr_src:
        facts, prov_js = province_data(prov, owner_np, state_grid, places_src, lc_src, sr_src, marine_src, states_out)
        # no factories here: the game shares each nation's 1936 totals out over its states by `weight`
        dens = facts["weight"][1:] / np.maximum(facts["area"][1:], 1)
        q = np.quantile(dens[facts["area"][1:] > 0], [0.2, 0.45, 0.7, 0.9])
        # how big its towns are decides how much can be built there (building slots)
        CATS = [(8e6, "megalopolis"), (3e6, "metropolis"), (1e6, "large_city"), (4e5, "city"), (1.5e5, "large_town"), (4e4, "town")]
        for i, so in enumerate(states_out, start=1):
            w = float(facts["weight"][i])
            so["weight"] = int(round(w))
            so["infra"] = 1 + int(np.searchsorted(q, dens[i - 1]))
            towns, liv = float(facts["towns"][i]), float(facts["livable"][i]) / max(1.0, float(facts["area"][i]))
            so["category"] = next((c for t, c in CATS if towns >= t), "rural" if liv > 0.4 else "pastoral" if liv > 0.15 else "wasteland")
            so["provinces"] = int(facts["provinces"][i])
            so["vp"] = sorted(facts["vp"].get(i, []), key=lambda x: -x[1])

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
        f"  // painted map: assets/map/<col>_<row>.png, {TILE_W}x{TILE_H} px each\n"
        f"  // states (modern admin-1 regions; no factory data on this map): 1-based index runs on a half-resolution grid (stateScale 2)\n"
        f"  tiles: {{ w: {TILE_W}, h: {TILE_H}, cols: {-(-W // TILE_W)}, rows: {-(-H // TILE_H)}, overview: {OVERVIEW} }},\n}};\n"
        "window.PP_OWN_MAP = window.WORLDMAP; // kept for src/mapchoice.js when a HOI4 import replaces it\n"
    )
    Path("src/worldmap.js").write_text(js, encoding="utf-8")
    # states load only when a campaign starts (src/menu.js), keeping the title screen light
    sjs = (
        "// Generated by tools/build_worldmap.py. Do not edit by hand.\n"
        "window.WORLDSTATES = {\n"
    f"  states: {json.dumps(states_out, separators=(',', ':'))},\n"
    f"  stateScale: 2, stateRle: \"{rle16(state_grid[1::2, 1::2])}\",\n"
    + (f"  provinces: {prov_js},\n" if prov_js else "")
    + "};\n"
    )
    Path("src/worldstates.js").write_text(sjs, encoding="utf-8")
    print(f"{W}x{H}, {len(nations)} nations, {len(np.unique(prov)) - 1} provinces, {len(js)//1024} KB data, {tiles_bytes//1024} KB tiles")

if __name__ == "__main__":
    main(*sys.argv[1:8])
