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
  ];
  const SPEEDS = [0, 6, 24, 48, 96, 192]; // game hours per real second, as game.js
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

  // run one stamped order on the game, as its nation
  function execOrder(game, o) {
    if (o.path === "$control") return game.setHuman(o.args[0], o.args[1]); // a nation handed to the computer, or back
    if (!ALLOWED.has(o.path) || !game.nations[o.nation]) return undefined;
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
      return obj[name](...Sync.unpackArgs(o.args || [], game));
    } catch (e) {
      return { ok: false, why: String(e && e.message || e) }; // the same failure on every copy: the game goes on
    } finally { game.player = was; }
  }

  // drive a game in lockstep. out(msg) sends to the relay: { t: "tick", day } (host), { t: "hash", day, hash },
  // { t: "checkpoint", day, text } (host). exec(order) runs one order (default: execOrder). Feed it the relay's events
  // with receive(); call step(seconds) where the game's own step would run.
  function create(game, { out = () => {}, exec = o => execOrder(game, o), host = false, base = -Infinity, now = () => Date.now(), budgetMs = 30 } = {}) {
    let released = -Infinity, paused = true, speed = 1, carry = 0, lastSeq = -1, asked = -Infinity;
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
      } else if (ev.t === "release") released = Math.max(released, ev.day);
      else if (ev.t === "clock") { paused = !!ev.paused; if (ev.speed) speed = Math.max(1, Math.min(SPEEDS.length - 1, ev.speed | 0)); }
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
      if (host && !paused) { const want = d + (speed >= 4 ? 2 : 1); if (want > asked) { asked = want; out({ t: "tick", day: want }); } }
      if (released < d) return 0;
      const t0 = now();
      let hours = 0;
      // behind (more than the host's release window of up to 2 days): catch up as fast as the budget allows; when
      // paused, all the way to the released day, where everyone stands
      const goal = paused ? released : released - 3;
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
      get pending() { return queue.length; }, get applied() { return applied; }, get late() { return late; },
      set host(v) { host = !!v; },
    };
  }

  const api = { create, execOrder, dayNo, hashText, canonical, stateHash, ORDER_PATHS, SPEEDS };
  if (node) module.exports = api;
  else root.PPLockstep = api;
})(typeof window !== "undefined" ? window : globalThis);
