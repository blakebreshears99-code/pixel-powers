// Multiplayer in real browsers: 2 or 3 headless Chrome profiles on this PC play one shared game through tools/serve.py
// (its own copy on port 8808, home mode: typed names; games in a temporary local folder). The host and the guests
// play a few game months with orders from everyone, pause, the host "sleeps" (heartbeat and stream stop: everyone
// pauses, the guests still act), the host comes back and plays on; the game states must match on every computer.
// Run: node tools/mp_browser.js [players=2] [--shots=folder]     (ports 8805-8808 only)
const { spawn } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path");
const root = path.join(__dirname, "..");
const args = process.argv.slice(2);
const PLAYERS = Math.max(2, Math.min(3, Number(args.find(a => /^\d$/.test(a)) || 2)));
const shots = (args.find(a => a.startsWith("--shots=")) || "").slice(8) || path.join(os.tmpdir(), "pp-mp-shots");
const PORT = 8808, DEBUG = [8805, 8806, 8807];
const CHROME = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(f => fs.existsSync(f));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
fs.mkdirSync(shots, { recursive: true });

// ---- a minimal DevTools Protocol client ----
async function tab(port) {
  for (let i = 0; i < 100; i++) {
    try { const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const p = list.find(t => t.type === "page"); if (p) return connectWs(p.webSocketDebuggerUrl); } catch (e) { /* starting */ }
    await sleep(200);
  }
  throw new Error("no Chrome on " + port);
}
function connectWs(url) {
  const ws = new WebSocket(url);
  let id = 0; const waiting = new Map(), logs = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && waiting.has(m.id)) { const [ok, bad] = waiting.get(m.id); waiting.delete(m.id); m.error ? bad(new Error(m.error.message)) : ok(m.result); }
    else if (m.method === "Runtime.consoleAPICalled") logs.push(m.params.type + ": " + m.params.args.map(a => a.value ?? a.description).join(" "));
    else if (m.method === "Runtime.exceptionThrown") logs.push("EXCEPTION: " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  };
  const send = (method, params = {}) => new Promise((ok, bad) => { const i = ++id; waiting.set(i, [ok, bad]); ws.send(JSON.stringify({ id: i, method, params })); });
  return new Promise(ok => ws.onopen = async () => {
    await send("Runtime.enable"); await send("Page.enable");
    ok({
      send, logs,
      async eval(expr) {
        const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
        return r.result.value;
      },
      async until(expr, ms = 120000, what = expr) {
        const t0 = Date.now();
        while (Date.now() - t0 < ms) { try { if (await this.eval(expr)) return; } catch (e) { /* not yet */ } await sleep(250); }
        throw new Error("timed out: " + what);
      },
      async shot(name) { const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(shots, name + ".png"), Buffer.from(r.data, "base64")); log("screenshot", path.join(shots, name + ".png")); },
      close() { ws.close(); },
    });
  });
}

let allPages = [];
async function main() {
  if (!CHROME) throw new Error("Chrome not found");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pp-mp-browser-"));
  // the server, with its games in a temporary local folder (the map comes from this checkout's local/hoi4, if any)
  const server = spawn("python", ["-c", `import sys, os; sys.path.insert(0, ${JSON.stringify(path.join(root, "tools"))}); os.chdir(${JSON.stringify(root)}); import serve, http.server, functools; serve.LOCAL = ${JSON.stringify(tmp)}; http.server.ThreadingHTTPServer(("127.0.0.1", ${PORT}), functools.partial(serve.Handler, directory=serve.ROOT)).serve_forever()`], { stdio: "inherit" });
  const chromes = [];
  const kill = () => { for (const c of chromes) try { c.kill(); } catch (e) { /* gone */ } try { server.kill(); } catch (e) { /* gone */ } };
  process.on("exit", kill);
  try {
    await sleep(800);
    const names = ["Ann", "Bo", "Cy"].slice(0, PLAYERS), tags = ["GER", "FRA", "ITA"];
    const pages = [];
    allPages = pages;
    for (let i = 0; i < PLAYERS; i++) {
      const dir = path.join(tmp, "profile" + i);
      chromes.push(spawn(CHROME, ["--headless=new", `--remote-debugging-port=${DEBUG[i]}`, `--user-data-dir=${dir}`, "--window-size=1280,800", "--no-first-run", "--no-default-browser-check",
        "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "about:blank"], { stdio: "ignore" }));
      pages.push(await tab(DEBUG[i]));
    }
    for (const p of pages) { await p.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/#multiplayer` }); }
    for (const p of pages) await p.until("window.PPMultiplayer && window.PPApp && document.getElementById('mp-nation').options.length > 10", 180000, "the menu");
    const idx = tag => `(window.WORLDMAP.info ? window.WORLDMAP.nations.findIndex((n, i) => (n[2] || window.WORLDMAP.info[i]?.tag) === "${tag}") : -1)`;
    const nationIds = [];
    for (const t of tags.slice(0, PLAYERS)) nationIds.push(await pages[0].eval(`(() => { const i = ${idx(t)}; return i >= 0 ? i : window.WORLDMAP.nations.findIndex(n => n[0] === ${JSON.stringify({ GER: "Germany", FRA: "France", ITA: "Italy" }[t])}); })()`));
    log("nations", nationIds);
    // the host hosts
    const [host, ...guests] = pages;
    await host.eval(`document.getElementById("mp-name").value = "Ann"; document.getElementById("mp-nation").value = "${nationIds[0]}"; document.getElementById("mp-host").click(); 1`);
    await host.until(`!document.getElementById("mp-lobby").hidden && window.PPMultiplayer.state.hello`, 20000, "host lobby");
    // the guests join from the list, choose and get ready
    for (let i = 0; i < guests.length; i++) {
      const g = guests[i];
      await g.eval(`document.getElementById("mp-name").value = "${names[i + 1]}"; window.PPMultiplayer.refresh().then(() => 1)`);
      await g.until(`document.querySelector("#mp-games [data-game]")`, 20000, "games list");
      if (i === 0) await g.shot("1-join-list");
      await g.eval(`document.querySelector("#mp-games [data-game]").click(); 1`);
      await g.until(`!document.getElementById("mp-lobby").hidden && window.PPMultiplayer.state.hello`, 20000, "guest lobby");
      await g.eval(`(() => { const s = document.getElementById("mp-my-nation"); s.value = "${nationIds[i + 1]}"; s.dispatchEvent(new Event("change")); return 1; })()`);
      await g.until(`window.PPMultiplayer.state.players.find(p => p.name === "${names[i + 1]}")?.nation === ${nationIds[i + 1]}`, 10000, "nation chosen");
      await g.eval(`(() => { const c = document.getElementById("mp-ready"); c.checked = true; c.dispatchEvent(new Event("change")); return 1; })()`);
    }
    await host.until(`!document.getElementById("mp-start").disabled`, 20000, "everyone ready");
    await host.shot("2-lobby-host");
    await host.eval(`document.getElementById("mp-start").click(); 1`);
    const inGame = `window.PPCampaign && window.PPCampaign.game && window.PPCampaign.game.remote && window.PPCampaign.game.remote.mp && window.PPMultiplayer.state.inGame && window.PPMultiplayer.state.feeding`;
    for (const p of pages) await p.until(inGame, 240000, "in the game");
    log("everyone is in the game");
    for (const p of pages) await p.eval(`document.getElementById("np-go") && !document.getElementById("c-news").hidden && document.getElementById("np-go").click(), 1`);
    const date = p => p.eval(`(() => { const t = window.PPCampaign.game.clock.now(); return t.year * 10000 + t.month * 100 + t.day; })()`);
    const workerHash = p => p.eval(`window.PPCampaign.game.remote.save().then(t => window.PPLockstep.hashText(window.PPLockstep.canonical(JSON.parse(t).state)))`);
    // an order from a player: build infrastructure in one of their states, or research
    const order = (p, k) => p.eval(`(() => { const g = window.PPCampaign.game, me = g.player; const s = me.states[${k} % me.states.length];
      if (${k} % 2) { const t = g.techs.find(t => g.research.canResearch(t.id)); if (t) return JSON.stringify(g.startResearch(t.id)); }
      return JSON.stringify(g.build("infra", s.index)); })()`);
    // non-hosts can't change time
    const locked = await guests[0].eval(`document.querySelector("#campaign [data-speed]").classList.contains("mp-locked") && document.querySelector("#campaign [data-speed]").title`);
    log("guest speed buttons:", locked, await guests[0].eval(`JSON.stringify({ mp: !!window.PPCampaign.mp, host: window.PPCampaign.mp && window.PPCampaign.mp.host, S: window.PPMultiplayer.state.host, cls: document.querySelector("#campaign [data-speed]").className, pause: document.getElementById("c-pause").className })`));
    if (!(await guests[0].eval(`document.querySelector("#campaign [data-speed]").classList.contains("mp-locked")`))) throw new Error("guest speed controls are not locked");
    await guests[0].eval(`window.PPCampaign.game.setSpeed(5); window.PPCampaign.game.setPaused(false); 1`); // ignored
    await sleep(1500);
    if (!(await host.eval("window.PPCampaign.game.paused"))) throw new Error("a guest started the clock");
    // the host starts the clock at speed 5
    await host.eval(`document.querySelector('#campaign [data-speed="5"]').click(); 1`);
    await guests[0].until(`!window.PPCampaign.game.paused && window.PPCampaign.game.speed === 5`, 10000, "guests see the clock");
    const d0 = await date(host);
    let k = 0;
    for (let round = 0; round < 12; round++) {
      await sleep(1200);
      for (const p of pages) log("order", round, await order(p, k++));
    }
    await host.shot("3-ingame-host");
    await guests[0].shot("4-ingame-guest");
    await host.eval(`document.getElementById("c-pause").click(); 1`);
    for (const p of guests) await p.until(`window.PPCampaign.game.paused`, 10000, "paused");
    await sleep(3000);
    const days = await Promise.all(pages.map(date));
    log("dates after pause", days, "from", d0);
    await sleep(1500);
    let hs = await Promise.all(pages.map(workerHash));
    log("hashes after pause", hs);
    if (new Set(days).size !== 1) throw new Error("not on the same day: " + days);
    if (new Set(hs).size !== 1) throw new Error("states differ after the first part");
    if (days[0] - d0 < 100) throw new Error("played less than a month: " + d0 + " -> " + days[0]);
    // chat
    await guests[0].eval(`(() => { const i = document.getElementById("mp-chat-in"); i.value = "hello from ${names[1]}"; i.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); return 1; })()`);
    await host.until(`document.getElementById("mp-chat-log").textContent.includes("hello from ${names[1]}")`, 10000, "chat reaches the host");
    // orders while paused apply at once, on every computer
    log("paused order", await order(guests[0], 0));
    await sleep(2500);
    hs = await Promise.all(pages.map(workerHash));
    if (new Set(hs).size !== 1) throw new Error("states differ after an order during the pause");
    // the host sleeps: no heartbeat, no stream (as a Chromebook lid shut)
    await host.eval(`window.PPMultiplayer.state.hb && clearInterval(window.PPMultiplayer.state.hb); window.PPMultiplayer.state.es.close(); 1`);
    await host.eval(`document.querySelector('#campaign [data-speed="4"]').click(); 1`); // (its unpause goes nowhere: it is asleep... and paused for everyone anyway)
    await guests[0].until(`window.PPMultiplayer.state.away && !document.getElementById("mp-banner").hidden`, 15000, "the host-away banner");
    await guests[0].shot("5-host-away-guest");
    const awayDay = await date(guests[0]);
    for (let i = 0; i < 3; i++) { log("order while the host is away", await order(guests[0], k++)); await sleep(700); }
    await sleep(2000);
    if ((await date(guests[0])) !== awayDay) throw new Error("time moved while the host was away");
    // the host wakes: reconnects, catches up (the stream replays), and starts the clock again
    await host.eval(`window.PPMultiplayer.reconnect(); 1`);
    await host.until(`!window.PPMultiplayer.state.away`, 15000, "host back");
    await sleep(2500);
    await host.eval(`document.querySelector('#campaign [data-speed="5"]').click(); 1`);
    await guests[0].until(`!window.PPCampaign.game.paused`, 10000, "running again");
    for (let round = 0; round < 6; round++) { await sleep(1200); for (const p of pages) log("order", "after", await order(p, k++)); }
    await host.eval(`document.getElementById("c-pause").click(); 1`);
    for (const p of guests) await p.until(`window.PPCampaign.game.paused`, 10000, "paused");
    await sleep(4000);
    const days2 = await Promise.all(pages.map(date));
    hs = await Promise.all(pages.map(workerHash));
    log("final dates", days2, "hashes", hs);
    const desyncs = await Promise.all(pages.map(p => p.eval(`window.PPMultiplayer.state.log.filter(e => e && e.t === "desync").length`)));
    const orders = await host.eval(`window.PPMultiplayer.state.log.filter(e => e && e.t === "order" && e.path !== "$control").length`);
    log("orders in the log", orders, "desync events", desyncs);
    await host.shot("6-final-host");
    for (const [i, p] of pages.entries()) { const bad = p.logs.filter(l => /EXCEPTION|error/i.test(l)); if (bad.length) log("page " + i + " console:", bad.slice(0, 8)); }
    if (new Set(days2).size !== 1 || new Set(hs).size !== 1) throw new Error("states differ at the end");
    if (desyncs.some(n => n)) throw new Error("desync events");
    log(`part 1 OK: ${PLAYERS} browsers, ${d0} -> ${days2[0]}, ${orders} orders, identical states`);

    // a desync: the last guest reports a wrong hash for the last checkpoint's month; the relay tells it to resync, it
    // loads the host's checkpoint, replays the orders since, and must match again
    const last = guests[guests.length - 1];
    const cpDay = await last.eval(`window.PPMultiplayer.state.log.filter(e => e && e.t === "checkpoint").pop()?.day`);
    if (!cpDay) throw new Error("no checkpoint filed by the host");
    await last.eval(`window.PPMultiplayer.send({ t: "hash", day: ${cpDay}, hash: "deliberately-wrong" }).then(() => 1)`);
    await last.until(`window.PPMultiplayer.state.log.some(e => e && e.t === "desync")`, 10000, "the desync event");
    await last.until(`!window.PPMultiplayer.state.launching && document.getElementById("mp-toast").hidden && window.PPMultiplayer.state.feeding`, 60000, "resync done");
    await sleep(3000);
    hs = await Promise.all(pages.map(workerHash));
    log("after the resync", hs);
    if (new Set(hs).size !== 1) throw new Error("states differ after the resync");

    // a guest closes the tab and comes back: Multiplayer, Rejoin (checkpoint + the log since)
    await last.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/#multiplayer` });
    await last.until(`window.PPMultiplayer && document.getElementById("mp-nation").options.length > 10`, 120000, "menu again");
    await last.eval(`window.PPMultiplayer.refresh().then(() => 1)`);
    await last.until(`[...document.querySelectorAll("#mp-games [data-game]")].some(b => b.textContent === "Rejoin")`, 20000, "the Rejoin button");
    await last.eval(`[...document.querySelectorAll("#mp-games [data-game]")].find(b => b.textContent === "Rejoin").click(); 1`);
    await last.until(inGame, 120000, "rejoined");
    await host.eval(`document.querySelector('#campaign [data-speed="4"]').click(); 1`);
    for (let round = 0; round < 4; round++) { await sleep(1200); for (const p of pages) log("order", "rejoined", await order(p, k++)); }
    await host.eval(`document.getElementById("c-pause").click(); 1`);
    for (const p of guests) await p.until(`window.PPCampaign.game.paused`, 10000, "paused");
    await sleep(4000);
    const days3 = await Promise.all(pages.map(date));
    hs = await Promise.all(pages.map(workerHash));
    log("after the rejoin", days3, hs);
    await last.shot("7-rejoined-guest");
    if (new Set(days3).size !== 1 || new Set(hs).size !== 1) throw new Error("states differ after the rejoin");
    log(`PASS: ${PLAYERS} browsers, ${d0} -> ${days3[0]}, identical states through pause, host away, resync and rejoin`);
  } catch (e) {
    for (const [i, p] of allPages.entries()) {
      console.error("--- page " + i + " console (last 25):\n" + p.logs.slice(-25).join("\n"));
      try { console.error("state:", await p.eval(`JSON.stringify({ screen: window.PPApp && window.PPApp.current, inGame: window.PPMultiplayer?.state.inGame, launching: window.PPMultiplayer?.state.launching, feeding: window.PPMultiplayer?.state.feeding, game: !!window.PPCampaign?.game, remote: !!window.PPCampaign?.game?.remote, log: window.PPMultiplayer?.state.log.filter(Boolean).map(e => e.t).join(",").slice(0, 300) })`)); } catch (x) { console.error(x.message); }
      try { await p.shot("fail-" + i); } catch (x) { /* gone */ }
    }
    throw e;
  } finally { kill(); }
}
main().then(() => process.exit(0), e => { console.error("FAIL:", e.message); process.exit(1); });
