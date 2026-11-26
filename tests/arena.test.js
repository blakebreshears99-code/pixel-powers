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
