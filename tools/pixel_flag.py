"""Pixel-art flags: a flag image shrunk to a few solid colours, with no shading.

HOI4 flags carry a shading overlay (lighter in the middle, darker at the edges) and soft edges,
so a plain resize gives blotchy, muddy pixels. Here:
  1. the full-size flag is reduced to up to 16 colours;
  2. colours that differ mostly in lightness (the same red, shaded) are merged into one, so a
     flag keeps only its real colours, each taken from its most common shade;
  3. every output pixel takes the colour that covers most of its patch of the original, with rare
     colours (stars, emblems) weighted up so they are not lost.
"""
import numpy as np
from PIL import Image


def _lab(rgb):
    c = rgb / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = c @ np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]).T
    xyz /= np.array([0.9505, 1.0, 1.089])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def pixelate(im, w, h, max_colours=16, merge=16.0):
    im = im.convert("RGB")
    q = im.quantize(colors=max_colours, method=Image.Quantize.MEDIANCUT)
    idx = np.asarray(q)
    pal = np.array(q.getpalette()[:max_colours * 3], float).reshape(-1, 3)
    counts = np.bincount(idx.ravel(), minlength=len(pal))
    lab = _lab(pal)
    # merge shades: lightness counts for a third, colour for all of it
    rep = np.arange(len(pal))
    reps = []
    for i in np.argsort(-counts):
        if counts[i] == 0: continue
        for r in reps:
            d = lab[i] - lab[r]
            if np.sqrt((d[0] * 0.35) ** 2 + d[1] ** 2 + d[2] ** 2) < merge:
                rep[i] = r; break
        else:
            reps.append(i)
    idx = rep[idx]
    # soft edges leave in-between colours (pink between red and white): a minor colour that is a mix
    # of two bigger ones joins the nearer of them
    share = np.bincount(idx.ravel(), minlength=len(pal)) / idx.size
    big = [r for r in reps if share[r] > 0]
    for c in sorted(big, key=lambda r: share[r]):
        if share[c] >= 0.08: break
        best = None
        for a in big:
            for b in big:
                if a >= b or c in (a, b) or share[a] <= share[c] or share[b] <= share[c]: continue
                ab = pal[a] - pal[b]; t = np.clip(np.dot(pal[c] - pal[b], ab) / max(np.dot(ab, ab), 1), 0, 1)
                d = np.linalg.norm(pal[c] - (pal[b] + t * ab))
                if 0.12 < t < 0.88 and d < 28 and (best is None or d < best[0]):
                    best = (d, a if t >= 0.5 else b)
        if best: rep[rep == c] = best[1]; idx[idx == c] = best[1]; big.remove(c)
    # vote per output pixel; a colour that is rare on the flag (a star, an emblem) counts for more,
    # so small details survive the shrink instead of being outvoted by the field around them
    total = np.bincount(idx.ravel(), minlength=len(pal)).astype(float)
    weight = np.where(total < 0.1 * idx.size, np.sqrt(0.1 * idx.size / np.maximum(total, 1)), 1.0)
    H, W = idx.shape
    out = np.zeros((h, w, 3), np.uint8)
    for y in range(h):
        y0, y1 = y * H // h, max(y * H // h + 1, (y + 1) * H // h)
        for x in range(w):
            x0, x1 = x * W // w, max(x * W // w + 1, (x + 1) * W // w)
            out[y, x] = pal[(np.bincount(idx[y0:y1, x0:x1].ravel(), minlength=len(pal)) * weight).argmax()]
    return Image.fromarray(out, "RGB")
