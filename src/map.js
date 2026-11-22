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
  function build(lines) {
    // owner grid: -1 ocean, -2 ice, >=0 nation id
    const owner = new Int16Array(W * H);
    const raw = atob(WM.rle);
    for (let i = 0, k = 0; i < raw.length; i += 2) {
      const v = raw.charCodeAt(i), n = raw.charCodeAt(i + 1);
      const o = v === 0 ? -1 : v === 1 ? -2 : v - 2;
      owner.fill(o, k, k + n); k += n;
    }

    // nation fills pulled ~12% toward grey so bright nations don't compete with the UI
    const colors = WM.nations.map(n => {
      const c = hex(n[1]), grey = (c[0] + c[1] + c[2]) / 3;
      return c.map(v => v * 0.88 + grey * 0.12);
    });
    const at = (x, y) => owner[Math.min(H - 1, Math.max(0, y)) * W + ((x + W) % W)];

    // nearLand: ocean pixels within 2px of land (separable box dilation, no per-pixel neighbourhood scan)
    const R = 2, rows = new Uint8Array(W * H), nearLand = new Uint8Array(W * H);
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
    const img = ctx.createImageData(W, H);
    const d = img.data;
    const GRID = 15 * PX_PER_DEG;

    for (let y = 0; y < H; y++) {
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
          else if (lines) k = lines[i] === 2 ? 0.8 : lines[i] === 1 ? 0.89 : 1; // state / province edges
          r = (c[0] + n) * k; g = (c[1] + n) * k; b = (c[2] + n) * k;
        }
        const k4 = i * 4;
        d[k4] = r; d[k4 + 1] = g; d[k4 + 2] = b; d[k4 + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return { canvas, owner };
  }

  // Overlay for one nation: translucent fill plus a bright 1px border, same size as the map.
  function buildHighlight(owner, id) {
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    const img = g.createImageData(W, H), d = img.data;
    const at = (x, y) => owner[Math.min(H - 1, Math.max(0, y)) * W + ((x + W) % W)];
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (owner[y * W + x] !== id) continue;
        const edge = at(x + 1, y) !== id || at(x - 1, y) !== id || at(x, y + 1) !== id || at(x, y - 1) !== id;
        const k = (y * W + x) * 4;
        d[k] = d[k + 1] = d[k + 2] = 255;
        d[k + 3] = edge ? 235 : 34; // light tint keeps the provinces readable
      }
    g.putImageData(img, 0, 0);
    return c;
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
    let { canvas: map, owner } = build();
    // province and state lines arrive a moment later (deflated in worldmap.js); repaint once they're in
    if (WM.lines && window.DecompressionStream) {
      const bytes = Uint8Array.from(atob(WM.lines), c => c.charCodeAt(0));
      new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer()
        .then(buf => {
          if (destroyed || buf.byteLength !== W * H) return;
          map = build(new Uint8Array(buf)).canvas;
          force = true; draw();
        })
        .catch(() => { /* lines are decoration; the map works without them */ });
    }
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
      if (highlightCanvas) for (let x = -ox; x < screen.width; x += SW) ctx.drawImage(highlightCanvas, x, -oys, SW, H * scale);
      if (highlightCanvas && highlightLabel) drawLabel(ox, oys, SW);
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
          // keep at most 4 world-sized overlays (~2 MB each); drop the oldest
          if (highlightCache.size > 4) highlightCache.delete(highlightCache.keys().next().value);
        }
        highlightCanvas = id >= 0 ? highlightCache.get(id) : null;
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
      areaOf(id) { if (!areas) { areas = new Uint32Array(WM.nations.length); for (const o of owner) if (o >= 0) areas[o]++; } return areas[id] || 0; },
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
