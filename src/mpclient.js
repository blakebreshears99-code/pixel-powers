// Multiplayer on the page (docs/multiplayer.md): the Multiplayer screen (host, join, lobby), the connection to the
// relay on the PC (tools/mprelay.py: Server-Sent Events in, POSTs out), and what the shared game shows (who plays,
// the host away, resyncing, chat). The game itself runs in the simulation worker under the lockstep
// (src/game/lockstep.js); this file carries the relay's events to it and its ticks, hashes and checkpoints back.
(function (root) {
  const $ = id => document.getElementById(id);
  const app = () => root.PPApp || { toast() {} };
  const WM = () => root.WORLDMAP;
  const HEARTBEAT_MS = 2000;
  const S = { gid: null, token: null, name: null, host: false, players: [], log: [], hello: null, inGame: false, launching: false, feeding: false,
    es: null, hb: 0, game: null, user: undefined, away: false, chat: [] };
  const memo = { get(k) { try { return JSON.parse(localStorage.getItem("pp.mp." + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem("pp.mp." + k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };

  // ---------- the relay ----------
  async function api(path, body, method = "POST") {
    const h = { "Content-Type": "application/json" };
    if (S.token) h["X-MP-Token"] = S.token;
    const r = await fetch(path, { method, headers: h, body: method === "POST" ? JSON.stringify(body || {}) : undefined, credentials: "same-origin" });
    let j = null; try { j = await r.json(); } catch (e) { /* no body */ }
    if (!r.ok) throw new Error((j && j.error) || "The PC said " + r.status);
    return j;
  }
  const send = msg => api("/mp/" + S.gid + "/send", msg).catch(e => console.warn("mp send:", msg.t, e.message));
  async function gzip(text) {
    const s = new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  async function gunzip(buf) {
    const s = new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"));
    return await new Response(s).text();
  }
  async function putCheckpoint(m) {
    try {
      const data = await gzip(m.text);
      await fetch("/mp/" + S.gid + "/checkpoint?day=" + m.day + "&hash=" + encodeURIComponent(m.hash || ""), { method: "POST", headers: { "X-MP-Token": S.token, "Content-Type": "application/octet-stream" }, body: data, credentials: "same-origin" });
    } catch (e) { console.warn("mp checkpoint:", e); }
  }
  async function getCheckpoint() {
    const r = await fetch("/mp/" + S.gid + "/checkpoint", { headers: { "X-MP-Token": S.token }, credentials: "same-origin" });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error("checkpoint " + r.status);
    return { day: Number(r.headers.get("X-MP-Day")), from: Number(r.headers.get("X-MP-From")), text: await gunzip(await r.arrayBuffer()) };
  }

  function connect() {
    disconnect();
    if (S.logGame !== S.gid) { S.log = []; S.logGame = S.gid; } // (a reconnect reads the log again: what was seen is skipped)
    const es = new EventSource("/mp/" + S.gid + "/stream?from=0&token=" + encodeURIComponent(S.token));
    S.es = es;
    es.addEventListener("hello", e => onHello(JSON.parse(e.data)));
    es.onmessage = e => onEvent(JSON.parse(e.data), Number(e.lastEventId));
    es.onerror = () => { if (es.readyState === 2) { setMsg("Lost the connection to the PC"); } };
    clearInterval(S.hb);
    S.hb = setInterval(() => send({ t: "hb" }), HEARTBEAT_MS);
    send({ t: "hb" });
  }
  function disconnect() {
    if (S.es) { S.es.close(); S.es = null; }
    clearInterval(S.hb); S.hb = 0;
  }

  // ---------- the relay's events ----------
  function onHello(h) {
    S.hello = h; S.name = h.me; S.host = h.game.host === h.me; S.players = h.game.players; S.away = h.away;
    renderLobby();
    if (h.game.started && !S.inGame && !S.launching) launch(true);
  }
  const GAME_EVENTS = new Set(["order", "release", "clock"]);
  function onEvent(ev, id) {
    if (S.log[id]) return; // (already seen: a reconnect starts again from the beginning)
    S.log[id] = ev;
    if (GAME_EVENTS.has(ev.t) && S.feeding && S.game && S.game.remote && S.game.remote.mp) S.game.remote.mp.receive(ev);
    switch (ev.t) {
      case "lobby": case "players": S.players = ev.players; renderLobby(); renderStrip(); break;
      case "start": if (!S.inGame && !S.launching) launch(false); break;
      case "clock": S.away = !!ev.away && ev.paused; if (S.inGame) { root.PPCampaign.mpClock(); renderStrip(); } break;
      case "away": S.away = !!ev.away; renderStrip(); break;
      case "desync": if (ev.player === S.name && S.inGame) resync(); break;
      case "chat": S.chat.push(ev); if (S.chat.length > 50) S.chat.shift(); renderChat(); break;
    }
  }
  // the worker's messages for the relay
  function out(m) {
    if (m.t === "checkpoint") { if (S.host) putCheckpoint(m); return; }
    send(m);
  }
  // play: from the start (the host's parameters) or from the host's latest checkpoint; then every event since
  async function launch(fromCheckpoint) {
    S.launching = true; S.feeding = false;
    try {
      const h = S.hello, st = S.log.find(e => e && e.t === "start"); // (the start says who plays what; a hello may predate it)
      const humans = st ? st.humans : h.humans, me = humans[S.name];
      const nations = Object.values(humans).map(Number), primary = st ? st.primary : humans[h.game.host];
      if (me == null) throw new Error("you have no nation in this game");
      let cp = null;
      if (fromCheckpoint) { setMsg("Loading the shared game..."); cp = await getCheckpoint(); }
      const hooks = {
        host: S.host, me, base: cp ? cp.day : undefined,
        order: (path, args) => send({ t: "order", path, args }), // (a promise: the relay's answer, or undefined when refused)
        clock: c => { S.clockChain = (S.clockChain || Promise.resolve()).then(() => send({ t: "clock", paused: c.paused, speed: c.speed })); }, // (in order, one after another)
        out,
        leave,
      };
      const g = await root.PPCampaign.beginMP({ params: h.params, humans: nations, primary, me, text: cp ? cp.text : null, hooks });
      if (!g) { S.launching = false; return; }
      S.game = g; S.inGame = true;
      // everything the relay has said so far, in order (the lockstep skips what the checkpoint already holds)
      for (let i = 0; i < S.log.length; i++) { const ev = S.log[i]; if (ev && GAME_EVENTS.has(ev.t)) g.remote.mp.receive(ev); }
      S.feeding = true;
      ensureOverlay(); renderStrip(); renderChat();
      setMsg("");
    } catch (e) { console.error(e); app().toast("Could not start the shared game: " + e.message); }
    S.launching = false;
  }
  async function resync() {
    if (S.launching) return;
    toast("Resyncing...");
    await launch(true);
    send({ t: "resynced" });
    toast("");
  }
  function leave() {
    disconnect();
    S.inGame = false; S.feeding = false; S.game = null;
    ensureOverlay(); $("mp-overlay").hidden = true;
  }

  // ---------- the Multiplayer screen ----------
  function setMsg(t) { const m = $("mp-msg"); if (m) m.textContent = t || ""; }
  function nationOptions(sel, taken = new Map(), mine = null) {
    const w = WM(); if (!w || !sel) return;
    const majors = ((root.NATIONS && root.NATIONS.majors) || []).map(n => w.nations.findIndex(x => x[0] === n.name)).filter(i => i >= 0);
    const rest = w.nations.map((n, i) => i).filter(i => !majors.includes(i)).sort((a, b) => w.nations[a][0].localeCompare(w.nations[b][0]));
    const keep = sel.value;
    sel.textContent = "";
    const blank = document.createElement("option"); blank.value = ""; blank.textContent = "- choose -"; sel.appendChild(blank);
    for (const i of [...majors, ...rest]) {
      const o = document.createElement("option");
      o.value = String(i);
      const who = taken.get(i);
      o.textContent = w.nations[i][0] + (who && i !== mine ? " (" + who + ")" : "");
      o.disabled = !!who && i !== mine;
      sel.appendChild(o);
    }
    sel.value = mine != null ? String(mine) : keep;
  }
  async function refresh() {
    try {
      if (S.user === undefined) { try { S.user = (await (await fetch("/api/me", { credentials: "same-origin" })).json()).username || null; } catch (e) { S.user = null; } }
      $("mp-name").hidden = !!S.user; $("mp-name-l").hidden = !!S.user;
      $("mp-user").hidden = !S.user; $("mp-user").textContent = S.user ? "Playing as " + S.user : "";
      const { games } = await api("/mp/list", null, "GET");
      const ul = $("mp-games"); ul.textContent = "";
      const me = S.user || $("mp-name").value.trim();
      for (const g of games) {
        const mine = g.players.some(p => p.name === me);
        if (g.started && !mine) continue;
        const li = document.createElement("li"); li.className = "slot mp-game";
        const b = document.createElement("b"); b.textContent = g.host + "'s game";
        const sm = document.createElement("small");
        sm.textContent = g.players.map(p => p.name + (p.nation != null && WM() ? " - " + WM().nations[p.nation][0] : "") + (p.online ? "" : " (away)")).join(", ") + (g.started ? " · under way" : " · in the lobby");
        const btn = document.createElement("button"); btn.type = "button"; btn.className = "btn"; btn.dataset.game = g.id;
        btn.innerHTML = "<span></span>"; btn.firstChild.textContent = mine ? "Rejoin" : "Join";
        btn.addEventListener("click", () => join(g.id));
        li.append(b, sm, btn); ul.appendChild(li);
      }
      if (!canPlay()) setMsg(NO_WORKER);
      if (!ul.children.length) { const li = document.createElement("li"); li.className = "slot empty"; li.innerHTML = "<b>No games yet</b><small>Host one, or ask your friend to</small>"; ul.appendChild(li); }
    } catch (e) { setMsg(e.message); }
  }
  // multiplayer runs the game in a Web Worker (the background simulation), whatever the Options say
  const NO_WORKER = "Multiplayer needs the background simulation (a Web Worker), which this browser can't run here. Open the game's link (http://...) in an up-to-date Chrome, Edge or Firefox.";
  const canPlay = () => !!(root.PPSimClient && root.PPSimClient.available());
  function myName() {
    if (!canPlay()) { setMsg(NO_WORKER); return null; }
    if (S.user) return S.user;
    const n = $("mp-name").value.trim();
    if (!n) { setMsg("Type your name first"); $("mp-name").focus(); return null; }
    memo.set("name", n);
    return n;
  }
  async function host() {
    const name = myName(); if (!name) return;
    const nation = Number($("mp-nation").value);
    if ($("mp-nation").value === "") { setMsg("Choose your nation"); return; }
    const set = root.PPSettings || {};
    const params = { seed: Math.floor(Math.random() * 0x7fffffff), difficulty: $("mp-diff").value || "regular", historicalAI: set.histai !== "off" };
    try {
      S.token = null;
      const r = await api("/mp/new", { name, nation, params });
      S.gid = r.id; S.token = r.token; memo.set("seat." + r.id, r.token);
      connect(); showLobby(true);
    } catch (e) { setMsg(e.message); }
  }
  async function join(gid) {
    const name = myName(); if (!name) return;
    try {
      S.token = null;
      const r = await api("/mp/" + gid + "/join", { name, token: memo.get("seat." + gid) || undefined });
      S.gid = gid; S.token = r.token; memo.set("seat." + gid, r.token);
      connect(); showLobby(true);
    } catch (e) { setMsg(e.message); }
  }
  function showLobby(on) { $("mp-home").hidden = on; $("mp-lobby").hidden = !on; if (on) renderLobby(); }
  function renderLobby() {
    if (!$("mp-lobby") || $("mp-lobby").hidden) return;
    const ul = $("mp-players"); ul.textContent = "";
    const taken = new Map();
    for (const p of S.players) {
      if (p.nation != null) taken.set(p.nation, p.name);
      const li = document.createElement("li");
      li.textContent = p.name + (p.host ? " (host)" : "") + " - " + (p.nation != null && WM() ? WM().nations[p.nation][0] : "no nation yet") + (p.ready ? " - ready" : " - not ready") + (p.online ? "" : " - away");
      ul.appendChild(li);
    }
    const me = S.players.find(p => p.name === S.name);
    nationOptions($("mp-my-nation"), taken, me ? me.nation : null);
    $("mp-ready").checked = !!(me && me.ready);
    const all = S.players.length > 0 && S.players.every(p => p.ready && p.nation != null);
    $("mp-start").hidden = !S.host;
    $("mp-start").disabled = !all;
    $("mp-lobby-h").textContent = (S.hello ? S.hello.game.host + "'s game" : "Lobby") + " · " + S.players.length + "/6 players";
    $("mp-lobby-note").textContent = S.host ? (all ? "Everyone is ready." : "Waiting for everyone to choose a nation and be ready.") : "The host starts the game when everyone is ready.";
  }
  async function lobbyChange(body) { try { await api("/mp/" + S.gid + "/lobby", body); setMsg(""); } catch (e) { setMsg(e.message); renderLobby(); } }
  async function start() {
    const st = (root.PP_STARTS || {})["1936"];
    try { await api("/mp/" + S.gid + "/start", { day: root.PPLockstep.dayNo(st.date) }); } catch (e) { setMsg(e.message); }
  }

  // ---------- in the game: who plays, the host away, resyncing, chat ----------
  function ensureOverlay() {
    if ($("mp-overlay")) return;
    const d = document.createElement("div");
    d.id = "mp-overlay";
    d.innerHTML = '<div id="mp-banner" class="mp-banner" hidden>PAUSED - HOST AWAY</div><div id="mp-toast" class="mp-toast" hidden></div>' +
      '<ul id="mp-strip" class="mp-strip" aria-label="Players"></ul>' +
      '<div id="mp-chat" class="mp-chat"><ol id="mp-chat-log"></ol><input id="mp-chat-in" maxlength="200" placeholder="Chat (Enter to send)" aria-label="Chat"></div>';
    ($("campaign") || document.body).appendChild(d);
    $("mp-chat-in").addEventListener("keydown", e => {
      e.stopPropagation();
      if (e.key !== "Enter") return;
      const t = e.target.value.trim(); e.target.value = "";
      if (t) send({ t: "chat", text: t });
    });
  }
  function toast(t) { ensureOverlay(); const el = $("mp-toast"); el.textContent = t; el.hidden = !t; }
  function renderStrip() {
    if (!S.inGame || !$("mp-strip")) return;
    $("mp-overlay").hidden = false;
    $("mp-banner").hidden = !S.away;
    const ul = $("mp-strip"); ul.textContent = "";
    for (const p of S.players) {
      const li = document.createElement("li");
      li.className = "mp-p" + (p.online ? "" : " off") + (p.host ? " host" : "");
      const c = document.createElement("canvas"); c.width = 12; c.height = 8; c.className = "mp-flag";
      const n = S.game && S.game.nations[p.nation];
      if (n && root.PPFlags) root.PPFlags.paint(c, n.id, n.ideology, 1);
      const sp = document.createElement("span");
      sp.textContent = p.name + (p.host ? " ★" : "");
      li.title = p.name + " - " + (n ? n.name : "?") + (p.online ? (p.host && S.away ? " - away" : " - online") : " - away (the computer plays)") + (p.host ? " - host: controls time" : "");
      li.append(c, sp);
      ul.appendChild(li);
    }
  }
  function renderChat() {
    const ol = $("mp-chat-log"); if (!ol) return;
    ol.textContent = "";
    for (const m of S.chat.slice(-6)) { const li = document.createElement("li"); const b = document.createElement("b"); b.textContent = m.from + ": "; li.append(b, document.createTextNode(m.text)); ol.appendChild(li); }
  }

  function init() {
    if (!$("mp-home")) return;
    $("mp-name").value = memo.get("name") || "";
    nationOptions($("mp-nation"));
    const diffs = (root.PPGame && root.PPGame.DIFFICULTY) || { regular: { name: "Regular" } };
    for (const [k, d] of Object.entries(diffs)) { const o = document.createElement("option"); o.value = k; o.textContent = d.name; $("mp-diff").appendChild(o); }
    $("mp-diff").value = (root.PPSettings && root.PPSettings.difficulty !== "custom" && root.PPSettings.difficulty) || "regular";
    $("mp-host").addEventListener("click", host);
    $("mp-refresh").addEventListener("click", refresh);
    $("mp-my-nation").addEventListener("change", e => lobbyChange({ nation: e.target.value === "" ? null : Number(e.target.value) }));
    $("mp-ready").addEventListener("change", e => lobbyChange({ ready: e.target.checked }));
    $("mp-start").addEventListener("click", start);
    $("mp-leave").addEventListener("click", () => { disconnect(); S.gid = null; showLobby(false); refresh(); });
    if (root.PPApp && root.PPApp.onEnter) {
      const prev = root.PPApp.onEnter.multiplayer;
      root.PPApp.onEnter.multiplayer = () => { prev && prev(); if (!S.gid) { showLobby(false); refresh(); } else showLobby(true); };
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();

  root.PPMultiplayer = { get state() { return S; }, refresh, host, join, start, send, leave, reconnect: () => connect() };
})(window);
