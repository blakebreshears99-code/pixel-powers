// Multiplayer by deterministic lockstep (docs/multiplayer.md). Every player's computer runs the same game; only the
// players' ORDERS travel, through the relay on the PC that serves the game (tools/mprelay.py). The relay stamps each
// order with a game day and a sequence number; every copy applies the orders of day D, in sequence order, while it
// stands on day D (after that day's turn, before the next one). Nobody may roll into a day the host has not released,
// so an order stamped with the released day reaches every copy before any of them has passed it.
// At the end of every month each copy hashes its state; the host also files it as a checkpoint, from which a copy
// that drifted (or a player who rejoins) loads and replays the orders since.
(function (root) {
  const node = typeof module !== "undefined" && module.exports;
  const Sync = node ? require("./sync.js") : root.PPSync;
  const Save = node ? require("./save.js") : root.PPSave;
  const Clock = node ? require("./clock.js") : root.PPClock;

  // the orders a player may give (the relay reads this list from this file, so it is the one whitelist)
  const ORDER_PATHS = [
    "build", "startResearch", "cancelResearch", "startFocus", "cancelFocus", "queueFocus", "unqueueFocus", "addLine", "setLineFactories",
    "switchLine", "removeLine", "setLaw", "hireAdviser", "dismissAdviser", "answerEvent", "doAction", "peaceSubmit", "peaceTurn", "peaceLeave",
    "settlePeace", "transferStates", "construction.remove", "construction.moveUp", "divSet",
    "army.designTemplate", "army.dropTemplate", "army.setCommander", "army.formArmy", "army.addToArmy", "army.leaveArmy", "army.disbandArmy",
    "army.setArmyGeneral", "army.setArmyOrder", "army.setArmyAggression", "army.recruit", "army.disband", "army.order", "army.splitArmy",
    "army.reassignArmy", "army.raise", "navy.order", "navy.setMission", "navy.launch", "air.order", "air.launch",
    "diplomacy.persuade", "diplomacy.improve", "diplomacy.guarantee", "diplomacy.justify", "diplomacy.declare", "diplomacy.signTreaty",
    "diplomacy.carryOut", "diplomacy.answer", "diplomacy.endNap", "diplomacy.raiseTension", "diplomacy.addOpinion", "diplomacy.log", "diplomacy.setLeader",
    "diplomacy.styleFaction",
  ];
  const SPEEDS = [0, 6, 24, 48, 96, 192]; // game hours per real second, as game.js
  const MAX_LEAD = 10; // days the host may release ahead of itself (the relay allows 10)
  const ALLOWED = new Set(ORDER_PATHS);

  // a calendar day as one number (proleptic Gregorian), so the relay can count days without knowing dates
  function dayNo({ year, month, day }) {
    const y = month <= 2 ? year - 1 : year, m = month <= 2 ? month + 12 : month;
    return 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + Math.floor((153 * (m - 3) + 2) / 5) + day;
  }
  // FNV-1a over the text, two lanes: 16 hex digits
  function hashText(s) {
    let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 2246822519); }
    return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
  }
  // the state every copy must agree on: the save, without what only this copy chose (the speed), the hour within
  // the day (nothing happens between a day's turns; copies stop at different hours when paused) and the Stockpile
  // screen's flow tallies (they only count, and start afresh in a loaded copy)
  function canonical(save) { return JSON.stringify({ ...save, speed: 0, date: { ...save.date, hour: 0 }, stockLog: 0 }); }
  function stateHash(game) { return hashText(canonical(game.toSave())); }

  // ---- ownership: an order runs as its stamped nation and only on what that nation controls ----
  // (every copy checks the same order against the same state, so a forged order is ignored the same way everywhere)
  // orders whose last parameter names the nation (who = game.player.id): that parameter is never taken from a player
  const WHO_ARGS = { build: 2, startResearch: 1, cancelResearch: 1, addLine: 2, setLineFactories: 2, switchLine: 2, hireAdviser: 2, dismissAdviser: 1, setLaw: 2, startFocus: 1 };
  const isNum = v => typeof v === "number";
  const OWNS = {
    transferStates: (g, n, [list]) => Array.isArray(list) && list.every(s => s && g.states[s.index - 1] === s && s.owner === n),
    doAction: (g, n, [a, ctx]) => !!a && !!ctx && ctx.root === n && a.by === undefined,
    "army.designTemplate": (g, n, a) => a[0] === n, "army.setCommander": (g, n, a) => a[0] === n, "army.recruit": (g, n, a) => a[0] === n,
    "army.formArmy": (g, n, [nId, ids]) => nId === n && divIds(g, n, ids),
    "army.dropTemplate": (g, n, [key]) => !!g.army.TEMPLATES[key] && g.army.TEMPLATES[key].custom === n,
    "army.addToArmy": (g, n, [id, ids]) => armyOwn(g, n, id) && divIds(g, n, ids),
    "army.leaveArmy": (g, n, [ids]) => divIds(g, n, ids),
    "army.disbandArmy": (g, n, [id]) => armyOwn(g, n, id), "army.setArmyGeneral": (g, n, [id]) => armyOwn(g, n, id),
    "army.setArmyOrder": (g, n, [id]) => armyOwn(g, n, id), "army.setArmyAggression": (g, n, [id]) => armyOwn(g, n, id),
    "army.disband": (g, n, [d]) => divOwn(g, n, d), "army.order": (g, n, [d]) => divOwn(g, n, d),
    "army.splitArmy": (g, n, a) => a[0] === n, "army.reassignArmy": (g, n, a) => a[0] === n, "army.raise": (g, n, a) => a[0] === n,
    "navy.order": (g, n, [f]) => fleetOwn(g, n, f), "navy.setMission": (g, n, [f]) => fleetOwn(g, n, f), "navy.launch": (g, n, a) => a[0] === n,
    "air.order": (g, n, [w]) => !!g.air && g.air.wings.includes(w) && w.owner === n, "air.launch": (g, n, a) => a[0] === n,
    "diplomacy.persuade": (g, n, a) => a[1] === n,
    "diplomacy.improve": (g, n, a) => a[0] === n, "diplomacy.guarantee": (g, n, a) => a[0] === n, "diplomacy.justify": (g, n, a) => a[0] === n,
    "diplomacy.declare": (g, n, a) => a[0] === n, "diplomacy.signTreaty": (g, n, a) => a[0] === n,
    "diplomacy.carryOut": (g, n, [a]) => !!a && a.from === n, "diplomacy.answer": (g, n, a) => a[2] === n,
    "diplomacy.endNap": (g, n, a) => a[0] === n || a[1] === n, "diplomacy.addOpinion": (g, n, a) => a[0] === n,
    "diplomacy.setLeader": (g, n, a) => a[0] === n, "diplomacy.styleFaction": (g, n, a) => a[0] === n, "diplomacy.raiseTension": () => false,
  };
  const divOwn = (g, n, d) => !!d && !!g.army && g.army.byId(d.id) === d && d.owner === n;
  const divIds = (g, n, ids) => Array.isArray(ids) && ids.every(id => { const d = isNum(id) && g.army.byId(id); return !!d && d.owner === n; });
  const armyOwn = (g, n, id) => { const a = isNum(id) && g.army.armyById(id); return !!a && a.owner === n; };
  const fleetOwn = (g, n, f) => !!g.navy && g.navy.fleets.includes(f) && f.owner === n;
  // the order's packed arguments as its nation may give them, or null when it reaches for what isn't theirs
  function vet(game, o) {
    if (!ALLOWED.has(o.path) || !game.nations[o.nation] || !Array.isArray(o.args || [])) return null;
    let args = o.args || [];
    if (WHO_ARGS[o.path] !== undefined) args = args.slice(0, WHO_ARGS[o.path]);
    const rule = OWNS[o.path];
    if (rule) { try { if (!rule(game, o.nation, Sync.unpackArgs(args, game))) return null; } catch (e) { return null; } }
    return args;
  }

  // run one stamped order on the game, as its nation
  function execOrder(game, o) {
    if (o.path === "$control") return game.setHuman(o.args[0], o.args[1]); // a nation handed to the computer, or back
    const args = vet(game, o);
    if (!args) return { ok: false, why: "Not yours" };
    const was = game.player;
    game.player = game.nations[o.nation];
    try {
      if (o.path === "divSet") { // a few fields of the nation's own divisions
        for (const [id, f] of o.args[0] || []) { const d = game.army && game.army.byId(id); if (d && d.owner === o.nation) for (const k of ["auto", "manual", "path"]) if (k in f) d[k] = f[k]; }
        return undefined;
      }
      const parts = o.path.split("."), name = parts.pop();
      let obj = game;
      for (const p of parts) obj = obj && obj[p];
      if (!obj || typeof obj[name] !== "function") return undefined;
      return obj[name](...Sync.unpackArgs(args, game));
    } catch (e) {
      return { ok: false, why: String(e && e.message || e) }; // the same failure on every copy: the game goes on
    } finally { game.player = was; }
  }

  // drive a game in lockstep. out(msg) sends to the relay: { t: "tick", day } (host), { t: "hash", day, hash },
  // { t: "checkpoint", day, text } (host). exec(order) runs one order (default: execOrder). Feed it the relay's events
  // with receive(); call step(seconds) where the game's own step would run.
  function create(game, { out = () => {}, exec = o => execOrder(game, o), host = false, base = -Infinity, now = () => Date.now(), budgetMs = 30 } = {}) {
    let released = -Infinity, paused = true, speed = 1, carry = 0, lastSeq = -1, asked = -Infinity;
    // slow links (docs/multiplayer.md): the host releases days further ahead as the relay's round trip grows, so
    // nobody waits for a release at speed; lead = the days released ahead of the host (the others' catching-up mark)
    let lead = 2, rtt = 0;
    const asks = []; // [day, sent at]: ticks not answered yet, for the round trip
    const leadFor = () => {
      const dayMs = 24000 / SPEEDS[speed];
      return Math.max(speed >= 4 ? 2 : 1, Math.min(MAX_LEAD, 1 + Math.ceil((1.5 * rtt + 60) / dayMs)));
    };
    const queue = []; // stamped orders not yet run, in sequence order (their days never go down)
    const today = () => dayNo(game.clock.now());
    let applied = 0, late = 0;
    function pump() {
      const d = today();
      while (queue.length && queue[0].day <= d) { const o = queue.shift(); if (o.day < d) late++; applied++; exec(o); }
    }
    function receive(ev) {
      if (ev.t === "order") {
        if (ev.seq <= lastSeq) return; lastSeq = ev.seq;
        if (ev.day <= base) return; // already in the checkpoint this copy was loaded from
        queue.push(ev); pump();
      } else if (ev.t === "release") {
        released = Math.max(released, ev.day);
        if (ev.lead) lead = ev.lead;
        if (host) { const t = now(); while (asks.length && asks[0][0] <= ev.day) { const ms = t - asks.shift()[1]; rtt = rtt ? rtt * 0.8 + ms * 0.2 : ms; } }
      }
      else if (ev.t === "clock") { if (ev.paused) asks.length = 0; paused = !!ev.paused; if (ev.speed) speed = Math.max(1, Math.min(SPEEDS.length - 1, ev.speed | 0)); }
    }
    function endOfMonth(d) {
      const save = game.toSave(), hash = hashText(canonical(save));
      out({ t: "hash", day: d, hash });
      if (host) {
        const c = game.clock.now();
        out({ t: "checkpoint", day: d, hash, text: Save.serialize(save, { nation: game.player.fullName, tag: game.player.tag, date: { year: c.year, month: c.month, day: c.day }, savedAt: 0, mp: 1 }) });
      }
    }
    // one game hour; false when the next day is not released yet
    function hour() {
      const t = game.clock.now();
      if (t.hour < 23) { game.clock.advanceHours(1); return true; }
      const d = dayNo(t);
      if (d + 1 > released) return false;
      if (t.day === Clock.daysInMonth(t.year, t.month)) endOfMonth(d);
      game.clock.advanceHours(1);
      pump();
      return true;
    }
    function step(seconds = 0) {
      pump();
      let d = today();
      if (host && !paused) {
        const l = leadFor(), want = d + l;
        if (want > asked) { asked = want; asks.push([want, now()]); if (asks.length > 64) asks.shift(); out({ t: "tick", day: want, lead: l }); }
      }
      if (released < d) return 0;
      const t0 = now();
      let hours = 0;
      // behind (more than the host's release window): catch up as fast as the budget allows; when paused, all the
      // way to the released day, where everyone stands
      const goal = paused ? released : released - lead - 1;
      if (d < goal) {
        while (today() < goal && now() - t0 < budgetMs) { if (!hour()) break; hours++; }
        carry = 0;
        return hours;
      }
      if (paused) { carry = 0; return 0; }
      carry += Math.min(seconds, 0.25) * SPEEDS[speed];
      const n = Math.floor(carry); carry -= n;
      for (let i = 0; i < n; i++) { if (!hour()) { carry = 0; break; } hours++; }
      return hours;
    }
    return {
      receive, step, pump, today,
      get released() { return released; }, get paused() { return paused; }, get speed() { return speed; },
      get pending() { return queue.length; }, get lead() { return host ? leadFor() : lead; }, get rtt() { return rtt; }, get applied() { return applied; }, get late() { return late; },
      set host(v) { host = !!v; },
    };
  }

  const api = { create, execOrder, vet, dayNo, hashText, canonical, stateHash, ORDER_PATHS, SPEEDS };
  if (node) module.exports = api;
  else root.PPLockstep = api;
})(typeof window !== "undefined" ? window : globalThis);
