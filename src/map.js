// Draws the pixel world map (from src/worldmap.js) scrolling around the globe.
(function () {
  const WM = window.WORLDMAP;
  const PX_PER_DEG = WM.pxPerDeg;
  const W = WM.width, H = WM.height;

  const OCEAN_DEEP = [24, 52, 82];
  const OCEAN_SHALLOW = [40, 78, 110];
  const ICE = [214, 222, 226];

  function hex(c) {
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }

  // Cheap deterministic noise for texture.
  function rand(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  const ZOOM = 2; // CSS pixels per map pixel
  // owner grid: -1 ocean, -2 ice, >=0 nation id
  function decodeOwner() {
    const owner = new Int16Array(W * H);
    const raw = atob(WM.rle);
    for (let i = 0, k = 0; i < raw.length; i += 2) {
      const v = raw.charCodeAt(i), n = raw.charCodeAt(i + 1);
      const o = v === 0 ? -1 : v === 1 ? -2 : v - 2;
      owner.fill(o, k, k + n); k += n;
    }
    return owner;
  }

  // the painted map at full resolution; lines (optional) mark province and state edges
  function build(owner, lines) {

    // nation fills pulled ~12% toward grey so bright nations don't compete with the UI
    const colors = WM.nations.map(n => {
      const c = hex(n[1]), grey = (c[0] + c[1] + c[2]) / 3;
      return c.map(v => v * 0.88 + grey * 0.12);
    });
    const at = (x, y) => owner[Math.min(H - 1, Math.max(0, y)) * W + ((x + W) % W)];

    // nearLand: ocean pixels within 2px of land (separable box dilation, no per-pixel neighbourhood scan)
    const R = 4, rows = new Uint8Array(W * H), nearLand = new Uint8Array(W * H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        let hit = 0;
        for (let dx = -R; dx <= R && !hit; dx++) if (owner[y * W + ((x + dx + W) % W)] >= 0) hit = 1;
        rows[y * W + x] = hit;
      }
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        let hit = 0;
        for (let dy = Math.max(0, y - R); dy <= Math.min(H - 1, y + R) && !hit; dy++) hit = rows[dy * W + x];
        nearLand[y * W + x] = hit;
      }

    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    const GRID = 15 * PX_PER_DEG;
    // painted in horizontal strips: one full-map ImageData would be another ~50 MB at HOI4 scale
    const STRIP = 128;
    let img = null, d = null, y0 = 0;
    for (let y = 0; y < H; y++) {
      if (y % STRIP === 0) {
        if (img) ctx.putImageData(img, 0, y0);
        y0 = y;
        if (!img || H - y < STRIP) img = ctx.createImageData(W, Math.min(STRIP, H - y));
        d = img.data;
      }
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = owner[i];
        let r, g, b;
        if (o === -1) {
          // ocean: lighter near coasts, faint graticule every 15 degrees
          const base = nearLand[i] ? OCEAN_SHALLOW : OCEAN_DEEP;
          const n = (rand(x, y) - 0.5) * 4 + (x % GRID === 0 || (y - (WM.latTop % 15) * PX_PER_DEG + GRID) % GRID === 0 ? 9 : 0);
          r = base[0] + n; g = base[1] + n; b = base[2] + n;
        } else if (o === -2) {
          const n = rand(x, y) * 18 + (at(x, y - 1) === -1 ? 60 : 0);
          r = ICE[0] - n; g = ICE[1] - n; b = ICE[2] - n;
        } else {
          const c = colors[o], n = (rand(x, y) - 0.5) * 8;
          const e = at(x + 1, y), w = at(x - 1, y), s2 = at(x, y + 1), nn = at(x, y - 1);
          let k = 1;
          if (e === -1 || w === -1 || s2 === -1 || nn === -1) k = 0.55;
          else if ((e >= 0 && e !== o) || (w >= 0 && w !== o) || (s2 >= 0 && s2 !== o) || (nn >= 0 && nn !== o)) k = 0.68;
          else if (lines) k = lines[i] === 2 ? 0.72 : lines[i] === 1 ? 0.84 : 1; // state / province edges
          r = (c[0] + n) * k; g = (c[1] + n) * k; b = (c[2] + n) * k;
        }
        const k4 = ((y - y0) * W + x) * 4;
        d[k4] = r; d[k4 + 1] = g; d[k4 + 2] = b; d[k4 + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, y0);
    return { canvas };
  }

  // Overlay for one nation: translucent fill plus a bright 1px border, cropped to the nation's bounds.
  function buildHighlight(owner, id) {
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) {
      const row = y * W;
      for (let x = 0; x < W; x++)
        if (owner[row + x] === id) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
    }
    if (x1 < 0) return null;
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
    const c = document.createElement("canvas");
    c.width = cw; c.height = ch;
    const g = c.getContext("2d");
    const img = g.createImageData(cw, ch), d = img.data;
    const at = (x, y) => owner[Math.min(H - 1, Math.max(0, y)) * W + ((x + W) % W)];
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        if (owner[y * W + x] !== id) continue;
        const edge = at(x + 1, y) !== id || at(x - 1, y) !== id || at(x, y + 1) !== id || at(x, y - 1) !== id;
        const k = ((y - y0) * cw + (x - x0)) * 4;
        d[k] = d[k + 1] = d[k + 2] = 255;
        d[k + 3] = edge ? 235 : 34; // light tint keeps the provinces readable
      }
    g.putImageData(img, 0, 0);
    return { canvas: c, x: x0, y: y0 };
  }

  // ---------- curved country names (HOI4-style), painted along each landmass ----------
  // Works on a 4x downsampled owner grid: every connected piece of a nation that is big enough
  // gets its name bent along the piece's long axis, sized to fit its length and thickness.
  // Each name is rendered once into a small sprite (pixel font, hard alpha) in map pixels.
  function buildNames(owner) {
    const S = 4, w = Math.floor(W / S), h = Math.floor(H / S);
    const g = new Int16Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) g[y * w + x] = owner[(y * S + 2) * W + x * S + 2];
    const seen = new Uint8Array(w * h);
    let stack = new Int32Array(4096), list = new Int32Array(4096);
    const out = [];
    for (let start = 0; start < w * h; start++) {
      const id = g[start];
      if (id < 0 || seen[start]) continue;
      // flood fill one piece (4-neighbours, no wrap: a piece split by the date line gets two names)
      let sp = 0, n = 0;
      stack[sp++] = start; seen[start] = 1;
      while (sp) {
        const i = stack[--sp];
        if (n === list.length) { const l2 = new Int32Array(n * 2); l2.set(list); list = l2; }
        list[n++] = i;
        const x = i % w;
        const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w];
        for (const j of nb) {
          if (j < 0 || j >= w * h || seen[j] || g[j] !== id) continue;
          seen[j] = 1;
          if (sp === stack.length) { const s2 = new Int32Array(sp * 2); s2.set(stack); stack = s2; }
          stack[sp++] = j;
        }
      }
      if (n < 90) continue; // too small for a readable name
      const spec = layoutName(list, n, w, WM.nations[id][0].toUpperCase());
      if (spec) { spec.id = id; out.push(spec); }
    }
    return out;

    function layoutName(list, n, w, text) {
      // principal axis of the piece
      let mx = 0, my = 0;
      for (let k = 0; k < n; k++) { mx += list[k] % w; my += (list[k] / w) | 0; }
      mx /= n; my /= n;
      let sxx = 0, syy = 0, sxy = 0;
      for (let k = 0; k < n; k++) {
        const dx = list[k] % w - mx, dy = ((list[k] / w) | 0) - my;
        sxx += dx * dx; syy += dy * dy; sxy += dx * dy;
      }
      let th = 0.5 * Math.atan2(2 * sxy, sxx - syy);
      th = Math.max(-1.1, Math.min(1.1, th)); // steep for boots and spines (Italy, Chile), never on end
      const ax = Math.cos(th), ay = Math.sin(th);
      // thickness and centre line per unit step along the axis
      let umin = Infinity, umax = -Infinity;
      for (let k = 0; k < n; k++) {
        const u = (list[k] % w - mx) * ax + (((list[k] / w) | 0) - my) * ay;
        if (u < umin) umin = u; if (u > umax) umax = u;
      }
      const B = Math.floor(umax - umin) + 1;
      const lo = new Float32Array(B).fill(Infinity), hi = new Float32Array(B).fill(-Infinity);
      for (let k = 0; k < n; k++) {
        const dx = list[k] % w - mx, dy = ((list[k] / w) | 0) - my;
        const b = Math.floor(dx * ax + dy * ay - umin), v = -dx * ay + dy * ax;
        if (v < lo[b]) lo[b] = v; if (v > hi[b]) hi[b] = v;
      }
      let tmax = 0;
      for (let b = 0; b < B; b++) if (hi[b] - lo[b] > tmax) tmax = hi[b] - lo[b];
      // longest run of bins that are reasonably thick: the body of the piece, not its spits
      let best = [0, -1], run = -1;
      for (let b = 0; b <= B; b++) {
        const ok = b < B && hi[b] - lo[b] >= tmax * 0.22;
        if (ok && run < 0) run = b;
        if (!ok && run >= 0) { if (b - 1 - run > best[1] - best[0]) best = [run, b - 1]; run = -1; }
      }
      const [b0, b1] = best, span = b1 - b0 + 1;
      if (span < 6) return null;
      // quadratic centre line v(u) fitted through the run (weighted by thickness)
      let s0 = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, t0 = 0, t1 = 0, t2 = 0, thick = [];
      for (let b = b0; b <= b1; b++) {
        const u = b - (b0 + b1) / 2, v = (lo[b] + hi[b]) / 2, wt = hi[b] - lo[b] + 1;
        s0 += wt; s1 += wt * u; s2 += wt * u * u; s3 += wt * u ** 3; s4 += wt * u ** 4;
        t0 += wt * v; t1 += wt * v * u; t2 += wt * v * u * u; thick.push(hi[b] - lo[b] + 1);
      }
      // solve [s0 s1 s2; s1 s2 s3; s2 s3 s4] c = [t0 t1 t2]
      const det3 = (a, b, c, d, e, f, g2, h2, i2) => a * (e * i2 - f * h2) - b * (d * i2 - f * g2) + c * (d * h2 - e * g2);
      const D = det3(s0, s1, s2, s1, s2, s3, s2, s3, s4);
      let c0 = t0 / s0, c1 = 0, c2 = 0;
      if (Math.abs(D) > 1e-6) {
        c0 = det3(t0, s1, s2, t1, s2, s3, t2, s3, s4) / D;
        c1 = det3(s0, t0, s2, s1, t1, s3, s2, t2, s4) / D;
        c2 = det3(s0, s1, t0, s1, s2, t1, s2, s3, t2) / D;
      }
      // keep the bend gentle: at most ~a sixth of the run's half-length of sag
      c1 = Math.max(-0.3, Math.min(0.3, c1)); // the axis carries the tilt; the fit only bends
      const half = span / 2, sag = c2 * half * half, maxSag = half * 0.16;
      if (Math.abs(sag) > maxSag) c2 *= maxSag / Math.abs(sag);
      thick.sort((a, b) => a - b);
      const tMed = thick[thick.length >> 1];
      // size in full-res map pixels: fit 80% of the run's length and about half its thickness
      const ADV = 1.25; // letter advance in ems (Press Start 2P is 1em wide, plus spacing)
      let size = Math.min((span * 0.8 * S) / (text.length * ADV), tMed * S * 0.5, 48);
      size = Math.floor(size / 2) * 2;
      if (size < 8) return null;
      // glyph centres along the curve, in full-res map pixels
      const uc = (b0 + b1) / 2 + umin, total = (text.length * ADV * size) / S;
      const glyphs = [], step = (ADV * size) / S;
      // walk the curve by arc length so letters stay evenly spaced where it bends
      const at = u => [c0 + c1 * u + c2 * u * u, c1 + 2 * c2 * u];
      let u = -total / 2 / Math.sqrt(1 + c1 * c1);
      for (let i = 0; i < text.length; i++) {
        const uMid = u + step / 2 / Math.sqrt(1 + at(u)[1] ** 2);
        const [v, dv] = at(uMid);
        u += step / Math.sqrt(1 + at(uMid)[1] ** 2);
        const bx = mx + (uc + uMid) * ax - v * ay, by = my + (uc + uMid) * ay + v * ax;
        glyphs.push([text[i], (bx + 0.5) * S, (by + 0.5) * S, th + Math.atan(dv)]);
      }
      return renderName(glyphs, size);
    }

    function renderName(glyphs, size) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [, x, y] of glyphs) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const m = size; // margin for rotated glyphs
      x0 = Math.floor(x0 - m); y0 = Math.floor(y0 - m); x1 = Math.ceil(x1 + m); y1 = Math.ceil(y1 + m);
      const c = document.createElement("canvas");
      c.width = x1 - x0; c.height = y1 - y0;
      const g2 = c.getContext("2d");
      g2.font = size + 'px "Press Start 2P", monospace';
      g2.textAlign = "center"; g2.textBaseline = "middle"; g2.fillStyle = "#000";
      for (const [ch, x, y, a] of glyphs) {
        g2.save(); g2.translate(x - x0, y - y0); g2.rotate(a); g2.fillText(ch, 0, 0); g2.restore();
      }
      // hard edges: the map is pixel art, so no anti-aliased fringes
      const img = g2.getImageData(0, 0, c.width, c.height), d = img.data;
      for (let k = 3; k < d.length; k += 4) d[k] = d[k] >= 110 ? 255 : 0;
      g2.putImageData(img, 0, 0);
      return { canvas: c, x: x0, y: y0 };
    }
  }

  // Small top-down aircraft, facing east.
  const PLANE = [".#....", ".##...", "######", ".##...", ".#...."];

  // London, Paris, Berlin, Rome, Moscow, Tokyo, Washington
  const CAPITALS = [[-0.1, 51.5], [2.35, 48.86], [13.4, 52.52], [12.5, 41.9], [37.6, 55.75], [139.7, 35.7], [-77.0, 38.9]]
    .map(([lon, lat]) => [(lon + 180) * PX_PER_DEG, (WM.latTop - lat) * PX_PER_DEG]); // pre-projected to map pixels

  // Returns a controller: pause, settings, picking, highlight and panning (see bottom of start()).
  function start(screen, onChange) {
    // validate the visible context before doing the expensive map build
    const ctx = screen.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("2D canvas not available");
    const owner = decodeOwner();
    let map;
    // province and state lines are deflated in worldmap.js: inflate first (a few ms), then paint the map
    // once. Until then the screen shows open ocean; without DecompressionStream the map has no lines.
    if (WM.lines && window.DecompressionStream) {
      map = document.createElement("canvas");
      map.width = map.height = 1;
      const g = map.getContext("2d"); g.fillStyle = "#183452"; g.fillRect(0, 0, 1, 1);
      const bytes = Uint8Array.from(atob(WM.lines), c => c.charCodeAt(0));
      new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer()
        .then(buf => new Uint8Array(buf), () => null)
        .then(lines => {
          if (destroyed) return;
          try { map = build(owner, lines && lines.length === W * H ? lines : null).canvas; }
          catch (e) { console.error("Map paint failed", e); return; } // keep the ocean placeholder
          force = true; draw();
        });
    } else map = build(owner).canvas;
    let destroyed = false;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const SPEED_CSS = 20; // on-screen CSS pixels per second, same feel at every scale and DPR
    let scale = 1, offset = 0, last = performance.now(), paused = motionQuery.matches;
    // settings + screen-driven state
    let speedMul = 1, showCapitals = true, showPlanes = true, autoScroll = true, ambient = true;
    const highlightCache = new Map(), centreCache = new Map();
    let panDrawQueued = 0;
    // Rough centre of a nation (lon, lat); averages on the unit circle so date-line nations work.
    function computeCentre(id) {
      let sy = 0, n = 0, ax = 0, ay = 0;
      for (let i = 0; i < owner.length; i++) {
        if (owner[i] !== id) continue;
        const t = ((i % W) / W) * Math.PI * 2;
        ax += Math.cos(t); ay += Math.sin(t); sy += (i / W) | 0; n++;
      }
      if (!n) return null;
      let t = Math.atan2(ay, ax); if (t < 0) t += Math.PI * 2;
      return [(t / (Math.PI * 2)) * 360 - 180, WM.latTop - (sy / n) / PX_PER_DEG];
    }
    let highlightLabel = null; // { text, lon, lat } drawn at the selected nation
    let focusFx = 0.5, focusFy = 0.5; // where in the viewport (0..1) a panned-to point should land
    let fontReady = !document.fonts;   // set once the pixel font has loaded
    let areas = null, focusLat = 42, panTarget = null, highlightCanvas = null;
    let names = [], highlightId = -1, selectedNameShown = false; // curved country names
    const plane = { on: false, dir: 1, x: 0, y: 0, vx: 0, vy: 0, trail: [], nextAt: 9000, lastTrail: 0, endAt: 0 };
    let animMs = 0, force = true, lastOx = 0, lastOys = 0, lastW = 0, lastBeat = 0, ready = false, rafId = 0;

    // The canvas runs at full device resolution and the map is drawn scaled up by an integer
    // factor, so the scroll can advance one *device* pixel at a time (smooth) while the art stays crisp.
    let viewW = 0, viewH = 0, dpr = 1; // visible area in map pixels
    function resize(redraw = true) {
      const centre = viewW ? offset + viewW / 2 : null; // keep centre longitude stable
      dpr = Math.min(2, window.devicePixelRatio || 1); // decorative canvas: cap backing store on very high-DPR screens
      screen.width = Math.round(window.innerWidth * dpr);
      screen.height = Math.round(window.innerHeight * dpr);
      // about two screen pixels per map pixel (chunky, HOI4-like zoom), never leaving a gap above/below the map
      scale = Math.max(Math.ceil(screen.height / H), Math.round(ZOOM * dpr));
      viewW = screen.width / scale; viewH = screen.height / scale;
      ctx.imageSmoothingEnabled = false;
      if (centre !== null) offset = (((centre - viewW / 2) % W) + W) % W;
      force = true;
      if (ready && redraw) draw();
    }
    // While animating, a resize is applied at the start of the next animation frame (then drawn once).
    // While paused, it is applied and drawn in its own frame.
    let resizeQueued = 0, resizePending = false;
    const onResize = () => {
      if (rafId) { resizePending = true; return; }
      if (!resizeQueued) resizeQueued = requestAnimationFrame(() => { resizeQueued = 0; resize(); });
    };
    window.addEventListener("resize", onResize);
    resize();
    offset = ((W / 2 + 15 * PX_PER_DEG - viewW * 0.6) % W + W) % W; // open on Europe

    const wrap = v => ((v % W) + W) % W;

    function draw() {
      if (destroyed) return;
      const SW = W * scale; // one full map width in device pixels
      const ox = Math.round(offset * scale);
      const focusY = (WM.latTop - focusLat) * PX_PER_DEG; // default ~32N keeps Europe..North Africa centred
      const oy = viewTop(focusY);
      const oys = Math.round(oy * scale);
      // only redraw when the visible image actually moved by a device pixel
      const tick = ambient ? Math.floor(animMs / 700) : -1; // no blinking off the title screen
      const beat = tick % CAPITALS.length; // frozen clock while paused keeps the exact visible state
      if (plane.on) force = true; // the aircraft moves every frame while it is visible
      if (!force && ox === lastOx && oys === lastOys && screen.width === lastW && beat === lastBeat) return;
      force = false; lastOx = ox; lastOys = oys; lastW = screen.width; lastBeat = beat;

      if (oys < 0 || oys + screen.height > H * scale) {
        ctx.fillStyle = "#183452"; ctx.fillRect(0, 0, screen.width, screen.height);
        // continue the 15-degree grid into the open ocean beyond the map edge
        const G = 15 * PX_PER_DEG * scale, base = (WM.latTop % 15) * PX_PER_DEG * scale - oys;
        ctx.fillStyle = "rgba(255,255,255,0.035)";
        for (let y = base - Math.ceil(base / G) * G; y < screen.height; y += G)
          if (y < -oys || y > H * scale - oys) ctx.fillRect(0, Math.round(y), screen.width, scale);
        for (let x = ((-ox % G) + G) % G; x < screen.width; x += G) {
          if (oys < 0) ctx.fillRect(Math.round(x), 0, scale, -oys);
          const bottom = H * scale - oys;
          if (bottom < screen.height) ctx.fillRect(Math.round(x), bottom, scale, screen.height - bottom);
        }
      }
      for (let x = -ox; x < screen.width; x += SW) ctx.drawImage(map, x, -oys, SW, H * scale);
      if (oys <= 0) { // feather the map's top (Arctic) edge whenever it is on screen
        const g = ctx.createLinearGradient(0, -oys, 0, -oys + 10 * scale);
        g.addColorStop(0, "rgba(24,52,82,1)"); g.addColorStop(1, "rgba(24,52,82,0)");
        ctx.fillStyle = g; ctx.fillRect(0, -oys, screen.width, 10 * scale);
      }
      selectedNameShown = false;
      if (names.length) drawNames(ox, oys, SW);
      if (highlightCanvas) {
        const hc = highlightCanvas, hx = hc.x * scale, hy = hc.y * scale - oys, hw = hc.canvas.width * scale, hh = hc.canvas.height * scale;
        for (let x = -ox - SW; x < screen.width; x += SW)
          if (x + hx + hw > 0 && x + hx < screen.width) ctx.drawImage(hc.canvas, x + hx, hy, hw, hh);
      }
      if (highlightCanvas && highlightLabel && !selectedNameShown) drawLabel(ox, oys, SW); // plate only when no painted name is in view
      if (plane.on) drawPlane(ox, oys, SW);
      // capitals of the major powers: small steel squares with a dark rim, blinking slowly
      if (showCapitals) {
        // staggered blink: each capital dims on its own beat, never all at once
        for (let ci = 0; ci < CAPITALS.length; ci++) {
          if (tick >= 0 && (tick + ci) % CAPITALS.length === 0) continue;
          const [mx, my] = CAPITALS[ci];
          for (let x = Math.round(mx * scale) - ox - SW; x < screen.width + SW; x += SW) {
            if (x < -4 * scale || x > screen.width) continue;
            const y = Math.round(my * scale) - oys;
            ctx.fillStyle = "#0b0b0b"; ctx.fillRect(x - scale, y - scale, scale * 3, scale * 3);
            ctx.fillStyle = "#e9eef2"; ctx.fillRect(x, y, scale, scale);
          }
        }
      }
    }

    // nation name plate on the map: pixel font, dark plate, brass rim.
    // Metrics are cached per text/size/font-readiness; the border is a whole number of backing pixels.
    let labelMetrics = null;
    function labelLayout(text) {
      const px = Math.round(8 * dpr) * Math.max(1, Math.round(scale / (2 * dpr))); // crisp multiple of 8px
      const key = text + "|" + px + "|" + fontReady;
      if (!labelMetrics || labelMetrics.key !== key) {
        ctx.font = px + 'px "Press Start 2P", monospace';
        const w = Math.ceil(ctx.measureText(text).width);
        const pad = Math.round(px * 0.6), rim = Math.max(1, Math.round(dpr));
        labelMetrics = { key, px, w, pad, rim, font: ctx.font };
      }
      return labelMetrics;
    }
    // top of the view in map pixels for a focus row; Play on phones (off-centre focus) may show
    // some open ocean past the map edges. draw() and drag share these bounds.
    function viewBounds() {
      const slack = focusFy === 0.5 ? 0 : viewH * 0.35;
      return [-slack, H - viewH + slack];
    }
    function viewTop(focusY) {
      const [lo, hi] = viewBounds();
      return Math.max(lo, Math.min(hi, focusY - viewH * focusFy));
    }
    function drawLabel(ox, oys, SW) {
      const { text, lon, lat } = highlightLabel;
      const { px, w, pad, rim, font } = labelLayout(text);
      const bw = w + pad * 2, bh = px + pad * 2;
      const mx = Math.round((lon + 180) * PX_PER_DEG * scale) - ox, my = Math.round((WM.latTop - lat) * PX_PER_DEG * scale) - oys;
      const ly = my + Math.round(px * 1.4);
      for (let x = ((mx % SW) + SW) % SW - SW; x < screen.width + SW; x += SW) {
        const lx = x - Math.round(w / 2) - pad;
        if (lx > screen.width || lx + bw < 0) continue; // off-screen copies cost nothing
        ctx.fillStyle = "#0b0b0b"; ctx.fillRect(lx - 2 * rim, ly - 2 * rim, bw + 4 * rim, bh + 4 * rim);
        ctx.fillStyle = "#c9a45a"; ctx.fillRect(lx, ly, bw, bh);
        ctx.fillStyle = "#0b0b0b"; ctx.fillRect(lx + rim, ly + rim, bw - 2 * rim, bh - 2 * rim);
        ctx.font = font; ctx.fillStyle = "#e9eef2"; ctx.textBaseline = "top";
        ctx.fillText(text, lx + pad, ly + pad);
      }
    }
    // when the pixel font finishes loading, re-measure and redraw once (even if the map is idle)
    document.fonts?.ready.then(() => { fontReady = true; if (destroyed) return; labelMetrics = null; force = true; draw(); });
    // curved country names: built once the pixel font is loaded, off the first paint's critical path
    const makeNames = () => {
      if (destroyed) return;
      names = buildNames(owner);
      force = true; draw();
    };
    (document.fonts ? document.fonts.load('16px "Press Start 2P"').catch(() => {}) : Promise.resolve())
      .then(() => setTimeout(makeNames, 0));
    function drawNames(ox, oys, SW) {
      ctx.globalAlpha = 0.42;
      selectedNameShown = false;
      for (const nm of names) {
        const nx = nm.x * scale, ny = nm.y * scale - oys, nw = nm.canvas.width * scale, nh = nm.canvas.height * scale;
        if (ny > screen.height || ny + nh < 0) continue;
        for (let x = -ox - SW; x < screen.width; x += SW)
          if (x + nx + nw > 0 && x + nx < screen.width) {
            ctx.drawImage(nm.canvas, x + nx, ny, nw, nh);
            if (nm.id === highlightId) selectedNameShown = true;
          }
      }
      ctx.globalAlpha = 1;
    }

    function drawPlane(ox, oys, SW) {
      // dotted contrail, fading with age
      for (const p of plane.trail) {
        const a = Math.max(0, 1 - (animMs - p.t) / 6000);
        if (a <= 0) continue;
        ctx.fillStyle = "rgba(233,238,242," + (0.55 * a) + ")";
        const sx = ((Math.round(p.x * scale) - ox) % SW + SW) % SW, sy = Math.round(p.y * scale) - oys;
        for (let x = sx - SW; x < screen.width; x += SW) ctx.fillRect(x, sy, scale, scale);
      }
      const sx = ((Math.round(plane.x * scale) - ox) % SW + SW) % SW, sy = Math.round(plane.y * scale) - oys;
      for (let x = sx - SW; x < screen.width; x += SW) {
        if (x < -8 * scale || x > screen.width) continue;
        for (const [col, dy] of [["#0b0b0b", scale], ["#e9eef2", 0]]) {
          ctx.fillStyle = col;
          for (let r = 0; r < PLANE.length; r++)
            for (let c = 0; c < PLANE[r].length; c++)
              if (PLANE[r][c] === "#") ctx.fillRect(x + (plane.dir > 0 ? c - 3 : 2 - c) * scale, sy + (r - 2) * scale + dy, scale, scale);
        }
      }
    }

    // An aircraft crosses the visible map every so often, leaving a dotted contrail.
    function stepPlane(dt) {
      if (!plane.on) {
        if (!showPlanes || animMs < plane.nextAt) return;
        const top = (WM.latTop - focusLat) * PX_PER_DEG - viewH / 2;
        const dir = Math.random() < 0.5 ? 1 : -1, span = Math.min(viewW, W) + 24;
        const speed = 26 + Math.random() * 10;
        Object.assign(plane, {
          on: true, dir, x: wrap(dir > 0 ? offset - 12 : offset + Math.min(viewW, W) + 12),
          y: Math.max(12, top + viewH * (0.25 + Math.random() * 0.5)),
          vx: dir * speed, vy: (Math.random() - 0.5) * 4, trail: [], lastTrail: animMs,
          endAt: animMs + (span / speed) * 1000, // lifetime: exactly one crossing of the visible map
        });
        return;
      }
      plane.x = wrap(plane.x + plane.vx * dt);
      plane.y += plane.vy * dt;
      if (animMs - plane.lastTrail > 220) { plane.trail.push({ x: plane.x - 3 * plane.dir, y: plane.y, t: animMs }); plane.lastTrail = animMs; }
      if (plane.trail.length > 40) plane.trail.shift();
      if (animMs >= plane.endAt) {
        plane.on = false; plane.trail = [];
        plane.nextAt = animMs + 25000 + Math.random() * 30000;
        force = true;
      }
    }

    function frame(now) {
      rafId = 0;
      if (resizePending) { resizePending = false; resize(false); } // size first, then the single draw below
      if (paused) { if (!rafId) draw(); return; } // pause takes effect immediately, even for a queued frame
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      animMs += dt * 1000;
      if (panTarget !== null) {
        // ease toward the target along the shortest way round the globe
        let d = panTarget - offset; if (d > W / 2) d -= W; if (d < -W / 2) d += W;
        if (Math.abs(d) < 0.5) { offset = wrap(panTarget); panTarget = null; }
        else offset = wrap(offset + d * Math.min(1, dt * 4));
        force = true;
      } else if (autoScroll) {
        offset = wrap(offset + (SPEED_CSS * speedMul * dpr / scale) * dt);
      }
      if (ambient) stepPlane(dt);
      draw();
      // nothing left that can move: stop scheduling frames until something wakes the loop
      if (!autoScroll && panTarget === null && !plane.on && (!ambient || (!showPlanes && !showCapitals))) return;
      rafId = requestAnimationFrame(frame);
    }
    // restart the frame loop if it went idle (no-op while paused or already running)
    function wake() {
      if (destroyed || paused || rafId) return;
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    }
    function setPaused(v) {
      if (destroyed) return; // a destroyed controller can never restart the loop
      paused = v;
      if (paused) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        if (panTarget !== null) { offset = wrap(panTarget); panTarget = null; force = true; draw(); }
        if (resizePending) { resizePending = false; resize(); } // don't lose a resize that was waiting on the loop
      } else if (!rafId) {
        // fold a queued paused-mode resize into the loop so it applies before the single draw
        if (resizeQueued) { cancelAnimationFrame(resizeQueued); resizeQueued = 0; resizePending = true; }
        last = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    }

    ready = true;
    draw();
    setPaused(paused);

    // Rule: until the user touches the pause control, follow the OS reduced-motion setting.
    // Once they choose (pause OR resume), their choice wins over later OS changes.
    let userChoice = null;
    const onMotion = e => { if (userChoice === null) { setPaused(e.matches); onChange?.(); } };
    motionQuery.addEventListener?.("change", onMotion);
    return {
      setPaused(v) { userChoice = v; setPaused(v); },
      // Return control to the OS reduced-motion preference.
      setMotionAuto() { userChoice = null; setPaused(motionQuery.matches); },
      // Apply several settings with a single redraw.
      configure({ speed, capitals, planes } = {}) {
        if (speed !== undefined) speedMul = speed;
        if (capitals !== undefined) showCapitals = capitals;
        if (planes !== undefined) { showPlanes = planes; if (!planes) { plane.on = false; plane.trail = []; } }
        force = true; draw(); wake();
      },
      isPaused() { return paused; },
      // --- settings ---
      // --- screens ---
      setAutoScroll(v) { autoScroll = v; wake(); },
      // Title-screen ambience: blinking capitals and aircraft. Off elsewhere so the loop can idle.
      setAmbient(v) { if (ambient !== v) { ambient = v; force = true; draw(); wake(); } },
      // Nation id under a viewport point (CSS px), or -1 for sea/ice.
      pick(clientX, clientY) {
        const mx = Math.floor(wrap((clientX * dpr + lastOx) / scale));
        const my = Math.floor((clientY * dpr + lastOys) / scale);
        if (my < 0 || my >= H) return -1;
        const o = owner[my * W + mx];
        return o >= 0 ? o : -1;
      },
      setHighlight(id, label) {
        highlightLabel = id >= 0 && label ? { text: String(label.text).toUpperCase(), lon: label.lon, lat: label.lat } : null;
        if (id >= 0 && !highlightCache.has(id)) {
          highlightCache.set(id, buildHighlight(owner, id));
          // keep at most 2 overlays (cropped to each nation); drop the oldest
          if (highlightCache.size > 2) highlightCache.delete(highlightCache.keys().next().value);
        }
        highlightCanvas = id >= 0 ? highlightCache.get(id) : null;
        highlightId = id;
        force = true; draw();
      },
      // Centre the view on a longitude/latitude (eased while animating, instant while paused).
      // fx/fy: viewport fractions for the target point (e.g. the gap between the Play panels)
      panTo(lon, lat, fx = 0.5, fy = 0.5) {
        focusFx = fx; focusFy = fy;
        if (lat !== undefined) focusLat = lat; // draw() constrains the final viewport, not the target
        const target = wrap((lon + 180) * PX_PER_DEG - viewW * focusFx);
        if (paused) { offset = target; panTarget = null; force = true; draw(); }
        else { panTarget = target; wake(); }
      },
      resetView() { focusLat = 42; focusFx = focusFy = 0.5; panTarget = null; force = true; draw(); },
      // Rough centre of a nation (lon, lat); averages on the unit circle so date-line nations work.
      centreOf(id) {
        if (centreCache.has(id)) return centreCache.get(id);
        const c = computeCentre(id);
        centreCache.set(id, c);
        return c;
      },
      // Drag the map by a number of CSS pixels (positive = content moves right).
      panBy(dxCss, dyCss = 0) {
        if (destroyed) return;
        panTarget = null;
        offset = wrap(offset - (dxCss * dpr) / scale);
        // vertical: start from where the view actually is (focusLat may be outside the reachable range,
        // e.g. after selecting New Zealand), move by the drag, and keep it inside the same bounds as draw()
        const [lo, hi] = viewBounds();
        const top = viewTop((WM.latTop - focusLat) * PX_PER_DEG) - (dyCss * dpr) / scale;
        const clamped = Math.max(lo, Math.min(hi, top));
        focusLat = WM.latTop - (clamped + viewH * focusFy) / PX_PER_DEG;
        force = true;
        // the running loop redraws next frame; while paused, schedule one coalesced draw
        if (!rafId && !panDrawQueued) panDrawQueued = requestAnimationFrame(() => { panDrawQueued = 0; draw(); });
      },
      areaOf(id) { if (!areas) { areas = new Uint32Array(WM.nations.length); for (const o of owner) if (o >= 0) areas[o]++; } return Math.round((areas[id] || 0) * (3 / PX_PER_DEG) ** 2); }, // in 3 px/deg units (stats were calibrated there)
      nationIndex(name) { return WM.nations.findIndex(n => n[0] === name); },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0; paused = true; destroyed = true;
        if (resizeQueued) cancelAnimationFrame(resizeQueued);
        if (panDrawQueued) cancelAnimationFrame(panDrawQueued);
        resizeQueued = panDrawQueued = 0;
        window.removeEventListener("resize", onResize);
        motionQuery.removeEventListener?.("change", onMotion);
      },
    };
  }

  window.PixelMap = { start };
})();
