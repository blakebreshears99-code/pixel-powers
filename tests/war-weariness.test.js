// War weariness (start data "exhaustion", src/game/army.js): a nation fighting enemies with far more arms works loses
// the will to go on, its surrender limit falling day by day until it gives up even unconquered (Japan, 1945).
// Run: node tests/war-weariness.test.js
const assert = require("assert");
const { createGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

const map = {
  nations: [["Japan", "#c33", "JAP"], ["United States", "#36c", "USA"]],
  info: [{ tag: "JAP", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "USA", ideology: "democratic", capital: 2 }],
};
const states = [
  { id: 1, name: "Kanto", owner: "JAP", manpower: 9e6, civ: 6, mil: 4, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "New York", owner: "USA", manpower: 9e6, civ: 20, mil: 20, infra: 5, vp: [[2, 30]] },
];
const graph = { adj: [[], [], []], sea: [[], [2], [1]], coast: [], centre: [[0, 0], [0, 0], [400, 0]], dist: () => 5000, size: 2 };
const oob = { JAP: [["infantry", 4]], USA: [["infantry", 4]] };
const nations = { ...START.nations, JAP: { name: "Japan", surrender: 0.5, exhaustion: { ratio: 3, rate: 1, cap: 0.5 } } };
const g = createGame({ map, states, start: { ...START, history: [], oob, nations }, player: 1, aiPlayer: true, graph, seed: 3 });
const [JAP, USA] = [0, 1];
assert.strictEqual(g.army.exhaustionOf(JAP), 0, "no weariness in peace");
g.doAction({ type: "war", target: "FROM", separate: true }, { root: USA, from: JAP });
for (let d = 0; d < 60; d++) g.clock.advanceHours(24);
const e = g.army.exhaustionOf(JAP);
assert.ok(e > 0.1 && e <= 0.5, "two months against five times its industry wear Japan down (" + e.toFixed(3) + ")");
for (let d = 0; d < 200 && g.nations[JAP].states.length && g.wars.length; d++) g.clock.advanceHours(24);
assert.ok(!g.wars.length, "fully worn down, Japan gives up with its land unconquered");
console.log("war-weariness: all checks passed");
