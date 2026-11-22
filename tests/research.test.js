// Run: node tests/research.test.js
const assert = require('assert');
const { researchDays } = require("../src/game/research.js");

// On time
assert.strictEqual(researchDays({ name: 'Radar', year: 1936, days: 100 }, 1936, 0), 100);

// 1 year ahead: 100 * 1.5 = 150
assert.strictEqual(researchDays({ name: 'Radar', year: 1936, days: 100 }, 1935, 0), 150);

// 2 years ahead: 100 * 2.0 = 200
assert.strictEqual(researchDays({ name: 'Radar', year: 1936, days: 100 }, 1934, 0), 200);

// 1 year behind: 100 * 0.9 = 90
assert.strictEqual(researchDays({ name: 'Radar', year: 1936, days: 100 }, 1937, 0), 90);

// 5 years behind: capped -30% → 70
assert.strictEqual(researchDays({ name: 'Radar', year: 1936, days: 100 }, 1941, 0), 70);

// Bonus: 15% faster on time → 85
assert.strictEqual(researchDays({ name: 'Radar', year: 1936, days: 100 }, 1936, 15), 85);

// 10-day floor: 200% ahead? Use bonus on small base days
assert.strictEqual(researchDays({ name: 'Tiny', year: 1936, days: 12 }, 1936, 50), 10);

// Edge: 3 years behind (still uncapped) → 100 * 0.7 = 70? 30% cap: 0.3 → 70. Use 2 years: 80
assert.strictEqual(researchDays({ name: 'Radar', year: 1936, days: 100 }, 1938, 0), 80);

console.log('all tests passed');
