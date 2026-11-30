// Occupation and peace: resistance, uprisings, governments in exile, the peace conference.
// Run: node tests/occupation.test.js
const assert = require("assert");
const { createGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

const map = {
  nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"], ["France", "#36c", "FRA"]],
  info: [{ tag: "GER", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "POL", ideology: "nonaligned", capital: 4 }, { tag: "FRA", ideology: "democratic", capital: 5 }],
};
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 9, mil: 9, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Silesia", owner: "GER", manpower: 5e6, civ: 4, mil: 4, infra: 4 },
  { id: 3, name: "Poznan", owner: "POL", manpower: 2e6, civ: 2, mil: 1, infra: 3 },
  { id: 4, name: "Warsaw", owner: "POL", manpower: 3e6, civ: 3, mil: 1, infra: 3, vp: [[2, 20]] },
  { id: 5, name: "Ile de France", owner: "FRA", manpower: 9e6, civ: 9, mil: 4, infra: 4, vp: [[3, 30]] },
];
const links = [[1, 2], [2, 3], [3, 4], [1, 5]];
const adj = Array.from({ length: 6 }, () => []);
for (const [a, b] of links) { adj[a].push(b); adj[b].push(a); }
const graph = { adj, sea: adj.map(() => []), coast: adj.map(() => false), centre: adj.map((_, i) => [i * 40, 0]), dist: () => 200, size: 5 };
const oob = { GER: [["infantry_art", 8]], POL: [["infantry", 2]], FRA: [["infantry", 4]] };
const make = (player = 0, focusData) => createGame({ map, states: states.map(s => ({ ...s })), start: { ...START, oob }, player, graph, seed: 5, focusData });
const [GER, POL, FRA] = [0, 1, 2];
const week = (g, n = 1) => { for (let i = 0; i < 7 * n; i++) g.clock.advanceHours(24); };

// ---- resistance: grows under occupation, a garrison keeps it down ----
{
  const occupied = guard => {
    const g = make(), A = g.army;
    g.diplomacy.declare(GER, POL);
    for (const d of A.divisions.filter(x => x.owner === POL)) A.remove(d, "destroyed"); // no Polish army to take it back
    A.occupy(3, GER); // Poznan (Warsaw, the capital, still Polish: no capitulation)
    for (const d of A.divisions.filter(x => x.owner === GER)) { A.place(d, 1); d.path = []; d.auto = false; }
    if (guard) A.place(A.divisions.find(x => x.owner === GER), 3);
    week(g, 8);
    return g;
  };
  const open = occupied(false), held = occupied(true);
  assert.ok(open.occupation.of(3) > 5, "resistance in unguarded Poznan: " + open.occupation.of(3));
  assert.ok(held.occupation.of(3) < open.occupation.of(3), "a garrison keeps it quieter: " + held.occupation.of(3));
  assert.ok(open.occupation.supply(GER, open.army.mainOf(3)) < 1, "partisans thin the occupier's supply");
  // a rising: Poland still fights, Poznan is unguarded
  const O = open.occupation; O.resistance.set(3, 99);
  let rose = null; O.on("uprising", e => { rose = e; });
  for (let i = 0; i < 80 && !rose; i++) { for (const d of open.army.divisions.filter(x => x.owner === POL)) open.army.remove(d, "destroyed"); week(open); }
  assert.ok(rose && !rose.freed, "Poznan rises");
  assert.strictEqual(open.army.ctrlOf(3), GER, "but partisans never take land back: only troops do (HOI4)");
}

// ---- a government in exile: Poland, allied to France, is beaten; it fights on from Paris and comes home ----
{
  const g = make(FRA), A = g.army, D = g.diplomacy;
  D.carryOut({ type: "alliance", from: FRA, to: POL, cost: 0 }); // Poland joins the French pact (France leads it)
  assert.ok(g.factionOf(POL) && g.factionOf(POL) === g.factionOf(FRA));
  D.declare(GER, POL);
  assert.ok(g.atWarWith(GER, FRA), "France stands by its ally");
  A.occupy(3, GER); A.occupy(4, GER);
  A.capitulate(POL, g.wars[0]);
  assert.strictEqual(g.nations[POL].states.length, 0);
  assert.ok(g.nations[POL].exile && g.nations[POL].exile.host === FRA, "the Polish government goes to Paris");
  // France takes Warsaw back (and the German army is elsewhere)
  for (const d of A.divisions.filter(x => x.owner === GER)) A.remove(d, "destroyed");
  A.occupy(4, FRA);
  for (let i = 0; i < 35; i++) g.clock.advanceHours(24);
  assert.ok(!g.nations[POL].exile && g.states[3].owner === POL, "Poland is liberated: its government returns");
}

// ---- allies never fight each other, and a nation at war with a member can't join that alliance (the user's game:
// France beat its own ally Spain, Spain's exiled government was 'freed' by France and came back, over and over) ----
{
  const g = make(GER), D = g.diplomacy;
  D.carryOut({ type: "alliance", from: FRA, to: POL, cost: 0 }); // France and Poland in one pact
  assert.ok(g.factionOf(POL) && g.factionOf(POL) === g.factionOf(FRA));
  D.declare(FRA, POL);
  assert.ok(!g.atWarWith(FRA, POL), "no war inside an alliance");
  const h = make(GER), E = h.diplomacy;
  E.declare(GER, POL); // at war first
  E.carryOut({ type: "alliance", from: GER, to: FRA, cost: 0 }); // France and Germany in one pact
  E.carryOut({ type: "alliance", from: GER, to: POL, cost: 0 }); // Poland asks to join the pact of the nation it fights
  assert.ok(h.factionOf(POL) !== h.factionOf(GER) || !h.atWarWith(GER, POL), "no alliance with someone you are fighting");
}

// ---- Alternate history: a subject follows its master (here: out of its old faction, the master has none); a faction
// left alone for half a year is dissolved. Historical mode leaves factions to history. ----
{
  const alt = createGame({ map, states: states.map(x => ({ ...x })), start: { ...START, oob }, player: GER, graph, seed: 5, historicalAI: false });
  alt.diplomacy.carryOut({ type: "alliance", from: FRA, to: POL, cost: 0 });
  assert.ok(alt.factionOf(POL) && alt.factionOf(POL) === alt.factionOf(FRA));
  alt.nations[POL].overlord = GER; // Poland becomes Germany's subject; Germany leads no faction
  for (let i = 0; i < 40; i++) alt.clock.advanceHours(24);
  assert.ok(!alt.factionOf(POL), "a subject leaves a faction its master is not in");
  assert.ok(alt.factionOf(FRA), "France's pact stands for now (alone since this month)");
  for (let i = 0; i < 230; i++) alt.clock.advanceHours(24);
  assert.ok(!alt.factionOf(FRA), "a faction alone for half a year is dissolved");
}

// An exiled government starts and completes eligible focuses using the normal AI tick.
{
  const focusData = { trees: { POL: [
    { id: "factories", name: "Factories", branch: "industry", days: 2, x: 0, y: 0, reward: { civ: 1, mil: 1 } },
    { id: "roads", name: "Roads", branch: "industry", days: 2, x: 1, y: 0, reward: { infra: 1 } },
    { id: "research", name: "Research mission", branch: "industry", days: 2, x: 2, y: 0, reward: { researchSlot: 1 } },
    { id: "diplomacy", name: "Exile cabinet", branch: "political", days: 2, x: 2, y: 1, requires: ["research"] },
  ] } };
  const g = make(FRA, focusData), A = g.army, D = g.diplomacy;
  // End the test with German troops out of reach of the host.
  D.carryOut({ type: "alliance", from: FRA, to: POL, cost: 0 });
  D.declare(GER, POL);
  A.occupy(3, GER); A.occupy(4, GER);
  A.capitulate(POL, g.wars[0]);
  assert.ok(g.nations[POL].exile && !g.nations[POL].states.length);
  const slots = g.nations[POL].researchSlots;
  week(g);
  assert.deepStrictEqual(g.focusOf(POL).doneList(), ["research", "diplomacy"]);
  assert.strictEqual(g.nations[POL].researchSlots, slots + 1);
  assert.strictEqual(g.constructionOf(POL).size(), 0);
}

// ---- the peace conference (HOI4's): every state on the table, occupation makes it cheaper, points by participation ----
{
  const g = make(GER), A = g.army;
  g.diplomacy.declare(GER, POL);
  A.occupy(3, GER); // Germany took Poznan; Warsaw is unoccupied
  A.capitulate(POL, g.wars[0]);
  const c = g.conference;
  assert.ok(c && c.loser === POL, "a conference for Poland");
  assert.strictEqual(g.states[2].owner, POL, "nothing changes hands before the terms");
  assert.deepStrictEqual(c.states.slice().sort(), [3, 4], "every Polish state is on the table");
  const P = c.peace, v = P.victor(GER);
  assert.ok(v.share >= 0.99 && v.wallet === v.total && v.total > 0, "Germany alone won: all the points, at once");
  const per = i => P.priceFor(GER, i, "take") / g.peaceValue(g.states[i - 1]);
  assert.ok(per(3) < per(4), "what its armies hold costs Germany less");
  assert.ok(g.settlePeace({ take: [3, 4] }).ok, "and it may take both");
  assert.strictEqual(g.states[2].owner, GER);
  assert.strictEqual(g.states[3].owner, GER);
  assert.strictEqual(g.nations[POL].states.length, 0);
  assert.ok(!g.conference, "the peace is signed");
  // the rest as a subject instead
  const h = make(GER), B = h.army;
  h.diplomacy.declare(GER, POL);
  B.capitulate(POL, h.wars[0]);
  assert.ok(h.settlePeace({ take: [], puppet: true }).ok, "a subject Poland");
  assert.strictEqual(h.nations[POL].overlord, GER);
  assert.ok(h.nations[POL].states.length > 0, "Poland keeps its land, as our subject");
  assert.strictEqual(h.nations[POL].ideology, h.nations[GER].ideology, "and takes its overlord's kind of government (HOI4)");
  assert.ok(!h.conference, "the peace is signed");
}
// ---- a neighbour's land changing hands changes who is next door (diplomacy's neighbour list) ----
{
  const g = make();
  assert.deepStrictEqual([...g.diplomacy.neighbours(FRA)], [GER]);
  g.transferStates([g.states[0]], POL);
  assert.deepStrictEqual([...g.diplomacy.neighbours(FRA)], [POL], "France now borders Poland, not Germany");
}
console.log("occupation tests passed");
