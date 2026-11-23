// Which states touch which: built once from the state grid (WORLDSTATES.stateRle), for armies to move on.
// buildGraph(world, mapWidth) -> { adj: [[index...]] by state index (1-based), sea: [[index...]] (short sea crossings),
//                                  centre: [[x, y]] in map pixels, dist(a, b) in km }
// The grid is a run-length list of [state value, run length] uint16 pairs (base64) at 1/stateScale resolution.
(function (root) {
  const KM_PER_PX = 5;        // the map is ~5632 px round the world; ~5 km a pixel in Europe's latitudes
  const STRAIT_CELLS = 6;     // a water gap this narrow (in grid cells, ~60 km) can be crossed by land units

  function decode(b64) {
    let bytes;
    if (typeof Buffer !== "undefined") bytes = Buffer.from(b64, "base64");
    else { const s = atob(b64); bytes = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i); }
    const runs = new Uint16Array(bytes.buffer, bytes.byteOffset, bytes.length >> 1);
    return runs;
  }

  function buildGraph(world, mapWidth) {
    if (!world || !world.stateRle || !mapWidth) return null;
    const scale = world.stateScale || 1, gw = Math.round(mapWidth / scale);
    const runs = decode(world.stateRle);
    let total = 0; for (let i = 1; i < runs.length; i += 2) total += runs[i];
    const gh = Math.floor(total / gw), grid = new Uint16Array(gw * gh);
    for (let i = 0, k = 0; i < runs.length && k < grid.length; i += 2) { const end = Math.min(k + runs[i + 1], grid.length); grid.fill(runs[i], k, end); k = end; }
    const n = world.states.length;
    const adj = Array.from({ length: n + 1 }, () => new Set()), sea = Array.from({ length: n + 1 }, () => new Set());
    const sx = new Float64Array(n + 1), sy = new Float64Array(n + 1), cnt = new Uint32Array(n + 1), coast = new Uint8Array(n + 1);
    const link = (a, b, set) => { if (a !== b && a <= n && b <= n) { set[a].add(b); set[b].add(a); } };
    for (let y = 0; y < gh; y++) {
      const row = y * gw;
      for (let x = 0; x < gw; x++) {
        const v = grid[row + x]; if (!v) continue;
        sx[v] += x; sy[v] += y; cnt[v]++;
        const r = grid[row + (x + 1) % gw]; if (r && r !== v) link(v, r, adj); else if (!r) coast[v] = 1;
        const l = grid[row + (x + gw - 1) % gw]; if (!l) coast[v] = 1;
        if (y + 1 < gh) { const d = grid[row + gw + x]; if (d && d !== v) link(v, d, adj); else if (!d) coast[v] = 1; }
        if (y > 0 && !grid[row - gw + x]) coast[v] = 1;
      }
    }
    // narrow straits: land, a short run of water, other land - along rows and columns
    for (let y = 0; y < gh; y++) {
      let lastV = 0, lastX = -99;
      for (let x = 0; x < gw; x++) { const v = grid[y * gw + x]; if (!v) continue; if (lastV && v !== lastV && x - lastX > 1 && x - lastX <= STRAIT_CELLS + 1) link(lastV, v, sea); lastV = v; lastX = x; }
    }
    for (let x = 0; x < gw; x++) {
      let lastV = 0, lastY = -99;
      for (let y = 0; y < gh; y++) { const v = grid[y * gw + x]; if (!v) continue; if (lastV && v !== lastV && y - lastY > 1 && y - lastY <= STRAIT_CELLS + 1) link(lastV, v, sea); lastV = v; lastY = y; }
    }
    for (let i = 1; i <= n; i++) for (const j of adj[i]) sea[i].delete(j); // touching by land beats a crossing
    const centre = Array.from({ length: n + 1 }, (_, i) => cnt[i] ? [(sx[i] / cnt[i] + 0.5) * scale, (sy[i] / cnt[i] + 0.5) * scale] : null);
    const W = mapWidth;
    function dist(a, b) {
      const p = centre[a], q = centre[b]; if (!p || !q) return 300;
      let dx = Math.abs(p[0] - q[0]); if (dx > W / 2) dx = W - dx;
      return Math.max(40, Math.hypot(dx, p[1] - q[1]) * KM_PER_PX);
    }
    return { adj: adj.map(s => [...s]), sea: sea.map(s => [...s]), coast: [...coast].map(Boolean), centre, dist, size: n };
  }

  const api = { buildGraph, KM_PER_PX };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPGraph = api;
})(typeof window !== "undefined" ? window : globalThis);
