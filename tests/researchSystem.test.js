// Run: node tests/researchSystem.test.js
const assert = require('assert');
const { createResearch } = require("../src/game/researchSystem.js");

const techs = [
  { id: 'engines', name: 'Engines', year: 1936, days: 60, requires: [] },
  { id: 'tanks', name: 'Tanks', year: 1936, days: 40, requires: ['engines'] },
  { id: 'airplanes', name: 'Airplanes', year: 1936, days: 20, requires: [] },
];

// 1. researched-at-start techs can't be started again
{
  const r = createResearch({ techs, slots: 2, researched: ['engines'] });
  assert.strictEqual(r.canResearch('engines'), false);
  assert.throws(() => r.start('engines', 1936));
  assert.strictEqual(r.isResearched('engines'), true);
}

// 2. requires blocks until prerequisite is done
{
  const r = createResearch({ techs, slots: 2, researched: [] });
  assert.strictEqual(r.canResearch('tanks'), false);
  r.start('engines', 1936);
  assert.strictEqual(r.canResearch('tanks'), false); // still blocked: engines not done
  for (let i = 0; i < 60; i++) r.dailyTick();
  assert.strictEqual(r.isResearched('engines'), true);
  assert.strictEqual(r.canResearch('tanks'), true);
}

// 3. slots full -> throws
{
  const r = createResearch({ techs: [techs[0], techs[2]], slots: 1 });
  r.start('engines', 1936);
  assert.throws(() => r.start('airplanes', 1936));
}

// 4. dailyTick finishing a 60-day tech after exactly 60 ticks
{
  const r = createResearch({ techs: [techs[0]], slots: 1 });
  r.start('engines', 1936);
  assert.strictEqual(r.active()[0].daysLeft, 60);
  for (let i = 0; i < 59; i++) r.dailyTick();
  assert.strictEqual(r.active().length, 1);
  assert.strictEqual(r.isResearched('engines'), false);
  const finished = r.dailyTick();
  assert.deepStrictEqual(finished, ['engines']);
  assert.strictEqual(r.isResearched('engines'), true);
  assert.strictEqual(r.active().length, 0);
}

// 5. cancel freeing the slot
{
  const r = createResearch({ techs: [techs[0], techs[2]], slots: 1 });
  r.start('engines', 1936);
  assert.strictEqual(r.cancel('engines'), true);
  assert.strictEqual(r.cancel('engines'), false);
  assert.strictEqual(r.isResearched('engines'), false);
  r.start('airplanes', 1936); // slot now free
  assert.strictEqual(r.active().length, 1);
}

// 6. ahead-of-time penalty via researchDays
{
  const r = createResearch({ techs: [techs[0]], slots: 1 });
  // 2 years ahead (1936 vs 1938): researchDays applies a penalty (days increase)
  r.start('engines', 1934);
  const ahead = r.active()[0].daysLeft;
  assert.ok(ahead > 60, `expected ahead-of-time penalty, got ${ahead}`);
}

// either/or and exclusive paths (added with the HOI4-style tree)
{
  const r = createResearch({ slots: 3, researched: ["root"], techs: [
    { id: "root", year: 1936, days: 10, requires: [] },
    { id: "a", year: 1936, days: 10, requires: ["root"], excludes: ["b"] },
    { id: "b", year: 1936, days: 10, requires: ["root"], excludes: ["a"] },
    { id: "a2", year: 1936, days: 10, requires: ["a"] },
    { id: "join", year: 1936, days: 10, requires: [], requiresAny: ["a", "b"] },
  ] });
  assert.ok(r.canResearch("a") && r.canResearch("b"));
  assert.ok(!r.canResearch("join"), "requiresAny needs one of them");
  r.start("a", 1936);
  assert.ok(!r.canResearch("b"), "a rival in a slot blocks the other path");
  assert.strictEqual(r.excludedBy("b"), "a");
  for (let i = 0; i < 10; i++) r.dailyTick();
  assert.ok(r.canResearch("join") && r.canResearch("a2") && !r.canResearch("b"));
}
console.log('all tests passed');
