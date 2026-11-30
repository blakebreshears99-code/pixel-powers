// Run: node tests/faction-style.test.js
// A faction's name and colour: chosen by its founder with the alliance proposal, changed later by its leader,
// cleaned the same way on every copy (a multiplayer order), and kept by a save.
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const Diplomacy = require("../src/game/diplomacy.js");
const Lockstep = require("../src/game/lockstep.js");
const START = require("../src/game/start1936.js");
const TAGS = [["Germany", "#555", "GER", "fascist"], ["Hungary", "#a75", "HUN", "fascist"], ["Poland", "#c77", "POL", "nonaligned"], ["Romania", "#cc5", "ROM", "nonaligned"]];
const map = { nations: TAGS.map(([n, c, t]) => [n, c, t]), info: TAGS.map(([, , t, ideology]) => ({ tag: t, ideology })) };
const states = TAGS.map(([name, , owner], i) => ({ id: i + 1, name: name + " State", owner, manpower: 5e6, civ: 10, mil: 5, infra: 3, category: "city" }));
const start = { ...START, history: [], factions: [] };
const opts = () => ({ map, states: states.map(s => ({ ...s })), start, player: 0, focusData: { trees: {}, ai: {}, spirits: {} } });
const g = createGame(opts()), id = t => g.nations.findIndex(n => n.tag === t);
const GER = id("GER"), HUN = id("HUN"), POL = id("POL"), ROM = id("ROM");

// cleaning: control characters, markup and brackets go, spaces collapse, 32 characters at most; colours are #rrggbb
assert.strictEqual(Diplomacy.cleanFactionName("  <b>Iron\n  Pact</b> "), "bIron Pact/b");
assert.strictEqual(Diplomacy.cleanFactionName("x".repeat(50)).length, 32);
assert.strictEqual(Diplomacy.cleanFactionName("   "), "");
assert.strictEqual(Diplomacy.cleanColour("#A1B2C3"), "#a1b2c3");
assert.strictEqual(Diplomacy.cleanColour("red"), null);
assert.strictEqual(Diplomacy.cleanColour("#abc"), null);
assert.deepStrictEqual(Diplomacy.factionStyle({ name: "", color: "url(x)" }), {});
assert.strictEqual(Diplomacy.FACTION_COLOURS.length, 12);
assert.ok(Diplomacy.FACTION_COLOURS.every(c => Diplomacy.cleanColour(c) === c), "the palette is clean");

// an accepted alliance founds the faction with the founder's name and colour
const D = g.diplomacy;
D.carryOut({ type: "alliance", from: GER, to: HUN, cost: 0 }, { faction: { name: " Iron   Pact ", color: "#FF8800" } });
const f = g.factionOf(GER);
assert.ok(f && f === g.factionOf(HUN) && f.leader === GER, "GER leads, HUN joined");
assert.strictEqual(f.name, "Iron Pact");
assert.strictEqual(f.color, "#ff8800");
// without a style: the old default name and no colour (the map picks one)
D.carryOut({ type: "alliance", from: POL, to: ROM, cost: 0 }, {});
const f2 = g.factionOf(POL);
assert.strictEqual(f2.name, "Poland Pact"); assert.ok(!("color" in f2));

// the leader renames / recolours; a member can't; bad input is refused
assert.ok(!D.styleFaction(HUN, "Mine now", "#000000").ok, "a member can't rename");
assert.ok(!D.styleFaction(GER, "  ", "#000000").ok, "a name is needed");
assert.ok(!D.styleFaction(GER, "Steel", "blue").ok, "a colour must be #rrggbb");
assert.ok(D.styleFaction(GER, "Pact of Steel", "#3E7CE4").ok);
assert.strictEqual(f.name, "Pact of Steel"); assert.strictEqual(f.color, "#3e7ce4");
assert.ok(D.styleFaction(GER, "Pact of Steel", undefined).ok); assert.strictEqual(f.color, "#3e7ce4", "no colour given: kept");
assert.ok(D.styleFaction(POL, "Intermarium", null).ok); assert.ok(!("color" in f2), "null: the automatic colour");

// the save keeps both, and the loaded game saves the same text
const text = g.serialize();
const L = loadGame(text, { map, states: states.map(s => ({ ...s })), starts: { [start.id]: start }, focusData: { trees: {}, ai: {}, spirits: {} } }).game;
const lf = L.factionOf(GER);
assert.strictEqual(lf.name, "Pact of Steel"); assert.strictEqual(lf.color, "#3e7ce4");
assert.strictEqual(L.factionOf(POL).name, "Intermarium");
assert.strictEqual(JSON.stringify(L.toSave().diplo.factions), JSON.stringify(g.toSave().diplo.factions));

// multiplayer: the order is on the whitelist, and only for the nation that gives it
assert.ok(Lockstep.ORDER_PATHS.includes("diplomacy.styleFaction"));
const ok = Lockstep.vet(L, { path: "diplomacy.styleFaction", nation: GER, args: [GER, "X", "#000000"] });
const forged = Lockstep.vet(L, { path: "diplomacy.styleFaction", nation: HUN, args: [GER, "X", "#000000"] });
assert.ok(ok && !forged, "a player can only style its own faction");
console.log("all tests passed (faction style)");
