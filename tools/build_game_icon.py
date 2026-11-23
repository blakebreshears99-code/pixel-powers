"""The game's icon (assets/icon.svg): a pixel globe in a brass ring with a red flag planted on top.

Usage: python tools/build_game_icon.py   -> writes assets/icon.svg (32x32 pixels, crisp)
"""
from pathlib import Path

N = 32
P = {  # palette
    "k": "#120d08",  # outline
    "n": "#183452",  # badge background (the game's navy)
    "N": "#10243a",  # background shade
    "o": "#2f6fa8",  # ocean
    "O": "#24578a",  # ocean shade (night side)
    "g": "#5f9a46",  # land
    "G": "#41702f",  # land shade
    "s": "#d9c07a",  # desert / sand
    "b": "#e8c878",  # brass highlight
    "B": "#c9a45a",  # brass
    "d": "#7a5b25",  # brass dark
    "r": "#c8372d",  # flag
    "R": "#8b1f17",  # flag shade
    "w": "#efe6cf",  # pole / glint
}
img = [["n"] * N for _ in range(N)]
cx, cy, R = 15.5, 17.5, 11.2


def put(x, y, c):
    if 0 <= x < N and 0 <= y < N:
        img[y][x] = c


# badge: navy square, darker lower half, brass frame with rivets
for y in range(N):
    for x in range(N):
        img[y][x] = "N" if y > 20 else "n"
for i in range(N):
    for c, j in (("k", 0), ("d", 1), ("B", 2)):
        put(i, j, c); put(i, N - 1 - j, c); put(j, i, c); put(N - 1 - j, i, c)
for x, y in ((4, 4), (27, 4), (4, 27), (27, 27)):
    put(x, y, "b"); put(x + 1, y + 1, "d")

# globe: ocean disc, lit from the top left
for y in range(N):
    for x in range(N):
        d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
        if d <= R:
            img[y][x] = "O" if (x - cx) + (y - cy) > 5 else "o"

# continents (rough Europe/Africa and the Americas), as filled ellipses
def blob(ex, ey, rx, ry, col="g", shade="G"):
    for y in range(N):
        for x in range(N):
            if ((x - ex) / rx) ** 2 + ((y - ey) / ry) ** 2 <= 1 and ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 <= R - 0.6:
                img[y][x] = shade if (x - cx) + (y - cy) > 5 else col

blob(17.5, 12.5, 4.2, 2.4)       # Europe
blob(20.5, 14.0, 2.6, 1.6)       # Asia's edge
blob(17.0, 19.5, 3.4, 4.6)       # Africa
blob(16.5, 17.0, 2.2, 1.2, "s", "s")  # Sahara
blob(8.5, 13.0, 2.6, 3.2)        # North America
blob(10.0, 20.5, 2.0, 3.6)       # South America
blob(24.5, 21.0, 1.6, 1.2)       # an island

# brass ring around the globe (a meridian instrument), outlined
for y in range(N):
    for x in range(N):
        d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
        if R < d <= R + 1.0:
            img[y][x] = "b" if (x - cx) + (y - cy) < -4 else "B" if (x - cx) + (y - cy) < 6 else "d"
        elif R + 1.0 < d <= R + 1.9:
            img[y][x] = "k"
# glint
for x, y in ((10, 11), (11, 10), (10, 12)):
    put(x, y, "w")

# the flag planted at the top: pole and a waving red flag
for y in range(3, 9):
    put(16, y, "w")
put(16, 9, "k")
flag = ["rrrrrr", "rrrrrrr", "rrRrrr", "RRRRR"]
for j, row in enumerate(flag):
    for i, c in enumerate(row):
        put(17 + i, 3 + j, c)
put(16, 2, "b")

rects = []
for y, row in enumerate(img):
    x = 0
    while x < N:
        c, x0 = row[x], x
        while x < N and row[x] == c:
            x += 1
        rects.append(f'<path fill="{P[c]}" d="M{x0} {y}h{x - x0}v1h-{x - x0}z"/>')
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {N} {N}" shape-rendering="crispEdges">' + "".join(rects) + "</svg>\n"
Path("assets/icon.svg").write_text(svg, encoding="utf-8")
print("assets/icon.svg", len(svg), "bytes")
