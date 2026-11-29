// The War Office's designer and the generals at the fronts. Run: node tests/army-design.test.js
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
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
const A = g.army, me = g.player.id;

// a design of one's own: checked, then trainable like any other
assert.strictEqual(A.designTemplate(me, "Guns only", { artillery: 4 }).ok, false, "support battalions alone are no division");
assert.strictEqual(A.designTemplate(me, "Too wide", { infantry: 21 }).ok, false, "over width 40 is refused");
assert.strictEqual(A.designTemplate(me, "x", { lancers: 3 }).ok, false, "unknown battalions are refused");
const d1 = A.designTemplate(me, "Assault Division", { infantry: 10, artillery: 3, anti_tank: 1 });
assert.ok(d1.ok, "a sound design is accepted");
const T = A.TEMPLATES[d1.key];
assert.strictEqual(T.width, 10 * 2 + 3 * 3 + 1, "width adds up from its battalions");
assert.strictEqual(T.custom, me, "the design belongs to its nation");
const r = A.canRecruit(me, d1.key, 1);
assert.ok(r.ok || /manpower/i.test(r.why), "a design of one's own can be trained (this small map only lacks manpower): " + r.why);
const d2 = A.designTemplate(me, "Spare", { infantry: 4 });
assert.ok(A.dropTemplate(d2.key).ok && !A.TEMPLATES[d2.key], "an unused design can be deleted");
assert.strictEqual(A.dropTemplate("infantry").ok, false, "the built-in designs cannot");

// a general named to a front: the divisions there fight with his skills
const div = A.divisions.find(d => d.owner === me) || { owner: me, prov: 1 };
const zone = A.zoneOfProv(div.prov);
assert.ok(A.setCommander(me, zone, { id: "GER:x", name: "Test General", atk: 4, def: 2 }).ok);
const c = A.commanderOf(div);
if (zone) assert.deepStrictEqual([c.name, c.atk, c.def], ["Test General", 4, 2], "the front's general commands its divisions");
assert.ok(A.setCommander(me, zone, { id: "GER:x", name: "Test General", atk: 99, def: -3 }).ok);
if (zone) assert.deepStrictEqual([A.commanderOf(div).atk, A.commanderOf(div).def], [7, 0], "skills are kept in range");

// both survive a save
const back = loadGame(g.serialize(), { map, states, starts: { 1936: START } }).game;
assert.ok(back.army.TEMPLATES[d1.key], "the design is saved");
assert.strictEqual(back.army.TEMPLATES[d1.key].name, "Assault Division");
if (zone) assert.strictEqual(back.army.commandsOf(me).get(zone).name, "Test General", "the general is saved");
console.log("army-design tests passed");
