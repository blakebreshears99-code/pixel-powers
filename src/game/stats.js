// Campaign statistics: a small monthly history of the big numbers (for the Statistics screen's charts),
// and running tallies the rules don't otherwise keep (divisions destroyed, states won and lost, ships sunk, wars).
// Plain data only; it never changes the game, so a game plays the same with or without it. No DOM here.
(function (root) {
  "use strict";
  // one row of numbers per nation; the order is fixed (saves keep rows as bare arrays)
  const FIELDS = ["civ", "mil", "dock", "man", "divs", "men", "planes", "ships", "states", "stab", "ws", "lost", "pop"];
  const F = Object.fromEntries(FIELDS.map((f, i) => [f, i]));
  const MAX_SAMPLES = 240; // twenty years of months; older months are thinned out beyond that
  const TRACKED = 10;      // the player plus the largest nine (by factories) get rows of their own in each sample
  const MAX_WARS = 60;

  const dateKey = d => d.year * 10000 + d.month * 100 + d.day;
  const num = v => Number.isFinite(v) ? Math.round(v) : 0; // a map without populations gives NaN: a save must never hold one
  const k = v => num(v / 1000); // men and manpower in thousands

  // every nation's numbers today (a nation without states is null)
  function snapshot(game) {
    const N = game.nations.length, divs = new Array(N).fill(0), men = new Array(N).fill(0), planes = new Array(N).fill(0), ships = new Array(N).fill(0);
    const army = game.army, navy = game.navy, air = game.air;
    if (army) for (const d of army.divisions) { if (d.owner >= 0 && d.owner < N) { divs[d.owner]++; men[d.owner] += d.men || 0; } }
    if (navy) for (const f of navy.fleets) if (f.owner >= 0 && f.owner < N) ships[f.owner] += navy.shipStats(f).ships;
    if (air) for (const w of air.wings) if (w.owner >= 0 && w.owner < N) for (const n of Object.values(w.planes)) planes[w.owner] += n;
    return game.nations.map((n, id) => {
      if (!n.states.length) return null;
      const r = game.resources(id);
      const ws = Math.min(1, (n.warSupport ?? 0.3) + (game.atWar(id) ? 0.2 : 0));
      const lost = army && army.lostOf ? army.lostOf(id) : 0;
      return [num(r.civ), num(r.mil), num(r.dock || 0), k(r.manpower), divs[id], k(men[id]), num(planes[id]), num(ships[id]), n.states.length,
        num(r.stability * 100), num(ws * 100), k(lost), k(r.population)];
    });
  }
  // the world's totals (stability and war support: the average, weighted by population)
  function totals(rows) {
    const t = new Array(FIELDS.length).fill(0); let w = 0;
    for (const r of rows) {
      if (!r) continue;
      for (let i = 0; i < FIELDS.length; i++) if (i !== F.stab && i !== F.ws) t[i] += r[i];
      const p = Math.max(1, r[F.pop]); t[F.stab] += r[F.stab] * p; t[F.ws] += r[F.ws] * p; w += p;
    }
    t[F.stab] = w ? Math.round(t[F.stab] / w) : 0; t[F.ws] = w ? Math.round(t[F.ws] / w) : 0;
    return t;
  }
  const size = r => r ? r[F.civ] + r[F.mil] + r[F.dock] : -1;

  function createHistory(saved) {
    let samples = [], tally = { dl: {}, sg: {}, sl: {}, ss: {}, wars: {} };
    if (saved) {
      samples = Array.isArray(saved.samples) ? saved.samples.slice() : [];
      tally = { dl: {}, sg: {}, sl: {}, ss: {}, wars: {}, ...(saved.tally || {}) };
    }
    const bump = (o, id, n = 1) => { o[id] = (o[id] || 0) + n; };
    // keep the newest half month by month; drop every other sample of the older half
    function thin() {
      if (samples.length <= MAX_SAMPLES) return;
      const old = Math.floor(samples.length / 2);
      samples = samples.slice(0, old).filter((_, i) => i % 2 === 0).concat(samples.slice(old));
    }
    const h = {
      FIELDS, F, MAX_SAMPLES,
      get samples() { return samples; },
      get tally() { return tally; },
      // one sample: the date, the world's totals, and rows for the player and the largest nations
      record(date, rows, playerId) { // playerId: a nation id, or several
        const d = typeof date === "number" ? date : dateKey(date);
        if (samples.length && samples[samples.length - 1].d >= d) return false; // once a date
        const ids = rows.map((r, i) => i).filter(i => rows[i]).sort((a, b) => size(rows[b]) - size(rows[a]) || a - b).slice(0, TRACKED);
        const keep = [].concat(playerId).filter(p => rows[p]); // (multiplayer: every player's nation)
        for (const p of keep) if (!ids.includes(p)) { const k = ids.findLastIndex(i => !keep.includes(i)); if (k >= 0) ids[k] = p; else ids.push(p); }
        const r = {}; for (const i of ids) r[i] = rows[i].slice();
        samples.push({ d, w: totals(rows), r });
        thin();
        return true;
      },
      // the tallies
      divisionLost(owner) { bump(tally.dl, owner); },
      statesMoved(moved, toId, prev) { bump(tally.sg, toId, moved.length); for (const p of prev) if (p >= 0) bump(tally.sl, p); },
      shipsSunk(sunk) { for (const [owner, byId] of Object.entries(sunk || {})) bump(tally.ss, owner, Object.values(byId).reduce((a, n) => a + n, 0)); },
      // the wars under way, by id: name, sides' leaders, first and latest date seen
      seeWars(wars, date) {
        const d = typeof date === "number" ? date : dateKey(date);
        for (const w of wars) {
          const was = tally.wars[w.id], s = w.start ? dateKey(w.start) : (was ? was[1] : d);
          tally.wars[w.id] = [w.name || "War", s, d, [...w.attackers][0] ?? -1, [...w.defenders][0] ?? -1, w.attackers.size + w.defenders.size];
        }
        const ids = Object.keys(tally.wars);
        if (ids.length > MAX_WARS) { // forget the shortest finished ones
          const live = new Set(wars.map(w => String(w.id)));
          ids.filter(i => !live.has(i)).sort((a, b) => days(tally.wars[a]) - days(tally.wars[b])).slice(0, ids.length - MAX_WARS).forEach(i => delete tally.wars[i]);
        }
      },
      toSave() { return { samples, tally }; },
    };
    return h;
  }
  // a war's length in days (from yyyymmdd keys)
  function days(w) {
    const t = x => Date.UTC(Math.floor(x / 10000), Math.floor(x / 100) % 100 - 1, x % 100) / 86400000;
    return Math.max(0, Math.round(t(w[2]) - t(w[1])));
  }

  const api = { FIELDS, F, MAX_SAMPLES, TRACKED, snapshot, totals, createHistory, warDays: days, dateKey };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPStats = api;
})(typeof window !== "undefined" ? window : globalThis);
