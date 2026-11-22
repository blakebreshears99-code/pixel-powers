// Calendar checks for src/game/clock.js. Run: node tests/clock.test.js
// local/drafts/clock.test.js
const assert = require("assert");
const { createClock } = require("../src/game/clock.js");

// 24 hours rolls the day
let c = createClock({ year: 1936, month: 1, day: 1, hour: 0 });
c.advanceHours(24);
assert.deepStrictEqual(c.now(), { year: 1936, month: 1, day: 2, hour: 0 });

// 31 Jan to 1 Feb
c = createClock({ year: 1936, month: 1, day: 31, hour: 0 });
c.advanceHours(24);
assert.deepStrictEqual(c.now(), { year: 1936, month: 2, day: 1, hour: 0 });

// 28 Feb 1936 (leap) -> 29 Feb -> 1 Mar
c = createClock({ year: 1936, month: 2, day: 28, hour: 0 });
c.advanceHours(24);
assert.deepStrictEqual(c.now(), { year: 1936, month: 2, day: 29, hour: 0 });
c.advanceHours(24);
assert.deepStrictEqual(c.now(), { year: 1936, month: 3, day: 1, hour: 0 });

// 28 Feb 1937 (not leap) -> 1 Mar
c = createClock({ year: 1937, month: 2, day: 28, hour: 0 });
c.advanceHours(24);
assert.deepStrictEqual(c.now(), { year: 1937, month: 3, day: 1, hour: 0 });

// 31 Dec 1936 -> 1 Jan 1937
c = createClock({ year: 1936, month: 12, day: 31, hour: 0 });
c.advanceHours(24);
assert.deepStrictEqual(c.now(), { year: 1937, month: 1, day: 1, hour: 0 });

// 24*366 hours from 1 Jan 1936 lands on 1 Jan 1937
c = createClock({ year: 1936, month: 1, day: 1, hour: 0 });
let dayCount = 0;
let monthCount = 0;
c.onDay(() => dayCount++);
c.onMonth(() => monthCount++);
c.advanceHours(24 * 366);
assert.deepStrictEqual(c.now(), { year: 1937, month: 1, day: 1, hour: 0 });
assert.strictEqual(dayCount, 366);
assert.strictEqual(monthCount, 12);

// label format
c = createClock({ year: 1936, month: 1, day: 3, hour: 14 });
assert.strictEqual(c.label(), "14:00, 3 Jan 1936");

console.log("all tests passed");
