(function () {
  const toast = document.getElementById("toast");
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

  const messages = {
    play: "Campaign is not built yet - coming in the next update",
    load: "No saved games yet",
    multiplayer: "Multiplayer is planned for a later version",
    options: "Options are not built yet",
    credits: "Pixel Powers - map data: Natural Earth",
    quit: "To quit, close this browser tab",
  };
  // Bind the menu first so it still works even if the map fails to start.
  document.querySelectorAll(".btn").forEach(b =>
    b.addEventListener("click", () => say(messages[b.dataset.action]))
  );

  // Arrow keys / Home / End move through the menu like a game menu
  const buttons = [...document.querySelectorAll(".btn")];
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { clearTimeout(timer); clearTimeout(pending); hideToast(); return; }
    // only steer focus when it is in the menu or nowhere in particular
    const i = buttons.indexOf(document.activeElement);
    const idle = !document.activeElement || document.activeElement === document.body || document.activeElement === document.documentElement;
    if (i < 0 && !idle) return;
    let next = null;
    if (e.key === "ArrowDown") next = i < 0 ? 0 : (i + 1) % buttons.length;
    else if (e.key === "ArrowUp") next = i < 0 ? buttons.length - 1 : (i - 1 + buttons.length) % buttons.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = buttons.length - 1;
    if (next !== null) { e.preventDefault(); buttons[next].focus(); }
  });

  const pauseBtn = document.getElementById("pause");
  let map = null;
  try {
    if (!window.PixelMap || !window.WORLDMAP) throw new Error("map scripts not loaded");
    map = window.PixelMap.start(document.getElementById("world"), () => syncPause());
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
    syncPause();
  });
  syncPause();
})();
