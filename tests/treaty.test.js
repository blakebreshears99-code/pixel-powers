// Treaties written in your own words: read, weighed, signed, kept - and what breaking one costs.
// Run: node tests/treaty.test.js
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");
const { readTreaty } = require("../src/game/treaty.js");

const map = {
  nations: [["Germany", "#555", "GER"], ["Hungary", "#7a5", "HUN"], ["Czechoslovakia", "#57a", "CZE"], ["France", "#36c", "FRA"], ["Italy", "#3a3", "ITA"]],
  info: [{ tag: "GER", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "HUN", ideology: "nonaligned", capital: 3 }, { tag: "CZE", ideology: "democratic", capital: 4 },
    { tag: "FRA", ideology: "democratic", capital: 5 }, { tag: "ITA", ideology: "fascist", capital: 6 }],
};
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 9, mil: 9, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Bavaria", owner: "GER", manpower: 7e6, civ: 6, mil: 6, infra: 4 },
  { id: 3, name: "Pest", owner: "HUN", manpower: 3e6, civ: 2, mil: 1, infra: 3, vp: [[2, 20]] },
  { id: 4, name: "Bohemia", owner: "CZE", manpower: 4e6, civ: 4, mil: 3, infra: 3, vp: [[3, 20]] },
  { id: 5, name: "Ile de France", owner: "FRA", manpower: 9e6, civ: 9, mil: 4, infra: 4, vp: [[4, 30]] },
  { id: 6, name: "Lazio", owner: "ITA", manpower: 5e6, civ: 4, mil: 3, infra: 4, vp: [[5, 30]] },
  { id: 7, name: "Sudetenland", owner: "CZE", manpower: 2e6, civ: 2, mil: 1, infra: 3 },
];
const links = [[1, 2], [2, 4], [2, 7], [4, 7], [4, 3], [1, 5], [2, 6], [6, 5]];
const adj = Array.from({ length: 8 }, () => []);
for (const [a, b] of links) { adj[a].push(b); adj[b].push(a); }
const graph = { adj, sea: Array.from({ length: 8 }, () => []), coast: [], centre: Array.from({ length: 8 }, (_, i) => [i * 40, 0]), dist: () => 200, size: 7 };
const oob = { GER: [["infantry_art", 12]], HUN: [["infantry", 2]], CZE: [["infantry", 3]], FRA: [["infantry_art", 8]], ITA: [["infantry", 5]] };
const make = (player = 0) => createGame({ map, states, start: { ...START, oob }, player, graph, seed: 9 });
const [GER, HUN, CZE, FRA, ITA] = [0, 1, 2, 3, 4];

// ---- reading: terms out of plain words ----
const g = make(), D = g.diplomacy;
let r = D.readLetter(GER, CZE, "Hand over the Sudetenland, and I promise never to attack you for ten years.");
assert.deepStrictEqual(r.terms.map(t => t.type).sort(), ["cede", "noWar"], JSON.stringify(r));
const cede = r.terms.find(t => t.type === "cede"), nw = r.terms.find(t => t.type === "noWar");
assert.deepStrictEqual([cede.by, cede.to, cede.states], [CZE, GER, [7]], "the owner hands it over");
assert.deepStrictEqual([nw.by, nw.target, nw.months], [GER, CZE, 120]);
r = D.readLetter(GER, ITA, "You will not attack France. In return I will send you 1,000 rifles and 10 guns. Let our troops pass through.");
assert.ok(r.terms.some(t => t.type === "noWar" && t.by === ITA && t.target === FRA), JSON.stringify(r.terms));
assert.ok(r.terms.some(t => t.type === "arms" && t.by === GER && t.family === "infantry_equipment" && t.amount === 1000));
assert.ok(r.terms.some(t => t.type === "arms" && t.by === GER && t.family === "artillery" && t.amount === 10), "'and 10 guns' carries on the sender");
assert.ok(r.terms.some(t => t.type === "access" && t.by === ITA));
r = D.readLetter(GER, FRA, "Keep your troops out of Ile de France for 5 years. Lovely weather.");
assert.deepStrictEqual(r.terms, [{ type: "demil", by: FRA, states: [5], months: 60 }]);
assert.deepStrictEqual(r.unread, ["Lovely weather"], "what can't be held to is shown as unread");
assert.strictEqual(D.readLetter(GER, CZE, "Greetings from Berlin.").terms.length, 0);
// a region by its own word: "the Sudetenland" means every state named for it
const parts = [{ index: 1, name: "North Sudetenland", owner: CZE }, { index: 2, name: "Sudeten Silesia", owner: CZE }, { index: 3, name: "North Bohemia", owner: CZE }];
const nat = [{ id: 0, name: "Germany", states: [1] }, { id: 1, name: "Hungary", states: [] }, { id: 2, name: "Czechoslovakia", states: [1, 2, 3] }];
assert.deepStrictEqual(readTreaty("Give me the Sudetenland.", { me: GER, them: CZE, nations: nat, states: parts }).terms[0].states, [1, 2], "not North Bohemia");

// ---- weighing: land costs, promises and gifts help ----
const take = D.assessTreaty(GER, CZE, D.readLetter(GER, CZE, "Give me Bohemia and the Sudetenland.").terms);
assert.strictEqual(take.lean, "REFUSE", "nobody hands over their heartland for nothing: " + JSON.stringify(take.reasons));
const gift = D.assessTreaty(GER, HUN, D.readLetter(GER, HUN, "I will send you 1000 rifles, and I will never attack you.").terms);
assert.ok(gift.allowed && gift.score > take.score, "gifts and promises are welcome: " + JSON.stringify(gift.reasons));
g.player.stockpile = {};
assert.ok(!D.assessTreaty(GER, HUN, D.readLetter(GER, HUN, "I will send you 1000 rifles.").terms).allowed, "can't give what you don't have");

// ---- signing: land moves now, promises are kept on file ----
const sud = g.states[6];
const terms = D.readLetter(GER, CZE, "Hand over the Sudetenland, and I promise never to attack you for ten years.").terms;
const name = D.signTreaty(GER, CZE, terms);
assert.ok(/^Treaty of /.test(name));
assert.strictEqual(sud.owner, GER, "the Sudetenland is German now");
assert.ok(D.bound(GER, CZE), "Germany is bound not to attack Czechoslovakia");
assert.ok(D.opinionParts(CZE, GER).some(([t]) => t === "Treaty partners"));
assert.strictEqual(D.treatiesOf(CZE).length, 1);

// ---- the computer keeps its word ----
const g2 = make(), D2 = g2.diplomacy;
D2.signTreaty(GER, ITA, D2.readLetter(GER, ITA, "You will not attack France.").terms);
g2.doAction({ type: "war", target: "FROM" }, { root: ITA, from: FRA });
assert.ok(!g2.atWarWith(ITA, FRA), "Italy promised not to attack France, and doesn't");

// ---- breaking it: stability, everyone's trust, and a reason for war ----
const st0 = g.player.stability, op0 = D.opinion(FRA, GER);
assert.ok(D.canDeclare(GER, CZE).treaty, "the declaration warns it breaks a treaty");
D.declare(GER, CZE);
assert.ok(g.atWarWith(GER, CZE));
assert.ok(g.player.stability < st0 - 0.2, "breaking a treaty costs stability (on top of an unjustified war)");
assert.ok(D.opinion(FRA, GER) < op0 - 10, "everyone thinks less of a treaty-breaker");
assert.strictEqual(D.treatiesOf(CZE).length, 0, "the treaty is void");

// ---- a demilitarised zone: troops in it break the treaty at the month's check ----
const g3 = make(), D3 = g3.diplomacy;
D3.signTreaty(FRA, GER, D3.readLetter(FRA, GER, "Keep your troops out of Bavaria for 5 years.").terms);
assert.strictEqual(D3.treatiesOf(GER).length, 1);
const d = g3.army.divisions.find(x => x.owner === GER && !x.train);
g3.army.place(d, 2);
for (let i = 0; i < 40; i++) g3.clock.advanceHours(24);
assert.strictEqual(D3.treatiesOf(GER).length, 0, "German troops in Bavaria broke it");
assert.strictEqual(D3.goalOn(FRA, GER), "ready", "France has its reason for war");

// ---- saves keep treaties ----
const g4 = make(), D4 = g4.diplomacy;
D4.signTreaty(GER, CZE, D4.readLetter(GER, CZE, "I will never attack you.").terms);
const { game: back } = loadGame(g4.serialize(), { map, states, graph, starts: { "1936": { ...START, oob } } });
assert.ok(back.diplomacy.bound(GER, CZE));
console.log("treaty tests passed");
