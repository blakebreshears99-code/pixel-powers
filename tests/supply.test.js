// Supply, HOI4-style: a cut-off division can still grab empty land, but gets no replacements and wastes away;
// over water a division can only ship to friendly ports (landings need a navy); the computer retakes its own land.
// Run: node tests/supply.test.js
const assert = require("assert");
const { createGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

const map = {
  nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"], ["Sweden", "#36c", "SWE"]],
  info: [{ tag: "GER", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "POL", stability: 0.5, capital: 4 }, { tag: "SWE", capital: 6 }],
};
// Brandenburg(1) - Silesia(2) - Poznan(3) - Warsaw(4); East Prussia(7) hangs off Poznan, with Masuria(5) beyond it.
// Svealand(6) is across the sea from Brandenburg.
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 6, mil: 8, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Silesia", owner: "GER", manpower: 5e6, civ: 4, mil: 4, infra: 4 },
  { id: 3, name: "Poznan", owner: "POL", manpower: 2e6, civ: 1, mil: 0, infra: 2 },
  { id: 4, name: "Warsaw", owner: "POL", manpower: 3e6, civ: 2, mil: 1, infra: 3, vp: [[2, 20]] },
  { id: 5, name: "Masuria", owner: "POL", manpower: 1e6, civ: 1, mil: 0, infra: 2 },
  { id: 6, name: "Svealand", owner: "SWE", manpower: 3e6, civ: 3, mil: 1, infra: 4 },
  { id: 7, name: "East Prussia", owner: "GER", manpower: 2e6, civ: 1, mil: 0, infra: 3 },
];
const links = [[1, 2], [2, 3], [3, 4], [3, 7], [7, 5]];
const adj = Array.from({ length: 8 }, () => []);
for (const [a, b] of links) { adj[a].push(b); adj[b].push(a); }
const sea = Array.from({ length: 8 }, () => []); sea[1].push(6); sea[6].push(1);
const graph = { adj, sea, coast: [false, true, false, false, false, false, true, false], centre: Array.from({ length: 8 }, (_, i) => [i * 40, 0]),
  dist: (a, b) => Math.max(40, Math.abs(a - b) * 200), size: 7 };
const oob = { GER: [["infantry", 2]], POL: [["infantry", 1]], SWE: [["infantry", 1]] };
const [GER, POL, SWE] = [0, 1, 2];
const day = g => g.clock.advanceHours(24);

// ---- a pocket: East Prussia is cut off once Poland holds Poznan and the war starts (no Polish army, to watch it alone) ----
const g = createGame({ map, states, start: { ...START, oob: { ...oob, POL: [] } }, player: GER, graph, seed: 3 }), A = g.army;
const d = A.recruit(GER, "infantry", 7).division; d.train = 0; d.org = A.stats(d).maxOrg;
g.diplomacy.declare(GER, POL);
assert.ok(g.atWarWith(GER, POL));
assert.ok(A.supplyOf(d) < 0.3, "no road home: out of supply");

// it can still take empty land next door (as in HOI4)
const men0 = d.men;
assert.ok(A.order(d, 5).ok, "a pocket may still move into enemy land");
for (let i = 0; i < 30 && A.ctrlOf(5) !== GER; i++) day(g);
assert.strictEqual(A.ctrlOf(5), GER, "the pocket grabs empty Masuria");

// but it wastes away: no replacements get through, men and equipment are lost every day
g.player.politicalPower = 0;
for (let i = 0; i < 20; i++) day(g);
assert.ok(d.men < men0 * 0.85, "a cut-off division loses men (" + Math.round(d.men) + " of " + men0 + ")");
let gone = false;
for (let i = 0; i < 200 && !gone; i++) { day(g); gone = !A.divisions.includes(d); }
assert.ok(gone, "left cut off long enough, it is destroyed");

// ---- landings need a navy: Sweden can't sail into German Brandenburg, but can ship to its own ports ----
const g2 = createGame({ map, states, start: { ...START, oob }, player: GER, graph, seed: 3 }), A2 = g2.army;
const swe = A2.divisions.find(x => x.owner === SWE); swe.train = 0;
g2.diplomacy.declare(GER, SWE);
assert.ok(!A2.order(swe, 1).ok, "no naval invasion without a fleet");
console.log("supply tests passed");
