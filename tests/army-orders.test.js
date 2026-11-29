// Armies under generals and their orders: forming, the general's bonus, Hold, Defend line, Attack toward, Reserve,
// moving a division by hand, aggression, telegrams, saves (and old saves with front generals). Run: node tests/army-orders.test.js
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

const map = {
  nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"]],
  info: [{ tag: "GER", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "POL", stability: 0.5, capital: 4 }],
};
// a line of states: Brandenburg - Silesia - Poznan - Warsaw - Lublin
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 6, mil: 8, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Silesia", owner: "GER", manpower: 5e6, civ: 4, mil: 4, infra: 4 },
  { id: 3, name: "Poznan", owner: "POL", manpower: 2e6, civ: 1, mil: 0, infra: 2 },
  { id: 4, name: "Warsaw", owner: "POL", manpower: 3e6, civ: 2, mil: 1, infra: 3, vp: [[2, 20]] },
  { id: 5, name: "Lublin", owner: "POL", manpower: 2e6, civ: 1, mil: 0, infra: 2 },
];
const links = [[1, 2], [2, 3], [3, 4], [4, 5]];
const adj = Array.from({ length: 6 }, () => []);
for (const [a, b] of links) { adj[a].push(b); adj[b].push(a); }
const graph = { adj, sea: Array.from({ length: 6 }, () => []), coast: [false, false, false, false, false, false], centre: [null, [0, 0], [40, 0], [80, 0], [120, 0], [160, 0]],
  dist: (a, b) => Math.max(40, Math.abs(a - b) * 200), size: 5 };
const oob = { GER: [["infantry_art", 6]], POL: [["infantry", 2]] };
const starts = { "1936": { ...START, oob } };
const make = () => createGame({ map, states, start: { ...START, oob }, player: 0, graph, seed: 5 });
const days = (g, n) => { for (let i = 0; i < n; i++) g.clock.advanceHours(24); };
// a strong Germany: ten more well-equipped divisions
function strengthen(g) {
  const A = g.army;
  for (let i = 0; i < 10; i++) {
    const d = A.recruit(0, "infantry_art", 2).division; d.train = 0; d.org = A.stats(d).maxOrg;
    for (const [f, n] of Object.entries(A.TEMPLATES.infantry_art.need)) d.eq[f] = { [f === "infantry_equipment" ? "infantry_equipment_1" : "artillery_1"]: n };
    d._ver++;
  }
}
const ger = g => g.army.divisions.filter(d => d.owner === 0 && !d.train);

// ---- forming an army: 24 at most, named in turn, the general's skills for its divisions ----
{
  const g = make(), A = g.army;
  strengthen(g);
  const mine = ger(g);
  assert.strictEqual(mine.length, 16);
  assert.strictEqual(A.formArmy(0, []).ok, false, "an army needs divisions");
  const big = A.formArmy(0, Array.from({ length: 25 }, () => 0).map((_, k) => k).concat(mine.map(d => d.id)));
  assert.ok(big.ok, "unknown ids are ignored"); A.disbandArmy(big.army.id);
  const r = A.formArmy(0, mine.slice(0, 8).map(d => d.id), { gen: { id: "GER:r", name: "Rundstedt", atk: 4, def: 3 } });
  assert.ok(r.ok);
  const a1 = r.army;
  assert.strictEqual(a1.name, "1st Army");
  assert.strictEqual(a1.order, "hold", "a new army holds");
  assert.ok(mine.slice(0, 8).every(d => d.army === a1.id && A.armyOf(d) === a1));
  assert.deepStrictEqual([A.commanderOf(mine[0]).name, A.commanderOf(mine[0]).atk, A.commanderOf(mine[0]).def], ["Rundstedt", 4, 3], "the army's general commands its divisions");
  assert.strictEqual(A.commanderOf(mine[9]), null, "a division outside the army has no general");
  const a2 = A.formArmy(0, mine.slice(8, 12).map(d => d.id)).army;
  assert.strictEqual(a2.name, "2nd Army");
  assert.ok(A.setArmyGeneral(a2.id, { id: "GER:r", name: "Rundstedt", atk: 4, def: 3 }).ok);
  assert.strictEqual(a1.gen, null, "a general leads one army at a time");
  assert.ok(A.setArmyGeneral(a1.id, { id: "GER:b", name: "Bock", atk: 99, def: -2 }).ok);
  assert.deepStrictEqual([a1.gen.atk, a1.gen.def], [7, 0], "skills kept in range");
  // joining and leaving; the cap holds
  assert.ok(A.addToArmy(a2.id, [mine[12].id]).ok);
  assert.strictEqual(A.divsOfArmy(a2).length, 5);
  const many = []; for (let i = 0; i < 20; i++) { const d = A.recruit(0, "infantry", 1).division; d.train = 0; many.push(d.id); }
  assert.strictEqual(A.addToArmy(a2.id, many).ok, false, "no more than 24 in an army");
  assert.ok(A.leaveArmy([mine[12].id]).ok && !mine[12].army);
  // aggression: careful / balanced / all-out
  assert.ok(A.setArmyAggression(a1.id, 7).ok); assert.strictEqual(a1.aggr, 2);
  assert.ok(A.setArmyAggression(a1.id, -1).ok); assert.strictEqual(a1.aggr, 0);
  assert.deepStrictEqual(A.BOLDNESS, [1.6, 1.3, 1.05]);
  assert.strictEqual(A.setArmyOrder(a1.id, "charge").ok, false, "unknown orders are refused");
  assert.strictEqual(A.setArmyOrder(a1.id, "attack", 0).ok, false, "an attack needs a target");
}

// ---- war: Hold, Defend line, Reserve, Attack toward, a division moved by hand ----
{
  const g = make(), A = g.army;
  strengthen(g);
  for (const d of ger(g)) A.place(d, 1); // all in Brandenburg, away from the front
  const events = [];
  A.on("army", (a, type, where) => events.push([a.id, type, where]));
  const mine = ger(g);
  const def = A.formArmy(0, mine.slice(0, 4).map(d => d.id)).army;
  const atk = A.formArmy(0, mine.slice(4, 16).map(d => d.id), { gen: { id: "GER:g", name: "Guderian", atk: 5, def: 2 } }).army;
  g.doAction({ type: "war", target: "POL" }, { root: 0 });
  assert.ok(g.atWarWith(0, 1));
  // Hold: they stay where they are
  days(g, 2);
  assert.ok(A.divsOfArmy(def).every(d => d.prov === 1 && !d.path.length), "a holding army stays put");
  // Attack toward Warsaw (the general pushes there) and, beside it, Defend line: to the border with Poland (Silesia)
  assert.strictEqual(A.setArmyOrder(atk.id, "attack", 4).ok, true);
  assert.strictEqual(atk.target, 4);
  assert.ok(A.setArmyOrder(def.id, "defend").ok);
  days(g, 10);
  assert.ok(A.divsOfArmy(def).every(d => d.prov === 2), "the army spreads along the front: Silesia (" + A.divsOfArmy(def).map(d => d.prov) + ")");
  assert.strictEqual(A.armyStatus(def).order, "defend");
  let taken = false;
  for (let day = 0; day < 120 && !taken && g.atWarWith(0, 1); day++) { days(g, 1); taken = events.some(([id, type, where]) => id === atk.id && type === "taken" && where === 4); }
  assert.strictEqual(A.provCtrl(3), 0, "Poznan fell on the way");
  assert.ok(taken, "the attack reached Warsaw: " + JSON.stringify(events));
  assert.strictEqual(atk.order, "defend", "the objective taken, the army holds it");
  assert.strictEqual(atk.at, 4);
  // Reserve: back behind the line
  assert.ok(A.setArmyOrder(def.id, "reserve").ok);
  days(g, 10);
  const rs = A.divsOfArmy(def).map(d => d.prov);
  assert.ok(new Set(rs).size === 1 && A.provCtrl(rs[0]) === 0, "the reserve gathers in one place behind the line (" + rs + ", post " + def.post + ")");
  // a division moved by hand carries out the move, then returns to its army's order
  const hand = A.divsOfArmy(def)[0], dest = hand.prov === 1 ? 2 : 1;
  assert.ok(A.order(hand, dest).ok); hand.manual = true;
  days(g, 2);
  assert.ok(hand.path.length || hand.prov === dest, "the hand-given move is carried out, not overridden");
  days(g, 12);
  assert.strictEqual(hand.manual, false, "done, it is back under the army's orders");
  // attacking your own land: the army goes there and defends
  assert.strictEqual(A.setArmyOrder(def.id, "attack", 1).order, "defend");
}

// ---- a stalled attack, and the army holding still when ordered ----
{
  const g = make(), A = g.army;
  const events = [];
  A.on("army", (a, type) => events.push(type));
  for (const d of ger(g)) A.place(d, 1);
  const a = A.formArmy(0, ger(g).slice(0, 2).map(d => d.id)).army;
  g.doAction({ type: "war", target: "POL" }, { root: 0 });
  // two weak divisions against a dug-in Poland: careful, they never get the edge they want
  A.raise(1, "infantry_art", [3], 10);
  for (const d of A.divisions.filter(x => x.owner === 1)) A.place(d, 3);
  A.setArmyAggression(a.id, 0);
  A.setArmyOrder(a.id, "attack", 4);
  days(g, 45);
  assert.ok(g.atWarWith(0, 1), "still at war");
  assert.ok(events.includes("stalled"), "a stalled attack is reported: " + events);
  assert.strictEqual(A.armyStatus(a).trend === "stalled" || A.armyStatus(a).battles > 0, true);
  // Hold calls the attack off at once
  A.setArmyOrder(a.id, "hold");
  assert.ok(A.divsOfArmy(a).every(d => !d.path.length || d.retreat), "holding: no marches");
}

// ---- saves keep the armies, their orders and who belongs to them ----
{
  const g = make(), A = g.army;
  strengthen(g);
  const mine = ger(g);
  const a = A.formArmy(0, mine.slice(0, 5).map(d => d.id), { gen: { id: "GER:m", name: "Manstein", atk: 5, def: 4 } }).army;
  A.setArmyAggression(a.id, 2);
  A.setArmyOrder(a.id, "attack", 3);
  mine[1].manual = true;
  const back = loadGame(g.serialize(), { map, states, graph, starts }).game.army;
  const b = back.armiesOf(0)[0];
  assert.ok(b, "the army is saved");
  assert.deepStrictEqual([b.name, b.gen.name, b.gen.atk, b.order, b.target, b.aggr], ["1st Army", "Manstein", 5, "attack", 3, 2]);
  assert.strictEqual(back.divsOfArmy(b).length, 5, "with its divisions");
  assert.strictEqual(back.byId(mine[1].id).manual, true, "a hand-given move is remembered");
  assert.strictEqual(back.commanderOf(back.byId(mine[0].id)).name, "Manstein");
  const c = back.formArmy(0, [mine[7].id]).army;
  assert.ok(c.id !== b.id && c.name === "2nd Army", "new armies after a load get new numbers");

  // an old save (before armies) with a general named to a front: he leads an army of the divisions there
  const old = make();
  strengthen(old);
  old.army.setCommander(0, 0, { id: "GER:k", name: "Kluge", atk: 3, def: 3 });
  const parsed = JSON.parse(old.serialize());
  delete parsed.state.army.armies; delete parsed.state.army.armySeq;
  parsed.state.army.divs = parsed.state.army.divs.map(row => row.slice(0, 19));
  const conv = loadGame(JSON.stringify(parsed), { map, states, graph, starts }).game.army;
  const k = conv.armiesOf(0)[0];
  assert.ok(k && k.gen.name === "Kluge", "the front's general leads an army");
  assert.strictEqual(conv.divsOfArmy(k).length, 16, "of the divisions on his front");
  assert.strictEqual(k.order, "defend");
  assert.strictEqual(conv.commandsOf(0).size, 0, "and no longer the front");
}

// ---- the computer's countries never form armies ----
{
  const g = createGame({ map, states, start: { ...START, oob }, player: 0, graph, seed: 5, aiPlayer: true });
  g.doAction({ type: "war", target: "POL" }, { root: 0 });
  days(g, 30);
  assert.strictEqual(g.army.armies.length, 0);
}
console.log("army orders tests passed");
