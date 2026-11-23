// Campaign state checks for src/game/game.js. Run: node tests/game.test.js
const assert = require("assert");
const { loadGame } = require("../src/game/game.js");
const { createGame, SPEEDS } = require("../src/game/game.js");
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

// nations and their 1936 data: import info, then start-file overrides
assert.strictEqual(g.player.fullName, "German Reich");
assert.strictEqual(g.player.ideology, "fascist");
assert.strictEqual(g.player.stability, 0.7);
assert.strictEqual(g.player.laws.conscription, "limited", "start file sets German conscription");
assert.strictEqual(g.nations[1].laws.conscription, "volunteer", "default law for nations not in the start file");

// states attach to their owners; resources add up
assert.deepStrictEqual(g.player.states.map(s => s.name), ["Brandenburg", "Silesia"]);
const r = g.resources(0);
assert.strictEqual(r.civ, 7); assert.strictEqual(r.mil, 7);
assert.strictEqual(r.manpower, Math.round(11000000 * 0.025));

// time: paused does nothing; speed 1 = SPEEDS[1] game hours per real second; a day adds political power
assert.strictEqual(g.step(1), 0);
g.setPaused(false);
assert.strictEqual(g.step(1 / 4), Math.floor(SPEEDS[1] / 4));
const pp0 = g.player.politicalPower;
g.clock.advanceHours(24);
assert.ok(Math.abs(g.player.politicalPower - (pp0 + 2 + g.effects.totals.ppPerDay)) < 1e-9, "a day adds 2 political power plus bonuses (laws, spirits)");
// long frames are capped so a background tab never skips weeks
g.setSpeed(3);
g.setSpeed(5); assert.strictEqual(g.speed, 5, "32x is the top speed"); g.setSpeed(9); assert.strictEqual(g.speed, 5);
assert.ok(g.step(10) <= SPEEDS[5] * 0.25);

// maps without industry data fall back to an estimate
const g2 = createGame({ map, states: states.map(s => ({ ...s, civ: 0, mil: 0 })), start: START, player: 1,
  estimate: id => ({ civ: 9, mil: 4, population: 1e6 }) });
assert.strictEqual(g2.hasIndustry, false);
assert.strictEqual(g2.resources(1).civ, 9);

// construction: slots by state type, infra cap, completion adds the building
const big = createGame({ map, states: states.map(s => ({ ...s, category: "town", infra: 4 })), start: START, player: 0 });
const bb = big.states[0]; // Brandenburg: town = 4 slots, 9 used already
assert.strictEqual(big.canBuild("civ", 1), "No free building slots");
assert.strictEqual(big.canBuild("civ", 3), "Not your territory");
const roomy = createGame({ map, states: [{ id: 1, name: "Saxony", owner: "GER", manpower: 1e6, civ: 30, mil: 0, infra: 4, category: "megalopolis" },
  { id: 2, name: "X", owner: "GER", manpower: 1e6, civ: 0, mil: 0, infra: 4, category: "rural" }], start: START, player: 0 });
assert.ok(roomy.build("infra", 2).ok);
assert.strictEqual(roomy.canBuild("infra", 2), "Infrastructure is at maximum", "queued infra counts toward the cap");
assert.ok(roomy.build("civ", 2).ok);
let built = [];
roomy.onBuilt(d => built.push(d.type));
for (let d = 0; d < 300 && built.length < 2; d++) roomy.clock.advanceHours(24);
assert.deepStrictEqual(built.sort(), ["civ", "infra"]);
assert.strictEqual(roomy.states[1].civ, 1);
assert.strictEqual(roomy.states[1].infra, 5);
void bb;

// save -> load round trip keeps date, political power, buildings and the queue
roomy.build("mil", 1);
roomy.clock.advanceHours(24 * 10);
const text = roomy.serialize();
const { game: back, meta } = loadGame(text, { map, states: [{ id: 1, name: "Saxony", owner: "GER", manpower: 1e6, civ: 30, mil: 0, infra: 4, category: "megalopolis" },
  { id: 2, name: "X", owner: "GER", manpower: 1e6, civ: 0, mil: 0, infra: 4, category: "rural" }], starts: { 1936: START } });
assert.strictEqual(meta.tag, "GER");
assert.deepStrictEqual(back.clock.now(), roomy.clock.now());
assert.strictEqual(back.player.politicalPower, roomy.player.politicalPower);
assert.deepStrictEqual(back.states.map(s => [s.civ, s.mil, s.infra]), roomy.states.map(s => [s.civ, s.mil, s.infra]));
assert.deepStrictEqual(back.construction.list(), roomy.construction.list());
assert.throws(() => loadGame(text.replace('"start":"1936"', '"start":"1930"'), { map, states, starts: { 1936: START } }), /1930/);

// research: pre-1936 techs are done, a started tech finishes and its effects apply; it survives save/load
const r1 = createGame({ map, states, start: START, player: 0 });
assert.ok(r1.isResearched("inf_eq_0"), "1935 techs are researched at a 1936 start");
assert.ok(!r1.isResearched("inf_eq_1"));
assert.strictEqual(r1.startResearch("inf_eq_3").ok, false, "locked behind requirements");
assert.ok(r1.startResearch("inf_eq_1").ok);
assert.ok(r1.startResearch("construction_1").ok, "a second slot runs in parallel");
const cw0 = r1.effects.totals.civOutput;
let finished = [];
r1.onResearched(t => finished.push(t.id));
for (let d = 0; d < 200 && !finished.includes("inf_eq_1"); d++) r1.clock.advanceHours(24);
assert.ok(finished.includes("inf_eq_1"));
for (let d = 0; d < 200 && !finished.includes("construction_1"); d++) r1.clock.advanceHours(24);
assert.ok(r1.effects.totals.civOutput > cw0, "finished research adds its bonus");
r1.startResearch("art_1");
r1.clock.advanceHours(24 * 5);
const back2 = require("../src/game/game.js").loadGame(r1.serialize(), { map, states, starts: { 1936: START } }).game;
assert.ok(back2.isResearched("inf_eq_1"));
assert.deepStrictEqual(back2.research.active(), r1.research.active(), "laboratories keep their days left");

console.log("all tests passed");

// difficulty: bonuses go to the player (easy) or to every computer nation (hard)
const { DIFFICULTY } = require("../src/game/game.js");
const elite = createGame({ map, states, start: START, player: 0, difficulty: "elite" });
assert.ok(Math.abs(elite.effectsOf(1).totals.civOutput - createGame({ map, states, start: START, player: 0 }).effectsOf(1).totals.civOutput - DIFFICULTY.elite.ai.civOutput) < 1e-9);
assert.strictEqual(elite.effectsOf(0).totals.civOutput, createGame({ map, states, start: START, player: 0 }).effects.totals.civOutput, "the player gets nothing on elite");
const civilian = createGame({ map, states, start: START, player: 0, difficulty: "civilian" });
assert.ok(Math.abs(civilian.effects.totals.researchSpeed - createGame({ map, states, start: START, player: 0 }).effects.totals.researchSpeed - DIFFICULTY.civilian.player.researchSpeed) < 1e-9);
assert.strictEqual(createGame({ map, states, start: START, player: 0, difficulty: "nonsense" }).difficulty, "regular");
// the computer runs Poland: after a week it researches and builds; a save keeps both and the difficulty
const ai = createGame({ map, states: states.map(s => ({ ...s, category: "city", infra: 3 })), start: START, player: 0, difficulty: "veteran" });
for (let d = 0; d < 8; d++) ai.clock.advanceHours(24);
assert.strictEqual(ai.researchOf(1).active().length, ai.nations[1].researchSlots, "AI fills its laboratories");
assert.ok(ai.constructionOf(1).list().length >= 1, "AI queues construction");
assert.strictEqual(ai.constructionOf(0).list().length, 0, "the AI never touches the player's queue");
const aiBack = loadGame(ai.serialize(), { map, states: states.map(s => ({ ...s, category: "city", infra: 3 })), starts: { 1936: START } }).game;
assert.strictEqual(aiBack.difficulty, "veteran");
assert.deepStrictEqual(aiBack.researchOf(1).active(), ai.researchOf(1).active());
assert.deepStrictEqual(aiBack.constructionOf(1).list().map(p => [p.type, p.stateId, p.progress]), ai.constructionOf(1).list().map(p => [p.type, p.stateId, p.progress]));
console.log("difficulty + AI ok");
// custom difficulty: values clamped, unknown keys dropped, kept by a save
const cg = createGame({ map, states, start: START, player: 0, difficulty: "custom", custom: { player: { civOutput: 5, junk: 1 }, ai: { researchSpeed: -0.25 } } });
assert.deepStrictEqual(cg.level.player, { civOutput: 1 });
assert.deepStrictEqual(cg.level.ai, { researchSpeed: -0.25 });
const cBack = loadGame(cg.serialize(), { map, states, starts: { 1936: START } }).game;
assert.strictEqual(cBack.difficulty, "custom");
assert.deepStrictEqual(cBack.level.ai, { researchSpeed: -0.25 });
console.log("custom difficulty ok");
// a save refuses a different map (saves refer to nations and states by position)
{
  const g1 = createGame({ map, states, start: START, player: 0 });
  const swapped = { nations: [map.nations[1], map.nations[0]], info: [map.info[1], map.info[0]] };
  assert.throws(() => loadGame(g1.serialize(), { map: swapped, states, starts: { 1936: START } }), /different map/);
}
// bundled-map rows have names but no tags: the start file still applies (matched by name)
{
  const bundled = { nations: [["Germany", "#555"], ["Poland", "#c77"]] };
  const g = createGame({ map: bundled, states: states.map(s => ({ ...s, owner: s.owner === "GER" ? "Germany" : "Poland" })), start: START, player: 0 });
  assert.strictEqual(g.player.tag, "GER");
  assert.strictEqual(g.player.laws.conscription, "limited");
}
// stability modifiers reach resources(); the AI decides the same after a reload
{
  const c = createGame({ map, states, start: START, player: 0, difficulty: "civilian" });
  assert.ok(Math.abs(c.resources(0).stability - Math.min(1, c.player.stability + c.effects.totals.stability)) < 1e-9);
  const big = states.map(s => ({ ...s, category: "megalopolis", infra: 3, civ: 20 }));
  const a = createGame({ map, states: big, start: START, player: 0, aiPlayer: true });
  for (let d = 0; d < 120; d++) a.clock.advanceHours(24);
  const b = loadGame(a.serialize(), { map, states: big.map(s => ({ ...s })), starts: { 1936: START } }).game;
  // b continues a; compare b with a running on (a is the uninterrupted original)
  for (let d = 0; d < 200; d++) { a.clock.advanceHours(24); b.clock.advanceHours(24); }
  assert.deepStrictEqual(b.constructionOf(1).list().map(p => [p.type, p.stateId]), a.constructionOf(1).list().map(p => [p.type, p.stateId]), "AI decides the same after a reload");
}
console.log("map identity, bundled tags, stability, AI reload ok");
// secret uncapped speed: only via setSpeed(TURBO); runs whole days for ~30 ms per step
{
  const { TURBO } = require("../src/game/game.js");
  const t = createGame({ map, states, start: START, player: 0 });
  t.setSpeed(TURBO); t.setPaused(false);
  const h = t.step(0.016);
  assert.ok(h >= 24 * 5 && h % 24 === 0, "turbo advances many whole days per step (" + h / 24 + ")");
  console.log("turbo ok (" + h / 24 + " days in one step)");
}
// population grows every month at the nation's yearly rate; war slows it; saves keep it
{
  const pg = createGame({ map, states: states.map(s => ({ ...s })), start: { ...START, popGrowth: 0.012, nations: { GER: { popGrowth: 0.006 } } }, player: 0 });
  const p0 = pg.resources(0).population, q0 = pg.resources(1).population, m0 = pg.resources(0).manpower;
  for (let d = 0; d < 365; d++) pg.clock.advanceHours(24);
  const gGer = pg.resources(0).population / p0 - 1, gPol = pg.resources(1).population / q0 - 1;
  assert.ok(Math.abs(gGer - 0.006) < 0.001 && Math.abs(gPol - 0.012) < 0.001, "a year of growth: GER " + gGer.toFixed(4) + ", POL " + gPol.toFixed(4));
  assert.ok(pg.resources(0).manpower > m0, "more people, more recruits");
  pg.doAction({ type: "war", target: "POL" }, { root: 0 });
  assert.ok(pg.popRate(pg.nations[1]) < 0.012, "war slows growth");
  const pb = loadGame(pg.serialize(), { map, states: states.map(s => ({ ...s })), starts: { 1936: START } }).game;
  assert.strictEqual(pb.resources(0).population, pg.resources(0).population, "saved");
  console.log("population ok (GER +" + (gGer * 100).toFixed(2) + "%, POL +" + (gPol * 100).toFixed(2) + "% a year)");
}
