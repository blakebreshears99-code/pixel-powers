"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createGame } = require("../src/game/game.js");
const start = require("../src/game/start1936.js");

function makeArmisticeGame() {
  const map = {
    width: 360, nations: [["Germany", "#555"], ["France", "#36c"]],
    info: [{ tag: "GER", capital: 6 }, { tag: "FRA", capital: 1 }],
  };
  const states = [
    ["Ile-de-France", "France", 60],
    ["Normandy", "France", 15],
    ["Provence", "France", 3],
    ["Rhone", "France", 3],
    ["Algeria", "France", 2],
    ["Brandenburg", "Germany", 30],
  ].map(([name, owner, value], i) => ({
    id: i + 1, name, owner, manpower: 3e6, civ: 3, mil: 2, infra: 3, vp: [[i + 1, value]],
  }));
  const adj = [[], [2, 4, 6], [1], [4], [1, 3], [], [1]];
  const graph = {
    adj, sea: adj.map(() => []), coast: [false, false, true, true, false, true, false],
    centre: [null, [182, 31], [179, 31], [185, 36], [184, 35], [183, 44], [193, 28]],
    dist: (a, b) => Math.abs(a - b), size: 6,
  };
  return createGame({
    map, states, graph, player: 0, aiPlayer: true,
    start: { ...start, oob: { GER: [["infantry", 1]], FRA: [["infantry", 21]] } },
  });
}

test("French armistice retains capped home and colonial garrisons and demobilizes the rest", () => {
  const g = makeArmisticeGame();
  const { army } = g;
  const ger = 0, fra = 1;
  const own = army.divisions.filter(d => d.owner === fra);
  assert.equal(own.length, 21);
  for (const [i, d] of own.entries()) {
    army.place(d, i < 7 || (i >= 14 && i < 18) ? 5 : i < 13 ? 3 : i === 13 ? 2 : 1);
  }
  const marcher = own[7];
  marcher.path = [4, 1];
  marcher.attack = 4;
  marcher.prog = 0.5;
  const defender = army.divisions.find(d => d.owner === ger);
  army.place(defender, 4);
  army.battles.set(4, { attackers: [marcher.id], defenders: [defender.id], days: 0 });
  g.doAction({ type: "war", target: "FRA" }, { root: ger });
  assert.ok(g.atWarWith(fra, ger));
  army.occupy(1, ger);
  army.occupy(4, ger);
  assert.ok(army.coreShareLost(fra) >= army.surrenderLimit(fra));
  let before;
  army.on("capitulate", () => {
    assert.equal(army.battleOf(marcher), 4, "the retained division was still fighting");
    before = army.toSave().lost[fra];
  });
  // End-of-day surrender evaluates the real French armistice, including the unoccupied cession.
  army.day();

  assert.equal(g.nations[fra].fullName, "French State");
  assert.equal(g.states[1].owner, ger);
  assert.equal(g.states[4].owner, fra);
  assert.equal(g.atWarWith(fra, ger), false);
  const kept = army.divisions.filter(d => d.owner === fra);
  assert.equal(kept.filter(d => d.prov === 3 || d.prov === 4).length, 8);
  assert.equal(kept.filter(d => d.prov === 5).length, 6);
  assert.equal(kept.length, 14);
  assert.ok(kept.includes(own[13]), "the remaining French-held formation withdraws from Normandy");
  assert.equal(own[6].prov, 3, "a surplus overseas formation fills the remaining home post");
  assert.ok(own.slice(18).every(d => !army.byId(d.id)), "troops in occupied Paris demobilize");
  assert.equal(army.toSave().lost[fra], before);
  assert.ok(kept.includes(marcher));
  assert.deepEqual(marcher.path, []);
  assert.equal(marcher.prog, 0);
  assert.equal(marcher.attack, 0);
  assert.equal(army.battleOf(marcher), 0);
});
