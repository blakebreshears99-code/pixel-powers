"""Build src/worldmap.js from Natural Earth (world-atlas countries-50m TopoJSON).

Usage: python tools/build_worldmap.py path/to/countries-50m.json
Source: https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json (public domain data)

Modern countries are merged into their 1936 owners, then rasterized to a pixel owner grid.
"""
import base64, hashlib, json, sys
from pathlib import Path
from PIL import Image, ImageDraw

PX_PER_DEG = 3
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
    poland, germany, soviet = g("Poland"), g("Germany"), g("Soviet Union")
    lithuania, finland = g("Lithuania"), g("Finland")
    # Germany east of the Oder-Neisse line: Pomerania, Silesia, East Brandenburg (now Poland)
    if v == poland:
        if lat > 53.0 and lon < 17.4: return germany                      # Pomerania
        if lat > 53.3 and lon > 19.4: return germany                      # southern East Prussia
        if lat < 51.6 and lon < 18.6 and lat > 50.0: return germany       # Silesia
        if 51.6 <= lat <= 53.0 and lon < 15.6: return germany             # East Brandenburg
    # Kaliningrad (now Russia) was East Prussia
    if v == soviet and 54.2 < lat < 55.4 and 19.5 < lon < 23.0: return germany
    # Interwar Poland's eastern lands (now Belarus / Ukraine / Lithuania)
    if v == soviet:
        if 51.2 < lat < 55.8 and lon < 27.6: return poland                # western Belarus
        if 48.0 < lat <= 51.2 and lon < 26.6: return poland               # Galicia / Volhynia
    if v == lithuania and lat < 55.4 and lon > 24.6: return poland        # Vilnius region
    # Finland held Karelia (Viipuri) and Petsamo
    if v == soviet:
        if 60.4 < lat < 62.2 and 27.8 < lon < 30.8: return finland
        if 68.8 < lat < 70.0 and 28.4 < lon < 31.5: return finland
    return None

def main(src):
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
            if v == china and lon > 117.5 and lat > 40.2 and not (lon < 122 and lat < 41.5):
                pix[x, y] = manchu
            else:
                fixed = fix_1936(v, lon, lat, index)
                if fixed is not None:
                    pix[x, y] = fixed
    assert len(nations) + 2 < 256

    # run-length encode as (value, count<=255) byte pairs
    data = img.tobytes()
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
        f"  rle: \"{base64.b64encode(out).decode()}\",\n}};\n"
    )
    Path("src/worldmap.js").write_text(js, encoding="utf-8")
    print(f"{W}x{H}, {len(nations)} nations, {len(js)//1024} KB")

if __name__ == "__main__":
    main(sys.argv[1])
