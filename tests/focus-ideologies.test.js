// Every focus tree lets its nation reach all four ideologies (the user's rule: fascist, democratic, communist and
// non-aligned are each a focus reward somewhere in the tree). Trees still waiting for their political paths are listed;
// remove a tag once its paths are in, and never add one.
// Run: node tests/focus-ideologies.test.js
const assert = require("assert");
globalThis.window = globalThis;
const T = require("../src/game/focusData.js");
const trees = T.trees || T;
const ALL = ["fascist", "democratic", "communist", "nonaligned"];
const PENDING = new Set(["ARG", "AST", "AUS", "BRA", "MEX", "MON", "NOR", "POR", "RAJ", "SWE"]);

const reach = t => {
  const got = new Set();
  for (const f of t) {
    if (f.reward && f.reward.ideology) got.add(f.reward.ideology);
    for (const a of f.actions || []) if (a.type === "government" && a.ideology) got.add(a.ideology);
  }
  return got;
};
for (const [tag, t] of Object.entries(trees)) {
  const got = reach(t), missing = ALL.filter(i => !got.has(i));
  if (PENDING.has(tag)) { assert.ok(missing.length, tag + " now reaches all four ideologies: take it off the pending list"); continue; }
  assert.deepStrictEqual(missing, [], tag + " cannot reach " + missing.join(", "));
}
console.log("focus ideologies: " + (Object.keys(trees).length - PENDING.size) + " trees reach all four; pending: " + [...PENDING].join(" "));
