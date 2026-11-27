// Occupied land: the computer garrisons a rear state whose people are rising, from its spare divisions.
// Run: node tests/garrison.test.js
const assert = require("assert");
const { createGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

// a line of seven states, one province each: Germany 1-2, Poland 3-7; Germany has taken 3-5
const map = { nations: [["Germany", "#555", "GER"], ["Poland", "#a55", "POL"]], info: [{ tag: "GER", capital: 1 }, { tag: "POL", capital: 7 }] };
const st = (id, owner) => ({ id, name: "S" + id, owner, manpower: 1e6, civ: 1, mil: 1, infra: 3 });
const states = [1, 2, 3, 4, 5, 6, 7].map(i => st(i, i <= 2 ? "GER" : "POL"));
const adj = [[], [2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6]];
const graph = { adj, sea: adj.map(() => []), coast: adj.map(() => false), centre: adj.map((_, i) => i ? [i * 40, 0] : null), dist: (a, b) => Math.abs(a - b) * 40, size: 7 };
const oob = { GER: [["infantry_art", 10]], POL: [["infantry_art", 2]] };
const game = () => createGame({ map, states, start: { ...START, oob, nations: {} }, player: 1, graph, seed: 3 });

const inState3 = d => (d.path.at(-1) ?? d.prov) === 3;
for (const [resistance, expect] of [[60, true], [10, false]]) {
  const g = game(), A = g.army;
  g.diplomacy.declare(0, 1);
  for (const p of [3, 4, 5]) A.occupyProv(p, 0);
  for (const d of A.divisions.filter(x => x.owner === 0)) A.place(d, 2);
  g.occupation.resistance.set(3, resistance);
  A.aiWar(0);
  assert.equal(A.divisions.some(d => d.owner === 0 && inState3(d)), expect, "resistance " + resistance + ": garrisoned " + expect);
}
console.log("garrison: all checks passed");
