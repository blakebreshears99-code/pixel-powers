// Doctrines do what their tech card says (techs.js "combat" lines): the same division, with and without the doctrine.
// Run: node tests/doctrine.test.js
const assert = require("assert");
const { createGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

const map = { nations: [["Germany", "#555", "GER"], ["Poland", "#a55", "POL"]], info: [{ tag: "GER", capital: 1 }, { tag: "POL", capital: 2 }] };
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 9, mil: 9, infra: 4 },
  { id: 2, name: "Warsaw", owner: "POL", manpower: 4e6, civ: 2, mil: 1, infra: 3 },
];
const adj = [[], [2], [1]];
const graph = { adj, sea: [[], [], []], coast: [false, false, false], centre: [null, [0, 0], [40, 0]], dist: () => 200, size: 2 };
const oob = { GER: [["infantry_art", 1], ["light_armor", 1]], POL: [["infantry_art", 8]] };
// a German army with the given techs researched (on top of what everyone has before 1936)
const army = researched => createGame({ map, states, start: { ...START, oob, nations: { GER: { researched } } }, player: 1, graph, seed: 3 }).army;
const ger = (a, tpl) => a.divisions.find(d => d.owner === 0 && d.tpl === tpl);
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), msg + ": " + a + " vs " + b);

const base = army([]);
const inf0 = base.stats(ger(base, "infantry_art")), tank0 = base.stats(ger(base, "light_armor"));

// Fortified Front: +15% defence
const fort = army(["doc_plan", "doc_plan_2"]);
near(fort.stats(ger(fort, "infantry_art")).defense, inf0.defense * 1.15, "Fortified Front adds 15% defence");

// Armoured Spearhead: tanks hit 10% harder and the division moves 10% faster
const arm = army(["doc_armour"]);
const tank1 = arm.stats(ger(arm, "light_armor"));
assert.ok(tank1.soft > tank0.soft && tank1.hard > tank0.hard, "Armoured Spearhead: tank attack is up");
near(tank1.speed, tank0.speed * 1.1, "Armoured Spearhead: +10% speed");
const deep = army(["doc_armour", "doc_armour_2"]);
assert.ok(deep.stats(ger(deep, "light_armor")).breakthrough > tank1.breakthrough, "Deep Thrust: armour breakthrough is up");

// Firepower: artillery hits harder
const fire = army(["doc_fire"]);
assert.ok(fire.stats(ger(fire, "infantry_art")).soft > inf0.soft, "Firepower: artillery attack is up");

// Support weapons: infantry soft attack
const sw = army(["support_wpn_1"]);
assert.ok(sw.stats(ger(sw, "infantry_art")).soft > inf0.soft, "Support Weapons I: infantry soft attack is up");

// Deep Planning: a dug-in defender is worth +30% defence instead of +10%, so an attack on it looks worse
// (defence only soaks up hits up to the attack, so the attack has to outweigh it: eight divisions on one)
const attackOn = a => { const d = ger(a, "infantry_art"); d.dug = 1; return a.estimate(a.divisions.filter(x => x.owner === 1), [d], d.prov); };
const plain = attackOn(army([])), planned = attackOn(army(["doc_plan"]));
assert.ok(planned < plain, "Deep Planning: entrenched defenders are harder to attack (" + planned + " vs " + plain + ")");
console.log("doctrine: all checks passed");
