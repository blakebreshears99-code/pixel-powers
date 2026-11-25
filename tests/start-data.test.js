// Run: node tests/start-data.test.js
// The 1936 start data keeps every major's opening laws (a stray // comment once swallowed Italy's and Japan's).
const assert = require("assert");
const S = require("../src/game/start1936.js");
const st = S["1936"] || S;
for (const tag of ["GER", "SOV", "ITA", "JAP", "FRA"]) {
  const n = st.nations[tag];
  assert.ok(n && n.laws && n.laws.conscription, tag + " starts with its conscription law");
  if (tag !== "FRA") assert.ok(n.laws.economy, tag + " starts with its economy law");
}
for (const tag of ["SOV", "ITA", "JAP", "GER"]) assert.ok(st.nations[tag].surrender > 0 && st.nations[tag].surrender < 1, tag + " has a surrender share");
assert.ok(st.recruitWorks > 0, "wartime recruiting rate set");
console.log("start data tests passed");
