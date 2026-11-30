// Run: node tests/mp-lockstep.test.js
// Multiplayer lockstep (src/game/lockstep.js, docs/multiplayer.md) without browsers: two or three copies of one game
// in this process, fed the same relay log at different moments (and the host's pauses), must stay identical; a copy
// pushed off course is caught by the month's hash and restored from the host's checkpoint; while the host is away
// the game stands still and orders still apply on the day it stands on.
'use strict';
const assert = require('node:assert');
const test = require('node:test');
const { setup } = require('../tools/sim_setup.js');
const Sync = require('../src/game/sync.js');
const LS = require('../src/game/lockstep.js');

const { make, load } = setup(undefined, true);
const GER = 25, FRA = 10, ITA = 11;

// a relay as tools/mprelay.py: one ordered log; orders stamped with the released day and a sequence number
function relay(startDay) {
  const log = [{ t: "release", day: startDay }, { t: "clock", paused: true, speed: 3 }];
  let released = startDay, seq = 0, checkpoint = null;
  const hashes = new Map(); // day -> { player: hash }
  return {
    log, hashes, get checkpoint() { return checkpoint; }, get released() { return released; },
    post(player, nation, msg, host) {
      if (msg.t === "tick" && host && msg.day > released) { released = msg.day; log.push({ t: "release", day: released, ...msg.lead ? { lead: msg.lead } : {} }); }
      else if (msg.t === "clock" && host) log.push({ t: "clock", paused: msg.paused, speed: msg.speed });
      else if (msg.t === "away") log.push({ t: "clock", paused: true, speed: msg.speed, away: true });
      else if (msg.t === "order") log.push({ t: "order", seq: ++seq, day: released, player, nation, path: msg.path, args: msg.args });
      else if (msg.t === "hash") { if (!hashes.has(msg.day)) hashes.set(msg.day, {}); hashes.get(msg.day)[player] = msg.hash; }
      else if (msg.t === "checkpoint") checkpoint = { day: msg.day, text: msg.text, from: log.length };
    },
  };
}

// a seeded dice for arrival timings
const dice = seed => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 0x100000000; };

function client(R, name, nation, host, game = make({ seed: 11, aiPlayer: false, player: GER, humans: [GER, FRA, ITA] }), base = -Infinity) {
  const c = { name, nation, host, game, read: 0 };
  c.ls = LS.create(game, { host, base, out: m => R.post(name, nation, m, c.host), now: () => 0, budgetMs: 1 }); // (budget: one day per call when behind)
  c.deliver = n => { const to = Math.min(R.log.length, c.read + n); while (c.read < to) c.ls.receive(R.log[c.read++]); };
  c.order = (path, args) => R.post(name, nation, { t: "order", path, args: Sync.packArgs(args, game) }, host);
  return c;
}
// an order the player could give right now on its own copy
function someOrder(c, roll) {
  const g = c.game, me = g.nations[c.nation];
  const k = Math.floor(roll * 3);
  if (k === 0) { const s = me.states[Math.floor(roll * 97) % me.states.length]; return ["build", ["infra", s.index]]; }
  if (k === 1) { const t = g.techs.find(t => g.researchOf(c.nation).canResearch(t.id)); return t ? ["startResearch", [t.id]] : ["build", ["civ", me.states[0].index]]; }
  const f = g.focusOf(c.nation).available()[0]; return f ? ["startFocus", [f.id]] : ["build", ["infra", me.states[0].index]];
}
const hashOf = c => LS.stateHash(c.game);
function play(R, clients, iterations, rand, { orders = true, pauseAt = [], resumeAt = [], hostMsg = null } = {}) {
  const host = clients.find(c => c.host);
  for (let i = 0; i < iterations; i++) {
    if (pauseAt.includes(i)) R.post(host.name, host.nation, { t: "clock", paused: true, speed: 3 }, true);
    if (resumeAt.includes(i)) R.post(host.name, host.nation, { t: "clock", paused: false, speed: 3 }, true);
    if (hostMsg) hostMsg(i);
    for (const c of clients) {
      c.deliver(Math.floor(rand() * 4)); // events arrive late, in bursts, at different moments on each copy
      c.ls.step(rand() * 0.25);
      if (orders && rand() < 0.08) { const [p, a] = someOrder(c, rand()); c.order(p, a); }
    }
  }
}
// let everyone take everything and stand on the released day
function settle(R, clients) {
  for (let k = 0; k < 400; k++) {
    for (const c of clients) { c.deliver(1e9); c.ls.step(0.25); }
    if (clients.every(c => c.ls.today() === R.released && !c.ls.pending)) {
      for (const c of clients) for (let j = 0; j < 30; j++) c.ls.step(0.25); // the rest of the day's hours (the clock stops at the next day)
      return;
    }
  }
}

test("three copies fed the same log at different moments stay identical", () => {
  const start = LS.dayNo(make({ seed: 11, aiPlayer: true }).clock.now());
  const R = relay(start), rand = dice(5);
  const cs = [client(R, "host", GER, true), client(R, "b", FRA, false), client(R, "c", ITA, false)];
  play(R, cs, 30, rand, { resumeAt: [0] });
  R.post("host", GER, { t: "clock", paused: false, speed: 5 }, true);
  play(R, cs, 600, rand, { pauseAt: [200], resumeAt: [240] });
  R.post("host", GER, { t: "clock", paused: true, speed: 5 }, true);
  settle(R, cs);
  const days = cs.map(c => c.ls.today());
  assert.ok(days[0] - start > 40, "played more than 40 days: " + (days[0] - start));
  assert.deepStrictEqual(new Set(days).size, 1, "everyone on the same day");
  const orders = R.log.filter(e => e.t === "order").length;
  assert.ok(orders > 30, "orders given: " + orders);
  assert.ok(cs.every(c => c.ls.applied === orders && c.ls.late === 0), "every order applied on its day by everyone");
  const hs = cs.map(hashOf);
  assert.strictEqual(new Set(hs).size, 1, "identical state: " + hs.join(" "));
  assert.ok(R.hashes.size >= 1, "a month's hashes were sent");
  for (const [day, h] of R.hashes) assert.strictEqual(new Set(Object.values(h)).size, 1, "month hashes agree on day " + day);
  // the orders really ran: France researches what France asked for
  assert.ok(cs[0].game.researchOf(FRA).active().length > 0 || cs[0].game.focusOf(FRA).current, "France's orders took effect");
});

test("a copy that drifts is caught by the month hash and restored from the host's checkpoint", () => {
  const start = LS.dayNo(make({ seed: 11, aiPlayer: true }).clock.now());
  const R = relay(start), rand = dice(9);
  const cs = [client(R, "host", GER, true), client(R, "b", FRA, false)];
  R.post("host", GER, { t: "clock", paused: false, speed: 5 }, true);
  play(R, cs, 60, rand);
  cs[1].game.nations[FRA].politicalPower += 7; // a desync: this copy is no longer the game
  play(R, cs, 600, rand, {});
  const bad = [...R.hashes].find(([, h]) => h.host && h.b && h.host !== h.b);
  assert.ok(bad, "the month hash shows the drift");
  // the relay tells "b" to resync: it loads the host's checkpoint and replays the log since
  const cp = R.checkpoint;
  assert.ok(cp && cp.day >= bad[0], "a checkpoint at or after the bad month");
  const g = load(cp.text);
  const b2 = client(R, "b", FRA, false, g, cp.day);
  cs[1] = b2;
  R.post("host", GER, { t: "clock", paused: true, speed: 5 }, true);
  settle(R, cs);
  assert.strictEqual(cs[0].ls.today(), cs[1].ls.today());
  assert.strictEqual(hashOf(cs[0]), hashOf(cs[1]), "identical again after the resync");
});

test("host away: everyone stands still, and orders given meanwhile apply on that day", () => {
  const start = LS.dayNo(make({ seed: 11, aiPlayer: true }).clock.now());
  const R = relay(start), rand = dice(13);
  const cs = [client(R, "host", GER, true), client(R, "b", FRA, false), client(R, "c", ITA, false)];
  R.post("host", GER, { t: "clock", paused: false, speed: 4 }, true);
  play(R, cs, 120, rand, { orders: false });
  R.post("relay", -1, { t: "away", speed: 4 }, false); // the host's heartbeat stopped: the relay pauses everyone
  settle(R, cs);
  const day = cs[1].ls.today();
  const before = R.log.filter(e => e.t === "order").length;
  // the host is asleep (no steps), the others act
  for (let i = 0; i < 40; i++) for (const c of cs.slice(1)) { c.deliver(2); c.ls.step(0.25); if (i % 8 === 0) { const [p, a] = someOrder(c, rand()); c.order(p, a); } }
  for (const c of cs.slice(1)) { c.deliver(1e9); c.ls.step(0.25); }
  assert.strictEqual(cs[1].ls.today(), day, "no day passes while the host is away");
  const given = R.log.filter(e => e.t === "order").length - before;
  assert.ok(given >= 4 && cs.slice(1).every(c => !c.ls.pending), "orders applied at once during the pause");
  // the host wakes, catches up with the backlog, and unpauses
  settle(R, cs);
  R.post("host", GER, { t: "clock", paused: false, speed: 4 }, true);
  play(R, cs, 100, rand);
  R.post("host", GER, { t: "clock", paused: true, speed: 4 }, true);
  settle(R, cs);
  assert.ok(cs[0].ls.today() > day, "the game went on");
  assert.strictEqual(new Set(cs.map(hashOf)).size, 1, "identical after the host came back");
});

test("a nation handed to the computer and back is a stamped order like any other", () => {
  const start = LS.dayNo(make({ seed: 11, aiPlayer: true }).clock.now());
  const R = relay(start), rand = dice(21);
  const cs = [client(R, "host", GER, true), client(R, "b", FRA, false)];
  R.post("host", GER, { t: "clock", paused: false, speed: 5 }, true);
  play(R, cs, 40, rand);
  R.log.push({ t: "order", seq: 10000, day: R.released, player: "relay", nation: -1, path: "$control", args: [FRA, false] });
  play(R, cs, 200, rand, { orders: false });
  assert.ok(!cs[0].game.isHuman(FRA) && !cs[1].game.isHuman(FRA), "France played by the computer on both");
  R.log.push({ t: "order", seq: 10001, day: R.released, player: "relay", nation: -1, path: "$control", args: [FRA, true] });
  R.post("host", GER, { t: "clock", paused: true, speed: 5 }, true);
  settle(R, cs);
  assert.ok(cs[0].game.isHuman(FRA) && cs[1].game.isHuman(FRA));
  assert.strictEqual(hashOf(cs[0]), hashOf(cs[1]));
});

test("one player: a game with humans [player] saves exactly as before", () => {
  const a = make({ seed: 4, aiPlayer: false, player: GER }), b = make({ seed: 4, aiPlayer: false, player: GER, humans: [GER] });
  for (let d = 0; d < 20; d++) { a.clock.advanceHours(24); b.clock.advanceHours(24); }
  const sa = a.toSave(), sb = b.toSave();
  assert.ok(!("humans" in sa), "no multiplayer fields in a one-player save");
  assert.strictEqual(JSON.stringify(sa), JSON.stringify(sb));
});

test("each copy's screens follow its own player: Statistics rows for every human, Stockpile flows for this copy's", () => {
  const LUX = make({ seed: 7, aiPlayer: true }).nations.findIndex(n => n.tag === "LUX" && n.states.length);
  const small = make({ seed: 7, aiPlayer: false, player: GER, humans: [GER, LUX] });
  small.setFlowNation(LUX);
  for (let d = 0; d < 40; d++) small.clock.advanceHours(24);
  const last = small.stats.samples[small.stats.samples.length - 1];
  assert.ok(last.r[LUX] && last.r[GER], "a small human nation has its Statistics row too");
  // the flows: counted for LUX here; a copy counting for Germany differs only outside the hash
  const other = make({ seed: 7, aiPlayer: false, player: GER, humans: [GER, LUX] });
  for (let d = 0; d < 40; d++) other.clock.advanceHours(24);
  assert.strictEqual(LS.stateHash(small), LS.stateHash(other), "whose flows are counted is not part of the shared state");
  assert.notDeepStrictEqual(small.toSave().stockLog.weeks.at(-1), other.toSave().stockLog.weeks.at(-1), "the flows are LUX's, not Germany's");
  assert.strictEqual(small.toSave().stockLog.who, LUX);
});

test("a forged order for another nation's division, state, focus or diplomacy is ignored identically on every copy", () => {
  const opts = { seed: 9, aiPlayer: false, player: GER, humans: [GER, FRA] };
  const a = make(opts), b = make(opts), c = make(opts);
  const run = (g, nation, path, args) => LS.execOrder(g, { path, nation, args: Sync.packArgs(args, g) });
  const forged = g => {
    const gerDiv = g.army.divisions.find(d => d.owner === GER), gerState = g.nations[GER].states[0];
    const gerFocus = g.focusOf(GER).available()[0];
    return [
      ["army.order", [gerDiv, g.army.mainOf ? g.army.mainOf(gerState.index) : 1]],
      ["army.disband", [gerDiv]],
      ["army.leaveArmy", [[gerDiv.id]]],
      ["transferStates", [[gerState], FRA]],
      ["startFocus", [gerFocus.id, GER]],      // (the nation parameter is never a player's to give)
      ["build", ["infra", gerState.index, GER]],
      ["setLaw", ["economy", "war_economy", GER]],
      ["diplomacy.declare", [GER, FRA]],
      ["diplomacy.improve", [GER, ITA]],
      ["army.recruit", [GER, "infantry", gerState.index]],
      ["army.designTemplate", [GER, "Forged", [["infantry", 9]]]],
      ["doAction", [{ type: "war", target: FRA, by: GER }, { root: GER }]],
    ];
  };
  const before = LS.stateHash(a);
  for (const g of [a, b]) for (const [path, args] of forged(g)) run(g, FRA, path, args);
  assert.strictEqual(LS.stateHash(a), LS.stateHash(b), "the same on every copy");
  assert.strictEqual(LS.stateHash(a), before, "and nothing changed");
  assert.strictEqual(LS.stateHash(c), before);
  // the nation's own orders still run
  const f = a.focusOf(FRA).available()[0];
  run(a, FRA, "startFocus", [f.id]);
  assert.strictEqual(a.focusOf(FRA).current && a.focusOf(FRA).current.id, f.id);
  const div = a.army.divisions.find(d => d.owner === FRA);
  assert.notStrictEqual(run(a, FRA, "army.disband", [div]), undefined);
});

test("a slow link: the host releases further ahead as the round trip grows, and nobody waits at speed 5", () => {
  const start = LS.dayNo(make({ seed: 11, aiPlayer: true }).clock.now());
  for (const delay of [10, 300]) {
    const R = relay(start);
    let t = 0;
    const g = make({ seed: 11, aiPlayer: false, player: GER, humans: [GER, FRA] });
    const inbox = []; // what the relay sends back reaches the host `delay` ms later
    const c = { read: 0 };
    c.ls = LS.create(g, { host: true, out: m => R.post("host", GER, m, true), now: () => t, budgetMs: 1e9 });
    R.post("host", GER, { t: "clock", paused: false, speed: 5 }, true);
    let stalls = 0;
    for (let k = 0; k < 400; k++) { // 16 ms frames for 6.4 s
      t += 16;
      while (c.read < R.log.length) inbox.push([t + delay, R.log[c.read++]]);
      while (inbox.length && inbox[0][0] <= t) c.ls.receive(inbox.shift()[1]);
      if (k > 100 && c.ls.step(0.016) === 0) stalls++;
    }
    if (delay === 10) assert.ok(c.ls.lead <= 2, "a quick link: the usual two days");
    else { assert.ok(c.ls.lead >= 4, "a slow link releases further ahead: " + c.ls.lead); assert.ok(Math.abs(c.ls.rtt - 300) < 40, "the round trip is measured: " + c.ls.rtt); }
    assert.ok(stalls < 30, "the host's clock hardly waits (" + stalls + " stalled frames of 300, " + delay + " ms)");
  }
});

test("a copy loaded from a multiplayer checkpoint goes on exactly as the copy that never stopped", () => {
  const a = make({ seed: 3, aiPlayer: false, player: GER, humans: [GER, FRA] });
  const ids = a.nations.filter(n => n.states.length).slice(0, 12).map(n => n.id);
  for (const x of ids) for (const y of ids) if (x !== y) a.diplomacy.addOpinion(x, y, ((x * 31 + y * 17) % 400) / 7 - 28, "Test"); // (fractions that fade monthly)
  for (let d = 0; d < 35; d++) a.clock.advanceHours(24);
  const b = load(a.serialize());
  assert.strictEqual(LS.stateHash(a), LS.stateHash(b), "the same just after loading");
  for (let d = 0; d < 240; d++) { a.clock.advanceHours(24); b.clock.advanceHours(24); }
  assert.strictEqual(LS.stateHash(a), LS.stateHash(b), "and eight months later");
});
