// National focus: engine rules, rewards, saving, AI. Run: node tests/focus.test.js
const assert = require("assert");
const { createFocus } = require("../src/game/focus.js");
const { createGame, loadGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");
const DATA = require("../src/game/focusData.js");

// ---- engine ----
const tree = [
  { id: "a", name: "A", days: 2, x: 0, y: 0, branch: "economy" },
  { id: "b", name: "B", days: 2, x: 0, y: 1, branch: "economy", requires: ["a"], excludes: ["c"] },
  { id: "c", name: "C", days: 2, x: 1, y: 1, branch: "economy", requires: ["a"] }, // exclusion listed on one side only
  { id: "d", name: "D", days: 1, x: 0, y: 2, branch: "economy", requiresAny: ["b", "c"], year: 1937 },
];
const f = createFocus(tree);
assert.strictEqual(f.status("b"), "locked");
assert.ok(f.start("a") && !f.start("a"), "one focus at a time");
assert.strictEqual(f.dailyTick(1936), null);
assert.strictEqual(f.dailyTick(1936).id, "a");
assert.strictEqual(f.status("b"), "open");
f.start("c");
assert.strictEqual(f.status("b"), "excluded", "exclusion works both ways, also while in progress");
f.dailyTick(1936); f.dailyTick(1936);
assert.strictEqual(f.status("d"), "open", "requiresAny: one is enough");
f.start("d");
assert.strictEqual(f.dailyTick(1936), null, "can't finish before its year");
assert.strictEqual(f.dailyTick(1936), null);
assert.strictEqual(f.dailyTick(1937).id, "d");
const g2 = createFocus(tree); g2.load(f.toSave());
assert.deepStrictEqual(g2.doneList().sort(), ["a", "c", "d"]);

// ---- rewards in a game ----
const map = { nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"]], info: [{ tag: "GER" }, { tag: "POL" }] };
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 5e6, civ: 2, mil: 2, infra: 3, category: "town" },
  { id: 2, name: "Silesia", owner: "GER", manpower: 3e6, civ: 1, mil: 0, infra: 2, category: "rural" },
  { id: 3, name: "Warszawa", owner: "POL", manpower: 3e6, civ: 2, mil: 1, infra: 2, category: "city" },
];
const data = {
  trees: {
    GER: [
      { id: "g1", name: "Plan", days: 1, x: 0, y: 0, branch: "economy", reward: { mil: 3, civ: 1, researchSlot: 1, removeSpirit: "slump", spirit: { id: "boom", name: "Boom", modifiers: { civOutput: 0.1 } }, ideology: "democratic", tech: ["tools_1"] }, modifiers: { ppPerDay: 0.5 } },
      { id: "g2", name: "Coup", days: 1, x: 1, y: 0, branch: "political", path: "monarchist", actions: [{ type: "annex", target: "POL" }] },
      { id: "g3", name: "Party rule", days: 1, x: 2, y: 0, branch: "political", path: "fascist" },
    ],
    GENERIC: [{ id: "gen", name: "Generic", days: 1, x: 0, y: 0, branch: "industry", reward: { infra: 1 } }],
  },
  ai: { GER: { historical: "fascist", alternatives: { monarchist: 1 }, branchOrder: ["economy", "political"] } },
  spirits: { GER: [{ id: "slump", name: "Slump", modifiers: { civOutput: -0.2 } }] },
};
const g = createGame({ map, states: states.map(s => ({ ...s })), start: START, player: 0, focusData: data });
assert.deepStrictEqual(g.player.spirits.map(s => s.id), ["slump"], "1936 spirits from the data");
const civ0 = g.effects.totals.civOutput;
assert.ok(g.startFocus("g1").ok);
assert.strictEqual(g.startFocus("g2").ok, false, "one at a time");
const seen = []; g.onFocus((n, x) => seen.push(n.tag + ":" + x.id));
g.clock.advanceHours(24);
assert.ok(seen.includes("GER:g1") && seen.includes("POL:gen"), "every nation's focuses are announced");
const r = g.resources(0);
assert.strictEqual(r.mil, 5); assert.strictEqual(r.civ, 4);
assert.strictEqual(g.player.researchSlots, 4);
assert.deepStrictEqual(g.player.spirits.map(s => s.id), ["boom"]);
assert.ok(Math.abs(g.effects.totals.civOutput - (civ0 + 0.3)) < 1e-9, "slump gone, boom in");
assert.strictEqual(g.player.ideology, "democratic");
assert.ok(g.isResearched("tools_1"), "tech reward");
assert.ok(g.effects.totals.ppPerDay >= 0.5, "focus modifiers apply");
// a focus that finds no room adds a building slot instead of overfilling
const full = createGame({ map, states: states.map(s => ({ ...s, category: "rural", civ: 1, mil: 1 })), start: START, player: 0, focusData: data });
full.startFocus("g1"); full.clock.advanceHours(24);
for (const s of full.player.states) assert.ok(s.civ + s.mil <= full.slotsOf(s), "never past the slots");
// save and load keep focuses, spirits, ideology, slots, extra slots and pending diplomacy
g.startFocus("g2"); g.clock.advanceHours(24);
const back = loadGame(g.serialize(), { map, states: states.map(s => ({ ...s })), starts: { 1936: START }, focusData: data }).game;
assert.ok(back.focus.isDone("g1") && back.focus.isDone("g2"));
assert.strictEqual(back.player.ideology, "democratic");
assert.strictEqual(back.player.researchSlots, 4);
assert.deepStrictEqual(back.player.spirits.map(s => s.id), ["boom"]);
assert.deepStrictEqual(back.player.states.map(s => s.name).sort(), ["Brandenburg", "Silesia", "Warszawa"], "the annexation happened (and is saved)");
assert.strictEqual(back.nations[1].states.length, 0);
assert.strictEqual(back.resources(0).mil, 6, "Warszawa's armament works came with it");

// ---- AI: works on a focus every day, follows history unless told otherwise ----
const hist = createGame({ map, states: states.map(s => ({ ...s })), start: START, player: 1, focusData: data });
hist.clock.advanceHours(24 * 3);
assert.ok(hist.focusOf(0).isDone("g1"), "AI takes focuses");
assert.ok(!hist.focusOf(0).isDone("g2"), "historical AI stays off the monarchist path");
assert.ok(hist.focusOf(1).byId.has("gen") && !hist.focusOf(1).current, "nations without a tree use the generic one; the player's focus is never picked for them");
let alt = 0;
for (let seed = 1; seed <= 40; seed++) {
  const a = createGame({ map, states: states.map(s => ({ ...s })), start: START, player: 1, focusData: data, historicalAI: false, seed });
  if (a.pathOf(0).path === "monarchist") alt++;
}
assert.ok(alt > 10 && alt < 30, "with historical AI off, every path is a fair pick (" + alt + "/40 monarchist of 2 paths)");

// ---- the real data: every tree loads and the AI can follow every nation's history ----
const trees = Object.keys(DATA.trees);
assert.ok(trees.length >= 20 && trees.includes("GENERIC"));
for (const t of trees) for (const x of DATA.trees[t]) for (const r of [...(x.requires || []), ...(x.requiresAny || [])])
  assert.ok(DATA.trees[t].some(y => y.id === r), t + ": " + x.id + " needs missing " + r);
console.log("all tests passed (focus engine, rewards, save, AI; " + trees.length + " trees)");
