// Run: node tests/factions.test.js (drafted by Bonsai 2.5, reviewed by Claude)
// Item 50: factions - joining inherits wars (minors only), great powers stay out, pacts hold, leader stays
const assert = require("assert");
const { createGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");
const TAGS = [["Germany", "#555", "GER", "fascist"], ["Italy", "#3a5", "ITA", "fascist"], ["Hungary", "#a75", "HUN", "fascist"], ["Poland", "#c77", "POL", "nonaligned"], ["United Kingdom", "#c33", "ENG", "democratic"], ["Soviet Union", "#900", "SOV", "communist"], ["Japan", "#eee", "JAP", "fascist"]];
const map = { nations: TAGS.map(([n, c, t]) => [n, c, t]), info: TAGS.map(([, , t, ideology]) => ({ tag: t, ideology })) };
const states = TAGS.map(([name, , owner], i) => ({ id: i + 1, name: name + " State", owner, manpower: 5e6, civ: 10, mil: 5, infra: 3, category: "city" }));
const fresh = () => createGame({ map, states: states.map(s => ({ ...s })), start: { ...START, history: [], factions: [] }, player: 0, aiPlayer: true, focusData: { trees: {}, ai: {}, spirits: {} } });
const g = fresh(), id = t => g.nations.findIndex(n => n.tag === t);

// (a) GER founds a faction and declares war on POL; HUN then joins GER's faction -> HUN is at war with POL
g.doAction({ type: "faction_create", name: "Axis" }, { root: id("GER") });
g.doAction({ type: "war", target: "POL" }, { root: id("GER") });
assert.ok(g.atWarWith(id("GER"), id("POL")), "GER at war with POL");
assert.strictEqual(g.factionOf(id("GER")), g.factions[0], "GER leads the Axis");
g.doAction({ type: "faction_join", target: "GER" }, { root: id("HUN") });
assert.ok(g.factionOf(id("HUN")) === g.factionOf(id("GER")), "HUN joined the Axis");
assert.ok(g.atWarWith(id("HUN"), id("POL")), "HUN (a minor) joins the war when it joins the faction at war");

// (b) ITA (a great power) joins GER's faction afterwards -> ITA is NOT at war with POL
g.doAction({ type: "faction_join", target: "GER" }, { root: id("ITA") });
assert.ok(g.factionOf(id("ITA")) === g.factionOf(id("GER")), "ITA joined the Axis");
assert.ok(!g.atWarWith(id("ITA"), id("POL")), "ITA (a great power) does not fight its friends' wars");

// (c) JAP signs a pact (nap) with SOV and joins GER's faction; GER declares a faction war on SOV -> JAP is not at war with SOV
g.doAction({ type: "nap", target: "SOV" }, { root: id("JAP") });
g.doAction({ type: "faction_join", target: "GER" }, { root: id("JAP") });
g.doAction({ type: "war", target: "SOV" }, { root: id("GER") });
assert.ok(g.atWarWith(id("GER"), id("SOV")), "GER at war with SOV");
assert.ok(!g.atWarWith(id("JAP"), id("SOV")), "JAP's pact with SOV keeps it out of the faction war");

// (d) GER (leader, with members) does leave_faction -> it is still in its faction
g.doAction({ type: "leave_faction" }, { root: id("GER") });
assert.ok(g.factionOf(id("GER")), "a leader with members cannot leave its own faction");
console.log("all tests passed (factions)");
