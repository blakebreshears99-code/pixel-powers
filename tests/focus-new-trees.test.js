// New focus trees (focusData.altOnly): a person's nation always uses its own tree; the computer uses it only in
// Alternate history and keeps the generic tree in Historical. Run: node tests/focus-new-trees.test.js
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");
const DATA = require("../src/game/focusData.js");
const Sync = require("../src/game/sync.js");

const map = { nations: [["Germany", "#555", "GER"], ["Iceland", "#38a", "ICE"]], info: [{ tag: "GER" }, { tag: "ICE" }] };
const states = () => [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 5e6, civ: 2, mil: 2, infra: 3, category: "town" },
  { id: 2, name: "Iceland", owner: "ICE", manpower: 1e5, civ: 1, mil: 0, infra: 2, category: "rural" },
];
const data = {
  trees: {
    ICE: [{ id: "ice_a", name: "Cod", days: 1, x: 0, y: 0, branch: "economy", reward: { civ: 1 } }, { id: "ice_b", name: "Wool", days: 1, x: 0, y: 1, branch: "economy", requires: ["ice_a"] }],
    GENERIC: [{ id: "gen_a", name: "Generic", days: 1, x: 0, y: 0, branch: "industry", reward: { infra: 1 } }, { id: "gen_b", name: "Generic 2", days: 1, x: 0, y: 1, branch: "industry" }],
  },
  altOnly: ["ICE"],
};
const make = extra => createGame({ map, states: states(), start: START, focusData: data, seed: 5, ...extra });
const load = text => loadGame(text, { map, states: states(), starts: { 1936: START }, focusData: data }).game;
const tree = (g, id) => g.focusOf(id).focuses[0].id.split("_")[0];
const GER = 0, ICE = 1;

// Historical: the person playing Iceland gets its tree; the computer's Iceland stays generic
assert.strictEqual(tree(make({ player: ICE }), ICE), "ice");
assert.strictEqual(tree(make({ player: GER }), ICE), "gen");
assert.strictEqual(tree(make({ player: GER, aiPlayer: true }), ICE), "gen", "watching the computer play");
assert.strictEqual(tree(make({ player: ICE, aiPlayer: true }), ICE), "gen", "the computer plays the 'player' too");
// Alternate: everyone gets it
assert.strictEqual(tree(make({ player: GER, historicalAI: false }), ICE), "ice");
assert.strictEqual(tree(make({ player: GER, aiPlayer: true, historicalAI: false }), ICE), "ice");
// multiplayer: every person's nation
assert.strictEqual(tree(make({ player: GER, humans: [GER, ICE] }), ICE), "ice");

// save and load keep the tree and the progress
{
  const g = make({ player: ICE });
  assert.strictEqual(tree(load(g.serialize()), ICE), "ice", "nothing done yet");
  assert.ok(g.startFocus("ice_a").ok); g.clock.advanceHours(24);
  const back = load(g.serialize());
  assert.ok(back.focus.isDone("ice_a")); assert.strictEqual(tree(back, ICE), "ice");
  const ai = make({ player: GER }); ai.clock.advanceHours(48);
  assert.strictEqual(tree(load(ai.serialize()), ICE), "gen");
}
// a person handed to the computer keeps the tree, through a save too
{
  const g = make({ player: GER, humans: [GER, ICE] });
  g.setHuman(ICE, false);
  assert.strictEqual(tree(g, ICE), "ice");
  assert.strictEqual(tree(load(g.serialize()), ICE), "ice");
}
// a person takes over the computer's Iceland: its own tree, unless generic focuses are done already
{
  const g = make({ player: GER, humans: [GER] });
  assert.strictEqual(tree(g, ICE), "gen");
  g.setHuman(ICE, true);
  assert.strictEqual(tree(g, ICE), "ice");
  assert.strictEqual(tree(load(g.serialize()), ICE), "ice");
  const late = make({ player: GER, humans: [GER] });
  late.focusOf(ICE).complete("gen_a");
  late.setHuman(ICE, true);
  assert.strictEqual(tree(late, ICE), "gen", "progress is never thrown away");
  assert.strictEqual(tree(load(late.serialize()), ICE), "gen");
}
// the page's mirror of a background game follows a takeover through sync patches alone
{
  const real = make({ player: GER, humans: [GER] }), mirror = make({ player: GER, humans: [GER] });
  const tracker = Sync.createTracker();
  const send = () => { const d = Sync.decode(structuredClone(tracker.diff(real.syncState({ full: true })).patch)); mirror.applySync(d.t, d.rows, d.arrays); };
  send();
  real.setHuman(ICE, true); real.focusOf(ICE).start("ice_a"); tracker.reset(); send();
  assert.strictEqual(tree(mirror, ICE), "ice");
  assert.strictEqual(mirror.focusOf(ICE).current.id, "ice_a");
}
// a save from before the new tree: the person's generic progress stays on the generic tree
{
  const old = createGame({ map, states: states(), start: START, focusData: { trees: { GENERIC: data.trees.GENERIC } }, player: ICE });
  assert.ok(old.startFocus("gen_a").ok); old.clock.advanceHours(24);
  const back = load(old.serialize());
  assert.strictEqual(tree(back, ICE), "gen"); assert.ok(back.focus.isDone("gen_a"));
}

// the real data: every marked tree has its own focuses, and only they differ between the two kinds of game
for (const tag of DATA.altOnly || []) {
  assert.ok(DATA.trees[tag] && DATA.trees[tag].length >= 30, tag + " has a tree");
  const m = { nations: [["Germany", "#555", "GER"], [tag, "#38a", tag]], info: [{ tag: "GER" }, { tag }] };
  const s = () => [states()[0], { ...states()[1], owner: tag }];
  const first = o => createGame({ map: m, states: s(), start: START, seed: 5, ...o }).focusOf(1).focuses[0].id;
  assert.strictEqual(first({ player: 1 }), DATA.trees[tag][0].id, tag + ": the person's own tree");
  assert.strictEqual(first({ player: 0 }), DATA.trees.GENERIC[0].id, tag + ": the computer stays generic in Historical");
  assert.strictEqual(first({ player: 0, historicalAI: false }), DATA.trees[tag][0].id, tag + ": its own in Alternate");
}
console.log("new focus trees: engine rule holds (" + (DATA.altOnly || []).length + " marked trees)");
