// The sync layer between the simulation worker and the page (docs/sim-worker.md). No DOM here.
// The worker's game hands out its state as rows (game.syncState()); a tracker remembers what it last sent and makes
// a patch of only the rows that changed (as JSON text) and of the array entries that changed (as [index, value]
// pairs in a typed array, transferred, not copied). The page decodes a patch and gives it to its mirror game
// (game.applySync). Hook calls made during the days a patch covers travel with it, objects named by reference.
(function (root) {
  // ---- worker side ----
  function createTracker() {
    let last = new Map();      // row key -> the JSON last sent
    const arrays = new Map();  // array name -> copy of what the page holds
    return {
      // snap: { t, rows: { key: value }, arrays: { name: typed array | null } } -> patch (and the buffers to transfer)
      diff(snap) {
        const set = {}; let rowCount = 0;
        for (const k in snap.rows) {
          const j = JSON.stringify(snap.rows[k]);
          if (last.get(k) !== j) { last.set(k, j); set[k] = j; rowCount++; }
        }
        const arr = {}, transfer = [];
        for (const [name, a] of Object.entries(snap.arrays || {})) {
          if (!a) continue;
          let prev = arrays.get(name);
          const pairs = [];
          if (!prev || prev.length !== a.length) { prev = new Int32Array(a.length).fill(-0x7fffffff); arrays.set(name, prev); }
          for (let i = 0; i < a.length; i++) if (prev[i] !== a[i]) { prev[i] = a[i]; pairs.push(i, a[i]); }
          if (pairs.length) { const t = Int32Array.from(pairs); arr[name] = t; transfer.push(t.buffer); }
        }
        return { patch: { t: snap.t, set, arr, rows: rowCount }, transfer };
      },
      // forget what was sent (all, or the rows whose key starts with one of the prefixes): the next patch resends it
      reset(prefixes) {
        if (!prefixes) { last = new Map(); arrays.clear(); return; }
        // "ec5" is that row; "d*" every row of that kind ("d1", "d2"...)
        const hit = (k, p) => (p.endsWith("*") ? k.startsWith(p.slice(0, -1)) && /^\d/.test(k.slice(p.length - 1)) : k === p);
        for (const k of [...last.keys()]) if (prefixes.some(p => hit(k, p))) last.delete(k);
      },
      size: () => last.size,
    };
  }

  // ---- page side ----
  // a patch's rows parsed, ready for game.applySync(t, rows, arrays)
  function decode(patch) {
    const rows = {};
    for (const k in patch.set) rows[k] = JSON.parse(patch.set[k]);
    return { t: patch.t, rows, arrays: patch.arr || {} };
  }

  // ---- hook arguments across the boundary ----
  // A hook's arguments are plain data except the game's own objects: a state, a nation, a division, an army, a
  // fleet or a wing travels as a reference ({ $: kind, id }) plus, for things that may be gone by the time the
  // page looks (a destroyed division, a sunk fleet), a copy of the object.
  function packArgs(args, game) {
    const A = game.army, N = game.navy, W = game.air, seen = new Map();
    const kindOf = v => {
      if (typeof v.index === "number" && game.states[v.index - 1] === v) return "s";
      if (typeof v.id !== "number") return null;
      if (game.nations[v.id] === v) return "n";
      if (v.tpl !== undefined && v.eq) return "d"; // a division (perhaps one just destroyed)
      if (A && A.armyById && A.armyById(v.id) === v) return "a";
      if (N && N.fleets && v.ships && v.region !== undefined && (N.fleets.includes(v) || v.owner !== undefined)) return "f";
      if (W && W.wings && v.planes && v.zone !== undefined) return "w";
      return null;
    };
    const pack = (v, depth) => {
      if (v === null || typeof v !== "object") return typeof v === "function" ? undefined : v;
      const kind = kindOf(v);
      if (kind === "s" || kind === "n") return { $: kind, id: kind === "s" ? v.index : v.id };
      if (kind) return { $: kind, id: v.id, copy: plain(v) };
      if (depth > 6) return undefined;
      if (seen.has(v)) return seen.get(v);
      if (v instanceof Set) return { $: "set", v: [...v].map(x => pack(x, depth + 1)) };
      if (v instanceof Map) return { $: "map", v: [...v].map(([a, b]) => [pack(a, depth + 1), pack(b, depth + 1)]) };
      if (ArrayBuffer.isView(v)) return v.slice ? v.slice() : v;
      if (Array.isArray(v)) { const out = []; seen.set(v, out); for (const x of v) out.push(pack(x, depth + 1)); return out; }
      const out = {}; seen.set(v, out);
      for (const k in v) { const x = pack(v[k], depth + 1); if (x !== undefined) out[k] = x; }
      return out;
    };
    return args.map(a => pack(a, 0));
  }
  const plain = o => { try { return JSON.parse(JSON.stringify(o, (k, v) => (k.startsWith("_") ? undefined : v instanceof Set ? [...v] : v))); } catch (e) { return null; } };
  // back on the page: references become the mirror's objects (or the copy, when the mirror has no such thing now)
  function unpackArgs(args, game) {
    const un = v => {
      if (v === null || typeof v !== "object" || ArrayBuffer.isView(v)) return v;
      if (Array.isArray(v)) return v.map(un);
      if (typeof v.$ === "string") {
        switch (v.$) {
          case "s": return game.states[v.id - 1] || null;
          case "n": return game.nations[v.id] || null;
          case "d": return (game.army && game.army.byId(v.id)) || v.copy;
          case "a": return (game.army && game.army.armyById && game.army.armyById(v.id)) || v.copy;
          case "f": return (game.navy && game.navy.fleets && game.navy.fleets.find(f => f.id === v.id)) || v.copy;
          case "w": return (game.air && game.air.wings && game.air.wings.find(w => w.id === v.id)) || v.copy;
          case "set": return new Set(v.v.map(un));
          case "map": return new Map(v.v.map(([a, b]) => [un(a), un(b)]));
        }
      }
      const out = {};
      for (const k in v) out[k] = un(v[k]);
      return out;
    };
    return args.map(un);
  }

  // which rows a player's order can change (the worker resends them in full after it): a list, or null = all.
  // Orders are named by their path on the game object ("build", "army.order"); "d*" is every division's row.
  const ME = "{me}";
  const ARMY = ["d*", "q*", "am", "n" + ME, "nv" + ME, "nk" + ME];
  const ACTION_ROWS = {
    build: ["ec" + ME], "construction.remove": ["ec" + ME], "construction.moveUp": ["ec" + ME],
    addLine: ["ep" + ME], setLineFactories: ["ep" + ME], switchLine: ["ep" + ME], removeLine: ["ep" + ME],
    startResearch: ["ra" + ME], cancelResearch: ["ra" + ME],
    startFocus: ["fc" + ME, "nv" + ME, "pol"], cancelFocus: ["fc" + ME, "pol"], queueFocus: ["pol"], unqueueFocus: ["pol"],
    setLaw: ["n" + ME, "nv" + ME], hireAdviser: ["n" + ME, "nv" + ME], dismissAdviser: ["n" + ME],
    divSet: ["d*"],
    "navy.order": ["nav"], "navy.setMission": ["nav"], "air.order": ["air"],
  };
  for (const k of ["designTemplate", "dropTemplate", "setCommander", "formArmy", "addToArmy", "leaveArmy", "disbandArmy", "setArmyGeneral",
    "setArmyOrder", "setArmyAggression", "recruit", "disband", "order", "splitArmy", "reassignArmy"]) ACTION_ROWS["army." + k] = ARMY;
  const rowsFor = (path, me) => { const r = ACTION_ROWS[path]; return r ? r.map(x => x.replace(ME, me)) : null; };

  const api = { createTracker, decode, packArgs, unpackArgs, rowsFor, ACTION_ROWS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPSync = api;
})(typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : globalThis);
