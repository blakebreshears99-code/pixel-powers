// Logistics and weather: railways, supply hubs, rivers, mud, snow and frost.
// Run: node tests/logistics.test.js
const assert = require("assert");
const { createGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");
const { createWeather } = require("../src/game/weather.js");

// Germany: a line of provinces 1..6 (one state each); a railway 1-2-3; the hub is Berlin (1); a great river between 4 and 5;
// Poland beyond (7). One air zone for the German west (1-3) and one for the east (4-7), up north at 52-55 N.
const names = ["Berlin", "Brandenburg", "Saxony", "Silesia", "Posen", "Pomerania", "Warsaw"];
const map = { nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"]], info: [{ tag: "GER", ideology: "fascist", capital: 1 }, { tag: "POL", capital: 7 }],
  width: 5760, height: 2240, pxPerDeg: 16, latTop: 80 };
const states = names.map((name, i) => ({ id: i + 1, name, owner: i < 6 ? "GER" : "POL", manpower: 2e6, civ: 2, mil: 2, infra: 3, vp: i === 0 ? [[1, 30]] : [] }));
const n = 7, adj = Array.from({ length: n + 1 }, () => []);
for (let i = 1; i < n; i++) { adj[i].push(i + 1); adj[i + 1].push(i); }
const centre = [null, ...Array.from({ length: n }, (_, i) => [3040 + i * 40, 420])]; // ~10-17 E, 54 N
const graph = { adj, sea: adj.map(() => []), coast: adj.map(() => false), centre, dist: () => 120, size: n };
const rail = new Uint8Array(n + 1); rail[1] = rail[2] = rail[3] = 2;
const rivers = new Map([[4 * 65536 + 5, 2]]);
const pgraph = {
  ...graph, provinces: true, state: [0, 1, 2, 3, 4, 5, 6, 7], provsOf: [[], [1], [2], [3], [4], [5], [6], [7]], main: [0, 1, 2, 3, 4, 5, 6, 7],
  terrain: ["", "plains", "plains", "plains", "plains", "plains", "plains", "plains"], vp: [0, 30, 0, 0, 0, 0, 0, 0], regions: [], coastRegions: [], regionOf: null,
  zones: [{ name: "West", centre: [3080, 420], provs: [1, 2, 3] }, { name: "East", centre: [3200, 420], provs: [4, 5, 6, 7] }], zoneOf: [0, 1, 1, 1, 2, 2, 2, 2],
  rail, hubs: [1], rivers, river: (a, b) => rivers.get(Math.min(a, b) * 65536 + Math.max(a, b)) || 0,
};
const oob = { GER: [["infantry", 6]], POL: [["infantry", 2]] };
const make = (date) => createGame({ map, states: states.map(s => ({ ...s })), start: { ...START, oob, ...(date ? { date } : {}) }, player: 0, graph, pgraph, seed: 7 });
const [GER, POL] = [0, 1];

// ---- railways: a train is quicker than marching ----
const g = make(), A = g.army, d = A.divisions.find(x => x.owner === GER);
assert.ok(A.travelDays(d, 1, 2) < A.travelDays(d, 3, 4) * 0.7, "by rail (1-2) faster than on foot (3-4)");

// ---- supply: full near the hub, thinner far away; the railway carries it further ----
assert.ok(A.logistics(GER, 1) === 1 && A.logistics(GER, 3) > 0.9, "Berlin and the railway: well supplied");
assert.ok(A.logistics(GER, 6) < A.logistics(GER, 3), "the far end of the road gets less");

// ---- rivers: attacking over a great river is hard ----
{
  const att = A.divisions.filter(x => x.owner === GER).slice(0, 2), def = A.divisions.filter(x => x.owner === POL);
  A.place(att[0], 4); A.place(att[1], 4);
  const over = A.estimate(att, def, 5);
  rivers.delete(4 * 65536 + 5); // the same attack with no river in the way
  const dry = A.estimate(att, def, 5);
  rivers.set(4 * 65536 + 5, 2);
  assert.ok(over < dry * 0.75, "over the river: " + over.toFixed(3) + " vs " + dry.toFixed(3));
}

// ---- weather: seasons, mud, snow; the same game has the same weather ----
{
  let day = { year: 1936, month: 1, day: 1 };
  const clock = { now: () => day };
  const lonLat = (x, y) => [x / 16 - 180, 80 - y / 16];
  const W1 = createWeather({ G: pgraph, clock, seed: 7, lonLat }), W2 = createWeather({ G: pgraph, clock, seed: 7, lonLat });
  const count = (W, month, test) => { let k = 0; for (let dd = 1; dd <= 28; dd++) { day = { year: 1937, month, day: dd }; if (test(W.today(2))) k++; } return k; };
  assert.ok(count(W1, 1, w => w.sky === "snow" || w.sky === "blizzard") > count(W1, 7, w => w.sky === "snow" || w.sky === "blizzard"), "more snow in January than July");
  assert.ok(count(W1, 4, w => w.mud) >= count(W1, 7, w => w.mud), "spring thaw: mud");
  assert.deepStrictEqual(Array.from({ length: 20 }, (_, i) => { day = { year: 1938, month: 3, day: i + 1 }; return W1.today(1).sky; }),
    Array.from({ length: 20 }, (_, i) => { day = { year: 1938, month: 3, day: i + 1 }; return W2.today(1).sky; }), "deterministic per seed");
  day = { year: 1937, month: 1, day: 10 };
  const w = W1.today(1);
  assert.ok(typeof W1.describe(w) === "string" && W1.air(1) <= 1 && W1.move(1) <= 1);
}

// ---- frost: a Russian winter costs men ----
{
  const cold = make({ year: 1937, month: 1, day: 1, hour: 0 });
  cold.army.bindWeather({ move: () => 1, attack: () => 1, cold: () => 0.003, air: () => 1, today: () => ({ sky: "blizzard", mud: false, t: -30 }) });
  const mild = make({ year: 1937, month: 1, day: 1, hour: 0 });
  mild.army.bindWeather({ move: () => 1, attack: () => 1, cold: () => 0, air: () => 1, today: () => ({ sky: "clear", mud: false, t: 5 }) });
  for (let i = 0; i < 10; i++) { cold.clock.advanceHours(24); mild.clock.advanceHours(24); }
  const lostToFrost = mild.army.manpowerFree(GER) - cold.army.manpowerFree(GER);
  assert.ok(lostToFrost > 100, "men lost to frost (replaced from the pool): " + Math.round(lostToFrost));
}
console.log("logistics tests passed");
