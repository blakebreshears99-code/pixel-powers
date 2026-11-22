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

  function build() {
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
          r = (c[0] + n) * k; g = (c[1] + n) * k; b = (c[2] + n) * k;
        }
        const k4 = i * 4;
        d[k4] = r; d[k4 + 1] = g; d[k4 + 2] = b; d[k4 + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // London, Paris, Berlin, Rome, Moscow, Tokyo, Washington
  const CAPITALS = [[-0.1, 51.5], [2.35, 48.86], [13.4, 52.52], [12.5, 41.9], [37.6, 55.75], [139.7, 35.7], [-77.0, 38.9]]
    .map(([lon, lat]) => [(lon + 180) * PX_PER_DEG, (WM.latTop - lat) * PX_PER_DEG]); // pre-projected to map pixels

  // Returns a controller: { setPaused(bool), isPaused() }.
  function start(screen, onChange) {
    // validate the visible context before doing the expensive map build
    const ctx = screen.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("2D canvas not available");
    const map = build();
    let destroyed = false;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const SPEED_CSS = 20; // on-screen CSS pixels per second, same feel at every scale and DPR
    let scale = 1, offset = 0, last = performance.now(), paused = motionQuery.matches;
    let animMs = 0, force = true, lastOx = 0, lastOys = 0, lastW = 0, lastBeat = 0, ready = false, rafId = 0;

    // The canvas runs at full device resolution and the map is drawn scaled up by an integer
    // factor, so the scroll can advance one *device* pixel at a time (smooth) while the art stays crisp.
    let viewW = 0, viewH = 0, dpr = 1; // visible area in map pixels
    function resize(redraw = true) {
      const centre = viewW ? offset + viewW / 2 : null; // keep centre longitude stable
      dpr = Math.min(2, window.devicePixelRatio || 1); // decorative canvas: cap backing store on very high-DPR screens
      screen.width = Math.round(window.innerWidth * dpr);
      screen.height = Math.round(window.innerHeight * dpr);
      scale = Math.max(1, Math.ceil(screen.height / H));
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
      const SW = W * scale; // one full map width in device pixels
      const ox = Math.round(offset * scale);
      const focusY = (WM.latTop - 32) * PX_PER_DEG; // keep ~32N (Europe..North Africa) centred
      const oy = Math.max(0, Math.min(H - viewH, focusY - viewH / 2));
      const oys = Math.round(oy * scale);
      // only redraw when the visible image actually moved by a device pixel
      const tick = Math.floor(animMs / 700);
      const beat = tick % CAPITALS.length; // frozen clock while paused keeps the exact visible state
      if (!force && ox === lastOx && oys === lastOys && screen.width === lastW && beat === lastBeat) return;
      force = false; lastOx = ox; lastOys = oys; lastW = screen.width; lastBeat = beat;

      for (let x = -ox; x < screen.width; x += SW) ctx.drawImage(map, x, -oys, SW, H * scale);
      // capitals of the major powers: small steel squares with a dark rim, blinking slowly
      {
        // staggered blink: each capital dims on its own beat, never all at once
        for (let ci = 0; ci < CAPITALS.length; ci++) {
          if ((tick + ci) % CAPITALS.length === 0) continue;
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

    function frame(now) {
      rafId = 0;
      if (resizePending) { resizePending = false; resize(false); } // size first, then the single draw below
      if (paused) { if (!rafId) draw(); return; } // pause takes effect immediately, even for a queued frame
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      animMs += dt * 1000;
      offset = wrap(offset + (SPEED_CSS * dpr / scale) * dt);
      draw();
      rafId = requestAnimationFrame(frame);
    }
    function setPaused(v) {
      if (destroyed) return; // a destroyed controller can never restart the loop
      paused = v;
      if (paused) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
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
      isPaused() { return paused; },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0; paused = true; destroyed = true;
        if (resizeQueued) cancelAnimationFrame(resizeQueued);
        window.removeEventListener("resize", onResize);
        motionQuery.removeEventListener?.("change", onMotion);
      },
    };
  }

  window.PixelMap = { start };
})();
