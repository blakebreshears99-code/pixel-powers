// Run: node tests/modifiers.test.js
const assert = require("assert");
const { collect, apply, KEYS } = require("../src/game/modifiers.js");

// summing two laws
{
  const { totals } = collect([
    { id: "Iron Roster", modifiers: { civOutput: 0.1, milOutput: 0.05 } },
    { id: "Grain Belt", modifiers: { civOutput: 0.2 } },
  ]);
  assert.strictEqual(totals.civOutput, 0.30000000000000004);
  assert.strictEqual(totals.milOutput, 0.05);
}

// unknown key throws with the id in the message
{
  assert.throws(
    () => collect([{ id: "Bad Law", modifiers: { rogueKey: 1 } }]),
    /Bad Law/
  );
}

// breakdown listing each source
{
  const { breakdown } = collect([
    { id: "Law A", modifiers: { ppPerDay: 10 } },
    { id: "Law B", modifiers: { ppPerDay: 5 } },
  ]);
  assert.deepStrictEqual(breakdown.ppPerDay, [
    { id: "Law A", value: 10 },
    { id: "Law B", value: 5 },
  ]);
}

// stability clamping at 0 and 1
{
  const base = { civ: 0, mil: 0, population: 0, ppPerDay: 0, stability: 0.5, researchDays: 10 };
  assert.strictEqual(apply(base, { stability: 0.6 }).stability, 1);
  assert.strictEqual(apply(base, { stability: -0.6 }).stability, 0);
}

// researchSpeed 0.25 turning 100 days into 80
{
  const base = { civ: 0, mil: 0, population: 0, ppPerDay: 0, stability: 0.5, researchDays: 100 };
  assert.strictEqual(apply(base, { researchSpeed: 0.25 }).researchDays, 80);
}

// no mutation of base
{
  const base = { civ: 10, mil: 10, population: 100, ppPerDay: 20, stability: 0.5, researchDays: 100 };
  const snapshot = JSON.parse(JSON.stringify(base));
  apply(base, { civOutput: 1, manpowerRate: 0.1, researchSpeed: 0.5 });
  assert.deepStrictEqual(base, snapshot);
}

// missing keys defaulting to 0
{
  const { totals } = collect([]);
  for (const key of KEYS) assert.strictEqual(totals[key], 0);
}

console.log("all tests passed");
