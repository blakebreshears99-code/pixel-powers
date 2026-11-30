(function () {
  const $ = id => document.getElementById(id);
  const HEADLINES = [
    "RHINELAND REMILITARISED", "CIVIL WAR ERUPTS IN SPAIN", "ITALIAN FORCES ENTER ADDIS ABABA",
    "OLYMPIC GAMES OPEN IN BERLIN", "LEAGUE OF NATIONS LIFTS SANCTIONS", "FIVE-YEAR PLAN TARGETS RAISED",
    "NAVAL TREATY TALKS COLLAPSE", "NEW AIRLINER ENTERS SERVICE", "ROOSEVELT RE-ELECTED IN LANDSLIDE",
  ];

  const body = document.body;

  // ---------- news ticker content (world headlines, or the selected nation's wire) ----------
  function setHeadlines(list, label) {
    const old = document.querySelector(".ticker-track");
    const track = document.createElement("div");
    track.className = "ticker-track";
    $("ticker-label").textContent = label;
    $("ticker-label").setAttribute("aria-label", "Hold " + label + " headlines"); // names the active wire; aria-pressed carries held
    for (let copy = 0; copy < 2; copy++) // doubled so the loop is seamless; only the first copy is read aloud
      list.forEach(h => {
        const s = document.createElement("span");
        s.textContent = h;
        if (copy) s.setAttribute("aria-hidden", "true");
        track.appendChild(s);
      });
    stopWire();
    old.replaceWith(track); // one DOM swap; the new element starts its scroll from the first headline
  }

  // ---------- the campaign's live wire: one continuous scroll; new headlines join the end of the line, read ones
  // leave on the left (rebuilding the strip for every headline made it jump back at high game speeds) ----------
  const wire = { list: [], queue: [], seen: new Set(), next: 0, x: 0, last: 0, raf: 0, track: null };
  const WIRE_SPEED = 70; // pixels a second
  function stopWire() { if (wire.raf) cancelAnimationFrame(wire.raf); wire.raf = 0; wire.track = null; }
  function wireSpan(text) { const s = document.createElement("span"); s.textContent = text; return s; }
  function wireNext() { // fresh news first, then round the latest headlines again (skipping ones already on the strip)
    if (wire.queue.length) return wire.queue.shift();
    if (!wire.list.length) return null;
    const showing = new Set([...wire.track.children].map(s => s.textContent));
    for (let k = 0; k < wire.list.length; k++) {
      const t = wire.list[wire.next % wire.list.length]; wire.next++;
      if (!showing.has(t)) return t;
    }
    return showing.size ? null : wire.list[0]; // everything is already showing: wait for room rather than repeat
  }
  function wireFill() {
    const tk = $("ticker"), tr = wire.track, w = tk.clientWidth || innerWidth;
    for (let guard = 0; guard < 40 && tr.scrollWidth + wire.x < w * 2; guard++) {
      const t = wireNext(); if (t === null) break;
      tr.appendChild(wireSpan(t));
    }
  }
  function wireFrame(now) {
    wire.raf = requestAnimationFrame(wireFrame);
    const tk = $("ticker"), tr = wire.track; if (!tr || !tr.isConnected) { stopWire(); return; }
    const dt = Math.min(0.1, (now - (wire.last || now)) / 1000); wire.last = now;
    const still = tk.classList.contains("held") || tk.matches(":hover") || document.body.classList.contains("paused") || !document.body.classList.contains("motion-ok");
    if (!still) wire.x -= WIRE_SPEED * dt;
    let first = tr.firstElementChild;
    while (first && wire.x + first.offsetWidth < 0 && tr.children.length > 1) { wire.x += first.offsetWidth; first.remove(); first = tr.firstElementChild; }
    wireFill();
    tr.style.transform = "translateX(" + Math.round(wire.x) + "px)";
  }
  function setWire(list, label) {
    $("ticker-label").textContent = label;
    $("ticker-label").setAttribute("aria-label", "Hold " + label + " headlines");
    const fresh = list.filter(h => !wire.seen.has(h));
    for (const h of fresh.reverse()) { wire.queue.push(h); wire.seen.add(h); } // oldest of the new first
    if (wire.queue.length > 12) wire.queue.splice(0, wire.queue.length - 12);
    if (wire.seen.size > 400) wire.seen = new Set(list);
    wire.list = list.slice();
    if (!wire.track || !wire.track.isConnected) {
      const old = document.querySelector(".ticker-track"), tr = document.createElement("div");
      tr.className = "ticker-track live"; tr.setAttribute("aria-live", "off");
      old.replaceWith(tr); wire.track = tr; wire.x = 0; wire.last = 0;
      wireFill();
      if (!wire.raf) wire.raf = requestAnimationFrame(wireFrame);
    }
  }

  // ---------- compact dossier: More / Less ----------
  $("card-more").addEventListener("click", () => {
    const open = !$("nation-card").classList.contains("expanded");
    $("nation-card").classList.toggle("expanded", open);
    $("card-more").setAttribute("aria-expanded", String(open));
    $("card-more").textContent = open ? "Fewer details" : "More details";
    if (!open) onMotionPaused(); // collapsing mid-sentence finishes the (now hidden) typing and its ticks
  });

  // ---------- wire hold: read the headlines without pausing everything ----------
  $("ticker-label").addEventListener("click", () => {
    const held = !$("ticker").classList.contains("held");
    const tk = $("ticker"), track = tk.querySelector(".ticker-track");
    // where the reader is: the moving track's offset, or (if already static, e.g. globally paused) the manual scroll
    const tf = getComputedStyle(track).transform;
    const shift = !held ? 0 : tf && tf !== "none" ? -new DOMMatrixReadOnly(tf).m41 : tk.scrollLeft;
    $("ticker").classList.toggle("held", held);
    $("ticker-label").setAttribute("aria-pressed", String(held));
    $("ticker-label").dataset.state = held ? "Held" : "";
    if (held && !track.classList.contains("live")) tk.scrollLeft = shift; // the held strip shows the same headline that was moving past (the live wire just stops where it is)
    $("ticker-label").title = held ? "Resume the headlines" : "Hold the headlines";
    syncMotion(); // refreshes whether the headline viewport is focusable
  });

  // ---------- toast ----------
  const toast = $("toast");
  let timer, pending;
  function hideToast() {
    toast.classList.remove("show");
    clearTimeout(pending);
    pending = setTimeout(() => { toast.textContent = ""; }, 250); // drop stale text from the live region after the fade
  }
  function say(msg) {
    // clear first so repeating the same message is announced again by screen readers
    toast.textContent = "";
    clearTimeout(timer); clearTimeout(pending);
    pending = setTimeout(() => {
      toast.textContent = msg;
      toast.classList.add("show");
      timer = setTimeout(hideToast, 4000 + msg.length * 40); // long enough to read
    }, 30);
  }

  // ---------- settings: validated against the allowed values, safe if storage is blocked ----------
  const ALLOWED = {
    speed: ["0.5", "1", "2"], motion: ["auto", "on", "off"],
    planes: ["on", "off"], ticker: ["on", "off"], alerts: ["on", "off"], sound: ["on", "off"], mapstyle: ["classic", "atlas"],
    difficulty: ["civilian", "recruit", "regular", "veteran", "elite", "custom"], histai: ["on", "off"],
    counters: ["all", "involved", "off"], flags: ["hd", "pixel"], tips: ["fast", "normal", "slow", "off"], volume: ["low", "medium", "high"],
    autosave: ["month", "year", "off"], mapdraw: ["gpu", "classic"], sim: ["worker", "page"],
  };
  const DEFAULTS = { speed: "1", motion: "auto", planes: "on", ticker: "on", alerts: "on", sound: "on", mapstyle: "classic", difficulty: "regular", histai: "on",
    counters: "all", flags: "hd", tips: "normal", volume: "medium", autosave: "month", mapdraw: "gpu", sim: "worker" };
  const settings = { ...DEFAULTS };
  window.PPSettings = settings; // read live by the campaign, the tooltips and the flags
  const sfx = window.PixelSound || { setEnabled() {}, click() {}, tick() {}, horn() {} };
  try {
    const stored = JSON.parse(localStorage.getItem("pp.settings") || "{}");
    if (stored && typeof stored === "object")
      for (const k in ALLOWED) if (ALLOWED[k].includes(String(stored[k]))) settings[k] = String(stored[k]);
    // custom difficulty values: clamped by the game's own limits
    if (stored && stored.custom && window.PPGame) settings.custom = window.PPGame.cleanCustom(stored.custom);
  } catch (e) { /* ignore */ }
  if (!settings.custom && window.PPGame) settings.custom = window.PPGame.cleanCustom(null);
  { const q = new URLSearchParams(location.search).get("mapstyle"); if (ALLOWED.mapstyle.includes(q)) settings.mapstyle = q; } // screenshots / sharing a look
  { const q = new URLSearchParams(location.search).get("mapdraw"); if (ALLOWED.mapdraw.includes(q)) settings.mapdraw = q; } // compare the painters
  { const q = new URLSearchParams(location.search).get("sim"); if (q === "main" || q === "page") settings.sim = "page"; else if (q === "worker") settings.sim = "worker"; } // where the clock runs (src/simclient.js)
  const saveSettings = () => { try { localStorage.setItem("pp.settings", JSON.stringify(settings)); } catch (e) { /* ignore */ } };

  // ---------- map (optional: every screen still works without it) ----------
  const hasData = !!(window.WORLDMAP && Array.isArray(window.WORLDMAP.nations) && window.NATIONS);
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pauseBtn = $("pause");
  let map = null;
  try {
    if (!window.PixelMap || !hasData) throw new Error("map scripts not loaded");
    map = window.PixelMap.start($("world"), () => syncMotion());
  } catch (err) {
    console.error("World map failed to start:", err);
  }

  // Motion state comes from the map when it runs, otherwise straight from the setting / OS preference,
  // so CSS motion (title bob, ticker) is always governed even without a canvas.
  function motionPaused() {
    if (map) return map.isPaused();
    return settings.motion === "off" || (settings.motion === "auto" && motionQuery.matches);
  }
  function syncMotion() {
    const p = motionPaused();
    const tk = $("ticker");
    if (p || tk.classList.contains("held")) tk.tabIndex = 0;
    else { tk.removeAttribute("tabindex"); tk.scrollLeft = 0; } // moving again: drop any held/paused scroll offset // paused headlines can be scrolled by keyboard
    body.classList.toggle("map-live", !!map);
    body.classList.toggle("paused", p);
    if (p) onMotionPaused();
    body.classList.toggle("motion-ok", !p);
    pauseBtn.hidden = !map || current !== "menu"; // only the title screen's map moves on its own
    pauseBtn.setAttribute("aria-pressed", String(p));
    pauseBtn.title = p ? "Resume the map animation" : "Pause the map animation";
    pauseBtn.querySelector(".motion-lbl").textContent = p ? "Resume motion" : "Pause motion";
  }
  motionQuery.addEventListener?.("change", syncMotion);
  pauseBtn.addEventListener("click", () => {
    if (!map) return;
    map.setPaused(!map.isPaused());
    settings.motion = map.isPaused() ? "off" : "on";
    saveSettings(); syncSegs(); syncMotion();
  });

  const HIST_NOTE = {
    on: "Nations follow their real 1936-45 paths: the same war, where you can change it.",
    off: "Nations may take other political paths: a different war every game.",
  };
  function applySettings(changed) {
    const histNote = document.getElementById("hist-note");
    if (histNote) histNote.textContent = HIST_NOTE[settings.histai] || "";
    body.classList.toggle("no-ticker", settings.ticker === "off");
    body.classList.toggle("no-alerts", settings.alerts === "off");
    body.dataset.mapstyle = settings.mapstyle; // "atlas": the map as a faded printed atlas
    map?.setBaseFilter(settings.mapstyle === "atlas" ? "sepia(0.5) saturate(0.6) contrast(0.88) brightness(1.12)" : "none");
    if (!changed || changed === "mapdraw") map?.setRenderer?.(settings.mapdraw);
    sfx.setEnabled(settings.sound === "on");
    sfx.setVolume?.({ low: 0.45, medium: 1, high: 1.8 }[settings.volume] || 1);
    if (changed === "flags" || changed === "counters") window.dispatchEvent(new Event("pp-settings"));
    if (map) {
      map.configure({
        speed: Number(settings.speed),
        planes: settings.planes === "on" && current === "menu", // aircraft belong to the title screen only
      });
      map.setAutoScroll(current === "menu"); // the map holds still behind Play and dialogs
      map.setAmbient(current === "menu");    // ...and stops blinking, so its frame loop can go idle
      map.setZoom(current === "menu" ? 0 : 2); // whole world (one light image) behind the title, close HOI4 view elsewhere
      if (!changed || changed === "motion") {
        if (settings.motion === "on") map.setPaused(false);
        else if (settings.motion === "off") map.setPaused(true);
        else map.setMotionAuto();
      }
    }
    syncMotion();
  }

  // ---------- screens + browser history ----------
  const screens = {};
  document.querySelectorAll(".screen").forEach(s => { screens[s.dataset.screen] = s; });
  let current = "menu", lastMenuButton = null, estimateNation = null;
  const onEnter = {}, onLeave = {};

  // history can be unavailable (sandboxed frames, some file:// setups): navigation still works without it
  const hist = (fn, ...args) => { try { history[fn](...args); return true; } catch (e) { return false; } };
  // Every entry this app writes is { app: true, screen, depth }: depth 0 = the menu base entry,
  // depth 1 = a screen pushed on top of it. Back only calls history.back() when depth says there is
  // an app-owned entry underneath; otherwise it rewrites the current entry to the menu.
  const entry = (screen, depth) => ({ app: true, screen, depth });
  const ownEntry = st => !!(st && st.app === true && isScreen(st.screen) && (st.depth === 0 || st.depth === 1));
  const MENU_URL = () => location.pathname + location.search;
  const isScreen = name => typeof name === "string" && Object.hasOwn(screens, name);
  function show(name, { push = true } = {}) {
    if (!isScreen(name) || name === current) return;
    hideToast();
    const prev = current;
    screens[prev].hidden = true;
    screens[name].hidden = false;
    body.className = body.className.replace(/\bscreen-\S+/g, "").trim() + " screen-" + name;
    current = name;
    onLeave[prev]?.();
    onEnter[name]?.();
    if (push) hist("pushState", entry(name, name === "menu" ? 0 : 1), "", name === "menu" ? MENU_URL() : "#" + name);
    applySettings("screen");
    // focus: a screen's preferred control, or the button that opened it when returning to the menu
    const target = name === "menu" ? (screens.menu.querySelector('[data-go="' + prev + '"]') || lastMenuButton || screens.menu.querySelector(".btn"))
      : focusTarget[name]?.() || screens[name].querySelector("button:not([disabled]):not([tabindex='-1']), input:not([disabled])");
    target?.focus({ preventScroll: true });
  }
  // In-app Back mirrors the browser's Back button so the history stack stays consistent.
  function back() {
    if (ownEntry(history.state) && history.state.depth === 1) {
      try { history.back(); return; } catch (e) { /* fall through */ }
    }
    // no app-owned menu entry underneath: turn this entry into the menu so reload doesn't reopen the screen
    hist("replaceState", entry("menu", 0), "", MENU_URL());
    show("menu", { push: false });
  }
  window.addEventListener("popstate", e => {
    // entries made by editing the address bar have no state: fall back to the (validated) fragment
    const hash = location.hash.slice(1);
    const own = ownEntry(e.state);
    const name = own ? e.state.screen : isScreen(hash) ? hash : "menu";
    // an entry we didn't create (address-bar edit) is adopted at depth 0: nothing app-owned is assumed below it
    if (!own) hist("replaceState", entry(name, 0), "");
    show(name === "campaign" && !(window.PPCampaign && window.PPCampaign.game) ? "play" : name, { push: false });
  });

  document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => {
    lastMenuButton = b;
    show(b.dataset.go);
  }));
  document.querySelectorAll("[data-back]").forEach(b => b.addEventListener("click", back));
  const focusTarget = {};

  // ---------- Play: nation select ----------
  let selected = -1, userPicked = true, fromFinder = false, onMotionPaused = () => {}, finderReset = () => {};
  if (hasData) {
    const NAT = window.NATIONS, WM = window.WORLDMAP;
    const indexOf = name => (map ? map.nationIndex(name) : WM.nations.findIndex(n => n[0] === name));
    const ideologyOf = name => NAT.majors.find(n => n.name === name)?.ideology || NAT.minors[name] || "nonaligned";
    // every nation, keyboard reachable via a type-ahead field
    const all = $("all-nations");
    WM.nations.map(n => n[0]).sort().forEach(name => {
      const o = document.createElement("option");
      o.value = name;
      all.appendChild(o);
    });
    const find = $("find-nation");
    const findMsg = $("find-msg");
    // several nations share the prefix: list them as buttons to pick from directly
    const matchBox = $("find-matches");
    function resetFinder(value = "", message = "") {
      find.value = value;
      clearMatches();
      findMsg.classList.add("info");
      findMsg.textContent = message;
      if (selected >= 0) $("start-note").textContent = "";
    }
    finderReset = resetFinder;
    function clearMatches() { matchBox.textContent = ""; matchBox.hidden = true; }
    function showMatches(hits) {
      findMsg.classList.add("info");
      const shown = hits.slice(0, 8);
      findMsg.textContent = hits.length > shown.length
        ? "Showing " + shown.length + " of " + hits.length + " matches - type more letters."
        : hits.length + " matches - pick one below.";
      matchBox.textContent = "";
      matchBox.hidden = false;
      shown.forEach(i => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "match"; b.textContent = WM.nations[i][0];
        b.addEventListener("click", () => { find.value = WM.nations[i][0]; pickTyped(); find.focus(); });
        matchBox.appendChild(b);
      });
    }
    const lowerNames = WM.nations.map(n => n[0].toLowerCase());
    const pickTyped = () => {
      const q = find.value.trim().toLowerCase();
      if (!q) { findMsg.textContent = ""; return; }
      // exact name first, then a unique prefix ("swe" -> Sweden)
      let id = lowerNames.indexOf(q);
      if (id < 0) {
        const hits = [];
        for (let i = 0; i < WM.nations.length; i++) if (lowerNames[i].startsWith(q)) hits.push(i);
        if (hits.length === 1) id = hits[0];
        else if (hits.length > 1) { showMatches(hits); return; }
      }
      if (id >= 0) {
        fromFinder = true;
        if (id !== selected) select(id); // input + change can both deliver one datalist pick
        fromFinder = false;
        resetFinder(WM.nations[id][0]); // also clears a pending status when the pick is the current nation
        if (!matchMedia("(pointer: coarse)").matches) find.select();
      }
      else { findMsg.classList.remove("info"); findMsg.textContent = 'No nation matches "' + find.value.trim() + '".'; }
    };
    find.addEventListener("input", e => {
      clearMatches();
      findMsg.classList.add("info");
      // pending query: say so, so it's clear the dossier (and Start) still use the current nation
      const cur = selected >= 0 ? WM.nations[selected][0] : "the current nation";
      const pending = !!find.value.trim() && find.value.trim().toLowerCase() !== cur.toLowerCase();
      const msg = pending ? "Press Enter or Go to switch from " + cur + "." : "";
      if (findMsg.textContent !== msg) findMsg.textContent = msg; // live regions only speak on real changes
      const note = pending
        ? "Start uses " + cur + " - your search isn't applied yet."
        : "";
      if ($("start-note").textContent !== note) $("start-note").textContent = note;
      // a suggestion picked from the list arrives as one replacement (not typing), so select it right away;
      // typed text waits for Enter so "Niger" doesn't fire while someone is typing "Nigeria"
      const exact = lowerNames.includes(find.value.trim().toLowerCase());
      if (e.inputType === "insertReplacementText" || (e.inputType === undefined && exact)) pickTyped();
    });
    find.addEventListener("keydown", e => { if (e.key === "Enter") pickTyped(); });
    $("find-go").addEventListener("click", pickTyped);

    function select(id) {
      if (!(id >= 0 && id < WM.nations.length)) return;
      selected = id;
      const name = WM.nations[id][0];
      findMsg.textContent = "";
      clearMatches();
      if (document.activeElement === find && matchMedia("(pointer: coarse)").matches) find.blur();
      if (!fromFinder) find.value = ""; // a map or list pick shouldn't leave stale text in the finder
      $("start-note").textContent = "";
      try { sessionStorage.setItem("pp.selected", name); } catch (e) { /* ignore */ }
      const major = NAT.majors.find(n => n.name === name);
      const ideo = ideologyOf(name);
      $("card-plate").style.setProperty("--c", WM.nations[id][1]);
      const tag = major ? major.tag : name.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();
      $("card-tag").textContent = tag;
      // the real flag (from your HOI4 import) replaces the coloured plate
      const hasFlag = window.PPFlags && window.PPFlags.paint($("card-flag"), id, (WM.info && WM.info[id] && WM.info[id].ideology) || ideo, 2);
      $("card-plate").classList.toggle("has-flag", !!hasFlag);
      $("tab-tag").textContent = tag;
      stampCard("Classified", false);
      if (selected !== -1 && userPicked) sfx.click();
      const generic = NAT.minorNews.map(h => h.replace("{N}", name.toUpperCase()));
      setHeadlines(major ? [major.opening, ...generic.slice(0, 3)] : generic, tag + " wire"); // dated 1 January, like the dossier
      $("card-name").textContent = (WM.info && WM.info[id] && WM.info[id].fullName) || name;
      $("card-ideo").textContent = NAT.ideologyLabel[ideo];
      $("card-ideo").className = "ideo " + ideo;
      // real 1936 industry (HOI4 import) overrides the bundled estimates, matching the campaign's numbers
      const real = WM.info && WM.info[id] && WM.info[id].population ? WM.info[id] : null;
      const showReal = () => {
        if (!real) return;
        const start = (window.PP_STARTS || {})["1936"], laws = { ...(start?.defaultLaws || {}), ...(start?.nations?.[real.tag]?.laws || {}) };
        const rate = (window.PPGame?.CONSCRIPTION || {})[laws.conscription] || 0.015;
        const man = real.population * rate;
        $("card-civ").textContent = real.civ;
        $("card-mil").textContent = real.mil;
        $("card-man").textContent = man >= 1e6 ? (man / 1e6).toFixed(1) + "M" : Math.round(man / 1e3) + "K";
      };
      if (major) {
        $("card-leader").textContent = major.leader;
        $("card-gov").textContent = major.government;
        $("card-faction").textContent = major.faction;
        $("card-civ").textContent = major.civ;
        $("card-mil").textContent = major.mil;
        $("card-man").textContent = major.manpower;
        setPips(major.difficulty);
        typeBlurb(major.blurb);
        showReal();
      } else {
        // minor nations: rough figures scaled from land area
        const area = map ? map.areaOf(id) : null; // land area comes from the map; unknown without it
        const ch = (window.PP_CHALLENGE || {})[(WM.info && WM.info[id] && WM.info[id].tag) || ""];
        $("card-leader").textContent = (ch && ch.leader) || "-";
        $("card-gov").textContent = (ch && ch.government) || "Minor nation";
        $("card-faction").textContent = "None";
        $("card-civ").textContent = area === null ? "-" : Math.max(1, Math.round(Math.sqrt(area) / 4));
        $("card-mil").textContent = area === null ? "-" : Math.max(1, Math.round(Math.sqrt(area) / 9));
        $("card-man").textContent = area === null ? "-" : Math.max(0.1, area / 9000).toFixed(1) + "M";
        setPips(ch ? ch.level : 3);
        typeBlurb(ch ? ch.note : "A minor nation. Survive, pick a side, or carve out your own path.");
        showReal();
      }
      if (map) {
        // majors centre on their capital, not on the average of a global empire
        const c = major?.capital || map.centreOf(id);
        map.setHighlight(id, c ? { text: name, lon: c[0], lat: c[1] } : null);
        selectionGeo = c; // keep the geographic target so layout changes can re-aim at it
        aimAtSelection();
      }
    }
    // typewriter blurb: screen readers get the full text at once (#card-blurb), the eye gets the typing
    let typing = 0;
    function finishTyping() {
      if (!typing) return;
      clearInterval(typing); typing = 0;
      $("blurb-type").textContent = $("card-blurb").textContent;
      $("blurb-type").parentElement.classList.add("done");
    }
    onMotionPaused = finishTyping; // pausing animation completes the dossier text immediately
    function typeBlurb(text) {
      $("card-blurb").textContent = text;
      const out = $("blurb-type"), wrap = out.parentElement;
      clearInterval(typing);
      wrap.classList.remove("done");
      if (body.classList.contains("paused")) { out.textContent = text; wrap.classList.add("done"); return; }
      let i = 0;
      if (wrap.offsetParent === null) { out.textContent = text; wrap.classList.add("done"); return; } // hidden: no typing, no ticks
      out.textContent = "";
      typing = setInterval(() => {
        i += 2;
        out.textContent = text.slice(0, i);
        if (i % 6 === 0) sfx.tick();
        if (i >= text.length) { clearInterval(typing); typing = 0; wrap.classList.add("done"); }
      }, 28);
    }
    function stampCard(text, approved) {
      const st = $("stamp");
      st.textContent = text;
      st.classList.toggle("approved", approved);
      st.classList.add("hit");
      st.getAnimations().forEach(a => { a.cancel(); a.play(); }); // replays even if "hit" was already set
    }
    // centre of the map area left uncovered by the Play panels, as viewport fractions
    // re-aim at the selected nation (selection, rotation/resize); dragging the map releases this
    let selectionGeo = null;
    function aimAtSelection() {
      if (!map || !selectionGeo) return;
      const [fx, fy] = openMapFocus();
      map.panTo(selectionGeo[0], selectionGeo[1], fx, fy);
    }
    let reaim = 0;
    const queueReaim = () => {
      if (current !== "play" || reaim) return;
      reaim = requestAnimationFrame(() => { reaim = 0; if (current === "play") aimAtSelection(); });
    };
    window.addEventListener("resize", queueReaim);
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(queueReaim);
      ro.observe(document.querySelector("#play .topbar"));
      ro.observe($("nation-card"));
    }
    // centre of the map area the Play UI leaves open (top bar above; dossier at the right or, on phones, below)
    function openMapFocus() {
      const vw = innerWidth, vh = innerHeight;
      const card = $("nation-card").getBoundingClientRect();
      const top = document.querySelector("#play .topbar").getBoundingClientRect().bottom;
      const below = card.left < vw / 3; // phone: the dossier spans the bottom
      if (below) return [0.5, Math.min(0.9, Math.max(0.1, ((top + card.top) / 2 - 20) / vh))];
      return [Math.min(0.9, Math.max(0.1, card.left / 2 / vw)), Math.min(0.8, Math.max(0.2, (top + vh) / 2 / vh))];
    }
    function setPips(n) {
      const labels = ["", "Easy", "Normal", "Hard", "Very hard"];
      const d = $("card-diff");
      d.textContent = "";
      const pips = document.createElement("span");
      pips.className = "pips";
      pips.setAttribute("aria-hidden", "true");
      for (let i = 0; i < 4; i++) pips.appendChild(document.createElement(i < n ? "b" : "i"));
      d.append(pips, " " + labels[n]);
    }


    // ---- game difficulty (HOI4's five), with a typed slip as the hover/focus tooltip ----
    (function difficultyPicker() {
      const D = (window.PPGame && window.PPGame.DIFFICULTY) || {};
      const row = $("diff-row"), tip = $("diff-tip");
      const LABEL = { civOutput: "construction speed", milOutput: "factory output", researchSpeed: "research speed",
        stability: "stability", manpowerRate: "of the population recruitable" };
      const lines = mods => Object.entries(mods).map(([k, v]) => (v > 0 ? "+" : "") + Math.round(v * 1000) / 10 + "% " + (LABEL[k] || k));
      const levelOf = key => key === "custom" ? { ...settings.custom, about: "Your own rules. Click to adjust." } : D[key];
      function tipText(key) {
        const d = levelOf(key), you = lines(d.player), them = lines(d.ai);
        const none = key === "custom" && !you.length && !them.length ? "Nothing changed yet: plays like Regular." : "";
        return [d.about, none, you.length ? "You get: " + you.join(", ") + "." : "", them.length ? "Every computer nation gets: " + them.join(", ") + "." : ""]
          .filter(Boolean);
      }
      function showTip(b) {
        tip.textContent = "";
        const h = document.createElement("b"); h.textContent = levelOf(b.dataset.value).name; tip.appendChild(h);
        for (const t of tipText(b.dataset.value)) { const p = document.createElement("span"); p.textContent = t; tip.appendChild(p); }
        tip.hidden = false;
        // centre the slip over the button, kept inside the dossier
        const box = row.parentElement.getBoundingClientRect(), r = b.getBoundingClientRect();
        tip.style.left = Math.max(0, Math.min(box.width - tip.offsetWidth, r.left - box.left + r.width / 2 - tip.offsetWidth / 2)) + "px";
      }
      const hideTip = () => { tip.hidden = true; };
      function sync() {
        row.querySelectorAll("button").forEach(b => {
          const on = b.dataset.value === settings.difficulty;
          b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1;
        });
      }
      function pick(b) {
        settings.difficulty = b.dataset.value; saveSettings(); sync(); sfx.click();
        if (b.dataset.value === "custom" && !openingByKey) openSheet();
      }
      let openingByKey = false;
      // ---- the Custom sheet: one slider per effect, for you and for the computer ----
      const sheet = $("diff-sheet"), LIM = window.PPGame ? window.PPGame.CUSTOM_LIMITS : {};
      const fmt = (k, v) => (v > 0 ? "+" : v < 0 ? "\u2212" : "\u00b1") + Math.abs(Math.round(v * 1000) / 10) + "%";
      function buildSheet() {
        const body = $("ds-rows");
        body.textContent = "";
        for (const [k, [lo, hi, step]] of Object.entries(LIM)) {
          const tr = document.createElement("tr");
          const th = document.createElement("th"); th.scope = "row";
          th.textContent = k === "manpowerRate" ? "Recruitable population" : LABEL[k].replace(/^./, c => c.toUpperCase());
          tr.appendChild(th);
          for (const side of ["player", "ai"]) {
            const td = document.createElement("td"), input = document.createElement("input"), out = document.createElement("output");
            input.type = "range"; input.min = lo; input.max = hi; input.step = step;
            input.value = settings.custom[side][k] || 0;
            input.setAttribute("aria-label", th.textContent + ", " + (side === "player" ? "you" : "computer nations"));
            out.textContent = fmt(k, Number(input.value));
            input.addEventListener("input", () => {
              const v = Number(input.value);
              out.textContent = fmt(k, v);
              const next = { player: { ...settings.custom.player }, ai: { ...settings.custom.ai } };
              next[side][k] = v;
              settings.custom = window.PPGame.cleanCustom(next);
              saveSettings();
            });
            td.append(input, out); tr.appendChild(td);
          }
          body.appendChild(tr);
        }
      }
      function openSheet() {
        buildSheet();
        if (typeof sheet.showModal === "function") sheet.showModal(); else sheet.setAttribute("open", "");
        sheet.querySelector("input").focus();
      }
      $("ds-reset").addEventListener("click", () => { settings.custom = window.PPGame.cleanCustom(null); saveSettings(); buildSheet(); sfx.click(); });
      sheet.addEventListener("close", () => { const b = row.querySelector('[data-value="custom"]'); if (b) b.focus(); });
      Object.keys(D).concat("custom").forEach((key, i) => {
        const b = document.createElement("button");
        b.type = "button"; b.setAttribute("role", "radio"); b.dataset.value = key;
        b.className = "diff-" + key;
        b.innerHTML = key === "custom" ? '<i class="diff-pips" aria-hidden="true"><b class="dial"></b></i>'
          : '<i class="diff-pips" aria-hidden="true">' + "<b></b>".repeat(i + 1) + "</i>";
        b.append(key === "custom" ? "Custom\u2026" : D[key].name);
        if (key === "custom") b.setAttribute("aria-haspopup", "dialog");
        b.setAttribute("aria-describedby", "diff-tip");
        b.addEventListener("click", () => pick(b));
        b.addEventListener("mouseenter", () => showTip(b));
        b.addEventListener("mouseleave", hideTip);
        b.addEventListener("focus", () => showTip(b));
        b.addEventListener("blur", hideTip);
        row.appendChild(b);
      });
      row.addEventListener("keydown", e => {
        const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const bs = [...row.children], i = bs.findIndex(b => b.dataset.value === settings.difficulty);
        const n = bs[(i + step + bs.length) % bs.length];
        openingByKey = true; pick(n); openingByKey = false; n.focus();
      });
      sync();
    })();

    $("start-game").addEventListener("click", () => {
      if (selected < 0) return;
      sfx.horn();
      finderReset(); // a pending query is dropped so the finder and the confirmation agree
      stampCard("Orders issued", true);
      if (window.PPCampaign) window.PPCampaign.begin(selected, settings.difficulty, { player: settings.custom.player, ai: settings.custom.ai }, settings.histai !== "off");
    });
    // minor-nation figures on maps without industry data (same estimate the dossier shows)
    estimateNation = id => {
      const major = NAT.majors.find(n => n.name === WM.nations[id][0]);
      if (major) return { civ: major.civ, mil: major.mil, population: parseFloat(major.manpower) * 1e6 / 0.025 };
      const area = map ? map.areaOf(id) : 0;
      return { civ: Math.max(1, Math.round(Math.sqrt(area) / 4)), mil: Math.max(1, Math.round(Math.sqrt(area) / 9)),
        population: Math.max(0.1, area / 9000) * 1e6 / 0.025 };
    };

    // map: tap to select, drag to pan (Play screen only)
    const canvas = $("world");
    let drag = null;
    let wheelAcc = 0;
    canvas.addEventListener("wheel", e => {
      if (current !== "play" || !map) return;
      e.preventDefault();
      wheelAcc += e.deltaY * (e.deltaMode === 1 ? 40 : 1);
      if (Math.abs(wheelAcc) < 60) return;
      selectionGeo = null;
      map.zoomBy(wheelAcc < 0 ? 1 : -1, e.clientX, e.clientY);
      wheelAcc = 0;
    }, { passive: false });
    canvas.addEventListener("pointerdown", e => {
      if (current !== "play" || !map || !e.isPrimary || e.button !== 0 || drag) return;
      drag = { x: e.clientX, y: e.clientY, last: e.clientX, lastY: e.clientY, moved: false, id: e.pointerId };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", e => {
      if (current !== "play" || !map) return;
      if (drag && drag.id === e.pointerId) {
        if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) { drag.moved = true; canvas.classList.add("dragging"); }
        if (drag.moved) { selectionGeo = null; map.panBy(e.clientX - drag.last, e.clientY - drag.lastY); drag.last = e.clientX; drag.lastY = e.clientY; }
        return;
      }
      canvas.style.cursor = map.pick(e.clientX, e.clientY) >= 0 ? "pointer" : "grab";
    });
    const endDrag = e => {
      if (!drag || drag.id !== e.pointerId) return;
      const wasTap = !drag.moved;
      drag = null;
      canvas.classList.remove("dragging");
      if (wasTap && e.type === "pointerup" && current === "play") {
        const id = map.pick(e.clientX, e.clientY);
        if (id >= 0) select(id);
      }
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("lostpointercapture", e => { if (drag && drag.id === e.pointerId) { drag = null; canvas.classList.remove("dragging"); } });

    onEnter.play = () => {
      map?.setAutoScroll(false);
      userPicked = false;
      let remembered = -1;
      try { remembered = indexOf(sessionStorage.getItem("pp.selected") || ""); } catch (e) { /* ignore */ }
      select(selected >= 0 ? selected : remembered >= 0 ? remembered : indexOf("Germany"));
      userPicked = true;
    };
    focusTarget.play = () => (matchMedia("(pointer: coarse)").matches ? $("play-h") : find); // no surprise keyboard on touch
    onLeave.play = () => {
      clearInterval(typing);
      setHeadlines(HEADLINES, "World");
      if (drag) { try { canvas.releasePointerCapture(drag.id); } catch (e) { /* already released */ } drag = null; }
      canvas.classList.remove("dragging");
      canvas.style.cursor = "";
      if (!map) return;
      map.setHighlight(-1);
      map.resetView();
      map.setAutoScroll(true);
    };
  } else {
    document.querySelector("#play .find").hidden = true;
    const msg = "Map data failed to load. Reload the page to pick a nation.";
    $("card-blurb").textContent = msg;
    $("blurb-type").textContent = msg;
    document.querySelector(".blurb .caret").hidden = true;
    $("start-game").disabled = true;
    $("find-nation").disabled = true;
    $("find-go").disabled = true;
  }

  // ---------- Load: validated saves rendered as text ----------
  // the single source of truth for save slots: 3 positions, each a valid save or null
  function readSaves() {
    let saves = [null, null, null];
    try {
      const parsed = JSON.parse(localStorage.getItem("pp.saves") || "[]");
      if (Array.isArray(parsed))
        saves = saves.map((_, i) => {
          const s = parsed[i];
          return s && typeof s.nation === "string" && typeof s.date === "string" ? s : null; // slot i stays slot i
        });
    } catch (e) { /* ignore */ }
    return saves;
  }
  const refreshLoadTag = () => { $("load-tag").textContent = readSaves().some(Boolean) ? "" : "No saves"; };
  refreshLoadTag();
  onEnter.menu = refreshLoadTag;

  onEnter.load = () => {
    const saves = readSaves();
    const list = $("save-slots");
    list.textContent = "";
    $("slots-h").hidden = true;
    if (saves.every(s => !s)) {
      const li = document.createElement("li");
      li.className = "empty-state";
      li.textContent = "No saved games yet. Start a campaign from Play - it saves every month.";
      list.appendChild(li);
      return;
    }
    $("slots-h").hidden = false;
    for (let i = 0; i < 3; i++) {
      const s = saves[i];
      const li = document.createElement("li");
      li.className = "slot" + (s ? "" : " empty");
      const b = document.createElement("b"), small = document.createElement("small");
      b.textContent = s ? s.nation : "Slot " + (i + 1);
      small.textContent = s ? s.date : "Empty";
      if (s && window.PPCampaign) {
        const btn = document.createElement("button");
        btn.type = "button"; btn.className = "slot-load";
        btn.setAttribute("aria-label", "Load " + s.nation + ", " + s.date);
        btn.append(b, small);
        btn.addEventListener("click", () => window.PPCampaign.loadSlot(i));
        li.append(btn);
      } else li.append(b, small);
      list.appendChild(li);
    }
  };

  // ---------- Options: radio groups with one tab stop each ----------
  function syncSegs() {
    document.querySelectorAll(".seg").forEach(seg => {
      const key = seg.dataset.setting;
      seg.querySelectorAll("button").forEach(b => {
        const on = b.dataset.value === settings[key];
        b.setAttribute("aria-checked", String(on));
        b.tabIndex = on ? 0 : -1;
      });
    });
  }
  function choose(seg, b) {
    const key = seg.dataset.setting;
    if (!ALLOWED[key].includes(b.dataset.value)) return;
    settings[key] = b.dataset.value;
    saveSettings(); syncSegs(); applySettings(key);
    sfx.click(); // after applying, so switching sound off stays silent
  }
  $("opt-reset")?.addEventListener("click", () => {
    const keep = { difficulty: settings.difficulty, histai: settings.histai };
    Object.assign(settings, DEFAULTS, keep);
    saveSettings(); syncSegs(); applySettings(); window.dispatchEvent(new Event("pp-settings")); sfx.click();
  });
  document.querySelectorAll(".seg").forEach(seg => {
    seg.addEventListener("click", e => { const b = e.target.closest("button"); if (b) choose(seg, b); });
    seg.addEventListener("keydown", e => {
      const keys = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
      if (!(e.key in keys)) return;
      const bs = [...seg.querySelectorAll("button")];
      const i = bs.indexOf(document.activeElement);
      const n = bs[(i + keys[e.key] + bs.length) % bs.length];
      e.preventDefault(); e.stopPropagation();
      choose(seg, n); n.focus();
    });
  });

  // dialogs close when the dimmed backdrop around them is clicked
  document.querySelectorAll(".screen").forEach(s => {
    if (!s.querySelector(".dialog")) return;
    s.addEventListener("click", e => { if (e.target === s) back(); });
  });

  // ---------- Quit ----------
  $("quit-confirm").addEventListener("click", () => {
    window.close();
    // browsers only let scripts close tabs they opened themselves
    setTimeout(() => say("Your browser kept the tab open - close it to quit."), 150);
  });

  // ---------- keyboard: Escape, focus trap in dialogs, arrow navigation ----------
  const FOCUSABLE = "button:not([disabled]):not([hidden]):not([tabindex='-1']), input:not([disabled]), [tabindex='0']";
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (document.querySelector("dialog[open]")) return; // the open sheet closes itself
      const f = $("find-nation");
      const committed = selected >= 0 && window.WORLDMAP && f.value.trim().toLowerCase() === WORLDMAP.nations[selected][0].toLowerCase();
      if (document.activeElement === f && f.value && !committed) {
        finderReset("", "Search cleared. Press Escape again to leave.");
        return;
      }
      if (toast.classList.contains("show")) { clearTimeout(timer); clearTimeout(pending); hideToast(); return; }
      if (current === "campaign") return; // the campaign handles Escape itself (closes panels, never quits the game)
      if (current !== "menu") back();
      return;
    }
    if (e.key === "Tab" && current !== "menu" && current !== "play" && current !== "campaign") {
      // dialog screens keep focus inside the dialog
      const items = [...screens[current].querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (!items.includes(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    // Arrow/Home/End steer through the visible screen's main buttons (not text fields or option groups)
    if (document.activeElement?.matches("input, .seg button")) return;
    const list = [...(current === "menu" ? screens.menu.querySelectorAll(".btn")
      : screens[current].querySelectorAll(".nation, .btn:not([disabled]):not([hidden])"))].filter(el => el.offsetParent !== null);
    const i = list.indexOf(document.activeElement);
    const idle = !document.activeElement || document.activeElement === body || document.activeElement === document.documentElement
      || document.activeElement.matches(".h2[tabindex='-1']"); // a screen heading counts as "nothing picked yet"
    if (i < 0 && !idle) return;
    let next = null;
    const strip = document.activeElement?.classList.contains("nation") ? document.activeElement.closest("ul") : null;
    if (strip && getComputedStyle(strip).display === "flex" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      const ns = [...strip.querySelectorAll(".nation")];
      const k = ns.indexOf(document.activeElement);
      e.preventDefault();
      ns[(k + (e.key === "ArrowRight" ? 1 : -1) + ns.length) % ns.length].focus();
      return;
    }
    if (e.key === "ArrowDown") next = i < 0 ? 0 : (i + 1) % list.length;
    else if (e.key === "ArrowUp") next = i < 0 ? list.length - 1 : (i - 1 + list.length) % list.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = list.length - 1;
    if (next !== null && list.length) { e.preventDefault(); list[next].focus(); }
  });

  // ---------- news ticker (1936 headlines) ----------
  setHeadlines(HEADLINES, "World");

  syncSegs();
  applySettings();

  // ---------- who is playing: the public link has accounts (tools/serve.py); at home /api/me names nobody ----------
  fetch("api/me", { credentials: "same-origin", cache: "no-store" }).then(r => (r.ok ? r.json() : null)).then(me => {
    if (!me || typeof me.username !== "string" || $("whoami")) return;
    const tag = document.createElement("p");
    tag.id = "whoami";
    tag.style.cssText = "position:fixed;top:60px;right:14px;margin:0;font-size:9px;line-height:1.6;color:var(--steel-mid);text-shadow:2px 2px 0 var(--ink);z-index:5";
    const name = document.createElement("b");
    name.textContent = me.username;
    name.style.color = "var(--steel-hi)";
    const out = document.createElement("a");
    out.href = "logout";
    out.textContent = "Log out";
    out.style.color = "var(--brass-hi)";
    tag.append("Playing as ", name, " · ", out);
    if (me.owner) { const adm = document.createElement("a"); adm.href = "admin"; adm.textContent = "Admin"; adm.style.color = "var(--brass-hi)"; tag.append(" · ", adm); }
    screens.menu.append(tag);
    if (window.PPApp) window.PPApp.user = me.username;
  }).catch(() => {});

  // shared with src/campaign.js (loaded after this file)
  window.PPApp = {
    show, back, map, sfx, setHeadlines, setWire, toast: say,
    get current() { return current; },
    onEnter, onLeave, focusTarget,
    estimate: id => (estimateNation ? estimateNation(id) : { civ: 0, mil: 0, population: 0 }),
  };

  // Routing on load: the base history entry is always the menu, so Back from any screen lands there.
  // Opening (or reloading) index.html#options restores that screen on top of it.
  if (ownEntry(history.state)) {
    // reload of an entry this app created: reuse it as-is (its depth already says what is underneath)
    if (history.state.screen !== "menu") show(history.state.screen === "campaign" ? "play" : history.state.screen, { push: false });
  } else {
    // fresh visit or deep link (index.html#options): menu base entry, then the requested screen on top
    const initial = location.hash.slice(1);
    hist("replaceState", entry("menu", 0), "", MENU_URL());
    if (initial !== "menu" && isScreen(initial)) show(initial === "campaign" ? "play" : initial);
  }
})();

// on-screen zoom buttons (play and campaign maps): same steps as the mouse wheel, centred on the screen
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest(".zb");
  if (!b || !window.PPApp || !window.PPApp.map) return;
  window.PPApp.map.zoomBy(Number(b.dataset.zoom));
  window.PPApp.sfx && window.PPApp.sfx.click && window.PPApp.sfx.click();
});
