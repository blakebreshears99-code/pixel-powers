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

  // The armies' map: provinces (HOI4's own, from local/hoi4 - see tools/import_hoi4.py) grouped into states.
  // provinceGraph(world, mapWidth, stateGraph) -> the same shape as buildGraph's (adj, sea, coast, centre, dist, size)
  // over land provinces 1..size, plus: state[p] (its state), provsOf[state] (its provinces), main[state] (the province
  // that stands for the state: its biggest victory point), terrain[p], vp[p], seaOf[p] (touching sea provinces).
  // Without province data each state is one province, so small test maps and the bundled map work unchanged.
  function provinceGraph(world, mapWidth, stateGraph) {
    const P = world && world.provinces;
    if (!P) return stateGraph ? identity(world, stateGraph) : null;
    const u16 = b64 => decode(b64);
    const L = P.land, n = L + P.sea, W = mapWidth;
    const st = u16(P.state), xy = u16(P.xy), pairs = u16(P.pairs), straits = u16(P.straits || ""), vpl = u16(P.vp || "");
    const state = new Uint16Array(L + 1); for (let i = 0; i < L; i++) state[i + 1] = st[i];
    const centre = new Array(n + 1).fill(null); for (let i = 0; i < n; i++) centre[i + 1] = [xy[2 * i], xy[2 * i + 1]];
    const adj = Array.from({ length: L + 1 }, () => []), sea = Array.from({ length: L + 1 }, () => []);
    const seaOf = Array.from({ length: L + 1 }, () => []), seaAdj = Array.from({ length: P.sea + 1 }, () => []);
    for (let k = 0; k < pairs.length; k += 2) {
      const a = pairs[k], b = pairs[k + 1];
      if (b <= L) { adj[a].push(b); adj[b].push(a); }
      else if (a <= L) seaOf[a].push(b);
      else { seaAdj[a - L].push(b); seaAdj[b - L].push(a); }
    }
    for (let k = 0; k < straits.length; k += 2) { const a = straits[k], b = straits[k + 1]; if (!adj[a].includes(b)) { sea[a].push(b); sea[b].push(a); } }
    const terrain = new Array(L + 1).fill("plains");
    for (let i = 0; i < L; i++) terrain[i + 1] = P.terrainCodes[P.terrain.charCodeAt(i) - 97] || "plains";
    const vp = new Uint16Array(L + 1); for (let k = 0; k < vpl.length; k += 2) vp[vpl[k]] += vpl[k + 1];
    const S = world.states.length, provsOf = Array.from({ length: S + 1 }, () => []);
    for (let p = 1; p <= L; p++) provsOf[state[p]].push(p);
    const main = new Uint32Array(S + 1);
    for (let s = 1; s <= S; s++) {
      const list = provsOf[s]; if (!list.length) continue;
      const c = stateGraph && stateGraph.centre[s];
      main[s] = list.reduce((m, p) => (vp[p] > vp[m] || (vp[p] === vp[m] && c && near(p, c) < near(m, c)) ? p : m), list[0]);
    }
    function near(p, c) { const q = centre[p]; let dx = Math.abs(q[0] - c[0]); if (dx > W / 2) dx = W - dx; return dx * dx + (q[1] - c[1]) ** 2; }
    function dist(a, b) {
      const p = centre[a], q = centre[b]; if (!p || !q) return 100;
      let dx = Math.abs(p[0] - q[0]); if (dx > W / 2) dx = W - dx;
      return Math.max(15, Math.hypot(dx, p[1] - q[1]) * KM_PER_PX);
    }
    return { adj, sea, coast: seaOf.map(l => l.length > 0), centre, dist, size: L, state, provsOf, main, terrain, vp, seaOf, seaAdj, seaSize: P.sea,
      rle: P.rle, scale: P.scale || 2, provinces: true, names: P.names || {}, ...seaRegions(P, L, centre, seaOf, seaAdj, W) };
  }
  // the navies' map: named sea regions (each a group of sea provinces), which touch, and which a coast faces
  // regionOf[seaProvince 1..S], regions: [{ name, centre: [x, y], adj: [regions], provs }], coastRegions[landProvince]
  const PASSAGES = [["Black Sea", "Aegean Sea"], ["Black Sea", "Sea of Marmara"], ["Sea of Marmara", "Aegean Sea"], ["Red Sea", "Mediterranean Sea"],
    ["Caribbean Sea", "Golfo de Panamá"], ["James Bay", "Hudson Bay"], ["Baltic Sea", "North Sea"]];
  function seaRegions(P, L, centre, seaOf, seaAdj, W) {
    if (!P.seaRegion || !P.seaNames) return { regions: [], regionOf: null, coastRegions: [] };
    const rr = decode(P.seaRegion), R = P.seaNames.length;
    const regionOf = new Uint16Array(P.sea + 1); for (let i = 0; i < P.sea; i++) regionOf[i + 1] = rr[i];
    const regions = P.seaNames.map(name => ({ name, centre: [0, 0], adj: new Set(), provs: [] }));
    const sx = new Float64Array(R + 1), sxs = new Float64Array(R + 1), sy = new Float64Array(R + 1), n = new Uint32Array(R + 1);
    for (let i = 1; i <= P.sea; i++) {
      const r = regionOf[i], c = centre[L + i]; if (!r || !c) continue;
      regions[r - 1].provs.push(L + i);
      const a = c[0] / W * 2 * Math.PI; sx[r] += Math.cos(a); sxs[r] += Math.sin(a); sy[r] += c[1]; n[r]++;
      for (const j of seaAdj[i]) { const q = regionOf[j - L]; if (q && q !== r) regions[r - 1].adj.add(q); }
    }
    // passages too narrow for the map's pixels, and the canals (the Bosporus, Suez, Panama)
    const byName = new Map(regions.map((g, k) => [g.name, k + 1]));
    for (const [a, b] of PASSAGES) { const x = byName.get(a), y = byName.get(b); if (x && y) { regions[x - 1].adj.add(y); regions[y - 1].adj.add(x); } }
    regions.forEach((g, k) => { const r = k + 1; if (n[r]) g.centre = [((Math.atan2(sxs[r], sx[r]) / (2 * Math.PI)) * W + W) % W, sy[r] / n[r]]; g.adj = [...g.adj]; });
    const coastRegions = seaOf.map(list => [...new Set(list.map(s => regionOf[s - L]).filter(Boolean))]);
    return { regions, regionOf, coastRegions };
  }
  // each state is its own single province (no province data)
  function identity(world, g) {
    const S = g.size, state = new Uint16Array(S + 1), provsOf = [[]], main = new Uint32Array(S + 1), vp = new Uint16Array(S + 1);
    for (let s = 1; s <= S; s++) {
      state[s] = s; provsOf.push([s]); main[s] = s;
      const st = world && world.states ? world.states[s - 1] : null;
      vp[s] = st && st.vp ? st.vp.reduce((a, [, v]) => a + v, 0) : 0;
    }
    return { ...g, state, provsOf, main, terrain: new Array(S + 1).fill("plains"), vp, seaOf: g.coast.map(() => []), seaAdj: [], seaSize: 0, provinces: false, regions: [], regionOf: null, coastRegions: [] };
  }

  const api = { buildGraph, provinceGraph, identity, KM_PER_PX };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPGraph = api;
})(typeof window !== "undefined" ? window : globalThis);
