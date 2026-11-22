(function () {
  const $ = id => document.getElementById(id);
  const NAT = window.NATIONS;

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

  // ---------- settings (per-browser convenience, safe if storage is blocked) ----------
  const DEFAULTS = { speed: "1", motion: "auto", capitals: "on", planes: "on", ticker: "on" };
  let settings = { ...DEFAULTS };
  try { Object.assign(settings, JSON.parse(localStorage.getItem("pp.settings") || "{}")); } catch (e) { /* ignore */ }
  function saveSettings() { try { localStorage.setItem("pp.settings", JSON.stringify(settings)); } catch (e) { /* ignore */ } }

  // ---------- map ----------
  const pauseBtn = $("pause");
  let map = null;
  try {
    if (!window.PixelMap || !window.WORLDMAP) throw new Error("map scripts not loaded");
    map = window.PixelMap.start($("world"), () => syncPause());
  } catch (err) {
    console.error("World map failed to start:", err);
  }

  function syncPause() {
    pauseBtn.hidden = !map; // no map, no control
    document.body.classList.toggle("map-live", !!map); // and no title motion without a pause control
    if (!map) return;
    const p = map.isPaused();
    document.body.classList.toggle("paused", p);
    document.body.classList.toggle("motion-ok", !p); // title motion always matches the map's state
    pauseBtn.setAttribute("aria-pressed", String(p));
    pauseBtn.title = p ? "Resume animation" : "Pause animation"; // visual tooltip only; accessible name stays stable
  }
  pauseBtn.addEventListener("click", () => {
    if (!map) return;
    map.setPaused(!map.isPaused());
    settings.motion = map.isPaused() ? "off" : "on"; saveSettings(); syncSegs();
    syncPause();
  });

  function applySettings() {
    document.body.classList.toggle("no-ticker", settings.ticker === "off");
    if (!map) return;
    map.setSpeed(Number(settings.speed) || 1);
    map.setCapitals(settings.capitals !== "off");
    map.setPlanes(settings.planes !== "off");
    if (settings.motion === "on") map.setPaused(false);
    else if (settings.motion === "off") map.setPaused(true);
    syncPause();
  }

  // ---------- screens ----------
  const screens = {};
  document.querySelectorAll(".screen").forEach(s => { screens[s.dataset.screen] = s; });
  let current = "menu", lastMenuButton = null;

  function show(name) {
    if (!screens[name] || name === current) return;
    hideToast();
    screens[current].hidden = true;
    screens[name].hidden = false;
    document.body.className = document.body.className.replace(/\bscreen-\S+/g, "").trim() + " screen-" + name;
    const prev = current;
    current = name;
    onEnter[name]?.(prev);
    onLeave[prev]?.();
    // focus: the first useful control on the new screen, or the button that opened it when returning
    const target = name === "menu" ? (lastMenuButton || screens.menu.querySelector(".btn"))
      : screens[name].querySelector("[data-autofocus]") || screens[name].querySelector("button:not([disabled]), input");
    target?.focus({ preventScroll: true });
  }
  const back = () => show("menu");

  document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => {
    lastMenuButton = b;
    show(b.dataset.go);
  }));
  document.querySelectorAll("[data-back]").forEach(b => b.addEventListener("click", back));

  const onEnter = {}, onLeave = {};

  // ---------- Play: nation select ----------
  const majorList = $("major-list");
  let selected = -1;
  const ideologyOf = name => {
    const m = NAT.majors.find(n => n.name === name);
    return m ? m.ideology : (NAT.minors[name] || "nonaligned");
  };
  const nationColor = id => WORLDMAP.nations[id]?.[1] || "#555";

  NAT.majors.forEach(n => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "nation";
    b.dataset.name = n.name;
    b.innerHTML = `<i class="swatch" style="--c:${WORLDMAP.nations[WORLDMAP.nations.findIndex(x => x[0] === n.name)]?.[1] || "#555"}"></i><span>${n.name}</span><em class="ideo-dot ${n.ideology}" aria-hidden="true"></em>`;
    b.addEventListener("click", () => select(map ? map.nationIndex(n.name) : WORLDMAP.nations.findIndex(x => x[0] === n.name)));
    li.appendChild(b);
    majorList.appendChild(li);
  });

  function select(id) {
    if (id < 0) return;
    selected = id;
    const name = WORLDMAP.nations[id][0];
    const major = NAT.majors.find(n => n.name === name);
    const ideo = ideologyOf(name);
    $("card-plate").style.setProperty("--c", nationColor(id));
    $("card-tag").textContent = major ? major.tag : name.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();
    $("card-name").textContent = name;
    const ideoEl = $("card-ideo");
    ideoEl.textContent = NAT.ideologyLabel[ideo];
    ideoEl.className = "ideo " + ideo;
    if (major) {
      $("card-gov").textContent = major.government;
      $("card-faction").textContent = major.faction;
      $("card-civ").textContent = major.civ;
      $("card-mil").textContent = major.mil;
      $("card-man").textContent = major.manpower;
      $("card-diff").innerHTML = pips(major.difficulty);
      $("card-blurb").textContent = major.blurb;
    } else {
      // minor nations: rough figures scaled from land area
      const area = map ? map.areaOf(id) : 0;
      $("card-gov").textContent = "Minor nation";
      $("card-faction").textContent = "None";
      $("card-civ").textContent = Math.max(1, Math.round(Math.sqrt(area) / 4));
      $("card-mil").textContent = Math.max(1, Math.round(Math.sqrt(area) / 9));
      $("card-man").textContent = (Math.max(0.1, area / 9000)).toFixed(1) + "M";
      $("card-diff").innerHTML = pips(4);
      $("card-blurb").textContent = "A smaller power. Survive, pick a side, or carve out your own path.";
    }
    majorList.querySelectorAll(".nation").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.name === name)));
    $("start-game").disabled = false;
    if (map) {
      map.setHighlight(id);
      const c = map.centreOf(id);
      if (c) map.panTo(c[0], c[1]);
    }
  }
  function pips(n) {
    const labels = ["", "Easy", "Normal", "Hard", "Very hard"];
    return `<span class="pips" aria-label="${labels[n]}">${"<b></b>".repeat(n)}${"<i></i>".repeat(4 - n)}</span> ${labels[n]}`;
  }

  $("start-game").addEventListener("click", () => {
    if (selected < 0) return;
    say(`Campaign map is next on the build list - you'll lead ${WORLDMAP.nations[selected][0]}.`);
  });

  // click / tap a nation on the map (only on the Play screen)
  const canvas = $("world");
  canvas.addEventListener("click", e => {
    if (current !== "play" || !map) return;
    const id = map.pick(e.clientX, e.clientY);
    if (id >= 0) select(id);
  });
  canvas.addEventListener("mousemove", e => {
    if (current !== "play" || !map) return;
    canvas.style.cursor = map.pick(e.clientX, e.clientY) >= 0 ? "pointer" : "";
  });

  onEnter.play = () => {
    if (!map) return;
    map.setAutoScroll(false);
    select(selected >= 0 ? selected : map.nationIndex("Germany"));
  };
  onLeave.play = () => {
    canvas.style.cursor = "";
    if (!map) return;
    map.setHighlight(-1);
    map.resetView();
    map.setAutoScroll(true);
  };

  // ---------- Load ----------
  onEnter.load = () => {
    let saves = [];
    try { saves = JSON.parse(localStorage.getItem("pp.saves") || "[]"); } catch (e) { /* ignore */ }
    const list = $("save-slots");
    list.innerHTML = "";
    for (let i = 0; i < 3; i++) {
      const s = saves[i];
      const li = document.createElement("li");
      li.className = "slot" + (s ? "" : " empty");
      li.innerHTML = s ? `<b>${s.nation}</b><small>${s.date}</small>` : `<b>Slot ${i + 1}</b><small>Empty</small>`;
      list.appendChild(li);
    }
  };

  // ---------- Options ----------
  function syncSegs() {
    document.querySelectorAll(".seg").forEach(seg => {
      const key = seg.dataset.setting;
      seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-checked", String(b.dataset.value === String(settings[key]))));
    });
  }
  document.querySelectorAll(".seg").forEach(seg => {
    seg.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      settings[seg.dataset.setting] = b.dataset.value;
      saveSettings(); syncSegs(); applySettings();
    });
    // arrow keys move between options in a radio group
    seg.addEventListener("keydown", e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const bs = [...seg.querySelectorAll("button")];
      const i = bs.indexOf(document.activeElement);
      const n = bs[(i + (e.key === "ArrowRight" ? 1 : -1) + bs.length) % bs.length];
      e.preventDefault(); e.stopPropagation(); n.focus(); n.click();
    });
  });

  // ---------- Quit ----------
  $("quit-confirm").addEventListener("click", () => {
    window.close();
    // browsers only let scripts close tabs they opened themselves
    setTimeout(() => say("Your browser kept the tab open - close it to quit."), 150);
  });

  // ---------- keyboard ----------
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (toast.classList.contains("show")) { clearTimeout(timer); clearTimeout(pending); hideToast(); return; }
      if (current !== "menu") { back(); return; }
      return;
    }
    // Arrow/Home/End steer through the visible screen's main buttons (not inside text fields or option groups)
    if (document.activeElement?.matches("input, .seg button")) return;
    const scope = current === "menu" ? screens.menu.querySelectorAll(".btn")
      : screens[current].querySelectorAll(".nation, .btn:not([disabled])");
    const list = [...scope];
    const i = list.indexOf(document.activeElement);
    const idle = !document.activeElement || document.activeElement === document.body || document.activeElement === document.documentElement;
    if (i < 0 && !idle) return;
    let next = null;
    if (e.key === "ArrowDown") next = i < 0 ? 0 : (i + 1) % list.length;
    else if (e.key === "ArrowUp") next = i < 0 ? list.length - 1 : (i - 1 + list.length) % list.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = list.length - 1;
    if (next !== null && list.length) { e.preventDefault(); list[next].focus(); }
  });

  // ---------- news ticker (1936 headlines) ----------
  const HEADLINES = [
    "RHINELAND REMILITARISED", "CIVIL WAR ERUPTS IN SPAIN", "ITALIAN FORCES ENTER ADDIS ABABA",
    "OLYMPIC GAMES OPEN IN BERLIN", "LEAGUE OF NATIONS LIFTS SANCTIONS", "FIVE-YEAR PLAN TARGETS RAISED",
    "NAVAL TREATY TALKS COLLAPSE", "NEW AIRSHIP CROSSES THE ATLANTIC", "ROOSEVELT RE-ELECTED IN LANDSLIDE",
  ];
  const track = document.querySelector(".ticker-track");
  const line = HEADLINES.map(h => `<span>${h}</span>`).join("");
  track.innerHTML = line + line; // doubled so the loop is seamless

  applySettings();
  syncSegs();
  syncPause();
})();
