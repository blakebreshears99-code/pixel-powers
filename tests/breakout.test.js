// Pockets: a division cut off from supply for days, with no orders, heads for supplied ground (through the enemy if
// it must); a spearhead on land just taken next to its own lines is not a pocket.
// Run: node tests/breakout.test.js
const assert = require("assert");
const { createGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

// a line of five states, one province each: Germany 1-2, Poland 3-4, and a German exclave at 5 behind the Poles
const map = { nations: [["Germany", "#555", "GER"], ["Poland", "#a55", "POL"]], info: [{ tag: "GER", capital: 1 }, { tag: "POL", capital: 3 }] };
const st = (id, owner) => ({ id, name: "S" + id, owner, manpower: 1e6, civ: 1, mil: 1, infra: 3 });
const states = [st(1, "GER"), st(2, "GER"), st(3, "POL"), st(4, "POL"), st(5, "GER")];
const adj = [[], [2], [1, 3], [2, 4], [3, 5], [4]];
const graph = { adj, sea: adj.map(() => []), coast: adj.map(() => false), centre: adj.map((_, i) => i ? [i * 40, 0] : null), dist: (a, b) => Math.abs(a - b) * 40, size: 5 };
const oob = { GER: [["infantry_art", 2]], POL: [["infantry_art", 1]] };
const game = () => createGame({ map, states, start: { ...START, oob, nations: {} }, player: 1, graph, seed: 3 });

{
  const g = game(), A = g.army;
  const [d, spare] = A.divisions.filter(x => x.owner === 0);
  A.place(d, 5); A.place(spare, 1);
  g.diplomacy.declare(0, 1);
  assert.ok(A.cutOff(d), "the exclave is cut off at war");
  d.cut = 5; d.path = [];
  A.aiWar(0);
  assert.ok(d.path.length && d.path.at(-1) <= 2, "the pocket heads home: " + d.path);
}
{
  // land just taken next to our own lines: supplied through them, even before the supply map is redrawn
  const g = game(), A = g.army;
  const [d] = A.divisions.filter(x => x.owner === 0);
  g.diplomacy.declare(0, 1);
  A.place(d, 2); A.cutOff(d); // the supply map is drawn now
  A.occupyProv(3, 0);
  A.place(d, 3);
  assert.ok(!A.cutOff(d), "a spearhead one province past its supplied ground is not a pocket");
}
console.log("breakout: all checks passed");
