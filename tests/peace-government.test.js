// Run: node tests/peace-government.test.js (drafted by Bonsai 2.5, reviewed by Claude)
// Item 52: peace-government - puppet terms make the beaten nation a subject that takes its maker's government;
// taking every state dissolves it and leaves its own government in place. One state per nation in this map.
const assert = require("assert");
const { createGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");
const TAGS = [["Germany", "#555", "GER", "fascist"], ["Italy", "#3a5", "ITA", "fascist"], ["Hungary", "#a75", "HUN", "fascist"], ["Poland", "#c77", "POL", "nonaligned"], ["United Kingdom", "#c33", "ENG", "democratic"], ["Soviet Union", "#900", "SOV", "communist"], ["Japan", "#eee", "JAP", "fascist"]];
const map = { nations: TAGS.map(([n, c, t]) => [n, c, t]), info: TAGS.map(([, , t, ideology]) => ({ tag: t, ideology })) };
const states = TAGS.map(([name, , owner], i) => ({ id: i + 1, name: name + " State", owner, manpower: 5e6, civ: 10, mil: 5, infra: 3, category: "city" }));
const fresh = () => createGame({ map, states: states.map(s => ({ ...s })), start: { ...START, history: [], factions: [] }, player: 0, aiPlayer: false, focusData: { trees: {}, ai: {}, spirits: {} } });
const id = t => g.nations.findIndex(n => n.tag === t);

// GER declares war on POL, occupies its (single) state, POL capitulates (conference opens because the player is a victor)
const beat = () => {
  g.doAction({ type: "war", target: "POL" }, { root: id("GER") });
  for (const s of g.nations[id("POL")].states) g.army.occupy(s.index, id("GER"));
  g.army.capitulate(id("POL"));
};

// (a) settle as puppet -> POL keeps its state as a subject of GER and adopts fascism
let g = fresh();
beat();
assert.ok(g.conference, "peace conference after capitulation");
assert.strictEqual(g.nations[id("POL")].states.length, 1, "POL still owns its state before the terms");
const ra = g.settlePeace({ take: [], puppet: true });
assert.ok(ra.ok !== false, "puppet terms within the victory share: " + (ra && ra.why));
assert.strictEqual(g.nations[id("POL")].states.length, 1, "POL keeps its state as a subject");
assert.strictEqual(g.nations[id("POL")].overlord, id("GER"), "POL becomes a subject of GER");
assert.strictEqual(g.nations[id("POL")].ideology, "fascist", "POL takes the maker's fascist government");

// (b) fresh game: settle by taking every state -> POL is dissolved, keeps its nonaligned government
g = fresh();
beat();
assert.ok(g.conference, "peace conference after capitulation");
const r2 = g.settlePeace({ take: g.nations[id("POL")].states.map(s => s.index) });
assert.ok(r2.ok !== false, "take-all terms within the victory share: " + (r2 && r2.why));
assert.strictEqual(g.nations[id("POL")].states.length, 0, "POL has no states left");
assert.strictEqual(g.nations[id("POL")].overlord, undefined, "POL has no overlord");
assert.strictEqual(g.nations[id("POL")].ideology, "nonaligned", "POL keeps its own government");
console.log("all tests passed (peace-government)");
