// Provinces: armies fight over provinces, states belong to whoever holds most of theirs, saves keep the layout.
// A tiny map where province numbers and state numbers differ (the kind of mix-up that once flipped whole states).
// Run: node tests/provinces.test.js
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

const map = {
  nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"]],
  info: [{ tag: "GER", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "POL", stability: 0.5, capital: 2 }],
};
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 6, mil: 8, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Poznan", owner: "POL", manpower: 2e6, civ: 1, mil: 0, infra: 3, vp: [[2, 10]] },
];
// the state graph (diplomacy) and the province graph (armies): provinces 1-2 are Brandenburg, 3-4-5 Poznan, in a line
const graph = { adj: [[], [2], [1]], sea: [[], [], []], coast: [false, false, false], centre: [null, [0, 0], [100, 0]], dist: () => 200, size: 2 };
const line = [[1, 2], [2, 3], [3, 4], [4, 5]];
const adj = Array.from({ length: 6 }, () => []);
for (const [a, b] of line) { adj[a].push(b); adj[b].push(a); }
const pgraph = {
  adj, sea: adj.map(() => []), coast: adj.map(() => false), centre: adj.map((_, i) => [i * 30, 0]), dist: () => 40, size: 5, provinces: true,
  state: [0, 1, 1, 2, 2, 2], provsOf: [[], [1, 2], [3, 4, 5]], main: [0, 1, 5], terrain: ["", "plains", "plains", "plains", "plains", "plains"], vp: [0, 30, 0, 0, 0, 10],
};
const oob = { GER: [["infantry_art", 6]], POL: [["infantry", 1]] };
const make = () => createGame({ map, states, start: { ...START, oob }, player: 0, graph, pgraph, seed: 4 });
const [GER, POL] = [0, 1];
const day = g => g.clock.advanceHours(24);

const g = make(), A = g.army;
assert.strictEqual(A.provinces, 5);
assert.ok(A.divisions.filter(d => d.owner === GER).every(d => d.prov <= 2), "German divisions stand in Brandenburg's provinces");
assert.strictEqual(A.ctrlOf(2), POL); assert.strictEqual(A.provCtrl(3), POL);

const fortGame = createGame({ map, states, start: { ...START, oob,
  fortifications: { GER: { fort: { Brandenburg: 5 } } }, fortFrontiers: { GER: ["POL"] },
}, player: 0, graph, pgraph });
assert.strictEqual(fortGame.fortLevel("fort", 1), 0, "the interior of a fortified state is unfortified");
assert.strictEqual(fortGame.fortLevel("fort", 2), 5, "the border province gets the historical fort");
assert.ok(fortGame.build("fort", 2).ok);
assert.strictEqual(fortGame.queued(fortGame.states[0], "fort", 2), 1);
assert.strictEqual(fortGame.queued(fortGame.states[0], "fort", 1), 0);
assert.strictEqual(fortGame.construction.list()[0].stateId, 1);
assert.strictEqual(fortGame.construction.list()[0].province, 2);

// a Polish division holds province 3 (state 2); the Germans attack it and win
const pol = A.divisions.find(d => d.owner === POL);
A.place(pol, 3);
for (const d of A.divisions.filter(x => x.owner === GER)) A.place(d, 2);
const ger = A.divisions.filter(d => d.owner === GER);
g.diplomacy.declare(GER, POL);
for (const d of ger) A.order(d, 3);
for (let i = 0; i < 40 && A.provCtrl(3) !== GER; i++) day(g);
assert.strictEqual(A.provCtrl(3), GER, "the contested province is taken");
assert.strictEqual(A.provCtrl(4), POL, "only that province: its neighbours in the same state stay Polish");
assert.strictEqual(A.provCtrl(5), POL);
assert.strictEqual(A.provCtrl(1), GER, "and nothing else flips (province 3 is not state 3, nor 1 or 2)");
assert.strictEqual(A.ctrlOf(2), POL, "Poznan is still Poland's: it holds 2 of its 3 provinces");

// take a second province: now Germany holds most of Poznan
for (const d of ger.filter(d => A.byId(d.id))) A.order(d, 4);
for (let i = 0; i < 40 && A.provCtrl(4) !== GER; i++) day(g);
assert.strictEqual(A.provCtrl(4), GER);
assert.strictEqual(A.ctrlOf(2), GER, "two of three provinces: the state is Germany's to run");

// ---- saves keep provinces; a save from another province map is refused, not scrambled ----
const text = g.serialize();
const back = loadGame(text, { map, states, graph, pgraph, starts: { 1936: { ...START, oob } } }).game;
assert.strictEqual(back.army.provCtrl(4), GER); assert.strictEqual(back.army.provCtrl(5), POL);
assert.ok(back.army.divisions.every(d => d.prov >= 1 && d.prov <= 5));
const other = { ...pgraph, size: 6, adj: [...adj, []], state: [...pgraph.state, 2], provsOf: [[], [1, 2], [3, 4, 5, 6]], centre: [...pgraph.centre, [180, 0]], terrain: [...pgraph.terrain, "plains"], vp: [...pgraph.vp, 0], sea: [...pgraph.sea, []], coast: [...pgraph.coast, false] };
assert.throws(() => loadGame(text, { map, states, graph, pgraph: other, starts: { 1936: { ...START, oob } } }), /different map/);
console.log("province tests passed");
