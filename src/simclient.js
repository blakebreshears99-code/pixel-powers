// The page's side of the simulation worker (docs/sim-worker.md).
// The page builds its game exactly as before (createGame / loadGame) and hands it here: it becomes a MIRROR of the
// game the worker runs. Its reads work as always (it is a real game, brought up to date by the worker's patches);
// its clock never runs here; the player's orders run on the mirror at once (so the screens get their answer) and are
// sent to the worker, which runs them on the real game and resends what they touched. Hooks the screens register
// (onFocus, army.on...) are fed by the worker's hook calls, after the patch they belong to.
// If the worker can't start (file:// pages, an old browser) or fails, the game simply runs here as before.
(function (root) {
  const ORDERS = {
    "": ["build", "startResearch", "cancelResearch", "startFocus", "cancelFocus", "queueFocus", "unqueueFocus", "addLine", "setLineFactories",
      "switchLine", "removeLine", "setLaw", "hireAdviser", "dismissAdviser", "answerEvent", "doAction", "peaceSubmit", "peaceTurn", "peaceLeave",
      "settlePeace", "transferStates"],
    army: ["designTemplate", "dropTemplate", "setCommander", "formArmy", "addToArmy", "leaveArmy", "disbandArmy", "setArmyGeneral", "setArmyOrder",
      "setArmyAggression", "recruit", "disband", "order", "splitArmy", "reassignArmy", "raise"],
    navy: ["order", "setMission", "launch"],
    air: ["order", "launch"],
    diplomacy: ["persuade", "improve", "guarantee", "justify", "declare", "signTreaty", "carryOut", "answer", "endNap", "raiseTension", "addOpinion",
      "log", "setLeader", "styleFaction"],
  };
  const HOOKS = { onDay: "day", onFocus: "focus", onResearched: "researched", onBuilt: "built", onDiplomacy: "diplomacy", onEvent: "event",
    onOwners: "owners", onLaw: "law", onFocusStart: "focusStart" };

  // the Options setting (Simulation: Background / On the page; ?sim=worker or ?sim=main in the address overrides it)
  // a worker can run the game here at all (multiplayer needs one, whatever the Options say)
  function available() { return location.protocol !== "file:" && typeof Worker === "function"; } // (file:// pages can't load the game's files in one)
  function wanted() {
    if (!available()) return false;
    try { if (new URLSearchParams(location.search).has("days")) return false; } catch (e) { /* no address */ } // (the dev shortcut runs days on the page's game)
    return !(root.PPSettings && root.PPSettings.sim === "page") && typeof Worker === "function";
  }

  // start({ mirror, params | text, scripts, estimates, autosave }) -> Promise of the game the page should use
  // mp (multiplayer, src/mpclient.js): { host, me, base, order(path, packedArgs), clock({ paused, speed }), out(msg) }
  function start({ mirror, params = null, text = null, scripts, estimates, autosave = "month", timeout = 60000, mp = null }) {
    let worker;
    try { worker = new Worker("src/simworker.js?v=p49"); } catch (e) { console.warn("sim worker unavailable:", e); return Promise.resolve(mirror); }
    return new Promise(resolve => {
      let done = false;
      const giveUp = why => { if (done) return; done = true; console.warn("sim worker: " + why + " - the game runs on the page"); try { worker.terminate(); } catch (e) { /* gone */ } resolve(mirror); };
      const timer = setTimeout(() => giveUp("no answer"), timeout);
      worker.onerror = e => { e.preventDefault?.(); giveUp(e.message || "failed to load"); };
      worker.onmessage = e => {
        const m = e.data;
        if (m.type === "error" && !done) { clearTimeout(timer); giveUp(m.message); return; }
        if (m.type !== "ready" || done) return;
        clearTimeout(timer); done = true;
        resolve(wrap(mirror, worker, mp));
      };
      let slow = 1; try { slow = Number(new URLSearchParams(location.search).get("simslow")) || 1; } catch (e) { /* no address */ }
      worker.postMessage({ type: "init", scripts, estimates, params, text, autosave, slow, mp: mp ? { host: mp.host, me: mp.me, base: mp.base } : null });
    });
  }

  function wrap(game, worker, mp = null) {
    const Sync = root.PPSync;
    const listeners = new Map(), undo = [], waiting = new Map();
    const hookCount = {};
    let autosaveSent = (root.PPSettings && root.PPSettings.autosave) || "month";
    let seq = 0, failed = false, autosaveFn = null, stats = { busyMs: 0, simDays: 0 }, patches = 0, applyMs = 0;
    const on = (name, fn) => { if (!listeners.has(name)) listeners.set(name, []); listeners.get(name).push(fn); };
    const replace = (obj, key, fn) => { const had = Object.prototype.hasOwnProperty.call(obj, key); undo.push([obj, key, obj[key], had]); obj[key] = fn; };
    let sent = 0, sentAt = 0; // orders sent: a patch made before the worker ran them waits, so the screens never see an order undone
    const send = (path, args, packed) => {
      if (failed) return;
      if (mp) { // multiplayer: to the relay, stamped, and back to every copy; the patches wait for it as below
        sent++; sentAt = performance.now();
        const p = mp.order(path, packed || Sync.packArgs(args, game));
        if (p && p.then) p.then(r => { if (!r) sent--; }, () => { sent--; }); // (refused by the relay: it never comes back)
        return;
      }
      sent++; worker.postMessage({ type: "call", path, args: packed || Sync.packArgs(args, game) });
    };

    // the screens' hooks: kept here, fed by the worker
    const origHooks = [];
    for (const [method, name] of Object.entries(HOOKS)) if (typeof game[method] === "function") { origHooks.push([game, method, game[method]]); replace(game, method, fn => on(name, fn)); }
    for (const sub of ["army", "navy", "air", "occupation"]) {
      const o = game[sub]; if (!o || typeof o.on !== "function") continue;
      origHooks.push([o, "on", o.on]);
      replace(o, "on", (type, fn) => on(sub + "." + type, fn));
    }
    origHooks.push([game.clock, "onDay", game.clock.onDay], [game.clock, "onMonth", game.clock.onMonth]);
    replace(game.clock, "onDay", fn => on("day", fn));
    replace(game.clock, "onMonth", fn => on("month", fn)); // (the autosave is made in the worker: see onAutosave)

    // orders: run here for their answer, and in the worker for real
    for (const [sub, names] of Object.entries(ORDERS)) {
      const o = sub ? game[sub] : game; if (!o) continue;
      for (const name of names) {
        const orig = o[name]; if (typeof orig !== "function") continue;
        const path = sub ? sub + "." + name : name;
        replace(o, name, function (...args) { const packed = Sync.packArgs(args, game); const r = orig.apply(this, args); send(path, args, packed); return r; });
      }
    }
    // the player's construction queue (game.construction is a getter: the same queue object all game long)
    const q = game.construction;
    for (const name of ["remove", "moveUp"]) {
      const orig = q[name]; if (typeof orig !== "function") continue;
      replace(q, name, (...args) => { const r = orig(...args); send("construction." + name, args); return r; });
    }

    // the clock: speed and pause are the worker's; the page's step does nothing
    const origSpeed = game.setSpeed, origPaused = game.setPaused, origStep = game.step;
    // (multiplayer: the host's clock goes to the relay and comes back to everyone; the others can't change it)
    const want = { paused: game.paused, speed: game.speed }; // (multiplayer: what the host asked for, before the relay echoes it)
    // (one message for a click that sets the speed and unpauses: two could arrive in the wrong order on a slow link)
    let clockSoon = false;
    const pushClock = () => { if (!mp.host || clockSoon) return; clockSoon = true; queueMicrotask(() => { clockSoon = false; mp.clock({ ...want }); }); };
    replace(game, "setSpeed", s => { if (mp) { want.speed = Math.max(1, Math.min(5, s | 0)); pushClock(); return; } origSpeed(s); if (!failed) worker.postMessage({ type: "speed", speed: game.speed }); });
    replace(game, "setPaused", p => { if (mp) { want.paused = !!p; pushClock(); return; } origPaused(p); if (!failed) worker.postMessage({ type: "pause", paused: game.paused }); });
    replace(game, "step", () => 0);

    // the patches
    const held = [];
    worker.onmessage = e => {
      const m = e.data;
      if (m.type === "patch") {
        worker.postMessage({ type: "ack" });
        held.push(m);
        if (mp ? (m.mine || 0) < sent && performance.now() - sentAt < 4000 : (m.calls || 0) < sent) return; // made before our last order ran: wait for the one after it
        // (multiplayer: the order goes round the relay first; a lost one stops holding the screens after 4 s)
        for (const p of held.splice(0)) take(p);
      } else if (m.type === "mp-out") { if (mp) mp.out(m.msg); }
      else if (m.type === "saved") { const w = waiting.get(m.id); waiting.delete(m.id); if (w) w(m.text); }
      else if (m.type === "error") { console.error("sim worker:", m.where, m.message, m.stack); if (m.where === "step" || m.where === "init") fallBack(); }
    };
    function take(m) {
      {
        const t0 = performance.now();
        try {
          const d = Sync.decode(m.patch);
          game.applySync(d.t, d.rows, d.arrays);
        } catch (err) { console.error("sim worker patch:", err); }
        applyMs += performance.now() - t0; patches++;
        if (m.stats) stats = m.stats;
        const auto = (root.PPSettings && root.PPSettings.autosave) || "month"; // the Options may change while playing
        if (auto !== autosaveSent) { autosaveSent = auto; worker.postMessage({ type: "settings", autosave: auto }); }
        for (const [name] of m.hooks) hookCount[name] = (hookCount[name] || 0) + 1;
        for (const [name, args] of m.hooks) {
          if (name === "autosave") { try { autosaveFn && autosaveFn(args[0]); } catch (err) { console.error(err); } continue; }
          const fns = listeners.get(name); if (!fns) continue;
          const real = Sync.unpackArgs(args, game);
          for (const fn of fns) { try { fn(...real); } catch (err) { console.error("hook " + name + ":", err); } }
        }
        if (m.days) for (const fn of listeners.get("day") || []) { try { fn(m.date || game.clock.now()); } catch (err) { console.error(err); } }
      }
    }
    worker.onerror = e => { console.error("sim worker failed:", e.message); fallBack(); };

    // the worker gone: the mirror becomes the game, run here from where it stands
    function fallBack() {
      if (failed) return; failed = true;
      if (mp) { try { worker.terminate(); } catch (e) { /* gone */ } if (root.PPApp && root.PPApp.toast) root.PPApp.toast("The simulation stopped: leave and rejoin the game"); return; } // (a shared game can't run on the page)
      try { worker.terminate(); } catch (e) { /* gone */ }
      for (let i = undo.length - 1; i >= 0; i--) { const [obj, key, val, had] = undo[i]; if (had) obj[key] = val; else delete obj[key]; }
      for (const [obj, method, orig] of origHooks) {
        const sub = method === "on" ? Object.keys({ army: 0, navy: 0, air: 0, occupation: 0 }).find(k => game[k] === obj) : null;
        for (const [name, fns] of listeners) {
          if (name === "month" && obj === game.clock && method === "onMonth") fns.forEach(fn => orig(fn));
          else if (name === "day" && obj === game && method === "onDay") fns.forEach(fn => orig(fn));
          else if (sub && name.startsWith(sub + ".")) fns.forEach(fn => orig(name.slice(sub.length + 1), fn));
          else if (obj === game && HOOKS[method] === name && name !== "day") fns.forEach(fn => orig(fn));
        }
      }
      game.remote = null;
      if (game.paused === false) origPaused(false); // (the page's frame loop steps it from now on)
      if (root.PPApp && root.PPApp.toast) root.PPApp.toast("The simulation worker stopped: the game carries on in the page");
    }

    game.remote = {
      mode: "worker",
      // the worker's own save (the real game's); the mirror's serialize() is the same as of the last full patch
      save: () => new Promise(resolve => { if (failed) { resolve(game.serialize()); return; } const id = ++seq; waiting.set(id, resolve); worker.postMessage({ type: "save", id }); }),
      onAutosave(fn) { autosaveFn = fn; },
      settings(s) { if (!failed) worker.postMessage({ type: "settings", ...s }); },
      // a few fields of the player's divisions, set by the screens directly ([[id, { field: value }]...])
      setDivisions(list) { for (const [id, f] of list) { const d = game.army.byId(id); if (d) Object.assign(d, f); } send("divSet", [list]); },
      // multiplayer: the relay's events for the lockstep in the worker; the clock is shown here too
      mp: mp ? {
        receive(ev) {
          if (failed) return;
          worker.postMessage({ type: "mp", ev });
          if (ev.t === "clock") { origPaused(!!ev.paused); if (ev.speed) origSpeed(ev.speed); want.paused = !!ev.paused; want.speed = game.speed; }
        },
        set host(v) { mp.host = v; },
      } : null,
      stats: () => ({ ...stats, patches, applyMs, hooks: { ...hookCount } }),
      stop() { failed = true; try { worker.terminate(); } catch (e) { /* gone */ } },
      local: () => fallBack(), // from now on the game runs on the page, from where the mirror stands
      get failed() { return failed; },
    };
    return game;
  }

  root.PPSimClient = { available, wanted, start };
})(typeof window !== "undefined" ? window : globalThis);
