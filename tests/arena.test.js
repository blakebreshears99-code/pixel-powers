const test = require("node:test");
const assert = require("node:assert/strict");
const { run } = require("../tools/arena");

test("equal opponents hold the border in both orientations", () => {
  for (const name of ["equal", "mirror"]) {
    const r = run(name);
    assert.equal(r.winner, "draw");
    assert.ok(r.maxTerritory <= 2 && r.lostA + r.lostD <= 2);
  }
});
test("superior forces reach the capital and mobile divisions exploit faster", () => {
  const infantry = run("superior"), mobile = run("mobile");
  for (const r of [infantry, mobile]) {
    assert.equal(r.winner, "attacker");
    assert.ok(r.days <= 150);
  }
  assert.ok(mobile.days < infantry.days && mobile.pockets > 0);
});
test("the salient can be cut off", () => {
  const r = run("salient");
  assert.ok(r.pockets > 0 && r.lostD > r.lostA);
  assert.equal(r.winner, "attacker");
});
test("the expedition crosses a contested strait and ferries fresh divisions", () => {
  const r = run("islands");
  assert.deepEqual(run("islands"), r);
  assert.ok(r.control > 60 && r.firstWave >= 20 && r.ferried > 0);
  assert.equal(r.waves, 1);
  assert.ok(r.counter);
});
test("a blockaded army stays ashore", () => {
  const r = run("blockade");
  assert.ok(r.control < 50);
  assert.equal(r.waves + r.ferried + r.maxTerritory, 0);
});

test("the expedition breaks out and chooses a route to the capital", () => {
  for (const name of ["islands", "archipelago"]) {
    const r = run(name);
    assert.equal(r.winner, "attacker");
    assert.ok(r.days <= 200 && r.lostA < r.firstWave);
  }
});
test("an overmatched isolated beachhead withdraws under escort", () => {
  const r = run("withdrawal");
  assert.equal(r.winner, "rescued");
  assert.equal(r.evacuated, 6);
  assert.equal(r.lostA, 0);
});
test("an evacuation in progress plays identically after loading", () => {
  const { setup } = require("../tools/arena");
  const { loadGame } = require("../src/game/game");
  const { g, loadOptions } = setup("withdrawal");
  for (let day = 0; day < 4 && !g.army.toSave().expeditions[0]?.[1].withdrawing; day++) g.clock.advanceHours(24);
  assert.ok(g.army.toSave().expeditions[0]?.[1].withdrawing);
  const copy = loadGame(g.serialize(), loadOptions).game;
  for (let day = 0; day < 30; day++) {
    g.clock.advanceHours(24);
    copy.clock.advanceHours(24);
    assert.deepEqual(copy.army.toSave(), g.army.toSave());
    assert.deepEqual(copy.navy.toSave(), g.navy.toSave());
  }
});
