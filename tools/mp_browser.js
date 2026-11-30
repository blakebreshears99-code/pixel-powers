// Multiplayer in real browsers: 2 to 6 headless Chrome profiles on this PC play one shared game through tools/serve.py
// (its own copy on port 8808, games and accounts in a temporary local folder). The host and the guests play a few
// game months at speed 5 with orders from everyone, pause, the host "sleeps" (heartbeat and stream stop: everyone
// pauses, the guests still act), the host comes back and plays on; a forced desync is resynced; a guest closes the
// tab and rejoins; the game states must match on every computer. Also checked: a player's own order never flickers.
//   --peace            two guests (Germany and Italy) go to war with Luxembourg: both human victors get the peace
//                      conference on their own screen and settle it together (the host, Britain, is not at the table)
//   --latency=150,50   the TEST server holds every relay POST 150 +/- 50 ms (a slow link: the host must keep moving)
//   --public           the server in public mode (Play-Anywhere): approved test accounts in the temporary folder; each
//                      browser signs in through /login (cookies) and sends X-Forwarded-For/Proto as Tailscale Funnel does
// Run: node tools/mp_browser.js [players=2..6] [--peace] [--latency=ms,jitter] [--public] [--shots=folder]
// (ports 8800-8809 only: Chrome 8800-8805, the game 8808, the public mode's admin page 8809)
const { spawn } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path");
const root = path.join(__dirname, "..");
const args = process.argv.slice(2);
const PLAYERS = Math.max(2, Math.min(6, Number(args.find(a => /^\d$/.test(a)) || 2)));
const shots = (args.find(a => a.startsWith("--shots=")) || "").slice(8) || path.join(os.tmpdir(), "pp-mp-shots");
const PEACE = args.includes("--peace") && PLAYERS >= 3, PUBLIC = args.includes("--public");
const LATENCY = ((args.find(a => a.startsWith("--latency=")) || "").slice(10) || "0,0").split(",").map(Number);
const PORT = 8808, ADMIN_PORT = 8809, DEBUG = [8800, 8801, 8802, 8803, 8804, 8805];
// the players: the host plays Britain; Germany and Italy (guests) are the peace test's victors
const NAMES = ["Ann", "Bob", "Cyd", "Dee", "Eve", "Fay"], TAGS = ["ENG", "GER", "ITA", "FRA", "SOV", "JAP"];
const FULL = { ENG: "United Kingdom", GER: "Germany", ITA: "Italy", FRA: "France", SOV: "Soviet Union", JAP: "Japan", LUX: "Luxembourg" };
const PASSWORD = "test-password-123";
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
  // the server, with its games (and in public mode its accounts) in a temporary local folder; the map comes from this
  // checkout's local/hoi4, if any. The test-only hooks (latency, accounts) live here, not in serve.py.
  const py = [
    "import sys, os, time, random",
    `sys.path.insert(0, ${JSON.stringify(path.join(root, "tools"))}); os.chdir(${JSON.stringify(root)})`,
    "import serve, mprelay, accounts, http.server, functools",
    `serve.LOCAL = ${JSON.stringify(tmp)}`,
    `D, J = ${LATENCY[0] || 0}, ${LATENCY[1] || 0}`,
    "orig = mprelay.Relay.handle",
    "def slow(self, req, method, user):",
    "    if method == 'POST' and D: time.sleep(max(0, D + random.uniform(-J, J)) / 1000)",
    "    return orig(self, req, method, user)",
    "mprelay.Relay.handle = slow",
    ...PUBLIC ? [
      "st = accounts.Store(serve.LOCAL)",
      ...NAMES.slice(0, PLAYERS).map((n, i) => `assert st.create(${JSON.stringify(n)}, ${JSON.stringify(PASSWORD)}, status='approved', role=${JSON.stringify(i ? "friend" : "owner")}) is None`),
      `serve.start_public(${PORT}, ${ADMIN_PORT}, local=serve.LOCAL)`,
      "print('test server: public mode, accounts in', serve.LOCAL, flush=True)",
      "while True: time.sleep(3600)",
    ] : [`http.server.ThreadingHTTPServer(("127.0.0.1", ${PORT}), functools.partial(serve.Handler, directory=serve.ROOT)).serve_forever()`],
  ].join("\n");
  const server = spawn("python", ["-c", py], { stdio: "inherit" });
  const chromes = [];
  const kill = () => { for (const c of chromes) try { c.kill(); } catch (e) { /* gone */ } try { server.kill(); } catch (e) { /* gone */ } };
  process.on("exit", kill);
  const t0 = Date.now();
  try {
    await sleep(PUBLIC ? 3000 : 800);
    const names = NAMES.slice(0, PLAYERS), tags = TAGS.slice(0, PLAYERS);
    const pages = [];
    allPages = pages;
    for (let i = 0; i < PLAYERS; i++) {
      const dir = path.join(tmp, "profile" + i);
      chromes.push(spawn(CHROME, ["--headless=new", `--remote-debugging-port=${DEBUG[i]}`, `--user-data-dir=${dir}`, "--window-size=1280,800", "--no-first-run", "--no-default-browser-check",
        "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "about:blank"], { stdio: "ignore" }));
      pages.push(await tab(DEBUG[i]));
    }
    if (PUBLIC) { // as Tailscale Funnel: each visitor's address in X-Forwarded-For, https in X-Forwarded-Proto; then sign in
      for (const [i, p] of pages.entries()) {
        await p.send("Network.enable");
        await p.send("Network.setExtraHTTPHeaders", { headers: { "X-Forwarded-For": "100.101.102." + (10 + i), "X-Forwarded-Proto": "https", "Tailscale-Funnel-Request": "?1" } });
        await p.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/` });
        await p.until(`location.pathname === "/login" && !!document.querySelector('input[name="username"]')`, 30000, "the login page");
        await p.eval(`document.querySelector('input[name="username"]').value = ${JSON.stringify(names[i])}; document.querySelector('input[name="password"]').value = ${JSON.stringify(PASSWORD)}; document.querySelector('form[action="/login"]').submit(); 1`);
        await p.until(`location.pathname === "/" && !!document.getElementById("mp-nation")`, 30000, "signed in");
      }
      const cookies = (await pages[1].send("Network.getCookies")).cookies;
      log("signed in through the gate; cookies:", cookies.map(c => c.name + (c.secure ? " Secure" : "") + (c.httpOnly ? " HttpOnly" : "")).join(", "));
      if (!cookies.some(c => c.secure && c.httpOnly)) throw new Error("the session cookie should be Secure and HttpOnly behind a proxy");
      // and nobody gets in without one
      const anon = await fetch(`http://127.0.0.1:${PORT}/mp/list`, { headers: { "X-Forwarded-For": "100.1.1.1", "X-Forwarded-Proto": "https" } });
      if (anon.status !== 401) throw new Error("the relay answered a visitor without a session: " + anon.status);
    }
    // one after another (six profiles fetching the big map at once can starve one of them); a failed start reloads once
    const menuUp = "window.PPMultiplayer && window.PPApp && document.getElementById('mp-nation').options.length > 10";
    for (const p of pages) {
      for (let attempt = 0; ; attempt++) {
        await p.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/#multiplayer` });
        await p.until(`(${menuUp}) || (!window.WORLDMAP && document.readyState === "complete" && performance.now() > 15000)`, 180000, "the menu");
        if (await p.eval(menuUp)) break;
        if (attempt) throw new Error("the menu did not come up (the map failed to load twice)");
        log("the map failed to load: reloading");
      }
    }
    const idx = tag => `(window.WORLDMAP.info ? window.WORLDMAP.nations.findIndex((n, i) => (n[2] || window.WORLDMAP.info[i]?.tag) === "${tag}") : -1)`;
    const nationOf = t => pages[0].eval(`(() => { const i = ${idx(t)}; return i >= 0 ? i : window.WORLDMAP.nations.findIndex(n => n[0] === ${JSON.stringify(FULL[t])}); })()`);
    const nationIds = [];
    for (const t of tags) nationIds.push(await nationOf(t));
    if (nationIds.some(i => i < 0)) throw new Error("nations not found: " + tags + " -> " + nationIds);
    log("nations", tags.join(","), nationIds);
    // the host hosts (on the public link the account's name is used)
    const [host, ...guests] = pages;
    await host.eval(`document.getElementById("mp-name").value = "${names[0]}"; document.getElementById("mp-nation").value = "${nationIds[0]}"; document.getElementById("mp-host").click(); 1`);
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
    for (const p of pages) await p.until(inGame, 300000, "in the game");
    log("everyone is in the game", ((Date.now() - t0) / 1000).toFixed(0) + " s");
    for (const p of pages) await p.eval(`document.getElementById("np-go") && !document.getElementById("c-news").hidden && document.getElementById("np-go").click(), 1`);
    const date = p => p.eval(`(() => { const t = window.PPCampaign.game.clock.now(); return t.year * 10000 + t.month * 100 + t.day; })()`);
    const workerHash = p => p.eval(`window.PPCampaign.game.remote.save().then(t => window.PPLockstep.hashText(window.PPLockstep.canonical(JSON.parse(t).state)))`);
    const sameState = async what => {
      for (let i = 0; i < 120 && new Set(await Promise.all(pages.map(date))).size > 1; i++) await sleep(500); // (a copy still catching up)
      let ds = await Promise.all(pages.map(date)), hs = await Promise.all(pages.map(workerHash));
      if (new Set(hs).size > 1) { log(what, "- hashes differ, looking again in 5 s:", hs.join(" ")); await sleep(5000); ds = await Promise.all(pages.map(date)); hs = await Promise.all(pages.map(workerHash)); }
      log(what, "dates", ds.join(" "), "hashes", [...new Set(hs)].join(" "));
      if (new Set(ds).size !== 1 || new Set(hs).size !== 1) {
        for (const [i, p] of pages.entries()) fs.writeFileSync(path.join(shots, "state-" + i + ".json"), await p.eval(`window.PPCampaign.game.remote.save().then(t => window.PPLockstep.canonical(JSON.parse(t).state))`));
        throw new Error("states differ: " + what + " (the states are in " + shots + ")");
      }
      return ds[0];
    };
    // an event's dialog makes the rest of the screen inert (the time buttons too): the host answers it first
    const ANSWER = `(() => { const b = document.querySelector("#c-event:not([hidden]) button"); if (b) b.click(); })()`;
    const hostSpeed = n => host.eval(`${ANSWER}; document.querySelector('#campaign [data-speed="${n}"]').click(); 1`);
    const pauseAll = async () => {
      await host.until(`window.PPCampaign.game.paused || (${ANSWER}, document.getElementById("c-pause").click(), false)`, 15000, "the host pauses");
      for (const [i, p] of guests.entries()) await p.until(`window.PPCampaign.game.paused`, 20000, "paused (guest " + (i + 1) + ")");
      await sleep(4000 + 2 * (LATENCY[0] || 0)); // (everyone settles on the released day)
    };
    // an order from a player: build infrastructure in one of their states, or research
    const order = (p, k) => p.eval(`(() => { const g = window.PPCampaign.game, me = g.player; const s = me.states[${k} % me.states.length];
      if (${k} % 2) { const t = g.techs.find(t => g.research.canResearch(t.id)); if (t) return JSON.stringify(g.startResearch(t.id)); }
      return JSON.stringify(g.build("infra", s.index)); })()`);
    // non-hosts can't change time
    if (!(await guests[0].eval(`document.querySelector("#campaign [data-speed]").classList.contains("mp-locked")`))) throw new Error("guest speed controls are not locked");
    await guests[0].eval(`window.PPCampaign.game.setSpeed(5); window.PPCampaign.game.setPaused(false); 1`); // ignored
    await sleep(1500);
    if (!(await host.eval("window.PPCampaign.game.paused"))) throw new Error("a guest started the clock");
    // the peace test: Germany and Italy at war with Luxembourg; Germany's divisions march in
    const LUX = PEACE ? await nationOf("LUX") : -1;
    if (PEACE) {
      const [ger, ita] = [guests[0], guests[1]];
      for (const p of [ger, ita]) log("declares war on Luxembourg:", await p.eval(`JSON.stringify(window.PPCampaign.game.diplomacy.declare(window.PPCampaign.game.player.id, ${LUX}))`));
      await sleep(2000 + 2 * (LATENCY[0] || 0));
      log("German divisions ordered:", await ger.eval(`(() => { const g = window.PPCampaign.game, A = g.army, L = g.nations[${LUX}];
        const to = A.mainOf(L.states[0].index), mine = A.divisions.filter(d => d.owner === g.player.id && !d.train).sort((a, b) => A.graph.dist(a.prov, to) - A.graph.dist(b.prov, to)).slice(0, 10);
        let ok = 0; const set = [];
        for (const d of mine) { const r = A.order(d, to); if (r.ok) { ok++; set.push([d.id, d.army ? { auto: false, manual: true } : { auto: false }]); } }
        if (set.length) g.remote.setDivisions(set);
        return ok; })()`));
    }
    // the clock at speed 5
    await hostSpeed(5);
    await guests[0].until(`!window.PPCampaign.game.paused && window.PPCampaign.game.speed === 5`, 15000, "guests see the clock");
    const d0 = await date(host);
    // the host's pace over the next seconds against speed 5's 8 days a second (a slow link must not hold it back)
    const dayNo = `window.PPLockstep.dayNo(window.PPCampaign.game.clock.now())`;
    const pace0 = [Date.now(), await host.eval(dayNo)];
    let k = 0;
    for (let round = 0; round < 12; round++) {
      await sleep(1200);
      for (const p of pages) { const r = await order(p, k++); if (round % 4 === 0) log("order", round, r); }
    }
    const pace = ((await host.eval(dayNo)) - pace0[1]) / ((Date.now() - pace0[0]) / 1000);
    const lead = await host.eval(`window.PPMultiplayer.state.log.filter(e => e && e.t === "release").slice(-30).map(e => e.lead || 0)`);
    const rtt = await host.eval(`fetch("/mp/list", { credentials: "same-origin" }).then(() => 1)`) && await host.eval(`(async () => { const t = performance.now(); await window.PPMultiplayer.send({ t: "hb" }); return Math.round(performance.now() - t); })()`);
    log(`host pace at speed 5: ${pace.toFixed(2)} days a second (nominal 8; the page's own speed limit also counts); relay POST round trip ${rtt} ms; release leads seen ${[...new Set(lead)].sort((a, b) => a - b).join(",")} days`);
    await host.shot("3-ingame-host");
    await guests[0].shot("4-ingame-guest");
    // no flicker: a guest's own order that costs political power, sampled every frame while the game runs
    const flick = await guests[guests.length - 1].eval(`new Promise(done => { const g = window.PPCampaign.game, me = g.player, D = g.diplomacy;
      const other = g.nations.find(n => n.id !== me.id && n.states.length && D.opinion && D.improve && n.id !== ${LUX});
      const vals = [me.politicalPower]; const r = D.improve(me.id, other.id); vals.push(me.politicalPower);
      const t0 = performance.now(); const tick = () => { vals.push(me.politicalPower); if (performance.now() - t0 < 2500) requestAnimationFrame(tick); else done(JSON.stringify({ r, vals })); }; requestAnimationFrame(tick); })`);
    { // a flicker: the order's cost given back (the mirror shown a patch from before the order ran), then taken again
      const { r, vals } = JSON.parse(flick), cost = vals[0] - vals[1], steps = [];
      for (let i = 2; i < vals.length; i++) if (Math.abs(vals[i] - vals[i - 1]) > 0.01) steps.push(+(vals[i] - vals[i - 1]).toFixed(1));
      const back = steps.findIndex(d => d > cost * 0.6), again = back >= 0 && steps.slice(back + 1, back + 6).some(d => d < -cost * 0.6);
      log(`flicker check: order ${JSON.stringify(r)}, political power ${vals[0].toFixed(1)} -> ${vals[1].toFixed(1)} at once, then ${steps.length} changes over ${vals.length} frames: ${steps.slice(0, 14).join(" ")}`);
      if (r && r.ok && again) throw new Error("the political power flickered: the order's cost came back and went again"); }
    // faction name and colour (orders): a guest founds a named, coloured faction with its alliance; the host renames its own
    const HUN = await nationOf("HUN");
    log("guest founds a faction:", await guests[0].eval(`(() => { const g = window.PPCampaign.game, D = g.diplomacy;
      if (g.factionOf(g.player.id)) return "already in one";
      D.carryOut({ ...D.assess("alliance", g.player.id, ${HUN}), extra: {} }, { faction: { name: "Test <Pact>", color: "#26B29E" } }); return JSON.stringify(g.factionOf(g.player.id)); })()`));
    log("host renames its faction:", await host.eval(`(() => { const g = window.PPCampaign.game; return JSON.stringify(g.diplomacy.styleFaction(g.player.id, "Host Alliance", "#e460b2")); })()`));
    await pauseAll();
    const dPause = await sameState("after the first part");
    for (const [i, p] of pages.entries()) {
      const fs2 = await p.eval(`JSON.stringify(window.PPCampaign.game.factions.filter(f => f.color).map(f => [f.name, f.color]))`);
      log("factions with a colour on copy " + i + ":", fs2);
      if (!fs2.includes('"Test Pact","#26b29e"')) throw new Error("the guest's faction name/colour did not reach copy " + i);
    }
    if (dPause - d0 < 100) throw new Error("played less than a month: " + d0 + " -> " + dPause);
    // chat
    await guests[0].eval(`(() => { const i = document.getElementById("mp-chat-in"); i.value = "hello from ${names[1]}"; i.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); return 1; })()`);
    await host.until(`document.getElementById("mp-chat-log").textContent.includes("hello from ${names[1]}")`, 10000, "chat reaches the host");
    // orders while paused apply at once, on every computer
    for (const p of pages) await order(p, k++);
    await sleep(2500 + 2 * (LATENCY[0] || 0));
    await sameState("after orders from all during the pause");
    // the host sleeps: no heartbeat, no stream (as a Chromebook lid shut)
    await host.eval(`window.PPMultiplayer.state.hb && clearInterval(window.PPMultiplayer.state.hb); window.PPMultiplayer.state.es.close(); 1`);
    await hostSpeed(4); // (its unpause goes nowhere: it is asleep)
    await guests[0].until(`window.PPMultiplayer.state.away && !document.getElementById("mp-banner").hidden`, 20000, "the host-away banner");
    await guests[0].shot("5-host-away-guest");
    const awayDay = await date(guests[0]);
    for (let i = 0; i < 3; i++) { for (const p of guests) await order(p, k++); await sleep(700); }
    await sleep(2000);
    if ((await date(guests[0])) !== awayDay) throw new Error("time moved while the host was away");
    // the host wakes: reconnects, catches up (the stream replays), and starts the clock again
    await host.eval(`window.PPMultiplayer.reconnect(); 1`);
    await host.until(`!window.PPMultiplayer.state.away`, 20000, "host back");
    await sleep(2500);
    await hostSpeed(5);
    await guests[0].until(`!window.PPCampaign.game.paused`, 15000, "running again");
    for (let round = 0; round < 6; round++) { await sleep(1200); for (const p of pages) await order(p, k++); }
    await pauseAll();
    await sameState("after the host slept");

    // the peace conference: both human victors at the table, each on their own screen
    if (PEACE) {
      const [ger, ita] = [guests[0], guests[1]];
      const conf = `(() => { const c = window.PPCampaign.game.conference; return !!c && c.loser === ${LUX} && !document.getElementById("c-peace").hidden; })()`;
      await hostSpeed(5);
      const tw = Date.now();
      while (Date.now() - tw < 150000 && !(await ger.eval(conf).catch(() => false))) {
        await sleep(2000);
        const st = await ger.eval(`(() => { const g = window.PPCampaign.game, L = g.nations[${LUX}]; return L.states.length + " states, " + L.states.filter(s => g.army.ctrlOf(s.index) !== L.id).length + " occupied, war: " + g.atWarWith(g.player.id, L.id); })()`);
        if ((Date.now() - tw) % 20000 < 2100) log("Luxembourg:", st);
      }
      if (!(await ger.eval(conf))) throw new Error("no peace conference for Luxembourg on Germany's screen");
      await ita.until(conf, 20000, "the conference on Italy's screen too");
      const hostSees = await host.eval(`!document.getElementById("c-peace").hidden`);
      log("peace conference open for Germany and Italy; the host (Britain) sees it:", hostSees);
      if (hostSees) throw new Error("the host is not a victor but sees the conference");
      // round after round (HOI4's conference: the map is the table): Germany clicks Luxembourg on the map, bids from
      // the menu by the state and is Done, waiting for Italy, who sees Germany's bid on its own map; until Germany
      // holds a demand (a human victor has all its points at once: the first round's quick Take wins it)
      const holds = `(() => { const c = window.PPCampaign.game.conference; return !!c && [...c.peace.holders.values()].some(h => h.victor === window.PPCampaign.game.player.id); })()`;
      const spot = `(() => { const m = window.PPCampaign.map, c = window.PPCampaign.game.conference; for (let y = 120; y < innerHeight - 120; y += 3) for (let x = 280; x < innerWidth - 10; x += 3) { const i = m.stateAt(x, y); if (i && c.states.includes(i) && document.elementFromPoint(x, y)?.tagName === "CANVAS") return [x, y]; } return null; })()`;
      const clickAt = async (p, [x, y]) => { for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await p.send("Input.dispatchMouseEvent", { type, x, y, button: type === "mouseMoved" ? "none" : "left", clickCount: 1 }); };
      for (let turnNo = 0; turnNo < 6 && !(await ger.eval(holds)); turnNo++) {
        const turn = await ger.eval(`window.PPCampaign.game.conference.peace.turn`);
        // (an event card in the way is answered; Luxembourg is small: centred and zoomed in on)
        for (let k = 0; k < 20 && await ger.eval(`!document.getElementById("c-event").hidden`); k++) { await ger.eval(`document.querySelector("#c-event button:not([hidden])")?.click(); 1`); await sleep(400); }
        if (turnNo === 0) { await ger.eval(`(() => { const m = window.PPCampaign.map, ll = m.centreOf(${LUX}); m.panTo(ll[0], ll[1], 0.6, 0.5); for (let k = 0; k < 3; k++) m.zoomBy(1, innerWidth * 0.6, innerHeight * 0.5); return 1; })()`); await sleep(1500); }
        let at = null;
        for (let k = 0; k < 8 && !(await ger.eval(`!document.getElementById("pc-menu").hidden`)); k++) {
          for (let e = 0; e < 20 && await ger.eval(`!document.getElementById("c-event").hidden`); e++) { await ger.eval(`document.querySelector("#c-event button:not([hidden])")?.click(); 1`); await sleep(400); }
          at = await ger.eval(spot); if (at) { await clickAt(ger, at); await sleep(300); } else await sleep(500);
        }
        if (!at) throw new Error("Luxembourg is not on Germany's map: " + JSON.stringify(await ger.eval(`window.PPCampaign.map.centreOf(${LUX})`)));
        if (turnNo === 0) await ger.shot("8a-peace-germany-menu");
        // the first round: the quick Take (key 1, a click on the state: the bid goes in at once, no menu), then Inspect
        let asked;
        if (turnNo === 0) {
          const key = async k => { for (const type of ["keyDown", "keyUp"]) await ger.send("Input.dispatchKeyEvent", { type, key: k, ...(k === "Escape" ? { code: "Escape", windowsVirtualKeyCode: 27 } : { text: k }) }); };
          await key("Escape"); await key("1"); await clickAt(ger, at); await sleep(300);
          asked = (await ger.eval(`window.PPCampaign.game.conference.peace.pendingOf(window.PPCampaign.game.player.id).some(d => d.type === "take")`)) ? "quick Take" : "quick Take refused: " + await ger.eval(`document.getElementById("pc-toast").textContent`);
          await key("Escape");
        } else asked = await ger.eval(`(() => { const b = [...document.querySelectorAll("#pc-menu .pcx-act")].find(b => !b.disabled && !b.classList.contains("on")); if (!b) return "nothing affordable"; const t = b.textContent; b.click(); return t; })()`);
        await sleep(800 + (LATENCY[0] || 0));
        const seen = await ita.eval(`(() => { const b = window.PPCampaign.game.peaceBoard(); return [...b.values()].flatMap(x => x.bids).filter(d => d.victor !== window.PPCampaign.game.player.id && window.PPCampaign.game.isHuman(d.victor)).length; })()`);
        await ger.eval(`document.getElementById("pc-sign").click(); 1`);
        await ger.until(`document.getElementById("pc-hint").textContent.includes("Waiting for")`, 15000, "Germany waits for Italy");
        log(`round ${turn}: Germany bids "${asked}"; Italy's map shows ${seen} bid(s) by Germany; Germany's screen: ${await ger.eval(`document.getElementById("pc-hint").textContent + " | " + document.getElementById("pc-sum").textContent + " | " + document.getElementById("pc-total").textContent`)}`);
        if (turnNo === 0) { await sleep(1000); await ger.shot("8-peace-germany-waiting"); await ita.shot("9-peace-italy"); }
        await ita.until(`window.PPCampaign.game.conference && (window.PPCampaign.game.conference.ready || []).length > 0`, 20000, "Italy sees Germany done");
        await ita.eval(`document.getElementById("pc-sign").click(); 1`);
        await ger.until(`window.PPCampaign.game.conference && window.PPCampaign.game.conference.peace.turn > ${turn}`, 20000, "the round settled on Germany's copy");
        await sleep(800);
        log(`  settled: Germany's screen: ${await ger.eval(`document.getElementById("pc-sum").textContent + " | " + document.getElementById("pc-last").textContent`)}`);
      }
      await ger.shot("10-peace-germany-holds");
      // both sign and leave: the peace is signed on every copy
      await ger.eval(`document.getElementById("pc-none").click(); 1`);
      await sleep(1500 + 2 * (LATENCY[0] || 0));
      await ita.eval(`document.getElementById("pc-none").click(); 1`);
      for (const p of pages) await p.until(`!window.PPCampaign.game.conference`, 30000, "the peace signed everywhere");
      await ita.until(`!document.getElementById("pc-card").hidden`, 10000, "the treaty card on Italy's screen");
      await ita.shot("11-peace-treaty-italy");
      log("the treaty (Italy's card):", await ita.eval(`document.getElementById("pc-card").innerText.replace(/\\s+/g, " ")`));
      await pauseAll();
      log("the peace: Luxembourg's state now belongs to", await host.eval(`window.PPCampaign.game.nations[window.PPCampaign.game.states.find(s => s.name === "Luxembourg").owner].name`));
      await sameState("after the peace conference");
    }

    const desyncs = await Promise.all(pages.map(p => p.eval(`window.PPMultiplayer.state.log.filter(e => e && e.t === "desync").length`)));
    const orders = await host.eval(`window.PPMultiplayer.state.log.filter(e => e && e.t === "order" && e.path !== "$control").length`);
    log("orders in the log", orders, "desync events", desyncs);
    await host.shot("6-final-host");
    for (const [i, p] of pages.entries()) { const bad = p.logs.filter(l => /EXCEPTION|error/i.test(l)); if (bad.length) log("page " + i + " console:", bad.slice(0, 8)); }
    if (desyncs.some(n => n)) throw new Error("desync events");
    log(`part 1 OK: ${PLAYERS} browsers, ${orders} orders, identical states`);

    // a desync: the last guest reports a wrong hash for the last checkpoint's month; the relay tells it to resync, it
    // loads the host's checkpoint, replays the orders since, and must match again
    const last = guests[guests.length - 1];
    const cpDay = await last.eval(`window.PPMultiplayer.state.log.filter(e => e && e.t === "checkpoint").pop()?.day`);
    if (!cpDay) throw new Error("no checkpoint filed by the host");
    await last.eval(`window.PPMultiplayer.send({ t: "hash", day: ${cpDay}, hash: "deliberately-wrong" }).then(() => 1)`);
    await last.until(`window.PPMultiplayer.state.log.some(e => e && e.t === "desync")`, 15000, "the desync event");
    await last.until(`!window.PPMultiplayer.state.launching && document.getElementById("mp-toast").hidden && window.PPMultiplayer.state.feeding`, 90000, "resync done");
    await sleep(3000);
    await sameState("after the resync");

    // a guest closes the tab and comes back: Multiplayer, Rejoin (checkpoint + the log since)
    await last.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/#multiplayer` });
    await last.until(`window.PPMultiplayer && document.getElementById("mp-nation").options.length > 10`, 120000, "menu again");
    await last.eval(`window.PPMultiplayer.refresh().then(() => 1)`);
    await last.until(`[...document.querySelectorAll("#mp-games [data-game]")].some(b => b.textContent === "Rejoin")`, 20000, "the Rejoin button");
    await last.eval(`[...document.querySelectorAll("#mp-games [data-game]")].find(b => b.textContent === "Rejoin").click(); 1`);
    await last.until(inGame, 180000, "rejoined");
    await hostSpeed(5);
    await last.until(`!window.PPCampaign.game.paused`, 20000, "running again after the rejoin");
    for (let round = 0; round < 4; round++) { await sleep(1200); for (const p of pages) await order(p, k++); }
    await pauseAll();
    await last.shot("7-rejoined-guest");
    const dEnd = await sameState("after the rejoin");
    log(`PASS: ${PLAYERS} browsers${PUBLIC ? " (public mode)" : ""}${LATENCY[0] ? ` (latency ${LATENCY[0]}+/-${LATENCY[1]} ms)` : ""}${PEACE ? " (+ two-human peace)" : ""}, ${d0} -> ${dEnd}, identical states through pause, host away, resync and rejoin; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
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
