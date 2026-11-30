// Run: node tests/alerts.test.js
// HOI4-style alerts (src/alerts.js): each one appears when its thing is idle and goes away when it is put to work.
const assert = require("assert");
const { createGame } = require("../src/game/game.js");
const Alerts = require("../src/alerts.js");
const START = require("../src/game/start1936.js");
const map = {
  nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"]],
  info: [{ tag: "GER", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "POL", stability: 0.5, capital: 3 }],
};
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 30, mil: 8, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Silesia", owner: "GER", manpower: 5e6, civ: 4, mil: 4, infra: 4 },
  { id: 3, name: "Warsaw", owner: "POL", manpower: 3e6, civ: 2, mil: 1, infra: 3, vp: [[2, 20]] },
];
const adj = [[], [2], [1, 3], [2]];
const graph = { adj, sea: [[], [], [], []], coast: [false, false, false, false], centre: [null, [0, 0], [40, 0], [80, 0]],
  dist: (a, b) => Math.max(40, Math.abs(a - b) * 200), size: 3 };
const tree = { GER: [{ id: "f1", name: "First", days: 70, x: 0, y: 0 }, { id: "f2", name: "Second", days: 70, x: 1, y: 0, requires: ["f1"] }] };
const g = createGame({ map, states, start: { ...START, oob: { GER: [["infantry", 2]], POL: [["infantry", 1]] }, history: [], factions: [] }, player: 0, graph, seed: 5,
  focusData: { trees: tree, ai: {}, spirits: {} } });
const ids = () => Alerts.compute(g).map(a => a.id);
const get = id => Alerts.compute(g).find(a => a.id === id);
const me = g.player;

// research: every slot idle at the start, one fewer for each project started
const slots = me.researchSlots;
assert.ok(slots > 0);
assert.strictEqual(get("research").count, slots, "all slots idle");
const t = g.techs.find(x => g.research.canResearch(x.id)); assert.ok(g.startResearch(t.id).ok !== false);
assert.strictEqual((get("research") || { count: 0 }).count, slots - 1, "one slot busy");

// national focus: alert while none is picked, gone once one runs
if (g.focus && g.focus.available().length) {
  assert.ok(ids().includes("focus"), "no focus selected");
  g.startFocus(g.focus.available()[0].id);
  assert.ok(!ids().includes("focus"), "a focus runs");
}

// production: the free arms works, gone when every works has a line
const free = Math.floor(g.freeMil(me.id));
for (const l of g.production.toSave().lines) g.production.remove(l.id);
const all = Math.floor(g.freeMil(me.id));
assert.ok(all > 0); assert.strictEqual(get("mil").count, all, "every arms works idle");
const eq = g.equipment()[0].id;
assert.ok(g.addLine(eq, Math.min(all, 5)).ok);
assert.strictEqual((get("mil") || { count: 0 }).count, all - Math.min(all, 5), "a line takes them");
assert.ok(free >= 0);

// construction: an empty queue leaves every civil works idle; each project takes up to 15
const cf = g.constructionFactories(me.id);
for (const p of g.construction.list().slice()) g.construction.remove(p.id ?? 0);
if (!g.construction.list().length) assert.strictEqual(get("civ").count, cf, "the queue is empty");
g.build("infra", g.states[0].index);
assert.strictEqual((get("civ") || { count: 0 }).count, Math.max(0, cf - Alerts.PER_PROJECT * g.construction.list().length), "one project");

// political power at the ceiling
me.politicalPower = 50; assert.ok(!ids().includes("pp"));
me.politicalPower = 999; assert.ok(ids().includes("pp"), "political power is full");

// events: one waiting is an alert
g.doAction({ type: "faction_invite", target: "GER" }, { root: 1 });
if (g.pendingEvents.length) assert.strictEqual(get("event").count, g.pendingEvents.length);

// training: a recruit with no equipment waits
for (const k of Object.keys(me.stockpile)) me.stockpile[k] = 0;
const r = g.army.recruit(me.id, "infantry", 1); assert.ok(r.ok);
for (let i = 0; i < 20; i++) { for (const k of Object.keys(me.stockpile)) me.stockpile[k] = 0; g.clock.advanceHours(24); }
assert.ok(ids().includes("train"), "a division in training waits for equipment");

// every alert has a count, an icon, a tip and a screen to open
for (const a of Alerts.compute(g)) assert.ok(a.count > 0 && a.icon && a.tip && a.open, JSON.stringify(a));
// a nation that is gone has no alerts
assert.deepStrictEqual(Alerts.compute(g, 99), []);
console.log("all tests passed (alerts)");
