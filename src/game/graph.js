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
      rle: P.rle, scale: P.scale || 2, provinces: true, names: P.names || {}, ...seaRegions(P, L, centre, seaOf, seaAdj, W),
      ...airZones(P, L, adj, sea, centre, state, vp, world.states, W), ...logistics(P, L) };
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
  // the air war's map over land: zones of about 60 provinces (HOI4's own land regions on an imported map)
  // zoneOf[landProvince] -> zone 1..Z; zones: [{ name, centre: [x, y], provs }]
  function airZones(P, L, adj, sea, centre, state, vp, stateList, W) {
    const zoneOf = new Uint16Array(L + 1);
    let names = [];
    if (P.landRegion && P.landNames) {
      const lr = decode(P.landRegion); for (let i = 0; i < L; i++) zoneOf[i + 1] = lr[i];
      names = P.landNames.slice();
    } else {
      // compact zones: from each unassigned province in reading order, gather the ~60 nearest connected ones
      const SIZE = 60, cx = p => centre[p][0], cy = p => centre[p][1];
      const d2 = (a, b) => { let dx = Math.abs(cx(a) - cx(b)); if (dx > W / 2) dx = W - dx; return dx * dx + (cy(a) - cy(b)) ** 2; };
      const order = []; for (let p = 1; p <= L; p++) if (centre[p]) order.push(p);
      order.sort((a, b) => Math.floor(cy(a) / 96) - Math.floor(cy(b) / 96) || cx(a) - cx(b)); // bands across the map
      let Z = 0; const size = [0];
      for (const seed of order) {
        if (zoneOf[seed]) continue;
        const z = ++Z; size.push(0);
        const open = [seed], seen = new Set([seed]);
        while (open.length && size[z] < SIZE) {
          let bi = 0; for (let i = 1; i < open.length; i++) if (d2(open[i], seed) < d2(open[bi], seed)) bi = i; // nearest first: round zones
          const p = open.splice(bi, 1)[0];
          if (zoneOf[p]) continue;
          zoneOf[p] = z; size[z]++;
          for (const j of adj[p].concat(sea[p])) if (!zoneOf[j] && !seen.has(j)) { seen.add(j); open.push(j); }
        }
      }
      // crumbs (under a third of a zone): join the neighbouring zone, or the nearest one for an island
      const merged = new Uint16Array(Z + 1); for (let z = 1; z <= Z; z++) merged[z] = z;
      const members = Array.from({ length: Z + 1 }, () => []); for (let p = 1; p <= L; p++) if (zoneOf[p]) members[zoneOf[p]].push(p);
      for (let z = 1; z <= Z; z++) {
        if (size[z] >= SIZE / 3) continue;
        let to = 0;
        for (const p of members[z]) for (const j of adj[p].concat(sea[p])) { const y = merged[zoneOf[j]]; if (y !== z && (!to || size[y] < size[to])) to = y; }
        if (!to) { let bd = Infinity; for (let y = 1; y <= Z; y++) if (y !== z && size[y] >= SIZE / 3 && members[y].length) { const d = d2(members[z][0], members[y][0]); if (d < bd) { bd = d; to = y; } } }
        if (!to) continue;
        merged[z] = to; size[to] += size[z]; size[z] = 0;
      }
      const renum = new Uint16Array(Z + 1); let k = 0;
      for (let z = 1; z <= Z; z++) { let r = z; while (merged[r] !== r) r = merged[r]; merged[z] = r; }
      for (let z = 1; z <= Z; z++) if (merged[z] === z) renum[z] = ++k;
      for (let p = 1; p <= L; p++) if (zoneOf[p]) zoneOf[p] = renum[merged[zoneOf[p]]];
      for (let p = 1; p <= L; p++) if (!zoneOf[p]) zoneOf[p] = 1;
      names = Array.from({ length: k }, () => "");
    }
    const Z = names.length, zones = names.map(name => ({ name, centre: [0, 0], provs: [] }));
    const sx = new Float64Array(Z + 1), sxs = new Float64Array(Z + 1), sy = new Float64Array(Z + 1), n = new Uint32Array(Z + 1), weight = new Map();
    for (let p = 1; p <= L; p++) {
      const z = zoneOf[p]; if (!z || !centre[p]) continue;
      zones[z - 1].provs.push(p);
      const a = centre[p][0] / W * 2 * Math.PI; sx[z] += Math.cos(a); sxs[z] += Math.sin(a); sy[z] += centre[p][1]; n[z]++;
      const k = z * 65536 + state[p]; weight.set(k, (weight.get(k) || 0) + 1 + vp[p]);
    }
    // a generated zone is named for the state that weighs most in it (its people and cities)
    const top = new Map(); for (const [k, w] of weight) { const z = Math.floor(k / 65536); if (!top.has(z) || w > top.get(z)[1]) top.set(z, [k % 65536, w]); }
    zones.forEach((g, k) => {
      const z = k + 1; if (n[z]) g.centre = [((Math.atan2(sxs[z], sx[z]) / (2 * Math.PI)) * W + W) % W, sy[z] / n[z]];
      if (!g.name) { const t = top.get(z); g.name = t && stateList[t[0] - 1] ? stateList[t[0] - 1].name : "Zone " + z; }
    });
    return { zones, zoneOf };
  }
  // railways (level per land province), supply hubs, river crossings ("a-b" -> 1 river, 2 a great river), climate
  function logistics(P, L) {
    const rail = new Uint8Array(L + 1), rr = P.rail ? decode(P.rail) : [];
    for (let i = 0; i < Math.min(L, rr.length); i++) rail[i + 1] = rr[i];
    const hubs = P.hubs ? [...decode(P.hubs)] : [];
    const rivers = new Map(), rv = P.rivers ? decode(P.rivers) : [];
    for (let k = 0; k + 2 < rv.length; k += 3) rivers.set(Math.min(rv[k], rv[k + 1]) * 65536 + Math.max(rv[k], rv[k + 1]), rv[k + 2]);
    return { rail, hubs, rivers, river: (a, b) => rivers.get(Math.min(a, b) * 65536 + Math.max(a, b)) || 0, landClimate: P.landClimate || null, seaClimate: P.seaClimate || null };
  }
  // each state is its own single province (no province data)
  function identity(world, g) {
    const S = g.size, state = new Uint16Array(S + 1), provsOf = [[]], main = new Uint32Array(S + 1), vp = new Uint16Array(S + 1);
    for (let s = 1; s <= S; s++) {
      state[s] = s; provsOf.push([s]); main[s] = s;
      const st = world && world.states ? world.states[s - 1] : null;
      vp[s] = st && st.vp ? st.vp.reduce((a, [, v]) => a + v, 0) : 0;
    }
    return { ...g, state, provsOf, main, terrain: new Array(S + 1).fill("plains"), vp, seaOf: g.coast.map(() => []), seaAdj: [], seaSize: 0, provinces: false, regions: [], regionOf: null, coastRegions: [], zones: [], zoneOf: null, rail: new Uint8Array(S + 1), hubs: [], rivers: new Map(), river: () => 0 };
  }

  const api = { buildGraph, provinceGraph, identity, KM_PER_PX };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPGraph = api;
})(typeof window !== "undefined" ? window : globalThis);
