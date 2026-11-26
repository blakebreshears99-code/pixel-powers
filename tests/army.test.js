// Armies: equipment (old and new models side by side), reinforcement, upgrades, recruiting, movement,
// battles, occupation, surrender, saves. Run: node tests/army.test.js
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

const map = {
  nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"], ["Sweden", "#36c", "SWE"]],
  info: [{ tag: "GER", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "POL", stability: 0.5, capital: 4 }, { tag: "SWE", capital: 6 }],
};
// a line of states: Brandenburg - Silesia - Poznan - Warsaw - Lublin, and Sweden off to the side
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 6, mil: 8, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Silesia", owner: "GER", manpower: 5e6, civ: 4, mil: 4, infra: 4 },
  { id: 3, name: "Poznan", owner: "POL", manpower: 2e6, civ: 1, mil: 0, infra: 2 },
  { id: 4, name: "Warsaw", owner: "POL", manpower: 3e6, civ: 2, mil: 1, infra: 3, vp: [[2, 20]] },
  { id: 5, name: "Lublin", owner: "POL", manpower: 2e6, civ: 1, mil: 0, infra: 2 },
  { id: 6, name: "Svealand", owner: "SWE", manpower: 3e6, civ: 3, mil: 1, infra: 4 },
];
const links = [[1, 2], [2, 3], [3, 4], [4, 5]];
const adj = Array.from({ length: 7 }, () => []);
for (const [a, b] of links) { adj[a].push(b); adj[b].push(a); }
const graph = { adj, sea: Array.from({ length: 7 }, () => []), coast: [false, true, false, false, false, false, true], centre: [null, [0, 0], [40, 0], [80, 0], [120, 0], [160, 0], [0, -80]],
  dist: (a, b) => Math.max(40, Math.abs(a - b) * 200), size: 6 };
const oob = { GER: [["infantry_art", 6]], POL: [["infantry", 2]], SWE: [["infantry", 1]] };
const make = (world = states) => createGame({ map, states: world, start: { ...START, oob }, player: 0, graph, seed: 5 });

// ---- 1936 deployment: every division placed, fully equipped with the best model researched before 1936 ----
const g = make(), A = g.army;
const ger = A.divisions.filter(d => d.owner === 0), pol = A.divisions.filter(d => d.owner === 1);
assert.strictEqual(ger.length, 6); assert.strictEqual(pol.length, 2);
assert.ok(ger.every(d => d.prov === 1 || d.prov === 2), "German divisions stand in Germany");
const d0 = ger[0];
assert.deepStrictEqual(A.equipmentOf(d0).infantry_equipment.models, [["infantry_equipment_0", 900]], "1936: everyone fights with the M1918 rifle");
assert.ok(A.fillOf(d0) === 1);
assert.ok(g.player.stockpile.infantry_equipment_0 > 0, "a reserve in the depots");

// ---- old and new side by side: stats are the average of what the division holds ----
const s0 = A.stats(d0).soft;
d0.eq.infantry_equipment = { infantry_equipment_0: 450, infantry_equipment_1: 450 }; d0._ver++;
const sMix = A.stats(d0).soft;
d0.eq.infantry_equipment = { infantry_equipment_1: 900 }; d0._ver++;
const sNew = A.stats(d0).soft;
assert.ok(s0 < sMix && sMix < sNew, "half new rifles: between all-old and all-new (" + s0 + " < " + sMix + " < " + sNew + ")");
assert.deepStrictEqual(A.equipmentOf({ ...d0, eq: { infantry_equipment: { infantry_equipment_0: 300, infantry_equipment_1: 600 }, artillery: d0.eq.artillery } }).infantry_equipment.models.map(m => m[0]),
  ["infantry_equipment_1", "infantry_equipment_0"], "models listed newest first");
// missing equipment weakens it
d0.eq.infantry_equipment = { infantry_equipment_0: 450 }; d0._ver++;
assert.ok(A.stats(d0).soft < s0, "half the rifles, less firepower");

// ---- reinforcement: newest first, the old ones when the new run out ----
const st = g.player.stockpile;
for (const k of Object.keys(st)) st[k] = 0;
st.infantry_equipment_1 = 100; st.infantry_equipment_0 = 1000;
for (let i = 0; i < 10; i++) g.clock.advanceHours(24);
const held = d0.eq.infantry_equipment;
assert.ok(Math.round(held.infantry_equipment_1) === 100, "took every new rifle first");
assert.ok(Math.round(held.infantry_equipment_0 + held.infantry_equipment_1) === 900, "then filled up with old ones");

// ---- upgrades: a full division swaps its oldest models for newer ones in the stockpile, handing the old back ----
st.infantry_equipment_2 = 5000;
const old0 = held.infantry_equipment_0, stockOld = st.infantry_equipment_0;
for (let i = 0; i < 5; i++) g.clock.advanceHours(24);
assert.ok((held.infantry_equipment_2 || 0) > 0, "new M1939 rifles arrive");
assert.ok((held.infantry_equipment_0 || 0) < old0, "the oldest go first");
assert.ok(st.infantry_equipment_0 > stockOld - 1, "old rifles go back to the depot");
assert.ok(Math.abs(Object.values(held).reduce((a, b) => a + b, 0) - 900) < 0.01, "still 900 rifles in all");

// ---- recruiting: manpower and 60 days of training ----
const free0 = A.manpowerFree(0);
const r = A.recruit(0, "infantry", 1);
assert.ok(r.ok);
assert.strictEqual(Math.round(free0 - A.manpowerFree(0)), 9000, "9 battalions of 1000 men");
assert.ok(!A.recruit(0, "infantry", 3).ok, "not in someone else's state");
assert.ok(!A.order(r.division, 2).ok, "a division in training can't move");

// A wartime draft can train with a real equipment reserve even if the field army is short.
{
  const game = make(), army = game.army, stock = game.player.stockpile;
  game.wars.push({ attackers: new Set([0]), defenders: new Set([1]), start: game.clock.now() });
  const field = army.divisions.filter(d => d.owner === 0);
  for (const d of field.slice(2)) army.disband(d);
  assert.ok(army.recruitTarget(0, true) > 2, "the weakened army has a recruiting need");
  for (const d of field.slice(0, 2)) {
    d.eq.infantry_equipment.infantry_equipment_0 = 540; d._ver++;
  }
  for (const id of Object.keys(stock)) stock[id] = 0;
  stock.infantry_equipment_0 = 440;
  army.aiRecruit(0, true);
  assert.strictEqual(army.divisions.filter(d => d.owner === 0 && d.train).length, 0);
  stock.infantry_equipment_0 = 800;
  army.aiRecruit(0, true);
  const trainees = army.divisions.filter(d => d.owner === 0 && d.train);
  assert.strictEqual(trainees.length, 1, "each recruit needs its own equipment allocation");
  assert.strictEqual(army.equipmentOf(trainees[0]).infantry_equipment.have, 800);
  assert.strictEqual(stock.infantry_equipment_0, 0);
}

// ---- movement: own land yes, neutral land no ----
{
  const fortified = [{ ...states[0], fort: 2, coastalFort: 2, extraSlots: 20 }, ...states.slice(1)];
  const game = make(fortified), army = game.army;
  const estimate = (g, from, owner) => {
    const a = g.army;
    const attacker = a.divisions.find(d => d.owner === owner), defender = a.divisions.find(d => d.owner === 0);
    a.place(attacker, from);
    a.place(defender, 1);
    return a.estimate([attacker], [defender], 1);
  };
  const open = make();
  assert.ok(estimate(game, 2, 1) <= 0.7 * estimate(open, 2, 1) * (1 + 1e-9), "level two land forts reduce attack by 30%"); // (exactly 30%: allow for rounding)
  assert.ok(estimate(game, 6, 2) <= 0.7 * estimate(open, 6, 2) * (1 + 1e-9), "level two coastal forts reduce amphibious attack by 30%");

  for (let level = 2; level < 10; level++) assert.ok(game.build("fort", 1).ok);
  assert.ok(!game.build("fort", 1).ok, "pending levels count against the limit");
  assert.ok(!game.build("coastalFort", 2).ok, "coastal forts cannot be queued inland");
  assert.ok(game.build("coastalFort", 1).ok);
  const network = game.build("stronghold", 1);
  assert.ok(network.ok && !game.build("stronghold", 1).ok, "one network per state");
  const restored = loadGame(game.serialize(), { map, states: fortified, graph, starts: { "1936": { ...START, oob } } }).game;
  assert.deepStrictEqual(restored.construction.list(), game.construction.list());
  assert.strictEqual(restored.fortLevel("fort", 1), 2);
  assert.strictEqual(restored.fortLevel("coastalFort", 1), 2);
  restored.clock.advanceHours(1100 * 24);
  assert.strictEqual(restored.fortLevel("fort", 1), 10);
  assert.strictEqual(restored.fortLevel("coastalFort", 1), 3);
  assert.strictEqual(restored.fortCap(restored.states[0]), 12);
  assert.strictEqual(restored.buildSpeed(0, restored.build("fort", 1).project), 1.1);

  const legacy = JSON.parse(game.serialize());
  delete legacy.state.forts;
  legacy.state.states[0][7] = 3;
  legacy.state.states[0][8] = 1;
  legacy.state.construction = [
    { id: 1, type: "fort", stateId: 1, progress: 320 },
    { id: 2, type: "fort", stateId: 1, progress: 0 },
  ];
  const migrated = loadGame(JSON.stringify(legacy), { map, states, graph, starts: { "1936": { ...START, oob } } }).game;
  assert.strictEqual(migrated.fortLevel("fort", 1), 3);
  assert.strictEqual(migrated.fortLevel("coastalFort", 1), 1);
  assert.deepStrictEqual(migrated.construction.list().map(p => [p.province, p.level, p.progress]), [[1, 3, 320], [1, 4, 0]]);
  migrated.construction.remove(1);
  assert.strictEqual(migrated.construction.list()[0].level, 3, "cancelling a level reprices subsequent fort orders");
}

const mover = ger.find(d => d.prov === 1);
assert.ok(A.order(mover, 2).ok);
assert.ok(!A.order(ger[1], 3).ok, "Poland is neutral: no way in");
assert.ok(!A.order(ger[1], 6).ok, "nor Sweden (no road, and not friendly)");

{
  const game = make(), army = game.army;
  game.doAction({ type: "war", target: "POL" }, { root: 0 });
  for (const d of army.divisions.filter(d => d.owner === 0)) army.place(d, 2);
  for (const d of army.divisions.filter(d => d.owner === 1)) army.remove(d, "disband");
  army.aiWar(0);
  assert.ok(army.divisions.every(d => !d.path.includes(3)), "a new front assembles before attacking");
  const restored = loadGame(game.serialize(), { map, states, graph, starts: { "1936": { ...START, oob } } }).game;
  restored.clock.advanceHours(6 * 24);
  restored.army.aiWar(0);
  assert.ok(restored.army.divisions.every(d => !d.path.includes(3)), "the army holds during preparation");
  restored.clock.advanceHours(24);
  restored.army.aiWar(0);
  assert.ok(restored.army.divisions.some(d => d.path.includes(3)), "prepared divisions can advance after reload");
}

// ---- war: the attack, the battle, occupation, surrender ----
const w = make(), WA = w.army;
// a strong Germany: more divisions on the border
for (let i = 0; i < 10; i++) { const d = WA.recruit(0, "infantry_art", 2).division; d.train = 0; d.org = WA.stats(d).maxOrg; for (const [f, n] of Object.entries(WA.TEMPLATES.infantry_art.need)) d.eq[f] = { [f === "infantry_equipment" ? "infantry_equipment_1" : "artillery_1"]: n }; d._ver++; }
w.doAction({ type: "war", target: "POL" }, { root: 0 });
assert.ok(w.atWarWith(0, 1));
for (const d of WA.divisions.filter(x => x.owner === 0)) d.auto = true; // the generals run Germany's army
let battleSeen = false, capitulated = null;
w.onDiplomacy(e => { if (e.type === "capitulate") capitulated = e; });
for (let day = 0; day < 240 && !capitulated; day++) { w.clock.advanceHours(24); if (WA.battles.size) battleSeen = true; }
assert.ok(battleSeen, "a battle was fought");
assert.ok(capitulated, "Poland capitulated");
// the player won: a peace conference; Germany took all of it, so its share covers every state left
assert.ok(w.conference && w.conference.loser === 1, "a peace conference for Poland");
assert.ok(w.settlePeace({ take: w.conference.states }).ok);
assert.strictEqual(w.nations[1].states.length, 0, "Poland is gone");
assert.ok(w.states.slice(2, 5).every(s => s.owner === 0 && s.core === 1), "its land is German, but not core");
assert.ok(!w.atWarWith(0, 1), "the war is over");
assert.ok(w.resources(0).civ < 6 + 4 + 4, "conquered factories only count in part");

// ---- saves keep the army ----
const text = w.serialize();
const { game: back } = loadGame(text, { map, states, graph, starts: { "1936": { ...START, oob } } });
assert.strictEqual(back.army.divisions.length, WA.divisions.length);
const a1 = WA.divisions[0], b1 = back.army.byId(a1.id);
assert.strictEqual(b1.prov, a1.prov); assert.strictEqual(b1.name, a1.name);
assert.deepStrictEqual(Object.keys(b1.eq.infantry_equipment).sort(), Object.keys(a1.eq.infantry_equipment).filter(k => a1.eq.infantry_equipment[k] >= 0.05).sort());
assert.strictEqual(back.states[2].core, 1);

console.log("army tests passed");
