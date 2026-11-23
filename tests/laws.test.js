// Laws: cost political power, change recruitment / consumer goods / modifiers, saved, AI changes them. Run: node tests/laws.test.js
const assert = require("assert");
const { createGame, loadGame, LAWS } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");
const map = { nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"]], info: [{ tag: "GER", ideology: "fascist" }, { tag: "POL", ideology: "nonaligned" }] };
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 10e6, civ: 20, mil: 5, infra: 3, category: "city" },
  { id: 2, name: "Warszawa", owner: "POL", manpower: 5e6, civ: 10, mil: 2, infra: 2, category: "city" },
];
assert.deepStrictEqual(Object.keys(LAWS), ["conscription", "economy", "trade", "research"], "four law categories");
for (const g of Object.values(LAWS)) assert.ok(g.laws.some(l => l.cost === 0), g.name + " has a free default");
const fresh = () => createGame({ map, states: states.map(s => ({ ...s })), start: START, player: 0, focusData: { trees: {}, ai: {}, spirits: {} } });
const g = fresh();
assert.strictEqual(g.player.laws.research, "academic", "every nation starts with academic freedom");
g.player.politicalPower = 120;
assert.strictEqual(g.setLaw("conscription", "service").ok, false, "too expensive");
assert.match(g.canSetLaw("conscription", "service"), /political power/);
assert.strictEqual(g.setLaw("conscription", "limited").ok, false, "already in force (start file)");
const man0 = g.resources(0).manpower, cf0 = g.constructionFactories(0);
g.player.politicalPower = 400;
assert.ok(g.setLaw("conscription", "extensive").ok);
assert.strictEqual(g.player.politicalPower, 250);
assert.ok(g.resources(0).manpower > man0 * 1.9, "more people can serve");
assert.ok(g.setLaw("economy", "total").ok);
assert.ok(g.constructionFactories(0) > cf0, "fewer consumer goods = more factories for construction");
assert.ok(g.effects.totals.milBuild > 0 && g.buildSpeed(0).mil > g.buildSpeed(0).civ, "total mobilisation builds arms plants faster than civil works");
const civ = fresh(); civ.player.politicalPower = 999; civ.setLaw("economy", "civilian");
assert.ok(Math.abs(civ.buildSpeed(0).civ - 1.15) < 1e-9 && Math.abs(civ.buildSpeed(0).mil - 0.5) < 1e-9, "civilian economy: +15% civil, -50% military construction");
const back = loadGame(g.serialize(), { map, states: states.map(s => ({ ...s })), starts: { 1936: START }, focusData: { trees: {}, ai: {}, spirits: {} } }).game;
assert.strictEqual(back.player.laws.economy, "total");
assert.strictEqual(back.effects.totals.milOutput, g.effects.totals.milOutput, "law effects restored with the save");
// computer nations mobilise over time (Poland, non-aligned: rearms 1939)
const ai = fresh();
for (let d = 0; d < 365 * 4; d++) ai.clock.advanceHours(24);
assert.notStrictEqual(ai.nations[1].laws.economy, "civilian", "the AI mobilises its economy by 1940");
assert.strictEqual(ai.player.laws.economy, "partial", "the player's laws are never touched");
console.log("all tests passed (laws)");
