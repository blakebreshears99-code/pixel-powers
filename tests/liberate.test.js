// Liberating a people at the peace conference: a state of the beaten nation's own land where another people lives
// (a releasable nation, HOI4's) can be handed to them; the freed nation enters the game with that land.
// Run: node tests/liberate.test.js
const assert = require("assert");
const { createGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

const map = {
  nations: [["Germany", "#555", "GER"], ["Czechoslovakia", "#57a", "CZE"]],
  info: [{ tag: "GER", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "CZE", ideology: "democratic", capital: 2 }],
};
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 9, mil: 9, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Bohemia", owner: "CZE", manpower: 4e6, civ: 4, mil: 3, infra: 3, vp: [[2, 20]] },
  { id: 3, name: "Slovakia", owner: "CZE", manpower: 2e6, civ: 1, mil: 1, infra: 2 },
];
const links = [[1, 2], [2, 3]];
const adj = Array.from({ length: 4 }, () => []);
for (const [a, b] of links) { adj[a].push(b); adj[b].push(a); }
const graph = { adj, sea: adj.map(() => []), coast: adj.map(() => false), centre: adj.map((_, i) => [i * 40, 0]), dist: () => 200, size: 3 };
const oob = { GER: [["infantry_art", 8]], CZE: [["infantry", 2]] };
const start = { ...START, oob, history: [], releasables: [["Slovakia", "#36a79c", "SLO", ["CZE"], ["Slovakia"]]] };
const g = createGame({ map, states: states.map(s => ({ ...s })), start, player: 0, graph, seed: 5 });
const [GER, CZE] = [0, 1], SLO = g.nations.findIndex(n => n.tag === "SLO");
assert.ok(SLO >= 0 && g.nations[SLO].states.length === 0, "Slovakia waits in the wings, with no land");

g.diplomacy.declare(GER, CZE);
g.army.capitulate(CZE, g.wars[0]);
const c = g.conference, P = c.peace;
assert.ok(P.priceFor(GER, 3, "liberate") > 0, "Slovakia can be set free");
assert.strictEqual(P.priceFor(GER, 2, "liberate"), null, "Bohemia has no other people to free");
// set Slovakia free, take Bohemia
for (let k = 0; k < 12 && g.conference; k++) {
  const ask = [];
  if (!P.holders.get(3)) ask.push({ state: 3, type: "liberate" });
  if (!P.holders.get(2)) ask.push({ state: 2, type: "take" });
  g.peaceSubmit(ask.filter(d => (P.priceFor(GER, d.state, d.type) ?? Infinity) <= P.victor(GER).wallet));
  g.peaceTurn();
}
if (g.conference) g.peaceLeave();
assert.strictEqual(g.states[2].owner, SLO, "Slovakia is free");
assert.strictEqual(g.states[1].owner, GER, "Bohemia went to Germany");
assert.strictEqual(g.nations[SLO].ideology, "fascist", "and takes its liberator's kind of government (HOI4)");
console.log("liberate tests passed");
