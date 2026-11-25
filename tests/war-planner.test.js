// World tension and the computer's own wars (src/game/diplomacy.js): without the historical AI a strong dictatorship
// justifies a war goal on a weak neighbour and declares when it is ready; wars raise tension; tension is saved.
// Run: node tests/war-planner.test.js
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

const map = {
  nations: [["Germany", "#555", "GER"], ["Czechoslovakia", "#57a", "CZE"], ["France", "#36c", "FRA"]],
  info: [{ tag: "GER", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "CZE", ideology: "democratic", capital: 3 },
    { tag: "FRA", ideology: "democratic", capital: 4 }],
};
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 9, mil: 9, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Bavaria", owner: "GER", manpower: 7e6, civ: 6, mil: 6, infra: 4 },
  { id: 3, name: "Bohemia", owner: "CZE", manpower: 4e6, civ: 2, mil: 1, infra: 3, vp: [[2, 20]] },
  { id: 4, name: "Ile de France", owner: "FRA", manpower: 9e6, civ: 9, mil: 4, infra: 4, vp: [[3, 30]] },
];
const links = [[1, 2], [2, 3], [1, 4]];
const adj = Array.from({ length: 5 }, () => []);
for (const [a, b] of links) { adj[a].push(b); adj[b].push(a); }
const graph = { adj, sea: Array.from({ length: 5 }, () => []), coast: [], centre: Array.from({ length: 5 }, (_, i) => [i * 40, 0]), dist: () => 200, size: 4 };
const oob = { GER: [["infantry_art", 14]], CZE: [["infantry", 2]], FRA: [["infantry", 2]] };
const [GER, CZE, FRA] = [0, 1, 2];
const make = historicalAI => createGame({ map, states, start: { ...START, history: [], oob }, player: GER, aiPlayer: true, graph, seed: 5, historicalAI });

// the planner picks the weak neighbour it can beat
let g = make(false), D = g.diplomacy;
assert.strictEqual(D.tension(), 0);
const t = D.warTarget(GER);
assert.ok(t, "a strong fascist Germany has a target");
assert.ok([CZE, FRA].includes(t.b));

// over a few years it justifies and declares; the war raises world tension
g.nations[GER].politicalPower = 500;
let started = false;
for (let day = 0; day < 365 * 3 && !started; day++) { g.clock.advanceHours(24); started = g.wars.some(w => w.attackers.has(GER)); }
assert.ok(started, "Germany starts a war of its own without the historical AI");
assert.ok(D.tension() > 0, "the war raised world tension");

// tension survives a save
const { game: h } = loadGame(g.serialize(), { map, states, graph, starts: { "1936": { ...START, history: [], oob } } });
assert.ok(Math.abs(h.diplomacy.tension() - D.tension()) < 0.2, "tension is saved");

// with the historical AI on, computer nations keep to history among themselves before the world war is over...
const k = make(true);
k.nations[GER].politicalPower = 500;
for (let day = 0; day < 365 * 2; day++) k.clock.advanceHours(24);
assert.ok(!k.wars.some(w => w.attackers.has(GER)), "history, not the planner, decides the 1936-45 wars");
// ...but a human player is fair game: Germany may plan a war on a player Czechoslovakia
const m = createGame({ map, states, start: { ...START, history: [], oob }, player: CZE, graph, seed: 5, historicalAI: true });
assert.strictEqual(m.diplomacy.warTarget(GER)?.b, CZE, "the computer may plan a war on the player even in a historical game");

console.log("war-planner: all checks passed");
