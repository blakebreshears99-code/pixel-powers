// The air war: wings over zones, who holds the sky, what it does below, bombing, range, saves.
// Run: node tests/air.test.js
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

// Germany (1, 2) and France (3, 4) in a line; zones: West (France), Rhine (2, 3), East (1); far away: Spain (5), in zone 4
const map = {
  nations: [["Germany", "#555", "GER"], ["France", "#36c", "FRA"], ["Spain", "#ca3", "SPR"]],
  info: [{ tag: "GER", ideology: "fascist", capital: 1 }, { tag: "FRA", ideology: "democratic", capital: 4 }, { tag: "SPR", ideology: "nonaligned", capital: 5 }],
};
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 9, mil: 9, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Rhineland", owner: "GER", manpower: 5e6, civ: 6, mil: 4, infra: 4 },
  { id: 3, name: "Lorraine", owner: "FRA", manpower: 3e6, civ: 4, mil: 5, infra: 4 },
  { id: 4, name: "Ile de France", owner: "FRA", manpower: 9e6, civ: 9, mil: 4, infra: 4, vp: [[4, 30]] },
  { id: 5, name: "Castile", owner: "SPR", manpower: 4e6, civ: 3, mil: 2, infra: 3, vp: [[5, 20]] },
];
const adj = [[], [2], [1, 3], [2, 4], [3], []];
const centre = [null, [300, 0], [200, 0], [100, 0], [0, 0], [-2000, 400]];
const graph = { adj, sea: adj.map(() => []), coast: adj.map(() => false), centre, dist: () => 300, size: 5 };
const pgraph = {
  ...graph, provinces: true, state: [0, 1, 2, 3, 4, 5], provsOf: [[], [1], [2], [3], [4], [5]], main: [0, 1, 2, 3, 4, 5], terrain: ["", "plains", "plains", "plains", "plains", "plains"],
  vp: [0, 30, 0, 0, 30, 20], regions: [], coastRegions: [], regionOf: null,
  zones: [{ name: "West", centre: [0, 0], provs: [4] }, { name: "Rhine", centre: [150, 0], provs: [2, 3] }, { name: "East", centre: [300, 0], provs: [1] }, { name: "Iberia", centre: [-2000, 400], provs: [5] }],
  zoneOf: [0, 3, 2, 2, 1, 4],
};
const oob = { GER: [["infantry", 4]], FRA: [["infantry", 4]], SPR: [["infantry", 1]] };
const make = (seed = 3) => createGame({ map, states: states.map(s => ({ ...s })), start: { ...START, oob }, player: 0, graph, pgraph, seed });
const [GER, FRA, SPR] = [0, 1, 2];
const day = (g, n = 1) => { for (let i = 0; i < n; i++) g.clock.advanceHours(24); };

// ---- 1936 air forces at home ----
const g = make(), A = g.air;
assert.ok(A, "a map with zones has an air war");
assert.ok(A.wingsOf(GER).some(w => w.type === "fighter" && w.zone === 3), "the Luftwaffe's fighters over Berlin");
assert.ok(A.wingsOf(FRA).length >= 2);

// ---- the sky: the bigger fighter force takes it, and the battles below feel it ----
{
  const b = make(), a = b.air;
  a.wings.length = 0;
  b.diplomacy.declare(GER, FRA);
  const ger = a.makeWing(GER, "fighter", 2, { fighter_1: 300 }), fra = a.makeWing(FRA, "fighter", 2, { fighter_0: 100 });
  assert.ok(a.superiority(2, GER) > 0.7, "300 modern fighters hold the sky over the Rhine: " + a.superiority(2, GER));
  day(b, 10);
  assert.ok(a.planes(fra) < 100 * 0.8 && a.planes(fra) / 100 < a.planes(ger) / 300, "the smaller force loses more");
  const m = a.battle(3, GER, FRA, 0, 0);
  assert.ok(m.att > 1 && m.def < 1, "attacking under our own sky: " + JSON.stringify(m));
  // dive bombers join the battle; anti-air blunts them and shoots some down
  const cas = a.makeWing(GER, "cas", 2, { cas_1: 100 }); a.order(cas, 2, "cas");
  const open = a.battle(3, GER, FRA, 0, 0).casOnDef, flak = a.battle(3, GER, FRA, 40, 0).casOnDef;
  assert.ok(open > 0 && flak < open, "dive bombers hit, less so against anti-air: " + open + " / " + flak);
  assert.ok(a.planes(cas) < 100, "and the guns shoot some down");
}

// ---- strategic bombing wrecks factories ----
{
  const b = make(), a = b.air;
  a.wings.length = 0;
  b.diplomacy.declare(GER, FRA);
  const lorraine = b.states[2], mil0 = lorraine.mil;
  const bmb = a.makeWing(GER, "bomber", 2, { bomber_1: 400 });
  a.refreshBases();
  assert.ok(a.order(bmb, 2, "bomb").ok);
  let hits = 0; a.on("bombed", e => { hits += e.hits.length; });
  day(b, 65);
  assert.ok(hits > 0 && lorraine.mil < mil0, "Lorraine's armament works are bombed: " + lorraine.mil + " of " + mil0);
}

// ---- range: no flying to Spain from the Rhine ----
{
  const b = make(), a = b.air;
  a.refreshBases();
  const w = a.wingsOf(GER)[0];
  const r = a.order(w, 4, "superiority");
  assert.ok(!r.ok && /range/i.test(r.why), JSON.stringify(r));
  assert.ok(!a.order(w, 2, "bomb").ok, "fighters don't bomb");
}

// ---- new planes from production join a wing ----
{
  const b = make(), a = b.air, n0 = a.wingsOf(GER).filter(w => w.type === "fighter").reduce((s, w) => s + a.planes(w), 0);
  b.player.stockpile.fighter_1 = 50;
  day(b, 32);
  const n1 = a.wingsOf(GER).filter(w => w.type === "fighter").reduce((s, w) => s + a.planes(w), 0);
  assert.ok(n1 >= n0 + 50, "fifty new fighters: " + n0 + " -> " + n1);
}

// ---- saves ----
{
  const b = make(), a = b.air;
  a.order(a.wingsOf(GER)[0], 2, "superiority");
  const back = loadGame(b.serialize(), { map, states: states.map(s => ({ ...s })), graph, pgraph, starts: { 1936: { ...START, oob } } }).game;
  assert.strictEqual(back.air.wings.length, a.wings.length);
  assert.strictEqual(back.air.wingsOf(GER)[0].zone, 2);
}
console.log("air tests passed");
