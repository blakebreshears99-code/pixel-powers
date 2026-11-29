// Weather: each air zone (land) and sea has a climate by month; every day a zone gets its weather from it.
// Plain JS, no DOM. Pure: the weather of a zone on a day depends only on the climate, the date and the game's seed,
// so it needs no saving and the same game always has the same weather.
//
// Climate (per zone, per month): [tmin, tmax, clear, rain, heavy rain, snow, blizzard, mud, sandstorm] - the
// weights of each kind of day, as HOI4's strategic regions give them (a local HOI4 import), or worked out from
// latitude, continent and terrain (our own map).
// today(zone) -> { sky: "clear"|"rain"|"storm"|"snow"|"blizzard"|"sand", mud: bool, t: degrees }
// Effects: move (marching speed), attack (attackers' blows), air (flying), cold (men lost a day to frost).
(function (root) {
  const SKY = ["clear", "rain", "storm", "snow", "blizzard", "sand"];
  // (near HOI4's: snow and mud stop offensives and choke the supply lines - fronts freeze in winter)
  const MOVE = { clear: 1, rain: 0.9, storm: 0.8, snow: 0.75, blizzard: 0.5, sand: 0.7 };
  const ATTACK = { clear: 1, rain: 0.95, storm: 0.85, snow: 0.85, blizzard: 0.6, sand: 0.85 };
  const SUPPLY = { clear: 1, rain: 0.95, storm: 0.85, snow: 0.85, blizzard: 0.6, sand: 0.85 }; // trucks bog down
  const AIR = { clear: 1, rain: 0.8, storm: 0.4, snow: 0.5, blizzard: 0.1, sand: 0.3 };
  const hash = (a, b, c) => { let h = Math.imul(a ^ 0x9e3779b1, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35) ^ Math.imul(c + 0x27d4eb2f, 0x165667b1); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return (h >>> 0) / 4294967296; };

  function createWeather(ctx) {
    const { G, clock } = ctx, seed = ctx.seed || 1;
    const Z = (G && G.zones) || [], R = (G && G.regions) || [];
    // ---- climates: given (HOI4), or worked out ----
    const land = Z.map((z, i) => (G.landClimate && G.landClimate[i]) || derive(z.centre, shares(z.provs)));
    const sea = R.map((r, i) => (G.seaClimate && G.seaClimate[i]) || derive(r.centre, null, true));
    function shares(provs) {
      const n = provs.length || 1, c = { desert: 0, jungle: 0, mountain: 0 };
      for (const p of provs) { const t = G.terrain && G.terrain[p]; if (t in c) c[t]++; }
      return { desert: c.desert / n, jungle: c.jungle / n, mountain: c.mountain / n };
    }
    function derive(centre, sh, isSea) {
      const [lon, lat] = ctx.lonLat ? ctx.lonLat(centre[0], centre[1]) : [0, 30];
      const a = Math.abs(lat), north = lat >= 0;
      const continental = (lon > 25 && lon < 140 && lat > 40) ? 5 : (lon > -115 && lon < -80 && lat > 35) ? 4 : 0;
      const maritime = lon > -12 && lon < 25 && lat > 35 ? 0.7 : 1; // the Atlantic keeps western Europe mild
      const tAnn = 28 - 0.42 * a - (sh ? sh.mountain * 6 : 0), amp = Math.max(1, (1 + 0.2 * a + (isSea ? -3 : continental)) * maritime);
      const ds = sh ? sh.desert : 0, js = sh ? sh.jungle : 0;
      const out = [];
      for (let m = 0; m < 12; m++) {
        const season = Math.cos(2 * Math.PI * (m - (north ? 0 : 6)) / 12); // 1 in the depth of winter
        const t = tAnn - Math.max(0, amp) * season;
        let rain = 30 * (1 - ds), heavy = 8 * (1 - ds) + 20 * js, snow = t < 0 ? 40 : t < 4 ? 10 : 0, bliz = t < -12 ? 12 : t < -5 ? 4 : 0, sand = ds > 0.3 ? 15 * ds : 0, mud = 5;
        if (lon > 65 && lon < 125 && lat > 5 && lat < 30 && m >= 5 && m <= 8) { heavy += 40; rain += 20; } // the monsoon
        const thaw = north ? (m === 2 || m === 3 || m === 9 || m === 10) : (m === 8 || m === 9 || m === 3 || m === 4);
        if (!isSea && a > 40 && a < 65 && thaw) mud = continental || (lon > 15 && lon < 60) ? 60 : 30; // the rasputitsa
        if (snow) { rain *= 0.4; heavy *= 0.4; }
        out.push([Math.round(t - 6), Math.round(t + 6), 50, Math.round(rain), Math.round(heavy), snow, bliz, isSea ? 0 : mud, Math.round(sand)]);
      }
      return out;
    }

    // ---- the day's weather in a zone (z > 0 land zone, z < 0 sea) ----
    let landCache = [], seaCache = [], cacheDay = -1; // the day's weather by zone (land z, sea -z)
    function today(z) {
      const d = clock.now(), day = d.year * 372 + d.month * 31 + d.day;
      if (day !== cacheDay) { landCache = []; seaCache = []; cacheDay = day; }
      const cache = z > 0 ? landCache : seaCache, slot = z > 0 ? z : -z;
      let w = cache[slot]; if (w) return w;
      const c = (z > 0 ? land[z - 1] : sea[-z - 1]);
      if (!c) return { sky: "clear", mud: false, t: 15 };
      const [tmin, tmax, ...wts] = c[(d.month - 1 + 12) % 12];
      // clear, rain, heavy, snow, blizzard, sand (HOI4's weights are relative to a clear sky that holds most days)
      const sky6 = [wts[0] + (G.landClimate ? 200 : 0), wts[1], wts[2], wts[3], wts[4], wts[6]];
      const total = sky6.reduce((a, b) => a + b, 0) || 1;
      let r = hash(seed, day, z) * total, k = 0;
      while (k < 5 && r >= sky6[k]) { r -= sky6[k]; k++; }
      // spells: weather tends to hold a few days (half the time it is yesterday's)
      if (hash(seed + 7, day, z) < 0.5) { const y = hash(seed, day - 1, z) * total; let rr = y, kk = 0; while (kk < 5 && rr >= sky6[kk]) { rr -= sky6[kk]; kk++; } k = kk; }
      const t = tmin + (tmax - tmin) * hash(seed + 3, day, z);
      // mud: wet ground in a region prone to it (it lingers a little after the rain)
      const wet = k === 1 || k === 2, wetBefore = hash(seed, day - 1, z) * total < sky6[0] ? false : true;
      const mud = z > 0 && t > -2 && hash(seed + 11, day, z) * 100 < wts[5] * (wet ? 0.9 : wetBefore ? 0.3 : 0.05);
      w = { sky: SKY[k], mud, t: Math.round(t) };
      cache[slot] = w;
      return w;
    }
    const zoneOfProv = p => (G.zoneOf ? G.zoneOf[p] : 0);
    // ---- effects ----
    const at = p => { const z = zoneOfProv(p); return z ? today(z) : null; };
    function move(p) { const w = at(p); if (!w) return 1; return (MOVE[w.sky] || 1) * (w.mud ? 0.5 : 1); }
    function attack(p) { const w = at(p); if (!w) return 1; return (ATTACK[w.sky] || 1) * (w.mud ? 0.8 : 1); }
    function supply(p) { const w = at(p); if (!w) return 1; return (SUPPLY[w.sky] || 1) * (w.mud ? 0.8 : 1); }
    function air(z) { const w = today(z); return AIR[w.sky] || 1; }
    // frost: a share of the men lost a day (hard winters, blizzards)
    function cold(p) { const w = at(p); if (!w) return 0; return (w.t <= -20 ? 0.002 : w.t <= -10 ? 0.0005 : 0) + (w.sky === "blizzard" ? 0.0015 : 0); }
    function describe(w) { return (w.mud ? "Mud, " : "") + ({ clear: "clear", rain: "rain", storm: "heavy rain", snow: "snow", blizzard: "blizzard", sand: "sandstorm" })[w.sky] + ", " + w.t + "°C"; }
    return { today, move, attack, supply, air, cold, describe, climate: z => (z > 0 ? land[z - 1] : sea[-z - 1]) };
  }

  const api = { createWeather };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPWeather = api;
})(typeof window !== "undefined" ? window : globalThis);
