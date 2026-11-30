// Run: node tests/mp-peace.test.js
// Multiplayer peace conferences: every human victor sits at the table (each on their own copy, their choices sent as
// stamped orders); a turn is settled once every human victor is ready; the computer asks for a victor handed to it;
// the same orders give the same peace on every copy.
'use strict';
const assert = require('node:assert');
const test = require('node:test');
const { createGame } = require('../src/game/game.js');
const START = require('../src/game/start1936.js');
const LS = require('../src/game/lockstep.js');

const map = {
  nations: [["Germany", "#555", "GER"], ["Italy", "#5a5", "ITA"], ["Czechoslovakia", "#57a", "CZE"]],
  info: [{ tag: "GER", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "ITA", ideology: "fascist", stability: 0.7, capital: 2 },
    { tag: "CZE", ideology: "democratic", capital: 3 }],
};
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 9, mil: 9, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Lazio", owner: "ITA", manpower: 5e6, civ: 6, mil: 5, infra: 4, vp: [[2, 20]] },
  { id: 3, name: "Bohemia", owner: "CZE", manpower: 4e6, civ: 4, mil: 3, infra: 3, vp: [[3, 20]] },
  { id: 4, name: "Moravia", owner: "CZE", manpower: 2e6, civ: 2, mil: 2, infra: 3 },
  { id: 5, name: "Slovakia", owner: "CZE", manpower: 2e6, civ: 1, mil: 1, infra: 2 },
];
const links = [[1, 3], [2, 4], [3, 4], [4, 5], [2, 5]];
const adj = Array.from({ length: 6 }, () => []);
for (const [a, b] of links) { adj[a].push(b); adj[b].push(a); }
const graph = { adj, sea: adj.map(() => []), coast: adj.map(() => false), centre: adj.map((_, i) => [i * 40, 0]), dist: () => 200, size: 5 };
const oob = { GER: [["infantry_art", 8]], ITA: [["infantry", 6]], CZE: [["infantry", 2]] };
const start = { ...START, oob, history: [] };
const GER = 0, ITA = 1, CZE = 2;
function make(humans = [GER, ITA]) {
  const g = createGame({ map, states: states.map(s => ({ ...s })), start, player: GER, humans, graph, seed: 5 });
  g.diplomacy.declare(GER, CZE);
  g.diplomacy.declare(ITA, CZE);
  g.army.capitulate(CZE, g.wars[0]);
  return g;
}
const order = (g, nation, path, ...args) => LS.execOrder(g, { path, nation, args });
// a victor's turn: the first open state it can afford
function ask(g, nation) {
  const P = g.conference.peace, v = P.victor(nation);
  const open = g.conference.states.filter(i => g.states[i - 1].owner === CZE && !P.holders.get(i)).sort((a, b) => nation === GER ? a - b : b - a); // (Germany from the north, Italy from the south)
  const i = open.find(i => (P.priceFor(nation, i, "take") ?? Infinity) <= v.wallet);
  return i ? [{ state: i, type: "take" }] : [];
}

test("both human victors are at the table; a turn waits for both", () => {
  const g = make();
  const c = g.conference;
  assert.ok(c, "a conference for Czechoslovakia");
  assert.deepStrictEqual([...c.victors].sort(), [GER, ITA], "both humans are victors");
  assert.strictEqual(c.peace.turn, 1);
  assert.ok(order(g, GER, "peaceSubmit", ask(g, GER)).ok);
  const r = order(g, GER, "peaceTurn");
  assert.deepStrictEqual(r.waiting, [ITA], "Germany waits for Italy");
  assert.strictEqual(c.peace.turn, 1, "not settled yet");
  assert.ok(order(g, ITA, "peaceSubmit", ask(g, ITA)).ok);
  const r2 = order(g, ITA, "peaceTurn");
  assert.ok(!r2.waiting && r2.ok, "Italy was the last: the turn is settled");
  assert.strictEqual(g.conference.peace.turn, 2);
  assert.ok(!g.conference.ready, "nobody is ready in the new turn");
  // a few turns together, until Germany holds a demand
  const holds = n => [...g.conference.peace.holders.values()].some(h => h.victor === n);
  for (let k = 0; k < 6 && !holds(GER); k++) for (const n of [ITA, GER]) { order(g, n, "peaceSubmit", ask(g, n)); order(g, n, "peaceTurn"); }
  assert.ok(holds(GER));
  // Germany signs and leaves; Italy plays on alone, then leaves too: the peace is signed
  order(g, GER, "peaceLeave");
  assert.ok(g.conference, "Italy is still at the table");
  for (let k = 0; k < 12 && g.conference; k++) { order(g, ITA, "peaceSubmit", ask(g, ITA)); order(g, ITA, "peaceTurn"); }
  if (g.conference) order(g, ITA, "peaceLeave");
  assert.ok(!g.conference, "the peace is signed");
  assert.ok(g.states.slice(2).every(s => s.owner === GER || s.owner === ITA || s.owner === CZE));
  assert.ok(g.states.slice(2).some(s => s.owner === ITA), "Italy got land");
  assert.ok(g.states.slice(2).some(s => s.owner === GER), "Germany got land");
});

test("the same orders give the same peace on every copy", () => {
  const a = make(), b = make();
  const script = [[GER, "peaceSubmit"], [ITA, "peaceSubmit"], [ITA, "peaceTurn"], [GER, "peaceTurn"], [GER, "peaceSubmit"], [GER, "peaceTurn"],
    [ITA, "peaceLeave"], [GER, "peaceSubmit"], [GER, "peaceTurn"], [GER, "peaceTurn"], [GER, "peaceLeave"]];
  for (const g of [a, b]) for (const [n, p] of script) if (g.conference) order(g, n, p, ...(p === "peaceSubmit" ? [ask(g, n)] : []));
  assert.ok(!a.conference && !b.conference);
  assert.strictEqual(LS.stateHash(a), LS.stateHash(b));
});

test("a victor handed to the computer: the turn goes on without them", () => {
  const g = make();
  order(g, GER, "peaceSubmit", ask(g, GER)); order(g, GER, "peaceTurn");
  assert.strictEqual(g.conference.peace.turn, 1);
  g.setHuman(ITA, false); // Italy's player away
  assert.strictEqual(g.conference.peace.turn, 2, "the computer asked for Italy, the turn is settled");
  order(g, GER, "peaceLeave");
  assert.ok(!g.conference, "no human left at the table: the computer finished the conference");
});

test("one player: a turn is settled at once (unchanged)", () => {
  const g = make([GER]);
  assert.deepStrictEqual(g.conference.victors.slice().sort(), [GER, ITA]);
  order(g, GER, "peaceSubmit", ask(g, GER));
  const r = order(g, GER, "peaceTurn");
  assert.ok(!r.waiting);
  assert.strictEqual(g.conference.peace.turn, 2);
});
