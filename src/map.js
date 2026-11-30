// Draws the pixel world map (tiles in assets/map, owners in src/worldmap.js) scrolling around the globe.
(function () {
  const WM = window.WORLDMAP;
  const PX_PER_DEG = WM.pxPerDeg;
  const W = WM.width, H = WM.height;
  // lon/lat <-> map pixels. The bundled map is a plain lon/lat grid; an imported HOI4 map
  // (tools/import_hoi4.py) carries a fitted Miller-style projection in WM.proj.
  const PJ = WM.proj, RAD = Math.PI / 180;
  const toX = lon => PJ ? (lon - PJ.lon0) * W / PJ.sx : (lon + 180) * PX_PER_DEG;
  const toY = lat => PJ ? PJ.y0 - PJ.k * 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * RAD)) : (WM.latTop - lat) * PX_PER_DEG;
  const lonOf = x => PJ ? PJ.lon0 + x * PJ.sx / W : x / PX_PER_DEG - 180;
  const latOf = y => PJ ? (2.5 * Math.atan(Math.exp((PJ.y0 - y) / PJ.k / 1.25)) - 0.625 * Math.PI) / RAD : WM.latTop - y / PX_PER_DEG;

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

  // Overlay for one region: translucent fill plus a bright 1px border, cropped to its bounds.
  // grid holds one id per cell; shift > 0 means a coarser grid (a cell covers 2^shift map pixels).
  function buildHighlight(grid, id, shift = 0, fill = 34) {
    const gw = W >> shift, gh = H >> shift;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < gh; y++) {
      const row = y * gw;
      for (let x = 0; x < gw; x++)
        if (grid[row + x] === id) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
    }
    if (x1 < 0) return null;
    x0 <<= shift; y0 <<= shift; x1 = ((x1 + 1) << shift) - 1; y1 = Math.min(H - 1, ((y1 + 1) << shift) - 1);
    const cell = (x, y) => grid[(Math.min(gh - 1, Math.max(0, y >> shift))) * gw + ((((x % W) + W) % W) >> shift)];
    if (x1 < 0) return null;
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
    const c = document.createElement("canvas");
    c.width = cw; c.height = ch;
    const g = c.getContext("2d");
    const img = g.createImageData(cw, ch), d = img.data;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        if (cell(x, y) !== id) continue;
        const edge = cell(x + 1, y) !== id || cell(x - 1, y) !== id || cell(x, y + 1) !== id || cell(x, y - 1) !== id;
        const k = ((y - y0) * cw + (x - x0)) * 4;
        d[k] = d[k + 1] = d[k + 2] = 255;
        d[k + 3] = edge ? 235 : fill; // light tint keeps the provinces readable
      }
    g.putImageData(img, 0, 0);
    return { canvas: c, x: x0, y: y0 };
  }

  // ---------- curved country names (HOI4-style), painted along each landmass ----------
  // Works on a 4x downsampled owner grid: every connected piece of a nation that is big enough
  // gets its name bent along the piece's long axis, sized to fit its length and thickness.
  // Each name is rendered once into a small sprite (pixel font, hard alpha) in map pixels.
  // labels: optional Map(nation id -> text) - a new government's name; falls back to the short name when it won't fit
  // A piece whose land, label and font are unchanged since the last build keeps its sprite (a re-flow after a few
  // provinces change hands redraws only the names there).
  let nameMemo = new Map();
  function buildNames(owner, labels, nations = WM.nations) {
    const S = 4, w = Math.floor(W / S), h = Math.floor(H / S);
    const memo = new Map(), font = !document.fonts || document.fonts.check('8px "Press Start 2P"') ? 1 : 0;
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
      const own = labels && labels.get(id);
      // a long government name may use smaller letters; if it still won't fit, the short name
      const short = nations[id]?.[0];
      if (!short) continue;
      let hash = 2166136261;
      for (let k = 0; k < n; k++) hash = Math.imul(hash ^ list[k], 16777619);
      const key = id + ":" + n + ":" + (hash >>> 0) + ":" + font + ":" + short + ":" + (own || "");
      if (nameMemo.has(key)) { const was = nameMemo.get(key); memo.set(key, was); if (was) out.push(was); continue; }
      // too long: "Socialist Republic of Germany" -> "Socialist Germany" (its leading adjective + the short name)
      const first = own && own.split(" ")[0];
      const compact = first && /(ist|ian|ic|al|ese|ish|ary|ive)$/i.test(first) && !own.toLowerCase().startsWith(short.toLowerCase()) ? first + " " + short : null;
      const spec = (own && layoutName(list, n, w, own.toUpperCase(), 6)) || (compact && layoutName(list, n, w, compact.toUpperCase(), 6))
        || layoutName(list, n, w, short.toUpperCase());
      if (spec) { spec.id = id; out.push(spec); }
      memo.set(key, spec || null);
    }
    nameMemo = memo;
    return out;

    function layoutName(list, n, w, text, minSize = 8) {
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
        const ok = b < B && hi[b] - lo[b] >= tmax * 0.15;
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
      let size = Math.min((span * 0.8 * S) / (text.length * ADV), tMed * S * 0.5, 32);
      size = Math.floor(size / 2) * 2;
      if (size < minSize) return null;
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
      const g2 = c.getContext("2d", { willReadFrequently: true }); // read back below: a CPU canvas, no GPU round trip
      g2.font = size + 'px "Press Start 2P", monospace';
      g2.textAlign = "center"; g2.textBaseline = "middle"; g2.fillStyle = "#000";
      for (const [ch, x, y, a] of glyphs) {
        g2.save(); g2.translate(x - x0, y - y0); g2.rotate(a); g2.fillText(ch, 0, 0); g2.restore();
      }
      // hard edges (pixel art): off-white glyphs with a 1px dark outline, readable on any country colour
      const img = g2.getImageData(0, 0, c.width, c.height), d = img.data, cw = c.width, ch = c.height;
      const on = new Uint8Array(cw * ch);
      for (let k = 0; k < on.length; k++) on[k] = d[k * 4 + 3] >= 110 ? 1 : 0;
      for (let y = 0; y < ch; y++)
        for (let x = 0; x < cw; x++) {
          const k = y * cw + x, o = k * 4;
          if (on[k]) { d[o] = 236; d[o + 1] = 232; d[o + 2] = 218; d[o + 3] = 255; continue; }
          const edge = (x > 0 && on[k - 1]) || (x < cw - 1 && on[k + 1]) || (y > 0 && on[k - cw]) || (y < ch - 1 && on[k + cw]);
          if (edge) { d[o] = 14; d[o + 1] = 16; d[o + 2] = 20; d[o + 3] = 255; } else d[o + 3] = 0;
        }
      g2.putImageData(img, 0, 0);
      return { canvas: c, x: x0, y: y0 };
    }
  }

  // Small top-down aircraft, facing east.
  const PLANE = [".#....", ".##...", "######", ".##...", ".#...."];


  // Returns a controller: pause, settings, picking, highlight and panning (see bottom of start()).
  function start(screen, onChange) {
    // validate the visible context before doing the expensive map build. Transparent: with the GPU painter
    // (src/mapgl.js) the base of the map is drawn on a WebGL canvas underneath and this one carries the marks.
    const ctx = screen.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("2D canvas not available");
    const owner = decodeOwner();
    // the painted map comes as tiles (assets/map/<col>_<row>.png, made by tools/build_worldmap.py);
    // only tiles in or next to the view are requested. Missing tiles show open ocean until they arrive.
    const T = WM.tiles, tiles = new Array(T.cols * T.rows).fill(null);
    function tile(c, r) {
      const k = r * T.cols + c;
      let t = tiles[k];
      if (!t) {
        t = tiles[k] = new Image();
        t.decoding = "async";
        t.onload = () => { if (!destroyed) { force = true; draw(); } };
        t.onerror = () => { tiles[k] = null; }; // retried the next time it is in view
        t.src = (T.base || "assets/map/") + c + "_" + r + ".png";
      }
      return t.complete && t.naturalWidth ? t : null;
    }
    let overview = null;
    function overviewImage() {
      if (!overview) {
        overview = new Image();
        overview.decoding = "async";
        overview.onload = () => { if (!destroyed) { force = true; draw(); } };
        overview.onerror = () => { overview = null; };
        overview.src = (T.base || "assets/map/") + "overview.png";
      }
      return overview.complete && overview.naturalWidth ? overview : null;
    }
    let destroyed = false;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const SPEED_CSS = 20; // on-screen CSS pixels per second, same feel at every scale and DPR
    let scale = 1, offset = 0, last = performance.now(), paused = motionQuery.matches;
    // settings + screen-driven state
    let speedMul = 1, showPlanes = true, autoScroll = true, ambient = true;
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
      return [lonOf((t / (Math.PI * 2)) * W), latOf(sy / n)];
    }
    let highlightLabel = null; // { text, lon, lat } drawn at the selected nation
    let focusFx = 0.5, focusFy = 0.5; // where in the viewport (0..1) a panned-to point should land
    let fontReady = !document.fonts;   // set once the pixel font has loaded
    let areas = null, focusLat = 42, panTarget = null, highlightCanvas = null;
    let names = [], highlightId = -1, selectedNameShown = false; // curved country names
    let campaignNations = WM.nations;
    let stateGrid = null, stateShift = 0, stateHighlight = null, stateOverlay = null, mapPins = [], mapMarks = [], mapUnits = [], mapPlans = [], plansSig = "", unitHits = [], mapWeather = [], mapRails = [], baseFilter = "none"; // campaign: per-pixel states and the clicked one
    let stateCentres = null; // state index -> [lon, lat], filled on first use
    const zoomHooks = []; // told when the zoom step changes (the campaign re-groups its counters)
    let provGrid = null, provShift = 1, provLand = 65535, provBox = null, namesTimer = 0; // campaign: per-pixel provinces (the armies' map)
    let provinceStates = null, provinceStateBox = null; // full-resolution provinces also give exact state membership
    // land that changed hands: one repainted patch canvas per map tile (reused, so it never piles up), drawn over the tiles
    let ownerPatches = new Map(), ownerDirty = false, patchGen = 0, owner0 = null, patchDraw = 0;
    // who holds each land province now (the campaign's armies)
    let provOwnerFn = null;
    // ---- the GPU painter (src/mapgl.js): tiles, recoloured land, map-mode colours and highlights in one shader pass.
    // Without WebGL (or after a lost context, or Options > Map drawing: Classic) the 2D path below draws them.
    let G = null, glOn = false;
    let overlaySrc = null;   // the map mode's colours { kind: "state" | "prov", colours } (either painter can draw them)
    let stateHlIndex = 0;    // the selected / hovered state
    let stateBox = null;     // each state's box on the state grid (a change never scans the world)
    const changedRects = []; // land repainted since 1936 [x, y, w, h]: the 2D painter rebuilds its patches from these
    function noteChanged(x, y, w, h) {
      changedRects.push([x, y, w, h]);
      if (changedRects.length > 256) { // many small changes: merge them into fewer, larger ones
        changedRects.sort((a, b) => a[0] - b[0]);
        const merged = [];
        for (let i = 0; i < changedRects.length; i += 8) {
          const g = changedRects.slice(i, i + 8);
          const x0 = Math.min(...g.map(r => r[0])), y0 = Math.min(...g.map(r => r[1]));
          merged.push([x0, y0, Math.max(...g.map(r => r[0] + r[2])) - x0, Math.max(...g.map(r => r[1] + r[3])) - y0]);
        }
        changedRects.length = 0; changedRects.push(...merged);
      }
    }
    const glNations = () => campaignNations.map(n => n[1]);
    function ensureOwnerTex() {
      if (!glOn || G.ownersStarted()) return;
      if (!owner0) owner0 = decodeOwner();
      G.setOwners(owner, owner0, grainAt);
    }
    function startGL() {
      if (!window.PixelMapGL) return false;
      let g = null;
      try { g = window.PixelMapGL.create(W, H); } catch (e) { console.warn("WebGL map painter unavailable:", e); }
      if (!g) return false;
      if (!g.setFilter(baseFilter)) { g.dispose(); return false; }
      G = g;
      Object.assign(G.canvas.style, { position: "fixed", inset: "0", width: "100%", height: "100%", pointerEvents: "none", imageRendering: "pixelated" });
      G.canvas.id = "world-gl"; G.canvas.setAttribute("aria-hidden", "true");
      screen.parentNode.insertBefore(G.canvas, screen);
      G.resize(screen.width, screen.height);
      G.setNations(glNations(), colourOverride);
      if (stateGrid) G.setGrid("state", stateGrid, W >> stateShift, H >> stateShift, 1 << stateShift);
      if (provGrid) G.setGrid("prov", provGrid, W >> provShift, H >> provShift, 1 << provShift);
      G.onLost = () => useGL(false, true);
      G.onRestored = () => useGL(true);
      G.onOwnersReady = () => requestDraw();
      return true;
    }
    // switch painters; the 2D one rebuilds its canvases (patches, map mode, highlights) from the shared state
    function useGL(on, keep) {
      if (on && !glOn) {
        if (!G && !startGL()) return false;
        if (G.lost) return false;
        glOn = true; G.canvas.hidden = false;
        ownerPatches = new Map(); patchGen++; stateOverlay = null; stateHighlight = null; highlightCanvas = null;
        G.setNations(glNations(), colourOverride);
        G.setOverlay(overlaySrc ? overlaySrc.kind : null, overlaySrc ? overlaySrc.colours : null);
        G.setHighlight(highlightId, stateHlIndex);
        if (ownerDirty || highlightId >= 0 || colourOverride.size) ensureOwnerTex();
        else if (window.requestIdleCallback) requestIdleCallback(() => { if (!destroyed && glOn) ensureOwnerTex(); }, { timeout: 4000 });
      } else if (!on && glOn) {
        glOn = false;
        if (G && !keep) { G.dispose(); G = null; } else if (G) G.canvas.hidden = true;
        if (overlaySrc) stateOverlay = overlaySrc.kind === "state" ? makeOverlay(overlaySrc.colours) : makeOverlay(overlaySrc.colours, provGrid, provShift);
        if (stateHlIndex > 0 && stateGrid) stateHighlight = buildHighlight(stateGrid, stateHlIndex, stateShift, 70);
        if (highlightId >= 0) { highlightCache.clear(); highlightCanvas = buildHighlight(owner, highlightId); highlightCache.set(highlightId, highlightCanvas); }
        if (owner0) for (const [x, y, w, h] of changedRects) repaintRegion(x, y, w, h, -1);
        for (const id of colourOverride.keys()) repaintNation(id);
      }
      force = true; if (ready) draw();
      return true;
    }
    // Compatibility for half-resolution imports, whose province cells can disagree with the original tiles.
    function claimRegion(px0, py0, pw, ph) {
      if (!provOwnerFn || !provGrid) return;
      if (!owner0) owner0 = decodeOwner();
      const sh = provShift, gw = W >> sh;
      const held = new Map(), ownerOf = v => { let o = held.get(v); if (o === undefined) { o = provOwnerFn(v); held.set(v, o); } return o; };
      for (let y = 0; y < ph; y++) {
        const yy = y + py0, gy = yy >> sh;
        for (let x = 0; x < pw; x++) {
          const xx = x + px0, k = yy * W + xx;
          if (owner0[k] < 0 || owner[k] < 0) continue; // sea and lakes stay
          const gx = xx >> sh;
          const v = provGrid[gy * gw + gx];
          if (!v || v > provLand) continue; // a coastal cell counted as sea: left as it is
          const o = ownerOf(v);
          if (o >= 0) owner[k] = o;
        }
      }
    }
    function makeBounds(count) {
      return {
        x0: new Uint16Array(count).fill(65535), y0: new Uint16Array(count).fill(65535),
        x1: new Uint16Array(count), y1: new Uint16Array(count),
      };
    }
    function includeBounds(box, id, x0, y0, x1, y1) {
      if (x0 < box.x0[id]) box.x0[id] = x0;
      if (y0 < box.y0[id]) box.y0[id] = y0;
      if (x1 > box.x1[id]) box.x1[id] = x1;
      if (y1 > box.y1[id]) box.y1[id] = y1;
    }
    // Both painters read this projection of the full-resolution province IDs. The owners array is also used
    // for picking and country names. Bounds come from the same IDs, including disconnected pieces of land.
    function projectProvinceOwners(changes, byState = false) {
      if (!owner0) owner0 = decodeOwner();
      const box = byState ? provinceStateBox : provBox;
      const rects = [], held = new Map();
      for (const [id, next] of changes) {
        const x0 = box.x0[id], y0 = box.y0[id], x1 = box.x1[id], y1 = box.y1[id];
        if (!(x0 <= x1)) continue;
        let dirty = false;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const k = y * W + x, p = provGrid[k];
          if ((byState ? provinceStates[p - 1] : p) !== id || owner0[k] < 0) continue;
          let to = next;
          if (byState && provOwnerFn) {
            if (!held.has(p)) held.set(p, provOwnerFn(p));
            const ctrl = held.get(p);
            if (ctrl >= 0) to = ctrl;
          }
          if (owner[k] !== to) { owner[k] = to; dirty = true; }
        }
        if (!dirty) continue;
        const left = Math.max(0, x0 - 1), top = Math.max(0, y0 - 1);
        const right = Math.min(W, x1 + 2), bottom = Math.min(H, y1 + 2);
        rects.push([left, top, right - left, bottom - top]);
        if (x0 === 0 && right < W) rects.push([W - 1, top, 1, bottom - top]);
        if (x1 === W - 1 && left > 0) rects.push([0, top, 1, bottom - top]);
      }
      if (!rects.length) return;
      ownerDirty = true;
      if (glOn) ensureOwnerTex();
      for (const [x, y, w, h] of rects) {
        noteChanged(x, y, w, h);
        if (glOn) G.updateOwners(x, y, w, h); else repaintRegion(x, y, w, h, -1);
      }
      centreCache.clear(); highlightCache.clear(); areas = null;
      if (byState) namesSoon(); else provinceNamesSoon();
      requestDraw();
    }
    // one draw next frame for however many changes come in this one (the running frame loop draws it anyway)
    const requestDraw = () => { if (destroyed) return; force = true; if (!patchDraw && !rafId) patchDraw = requestAnimationFrame(() => { patchDraw = 0; force = true; draw(); }); };
    // the map painter's land shading (tools/build_worldmap.py K_*): kept in step so repainted land matches
    const PAINT_K = { coast: 0.55, border: 0.6, state: 0.74, province: 0.9 };
    // the map painter's colours: nation colour toned 12% toward its grey (tools/build_worldmap.py paint)
    const tonedCache = new Map();
    function toned(id) {
      let c = tonedCache.get(id);
      if (!c) {
        const n = parseInt((campaignNations[id]?.[1] || "#888888").slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255, grey = (r + g + b) / 3;
        c = [r * 0.88 + grey * 0.12, g * 0.88 + grey * 0.12, b * 0.88 + grey * 0.12];
        tonedCache.set(id, c);
      }
      return c;
    }
    // Repaint the land in a region from the current owners (and colour overrides) with the painter's formula.
    // Pixels whose owner, neighbours and colour are unchanged stay transparent (the tile shows through).
    // alsoNation: a nation whose every pixel is repainted (its colour changed).
    function repaintRegion(px0, py0, pw, ph, alsoNation) {
      const gen = patchGen, need = [];
      for (let r = Math.floor(py0 / T.h); r <= Math.floor((py0 + ph - 1) / T.h); r++)
        for (let c = Math.floor(px0 / T.w); c <= Math.floor((px0 + pw - 1) / T.w); c++) need.push([c, r]);
      Promise.all(need.map(([c, r]) => new Promise(res => {
        tile(c, r); const im = tiles[r * T.cols + c];
        if (!im) return res(null);
        if (im.complete && im.naturalWidth) return res(im);
        im.addEventListener("load", () => res(im), { once: true }); im.addEventListener("error", () => res(null), { once: true });
      }))).then(imgs => {
        if (destroyed || gen !== patchGen) return;
        const cv = document.createElement("canvas"); cv.width = pw; cv.height = ph;
        const g = cv.getContext("2d", { willReadFrequently: true });
        need.forEach(([c, r], i) => { if (imgs[i]) g.drawImage(imgs[i], c * T.w - px0, r * T.h - py0); });
        const img = g.getImageData(0, 0, pw, ph), d = img.data;
        const at = (x, y) => owner[Math.min(H - 1, Math.max(0, y)) * W + ((x % W) + W) % W];
        const at0 = (x, y) => owner0[Math.min(H - 1, Math.max(0, y)) * W + ((x % W) + W) % W];
        for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
          const xx = x + px0, yy = y + py0, k = yy * W + xx, i = (y * pw + x) * 4, o = owner[k], o0 = owner0[k];
          if (o < 0 || o0 < 0) { d[i + 3] = 0; continue; }
          const ns = [at(xx + 1, yy), at(xx - 1, yy), at(xx, yy + 1), at(xx, yy - 1)];
          const ns0 = [at0(xx + 1, yy), at0(xx - 1, yy), at0(xx, yy + 1), at0(xx, yy - 1)];
          if (o !== alsoNation && o === o0 && !colourOverride.has(o) && ns.every((v, j) => v === ns0[j])) { d[i + 3] = 0; continue; }
          const g0 = grainAt(xx, yy) * 3, base0 = toned(o0);
          // the original painter's line class here, from the tile's brightness
          const lum = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
          const lum0 = ((base0[0] + g0) * 299 + (base0[1] + g0) * 587 + (base0[2] + g0) * 114) / 1000;
          const k0 = lum / Math.max(1, lum0);
          const wasBorder = ns0.some(v => v >= 0 && v !== o0);
          let kk;
          if (ns.some(v => v === -1)) kk = PAINT_K.coast;
          else if (ns.some(v => v >= 0 && v !== o)) kk = PAINT_K.border;
          else if (wasBorder) kk = PAINT_K.state;          // an old frontier inside one owner: a state line
          else if (k0 < (PAINT_K.state + PAINT_K.province) / 2) kk = PAINT_K.state;
          else if (k0 < (PAINT_K.province + 1) / 2) kk = PAINT_K.province;
          else kk = 1;
          const c = tonedNow(o);
          d[i] = Math.max(0, Math.min(255, (c[0] + g0) * kk)); d[i + 1] = Math.max(0, Math.min(255, (c[1] + g0) * kk)); d[i + 2] = Math.max(0, Math.min(255, (c[2] + g0) * kk)); d[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        // into each tile's patch canvas: the whole region is written, clear pixels too (land handed back shows the
        // original tile again, not an older occupier's colour)
        need.forEach(([c, r]) => {
          const tx = c * T.w, ty = r * T.h, key = r * T.cols + c;
          const ix = Math.max(0, tx - px0), iy = Math.max(0, ty - py0), iw = Math.min(pw, tx + T.w - px0) - ix, ih = Math.min(ph, ty + T.h - py0) - iy;
          if (iw <= 0 || ih <= 0) return;
          let p = ownerPatches.get(key);
          if (!p) { const tc = document.createElement("canvas"); tc.width = T.w; tc.height = T.h; p = { canvas: tc, x: tx, y: ty, g: tc.getContext("2d") }; ownerPatches.set(key, p); }
          p.g.putImageData(img, px0 - tx, py0 - ty, ix, iy, iw, ih);
        });
        requestDraw(); // one draw for however many patches land this frame
      });
    }
    const colourOverride = new Map(); // nation id -> "#rrggbb" (a new government's colour)
    const nameOverride = new Map();   // nation id -> its name under a new government (map labels)
    function tonedNow(id) {
      if (!colourOverride.has(id)) return toned(id);
      let c = tonedCache.get("now" + id);
      if (!c) {
        const n = parseInt(colourOverride.get(id).slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255, grey = (r + g + b) / 3;
        c = [r * 0.88 + grey * 0.12, g * 0.88 + grey * 0.12, b * 0.88 + grey * 0.12];
        tonedCache.set("now" + id, c);
      }
      return c;
    }
    // the painter's grain: -1, 0 or 1 per 2x2 block (same integer hash)
    function grainAt(x, y) {
      const bx = x >> 1, by = y >> 1;
      let n = (Math.imul(bx, 374761393) + Math.imul(by, 668265263)) >>> 0;
      n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
      return ((n ^ (n >>> 16)) >>> 0) % 3 - 1;
    }
    let zoom = 0; // CSS pixels per map pixel (2 = HOI4-like close view); 0 = whole world from the overview image
    // mouse-wheel zoom on the play and campaign maps: whole pixels from 1 up keep the art crisp; below 1 the whole
    // world comes into view (down to the map just filling the screen's height)
    const ZOOM_STEPS = [0.35, 0.5, 0.75, 1, 2, 3, 4, 6, 8, 12];
    // the camera glides: zoom eases toward its target scale around a fixed point, drags and arrow keys carry on a little
    let zoomAnim = null; // { to, mx, my, cx, cy }: target device scale, the map point (mx, my) held under device pixel (cx, cy)
    const glide = { vx: 0, vy: 0 }; // CSS px per second, decaying
    const plane = { on: false, dir: 1, x: 0, y: 0, vx: 0, vy: 0, trail: [], nextAt: 9000, lastTrail: 0, endAt: 0 };
    let animMs = 0, force = true, lastOx = 0, lastOys = 0, lastW = 0, ready = false, rafId = 0;

    // The canvas runs at full device resolution and the map is drawn scaled up by an integer
    // factor, so the scroll can advance one *device* pixel at a time (smooth) while the art stays crisp.
    let viewW = 0, viewH = 0, dpr = 1; // visible area in map pixels
    function resize(redraw = true) {
      const centre = viewW ? offset + viewW / 2 : null; // keep centre longitude stable
      dpr = Math.min(2, window.devicePixelRatio || 1); // decorative canvas: cap backing store on very high-DPR screens
      screen.width = Math.round(window.innerWidth * dpr);
      screen.height = Math.round(window.innerHeight * dpr);
      // about two screen pixels per map pixel (chunky, HOI4-like zoom), never leaving a gap above/below the map
      if (zoom === 0 && T.overview) { // whole world: overview pixels on whole device pixels, map fills the height
        const oh = Math.floor(H / T.overview);
        scale = Math.ceil(screen.height / oh) / T.overview;
      } else scale = scaleFor(zoom);
      zoomAnim = null;
      viewW = screen.width / scale; viewH = screen.height / scale;
      ctx.imageSmoothingEnabled = false;
      if (G) G.resize(screen.width, screen.height);
      if (centre !== null) offset = (((centre - viewW / 2) % W) + W) % W;
      force = true;
      if (ready && redraw) draw();
    }
    // device pixels per map pixel for a zoom step: whole numbers from 1 up, never so small the map leaves gaps above/below
    function scaleFor(z) {
      const fit = screen.height / H;
      return z * dpr >= 1 ? Math.max(Math.ceil(fit), Math.round(z * dpr)) : Math.max(fit, z * dpr);
    }
    // move the view so map point (mx, my) sits under device pixel (cx, cy) at the current scale
    function holdPoint(mx, my, cx, cy) {
      viewW = screen.width / scale; viewH = screen.height / scale;
      offset = wrap(mx - cx / scale);
      const [lo, hi] = viewBounds();
      const top = Math.max(lo, Math.min(hi, my - cy / scale));
      focusLat = latOf(top + viewH * focusFy);
      force = true;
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
    offset = ((toX(15) - viewW * 0.6) % W + W) % W; // open on Europe

    const wrap = v => ((v % W) + W) % W;

    function draw() {
      if (destroyed) return;
      const SW = W * scale; // one full map width in device pixels
      const ox = Math.round(offset * scale);
      const focusY = toY(focusLat); // default ~32N keeps Europe..North Africa centred
      const oy = viewTop(focusY);
      const oys = Math.round(oy * scale);
      // only redraw when the visible image actually moved by a device pixel
      if (plane.on) force = true; // the aircraft moves every frame while it is visible
      if (!force && ox === lastOx && oys === lastOys && screen.width === lastW) return;
      force = false; lastOx = ox; lastOys = oys; lastW = screen.width;
      if (glOn) drawBaseGL(ox, oys, SW); else drawBase2D(ox, oys, SW);
      selectedNameShown = false;
      if (frontCanvas) {
        const o = frontCanvas, k = o.k * scale, hx = o.x * scale, hy = o.y * scale - oys, hw = o.canvas.width * k, hh = o.canvas.height * k;
        for (let x = -ox - SW; x < screen.width; x += SW)
          if (x + hx + hw > 0 && x + hx < screen.width) ctx.drawImage(o.canvas, x + hx, hy, hw, hh);
      }
      if (names.length && !ambient) drawNames(ox, oys, SW);
      if (highlightCanvas && !glOn) {
        const hc = highlightCanvas, hx = hc.x * scale, hy = hc.y * scale - oys, hw = hc.canvas.width * scale, hh = hc.canvas.height * scale;
        for (let x = -ox - SW; x < screen.width; x += SW)
          if (x + hx + hw > 0 && x + hx < screen.width) ctx.drawImage(hc.canvas, x + hx, hy, hw, hh);
      }
      if (stateHighlight && !glOn) {
        const hc = stateHighlight, hx = hc.x * scale, hy = hc.y * scale - oys, hw = hc.canvas.width * scale, hh = hc.canvas.height * scale;
        for (let x = -ox - SW; x < screen.width; x += SW)
          if (x + hx + hw > 0 && x + hx < screen.width) ctx.drawImage(hc.canvas, x + hx, hy, hw, hh);
      }
      if (mapMarks.length) drawMarks(ox, oys, SW);
      if (mapPins.length) drawPins(ox, oys, SW);
      unitHits = [];
      if (mapRails.length) drawRails(ox, oys, SW);
      if (mapWeather.length) drawWeather(ox, oys, SW);
      if (mapPlans.length) drawPlans(ox, oys, SW, "lines");
      if (mapUnits.length) drawUnits(ox, oys, SW);
      if (mapPlans.length) drawPlans(ox, oys, SW, "labels");
      if ((highlightCanvas || (glOn && highlightId >= 0)) && highlightLabel && !selectedNameShown) drawLabel(ox, oys, SW); // plate only when no painted name is in view
      if (plane.on) drawPlane(ox, oys, SW);
    }
    // the 15-degree grid continued into the open ocean beyond the map's top and bottom edges (the bundled map)
    function drawEdgeGrid(ox, oys) {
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
    // the map tiles in or next to the view (requested as they come into view), fn(img or null, c, r, x, y, visible)
    function eachTile(ox, oys, SW, fn) {
      const tw = T.w * scale, th = T.h * scale, margin = tw; // also request one tile beyond each edge
      for (let x = -ox - SW; x < screen.width + margin; x += SW)
        for (let c = 0; c < T.cols; c++) {
          const tx = x + c * tw;
          if (tx + tw < -margin || tx > screen.width + margin) continue;
          for (let r = 0; r < T.rows; r++) {
            const ty = r * th - oys;
            if (ty + th < -margin || ty > screen.height + margin) continue;
            fn(tile(c, r), c, r, tx, ty, tx + tw > 0 && tx < screen.width && ty + th > 0 && ty < screen.height);
          }
        }
    }
    function drawBaseGL(ox, oys, SW) {
      ctx.clearRect(0, 0, screen.width, screen.height);
      if (!PJ && (oys < 0 || oys + screen.height > H * scale)) drawEdgeGrid(ox, oys);
      const overview = zoom === 0 && scale < 1;
      if (overview) { const ov = overviewImage(); if (ov) G.setOverview(ov); }
      else eachTile(ox, oys, SW, (img, c, r) => { if (img) G.setTile(r * T.cols + c, img, c * T.w, r * T.h); });
      G.draw(ox, oys, scale, { overview, feather: oys <= 0 });
    }
    function drawBase2D(ox, oys, SW) {
      if (oys < 0 || oys + screen.height > H * scale) {
        ctx.fillStyle = "#183452"; ctx.fillRect(0, 0, screen.width, screen.height);
      }
      if (!PJ && (oys < 0 || oys + screen.height > H * scale)) drawEdgeGrid(ox, oys); // continue the 15-degree grid into the open ocean
      ctx.fillStyle = "#183452"; // open ocean under tiles still loading
      if (oys >= 0 && oys + screen.height <= H * scale) ctx.fillRect(0, 0, screen.width, screen.height);
      ctx.filter = baseFilter; // e.g. the Atlas look: only the base geography, never the marks drawn on it
      if (zoom === 0 && scale < 1) { // the title screen's whole world: one overview image, no tiles
        const ov = overviewImage();
        if (ov) for (let x = -ox - SW; x < screen.width; x += SW)
          if (x + SW > 0) ctx.drawImage(ov, x, -oys, SW, H * scale);
      } else eachTile(ox, oys, SW, (img, c, r, tx, ty, visible) => {
        if (img && visible) ctx.drawImage(img, tx, ty, img.naturalWidth * scale, img.naturalHeight * scale);
      });
      ctx.filter = "none";
      if (oys <= 0) { // feather the map's top (Arctic) edge whenever it is on screen
        const g = ctx.createLinearGradient(0, -oys, 0, -oys + 10 * scale);
        g.addColorStop(0, "rgba(24,52,82,1)"); g.addColorStop(1, "rgba(24,52,82,0)");
        ctx.fillStyle = g; ctx.fillRect(0, -oys, screen.width, 10 * scale);
      }
      for (const o of ownerPatches.values()) { // annexed land, recoloured from the real tiles
        const hx = o.x * scale, hy = o.y * scale - oys, hw = o.canvas.width * scale, hh = o.canvas.height * scale;
        if (hy > screen.height || hy + hh < 0) continue;
        ctx.filter = baseFilter;
        for (let x = -ox - SW; x < screen.width; x += SW)
          if (x + hx + hw > 0 && x + hx < screen.width) ctx.drawImage(o.canvas, x + hx, hy, hw, hh);
        ctx.filter = "none";
      }
      if (stateOverlay) {
        const o = stateOverlay, k = o.k * scale, hx = o.x * scale, hy = o.y * scale - oys, hw = o.canvas.width * k, hh = o.canvas.height * k;
        for (let x = -ox - SW; x < screen.width; x += SW)
          if (x + hx + hw > 0 && x + hx < screen.width) ctx.drawImage(o.canvas, x + hx, hy, hw, hh);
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
    // shift the view by CSS pixels (positive = content moves right/down), inside the same vertical bounds as draw()
    function moveBy(dxCss, dyCss) {
      offset = wrap(offset - (dxCss * dpr) / scale);
      // vertical: start from where the view actually is (focusLat may be outside the reachable range,
      // e.g. after selecting New Zealand), move by the drag, and keep it inside the bounds
      const [lo, hi] = viewBounds();
      const top = viewTop(toY(focusLat)) - (dyCss * dpr) / scale;
      focusLat = latOf(Math.max(lo, Math.min(hi, top)) + viewH * focusFy);
      force = true;
    }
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
      const mx = Math.round((((toX(lon) % W) + W) % W) * scale) - ox, my = Math.round(toY(lat) * scale) - oys;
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
      names = buildNames(owner, nameOverride, campaignNations);
      force = true; draw();
    };
    (document.fonts ? document.fonts.load('16px "Press Start 2P"').catch(() => {}) : Promise.resolve())
      .then(() => setTimeout(makeNames, 0));
    // Map(stateIndex -> [r, g, b, a]) -> a canvas covering those states (state-grid resolution), or null
    function makeOverlay(colours, grid = stateGrid, shift = stateShift) {
      const stateGrid = grid, stateShift = shift;
      const gw = W >> stateShift, gh = H >> stateShift;
      // [r, g, b, a] fills a cell; [r, g, b, a, r2, g2, b2, a2] fills it with diagonal stripes of the two colours
      const lut = new Uint32Array(65536);
      let lut2 = null;
      for (const [i, c] of colours) {
        lut[i] = ((c[3] << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
        if (c.length >= 8) { if (!lut2) lut2 = new Uint32Array(65536); lut2[i] = ((c[7] << 24) | (c[6] << 16) | (c[5] << 8) | c[4]) >>> 0; }
      }
      let x0 = gw, x1 = -1, y0 = gh, y1 = -1;
      if (grid === provGrid) {
        for (const [id] of colours) {
          if (!lut[id] || !(provBox.x0[id] <= provBox.x1[id])) continue;
          x0 = Math.min(x0, provBox.x0[id]); y0 = Math.min(y0, provBox.y0[id]);
          x1 = Math.max(x1, provBox.x1[id]); y1 = Math.max(y1, provBox.y1[id]);
        }
      } else {
        for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++)
          if (lut[stateGrid[y * gw + x]]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
      }
      if (x1 < 0) return null;
      const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
      const c = document.createElement("canvas");
      c.width = cw; c.height = ch;
      const g = c.getContext("2d"), img = g.createImageData(cw, ch), px = new Uint32Array(img.data.buffer);
      for (let y = 0; y < ch; y++) {
        const row = (y + y0) * gw + x0;
        if (!lut2) { for (let x = 0; x < cw; x++) px[y * cw + x] = lut[stateGrid[row + x]]; continue; }
        const band = (stateShift >= 2 ? 1 : 2); // stripes about 4 map pixels wide
        for (let x = 0; x < cw; x++) { const v = stateGrid[row + x], s = lut2[v]; px[y * cw + x] = s && (((x + y0 + y + x0) >> band) & 1) ? s : lut[v]; }
      }
      g.putImageData(img, 0, 0);
      return { canvas: c, x: x0 << stateShift, y: y0 << stateShift, k: 1 << stateShift };
    }
    function drawNames(ox, oys, SW) {
      ctx.globalAlpha = 0.6;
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

    // pixel push-pin: shadowed needle, round head with a highlight
    const PIN = ["..###..", ".#####.", "##o####", "#######", ".#####.", "..###..", "...#...", "...#...", "...#..."];
    function drawPins(ox, oys, SW) {
      const k = Math.max(2, Math.round(scale * 1.5));
      for (const p of mapPins) {
        const mx = (((toX(p.lon) % W) + W) % W) * scale, my = toY(p.lat) * scale - oys;
        for (let x = mx - ox - SW; x < screen.width + SW; x += SW) {
          const bx = Math.round(x - 3.5 * k), by = Math.round(my - 9 * k);
          if (bx > screen.width || bx + 7 * k < 0) continue;
          ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(bx + 4 * k, by + 8 * k, 3 * k, k); // shadow
          PIN.forEach((row, y) => [...row].forEach((ch, xx) => {
            if (ch === ".") return;
            ctx.fillStyle = ch === "o" ? "#fff3e0" : y >= 6 ? "#c9ced3" : p.colour || "#c8372d";
            ctx.fillRect(bx + xx * k, by + y * k, k, k);
          }));
        }
      }
    }
    // army counters: one per nation per state - colour band, division count, organisation and strength bars;
    // battles get crossed swords and a tug-of-war bar; the selected divisions' routes are dashed lines
    const SWORDS = ["#.....#", ".#...#.", "..#.#..", "...#...", "..#.#..", "##...##", "#.....#"];
    // weather: 7x7 pixel glyphs (# ink), each with its ink colour
    const GLYPH = {
      clear: ["#ffcf3a", "...#...", ".#.#.#.", "..###..", "#######", "..###..", ".#.#.#.", "...#..."],
      rain: ["#5a8fd0", ".#####.", "#######", ".#####.", ".......", ".#.#.#.", "#.#.#..", "......."],
      storm: ["#3a5a90", ".#####.", "#######", ".#####.", "...#...", "..##.#.", ".#.#.#.", "#.#.#.."],
      snow: ["#e8f2ff", "...#...", ".#.#.#.", "..###..", "###.###", "..###..", ".#.#.#.", "...#..."],
      blizzard: ["#ffffff", "#.#.#.#", ".#.#.#.", "#.###.#", "###.###", "#.###.#", ".#.#.#.", "#.#.#.#"],
      sand: ["#d8a85a", ".......", "#####..", "...####", "######.", "..#####", "####...", "......."],
    };
    function drawWeather(ox, oys, SW) {
      const u = Math.max(2, Math.round(dpr * 1.5));
      for (const w of mapWeather) {
        const x0 = (((toX(w.lon) % W) + W) % W) * scale - ox, y = toY(w.lat) * scale - oys;
        const g = GLYPH[w.sky] || GLYPH.clear;
        for (let xx = ((x0 % SW) + SW) % SW - SW; xx < screen.width + SW; xx += SW) {
          if (xx < -20 * u || xx > screen.width + 20 * u || y < -20 * u || y > screen.height + 20 * u) continue;
          const bx = Math.round(xx - 5 * u), by = Math.round(y - 5 * u);
          ctx.fillStyle = w.mud ? "#6b4a2a" : "rgba(11,11,11,0.75)"; ctx.fillRect(bx, by, 10 * u, 10 * u);
          ctx.fillStyle = g[0];
          for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if (g[r + 1][c] === "#") ctx.fillRect(bx + (1.5 + c) * u, by + (1.5 + r) * u, u, u);
        }
      }
    }
    function drawRails(ox, oys, SW) {
      ctx.save(); ctx.strokeStyle = "rgba(30,24,18,0.75)"; ctx.lineWidth = Math.max(1, scale * 0.6); ctx.setLineDash([Math.max(2, scale * 1.5), Math.max(1, scale)]);
      for (const [lo1, la1, lo2, la2] of mapRails) {
        let x1 = (((toX(lo1) % W) + W) % W) * scale - ox, x2 = (((toX(lo2) % W) + W) % W) * scale - ox;
        if (x2 - x1 > SW / 2) x2 -= SW; if (x1 - x2 > SW / 2) x2 += SW;
        const y1 = toY(la1) * scale - oys, y2 = toY(la2) * scale - oys;
        for (let k = -1; k <= 1; k++) { const dx = k * SW; if (Math.max(x1, x2) + dx < 0 || Math.min(x1, x2) + dx > screen.width) continue; ctx.beginPath(); ctx.moveTo(x1 + dx, y1); ctx.lineTo(x2 + dx, y2); ctx.stroke(); }
      }
      ctx.restore();
    }
    // ---- counters, HOI4-style: filled with the nation's colour, a symbol for what it is, the number large ----
    // land: an infantry box; navy: a hull; air: wings. Battles: crossed swords with an arrow from the attackers,
    // a bar green when our side is winning, red when losing (faded when it's someone else's war).
    const ICON = {
      land: ["#######", "##...##", "#.#.#.#", "#..#..#", "#.#.#.#", "##...##", "#######"],
      // division emblems, little pictures of what the stack is: a helmet, a tank, a truck, a horse, a mountain, a fort
      infantry: [".......", "..###..", ".#####.", ".#####.", "#######", "##...##", "#.....#"],
      armor: [".......", "..##...", "..#####", ".#####.", "#######", "#.#.#.#", ".#####."],
      motorized: [".......", "####...", "#####..", "#######", "#######", ".#...#.", "......."],
      cavalry: ["....##.", "...###.", "#####..", "#####..", ".#..#..", ".#..#..", "......."],
      mountain: [".......", "...#...", "..###..", "..####.", ".######", "#######", "......."],
      garrison: ["#.#.#.#", "#######", "#######", "##.#.##", "#######", "##...##", "##...##"],
      naval: [".......", "...#...", "...##..", "...#...", "#######", ".#####.", "..###.."],
      air: ["...#...", "...#...", ".#####.", "#######", "...#...", "..###..", "......."],
    };
    // the nations' pixel flags (a sprite sheet imported from the player's own HOI4 install), drawn on the counters
    let flagSheet = null;
    function flagImage() {
      const F = window.WORLDMAP && window.WORLDMAP.flags;
      if (!F) return null;
      const hd = useHd(F), src = hd ? F.hd.file : F.file;
      if (flagSheet && flagSheet.dataset.src !== src) flagSheet = null; // Options > Flags changed
      if (!flagSheet) { flagSheet = new Image(); flagSheet.dataset.src = src; flagSheet.src = src; flagSheet.onload = () => { if (typeof requestDraw === "function") requestDraw(); }; }
      return flagSheet.complete && flagSheet.naturalWidth ? flagSheet : null;
    }
    function useHd(F) { return !!F.hd && !(window.PPSettings && window.PPSettings.flags === "pixel"); }
    function drawFlag(owner, ideology, x, y, w, h, c = ctx) {
      const F = window.WORLDMAP && window.WORLDMAP.flags, img = flagImage();
      if (!F || !img || owner == null || owner < 0) return false;
      const own = window.PPFlags && window.PPFlags.customImage && window.PPFlags.customImage(owner);
      if (own) { c.imageSmoothingEnabled = true; c.drawImage(own, x, y, w, h); c.imageSmoothingEnabled = false; return true; }
      const col = Math.max(0, F.cols.indexOf(ideology));
      const hd = useHd(F), fw = hd ? F.hd.w : F.w, fh = hd ? F.hd.h : F.h; // full-quality flags are drawn smooth, pixel ones crisp
      c.imageSmoothingEnabled = hd; if (hd) c.imageSmoothingQuality = "high";
      c.drawImage(img, col * fw, owner * fh, fw, fh, x, y, w, h);
      c.imageSmoothingEnabled = false;
      return true;
    }
    // which flag drawFlag would draw right now, as a key for the counter sprites: the sheet (full-quality or pixel)
    // and the nation's cell, the player's own flag, or none (no flags, or the sheet still loading)
    // (sheet: "h"/"p" for the sheet drawFlag uses this frame, or "" when there is none yet)
    const imageIds = new WeakMap(); let imageSeq = 0;
    function flagKey(owner, ideology, sheet) {
      if (!sheet || owner == null || owner < 0) return "-";
      const own = window.PPFlags && window.PPFlags.customImage && window.PPFlags.customImage(owner);
      if (own) { if (!imageIds.has(own)) imageIds.set(own, ++imageSeq); return "c" + imageIds.get(own); }
      return sheet + owner + ":" + Math.max(0, window.WORLDMAP.flags.cols.indexOf(ideology));
    }
    const lum = hex => { const n = parseInt(String(hex).slice(1), 16); return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114; };
    // ---- counter sprites ----
    // A counter's look (frame, colour, flag, emblem, number) is painted once into an atlas and copied from there with
    // one drawImage; only its two bars (organisation, strength) are drawn each time, on top, as before. The copy lands
    // on whole device pixels, so it gives the same pixels as painting every counter from scratch every frame - which
    // was ~50 canvas calls a counter (the emblem is drawn pixel by pixel) and most of the map's frame time.
    const ATLAS_W = 2048, ATLAS_H = 1024, LABEL_PAD = 12; // room on the right for a long number ("12.3k") spilling out
    const atlas = { c: null, g: null, keys: new Map(), battles: new Map(), next: 0, cap: 0, cols: 0, sw: 0, sh: 0, u: 0, font: "", key: "", full: false };
    function atlasReset(u, sw, sh, font, key) {
      if (!atlas.c) {
        atlas.c = document.createElement("canvas"); atlas.c.width = ATLAS_W; atlas.c.height = ATLAS_H; atlas.g = atlas.c.getContext("2d");
        atlas.c.addEventListener("contextrestored", () => { atlas.key = ""; requestDraw(); }); // the GPU dropped its pixels: paint them again
      }
      else atlas.g.clearRect(0, 0, ATLAS_W, ATLAS_H);
      Object.assign(atlas, { next: 0, sw, sh, u, font, key, full: false, cols: Math.floor(ATLAS_W / sw) });
      atlas.cap = atlas.cols * Math.floor(ATLAS_H / sh); atlas.keys.clear(); atlas.battles.clear();
    }
    // a counter, its frame's top-left corner at (bx - u, by - u): on the map, or into the atlas
    function paintCounter(c, g, kind, bx, by, u, FL, cw, ch, label) {
      const fill = g.colour || "#888", dark = lum(fill) < 140;
      c.fillStyle = g.sel ? "#ffd84a" : "#0b0b0b"; c.fillRect(bx - u, by - u, cw + 2 * u, ch + 2 * u);
      c.fillStyle = fill; c.fillRect(bx, by, cw, ch);
      if (!g.mine) { c.fillStyle = "rgba(0,0,0,0.18)"; c.fillRect(bx, by, cw, ch); } // ours bright, theirs a shade darker
      // the country's flag on the left (when the map has flags), then the emblem of what the counter is: a
      // division's type (its most common kind), a ship, a plane - a symbol on a light square
      const fx = FL ? FL * u : 0;
      if (FL && !drawFlag(g.owner, g.ideology, bx + u, by + u, (FL - 1) * u, 9 * u, c)) { c.fillStyle = fill; c.fillRect(bx + u, by + u, (FL - 1) * u, 9 * u); }
      const glyph = ICON[kind === "land" && g.role && ICON[g.role] ? g.role : kind];
      c.fillStyle = kind === "land" ? "#efe6cf" : kind === "naval" ? "#dce6f0" : "#e8f1f8"; c.fillRect(bx + fx + u, by + u, 8 * u, 9 * u);
      c.fillStyle = "#1c1712"; glyph.forEach((row, y) => [...row].forEach((p, x) => { if (p === "#") c.fillRect(bx + fx + (1.5 + x) * u, by + (2 + y) * u, u, u); }));
      if (g.training) { c.fillStyle = "rgba(0,0,0,0.35)"; for (let y = 0; y < ch; y += 2 * u) c.fillRect(bx + fx + 9 * u, by + y, cw - fx - 9 * u, u); }
      // the number, large, in black or white to stand out from the colour
      c.fillStyle = dark ? "#0b0b0b" : "#ffffff"; c.fillText(label, bx + fx + 15.5 * u + u / 2, by + 1.5 * u + u / 2);
      c.fillStyle = dark ? "#ffffff" : "#0b0b0b"; c.fillText(label, bx + fx + 15.5 * u, by + 1.5 * u);
    }
    // the counter's slot in the atlas (painted there on first use), or -1 when the atlas is full (emptied before the next draw)
    function counterSlot(g, kind, u, FL, cw, ch, label, sheet) {
      const key = flagKey(g.owner, g.ideology, sheet) + "|" + (g.colour || "#888") + "|" + kind + "|" + (kind === "land" && g.role && ICON[g.role] ? g.role : "") + "|" + (g.mine ? 1 : 0) + (g.sel ? 1 : 0) + (g.training ? 1 : 0) + "|" + label;
      let i = atlas.keys.get(key);
      if (i !== undefined) return i;
      if (atlas.next >= atlas.cap) { atlas.full = true; return -1; }
      i = atlas.next++; atlas.keys.set(key, i);
      const a = atlas.g, sx = (i % atlas.cols) * atlas.sw, sy = Math.floor(i / atlas.cols) * atlas.sh;
      a.save(); a.beginPath(); a.rect(sx, sy, atlas.sw, atlas.sh); a.clip();
      a.font = atlas.font; a.textBaseline = "top"; a.textAlign = "center"; a.imageSmoothingEnabled = false;
      paintCounter(a, g, kind, sx + u, sy + u, u, FL, cw, ch, label);
      a.restore();
      return i;
    }
    // a battle marker (crossed swords, and how it goes along the bottom), its frame's top-left corner at (bx - u, by - u)
    function paintBattle(c, bx, by, u, battle, ours) {
      c.fillStyle = "#0b0b0b"; c.fillRect(bx - u, by - u, 14 * u, 15 * u);
      c.fillStyle = "#e9e1c8"; c.fillRect(bx, by, 12 * u, 13 * u);
      c.fillStyle = "#8b1f17"; SWORDS.forEach((row, y) => [...row].forEach((p, x) => { if (p === "#") c.fillRect(bx + (2.5 + x) * u, by + u + y * u, u, u); }));
      const w = 10 * u, a = Math.round(w * Math.max(0, Math.min(1, battle)));
      c.fillStyle = "#2a2520"; c.fillRect(bx + u, by + 9 * u, w, 3 * u);
      c.fillStyle = ours ? (battle >= 0.5 ? "#4fbf3c" : "#e0402c") : "#9a9a9a"; c.fillRect(bx + u, by + 9 * u, a, 3 * u);
    }
    // our side's battles are opaque: one small sprite per state of the bar (someone else's are faded, painted as before)
    function battleSprite(u, battle) {
      let s = atlas.battles.get(battle);
      if (!s) { s = document.createElement("canvas"); s.width = 14 * u; s.height = 15 * u; paintBattle(s.getContext("2d"), u, u, u, battle, true); atlas.battles.set(battle, s); }
      return s;
    }
    // each counter's place in map pixels, worked out once per set of counters (not every frame)
    let unitsXY = null, unitsXYFor = null;
    function unitPlaces() {
      if (unitsXYFor === mapUnits) return unitsXY;
      unitsXY = new Float64Array(mapUnits.length * 2); unitsXYFor = mapUnits;
      mapUnits.forEach((m, i) => { unitsXY[2 * i] = ((toX(m.lon) % W) + W) % W; unitsXY[2 * i + 1] = toY(m.lat); });
      return unitsXY;
    }
    let counterFont = false; // the pixel font has loaded (asked each frame until it has)
    function drawUnits(ox, oys, SW) {
      const u = Math.max(2, Math.round(dpr * 1.5)), FL = window.WORLDMAP && window.WORLDMAP.flags ? 14 : 0, cw = (22 + FL) * u, ch = 11 * u;
      const at = (lon, lat) => [(((toX(lon) % W) + W) % W) * scale - ox, toY(lat) * scale - oys];
      const copies = (x, w, fn) => { for (let xx = ((x % SW) + SW) % SW - SW; xx < screen.width + SW; xx += SW) if (xx + w > -w && xx - w < screen.width) fn(xx); };
      ctx.save();
      // routes first, under the counters
      ctx.lineWidth = Math.max(2, u); ctx.setLineDash([3 * u, 2 * u]);
      for (const m of mapUnits) {
        if (!m.path || m.path.length < 2) continue;
        ctx.strokeStyle = m.sel ? "rgba(255,226,120,0.95)" : "rgba(255,255,255,0.55)";
        const pts = m.path.map(([lo, la]) => at(lo, la));
        const x0 = pts[0][0];
        copies(x0, SW, xx => {
          ctx.beginPath();
          pts.forEach(([px, py], i) => { let dx = px - x0; if (dx > SW / 2) dx -= SW; if (dx < -SW / 2) dx += SW; (i ? ctx.lineTo : ctx.moveTo).call(ctx, xx + dx, py); });
          ctx.stroke();
          const [lx, ly] = pts[pts.length - 1]; let dx = lx - x0; if (dx > SW / 2) dx -= SW; if (dx < -SW / 2) dx += SW;
          ctx.fillStyle = ctx.strokeStyle; ctx.fillRect(Math.round(xx + dx - 2 * u), Math.round(ly - 2 * u), 4 * u, 4 * u);
        });
      }
      ctx.setLineDash([]);
      // attack arrows: from where the attackers stand into the battle
      for (const m of mapUnits) {
        if (m.battle == null || m.fromLon == null) continue;
        const [bx0, by0] = at(m.lon, m.lat), [ax0, ay0] = at(m.fromLon, m.fromLat);
        let dx = ax0 - bx0; if (dx > SW / 2) dx -= SW; if (dx < -SW / 2) dx += SW;
        copies(bx0, 40 * u, xx => {
          ctx.globalAlpha = m.ours ? 1 : 0.45;
          ctx.strokeStyle = "#0b0b0b"; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(xx + dx, ay0); ctx.lineTo(xx, by0); ctx.stroke();
          ctx.strokeStyle = m.attColour || "#c8372d"; ctx.lineWidth = 1.5 * u; ctx.beginPath(); ctx.moveTo(xx + dx, ay0); ctx.lineTo(xx, by0); ctx.stroke();
          ctx.globalAlpha = 1;
        });
      }
      const font = "bold " + (6 * u) + 'px "Press Start 2P", monospace';
      // the atlas starts again for a new size, when the pixel font arrives (numbers painted before it would keep the
      // fallback font), and after a frame that filled it
      const sw = cw + 2 * u + LABEL_PAD * u, sh = ch + 2 * u;
      if (!counterFont) counterFont = !(document.fonts && document.fonts.check) || document.fonts.check(font);
      const key = u + ":" + FL + ":" + counterFont;
      if (atlas.key !== key || atlas.full) atlasReset(u, sw, sh, font, key);
      const F = FL && window.WORLDMAP.flags, sheet = F && flagImage() ? (useHd(F) ? "h" : "p") : "";
      let direct = false; // a counter painted straight onto the map (a long number, or the atlas full): the text set up once
      // counters wholly above or below the screen are skipped: one pushed down a few rows from above can still show,
      // so the margin above is generous; one below the screen can only push others further down
      const top = -16 * (ch + 3 * u), bottom = screen.height + ch;
      const placed = []; // screen boxes already drawn: a counter that would sit on another moves down a row
      const free = (x, y, w, h) => !placed.some(b => x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + h > b.y);
      const xy = unitPlaces();
      for (let n = 0; n < mapUnits.length; n++) {
        const m = mapUnits[n], my = xy[2 * n + 1] * scale - oys;
        if (my < top || my - ch > bottom) continue; // (a battle marker reaches 7u below its place, a counter ch)
        const mx = xy[2 * n] * scale - ox;
        if (m.battle != null) { // crossed swords; the bar: green our side winning, red losing, grey someone else's
          copies(mx, 20 * u, xx => {
            const bx = Math.round(xx - 6 * u), by = Math.round(my - 6 * u);
            if (m.ours) ctx.drawImage(battleSprite(u, m.battle), bx - u, by - u);
            else { ctx.globalAlpha = 0.5; paintBattle(ctx, bx, by, u, m.battle, false); ctx.globalAlpha = 1; }
            placed.push({ x: bx - u, y: by - u, w: 14 * u, h: 15 * u });
          });
          continue;
        }
        const groups = m.groups || [m];
        if (!groups.length) continue;
        const total = groups.length * (cw + 2 * u) - 2 * u;
        copies(mx, cw, xx => {
          let x0 = Math.round(xx - total / 2), y0 = Math.round(my - ch / 2);
          for (let tries = 0; tries < 4 && !free(x0 - u, y0 - u, total + 2 * u, ch + 2 * u); tries++) y0 += ch + 3 * u;
          placed.push({ x: x0 - u, y: y0 - u, w: total + 2 * u, h: ch + 2 * u });
          groups.forEach((g, k) => {
            const bx = x0 + k * (cw + 2 * u), by = y0;
            const kind = g.naval ? "naval" : g.air ? "air" : "land", fx = FL ? FL * u : 0;
            const label = g.n >= 1000 ? Math.round(g.n / 100) / 10 + "k" : String(g.n);
            const i = label.length <= 5 ? counterSlot(g, kind, u, FL, cw, ch, label, sheet) : -1;
            if (i >= 0) ctx.drawImage(atlas.c, (i % atlas.cols) * sw, Math.floor(i / atlas.cols) * sh, sw, sh, bx - u, by - u, sw, sh);
            else {
              if (!direct) { direct = true; ctx.font = font; ctx.textBaseline = "top"; ctx.textAlign = "center"; }
              paintCounter(ctx, g, kind, bx, by, u, FL, cw, ch, label);
            }
            // organisation (green) and strength (gold), along the bottom
            const bw = cw - fx - 10 * u;
            ctx.fillStyle = "#2a2520"; ctx.fillRect(bx + fx + 9.5 * u, by + 8 * u, bw, u); ctx.fillRect(bx + fx + 9.5 * u, by + 9.5 * u, bw, u);
            ctx.fillStyle = "#4fbf3c"; ctx.fillRect(bx + fx + 9.5 * u, by + 8 * u, Math.round(bw * Math.max(0, Math.min(1, g.org))), u);
            ctx.fillStyle = "#e3b84a"; ctx.fillRect(bx + fx + 9.5 * u, by + 9.5 * u, Math.round(bw * Math.max(0, Math.min(1, g.str))), u);
            if (xx >= -cw && xx <= screen.width + cw) unitHits.push({ key: g.key, x: bx - u, y: by - u, w: cw + 2 * u, h: ch + 2 * u });
          });
        });
      }
      ctx.restore();
    }
    // the player's armies: each army's order drawn on the map - an attack arrow to its target, its defended line,
    // the reserve's post - and a plate with its general and how it is going ("RUNDSTEDT / attacking Poznan - winning")
    // plans: [{ kind, colour, from: [lon, lat], to?, posts?: [[lon, lat]], post?, label, status, trend, trendColour, sel }]
    function drawPlans(ox, oys, SW, pass) {
      const u = Math.max(2, Math.round(dpr * 1.5));
      const at = (lon, lat) => [(((toX(lon) % W) + W) % W) * scale - ox, toY(lat) * scale - oys];
      const near = (x0, x) => { let dx = x - x0; if (dx > SW / 2) dx -= SW; if (dx < -SW / 2) dx += SW; return dx; };
      const copies = (x, w, fn) => { for (let xx = ((x % SW) + SW) % SW - SW; xx < screen.width + SW; xx += SW) if (xx + w > -w && xx - w < screen.width) fn(xx); };
      ctx.save();
      for (const m of mapPlans) {
        const [fx, fy] = at(m.from[0], m.from[1]);
        if (pass === "lines" || (pass === "labels" && m.kind === "attack")) {
          ctx.globalAlpha = m.sel ? 1 : 0.85;
          if (m.kind === "attack" && m.to && pass === "labels") {
            // a broad curved arrow from the army to its objective
            const [tx0, ty] = at(m.to[0], m.to[1]), dx = near(fx, tx0), len = Math.hypot(dx, ty - fy);
            if (len < 4 * u) continue;
            const nx = -(ty - fy) / len, ny = dx / len, bend = Math.min(60 * u, len * 0.18);
            copies(fx, Math.abs(dx) + 40 * u, xx => {
              const sx = xx, sy = fy, ex = xx + dx, ey = ty, cx = (sx + ex) / 2 + nx * bend, cy = (sy + ey) / 2 + ny * bend;
              const head = Math.min(18 * u, len * 0.45), ang = Math.atan2(ey - cy, ex - cx), bx = ex - Math.cos(ang) * head, by = ey - Math.sin(ang) * head;
              ctx.lineCap = "round";
              for (const [w, c] of [[11 * u, "#0b0b0b"], [7 * u, m.colour]]) {
                ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(cx, cy, bx, by); ctx.stroke();
              }
              const wing = head * 0.8;
              ctx.beginPath(); ctx.moveTo(ex + Math.cos(ang) * u * 2, ey + Math.sin(ang) * u * 2);
              ctx.lineTo(bx + Math.cos(ang + Math.PI / 2) * wing, by + Math.sin(ang + Math.PI / 2) * wing);
              ctx.lineTo(bx + Math.cos(ang - Math.PI / 2) * wing, by + Math.sin(ang - Math.PI / 2) * wing); ctx.closePath();
              ctx.fillStyle = m.colour; ctx.strokeStyle = "#0b0b0b"; ctx.lineWidth = 2 * u; ctx.fill(); ctx.stroke();
              // the objective: a ring round it
              ctx.beginPath(); ctx.arc(ex, ey, 7 * u, 0, Math.PI * 2); ctx.lineWidth = 3 * u; ctx.strokeStyle = "#0b0b0b"; ctx.stroke(); ctx.lineWidth = 1.5 * u; ctx.strokeStyle = m.colour; ctx.stroke();
            });
          } else if (m.posts && m.posts.length) {
            // the line held: the posts joined nearest to nearest, a thick band (dashed for a reserve's watch)
            const pts = m.posts.map(([lo, la]) => at(lo, la)).map(([x, y]) => [fx + near(fx, x), y]);
            const chain = [pts.reduce((a, p) => (p[0] < a[0] ? p : a), pts[0])], left = pts.filter(p => p !== chain[0]);
            while (left.length) { const last = chain[chain.length - 1]; let k = 0; for (let i = 1; i < left.length; i++) if (Math.hypot(left[i][0] - last[0], left[i][1] - last[1]) < Math.hypot(left[k][0] - last[0], left[k][1] - last[1])) k = i; chain.push(left.splice(k, 1)[0]); }
            copies(fx, 400 * u, xx => {
              const sh = xx - fx;
              if (m.kind === "reserve") ctx.setLineDash([4 * u, 3 * u]);
              for (const [w, c] of [[7 * u, "#0b0b0b"], [4 * u, m.colour]]) {
                ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
                chain.forEach(([x, y], i) => {
                  const prev = chain[i - 1];
                  if (!i || Math.hypot(x - prev[0], y - prev[1]) > 90 * u) ctx.moveTo(x + sh, y); else ctx.lineTo(x + sh, y);
                });
                ctx.stroke();
              }
              ctx.setLineDash([]);
              for (const [x, y] of chain) { ctx.fillStyle = "#0b0b0b"; ctx.fillRect(Math.round(x + sh - 3 * u), Math.round(y - 3 * u), 6 * u, 6 * u); ctx.fillStyle = m.colour; ctx.fillRect(Math.round(x + sh - 2 * u), Math.round(y - 2 * u), 4 * u, 4 * u); }
            });
          }
          if (m.post && pass === "lines") { // the reserve's assembly point
            const [px0, py] = at(m.post[0], m.post[1]), px = fx + near(fx, px0);
            copies(fx, 40 * u, xx => { ctx.beginPath(); ctx.arc(px + xx - fx, py, 6 * u, 0, Math.PI * 2); ctx.lineWidth = 4 * u; ctx.strokeStyle = "#0b0b0b"; ctx.stroke(); ctx.lineWidth = 2 * u; ctx.strokeStyle = m.colour; ctx.stroke(); });
          }
          ctx.globalAlpha = 1;
          if (pass === "lines") continue;
        }
        // plates on top: the general, and his order and how it goes
        ctx.font = "bold " + (5 * u) + 'px "Press Start 2P", monospace'; ctx.textBaseline = "top"; ctx.textAlign = "left";
        const l1 = String(m.label || "").toUpperCase(), l2 = m.status || "", l3 = m.trend || "";
        const small = "bold " + (4 * u) + 'px "Press Start 2P", monospace';
        const w1 = ctx.measureText(l1).width; ctx.font = small; const w2 = ctx.measureText(l2 + "  " + l3).width;
        const bw = Math.ceil(Math.max(w1, w2) + 10 * u), bh = 17 * u;
        copies(fx, bw, xx => {
          const bx = Math.round(xx - bw / 2), by = Math.round(fy - 14 * u - bh);
          ctx.fillStyle = "#0b0b0b"; ctx.fillRect(bx - u, by - u, bw + 2 * u, bh + 2 * u);
          ctx.fillStyle = m.sel ? "#3b3624" : "rgba(28, 29, 24, 0.92)"; ctx.fillRect(bx, by, bw, bh);
          ctx.fillStyle = m.colour; ctx.fillRect(bx, by, 3 * u, bh);
          ctx.font = "bold " + (5 * u) + 'px "Press Start 2P", monospace'; ctx.fillStyle = m.sel ? "#ffd84a" : "#f3ecd2"; ctx.fillText(l1, bx + 6 * u, by + 2.5 * u);
          ctx.font = small; ctx.fillStyle = "#c9c2a8"; ctx.fillText(l2, bx + 6 * u, by + 10 * u);
          ctx.fillStyle = m.trendColour || "#d8d2bc"; ctx.fillText(l3, bx + 6 * u + ctx.measureText(l2 + "  ").width, by + 10 * u);
          // a pointer down to the army
          ctx.fillStyle = "#0b0b0b"; ctx.fillRect(Math.round(xx - u), by + bh, 2 * u, 8 * u);
        });
      }
      ctx.restore();
    }
    // ---- the front line: our side's land against the enemy's, a thick red seam along the border ----
    let frontCanvas = null, frontSig = "";
    function buildFront(pairs) {
      if (!provGrid || !pairs.length) return null;
      const gw = W >> provShift, B = provBox, want = new Map();
      for (const [a, b] of pairs) { if (!want.has(a)) want.set(a, new Set()); want.get(a).add(b); if (!want.has(b)) want.set(b, new Set()); want.get(b).add(a); }
      let x0 = gw, x1 = -1, y0 = 1e9, y1 = -1;
      for (const p of want.keys()) { if (!(B.x1[p] >= B.x0[p])) continue; x0 = Math.min(x0, B.x0[p]); x1 = Math.max(x1, B.x1[p]); y0 = Math.min(y0, B.y0[p]); y1 = Math.max(y1, B.y1[p]); }
      if (x1 < 0 || x1 - x0 > gw * 0.8) { x0 = 0; x1 = gw - 1; } // a front round the world: the whole width
      const cw = x1 - x0 + 1, chh = y1 - y0 + 1;
      const c = document.createElement("canvas"); c.width = cw; c.height = chh;
      const g = c.getContext("2d"), img = g.createImageData(cw, chh), px = new Uint32Array(img.data.buffer);
      const RED = (255 << 24) | (34 << 16) | (40 << 8) | 210, DARK = (255 << 24) | (20 << 16) | (20 << 8) | 90;
      for (const [p, others] of want) {
        if (!(B.x1[p] >= B.x0[p])) continue;
        for (let y = B.y0[p]; y <= B.y1[p]; y++) for (let x = B.x0[p]; x <= B.x1[p]; x++) {
          if (provGrid[y * gw + x] !== p) continue;
          const n = [x + 1 < gw ? provGrid[y * gw + x + 1] : 0, x > 0 ? provGrid[y * gw + x - 1] : 0, provGrid[(y + 1) * gw + x] || 0, y > 0 ? provGrid[(y - 1) * gw + x] : 0];
          if (n.some(q => others.has(q)) && x >= x0 && x <= x1) px[(y - y0) * cw + (x - x0)] = (x + y) % 3 ? RED : DARK;
        }
      }
      g.putImageData(img, 0, 0);
      return { canvas: c, x: x0 << provShift, y: y0 << provShift, k: 1 << provShift };
    }
    // grease pencil: a wobbly hand-drawn loop around each mark (deterministic per mark)
    function drawMarks(ox, oys, SW) {
      ctx.save();
      ctx.strokeStyle = "rgba(214, 64, 40, 0.85)"; ctx.lineWidth = Math.max(2, scale * 1.2); ctx.lineCap = "round";
      for (const m of mapMarks) {
        const cx = (((toX(m.lon) % W) + W) % W) * scale, cy = toY(m.lat) * scale - oys, r = (m.r || 14) * scale;
        let seed = Math.round(m.lon * 100 + m.lat * 7);
        const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
        const pts = [];
        for (let i = 0; i <= 26; i++) { const a = (i / 24) * Math.PI * 2 - 0.4; const rr = r * (0.9 + rnd() * 0.2); pts.push([Math.cos(a) * rr * 1.15, Math.sin(a) * rr * 0.85]); }
        for (let x = cx - ox - SW; x < screen.width + SW; x += SW) {
          if (x + r * 1.3 < 0 || x - r * 1.3 > screen.width) continue;
          ctx.beginPath();
          pts.forEach(([px, py], i) => (i ? ctx.lineTo(x + px, cy + py) : ctx.moveTo(x + px, cy + py)));
          ctx.stroke();
        }
      }
      ctx.restore();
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
        const top = toY(focusLat) - viewH / 2;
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
      if (zoomAnim) {
        // ease the scale toward the target (fast at first, settling gently), keeping the cursor's point still
        const k = 1 - Math.exp(-dt * 12);
        scale += (zoomAnim.to - scale) * k;
        if (Math.abs(zoomAnim.to - scale) < zoomAnim.to * 0.004) scale = zoomAnim.to;
        holdPoint(zoomAnim.mx, zoomAnim.my, zoomAnim.cx, zoomAnim.cy);
        if (scale === zoomAnim.to) zoomAnim = null;
      }
      if (glide.vx || glide.vy) {
        // a drag let go (or an arrow key) keeps the map sliding, slowing to a stop
        moveBy(glide.vx * dt, glide.vy * dt);
        const f = Math.exp(-dt * 5);
        glide.vx *= f; glide.vy *= f;
        if (Math.hypot(glide.vx, glide.vy) < 8) glide.vx = glide.vy = 0;
      }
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
      if (!autoScroll && panTarget === null && !zoomAnim && !glide.vx && !glide.vy && !plane.on && (!ambient || !showPlanes)) return;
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
        if (zoomAnim) { scale = zoomAnim.to; holdPoint(zoomAnim.mx, zoomAnim.my, zoomAnim.cx, zoomAnim.cy); zoomAnim = null; draw(); }
        glide.vx = glide.vy = 0;
        if (resizePending) { resizePending = false; resize(); } // don't lose a resize that was waiting on the loop
      } else if (!rafId) {
        // fold a queued paused-mode resize into the loop so it applies before the single draw
        if (resizeQueued) { cancelAnimationFrame(resizeQueued); resizeQueued = 0; resizePending = true; }
        last = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    }

    if (!(window.PPSettings && window.PPSettings.mapdraw === "classic")) useGL(true);
    ready = true;
    draw();
    setPaused(paused);

    // Rule: until the user touches the pause control, follow the OS reduced-motion setting.
    // Once they choose (pause OR resume), their choice wins over later OS changes.
    let userChoice = null;
    const onMotion = e => { if (userChoice === null) { setPaused(e.matches); onChange?.(); } };
    motionQuery.addEventListener?.("change", onMotion);
    const api = {
      setPaused(v) { userChoice = v; setPaused(v); },
      // Return control to the OS reduced-motion preference.
      setMotionAuto() { userChoice = null; setPaused(motionQuery.matches); },
      // Apply several settings with a single redraw.
      configure({ speed, planes } = {}) {
        if (speed !== undefined) speedMul = speed;
        if (planes !== undefined) { showPlanes = planes; if (!planes) { plane.on = false; plane.trail = []; } }
        force = true; draw(); wake();
      },
      isPaused() { return paused; },
      // --- settings ---
      // --- screens ---
      setAutoScroll(v) { autoScroll = v; wake(); },
      // Title-screen ambience: aircraft. Off elsewhere so the loop can idle.
      setZoom(z) { if (z !== zoom) { zoom = z; resize(); } },
      getZoom() { return zoom; },
      onZoom(fn) { zoomHooks.push(fn); },
      // Zoom in (+1) or out (-1) one step, keeping the map point under (clientX, clientY) where it is.
      zoomBy(step, clientX = window.innerWidth / 2, clientY = window.innerHeight / 2) {
        if (destroyed || zoom === 0) return false; // the title screen's whole-world view doesn't zoom
        // steps that give the same scale on this screen (e.g. below the fit-to-height floor) are skipped
        const target = zoomAnim ? zoomAnim.to : scale;
        let i = ZOOM_STEPS.indexOf(zoom); if (i < 0) i = ZOOM_STEPS.indexOf(2);
        let next = zoom;
        for (let j = i + step; j >= 0 && j < ZOOM_STEPS.length; j += step) { next = ZOOM_STEPS[j]; if (Math.abs(scaleFor(next) - target) > 1e-6) break; }
        const to = scaleFor(next);
        if (Math.abs(to - target) < 1e-6) return false;
        // the map point under the cursor stays under it (measured where the view is right now, mid-glide or not)
        const cx = clientX * dpr, cy = clientY * dpr;
        const mx = wrap((cx + offset * scale) / scale), my = (cy + viewTop(toY(focusLat)) * scale) / scale;
        zoom = next; panTarget = null;
        zoomAnim = { to, mx, my, cx, cy };
        for (const fn of zoomHooks) fn(zoom);
        if (paused) { scale = to; holdPoint(mx, my, cx, cy); zoomAnim = null; draw(); }
        else wake();
        return true;
      },
      setAmbient(v) { if (ambient !== v) { ambient = v; force = true; draw(); wake(); } },
      // Nation id under a viewport point (CSS px), or -1 for sea/ice.
      pick(clientX, clientY) {
        const mx = Math.floor(wrap((clientX * dpr + lastOx) / scale));
        const my = Math.floor((clientY * dpr + lastOys) / scale);
        if (my < 0 || my >= H) return -1;
        const o = owner[my * W + mx];
        return o >= 0 ? o : -1;
      },
      // ---- states (campaign) ----
      // WORLDSTATES: uint16 runs of 1-based state indices on a grid stateScale times coarser than the map
      loadStates(ws) {
        if (!ws || stateGrid) return !!stateGrid;
        const shift = Math.log2(ws.stateScale || 1) | 0, gw = W >> shift, gh = H >> shift;
        const bytes = Uint8Array.from(atob(ws.stateRle), ch => ch.charCodeAt(0));
        const runs = new Uint16Array(bytes.buffer, 0, bytes.length >> 1);
        const g = new Uint16Array(gw * gh);
        for (let i = 0, k = 0; i < runs.length && k < g.length; i += 2) { g.fill(runs[i], k, k + runs[i + 1]); k += runs[i + 1]; }
        stateGrid = g; stateShift = shift;
        if (G) G.setGrid("state", g, gw, gh, 1 << shift);
        return true;
      },
      // 1-based state index under a screen point, or 0
      stateAt(clientX, clientY) {
        if (!stateGrid) return 0;
        const mx = Math.floor(wrap((clientX * dpr + lastOx) / scale)), my = Math.floor((clientY * dpr + lastOys) / scale);
        if (my < 0 || my >= H) return 0;
        if (provinceStates) return provinceStates[provGrid[my * W + mx] - 1] || 0;
        return stateGrid[(my >> stateShift) * (W >> stateShift) + (mx >> stateShift)] || 0;
      },
      // where a lon/lat currently is on screen, in CSS pixels (nearest copy of the wrapping world)
      screenPos(lon, lat) {
        const SW = W * scale;
        let x = (((toX(lon) % W) + W) % W) * scale - lastOx;
        x = ((x % SW) + SW) % SW;
        if (x > screen.width) x -= SW;
        return [x / dpr, (toY(lat) * scale - lastOys) / dpr];
      },
      // lon/lat at the middle of a state (for opening the camera on a capital)
      stateCentre(index) {
        if (!stateGrid || !index) return null;
        if (!stateCentres) { // one pass over the grid for every state, then cached
          const gw = W >> stateShift, gh = H >> stateShift;
          const sx = new Float64Array(65536), sy = new Float64Array(65536), n = new Uint32Array(65536);
          for (let y = 0, i = 0; y < gh; y++) for (let x = 0; x < gw; x++, i++) { const v = stateGrid[i]; if (v) { sx[v] += x; sy[v] += y; n[v]++; } }
          stateCentres = new Map();
          for (let v = 1; v < 65536; v++) if (n[v]) stateCentres.set(v, [lonOf(((sx[v] / n[v]) + 0.5) * (1 << stateShift)), latOf(((sy[v] / n[v]) + 0.5) * (1 << stateShift))]);
        }
        return stateCentres.get(index) || null;
      },
      // push-pins [{ lon, lat, colour }] and grease-pencil circles [{ lon, lat, r (map px) }], campaign only
      setBaseFilter(f) { baseFilter = f || "none"; if (G && !G.setFilter(baseFilter)) useGL(false); force = true; draw(); },
      // "gpu" (WebGL when the browser has it) or "classic" (the 2D canvas); returns the painter in use
      setRenderer(kind) { useGL(kind !== "classic"); return glOn ? "webgl" : "2d"; },
      renderer() { return glOn ? (G.isGL2 ? "webgl2" : "webgl") : "2d"; },
      setPins(pins) { mapPins = pins || []; force = true; draw(); },
      setMarks(marks) { mapMarks = marks || []; force = true; draw(); },
      // the counters (the campaign sends them once a game day at most, with the orders and the front: one draw for all)
      setUnits(units) { mapUnits = units || []; requestDraw(); },
      // the player's armies' orders (drawn under and over the counters); redrawn only when they change
      setPlans(plans) { const sig = JSON.stringify(plans || []); if (sig === plansSig) return; plansSig = sig; mapPlans = plans || []; requestDraw(); },
      // the player's front lines: [[ourProvince, enemyProvince], ...] (rebuilt only when they change)
      setFront(pairs) {
        const sig = pairs.length + ":" + pairs.reduce((a, [x, y]) => (a * 31 + x * 7 + y) % 1000000007, 0);
        if (sig === frontSig) return;
        frontSig = sig; frontCanvas = buildFront(pairs); requestDraw();
      },
      // the army counter under a screen point (CSS px), or null
      unitAt(clientX, clientY) {
        const x = clientX * dpr, y = clientY * dpr;
        for (let i = unitHits.length - 1; i >= 0; i--) { const h = unitHits[i]; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h.key; }
        return null;
      },
      // colours: Map(stateIndex -> [r, g, b, a]) or null. Drawn over the tiles, under the names.
      // land that changed hands: paint those states in the new owner's colour and move the names
      // Land that changed hands. changes: [[stateIndex, newOwner, prevOwner, origOwner], ...]
      // The nation grid takes the new owner, then the tiles around the change are REPAINTED with the
      // map painter's own formula (tools/build_worldmap.py paint): nation colour toned toward grey, the
      // same 2x2 grain, darkened for coast (0.55), country border (0.68), state line (0.72) and province
      // line (0.84). Borders follow the new owners; an old country border inside one owner becomes a
      // state line; province lines are read from the original tiles.
      setCampaignNations(list) { campaignNations = list.map(n => [n.name, n.color]); tonedCache.clear(); areas = null; if (G) G.setNations(glNations(), colourOverride); },
      setStateOwners(changes) {
        if (!stateGrid) return;
        if (!changes) { // a new campaign: the 1936 borders again
          if (!ownerPatches.size && !ownerDirty) return;
          ownerPatches = new Map(); ownerDirty = false; patchGen++; owner.set(decodeOwner()); colourOverride.clear(); nameOverride.clear(); tonedCache.clear();
          changedRects.length = 0;
          if (glOn) { G.setNations(glNations(), colourOverride); if (G.ownersStarted()) G.setOwners(owner, owner0 || (owner0 = decodeOwner()), grainAt); }
          centreCache.clear(); highlightCache.clear(); areas = null; names = buildNames(owner, nameOverride, campaignNations); force = true; draw(); return;
        }
        if (!changes.length) return;
        if (provinceStates) projectProvinceOwners(changes, true);
        else repaintOwners(stateGrid, stateShift, changes);
      },
      // ---- provinces (the armies' map): a grid like the states', loaded with them ----
      loadProvinces(pr) {
        if (!pr || !pr.rle || provGrid) return !!provGrid;
        const shift = Math.log2(pr.scale || 2) | 0, gw = W >> shift, gh = H >> shift;
        const raw = atob(pr.rle), bytes = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
        const runs = new Uint16Array(bytes.buffer, 0, bytes.length >> 1);
        const g = new Uint16Array(gw * gh);
        for (let i = 0, k = 0; i < runs.length && k < g.length; i += 2) { g.fill(runs[i], k, k + runs[i + 1]); k += runs[i + 1]; }
        provGrid = g; provShift = shift; provLand = pr.land || 65535;
        if (G) G.setGrid("prov", g, gw, gh, 1 << shift);
        // each province's box on the grid, so repainting one never scans the world
        const n = pr.land + (pr.sea || 0) + 1;
        provBox = makeBounds(n);
        for (let y = 0, i = 0; y < gh; y++) for (let x = 0; x < gw; x++, i++) {
          const v = g[i];
          if (v) includeBounds(provBox, v, x, y, x, y);
        }
        if (shift === 0 && pr.state) {
          const states = Uint8Array.from(atob(pr.state), ch => ch.charCodeAt(0));
          provinceStates = new Uint16Array(states.buffer);
          provinceStateBox = makeBounds(65536);
          for (let p = 1; p <= provLand; p++) {
            const s = provinceStates[p - 1];
            if (s && provBox.x0[p] <= provBox.x1[p])
              includeBounds(provinceStateBox, s, provBox.x0[p], provBox.y0[p], provBox.x1[p], provBox.y1[p]);
          }
        }
        return true;
      },
      hasProvinces() { return !!provGrid; },
      // fn(province) -> the nation holding it now (or -1): pixels of land that changes hands follow it
      setOwnerSource(fn) { provOwnerFn = fn || null; },
      // for tests: the per-pixel owners and the province grid
      debugOwners() { return { owner, W, H, provGrid, provShift, provLand }; },
      // 1-based LAND province under a screen point, or 0 (sea provinces are for the navies, later)
      provinceAt(clientX, clientY) {
        if (!provGrid) return 0;
        const mx = Math.floor(wrap((clientX * dpr + lastOx) / scale)), my = Math.floor((clientY * dpr + lastOys) / scale);
        if (my < 0 || my >= H) return 0;
        const v = provGrid[(my >> provShift) * (W >> provShift) + (mx >> provShift)] || 0;
        return v <= provLand ? v : 0;
      },
      // the SEA province under a screen point (1-based among the sea provinces), or 0
      seaAt(clientX, clientY) {
        if (!provGrid) return 0;
        const mx = Math.floor(wrap((clientX * dpr + lastOx) / scale)), my = Math.floor((clientY * dpr + lastOys) / scale);
        if (my < 0 || my >= H) return 0;
        const v = provGrid[(my >> provShift) * (W >> provShift) + (mx >> provShift)] || 0;
        return v > provLand ? v - provLand : 0;
      },
      // map pixels -> [lon, lat] (province centres come in map pixels)
      lonLatOf(x, y) { return [lonOf(x), latOf(y)]; },
      // a province changed hands: [[province, newOwner, prevOwner], ...] (painted like a state's change)
      setProvinceOwners(changes) {
        if (!provGrid || !changes || !changes.length) return;
        if (provShift === 0) { projectProvinceOwners(changes); return; }
        ownerDirty = true;
        if (!owner0) owner0 = decodeOwner();
        const gw = W >> provShift, sh = provShift, B = provBox;
        for (const [v, n, prev] of changes) {
          if (!(B.x1[v] >= B.x0[v])) continue;
          const px0 = Math.max(0, (B.x0[v] << sh) - 2), py0 = Math.max(0, (B.y0[v] << sh) - 2);
          const pw = Math.min(W, ((B.x1[v] + 1) << sh) + 2) - px0, ph = Math.min(H, ((B.y1[v] + 1) << sh) + 2) - py0;
          for (let y = 0; y < ph; y++) {
            const yy = y + py0, row = (yy >> sh) * gw;
            for (let x = 0; x < pw; x++) {
              const xx = x + px0;
              if (provGrid[row + (xx >> sh)] !== v) continue;
              const k = yy * W + xx;
              if (owner[k] < 0) continue; // lakes stay
              owner[k] = n;
            }
          }
          claimRegion(px0, py0, pw, ph);
          noteChanged(px0, py0, pw, ph);
          if (glOn) { ensureOwnerTex(); G.updateOwners(px0, py0, pw, ph); } else repaintRegion(px0, py0, pw, ph, -1);
        }
        centreCache.clear(); highlightCache.clear(); areas = null;
        provinceNamesSoon();
        requestDraw(); // one redraw next frame for however many changes come in this one
      },
    };
    const currentStateGrid = () => stateGrid;
    // Country names re-flow after many small transfers (building them scans the world).
    function provinceNamesSoon() {
      if (namesTimer) return;
      namesTimer = setTimeout(() => {
        const run = () => { namesTimer = 0; if (destroyed) return; names = buildNames(owner, nameOverride, campaignNations); requestDraw(); };
        if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 3000 }); else run();
      }, 4000);
    }
    let namesIdle = 0;
    function namesSoon() {
      if (namesIdle) return;
      const run = () => { namesIdle = 0; if (destroyed) return; names = buildNames(owner, nameOverride, campaignNations); requestDraw(); };
      namesIdle = window.requestIdleCallback ? requestIdleCallback(run, { timeout: 400 }) : setTimeout(run, 0);
    }
    // repaint all of a nation's land (2D painter): its colour changed
    function repaintNation(id) {
      if (!owner0) owner0 = decodeOwner();
      let x0 = W, x1 = -1, y0 = H, y1 = -1;
      for (let y = 0; y < H; y++) { const row = y * W; for (let x = 0; x < W; x++) if (owner[row + x] === id) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } }
      if (x1 < 0) return;
      repaintRegion(x0, y0, x1 - x0 + 1, y1 - y0 + 1, id);
    }
    // the shared repaint: the cells of `grid` named in `changes` take their new owner, and the tiles around are repainted
    function repaintOwners(grid, shift, changes) {
      {
        ownerDirty = true;
        if (!owner0) owner0 = decodeOwner(); // 1936 owners, to read the original tiles correctly
        const stateGrid = grid, stateShift = shift;
        const gw = W >> stateShift, gh = H >> stateShift;
        const info = new Map();
        const gone = new Map(); // a nation that lost everything hands over every last pixel (slivers on the state grid's edges)
        for (const [i, n, p, , all] of changes) { info.set(i, { n, p: p ?? -1 }); if (all && p >= 0) gone.set(p, n); }
        let x0 = gw, x1 = -1, y0 = gh, y1 = -1;
        if (grid === currentStateGrid()) { // each state's box on the grid, measured once
          if (!stateBox) {
            stateBox = { x0: new Uint16Array(65536).fill(65535), y0: new Uint16Array(65536).fill(65535), x1: new Uint16Array(65536), y1: new Uint16Array(65536) };
            for (let y = 0, i = 0; y < gh; y++) for (let x = 0; x < gw; x++, i++) {
              const v = stateGrid[i]; if (!v) continue;
              if (x < stateBox.x0[v]) stateBox.x0[v] = x; if (x > stateBox.x1[v]) stateBox.x1[v] = x;
              if (y < stateBox.y0[v]) stateBox.y0[v] = y; if (y > stateBox.y1[v]) stateBox.y1[v] = y;
            }
          }
          for (const i of info.keys()) if (i > 0 && i < 65536 && stateBox.x1[i] >= stateBox.x0[i]) {
            x0 = Math.min(x0, stateBox.x0[i]); x1 = Math.max(x1, stateBox.x1[i]); y0 = Math.min(y0, stateBox.y0[i]); y1 = Math.max(y1, stateBox.y1[i]);
          }
        } else for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++)
          if (info.has(stateGrid[y * gw + x])) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
        if (x1 < 0) return;
        // the region: the changed states plus a 2-pixel ring (the neighbours' border pixels change too)
        const px0 = Math.max(0, (x0 << stateShift) - 2), py0 = Math.max(0, (y0 << stateShift) - 2);
        const pw = Math.min(W, ((x1 + 1) << stateShift) + 2) - px0, ph = Math.min(H, ((y1 + 1) << stateShift) + 2) - py0;
        for (let y = 0; y < ph; y++) {
          const yy = y + py0, gy = yy >> stateShift;
          for (let x = 0; x < pw; x++) {
            const xx = x + px0, st = info.get(stateGrid[gy * gw + (xx >> stateShift)]);
            if (!st) continue;
            const k = yy * W + xx;
            if (owner[k] < 0 || (st.p >= 0 && owner[k] !== st.p)) continue; // sea, lakes and the neighbours' pixels stay
            owner[k] = st.n; // clicks pick the new owner, names re-flow
          }
        }
        if (gone.size) for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
          const k = (y + py0) * W + x + px0, to = gone.get(owner[k]);
          if (to !== undefined) owner[k] = to;
        }
        claimRegion(px0, py0, pw, ph);
        centreCache.clear(); highlightCache.clear(); areas = null;
        namesSoon(); // the country names re-flow over the new borders when the browser has a moment (it scans the world)
        noteChanged(px0, py0, pw, ph);
        if (glOn) { ensureOwnerTex(); G.updateOwners(px0, py0, pw, ph); } else repaintRegion(px0, py0, pw, ph, -1);
        requestDraw();
      }
    }
    Object.assign(api, {
      // A government change renames the country on the map (null = its own name again)
      setNationLabel(id, text) {
        if (text) nameOverride.set(id, text); else if (!nameOverride.delete(id)) return;
        names = buildNames(owner, nameOverride, campaignNations);
        force = true; draw();
      },
      // A government change: the nation's land in a new colour (null = its own again), repainted like annexed land
      setNationColour(id, hex) {
        if (!stateGrid || id < 0) return;
        if (hex) colourOverride.set(id, hex); else if (colourOverride.has(id)) colourOverride.delete(id); else return;
        tonedCache.delete("now" + id);
        if (!owner0) owner0 = decodeOwner();
        ownerDirty = true;
        if (glOn) { ensureOwnerTex(); G.setNations(glNations(), colourOverride); requestDraw(); } // one texel, no pixel loop
        else repaintNation(id);
      },
      // province colours (supply map mode): Map(province -> [r, g, b, a]) or null; drawn like the state overlay
      setProvinceOverlay(colours) {
        overlaySrc = colours && provGrid ? { kind: "prov", colours } : null;
        if (glOn) { G.setOverlay("prov", overlaySrc && colours); stateOverlay = null; } // a lookup texture, no pixel loop
        else stateOverlay = overlaySrc ? makeOverlay(colours, provGrid, provShift) : null;
        force = true; draw();
      },
      // weather glyphs [{ lon, lat, sky, mud }] (weather map mode) and railway lines [[lon, lat, lon, lat]] (supply mode)
      setWeather(list) { mapWeather = list || []; force = true; draw(); },
      setRails(list) { mapRails = list || []; force = true; draw(); },
      setStateOverlay(colours) {
        if (colours && provinceStates) {
          const byProvince = new Map();
          for (let p = 1; p <= provinceStates.length; p++) {
            const colour = colours.get(provinceStates[p - 1]);
            if (colour) byProvince.set(p, colour);
          }
          api.setProvinceOverlay(byProvince);
          return;
        }
        overlaySrc = colours && stateGrid ? { kind: "state", colours } : null;
        if (glOn) { G.setOverlay("state", overlaySrc && colours); stateOverlay = null; }
        else stateOverlay = overlaySrc ? makeOverlay(colours) : null;
        force = true; draw();
      },
      setStateHighlight(index) {
        stateHlIndex = index > 0 && stateGrid ? index : 0;
        if (glOn) G.setHighlight(highlightId, stateHlIndex); // drawn by the shader: no scan of the grid
        else stateHighlight = stateHlIndex ? buildHighlight(stateGrid, index, stateShift, 70) : null;
        force = true; draw();
      },
      setHighlight(id, label) {
        highlightLabel = id >= 0 && label ? { text: String(label.text).toUpperCase(), lon: label.lon, lat: label.lat } : null;
        if (glOn) {
          highlightId = id; highlightCanvas = null;
          if (id >= 0) ensureOwnerTex();
          G.setHighlight(id, stateHlIndex);
          force = true; draw(); return;
        }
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
        const target = wrap(toX(lon) - viewW * focusFx);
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
        panTarget = null; glide.vx = glide.vy = 0;
        moveBy(dxCss, dyCss);
        // the running loop redraws next frame; while paused, schedule one coalesced draw
        if (!rafId && !panDrawQueued) panDrawQueued = requestAnimationFrame(() => { panDrawQueued = 0; draw(); });
      },
      // Let the map slide on at a speed (CSS px/s), slowing to a stop: a flick after a drag, or an arrow key held down.
      glide(vxCss, vyCss) {
        if (destroyed || paused) return;
        panTarget = null; glide.vx = vxCss; glide.vy = vyCss; wake();
      },
      zoomLimits() { return { min: ZOOM_STEPS[0], max: ZOOM_STEPS[ZOOM_STEPS.length - 1], now: zoom }; },
      areaOf(id) { if (!areas) { areas = new Uint32Array(campaignNations.length); for (const o of owner) if (o >= 0) areas[o]++; } return Math.round((areas[id] || 0) * (3 / PX_PER_DEG) ** 2); }, // in 3 px/deg units (stats were calibrated there)
      nationIndex(name) { return WM.nations.findIndex(n => n[0] === name); },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0; paused = true; destroyed = true;
        if (resizeQueued) cancelAnimationFrame(resizeQueued);
        if (panDrawQueued) cancelAnimationFrame(panDrawQueued);
        resizeQueued = panDrawQueued = 0;
        window.removeEventListener("resize", onResize);
        motionQuery.removeEventListener?.("change", onMotion);
        if (G) { G.dispose(); G = null; glOn = false; }
      },
    });
    return api;
  }

  window.PixelMap = { start };
})();
