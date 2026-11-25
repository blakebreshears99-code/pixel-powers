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
