// Run: node tests/guarantees.test.js (drafted by Bonsai 2.5, reviewed by Claude)
// Item 51: guarantees - a guaranteed small country drags its guarantor into the war; a great power's "guarantee" does not
const assert = require("assert");
const { createGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");
const TAGS = [["Germany", "#555", "GER", "fascist"], ["Italy", "#3a5", "ITA", "fascist"], ["Hungary", "#a75", "HUN", "fascist"], ["Poland", "#c77", "POL", "nonaligned"], ["United Kingdom", "#c33", "ENG", "democratic"], ["Soviet Union", "#900", "SOV", "communist"], ["Japan", "#eee", "JAP", "fascist"]];
const map = { nations: TAGS.map(([n, c, t]) => [n, c, t]), info: TAGS.map(([, , t, ideology]) => ({ tag: t, ideology })) };
const states = TAGS.map(([name, , owner], i) => ({ id: i + 1, name: name + " State", owner, manpower: 5e6, civ: 10, mil: 5, infra: 3, category: "city" }));
const fresh = () => createGame({ map, states: states.map(s => ({ ...s })), start: { ...START, history: [], factions: [] }, player: 0, aiPlayer: true, focusData: { trees: {}, ai: {}, spirits: {} } });
const id = t => g.nations.findIndex(n => n.tag === t);

// (a) ENG guarantees POL; GER declares a faction war on POL -> ENG is at war with GER
let g = fresh();
g.doAction({ type: "guarantee", target: "POL" }, { root: id("ENG") });
g.doAction({ type: "war", target: "POL" }, { root: id("GER") });
assert.ok(g.atWarWith(id("GER"), id("POL")), "GER at war with POL");
assert.ok(g.atWarWith(id("ENG"), id("GER")), "ENG's guarantee drags it into the war against GER");

// (b) Fresh game: ENG guarantees ITA (a great power); GER declares war on ITA -> ENG is NOT at war with GER
g = fresh();
g.doAction({ type: "guarantee", target: "ITA" }, { root: id("ENG") });
g.doAction({ type: "war", target: "ITA" }, { root: id("GER") });
assert.ok(g.atWarWith(id("GER"), id("ITA")), "GER at war with ITA");
assert.ok(!g.atWarWith(id("ENG"), id("GER")), "a great power's own wars are not fought by its guarantor");
console.log("all tests passed (guarantees)");
