// Run: node tests/construction.test.js
// local/drafts/construction.test.js
const assert = require("assert");
const { createQueue, COST } = require("../src/game/construction.js");

// 10 factories on one civ project: 50 pts/day, done on day 216 (10800 / 50)
let q = createQueue();
q.add("civ", "fr");
for (let day = 1; day <= 216; day++) {
  const done = q.dailyTick(10);
  if (day < 216) assert.strictEqual(done.length, 0);
  else assert.strictEqual(done.length, 1);
}
assert.deepStrictEqual(q.list(), []);

// 40 factories across 3 projects: 15/15/10 split
q = createQueue();
q.add("civ", "fr");
q.add("mil", "gb");
q.add("infra", "us");
q.dailyTick(40);
const listed = q.list();
assert.strictEqual(listed[0].progress, 75); // 15 * 5
assert.strictEqual(listed[1].progress, 75);
assert.strictEqual(listed[2].progress, 50); // 10 * 5

// 15-factory cap: only 15 factories used even with more available
q = createQueue();
q.add("civ", "fr");
q.dailyTick(50);
assert.strictEqual(q.list()[0].progress, 75);

// 0 factories: no progress
q = createQueue();
q.add("mil", "gb");
q.dailyTick(0);
assert.strictEqual(q.list()[0].progress, 0);

// remove, moveUp ordering
q = createQueue();
const a = q.add("civ", "fr");
const b = q.add("mil", "gb");
const c = q.add("infra", "us");
assert.strictEqual(q.remove(a.id), true);
assert.strictEqual(q.remove(a.id), false); // already removed
assert.strictEqual(q.moveUp(c.id), true);
assert.deepStrictEqual(q.list().map(p => p.id), [c.id, b.id]);
assert.strictEqual(q.moveUp(c.id), false); // already first

// several completions on the same day
q = createQueue();
const x = q.add("infra", "us");
const y = q.add("infra", "fr");
let done = [];
for (let d = 1; d <= 40; d++) {
  done = q.dailyTick(30); // 15 factories each, 75 pts/day each
}
assert.strictEqual(done.length, 2); // day 40: both infra projects reach 3000
assert.deepStrictEqual(done.map(p => p.id), [x.id, y.id]);
assert.deepStrictEqual(q.list(), []);

// unknown type throws
q = createQueue();
assert.throws(() => q.add("bad", "fr"), /Unknown project type/);

console.log("all tests passed");
