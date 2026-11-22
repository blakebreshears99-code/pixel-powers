// Research tree data checks. Run: node tests/techs.test.js
const assert = require("assert");
const { TECHS, FIELDS } = require("../src/game/techs.js");
const { createResearch } = require("../src/game/researchSystem.js");
const KEYS = ["civOutput", "milOutput", "manpowerRate", "ppPerDay", "stability", "researchSpeed"];

const byId = new Map();
for (const t of TECHS) { assert.ok(!byId.has(t.id), "duplicate id " + t.id); byId.set(t.id, t); }
for (const t of TECHS) {
  assert.ok(FIELDS[t.category], t.id + ": unknown tab " + t.category);
  assert.ok(t.year >= 1934 && t.year <= 1942 && t.days >= 60 && t.days <= 200, t.id + ": year/days out of range");
  assert.ok(Number.isInteger(t.col) && t.col >= 0 && t.col <= 6, t.id + ": col");
  for (const r of [...t.requires, ...(t.requiresAny || [])]) {
    assert.ok(byId.has(r), t.id + " requires unknown " + r);
    assert.ok(byId.get(r).year <= t.year, t.id + " requires a later tech " + r);
  }
  for (const x of t.excludes || []) assert.ok((byId.get(x).excludes || []).includes(t.id), "exclusion not mutual: " + t.id + " / " + x);
  for (const [k, v] of Object.entries(t.modifiers || {})) assert.ok(KEYS.includes(k) && Math.abs(v) <= 0.1, t.id + ": modifier " + k);
}
// no two techs share a cell in their tab
const cells = new Set();
for (const t of TECHS) { const c = t.category + ":" + t.col + ":" + t.year; assert.ok(!cells.has(c), "two techs in one cell: " + c); cells.add(c); }

// every tech is reachable on SOME path: research greedily, always picking the first rival of each exclusive group
const r = createResearch({ techs: TECHS, slots: 99, researched: [] });
for (let guard = 0; guard < 200; guard++) {
  const open = TECHS.filter(t => r.canResearch(t.id));
  if (!open.length) break;
  for (const t of open) if (r.canResearch(t.id)) r.start(t.id, 1950);
  while (r.active().length) r.dailyTick();
}
const left = TECHS.filter(t => !r.isResearched(t.id));
// what is left must be exactly the losing sides of exclusive choices (and their follow-ups)
for (const t of left) {
  const blocked = (t.excludes || []).some(x => r.isResearched(x)) || t.requires.some(q => left.some(l => l.id === q));
  assert.ok(blocked, t.id + " is unreachable for no reason");
}
console.log("all tests passed (" + TECHS.length + " techs, " + Object.keys(FIELDS).length + " tabs)");
