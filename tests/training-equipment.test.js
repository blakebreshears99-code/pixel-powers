// Training waits for equipment (HOI4): a division trains only as far as it is equipped and deploys only full.
// Run: node tests/training-equipment.test.js
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

const map = {
  nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"]],
  info: [{ tag: "GER", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "POL", stability: 0.5, capital: 3 }],
};
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 6, mil: 8, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Silesia", owner: "GER", manpower: 5e6, civ: 4, mil: 4, infra: 4 },
  { id: 3, name: "Warsaw", owner: "POL", manpower: 3e6, civ: 2, mil: 1, infra: 3, vp: [[2, 20]] },
];
const adj = [[], [2], [1, 3], [2]];
const graph = { adj, sea: [[], [], [], []], coast: [false, false, false, false], centre: [null, [0, 0], [40, 0], [80, 0]],
  dist: (a, b) => Math.max(40, Math.abs(a - b) * 200), size: 3 };
const oob = { GER: [["infantry", 1]], POL: [["infantry", 1]] };
const g = createGame({ map, states, start: { ...START, oob }, player: 0, graph, seed: 5 }), A = g.army, st = g.player.stockpile;
for (const l of g.production.toSave().lines) g.production.remove(l.id); // the works idle: nothing arrives unless the test hands it over
const empty = () => { for (const k of Object.keys(st)) st[k] = 0; };
const day = () => g.clock.advanceHours(24);

// an empty stockpile: the recruit stays in the depots, its training stopped where its equipment stops
empty();
const r = A.recruit(0, "infantry", 1); assert.ok(r.ok);
const d = r.division, total = d.train;
for (let i = 0; i < 90; i++) { empty(); day(); }
let t = A.trainingOf(d);
assert.ok(d.train > 0, "never deploys without its equipment");
assert.ok(t.waiting, "waiting for equipment");
assert.ok(t.done <= t.cap + 1 / total + 1e-9, "trained no further than equipped (" + t.done + " vs " + t.cap + ")");
assert.ok(Object.keys(t.short).length > 0, "says what it is short of");

// 60% of its rifles: trains to 60% and waits there
const need = A.TEMPLATES.infantry.need;
for (const [f, n] of Object.entries(need)) d.eq[f] = { [f === "infantry_equipment" ? "infantry_equipment_0" : f + "_0"]: n * 0.6 };
d._ver++;
for (let i = 0; i < 90; i++) { empty(); day(); }
t = A.trainingOf(d);
assert.ok(d.train > 0 && t.waiting, "still in training at 60% equipped");
assert.ok(Math.abs(t.done - 0.6) <= 1 / total + 0.02, "trained to about 60% (" + t.done.toFixed(3) + ")");
assert.ok(t.short.infantry_equipment >= need.infantry_equipment * 0.4 - 1, "about 40% of the rifles short");
const left = d.train;
for (let i = 0; i < 5; i++) { empty(); day(); }
assert.strictEqual(d.train, left, "no progress while it waits");

// a save keeps the waiting division as it is
const back = loadGame(g.serialize(), { map, states, graph, starts: { "1936": { ...START, oob } } }).game;
const d2 = back.army.byId(d.id);
assert.strictEqual(d2.train, d.train); assert.strictEqual(back.army.trainingOf(d2).total, total);

// the works deliver: it fills up, finishes training and deploys
for (let i = 0; i < 120 && d.train; i++) {
  for (const [f, n] of Object.entries(need)) for (const e of g.equipList || []) if (e.id.startsWith(f + "_")) st[e.id] = 0;
  for (const f of Object.keys(need)) st[f + "_0"] = 5000;
  day();
}
assert.strictEqual(d.train, 0, "trained");
assert.ok(A.fillOf(d) >= 0.999, "deployed fully equipped");
assert.ok(A.divisions.includes(d) && d.prov === A.mainOf(1), "deployed where it was raised");

console.log("training-equipment: ok");
