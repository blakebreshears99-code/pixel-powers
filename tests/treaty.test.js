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

// ---- monthly arms shipments: read, sent each month while the treaty lasts ----
{
  const g5 = make(), D5 = g5.diplomacy;
  const r5 = D5.readLetter(GER, HUN, "I will send you 100 rifles every month for a year.");
  assert.deepStrictEqual(r5.terms, [{ type: "arms", by: GER, family: "infantry_equipment", amount: 100, monthly: true, months: 12 }]);
  g5.player.stockpile = { infantry_equipment_0: 1000 };
  g5.nations[HUN].stockpile = {};
  D5.signTreaty(GER, HUN, r5.terms);
  assert.strictEqual(g5.nations[HUN].stockpile.infantry_equipment_0, 100, "the first shipment goes at once");
  // the same game without the treaty: Hungary's own factories make the same rifles, so the difference is the shipments
  const c5 = make(); c5.player.stockpile = { infantry_equipment_0: 1000 }; c5.nations[HUN].stockpile = {};
  for (let i = 0; i < 65; i++) { g5.clock.advanceHours(24); c5.clock.advanceHours(24); }
  const got = (g5.nations[HUN].stockpile.infantry_equipment_0 || 0) - (c5.nations[HUN].stockpile.infantry_equipment_0 || 0);
  assert.ok(Math.abs(got - 300) < 1, "then one every month: " + got);
}

// ---- a leader may tear up a promise when a war it wants is in reach ----
{
  const g6 = make(HUN), D6 = g6.diplomacy;
  D6.signTreaty(HUN, GER, D6.readLetter(HUN, GER, "You will never attack me.").terms);
  g6.claims.set(GER, new Set([3]));
  let broke = false, letter = null;
  g6.onDiplomacy(e => { if (e.type === "breach") broke = true; if (e.type === "letter") letter = e; });
  for (let i = 0; i < 30 * 40 && !broke; i++) g6.clock.advanceHours(24);
  assert.ok(broke && g6.atWarWith(GER, HUN), "Germany, much stronger and claiming Pest, breaks its word sooner or later");
  assert.ok(D6.opinion(FRA, GER) < 0 && !D6.bound(GER, HUN));
}

// ---- the player's laws: other governments notice and write ----
{
  const g7 = make(), D7 = g7.diplomacy, letters = [];
  g7.onDiplomacy(e => { if (e.type === "letter") letters.push(e); });
  const op0 = D7.opinion(FRA, GER);
  g7.player.politicalPower = 999;
  assert.ok(g7.setLaw("economy", "war").ok);
  assert.ok(D7.opinion(FRA, GER) < op0, "democracies are worried by a war economy");
  assert.ok(letters.length >= 1 && letters.every(l => l.target === GER && l.purpose), "a letter or two arrives about it");
}

// ---- events change leaders: Britain turns to Churchill when appeasement fails ----
{
  const m2 = { nations: [...map.nations, ["United Kingdom", "#c33", "ENG"]], info: [...map.info, { tag: "ENG", ideology: "democratic", capital: 8 }] };
  const st2 = [...states, { id: 8, name: "Home Counties", owner: "ENG", manpower: 9e6, civ: 9, mil: 4, infra: 4, vp: [[6, 30]] }];
  const adj2 = adj.map(l => l.slice()); adj2.push([5]); adj2[5].push(8);
  const g8 = createGame({ map: m2, states: st2, start: { ...START, oob, date: { year: 1938, month: 1, day: 1, hour: 0 } }, player: 0, graph: { ...graph, adj: adj2, sea: adj2.map(() => []), size: 8, centre: adj2.map((_, i) => [i * 40, 0]) }, seed: 9 });
  const ENG = 5;
  g8.guarantees.set(ENG, new Set([CZE]));
  g8.diplomacy.declare(GER, CZE);
  for (let i = 0; i < 35; i++) g8.clock.advanceHours(24);
  assert.strictEqual((g8.diplomacy.leaderOf(ENG) || {}).name, "Winston Churchill", "a guaranteed nation attacked: Chamberlain falls");
}
console.log("treaty extras passed");
