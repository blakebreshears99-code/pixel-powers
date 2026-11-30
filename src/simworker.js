// The simulation worker (docs/sim-worker.md): the real game runs here, off the page's main thread, so the page
// only draws and answers clicks. It loads the same rules files as the page, plays the clock at the chosen speed,
// and posts what changed (src/game/sync.js) to the page, which keeps a mirror of the game. The player's orders
// come back as calls, run here on the real game at the next moment between game hours.
/* global importScripts */
self.window = self; // the data and rules files attach to window (in a worker, the worker's own global)
let game = null, Sync = null, tracker = null, me = -1;
let hooks = [], days = 0, lastDate = null, fullNext = true, aiNext = true, syncs = 0;
let calls = 0; // the page's orders run so far: each patch says how many it includes
let mine = 0; // multiplayer: this copy's player's stamped orders run so far (the page holds patches made before its own)
let myNation = -1;
let acked = true, lastSent = 0, timer = 0, last = 0, autosave = "month", busyMs = 0, simDays = 0;
const SYNC_MS = 150; // at most about seven patches a second: the page redraws its screens at most every 150 ms anyway
let ls = null; // multiplayer: the lockstep driver (src/game/lockstep.js), which owns the clock
const NATION_ARG = { event: 2, researched: 1, built: 2, focusStart: 1 }; // hooks about one nation: only the local player's travel
let slow = 1; // testing only (?simslow=6): each game day takes that many times as long, as on a slower computer

const post = (msg, transfer) => self.postMessage(msg, transfer || []);
const fail = (where, e) => post({ type: "error", where, message: String(e && e.message || e), stack: e && e.stack });

self.onmessage = e => {
  const m = e.data;
  try {
    switch (m.type) {
      case "init": init(m); break;
      case "mp": if (ls) { ls.receive(m.ev); kick(); if (m.ev.t === "order" && ls.paused) send(true); } break;
      case "speed": if (game && !ls) { game.setSpeed(m.speed); kick(); } break;
      case "pause": if (game && !ls) { game.setPaused(m.paused); last = 0; if (m.paused) { fullNext = aiNext = true; send(true); } else kick(); } // paused: the page gets everything break;
      case "ack": acked = true; if (game && (game.paused || (ls && ls.paused)) && (fullNext || hooks.length)) send(true); break;
      case "call": call(m); break;
      case "save": post({ type: "saved", id: m.id, text: game.serialize(), date: game.clock.now() }); break;
      case "settings": if (m.autosave) autosave = m.autosave; break;
    }
  } catch (err) { fail(m.type, err); }
};

function init(m) {
  for (const url of m.scripts) importScripts(url);
  Sync = self.PPSync;
  const WM = self.WORLDMAP, ws = self.WORLDSTATES;
  if (!WM || !ws) throw new Error("no map data in the worker");
  autosave = m.autosave || "month";
  slow = Math.max(1, Math.min(20, Number(m.slow) || 1));
  const estimate = id => m.estimates[id] || { civ: 0, mil: 0, population: 0 };
  if (m.text) game = self.PPGame.loadGame(m.text, { map: WM, states: ws.states, world: ws, starts: self.PP_STARTS || {}, estimate }).game;
  else game = self.PPGame.createGame({ map: WM, states: ws.states, world: ws, start: self.PP_STARTS["1936"], estimate, ...m.params });
  me = game.player.id;
  if (m.mp) { // multiplayer: the game's own player is the host's nation on every copy; this page shows its own
    me = myNation = m.mp.me; autosave = "off";
    game.setFlowNation(me); // (the Stockpile screen's flows: this copy's player's)
    ls = self.PPLockstep.create(game, { host: m.mp.host, base: m.mp.base ?? -Infinity, out: msg => post({ type: "mp-out", msg }), exec: mpOrder });
    game.setPaused(false); // (the loop runs; the lockstep decides whether the days move)
  }
  tracker = Sync.createTracker();
  listen();
  post({ type: "ready", date: game.clock.now(), seed: game.seed });
  fullNext = true; acked = true; send(true);
}

// every hook the page may listen to: recorded with its arguments, sent with the next patch
function listen() {
  const keep = (name, important) => (...args) => {
    if (ls && NATION_ARG[name] !== undefined && args[NATION_ARG[name]] !== undefined && args[NATION_ARG[name]] !== me) return;
    hooks.push([name, Sync.packArgs(args, game)]);
    if (important) fullNext = true;
  };
  game.onDay(date => { days++; lastDate = date; if (date.day === 1) fullNext = true; });
  game.clock.onMonth(date => {
    // the monthly autosave is made here, at the same moment of the day as in a game run on the page
    if (autosave === "off" || (autosave === "year" && date.month !== 1)) return;
    hooks.push(["autosave", [game.serialize(), game.clock.now()]]);
  });
  game.onFocus(keep("focus", true)); game.onResearched(keep("researched", true)); game.onBuilt(keep("built", true));
  game.onDiplomacy(keep("diplomacy", true)); game.onEvent(keep("event", true)); game.onOwners(keep("owners", true));
  game.onLaw(keep("law", true)); game.onFocusStart(keep("focusStart", true));
  if (game.army) for (const t of ["battle", "occupy", "province", "capitulate", "division", "army"]) game.army.on(t, keep("army." + t, t === "capitulate"));
  if (game.navy) for (const t of ["battle", "sunk"]) game.navy.on(t, keep("navy." + t, false));
  if (game.air) for (const t of ["bombed", "air"]) game.air.on(t, keep("air." + t, t === "bombed"));
  if (game.occupation && game.occupation.on) game.occupation.on("uprising", keep("occupation.uprising", true));
}

// ---- the clock: as the page's frame loop did, in real seconds ----
function kick() { if (!timer) timer = setTimeout(loop, 0); }
function loop() {
  timer = 0;
  if (!game || (!ls && game.paused)) return;
  const now = performance.now(), dt = last ? (now - last) / 1000 : 0;
  last = now;
  const d0 = days, t0 = performance.now();
  try { if (ls) ls.step(dt); else game.step(dt); } catch (err) { fail("step", err); return; }
  if (days > d0) {
    if (slow > 1) { const until = performance.now() + (performance.now() - t0) * (slow - 1); while (performance.now() < until); }
    busyMs += performance.now() - t0; simDays += days - d0;
  }
  send(false);
  timer = setTimeout(loop, days > d0 ? 0 : 10);
}

// a patch when the page has taken the last one and something happened (or at once, when forced)
function send(force) {
  if (!game || !acked) return;
  const now = performance.now();
  if (!force && !days && !hooks.length) return;
  if (!force && now - lastSent < SYNC_MS) return;
  const full = fullNext || ++syncs % 6 === 0;
  const snap = game.syncState({ full, aiProduction: full && (aiNext || syncs % 48 === 0), me });
  const { patch, transfer } = tracker.diff(snap);
  post({ type: "patch", patch, hooks, days, date: lastDate, calls, mine, stats: { busyMs, simDays } }, transfer);
  hooks = []; days = 0; fullNext = false; if (full) aiNext = false; acked = false; lastSent = now;
}

// ---- multiplayer: a stamped order, run as its nation (the lockstep calls this at the order's moment) ----
function mpOrder(o) {
  if (o.path === "$control") { self.PPLockstep.execOrder(game, o); tracker.reset(); fullNext = true; return; }
  if (o.nation === myNation) mine++;
  const args = self.PPLockstep.vet(game, o); if (!args) return; // (not this nation's to order: ignored on every copy)
  const was = game.player, wasMe = me;
  game.player = game.nations[o.nation];
  try { call({ path: o.path, args }, o.nation); } catch (err) { /* the same failure on every copy */ } finally { game.player = was; me = wasMe; }
}

// ---- the player's orders ----
function call(m, nation) {
  if (nation !== undefined) me = nation;
  calls++;
  const parts = m.path.split("."), name = parts.pop();
  let obj = game;
  for (const p of parts) obj = obj && obj[p];
  let result, ok = true;
  if (m.path === "divSet") { // a few fields of the player's own divisions, set directly by the page
    for (const [id, fields] of m.args[0]) { const d = game.army && game.army.byId(id); if (d && d.owner === me) Object.assign(d, fields); }
  } else if (!obj || typeof obj[name] !== "function") { ok = false; result = "no such order: " + m.path; }
  else result = obj[name](...Sync.unpackArgs(m.args, game));
  // what the order touched is sent again in full: the page's mirror ran it too, and must end up as here
  const rows = Sync.rowsFor(m.path, me);
  tracker.reset(rows || undefined);
  fullNext = true;
  if (m.id) post({ type: "result", id: m.id, ok, result: safe(result) });
  if (nation !== undefined) return; // (multiplayer: the next patch carries it, made as the local player)
  acked = true; send(true);
}
const safe = v => { try { return Sync.packArgs([v], game)[0]; } catch (e) { return null; } };
