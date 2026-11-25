"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createGame } = require("../src/game/game.js");
const start = require("../src/game/start1936.js");

function makeFrontGame({ wide = true, manpower = 3e6, divisions = 0, focusData, armyType = "infantry" } = {}) {
  const map = {
    nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"]],
    info: [{ capital: 1 }, { capital: 7 }],
  };
  const states = ["Capital", "Front North", "Front Center", "Front South", "Depot", "Polish Border", "Warsaw"].map((name, i) => ({
    id: i + 1, name, owner: i < 5 ? "GER" : "POL", manpower, mil: 8, civ: 2,
  }));
  const adj = [[], [5], [5, 6], [5], [5], [1, 2, 3, 4], [2, 7], [6]];
  if (wide) for (const p of [3, 4]) { adj[p].push(6); adj[6].push(p); }
  const graph = {
    adj, sea: adj.map(() => []), coast: adj.map(() => false),
    centre: adj.map((_, i) => [i, 0]), dist: (a, b) => Math.max(1, Math.abs(a - b)) * 40, size: 7,
    rail: [0, 0, 0, 0, 0, 1, 0, 0],
  };
  const oob = { GER: [[armyType, divisions]], POL: [["infantry", 2]] };
  const g = createGame({ map, states, graph, start: { ...start, oob, history: [] }, focusData, player: 0, aiPlayer: true, seed: 1 });
  const declare = () => g.doAction({ type: "war", target: "POL", separate: true }, { root: 0 });
  return { g, army: g.army, declare };
}

test("equal industry requests more divisions for a wider contested front", () => {
  const wide = makeFrontGame(), narrow = makeFrontGame({ wide: false });
  wide.declare(); narrow.declare();
  assert.equal(wide.g.resources(0).mil, narrow.g.resources(0).mil);
  assert.ok(wide.army.recruitTarget(0, true) >= 1.5 * narrow.army.recruitTarget(0, true));
});

test("planned wars and enemy forces increase recruiting demand", () => {
  const { army, declare } = makeFrontGame();
  const peace = army.recruitTarget(0, true);
  army.bindDiplomacy(() => false, id => id === 0 ? [1] : []);
  const planned = army.recruitTarget(0, true);
  assert.ok(planned > peace);
  declare();
  const fighting = army.recruitTarget(0, true);
  army.raise(1, "infantry", [6], 12);
  assert.ok(army.recruitTarget(0, true) > fighting);
});

test("the monthly draft leaves manpower for reinforcing the field army", () => {
  const { g, army, declare } = makeFrontGame({ manpower: 25000 });
  declare();
  g.player.stockpile.infantry_equipment_0 = 10000;
  army.aiRecruit(0, true);
  assert.equal(army.divisions.filter(d => d.owner === 0).length, 0);
});

test("the rear reserve routes a division into a gap on the front", () => {
  const { army, declare } = makeFrontGame({ divisions: 12 });
  declare();
  const german = army.divisions.filter(d => d.owner === 0);
  const [reserve, capital, ...line] = german;
  army.place(reserve, 5);
  army.place(capital, 1);
  for (const [i, d] of line.entries()) army.place(d, i < 5 ? 2 : 3);
  army.aiWar(0, 1.3);
  assert.equal(reserve.path.at(-1), 4);
});

test("the army guards a distant fallback capital after the original capital falls", () => {
  const { g, army, declare } = makeFrontGame({ wide: false, divisions: 3 });
  g.states[2].manpower *= 2;
  army.graph.dist = (a, b) => Math.abs(a - b) * 400;
  const [front, guard, reserve] = army.divisions.filter(d => d.owner === 0);
  army.place(front, 2);
  army.place(guard, 4);
  army.place(reserve, 5);

  declare();
  army.occupyProv(1, 1);
  assert.equal(army.capitalNow(0), 3);
  army.aiWar(0);
  assert.equal(guard.path.at(-1), 3);
});

test("a strategic ally's shared front draws troops and raises recruitment demand", () => {
  const map = {
    nations: [["Germany", "#555", "GER"], ["Romania", "#c77", "ROM"], ["Soviet Union", "#766", "SOV"]],
    info: [{ capital: 1 }, { capital: 2 }, { capital: 7 }],
  };
  const states = ["GER", "ROM", "ROM", "ROM", "ROM", "ROM", "SOV"].map((owner, i) => ({
    owner, id: i + 1, name: owner + i, manpower: 3e6, mil: 8, civ: 2,
  }));
  const adj = [[], [2], [1, 3, 4, 5, 6], [2, 7], [2, 7], [2, 7], [2, 7], [3, 4, 5, 6]];
  const graph = {
    adj, sea: adj.map(() => []), coast: adj.map(() => false), size: 7,
    centre: adj.map((_, i) => [i, 0]), dist: (a, b) => Math.abs(a - b) * 40,
  };
  const run = support => {
    const historical = { ...start, nations: { GER: { ai: { supportFronts: { ROM: support } } } },
      oob: { GER: [["infantry", 12]] }, history: [] };
    const g = createGame({ map, states, graph, start: historical, player: 0, aiPlayer: true });
    g.doAction({ type: "war", target: "SOV", separate: true }, { root: 0 });
    g.doAction({ type: "war", target: "SOV", support: "GER" }, { root: 1 });
    g.army.tidyPeace();
    g.army.aiWar(0);
    return {
      demand: g.army.recruitTarget(0, true),
      deployed: g.army.divisions.filter(d => d.owner === 0 && d.path.at(-1) >= 3).length,
    };
  };
  const unsupported = run(0), supported = run(0.25);
  assert.equal(unsupported.deployed, 0);
  assert.ok(supported.deployed >= 3, JSON.stringify({ supported, unsupported }));
  assert.ok(supported.demand > unsupported.demand);
});

test("a draft uses affordable roles and falls back to infantry without tank stock", () => {
  const { g, army, declare } = makeFrontGame();
  declare();
  for (const id of Object.keys(g.player.stockpile)) g.player.stockpile[id] = 0;
  g.player.stockpile.infantry_equipment_0 = 20000;
  army.aiRecruit(0, true);
  const drafted = army.divisions.filter(d => d.owner === 0);
  assert.ok(drafted.some(d => d.tpl === "infantry"));
  assert.ok(drafted.every(d => ["garrison_basic", "infantry", "reserve_infantry"].includes(d.tpl)));
});

test("a rear armoured division upgrades to a researched mobile template using depot stock", () => {
  const focusData = { trees: { GER: [
    { id: "tank_research", x: 0, y: 0, name: "Tank research", days: 2, reward: { tech: ["mt_1", "motorised"] } },
  ] } };
  const { g, army } = makeFrontGame({ divisions: 1, armyType: "light_armor", focusData });
  const armour = army.divisions.find(d => d.owner === 0);
  assert.ok(g.startFocus("tank_research", 0).ok);
  for (let i = 0; i < 2; i++) g.clock.advanceHours(24);
  assert.equal(armour.tpl, "light_armor");
  assert.ok(g.isResearched("mt_1", 0));
  Object.assign(g.player.stockpile, { medium_tank_1: 200, truck: 175 });
  const id = armour.id;
  army.aiRecruit(0, true);
  assert.equal(army.byId(id).tpl, "medium_mobile");
  assert.equal(army.fillOf(armour), 1);
  assert.equal(g.player.stockpile.medium_tank_1, 0);
  assert.ok(g.player.stockpile.light_tank_0 >= 180);
});

test("front relief waits for the replacement to arrive and persists the rest order", () => {
  const { army, declare } = makeFrontGame({ wide: false, divisions: 3 });
  declare();
  const [tired, fresh, guard] = army.divisions.filter(d => d.owner === 0);
  army.place(tired, 2); army.place(fresh, 5); army.place(guard, 1);
  tired.org = 10;

  army.aiWar(0);
  assert.deepEqual(fresh.path, [2]);
  assert.deepEqual(tired.path, [], "the tired unit still holds");
  army.aiWar(0);
  assert.deepEqual(tired.path, [], "a relief order gives no cover while the replacement is in transit");

  army.place(fresh, 2); fresh.path = [];
  army.aiWar(0);
  assert.deepEqual(tired.path, [5]);
  assert.equal(tired.rest, true);
  assert.deepEqual(fresh.path, []);
  army.load(army.toSave());
  assert.ok(army.byId(tired.id).rest);
  army.aiWar(0);
  assert.deepEqual(army.byId(tired.id).path, [5]);
});

test("a landing coordinates only co-belligerents against its live target", () => {
  const map = { nations: [["Germany", "#555", "GER"], ["United Kingdom", "#c77", "ENG"], ["Soviet Union", "#366", "SOV"], ["Italy", "#444", "ITA"]] };
  const states = map.nations.map(([name, , owner], i) => ({ id: i + 1, name, owner, civ: 1, mil: 1, manpower: 2e6 }));
  const date = { year: 1944, month: 6, day: 1, hour: 0 };
  const g = createGame({ map, states, start: { ...start, date, history: [], oob: {} }, player: 0 });
  const { army } = g, [ger, eng, sov, ita] = [0, 1, 2, 3];
  g.doAction({ type: "war", target: "GER", separate: true }, { root: eng });
  g.doAction({ type: "war", target: "GER", separate: true }, { root: sov });
  assert.ok(!g.allies(eng).has(sov), "the land offensive comes from a separate co-belligerent");
  const day = Date.UTC(date.year, date.month - 1, date.day) / 86400000;
  const save = army.toSave();
  function setOperation(op) {
    army.load({ ...save, expeditions: [[eng, { foe: ger, target: 1, ...op }]] });
  }
  setOperation({ started: day - 44 });
  assert.equal(army.coordinatedOffensives(sov).size, 0);
  setOperation({ started: day - 45 });
  assert.equal(army.coordinatedOffensives(sov).get(ger), "prepare");
  assert.equal(army.coordinatedOffensives(ita).size, 0);
  setOperation({ started: day - 70 });
  assert.equal(army.coordinatedOffensives(sov).size, 0, "a delayed landing does not trigger the offensive");
  setOperation({ started: day - 70, landed: day - 5 });
  assert.equal(army.coordinatedOffensives(sov).get(ger), "attack");
  assert.equal(army.coordinatedOffensives(sov, day + 16).size, 0);
});
