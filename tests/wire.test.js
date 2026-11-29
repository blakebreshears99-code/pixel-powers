"use strict";
const test = require("node:test");
const assert = require("node:assert");
const W = require("../src/wire.js");
const NEED = { war: ["{A}", "{T}"], annex: ["{A}", "{T}"], subject: ["{A}", "{T}"], peace: ["{A}", "{T}"], join: ["{A}", "{F}"] };

test("every pool line is uppercase, short and uses its placeholders once", () => {
  for (const [k, need] of Object.entries(NEED)) {
    assert.ok(W.POOLS[k].length >= 5, k);
    for (const h of W.POOLS[k]) {
      assert.strictEqual(h, h.toUpperCase(), h);
      assert.ok(h.length <= 60, h);
      for (const p of need) assert.strictEqual(h.split(p).length - 1, 1, h);
      for (const p of (h.match(/\{[A-Z]\}/g) || [])) assert.ok(need.includes(p), h);
    }
  }
});

test("generic news gets a pool line; anything else keeps its own text", () => {
  const war = { type: "war", text: "Germany declares war on Poland" };
  for (let s = 0; s < 10; s++) {
    const h = W.headline(war, "Germany", "Poland", s);
    assert.ok(h.includes("GERMANY") && h.includes("POLAND") && !h.includes("{"), h);
  }
  assert.strictEqual(W.headline(war, "Germany", "Poland", 0), "GERMANY DECLARES WAR ON POLAND");
  const join = { type: "faction", faction: "Axis", text: "Italy joins the Axis" };
  assert.ok(W.headline(join, "Italy", null, 3).includes("AXIS"));
  const custom = { type: "war", text: "Finland joins the war on the Soviet Union" };
  assert.strictEqual(W.headline(custom, "Finland", "Soviet Union", 2), "FINLAND JOINS THE WAR ON THE SOVIET UNION");
  const sub = { type: "puppet", text: "Slovakia becomes a subject of Germany" };
  assert.ok(W.headline(sub, "Germany", "Slovakia", 1).includes("SLOVAKIA"));
  assert.strictEqual(W.headline({ type: "news", text: "x" }, "A", "B", -7), "X");
});
