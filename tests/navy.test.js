// Navies: fleets in named seas, battles, control of the sea, landings and supply by sea.
// Run: node tests/navy.test.js
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

// Germany (1) and France (3) share a land border; Britain (2) is an island; Germany also holds an island colony (4).
// Seas: the North Sea (1) washes 1, 2 and 3; the Atlantic (2) washes 4; they meet.
const map = {
  nations: [["Germany", "#555", "GER"], ["United Kingdom", "#c33", "ENG"], ["France", "#36c", "FRA"]],
  info: [{ tag: "GER", ideology: "fascist", capital: 1 }, { tag: "ENG", ideology: "democratic", capital: 2 }, { tag: "FRA", ideology: "democratic", capital: 3 }],
};
const states = [
  { id: 1, name: "Hamburg", owner: "GER", manpower: 9e6, civ: 9, mil: 9, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Kent", owner: "ENG", manpower: 9e6, civ: 9, mil: 5, infra: 4, vp: [[2, 30]] },
  { id: 3, name: "Picardy", owner: "FRA", manpower: 8e6, civ: 8, mil: 4, infra: 4, vp: [[3, 30]] },
  { id: 4, name: "Heligoland", owner: "GER", manpower: 1e5, civ: 0, mil: 0, infra: 2 },
];
const adj = [[], [3], [], [1], []];
const graph = { adj, sea: adj.map(() => []), coast: [false, true, true, true, true], centre: [null, [0, 0], [0, -200], [100, 0], [0, 200]], dist: () => 300, size: 4 };
const pgraph = {
  ...graph, provinces: true, state: [0, 1, 2, 3, 4], provsOf: [[], [1], [2], [3], [4]], main: [0, 1, 2, 3, 4], terrain: ["", "plains", "plains", "plains", "plains"],
  vp: [0, 30, 30, 30, 0], centre: [null, [0, 0], [0, -200], [100, 0], [0, 200]],
  regions: [{ name: "North Sea", centre: [0, -100], adj: [2], provs: [] }, { name: "Atlantic", centre: [0, 300], adj: [1], provs: [] }],
  coastRegions: [[], [1], [1], [1], [2]], regionOf: null,
};
const oob = { GER: [["infantry", 4]], ENG: [["infantry", 2]], FRA: [["infantry", 3]] };
const make = (seed = 3) => createGame({ map, states, start: { ...START, oob }, player: 0, graph, pgraph, seed });
const [GER, ENG, FRA] = [0, 1, 2];
const day = (g, n = 1) => { for (let i = 0; i < n; i++) g.clock.advanceHours(24); };

// ---- 1936: real navies in home waters ----
const g = make(), N = g.navy;
assert.ok(N, "a map with seas has navies");
const home = N.fleetsOf(ENG).find(f => f.name === "Home Fleet");
assert.ok(home && home.region === 1, "the Royal Navy sits in the North Sea");
assert.ok(N.shipStats(home).capitals >= 20, "15 battleships and 5 carriers");
assert.ok(N.fleetsOf(ENG).some(f => f.mission === "raid"), "submarines are kept apart, raiding");
assert.ok(N.strength(home) > N.strength(N.fleetsOf(GER)[0]) * 5, "the Royal Navy dwarfs the Kriegsmarine");

// ---- battle: the big fleet wins, the small one withdraws or sinks; the same seed gives the same battle ----
const battle = seed => {
  const b = make(seed), n = b.navy, sunk = [];
  n.on("battle", e => sunk.push(e));
  b.diplomacy.declare(GER, ENG);
  for (const f of n.fleets.filter(f => f.owner !== GER && f.owner !== ENG)) f.mission = "port";
  day(b, 20);
  return { b, n, sunk };
};
const one = battle(5), two = battle(5);
assert.ok(one.sunk.length, "a battle in the North Sea");
assert.deepStrictEqual(JSON.stringify(one.sunk), JSON.stringify(two.sunk), "deterministic per seed");
const gerLeft = one.n.fleetsOf(GER).filter(f => f.region === 1 && f.mission !== "port").length;
assert.strictEqual(gerLeft, 0, "the German fleet no longer holds the North Sea");
assert.ok(one.n.control(1, ENG) > 0.9, "Britain controls the North Sea");

// ---- destroyers counter submarines ----
{
  const b = make(), n = b.navy;
  n.fleets.length = 0;
  b.diplomacy.declare(GER, ENG);
  const subs = n.makeFleet(GER, 1, { submarine_0: 20 }, "U-boats"); subs.mission = "patrol";
  const dds = n.makeFleet(ENG, 1, { destroyer_0: 20 }, "Escorts");
  day(b, 5);
  const left = (f, k) => (n.fleets.includes(f) ? Object.entries(f.ships).reduce((a, [id, x]) => a + (id.startsWith(k) ? x : 0), 0) : 0);
  assert.ok(20 - left(subs, "submarine") > 20 - left(dds, "destroyer"), "the U-boats lose more to destroyers than they sink");
}

// ---- ships sunk by aircraft in a sea with no battle are still told (the statistics count them) ----
{
  const b = make(), n = b.navy, told = [];
  n.fleets.length = 0;
  b.diplomacy.declare(GER, ENG);
  const dds = n.makeFleet(ENG, 1, { destroyer_0: 20 }, "Escorts");
  n.on("airsunk", e => told.push(e));
  n.airStrike(1, GER, 500);
  assert.strictEqual(told.length, 1, "aircraft kills are told");
  const lost = Object.values(told[0].sunk[ENG]).reduce((a, x) => a + x, 0);
  assert.ok(lost > 0 && Math.abs(lost - (20 - (dds.ships.destroyer_0 || 0))) < 0.06, "exactly the ships the strike took");
}

// ---- landings need the sea; supply crosses safe seas ----
{
  const b = make(), n = b.navy, A = b.army;
  n.fleets.length = 0;
  b.diplomacy.declare(GER, ENG);
  const d = A.divisions.find(x => x.owner === GER && !x.train); d.train = 0;
  assert.ok(!A.order(d, 2).ok, "no landing in Britain without a fleet");
  n.makeFleet(ENG, 1, { battleship_0: 5, destroyer_0: 10 });
  const kms = n.makeFleet(GER, 1, { destroyer_0: 4 });
  assert.ok(!A.order(d, 2).ok, "nor while the Royal Navy holds the North Sea");
  n.fleets.splice(n.fleets.findIndex(f => f.owner === ENG), 1);
  const r = A.order(d, 2);
  assert.ok(r.ok && r.days >= 7, "with the sea held, a landing - planned for a week: " + JSON.stringify(r));
  // supply by sea: a division on the island colony is fed across a safe sea, and cut off when the enemy holds it
  const c = A.divisions.find(x => x.owner === GER && x !== d); A.place(c, 4);
  day(b, 8);
  assert.ok(A.supplyOf(c) > 0.3, "Heligoland is supplied across the sea: " + A.supplyOf(c));
  n.fleets.splice(n.fleets.indexOf(kms), 1);
  n.makeFleet(ENG, 2, { battleship_0: 5, destroyer_0: 10 });
  day(b, 8);
  assert.ok(A.supplyOf(c) < 0.3, "with the Royal Navy in the Atlantic, the colony is cut off: " + A.supplyOf(c));
}

// ---- new ships: built into the stockpile, launched into the fleet ----
{
  const b = make(), n = b.navy, before = n.shipStats(n.fleetsOf(GER).find(f => f.mission !== "raid")).ships;
  b.player.stockpile.destroyer_1 = 3;
  day(b, 32);
  assert.ok(n.shipStats(n.fleetsOf(GER).find(f => f.mission !== "raid")).ships >= before + 3, "three new destroyers join the fleet");
}

// A crowded home garrison distributes its surplus among allied supply districts.
{
  const map = {
    nations: [["United States", "#777", "USA"], ["United Kingdom", "#c33", "ENG"], ["Germany", "#555", "GER"]],
    info: [0, 1, 2].map(i => ({ capital: i + 1 })),
  };
  const states = ["USA", "ENG", "GER", "ENG"].map((owner, i) =>
    ({ owner, id: i + 1, name: owner + i, manpower: 10e6, mil: 12, civ: 5, vp: [[i + 1, 20]] }));
  const adj = [[], [], [4], [], [2]], coast = [false, true, true, true, true];
  const centre = [null, [0, 100], [1000, 100], [1100, 100], [1030, 100]];
  const graph = { adj, sea: adj.map(() => []), coast, centre, size: 4, dist: (a, b) => Math.abs(centre[a][0] - centre[b][0]) * 5 };
  const pgraph = { ...graph, provinces: true, state: [0, 1, 2, 3, 4], provsOf: [[], [1], [2], [3], [4]], main: [0, 1, 2, 3, 4],
    vp: [0, 20, 20, 20, 20], coastRegions: [[], [1], [2], [2], [2]], regions: [
      { name: "Western Sea", centre: [0, 50], adj: [2] }, { name: "Eastern Sea", centre: [1000, 50], adj: [1] },
    ] };
  const start = { ...START, oob: { USA: [["infantry", 34]], ENG: [["infantry", 4]], GER: [["infantry", 4]] } };
  const game = createGame({ map, states, graph, pgraph, start, player: 0, aiPlayer: true, seed: 3 });
  game.doAction({ type: "faction_join", target: "ENG" }, { root: 0 });
  for (const root of [0, 1]) game.doAction({ type: "war", target: "GER", separate: true }, { root });
  const staged = new Set();
  game.onDay(() => {
    for (const d of game.army.divisions.filter(d => d.owner === 0 && !d.train && (d.prov === 2 || d.prov === 4))) staged.add(d.prov);
  });
  day(game, 75);
  assert.deepStrictEqual([...staged].sort(), [2, 4], "surplus divisions ship to more than one allied supply district");
  assert.ok(game.army.divisions.filter(d => d.owner === 0 && d.prov === 1 && !d.train).length >= 2,
    "the capital keeps a garrison");
}

{
  const b = make(), n = b.navy;
  const escort = n.invasionFleet(ENG);
  n.requestLanding(ENG, 2);
  assert.deepStrictEqual(escort.path, [2], "the expedition immediately moves the escort into its theatre");
  escort.prog = 0.5;
  n.requestLanding(ENG, 2);
  assert.strictEqual(escort.prog, 0.5, "a repeated request preserves the escort's progress");
}

{
  const run = hold => {
    const date = { year: 1936, month: 1, day: 2, hour: 0 };
    const start = { ...START, date, oob, strategies: { ENG: [{ invade: ["FRA"], home: true, hold }] } };
    const dist = (a, b) => (a === 1 && b === 3) || (a === 3 && b === 1) ? 100 : 300;
    const b = createGame({ map, states, start, player: GER, graph: { ...graph, dist }, pgraph: { ...pgraph, dist } });
    const a = b.army;
    b.doAction({ type: "war", target: "GER", separate: true }, { root: ENG });
    a.tidyPeace();
    a.occupy(3, GER);
    for (const d of a.divisions.filter(d => d.owner === GER)) a.remove(d, "disband");
    b.navy.fleets.splice(0, b.navy.fleets.length, b.navy.invasionFleet(ENG));
    a.raise(ENG, "infantry", [2], 20);
    const day = Date.UTC(date.year, date.month - 1, date.day) / 86400000;
    a.load({ ...a.toSave(), expeditions: [[ENG, { base: 2, target: 1, region: 1, started: day - 70 }]] });
    const targets = [];
    a.on("battle", e => { if (e.type === "landing") targets.push(e.prov); });
    a.aiWar(ENG);
    return targets;
  };
  assert.deepStrictEqual(run(false), [1, 3]);
  assert.deepStrictEqual(run(true), [1], "a split wave respects the hold on occupied French beaches");
}

// ---- saves ----
{
  const b = make(), n = b.navy;
  n.order(n.fleetsOf(GER)[0], 2, "patrol");
  day(b, 3);
  const back = loadGame(b.serialize(), { map, states, graph, pgraph, starts: { 1936: { ...START, oob } } }).game;
  assert.strictEqual(back.navy.fleets.length, n.fleets.length);
  assert.deepStrictEqual(back.navy.fleetsOf(GER)[0].ships, n.fleetsOf(GER)[0].ships);
}
// ---- dockyards: built on coasts, and the only place ships are built ----
{
  const b = make();
  const hamburg = b.states[0];
  hamburg.dock = 0;
  for (const l of b.production.toSave().lines.filter(l => b.isShip(l.equipmentId))) b.removeLine(l.id);
  assert.ok(!b.addLine("destroyer_0").ok, "no dockyards, no destroyers");
  assert.ok(/dockyards/i.test(b.addLine("destroyer_0").why));
  const graphInland = { ...graph, coast: [false, false, true, true, true] };
  const inland = createGame({ map, states, start: { ...START, oob }, player: 0, graph: graphInland, pgraph: { ...pgraph, coast: graphInland.coast }, seed: 3 });
  assert.strictEqual(inland.canBuild("dock", 1), "Dockyards need a coast");
  hamburg.extraSlots = 30; // room to build
  assert.strictEqual(b.canBuild("dock", 1), null, "Hamburg is on the coast");
  hamburg.dock = 3;
  const mil0 = b.freeMil(GER);
  const r = b.addLine("destroyer_0", 2);
  assert.ok(r.ok, JSON.stringify(r));
  assert.strictEqual(b.freeDock(GER), 1, "the line runs on dockyards");
  assert.strictEqual(b.freeMil(GER), mil0, "not on armament works");
  b.player.stockpile = {};
  for (let i = 0; i < 400; i++) b.clock.advanceHours(24);
  const fleetShips = b.navy.fleetsOf(GER).reduce((a, f) => a + (f.ships.destroyer_0 || 0), 0);
  assert.ok(fleetShips > 12, "new destroyers came off the slipways and joined the fleet: " + fleetShips);
}
// ---- raiders: U-boats in Britain's waters sink its shipping and cost it output ----
{
  const b = make(), n = b.navy;
  n.fleets.length = 0;
  b.diplomacy.declare(GER, ENG);
  const cf0 = b.constructionFactories(ENG);
  const u = n.makeFleet(GER, 1, { submarine_0: 40 }, "U-boats"); u.mission = "raid";
  for (let i = 0; i < 40; i++) b.clock.advanceHours(24);
  assert.ok(n.tradeLoss(ENG) > 0.2, "raiders sink British shipping: " + n.tradeLoss(ENG));
  assert.ok(b.constructionFactories(ENG) < cf0, "and Britain builds less");
  n.makeFleet(ENG, 1, { destroyer_0: 60 }, "Escorts");
  for (let i = 0; i < 40; i++) b.clock.advanceHours(24);
  assert.ok(n.tradeLoss(ENG) < 0.2, "escorts bring the losses down: " + n.tradeLoss(ENG));
}
// ---- the computer's raiders: hunt off the enemy's coast, but not under a battle fleet that outguns them; refit when worn ----
{
  const raid = (homeFleet, org = 100) => {
    const b = createGame({ map, states, start: { ...START, oob }, player: ENG, graph, pgraph, seed: 3 }), n = b.navy;
    n.fleets.length = 0;
    b.diplomacy.declare(GER, ENG);
    const u = n.makeFleet(GER, 2, { submarine_0: 20 }, "U-boats"); u.mission = "raid"; u.org = org;
    if (homeFleet) n.makeFleet(ENG, 1, { battleship_0: 10, destroyer_0: 20 }, "Home Fleet").mission = "patrol";
    for (let i = 0; i < 35 && !u.path.length && u.region === 2 && u.mission === "raid"; i++) b.clock.advanceHours(24);
    return u;
  };
  const free = raid(false);
  assert.ok(free.region === 1 || free.path.at(-1) === 1, "with the sea clear, the U-boats head for Britain's coast");
  const watched = raid(true);
  assert.ok(watched.region === 2 && !watched.path.length, "under the Home Fleet's guns they stay out");
  const worn = raid(false, 30);
  assert.equal(worn.mission, "port", "a worn-out raider goes home to refit");
}

// ---- losses a ship type cannot cover fall on the next type; equal fleets lose equally ----
{
  const b = make(), n = b.navy, told = [];
  n.fleets.length = 0;
  b.diplomacy.declare(GER, ENG);
  const f = n.makeFleet(ENG, 1, { destroyer_0: 0.1, destroyer_1: 20 }, "Mixed");
  n.on("airsunk", e => told.push(e));
  n.airStrike(1, GER, 500);
  const sunk = told[0].sunk[ENG];
  assert.ok((sunk.destroyer_0 || 0) > 0.09 && (sunk.destroyer_1 || 0) > 0, "the old destroyer goes first and the rest of the loss falls on the newer ones");
  assert.ok(Math.abs((20.1 - ((f.ships.destroyer_0 || 0) + (f.ships.destroyer_1 || 0))) - (sunk.destroyer_0 + sunk.destroyer_1)) < 0.06, "nothing is lost on the way");
}
{
  const b = make(), n = b.navy;
  n.fleets.length = 0;
  b.diplomacy.declare(GER, ENG);
  const a = n.makeFleet(ENG, 1, { destroyer_0: 10 }, "One"), c = n.makeFleet(ENG, 1, { destroyer_0: 10 }, "Two");
  n.airStrike(1, GER, 30);
  assert.ok(a.ships.destroyer_0 < 10 && a.ships.destroyer_0 > 1, "some lost, not all");
  assert.ok(Math.abs(a.ships.destroyer_0 - c.ships.destroyer_0) < 1e-9, "two equal fleets lose the same");
}

console.log("navy tests passed");
