// The simulation worker (docs/sim-worker.md): the real game runs here, off the page's main thread, so the page
// only draws and answers clicks. It loads the same rules files as the page, plays the clock at the chosen speed,
// and posts what changed (src/game/sync.js) to the page, which keeps a mirror of the game. The player's orders
// come back as calls, run here on the real game at the next moment between game hours.
/* global importScripts */
self.window = self; // the data and rules files attach to window (in a worker, the worker's own global)
let game = null, Sync = null, tracker = null, me = -1;
let hooks = [], days = 0, lastDate = null, fullNext = true, aiNext = true, syncs = 0;
let calls = 0; // the page's orders run so far: each patch says how many it includes
let acked = true, lastSent = 0, timer = 0, last = 0, autosave = "month", busyMs = 0, simDays = 0;
const SYNC_MS = 150; // at most about seven patches a second: the page redraws its screens at most every 150 ms anyway
let slow = 1; // testing only (?simslow=6): each game day takes that many times as long, as on a slower computer

const post = (msg, transfer) => self.postMessage(msg, transfer || []);
const fail = (where, e) => post({ type: "error", where, message: String(e && e.message || e), stack: e && e.stack });

self.onmessage = e => {
  const m = e.data;
  try {
    switch (m.type) {
      case "init": init(m); break;
      case "speed": if (game) { game.setSpeed(m.speed); kick(); } break;
      case "pause": if (game) { game.setPaused(m.paused); last = 0; if (m.paused) { fullNext = aiNext = true; send(true); } else kick(); } // paused: the page gets everything break;
      case "ack": acked = true; if (game && game.paused && (fullNext || hooks.length)) send(true); break;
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
  tracker = Sync.createTracker();
  listen();
  post({ type: "ready", date: game.clock.now(), seed: game.seed });
  fullNext = true; acked = true; send(true);
}

// every hook the page may listen to: recorded with its arguments, sent with the next patch
function listen() {
  const keep = (name, important) => (...args) => {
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
  if (!game || game.paused) return;
  const now = performance.now(), dt = last ? (now - last) / 1000 : 0;
  last = now;
  const d0 = days, t0 = performance.now();
  try { game.step(dt); } catch (err) { fail("step", err); return; }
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
  const snap = game.syncState({ full, aiProduction: full && (aiNext || syncs % 48 === 0) });
  const { patch, transfer } = tracker.diff(snap);
  post({ type: "patch", patch, hooks, days, date: lastDate, calls, stats: { busyMs, simDays } }, transfer);
  hooks = []; days = 0; fullNext = false; if (full) aiNext = false; acked = false; lastSent = now;
}

// ---- the player's orders ----
function call(m) {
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
  acked = true; send(true);
}
const safe = v => { try { return Sync.packArgs([v], game)[0]; } catch (e) { return null; } };
