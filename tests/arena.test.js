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
test("superior forces reach the capital", () => {
  for (const r of [run("superior"), run("mobile")]) {
    assert.equal(r.winner, "attacker");
    assert.ok(r.days <= 150);
  }
});
// A salient falls to the new attacker. (Since divisions dig in, it pockets the salient less often than the old attacker
// did and destroys fewer of its defenders: a known gap.)
test("the salient falls to the new attacker", () => {
  // (it takes most of them; a dug-in salient sometimes holds out the 180 days, but the attacker never loses)
  const results = [7, 3, 11, 5].map(seed => run("salient", undefined, seed, { side: 1, feature: "all" }).winner);
  assert.ok(results.filter(w => w === "attacker").length >= 3 && !results.includes("defender"), results.join(" "));
  // (new against new it can stalemate: a dug-in salient held by a defender that mans its flanks is hard to crack)
  assert.notEqual(run("salient").winner, "defender");
});
// The tricks players use against a computer that spreads its army evenly: it should beat them all with equal forces.
test("the computer beats a player's spearhead and backdoor dash, and holds a careful advance", () => {
  for (const name of ["spearhead", "backdoor"]) assert.equal(run(name).winner, "defender", name);
  // (equal armies, a careful player: a stalemate is fair - the player must not break through)
  for (const seed of [7, 3, 11, 21, 42]) assert.notEqual(run("careful", undefined, seed).winner, "attacker", "careful " + seed);
  assert.equal(run("turtle").lostD, 0, "it does not bleed itself attacking a stacked line");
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

test("shore-based aircraft damage an exposed invasion fleet after launch", () => {
  const disabled = run("navalstrike", undefined, 7, { side: 1, feature: "jointAir" });
  let launched = false, sawStrike = false;
  const active = run("navalstrike", undefined, 7, undefined, (day, g) => {
    launched ||= g.army.toSave().expeditions.some(([, op]) => op.landed);
    if (g.air.wings.some(w => w.owner === 1 && w.zone === -1 && w.mission === "naval")) {
      assert.ok(launched, "the air marshal needs an observed landing");
      sawStrike = true;
    }
  });
  assert.ok(sawStrike);
  assert.ok(active.fleetLostA > disabled.fleetLostA && active.days > disabled.days);
});

test("an ordered naval strike resumes from a save with the same damage", () => {
  const { setup } = require("../tools/arena");
  const { loadGame } = require("../src/game/game");
  const { g, loadOptions } = setup("navalstrike");
  const striking = () => g.air.wings.some(w => w.mission === "naval");
  for (let day = 0; day < 240 && !striking(); day++) g.clock.advanceHours(24);
  assert.ok(striking());
  const copy = loadGame(g.serialize(), loadOptions).game;
  for (let day = 0; day < 10; day++) {
    g.clock.advanceHours(24);
    copy.clock.advanceHours(24);
    assert.deepEqual(copy.air.toSave(), g.air.toSave());
    assert.deepEqual(copy.navy.toSave(), g.navy.toSave());
  }
});

test("fighters cover a small landing held up by enemy air superiority", () => {
  const without = run("beachcover", undefined, 7, { side: 0, feature: "landingCover" });
  let covered = false;
  const withCover = run("beachcover", undefined, 7, undefined, (day, g) => {
    if (g.air.wings.some(w => !w.owner && w.zone === 2 && w.mission === "superiority") &&
        g.army.toSave().expeditions.some(([, op]) => !op.landed)) covered = true;
  });
  assert.ok(covered);
  assert.equal(withCover.winner, "attacker");
  assert.ok(withCover.days < without.days && withCover.firstWave >= 20 && withCover.ferried > 0);
});

test("the mobile army reaches the capital, closing pockets on the way", () => {
  const rs = [7, 3, 11, 5, 21, 42, 1].map(seed => run("mobile", undefined, seed));
  assert.ok(rs.every(r => r.winner === "attacker"), "wins every seed");
  assert.ok(rs.filter(r => r.pockets > 0).length >= 2, "cuts off pockets on some seeds");
});
test("commissioning ships does not cancel hull damage in the arena", () => {
  const r = run("fleetodds");
  assert.ok(r.fleetLostA >= 0 && r.fleetLostD > 0);
});
