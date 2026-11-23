"""The game's icon (assets/icon.svg): one bold red flag on a pole, on a navy tile.
Kept to 16x16 chunky pixels so it reads at a glance, even as a 16px browser tab icon.

Usage: python tools/build_game_icon.py   -> writes assets/icon.svg
"""
from pathlib import Path

P = {
    "n": "#183452",  # navy tile (the game's navy)
    "w": "#efe6cf",  # pole
    "y": "#e8c878",  # gold finial
    "r": "#d8382c",  # flag
    "R": "#9c2219",  # flag fold
}
# "." is transparent (the tile's rounded corners)
ART = [
    "..nnnnnnnnnnnn..",
    ".nnnnnnnnnnnnnn.",
    "nnnnynnnnnnnnnnn",
    "nnnnwrrrrrrrrnnn",
    "nnnnwrrrrrrrrrnn",
    "nnnnwrrrrrrrrrnn",
    "nnnnwrrrrrrrrrnn",
    "nnnnwrrrrrrrrrnn",
    "nnnnwRRRRRRRRnnn",
    "nnnnwnnnnnnnnnnn",
    "nnnnwnnnnnnnnnnn",
    "nnnnwnnnnnnnnnnn",
    "nnnnwnnnnnnnnnnn",
    "nnnwwwnnnnnnnnnn",
    ".nnnnnnnnnnnnnn.",
    "..nnnnnnnnnnnn..",
]
N = len(ART)
rects = []
for y, row in enumerate(ART):
    x = 0
    while x < N:
        c, x0 = row[x], x
        while x < N and row[x] == c:
            x += 1
        if c != ".":
            rects.append(f'<path fill="{P[c]}" d="M{x0} {y}h{x - x0}v1h-{x - x0}z"/>')
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {N} {N}" shape-rendering="crispEdges">' + "".join(rects) + "</svg>\n"
Path("assets/icon.svg").write_text(svg, encoding="utf-8")
print("assets/icon.svg", len(svg), "bytes")
