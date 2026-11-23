"""Named sea regions for the navies, from Natural Earth's marine areas (public domain):
  https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_geography_marine_polys.geojson

Used by tools/build_worldmap.py (our own map) and tools/import_hoi4.py (a local HOI4 import), so both maps get
the same kind of seas: each sea province belongs to one region - a named sea, gulf or strait (the Baltic, the
English Channel, the Tyrrhenian Sea), or a stretch of open ocean named for the coast it lies off ("North Atlantic
off Portugal"). A sea split by land (the Mediterranean around Italy) becomes one region per basin.

regions(lonlat, sea_pairs, coast_nation, path) -> (region index per sea province 1..R, [names])
  lonlat:       [(lon, lat)] for sea provinces 0..S-1
  sea_pairs:    [(i, j)] sea provinces (0-based) that touch
  coast_nation: {i: nation name} for sea provinces that touch land
"""
import json
import numpy as np
from collections import deque, Counter
from PIL import Image, ImageDraw

CELL = 4  # grid cells per degree
KEEP = {"sea": 5, "gulf": 4, "strait": 5, "channel": 4, "bay": 3, "sound": 3, "ocean": 0}
ALSO = {"Skagerrak", "Kattegat", "Sea of Marmara", "Alboran Sea"}
OCEAN_CHUNK = 22     # open ocean is split into stretches of about this many sea provinces
SEA_CHUNK = 40       # a big named sea (the Mediterranean) splits above this


def tidy(name):
    name = (name or "").strip()
    if name.isupper(): name = name.title()
    return name.replace("Ocean Ocean", "Ocean")


def regions(lonlat, sea_pairs, coast_nation, path):
    feats = json.load(open(path, encoding="utf-8"))["features"]
    polys = []
    for f in feats:
        p = f["properties"]; cla, name = p.get("featurecla"), p.get("name")
        if not name: continue
        rank = p.get("scalerank") if p.get("scalerank") is not None else 9  # the oceans are rank 0
        if not (cla in KEEP and rank <= KEEP[cla]) and name not in ALSO: continue
        g = f["geometry"]
        rings = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"] if g["type"] == "MultiPolygon" else []
        area = 0.0
        for poly in rings:
            r = np.array(unwrap(poly[0])); area += abs(np.sum(r[:-1, 0] * r[1:, 1] - r[1:, 0] * r[:-1, 1])) / 2
        polys.append((area, tidy(name), cla, rings))
    # paint the biggest first, so a small sea inside a big one wins (the Tyrrhenian over the Mediterranean)
    polys.sort(key=lambda x: -x[0])
    W, H = 360 * CELL, 180 * CELL
    img = Image.new("I", (W, H), 0); d = ImageDraw.Draw(img)
    for k, (_, _, _, rings) in enumerate(polys, start=1):
        for poly in rings:
            ring = unwrap(poly[0])
            for shift in (-360, 0, 360):
                d.polygon([((lon + 180 + shift) * CELL, (90 - lat) * CELL) for lon, lat in ring], fill=k)
    grid = np.array(img)
    from scipy.ndimage import distance_transform_edt
    _, (iy, ix) = distance_transform_edt(grid == 0, return_indices=True)
    S = len(lonlat)
    label = np.zeros(S, np.int64)
    for i, (lon, lat) in enumerate(lonlat):
        x, y = int((lon + 180) * CELL) % W, min(H - 1, max(0, int((90 - lat) * CELL)))
        label[i] = grid[iy[y, x], ix[y, x]]
    nb = [[] for _ in range(S)]
    for a, b in sea_pairs: nb[a].append(b); nb[b].append(a)
    # the nearest coast's nation, for every sea province (breadth-first out from the coasts)
    near = dict(coast_nation)
    q = deque(near)
    while q:
        a = q.popleft()
        for b in nb[a]:
            if b not in near: near[b] = near[a]; q.append(b)
    # regions: one per named area and connected basin, then big ones cut into stretches
    region = np.zeros(S, np.int64); names = []
    for k in sorted(set(label.tolist())):
        members = set(np.flatnonzero(label == k).tolist())
        base, cla = (polys[k - 1][1], polys[k - 1][2]) if k else ("Open Sea", "ocean")
        comps = []
        while members:
            s = members.pop(); comp = [s]; q = deque([s])
            while q:
                a = q.popleft()
                for b in nb[a]:
                    if b in members: members.remove(b); comp.append(b); q.append(b)
            comps.append(comp)
        comps.sort(key=len, reverse=True)
        for ci, comp in enumerate(comps):
            chunk = OCEAN_CHUNK if cla == "ocean" else SEA_CHUNK
            parts = split(comp, lonlat, nb, max(1, round(len(comp) / chunk))) if len(comp) > chunk * 1.4 else [comp]
            for part in parts:
                names.append(name_for(base, cla, part, comp, lonlat, near, len(parts) > 1 or (ci and len(comps) > 1)))
                for i in part: region[i] = len(names)
    # the same name twice: tell them apart by where they lie
    seen = Counter(names)
    for i, n in enumerate(names):
        if seen[n] > 1:
            members = np.flatnonzero(region == i + 1)
            lat = np.mean([lonlat[m][1] for m in members])
            a_ = np.radians([lonlat[m][0] for m in members]); lon = np.degrees(np.arctan2(np.sin(a_).mean(), np.cos(a_).mean()))  # across the date line
            names[i] = n + " (" + ("%d°%s %d°%s" % (abs(round(lat)), "N" if lat >= 0 else "S", abs(round(lon)), "E" if lon >= 0 else "W")) + ")"
    return region, names


def unwrap(ring):
    """Rings that cross the date line, made continuous (drawn with copies 360 degrees either side)."""
    out, prev = [], ring[0][0]
    for lon, lat in ring:
        while lon - prev > 180: lon -= 360
        while lon - prev < -180: lon += 360
        out.append((lon, lat)); prev = lon
    return out


def split(comp, lonlat, nb, k):
    """Cut a connected set of sea provinces into k contiguous parts: grow from k far-apart seeds."""
    comp = list(comp)
    pts = np.array([lonlat[i] for i in comp], np.float64)
    seeds = [0]
    for _ in range(1, k):
        dmin = np.min([((pts[:, 0] - pts[s, 0] + 180) % 360 - 180) ** 2 + (pts[:, 1] - pts[s, 1]) ** 2 for s in seeds], axis=0)
        seeds.append(int(np.argmax(dmin)))
    owner = {comp[s]: j for j, s in enumerate(seeds)}
    q = deque(comp[s] for s in seeds)
    inside = set(comp)
    while q:
        a = q.popleft()
        for b in nb[a]:
            if b in inside and b not in owner: owner[b] = owner[a]; q.append(b)
    parts = [[] for _ in seeds]
    for i in comp: parts[owner.get(i, 0)].append(i)
    return [p for p in parts if p]


def name_for(base, cla, part, whole, lonlat, near, several):
    if not several: return base
    if cla == "ocean":
        c = Counter(near[i] for i in part if i in near).most_common(1)
        return base.replace(" Ocean", "") + (" off " + c[0][0] if c else "")
    # a stretch of a named sea: its compass side
    lon = np.mean([lonlat[i][0] for i in part]); lat = np.mean([lonlat[i][1] for i in part])
    LON = np.mean([lonlat[i][0] for i in whole]); LAT = np.mean([lonlat[i][1] for i in whole])
    dx, dy = lon - LON, lat - LAT
    side = ("Western " if dx < 0 else "Eastern ") if abs(dx) >= abs(dy) else ("Northern " if dy > 0 else "Southern ")
    return side + base
