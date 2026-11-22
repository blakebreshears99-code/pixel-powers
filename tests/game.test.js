// Campaign state checks for src/game/game.js. Run: node tests/game.test.js
const assert = require("assert");
const { createGame, SPEEDS } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

const map = {
  nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"]],
  info: [{ tag: "GER", fullName: "German Reich", ideology: "fascist", stability: 0.7 }, { tag: "POL", ideology: "nonaligned" }],
};
const states = [
  { id: 64, name: "Brandenburg", owner: "GER", manpower: 7000000, civ: 4, mil: 5 },
  { id: 59, name: "Silesia", owner: "GER", manpower: 4000000, civ: 3, mil: 2 },
  { id: 10, name: "Warszawa", owner: "POL", manpower: 3000000, civ: 2, mil: 1 },
];
const g = createGame({ map, states, start: START, player: 0 });

// nations and their 1936 data: import info, then start-file overrides
assert.strictEqual(g.player.fullName, "German Reich");
assert.strictEqual(g.player.ideology, "fascist");
assert.strictEqual(g.player.stability, 0.7);
assert.strictEqual(g.player.laws.conscription, "limited", "start file sets German conscription");
assert.strictEqual(g.nations[1].laws.conscription, "volunteer", "default law for nations not in the start file");

// states attach to their owners; resources add up
assert.deepStrictEqual(g.player.states.map(s => s.name), ["Brandenburg", "Silesia"]);
const r = g.resources(0);
assert.strictEqual(r.civ, 7); assert.strictEqual(r.mil, 7);
assert.strictEqual(r.manpower, Math.round(11000000 * 0.025));

// time: paused does nothing; speed 1 = SPEEDS[1] game hours per real second; a day adds political power
assert.strictEqual(g.step(1), 0);
g.setPaused(false);
assert.strictEqual(g.step(1 / 4), Math.floor(SPEEDS[1] / 4));
const pp0 = g.player.politicalPower;
g.clock.advanceHours(24);
assert.strictEqual(g.player.politicalPower, pp0 + 2);
// long frames are capped so a background tab never skips weeks
g.setSpeed(3);
assert.ok(g.step(10) <= SPEEDS[3] * 0.25);

// maps without industry data fall back to an estimate
const g2 = createGame({ map, states: states.map(s => ({ ...s, civ: 0, mil: 0 })), start: START, player: 1,
  estimate: id => ({ civ: 9, mil: 4, population: 1e6 }) });
assert.strictEqual(g2.hasIndustry, false);
assert.strictEqual(g2.resources(1).civ, 9);

console.log("all tests passed");
