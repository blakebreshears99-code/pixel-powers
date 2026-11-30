// Campaign screen: top bar (nation, resources, clock), map clicks on states, state panel.
// The rules live in src/game/*.js; this file only connects them to the page.
(function () {
  const app = window.PPApp, WM = window.WORLDMAP;
  if (!app || !WM || !window.PPGame) return;
  const $ = id => document.getElementById(id);
  const map = app.map, canvas = $("world"), screen = $("campaign");
  let game = null, rafId = 0, last = 0, selectedState = 0, statesReady = null;
  let mp = null; // multiplayer (src/mpclient.js): { host, me, leave() ... } while this campaign is shared

  // ---------- states are loaded only when a campaign starts ----------
  function loadStates() {
    if (window.WORLDSTATES) return Promise.resolve(window.WORLDSTATES);
    if (statesReady) return statesReady;
    const src = WM.source === "hoi4" ? "local/hoi4/worldstates.js" : "src/worldstates.js";
    statesReady = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => (window.WORLDSTATES ? resolve(window.WORLDSTATES) : reject(new Error("no state data")));
      s.onerror = () => { statesReady = null; reject(new Error("could not load " + src)); };
      document.head.appendChild(s);
    });
    return statesReady;
  }

  // campaign messages, HOI4-style: most slide in at the corner and fade (nothing to click away); only the few that
  // change everything - war on us, a surrender, an invasion, the peace - open the dispatch in the middle and wait for OK.
  // Every message is kept in the log (the Log button, last 40, newest first).
  const notes = [], alerts = [];
  const whenNow = () => { const d = game ? game.clock.now() : null; return d ? d.day + " " + MON[d.month - 1] + " " + d.year : ""; };
  const telegram = (msg, opts = {}) => {
    const text = String(msg).replace(/[.!]+$/, "");
    notes.unshift({ text, when: whenNow(), alert: !!opts.alert }); if (notes.length > 40) notes.length = 40;
    if (opts.alert) { app.sfx.telegraph?.(); alerts.unshift({ text, when: whenNow() }); showDispatch(); return; }
    if (!opts.quiet) app.sfx.click?.();
    toast(text, opts);
  };
  // the corner: newest on top, five at most, gone after a few seconds (held while the mouse is on it), click to dismiss
  function toast(text, opts) {
    const box = $("c-toasts"); if (!box) { app.toast(text); return; }
    const li = document.createElement("li");
    li.className = "c-toast" + (opts.bad ? " bad" : opts.good ? " good" : "");
    li.innerHTML = "<small></small><span></span>"; li.querySelector("small").textContent = whenNow(); li.querySelector("span").textContent = text;
    li.title = "Click to dismiss";
    let timer = 0;
    const go = () => { li.classList.add("out"); setTimeout(() => li.remove(), 300); };
    const arm = () => { clearTimeout(timer); timer = setTimeout(go, opts.long ? 9000 : 5000); };
    li.addEventListener("mouseenter", () => clearTimeout(timer)); li.addEventListener("mouseleave", arm); li.addEventListener("click", go);
    box.prepend(li); arm();
    while (box.children.length > 5) box.lastElementChild.remove();
  }
  function showDispatch(list = alerts, title) {
    const box = $("c-note"); if (!box) return;
    const ul = $("nt-list"); ul.textContent = "";
    for (const n of list) { const li = document.createElement("li"); li.innerHTML = "<small></small><span></span>"; li.querySelector("small").textContent = n.when; li.querySelector("span").textContent = n.text.toUpperCase() + " STOP"; ul.appendChild(li); }
    $("nt-count").textContent = title || (list.length > 1 ? list.length + " dispatches" : "Dispatch");
    if (box.hidden && $("c-peace").hidden) { box.hidden = false; $("nt-ok").focus({ preventScroll: true }); } // (they wait while the peace conference sits)
  }
  function closeNotes() { alerts.length = 0; $("c-note").hidden = true; }

  // ---------- formatting ----------
  const big = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "K" : String(Math.round(n));
  const pct = v => Math.round(v * 100) + "%";
  const IDEO = { democratic: "Democratic", fascist: "Fascist", communist: "Communist", nonaligned: "Non-aligned" };
  const CATEGORY = s => (s || "").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()) || "-";

  // ---------- start ----------
  async function begin(nationId, difficulty = "regular", custom = null, historicalAI = true) {
    let ws;
    try { ws = await loadStates(); } catch (e) { console.error(e); app.toast("State data failed to load - reload and try again."); return; }
    map.loadStates(ws); map.loadProvinces(ws.provinces); map.setOwnerSource(v => (game && game.army ? game.army.provCtrl(v) ?? -1 : -1)); // land pixels follow who holds them
    const start = (window.PP_STARTS || {})["1936"];
    const params = { player: nationId, difficulty, custom, historicalAI, seed: Math.floor(Math.random() * 0x7fffffff) };
    setup(await simulated(window.PPGame.createGame({ map: WM, states: ws.states, world: ws, start, estimate: app.estimate, ...params }), { params }));
    slot = -1;
    app.show("campaign");
    showNewspaper();
  }
  // ---------- multiplayer (src/mpclient.js, docs/multiplayer.md) ----------
  // the same game on every player's computer: the mirror shows this player's nation, the worker runs the host's
  // game in lockstep. text: a checkpoint to start from (rejoin, resync); else the game starts from its parameters.
  async function beginMP({ params: all, humans, primary, me, text = null, hooks }) {
    const { start: _startId, ...params } = all; // (the relay names the start date; only 1936 exists)
    // (multiplayer always runs the game in the background simulation, whatever Options > Simulation says)
    if (!window.PPSimClient || !window.PPSimClient.available()) { app.toast(MP_NO_WORKER); return null; }
    let ws;
    try { ws = await loadStates(); } catch (e) { console.error(e); app.toast("State data failed to load - reload and try again."); return null; }
    map.loadStates(ws); map.loadProvinces(ws.provinces); map.setOwnerSource(v => (game && game.army ? game.army.provCtrl(v) ?? -1 : -1));
    const start = (window.PP_STARTS || {})["1936"];
    const g0 = text ? window.PPGame.loadGame(text, { map: WM, states: ws.states, world: ws, starts: window.PP_STARTS || {}, estimate: app.estimate }).game
      : window.PPGame.createGame({ map: WM, states: ws.states, world: ws, start, estimate: app.estimate, ...params, player: primary, humans });
    g0.player = g0.nations[me]; // (the worker's game keeps the host's nation as its player, the same on every copy)
    const g = await simulated(g0, text ? { text, mp: hooks } : { params: { ...params, player: primary, humans }, mp: hooks }, true);
    if (!g.remote || !g.remote.mp) { app.toast("The simulation could not start in the background: multiplayer is not possible here"); return null; }
    mp = hooks;
    setup(g);
    slot = -1;
    app.show("campaign");
    mpControls();
    if (!text) showNewspaper();
    run();
    return g;
  }
  const MP_NO_WORKER = "Multiplayer needs the background simulation (a Web Worker), which this browser can't run here. Open the game's link (http://...) in an up-to-date Chrome, Edge or Firefox.";
  // only the host keeps time: the others see the speed but can't change it
  function mpControls() {
    const others = !!mp && !mp.host;
    for (const b of [$("c-pause"), ...document.querySelectorAll("#campaign [data-speed]")]) {
      b.classList.toggle("mp-locked", others);
      if (others) { b.dataset.mpTitle = b.title || ""; b.title = "Host controls time"; b.setAttribute("aria-disabled", "true"); }
      else if (b.dataset.mpTitle !== undefined) { b.title = b.dataset.mpTitle; delete b.dataset.mpTitle; b.removeAttribute("aria-disabled"); }
    }
  }
  // the relay's clock changed (the mirror has it already): show it
  function mpClock() { if (!game) return; renderSpeed(); run(); }
  // ---------- the simulation worker (src/simclient.js, docs/sim-worker.md) ----------
  // The game built here becomes a mirror of the same game run in a Web Worker, so the clock's work leaves the page;
  // ?sim=main (or no Worker support) keeps it all here, as before.
  function simulated(g, init, force = false) {
    if (!window.PPSimClient || !(force ? window.PPSimClient.available() : window.PPSimClient.wanted())) return Promise.resolve(g);
    const abs = u => new URL(u, location.href).href;
    const hoi4 = WM.source === "hoi4";
    const rules = [...document.querySelectorAll("script[src]")].map(x => x.getAttribute("src")).filter(u => /^src\/game\//.test(u));
    const scripts = [hoi4 ? "local/hoi4/worldmap.js" : "src/worldmap.js", hoi4 ? "local/hoi4/worldstates.js" : "src/worldstates.js", ...rules].map(abs);
    const estimates = WM.nations.map((_, i) => app.estimate(i));
    return window.PPSimClient.start({ mirror: g, scripts, estimates, autosave: (window.PPSettings && window.PPSettings.autosave) || "month", ...init });
  }
  // a few fields of the player's divisions, set by the screens (in the worker too, when it runs the game)
  function setDivs(list) {
    if (game.remote) { game.remote.setDivisions(list); return; }
    for (const [id, f] of list) { const d = game.army.byId(id); if (d) Object.assign(d, f); }
  }
  // a new campaign opens on the morning paper
  // while a campaign dialog is open, everything else (bar, panels, map) ignores clicks and focus
  function setInert(keepId) {
    for (const el of [...$("campaign").children, $("world")]) el.inert = !!keepId && el.id !== keepId;
  }
  function showNewspaper() {
    const p = game.player, major = (window.NATIONS?.majors || []).find(n => n.name === p.name);
    const NAME = p.fullName.toUpperCase();
    $("np-head").textContent = major?.opening || "NEW YEAR OPENS IN " + NAME;
    $("np-deck").textContent = p.fullName + " \u2014 1 January";
    $("np-body").textContent = major?.blurb || "A smaller power faces an uncertain year. Ministers in the capital weigh industry, the army and the friendships that may decide its fate.";
    $("np-body2").textContent = game.resources(p.id).civ + " civil works and " + game.resources(p.id).mil + " armament works are in operation.";
    $("c-news").hidden = false;
    app.sfx.page?.();
    setInert("c-news");
    $("np-go").focus();
  }
  $("np-go").addEventListener("click", () => { $("c-news").hidden = true; setInert(false); app.sfx.stamp?.(); $("c-name").focus(); });
  // the 1936 owner of every state (to know which borders a loaded save has changed)
  const ws0Owner = new Map();
  // flags and government colours
  const ideology1936 = new Map();
  function paintPlayerFlag() {
    const p = game.player, has = window.PPFlags && window.PPFlags.paint($("c-flag"), p.id, p.ideology, 2);
    $("c-plate").classList.toggle("has-flag", !!has);
  }
  function onGovernment(e) {
    const n = game.nations[e.actor];
    // a new government, a new colour on the map (back to its own colour under its 1936 government)
    const back = n.ideology === ideology1936.get(n.id);
    map.setNationColour(n.id, n.keepColor ? n.color : back ? null : window.PPFlags.tint(n.color, n.ideology));
    map.setNationLabel(n.id, n.mapName || (back ? null : n.fullName)); // "SOCIALIST REPUBLIC OF GERMANY" on the map
    if (n === game.player) { paintPlayerFlag(); $("c-name").textContent = n.fullName; $("c-plate").title = n.fullName; app.sfx.stamp?.(); }
    if (selectedState) renderPanel();
  }
  // a proclaimed new name: the map label and (for the player) the top bar
  function onRename(e) {
    const n = game.nations[e.actor];
    map.setNationLabel(n.id, n.mapName || n.fullName);
    if (n.keepColor) map.setNationColour(n.id, n.color); // a new name can come with a new colour and flag
    if (n === game.player) { paintPlayerFlag(); $("c-plate").style.setProperty("--c", n.color); $("c-name").textContent = n.fullName; $("c-plate").title = n.fullName; app.sfx.horn?.(); }
    if (selectedState) renderPanel();
  }
  function setup(g) {
    if (game && game !== g && game.remote) game.remote.stop(); // the last campaign's worker
    game = g;
    if (game.remote) game.remote.onAutosave(text => saveNow(true, text)); // made in the worker, on the month's turn
    if (window.PPFlags) window.PPFlags.customOf = id => game && game.nations[id] && game.nations[id].flag;
    if (!ws0Owner.size) { const idx = new Map(g.nations.map(n => [n.tag, n.id])); g.nations.forEach(n => idx.set(n.name, n.id)); (window.WORLDSTATES?.states || []).forEach((s, i) => ws0Owner.set(i + 1, idx.get(s.owner) ?? -1)); }
    // the panels redraw once a day - or once a frame at the uncapped testing speed
    game.onDay(() => { uiDirty = true; }); // the frame loop refreshes the screens, at most every 150 ms
    focusTreeFor = null; recentNews.length = 0;
    for (const id of ["fo-current", "fo-spirits", "lw-body", "rt-tree", "cq-list"]) delete $(id).dataset.sig; // a new game redraws everything once
    game.onFocus((n, f) => {
      focusNews(n, f);
      if (n !== game.player) return;
      telegram("Focus complete - " + f.name, { good: true });
      renderBar(); paintBuildMap(); if (selectedState) renderPanel();
    });
    renderFocus();
    game.onResearched(t => { telegram("Research complete - " + t.name, { good: true }); renderBar(); });
    game.onBuilt((d, s) => { telegram((NAMES[d.type] || "Building") + " complete in " + s.name); if (selectedState === s.index) renderPanel(); paintBuildMap(); paintMarks(); });
    game.clock.onMonth(() => { const a = window.PPSettings && window.PPSettings.autosave; if (a === "off" || (a === "year" && game.clock.now().month !== 1)) return; saveNow(true); });
    game.onDiplomacy(onDiplomacy);
    game.onDiplomacy(e => { if (e.type === "government") onGovernment(e); else if (e.type === "rename") onRename(e); });
    // the Factions map mode follows joins, leaves, new subjects and annexations as they happen
    game.onDiplomacy(e => { if (mapMode === "factions" && ["faction", "puppet", "annex", "government", "liberated", "exile", "peace", "war"].includes(e.type)) paintMode(); });
    game.onEvent(() => showEvent());
    if (game.conference) setTimeout(openPeace, 0);
    // borders: the 1936 map, then anything this campaign has already changed (a loaded save)
    map.setCampaignNations(game.nations);
    map.setStateOwners(null);
    const changed = game.states.filter(s => { const o = ws0Owner.get(s.index); return o !== undefined && o !== s.owner; }).map(s => { const o = ws0Owner.get(s.index); return [s.index, s.owner, o, o, o >= 0 && !game.nations[o].states.length]; });
    if (changed.length) map.setStateOwners(changed);
    selected.clear(); unitsSig = ""; occupied.clear(); dpWith = -1; dpProp = null; dpBusy = false;
    if (game.army) {
      const A = game.army, byProv = map.hasProvinces() && A.graph && A.graph.provinces;
      if (byProv) {
        for (let p = 1; p <= A.provinces; p++) { const c = A.provCtrl(p), o = game.states[A.stateOf(p) - 1].owner; if (c !== o && c >= 0) occupiedProv.set(p, [c, o]); }
        A.on("province", (p, to, prev) => { occupiedProv.set(p, [to, occupiedProv.has(p) ? occupiedProv.get(p)[1] : prev]); });
      } else for (const s of game.states) { const c = A.ctrlOf(s.index); if (c !== s.owner && c >= 0) occupied.set(s.index, [c, s.owner]); }
      A.on("occupy", (i, to, prev) => {
        if (!byProv) occupied.set(i, [to, occupied.has(i) ? occupied.get(i)[1] : prev]);
        const me = game.player.id, s = game.states[i - 1];
        if (to === me && s.owner !== me) telegram("Our troops take " + s.name, { good: true });
        else if (prev === me && to !== me && to >= 0 && game.army.enemies(me, to)) telegram(s.name + " falls to " + game.nations[to].name, { bad: true });
      });
      game.army.on("division", (d, how) => { if (how === "deployed" && d.owner === game.player.id) { telegram(d.name + " deployed in " + pName(d.prov)); paintUnits(); } });
      game.army.on("battle", ev => { if (ev.type === "destroyed" && ev.division.owner === game.player.id) telegram(ev.division.name + " encircled and destroyed in " + stName(ev.state), { bad: true, long: true }); });
      game.army.on("army", (a, type, x) => {
        if (a.owner !== game.player.id) return;
        const who = a.gen ? a.gen.name : a.name;
        if (type === "taken") telegram(who + " has taken " + placeName(x) + " - " + a.name + " now holds the line there", { good: true, long: true });
        else if (type === "stalled") telegram(who + "'s attack toward " + placeName(x) + " has stalled - add divisions, try All-out, or pick another target", { long: true });
        else if (type === "losing") telegram(a.name + " is losing badly" + (x && x.org < 0.25 ? " - its divisions are worn out" : "") + " - consider Defend line or Reserve", { bad: true, long: true });
        delete $("ar-list").dataset.sig; paintUnits();
      });
      flushOccupation(); paintUnits();
    }
    // sea battles and lost fleets that concern us
    if (game.navy) {
      const me = game.player.id;
      game.navy.on("battle", b => {
        if (!b.sides.some(side => side.includes(me))) return;
        const lost = o => Math.round(Object.values(b.sunk[o] || {}).reduce((a, n) => a + n, 0));
        const ours = lost(me), theirs = b.sides.find(side => !side.includes(me)).reduce((a, o) => a + lost(o), 0);
        telegram("Battle of the " + b.name + ": we lost " + ours + " ships, the enemy " + theirs);
      });
      game.navy.on("sunk", f => { if (f.owner === me) telegram("The " + f.name + " is lost", { bad: true }); });
      if (game.air) game.air.on("bombed", e => {
        const ours = e.hits.filter(([s]) => s.owner === me);
        if (ours.length) telegram(game.nations[e.owner].name + "'s bombers wreck " + ours.length + " of our works in " + ours[0][0].name);
        else if (e.owner === me) telegram("Our bombers wreck " + e.hits.length + " enemy works over " + game.air.zoneName(e.zone));
      });
      game.army.on("battle", ev => { if (ev.type === "landing" && game.army.enemies(me, ev.owner)) telegram(game.nations[ev.owner].name + " is landing troops at " + pName(ev.prov), { alert: true }); });
    }
    game.onOwners((list, to, prev) => { map.setStateOwners(list.map((s, i) => [s.index, to, prev[i], ws0Owner.get(s.index), prev[i] >= 0 && !game.nations[prev[i]].states.length])); paintBuildMap(); });
    const p = game.player;
    ideology1936.clear();
    game.nations.forEach((n, i) => ideology1936.set(i, (window.PP_STARTS?.["1936"]?.nations?.[n.tag]?.ideology) || (WM.info && WM.info[i] && WM.info[i].ideology) || n.ideology));
    game.nations.forEach(n => { if (n.keepColor && n.states.length) map.setNationColour(n.id, n.color); if (n.ideology !== ideology1936.get(n.id) && n.states.length) { map.setNationColour(n.id, n.keepColor ? n.color : window.PPFlags.tint(n.color, n.ideology)); map.setNationLabel(n.id, n.mapName || n.fullName); } });
    game.nations.forEach(n => { if (n.mapName && n.ideology === ideology1936.get(n.id)) map.setNationLabel(n.id, n.mapName); });
    paintPlayerFlag();
    $("c-name").textContent = p.fullName;
    $("c-plate").title = p.fullName;
    $("c-tag").textContent = p.tag;
    $("c-plate").style.setProperty("--c", p.color);
    const ideo = $("c-ideo");
    ideo.textContent = IDEO[p.ideology] || p.ideology;
    ideo.className = "ideo " + p.ideology;
    closePanel();
    renderBar();
    renderQueue();
  }

  // ---------- top bar ----------
  // split-flap counter: the card flips whenever its value changes
  const calm = () => !game || game.paused || game.speed <= 1; // animations only at normal speed
  const lastFlip = new Map();
  function flip(id, value) {
    const el = $(id), v = String(value);
    if (el.textContent === v) return;
    el.textContent = v;
    const now = performance.now();
    if (!calm() || now - (lastFlip.get(id) || 0) < 1200) return;
    lastFlip.set(id, now);
    el.classList.remove("flipping"); void el.offsetWidth; el.classList.add("flipping");
  }
  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const dispatchTime = () => { const d = game.clock.now(); return d.day + " " + MONTHS[d.month - 1] + " " + d.year + " \u00b7 " + String(d.hour).padStart(2, "0") + ":00"; };
  function renderBar() {
    if (!game) return;
    const r = game.resources(game.player.id);
    flip("r-civ", r.civ);
    flip("r-mil", r.mil);
    flip("r-man", big(r.manpower));
    flip("r-pp", Math.floor(r.politicalPower));
    flip("r-stab", pct(r.stability));
    if (game.diplomacy) flip("r-tension", Math.round(game.diplomacy.tension()) + "%");
    $("c-date").textContent = dispatchTime();
    const d = game.clock.now(), day = String(d.day);
    if ($("cal-day").textContent !== day && calm()) { // tear off yesterday's page (only at normal speed)
      const cal = document.querySelector(".calendar");
      cal.classList.remove("tear"); void cal.offsetWidth; cal.classList.add("tear");
    }
    $("c-war").hidden = !game.atWar(game.player.id);
    const ideo = $("c-ideo"), id = game.player.ideology;
    if (!ideo.classList.contains(id)) { ideo.textContent = IDEO[id] || id; ideo.className = "ideo " + id; }
    $("cal-month").textContent = MONTHS[d.month - 1];
    $("cal-day").textContent = day;
    barTips();
    renderAlerts();
  }
  // ---- alerts (HOI4): a row of small icons under the top bar for what lies idle; a click opens the screen ----
  // recomputed with the top bar (each rendered day and after the player's actions), at most 4 times a second
  let alertsAt = 0, alertsSig = "";
  const ALERT_OPEN = {
    event: () => showEvent(), peace: () => openPeace(), focus: () => setFocusTab(true), research: () => setResearchTab(true),
    prod: () => setProdTab(true), build: () => setBuildTab(true), laws: () => setLawsTab(true),
    army: id => { setArmyTab(true); if (id === "train") $("ar-t-rec")?.click(); },
  };
  function renderAlerts(force) {
    const box = $("c-alerts"), now = performance.now();
    if (!game || !window.PPAlerts) { box.hidden = true; alertsSig = ""; return; } // (Options > Alerts: off hides the row: body.no-alerts)
    if (!force && now - alertsAt < 250) return;
    alertsAt = now;
    const list = window.PPAlerts.compute(game, game.player.id), sig = list.map(a => a.id + a.count + a.tip).join("|");
    if (sig === alertsSig) return;
    alertsSig = sig; box.hidden = !list.length; box.textContent = "";
    for (const a of list) {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.className = "c-alert al-" + a.id; b.dataset.tip = a.tip; b.setAttribute("aria-label", a.tip.split("\n")[0]);
      b.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#' + a.icon + '"/></svg>' + (a.count > 1 ? "<b>" + (a.count > 99 ? "99+" : a.count) + "</b>" : "");
      b.addEventListener("click", () => { app.sfx.click?.(); (ALERT_OPEN[a.open] || (() => {}))(a.id); alertsAt = 0; renderAlerts(true); });
      li.appendChild(b); box.appendChild(li);
    }
  }
  // ---- top-bar tooltips: what you gain, what you lose, and why (lines "+x  Source" are coloured by tooltip.js) ----
  const sgn = (v, d = 0) => (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(v).toFixed(d);
  const sgnPct = v => sgn(v * 100, Math.abs(v * 100) < 1 && v ? 1 : 0) + "%";
  const srcLines = (key, fmt) => (game.effects.breakdown[key] || []).filter(x => x.value).sort((a, b) => Math.abs(b.value) - Math.abs(a.value)).map(x => fmt(x.value) + "  " + x.id);
  function barTips() {
    const me = game.player, id = me.id, r = game.resources(id), t = game.effects.totals;
    const tip = (bid, lines) => { const li = $(bid).parentElement; li.dataset.tip = lines.filter(l => l !== null && l !== undefined).join("\n"); };
    // political power
    const ppDay = 2 + (t.ppPerDay || 0);
    tip("r-pp", ["Political power - " + Math.floor(r.politicalPower) + " now. Spent on laws and diplomacy.",
      "+2.00  Base, every day", ...srcLines("ppPerDay", v => sgn(v, 2)),
      "Total: " + sgn(ppDay, 2) + " a day (at most 999 can be kept)"]);
    // stability
    const base = me.stability, stabSrc = srcLines("stability", sgnPct);
    tip("r-stab", ["Stability - " + pct(r.stability) + ". How settled your country is.",
      Math.round(base * 100) + "%  Base: your government and recent events", ...stabSrc,
      "Total: " + pct(r.stability),
      r.stability < 0.3 ? "Below 30% now: the population shrinks, and an elected government can fall" : "Below 30% the population would shrink and an elected government could fall",
      "If invaded, you surrender after losing " + Math.round((0.5 + 0.3 * Math.max(0, Math.min(1, base))) * 100) + "% of your land (set by the " + Math.round(base * 100) + "% base: 50% at 0, 80% at full)"]);
    // manpower
    const law = game.lawOf("conscription", me.laws.conscription) || {}, rate = (law.rate ?? 0) + (t.manpowerRate || 0);
    const free = game.army && game.army.manpowerFree ? game.army.manpowerFree(id) : null, grow = game.popRate(me);
    tip("r-man", ["Manpower - " + big(r.manpower) + " men you may call up.",
      "+" + ((law.rate ?? 0) * 100).toFixed(1) + "%  " + (law.name || "Conscription law"), ...srcLines("manpowerRate", sgnPct),
      "Total: " + (rate * 100).toFixed(1) + "% of a population of " + big(r.population) + " = " + big(r.manpower),
      free !== null ? "Not yet in uniform: " + big(Math.max(0, free)) : null,
      "Population " + (grow >= 0 ? "grows " : "shrinks ") + Math.abs(grow * 100).toFixed(1) + "% a year" + (game.atWar(id) ? " (war: −0.5%)" : "")]);
    // civil works
    const econ = game.lawOf("economy", me.laws.economy) || {}, consumer = Math.round(r.civ * (econ.consumer ?? 0)), build = game.constructionFactories(id);
    tip("r-civ", ["Civil works - " + r.civ + " factories that build everything (factories, forts, roads).",
      r.civ + "  civil factories you own",
      "−" + consumer + "  consumer goods for the home front (" + (econ.name || "economy law") + ": " + Math.round((econ.consumer ?? 0) * 100) + "%)",
      ...srcLines("civOutput", sgnPct),
      "= " + build + " working on construction (up to 15 on each order)"]);
    // arms works
    const freeM = game.freeMil(id), dockFree = game.freeDock(id);
    tip("r-mil", ["Arms works - " + r.mil + " factories that make equipment.",
      (r.mil - freeM) + " busy on production lines, " + freeM + " idle" + (freeM ? "  (put them to work in Production)" : ""),
      (r.dock || 0) ? (r.dock - dockFree) + " of " + r.dock + " dockyards busy building ships" : "No dockyards (build them in a coastal state)",
      ...srcLines("milOutput", v => sgnPct(v) + " output"),
      ...srcLines("milBuild", v => sgnPct(v) + " speed building new ones")]);
    // world tension
    tip("r-tension", ["World tension - " + $("r-tension").textContent + ". Wars, annexations and war goals raise it; peace lowers it.",
      "Governments start wars of their own only above:",
      "fascists at any tension, communists from 25%, non-aligned from 50%, democracies from 75%"]);
  }
  function renderSpeed() {
    const b = $("c-pause");
    b.setAttribute("aria-label", game.paused ? "Play" : "Pause");
    b.classList.toggle("play", game.paused);
    b.querySelector("use").setAttribute("href", game.paused ? "#i-play" : "#i-pause");
    document.querySelectorAll("#campaign [data-speed]").forEach(b =>
      { const turbo = game.speed === window.PPGame.TURBO; b.setAttribute("aria-pressed", String(Number(b.dataset.speed) === game.speed || (turbo && b.dataset.speed === "5"))); b.classList.toggle("turbo", turbo && b.dataset.speed === "5"); });
    screen.classList.toggle("is-paused", game.paused);
    $("dial-needle").style.setProperty("--a", game.paused ? "-75deg" : game.speed === window.PPGame.TURBO ? "85deg" : ["-75deg", "-45deg", "-15deg", "15deg", "45deg", "70deg"][game.speed] || "0deg");
  }
  function setPaused(p) {
    if (mp && !mp.host) return; // (multiplayer: the host keeps time)
    if (p && uiDirty && game) { uiDirty = false; renderDaily(); $("c-date").textContent = dispatchTime(); } // show where things stand
    game.setPaused(p);
    renderSpeed();
    if (!p) run();
  }

  // ---------- time ----------
  function frame(t) {
    rafId = 0;
    if (!game || app.current !== "campaign" || (game.paused && !mp) || document.hidden) return;
    const dt = last ? (t - last) / 1000 : 0;
    last = t;
    const t0 = performance.now(), stepped = game.step(dt);
    keepUp(dt, performance.now() - t0, t);
    if (stepped || uiDirty) {
      const now = performance.now();
      if (uiDirty && now - lastUi >= 150) { uiDirty = false; lastUi = now; renderDaily(); $("c-date").textContent = dispatchTime(); if (selectedState) renderPanel(); }
    }
    rafId = requestAnimationFrame(frame);
  }
  let uiDirty = false, lastUi = 0;
  // like HOI4: when the world can't keep up (under ~20 frames a second for two seconds, the simulation part of
  // the cost), drop to the next slower speed; not again for 8 seconds
  const lagWin = []; let lastDrop = 0;
  function keepUp(dt, cost, t) {
    if (!dt || dt > 1) { lagWin.length = 0; return; } // a tab switch or a pause is not lag
    lagWin.push([dt, cost, t]);
    while (lagWin.length && t - lagWin[0][2] > 2000) lagWin.shift();
    if (lagWin.length < 10 || t - lagWin[0][2] < 1800 || t - lastDrop < 8000) return;
    const fps = lagWin.length / ((t - lagWin[0][2]) / 1000), sim = lagWin.reduce((a, x) => a + x[1], 0) / lagWin.length;
    const sp = game.speed;
    if (fps < 20 && sim > 12 && sp > 1 && sp !== window.PPGame.TURBO && !mp) {
      game.setSpeed(sp - 1); renderSpeed(); lastDrop = t; lagWin.length = 0;
      telegram("Slowing to speed " + (sp - 1) + " - the world can't keep up");
    }
  }
  function renderDaily() { renderBar(); renderQueue(); renderResearch(); renderFocus(); renderLaws(); renderProduction(); flushOccupation(); paintUnits(); renderArmy(); renderNavy(); renderAir(); renderStock(); renderStats(); renderWars();
    // weekly and monthly refreshes (the screens skip days at speed, so by elapsed time, not by the date)
    const now = game.clock.now(), dn = now.year * 372 + now.month * 31 + now.day, mo = now.year * 12 + now.month;
    // map modes repaint weekly; the army mode every other day while land changes hands
    if (mapMode !== "political" && dn - lastModePaint >= (mapMode === "army" && armyDirty ? 2 : 7)) { lastModePaint = dn; paintMode(); }
    if (selected.size) renderUnitsPanel();
    if (mo !== lastDiploMonth || diploOpen()) { lastDiploMonth = mo; renderDiplo(); }
  }
  let lastModePaint = 0, lastDiploMonth = 0;
  function run() { if (!rafId) { last = 0; rafId = requestAnimationFrame(frame); } }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && game && !game.paused) run(); });

  // the bar's real height (it wraps on small screens) positions the dossier under it
  if (window.ResizeObserver) new ResizeObserver(() => {
    screen.style.setProperty("--cbar-h", document.querySelector(".cbar").offsetHeight + "px");
  }).observe(document.querySelector(".cbar"));

  // ---------- state panel ----------
  function renderPanel() {
    const s = game.states[selectedState - 1];
    if (!s) return;
    const owner = game.nations[s.owner];
    $("sp-name").textContent = s.name;
    $("sp-no").textContent = String(s.id).padStart(3, "0");
    $("sp-printed").textContent = "Dispatched " + dispatchTime();
    $("sp-owner").textContent = owner ? owner.fullName : "Unowned";
    const spFlag = owner && window.PPFlags && window.PPFlags.paint($("sp-flag"), owner.id, owner.ideology, 1);
    $("sp-owner").parentElement.classList.toggle("has-flag", !!spFlag);
    $("sp-owner").style.setProperty("--c", owner ? owner.color : "#555");
    $("sp-cat").textContent = CATEGORY(s.category);
    $("sp-pop").textContent = s.manpower ? big(s.manpower) : "-";
    $("sp-civ").textContent = game.hasIndustry ? s.civ : "-";
    $("sp-mil").textContent = game.hasIndustry ? s.mil : "-";
    $("sp-dock").textContent = game.hasIndustry ? (s.dock || 0) + (game.coastalState(s) ? "" : " (inland)") : "-";
    const G = game.army && game.army.graph, mainP = game.army ? game.army.mainOf(s.index) : 0;
    const railed = G && G.rail ? (game.army.provsOf(s.index) || []).filter(p => G.rail[p]).length : 0;
    const res = game.occupation ? game.occupation.of(s.index) : 0;
    $("sp-infra").textContent = (res >= 1 ? "Resistance " + Math.round(res) + "% · " : "") + (s.infra ? s.infra + " / 5" : "-") + (G && G.rail ? " · " + (railed ? "railway" : "no railway") : "") + (game.weather && mainP && G.zoneOf ? " · " + game.weather.describe(game.weather.today(G.zoneOf[mainP])) : "");
    const vp = (s.vp || []).reduce((a, [, v]) => a + v, 0);
    $("sp-vp").textContent = vp || "-";
    const mine = !!owner && owner.id === game.player.id;
    $("sp-yours").hidden = !mine;
    $("sp-diplo").hidden = mine || !owner;
    if (owner && !mine) $("sp-diplo").textContent = "Diplomacy with " + owner.name;
    const occ = game.army ? game.army.ctrlOf(s.index) : s.owner;
    $("sp-occ").hidden = occ === s.owner || occ < 0;
    if (occ !== s.owner && occ >= 0) $("sp-occ").textContent = "Occupied by " + game.nations[occ].name;
    const used = game.slotsUsed(s), slots = game.slotsOf(s);
    $("sp-slots").textContent = used + " / " + slots;
    const provinces = game.army?.provsOf(s.index) || [s.index];
    const land = provinces.filter(p => game.fortLevel("fort", p)).length;
    const coast = provinces.filter(p => game.fortLevel("coastalFort", p)).length;
    const forts = [land && "Land: " + land, coast && "Coastal: " + coast, s.stronghold && "Stronghold network"].filter(Boolean);
    $("sp-forts").textContent = forts.join(" · ");
    $("sp-forts-label").hidden = $("sp-forts").hidden = !forts.length;
  }
  // ---------- drag a tree to look around (HOI4-style), the scrollbars hidden; a click stays a click ----------
  function dragPan(el) {
    let x0 = 0, y0 = 0, l0 = 0, t0 = 0, down = false, moved = false;
    el.addEventListener("pointerdown", e => {
      if (e.button !== 0 || e.pointerType === "touch") return;
      down = true; moved = false; x0 = e.clientX; y0 = e.clientY; l0 = el.scrollLeft; t0 = el.scrollTop;
    });
    window.addEventListener("pointermove", e => {
      if (!down) return;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
      if (!moved) { moved = true; el.classList.add("dragging"); }
      el.scrollLeft = l0 - dx; el.scrollTop = t0 - dy;
    });
    window.addEventListener("pointerup", () => {
      if (!down) return; down = false; el.classList.remove("dragging");
      if (moved) el.addEventListener("click", ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
    });
  }
  dragPan($("rt-scroll")); dragPan($("fo-scroll"));
  const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  function dateIn(days) {
    const c = game.clock.now(), d = new Date(Date.UTC(c.year, c.month - 1, c.day + Math.max(0, days)));
    return d.getUTCDate() + " " + MON[d.getUTCMonth()] + " " + d.getUTCFullYear();
  }
  // ---------- research: a laboratory notebook ----------
  const researching = () => !$("c-research").hidden;
  const EFFECT = { civOutput: ["construction speed", 100, "%"], milOutput: ["armament output", 100, "%"], manpowerRate: ["recruitable population", 100, " pts"],
    ppPerDay: ["political power a day", 1, ""], stability: ["stability", 100, "%"], researchSpeed: ["research speed", 100, "%"],
    civBuild: ["building civilian factories", 100, "%"], milBuild: ["building military factories", 100, "%"], popGrowth: ["population growth a year", 100, "%"], trainingTime: ["training time", 100, "%"] };
  const effectText = t => {
    if (t.unlocks) return "Unlocks " + t.unlocks.replace(/_/g, " ");
    return Object.entries(t.modifiers || {}).map(([k, v]) => { const e = EFFECT[k]; if (!e) return k; const n = +(v * e[1]).toFixed(2); return (n > 0 ? "+" : "") + n + e[2] + " " + e[0]; }).join(", ") || "-";
  };
  // one screen at a time: opening any of them closes every other
  function closeOtherScreens(keep) {
    const S = { research: [researching, setResearchTab], focus: [focusing, setFocusTab], laws: [lawsOpen, setLawsTab], build: [building, setBuildTab],
      prod: [prodOpen, setProdTab], stock: [stockOpen, setStockTab], stats: [statsOpen, setStatsTab], army: [armyOpen, setArmyTab], navy: [navyOpen, setNavyTab], air: [airOpen, setAirTab], diplo: [diploOpen, setDiploTab], wars: [() => warsOpen(), setWarTab] };
    for (const [k, [isOpen, set]] of Object.entries(S)) if (k !== keep && isOpen()) set(false);
  }
  function setResearchTab(open) {
    if (open) closeOtherScreens("research");
    $("c-research").hidden = !open;
    $("c-research-tab").setAttribute("aria-pressed", String(open));
    if (open) { closePanel(); renderResearch(); app.sfx.page?.(); }
  }
  const CAT_COLOUR = { infantry: "#8fb05a", artillery: "#c9a24a", armor: "#7f9a4e", doctrine: "#d0604e", naval: "#4f86c6", air: "#6fb0e0", industry: "#d9a441", electronics: "#a77ac8" };
  const TAB_ICON = { infantry: "i-man", artillery: "i-mil", armor: "i-mil", doctrine: "i-flag", naval: "i-infra", air: "i-flask", industry: "i-civ", electronics: "i-hand" };
  const icn = id => '<svg class="ic" aria-hidden="true"><use href="#' + id + '"/></svg>';
  const STAT = { soft: "Soft atk", hard: "Hard atk", defense: "Defence", armour: "Armour", piercing: "Piercing", speed: "Speed", air: "Air atk",
    air_attack: "Air atk", agility: "Agility", ground_attack: "Ground atk", strategic: "Strat. bomb", attack: "Attack", torpedo: "Torpedo", visibility: "Visibility", cost: "Cost" };
  const eqText = e => e.name + " - " + Object.entries(e.stats).filter(([k]) => k !== "cost").map(([k, v]) => (STAT[k] || k) + " " + v).join(", ");
  let tab = "infantry";
  function renderResearch() {
    if (!game || !researching()) return;
    const FIELDS = (window.PP_TECHS && window.PP_TECHS.FIELDS) || {};
    const year = game.clock.now().year, bonus = Math.round(game.effects.totals.researchSpeed * 100);
    $("rt-bonus").textContent = bonus ? "Research speed +" + bonus + "%" : "";
    const active = game.research.active();
    const sig = [tab, year, bonus, game.player.researchSlots, active.map(x => x.id).join(), game.techs.filter(t => game.isResearched(t.id)).length].join("|");
    if ($("rt-tree").dataset.sig === sig) { // same tree: update days and bars in place (no flashing)
      active.forEach((a, i) => {
        const t = game.techById.get(a.id), total = Math.max(a.daysLeft, window.PPResearch.researchDays(t, year, 0)), w = Math.max(3, 100 - Math.round(100 * a.daysLeft / total)) + "%";
        const slotEl = $("rn-labs").children[i];
        if (slotEl) { const d = slotEl.querySelector(".rt-sdays"), b = slotEl.querySelector(".rt-bar b"); if (d) d.textContent = a.daysLeft + "d"; if (b) b.style.width = w; }
        const card = $("rt-tree").querySelector('.rt-card[data-id="' + a.id + '"]');
        if (card) { card.querySelector(".rt-meta").textContent = a.daysLeft + " days left"; const b = card.querySelector(".rt-bar b"); if (b) b.style.width = w; }
      });
      return;
    }
    $("rt-tree").dataset.sig = sig;
    // ---- slots across the top ----
    const labs = $("rn-labs");
    labs.textContent = "";
    for (let i = 0; i < game.player.researchSlots; i++) {
      const a = active[i], t = a && game.techById.get(a.id), li = document.createElement("li");
      li.className = "rt-slot" + (a ? " busy" : "");
      if (a) {
        const total = Math.max(a.daysLeft, window.PPResearch.researchDays(t, year, 0));
        const b = document.createElement("button");
        b.type = "button"; b.className = "rt-slot-btn";
        b.title = "Stop researching " + t.name + " (progress is lost)";
        b.innerHTML = icn(TAB_ICON[t.category]) + '<span class="rt-sname"></span><span class="rt-sdays"></span><i class="rt-bar"><b></b></i>';
        b.querySelector(".rt-sname").textContent = t.name;
        b.querySelector(".rt-sdays").textContent = a.daysLeft + "d";
        b.querySelector(".rt-bar b").style.width = Math.max(3, 100 - Math.round(100 * a.daysLeft / total)) + "%";
        b.addEventListener("click", () => { game.cancelResearch(a.id); renderResearch(); });
        li.appendChild(b);
      } else li.innerHTML = '<span class="rt-empty">Slot ' + (i + 1) + '<small>Pick a technology</small></span>';
      labs.appendChild(li);
    }
    // ---- tabs ----
    const tabs = $("rt-tabs");
    if (!tabs.children.length) for (const [k, label] of Object.entries(FIELDS)) {
      const b = document.createElement("button");
      b.type = "button"; b.setAttribute("role", "tab"); b.className = "rt-tab"; b.dataset.tab = k;
      b.innerHTML = icn(TAB_ICON[k]) + "<span></span><small class=\"rt-count\"></small><b class=\"rt-dot\"></b>";
      b.querySelector("span").textContent = label;
      b.setAttribute("aria-label", label);
      b.addEventListener("click", () => { tab = k; renderResearch(); });
      tabs.appendChild(b);
    }
    tabs.querySelectorAll(".rt-tab").forEach(b => {
      b.setAttribute("aria-selected", String(b.dataset.tab === tab));
      // a dot when something in this tab can be researched now
      b.querySelector(".rt-dot").hidden = !game.techs.some(t => t.category === b.dataset.tab && game.research.canResearch(t.id));
      const all = game.techs.filter(t => t.category === b.dataset.tab), got = all.filter(t => game.isResearched(t.id)).length;
      b.querySelector(".rt-count").textContent = got + " / " + all.length;
      b.style.setProperty("--done", Math.round(100 * got / Math.max(1, all.length)) + "%"); b.style.setProperty("--br", CAT_COLOUR[b.dataset.tab] || "#9a8f70");
    });
    // ---- this tab's tree: rows by year, columns by branch ----
    const techs = game.techs.filter(t => t.category === tab);
    const years = techs.map(t => t.year), y0 = Math.min(...years), y1 = Math.max(...years);
    const cols = Math.max(...techs.map(t => t.col)) + 1;
    const tree = $("rt-tree"), wires = $("rt-wires");
    tree.querySelectorAll(":scope > :not(svg)").forEach(n => n.remove());
    tree.style.setProperty("--cols", cols);
    const rows = []; for (let y = y0; y <= y1; y++) rows.push(techs.some(t => t.year === y) ? "minmax(74px, auto)" : "22px");
    tree.style.gridTemplateRows = rows.join(" ");
    if (year >= y0 && year <= y1) { const band = document.createElement("div"); band.className = "rt-nowband"; band.style.gridRow = year - y0 + 1; band.style.gridColumn = "1 / -1"; band.dataset.tip = year + " - This year: research ahead of its time takes longer"; tree.appendChild(band); }
    for (let y = y0; y <= y1; y++) {
      const yl = document.createElement("div");
      yl.className = "rt-year" + (y === year ? " now" : "") + (techs.some(t => t.year === y) ? "" : " empty");
      yl.style.gridColumn = 1; yl.style.gridRow = y - y0 + 1; yl.textContent = y;
      tree.appendChild(yl);
    }
    const cardOf = new Map();
    for (const t of techs) {
      const done = game.isResearched(t.id), on = active.find(a => a.id === t.id);
      const missing = (t.requires || []).filter(r => !game.isResearched(r));
      const rival = !done && !on ? game.excludedBy(t.id) : null;
      const ahead = !done && t.year > year;
      const card = document.createElement("button");
      card.type = "button"; card.dataset.id = t.id;
      card.style.setProperty("--br", CAT_COLOUR[t.category] || "#9a8f70");
      card.className = "rt-card" + (done ? " done" : on ? " on" : rival ? " excluded" : missing.length ? " locked" : " open") + (ahead ? " ahead" : "") + (t.excludes ? " choice" : "");
      card.style.gridColumn = t.col + 2; card.style.gridRow = t.year - y0 + 1;
      const days = window.PPResearch.researchDays(t, year, bonus);
      const sub = t.equipment ? t.equipment.name : t.combat || effectText(t);
      card.innerHTML = '<span class="rt-ic">' + icn(t.equipment ? "i-mil" : TAB_ICON[t.category]) + '</span><span class="rt-name"></span><span class="rt-sub"></span><span class="rt-meta"></span>' + (on ? '<i class="rt-bar"><b></b></i>' : "");
      card.querySelector(".rt-name").textContent = t.name;
      card.querySelector(".rt-sub").textContent = sub;
      card.querySelector(".rt-meta").textContent = done ? "Researched" : on ? on.daysLeft + " days left" : rival ? "Ruled out by " + game.techById.get(rival).name
        : missing.length ? "Needs " + game.techById.get(missing[0]).name : days + " days" + (ahead ? " \u00b7 ahead of time" : "");
      if (on) card.querySelector(".rt-bar b").style.width = Math.max(3, 100 - Math.round(100 * on.daysLeft / Math.max(on.daysLeft, days))) + "%";
      card.title = t.name + " (" + t.year + ")" + (t.equipment ? "\n" + eqText(t.equipment) : "") + (Object.keys(t.modifiers || {}).length ? "\n" + effectText(t) : "")
        + (t.combat ? "\nIn battle: " + t.combat : "") + (t.excludes ? "\nChoosing this rules out: " + t.excludes.map(x => game.techById.get(x).name).join(", ") : "")
        + (ahead ? "\nAhead of its time: takes longer." : "");
      card.disabled = done || !!on || !!rival || !!missing.length;
      card.addEventListener("click", () => {
        const r = game.startResearch(t.id);
        if (!r.ok) { telegram(r.why === "Every laboratory is busy" ? "All research slots busy - stop one first" : r.why); return; }
        app.sfx.stamp?.(); renderResearch();
      });
      tree.appendChild(card);
      cardOf.set(t.id, card);
    }
    // ---- connectors (HOI4-style elbows) and OR badges between rival choices ----
    requestAnimationFrame(() => {
      const box = tree.getBoundingClientRect();
      wires.setAttribute("width", tree.scrollWidth); wires.setAttribute("height", tree.scrollHeight);
      let svg = "";
      for (const t of techs) {
        const to = cardOf.get(t.id);
        for (const r of [...(t.requires || []), ...(t.requiresAny || [])]) {
          const from = cardOf.get(r);
          if (!from) continue;
          const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
          const x1 = a.left + a.width / 2 - box.left, y1 = a.bottom - box.top, x2 = b.left + b.width / 2 - box.left, y2 = b.top - box.top;
          const ym = (y1 + y2) / 2, lit = game.isResearched(r) ? "lit" : "";
          svg += '<path class="' + lit + '" d="M' + x1 + " " + y1 + " V" + ym + " H" + x2 + " V" + y2 + '"/>';
        }
      }
      const seen = new Set();
      for (const t of techs) for (const x of t.excludes || []) {
        const k = [t.id, x].sort().join("|");
        if (seen.has(k) || !cardOf.has(x)) continue;
        seen.add(k);
        const a = cardOf.get(t.id).getBoundingClientRect(), b = cardOf.get(x).getBoundingClientRect();
        if (Math.abs(a.top - b.top) > 4 || Math.abs((a.left + a.right) / 2 - (b.left + b.right) / 2) > a.width * 1.6) continue; // only neighbours
        const cx = (Math.max(a.right, b.right) + Math.min(a.left, b.left)) / 2 - box.left, cy = a.top + a.height / 2 - box.top;
        svg += '<g class="or"><rect x="' + (cx - 12) + '" y="' + (cy - 9) + '" width="24" height="18"/><text x="' + cx + '" y="' + (cy + 4) + '">OR</text></g>';
      }
      wires.innerHTML = svg;
    });
  }
  $("c-research-tab").addEventListener("click", () => setResearchTab(!researching()));
  $("rn-close").addEventListener("click", () => { setResearchTab(false); $("c-research-tab").focus(); });




  // ---------- production: lines of armament works, a stockpile ----------
  const prodOpen = () => !$("c-prod").hidden;
  const FAM_ICON = { infantry_equipment: "f-rifle", artillery: "f-gun", anti_tank: "f-gun", anti_air: "f-gun", truck: "f-rail", apc: "f-rail",
    light_tank: "f-tank", medium_tank: "f-tank", heavy_tank: "f-tank", fighter: "f-plane", cas: "f-plane", bomber: "f-bomber",
    destroyer: "f-ship", cruiser: "f-ship", battleship: "f-ship", carrier: "f-anchor", submarine: "f-sub" };
  const FAM_NAME = { infantry_equipment: "Rifles", artillery: "Artillery", anti_tank: "Anti-tank guns", anti_air: "Anti-air guns", truck: "Lorries", apc: "Half-tracks",
    light_tank: "Light tanks", medium_tank: "Medium tanks", heavy_tank: "Heavy tanks", fighter: "Fighters", cas: "Close support", bomber: "Bombers",
    destroyer: "Destroyers", cruiser: "Cruisers", battleship: "Battleships", carrier: "Carriers", submarine: "Submarines" };
  const famOf = id => id.replace(/_\d+$/, "");
  function renderProduction() {
    if (!game || !prodOpen()) return;
    const lines = game.production.toSave().lines, res = game.resources(game.player.id), mil = res.mil, dock = res.dock || 0;
    const isYard = l => game.isShip(l.equipmentId);
    const used = lines.filter(l => !isYard(l)).reduce((a, l) => a + l.factories, 0), yards = lines.filter(isYard).reduce((a, l) => a + l.factories, 0);
    // capacity: one pip per works, filled when a line uses it
    const cap = (label, icon, n, of) => '<div class="pd2-meter' + (n < of ? " free" : "") + '" data-tip="' + label + " - " + n + " of " + of + " busy" + (of - n > 0 ? "\n" + (of - n) + "  Free: give them to a line" : "") + '">'
      + icon + '<span>' + label + '</span><b>' + n + " / " + of + '</b><i class="pips" style="--n:' + Math.max(1, of) + '">' + '<s></s>'.repeat(Math.min(n, 200)) + '</i></div>';
    $("pd-cap").innerHTML = cap("Armament works", icn("i-mil"), used, mil) + cap("Dockyards", '<span class="ic nv-anchor" aria-hidden="true">&#9875;</span>', yards, dock);
    $("pd-works").textContent = (mil - used) + (dock - yards) > 0 ? (mil - used) + " works and " + (dock - yards) + " yards free" : "Every works busy";
    const bonus = 1 + game.effects.totals.milOutput;
    const box = $("pd-lines"), sig = lines.map(l => l.id + l.equipmentId).join() + "|" + game.techs.filter(t => t.equipment && game.isResearched(t.id)).length;
    const perMonth = l => { const e = game.equipById.get(l.equipmentId); return l.factories * l.efficiency * bonus * 30 / (e.stats.cost || 1); };
    const fmt = v => v >= 10 ? Math.round(v) : v >= 1 ? v.toFixed(1) : v.toFixed(2);
    if (box.dataset.sig !== sig) {
      box.dataset.sig = sig; box.textContent = "";
      const ordered = [...lines.filter(l => !isYard(l)), ...lines.filter(isYard)];
      let shipHead = false;
      for (const l of ordered) {
        if (isYard(l) && !shipHead) { shipHead = true; const h = document.createElement("li"); h.className = "pd2-sep"; h.textContent = "Dockyards"; box.appendChild(h); }
        const e = game.equipById.get(l.equipmentId), li = document.createElement("li");
        li.className = "pd-line pd2-line k-" + e.kind; li.dataset.id = l.id;
        li.innerHTML = '<span class="pd2-plate"><svg class="pd-ic" aria-hidden="true"><use href="#' + (FAM_ICON[famOf(e.id)] || "f-gears") + '"/></svg></span>'
          + '<span class="pd2-main"><small class="pd2-fam"></small><select class="pd-model" aria-label="Model"></select></span>'
          + '<span class="pd-f"><button type="button" class="pd-minus" aria-label="One works fewer">−</button><b class="pd-n"></b><button type="button" class="pd-plus" aria-label="One works more">+</button></span>'
          + '<span class="pd2-eff"><small>Efficiency <b class="pd2-pct"></b></small><i class="rt-bar pd-eff"><b></b></i></span>'
          + '<span class="pd-out pd2-out"></span><button type="button" class="cq-x pd-x" aria-label="Stop this line">×</button>';
        li.querySelector(".pd2-fam").textContent = FAM_NAME[famOf(e.id)] || e.kind;
        const sel = li.querySelector(".pd-model");
        for (const m of game.equipmentList.filter(x => x.kind === e.kind && game.canMake(game.player.id, x.id))) {
          const o = document.createElement("option"); o.value = m.id; o.textContent = m.name; o.selected = m.id === e.id; sel.appendChild(o);
        }
        sel.title = "Switch model (efficiency starts over)";
        sel.addEventListener("change", () => { const r = game.switchLine(l.id, sel.value); if (!r.ok) telegram(r.why); app.sfx.click?.(); renderProduction(); });
        const step = (ev, sign) => { const cur = game.production.toSave().lines.find(x => x.id === l.id); game.setLineFactories(l.id, cur.factories + sign * (ev.shiftKey ? 10 : 1)); renderProduction(); };
        li.querySelector(".pd-minus").addEventListener("click", ev => step(ev, -1));
        li.querySelector(".pd-plus").addEventListener("click", ev => step(ev, 1));
        li.querySelector(".pd-minus").title = "One works fewer (shift: ten)"; li.querySelector(".pd-plus").title = "One works more (shift: ten)";
        li.querySelector(".pd-x").addEventListener("click", () => { game.removeLine(l.id); app.sfx.click?.(); renderProduction(); });
        li.querySelector(".pd-x").title = "Stop this line (its works become free)";
        box.appendChild(li);
      }
      if (!lines.length) box.innerHTML = '<li class="pd-empty">No production lines yet. Start one below - rifles first.</li>';
      // new line: researched models not in production yet, as a grid of cards by family
      const pick = $("pd-new"); pick.textContent = "";
      for (const m of game.equipmentList.filter(x => game.canMake(game.player.id, x.id) && !lines.some(l => l.equipmentId === x.id))) {
        const b = document.createElement("button"); b.type = "button"; b.className = "pd2-pick k-" + m.kind;
        b.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#' + (FAM_ICON[famOf(m.id)] || "f-gears") + '"/></svg><span></span><small></small>';
        b.querySelector("span").textContent = m.name; b.querySelector("small").textContent = FAM_NAME[famOf(m.id)] || m.kind;
        b.dataset.tip = m.name + " - " + eqText(m).replace(/^[^-]+- /, "") + "\nCost " + (m.stats.cost || 1) + " per piece";
        b.addEventListener("click", () => { const r = game.addLine(m.id, 5); if (!r.ok) { telegram(r.why); return; } app.sfx.stamp?.(); renderProduction(); });
        pick.appendChild(b);
      }
      if (!pick.children.length) pick.innerHTML = '<p class="pd-empty">Every model you can make is in production. Research unlocks more.</p>';
    }
    for (const l of lines) {
      const li = box.querySelector('[data-id="' + l.id + '"]'); if (!li) continue;
      const pct = Math.round(l.efficiency * 100);
      li.querySelector(".pd-n").textContent = l.factories;
      li.querySelector(".pd-eff b").style.width = pct + "%";
      li.querySelector(".pd2-pct").textContent = pct + "%";
      li.querySelector(".pd-out").innerHTML = "<b>" + fmt(perMonth(l)) + "</b><small>a month</small>";
      li.classList.toggle("idle", !l.factories);
    }
  }
  // ---------- the stockpile: what we have, what comes in and goes out, what the army lacks ----------
  const stockOpen = () => !$("c-stock").hidden;
  const n0 = v => Math.round(v).toLocaleString("en-GB");
  // a weekly stock line as an SVG sparkline (area under it), with the latest point marked
  function spark(points, cls) {
    const W = 220, H = 46;
    if (points.length < 2) return '<svg class="sk2-spark ' + cls + '" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true"><line x1="0" y1="' + (H - 4) + '" x2="' + W + '" y2="' + (H - 4) + '"/><text x="' + W / 2 + '" y="' + (H / 2) + '">chart builds week by week</text></svg>';
    const max = Math.max(1, ...points), step = W / (points.length - 1);
    const xy = points.map((v, i) => [Math.round(i * step * 10) / 10, Math.round((H - 4 - (v / max) * (H - 10)) * 10) / 10]);
    const line = xy.map(([x, y], i) => (i ? "L" : "M") + x + " " + y).join(" ");
    const [lx, ly] = xy[xy.length - 1];
    return '<svg class="sk2-spark ' + cls + '" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="' + line + " L" + W + " " + H + " L0 " + H + ' Z"/><path class="l" d="' + line + '"/><circle cx="' + lx + '" cy="' + ly + '" r="3"/></svg>';
  }
  function renderStock() {
    if (!game || !stockOpen()) return;
    const r = game.stockReport(), k = 30 / Math.max(1, r.days);
    const fams = Object.entries(r.families).filter(([, v]) => v.stock >= 0.5 || v.made > 0 || v.used > 0 || v.short > 0)
      .sort((a, b) => (b[1].short > 0) - (a[1].short > 0) || b[1].stock - a[1].stock);
    let warn = 0, tStock = 0, tMade = 0, tUsed = 0;
    const grid = $("sk-grid"); grid.textContent = "";
    for (const [f, v] of fams) {
      const made = v.made * k, usedM = v.used * k, net = made - usedM;
      const none = v.stock < 1, out = !none && net < -0.5 && v.stock / -net < 3; // under three months left at this rate
      if (none && v.short > 0 || out || v.short > 0.5) warn++; // out, running out, or the army is short of it
      tStock += v.stock; tMade += made; tUsed += usedM;
      const state = none && v.short > 0 ? "bad" : out || v.short > 0.5 ? "warn" : "ok";
      const card = document.createElement("article");
      card.className = "sk2-card " + state;
      const trend = net > 0.5 ? '<b class="up">&#9650; +' + n0(net) + "</b>/mo" : net < -0.5 ? '<b class="down">&#9660; ' + n0(net) + "</b>/mo" : '<b class="flat">&#9644;</b> steady';
      const flag = none && v.short > 0 ? "None left - army short " + n0(v.short) : out ? "~" + Math.max(1, Math.round(v.stock / -net)) + " months left" : v.short > 0.5 ? "Army lacks " + n0(v.short) : made > 0 ? "In production" : "Not in production";
      card.innerHTML = '<header><svg class="ic" aria-hidden="true"><use href="#' + (FAM_ICON[f] || "f-gears") + '"/></svg><span class="nm"></span><b class="big">' + (none ? "0" : n0(v.stock)) + "</b></header>"
        + spark(r.weeks.map(w => w.s[f] || 0).concat([Math.round(v.stock)]), state)
        + '<dl><dt>Made</dt><dd>' + n0(made) + '/mo</dd><dt>Used</dt><dd>' + n0(usedM) + '/mo</dd><dt>Trend</dt><dd>' + trend + "</dd></dl>"
        + '<p class="sk2-flag">' + flag + "</p>";
      card.querySelector(".nm").textContent = FAM_NAME[f] || f;
      card.dataset.tip = (FAM_NAME[f] || f) + " - In stock: " + n0(v.stock) + "\n+" + n0(made) + "  Made a month\n-" + n0(usedM) + "  Used a month" + (v.short > 0.5 ? "\n-" + n0(v.short) + "  Army lacks" : "") + "\n= " + (net >= 0 ? "+" : "") + n0(net) + "  Each month";
      grid.appendChild(card);
    }
    if (!fams.length) grid.innerHTML = '<p class="pd-empty">Nothing in stock and nothing made yet.</p>';
    // summary tiles
    const tile = (label, value, sub, cls) => '<div class="sk2-tile ' + (cls || "") + '"><span>' + label + "</span><b>" + value + "</b><small>" + sub + "</small></div>";
    $("sk-tiles").innerHTML = tile("In stock", n0(tStock), "pieces of equipment") + tile("Made", n0(tMade), "a month, all lines", "up")
      + tile("Used", n0(tUsed), "a month", "down") + tile("Running short", warn, warn ? "types the army lacks or will run out of" : "everything supplied", warn ? "bad" : "ok");
    // most produced, by model, since the campaign began
    const made = Object.entries(r.madeEver).filter(([, n]) => n >= 1).sort((a, b) => b[1] - a[1]).slice(0, 8), top = made.length ? made[0][1] : 1, ol = $("sk-made");
    ol.textContent = "";
    for (const [id, n] of made) {
      const e = game.equipById.get(id), li = document.createElement("li");
      li.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#' + (FAM_ICON[famOf(id)] || "f-gears") + '"/></svg><span class="nm"></span><b>' + n0(n) + '</b><i><b style="width:' + Math.max(3, Math.round(100 * n / top)) + '%"></b></i>';
      li.querySelector(".nm").textContent = e ? e.name : id;
      ol.appendChild(li);
    }
    if (!made.length) ol.innerHTML = '<li class="pd-empty">Nothing made yet - your production lines fill this in.</li>';
    $("sk-sum").textContent = warn ? warn + " running short" : "All supplied";
  }
  function setStockTab(open) {
    if (open) { closeOtherScreens("stock"); closePanel(); }
    $("c-stock").hidden = !open;
    $("c-stock-tab").setAttribute("aria-pressed", String(open));
    if (open) { renderStock(); app.sfx.page?.(); }
  }
  $("c-stock-tab").addEventListener("click", () => setStockTab(!stockOpen()));
  $("sk-close").addEventListener("click", () => { setStockTab(false); $("c-stock-tab").focus(); });
  function setProdTab(open) {
    if (open) { closeOtherScreens("prod"); closePanel(); }
    $("c-prod").hidden = !open;
    $("c-prod-tab").setAttribute("aria-pressed", String(open));
    if (open) { delete $("pd-lines").dataset.sig; renderProduction(); app.sfx.page?.(); }
  }
  $("c-prod-tab").addEventListener("click", () => setProdTab(!prodOpen()));
  $("pd-close").addEventListener("click", () => { setProdTab(false); $("c-prod-tab").focus(); });

  // ---------- statistics: the nation against the world, month by month (game.stats keeps the history) ----------
  const statsOpen = () => !$("c-stats").hidden;
  const ST = { tab: "overview", sort: "fac", dir: -1, cmp: "fac", share: "fac", mil: "divs", eco: "fac", sig: "", charts: new Map() };
  const ST_COL = ["#338ced", "#e76624", "#00a888", "#9887ef", "#e24d8b", "#0aac23"], ST_ME = "#d9b45a", ST_OTHER = "#5d5b4c"; // checked for colour-blind separation on the panel
  const SF = (window.PPStats && window.PPStats.F) || {};
  // each figure: name, how to read it off a row, icon, unit ("%" or count), and what "men"-type rows are kept in (thousands)
  const MET = {
    fac: ["Factories", r => r[SF.civ] + r[SF.mil] + r[SF.dock], "i-civ"], civ: ["Civil works", r => r[SF.civ], "i-civ"], mil: ["Arms works", r => r[SF.mil], "i-mil"],
    dock: ["Dockyards", r => r[SF.dock], "f-anchor"], divs: ["Divisions", r => r[SF.divs], "f-rifle"], men: ["Men in the field", r => r[SF.men] * 1000, "f-soldier"],
    man: ["Manpower", r => r[SF.man] * 1000, "i-man"], planes: ["Aircraft", r => r[SF.planes], "f-plane"], ships: ["Warships", r => r[SF.ships], "f-ship"],
    states: ["States", r => r[SF.states], "f-map"], stab: ["Stability", r => r[SF.stab], "i-stab", "%"], ws: ["War support", r => r[SF.ws], "f-fist", "%"],
    pop: ["Population", r => r[SF.pop] * 1000, "i-pop"], lost: ["Casualties", r => r[SF.lost] * 1000, "f-swords"],
  };
  const sNum = (v, unit) => unit === "%" ? Math.round(v) + "%" : v >= 1e4 ? big(v) : Math.round(v).toLocaleString("en-GB");
  const natName = id => { const n = game.nations[id]; return n ? (n.mapName || n.name || n.fullName) : "?"; };
  const monthNo = d => Math.floor(d / 10000) * 12 + (Math.floor(d / 100) % 100 - 1) + ((d % 100) - 1) / 31;
  const S_MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dText = d => (d % 100) + " " + S_MON[Math.floor(d / 100) % 100 - 1] + " " + Math.floor(d / 10000);
  const mText = x => S_MON[Math.floor(x) % 12] + " " + Math.floor(x / 12);
  const flagI = id => '<i class="flag" data-flag="' + id + '"></i>';
  function paintFlags(root) {
    for (const el of root.querySelectorAll("[data-flag]")) { const n = game.nations[+el.dataset.flag], small = el.closest(".st-bars, .st-wars, .st-facts, .st-mem"); if (!(n && window.PPFlags && window.PPFlags.paint(el, n.id, n.ideology, small ? 0.7 : 1))) { el.hidden = false; el.classList.add("st-sw"); el.style.background = colourOf(+el.dataset.flag); } }
  }
  // the nations the charts compare: you, and the six largest by factories (their colours stay put across tabs)
  function stCast(rows) {
    const me = game.player.id, hist = game.stats ? game.stats.samples : [], lastR = hist.length ? hist[hist.length - 1].r : {};
    const pool = Object.keys(lastR).map(Number).filter(i => i !== me && rows[i]);
    const top = pool.sort((a, b) => MET.fac[1](rows[b]) - MET.fac[1](rows[a])).slice(0, ST_COL.length).sort((a, b) => a - b);
    const col = new Map(top.map((id, k) => [id, ST_COL[k]])); col.set(me, ST_ME);
    return { ids: [me, ...top], col };
  }
  // ---- charts: inline SVG drawn at the size it is shown, with a crosshair and the figures on hover ----
  function chartBox(key, h = 190) { return '<div class="st-chart" data-chart="' + key + '" style="height:' + h + 'px"></div>'; }
  function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
  function drawChart(el, c) {
    const W = Math.max(240, el.clientWidth), H = el.clientHeight || 190, L = 46, R = c.labels === false ? 12 : 86, T = 10, B = 22;
    const xs = c.xs, n = xs.length;
    if (n < 2) { el.innerHTML = '<p class="st-wait">The chart builds month by month: come back on the 1st.</p>'; return; }
    let max = 0; for (const s of c.series) for (const v of s.vals) if (v != null && v > max) max = v;
    if (c.unit === "%" && max <= 100) max = Math.max(max, c.fixed100 ? 100 : 0);
    const ym = niceMax(max), x0 = xs[0], x1 = xs[n - 1], px = x => L + (x - x0) / Math.max(1e-9, x1 - x0) * (W - L - R), py = v => T + (1 - v / ym) * (H - T - B);
    let g = "";
    for (let k = 0; k <= 4; k++) { const v = ym * k / 4, y = Math.round(py(v)) + 0.5; g += '<line class="g" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/><text class="ya" x="' + (L - 6) + '" y="' + (y + 3) + '">' + sNum(v, c.unit) + "</text>"; }
    const y0 = Math.floor(x0 / 12), y1 = Math.floor(x1 / 12), span = Math.max(1, y1 - y0), every = span > 8 ? 2 : 1;
    for (let y = y0 + 1; y <= y1; y += every) { const x = Math.round(px(y * 12)) + 0.5; g += '<line class="gx" x1="' + x + '" x2="' + x + '" y1="' + T + '" y2="' + (H - B) + '"/><text class="xa" x="' + x + '" y="' + (H - 6) + '">' + y + "</text>"; }
    if (y1 === y0 || x1 - x0 < 12) for (let m = Math.ceil(x0); m <= x1; m += Math.max(1, Math.round((x1 - x0) / 6))) { const x = Math.round(px(m)) + 0.5; g += '<text class="xa" x="' + x + '" y="' + (H - 6) + '">' + mText(m).slice(0, 3) + "</text>"; }
    // the series: the player's last so it is drawn on top; a gap where a nation was not counted
    const order = c.series.slice().sort((a, b) => (a.me ? 1 : 0) - (b.me ? 1 : 0));
    let lines = "", ends = [];
    for (const s of order) {
      let d = "", pen = false, lx = 0, ly = 0;
      s.vals.forEach((v, i) => { if (v == null) { pen = false; return; } const X = px(xs[i]).toFixed(1), Y = py(v).toFixed(1); d += (pen ? "L" : "M") + X + " " + Y; pen = true; lx = +X; ly = +Y; });
      if (!d) continue;
      if (c.area && s.me) lines += '<path class="ar" style="fill:' + s.col + '" d="' + d + "L" + lx + " " + (H - B) + "L" + px(xs[s.vals.findIndex(v => v != null)]).toFixed(1) + " " + (H - B) + 'Z"/>';
      lines += '<path class="ln' + (s.me ? " me" : "") + '" style="stroke:' + s.col + '" d="' + d + '"/>';
      if (s.vals[n - 1] != null) { lines += '<circle class="dot" cx="' + lx + '" cy="' + ly + '" r="' + (s.me ? 4 : 3) + '" style="fill:' + s.col + '"/>'; ends.push({ y: ly, s }); }
    }
    // direct labels at the right end, nudged apart so they don't collide
    if (c.labels !== false) {
      ends.sort((a, b) => a.y - b.y);
      for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 12) ends[i].y = ends[i - 1].y + 12;
      const over = ends.length ? ends[ends.length - 1].y - (H - B) : 0; if (over > 0) for (const e of ends) e.y -= over;
      for (const e of ends) lines += '<text class="lab' + (e.s.me ? " me" : "") + '" x="' + (W - R + 8) + '" y="' + (e.y + 3.5).toFixed(1) + '"><tspan class="sw" style="fill:' + e.s.col + '">&#9632;</tspan> ' + esc(e.s.name.length > 11 ? e.s.name.slice(0, 10) + "." : e.s.name) + "</text>";
    }
    el.innerHTML = '<svg class="st-svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(c.title || "Chart") + '">' + g
      + '<line class="axis" x1="' + L + '" x2="' + (W - R) + '" y1="' + (H - B + 0.5) + '" y2="' + (H - B + 0.5) + '"/>' + lines + '<line class="cross" x1="0" x2="0" y1="' + T + '" y2="' + (H - B) + '" hidden/></svg>';
    ST.charts.set(el, { ...c, px, L, R, W });
  }
  function chartHover(el, e) {
    const c = ST.charts.get(el), tip = $("st-hover"); if (!c) return;
    const r = el.getBoundingClientRect(), x = e.clientX - r.left;
    if (x < c.L - 4 || x > c.W - c.R + 4) { chartLeave(el); return; }
    let best = 0, bd = Infinity; c.xs.forEach((v, i) => { const d = Math.abs(c.px(v) - x); if (d < bd) { bd = d; best = i; } });
    const cross = el.querySelector(".cross"); if (cross) { cross.removeAttribute("hidden"); cross.setAttribute("x1", c.px(c.xs[best])); cross.setAttribute("x2", c.px(c.xs[best])); }
    const rows = c.series.filter(s => s.vals[best] != null).sort((a, b) => b.vals[best] - a.vals[best]);
    tip.innerHTML = "<b>" + dText(c.ds[best]) + "</b>" + rows.map(s => '<span class="' + (s.me ? "me" : "") + '"><i style="background:' + s.col + '"></i>' + esc(s.name) + "<em>" + sNum(s.vals[best], c.unit) + "</em></span>").join("");
    tip.hidden = false;
    const pr = $("c-stats").getBoundingClientRect(), tw = tip.offsetWidth;
    let left = e.clientX - pr.left + 16; if (left + tw > pr.width - 8) left = e.clientX - pr.left - tw - 16;
    tip.style.left = left + "px"; tip.style.top = (e.clientY - pr.top + 12) + "px";
  }
  function chartLeave(el) { $("st-hover").hidden = true; const cross = el && el.querySelector(".cross"); if (cross) cross.setAttribute("hidden", ""); }
  // a chart of one figure through time: you and the largest nations, or a single line
  function compareChart(key, cast, unit) {
    const hist = game.stats ? game.stats.samples : [], f = MET[key][1];
    return { title: MET[key][0], unit: MET[key][3] || unit, xs: hist.map(s => monthNo(s.d)), ds: hist.map(s => s.d), fixed100: true,
      series: cast.ids.map(id => ({ name: natName(id), col: cast.col.get(id), me: id === game.player.id, vals: hist.map(s => s.r[id] ? f(s.r[id]) : null) })) };
  }
  function worldChart(key, label) {
    const hist = game.stats ? game.stats.samples : [], f = MET[key][1];
    return { title: label || MET[key][0], unit: MET[key][3], xs: hist.map(s => monthNo(s.d)), ds: hist.map(s => s.d), labels: false, area: true,
      series: [{ name: "World", col: "#8fb3d9", me: true, vals: hist.map(s => f(s.w)) }] };
  }
  function shareChart(key) {
    const hist = game.stats ? game.stats.samples : [], f = MET[key][1], me = game.player.id;
    return { title: "Your share of the world's " + MET[key][0].toLowerCase(), unit: "%", xs: hist.map(s => monthNo(s.d)), ds: hist.map(s => s.d), labels: false, area: true,
      series: [{ name: natName(me) + " share", col: ST_ME, me: true, vals: hist.map(s => s.r[me] && f(s.w) ? Math.round(1000 * f(s.r[me]) / f(s.w)) / 10 : null) }] };
  }
  const chips = (group, keys, on) => '<div class="st-chips" role="group">' + keys.map(k => '<button type="button" data-st-pick="' + group + ":" + k + '" aria-pressed="' + (k === on) + '">' + icn(MET[k][2]) + MET[k][0] + "</button>").join("") + "</div>";
  const legend = cast => '<ul class="st-legend">' + cast.ids.map(id => '<li class="' + (id === game.player.id ? "me" : "") + '"><i style="background:' + cast.col.get(id) + '"></i>' + esc(natName(id)) + "</li>").join("") + "</ul>";
  // a tile: the figure, its rank in the world, and a sparkline of your own history
  function stTile(key, rows, opts = {}) {
    const me = game.player.id, f = MET[key][1], mine = rows[me] ? f(rows[me]) : 0, unit = MET[key][3];
    const alive = rows.map((r, i) => r ? i : -1).filter(i => i >= 0), rank = 1 + alive.filter(i => f(rows[i]) > mine).length;
    const world = alive.reduce((a, i) => a + f(rows[i]), 0), hist = game.stats ? game.stats.samples : [];
    const pts = hist.map(s => s.r[me] ? f(s.r[me]) : 0);
    const first = pts.find(v => v > 0) ?? pts[0] ?? mine, ch = first ? (mine - first) / first : 0;
    const sub = unit === "%" ? "world average " + Math.round(world / Math.max(1, alive.length)) + "%" : world ? (100 * mine / world).toFixed(mine / world < 0.1 ? 1 : 0) + "% of the world" : "";
    const delta = unit !== "%" && hist.length > 1 && first ? '<em class="' + (ch > 0.005 ? "up" : ch < -0.005 ? "down" : "") + '">' + (ch >= 0 ? "+" : "") + Math.round(ch * 100) + "% since " + Math.floor(hist[0].d / 10000) + "</em>" : "";
    return '<div class="st-tile" data-tip="' + esc(MET[key][0] + " - " + sNum(mine, unit) + ", #" + rank + " of " + alive.length + " nations" + (sub ? "\n" + sub : "")) + '">'
      + '<header>' + icn(MET[key][2]) + "<span>" + MET[key][0] + '</span><b class="rk">#' + rank + "</b></header>"
      + "<strong>" + sNum(mine, unit) + "</strong><small>" + sub + "</small>" + delta + tileSpark(pts) + "</div>";
  }
  // a tile's sparkline: scaled to its own low and high, so small changes show
  function tileSpark(pts) {
    const W = 220, H = 30;
    if (pts.length < 2) return '<svg class="sk2-spark st" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true"><line x1="0" y1="' + (H - 2) + '" x2="' + W + '" y2="' + (H - 2) + '"/></svg>';
    let lo = Math.min(...pts), hi = Math.max(...pts); if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
    const pad = (hi - lo) * 0.15; lo = Math.max(0, lo - pad); hi += pad;
    const xy = pts.map((v, i) => [(i * W / (pts.length - 1)).toFixed(1), (H - 2 - (v - lo) / (hi - lo) * (H - 6)).toFixed(1)]);
    const line = xy.map(([x, y], i) => (i ? "L" : "M") + x + " " + y).join(" "), [lx, ly] = xy[xy.length - 1];
    return '<svg class="sk2-spark st" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="' + line + " L" + W + " " + H + " L0 " + H + ' Z"/><path class="l" d="' + line + '"/><circle cx="' + lx + '" cy="' + ly + '" r="2.5"/></svg>';
  }
  // horizontal bars: label, value, colour
  function bars(list, unit, max) {
    const top = max || Math.max(1, ...list.map(x => x.v));
    return '<ol class="st-bars' + (list.some(x => x.flag != null) ? " flags" : "") + '">' + list.map(x => '<li class="' + (x.me ? "me" : "") + '"' + (x.tip ? ' data-tip="' + esc(x.tip) + '"' : "") + ">" + (x.flag != null ? flagI(x.flag) : x.icon ? icn(x.icon) : "<span></span>")
      + '<span class="nm">' + esc(x.name) + "</span><b>" + (x.text || sNum(x.v, unit)) + '</b><i><b style="width:' + Math.max(1, 100 * x.v / top).toFixed(1) + "%;" + (x.col ? "background:" + x.col : "") + '"></b></i></li>').join("") + "</ol>";
  }
  // one 100% bar split between nations (or groups), with a legend under it
  function shareBar(parts) {
    const tot = parts.reduce((a, p) => a + p.v, 0) || 1;
    return '<div class="st-stack">' + parts.filter(p => p.v > 0).map(p => '<i style="flex-grow:' + p.v + ";background:" + p.col + '" data-tip="' + esc(p.name + " - " + sNum(p.v) + " (" + (100 * p.v / tot).toFixed(1) + "%)") + '"></i>').join("") + "</div>"
      + '<ul class="st-legend">' + parts.filter(p => p.v > 0).map(p => '<li class="' + (p.me ? "me" : "") + '"><i style="background:' + p.col + '"></i>' + esc(p.name) + " <em>" + (100 * p.v / tot).toFixed(1) + "%</em></li>").join("") + "</ul>";
  }
  const techCount = id => game.techs.reduce((a, t) => a + (game.isResearched(t.id, id) ? 1 : 0), 0);
  const focusCount = id => { try { return game.focusOf(id).doneList().length; } catch (e) { return 0; } };
  const stWars = () => { const W = window.PPStats, t = game.stats ? game.stats.tally.wars : {}, live = new Set(game.wars.map(w => String(w.id)));
    return Object.entries(t).map(([id, w]) => ({ id, name: w[0], from: w[1], to: w[2], a: w[3], b: w[4], n: w[5], live: live.has(id), days: W.warDays(w) })); };
  const killsBy = me => game.army ? game.nations.reduce((a, n) => a + (n.id !== me ? game.army.kills(me, n.id) : 0), 0) : 0;
  function funFacts(rows) {
    const alive = rows.map((r, i) => r ? i : -1).filter(i => i >= 0), me = game.player.id, T = game.stats ? game.stats.tally : { sg: {}, dl: {}, ss: {} };
    const best = (f, low) => alive.reduce((b, i) => (b < 0 || (low ? f(i) < f(b) : f(i) > f(b))) ? i : b, -1);
    const out = [];
    const add = (icon, what, id, val) => { if (id >= 0) out.push({ icon, what, id, val }); };
    const by = k => i => MET[k][1](rows[i]);
    add("f-map", "Largest nation", best(by("states")), sNum(MET.states[1](rows[best(by("states"))])) + " states");
    add("i-civ", "Industrial giant", best(by("fac")), sNum(MET.fac[1](rows[best(by("fac"))])) + " factories");
    add("f-rifle", "Largest army", best(by("divs")), sNum(MET.divs[1](rows[best(by("divs"))])) + " divisions");
    add("f-plane", "Largest air force", best(by("planes")), sNum(MET.planes[1](rows[best(by("planes"))])) + " aircraft");
    add("f-ship", "Largest navy", best(by("ships")), sNum(MET.ships[1](rows[best(by("ships"))])) + " warships");
    add("i-pop", "Most people", best(by("pop")), big(MET.pop[1](rows[best(by("pop"))])));
    const lost = best(by("lost")); if (lost >= 0 && rows[lost][SF.lost] > 0) add("f-swords", "Heaviest losses", lost, big(MET.lost[1](rows[lost])) + " men");
    const gain = Object.entries(T.sg || {}).filter(([i]) => rows[i]).sort((a, b) => b[1] - a[1])[0]; if (gain && gain[1] > 0) add("f-flag", "Most states changed hands to", +gain[0], gain[1] + " states");
    const wars = stWars().sort((a, b) => b.days - a.days);
    if (wars.length) out.push({ icon: "f-swords", what: "Longest war" + (wars[0].live ? " (still on)" : ""), id: wars[0].a, val: wars[0].days + " days", sub: wars[0].name });
    const tech = alive.map(i => [i, techCount(i)]).sort((a, b) => b[1] - a[1])[0]; if (tech) add("i-flask", "Most advanced", tech[0], tech[1] + " technologies");
    const fo = alive.map(i => [i, focusCount(i)]).sort((a, b) => b[1] - a[1])[0]; if (fo && fo[1]) add("i-flag", "Busiest planners", fo[0], fo[1] + " focuses done");
    const stab = best(by("stab")); add("i-stab", "Most settled", stab, rows[stab][SF.stab] + "% stability");
    const shaky = best(by("stab"), true); add("i-stab", "Least settled", shaky, rows[shaky][SF.stab] + "% stability");
    const hist = game.stats ? game.stats.samples : [];
    if (hist.length > 1 && hist[0].r[me] && rows[me]) { const a = MET.fac[1](hist[0].r[me]), b = MET.fac[1](rows[me]); out.push({ icon: "i-mil", what: "Your industry since " + dText(hist[0].d), id: me, val: (b >= a ? "+" : "") + (b - a) + " factories" }); }
    return '<ul class="st-facts">' + out.map(f => '<li class="' + (f.id === me ? "me" : "") + '">' + icn(f.icon) + '<span class="wh">' + esc(f.what) + "</span>" + flagI(f.id) + '<span class="nm">' + esc(f.sub || natName(f.id)) + "</span><b>" + esc(f.val) + "</b></li>").join("") + "</ul>";
  }
  const stSec = (title, body, cls) => '<section class="st-sec ' + (cls || "") + '"><h4 class="pd-h4">' + title + "</h4>" + body + "</section>";
  // ---- the tabs ----
  function stOverview(rows, cast) {
    const me = game.player.id;
    return '<div class="st-tiles five">' + ["fac", "mil", "divs", "men", "planes", "ships", "states", "man", "stab", "ws"].map(k => stTile(k, rows)).join("") + "</div>"
      + '<div class="st-cols"><div class="st-stack-col">'
      + stSec("You against the great powers", chips("cmp", ["fac", "mil", "divs", "planes", "ships", "states", "man"], ST.cmp) + chartBox("cmp", 240) + legend(cast))
      + stSec("Your share of the world", chips("share", ["fac", "mil", "divs", "planes", "ships", "pop"], ST.share) + chartBox("share", 170)) + "</div>"
      + '<div class="st-stack-col side">' + stSec("Fun facts", funFacts(rows))
      + stSec("Where " + esc(natName(me)) + " stands", bars(["fac", "divs", "planes", "ships", "states", "pop"].map(k => {
        const alive = rows.filter(Boolean), f = MET[k][1], mine = rows[me] ? f(rows[me]) : 0, w = alive.reduce((a, r) => a + f(r), 0) || 1;
        return { name: MET[k][0], icon: MET[k][2], v: 100 * mine / w, text: (100 * mine / w).toFixed(1) + "%", col: ST_ME, tip: MET[k][0] + " - " + sNum(mine) + " of the world's " + sNum(w) };
      }), "%", 0)) + "</div></div>";
  }
  const COLS = [["fac", "Fact."], ["civ", "Civ"], ["mil", "Arms"], ["dock", "Dock"], ["divs", "Div."], ["men", "Men"], ["planes", "Air"], ["ships", "Ships"], ["states", "States"], ["man", "Manpower"], ["pop", "People"], ["stab", "Stab."], ["ws", "War sup."], ["tech", "Tech"], ["focus", "Focus"], ["lost", "Losses"]];
  function stRankings(rows) {
    const me = game.player.id, alive = rows.map((r, i) => r ? i : -1).filter(i => i >= 0);
    const extra = new Map(alive.map(i => [i, { tech: techCount(i), focus: focusCount(i) }]));
    const val = (i, k) => k === "tech" || k === "focus" ? extra.get(i)[k] : k === "name" ? natName(i) : MET[k][1](rows[i]);
    const sorted = alive.slice().sort((a, b) => { const x = val(a, ST.sort), y = val(b, ST.sort); return (typeof x === "string" ? x.localeCompare(y) : x - y) * ST.dir || a - b; });
    const max = Object.fromEntries(COLS.map(([k]) => [k, Math.max(1, ...alive.map(i => val(i, k)))]));
    const unit = k => MET[k] && MET[k][3];
    const th = (k, label, tip) => '<th scope="col" class="' + (ST.sort === k ? "on" : "") + '" aria-sort="' + (ST.sort === k ? (ST.dir < 0 ? "descending" : "ascending") : "none") + '"><button type="button" data-st-sort="' + k + '"' + (tip ? ' data-tip="' + esc(tip) + '"' : "") + ">" + label + (ST.sort === k ? (ST.dir < 0 ? " &#9660;" : " &#9650;") : "") + "</button></th>";
    const fct = i => { const f = game.factionOf(i); return f ? f.name : ""; };
    return '<div class="st-rankwrap"><table class="st-rank"><thead><tr><th scope="col">#</th>' + th("name", "Nation") + COLS.map(([k, l]) => th(k, l, k === "tech" ? "Technologies researched" : k === "focus" ? "National focuses completed" : MET[k][0])).join("") + "</tr></thead><tbody>"
      + sorted.map((i, r) => '<tr class="' + (i === me ? "me" : "") + (game.atWar(i) ? " war" : "") + '"><td class="rk">' + (r + 1) + '</td><th scope="row">' + flagI(i) + "<span>" + esc(natName(i)) + "</span>" + (fct(i) ? '<small data-tip="' + esc(fct(i)) + '">' + icn("i-faction") + "</small>" : "") + "</th>"
        + COLS.map(([k]) => { const v = val(i, k), on = ST.sort === k; return "<td" + (on ? ' class="on" style="--w:' + (100 * v / max[k]).toFixed(1) + '%"' : "") + ">" + sNum(v, unit(k)) + "</td>"; }).join("") + "</tr>").join("")
      + "</tbody></table></div>";
  }
  // who has killed whom: the bloodiest pairs of the campaign (men put out of action, from the army's own count)
  function rivalries(rows) {
    if (!game.army) return "";
    const alive = rows.map((r, i) => r ? i : -1).filter(i => i >= 0), me = game.player.id, pairs = [];
    for (const a of alive) for (const b of alive) if (a !== b) { const k = game.army.kills(a, b); if (k >= 500) pairs.push([a, b, k]); }
    pairs.sort((x, y) => y[2] - x[2]);
    const mine = pairs.filter(p => p[0] === me || p[1] === me).slice(0, 6);
    const list = ps => bars(ps.map(([a, b, k]) => ({ name: natName(a) + " → " + natName(b), flag: a, v: k, me: a === me, text: big(k), tip: natName(a) + " put " + big(k) + " men of " + natName(b) + " out of action" })));
    return '<div class="st-cols">' + stSec("Deadliest rivalries", pairs.length ? list(pairs.slice(0, 8)) : '<p class="pd-empty">No blood spilt yet.</p>', "half")
      + stSec("Your battles", mine.length ? list(mine) : '<p class="pd-empty">Your army has not fought yet.</p>', "half") + "</div>";
  }
  function stMilitary(rows, cast) {
    const me = game.player.id, T = game.stats ? game.stats.tally : { dl: {}, ss: {}, sg: {}, sl: {} }, mine = rows[me] || [];
    const tile = (label, v, sub, cls, icon) => '<div class="st-tile sm ' + (cls || "") + '"><header>' + icn(icon) + "<span>" + label + "</span></header><strong>" + v + "</strong><small>" + sub + "</small></div>";
    const killed = killsBy(me), lost = (mine[SF.lost] || 0) * 1000;
    const wars = stWars().sort((a, b) => (b.live - a.live) || b.days - a.days), wmax = Math.max(1, ...wars.map(w => w.days));
    const losers = rows.map((r, i) => r && r[SF.lost] > 0 ? i : -1).filter(i => i >= 0).sort((a, b) => rows[b][SF.lost] - rows[a][SF.lost]).slice(0, 8);
    return '<div class="st-tiles">' + tile("Divisions", sNum(mine[SF.divs] || 0), sNum((mine[SF.men] || 0) * 1000) + " men in the field", "", "f-rifle")
      + tile("Enemy casualties", big(killed), "men your divisions put out of action", killed > lost ? "ok" : "", "f-swords")
      + tile("Our casualties", big(lost), "men killed, wounded or taken", lost > killed && lost ? "bad" : "", "f-soldier")
      + tile("Divisions destroyed", sNum(T.dl[me] || 0), "of ours, wiped out in battle", T.dl[me] ? "bad" : "", "f-shield")
      + tile("Ships lost", sNum(Math.round(T.ss[me] || 0)), "of ours, sent to the bottom", T.ss[me] >= 1 ? "bad" : "", "f-anchor")
      + tile("States won / lost", "+" + (T.sg[me] || 0) + " / &minus;" + (T.sl[me] || 0), "changed hands, every cause", "", "f-flag")
      + tile("Aircraft", sNum(mine[SF.planes] || 0), "in your air wings", "", "f-plane")
      + tile("Warships", sNum(mine[SF.ships] || 0), "in your fleets", "", "f-ship") + "</div>"
      + '<div class="st-cols">' + stSec("Armed forces through time", chips("mil", ["divs", "men", "planes", "ships", "lost"], ST.mil) + chartBox("mil", 230) + legend(cast), "wide")
      + stSec("Heaviest losses", losers.length ? bars(losers.map(i => ({ name: natName(i), flag: i, v: rows[i][SF.lost] * 1000, me: i === me, text: big(rows[i][SF.lost] * 1000) }))) : '<p class="pd-empty">No battles fought yet.</p>', "side") + "</div>"
      + rivalries(rows)
      + stSec("Wars of the campaign", wars.length ? '<ol class="st-wars">' + wars.map(w => '<li class="' + (w.live ? "live" : "") + ([w.a, w.b].includes(me) ? " me" : "") + '"><span class="sides">' + (w.a >= 0 ? flagI(w.a) : "") + '<em>vs</em>' + (w.b >= 0 ? flagI(w.b) : "") + '</span><span class="nm">' + esc(w.name) + '</span><small>' + dText(w.from) + (w.live ? " - today" : " - " + dText(w.to)) + "</small><b>" + w.days + ' days</b><i><b style="width:' + Math.max(1, 100 * w.days / wmax).toFixed(1) + '%"></b></i><span class="st-tag">' + (w.live ? "Raging" : "Over") + "</span></li>").join("") + "</ol>" : '<p class="pd-empty">The world is at peace - for now.</p>');
  }
  function stEconomy(rows, cast) {
    const me = game.player.id, r = game.stockReport(), mine = rows[me] || [];
    const made = Object.entries(r.madeEver).filter(([, n]) => n >= 1).sort((a, b) => b[1] - a[1]), total = made.reduce((a, [, n]) => a + n, 0);
    const alive = rows.map((x, i) => x ? i : -1).filter(i => i >= 0), techs = alive.map(i => techCount(i)), myT = techCount(me), myF = focusCount(me);
    const rankOf = (v, list) => 1 + list.filter(x => x > v).length;
    const fam = {}; for (const [id, n] of made) fam[famOf(id)] = (fam[famOf(id)] || 0) + n;
    const tile = (label, v, sub, icon) => '<div class="st-tile sm"><header>' + icn(icon) + "<span>" + label + "</span></header><strong>" + v + "</strong><small>" + sub + "</small></div>";
    const others = alive.filter(i => !cast.ids.includes(i)).reduce((a, i) => a + MET.fac[1](rows[i]), 0);
    return '<div class="st-tiles">' + stTile("civ", rows) + stTile("mil", rows) + stTile("dock", rows) + stTile("pop", rows)
      + tile("Research", myT + " techs", "#" + rankOf(myT, techs) + " in the world; average " + Math.round(techs.reduce((a, b) => a + b, 0) / Math.max(1, techs.length)), "i-flask")
      + tile("National focus", myF + " done", "#" + rankOf(myF, alive.map(focusCount)) + " in the world" + (game.focus.current ? "; one under way" : ""), "i-flag") + "</div>"
      + '<div class="st-cols">' + stSec("Industry through time", chips("eco", ["fac", "civ", "mil", "dock", "pop"], ST.eco) + chartBox("eco", 230) + legend(cast), "wide")
      + stSec("Everything made, ever", made.length ? '<p class="st-big"><b>' + n0(total) + "</b> pieces of equipment since the campaign began</p>" + bars(Object.entries(fam).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([f, n]) => ({ name: FAM_NAME[f] || f, icon: FAM_ICON[f] || "f-gears", v: n, col: "#8fb3d9" })))
        : '<p class="pd-empty">Nothing made yet - your production lines fill this in.</p>', "side") + "</div>"
      + stSec("Who owns the world's industry", shareBar(cast.ids.map(i => ({ name: natName(i), v: MET.fac[1](rows[i] || [0, 0, 0]), col: cast.col.get(i), me: i === me })).concat([{ name: "Everyone else", v: others, col: ST_OTHER }])))
      + '<div class="st-cols">' + stSec("Most produced models", made.length ? bars(made.slice(0, 10).map(([id, n]) => { const e = game.equipById.get(id); return { name: e ? e.name : id, icon: FAM_ICON[famOf(id)] || "f-gears", v: n, col: "#8fb3d9" }; })) : '<p class="pd-empty">None yet.</p>', "half")
      + stSec("Research and focus, the leaders", bars(alive.map(i => ({ i, t: techCount(i) })).sort((a, b) => b.t - a.t || (a.i === me ? -1 : 0)).slice(0, 8).map(x => ({ name: natName(x.i), flag: x.i, v: x.t, me: x.i === me, text: x.t + " techs", tip: natName(x.i) + " - " + x.t + " technologies, " + focusCount(x.i) + " focuses done" })), "", 0), "half") + "</div>";
  }
  const ST_IDEO = { democratic: ["Democratic", "#3a6fc0"], fascist: ["Fascist", "#8a6a45"], communist: ["Communist", "#b02a24"], nonaligned: ["Non-aligned", "#8a8070"] };
  function stWorld(rows) {
    const alive = rows.map((r, i) => r ? i : -1).filter(i => i >= 0), w = window.PPStats.totals(rows), me = game.player.id;
    const tile = (label, v, sub, icon) => '<div class="st-tile sm"><header>' + icn(icon) + "<span>" + label + "</span></header><strong>" + v + "</strong><small>" + sub + "</small></div>";
    const atWar = alive.filter(i => game.atWar(i)).length;
    const groups = game.factions.filter(f => f.members.some(m => rows[m])).map(f => ({ name: f.name, lead: f.leader, ids: f.members.filter(m => rows[m]) }));
    const inF = new Set(groups.flatMap(g => g.ids)); groups.push({ name: "Unaligned", lead: -1, ids: alive.filter(i => !inF.has(i)) });
    const sum = (ids, k) => ids.reduce((a, i) => a + MET[k][1](rows[i]), 0), fmax = Math.max(1, ...groups.map(g => sum(g.ids, "fac")));
    const ideo = {}; for (const i of alive) { const k = game.nations[i].ideology in ST_IDEO ? game.nations[i].ideology : "nonaligned"; ideo[k] = (ideo[k] || 0) + MET.fac[1](rows[i]); }
    const ideoN = {}; for (const i of alive) { const k = game.nations[i].ideology in ST_IDEO ? game.nations[i].ideology : "nonaligned"; ideoN[k] = (ideoN[k] || 0) + 1; }
    return '<div class="st-tiles">' + tile("Nations", alive.length, atWar + " at war today", "i-flag") + tile("Wars", game.wars.length, stWars().length + " fought this campaign", "f-swords")
      + tile("Factories", sNum(MET.fac[1](w)), sNum(w[SF.civ]) + " civil, " + sNum(w[SF.mil]) + " arms, " + sNum(w[SF.dock]) + " docks", "i-civ")
      + tile("Divisions", sNum(w[SF.divs]), big(w[SF.men] * 1000) + " men under arms", "f-rifle") + tile("Aircraft", sNum(w[SF.planes]), "in every air force", "f-plane")
      + tile("Warships", sNum(w[SF.ships]), "on every sea", "f-ship") + tile("People", big(w[SF.pop] * 1000), "world population", "i-pop")
      + tile("Casualties", big(w[SF.lost] * 1000), "all wars, all sides", "f-soldier") + "</div>"
      + '<div class="st-multi">' + [["fac", "World factories"], ["divs", "World divisions"], ["planes", "World aircraft"], ["ships", "World warships"]].map(([k, l]) => '<div class="st-mini"><h5>' + icn(MET[k][2]) + l + "</h5>" + chartBox("w-" + k, 120) + "</div>").join("") + "</div>"
      + stSec("Alliances compared", '<div class="st-rankwrap"><table class="st-rank st-fac"><thead><tr><th scope="col">Faction</th><th scope="col">Members</th><th scope="col">Factories</th><th scope="col">Divisions</th><th scope="col">Aircraft</th><th scope="col">Warships</th><th scope="col">States</th><th scope="col">People</th><th scope="col" class="barcol">Industry</th></tr></thead><tbody>'
        + groups.map(g => '<tr class="' + (g.ids.includes(me) ? "me" : "") + '"><th scope="row">' + (g.lead >= 0 ? flagI(g.lead) : "") + "<span>" + esc(g.name) + '</span></th><td><span class="st-mem">' + g.ids.slice(0, 8).map(flagI).join("") + (g.ids.length > 8 ? "<em>+" + (g.ids.length - 8) + "</em>" : "") + "</span></td>"
          + ["fac", "divs", "planes", "ships", "states"].map(k => "<td>" + sNum(sum(g.ids, k)) + "</td>").join("") + "<td>" + big(sum(g.ids, "pop")) + '</td><td class="barcol"><i class="st-mbar"><b style="width:' + (100 * sum(g.ids, "fac") / fmax).toFixed(1) + '%"></b></i></td></tr>').join("") + "</tbody></table></div>")
      + '<div class="st-cols">' + stSec("Industry by ideology", shareBar(Object.entries(ST_IDEO).map(([k, [n, c]]) => ({ name: n, v: ideo[k] || 0, col: c }))), "half")
      + stSec("Nations by ideology", shareBar(Object.entries(ST_IDEO).map(([k, [n, c]]) => ({ name: n + " (" + (ideoN[k] || 0) + ")", v: ideoN[k] || 0, col: c }))), "half") + "</div>";
  }
  function renderStats(force) {
    if (!game || !statsOpen()) return;
    const hist = game.stats ? game.stats.samples : [], d = game.clock.now();
    const sig = [ST.tab, ST.sort, ST.dir, ST.cmp, ST.share, ST.mil, ST.eco, hist.length, d.year, d.month, Math.floor(d.day / 8), $("st-body").clientWidth].join("|");
    if (!force && sig === ST.sig) return;
    ST.sig = sig;
    const rows = game.statsNow(), cast = stCast(rows), body = $("st-body"), scroll = body.scrollTop;
    ST.charts.clear(); $("st-hover").hidden = true;
    body.innerHTML = ST.tab === "rankings" ? stRankings(rows) : ST.tab === "military" ? stMilitary(rows, cast) : ST.tab === "economy" ? stEconomy(rows, cast) : ST.tab === "world" ? stWorld(rows) : stOverview(rows, cast);
    for (const el of body.querySelectorAll("[data-chart]")) {
      const k = el.dataset.chart;
      drawChart(el, k === "cmp" ? compareChart(ST.cmp, cast) : k === "share" ? shareChart(ST.share) : k === "mil" ? compareChart(ST.mil, cast) : k === "eco" ? compareChart(ST.eco, cast) : worldChart(k.slice(2)));
    }
    paintFlags(body);
    body.scrollTop = scroll;
    for (const b of document.querySelectorAll("#st-tabs [data-st-tab]")) b.setAttribute("aria-selected", String(b.dataset.stTab === ST.tab));
    const alive = rows.filter(Boolean), me = rows[game.player.id], rk = me ? 1 + alive.filter(r => MET.fac[1](r) > MET.fac[1](me)).length : 0;
    $("st-sum").innerHTML = icn("i-chart") + " <b>#" + rk + "</b> of " + alive.length + " by industry";
    $("st-foot").textContent = "Readings on the 1st of every month: " + hist.length + (hist.length === 1 ? " so far" : " months") + (hist.length ? ", since " + dText(hist[0].d) : "") + ". Hover a chart for the figures; click a column to sort.";
  }
  function setStatsTab(open) {
    if (open) { closeOtherScreens("stats"); closePanel(); }
    $("c-stats").hidden = !open;
    $("c-stats-tab").setAttribute("aria-pressed", String(open));
    if (open) { renderStats(true); app.sfx.page?.(); } else $("st-hover").hidden = true;
  }
  $("c-stats-tab").addEventListener("click", () => setStatsTab(!statsOpen()));
  $("st-close").addEventListener("click", () => { setStatsTab(false); $("c-stats-tab").focus(); });
  $("c-stats").addEventListener("click", e => {
    const t = e.target.closest("[data-st-tab], [data-st-sort], [data-st-pick]"); if (!t) return;
    if (t.dataset.stTab) { ST.tab = t.dataset.stTab; $("st-body").scrollTop = 0; app.sfx.click?.(); }
    else if (t.dataset.stSort) { const k = t.dataset.stSort; ST.dir = ST.sort === k ? -ST.dir : k === "name" ? 1 : -1; ST.sort = k; }
    else { const [g, k] = t.dataset.stPick.split(":"); ST[g] = k; }
    renderStats(true);
  });
  $("st-tabs").addEventListener("keydown", e => { // arrow keys move between the tabs
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const tabs = [...document.querySelectorAll("#st-tabs [data-st-tab]")], i = tabs.findIndex(b => b.dataset.stTab === ST.tab), n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    ST.tab = n.dataset.stTab; renderStats(true); n.focus(); e.preventDefault(); e.stopPropagation();
  });
  $("st-body").addEventListener("mousemove", e => { const el = e.target.closest(".st-chart"); if (el) chartHover(el, e); else $("st-hover").hidden = true; });
  $("st-body").addEventListener("mouseleave", () => chartLeave(null));
  $("st-body").addEventListener("mouseout", e => { const el = e.target.closest(".st-chart"); if (el && !el.contains(e.relatedTarget)) chartLeave(el); });
  window.addEventListener("resize", () => { if (statsOpen()) renderStats(); });

  // ---------- wars (General Staff): every war you fight - or the world's - side by side ----------
  // the sides with their leaders first, each nation's share of the fighting, divisions, losses, land taken and lost,
  // how close it is to surrender (the rules' own test: army.coreShareLost against its surrender limit), war goals, and
  // a "who is winning" bar (land taken and casualties inflicted, side against side)
  const warsOpen = () => !$("c-wars").hidden;
  const WR = { tab: "mine", sel: -1, sig: "" };
  const WR_SIDE = [["#e07a6a", "#c95b4b", "#f0a090", "#a8483a", "#f2b8a8"], ["#8fb3d9", "#5f8fc4", "#b5cfe8", "#41709f", "#cfe0f2"]];
  const neg = v => v >= 0.5 ? "−" + kNum(v) : "0";
  const kNum = v => v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + "M" : v >= 1e3 ? Math.round(v / 1e3) + "K" : String(Math.round(v));
  function warFacts(w) {
    const A = game.army, sides = [[...w.attackers], [...w.defenders]].map(ids => ids.filter(id => game.nations[id]));
    const sideOf = id => w.attackers.has(id) ? 0 : w.defenders.has(id) ? 1 : -1, per = new Map();
    for (const ids of sides) for (const id of ids) per.set(id, { id, divs: 0, men: 0, suffered: 0, dealt: 0, occ: 0, lostSt: 0, cap: null, share: 0 });
    if (A) for (const d of A.divisions) { const p = per.get(d.owner); if (p && !d.train) { p.divs++; p.men += d.men || 0; } }
    if (A && A.kills) for (const [x, y] of [[0, 1], [1, 0]]) for (const a of sides[x]) for (const b of sides[y]) { const k = A.kills(a, b); per.get(a).dealt += k; per.get(b).suffered += k; }
    for (const s of game.states) {
      const o = s.owner, so = sideOf(o); if (so < 0) continue;
      const c = A ? A.ctrlOf(s.index) : o; if (c == null || c === o || !per.has(c) || sideOf(c) !== 1 - so) continue;
      per.get(c).occ++; per.get(o).lostSt++;
    }
    for (const p of per.values()) { // how close to surrender: land (victory points) lost against the share it gives up at
      const n = game.nations[p.id];
      if (A && n.states.length && A.coreShareLost) { const lim = Math.max(0.05, A.surrenderLimit(p.id) - (A.exhaustionOf ? A.exhaustionOf(p.id) : 0)); p.lim = lim; p.cap = Math.max(0, Math.min(1, A.coreShareLost(p.id) / lim)); }
    }
    const tot = sides.map(ids => ids.reduce((t, id) => { const p = per.get(id); t.dealt += p.dealt; t.occ += p.occ; t.divs += p.divs; t.suffered += p.suffered; t.lostSt += p.lostSt; return t; }, { dealt: 0, occ: 0, divs: 0, suffered: 0, lostSt: 0 }));
    sides.forEach((ids, k) => { // the share of its side's fighting: casualties inflicted (70%) and land taken (30%); divisions while nobody has fought
      const T = tot[k], wd = T.dealt ? (T.occ ? 0.7 : 1) : 0, wo = T.occ ? 1 - wd : 0;
      for (const id of ids) { const p = per.get(id); p.share = wd + wo ? (wd ? wd * p.dealt / T.dealt : 0) + (wo ? wo * p.occ / T.occ : 0) : T.divs ? p.divs / T.divs : 1 / ids.length; }
      // the leader first: the nation the war is named after (it declared it, or was attacked), else the side's biggest share
      const named = String(w.name || "").replace(/ war$/, "").split(" - ")[k], lead = ids.find(id => game.nations[id].name === named) ?? ids.slice().sort((a, b) => per.get(b).share - per.get(a).share)[0];
      ids.sort((a, b) => (b === lead ? 1 : 0) - (a === lead ? 1 : 0) || per.get(b).share - per.get(a).share);
    });
    const land = tot[0].occ + tot[1].occ, cas = tot[0].dealt + tot[1].dealt;
    const bal = land || cas ? 0.5 + 0.5 * ((land ? (tot[0].occ - tot[1].occ) / land : 0) * (cas ? 0.6 : 1) + (cas ? (tot[0].dealt - tot[1].dealt) / cas : 0) * (land ? 0.4 : 1)) : 0.5;
    // war goals: what each side claims of the other side's land
    const goals = sides.map((ids, k) => { const out = []; for (const id of ids) for (const si of game.claims.get(id) || []) { const s = game.states[si - 1]; if (s && sideOf(s.owner) === 1 - k) out.push([id, s]); } return out; });
    return { w, sides, per, tot, bal, goals };
  }
  const warDate = d => d ? d.day + " " + MONTHS[d.month - 1].charAt(0) + MONTHS[d.month - 1].slice(1).toLowerCase() + " " + d.year : "?";
  const warDays = d => { if (!d) return 0; const n = game.clock.now(), t = x => Date.UTC(x.year, x.month - 1, x.day); return Math.max(0, Math.round((t(n) - t(d)) / 864e5)); };
  function warList() {
    const me = game.player.id;
    return (WR.tab === "mine" ? game.wars.filter(w => w.attackers.has(me) || w.defenders.has(me)) : game.wars.slice())
      .filter(w => w.attackers.size && w.defenders.size).sort((a, b) => warDays(b.start) - warDays(a.start) || a.id - b.id);
  }
  const balBar = (bal, mine) => '<i class="wr-balbar' + (mine ? " big" : "") + '"><b style="width:' + Math.round(bal * 100) + '%"></b></i>';
  function renderWars(force) {
    if (!game || !warsOpen()) return;
    const d = game.clock.now(), list = warList(), me = game.player.id;
    if (!list.some(w => w.id === WR.sel)) WR.sel = list.length ? list[0].id : -1;
    const sig = [WR.tab, WR.sel, list.map(w => w.id + ":" + w.attackers.size + ":" + w.defenders.size).join(","), d.year, d.month, d.day, $("wr-body").clientWidth].join("|");
    if (!force && sig === WR.sig) return;
    WR.sig = sig;
    for (const b of document.querySelectorAll("#wr-tabs [data-wr-tab]")) b.setAttribute("aria-selected", String(b.dataset.wrTab === WR.tab));
    const body = $("wr-body"), scroll = body.querySelector(".wr-detail")?.scrollTop || 0;
    const mine = game.wars.filter(w => w.attackers.has(me) || w.defenders.has(me)).length;
    $("wr-sum").innerHTML = icn("f-swords") + (mine ? " <b>" + mine + "</b> war" + (mine === 1 ? "" : "s") + " for you · " : " At peace · ") + game.wars.length + " in the world";
    if (!list.length) { body.innerHTML = '<p class="wr-none">' + (WR.tab === "mine" ? "You are at peace. Wars you fight show here: the sides, who is winning, losses and how close each nation is to surrender." : "The world is at peace.") + "</p>"; return; }
    const facts = list.map(warFacts);
    const nm = id => esc(natName(id));
    // the list: each war with its leaders and the balance
    let html = '<ol class="wr-list">' + facts.map(f => {
      const w = f.w, [a, b] = [f.sides[0][0], f.sides[1][0]], my = w.attackers.has(me) ? 0 : w.defenders.has(me) ? 1 : -1;
      return '<li><button type="button" class="wr-item' + (w.id === WR.sel ? " on" : "") + '" data-wr-war="' + w.id + '" aria-pressed="' + (w.id === WR.sel) + '">'
        + '<span class="wr-in">' + esc(w.name || "War") + "</span>"
        + '<span class="wr-iv">' + flagI(a) + '<small>' + nm(a) + (f.sides[0].length > 1 ? " +" + (f.sides[0].length - 1) : "") + '</small><em>vs</em><small>' + nm(b) + (f.sides[1].length > 1 ? " +" + (f.sides[1].length - 1) : "") + "</small>" + flagI(b) + "</span>"
        + balBar(f.bal) + '<span class="wr-id">' + warDate(w.start) + (my >= 0 ? ' · <b class="' + ((my === 0 ? f.bal : 1 - f.bal) >= 0.5 ? "good" : "bad") + '">' + ((my === 0 ? f.bal : 1 - f.bal) >= 0.55 ? "winning" : (my === 0 ? f.bal : 1 - f.bal) <= 0.45 ? "losing" : "even") + "</b>" : "") + "</span></button></li>";
    }).join("") + "</ol>";
    // the selected war
    const f = facts.find(x => x.w.id === WR.sel), w = f.w, my = w.attackers.has(me) ? 0 : w.defenders.has(me) ? 1 : -1;
    const sideName = k => (k ? "Defenders" : "Attackers") + (my === k ? " (your side)" : "");
    const balTip = "Who is winning - " + Math.round(f.bal * 100) + "% attackers / " + Math.round((1 - f.bal) * 100) + "% defenders\nLand taken counts 60%, casualties inflicted 40%\n"
      + "Attackers hold " + f.tot[0].occ + " enemy state" + (f.tot[0].occ === 1 ? "" : "s") + " and inflicted " + kNum(f.tot[0].dealt) + " casualties\nDefenders hold " + f.tot[1].occ + " and inflicted " + kNum(f.tot[1].dealt);
    html += '<section class="wr-detail" aria-label="' + esc(w.name || "War") + '">'
      + '<header class="wr-dh"><h4>' + esc(w.name || "War") + '</h4><span>Since ' + warDate(w.start) + " · " + warDays(w.start) + " days</span></header>"
      + '<div class="wr-bal" data-tip="' + esc(balTip) + '"><span class="a">' + sideName(0) + " <b>" + Math.round(f.bal * 100) + "%</b></span>" + balBar(f.bal, true) + '<span class="d"><b>' + Math.round((1 - f.bal) * 100) + "%</b> " + sideName(1) + "</span></div>"
      + '<div class="wr-sides">' + [0, 1].map(k => {
        const T = f.tot[k], ids = f.sides[k];
        const head = '<header class="wr-sh s' + k + '">' + flagI(ids[0]) + "<b>" + sideName(k) + "</b><small>" + nm(ids[0]) + " leads · " + ids.length + " nation" + (ids.length === 1 ? "" : "s") + "</small></header>"
          + '<p class="wr-tot"><span data-tip="Divisions in the field (not in training)">' + icn("f-rifle") + T.divs + "</span><span data-tip=\"Casualties suffered (killed, wounded and taken) at the other side's hands\">" + icn("f-soldier") + neg(T.suffered) + '</span><span data-tip="Casualties inflicted on the other side">' + icn("f-swords") + kNum(T.dealt) + '</span><span data-tip="Enemy states held / own states lost">' + icn("f-map") + "+" + T.occ + " / −" + T.lostSt + "</span></p>";
        const rows = ids.map(id => {
          const p = f.per.get(id), cap = p.cap;
          const tip = natName(id) + (id === ids[0] ? " - leads the " + (k ? "defence" : "attack") : "") + "\nShare of the side's fighting: " + Math.round(p.share * 100) + "%\n" + p.divs + " divisions in the field (" + kNum(p.men) + " men)"
            + "\nCasualties: −" + kNum(p.suffered) + " suffered, " + kNum(p.dealt) + " inflicted\nStates: " + p.occ + " taken, " + p.lostSt + " lost"
            + (cap != null ? "\nSurrender: " + Math.round(cap * 100) + "% - it gives up when " + Math.round(p.lim * 100) + "% of its homeland (by victory points) is lost" : "") + "\nClick: diplomacy";
          return '<tr class="' + (id === me ? "me" : "") + '" data-tip="' + esc(tip) + '"><th scope="row"><button type="button" class="wr-n" data-wr-nation="' + id + '">' + flagI(id) + "<span>" + nm(id) + "</span>" + (id === ids[0] ? '<i class="wr-lead" aria-label="leader">★</i>' : "") + "</button></th>"
            + '<td class="wr-sh2"><i class="wr-mini s' + k + '"><b style="width:' + Math.round(p.share * 100) + '%"></b></i>' + Math.round(p.share * 100) + "%</td>"
            + "<td>" + p.divs + "</td><td class=\"neg\">" + neg(p.suffered) + "</td><td>" + kNum(p.dealt) + "</td><td>+" + p.occ + "/−" + p.lostSt + "</td>"
            + '<td class="wr-cap">' + (cap == null ? "—" : '<i class="wr-mini cap' + (cap >= 0.75 ? " hot" : "") + '"><b style="width:' + Math.round(cap * 100) + '%"></b></i>' + Math.round(cap * 100) + "%") + "</td></tr>";
        }).join("");
        const goals = f.goals[k], gl = goals.length ? goals.slice(0, 5).map(([id, s]) => esc(natName(id) + ": " + stName(s.index))).join(", ") + (goals.length > 5 ? " and " + (goals.length - 5) + " more" : "") : "none";
        return '<section class="wr-side">' + head + '<table class="wr-t"><thead><tr><th scope="col">Nation</th><th scope="col" data-tip="Share of the side\'s fighting: casualties inflicted (70%) and land taken (30%)">Share</th><th scope="col" data-tip="Divisions in the field">Div</th><th scope="col" data-tip="Casualties suffered">Lost</th><th scope="col" data-tip="Casualties inflicted">Dealt</th><th scope="col" data-tip="States taken / lost">Land</th><th scope="col" data-tip="Surrender progress: homeland lost against the share at which it gives up">Surrender</th></tr></thead><tbody>' + rows + "</tbody></table>"
          + '<p class="wr-goals" data-tip="War goals - land this side claims from the other side">' + icn("f-book") + "<b>Claims</b> " + gl + "</p></section>";
      }).join("") + "</div>"
      + '<h5 class="wr-ch">Casualties since the war began <small>thousands, month by month (the largest nations)</small></h5>' + chartBox("war", 150) + "</section>";
    body.innerHTML = html;
    // the chart: each tracked participant's casualties since the war's first month
    const el = body.querySelector("[data-chart]"), hist = game.stats ? game.stats.samples : [], s0 = w.start ? w.start.year * 10000 + w.start.month * 100 + 1 : 0;
    const from = hist.findIndex(s => s.d >= s0), H = from < 0 ? [] : hist.slice(Math.max(0, from - 1)), Fl = (window.PPStats && window.PPStats.F.lost) ?? 11;
    const series = [];
    [0, 1].forEach(k => f.sides[k].forEach((id, j) => {
      const base = H.length && H[0].r[id] ? H[0].r[id][Fl] : 0;
      const vals = H.map(s => s.r[id] ? Math.max(0, s.r[id][Fl] - base) : null);
      if (vals.some(v => v != null)) series.push({ name: natName(id), col: id === me ? ST_ME : WR_SIDE[k][j % 5], me: id === me, vals });
    }));
    drawChart(el, { title: "Casualties since the war began", unit: "", xs: H.map(s => monthNo(s.d)), ds: H.map(s => s.d), series: series.slice(0, 10) });
    paintFlags(body);
    const det = body.querySelector(".wr-detail"); if (det) det.scrollTop = scroll;
  }
  function setWarTab(open) {
    if (open) { closeOtherScreens("wars"); closePanel(); }
    $("c-wars").hidden = !open;
    $("c-war-tab").setAttribute("aria-pressed", String(open));
    if (open) { WR.sig = ""; renderWars(true); app.sfx.page?.(); }
  }
  $("c-war-tab").addEventListener("click", () => setWarTab(!warsOpen()));
  $("wr-close").addEventListener("click", () => { setWarTab(false); $("c-war-tab").focus(); });
  $("c-wars").addEventListener("click", e => {
    const t = e.target.closest("[data-wr-tab], [data-wr-war], [data-wr-nation]"); if (!t) return;
    if (t.dataset.wrTab) { WR.tab = t.dataset.wrTab; app.sfx.click?.(); }
    else if (t.dataset.wrWar) WR.sel = Number(t.dataset.wrWar);
    else { const id = Number(t.dataset.wrNation); if (id !== game.player.id) openDiplo(id); return; } // (your own nation: no talks with yourself)
    renderWars(true);
  });
  window.addEventListener("resize", () => { if (warsOpen()) renderWars(); });

  // ---------- politics: laws as a printed decree, the law in force under a wax seal ----------
  const lawsOpen = () => !$("c-laws").hidden;
  const LAW_STAT = l => l.rate !== undefined ? (Math.round(l.rate * 1000) / 10) + "% of people can serve"
    : l.consumer !== undefined ? Math.round(l.consumer * 100) + "% of civil works on consumer goods" : "";
  function renderLaws() {
    if (!game || !lawsOpen()) return;
    renderAdvisers();
    const p = game.player, body = $("lw-body");
    $("lw-pp").innerHTML = icn("i-pp") + " <b>" + Math.floor(p.politicalPower) + "</b> political power";
    const sig = JSON.stringify(p.laws) + Object.entries(game.laws).map(([c, g]) => g.laws.map(l => game.canSetLaw(c, l.key) ? 0 : 1).join("")).join();
    if (body.dataset.sig === sig) return; // nothing to redraw (no flashing)
    body.dataset.sig = sig;
    const held = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.law;
    body.textContent = "";
    for (const [cat, group] of Object.entries(game.laws)) {
      const sec = document.createElement("section");
      sec.className = "lw-sec";
      const h = document.createElement("h4"); h.textContent = group.name; sec.appendChild(h);
      const row = document.createElement("div"); row.className = "lw-row"; row.style.setProperty("--n", group.laws.length); row.setAttribute("role", "radiogroup"); row.setAttribute("aria-label", group.name);
      for (const l of group.laws) {
        const on = p.laws[cat] === l.key, why = on ? null : game.canSetLaw(cat, l.key);
        const b = document.createElement("button");
        b.type = "button"; b.dataset.law = cat + ":" + l.key;
        b.setAttribute("role", "radio"); b.setAttribute("aria-checked", String(on));
        b.className = "lw-law" + (on ? " on" : why ? " dear" : "");
        b.innerHTML = '<svg class="lw-ic" aria-hidden="true"><use href="#' + l.icon + '"/></svg><span class="lw-name"></span>' + (on ? '<i class="seal" aria-hidden="true"></i>' : "");
        b.querySelector(".lw-name").textContent = l.name;
        b.setAttribute("aria-describedby", "lw-tip");
        const tip = () => showLawTip(b, l, on, why);
        b.addEventListener("mouseenter", tip); b.addEventListener("focus", tip);
        b.addEventListener("mouseleave", hideLawTip); b.addEventListener("blur", hideLawTip);
        b.addEventListener("click", () => {
          if (on) return;
          const r = game.setLaw(cat, l.key);
          if (!r.ok) { telegram(r.why); return; }
          app.sfx.stamp?.(); telegram("Law enacted - " + l.name); renderBar(); renderLaws();
        });
        row.appendChild(b);
      }
      sec.appendChild(row); body.appendChild(sec);
    }
    if (held) body.querySelector('[data-law="' + held + '"]')?.focus();
  }
  // ---------- advisers: six seats under the laws ----------
  const ARMY_FX = { org: ["organisation", true], orgRegen: ["organisation recovery", true], tank: ["tank attack", true], speed: ["armour speed", true],
    def: ["defence", true], art: ["artillery attack", true], losses: ["casualties", false], reinforce: ["manpower to reinforce", false], plan: ["planning bonus", true] };
  const AIR_FX = { air_attack: "air superiority", ground_attack: "close air support", strategic: "strategic bombing" };
  const GOOD_LOW = new Set(["trainingTime"]);
  // every effect as a tooltip row: "+8%  Organisation" (the tooltip colours + green and - red; flipped where less is better)
  function advRows(a) {
    const rows = [], pct = v => (v > 0 ? "+" : "") + Math.round(v * 100) + "%";
    for (const [k, v] of Object.entries(a.modifiers)) {
      const e = EFFECT[k]; if (!e) continue;
      const n = +(v * e[1]).toFixed(2), good = GOOD_LOW.has(k) ? v < 0 : v > 0;
      rows.push({ good, text: (n > 0 ? "+" : "") + n + e[2] + " " + e[0] });
    }
    for (const [k, v] of Object.entries(a.army)) { const f = ARMY_FX[k]; if (f) rows.push({ good: f[1] ? v > 0 : v < 0, text: pct(v) + " " + f[0] }); }
    for (const [k, v] of Object.entries(a.air)) rows.push({ good: v > 0, text: pct(v) + " " + AIR_FX[k] });
    if (a.navy) rows.push({ good: a.navy > 0, text: pct(a.navy) + " fleet strength" });
    return rows.sort((x, y) => y.good - x.good);
  }
  const advTip = a => a.name + " - " + a.role + "\n" + advRows(a).map(r => (r.good ? "+" : "-") + "  " + r.text.replace(/^[+-]/, "")).join("\n");
  const PORTRAIT = { army: "f-soldier", air: "f-plane", navy: "f-anchor", pol: "i-leader" };
  // the adviser's picture from your HOI4 install (tools/portraits.py): their own portrait, else a generic one of
  // their country's (Europe's for most), picked by seat; a silhouette when portraits were not imported
  function portraitOf(a) {
    const P = window.PP_PORTRAITS; if (!P || !a) return null;
    if (P.named[a.id]) return P.named[a.id];
    const tag = a.generic ? game.player.tag : a.id.split(":")[0], g = P.generic[tag] || P.generic._ || {};
    const list = g[a.slot === "pol" ? "pol" : a.slot === "navy" ? "navy" : "army"] || g.pol || [];
    return list.length ? list[Number(a.id.split(":")[1]) % list.length] : null;
  }
  const face = (a, slotKey) => { const src = portraitOf(a); return '<span class="adv-face ' + slotKey + (src ? ' photo"><img alt="" src="' + esc(src) + '">' : '"><svg aria-hidden="true"><use href="#' + PORTRAIT[slotKey] + '"/></svg>') + "</span>"; };
  function renderAdvisers() {
    if (!game || !lawsOpen() || !game.advisers) return;
    const A = game.advisers, hired = game.player.advisers || {}, grid = $("adv-grid");
    const sig = JSON.stringify(hired) + "|" + Math.floor(game.player.politicalPower / A.COST);
    if (grid.dataset.sig === sig) return; grid.dataset.sig = sig;
    grid.textContent = "";
    for (const slot of A.SLOTS) {
      const a = hired[slot.key] && A.byId(hired[slot.key]), b = document.createElement("button");
      b.type = "button"; b.className = "adv-seat seat-" + (slot.political ? "pol" : slot.key) + (a ? " on" : "");
      b.innerHTML = face(a, slot.political ? "pol" : slot.key) + '<span class="adv-slot"></span><b class="adv-name"></b><span class="adv-trait"></span><ul class="adv-fx"></ul>';
      b.querySelector(".adv-slot").textContent = slot.name;
      b.querySelector(".adv-name").textContent = a ? a.name : "Empty seat";
      b.querySelector(".adv-trait").textContent = a ? a.trait : "Click to appoint";
      if (a) for (const r of advRows(a)) { const li = document.createElement("li"); li.className = r.good ? "good" : "bad"; li.textContent = r.text; b.querySelector(".adv-fx").appendChild(li); }
      b.dataset.tip = a ? advTip(a) + "\n\nClick to replace or dismiss" : slot.name + " - Nobody holds this seat. Click to see who you can appoint (" + A.COST + " political power).";
      b.addEventListener("click", () => openAdvPick(slot));
      grid.appendChild(b);
    }
  }
  function openAdvPick(slot) {
    const A = game.advisers, hired = game.player.advisers || {}, list = $("adv-list");
    $("adv-pick-h").textContent = slot.name;
    list.textContent = "";
    for (const a of A.poolFor(game.player.tag).filter(x => A.fits(x, slot.key))) {
      const seat = Object.entries(hired).find(([, v]) => v === a.id), here = seat && seat[0] === slot.key, elsewhere = seat && !here;
      const why = here ? null : game.canHire(a.id, slot.key), li = document.createElement("li");
      li.className = "adv-cand" + (here ? " on" : "");
      li.innerHTML = face(a, slot.political ? "pol" : slot.key) + '<div><b></b><small></small><ul class="adv-fx"></ul></div><button type="button" class="ds-btn"></button>';
      li.querySelector("b").textContent = a.name;
      li.querySelector("small").textContent = a.role + " · " + a.trait;
      for (const r of advRows(a)) { const x = document.createElement("li"); x.className = r.good ? "good" : "bad"; x.textContent = r.text; li.querySelector(".adv-fx").appendChild(x); }
      const btn = li.querySelector("button");
      if (here) { btn.textContent = "Dismiss"; btn.addEventListener("click", () => { game.dismissAdviser(slot.key); app.sfx.click?.(); closeAdvPick(); renderBar(); renderAdvisers(); }); }
      else {
        btn.textContent = elsewhere ? "In another seat" : "Appoint · " + a.cost;
        btn.disabled = !!why; if (why) btn.dataset.tip = why;
        btn.addEventListener("click", () => {
          const r = game.hireAdviser(a.id, slot.key); if (!r.ok) { telegram(r.why); return; }
          app.sfx.stamp?.(); telegram(a.name + " appointed - " + slot.name); closeAdvPick(); renderBar(); renderAdvisers(); renderLaws();
        });
      }
      list.appendChild(li);
    }
    $("adv-pick").hidden = false; $("adv-pick-x").focus();
  }
  function closeAdvPick() { $("adv-pick").hidden = true; }
  $("adv-pick-x").addEventListener("click", closeAdvPick);
  // HOI4-style tooltip: name, flavour, what it does (green good, red bad), what it costs
  const GOOD_WHEN_LOW = new Set();
  function showLawTip(el, l, on, why) {
    const tip = $("lw-tip");
    tip.textContent = "";
    const add = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; tip.appendChild(e); return e; };
    add("b", "lt-name", l.name);
    add("i", "lt-text", l.text);
    const ul = document.createElement("ul"); ul.className = "lt-eff";
    if (LAW_STAT(l)) { const li = document.createElement("li"); li.className = "stat"; li.textContent = LAW_STAT(l); ul.appendChild(li); }
    for (const [k, v] of Object.entries(l.modifiers)) {
      const e = EFFECT[k]; if (!e) continue;
      const n = +(v * e[1]).toFixed(2), li = document.createElement("li");
      li.className = (v > 0) !== GOOD_WHEN_LOW.has(k) ? "good" : "bad";
      li.textContent = (n > 0 ? "+" : "") + n + e[2] + " " + e[0];
      ul.appendChild(li);
    }
    if (!ul.children.length) { const li = document.createElement("li"); li.textContent = "No other effects"; ul.appendChild(li); }
    tip.appendChild(ul);
    add("p", "lt-cost" + (on ? " on" : why ? " no" : ""), on ? "In force" : why ? why : "Enact for " + l.cost + " political power - click");
    placeTip(el);
  }
  function placeTip(el) {
    const tip = $("lw-tip");
    tip.hidden = false;
    // beside the card, kept on screen
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let x = r.right + 8, y = r.top;
    if (x + w > innerWidth - 8) x = r.left - w - 8;
    if (x < 8) { x = Math.min(innerWidth - w - 8, Math.max(8, r.left)); y = r.bottom + 8; }
    if (y + h > innerHeight - 8) y = Math.max(8, innerHeight - h - 8);
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  const hideLawTip = () => { $("lw-tip").hidden = true; };
  function setLawsTab(open) {
    hideLawTip();
    if (open) { closeOtherScreens("laws"); closePanel(); }
    $("c-laws").hidden = !open;
    $("c-laws-tab").setAttribute("aria-pressed", String(open));
    if (open) { renderLaws(); app.sfx.page?.(); }
  }
  $("c-laws-tab").addEventListener("click", () => setLawsTab(!lawsOpen()));
  $("lw-close").addEventListener("click", () => { setLawsTab(false); $("c-laws-tab").focus(); });


  // ---------- events: a special edition with choices; world diplomacy on the wire ----------
  const ACT_TEXT = { annex: "annexes", puppet: "makes a subject of", faction_create: "founds", faction_join: "joins the faction of", faction_invite: "invites",
    guarantee: "guarantees", claim: "claims", war: "declares war on", peace: "makes peace with", leave_faction: "leaves its faction", event: "sends word to" };
  function optionSummary(o, ev) {
    const parts = [];
    const r = o.reward || {};
    if (r.civ) parts.push("+" + r.civ + " civil works"); if (r.mil) parts.push("+" + r.mil + " armament works"); if (r.infra) parts.push("+" + r.infra + " infrastructure");
    if (r.ideology) parts.push("government becomes " + (IDEO_NAME[r.ideology] || r.ideology));
    if (r.spirit) parts.push("spirit: " + r.spirit.name);
    if (o.modifiers && Object.keys(o.modifiers).length) parts.push(effectText(o));
    const from = game.pendingEvents[0] && game.pendingEvents[0].from, fromName = from !== undefined && game.nations[from] ? game.nations[from].name : "they";
    const WE = { annex: "annex", puppet: "make a subject of", faction_create: "found", faction_join: "join the faction of", faction_invite: "invite", guarantee: "guarantee",
      claim: "claim", war: "declare war on", peace: "make peace with", leave_faction: "leave our faction", event: "send word to" };
    for (const a of o.actions || []) {
      const weAct = !a.by || a.by === "ROOT" || (a.by !== "FROM" && nationName(a.by) === game.player.name);
      const subj = weAct ? "We" : a.by === "FROM" ? fromName : nationName(a.by);
      const tg = a.target === "FROM" ? fromName : a.target === "ROOT" || a.target === "self" ? "us" : nationName(a.target);
      const verb = weAct ? (WE[a.type] || a.type) : (ACT_TEXT[a.type] || a.type);
      parts.push(subj + " " + verb + (a.type === "faction_create" ? " the " + (a.name || "faction") : a.type === "leave_faction" ? "" : " " + tg));
    }
    return parts.join("; ") || "No other effects";
  }
  let eventWasPaused = true, eventTimer = 0;
  const MP_EVENT_SECONDS = 60; // multiplayer: an event waits this long for its player, then takes its first option
  function showEvent() {
    const p = game.pendingEvents[0];
    if (!p) return;
    const ev = p.ev, box = $("c-event");
    if (box.hidden && !mp) { eventWasPaused = game.paused; setPaused(true); }
    clearInterval(eventTimer);
    if (mp) {
      const until = Date.now() + MP_EVENT_SECONDS * 1000, g = game;
      const tick = () => {
        const left = Math.ceil((until - Date.now()) / 1000);
        if (game !== g || box.hidden) { clearInterval(eventTimer); return; }
        $("ev-kicker").dataset.mpLeft = left > 0 ? left + "s to answer" : "";
        if (left <= 0) { clearInterval(eventTimer); $("ev-opts").querySelector("button")?.click(); }
      };
      eventTimer = setInterval(tick, 1000); tick();
    }
    $("ev-kicker").textContent = (p.from !== undefined && p.from !== game.player.id ? "From " + game.nations[p.from].name + " — " : "") + game.clock.label().replace(/^\d\d:00, /, "");
    $("ev-use").setAttribute("href", "#" + (ev.picture || "f-flag"));
    const sender = p.from !== undefined && p.from !== game.player.id ? game.nations[p.from] : null;
    if (!(sender && window.PPFlags && window.PPFlags.paint($("ev-flag"), sender.id, sender.ideology, 1))) $("ev-flag").hidden = true;
    $("ev-title").textContent = ev.title;
    $("ev-text").textContent = ev.letter || ev.text;
    // a letter from another government: its envoy writes it (once), word by word
    if (ev.id === "_diplo" && !ev.letter && window.PPDiplomat && ev.proposal) {
      ev.letter = ev.text;
      const lands = ev.proposal.type === "cede" ? (ev.text.match(/hand over (.*?) - or face war/) || [])[1] || "" : "";
      window.PPDiplomat.compose({ game, from: ev.proposal.from, type: ev.proposal.type, lands, onText: t => { if (game.pendingEvents[0] && game.pendingEvents[0].ev === ev) $("ev-text").textContent = t; } })
        .then(t => { if (t) { ev.letter = t; game.diplomacy.log(ev.proposal.from, { who: "them", text: t, by: leaderName(ev.proposal.from) }); } });
    }
    const opts = $("ev-opts");
    opts.textContent = "";
    (ev.options || []).forEach((o, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "ev-opt";
      b.innerHTML = '<span class="ev-o-text"></span><span class="ev-o-eff"></span>';
      b.querySelector(".ev-o-text").textContent = o.text;
      b.querySelector(".ev-o-eff").textContent = optionSummary(o, ev);
      b.addEventListener("click", () => {
        game.answerEvent(i); app.sfx.stamp?.();
        clearInterval(eventTimer);
        if (game.pendingEvents.length) { showEvent(); return; }
        box.hidden = true; setInert(false); if (!mp) setPaused(eventWasPaused);
        renderBar(); renderFocus(); paintBuildMap(); $("c-name").focus();
      });
      opts.appendChild(b);
    });
    box.hidden = false; setInert("c-event"); app.sfx.telegraph?.();
    opts.querySelector("button")?.focus();
  }
  // the ticker's wording for generic news (src/wire.js): varied cable headlines; other news keeps its own text
  let wireSeed = 0;
  function wireLine(e) {
    const W = window.PP_WIRE, N = id => (id != null && game.nations[id] ? game.nations[id].name : null);
    return W ? W.headline(e, N(e.actor), N(e.target), wireSeed++) : e.text.toUpperCase();
  }
  function onDiplomacy(e) {
    if (e.quiet) return; // the campaign dispatch already describes this government change
    const me = game.player.id, mine = e.actor === me || e.target === me || e.from === me;
    if (e.type === "conference") { openPeace(); }
    if (e.type === "letter" && e.target === me) { receiveLetter(e); return; }
    if (e.type === "leader" && e.actor !== me && (game.diplomacy.isMajor(e.actor) || game.diplomacy.neighbours(me).has(e.actor))) { telegram(e.text); recentNews.unshift(e.text.toUpperCase()); (app.setWire || app.setHeadlines)(recentNews, "World wire"); return; }
    const big = ["war", "annex", "puppet", "faction", "peace", "capitulate", "news"].includes(e.type);
    if (big || mine) {
      recentNews.unshift(wireLine(e)); recentNews.length = Math.min(recentNews.length, 8);
      (app.setWire || app.setHeadlines)(recentNews, "World wire");
    }
    const grave = ["war", "capitulate", "peace", "annex"].includes(e.type); // war on us, a surrender, the peace: the dispatch
    if (mine && e.type !== "event") telegram(e.type === "news" && e.detail ? e.text + " - " + e.detail : e.text, { alert: grave, long: true });
    else if (e.type === "war" && game.atWarWith(me, e.actor)) telegram(e.text, { alert: true });
    renderBar();
  }

  // a leader writes on their own account (your laws, a treaty torn up): the envoy words it, it goes in the file
  function receiveLetter(e) {
    const D = game.diplomacy, by = leaderName(e.actor);
    telegram("Letter from " + by);
    const done = t => { D.log(e.actor, { who: "them", text: t, by }); if (dpWith === e.actor && !$("c-diplo").hidden) renderDiploLog(); };
    if (window.PPDiplomat && window.PPDiplomat.state !== "offline") window.PPDiplomat.compose({ game, from: e.actor, type: "custom", purpose: e.purpose }).then(t => done(t || e.text)).catch(() => done(e.text));
    else done(e.text);
  }
  // ---------- national focus: HOI4-style tree, one focus at a time ----------
  const focusing = () => !$("c-focus").hidden;
  const BRANCH_ICON = { economy: "i-civ", industry: "i-civ", military: "i-man", army: "i-man", navy: "i-infra", air: "i-flask", political: "i-flag", diplomacy: "i-hand" };
  const BRANCH_NAME = { economy: "Economy", industry: "Industry", military: "Army", army: "Army", navy: "Navy", air: "Air", political: "Politics", diplomacy: "Diplomacy" };
  const PATH_NAME = p => (p || "").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  const ACTION = { annex: "Annex", claim: "Claim", war: "Declare war on", faction_create: "Found the", faction_join: "Join the faction of", faction_invite: "Invite", guarantee: "Guarantee", puppet: "Make a subject of", peace: "Make peace with", leave_faction: "Leave our faction" };
  const nationName = tag => { const n = game.nations.find(x => x.tag === tag); return n ? n.name : tag; };
  function rewardLines(f) {
    const r = f.reward || {}, out = [];
    if (r.civ) out.push("+" + r.civ + " civil works"); if (r.mil) out.push("+" + r.mil + " armament works"); if (r.infra) out.push("+" + r.infra + " infrastructure");
    if (r.researchSlot) out.push("+1 research slot");
    if (r.tech) out.push("Research: " + r.tech.map(t => game.techById.get(t)?.name || t).join(", "));
    if (r.spirit) out.push("Spirit: " + r.spirit.name + " (" + effectText(r.spirit) + ")");
    if (r.removeSpirit) { const sp = game.player.spirits.find(s => s.id === r.removeSpirit); out.push("Ends: " + (sp ? sp.name : PATH_NAME(r.removeSpirit))); }
    if (r.ideology) out.push("Government becomes " + (IDEO_NAME[r.ideology] || r.ideology));
    if (r.rename) out.push("The country becomes the " + r.rename.name);
    if (f.modifiers) out.push(effectText(f));
    for (const a of f.actions || []) if (a.type !== "event") out.push("!" + (ACTION[a.type] || a.type) + (a.type === "faction_create" ? " " + (a.name || "faction") : a.type === "leave_faction" ? "" : " " + nationName(a.target) + (a.states ? " (" + a.states.join(", ") + ")" : "")));
    return out;
  }
  const IDEO_NAME = { fascist: "Fascist", democratic: "Democratic", communist: "Communist", nonaligned: "Non-aligned" };
  let focusCards = null, focusTreeFor = null, focusBranchesFor = null;
  const CW = 142, CH = 116, CARD_W = 124, CARD_H = 92, TOP = 12; // grid cell and card size (px)
  function buildFocusTree() {
    const fs = game.focus, tree = $("fo-tree"), wires = $("fo-wires");
    tree.querySelectorAll(":scope > :not(svg)").forEach(n => n.remove());
    focusCards = new Map();
    const maxX = Math.max(...fs.focuses.map(f => f.x)), maxY = Math.max(...fs.focuses.map(f => f.y));
    tree.style.width = (maxX + 1) * CW + "px"; tree.style.height = TOP + (maxY + 1) * CH + "px";
    // no column headers: a branch's focuses wander across columns, so headers never lined up - each focus is
    // coloured by its branch instead, and the jump buttons above name the branches in the same colours
    const span = {};
    for (const f of fs.focuses) { const s = span[f.branch] ||= [f.x, f.x]; s[0] = Math.min(s[0], f.x); s[1] = Math.max(s[1], f.x); }
    const jump = $("fo-branches"); jump.textContent = "";
    for (const [b, [x0, x1]] of Object.entries(span).sort((a, c) => a[1][0] - c[1][0])) {
      const j = document.createElement("button");
      j.type = "button"; j.className = "rt-tab fo-jump " + b; j.innerHTML = icn(BRANCH_ICON[b] || "i-flag") + "<span></span>";
      j.querySelector("span").textContent = BRANCH_NAME[b] || b; j.setAttribute("aria-label", "Jump to " + (BRANCH_NAME[b] || b));
      j.addEventListener("click", () => $("fo-scroll").scrollTo({ left: Math.max(0, x0 * CW - 20), top: 0, behavior: "smooth" }));
      jump.appendChild(j);
    }
    for (const f of fs.focuses) {
      const c = document.createElement("button");
      c.type = "button"; c.dataset.id = f.id;
      c.style.left = f.x * CW + "px"; c.style.top = TOP + f.y * CH + "px";
      c.innerHTML = '<svg class="fo-ic" aria-hidden="true"><use href="#' + (f.icon || BRANCH_ICON[f.branch] || "i-flag") + '"/></svg><span class="rt-name"></span><span class="rt-meta"></span>'
        + (f.path ? '<span class="fo-ptag"></span>' : "") + '<i class="rt-bar"><b></b></i>';
      c.querySelector(".rt-name").textContent = f.name;
      if (f.path) c.querySelector(".fo-ptag").textContent = PATH_NAME(f.path);
      c.setAttribute("aria-describedby", "lw-tip");
      const tip = () => showFocusTip(c, f);
      c.addEventListener("mouseenter", tip); c.addEventListener("focus", tip);
      c.addEventListener("mouseleave", hideLawTip); c.addEventListener("blur", hideLawTip);
      c.addEventListener("click", () => {
        const st = game.focus.status(f.id);
        if (st === "current") return;
        // queued already: click again to take it off the queue
        if (game.focusQueue.includes(f.id)) { game.unqueueFocus(f.id); app.sfx.click?.(); renderFocus(); return; }
        // a focus under way (or this one not open yet): add it to the queue
        if (game.focus.current || st !== "open") {
          const q = game.queueFocus(f.id);
          if (!q.ok) { telegram(q.why); return; }
          app.sfx.click?.(); renderFocus(); return;
        }
        const r = game.startFocus(f.id);
        if (!r.ok) { telegram(r.why); return; }
        app.sfx.stamp?.(); renderFocus();
      });
      tree.appendChild(c);
      focusCards.set(f.id, c);
    }
    // connectors: computed from the grid (no layout reads), elbows like HOI4; dashed = one of several
    let svg = "";
    const cx = f => f.x * CW + CARD_W / 2;
    for (const f of fs.focuses) {
      for (const [list, dash] of [[f.requires || [], ""], [f.requiresAny || [], " any"]]) for (const r of list) {
        const p = fs.byId.get(r); if (!p) continue;
        const y1 = TOP + p.y * CH + CARD_H, y2 = TOP + f.y * CH, ym = y2 - (CH - CARD_H) / 2;
        svg += '<path data-from="' + r + '" class="w' + dash + '" d="M' + cx(p) + " " + y1 + " V" + ym + " H" + cx(f) + " V" + y2 + '"/>';
      }
    }
    const seen = new Set();
    for (const f of fs.focuses) for (const x of f.excludes || []) {
      const o = fs.byId.get(x), k = [f.id, x].sort().join("|");
      if (!o || seen.has(k) || o.y !== f.y || Math.abs(o.x - f.x) > 2) continue;
      seen.add(k);
      const mx = (Math.min(o.x, f.x) * CW + CARD_W + Math.max(o.x, f.x) * CW) / 2, my = TOP + f.y * CH + CARD_H / 2;
      svg += '<g class="or"><rect x="' + (mx - 12) + '" y="' + (my - 9) + '" width="24" height="18"/><text x="' + mx + '" y="' + (my + 4) + '">OR</text></g>';
    }
    wires.setAttribute("width", (maxX + 1) * CW); wires.setAttribute("height", TOP + (maxY + 1) * CH);
    wires.innerHTML = svg;
    focusTreeFor = game;
  }
  // HOI4-style focus tooltip: name, days, story, what it does, needs, rules out, what to do
  function showFocusTip(el, f) {
    const fs = game.focus, tip = $("lw-tip");
    tip.textContent = "";
    const add = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; tip.appendChild(e); return e; };
    add("b", "lt-name", f.name);
    add("span", "lt-days", f.days + " days" + (f.year ? " · not before " + f.year : "") + (f.path ? " · " + PATH_NAME(f.path) + " path" : ""));
    { const st0 = fs.status(f.id); if (st0 === "open" || st0 === "locked" || st0 === "current") {
      const qd = (fs.current ? fs.current.daysLeft : 0) + game.focusQueue.slice(0, Math.max(0, game.focusQueue.indexOf(f.id))).reduce((a, id) => a + (fs.byId.get(id)?.days || 0), 0);
      const left = st0 === "current" ? fs.current.daysLeft : qd + f.days;
      add("span", "lt-when", (st0 === "current" ? "Done about " : fs.current || game.focusQueue.includes(f.id) ? "If queued now, done about " : "Started now, done about ") + dateIn(left)); } }
    if (f.excludes || fs.focuses.some(o => (o.excludes || []).includes(f.id))) add("span", "lt-warn", "A choice: taking it rules out another focus");
    if (f.text) add("i", "lt-text", f.text);
    const ul = document.createElement("ul"); ul.className = "lt-eff";
    for (const line of rewardLines(f)) {
      const li = document.createElement("li");
      li.className = line[0] === "!" ? (/^!Declare war/.test(line) ? "bad" : "stat") : "good";
      li.textContent = line.replace(/^!/, "");
      ul.appendChild(li);
    }
    for (const a of f.actions || []) if (a.type === "event") {
      const li = document.createElement("li"), ev = game.events[a.event];
      li.className = "stat";
      li.textContent = (a.target && a.target !== "self" ? nationName(a.target) + " must answer: " : "Event: ") + (ev ? ev.title : a.event);
      ul.appendChild(li);
    }
    if (ul.children.length) tip.appendChild(ul);
    const st = fs.status(f.id), why = [];
    if (f.requires) why.push("Needs " + f.requires.map(r => fs.byId.get(r)?.name || r).join(" + "));
    if (f.requiresAny) why.push("Needs one of " + f.requiresAny.map(r => fs.byId.get(r)?.name || r).join(" / "));
    const rivals = fs.focuses.filter(o => (f.excludes || []).includes(o.id) || (o.excludes || []).includes(f.id));
    if (rivals.length) why.push("Rules out " + rivals.map(o => o.name).join(", "));
    if (why.length) add("p", "lt-req", why.join(". ") + ".");
    add("p", "lt-cost" + (st === "done" || st === "current" ? " on" : st === "open" ? "" : " no"),
      st === "done" ? "Completed" : st === "current" ? "In progress" : st === "excluded" ? "Ruled out by " + fs.byId.get(fs.excludedBy(f.id)).name
        : game.focusQueue.includes(f.id) ? "Queued #" + (game.focusQueue.indexOf(f.id) + 1) + " - click to take it off the queue"
        : st === "locked" ? "Not yet available - click to queue it after what it needs" : fs.current ? "Click to queue it" : "Click to start");
    placeTip(el);
  }
  // daily refresh: classes, texts and bars only (cards stay mounted, so keyboard focus survives)
  function renderFocus() {
    if (!game) return;
    const fs = game.focus, cur = fs.current;
    // the top bar's Focus button shows progress even with the panel closed
    const curF = cur && fs.byId.get(cur.id);
    $("c-focus-bar").style.width = curF ? Math.max(4, 100 - Math.round(100 * cur.daysLeft / curF.days)) + "%" : "0";
    $("c-focus-tab").title = curF ? "National focus: " + curF.name + " (" + cur.daysLeft + " days left) - F" : "National focus - pick one (F)";
    $("c-focus-tab").classList.toggle("idle", !curF);
    if (!focusing()) return;
    if (focusTreeFor !== game) buildFocusTree();
    const path = game.player.ideology;
    $("fo-path").textContent = "Government: " + (IDEO_NAME[path] || path);
    // current focus
    const box = $("fo-current");
    const curSig = curF ? curF.id : "-";
    if (box.dataset.sig === curSig) { // same focus: days and bar only (no rebuild, no flashing)
      const d = box.querySelector(".rt-sdays"), b = box.querySelector(".rt-bar b");
      if (curF && d) d.textContent = cur.daysLeft > 1 || !curF.year || game.clock.now().year >= curF.year ? cur.daysLeft + "d" : "waits for " + curF.year;
      if (curF && b) b.style.width = Math.max(3, 100 - Math.round(100 * cur.daysLeft / curF.days)) + "%";
    } else {
    box.dataset.sig = curSig;
    box.textContent = "";
    if (curF) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "rt-slot-btn fo-cur";
      b.title = "Stop working on " + curF.name + " (progress is lost)";
      b.innerHTML = icn(BRANCH_ICON[curF.branch] || "i-flag") + '<span class="rt-sname"></span><span class="rt-sdays"></span><i class="rt-bar"><b></b></i>';
      b.querySelector(".rt-sname").textContent = curF.name;
      b.querySelector(".rt-sdays").textContent = cur.daysLeft > 1 || !curF.year || game.clock.now().year >= curF.year ? cur.daysLeft + "d" : "waits for " + curF.year;
      b.querySelector(".rt-bar b").style.width = Math.max(3, 100 - Math.round(100 * cur.daysLeft / curF.days)) + "%";
      b.addEventListener("click", () => { game.cancelFocus(); telegram("Focus abandoned - " + curF.name); renderFocus(); });
      box.appendChild(b);
    } else box.innerHTML = '<span class="rt-empty">No focus<small>Pick one from the tree - it runs while you play</small></span>';
    }
    // the queue: numbered on the tree, listed under the current focus (click one to take it off)
    const queue = game.focusQueue, qbox = $("fo-queue"), qSig = queue.join();
    for (const [id, card] of focusCards) {
      const k = queue.indexOf(id); let badge = card.querySelector(".fo-qn");
      card.classList.toggle("queued", k >= 0);
      if (k < 0) { if (badge) badge.remove(); continue; }
      if (!badge) { badge = document.createElement("b"); badge.className = "fo-qn"; card.appendChild(badge); }
      badge.textContent = k + 1;
    }
    if (qbox && qbox.dataset.sig !== qSig) {
      qbox.dataset.sig = qSig; qbox.textContent = "";
      if (queue.length) {
        const h = document.createElement("span"); h.className = "fo-qh"; h.textContent = "Next:"; qbox.appendChild(h);
        queue.forEach((id, k) => {
          const qf = fs.byId.get(id), b = document.createElement("button");
          b.type = "button"; b.className = "fo-qi"; b.title = "Take " + qf.name + " off the queue";
          b.textContent = (k + 1) + ". " + qf.name; b.addEventListener("click", () => { game.unqueueFocus(id); renderFocus(); });
          qbox.appendChild(b);
        });
      } else qbox.innerHTML = '<span class="fo-qh">Click focuses while one runs to queue them</span>';
    }
    // spirits (rebuilt only when they change)
    const ul = $("fo-spirits"), spSig = game.player.spirits.map(s => s.id).join();
    if (ul.dataset.sig !== spSig) {
    ul.dataset.sig = spSig;
    ul.textContent = "";
    for (const sp of game.player.spirits) {
      const li = document.createElement("li");
      li.tabIndex = 0; li.textContent = sp.name;
      const eff = effectText(sp);
      li.title = sp.name + (sp.text ? "\n" + sp.text : "") + "\n" + eff;
      li.className = Object.values(sp.modifiers || {}).reduce((a, v) => a + v, 0) < 0 ? "bad" : "good";
      ul.appendChild(li);
    }
    if (!game.player.spirits.length) ul.innerHTML = "<li class=\"none\">None</li>";
    }
    // cards
    const lit = new Set(fs.doneList());
    for (const f of fs.focuses) {
      const c = focusCards.get(f.id), st = fs.status(f.id);
      const cls = "rt-card fo-card " + f.branch + " " + (st === "current" ? "on" : st) + (f.excludes ? " choice" : "") + (f.path ? " path" : "") + (game.focusQueue.includes(f.id) ? " queued" : "");
      if (c.className !== cls) c.className = cls;
      // open and locked focuses stay clickable: started now if nothing is running, otherwise queued
      const dead = st === "done" || st === "current" || st === "excluded";
      c.disabled = dead;
      c.setAttribute("aria-disabled", String(dead));
      const meta = st === "done" ? "✓ Done" : st === "current" ? cur.daysLeft + " days left" : st === "excluded" ? "Ruled out" : f.days + " days";
      const metaEl = c.querySelector(".rt-meta"); if (metaEl.textContent !== meta) metaEl.textContent = meta;
      c.querySelector(".rt-bar b").style.width = st === "current" ? Math.max(3, 100 - Math.round(100 * cur.daysLeft / f.days)) + "%" : "0";
    }
    $("fo-wires").querySelectorAll("path").forEach(p => p.classList.toggle("lit", lit.has(p.dataset.from)));
  }
  function setFocusTab(open) {
    hideLawTip();
    if (open) { closeOtherScreens("focus"); closePanel(); }
    $("c-focus").hidden = !open;
    $("c-focus-tab").setAttribute("aria-pressed", String(open));
    if (open) {
      renderFocus(); app.sfx.page?.();
      // open on the current focus, else on the first open one
      const target = (game.focus.current && game.focus.current.id) || (game.focus.available()[0] || {}).id;
      const c = target && focusCards.get(target);
      if (c) $("fo-scroll").scrollTo({ left: Math.max(0, parseFloat(c.style.left) - 200), top: Math.max(0, parseFloat(c.style.top) - 120) });
    }
  }
  $("c-focus-tab").addEventListener("click", () => setFocusTab(!focusing()));
  $("fo-close").addEventListener("click", () => { setFocusTab(false); $("c-focus-tab").focus(); });
  // the world's focuses make the news
  const recentNews = [];
  function focusNews(n, f) {
    const news = (window.PP_FOCUS && window.PP_FOCUS.news) || {};
    let h = news[f.id];
    if (!h) return;
    h = h.replace("{nation}", n.name.toUpperCase());
    recentNews.unshift(h); recentNews.length = Math.min(recentNews.length, 8);
    (app.setWire || app.setHeadlines)(recentNews, "World wire");
  }

  // ---------- construction queue ----------
  const NAMES = { civ: "Civil works", mil: "Armament works", infra: "Rail & roads", dock: "Dockyard", fort: "Land fort", coastalFort: "Coastal fort", stronghold: "Stronghold network", aa: "Anti-air", airbase: "Air base", hub: "Supply hub" };
  const BUILD_ICONS = { dock: "f-anchor", fort: "f-fort", coastalFort: "f-shield", stronghold: "f-fort", aa: "f-radar", airbase: "f-plane", hub: "i-crate" };
  // ---------- construction tab: pick a building, click a state; states coloured by how full they are ----------
  let buildType = "civ";
  const building = () => !$("c-build").hidden;
  // light green (empty) -> blue (full), HOI4-style
  // plenty of room (bright yellow-green) -> teal -> blue -> full (deep indigo): one clear scale, kind to colour-blind
  // eyes and unlike any country's colour
  const RAMP = [[190, 230, 60], [60, 200, 130], [40, 140, 170], [60, 70, 150], [45, 25, 90]];
  const ramp = f => { f = Math.max(0, Math.min(1, f)) * (RAMP.length - 1); const i = Math.min(RAMP.length - 2, Math.floor(f)), t = f - i;
    return RAMP[i].map((v, k) => Math.round(v + (RAMP[i + 1][k] - v) * t)).concat(235); };
  const fortBuild = () => window.PPConstruction.isFort(buildType);
  function fullness(s) {
    const lv = window.PPConstruction.MAX_LEVEL[buildType];
    if (lv) return ((s[buildType] || 0) + game.queued(s, buildType)) / lv; // rail, anti-air, air bases, supply hubs
    if (buildType === "stronghold") return game.canBuild(buildType, s.index) ? 1 : 0;
    return game.slotsUsed(s) / Math.max(1, game.slotsOf(s));
  }
  // no map dressing for construction (the works orders list says where); pins stay available for later
  function paintMarks() {
    if (!game) return;
    map.setPins([]); map.setMarks([]);
  }
  function paintBuildMap() {
    if (!game || !building()) { if (!OVERLAY_MODES.has(mapMode) && !diploOpen() && !peaceOpen()) map.setStateOverlay(null); return; } // those map modes (and the peace table) keep their colours
    const colours = new Map();
    const A = game.army;
    if (fortBuild() && A?.graph?.provinces && map.hasProvinces()) {
      for (const s of game.player.states) for (const p of A.provsOf(s.index)) {
        if (A.provCtrl(p) !== game.player.id || (buildType === "coastalFort" && !A.graph.coast[p])) continue;
        colours.set(p, ramp((game.fortLevel(buildType, p) + game.queued(s, buildType, p)) / game.fortCap(s)));
      }
      map.setProvinceOverlay(colours);
      return;
    }
    for (const s of game.player.states) {
      if ((buildType === "coastalFort" || buildType === "dock") && !game.coastalState(s)) continue;
      const level = fortBuild() ? (game.fortLevel(buildType, s.index) + game.queued(s, buildType, s.index)) / game.fortCap(s) : fullness(s);
      colours.set(s.index, ramp(level));
    }
    map.setStateOverlay(colours);
  }
  function setBuildTab(open) {
    if (open) closeOtherScreens("build");
    $("c-build").hidden = !open;
    $("c-build-tab").setAttribute("aria-pressed", String(open));
    if (open) closePanel();
    paintBuildMap();
    if (!open && OVERLAY_MODES.has(mapMode)) paintMode(); // back to that map mode's colours
    renderQueue();
  }
  $("c-build-tab").addEventListener("click", () => setBuildTab(!building()));
  $("cb-close").addEventListener("click", () => { setBuildTab(false); $("c-build-tab").focus(); });
  document.querySelectorAll("#c-build [data-build]").forEach(b => b.addEventListener("click", () => {
    buildType = b.dataset.build;
    document.querySelectorAll("#c-build [data-build]").forEach(x => x.setAttribute("aria-checked", String(x === b)));
    const max = window.PPConstruction.MAX_LEVEL[buildType];
    $("cb-key").textContent = max ? NAMES[buildType] + " level" : "State building slots used";
    $("cb-hint").textContent = fortBuild() ? "Select a province to build." : "Select a state to build.";
    $("cb-lo").textContent = max ? "0" : "Room to build";
    $("cb-hi").textContent = fortBuild() ? "At cap" : max || "Full";
    paintBuildMap();
  }));
  function buildAt(index) {
    const r = game.build(buildType, index);
    if (!r.ok) { telegram(r.why); return; }
    app.sfx.stamp?.();
    renderQueue();
    paintBuildMap();
    paintMarks();
  }

  function renderQueue(focusId) {
    const list = game.construction.list(), box = $("cq-list");
    // keep keyboard focus on the same order's Cancel button across the daily redraw
    const held = focusId ?? (document.activeElement?.classList.contains("cq-x") ? Number(document.activeElement.dataset.id) : null);
    $("cq-empty").hidden = !!list.length;
    $("cq-count").textContent = list.length ? "(" + list.length + ")" : "";
    const sig = list.map(p => p.id).join();
    if (focusId === undefined && box.dataset.sig === sig) { // same orders: numbers only, no rebuild (no flashing)
      let left = game.constructionFactories(game.player.id);
      for (const p of list) {
        const li = box.querySelector('li[data-id="' + p.id + '"]'), cost = window.PPConstruction.costOf(p);
        const share = Math.min(15, Math.max(0, left)); left -= share;
        if (!li) continue;
        const days = share ? Math.ceil((cost - p.progress) / (share * 5 * game.buildSpeed(game.player.id, p))) : null;
        li.querySelector(".cq-bar b").style.width = Math.floor(100 * p.progress / cost) + "%";
        li.querySelector(".cq-days").textContent = share ? share + " civ \u00b7 " + days + "d" : "waiting";
      }
      return;
    }
    box.dataset.sig = sig;
    box.textContent = "";
    let left = game.constructionFactories(game.player.id);
    for (const p of list) {
      const s = game.states[p.stateId - 1], cost = window.PPConstruction.costOf(p);
      const share = Math.min(15, Math.max(0, left)); left -= share;
      const li = document.createElement("li");
      li.className = "cq-item " + p.type; li.dataset.id = p.id;
      const days = share ? Math.ceil((cost - p.progress) / (share * 5 * game.buildSpeed(game.player.id, p))) : null;
      li.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#' + (BUILD_ICONS[p.type] || "i-" + p.type) + '"/></svg>'
        + '<span class="cq-what"></span><span class="cq-days"></span><i class="cq-bar"><b style="width:' + Math.floor(100 * p.progress / cost) + '%"></b></i>';
      const fort = window.PPConstruction.isFort(p.type);
      const what = li.querySelector(".cq-what");
      what.textContent = s?.name || "?";
      if (fort || p.type === "stronghold") {
        const type = document.createElement("small");
        type.textContent = NAMES[p.type] + (fort ? " " + (p.level + 1) : "");
        what.append(type);
        if (fort) {
          const site = document.createElement("small");
          site.textContent = "Province " + p.province;
          what.append(site);
        }
        what.title = s ? s.name + " · " + NAMES[p.type] : NAMES[p.type];
      }
      li.title = NAMES[p.type] + " \u2014 " + (s ? s.name : "?") + (fort ? " \u00b7 Province " + p.province : "") + (share ? " (" + share + " civ \u00b7 " + days + "d)" : " (waiting: every civil works is on an earlier order)");
      li.querySelector(".ic").setAttribute("aria-label", NAMES[p.type]); li.querySelector(".ic").removeAttribute("aria-hidden");
      li.querySelector(".cq-days").textContent = share ? share + " civ \u00b7 " + days + "d" : "waiting";
      const x = document.createElement("button");
      x.type = "button"; x.className = "cq-x"; x.textContent = "\u00d7";
      x.setAttribute("aria-label", "Cancel " + NAMES[p.type] + " in " + (s ? s.name : "state"));
      x.title = "Cancel " + NAMES[p.type] + " in " + (s ? s.name : "state");
      x.dataset.id = p.id;
      x.addEventListener("click", () => {
        const ids = game.construction.list().map(o => o.id), i = ids.indexOf(p.id);
        const next = ids[i + 1] ?? ids[i - 1] ?? -1; // focus moves to a neighbour, or Close when the book is empty
        game.construction.remove(p.id);
        renderQueue(next); paintBuildMap(); paintMarks(); if (selectedState) renderPanel();
        if (next === -1) $("cb-close").focus();
      });
      li.appendChild(x);
      box.appendChild(li);
    }
    if (held != null && held !== -1) box.querySelector('.cq-x[data-id="' + held + '"]')?.focus();
  }

  // ---------- saving: a slot per campaign, autosave every month ----------
  let slot = -1;
  // "pp.saves" lists the slots (nation, date); each slot's game is stored on its own key ("pp.save.0".."pp.save.2"),
  // so one large late-war save never needs room for all three at once (older saves kept the game in the list)
  const readSlots = () => {
    try {
      const a = JSON.parse(localStorage.getItem("pp.saves") || "[]");
      if (!Array.isArray(a)) return [];
      return a.map((x, i) => x && !x.text ? { ...x, text: localStorage.getItem("pp.save." + i) || "" } : x);
    } catch (e) { return []; }
  };
  const meta = x => x && { nation: x.nation, tag: x.tag, date: x.date, savedAt: x.savedAt };
  // old-style saves keep the game inside the list: move them out one at a time, each step a complete, readable
  // state (copy one game to its own key, then drop it from the list - the list shrinks as room is made)
  function migrateLegacy() {
    let raw; try { raw = JSON.parse(localStorage.getItem("pp.saves") || "[]"); } catch (e) { return; }
    if (!Array.isArray(raw)) return;
    for (const [i, x] of raw.entries()) {
      if (!x || !x.text) continue;
      localStorage.setItem("pp.save." + i, x.text);
      raw[i] = meta(x);
      localStorage.setItem("pp.saves", JSON.stringify(raw));
    }
  }
  // the game first (setItem replaces it whole or not at all: a failure leaves the last save intact), then the list
  function writeSlots(slots) {
    migrateLegacy();
    localStorage.setItem("pp.save." + slot, slots[slot].text);
    localStorage.setItem("pp.saves", JSON.stringify(slots.map(meta)));
  }
  // text: a save already made (the worker's autosave); else the game's own (with the worker, the mirror's: the real
  // game as of the last full patch - the Save button asks the worker instead)
  function saveNow(quiet, text) {
    if (!game) return false;
    const slots = readSlots();
    while (slots.length < 3) slots.push(null);
    if (slot < 0) { // first save: an empty slot, else the oldest
      slot = slots.findIndex(x => !x);
      if (slot < 0) slot = slots.reduce((o, x, i) => (x.savedAt < slots[o].savedAt ? i : o), 0);
    }
    slots[slot] = { nation: game.player.fullName, tag: game.player.tag, date: game.clock.label().replace(/^\d\d:00, /, ""), savedAt: Date.now(), text: text || game.serialize() };
    // storage full: give up the oldest other campaign, one at a time, rather than fail to save this one
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        writeSlots(slots);
        if (!quiet) telegram("Campaign filed - " + slots[slot].date);
        return true;
      } catch (e) {
        const others = slots.map((x, i) => [x, i]).filter(([x, i]) => x && i !== slot).sort((a, b) => a[0].savedAt - b[0].savedAt);
        if (!others.length) { console.error(e); app.toast("Could not save: " + e.message); return false; }
        const [old, i] = others[0];
        try { localStorage.removeItem("pp.save." + i); } catch (e2) { /* ignore */ }
        slots[i] = null;
        app.toast("Storage full: the older campaign (" + old.nation + ", " + old.date + ") was cleared to make room");
      }
    }
    app.toast("Could not save: browser storage is full"); return false;
  }
  async function loadSlot(i) {
    const s = readSlots()[i];
    if (!s || !s.text) return;
    let ws;
    try { ws = await loadStates(); } catch (e) { app.toast("State data failed to load - reload and try again."); return; }
    try {
      const { game: g0 } = window.PPGame.loadGame(s.text, { map: WM, states: ws.states, world: ws, starts: window.PP_STARTS || {}, estimate: app.estimate });
      const g = await simulated(g0, { text: s.text });
      map.loadStates(ws); map.loadProvinces(ws.provinces); map.setOwnerSource(v => (game && game.army ? game.army.provCtrl(v) ?? -1 : -1)); // land pixels follow who holds them
      setup(g);
      slot = i;
      app.show("campaign");
    } catch (e) { console.error(e); app.toast("This save can't be loaded: " + e.message); }
  }
  function openPanel(index) {
    if (building()) setBuildTab(false);
    selectedState = index;
    map.setStateHighlight(index);
    renderPanel();
    if (armyOpen()) renderArmy(); // one of ours: new divisions now deploy here
    const p = $("state-panel");
    p.hidden = false;
    // the report prints out of the slot: restart the feed animation and tick like a teleprinter
    p.classList.remove("printing"); void p.offsetWidth; p.classList.add("printing");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      for (let i = 0; i < 9; i++) setTimeout(() => app.sfx.tick(), 40 + i * 78); // one tick per feed step (0.7s, 9 steps)
    requestAnimationFrame(keepStateVisible); // after the dossier has laid out
  }
  // if the dossier (or the screen edge) hides the selected state, pan it into the open map area
  function keepStateVisible() {
    if (!selectedState || $("state-panel").hidden) return;
    const c = map.stateCentre(selectedState);
    if (!c) return;
    const [x, y] = map.screenPos(c[0], c[1]);
    const p = $("state-panel").getBoundingClientRect(), top = document.querySelector(".cbar").getBoundingClientRect().bottom;
    const vw = innerWidth, vh = innerHeight;
    const covered = x >= p.left - 8 && x <= p.right + 8 && y >= p.top - 8 && y <= p.bottom + 8;
    if (!covered && x > 16 && x < vw - 16 && y > top + 16 && y < vh - 16) return;
    const below = p.left < vw / 3; // portrait: dossier across the bottom
    const fx = below ? 0.5 : Math.max(0.15, (p.left / 2) / vw);
    const fy = below ? Math.max(0.15, ((top + p.top) / 2) / vh) : Math.min(0.85, ((top + vh) / 2) / vh);
    map.panTo(c[0], c[1], fx, fy);
  }
  window.addEventListener("resize", () => { if (app.current === "campaign") requestAnimationFrame(keepStateVisible); });
  function closePanel() {
    selectedState = 0;
    $("state-panel").hidden = true;
    map?.setStateHighlight(0);
  }

  // ---------- army: counters on the map, selected divisions, orders, the War Office ----------
  const selected = new Set(); // the player's selected division ids
  const armyOpen = () => !$("c-army").hidden;
  const colourOf = id => { const n = game.nations[id]; if (!n) return "#888"; return n.keepColor ? n.color : n.ideology !== ideology1936.get(n.id) ? window.PPFlags.tint(n.color, n.ideology) : n.color; };
  const avg = (list, f) => list.length ? list.reduce((a, x) => a + f(x), 0) / list.length : 0;
  const stName = i => (game.states[i - 1] || {}).name || "?";
  let unitsSig = "";
  window.addEventListener("pp-settings", () => { unitsSig = ""; if (game) { paintUnits(); if (selectedState) renderPanel(); } }); // Options changed counters or flags
  // a stack's emblem: the most common kind among its divisions (from the template's name)
  const ROLE_BY_NAME = [[/mobile|motori/, "motorized"], [/armou?r|tank/, "armor"], [/cavalry/, "cavalry"], [/mountain/, "mountain"], [/garrison|air_defense/, "garrison"]];
  function roleOf(ds) {
    const count = new Map();
    for (const d of ds) { const r = (ROLE_BY_NAME.find(([re]) => re.test(d.tpl)) || [0, "infantry"])[1]; count.set(r, (count.get(r) || 0) + 1); }
    return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] || "infantry";
  }
  function paintUnits() {
    if (!game || !game.army) return;
    if (diploOpen() || peaceOpen()) { unitsSig = ""; map.setUnits([]); if (peaceOpen()) map.setFront([]); return; } // the diplomacy view and the peace table show countries, not armies
    const A = game.army, me = game.player.id;
    for (const id of [...selected]) if (!A.byId(id)) selected.delete(id); // lost in battle
    // zoomed out: one counter per nation per STATE (the divisions added up); zoomed in: per province
    const zoomNow = map.getZoom ? map.getZoom() : 2;
    const detail = zoomNow >= 4 || !(A.graph && A.graph.provinces);
    // zoomed right out (the whole world): only the armies that matter to us - ours, our allies', our enemies' -
    // the rest of the world's garrisons appear as you zoom in
    const involved = o => o === me || game.allies(me).has(o) || A.enemies(me, o);
    const counterSet = (window.PPSettings && window.PPSettings.counters) || "all";
    const byState = new Map(); // place -> owner -> divisions
    for (const d of A.divisions) {
      if (d.train) continue; // in the depots: shown on the Army screen, not the map
      if (counterSet === "off" && d.owner !== me) continue; // Options > Unit counters: your own always show
      if ((zoomNow < 2 || counterSet === "involved" || mapMode === "army") && !involved(d.owner)) continue; // the army mode: only the sides that matter
      const k = detail ? "p" + d.prov : "s" + A.stateOf(d.prov);
      if (!byState.has(k)) byState.set(k, new Map());
      const m = byState.get(k); if (!m.has(d.owner)) m.set(d.owner, []); m.get(d.owner).push(d);
    }
    const units = [];
    const mySide = x => x === me || game.allies(me).has(x);
    // routes first (drawn under the counters)
    for (const d of A.divisions) if (d.owner === me && d.path.length) {
      const pts = [d.prov, ...d.path].map(pCentre).filter(Boolean);
      if (pts.length > 1) units.push({ lon: pts[0][0], lat: pts[0][1], groups: [], path: pts, sel: selected.has(d.id) });
    }
    for (const [place, owners] of byState) {
      const id = Number(place.slice(1)), c = place[0] === "p" ? pCentre(id) : map.stateCentre(id); if (!c) continue;
      const groups = [...owners].sort((a, b) => (b[0] === me) - (a[0] === me) || mySide(b[0]) - mySide(a[0])).slice(0, 3).map(([o, ds]) => ({
        key: place + ":" + o, colour: colourOf(o), owner: o, ideology: game.nations[o]?.ideology, role: roleOf(ds), n: ds.length, mine: o === me, sel: ds.some(d => selected.has(d.id)), training: ds.every(d => d.train),
        org: Math.round(avg(ds, d => d.org / ((A.maxOrgOf ? A.maxOrgOf(d) : A.stats(d).maxOrg) || 1)) * 20) / 20, str: Math.round(avg(ds, d => d.men / A.TEMPLATES[d.tpl].men * A.fillOf(d)) * 20) / 20 }));
      units.push({ lon: c[0], lat: c[1], groups });
    }
    // battles: one marker each (zoomed out, one per state), an arrow from the attackers; the bar shows how OUR side
    // is doing (green winning, red losing); other people's battles faded
    const seenB = new Set();
    for (const [st, b] of A.battles) {
      const a = A.byId(b.attackers[0]); if (!a) continue;
      const key = detail ? st : A.stateOf(st); if (seenB.has(key)) continue; seenB.add(key);
      const c = detail ? pCentre(st) : map.stateCentre(A.stateOf(st)), from = pCentre(a.prov); if (!c) continue;
      const defOwner = A.provCtrl(st), attMine = mySide(a.owner), defMine = mySide(defOwner), ours = attMine || defMine;
      const share = b.share ?? 0.5, ourShare = attMine ? share : defMine ? 1 - share : share;
      units.push({ lon: c[0], lat: c[1], groups: [], battle: Math.round(ourShare * 20) / 20, ours, attColour: colourOf(a.owner),
        fromLon: from && from[0], fromLat: from && from[1] });
    }
    // the front: where our side's land meets our enemies'
    const front = [], G = A.graph;
    if (G && G.provinces && game.atWar(me)) {
      for (let p = 1; p <= A.provinces; p++) {
        const c = A.provCtrl(p); if (!mySide(c)) continue;
        for (const q of G.adj[p]) { const e = A.provCtrl(q); if (e >= 0 && A.enemies(me, e)) front.push([p, q]); }
      }
    }
    map.setFront(front);
    if (map.setPlans) map.setPlans(armyPlans());
    // fleets: one counter per nation in each sea, at the sea's middle; your moving fleets show their course
    const N = game.navy;
    if (N) {
      const at = r => { const c = N.regions[r - 1] && N.regions[r - 1].centre; return c ? map.lonLatOf(c[0], c[1]) : null; };
      const bySea = new Map();
      for (const f of N.fleets) {
        if (!navyOpen() && mapMode !== "navy" && !mySide(f.owner) && !A.enemies(me, f.owner)) continue; // neutral navies only on the Navy screen and map mode
        const k = f.region; if (!bySea.has(k)) bySea.set(k, new Map()); const m = bySea.get(k); if (!m.has(f.owner)) m.set(f.owner, []); m.get(f.owner).push(f);
      }
      for (const f of N.fleets) if (f.owner === me && f.path.length) { const pts = [f.region, ...f.path].map(at).filter(Boolean); if (pts.length > 1) units.push({ lon: pts[0][0], lat: pts[0][1], groups: [], path: pts, sel: selFleets.has(f.id) }); }
      for (const [r, owners] of bySea) {
        const c = at(r); if (!c) continue;
        const groups = [...owners].sort((a, b) => (b[0] === me) - (a[0] === me)).slice(0, 4).map(([o, fs]) => ({
          key: "f:" + r + ":" + o, colour: colourOf(o), owner: o, ideology: game.nations[o]?.ideology, naval: true, mine: o === me, sel: fs.some(f => selFleets.has(f.id)),
          n: Math.round(fs.reduce((a, f) => a + N.shipStats(f).ships, 0)), org: avg(fs, f => f.org / 100), str: fs.some(f => f.mission === "port") ? 0.3 : 1 }));
        units.push({ lon: c[0], lat: c[1] - 1.2, groups });
      }
    }
    const AIR = game.air;
    if (AIR && (airOpen() || mapMode === "air")) { // aircraft clutter the map: shown in the air map mode (and its screen)
      const byZone = new Map();
      for (const w of AIR.wings) { if (w.mission === "rest" && w.owner !== me) continue; const k = w.zone; if (!byZone.has(k)) byZone.set(k, new Map()); const m = byZone.get(k); if (!m.has(w.owner)) m.set(w.owner, []); m.get(w.owner).push(w); }
      for (const [z, owners] of byZone) {
        const c = AIR.centreOf(z); if (!c) continue;
        const ll = map.lonLatOf(c[0], c[1]);
        const groups = [...owners].sort((a, b) => (b[0] === me) - (a[0] === me)).slice(0, 4).map(([o, ws]) => ({
          key: "w:" + z + ":" + o, colour: colourOf(o), owner: o, ideology: game.nations[o]?.ideology, air: true, mine: o === me, sel: ws.some(w => selWings.has(w.id)),
          n: Math.round(ws.reduce((a, w) => a + AIR.planes(w), 0)), org: avg(ws, w => w.org / 100), str: Math.max(0, Math.min(1, AIR.superiority(z, o))) }));
        units.push({ lon: ll[0], lat: ll[1] + 1.4, groups });
      }
    }
    const sig = JSON.stringify(units);
    if (sig === unitsSig) return;
    unitsSig = sig; map.setUnits(units);
  }
  // land changing hands in a war: repaint the state in its occupier's colours (batched once a day)
  const occupied = new Map(), occupiedProv = new Map();
  function flushOccupation() {
    if (occupiedProv.size || occupied.size) armyDirty = true;
    if (occupiedProv.size) { map.setProvinceOwners([...occupiedProv].map(([p, [to, prev]]) => [p, to, prev])); occupiedProv.clear(); paintBuildMap(); }
    if (!occupied.size) return;
    map.setStateOwners([...occupied].map(([i, [to, prev]]) => [i, to, prev, ws0Owner.get(i), false]));
    occupied.clear(); paintBuildMap();
  }
  // provinces on screen: their centre (lon, lat), and a name (their state's; a victory-point city later)
  function pCentre(p) {
    const A = game.army, G = A && A.graph;
    if (G && G.provinces && G.centre[p]) return map.lonLatOf(G.centre[p][0] + 0.5, G.centre[p][1] + 0.5);
    return map.stateCentre(A ? A.stateOf(p) : p);
  }
  // a province's own name (the biggest city in it, on our own map), else its state's
  const pName = p => { const G = game.army && game.army.graph, n = G && G.names && G.names[p]; return n ? n + ", " + stName(game.army.stateOf(p)) : stName(game.army ? game.army.stateOf(p) : p); };
  // what a click on the map points at, for orders: the province (or the state's main province)
  function targetAt(x, y) {
    const A = game.army; if (!A) return 0;
    const p = map.hasProvinces() && A.graph && A.graph.provinces ? map.provinceAt(x, y) : 0;
    if (p) return p;
    const s = map.stateAt(x, y);
    return s ? A.mainOf(s) : 0;
  }
  function divisionStatus(d) {
    const A = game.army;
    if (d.train) { const t = A.trainingOf(d); return t && t.waiting ? "Training - waiting for equipment (" + Math.round(t.cap * 100) + "% equipped)" : "Training - " + d.train + " days left"; }
    if (d.auto && !game.atWar(d.owner)) return "Under the high command - waiting for war";
    if (d.retreat) return "Falling back";
    const b = A.battleOf(d);
    if (b) return (b === d.prov ? "Defending " : "Attacking ") + pName(b);
    if (d.path.length) {
      let days = 0, from = d.prov;
      d.path.forEach((j, k) => { days += A.travelDays(d, from, j) * (k ? 1 : 1 - (d.prog || 0)); from = j; });
      return "Moving to " + pName(d.path[d.path.length - 1]) + " (~" + Math.max(1, Math.round(days)) + " days)";
    }
    return "Holding " + pName(d.prov) + (A.supplyOf(d) < 0.7 ? " - short of supply" : "");
  }
  const famLow = f => { const t = FAM_SHORT[f] || f; return /^A[AT] /.test(t) ? t : t.toLowerCase(); }; // "rifles", but "AA guns"
  const FAM_SHORT = { infantry_equipment: "Rifles", artillery: "Guns", anti_tank: "AT guns", anti_air: "AA guns", truck: "Lorries", apc: "Half-tracks", light_tank: "Light tanks", medium_tank: "Medium tanks", heavy_tank: "Heavy tanks" };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // one division as a card: bars, and (in detail) the equipment it holds model by model - old and new side by side
  function divisionCard(d, detail) {
    const A = game.army, T = A.TEMPLATES[d.tpl], s = A.stats(d);
    const li = document.createElement("li");
    li.className = "ar-div"; li.dataset.id = d.id;
    const org = Math.round(d.org / (s.maxOrg || 1) * 100), men = Math.round(d.men / T.men * 100), fill = Math.round(A.fillOf(d) * 100);
    let eq = "";
    if (detail) {
      const e = A.equipmentOf(d);
      eq = '<ul class="ar-eq">' + Object.entries(e).map(([f, v]) => {
        const last = v.models.length > 1 ? v.models[v.models.length - 1][0] : null;
        const parts = v.models.map(([id, n]) => '<span class="ar-m' + (id === last ? " old" : "") + '">' + esc((game.equipById.get(id) || {}).name || id) + " <b>" + Math.round(n) + "</b></span>").join("");
        return '<li><svg class="ic" aria-hidden="true"><use href="#' + (FAM_ICON[f] || "f-gears") + '"/></svg><b class="ar-f">' + (FAM_SHORT[f] || f) + " " + Math.round(v.have) + "/" + v.need + "</b>" + (parts || '<span class="ar-m none">none</span>') + "</li>";
      }).join("") + "</ul>";
    }
    li.innerHTML = '<div class="ar-top"><b class="ar-name"></b><span class="ar-tpl"></span></div><p class="ar-st"></p>'
      + '<div class="ar-bars"><span title="Organisation ' + org + '%"><i class="ar-bar org"><b style="width:' + org + '%"></b></i>Org</span>'
      + '<span title="Men ' + men + '%"><i class="ar-bar men"><b style="width:' + men + '%"></b></i>Men</span>'
      + '<span title="Equipment ' + fill + '%"><i class="ar-bar eqp"><b style="width:' + fill + '%"></b></i>Kit</span></div>'
      + (detail ? '<p class="ar-stats">Soft ' + s.soft.toFixed(0) + " · Hard " + s.hard.toFixed(1) + " · Defence " + s.defense.toFixed(0) + " · Breakthrough " + s.breakthrough.toFixed(0) + (s.armour ? " · Armour " + s.armour.toFixed(0) : "") + " · " + s.speed.toFixed(0) + " km/h</p>" : "") + eq;
    li.querySelector(".ar-name").textContent = d.name;
    li.querySelector(".ar-tpl").textContent = T.name;
    li.querySelector(".ar-st").textContent = divisionStatus(d);
    return li;
  }
  function renderUnitsPanel() {
    const box = $("c-units");
    if (!game || !selected.size) { box.hidden = true; return; }
    const list = [...selected].map(id => game.army.byId(id)).filter(Boolean);
    if (!list.length) { selected.clear(); box.hidden = true; return; }
    box.hidden = false;
    const arms = new Set(list.map(d => d.army || 0)), one = arms.size === 1 && list[0].army ? game.army.armyById(list[0].army) : null;
    $("un-h").textContent = list.length === 1 ? list[0].name : one && game.army.divsOfArmy(one).length === list.length ? one.name + (one.gen ? " · " + one.gen.name.split(" ").pop() : "") : list.length + " divisions";
    const fa = $("un-army"), ready = list.filter(d => !d.train);
    fa.disabled = !ready.length || ready.length > game.army.ARMY_MAX;
    fa.title = ready.length > game.army.ARMY_MAX ? "An army holds " + game.army.ARMY_MAX + " divisions at most" : "Form a new army from these " + ready.length + " divisions";
    const auto = list.every(d => d.auto);
    $("un-auto").setAttribute("aria-pressed", String(auto)); $("un-auto").classList.toggle("on", auto);
    const ul = $("un-list"); ul.textContent = "";
    for (const d of list.slice(0, 12)) ul.appendChild(divisionCard(d, list.length <= 3));
    if (list.length > 12) { const li = document.createElement("li"); li.className = "pd-empty"; li.textContent = "+ " + (list.length - 12) + " more"; ul.appendChild(li); }
  }
  function selectAt(st, add) {
    // a counter stands for a province ("p12") or, zoomed out, a whole state ("s5")
    const A = game.army, id = Number(String(st).slice(1)), byState = String(st)[0] === "s";
    const mine = A.divisions.filter(d => d.owner === game.player.id && (byState ? A.stateOf(d.prov) === id : d.prov === id));
    if (!add) selected.clear();
    const allIn = mine.every(d => selected.has(d.id));
    for (const d of mine) { if (add && allIn) selected.delete(d.id); else selected.add(d.id); }
    closePanel(); app.sfx.click?.();
    renderUnitsPanel(); paintUnits();
  }
  function clearSelection() { selected.clear(); renderUnitsPanel(); paintUnits(); }
  function orderTo(index) {
    const list = [...selected].map(id => game.army.byId(id)).filter(Boolean);
    let ok = 0, days = 0, why = "";
    let inArmy = 0;
    const set = [];
    for (const d of list) { const r = game.army.order(d, index); if (r.ok) { ok++; days = Math.max(days, r.days); set.push([d.id, d.army ? { auto: false, manual: true } : { auto: false }]); if (d.army) inArmy++; } else why = r.why; }
    if (set.length) setDivs(set);
    if (ok) { app.sfx.stamp?.(); telegram((ok === 1 ? "1 division" : ok + " divisions") + " ordered to " + pName(index) + (days ? " - about " + days + " days" : "") + (inArmy ? " - then back to their army's order" : "")); }
    else if (why) telegram(why);
    renderUnitsPanel(); paintUnits();
  }
  $("un-close").addEventListener("click", clearSelection);
  $("un-army").addEventListener("click", () => {
    const ids = [...selected].filter(id => { const d = game.army.byId(id); return d && !d.train; });
    const r = game.army.formArmy(game.player.id, ids); if (!r.ok) { telegram(r.why); return; }
    const free = freeGenerals()[0]; if (free) game.army.setArmyGeneral(r.army.id, free);
    app.sfx.stamp?.(); telegram(r.army.name + " formed - " + ids.length + " divisions" + (r.army.gen ? " under " + r.army.gen.name : "") + ". Give it an order on the Army screen");
    renderUnitsPanel(); paintUnits(); if (armyOpen()) { delete $("ar-list").dataset.sig; renderArmy(); } else setArmyTab(true);
  });
  $("un-auto").addEventListener("click", () => {
    const list = [...selected].map(id => game.army.byId(id)).filter(Boolean), on = !list.every(d => d.auto);
    setDivs(list.map(d => [d.id, { auto: on }]));
    telegram(on ? list.length + " divisions to the high command - at war they hold and attack the fronts" : "You command them again");
    renderUnitsPanel();
  });
  $("un-stop").addEventListener("click", () => { setDivs([...selected].map(id => game.army.byId(id)).filter(d => d && !d.retreat).map(d => [d.id, { path: [], prog: 0 }])); renderUnitsPanel(); paintUnits(); });

  // the War Office: train divisions, see the whole army
  // where new divisions deploy: the state picked (any of ours you open on the map while the Army screen is open), else the capital
  let deployTo = 0;
  function trainWhere() {
    const ok = i => { const s = i && game.states[i - 1]; return s && s.owner === game.player.id && game.army.ctrlOf(s.index) === game.player.id; };
    if (armyOpen() && ok(selectedState)) deployTo = selectedState;
    return ok(deployTo) ? deployTo : game.army.capitalNow(game.player.id);
  }
  const trainCount = new Map(); // template -> how many to train at once
  const ROLE_ICON = { infantry: "f-soldier", motorized: "f-rail", armor: "f-tank", cavalry: "f-flag", mountain: "f-fort", garrison: "f-shield" };
  const roleOfTpl = k => (ROLE_BY_NAME.find(([re]) => re.test(k)) || [0, "infantry"])[1];
  let armyPane = "obo";
  function setArmyPane(p) {
    armyPane = p;
    $("ar-t-obo").setAttribute("aria-selected", String(p === "obo")); $("ar-t-rec").setAttribute("aria-selected", String(p === "rec"));
    $("ar-p-obo").hidden = p !== "obo"; $("ar-p-rec").hidden = p !== "rec";
    delete $("ar-tpls").dataset.sig; delete $("ar-list").dataset.sig; renderArmy();
  }
  $("ar-t-obo").addEventListener("click", () => setArmyPane("obo"));
  $("ar-t-rec").addEventListener("click", () => setArmyPane("rec"));
  function renderArmy() {
    if (!game || !armyOpen()) return;
    const A = game.army, me = game.player.id, all = A.divisions.filter(d => d.owner === me);
    const mine = all.filter(d => !d.train), training = all.filter(d => d.train);
    const health = d => { const T = A.TEMPLATES[d.tpl]; return { str: Math.min(1, d.men / T.men), org: d.org / (A.stats(d).maxOrg || 1), kit: A.fillOf(d) }; };
    const weak = d => { const h = health(d); return h.str < 0.6 || h.org < 0.35 || h.kit < 0.6; };
    const fighting = mine.filter(d => A.battleOf(d)).length, needs = mine.filter(weak).length;
    const avg = k => mine.length ? Math.round(100 * mine.reduce((x, d) => x + health(d)[k], 0) / mine.length) : 0;
    const tile = (label, value, sub, cls, tip) => '<div class="ar2-tile ' + (cls || "") + '" data-tip="' + esc(tip) + '"><span>' + label + "</span><b>" + value + "</b><small>" + sub + "</small></div>";
    $("ar-tiles").innerHTML = tile("Divisions", mine.length, training.length ? "+" + training.length + " in the depots" : "none in training", "", "Divisions - Ready on the map, and how many are still training")
      + tile("Men", big(A.menIn(me)), big(A.manpowerFree(me)) + " free manpower", "", "Men - Soldiers in your divisions, and the manpower left to recruit")
      + tile("Readiness", avg("str") + "%", "org " + avg("org") + "% · kit " + avg("kit") + "%", avg("str") < 70 || avg("kit") < 70 ? "warn" : "ok", "Readiness - Average strength, organisation and equipment of your divisions")
      + tile("In battle", fighting, fighting ? "divisions fighting now" : "no fighting", fighting ? "fight" : "", "In battle - Divisions attacking or defending right now")
      + tile("Need attention", needs, needs ? "weak, tired or short of kit" : "all in good order", needs ? "bad" : "ok", "Need attention - Under 60% strength or equipment, or under 35% organisation");
    $("ar-sum").textContent = "";
    $("ar-qn").textContent = training.length ? "(" + training.length + ")" : "";
    const where = trainWhere();
    const st = game.player.stockpile, stockOf = f => (A.modelsOf.get(f) || []).reduce((a, e) => a + (st[e.id] || 0), 0);
    if (armyPane === "rec") {
      $("ar-where").innerHTML = where ? "New divisions deploy to <b></b> <small>(open one of your states on the map to change)</small>" : "You have no state to deploy in";
      if (where) $("ar-where").querySelector("b").textContent = stName(where);
      // recruit: a card per division design - what it is made of, what it needs, how many to train
      const templates = Object.entries(A.TEMPLATES).filter(([, t]) => !t.aiDesign && (t.custom === undefined || t.custom === me))
        .sort((x, y) => (y[1].custom !== undefined) - (x[1].custom !== undefined));
      const tb = $("ar-tpls"), sig = templates.map(([k, t]) => k + (trainCount.get(k) || 1) + Object.entries(t.need).map(([f, n]) => Math.floor(stockOf(f) / Math.max(1, n / 4))).join(".")).join() + "|" + Math.floor(A.manpowerFree(me) / 5000);
      if (tb.dataset.sig !== sig) {
        tb.dataset.sig = sig; tb.textContent = "";
        for (const [k, T] of templates) {
          const li = document.createElement("li"), n = trainCount.get(k) || 1;
          const short = Object.entries(T.need).filter(([f, x]) => stockOf(f) < x * n);
          li.className = "ar2-tpl" + (short.length ? " short" : "");
          li.innerHTML = '<span class="ar2-badge r-' + roleOfTpl(k) + '"><svg aria-hidden="true"><use href="#' + ROLE_ICON[roleOfTpl(k)] + '"/></svg></span><div class="ar2-tn"><b></b><small></small></div>'
            + '<span class="ar2-kit"></span>'
            + '<span class="ar-n"><button type="button" class="ar-m" aria-label="Fewer">&minus;</button><b>' + n + '</b><button type="button" class="ar-p" aria-label="More">+</button></span><button type="button" class="ds-btn ds-ok ar-go">Train</button>';
          li.querySelector(".ar2-tn b").textContent = T.name; li.querySelector(".ar2-tn small").textContent = (T.custom !== undefined ? "your design · " : "") + Math.round(T.men * n / 100) / 10 + "K men · width " + T.width;
          if (T.custom !== undefined) {
            li.classList.add("mine");
            const x = document.createElement("button"); x.type = "button"; x.className = "cq-x"; x.textContent = "×"; x.dataset.tip = "Delete this design";
            x.addEventListener("click", () => { const r = game.army.dropTemplate(k); if (!r.ok) { telegram(r.why); return; } delete tb.dataset.sig; renderArmy(); });
            li.appendChild(x);
          }
          const kit = li.querySelector(".ar2-kit");
          kit.className = "ar2-kit " + (short.length ? "no" : "ok");
          kit.textContent = short.length ? "✗ short of " + short.map(([f]) => famLow(f)).join(", ") : "✓ equipment ready";
          li.dataset.tip = T.name + " - " + Object.entries(T.battalions).map(([bk, c]) => c + "× " + A.BATTALIONS[bk].name).join(", ") + "\n"
            + Object.entries(T.need).map(([f, x]) => { const have = Math.floor(stockOf(f)); return (have >= x * n ? "+" : "-") + (x * n).toLocaleString("en-GB") + "  " + (FAM_SHORT[f] || f) + " (" + have.toLocaleString("en-GB") + " in stock)"; }).join("\n")
            + (short.length ? "\nThey train anyway and fill up as equipment arrives" : "");
          li.querySelector(".ar-m").addEventListener("click", () => { trainCount.set(k, Math.max(1, n - 1)); renderArmy(); });
          li.querySelector(".ar-p").addEventListener("click", () => { trainCount.set(k, Math.min(10, n + 1)); renderArmy(); });
          li.querySelector(".ar-go").addEventListener("click", () => {
            let ok = 0, why = "";
            for (let i = 0; i < n; i++) { const r = game.army.recruit(me, k, trainWhere()); if (r.ok) ok++; else { why = r.why; break; } }
            if (!ok) { telegram(why); return; }
            app.sfx.stamp?.(); telegram((ok === 1 ? "1 division" : ok + " divisions") + " (" + T.name + ") into training"); delete $("ar-queue").dataset.sig; renderArmy();
          });
          tb.appendChild(li);
        }
      }
      // the depots: who is training, when they are ready, what they still lack
      const q = $("ar-queue"), qsig = training.map(d => d.id + ":" + d.train + ":" + Math.round(A.fillOf(d) * 100) + ":" + (A.trainingOf(d).waiting ? 1 : 0) + ":" + Math.round(d.men / 500)).join();
      if (q.dataset.sig !== qsig) {
        q.dataset.sig = qsig; q.textContent = "";
        for (const d of training.sort((a, b) => a.train - b.train)) {
          const T = A.TEMPLATES[d.tpl], li = document.createElement("li"); li.className = "ar-trn ar2-trn";
          const t = A.trainingOf(d), done = t.done, fill = t.cap, men = Math.min(1, d.men / T.men), pc = x => Math.round(x * 100) + "%";
          const short = Object.entries(t.short).sort((a, b) => b[1] - a[1]), shortTxt = ([f, n]) => n0(Math.ceil(n)) + " " + (FAM_NAME[f] || f).toLowerCase();
          const trnTip = "Training - " + pc(done) + " done" + (fill < 0.999 ? "; it can train only as far as it is equipped (" + pc(fill) + ")" : "");
          const eqTip = "Equipment - " + pc(fill) + " gathered" + (short.length ? ". Still short: " + short.map(shortTxt).join(", ") + ". It fills from the stockpile as the works deliver" : "");
          li.innerHTML = '<span class="ar2-badge sm r-' + roleOfTpl(d.tpl) + '"><svg aria-hidden="true"><use href="#' + ROLE_ICON[roleOfTpl(d.tpl)] + '"/></svg></span><div class="ar-rname"><b></b><small></small><em class="ar-wait" hidden></em></div><div class="ar-bars"><i class="rt-bar trn"><u style="width:' + pc(fill) + '"></u><b style="width:' + pc(done) + '"></b></i><i class="rt-bar eq"><b style="width:' + pc(fill) + '"></b></i></div><span class="ar-days"></span><button type="button" class="cq-x" aria-label="Cancel" data-tip="Cancel - The men and equipment go back">&times;</button>';
          li.querySelector(".rt-bar.trn").dataset.tip = trnTip; li.querySelector(".rt-bar.eq").dataset.tip = eqTip;
          li.querySelector("b").textContent = d.name; li.querySelector("small").textContent = "to " + stName(d.deployTo || A.stateOf(d.prov)) + (t.waiting ? "" : " · ready " + dateIn(d.train)) + " · equipped " + pc(fill) + " · men " + pc(men);
          if (t.waiting) {
            const w = li.querySelector(".ar-wait"); w.hidden = false; li.classList.add("waiting");
            w.textContent = "Waiting for equipment: " + (short.length ? shortTxt(short[0]) + " short" + (short.length > 1 ? " (+" + (short.length - 1) + " more)" : "") : "filling up");
            w.dataset.tip = "Waiting for equipment - Trained as far as its equipment allows (" + pc(fill) + "). Short: " + (short.map(shortTxt).join(", ") || "nothing") + ". Training goes on as the stockpile fills it; build more in Production";
          }
          li.querySelector(".ar-days").textContent = t.waiting ? "wait" : d.train + "d";
          li.querySelector(".cq-x").addEventListener("click", () => { if (game.army.disband(d)) { app.sfx.click?.(); delete q.dataset.sig; renderArmy(); } });
          q.appendChild(li);
        }
        if (!training.length) q.innerHTML = '<li class="pd-empty">Nobody in training. Pick a division above and press Train.</li>';
      }
      return;
    }
    // the order of battle: the armies under their generals, each with its one order; then the divisions in no army
    const ul = $("ar-list"), armies = A.armiesOf(me);
    const lsig = armyPick + "|" + [...armyShown].join(".") + "|" + selected.size + "|" + generalsOf().length + "|" + armies.map(a => a.id + a.name + a.order + a.target + a.aggr + (a.gen ? a.gen.id : "") + JSON.stringify(A.armyStatus(a))).join() + "|"
      + mine.map(d => d.id + ":" + (d.army || 0) + ":" + d.prov + ":" + d.path.length + ":" + Math.round(d.org) + ":" + Math.round(d.men / 100) + ":" + Math.round(A.fillOf(d) * 50) + ":" + A.battleOf(d) + ":" + (selected.has(d.id) ? 1 : 0)).join();
    if (ul.dataset.sig === lsig) return;
    ul.dataset.sig = lsig; ul.textContent = "";
    const redo = () => { delete ul.dataset.sig; renderArmy(); paintUnits(); };
    const divRow = d => {
      const T = A.TEMPLATES[d.tpl], hp = health(d), li = document.createElement("li");
      li.className = "ar2-row" + (weak(d) ? " weak" : "") + (selected.has(d.id) ? " sel" : "") + (d.auto ? " auto" : "") + (d.army ? " inarmy" : "");
      const bar = (k, v) => '<i class="ar2-bar ' + k + (v < 0.6 ? " low" : "") + '"><b style="width:' + Math.round(v * 100) + '%"></b><em>' + Math.round(v * 100) + "</em></i>";
      li.innerHTML = '<span class="ar2-dn r-' + roleOfTpl(d.tpl) + '"><svg aria-hidden="true"><use href="#' + ROLE_ICON[roleOfTpl(d.tpl)] + '"/></svg><b></b><small></small></span><span class="ar2-loc"></span>'
        + bar("str", hp.str) + bar("org", hp.org) + bar("kit", hp.kit) + '<span class="ar2-st"></span>';
      li.querySelector(".ar2-dn b").textContent = d.name; li.querySelector(".ar2-dn small").textContent = d.manual ? "by hand" : d.auto ? "high command" : "";
      li.querySelector(".ar2-loc").textContent = stName(A.stateOf(d.prov));
      { const ds = divisionStatus(d); li.querySelector(".ar2-st").textContent = ds.startsWith("Holding ") ? (ds.endsWith("short of supply") ? "Short of supply" : "Holding") : ds.replace(/ \(~\d+ days\)$/, ""); }
      li.dataset.tip = d.name + " - " + T.name + "\n" + Math.round(hp.str * 100) + "%  Strength (men)\n" + Math.round(hp.org * 100) + "%  Organisation\n" + Math.round(hp.kit * 100) + "%  Equipment\n" + divisionStatus(d);
      li.tabIndex = 0;
      const pick = ev => { if (!ev.shiftKey) selected.clear(); if (ev.shiftKey && selected.has(d.id)) selected.delete(d.id); else selected.add(d.id); renderUnitsPanel(); const c = pCentre(d.prov); if (c && !ev.shiftKey) map.panTo(c[0], c[1]); redo(); };
      li.addEventListener("click", pick); li.addEventListener("keydown", e => { if (e.key === "Enter") pick(e); });
      return li;
    };
    const selIds = () => [...selected].filter(id => { const d = A.byId(id); return d && d.owner === me && !d.train; });
    for (const a of armies) {
      const ds = A.divsOfArmy(a).filter(d => !d.train), s = A.armyStatus(a), g = a.gen, gen = g && generalById(g.id);
      const li = document.createElement("li");
      li.className = "ar3-army o-" + a.order + (armyPick === a.id ? " picking" : "") + (s.battles ? " fighting" : "");
      li.innerHTML = '<span class="ar2-gface">' + (gen && gen.img ? '<img alt="" src="' + esc(gen.img) + '">' : '<svg aria-hidden="true"><use href="#f-star"/></svg>') + '</span>'
        + '<div class="ar3-main"><div class="ar3-top"><b class="ar3-name"></b><span class="ar3-gen"></span><span class="ar2-gskill"></span><span class="ar3-count"></span></div>'
        + '<p class="ar3-status"><span class="ar3-ord"></span><span class="ar3-where"></span><b class="ar3-trend"></b></p>'
        + '<div class="ar3-bars"><i class="ar2-bar str"><b style="width:' + Math.round(s.str * 100) + '%"></b><em>' + Math.round(s.str * 100) + '</em></i><i class="ar2-bar org"><b style="width:' + Math.round(s.org * 100) + '%"></b><em>' + Math.round(s.org * 100) + '</em></i></div></div>'
        + '<div class="ar3-tools"><button type="button" class="ds-btn ar3-g"></button><button type="button" class="ds-btn ar3-sel">Select</button><button type="button" class="ds-btn ar3-add"></button><button type="button" class="ds-btn ar3-show"></button><button type="button" class="cq-x ar3-x" aria-label="Disband the army">&times;</button></div>'
        + '<div class="ar3-orders" role="group" aria-label="Order"></div><div class="ar3-aggr" role="group" aria-label="Aggression"></div>';
      li.querySelector(".ar3-name").textContent = a.name;
      li.querySelector(".ar3-gen").textContent = g ? (gen && gen.fm ? "Field Marshal " : "General ") + g.name : "No general";
      li.querySelector(".ar2-gskill").innerHTML = g ? '<span class="atk">+' + Math.round(g.atk * A.GEN_SKILL * 100) + '% attack</span><span class="def">+' + Math.round(g.def * A.GEN_SKILL * 100) + '% defence</span>' : '<span class="none">no bonus</span>';
      li.querySelector(".ar2-gskill").dataset.tip = g ? g.name + " - His skills, for every division of " + a.name + "\n+" + Math.round(g.atk * A.GEN_SKILL * 100) + "%  Attack (skill " + g.atk + ")\n+" + Math.round(g.def * A.GEN_SKILL * 100) + "%  Defence (skill " + g.def + ")" : "No general - Appoint one: the army fights with his attack and defence skills";
      const cnt = li.querySelector(".ar3-count"); cnt.textContent = ds.length + "/" + A.ARMY_MAX; cnt.dataset.tip = "Divisions - " + ds.length + " of at most " + A.ARMY_MAX + " in this army";
      li.querySelector(".ar3-ord").textContent = ORDER_LABEL[a.order];
      li.querySelector(".ar3-where").textContent = s.where ? (a.order === "attack" ? "toward " : "near ") + placeName(s.where) : "";
      const tr = li.querySelector(".ar3-trend"); tr.textContent = s.trend; tr.className = "ar3-trend t-" + s.trend.replace(/ /g, "-"); tr.hidden = a.order === "hold" && s.trend === "holding";
      tr.dataset.tip = "Status - " + s.trend + (s.battles ? "\n" + s.battles + " divisions in battle, " + Math.round(s.share * 100) + "% of the fighting going our way" : "") + "\n" + Math.round(s.str * 100) + "%  Strength\n" + Math.round(s.org * 100) + "%  Organisation";
      // the four orders, one at a time
      const ob = li.querySelector(".ar3-orders");
      for (const o of ["hold", "defend", "attack", "reserve"]) {
        const b = document.createElement("button"); b.type = "button"; b.className = "ar3-o o-" + o + (a.order === o ? " on" : "") + (o === "attack" && armyPick === a.id ? " pick" : "");
        b.setAttribute("aria-pressed", String(a.order === o));
        b.innerHTML = '<svg aria-hidden="true"><use href="#' + ORDER_ICON[o] + '"/></svg>' + (o === "attack" && armyPick === a.id ? "Click the map…" : ORDER_BUTTON[o]);
        b.dataset.tip = orderTip(o, a);
        b.addEventListener("click", () => {
          if (o === "attack") { armyPick = armyPick === a.id ? 0 : a.id; if (armyPick) app.toast("Click the target on the map for " + a.name + " - Esc cancels"); /* (a toast: a dispatch would block the map) */ canvas.classList.toggle("picking", !!armyPick); redo(); return; }
          const r = A.setArmyOrder(a.id, o); if (!r.ok) { telegram(r.why); return; }
          app.sfx.stamp?.(); armyPick = 0; canvas.classList.remove("picking"); redo();
        });
        ob.appendChild(b);
      }
      const ag = li.querySelector(".ar3-aggr");
      AGGR.forEach(([label, tip], k) => {
        const b = document.createElement("button"); b.type = "button"; b.className = "ar3-a a" + k + (a.aggr === k ? " on" : ""); b.textContent = label; b.dataset.tip = tip;
        b.setAttribute("aria-pressed", String(a.aggr === k));
        b.addEventListener("click", () => { A.setArmyAggression(a.id, k); redo(); });
        ag.appendChild(b);
      });
      const gb = li.querySelector(".ar3-g"); gb.textContent = g ? "Change general" : "Appoint general"; gb.dataset.tip = "General - Pick who leads " + a.name + ": his attack and defence go to every division in it";
      gb.addEventListener("click", () => openGenPick(a.id));
      li.querySelector(".ar3-sel").dataset.tip = "Select " + a.name + " on the map - then you can move any division by hand; it rejoins the army's order after";
      li.querySelector(".ar3-sel").addEventListener("click", () => { selected.clear(); ds.forEach(d => selected.add(d.id)); renderUnitsPanel(); const c = ds[0] && pCentre(A.armyCentre ? A.armyCentre(a) : ds[0].prov); if (c) map.panTo(c[0], c[1]); redo(); });
      const add = li.querySelector(".ar3-add"), outside = selIds().filter(id => A.byId(id).army !== a.id);
      add.textContent = "+ Add " + (outside.length || "");
      add.disabled = !outside.length || ds.length + outside.length > A.ARMY_MAX;
      add.dataset.tip = outside.length ? "Add the " + outside.length + " selected divisions to " + a.name + (add.disabled ? "\n-  No room: " + A.ARMY_MAX + " at most" : "") : "Add divisions - Select some on the map or below first";
      add.addEventListener("click", () => { const r = A.addToArmy(a.id, outside); if (!r.ok) telegram(r.why); else telegram(r.n + " divisions join " + a.name); redo(); });
      const show = li.querySelector(".ar3-show"); show.textContent = (armyShown.has(a.id) ? "Hide" : "Divisions") + " ▾"; show.dataset.tip = "List the divisions of " + a.name;
      show.addEventListener("click", () => { if (armyShown.has(a.id)) armyShown.delete(a.id); else armyShown.add(a.id); redo(); });
      const x = li.querySelector(".ar3-x"); x.dataset.tip = "Disband " + a.name + " - Its divisions stay, without an army or orders";
      x.addEventListener("click", () => { A.disbandArmy(a.id); armyShown.delete(a.id); if (armyPick === a.id) armyPick = 0; telegram(a.name + " disbanded"); redo(); });
      ul.appendChild(li);
      if (armyShown.has(a.id)) for (const d of ds.sort((p, q) => weak(q) - weak(p) || p.id - q.id)) ul.appendChild(divRow(d));
    }
    // the divisions in no army: yours to move, or the high command's
    const loose = mine.filter(d => !d.army);
    const h = document.createElement("li"); h.className = "ar3-loose";
    h.innerHTML = '<b>' + (armies.length ? "Not in an army" : "No armies yet") + '</b><small></small><button type="button" class="ds-btn ds-ok ar3-form"></button><button type="button" class="ds-btn ar3-auto">Organise into armies</button>';
    h.querySelector("small").textContent = loose.length + " divisions" + (armies.length ? "" : " - form armies, give each a general and one order");
    const form = h.querySelector(".ar3-form"), picked = selIds();
    form.textContent = "Form army" + (picked.length ? " (" + picked.length + ")" : "");
    form.disabled = !picked.length || picked.length > A.ARMY_MAX;
    form.dataset.tip = picked.length > A.ARMY_MAX ? "Form army - " + A.ARMY_MAX + " divisions at most; you have " + picked.length + " selected" : picked.length ? "Form army - The " + picked.length + " selected divisions become a new army (they leave any old one)" : "Form army - Select divisions on the map or below first (shift adds more)";
    form.addEventListener("click", () => {
      const r = A.formArmy(me, picked); if (!r.ok) { telegram(r.why); return; }
      const free = freeGenerals()[0]; if (free) A.setArmyGeneral(r.army.id, free);
      app.sfx.stamp?.(); telegram(r.army.name + " formed - " + picked.length + " divisions" + (r.army.gen ? " under " + r.army.gen.name : "")); redo();
    });
    const auto = h.querySelector(".ar3-auto");
    auto.disabled = !loose.length;
    auto.dataset.tip = "Organise into armies - Group the divisions in no army by front, " + A.ARMY_MAX + " at most an army, each under the best free general, defending its line\n+  No micromanagement needed\n-  Replaces nothing: armies you formed stay as they are";
    auto.addEventListener("click", () => { const n = organiseArmies(loose); if (n) { app.sfx.stamp?.(); telegram(n === 1 ? "1 army formed" : n + " armies formed"); } redo(); });
    ul.appendChild(h);
    for (const d of loose.sort((p, q) => weak(q) - weak(p) || A.zoneOfProv(p.prov) - A.zoneOfProv(q.prov) || p.id - q.id)) ul.appendChild(divRow(d));
    if (!mine.length) ul.insertAdjacentHTML("beforeend", '<li class="pd-empty">No divisions yet. Open Recruit to train some.</li>');
  }
  // ---- armies: orders, aggression, generals ----
  let armyPick = 0; // the army whose attack target the next map click picks
  const armyShown = new Set(); // armies whose divisions are listed
  const ORDER_LABEL = { hold: "Holding", defend: "Defending the line", attack: "Attacking", reserve: "In reserve" };
  const ORDER_BUTTON = { hold: "Hold", defend: "Defend line", attack: "Attack…", reserve: "Reserve" };
  const ORDER_ICON = { hold: "f-fort", defend: "f-shield", attack: "f-swords", reserve: "f-rail" };
  const ORDER_COLOUR = { hold: "#9fb0c0", defend: "#5b9be0", attack: "#e8553d", reserve: "#d9a63a" };
  const TREND_COLOUR = { winning: "#7fd65a", losing: "#ff6a52", stalled: "#e8b04a", "fighting hard": "#e8d27a" };
  const AGGR = [
    ["Careful", "Careful - Attack only with a clear edge (1.6 to 1)\n+  Fewer losses, divisions stay fresh\n-  Slower, chances missed"],
    ["Balanced", "Balanced - Attack with a fair edge (1.3 to 1), as the computer does\n+  Steady progress\n-  Some costly attacks"],
    ["All-out", "All-out - Attack at near even odds (1.05 to 1)\n+  Fast advance, the enemy kept off balance\n-  Heavy losses and tired divisions"],
  ];
  const placeName = p => { const G = game.army.graph, n = G && G.names && G.names[p]; return n || stName(game.army.stateOf(p)); };
  function orderTip(o, a) {
    const g = a.gen, atk = g ? Math.round(g.atk * game.army.GEN_SKILL * 100) : 0, def = g ? Math.round(g.def * game.army.GEN_SKILL * 100) : 0;
    if (o === "hold") return "Hold - Stay where they stand and dig in\n+10%  Defence after ten days dug in" + (def ? "\n+" + def + "%  Defence from " + g.name : "") + "\n-  No ground taken, no gaps closed";
    if (o === "defend") return "Defend line - Spread along the front near the army, more divisions where the enemy masses" + (def ? "\n+" + def + "%  Defence from " + g.name : "") + "\n+  No gap for the enemy to walk through\n-  Thin everywhere: no punch";
    if (o === "attack") return "Attack toward - Then click a target on the map. The general attacks where he is stronger and moves up behind every gain" + (atk ? "\n+" + atk + "%  Attack from " + g.name : "") + "\n-  Casualties; divisions tire\n-  Attacks only at war";
    return "Reserve - Wait behind the front near the army and plug any gap the enemy could walk into\n+  Fresh divisions where the line breaks\n-  Not on the line itself";
  }
  const freeGenerals = () => { const used = new Set(game.army.armiesOf(game.player.id).filter(a => a.gen).map(a => a.gen.id)); return generalsOf().filter(g => !used.has(g.id)).sort((x, y) => (y.atk + y.def) - (x.atk + x.def) || (y.skill || 0) - (x.skill || 0)); };
  // one click to armies: the divisions in no army grouped by front (air zone), 24 at most each, the best free general each
  function organiseArmies(list) {
    const A = game.army, me = game.player.id, byZone = new Map();
    for (const d of list) { const z = A.zoneOfProv(d.prov); if (!byZone.has(z)) byZone.set(z, []); byZone.get(z).push(d); }
    let n = 0;
    const gens = freeGenerals();
    for (const ds of [...byZone.values()].sort((x, y) => y.length - x.length)) {
      ds.sort((p, q) => p.prov - q.prov || p.id - q.id);
      for (let i = 0; i < ds.length; i += A.ARMY_MAX) {
        const r = A.formArmy(me, ds.slice(i, i + A.ARMY_MAX).map(d => d.id)); if (!r.ok) continue;
        if (gens.length) A.setArmyGeneral(r.army.id, gens.shift());
        A.setArmyOrder(r.army.id, game.atWar(me) ? "defend" : "hold");
        n++;
      }
    }
    return n;
  }
  // an army's line on the map, and its status: "Rundstedt - attacking Poznan - winning"
  function armyPlans() {
    const A = game.army, me = game.player.id, out = [];
    if (!A.armiesOf) return out;
    for (const a of A.armiesOf(me)) {
      const ds = A.divsOfArmy(a).filter(d => !d.train); if (!ds.length) continue;
      const s = A.armyStatus(a), from = pCentre(A.armyCentre ? A.armyCentre(a) : ds[0].prov); if (!from) continue;
      const who = a.gen ? a.gen.name.split(" ").pop() : a.name;
      const verb = { hold: "holding", defend: "defending", attack: "attacking", reserve: "reserve near" }[a.order];
      const quiet = ["holding", "ready", "at peace"].includes(s.trend); // (nothing to add to the order itself)
      const p = { kind: a.order, colour: ORDER_COLOUR[a.order], from, label: who, status: verb + (s.where ? " " + placeName(s.where) : ""), trend: quiet ? "" : s.trend, trendColour: TREND_COLOUR[s.trend] || "#d8d2bc",
        sel: ds.some(d => selected.has(d.id)) || armyPick === a.id };
      if (a.order === "attack" && a.target) p.to = pCentre(a.target);
      if ((a.order === "defend" || a.order === "reserve") && a.line) p.posts = a.line.map(pCentre).filter(Boolean);
      if (a.order === "reserve" && a.post) p.post = pCentre(a.post);
      out.push(p);
    }
    return out;
  }
  function giveAttack(p) {
    const A = game.army, a = A.armyById(armyPick); armyPick = 0; canvas.classList.remove("picking");
    if (!a || !p) { renderArmy(); return; }
    const r = A.setArmyOrder(a.id, "attack", p);
    if (!r.ok) telegram(r.why);
    else { app.sfx.stamp?.(); telegram(r.order === "attack" ? (a.gen ? a.gen.name : a.name) + " - attack toward " + placeName(p) : a.name + " moves to hold the line at " + placeName(p)); }
    delete $("ar-list").dataset.sig; renderArmy(); paintUnits();
  }
  // ---- generals (from your HOI4 install, tools/portraits.py): one per army ----
  const generalsOf = () => ((window.PP_PORTRAITS && window.PP_PORTRAITS.generals) || {})[game.player.tag] || [];
  const generalById = id => generalsOf().find(g => g.id === id) || null;
  function openGenPick(armyId) {
    const A = game.army, me = game.player.id, army = A.armyById(armyId); if (!army) return;
    const cur = army.gen, list = $("ar-gp-list");
    $("ar-gp-h").textContent = "General for " + army.name;
    list.textContent = "";
    const gens = generalsOf().slice().sort((x, y) => (y.atk + y.def) - (x.atk + x.def));
    if (!gens.length) list.innerHTML = '<li class="pd-empty">No generals imported for your country. Run Setup.bat to import them from Hearts of Iron IV.</li>';
    for (const gen of gens) {
      const where = A.armiesOf(me).find(x => x.gen && x.gen.id === gen.id), here = cur && cur.id === gen.id, li = document.createElement("li");
      li.className = "adv-cand" + (here ? " on" : "");
      li.innerHTML = '<span class="adv-face' + (gen.img ? ' photo"><img alt="" src="' + esc(gen.img) + '">' : '"><svg aria-hidden="true"><use href="#f-star"/></svg>') + '</span><div><b></b><small></small><ul class="adv-fx"></ul></div><button type="button" class="ds-btn"></button>';
      li.querySelector("b").textContent = gen.name;
      li.querySelector("small").textContent = (gen.fm ? "Field Marshal" : "General") + " · skill " + gen.skill + (where && !here ? " · leads " + where.name : "");
      for (const [t, v] of [["attack", gen.atk], ["defence", gen.def]]) { const x = document.createElement("li"); x.className = "good"; x.textContent = "+" + Math.round(v * A.GEN_SKILL * 100) + "% " + t; li.querySelector(".adv-fx").appendChild(x); }
      const btn = li.querySelector("button");
      btn.textContent = here ? "Relieve" : where ? "Move here" : "Appoint";
      btn.addEventListener("click", () => {
        A.setArmyGeneral(army.id, here ? null : gen); app.sfx.stamp?.();
        if (!here) telegram(gen.name + " takes command of " + army.name);
        $("ar-genpick").hidden = true; delete $("ar-list").dataset.sig; renderArmy(); paintUnits();
      });
      list.appendChild(li);
    }
    $("ar-genpick").hidden = false; $("ar-gp-x").focus();
  }
  $("ar-gp-x").addEventListener("click", () => { $("ar-genpick").hidden = true; });
  // ---- the division designer ----
  const dz = {};
  function eqReady(f) { return game.equipmentList.some(x => x.id.replace(/_\d+$/, "") === f && game.canMake(game.player.id, x.id)); }
  function openDesigner() {
    const A = game.army, list = $("ar-dz-b"); list.textContent = "";
    if (!Object.keys(dz).length) Object.assign(dz, { infantry: 9, artillery: 2 });
    for (const [k, B] of Object.entries(A.BATTALIONS)) {
      const ok = Object.keys(B.eq).every(eqReady), li = document.createElement("li");
      li.className = "ar2-dzrow" + (ok ? "" : " locked");
      li.innerHTML = '<b></b><small></small><span class="ar-n"><button type="button" class="ar-m" aria-label="Fewer">&minus;</button><b class="n">' + (dz[k] || 0) + '</b><button type="button" class="ar-p" aria-label="More">+</button></span>';
      li.querySelector("b").textContent = B.name;
      li.querySelector("small").textContent = ok ? "width " + B.width + " · " + Object.entries(B.eq).map(([f, n]) => n + " " + famLow(f)).join(", ") : "needs research: " + Object.keys(B.eq).filter(f => !eqReady(f)).map(f => famLow(f)).join(", ");
      const set = n => { dz[k] = Math.max(0, Math.min(25, n)); li.querySelector(".n").textContent = dz[k]; designSum(); };
      li.querySelector(".ar-m").addEventListener("click", ev => set((dz[k] || 0) - (ev.shiftKey ? 5 : 1)));
      li.querySelector(".ar-p").addEventListener("click", ev => { if (ok) set((dz[k] || 0) + (ev.shiftKey ? 5 : 1)); else telegram(B.name + " needs research first"); });
      list.appendChild(li);
    }
    designSum(); $("ar-designer").hidden = false; $("ar-dz-name").focus();
  }
  function designSum() {
    const A = game.army, B = A.BATTALIONS; let width = 0, men = 0, speed = 99; const need = {};
    for (const [k, c] of Object.entries(dz)) { if (!c) continue; width += B[k].width * c; men += B[k].men * c; speed = Math.min(speed, B[k].speed); for (const [f, n] of Object.entries(B[k].eq)) need[f] = (need[f] || 0) + n * c; }
    const line = Object.entries(dz).some(([k, c]) => c && B[k].org);
    const why = !line ? "Add infantry, cavalry or tanks" : width > 40 ? "Too wide - 40 at most" : "";
    // how this width fills a battle's 80 frontage (+30 for each extra direction the attack comes from)
    const fit = width ? Math.floor(80 / width) : 0, used = fit * width, waste = 80 - used;
    const fitText = !width ? "" : width > 40 ? "Too wide to design" : fit + " fit in one battle, using " + used + " of 80" + (waste >= 8 ? " - " + waste + " wasted" : " - a good fit");
    $("ar-dz-sum").innerHTML = '<div class="w' + (width > 40 ? " over" : "") + '"><span>Combat width</span><b>' + width + ' / 40</b><i><b style="width:' + Math.min(100, width / 40 * 100) + '%"></b></i><small class="fit' + (waste >= 8 ? " waste" : "") + '">' + fitText + '</small></div>'
      + '<p class="ar2-dzhelp"><b>Combat width</b> is how much of a battle a division fills. Each side of a battle has room for <b>80</b> (more when you attack from several directions); the strongest divisions go in first and the rest wait. Wider divisions hit harder each, but fewer fit - widths that divide 80 evenly (20, 40) waste nothing. Hover for more.</p>'
      + '<div><span>Men</span><b>' + (men / 1000).toFixed(1) + 'K</b></div><div><span>Speed</span><b>' + (speed === 99 ? "-" : speed + " km/h") + '</b></div>'
      + '<div class="need"><span>Equipment</span>' + Object.entries(need).map(([f, n]) => '<em>' + n.toLocaleString("en-GB") + " " + esc(famLow(f)) + "</em>").join("") + "</div>";
    $("ar-dz-sum").querySelector(".w").dataset.tip = "Combat width - How much of a battle's frontage the division takes. Each side of a battle has 80 (+30 for each extra direction you attack from); the strongest divisions go in and the rest wait in reserve."
      + "\n+  Wider: more men and guns fighting per division, fewer divisions to supply and command"
      + "\n-  Wider: fewer fit in one battle, and a width that does not divide 80 wastes frontage"
      + "\n+  Narrower: fill gaps, cheaper, more of them to hold a long front"
      + "\n-  Narrower: each hits less hard, so a battle needs more of them";
    $("ar-dz-why").textContent = why; $("ar-dz-save").disabled = !!why;
  }
  $("ar-design").addEventListener("click", openDesigner);
  $("ar-dz-x").addEventListener("click", () => { $("ar-designer").hidden = true; });
  $("ar-dz-save").addEventListener("click", () => {
    const r = game.army.designTemplate(game.player.id, $("ar-dz-name").value, dz);
    if (!r.ok) { telegram(r.why); return; }
    app.sfx.stamp?.(); telegram("New design filed - " + game.army.TEMPLATES[r.key].name);
    $("ar-designer").hidden = true; delete $("ar-tpls").dataset.sig; renderArmy();
  });
  function setArmyTab(open) {
    if (open) closeOtherScreens("army"); // the state panel stays: open a state to deploy there
    $("c-army").hidden = !open;
    $("c-army-tab").setAttribute("aria-pressed", String(open));
    if (open) { delete $("ar-tpls").dataset.sig; delete $("ar-list").dataset.sig; delete $("ar-queue").dataset.sig; paintHighCommand(); renderArmy(); app.sfx.page?.(); }
  }
  $("c-army-tab").addEventListener("click", () => setArmyTab(!armyOpen()));
  // the high command: the divisions in no army, run by the computer's own war plans (on or off)
  const looseDivs = () => game.army.divisions.filter(d => d.owner === game.player.id && !d.army);
  function paintHighCommand() { const l = looseDivs(), on = l.length > 0 && l.every(d => d.auto); $("ar-all").textContent = "High command: " + (on ? "on" : "off"); $("ar-all").setAttribute("aria-pressed", String(on)); $("ar-all").classList.toggle("on", on); }
  $("ar-all").addEventListener("click", () => {
    const loose = looseDivs(), on = !loose.every(d => d.auto);
    setDivs(loose.map(d => [d.id, { auto: on }]));
    telegram(on ? "The high command takes the " + loose.length + " divisions in no army - at war they man the fronts and attack where stronger" : "You command the divisions in no army again");
    paintHighCommand(); delete $("ar-list").dataset.sig; renderArmy();
  });
  $("ar-sel").addEventListener("click", () => { selected.clear(); for (const d of game.army.divisions) if (d.owner === game.player.id) selected.add(d.id); setArmyTab(false); renderUnitsPanel(); paintUnits(); });
  $("ar-close").addEventListener("click", () => { setArmyTab(false); $("c-army-tab").focus(); });

  // ---------- the navy: fleets in named seas ----------
  const navyOpen = () => !$("c-navy").hidden;
  const selFleets = new Set();
  const SHORT = { destroyer: "DD", cruiser: "CL", battleship: "BB", carrier: "CV", submarine: "SS" };
  const MISSION = { patrol: "Patrol", raid: "Raid", port: "Port" };
  const seaName = r => (game.navy && game.navy.regions[r - 1] ? game.navy.regions[r - 1].name : "?");
  function fleetLine(f) {
    const by = {}; for (const [id, n] of Object.entries(f.ships)) { const c = id.replace(/_\d+$/, ""); by[c] = (by[c] || 0) + n; }
    return Object.keys(SHORT).filter(c => by[c] >= 0.5).map(c => Math.round(by[c]) + " " + SHORT[c]).join(" · ") || "no ships";
  }
  function renderNavy() {
    const N = game && game.navy;
    $("cm-navy").hidden = !N;
    if (!N || !navyOpen()) return;
    const me = game.player.id, mine = N.fleetsOf(me);
    const loss = N.tradeLoss(me);
    $("nv-sum").textContent = (mine.length ? mine.length + " fleet" + (mine.length > 1 ? "s" : "") + " · " + Math.round(mine.reduce((a, f) => a + N.shipStats(f).ships, 0)) + " ships" : "No fleets") + (loss > 0.01 ? " · raiders sink " + Math.round(loss * 100) + "% of our shipping (-" + Math.round(Math.min(0.4, loss * 0.5) * 100) + "% output)" : "");
    const ul = $("nv-list"), sig = mine.map(f => f.id + ":" + f.region + ":" + f.path.length + ":" + f.mission + ":" + Math.round(f.org) + ":" + fleetLine(f) + ":" + selFleets.has(f.id)).join("|");
    if (ul.dataset.sig !== sig) {
      ul.dataset.sig = sig; ul.textContent = "";
      if (!mine.length) { const li = document.createElement("li"); li.className = "pd-empty"; li.textContent = "You have no ships. Build destroyers, cruisers and more on the Production screen (E)."; ul.appendChild(li); }
      for (const f of mine) {
        const li = document.createElement("li"); li.className = "nv-fleet" + (selFleets.has(f.id) ? " on" : "");
        const where = f.path.length ? "Sailing to " + seaName(f.path[f.path.length - 1]) : (f.mission === "port" ? "In port off " : "In the ") + seaName(f.region);
        li.innerHTML = '<div class="nv-top"><b></b><span class="nv-where"></span></div><p class="nv-ships"></p><div class="nv-row"><i class="dp-bar nv-org" title="Organisation"><b></b></i><span class="nv-str"></span><span class="nv-miss"></span><button type="button" class="ds-btn nv-pick">Send...</button></div>';
        li.querySelector("b").textContent = f.name; li.querySelector(".nv-where").textContent = where;
        li.querySelector(".nv-ships").textContent = fleetLine(f);
        const ob = li.querySelector(".nv-org b"); ob.style.width = Math.round(f.org) + "%"; ob.style.background = "#4f9a3c";
        li.querySelector(".nv-str").textContent = "Strength " + Math.round(N.strength(f));
        const box = li.querySelector(".nv-miss");
        for (const m of Object.keys(MISSION)) {
          const b = document.createElement("button"); b.type = "button"; b.className = "ds-btn nv-m" + (f.mission === m ? " ds-ok" : ""); b.textContent = MISSION[m];
          b.addEventListener("click", () => { N.setMission(f, m); delete ul.dataset.sig; renderNavy(); paintUnits(); });
          box.appendChild(b);
        }
        li.querySelector(".nv-pick").addEventListener("click", () => { selFleets.clear(); selFleets.add(f.id); telegram("Click a sea to send the " + f.name); delete ul.dataset.sig; renderNavy(); paintUnits(); });
        ul.appendChild(li);
      }
    }
    // the seas you hold (and where the enemy does), where you have fleets or coast
    const seen = new Set(mine.map(f => f.region));
    const held = [...seen].map(r => [r, N.control(r, me)]).sort((a, b) => b[1] - a[1]);
    $("nv-seas").innerHTML = held.length ? held.map(([r, c]) => '<span class="nv-sea ' + (c >= 0.6 ? "ok" : c <= 0.4 ? "no" : "maybe") + '">' + esc(seaName(r)) + " " + Math.round(c * 100) + "%</span>").join(" ") : "None";
  }
  function setNavyTab(open) {
    if (open) { closeOtherScreens("navy"); closePanel(); }
    $("c-navy").hidden = !open;
    $("cm-navy").classList.toggle("open", open);
    if (open && mapMode !== "navy") setMapMode("navy"); // the Navy screen opens in its map mode
    paintUnits(); // neutral navies too, while this screen is open
    if (open) { delete $("nv-list").dataset.sig; renderNavy(); app.sfx.page?.(); }
  }
  function selectFleets(r, add) {
    const mine = game.navy.fleetsOf(game.player.id).filter(f => f.region === r);
    if (!add) { selFleets.clear(); selected.clear(); renderUnitsPanel(); }
    for (const f of mine) selFleets.add(f.id);
    app.sfx.click?.();
    if (!navyOpen()) setNavyTab(true); else { delete $("nv-list").dataset.sig; renderNavy(); }
    telegram(mine.length + (mine.length === 1 ? " fleet" : " fleets") + " selected - click a sea to send " + (mine.length === 1 ? "it" : "them"));
    paintUnits();
  }
  function sailTo(r) {
    const N = game.navy; let ok = 0, days = 0, why = "";
    for (const id of selFleets) { const f = N.fleets.find(x => x.id === id); if (!f) continue; const res = N.order(f, r, f.mission === "port" ? "patrol" : null); if (res.ok) { ok++; days = Math.max(days, res.days); } else why = res.why; }
    if (ok) { app.sfx.stamp?.(); telegram((ok === 1 ? "The fleet sails" : ok + " fleets sail") + " for the " + seaName(r) + (days ? " - about " + days + " days" : "")); }
    else if (why) telegram(why);
    selFleets.clear(); delete $("nv-list").dataset.sig; renderNavy(); paintUnits();
    if (ok && mapMode === "navy") paintMode();
  }
  $("nt-ok").addEventListener("click", closeNotes);
  $("nv-close").addEventListener("click", () => { setNavyTab(false); $("cm-navy").focus(); });

  // ---------- the peace conference (HOI4's, By Blood Alone): the map is the table ----------
  // The beaten nation's states are lit, the rest of the world greyed. Click a state for its demands (take, puppet,
  // liberate, liberate as a subject, a new government, annex all), each priced with its breakdown. Rounds: every victor
  // bids at once (our bids go in as they change, so fellow players see them); a state two victors bid for is striped
  // in both colours - contested. When every human victor is Done (the computer decides at once) the round is settled.
  const peaceDraft = new Map(); // state -> { type, ideology? }: this round's bids (0 = the beaten nation's government)
  const GOV = 0;
  const peaceOpen = () => !$("c-peace").hidden && !!game.conference;
  // this copy's player sits at the table (multiplayer: every human victor has the conference on their own screen)
  const atTable = () => { const c = game.conference, v = c && c.peace.victor(game.player.id); return !!v && !v.done; };
  let peaceWatch = 0, peaceSig = "", peaceLast = null, peacePrev = false, peaceStart = null, peaceSel = 0;
  const TYPE_WORD = { take: "Take", puppet: "Puppet", liberate: "Liberate", liberate_puppet: "Liberate as subject", government: "New government" };
  // the quick demands (HOI4's): with one picked, a left click on a lit state asks it at once (again: withdraws)
  const QUICK = ["take", "puppet", "liberate", "liberate_puppet", "annex", "government"];
  let peaceMode = "inspect", peaceIdeo = null, peaceToastT = 0;
  const IDEO_WORD = { democratic: "democratic", fascist: "fascist", communist: "communist", nonaligned: "non-aligned" };
  const peName = (c, i) => i === GOV ? "Government of " + game.nations[c.loser].name : stName(i);
  const humanBids = c => c.peace.victors.filter(v => game.isHuman(v.id)).map(v => c.peace.pendingOf(v.id).map(d => d.state + d.type + (d.ideology || "")).join(",")).join("|");
  const peaceKey = () => { const c = game.conference; return c ? c.loser + ":" + c.peace.turn + ":" + (c.ready || []).join(",") + ":" + c.peace.finished + ":" + humanBids(c) : ""; };
  const peaceSay = msg => { $("pc-hint").textContent = msg; }; // in the conference's own panel, not the dispatches
  const rgbOf = hex => { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex || ""); return m ? [1, 2, 3].map(k => parseInt(m[k], 16)) : [128, 128, 128]; };
  function openPeace() {
    if (!game.conference || !atTable()) return;
    if (mp && !peaceWatch) { // the others' bids and rounds arrive with the worker's patches: follow them
      peaceSig = peaceKey();
      peaceWatch = setInterval(() => {
        const c = game.conference;
        if (!c || !atTable()) { clearInterval(peaceWatch); peaceWatch = 0; if (!$("c-peace").hidden) closePeace(peaceLast || c); return; }
        peaceLast = c;
        const k = peaceKey(); if (k !== peaceSig) { const turned = k.split(":")[1] !== peaceSig.split(":")[1]; peaceSig = k; if (turned) { peaceDraft.clear(); peaceSay(""); } renderPeace(); }
      }, 400);
    }
    const c = game.conference, L = game.nations[c.loser];
    peaceLast = c; peaceStart = { loser: c.loser, ideology: L.ideology, overlord: L.overlord ?? -1 };
    peaceDraft.clear(); peacePrev = false; peaceSel = 0; peaceSay(""); peaceIdeo = null;
    for (const d of c.peace.pendingOf(game.player.id)) peaceDraft.set(d.state, d.ideology ? { type: d.type, ideology: d.ideology } : { type: d.type });
    $("c-note").hidden = true; // the conference has the table: the dispatches wait (shown again after)
    $("c-peace").hidden = false; document.body.classList.add("peace-on"); if (!game.paused) setPaused(true);
    hideHover(); renderPeace(); paintUnits();
    // the beaten nation in the open part of the map, right of the participants
    const at = map.centreOf(c.loser);
    if (at) map.panTo(at[0], at[1], 0.58, 0.5);
  }
  // the last round, in a few lines: "Germany takes Warsaw", "Contested: Danzig - Germany vs Italy"
  function peaceLog(c) {
    const P = c.peace, t = P.turn - 1, out = P.log.filter(o => o.turn === t), nm = id => id === game.player.id ? "You" : game.nations[id].name;
    if (t < 1) return ["Round 1: place your bids. Click a lit state on the map."];
    if (!out.length) return ["Round " + t + ": no new bids."];
    return out.map(o => {
      if (o.outcome === "contested") return "Contested: " + peName(c, o.state) + " - " + o.victors.map(nm).join(" vs ") + "; nobody gets it";
      const h = P.holders.get(o.state), who = nm(o.victors[0]);
      const you = o.victors[0] === game.player.id, verb = { take: "take", puppet: "puppet", liberate: "liberate", liberate_puppet: "free as a subject" }[h?.type] || "take";
      if (o.state === GOV) return who + (you ? " impose" : " imposes") + " a " + (IDEO_WORD[h?.ideology] || "new") + " government";
      return who + " " + (you ? verb : verb.replace(/^(\w+)/, "$1s")) + " " + stName(o.state);
    });
  }
  function peaceSpend() {
    const c = game.conference, me = game.player.id;
    let s = 0; for (const [i, d] of peaceDraft) s += c.peace.priceFor(me, i, d.type, d.ideology) ?? 0;
    return s;
  }
  // our bids go in as they change (multiplayer: an order, so the others see them); refused when beyond our points
  function peaceSend() {
    const r = game.peaceSubmit([...peaceDraft].map(([state, d]) => ({ state, ...d })));
    if (!r.ok) { peaceSay(r.why); app.sfx.error?.(); } // (the table still has our earlier bids: the screen shows those)
    else app.sfx.click?.();
    renderPeace();
    return r.ok;
  }
  function peaceBid(i, type, ideology) {
    const c = game.conference; if (!c || !atTable() || (c.ready || []).includes(game.player.id)) return;
    if (type === "annex") { for (const s of game.nations[c.loser].states) { const h = c.peace.holders.get(s.index); if (!(h && h.victor === game.player.id && h.type === "take") && c.peace.priceFor(game.player.id, s.index, "take") !== null) peaceDraft.set(s.index, { type: "take" }); } }
    else if (type === null) peaceDraft.delete(i);
    else peaceDraft.set(i, ideology ? { type, ideology } : { type });
    peaceSay(""); closePeaceMenu(); peaceSend();
  }
  function renderPeace() {
    const c = game.conference; if (!c) return;
    const P = c.peace, me = game.player.id, mine = P.victor(me), L = game.nations[c.loser];
    // our bids are what the table has from us (sent as they change)
    peaceDraft.clear(); for (const d of P.pendingOf(me)) peaceDraft.set(d.state, d.ideology ? { type: d.type, ideology: d.ideology } : { type: d.type });
    $("pc-h").textContent = "The peace with " + L.name;
    $("pc-sum").textContent = "Round " + P.turn + "/" + P.maxTurns + (mine && mine.human || P.victors.length < 2 ? " · all points available" : " · points " + Math.min(P.turn, P.instalments) + "/" + P.instalments);
    $("pc-preview").setAttribute("aria-pressed", String(peacePrev)); renderPeaceModes();
    // the participants, by their share of the victory: points in hand, states won, what they are doing
    const held = new Map(); for (const [, h] of P.holders) held.set(h.victor, (held.get(h.victor) || 0) + 1);
    const ready = c.ready || [];
    const vl = $("pc-victors"); vl.textContent = "";
    for (const v of P.victors.slice().sort((a, b) => b.share - a.share || a.id - b.id)) {
      if (v.share < 0.005 && v.id !== me && !game.isHuman(v.id)) continue; // (a fellow player at the table is always shown)
      const human = game.isHuman(v.id), status = v.done ? "Signed" : !human ? "AI" : ready.includes(v.id) ? "Done" : "Bidding";
      const li = document.createElement("li");
      li.className = (v.id === me ? "me " : "") + (status === "Bidding" ? "bidding" : "");
      li.style.setProperty("--nc", colourOf(v.id));
      li.innerHTML = flagI(v.id) + '<span class="pcx-nm"></span><b class="pcx-pct"></b><small class="pcx-pts"></small><em class="pcx-st"></em>';
      li.querySelector(".pcx-nm").textContent = game.nations[v.id].name;
      li.querySelector(".pcx-pct").textContent = Math.round(v.share * 100) + "%";
      li.querySelector(".pcx-pts").textContent = Math.round(v.wallet) + " pts" + (held.get(v.id) ? " · " + held.get(v.id) + " won" : "");
      li.querySelector(".pcx-st").textContent = status;
      li.title = game.nations[v.id].name + ": " + Math.round(v.share * 100) + "% of the victory, " + Math.round(v.issued) + " of " + v.total + " points issued, " + Math.round(v.wallet) + " to spend";
      vl.appendChild(li);
    }
    const dl = $("pc-losers"); dl.textContent = "";
    { const li = document.createElement("li"); li.style.setProperty("--nc", colourOf(c.loser));
      const left = c.states.filter(i => game.states[i - 1].owner === c.loser).length;
      li.innerHTML = flagI(c.loser) + '<span class="pcx-nm"></span><small class="pcx-pts"></small><button type="button" class="pcx-gov">Government</button>';
      li.querySelector(".pcx-nm").textContent = L.name;
      li.querySelector(".pcx-pts").textContent = left + " states · " + IDEO_WORD[L.ideology];
      li.querySelector(".pcx-gov").addEventListener("click", e => { const r = e.currentTarget.getBoundingClientRect(); openPeaceMenu(GOV, r.right + 6, r.top); });
      dl.appendChild(li); }
    paintFlags(vl); paintFlags(dl);
    const log = $("pc-last"); log.textContent = "";
    for (const line of peaceLog(c)) { const li = document.createElement("li"); li.textContent = line; if (/^Contested/.test(line)) li.className = "fight"; log.appendChild(li); }
    // our bids this round
    const ul = $("pc-list"); ul.textContent = "";
    for (const [i, d] of peaceDraft) {
      const price = P.priceFor(me, i, d.type, d.ideology), li = document.createElement("li");
      li.innerHTML = '<span></span><b></b><button type="button" aria-label="Withdraw">&times;</button>';
      li.querySelector("span").textContent = i === GOV ? "A " + IDEO_WORD[d.ideology] + " government" : TYPE_WORD[d.type] + " " + stName(i);
      li.querySelector("b").textContent = price === null ? "-" : Math.round(price);
      li.querySelector("button").addEventListener("click", ev => { ev.stopPropagation(); peaceBid(i, null); });
      li.addEventListener("mouseenter", () => { if (i !== GOV) map.setStateHighlight(i); });
      li.addEventListener("click", () => { if (i !== GOV) { const at = map.centreOfState?.(i); if (at) map.panTo(at[0], at[1], 0.58, 0.5); } });
      ul.appendChild(li);
    }
    if (!peaceDraft.size) { const li = document.createElement("li"); li.className = "none"; li.textContent = ready.includes(me) ? "No bids this round" : "No bids yet - click a lit state on the map"; ul.appendChild(li); }
    const spend = peaceSpend(), wallet = mine ? mine.wallet : 0;
    $("pc-total").textContent = Math.round(spend) + " / " + Math.round(wallet) + " points";
    $("pc-fill").style.width = Math.min(100, spend / Math.max(1, wallet) * 100) + "%";
    $("pc-fill").style.background = spend > wallet + 0.5 ? "var(--wr-bad)" : "var(--wr-good)";
    const isReady = ready.includes(me), waitFor = ready.length || isReady ? P.victors.filter(v => !v.done && game.isHuman(v.id) && !ready.includes(v.id)) : [];
    $("pc-sign").disabled = spend > wallet + 0.5 || isReady;
    $("pc-sign").textContent = isReady ? "Waiting..." : "Done";
    if (isReady) peaceSay("Your bids are in. Waiting for " + waitFor.map(v => game.nations[v.id].name).join(", ") + "...");
    else if (ready.length && !$("pc-hint").textContent) peaceSay(ready.map(id => game.nations[id].name).join(", ") + " " + (ready.length === 1 ? "is" : "are") + " done.");
    if (!$("pc-menu").hidden) openPeaceMenu(peaceMenuAt.i, peaceMenuAt.x, peaceMenuAt.y); // (prices change with the round)
    paintPeace();
  }
  // the map: the beaten nation lit in its colour, everyone else greyed (the victors faintly in theirs); a state won in
  // an earlier round in its winner's colour; this round's bid striped over the beaten colour; a contested state striped
  // in both bidders' colours. Preview: the map as it would be were the peace signed after this round.
  function paintPeace() {
    const c = game.conference; if (!c) return;
    const P = c.peace, colours = new Map(), victors = new Set(c.victors), GREY = [64, 62, 56, 225];
    const col = (id, a) => [...rgbOf(colourOf(id)), a];
    if (peacePrev) {
      const pv = game.peacePreview();
      game.states.forEach((s, k) => {
        const i = k + 1, o = pv.states.get(i);
        if (o) colours.set(i, o.overlord >= 0 && o.overlord !== o.owner ? [...col(o.owner, 240), ...col(o.overlord, 240)] : col(o.owner, 240));
        else colours.set(i, victors.has(s.owner) ? col(s.owner, 150) : GREY);
      });
    } else {
      const board = game.peaceBoard();
      game.states.forEach((s, k) => {
        const i = k + 1;
        if (s.owner === c.loser && c.states.includes(i)) {
          const b = board.get(i), h = P.holders.get(i);
          if (b && b.contested) { const who = [...new Set(b.bids.map(d => d.victor).concat(b.holder >= 0 ? [b.holder] : []))]; colours.set(i, [...col(who[0], 245), ...col(who[1], 245)]); }
          else if (b) colours.set(i, [...col(b.bids[0].victor, 240), ...col(c.loser, 170)]);
          else if (h) colours.set(i, col(h.victor, 240));
          else colours.set(i, col(c.loser, 200));
        } else colours.set(i, victors.has(s.owner) ? col(s.owner, 120) : GREY);
      });
    }
    map.setStateOverlay(colours);
    map.setStateHighlight(peaceSel || 0);
  }
  // the hover card: the state, its owner and worth, who holds or bids for it, and our price
  function peaceHoverInfo(x, y) {
    const c = game.conference, i = map.stateAt(x, y); if (!c || !i) return null;
    const s = game.states[i - 1], P = c.peace, me = game.player.id;
    if (!(s.owner === c.loser && c.states.includes(i))) return { key: "pc" + i, h: s.name, lines: [s.owner >= 0 ? game.nations[s.owner].name : "Unclaimed", "Not on the table"] };
    const b = game.peaceBoard().get(i), h = P.holders.get(i), lines = [game.nations[c.loser].name + " - on the table", game.peaceValue(s) + "  Value"];
    if (h) lines.push("Won by " + game.nations[h.victor].name + " (" + TYPE_WORD[h.type].toLowerCase() + ")");
    if (b && b.contested) lines.push("Contested this round");
    for (const d of (b && b.bids) || []) lines.push(Math.round(d.price) + "  " + (d.victor === me ? "Your bid" : game.nations[d.victor].name) + ": " + TYPE_WORD[d.type].toLowerCase());
    const n = P.contests.get(i); if (n) lines.push("Contested " + n + "x before: dearer");
    if (atTable() && peaceMode !== "inspect") {
      const q = peaceQuote(i);
      lines.push(q.price !== null ? Math.round(q.price) + "  " + q.label + (q.on ? " - click to withdraw" : "") : q.label);
      if (q.why) lines.push(q.why);
      lines.push("Right-click: every demand");
    } else {
      const p = P.priceFor(me, i, "take"); if (p !== null && atTable()) lines.push(Math.round(p) + "  Your price to take");
      if (atTable()) lines.push("Click for demands");
    }
    return { key: "pc" + i + ":" + peaceSig + ":" + peaceDraft.size + ":" + peaceMode + ":" + peaceIdeo + ":" + peaceSpend(), h: s.name, lines };
  }
  // the demands menu by a state (or the beaten nation's government): each priced, hover for the breakdown
  let peaceMenuAt = { i: 0, x: 0, y: 0 };
  function closePeaceMenu() { $("pc-menu").hidden = true; $("pc-tip").hidden = true; peaceSel = 0; map.setStateHighlight(0); }
  function openPeaceMenu(i, x, y) {
    const c = game.conference; if (!c || !atTable()) return;
    const P = c.peace, me = game.player.id, L = game.nations[c.loser], o = game.peaceOptions(i); if (!o) return;
    const locked = (c.ready || []).includes(me), wallet = P.victor(me).wallet - peaceSpend() + (peaceDraft.has(i) ? P.priceFor(me, i, peaceDraft.get(i).type, peaceDraft.get(i).ideology) ?? 0 : 0);
    peaceMenuAt = { i, x, y }; peaceSel = i || 0;
    const m = $("pc-menu"); m.textContent = "";
    const h = document.createElement("header"); m.appendChild(h);
    h.innerHTML = flagI(c.loser) + '<b></b><small></small><button type="button" class="pcx-x" aria-label="Close">&times;</button>';
    h.querySelector("b").textContent = i === GOV ? L.name : stName(i);
    h.querySelector("small").textContent = i === GOV ? IDEO_WORD[L.ideology] + " government" : "Value " + game.peaceValue(game.states[i - 1]) + (P.holders.get(i) ? " · won by " + game.nations[P.holders.get(i).victor].name : "");
    h.querySelector("button").addEventListener("click", closePeaceMenu);
    const row = (label, q, act, why = "") => {
      const b = document.createElement("button"); b.type = "button"; b.className = "pcx-act";
      const cur = peaceDraft.get(i), on = q && cur && cur.type === q.type && cur.ideology === q.ideology;
      b.innerHTML = "<span></span><b></b>"; b.querySelector("span").textContent = label; b.querySelector("b").textContent = q ? Math.round(q.price) : "-";
      const room = q && q.room !== undefined ? q.room : wallet;
      b.disabled = locked || !q || (!on && q.price > room + 0.5);
      if (on) b.classList.add("on");
      b.addEventListener("click", () => on ? peaceBid(i, null) : act());
      b.addEventListener("mouseenter", () => peaceTip(b, q, q ? (q.price > room + 0.5 ? "Not enough points: " + Math.round(room) + " left" : "") : why));
      b.addEventListener("mouseleave", () => { $("pc-tip").hidden = true; });
      m.appendChild(b);
    };
    if (i === GOV) for (const id of ["democratic", "fascist", "communist", "nonaligned"]) { if (id === L.ideology) continue; const q = (o.government || []).find(g => g.ideology === id); row("Make it " + IDEO_WORD[id], q, () => peaceBid(GOV, "government", id), q ? "" : "Nothing left to govern"); }
    else {
      const to = o.to >= 0 ? game.nations[o.to].name : "";
      row("Take state", o.take, () => peaceBid(i, "take"));
      row("Puppet " + L.name, o.puppet, () => peaceBid(i, "puppet"), "A subject is made of " + L.name + "'s own land");
      row(to ? "Liberate " + to : "Liberate", o.liberate, () => peaceBid(i, "liberate"), to ? "Not open to you" : "No other people lives here to set free");
      row(to ? to + " as our subject" : "Liberate as subject", o.liberate_puppet, () => peaceBid(i, "liberate_puppet"), to ? "Not open to you" : "No other people lives here to set free");
      // annex all: every state of the beaten nation, taken
      const all = game.nations[c.loser].states.map(s => s.index).filter(k => { const hh = P.holders.get(k); return !(hh && hh.victor === me && hh.type === "take"); });
      const prices = all.map(k => P.priceFor(me, k, "take")).filter(p => p !== null), sum = prices.reduce((a, p) => a + p, 0);
      const gq = game.peaceOptions(GOV).government || [], govBid = peaceDraft.has(GOV) ? P.priceFor(me, GOV, "government", peaceDraft.get(GOV).ideology) ?? 0 : 0;
      row("Annex all of " + L.name, prices.length ? { type: "annex", price: sum, room: P.victor(me).wallet - govBid, why: [["Every state of " + L.name + " (" + prices.length + "), taken", sum]] } : null, () => peaceBid(i, "annex"));
      row("Change government...", gq.length ? { type: "gov", price: Math.min(...gq.map(g => g.price)), why: [["The cheapest new government", Math.min(...gq.map(g => g.price))]] } : null, () => openPeaceMenu(GOV, x, y), gq.length ? "" : "Nothing left to govern");
    }
    m.hidden = false;
    const w = m.offsetWidth, hh = m.offsetHeight;
    m.style.left = Math.max(8, Math.min(innerWidth - w - 8, x + 14)) + "px";
    m.style.top = Math.max(100, Math.min(innerHeight - hh - 8, y - 20)) + "px";
    paintFlags(m); map.setStateHighlight(peaceSel);
  }
  function peaceTip(el, q, why) {
    const t = $("pc-tip"); t.textContent = "";
    const add = (a, b, cls) => { const r = document.createElement("div"); if (cls) r.className = cls; const x = document.createElement("span"), y = document.createElement("b"); x.textContent = a; y.textContent = b; r.append(x, y); t.appendChild(r); };
    if (q && q.why) for (const [label, k] of q.why) add(label, k >= 5 ? Math.round(k) : "x" + (Math.round(k * 100) / 100));
    if (q) add("Price", Math.round(q.price) + " pts", "sum");
    if (why) { const r = document.createElement("p"); r.textContent = why; t.appendChild(r); }
    if (!t.childNodes.length) return;
    t.hidden = false;
    const r = el.getBoundingClientRect(), w = t.offsetWidth;
    t.style.left = (r.right + 8 + w < innerWidth ? r.right + 8 : r.left - w - 8) + "px"; t.style.top = Math.max(4, Math.min(innerHeight - t.offsetHeight - 4, r.top)) + "px";
  }
  const onTable = (c, i) => !!i && game.states[i - 1].owner === c.loser && c.states.includes(i);
  function peaceClick(i, x, y, inspect = false) {
    const c = game.conference; if (!c) return;
    if (!inspect && peaceMode !== "inspect" && atTable()) { closePeaceMenu(); if (onTable(c, i)) peaceQuick(i, x, y); else if (i) peaceToast("Not on the table", x, y); return; }
    if (!onTable(c, i)) { closePeaceMenu(); return; }
    openPeaceMenu(i, x, y);
  }
  const peaceIdeos = L => ["democratic", "fascist", "communist", "nonaligned"].filter(id => id !== L.ideology);
  // the quick demand on a state: { label, price (null: not open), on (our bid already: a click withdraws), why, apply }
  function peaceQuote(i) {
    const c = game.conference, P = c.peace, me = game.player.id, L = game.nations[c.loser], mode = peaceMode;
    const paid = k => peaceDraft.has(k) ? P.priceFor(me, k, peaceDraft.get(k).type, peaceDraft.get(k).ideology) ?? 0 : 0; // (a bid replaced is refunded)
    const room = (P.victor(me) ? P.victor(me).wallet : 0) - peaceSpend();
    const out = (label, price, on, refund, why, apply) => {
      if (price !== null && !on && price > room + refund + 0.5) return { label, price, on, why: "Not enough points: " + Math.round(room + refund) + " left", apply: null };
      return { label, price, on, why, apply: price === null ? null : apply };
    };
    if (mode === "annex") {
      const all = L.states.map(s => s.index).filter(k => { const h = P.holders.get(k); return !(h && h.victor === me && h.type === "take") && P.priceFor(me, k, "take") !== null; });
      const on = all.length > 0 && all.every(k => peaceDraft.get(k)?.type === "take");
      const sum = all.reduce((a, k) => a + P.priceFor(me, k, "take"), 0), refund = all.reduce((a, k) => a + paid(k), 0);
      return out("Annex all of " + L.name + " (" + all.length + " states)", all.length ? sum : null, on, refund, all.length ? "" : "Nothing left to annex",
        () => { for (const k of all) { if (on) peaceDraft.delete(k); else peaceDraft.set(k, { type: "take" }); } });
    }
    if (mode === "government") {
      const ideo = peaceIdeo || peaceIdeos(L)[0], cur = peaceDraft.get(GOV), on = !!cur && cur.ideology === ideo;
      const price = P.priceFor(me, GOV, "government", ideo);
      return out("A " + IDEO_WORD[ideo] + " government", price, on, paid(GOV), price === null ? "Nothing left to govern" : "",
        () => { if (on) peaceDraft.delete(GOV); else peaceDraft.set(GOV, { type: "government", ideology: ideo }); });
    }
    const cur = peaceDraft.get(i), on = !!cur && cur.type === mode, h = P.holders.get(i), mineNow = !!h && h.victor === me && h.type === mode;
    const price = mineNow ? null : P.priceFor(me, i, mode);
    const to = mode.startsWith("liberate") ? (game.peaceOptions(i) || {}).to ?? -1 : -1;
    const label = { take: "Take", puppet: "Puppet " + L.name, liberate: to >= 0 ? "Liberate " + game.nations[to].name : "Liberate", liberate_puppet: to >= 0 ? game.nations[to].name + " as our subject" : "Liberate as subject" }[mode];
    const why = mineNow ? "Already yours" : price !== null ? "" : mode === "take" ? "You cannot take this state" : mode === "puppet" ? "A subject is made of " + L.name + "'s own land" : to >= 0 ? "Not open to you" : "No other people lives here to set free";
    return out(label, price, on, paid(i), why, () => { if (on) peaceDraft.delete(i); else peaceDraft.set(i, { type: mode }); });
  }
  // a quick click: the demand goes in (or is withdrawn) at once; when it can't, the reason by the pointer. paint: the
  // stroke's direction (true: asking, false: withdrawing) - states already that way are passed over
  function peaceQuick(i, x, y, paint = null) {
    const c = game.conference; if (!c) return null;
    if ((c.ready || []).includes(game.player.id)) { peaceToast("Your bids are in for this round", x, y); return null; }
    const q = peaceQuote(i);
    if (paint !== null && q.on === paint) return null;
    if (!q.apply) { peaceToast((q.why || "Not possible") + (q.price !== null && !q.on ? " - needs " + Math.round(q.price) : ""), x, y, i); return null; }
    const asking = !q.on;
    q.apply(); peaceSay("");
    if (!peaceSend()) { peaceToast($("pc-hint").textContent || "Refused", x, y, i); return null; }
    showHover({ clientX: x, clientY: y });
    return asking;
  }
  function peaceToast(msg, x, y, i = 0) {
    const t = $("pc-toast"); t.textContent = msg; t.hidden = false;
    t.style.left = Math.max(8, Math.min(innerWidth - t.offsetWidth - 8, x + 14)) + "px"; t.style.top = Math.max(8, Math.min(innerHeight - t.offsetHeight - 8, y + 18)) + "px";
    t.classList.remove("shake"); void t.offsetWidth; t.classList.add("shake");
    app.sfx.error?.();
    if (i) map.setStateHighlight(i); // (the state flashes)
    clearTimeout(peaceToastT); peaceToastT = setTimeout(() => { t.hidden = true; if (i) map.setStateHighlight(peaceSel || 0); }, 1500);
  }
  function setPeaceMode(mode) {
    const c = game.conference; if (!c) return;
    const ideos = peaceIdeos(game.nations[c.loser]);
    if (mode === "government") peaceIdeo = peaceMode === "government" && ideos.includes(peaceIdeo) ? ideos[(ideos.indexOf(peaceIdeo) + 1) % ideos.length] : ideos.includes(peaceIdeo) ? peaceIdeo : ideos[0];
    peaceMode = mode; closePeaceMenu(); app.sfx.click?.(); renderPeaceModes(); hideHover();
  }
  function renderPeaceModes() {
    const c = game.conference; if (!c) return;
    for (const b of $("pc-modes").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.act === peaceMode));
    const box = $("pc-ideo"); box.hidden = peaceMode !== "government"; box.textContent = "";
    if (peaceMode === "government") for (const id of peaceIdeos(game.nations[c.loser])) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = IDEO_WORD[id]; b.setAttribute("aria-pressed", String(id === peaceIdeo));
      b.addEventListener("click", () => { peaceIdeo = id; renderPeaceModes(); }); box.appendChild(b);
    }
    $("c-peace").classList.toggle("quick", peaceMode !== "inspect");
  }
  $("pc-modes").addEventListener("click", e => { const b = e.target.closest("button[data-act]"); if (b) setPeaceMode(b.dataset.act); });
  $("c-peace").addEventListener("pointerover", e => { if (e.target !== $("c-peace")) hideHover(); }); // (a panel, not the map)
  $("pc-preview").addEventListener("click", () => { peacePrev = !peacePrev; app.sfx.click?.(); renderPeace(); });
  // Done: our bids stand; the round is settled once every human victor is done (one player: at once)
  $("pc-sign").addEventListener("click", () => {
    const c = game.conference; if (!c) return;
    closePeaceMenu();
    const r = game.peaceTurn(); // (our bids are in already)
    app.sfx.stamp?.();
    if (r.waiting) { peaceSig = peaceKey(); renderPeace(); return; } // (multiplayer: the others' bids are awaited)
    peaceDraft.clear(); peaceSay("");
    if (r.finished || !game.conference) closePeace(c); else renderPeace();
  });
  // sign and leave: what we won so far stands; the others finish the conference
  $("pc-none").addEventListener("click", () => {
    const c = game.conference; if (!c) return;
    game.peaceLeave(); peaceDraft.clear(); app.sfx.stamp?.();
    closePeace(c);
  });
  function closePeace(c) {
    if (peaceWatch) { clearInterval(peaceWatch); peaceWatch = 0; }
    closePeaceMenu(); hideHover();
    $("c-peace").hidden = true; document.body.classList.remove("peace-on"); map.setStateHighlight(0); map.setStateOverlay(null);
    // the beaten government answers, in its own words
    if (window.PPDiplomat && window.PPDiplomat.state !== "offline") receiveLetter({ actor: c.loser, purpose: "accepting the harsh terms of the peace that ends your war with them - bitterly, with dignity, and with a warning that history is long", text: game.nations[c.loser].name + " signs the peace" });
    renderBar(); paintUnits(); paintMode();
    peaceCard(c);
  }
  // the treaty, in a card: who got what (read from the map as it now is - the same on every copy)
  function peaceCard(c) {
    const L = game.nations[c.loser], by = new Map(), card = $("pc-card"), body = $("pc-card-body");
    if (game.conference && game.conference.loser === c.loser) { if (notes.length) $("c-note").hidden = false; return; } // (we left; the others still sit)
    for (const i of c.states) { const o = game.states[i - 1].owner; if (!by.has(o)) by.set(o, []); by.get(o).push(i); }
    const best = c.states.slice().sort((a, b) => game.peaceValue(game.states[b - 1]) - game.peaceValue(game.states[a - 1]))[0];
    $("pc-card-h").textContent = "The Treaty of " + (best ? stName(best) : L.name);
    body.textContent = "";
    const line = (id, what, list) => {
      const li = document.createElement("li"); li.style.setProperty("--nc", colourOf(id));
      li.innerHTML = flagI(id) + "<div><b></b><span></span></div>";
      li.querySelector("b").textContent = game.nations[id].name + " " + what;
      li.querySelector("span").textContent = list && list.length ? list.map(stName).join(", ") : "";
      body.appendChild(li);
    };
    for (const [o, list] of [...by].sort((a, b) => b[1].length - a[1].length)) {
      if (o === c.loser) continue;
      const n = list.length + (list.length === 1 ? " state" : " states"), lord = game.nations[o].overlord;
      if (c.victors.includes(o)) line(o, "annexes " + n, list);
      else line(o, "is set free with " + n + (lord >= 0 && game.nations[lord] ? ", a subject of " + game.nations[lord].name : ""), list);
    }
    if (by.has(c.loser)) line(c.loser, "keeps " + by.get(c.loser).length + " states" + (L.overlord >= 0 && L.overlord !== peaceStart?.overlord && game.nations[L.overlord] ? " as a subject of " + game.nations[L.overlord].name : ""), by.get(c.loser));
    else line(c.loser, "ceases to exist" + (L.exile ? " (its government flees abroad)" : ""), []);
    if (peaceStart && peaceStart.loser === c.loser && L.ideology !== peaceStart.ideology && L.states.length) line(c.loser, "gets a " + IDEO_WORD[L.ideology] + " government", []);
    paintFlags(body);
    card.hidden = false; $("pc-card-ok").focus({ preventScroll: true });
  }
  $("pc-card-ok").addEventListener("click", () => { $("pc-card").hidden = true; if (notes.length) $("c-note").hidden = false; });

  // ---------- map modes: political (the usual), army (who holds the land), air (who holds the sky), navy (the seas),
  // weather, supply, resistance, population, industry and factions. Each has a legend above the switcher and a hover readout.
  const MODES = ["political", "army", "air", "navy", "weather", "supply", "resistance", "population", "industry", "factions"];
  // the modes that colour the map themselves (they keep their colours while other screens open and shut)
  const OVERLAY_MODES = new Set(["army", "air", "navy", "supply", "resistance", "population", "industry", "factions"]);
  let mapMode = "political", armyDirty = false;
  const modeBtn = m => document.querySelector('#c-modes [data-mode="' + m + '"]');
  const modeOn = m => { const b = modeBtn(m); return !!b && !b.hidden; };
  function setMapMode(m) {
    if (!modeOn(m)) m = "political";
    const was = mapMode;
    mapMode = m;
    document.querySelectorAll("#c-modes [data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
    $("cm-name").textContent = modeBtn(m).getAttribute("aria-label");
    // the Air force and Navy screens belong to their map modes: leaving the mode puts the screen away
    if (was === "air" && m !== "air" && airOpen()) setAirTab(false);
    if (was === "navy" && m !== "navy" && navyOpen()) setNavyTab(false);
    renderLegend(); hoverKey = ""; $("cm-hover").hidden = true;
    if (game) { const now = game.clock.now(); lastModePaint = now.year * 372 + now.month * 31 + now.day; }
    paintMode(); paintUnits();
  }
  function nextMode() { let i = MODES.indexOf(mapMode); for (let k = 0; k < MODES.length; k++) { i = (i + 1) % MODES.length; if (modeOn(MODES[i])) return MODES[i]; } return "political"; }

  // the colours, one set per mode ([r, g, b, a]; eight numbers = stripes of two colours)
  const SIDE = { own: [70, 140, 235, 175], ally: [60, 195, 190, 165], enemy: [222, 58, 44, 180], neutral: [112, 116, 120, 210] }; // neutral greys out the country colours, so no nation reads as a side
  const FIGHT = [255, 196, 60, 230]; // a battle: amber stripes over whoever holds the province
  const SKY = { ours: [70, 150, 240, 165], theirs: [222, 60, 44, 170], mixed: [240, 180, 40, 175], empty: [104, 112, 122, 200] }; // grey where nobody flies (no country colours to confuse with the sides)
  const SEA = { ours: [60, 140, 240, 170], theirs: [222, 56, 44, 175], mixed: [240, 180, 40, 180], empty: [70, 95, 120, 70], raid: [196, 80, 230, 220] };
  const POP_STEPS = [250e3, 1e6, 2.5e6, 5e6, 10e6];
  const POP_COL = [[236, 228, 252, 190], [205, 186, 244, 200], [170, 138, 230, 205], [136, 94, 212, 210], [104, 58, 186, 215], [74, 30, 148, 220]];
  const IND_STEPS = [1, 3, 6, 11, 21];
  const IND_COL = [[96, 100, 106, 205], [255, 236, 160, 195], [250, 206, 100, 205], [242, 160, 48, 210], [222, 108, 28, 215], [178, 58, 18, 220]];
  // factions: the usual blocs keep their colours (Allies blue, Axis red-brown, Comintern red, Japan's sphere gold);
  // any other faction gets one of its own; countries in none are grey; subjects stripe their overlord's colour
  const BLOC = { allies: [62, 124, 228, 210], axis: [120, 52, 34, 220], comintern: [214, 38, 38, 210], sphere: [232, 186, 46, 215] };
  const FAC_NONE = [118, 122, 128, 200];
  const FAC_MORE = [[38, 178, 158], [150, 88, 214], [96, 186, 64], [240, 128, 36], [228, 96, 178], [84, 200, 232], [168, 168, 56], [196, 120, 92]].map(c => c.concat([210]));
  const hexColour = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) || 0).concat([215]);
  const lighter = c => c.slice(0, 3).map(x => Math.round(x + (255 - x) * 0.45)).concat([c[3]]);
  // each living faction (with members) and its colour, in founding order
  function factionColours() {
    const live = game.factions.filter(f => f.members.length).sort((a, b) => a.id - b.id), out = new Map(), used = new Set();
    const blocOf = f => {
      const n = f.name || "", L = game.nations[f.leader] || {};
      if (/allies/i.test(n)) return "allies";
      if (/comintern/i.test(n) && !/anti/i.test(n)) return "comintern";
      if (/axis|steel|anti-comintern/i.test(n)) return "axis";
      if (/prosperity|sphere/i.test(n) || L.tag === "JAP") return "sphere";
      return { democratic: "allies", communist: "comintern", fascist: "axis" }[L.ideology] || null;
    };
    for (const f of live) if (f.color) out.set(f, hexColour(f.color)); // a colour its founder chose
    for (const f of live) { if (out.has(f)) continue; const b = blocOf(f); if (b && !used.has(b)) { used.add(b); out.set(f, BLOC[b]); } }
    for (const f of live) {
      if (out.has(f)) continue;
      let k = f.id % FAC_MORE.length; for (let t = 0; t < FAC_MORE.length && used.has("m" + k); t++) k = (k + 1) % FAC_MORE.length;
      used.add("m" + k); out.set(f, FAC_MORE[k]);
    }
    return out;
  }
  // the faction a nation counts with: its own, or else its overlord's; and whether it is a subject
  function factionSide(o) {
    const n = game.nations[o], lord = n && n.overlord != null && n.overlord >= 0 && n.overlord !== o ? n.overlord : -1;
    return { f: game.factionOf(o) || (lord >= 0 ? game.factionOf(lord) : null), lord };
  }
  let facSig = "";
  const facSignature = () => game.factions.map(f => f.id + ":" + f.leader + ":" + f.members.join(".") + ":" + (f.color || "") + ":" + f.name).join("|") + "/" + game.nations.map(n => n.overlord ?? "").join(",");
  function factionLegend() {
    const cols = factionColours(), mine = game.factionOf(game.player.id), rows = [];
    const subjects = f => game.nations.filter(n => n.states.length && !game.factionOf(n.id) && n.overlord != null && n.overlord >= 0 && f.members.includes(n.overlord)).length;
    for (const [f, c] of cols) {
      const L = game.nations[f.leader], sub = subjects(f), count = f.members.length + sub;
      rows.push({ c, label: (f === mine ? "★ " : "") + f.name + (f === mine ? " (yours)" : ""), mine: f === mine,
        sub: (L ? L.name : "?") + " leads · " + count + " member" + (count === 1 ? "" : "s") });
    }
    rows.push(sw(FAC_NONE, "No faction"));
    rows.push(sw(BLOC.allies, "Subject (striped)", lighter(BLOC.allies)));
    return { h: "Factions", rows, foot: rows.length > 3 ? "" : "No alliances yet" };
  }
  function paintFactionMode() {
    const cols = factionColours(), colours = new Map(), memo = new Map();
    const tint = o => {
      if (memo.has(o)) return memo.get(o);
      const { f, lord } = factionSide(o), c = f ? cols.get(f) || FAC_NONE : FAC_NONE, t = lord >= 0 && f ? c.concat(lighter(c)) : c;
      memo.set(o, t); return t;
    };
    game.states.forEach((s, i) => { if (s.owner >= 0) colours.set(i + 1, tint(s.owner)); });
    map.setStateOverlay(colours);
    const sig = facSignature(); if (sig !== facSig) { facSig = sig; renderLegend(); }
  }
  const stepOf = (v, steps) => { let k = 0; while (k < steps.length && v >= steps[k]) k++; return k; };
  const rgba = c => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + Math.max(0.55, c[3] / 255).toFixed(2) + ")";
  const sw = (c, label, c2) => ({ c, c2, label });
  const LEGENDS = {
    army: { h: "Who holds the land", rows: [sw(SIDE.own, "Ours"), sw(SIDE.ally, "Allies"), sw(SIDE.enemy, "Enemy"), sw(SIDE.neutral, "Neutral"), sw(SIDE.enemy, "Battle (striped)", FIGHT)] },
    air: { h: "Who holds the sky", rows: [sw(SKY.ours, "Our side rules the air"), sw(SKY.mixed, "Contested", SKY.ours), sw(SKY.theirs, "Enemy rules the air"), sw(SKY.empty, "Nobody flies")], foot: "Counters: the wings in each zone. Click your wings to send them." },
    navy: { h: "Who commands the seas", rows: [sw(SEA.ours, "Our fleets"), sw(SEA.mixed, "Contested"), sw(SEA.theirs, "Enemy fleets"), sw(SEA.empty, "No warships"), sw(SEA.empty, "Raiders sink convoys", SEA.raid)] },
    weather: { h: "Today's weather", rows: [{ glyph: "#6b4a2a", label: "Brown square: mud (slow marches)" }, { glyph: "#e8f2ff", label: "Snow and blizzards" }, { glyph: "#3a5a90", label: "Storms" }] },
    supply: { h: "Supply", rows: [sw([50, 220, 60, 200], "Well supplied"), sw([135, 140, 60, 200], "Stretched"), sw([220, 60, 60, 200], "Out of supply")], foot: "Dashed lines: railways" },
    resistance: { h: "Resistance", rows: [sw([200, 40, 30, 90], "Some unrest"), sw([200, 40, 30, 220], "Open revolt")] },
    population: { h: "People per state", rows: ["Under 250K", "250K - 1M", "1M - 2.5M", "2.5M - 5M", "5M - 10M", "Over 10M"].map((l, i) => sw(POP_COL[i], l)) },
    industry: { h: "Factories per state", rows: ["None", "1 - 2", "3 - 5", "6 - 10", "11 - 20", "21 and more"].map((l, i) => sw(IND_COL[i], l)), foot: "Civil + military + dockyards" },
  };
  function renderLegend() {
    const L = mapMode === "factions" && game ? factionLegend() : LEGENDS[mapMode], box = $("cm-legend");
    box.hidden = !L; box.textContent = ""; box.className = "cm-legend cm-l-" + mapMode;
    if (!L) return;
    const h = document.createElement("b"); h.className = "cm-lh"; h.textContent = L.h; box.appendChild(h);
    for (const r of L.rows) {
      const row = document.createElement("span"); row.className = "cm-lrow";
      const s = document.createElement("i"); s.className = "cm-sw";
      if (r.glyph) { s.classList.add("glyph"); s.style.background = r.glyph; }
      else if (r.c2) s.style.background = "repeating-linear-gradient(135deg," + rgba(r.c) + " 0 3px," + rgba(r.c2) + " 3px 6px)";
      else s.style.background = rgba(r.c);
      const t = document.createElement("span"); t.textContent = r.label;
      if (r.sub) { const d = document.createElement("small"); d.textContent = r.sub; t.appendChild(d); row.classList.add("two"); }
      if (r.mine) row.classList.add("mine");
      row.append(s, t); box.appendChild(row);
    }
    if (L.foot) { const f = document.createElement("span"); f.className = "cm-foot"; f.textContent = L.foot; box.appendChild(f); }
  }

  // diplomacy view: every country tinted by how it feels about you (green friendly, grey neutral, red hostile),
  // your alliance blue, your enemies dark red, yourself gold; the country you have open stands out
  function paintDiploMap() {
    if (!game || !diploOpen()) return;
    const D = game.diplomacy, me = game.player.id, myFac = game.factionOf(me), colours = new Map(), memo = new Map();
    const tint = o => {
      if (memo.has(o)) return memo.get(o);
      let c;
      if (o === me) c = [232, 200, 120, 200];
      else if (game.atWarWith(me, o)) c = [140, 18, 18, 210];
      else if (myFac && game.factionOf(o) === myFac) c = [74, 120, 200, 185];
      else { const v = Math.max(-100, Math.min(100, D.opinion(o, me))) / 100, k = Math.abs(v), to = v >= 0 ? [63, 154, 72] : [192, 57, 43];
        c = [0, 1, 2].map(j => Math.round(140 + (to[j] - 140) * Math.min(1, 0.35 + k * 2))).concat([225]); }
      if (Math.abs(D.opinion(o, me)) < 5 && o !== me && !game.atWarWith(me, o) && !(myFac && game.factionOf(o) === myFac)) c = [140, 140, 128, 225];
      if (o === dpWith) c = c.slice(0, 3).map(x => Math.min(255, x + 45)).concat([235]);
      memo.set(o, c); return c;
    };
    game.states.forEach((st, i) => { if (st.owner >= 0) colours.set(i + 1, tint(st.owner)); });
    map.setStateOverlay(colours);
  }
  function paintMode() {
    if (!game) return;
    if (peaceOpen()) { paintPeace(); return; } // the conference's own colours
    if (diploOpen()) { map.setWeather([]); map.setRails([]); paintDiploMap(); return; } // how each country feels about you
    const A = game.army, G = A && A.graph, W = game.weather;
    if (mapMode === "weather" && W && G && G.zones) {
      map.setWeather(G.zones.map((z, i) => { const w = W.today(i + 1), ll = map.lonLatOf(z.centre[0], z.centre[1]); return { lon: ll[0], lat: ll[1], sky: w.sky, mud: w.mud }; }));
    } else map.setWeather([]);
    if (building()) { map.setRails([]); return; } // the construction screen has its own colours
    armyDirty = false;
    if (mapMode === "supply" && G && G.provinces) {
      const me = game.player.id, colours = new Map(), rails = [];
      for (let p = 1; p <= A.provinces; p++) {
        if (A.provCtrl(p) !== me && !A.friendly(me, p)) continue;
        const f = A.logistics(me, p);
        colours.set(p, [Math.round(220 - 170 * f), Math.round(60 + 160 * f), 60, 150]);
      }
      if (G.rail) for (let p = 1; p <= A.provinces; p++) if (G.rail[p]) for (const q of G.adj[p]) if (q > p && G.rail[q]) {
        const a = map.lonLatOf(G.centre[p][0], G.centre[p][1]), b = map.lonLatOf(G.centre[q][0], G.centre[q][1]);
        if (Math.abs(a[0] - b[0]) < 30) rails.push([a[0], a[1], b[0], b[1]]);
      }
      map.setProvinceOverlay(colours); map.setRails(rails);
      return;
    }
    map.setRails([]);
    if (mapMode === "resistance" && game.occupation) {
      // red where people resist whoever holds them
      const colours = new Map();
      for (const [i, v] of game.occupation.resistance) if (v > 1) colours.set(i, [200, 40, 30, Math.round(40 + v * 1.8)]);
      map.setStateOverlay(colours);
    } else if (mapMode === "army" && A) paintArmyMode();
    else if (mapMode === "air" && game.air && G && G.zoneOf && map.hasProvinces()) paintAirMode();
    else if (mapMode === "navy" && game.navy && G && G.regionOf && map.hasProvinces()) paintNavyMode();
    else if (mapMode === "factions") paintFactionMode();
    else if (mapMode === "population" || mapMode === "industry") {
      const colours = new Map(), pop = mapMode === "population";
      game.states.forEach((s, i) => { if (s.owner < 0) return; colours.set(i + 1, pop ? POP_COL[stepOf(s.manpower || 0, POP_STEPS)] : IND_COL[stepOf(factoriesIn(s), IND_STEPS)]); });
      map.setStateOverlay(colours);
    } else map.setStateOverlay(null);
  }
  const factoriesIn = s => game.hasIndustry ? (s.civ || 0) + (s.mil || 0) + (s.dock || 0) : 0;
  // which side a nation is on, seen from the player
  function sideOf(o) {
    const me = game.player.id;
    return o === me ? "own" : game.allies(me).has(o) ? "ally" : o >= 0 && game.army.enemies(me, o) ? "enemy" : "neutral";
  }
  // army: every province in the colour of the side that holds it; battles striped amber
  function paintArmyMode() {
    const A = game.army, G = A.graph, colours = new Map(), memo = new Map();
    const tint = o => { let c = memo.get(o); if (!c) { c = SIDE[sideOf(o)]; memo.set(o, c); } return c; };
    if (G && G.provinces && map.hasProvinces()) {
      for (let p = 1; p <= A.provinces; p++) { const o = A.provCtrl(p); if (o >= 0) colours.set(p, tint(o)); }
      for (const p of A.battles.keys()) colours.set(p, (colours.get(p) || SIDE.neutral).slice(0, 4).concat(FIGHT));
      map.setProvinceOverlay(colours);
    } else {
      game.states.forEach((s, i) => { const o = A.ctrlOf(i + 1); if (o >= 0) colours.set(i + 1, tint(o)); });
      for (const p of A.battles.keys()) { const s = A.stateOf(p); colours.set(s, (colours.get(s) || SIDE.neutral).slice(0, 4).concat(FIGHT)); }
      map.setStateOverlay(colours);
    }
  }
  // who flies over air zone z (land z > 0, sea z < 0): our side's and the enemy's wings, and the share of the sky
  function skyOf(z) {
    const AIR = game.air, me = game.player.id;
    let ours = 0, theirs = 0, mine = 0, planes = 0;
    for (const w of AIR.wings) {
      if (w.zone !== z) continue;
      if (w.owner === me) { mine++; planes += AIR.planes(w); }
      if (w.mission === "rest") continue;
      const s = sideOf(w.owner); if (s === "own" || s === "ally") ours++; else if (s === "enemy") theirs++;
    }
    return { ours, theirs, mine, planes, share: AIR.superiority(z, me) };
  }
  const skyColour = k => !k.ours && !k.theirs ? SKY.empty : k.share >= 0.6 ? SKY.ours : k.share <= 0.4 ? SKY.theirs : SKY.mixed.concat(SKY.ours);
  function paintAirMode() {
    const G = game.army.graph, colours = new Map(), zc = new Map();
    const col = z => { let c = zc.get(z); if (!c) { c = skyColour(skyOf(z)); zc.set(z, c); } return c; };
    for (let p = 1; p <= game.army.provinces; p++) { const z = G.zoneOf[p]; if (z) colours.set(p, col(z)); }
    (G.regions || []).forEach((g, k) => { const c = col(-(k + 1)); for (const p of g.provs) colours.set(p, c); });
    map.setProvinceOverlay(colours);
  }
  // navy: each sea by who commands it; raiders' hunting grounds striped violet
  function seaOf(r) {
    const N = game.navy, me = game.player.id, { mine, theirs } = N.presence(r, me);
    const fleets = N.fleets.filter(f => f.owner === me && f.region === r);
    return { mine, theirs, raid: N.raidLoss(r, me), fleets: fleets.length, inPort: fleets.filter(f => f.mission === "port").length, ships: Math.round(fleets.reduce((a, f) => a + N.shipStats(f).ships, 0)), battle: !!(N.battles && N.battles.get(r)) };
  }
  function seaColour(s) {
    const c = !s.mine && !s.theirs ? SEA.empty : s.mine / (s.mine + s.theirs) >= 0.6 ? SEA.ours : s.theirs / (s.mine + s.theirs) >= 0.6 ? SEA.theirs : SEA.mixed;
    return s.raid >= 0.05 ? c.concat(SEA.raid) : c;
  }
  function paintNavyMode() {
    const G = game.army.graph, colours = new Map();
    (G.regions || []).forEach((g, k) => { const c = seaColour(seaOf(k + 1)); for (const p of g.provs) colours.set(p, c); });
    map.setProvinceOverlay(colours);
  }
  document.querySelectorAll("#c-modes [data-mode]").forEach(b => b.addEventListener("click", () => {
    app.sfx.click?.();
    const m = b.dataset.mode;
    // Air and Navy: the mode opens its screen; a second click puts the screen away (the colours stay)
    if (m === "air") { if (mapMode === "air") setAirTab(!airOpen()); else { setMapMode("air"); setAirTab(true); } return; }
    if (m === "navy") { if (mapMode === "navy") setNavyTab(!navyOpen()); else { setMapMode("navy"); setNavyTab(true); } return; }
    setMapMode(m);
  }));

  // what the map mode says about the place under the pointer (a small card beside it)
  let hoverKey = "";
  function hoverInfo(x, y) {
    const A = game.army, G = A && A.graph, me = game.player.id, provs = G && G.provinces && map.hasProvinces();
    const s = map.stateAt(x, y), st = s ? game.states[s - 1] : null;
    const nat = o => (o >= 0 && game.nations[o] ? game.nations[o].name : "Nobody");
    const SIDE_WORD = { own: "ours", ally: "an ally", enemy: "the enemy", neutral: "neutral" };
    if (mapMode === "population" || mapMode === "industry") {
      if (!st || st.owner < 0) return null;
      if (mapMode === "population") return { key: "s" + s, h: stName(s), lines: [big(st.manpower || 0) + " people", "Held by " + nat(A ? A.ctrlOf(s) : st.owner)] };
      if (!game.hasIndustry) return { key: "s" + s, h: stName(s), lines: ["No factory data on this map"] };
      return { key: "s" + s + ":" + factoriesIn(st), h: stName(s), lines: [(st.civ || 0) + "  Civil factories", (st.mil || 0) + "  Military factories", (st.dock || 0) + "  Dockyards", "Total " + factoriesIn(st)] };
    }
    if (mapMode === "factions") {
      if (!st || st.owner < 0) return null;
      const o = st.owner, { f, lord } = factionSide(o), L = f ? game.nations[f.leader] : null;
      const lines = [nat(o) + (o === me ? " (you)" : "")];
      if (lord >= 0) lines.push("Subject of " + nat(lord));
      lines.push(f ? "Faction: " + f.name + (f === game.factionOf(me) ? " (yours)" : "") : "In no faction");
      if (L) lines.push("Led by " + L.name);
      if (o !== me) lines.push(game.atWarWith(me, o) ? "At war with you" : "At peace with you");
      return { key: "f" + s + ":" + lines.join(), h: stName(s), lines };
    }
    if (mapMode === "army" && A) {
      const p = provs ? map.provinceAt(x, y) : s ? A.mainOf(s) : 0; if (!p) return null;
      const o = A.provCtrl(p), b = A.battles.get(p), here = A.divisions.filter(d => d.prov === p && !d.train);
      const lines = ["Held by " + nat(o) + " (" + SIDE_WORD[sideOf(o)] + ")"];
      if (here.length) lines.push(here.length + " division" + (here.length > 1 ? "s" : "") + " here");
      if (b) { const a = A.byId(b.attackers[0]), att = a ? sideOf(a.owner) : "neutral", sh = b.share ?? 0.5, ours = att === "own" || att === "ally" ? sh : 1 - sh; lines.push("Battle: " + Math.round(ours * 100) + "% going our way"); }
      return { key: "p" + p + ":" + lines.join(), h: pName(p), lines };
    }
    if ((mapMode === "air" || mapMode === "navy") && provs) {
      const p = map.provinceAt(x, y), sp = map.seaAt(x, y), r = sp && G.regionOf ? G.regionOf[sp] : 0;
      if (mapMode === "air" && game.air) {
        const z = p && G.zoneOf ? G.zoneOf[p] : r ? -r : 0; if (!z) return null;
        const k = skyOf(z), lines = [!k.ours && !k.theirs ? "Nobody flies here" : "Our side holds " + Math.round(k.share * 100) + "% of the sky"];
        if (k.theirs) lines.push(k.theirs + " enemy wing" + (k.theirs > 1 ? "s" : "") + " over it");
        if (k.mine) lines.push("Your wings: " + k.mine + " (" + Math.round(k.planes) + " aircraft)");
        return { key: "z" + z + ":" + lines.join(), h: game.air.zoneName(z), lines };
      }
      if (mapMode === "navy" && game.navy && r) {
        const k = seaOf(r), lines = [!k.mine && !k.theirs ? "No warships at sea here" : "Our side commands " + Math.round(k.mine / (k.mine + k.theirs) * 100) + "% of it"];
        if (k.raid >= 0.01) lines.push("Raiders sink " + Math.round(k.raid * 100) + "% of our convoys");
        if (k.fleets) lines.push("Your fleets: " + k.fleets + " (" + k.ships + " ships" + (k.inPort ? ", " + (k.inPort === k.fleets ? "" : k.inPort + " ") + "in port" : "") + ")");
        if (k.battle) lines.push("A sea battle is being fought");
        return { key: "r" + r + ":" + lines.join(), h: seaName(r), lines };
      }
      return null;
    }
    if (mapMode === "supply" && provs) {
      const p = map.provinceAt(x, y); if (!p || (A.provCtrl(p) !== me && !A.friendly(me, p))) return null;
      return { key: "p" + p, h: pName(p), lines: ["Supply " + Math.round(A.logistics(me, p) * 100) + "%"] };
    }
    if (mapMode === "resistance" && game.occupation && st) {
      const v = game.occupation.resistance.get(s) || 0; if (v <= 1) return null;
      return { key: "s" + s, h: stName(s), lines: ["Resistance " + Math.round(v) + "%"] };
    }
    if (mapMode === "weather" && game.weather && provs) {
      const p = map.provinceAt(x, y), z = p && G.zoneOf ? G.zoneOf[p] : 0; if (!z) return null;
      const w = game.weather.today(z);
      return { key: "w" + z, h: game.air ? game.air.zoneName(z) : stName(s), lines: [w.sky.charAt(0).toUpperCase() + w.sky.slice(1) + (w.mud ? ", mud" : "") + ", " + Math.round(w.t) + "°C"] };
    }
    return null;
  }
  function hideHover() { hoverKey = ""; $("cm-hover").hidden = true; }
  function showHover(e) {
    const card = $("cm-hover");
    if (!game || (mapMode === "political" && !peaceOpen()) || diploOpen() || building()) { hideHover(); return; }
    if (peaceOpen() && document.elementFromPoint(e.clientX, e.clientY) !== canvas) { hideHover(); return; } // (over the table's panels)
    const info = peaceOpen() ? peaceHoverInfo(e.clientX, e.clientY) : hoverInfo(e.clientX, e.clientY);
    if (!info) { hideHover(); return; }
    if (info.key !== hoverKey) {
      hoverKey = info.key; card.textContent = "";
      const h = document.createElement("b"); h.textContent = info.h; card.appendChild(h);
      for (const l of info.lines) {
        const row = document.createElement("span"), kv = l.match(/^(\d+)\s{2,}(.+)$/);
        if (kv) { row.className = "kv"; const k = document.createElement("span"), v = document.createElement("i"); k.textContent = kv[2]; v.textContent = kv[1]; row.append(k, v); }
        else { row.textContent = l; if (/^Total/.test(l)) row.className = "sum"; else if (/^(At war with you|Contested)/.test(l)) row.className = "war"; }
        card.appendChild(row);
      }
      card.className = "cm-hover cm-l-" + (peaceOpen() ? "peace" : mapMode);
    }
    card.hidden = false;
    const w = card.offsetWidth, h = card.offsetHeight;
    card.style.left = Math.max(4, Math.min(innerWidth - w - 6, e.clientX + 16)) + "px";
    card.style.top = Math.max(4, Math.min(innerHeight - h - 6, e.clientY + 16)) + "px";
  }

  // ---------- the air force: wings over land zones and seas ----------
  const airOpen = () => !$("c-air").hidden;
  const selWings = new Set();
  const AIRM = { superiority: "Superiority", cas: "Support", bomb: "Bomb", naval: "Naval", rest: "Rest" };
  function renderAir() {
    const A = game && game.air;
    $("cm-air").hidden = !A;
    if (!A || !airOpen()) return;
    const me = game.player.id, mine = A.wingsOf(me);
    $("aw-sum").textContent = mine.length ? mine.length + " wing" + (mine.length > 1 ? "s" : "") + " · " + Math.round(mine.reduce((a, w) => a + A.planes(w), 0)) + " aircraft" : "No aircraft";
    const ul = $("aw-list"), sig = mine.map(w => w.id + ":" + w.zone + ":" + w.mission + ":" + Math.round(w.org) + ":" + Math.round(A.planes(w)) + ":" + selWings.has(w.id) + ":" + Math.round(A.superiority(w.zone, me) * 20)).join("|");
    if (ul.dataset.sig === sig) return;
    ul.dataset.sig = sig; ul.textContent = "";
    if (!mine.length) { const li = document.createElement("li"); li.className = "pd-empty"; li.textContent = "No aircraft. Build fighters, dive bombers and bombers on the Production screen (E)."; ul.appendChild(li); }
    for (const w of mine) {
      const li = document.createElement("li"); li.className = "nv-fleet" + (selWings.has(w.id) ? " on" : "");
      const models = Object.entries(w.planes).filter(([, n]) => n >= 0.5).map(([id, n]) => Math.round(n) + " " + ((game.equipById.get(id) || {}).name || id)).join(" · ");
      const sky = A.superiority(w.zone, me);
      li.innerHTML = '<div class="nv-top"><b></b><span class="nv-where"></span></div><p class="nv-ships"></p><div class="nv-row"><i class="dp-bar nv-org" title="Organisation"><b></b></i><span class="nv-str"></span><span class="nv-miss"></span><button type="button" class="ds-btn nv-pick">Send...</button></div>';
      li.querySelector("b").textContent = w.name; li.querySelector(".nv-where").textContent = AIRM[w.mission] + " over " + A.zoneName(w.zone);
      li.querySelector(".nv-ships").textContent = models || "no aircraft";
      const ob = li.querySelector(".nv-org b"); ob.style.width = Math.round(w.org) + "%"; ob.style.background = "#4f9a3c";
      li.querySelector(".nv-str").textContent = "Sky " + Math.round(sky * 100) + "%";
      const box = li.querySelector(".nv-miss");
      for (const m of A.MISSIONS[w.type]) {
        const b = document.createElement("button"); b.type = "button"; b.className = "ds-btn nv-m" + (w.mission === m ? " ds-ok" : ""); b.textContent = AIRM[m];
        b.addEventListener("click", () => { const r = A.order(w, w.zone, m); if (!r.ok) telegram(r.why); delete ul.dataset.sig; renderAir(); paintUnits(); });
        box.appendChild(b);
      }
      li.querySelector(".nv-pick").addEventListener("click", () => { selWings.clear(); selWings.add(w.id); telegram("Click a land zone or a sea for the " + w.name); delete ul.dataset.sig; renderAir(); paintUnits(); });
      ul.appendChild(li);
    }
  }
  function setAirTab(open) {
    if (open) { closeOtherScreens("air"); closePanel(); }
    $("c-air").hidden = !open;
    $("cm-air").classList.toggle("open", open);
    if (open && mapMode !== "air") setMapMode("air"); // the Air force screen opens in its map mode
    paintUnits(); // aircraft are drawn only while this screen is open
    if (open) { delete $("aw-list").dataset.sig; renderAir(); app.sfx.page?.(); }
  }
  function selectWings(z, add) {
    const mine = game.air.wingsOf(game.player.id).filter(w => w.zone === z);
    if (!add) { selWings.clear(); selFleets.clear(); selected.clear(); renderUnitsPanel(); }
    for (const w of mine) selWings.add(w.id);
    app.sfx.click?.();
    if (!airOpen()) setAirTab(true); else { delete $("aw-list").dataset.sig; renderAir(); }
    telegram(mine.length + (mine.length === 1 ? " wing" : " wings") + " selected - click a land zone or a sea");
    paintUnits();
  }
  function flyTo(z) {
    const A = game.air; let ok = 0, why = "";
    for (const id of selWings) {
      const w = A.wings.find(x => x.id === id); if (!w) continue;
      // keep the mission if it suits the new zone, else the natural one there
      const fits = m => (m === "bomb" ? z > 0 : m === "naval" ? z < 0 : m === "cas" ? z > 0 : true);
      const m = w.mission !== "rest" && fits(w.mission) ? w.mission : w.type === "fighter" ? "superiority" : z < 0 ? "naval" : w.type === "bomber" ? "bomb" : "cas";
      const r = A.order(w, z, m); if (r.ok) ok++; else why = r.why;
    }
    if (ok) { app.sfx.stamp?.(); telegram((ok === 1 ? "The wing flies" : ok + " wings fly") + " over " + A.zoneName(z)); } else if (why) telegram(why);
    selWings.clear(); delete $("aw-list").dataset.sig; renderAir(); paintUnits();
    if (ok && mapMode === "air") paintMode(); // the sky's new colours
  }
  $("aw-close").addEventListener("click", () => { setAirTab(false); $("cm-air").focus(); });

  // ---------- diplomacy: talk to any government; proposals weighed by the rules, answered in character ----------
  const diploOpen = () => !$("c-diplo").hidden;
  let dpWith = -1, dpProp = null, dpBusy = false, dpListSig = "";
  const PROPS = {
    alliance: "Propose an alliance", join: "Ask to join their alliance", nap: "Non-aggression pact", access: "Ask for military access",
    call: "Call to arms against", plan: "Joint offensive against", peace: "Offer white peace", demand: "Demand the land you hold", cede: "Demand the land you claim",
  };
  const LEAN = { ACCEPT: ["Likely", "ok"], UNDECIDED: ["Persuadable", "maybe"], REFUSE: ["Unlikely", "no"] };
  function diploStatus() {
    const s = window.PPDiplomat ? window.PPDiplomat.state : "offline";
    $("dp-envoy-note").textContent = s === "ready" ? "" : " Envoys are off right now, so replies are short set phrases.";
    $("dp-status").innerHTML = s === "ready" ? '<b class="dp-on">Envoys on</b> leaders write back in their own words' : s === "offline" ? '<b class="dp-off">Envoys off</b> short set replies' : "Checking for envoys...";
    $("dp-status").dataset.tip = "Envoys - a local language model that writes each leader's replies. " + (s === "ready" ? "It is running." : "It is not running, so replies are short and fixed. Proposals still work the same way.");
  }
  function renderDiploList() {
    const D = game.diplomacy, me = game.player.id, q = ($("dp-search").value || "").trim().toLowerCase();
    const nb = D.neighbours(me);
    const list = game.nations.filter(n => n.id !== me && n.states.length && (!q || n.name.toLowerCase().includes(q) || n.tag.toLowerCase().includes(q)));
    const rank = n => game.atWarWith(me, n.id) ? 0 : game.factionOf(n.id) && game.factionOf(n.id) === game.factionOf(me) ? 1 : nb.has(n.id) ? 2 : D.isMajor(n.id) ? 3 : 4;
    list.sort((a, b) => rank(a) - rank(b) || D.power(b.id) - D.power(a.id));
    const shown = list.slice(0, q ? 60 : 40);
    const sig = shown.map(n => n.id + ":" + D.opinion(n.id, me) + ":" + rank(n)).join() + "|" + dpWith;
    if (sig === dpListSig) return;
    dpListSig = sig;
    const ul = $("dp-list"); ul.textContent = "";
    const heads = ["At war", "Allies", "Neighbours", "Great powers", "Others"];
    let last = -1;
    for (const n of shown) {
      const r = rank(n);
      if (r !== last) { const h = document.createElement("li"); h.className = "dp-sec"; h.textContent = heads[r]; ul.appendChild(h); last = r; }
      const li = document.createElement("li"), op = D.opinion(n.id, me), b = document.createElement("button");
      b.type = "button"; b.className = "dp-n" + (n.id === dpWith ? " on" : ""); b.dataset.tip = n.fullName + " - their view of you: " + D.label(op) + " (" + (op > 0 ? "+" : "") + op + ")";
      b.innerHTML = '<i class="flag"></i><span></span><b class="' + (op >= 10 ? "pos" : op <= -10 ? "neg" : "") + '">' + (op > 0 ? "+" : "") + op + "</b>";
      b.querySelector("span").textContent = n.name;
      window.PPFlags && window.PPFlags.paint(b.querySelector(".flag"), n.id, n.ideology, 1);
      b.addEventListener("click", () => openDiplo(n.id));
      li.appendChild(b); ul.appendChild(li);
    }
  }
  function renderDiploMain() {
    const D = game.diplomacy, me = game.player.id, n = game.nations[dpWith];
    $("dp-main").hidden = !n;
    $("dp-empty").hidden = !!n;
    if (!n) return;
    window.PPFlags && window.PPFlags.paint($("dp-flag"), n.id, n.ideology, 2);
    $("dp-name").textContent = n.fullName;
    $("dp-leader").textContent = leaderName(n.id);
    $("dp-talk-who").textContent = leaderName(n.id).split(",")[0];
    const fac = game.factionOf(n.id);
    $("dp-sub").innerHTML = '<span class="dp-chip ideo ' + esc(n.ideology) + '">' + esc(IDEO[n.ideology] || n.ideology) + '</span><span class="dp-chip">' + esc(fac ? fac.name : "No alliance") + "</span>";
    const op = D.opinion(n.id, me), parts = D.opinionParts(n.id, me).slice().sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]));
    // a gauge from -100 to +100 with a marker where they stand
    $("dp-op").innerHTML = '<div class="g-top"><b class="' + (op >= 10 ? "pos" : op <= -10 ? "neg" : "") + '">' + (op > 0 ? "+" : op < 0 ? "-" : "") + Math.abs(op) + '</b><span>' + D.label(op) + '</span><small>their view of you</small></div><i class="g-bar"><b style="left:' + (50 + op / 2) + '%"></b></i>';
    $("dp-op").dataset.tip = "Their view of you - " + D.label(op) + " (" + (op > 0 ? "+" : "") + op + ")\n" + (parts.length ? parts.map(([t, v]) => (v > 0 ? "+" : "−") + Math.abs(v) + "  " + t).join("\n") : "Nothing between you yet") + "\nFrom −100 to +100; it decides how they answer you";
    $("dp-opwhy").innerHTML = parts.slice(0, 3).map(([t, v]) => '<li><span>' + esc(t) + '</span><i class="' + (v > 0 ? "pos" : "neg") + '">' + (v > 0 ? "+" : "−") + Math.abs(v) + "</i></li>").join("");
    { const pm = D.power(me), pt = D.power(n.id), mx = Math.max(pm, pt, 1);
      $("dp-power").innerHTML = '<span>Strength</span><i><b style="width:' + Math.round(pm / mx * 100) + '%"></b></i><small>you</small><i><b class="them" style="width:' + Math.round(pt / mx * 100) + '%"></b></i><small>them</small>';
      $("dp-power").dataset.tip = "Strength - " + (pt > pm * 1.3 ? "they are stronger than you" : pt < pm / 1.3 ? "they are weaker than you" : "about your strength") + "\nArmy, industry and size together. Weaker countries fear stronger ones; stronger ones feel safe saying no."; }
    // ties between you, as a row of icons: lit when they hold
    const myG = game.guarantees.get(me) || new Set(), theirG = game.guarantees.get(n.id) || new Set(), goal = D.goalOn(me, n.id);
    const ties = [
      ["f-swords", "At war", game.atWarWith(me, n.id), "bad"],
      ["f-handshake", "Allies", !!(fac && fac === game.factionOf(me)), ""],
      ["f-dove", "Non-aggression pact", D.hasNap(me, n.id), ""],
      ["f-map", "Military access" + (D.access(n.id, me) && D.access(me, n.id) ? " both ways" : D.access(n.id, me) ? ": they let you through" : D.access(me, n.id) ? ": you let them through" : ""), D.access(n.id, me) || D.access(me, n.id), ""],
      ["f-shield", "Guarantee" + (myG.has(n.id) && theirG.has(me) ? " both ways" : myG.has(n.id) ? ": you protect them" : theirG.has(me) ? ": they protect you" : ""), myG.has(n.id) || theirG.has(me), ""],
      ["f-book", goal === "ready" ? "War goal ready" : goal ? "Justifying war: " + goal + " days left" : "War goal", !!goal, "bad"],
    ];
    const tre = D.treatiesOf(n.id).filter(w => w.a === me || w.b === me);
    $("dp-treaties").innerHTML = ties.map(([ic, name, on, cls]) => '<span class="tie' + (on ? " on " + cls : "") + '" data-tip="' + esc(name + (on ? "" : " - none")) + '"><svg class="ic" aria-hidden="true"><use href="#' + ic + '"/></svg></span>').join("")
      + tre.map(w => '<span class="tie on" data-tip="' + esc(w.name + "\n" + w.text.join("\n")) + '"><svg class="ic" aria-hidden="true"><use href="#f-chain"/></svg></span>').join("");
    const care = D.interests(n.id).map(([l]) => l);
    $("dp-name").dataset.tip = n.fullName + (care.length ? " - they care about:\n" + care.join("\n") + "\nMention these in a letter and they listen more closely" : "");
    letterHint();
    renderDiploActions();
    renderDiploLog();
  }
  function myEnemiesFor(them) { const me = game.player.id; return [...game.diplomacy.enemiesOf(me)].filter(x => x !== them && game.nations[x].states.length); }
  function renderDiploActions() {
    const D = game.diplomacy, me = game.player.id, id = dpWith, box = $("dp-actions");
    box.textContent = "";
    const war = game.atWarWith(me, id);
    // a grid of tiles: icon, short name, and for proposals a dot for how likely they are to agree; everything else in the tooltip
    const TILE = { alliance: ["f-handshake", "Alliance"], join: ["i-faction", "Join them"], nap: ["f-dove", "No-war pact"], access: ["f-map", "Access"],
      call: ["f-flag", "Call to war"], plan: ["f-swords", "Joint attack"], peace: ["f-dove", "White peace"], demand: ["f-map", "Take land"], cede: ["f-chain", "Claim land"] };
    let grid = null;
    const section = title => { const h = document.createElement("h5"); h.className = "dp3-sh"; h.textContent = title; box.appendChild(h); grid = document.createElement("div"); grid.className = "dp3-tiles"; box.appendChild(grid); };
    const tile = (icon, name, sub, cls, fn, tip, cost, dot) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "dp3-tile " + (cls || "");
      b.innerHTML = (dot ? '<i class="dot ' + dot + '"></i>' : "") + '<svg class="ic" aria-hidden="true"><use href="#' + icon + '"/></svg><span class="t-n">' + esc(name) + "</span>" + (sub ? '<span class="t-s">' + esc(sub) + "</span>" : "") + (cost ? '<span class="t-c">' + esc(cost) + "</span>" : "");
      b.setAttribute("aria-label", name + (sub ? " " + sub : "")); b.dataset.tip = tip; b.addEventListener("click", fn); grid.appendChild(b); return b; };
    const prop = (type, extra) => {
      const a = D.assess(type, me, id, extra || {});
      const lean = a.allowed ? LEAN[a.lean] : ["Not possible", "no"];
      const tgt = extra && extra.target !== undefined ? game.nations[extra.target].name : "";
      const tip = PROPS[type] + (tgt ? " " + tgt : "") + " - " + lean[0] + (a.cost ? " · " + a.cost + " political power" : "")
        + (a.allowed ? "\nHow " + game.nations[id].name + " weighs it:\n" + a.reasons.map(([t, v]) => (v > 0 ? "+" : "−") + Math.abs(v) + "  " + t).join("\n") + (a.lean === "UNDECIDED" ? "\nUndecided: a good letter can win them over" : "") : "\n" + a.why);
      const b = tile(TILE[type][0], TILE[type][1], tgt, "prop" + (dpProp && dpProp.type === type && (dpProp.extra || {}).target === (extra || {}).target ? " on" : ""), () => {
        if (!a.allowed) { telegram(a.why); return; }
        if (dpBusy) return;
        // proposing an alliance with no faction of our own founds one: name it and pick its colour first (HOI4's "create faction")
        if (type === "alliance" && !game.factionOf(me)) {
          factionDialog({ found: true }, st => { dpProp = { type, extra: { ...extra || {}, faction: st } }; sendDiplo(); });
          return;
        }
        dpProp = { type, extra: extra || {} }; sendDiplo(); // one click; a letter in the talk box (optional) goes with it
      }, tip + "\nClick to propose. A letter is optional: write one under Talk first and it goes with the proposal", a.cost ? a.cost + " PP" : "", lean[1]);
      if (!a.allowed) b.classList.add("off");
    };
    section("Ask them");
    if (war) { prop("peace"); prop("demand"); }
    else {
      const fac = game.factionOf(id), mine = game.factionOf(me);
      if (!(fac && fac === mine)) { prop("alliance"); if (fac) prop("join"); }
      prop("nap"); prop("access");
      if (D.claimsOn(me, id)) prop("cede");
    }
    for (const x of myEnemiesFor(id)) { if (!game.atWarWith(id, x)) prop("call", { target: x }); else prop("plan", { target: x }); }
    if (!grid.children.length) { grid.previousSibling.remove(); grid.remove(); }
    if (!war) {
      section("Act");
      tile("f-speech", "Improve", "relations", "act", () => { const r = D.improve(me, id); telegram(r.ok ? "Our embassy works to improve relations with " + game.nations[id].name : r.why); renderDiploMain(); renderBar(); },
        "Improve relations - 25 political power\nYour embassy works on them for a while, raising their view of you", "25 PP");
      tile("f-shield", "Guarantee", "their independence", "act", () => { const r = D.guarantee(me, id); if (!r.ok) telegram(r.why); renderDiploMain(); renderBar(); },
        "Guarantee independence - 15 political power\nIf anyone attacks " + game.nations[id].name + ", you join the war on their side", "15 PP");
      const g = D.goalOn(me, id);
      if (!g) tile("f-book", "War goal", "justify", "act", () => { const r = D.justify(me, id); telegram(r.ok ? "Justifying war against " + game.nations[id].name + " - ready in " + r.days + " days" : r.why); renderDiploMain(); renderBar(); },
        "Justify a war goal - 50 political power, ready in 30 days\n+  Declare war later without unrest at home\n−  Raises world tension", "50 PP");
      const c = D.canDeclare(me, id);
      // war needs a war goal: until one is ready the tile is greyed out and says why
      const ready = c.ok && c.goal;
      const dw = tile("f-swords", "Declare", ready ? "war" : g ? "goal in " + g + " d" : "needs war goal", "act war" + (ready ? "" : " locked"),
        () => { if (!ready) { telegram(c.ok ? (g ? "Your war goal against " + game.nations[id].name + " is ready in " + g + " days" : "Justify a war goal against " + game.nations[id].name + " first") : c.why); return; } declareOn(id); },
        "Declare war on " + game.nations[id].name + (!c.ok ? " - " + c.why : !ready ? " - you need a war goal first\n" + (g ? "Your war goal is ready in " + g + " days" : "Justify one with the War goal tile (50 political power, 30 days)") : "\n+  War goal ready: no unrest at home") + (c.ok && c.nap ? "\n−  breaks your non-aggression pact" : "") + "\nTheir allies and guarantors may join them", "");
      if (!ready) dw.setAttribute("aria-disabled", "true");
    }
  }
  function declareOn(id) {
    const D = game.diplomacy, c = D.canDeclare(game.player.id, id);
    if (!c.ok) { telegram(c.why); return; }
    const n = game.nations[id];
    const warn = (c.goal ? "" : "Without a war goal your people will not understand: -" + Math.round(c.stabilityHit * 100) + "% stability.\n") + (c.nap ? "This breaks your non-aggression pact - the world will remember.\n" : "") + (c.treaty ? "This breaks the " + c.treaty + ": stability falls, every government trusts you less, and they gain a reason for war.\n" : "");
    if (!confirm("Declare war on " + n.fullName + "?\n\n" + warn + "Their allies and guarantors may join them.")) return;
    const r = D.declare(game.player.id, id);
    if (!r.ok) telegram(r.why);
    renderDiploMain(); renderBar();
  }
  // how the letter being written would land with them (the same rules the envoy's government uses)
  function letterHint() {
    const t = $("dp-text").value.trim(), el = $("dp-hint");
    if (!t || dpWith < 0) { el.textContent = ""; return; }
    const p = game.diplomacy.persuade(dpWith, game.player.id, t);
    el.className = "dp-hint " + (p.score >= 12 ? "ok" : p.score >= 0 ? "maybe" : "no");
    el.textContent = "Your letter: " + (p.score > 0 ? "+" : "") + p.score + (p.notes.length ? " - " + p.notes.map(([w, v]) => w.toLowerCase() + " " + (v > 0 ? "+" : "") + v).join(", ") : " - says nothing they care about");
    treatyPreview(t);
  }
  // terms the game can hold both sides to, read out of the letter as it is written (and how they'd take them)
  function letterTerms(text) {
    if (dpProp || !text) return null;
    const r = game.diplomacy.readLetter(game.player.id, dpWith, text);
    return r.terms.length ? r : null;
  }
  function treatyPreview(text) {
    const box = $("dp-terms"), r = text !== undefined ? letterTerms(text) : null;
    if (!r) { box.hidden = true; box.textContent = ""; return; }
    const D = game.diplomacy, a = D.assessTreaty(game.player.id, dpWith, r.terms), p = D.persuade(dpWith, game.player.id, text);
    const lean = !a.allowed ? ["Not possible", "no"] : a.lean !== "UNDECIDED" ? LEAN[a.lean] : a.score + p.score >= 0 ? ["Likely", "ok"] : ["Persuadable", "maybe"];
    box.hidden = false;
    box.innerHTML = '<b>Treaty terms</b> <em class="' + lean[1] + '">' + lean[0] + "</em>" + (a.allowed ? "" : ' <span class="dp-why">' + esc(a.why) + "</span>")
      + "<ol>" + r.terms.map(t => "<li>" + esc(D.describeTerm(t)) + "</li>").join("") + "</ol>"
      + (r.unread.length ? '<p class="dp-unread">Not terms (only words): ' + r.unread.slice(0, 3).map(u => "&ldquo;" + esc(u) + "&rdquo;").join(", ") + "</p>" : "");
    box.title = a.reasons.map(([t, v]) => (v > 0 ? "+" : "") + v + "  " + t).join("\n");
  }
  function renderProp() {
    const el = $("dp-prop");
    if (!dpProp) { el.hidden = true; return; }
    const D = game.diplomacy, a = D.assess(dpProp.type, game.player.id, dpWith, dpProp.extra);
    el.hidden = false;
    el.innerHTML = "<b>Proposal:</b> " + PROPS[dpProp.type] + (dpProp.extra.target !== undefined ? " " + esc(game.nations[dpProp.extra.target].name) : "") + ' <em class="' + (a.allowed ? LEAN[a.lean][1] : "no") + '">' + (a.allowed ? LEAN[a.lean][0] : a.why) + '</em> <button type="button" class="dp-x" aria-label="Cancel the proposal">×</button>';
    el.querySelector(".dp-x").addEventListener("click", () => { dpProp = null; renderProp(); renderDiploActions(); });
    $("dp-text").placeholder = a.lean === "UNDECIDED" ? "Add a letter to win them over (optional)..." : "Add a letter (optional), then send...";
  }
  // who answers for a country: its leader by name and title ("Joseph Stalin, General Secretary")
  function leaderName(id) {
    const L = window.PPDiplomat && window.PPDiplomat.leaderOf(game, id);
    return L ? (L.generic ? L.name : L.name + ", " + L.title) : game.nations[id].name + "'s government";
  }
  function renderDiploLog() {
    const ul = $("dp-log"), l = game.diplomacy.talk.get(dpWith) || [];
    ul.textContent = "";
    if (!l.length) { const li = document.createElement("li"); li.className = "dp-sys"; li.textContent = "No correspondence yet. Write to " + leaderName(dpWith) + ", or pick a proposal above."; ul.appendChild(li); }
    for (const e of l) ul.appendChild(logEntry(e));
    ul.scrollTop = ul.scrollHeight;
    $("dp-talk-n").textContent = l.length ? "(" + l.filter(e => e.who !== "sys").length + ")" : "";
  }
  function logEntry(e) {
    const li = document.createElement("li");
    li.className = e.who === "me" ? "dp-me" : e.who === "them" ? "dp-them" : "dp-sys";
    const p = document.createElement("p"); p.textContent = e.text; li.appendChild(p);
    if (e.who === "them" && e.by) { const c = document.createElement("cite"); c.textContent = "- " + e.by; li.appendChild(c); }
    if (e.verdict && e.verdict !== "NONE") { const s = document.createElement("span"); s.className = "dp-stamp " + (e.verdict === "ACCEPT" ? "ok" : "no"); s.textContent = e.verdict === "ACCEPT" ? "Accepted" : "Refused"; li.appendChild(s); }
    return li;
  }
  async function sendDiplo() {
    if (dpBusy || dpWith < 0) return;
    const D = game.diplomacy, me = game.player.id, them = dpWith, text = $("dp-text").value.trim();
    let a = null;
    if (dpProp) {
      a = { ...D.assess(dpProp.type, me, them, dpProp.extra), extra: dpProp.extra };
      if (!a.allowed) { telegram(a.why); return; }
    } else {
      const r = letterTerms(text);
      if (r) { a = { ...D.assessTreaty(me, them, r.terms), extra: { terms: r.terms } }; if (!a.allowed) { telegram(a.why); return; } }
    }
    if (!a && !text) { $("dp-text").focus(); return; }
    dpBusy = true; $("dp-send").disabled = true; $("dp-text").disabled = true;
    const mine = (a && a.type !== "treaty" ? "[" + PROPS[a.type] + (a.extra.target !== undefined ? " " + game.nations[a.extra.target].name : "") + "] " : a ? "[Treaty] " : "") + text;
    D.log(them, { who: "me", text: mine });
    $("dp-text").value = "";
    renderDiploLog();
    const ul = $("dp-log"), live = document.createElement("li");
    live.className = "dp-them typing"; live.innerHTML = "<p>…</p>"; ul.appendChild(live); ul.scrollTop = ul.scrollHeight;
    const t0 = performance.now();
    const r = await window.PPDiplomat.ask({ game, them, text, assessment: a, onText: t => { live.querySelector("p").textContent = t; ul.scrollTop = ul.scrollHeight; } });
    live.remove();
    D.log(them, { who: "them", text: r.text, verdict: r.verdict, mood: r.mood, by: leaderName(them) });
    if (text && r.persuasion && r.persuasion.notes.length) D.log(them, { who: "sys", text: "Your letter: " + r.persuasion.notes.map(([w, v]) => w.toLowerCase() + " " + (v > 0 ? "+" : "") + v).join(", ") });
    D.talkMood(them, me, r.mood);
    if (a) {
      if (r.verdict === "ACCEPT" && a.type === "treaty") { const nm = D.signTreaty(me, them, a.extra.terms); D.log(them, { who: "sys", text: nm + " signed: " + a.extra.terms.map(D.describeTerm).join("; ") }); app.sfx.stamp?.(); paintUnits(); }
      else if (r.verdict === "ACCEPT") { D.carryOut(a, a.extra); D.log(them, { who: "sys", text: ({ alliance: "Alliance agreed", join: "You join their alliance", nap: "Non-aggression pact signed", access: "Military access granted", call: "They join the war against", plan: "Joint offensive agreed against", peace: "Peace signed", demand: "Peace signed - the land is yours", cede: "They hand over the land" })[a.type] + (a.extra.target !== undefined ? " " + game.nations[a.extra.target].name : "") }); app.sfx.stamp?.(); }
      else D.refused(a);
      const WHAT = { alliance: "your alliance", join: "your request to join their alliance", nap: "a non-aggression pact", access: "military access", call: "your call to arms against", plan: "a joint offensive against", peace: "a white peace", demand: "your demand for the land you hold", cede: "your demand for the land you claim", treaty: "your treaty" };
      telegram(game.nations[them].name + (r.verdict === "ACCEPT" ? " says yes to " : " says no to ") + (WHAT[a.type] || "your proposal") + (a.extra.target !== undefined ? " " + game.nations[a.extra.target].name : ""));
      if (window.PPDiplomat.state === "ready") $("dp-talk").open = true; // their own words are worth reading
      dpProp = null; renderProp();
    }
    if (window.PPDiplomat.state === "ready") console.debug("envoy reply in", Math.round(performance.now() - t0), "ms");
    dpBusy = false; $("dp-send").disabled = false; $("dp-text").disabled = false;
    diploStatus(); renderDiploMain(); dpListSig = ""; renderDiploList(); renderBar();
    if ($("dp-talk").open) $("dp-text").focus();
  }
  // the faction dialog: a name (32 characters at most) and a colour from the palette or a custom one
  // found: a new faction (the style travels with the alliance proposal); otherwise the leader renames its own
  let facCb = null, facColour = null;
  const FAC_PAL = () => (window.PPDiplomacy && window.PPDiplomacy.FACTION_COLOURS) || [];
  const toHex = c => "#" + c.slice(0, 3).map(x => x.toString(16).padStart(2, "0")).join("");
  function factionDialog({ found }, cb) {
    const dlg = $("fac-dlg"), me = game.player.id, f = game.factionOf(me), P = window.PPDiplomacy;
    const used = new Set([...factionColours()].filter(([g]) => g !== f).map(([, c]) => toHex(c)));
    facCb = cb;
    $("fac-h").textContent = found ? "Found a faction" : "Your faction";
    $("fac-note").textContent = found ? "Proposing an alliance founds your own faction. Name it and choose its colour on the Factions map." : "As its leader you can rename the faction and change its colour.";
    $("fac-ok").textContent = found ? "Found it" : "Save";
    $("fac-name").value = found ? game.player.name + " Pact" : f ? f.name : "";
    facColour = found ? (FAC_PAL().find(c => !used.has(c)) || FAC_PAL()[0]) : f && f.color ? f.color : null;
    const pal = $("fac-pal"); pal.textContent = "";
    const pick = c => { facColour = c; for (const b of pal.querySelectorAll("button")) b.setAttribute("aria-checked", String(b.dataset.c === (c || ""))); facPreview(); };
    const sw = (c, tip, cls) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.dataset.c = c || ""; b.className = "fac-c" + (cls ? " " + cls : "");
      if (c) b.style.background = c; b.dataset.tip = tip; b.setAttribute("aria-label", tip); b.addEventListener("click", () => pick(c)); pal.appendChild(b); return b; };
    for (const c of FAC_PAL()) sw(c, used.has(c) ? c + " - another faction already shows in this colour" : c, used.has(c) ? "used" : "");
    if (!found) sw(null, "Automatic - the usual colour for this alliance", "auto");
    const cu = document.createElement("label"); cu.className = "fac-c fac-cu"; cu.dataset.tip = "Your own colour";
    cu.innerHTML = '<input type="color" aria-label="Your own colour">'; const ci = cu.querySelector("input");
    ci.value = facColour || "#888888"; ci.addEventListener("input", () => { const c = P.cleanColour(ci.value); if (c) pick(c); });
    pal.appendChild(cu);
    pick(facColour);
    if (!dlg.open) dlg.showModal();
    $("fac-name").focus(); $("fac-name").select();
  }
  function facPreview() {
    const n = window.PPDiplomacy.cleanFactionName($("fac-name").value);
    $("fac-sw").style.background = facColour || "repeating-linear-gradient(45deg,#4a5f72 0 4px,#2c3c4a 4px 8px)";
    $("fac-pn").textContent = n || "(needs a name)";
    $("fac-ok").disabled = !n;
    const cu = $("fac-pal").querySelector(".fac-cu"); if (cu) cu.classList.toggle("on", !!facColour && !FAC_PAL().includes(facColour));
  }
  $("fac-name").addEventListener("input", facPreview);
  $("fac-dlg").addEventListener("keydown", e => { if (e.key !== "Escape") e.stopPropagation(); }); // (typing a name doesn't press the map's keys)
  $("fac-dlg").addEventListener("close", () => { facCb = null; });
  $("fac-cancel").addEventListener("click", () => $("fac-dlg").close());
  $("fac-form").addEventListener("submit", e => {
    e.preventDefault();
    const name = window.PPDiplomacy.cleanFactionName($("fac-name").value);
    if (!name) return;
    const cb = facCb; $("fac-dlg").close();
    if (cb) cb({ name, color: facColour });
  });
  function renderMyFaction() {
    const me = game.player.id, f = game.factionOf(me), b = $("dp-myfac"), lead = !!f && f.leader === me;
    b.hidden = !lead; if (!lead) return;
    const c = factionColours().get(f) || FAC_NONE, sig = f.name + toHex(c);
    if (b.dataset.sig === sig) return; b.dataset.sig = sig;
    b.innerHTML = '<i style="background:' + toHex(c) + '"></i><span></span>';
    b.querySelector("span").textContent = f.name;
    b.dataset.tip = f.name + " - you lead it\nClick to rename it or change its colour";
  }
  $("dp-myfac").addEventListener("click", () => factionDialog({ found: false }, st => {
    const r = game.diplomacy.styleFaction(game.player.id, st.name, st.color);
    if (!r.ok) telegram(r.why);
    renderMyFaction(); renderDiploMain(); if (mapMode === "factions") { facSig = ""; paintMode(); }
  }));
  function openDiplo(id) {
    if (!diploOpen()) setDiploTab(true);
    if (id !== dpWith) { dpWith = id; dpProp = null; renderProp(); }
    $("dp-search").value = ""; $("dp-find").classList.remove("typing");
    dpListSig = ""; renderDiploList(); renderDiploMain(); paintDiploMap();
  }
  function renderDiplo() { if (!game || !diploOpen() || dpBusy) return; renderDiploList(); renderMyFaction(); if (dpWith >= 0) { renderDiploMain(); } }
  function setDiploTab(open) {
    if (open) { closeOtherScreens("diplo"); closePanel(); }
    $("c-diplo").hidden = !open;
    $("c-diplo-tab").setAttribute("aria-pressed", String(open));
    if (open) { dpListSig = ""; diploStatus(); renderMyFaction(); window.PPDiplomat && window.PPDiplomat.check().then(diploStatus); renderDiploList(); renderDiploMain(); app.sfx.page?.(); }
    paintMode(); paintUnits();
  }
  $("c-diplo-tab").addEventListener("click", () => setDiploTab(!diploOpen()));
  $("dp-close").addEventListener("click", () => { setDiploTab(false); $("c-diplo-tab").focus(); });
  $("dp-search").addEventListener("input", () => { $("dp-find").classList.toggle("typing", !!$("dp-search").value.trim()); dpListSig = ""; renderDiploList(); });
  $("dp-send").addEventListener("click", sendDiplo);
  $("dp-text").addEventListener("input", letterHint);
  $("dp-text").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendDiplo(); } e.stopPropagation(); });
  $("sp-diplo").addEventListener("click", () => { const s = game.states[selectedState - 1]; if (s && s.owner >= 0) openDiplo(s.owner); });

  // zoomed in, counters split by province; zoomed out, merged by state
  let zoomBand = null;
  if (map.onZoom) map.onZoom(z => { const band = z >= 4 ? 2 : z >= 2 ? 1 : 0; if (band !== zoomBand) { zoomBand = band; if (game && app.current === "campaign") paintUnits(); } });
  // ---------- map: tap a state, drag to pan ----------
  let drag = null;
  // mouse wheel / trackpad: zoom one step per notch, towards the cursor
  let wheelAcc = 0;
  canvas.addEventListener("wheel", e => {
    if (app.current !== "campaign") return;
    e.preventDefault();
    wheelAcc += e.deltaY * (e.deltaMode === 1 ? 40 : 1);
    if (Math.abs(wheelAcc) < 60) return;
    map.zoomBy(wheelAcc < 0 ? 1 : -1, e.clientX, e.clientY);
    wheelAcc = 0;
    paintMarks(); // (counters re-group through map.onZoom)
  }, { passive: false });
  canvas.addEventListener("pointerdown", e => {
    if (app.current !== "campaign" || !e.isPrimary || e.button !== 0 || drag) return;
    drag = { x: e.clientX, y: e.clientY, last: e.clientX, lastY: e.clientY, moved: false, id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
    // the peace table's quick Take (and the other one-state demands): a stroke from a lit state paints its way across
    if (peaceOpen() && atTable() && QUICK.slice(0, 4).includes(peaceMode)) {
      const i = map.stateAt(e.clientX, e.clientY), c = game.conference;
      if (onTable(c, i)) { const r = peaceQuick(i, e.clientX, e.clientY); drag.paint = { on: r === null ? !peaceQuote(i).on : r, seen: new Set([i]) }; }
    }
  });
  canvas.addEventListener("pointermove", e => {
    if (app.current !== "campaign") return;
    if (drag && drag.id === e.pointerId && drag.paint) {
      const i = map.stateAt(e.clientX, e.clientY);
      if (i && !drag.paint.seen.has(i) && onTable(game.conference, i)) { drag.paint.seen.add(i); peaceQuick(i, e.clientX, e.clientY, drag.paint.on); }
      drag.moved = drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6;
      return;
    }
    if (drag && drag.id === e.pointerId) {
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) { drag.moved = true; canvas.classList.add("dragging"); hideHover(); }
      if (drag.moved) {
        const now = performance.now(), dt = Math.max(1, now - (drag.t || now - 16)), dx = e.clientX - drag.last, dy = e.clientY - drag.lastY;
        // a smoothed hand speed, so letting go mid-drag flicks the map on
        drag.vx = (drag.vx || 0) * 0.6 + (dx / dt * 1000) * 0.4; drag.vy = (drag.vy || 0) * 0.6 + (dy / dt * 1000) * 0.4; drag.t = now;
        map.panBy(dx, dy); drag.last = e.clientX; drag.lastY = e.clientY;
      }
      return;
    }
    if (e.pointerType !== "touch") showHover(e); // the map mode's figures for the place under the pointer
    const at = building() && fortBuild() ? targetAt(e.clientX, e.clientY) : map.stateAt(e.clientX, e.clientY);
    canvas.style.cursor = at && (!building() || !game.canBuild(buildType, at)) ? (building() ? "copy" : "pointer") : "grab";
    if (peaceOpen() && peaceMode !== "inspect" && atTable()) canvas.style.cursor = onTable(game.conference, at) ? (peaceQuote(at).apply ? "copy" : "not-allowed") : "grab";
  });
  const endDrag = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const tap = !drag.moved && !drag.paint; // (a paint stroke has asked already)
    if (drag.moved && performance.now() - drag.t < 80 && Math.hypot(drag.vx, drag.vy) > 150) map.glide(drag.vx, drag.vy);
    drag = null;
    canvas.classList.remove("dragging");
    if (tap && e.type === "pointerup" && app.current === "campaign") {
      const index = map.stateAt(e.clientX, e.clientY);
      if (armyPick) { giveAttack(targetAt(e.clientX, e.clientY)); return; } // an army's attack target
      if (peaceOpen()) { peaceClick(index, e.clientX, e.clientY); return; }
      if (diploOpen()) { const o = index ? game.states[index - 1].owner : -1; if (o >= 0 && o !== game.player.id) { app.sfx.click?.(); openDiplo(o); } return; }
      if (building()) {
        const site = fortBuild() ? targetAt(e.clientX, e.clientY) : index;
        if (site) buildAt(site);
        return;
      }
      const unit = !building() && map.unitAt(e.clientX, e.clientY);
      if (unit && unit.startsWith("w:")) { const [, z, o] = unit.split(":").map(Number); if (o === game.player.id) { selectWings(z, e.shiftKey); return; } }
      if (selWings.size && game.air) { const p = map.provinceAt(e.clientX, e.clientY), sp = map.seaAt(e.clientX, e.clientY), G = game.army.graph; const z = p && G.zoneOf ? G.zoneOf[p] : sp && G.regionOf ? -G.regionOf[sp] : 0; if (z) { flyTo(z); return; } }
      if (unit && unit.startsWith("f:")) { const [, r, o] = unit.split(":").map(Number); if (o === game.player.id) { selectFleets(r, e.shiftKey); return; } }
      else if (unit && /^[ps]\d/.test(unit) && Number(unit.split(":")[1]) === game.player.id) { selFleets.clear(); selectAt(unit.split(":")[0], e.shiftKey); return; }
      if (selFleets.size && game.navy) { const sp = map.seaAt(e.clientX, e.clientY), G = game.army.graph; if (sp && G.regionOf) { sailTo(G.regionOf[sp]); return; } }
      // the air and navy map modes: a click on your wings' zone (or your fleets' sea) picks them; on an empty sea, the screen
      if (mapMode === "air" && game.air && !selected.size) {
        const p = map.provinceAt(e.clientX, e.clientY), sp = map.seaAt(e.clientX, e.clientY), G = game.army.graph;
        const z = p && G.zoneOf ? G.zoneOf[p] : sp && G.regionOf ? -G.regionOf[sp] : 0;
        if (z && game.air.wingsOf(game.player.id).some(w => w.zone === z)) { selectWings(z, e.shiftKey); return; }
        if (z < 0) { if (!airOpen()) setAirTab(true); return; }
      }
      if (mapMode === "navy" && game.navy && !selected.size) {
        const sp = map.seaAt(e.clientX, e.clientY), G = game.army.graph, r = sp && G.regionOf ? G.regionOf[sp] : 0;
        if (r) { if (game.navy.fleetsOf(game.player.id).some(f => f.region === r)) selectFleets(r, e.shiftKey); else if (!navyOpen()) setNavyTab(true); return; }
      }
      if (selected.size && index && !building()) { orderTo(targetAt(e.clientX, e.clientY)); return; }
      if (selected.size && !index) { clearSelection(); return; }
      if (index) { app.sfx.click(); openPanel(index); } else closePanel();
    }
  };
  canvas.addEventListener("pointerup", endDrag);
  // right-click (a two-finger tap on a touchpad) also gives the move order; with nothing selected it opens that country's diplomacy
  canvas.addEventListener("contextmenu", e => {
    if (app.current !== "campaign" || !game) return;
    e.preventDefault();
    if (peaceOpen()) { peaceClick(map.stateAt(e.clientX, e.clientY), e.clientX, e.clientY, true); return; } // every demand, whatever is picked
    const index = targetAt(e.clientX, e.clientY);
    if (armyPick) { giveAttack(index); return; }
    if (selected.size && index) { orderTo(index); return; }
    // nothing selected (HOI4): right-click a country to open its diplomacy
    if (!selected.size && !building()) {
      const st = game.states[(map.stateAt(e.clientX, e.clientY) || 0) - 1];
      if (st && st.owner >= 0 && game.nations[st.owner]) { app.sfx.click?.(); openDiplo(st.owner); }
    }
  });
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointerleave", () => hideHover());

  // ---------- controls ----------
  $("c-pause").addEventListener("click", () => setPaused(!game.paused));
  document.querySelectorAll("#campaign [data-speed]").forEach(b => b.addEventListener("click", e => {
    // secret testing speed: shift-click the fastest button = uncapped (as many days as each frame allows)
    const turbo = e.shiftKey && b.dataset.speed === "5";
    if (mp && (turbo || !mp.host)) return;
    game.setSpeed(turbo ? window.PPGame.TURBO : Number(b.dataset.speed));
    b.classList.toggle("turbo", turbo);
    if (turbo) telegram("Uncapped speed - testing only");
    setPaused(false);
  }));
  $("sp-close").addEventListener("click", () => { app.sfx.page?.(); closePanel(); }); // tear-off rustle
  // leaving loses the campaign until saving exists, so ask first
  let wasPaused = true;
  function askLeave() {
    wasPaused = game.paused;
    setPaused(true);
    $("c-leave").hidden = false;
    setInert("c-leave");
    $("c-stay").focus();
  }
  function closeLeave() { $("c-leave").hidden = true; setInert(false); setPaused(wasPaused); $("c-menu").focus(); }
  $("c-menu").addEventListener("click", askLeave);
  $("c-stay").addEventListener("click", closeLeave);
  $("c-leave-go").addEventListener("click", () => {
    if (mp) { const m = mp; mp = null; m.leave(); mpControls(); $("c-leave").hidden = true; setInert(false); app.back(); return; } // (the PC keeps the shared game)
    if (!saveNow(true)) return; // saving failed (the toast says why): stay, nothing is lost
    $("c-leave").hidden = true; setInert(false); app.back();
  });
  $("c-save").addEventListener("click", () => {
    if (!game || !game.remote) { saveNow(false); return; }
    const g = game; g.remote.save().then(text => { if (game === g) saveNow(false, text); });
  });
  // ---------- Report a problem (F8): the text, the game's context and a save, filed on the PC (tools/serve.py) ----------
  const pageErrors = [];
  addEventListener("error", e => { if (e.message) pageErrors.push(String(e.message).slice(0, 200) + " @" + String(e.filename || "").split("/").pop() + ":" + e.lineno); if (pageErrors.length > 20) pageErrors.shift(); });
  addEventListener("unhandledrejection", e => { pageErrors.push("promise: " + String(e.reason && (e.reason.stack || e.reason)).slice(0, 300)); if (pageErrors.length > 20) pageErrors.shift(); });
  let reportWasPaused = true;
  function openReport() {
    if (!game) return;
    reportWasPaused = game.paused; setPaused(true);
    $("rp-status").textContent = ""; $("rp-urgent").checked = false; $("c-report-box").hidden = false; $("rp-text").focus();
    // "Urgent" is for the owner: at home (no accounts) or the owner account on the public link
    fetch("api/me", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(me => { $("rp-urgent-row").hidden = !(me && (me.username === null || me.owner)); }).catch(() => {});
  }
  function closeReport() { $("c-report-box").hidden = true; if (!reportWasPaused) setPaused(false); }
  async function sendReport() {
    const text = $("rp-text").value.trim(); if (!text) { $("rp-status").textContent = "Write something first"; return; }
    $("rp-send").disabled = true; $("rp-status").textContent = "Sending...";
    try {
      const g = game, d = g.clock.now();
      const openScreen = [...document.querySelectorAll("#campaign [id^='c-']")].filter(el => !el.hidden && el.offsetParent && /^c-(build|prod|stock|research|focus|politics|army|diplo|air|navy|peace|stats|war)/.test(el.id) && !/-(tab|bar|btn)$/.test(el.id) && el.getBoundingClientRect().width > 200).map(el => el.id);
      let save = null;
      if ($("rp-withsave").checked) save = g.remote ? await g.remote.save() : g.serialize();
      const body = { text, nation: g.player.name, tag: g.player.tag, gameDate: d.year + "-" + String(d.month).padStart(2, "0") + "-" + String(d.day).padStart(2, "0"),
        mode: g.historicalAI === false ? "alternate" : "historical", multiplayer: !!mp, speed: g.speed, screens: openScreen,
        messages: notes.slice(0, 20).map(n => n.when + " " + n.text), wire: (typeof recentNews !== "undefined" ? recentNews.slice(0, 8) : []),
        errors: pageErrors.slice(), urgent: $("rp-urgent").checked, ua: navigator.userAgent, view: innerWidth + "x" + innerHeight, version: (document.querySelector('script[src*="campaign.js"]') || {}).src, save };
      const r = await fetch("api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error("the PC answered " + r.status);
      const res = await r.json().catch(() => ({}));
      $("rp-text").value = ""; closeReport();
      telegram(res.woke ? "Report sent - Claude is on it now" : body.urgent ? "Report sent - Claude was woken a few minutes ago and will read this too" : "Report sent - thank you", { good: true });
    } catch (e) { $("rp-status").textContent = "Could not send: " + e.message; }
    finally { $("rp-send").disabled = false; }
  }
  $("c-report").addEventListener("click", openReport);
  $("rp-cancel").addEventListener("click", closeReport);
  $("rp-send").addEventListener("click", sendReport);
  $("rp-text").addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) sendReport(); if (e.key === "Escape") closeReport(); e.stopPropagation(); });
  addEventListener("keydown", e => { if (e.key === "F8" && app.current === "campaign") { e.preventDefault(); $("c-report-box").hidden ? openReport() : closeReport(); } });
  $("c-log").addEventListener("click", () => { if (!$("c-note").hidden) { $("c-note").hidden = true; return; } showDispatch(notes, notes.length ? "Last " + notes.length + " messages" : "No messages yet"); });
  document.addEventListener("keydown", e => {
    if (app.current !== "campaign" || !game) return;
    if (e.target.closest && e.target.closest("input, textarea")) return;
    if (e.key === "Escape") {
      if (!$("pc-card").hidden) { $("pc-card-ok").click(); return; }
      if (peaceOpen()) { if (!$("pc-menu").hidden) closePeaceMenu(); else if (peaceMode !== "inspect") setPeaceMode("inspect"); return; } // (the table stays: Done or Sign and leave)
      if (!$("c-note").hidden) { closeNotes(); return; }
      if (!$("c-news").hidden) { $("np-go").click(); return; }
      if (!$("c-event").hidden) return; // an event needs an answer
      if (!$("c-leave").hidden) closeLeave();
      else if (armyPick) { armyPick = 0; canvas.classList.remove("picking"); delete $("ar-list").dataset.sig; renderArmy(); paintUnits(); }
      else if (diploOpen()) setDiploTab(false);
      else if (selected.size) clearSelection();
      else if (selFleets.size) { selFleets.clear(); paintUnits(); renderNavy(); }
      else if (selWings.size) { selWings.clear(); paintUnits(); renderAir(); }
      else if (airOpen()) setAirTab(false);
      else if (armyOpen()) setArmyTab(false);
      else if (navyOpen()) setNavyTab(false);
      else if (prodOpen()) setProdTab(false);
      else if (stockOpen()) setStockTab(false);
      else if (statsOpen()) setStatsTab(false);
      else if (warsOpen()) setWarTab(false);
      else if (lawsOpen()) setLawsTab(false);
      else if (focusing()) setFocusTab(false);
      else if (researching()) setResearchTab(false);
      else if (building()) setBuildTab(false);
      else if (!$("state-panel").hidden) closePanel();
      return;
    }
    if (!$("c-leave").hidden || !$("c-news").hidden || !$("c-event").hidden) return; // the dialog owns the keyboard
    const ARROW = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (ARROW && !(e.target.closest && e.target.closest("input, textarea, select"))) { e.preventDefault(); if (map.isPaused()) map.panBy(ARROW[0] * 120, ARROW[1] * 120); else map.glide(ARROW[0] * 900, ARROW[1] * 900); return; }
    if (e.key === "+" || e.key === "=" || e.key === "-" || e.key === "_") { map.zoomBy(e.key === "+" || e.key === "=" ? 1 : -1); paintMarks(); return; }
    if (peaceOpen() && e.key.length === 1 && e.key >= "1" && e.key <= "6") { if (atTable()) setPeaceMode(QUICK[Number(e.key) - 1]); return; } // the quick demands (not the game speed: the table has the clock)
    if (e.key === " " && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); setPaused(!game.paused); }
    else if (e.key >= "1" && e.key <= "5" && e.key.length === 1) { if (mp && !mp.host) return; game.setSpeed(Number(e.key)); setPaused(false); }
    else if (e.key === "b" || e.key === "B") setBuildTab(!building());
    else if (e.key === "r" || e.key === "R") setResearchTab(!researching());
    else if (e.key === "f" || e.key === "F") setFocusTab(!focusing());
    else if (e.key === "p" || e.key === "P") setLawsTab(!lawsOpen());
    else if (e.key === "e" || e.key === "E") setProdTab(!prodOpen());
    else if (e.key === "a" || e.key === "A") setArmyTab(!armyOpen());
    else if ((e.key === "n" || e.key === "N") && game.navy) setNavyTab(!navyOpen());
    else if ((e.key === "w" || e.key === "W") && game.air) setAirTab(!airOpen());
    else if (e.key === "k" || e.key === "K") setStockTab(!stockOpen());
    else if (e.key === "s" || e.key === "S") setStatsTab(!statsOpen());
    else if (e.key === "g" || e.key === "G") setWarTab(!warsOpen());
    else if (e.key === "m" || e.key === "M") setMapMode(nextMode());
    else if (e.key === "d" || e.key === "D") setDiploTab(!diploOpen());
  });

  // ---------- screen enter / leave ----------
  app.onEnter.campaign = () => {
    if (!game) return;
    map.setAutoScroll(false);
    map.setAmbient(false);
    map.setZoom(2);
    map.setHighlight(-1);
    const info = WM.info && WM.info[game.player.id];
    const cap = info && info.capital ? game.states.findIndex(s => s.id === info.capital) + 1 : 0;
    const major = (window.NATIONS?.majors || []).find(n => n.name === game.player.name);
    const c = (cap && map.stateCentre(cap)) || major?.capital || map.centreOf(game.player.id);
    if (c) map.panTo(c[0], c[1]);
    app.setHeadlines(["1 JANUARY 1936 - YOUR GOVERNMENT AWAITS ORDERS", "PRESS SPACE TO START THE CLOCK, 1-5 TO SET THE SPEED",
      "CLICK ANY STATE ON THE MAP FOR ITS DOSSIER"], game.player.tag + " wire");
    renderBar();
    renderSpeed();
    paintMarks();
    $("cm-navy").hidden = !game.navy; $("cm-air").hidden = !game.air; // their map modes (and screens) from day one
  };
  app.focusTarget.campaign = () => $("c-name"); // no focus ring on Play until someone tabs to it
  app.onLeave.campaign = () => {
    resumeSet(null); // back at the menu: a reload stays there
    if (mp) { const m = mp; mp = null; m.leave(); mpControls(); }
    if (game) game.setPaused(true);
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    closePanel();
    setBuildTab(false);
    setResearchTab(false);
    setFocusTab(false);
    setLawsTab(false);
    setProdTab(false);
    $("c-leave").hidden = true;
    $("c-news").hidden = true;
    $("c-event").hidden = true;
    setInert(false);
    map.setPins([]); map.setMarks([]);
    // the world map is shared with the menus: put it back to 1936, with none of this campaign's marks on it
    if (armyOpen()) setArmyTab(false); if (navyOpen()) setNavyTab(false); if (airOpen()) setAirTab(false); if (diploOpen()) setDiploTab(false);
    $("c-peace").hidden = true; $("pc-card").hidden = true; document.body.classList.remove("peace-on"); closeNotes();
    selected.clear(); selFleets.clear(); selWings.clear(); unitsSig = "";
    map.setUnits([]); map.setFront([]); map.setWeather([]); map.setRails([]); map.setStateOverlay(null); map.setStateHighlight(0);
    mapMode = "political"; document.querySelectorAll("#c-modes [data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === "political"))); $("cm-name").textContent = "Political";
    renderLegend(); hideHover();
    map.setStateOwners(null); // 1936 borders and colours again
    canvas.style.cursor = "";
  };

  window.PPCampaign = { begin, beginMP, mpClock, loadSlot, save: saveNow, get game() { return game; }, get map() { return map; }, get mp() { return mp; } };

  // ---------- refresh: carry on where you were ----------
  // closing or reloading the page files the campaign quietly and notes its slot for this tab;
  // the next load of the page (same tab) opens it again instead of the menu. Quitting to the menu forgets it.
  const RESUME = "pp.resume";
  const resumeSet = v => { try { if (v == null) sessionStorage.removeItem(RESUME); else sessionStorage.setItem(RESUME, String(v)); } catch (e) { /* private mode */ } };
  window.addEventListener("pagehide", () => {
    if (app.current !== "campaign" || !game || mp) return;
    if (saveNow(true)) resumeSet(slot);
  });

  // dev shortcut for screenshots/tests: index.html?campaign=Germany starts that nation's campaign directly
  const dev = new URLSearchParams(location.search).get("campaign");
  let resumeAt = null; try { resumeAt = sessionStorage.getItem(RESUME); } catch (e) { /* private mode */ }
  if (!dev && resumeAt != null && readSlots()[Number(resumeAt)]) loadSlot(Number(resumeAt));
  if (dev) {
    const id = WM.nations.findIndex(n => n[0].toLowerCase() === dev.toLowerCase() || (n[2] || "").toLowerCase() === dev.toLowerCase());
    if (id >= 0) begin(id).then(() => {
      const q = new URLSearchParams(location.search);
      if (q.has("build") || q.has("state") || q.has("research") || q.has("focus")) { $("c-news").hidden = true; setInert(false); } // screenshots of the map, not the paper
      // ?act=GER,annex,AUS - make a diplomatic action happen (testing the map and the news)
      for (const v of q.getAll("act")) { const [by, type, target] = v.split(","); const n = game.nations.find(x => x.tag === by); if (n) game.doAction({ type, target, ideology: target }, { root: n.id }); }
      if (q.has("days")) for (let d = 0, n = Number(q.get("days")) || 0; d < n; d++) game.clock.advanceHours(24); // see a later date (AI focuses, built factories)
      // ?peace=POL&with=SOV - the player (and those) at war with that nation, which capitulates: the peace conference
      if (q.has("peace")) {
        const T = game.nations.find(x => x.tag === q.get("peace")), co = (q.get("with") || "").split(",").map(t => game.nations.find(x => x.tag === t)).filter(Boolean);
        if (T) { $("c-news").hidden = true; setInert(false); for (const n of [game.player, ...co]) game.diplomacy.declare(n.id, T.id); const w = game.wars.find(x => x.attackers.has(game.player.id) && x.defenders.has(T.id)); if (w) game.army.capitulate(T.id, w); }
      }
      if (q.has("prod")) { $("c-news").hidden = true; setInert(false); setProdTab(true); }
      if (q.has("laws")) { $("c-news").hidden = true; setInert(false); setLawsTab(true); const t = q.get("laws") && document.querySelector('[data-law="' + q.get("laws") + '"]'); if (t) t.dispatchEvent(new Event("mouseenter")); }
      if (q.has("focus")) { const id = q.get("focus"); if (id) game.startFocus(id); setFocusTab(true); }
      if (q.has("tab")) tab = q.get("tab");
      if (q.has("research")) { for (const id of (q.get("research") || "").split(",").filter(Boolean)) game.startResearch(id); setResearchTab(true); }
      if (q.has("build")) { setBuildTab(true); for (const sid of (q.get("build") || "").split(",").filter(Boolean)) buildAt(game.states.findIndex(s => s.id === Number(sid)) + 1); } if (new URLSearchParams(location.search).has("state")) openPanel(game.states.findIndex(s => s.id === Number(new URLSearchParams(location.search).get("state"))) + 1); });
  }
})();
