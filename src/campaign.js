// Campaign screen: top bar (nation, resources, clock), map clicks on states, state panel.
// The rules live in src/game/*.js; this file only connects them to the page.
(function () {
  const app = window.PPApp, WM = window.WORLDMAP;
  if (!app || !WM || !window.PPGame) return;
  const $ = id => document.getElementById(id);
  const map = app.map, canvas = $("world"), screen = $("campaign");
  let game = null, rafId = 0, last = 0, selectedState = 0, statesReady = null;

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

  // campaign messages arrive as telegrams: capitals, no full stop, STOP at the end
  const telegram = msg => { app.sfx.telegraph?.(); app.toast(String(msg).replace(/[.!]+$/, "").replace(/ - /g, " STOP ").toUpperCase() + " STOP"); };

  // ---------- formatting ----------
  const big = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "K" : String(Math.round(n));
  const pct = v => Math.round(v * 100) + "%";
  const IDEO = { democratic: "Democratic", fascist: "Fascist", communist: "Communist", nonaligned: "Non-aligned" };
  const CATEGORY = s => (s || "").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()) || "-";

  // ---------- start ----------
  async function begin(nationId) {
    let ws;
    try { ws = await loadStates(); } catch (e) { console.error(e); app.toast("State data failed to load - reload and try again."); return; }
    map.loadStates(ws);
    const start = (window.PP_STARTS || {})["1936"];
    setup(window.PPGame.createGame({ map: WM, states: ws.states, start, player: nationId, estimate: app.estimate }));
    slot = -1;
    app.show("campaign");
    showNewspaper();
  }
  // a new campaign opens on the morning paper
  function showNewspaper() {
    const p = game.player, major = (window.NATIONS?.majors || []).find(n => n.name === p.name);
    const NAME = p.fullName.toUpperCase();
    $("np-head").textContent = major?.opening || "NEW YEAR OPENS IN " + NAME;
    $("np-deck").textContent = p.fullName + " \u2014 1 January";
    $("np-body").textContent = major?.blurb || "A smaller power faces an uncertain year. Ministers in the capital weigh industry, the army and the friendships that may decide its fate.";
    $("np-body2").textContent = game.resources(p.id).civ + " civil works and " + game.resources(p.id).mil + " armament works are in operation.";
    $("c-news").hidden = false;
    app.sfx.page?.();
    $("np-go").focus();
  }
  $("np-go").addEventListener("click", () => { $("c-news").hidden = true; app.sfx.stamp?.(); $("c-name").focus(); });
  function setup(g) {
    game = g;
    game.onDay(() => { renderBar(); renderQueue(); renderResearch(); });
    game.onResearched(t => { telegram("Research complete - " + t.name); renderBar(); });
    game.onBuilt((d, s) => { telegram((NAMES[d.type] || "Building") + " complete in " + s.name); if (selectedState === s.index) renderPanel(); paintBuildMap(); paintMarks(); });
    game.clock.onMonth(() => saveNow(true));
    const p = game.player;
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
  function flip(id, value) {
    const el = $(id), v = String(value);
    if (el.textContent === v) return;
    el.textContent = v;
    el.classList.remove("flipping"); void el.offsetWidth; el.classList.add("flipping");
  }
  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const dispatchTime = () => { const d = game.clock.now(); return String(d.hour).padStart(2, "0") + "00 HRS \u00b7 " + d.day + " " + MONTHS[d.month - 1] + " " + d.year; };
  function renderBar() {
    if (!game) return;
    const r = game.resources(game.player.id);
    flip("r-civ", r.civ);
    flip("r-mil", r.mil);
    flip("r-man", big(r.manpower));
    flip("r-pp", Math.floor(r.politicalPower));
    flip("r-stab", pct(r.stability));
    $("c-date").textContent = dispatchTime();
    const d = game.clock.now(), day = String(d.day);
    if ($("cal-day").textContent !== day) { // tear off yesterday's page
      const cal = document.querySelector(".calendar");
      cal.classList.remove("tear"); void cal.offsetWidth; cal.classList.add("tear");
    }
    $("cal-month").textContent = MONTHS[d.month - 1];
    $("cal-day").textContent = day;
  }
  function renderSpeed() {
    const b = $("c-pause");
    b.setAttribute("aria-label", game.paused ? "Play" : "Pause");
    b.classList.toggle("play", game.paused);
    b.querySelector("use").setAttribute("href", game.paused ? "#i-play" : "#i-pause");
    document.querySelectorAll("#campaign [data-speed]").forEach(b =>
      b.setAttribute("aria-pressed", String(Number(b.dataset.speed) === game.speed)));
    screen.classList.toggle("is-paused", game.paused);
    $("dial-needle").style.setProperty("--a", game.paused ? "-75deg" : ["-75deg", "-30deg", "15deg", "60deg"][game.speed] || "0deg");
  }
  function setPaused(p) {
    game.setPaused(p);
    renderSpeed();
    if (!p) run();
  }

  // ---------- time ----------
  function frame(t) {
    rafId = 0;
    if (!game || app.current !== "campaign" || game.paused || document.hidden) return;
    const dt = last ? (t - last) / 1000 : 0;
    last = t;
    if (game.step(dt)) { $("c-date").textContent = dispatchTime(); if (selectedState) renderPanel(); }
    rafId = requestAnimationFrame(frame);
  }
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
    $("sp-owner").style.setProperty("--c", owner ? owner.color : "#555");
    $("sp-cat").textContent = CATEGORY(s.category);
    $("sp-pop").textContent = s.manpower ? big(s.manpower) : "-";
    $("sp-civ").textContent = game.hasIndustry ? s.civ : "-";
    $("sp-mil").textContent = game.hasIndustry ? s.mil : "-";
    $("sp-infra").textContent = s.infra ? s.infra + " / 5" : "-";
    const vp = (s.vp || []).reduce((a, [, v]) => a + v, 0);
    $("sp-vp").textContent = vp || "-";
    const mine = !!owner && owner.id === game.player.id;
    $("sp-yours").hidden = !mine;
    const used = s.civ + s.mil, slots = game.slotsOf(s);
    $("sp-slots").textContent = used + " / " + slots;
  }
  // ---------- research: a laboratory notebook ----------
  let field = "industry";
  const researching = () => !$("c-research").hidden;
  const EFFECT = { civOutput: ["civil works output", 100, "%"], milOutput: ["armament output", 100, "%"], manpowerRate: ["recruitable population", 100, " pts"],
    ppPerDay: ["political power a day", 1, ""], stability: ["stability", 100, "%"], researchSpeed: ["research speed", 100, "%"] };
  const effectText = t => {
    if (t.unlocks) return "Unlocks " + t.unlocks.replace(/_/g, " ");
    return Object.entries(t.modifiers || {}).map(([k, v]) => { const e = EFFECT[k]; if (!e) return k; const n = +(v * e[1]).toFixed(2); return (n > 0 ? "+" : "") + n + e[2] + " " + e[0]; }).join(", ") || "-";
  };
  function setResearchTab(open) {
    $("c-research").hidden = !open;
    $("c-research-tab").setAttribute("aria-pressed", String(open));
    if (open) { closePanel(); if (building()) setBuildTab(false); renderResearch(); app.sfx.page?.(); }
  }
  function renderResearch() {
    if (!game || !researching()) return;
    const FIELDS = (window.PP_TECHS && window.PP_TECHS.FIELDS) || {};
    // field tabs (bookmark ribbons)
    const tabs = document.querySelector("#c-research .rn-tabs");
    if (!tabs.children.length) for (const [k, label] of Object.entries(FIELDS)) {
      const b = document.createElement("button");
      b.type = "button"; b.role = "tab"; b.className = "rn-tab " + k; b.dataset.field = k; b.textContent = label;
      b.addEventListener("click", () => { field = k; renderResearch(); });
      tabs.appendChild(b);
    }
    tabs.querySelectorAll(".rn-tab").forEach(b => b.setAttribute("aria-selected", String(b.dataset.field === field)));
    // laboratories
    const labs = $("rn-labs"), active = game.research.active();
    labs.textContent = "";
    for (let i = 0; i < game.player.researchSlots; i++) {
      const a = active[i], t = a && game.techById.get(a.id), li = document.createElement("li");
      li.className = "rn-lab" + (a ? "" : " idle");
      if (a) {
        const total = Math.max(a.daysLeft, window.PPResearch.researchDays(t, game.clock.now().year, 0));
        li.innerHTML = '<span class="rn-n"></span><span class="rn-what"></span><span class="rn-days"></span><i class="rn-bar"><b></b></i><button type="button" class="rn-stop">Stop</button>';
        li.querySelector(".rn-n").textContent = "Lab " + (i + 1);
        li.querySelector(".rn-what").textContent = t.name;
        li.querySelector(".rn-days").textContent = a.daysLeft + " days";
        li.querySelector(".rn-bar b").style.width = Math.max(4, 100 - Math.round(100 * a.daysLeft / total)) + "%";
        const stop = li.querySelector(".rn-stop");
        stop.title = "Stop researching " + t.name + " (progress is lost)";
        stop.addEventListener("click", () => { game.cancelResearch(a.id); renderResearch(); });
      } else li.innerHTML = '<span class="rn-n">Lab ' + (i + 1) + '</span><span class="rn-what">- idle - pick a line of study below</span>';
      labs.appendChild(li);
    }
    // this field's techs
    $("rn-field").textContent = FIELDS[field] || field;
    const list = $("rn-list"), year = game.clock.now().year, bonus = Math.round(game.effects.totals.researchSpeed * 100);
    list.textContent = "";
    for (const t of game.techs.filter(x => x.category === field)) {
      const done = game.isResearched(t.id), on = active.some(a => a.id === t.id);
      const missing = (t.requires || []).filter(r => !game.isResearched(r));
      const li = document.createElement("li");
      li.className = "rn-tech" + (done ? " done" : on ? " on" : missing.length ? " locked" : "");
      li.innerHTML = '<span class="rn-year"></span><span class="rn-name"></span><span class="rn-eff"></span><span class="rn-act"></span>';
      li.querySelector(".rn-year").textContent = t.year;
      li.querySelector(".rn-name").textContent = t.name;
      li.querySelector(".rn-eff").textContent = effectText(t);
      const act = li.querySelector(".rn-act");
      if (done) act.textContent = "\u2713 done";
      else if (on) act.textContent = "in the lab";
      else if (missing.length) act.textContent = "needs " + game.techById.get(missing[0]).name;
      else {
        const days = window.PPResearch.researchDays(t, year, bonus);
        const b = document.createElement("button");
        b.type = "button"; b.className = "rn-go"; b.textContent = "Begin \u00b7 " + days + "d";
        b.title = (t.year > year ? "Ahead of its time: takes longer. " : "") + "Research " + t.name;
        b.addEventListener("click", () => {
          const r = game.startResearch(t.id);
          if (!r.ok) { telegram(r.why); return; }
          app.sfx.stamp?.(); renderResearch();
        });
        act.appendChild(b);
        if (t.year > year) li.classList.add("ahead");
      }
      list.appendChild(li);
    }
  }
  $("c-research-tab").addEventListener("click", () => setResearchTab(!researching()));
  $("rn-close").addEventListener("click", () => { setResearchTab(false); $("c-research-tab").focus(); });

  // ---------- construction queue ----------
  const NAMES = { civ: "Civil works", mil: "Armament works", infra: "Rail & roads" };
  // ---------- construction tab: pick a building, click a state; states coloured by how full they are ----------
  let buildType = "civ";
  const building = () => !$("c-build").hidden;
  // light green (empty) -> blue (full), HOI4-style
  const ramp = f => { f = Math.max(0, Math.min(1, f)); return [Math.round(140 - 90 * f), Math.round(225 - 115 * f), Math.round(110 + 100 * f), 190]; };
  function fullness(s) {
    if (buildType === "infra") return (s.infra + game.queued(s, "infra")) / 5;
    const slots = game.slotsOf(s);
    return slots ? (s.civ + s.mil + game.queued(s, "civ") + game.queued(s, "mil")) / slots : 1;
  }
  // map dressing: grease-pencil circles round states with work queued
  function paintMarks() {
    if (!game) return;
    map.setPins([]); // no capital pin (owner's call); pins stay available for army orders later
    const seen = new Set(), marks = [];
    for (const p of game.construction.list()) {
      if (seen.has(p.stateId)) continue;
      seen.add(p.stateId);
      const sc = map.stateCentre(p.stateId);
      if (sc) marks.push({ lon: sc[0], lat: sc[1], r: 16 });
    }
    map.setMarks(marks);
  }
  function paintBuildMap() {
    if (!game || !building()) { map.setStateOverlay(null); return; }
    const colours = new Map();
    for (const s of game.player.states) colours.set(s.index, ramp(fullness(s)));
    map.setStateOverlay(colours);
  }
  function setBuildTab(open) {
    if (open && researching()) setResearchTab(false);
    $("c-build").hidden = !open;
    $("c-build-tab").setAttribute("aria-pressed", String(open));
    if (open) closePanel();
    paintBuildMap();
    renderQueue();
  }
  $("c-build-tab").addEventListener("click", () => setBuildTab(!building()));
  $("cb-close").addEventListener("click", () => { setBuildTab(false); $("c-build-tab").focus(); });
  document.querySelectorAll("#c-build [data-build]").forEach(b => b.addEventListener("click", () => {
    buildType = b.dataset.build;
    document.querySelectorAll("#c-build [data-build]").forEach(x => x.setAttribute("aria-checked", String(x === b)));
    const infra = buildType === "infra";
    $("cb-key").textContent = infra ? "Rail & roads level" : "State factory slots used";
    $("cb-lo").textContent = infra ? "0" : "Room to build";
    $("cb-hi").textContent = infra ? "5" : "Full";
    paintBuildMap();
  }));
  function buildAt(index) {
    const r = game.build(buildType, index);
    if (!r.ok) { telegram(r.why); return; }
    app.sfx.stamp?.();
    const st = $("cb-stamp");
    st.classList.remove("hit"); void st.offsetWidth; st.classList.add("hit");
    renderQueue();
    paintBuildMap();
    paintMarks();
  }

  function renderQueue(focusId) {
    const list = game.construction.list(), box = $("cq-list");
    // keep keyboard focus on the same order's Cancel button across the daily redraw
    const held = focusId ?? (document.activeElement?.classList.contains("cq-x") ? Number(document.activeElement.dataset.id) : null);
    $("cb-mark").hidden = !list.length;
    $("cq-empty").hidden = !!list.length;
    $("cq-count").textContent = list.length ? "(" + list.length + ")" : "";
    box.textContent = "";
    const civ = game.resources(game.player.id).civ;
    let left = civ;
    for (const p of list) {
      const s = game.states[p.stateId - 1], cost = window.PPConstruction.COST[p.type];
      const share = Math.min(15, Math.max(0, left)); left -= share;
      const li = document.createElement("li");
      li.className = "cq-item " + p.type;
      const days = share ? Math.ceil((cost - p.progress) / (share * 5)) : null;
      li.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-' + p.type + '"/></svg>'
        + '<span class="cq-what"></span><span class="cq-days"></span><i class="cq-bar"><b style="width:' + Math.floor(100 * p.progress / cost) + '%"></b></i>';
      li.querySelector(".cq-what").textContent = s ? s.name : "?"; // the icon says what; the room goes to where
      li.title = NAMES[p.type] + " \u2014 " + (s ? s.name : "?") + (share ? " (" + share + " civ \u00b7 " + days + "d)" : " (waiting: every civil works is on an earlier order)");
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
  const readSlots = () => { try { const a = JSON.parse(localStorage.getItem("pp.saves") || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  function saveNow(quiet) {
    if (!game) return false;
    const slots = readSlots();
    while (slots.length < 3) slots.push(null);
    if (slot < 0) { // first save: an empty slot, else the oldest
      slot = slots.findIndex(x => !x);
      if (slot < 0) slot = slots.reduce((o, x, i) => (x.savedAt < slots[o].savedAt ? i : o), 0);
    }
    try {
      slots[slot] = { nation: game.player.fullName, tag: game.player.tag, date: game.clock.label().replace(/^\d\d:00, /, ""), savedAt: Date.now(), text: game.serialize() };
      localStorage.setItem("pp.saves", JSON.stringify(slots));
      if (!quiet) telegram("Campaign filed - " + slots[slot].date);
      return true;
    } catch (e) { console.error(e); app.toast("Could not save: " + e.message); return false; }
  }
  async function loadSlot(i) {
    const s = readSlots()[i];
    if (!s || !s.text) return;
    let ws;
    try { ws = await loadStates(); } catch (e) { app.toast("State data failed to load - reload and try again."); return; }
    try {
      const { game: g } = window.PPGame.loadGame(s.text, { map: WM, states: ws.states, starts: window.PP_STARTS || {}, estimate: app.estimate });
      map.loadStates(ws);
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

  // ---------- map: tap a state, drag to pan ----------
  let drag = null;
  canvas.addEventListener("pointerdown", e => {
    if (app.current !== "campaign" || !e.isPrimary || e.button !== 0 || drag) return;
    drag = { x: e.clientX, y: e.clientY, last: e.clientX, lastY: e.clientY, moved: false, id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", e => {
    if (app.current !== "campaign") return;
    if (drag && drag.id === e.pointerId) {
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) { drag.moved = true; canvas.classList.add("dragging"); }
      if (drag.moved) { map.panBy(e.clientX - drag.last, e.clientY - drag.lastY); drag.last = e.clientX; drag.lastY = e.clientY; }
      return;
    }
    const at = map.stateAt(e.clientX, e.clientY);
    canvas.style.cursor = at && (!building() || game.states[at - 1]?.owner === game.player.id) ? (building() ? "copy" : "pointer") : "grab";
  });
  const endDrag = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const tap = !drag.moved;
    drag = null;
    canvas.classList.remove("dragging");
    if (tap && e.type === "pointerup" && app.current === "campaign") {
      const index = map.stateAt(e.clientX, e.clientY);
      if (building()) { if (index) buildAt(index); }
      else if (index) { app.sfx.click(); openPanel(index); } else closePanel();
    }
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  // ---------- controls ----------
  $("c-pause").addEventListener("click", () => setPaused(!game.paused));
  document.querySelectorAll("#campaign [data-speed]").forEach(b => b.addEventListener("click", () => {
    game.setSpeed(Number(b.dataset.speed));
    setPaused(false);
  }));
  $("sp-close").addEventListener("click", () => { app.sfx.page?.(); closePanel(); }); // tear-off rustle
  // leaving loses the campaign until saving exists, so ask first
  let wasPaused = true;
  function askLeave() {
    wasPaused = game.paused;
    setPaused(true);
    $("c-leave").hidden = false;
    $("c-stay").focus();
  }
  function closeLeave() { $("c-leave").hidden = true; setPaused(wasPaused); $("c-menu").focus(); }
  $("c-menu").addEventListener("click", askLeave);
  $("c-stay").addEventListener("click", closeLeave);
  $("c-leave-go").addEventListener("click", () => { saveNow(true); $("c-leave").hidden = true; app.back(); });
  $("c-save").addEventListener("click", () => saveNow(false));
  document.addEventListener("keydown", e => {
    if (app.current !== "campaign" || !game) return;
    if (e.target.closest && e.target.closest("input, textarea")) return;
    if (e.key === "Escape") {
      if (!$("c-news").hidden) { $("np-go").click(); return; }
      if (!$("c-leave").hidden) closeLeave();
      else if (researching()) setResearchTab(false);
      else if (building()) setBuildTab(false);
      else if (!$("state-panel").hidden) closePanel();
      return;
    }
    if (!$("c-leave").hidden || !$("c-news").hidden) return; // the dialog owns the keyboard
    if (e.key === " " && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); setPaused(!game.paused); }
    else if (e.key === "1" || e.key === "2" || e.key === "3") { game.setSpeed(Number(e.key)); setPaused(false); }
    else if (e.key === "b" || e.key === "B") setBuildTab(!building());
    else if (e.key === "r" || e.key === "R") setResearchTab(!researching());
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
    app.setHeadlines(["1 JANUARY 1936 - YOUR GOVERNMENT AWAITS ORDERS", "PRESS SPACE TO START THE CLOCK, 1-3 TO SET THE SPEED",
      "CLICK ANY STATE ON THE MAP FOR ITS DOSSIER"], game.player.tag + " wire");
    renderBar();
    renderSpeed();
    paintMarks();
  };
  app.focusTarget.campaign = () => $("c-name"); // no focus ring on Play until someone tabs to it
  app.onLeave.campaign = () => {
    if (game) game.setPaused(true);
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    closePanel();
    setBuildTab(false);
    setResearchTab(false);
    $("c-leave").hidden = true;
    $("c-news").hidden = true;
    map.setPins([]); map.setMarks([]);
    canvas.style.cursor = "";
  };

  window.PPCampaign = { begin, loadSlot, save: saveNow, get game() { return game; } };

  // dev shortcut for screenshots/tests: index.html?campaign=Germany starts that nation's campaign directly
  const dev = new URLSearchParams(location.search).get("campaign");
  if (dev) {
    const id = WM.nations.findIndex(n => n[0].toLowerCase() === dev.toLowerCase() || (n[2] || "").toLowerCase() === dev.toLowerCase());
    if (id >= 0) begin(id).then(() => {
      const q = new URLSearchParams(location.search);
      if (q.has("build") || q.has("state") || q.has("research")) $("c-news").hidden = true; // screenshots of the map, not the paper
      if (q.has("research")) { for (const id of (q.get("research") || "").split(",").filter(Boolean)) game.startResearch(id); setResearchTab(true); }
      if (q.has("build")) { setBuildTab(true); for (const sid of (q.get("build") || "").split(",").filter(Boolean)) buildAt(game.states.findIndex(s => s.id === Number(sid)) + 1); } if (new URLSearchParams(location.search).has("state")) openPanel(game.states.findIndex(s => s.id === Number(new URLSearchParams(location.search).get("state"))) + 1); });
  }
})();
