// Run: node tests/save.test.js
'use strict';

const assert = require('node:assert');
const { serialize, deserialize, SAVE_VERSION, migrations } = require("../src/game/save.js");

// round trip deep equality
const state = { politicalPower: 42, cities: ['A', 'B'], nested: { score: 7, flags: [true, null, 1.5] } };
const meta = { nation: 'Pixelia', date: '2026-11-22', savedAt: '2026-11-22T00:00:00Z' };
const text = serialize(state, meta);
const restored = deserialize(text);
assert.deepStrictEqual(restored.state, state);
assert.deepStrictEqual(restored.meta, meta);
assert.strictEqual(JSON.parse(text).version, SAVE_VERSION);

// reject functions, NaN, undefined nested
assert.throws(() => serialize({ fn: () => 1 }, meta), /function/);
assert.throws(() => serialize({ n: NaN }, meta), /non-finite/);
assert.throws(() => serialize({ nested: { arr: [undefined] } }, meta), /undefined/);
assert.throws(() => serialize({ nested: { f: [function () {}] } }, meta), /function/);
assert.throws(() => serialize({ n: Infinity }, meta), /non-finite/);

// invalid JSON
assert.throws(() => deserialize('not json'), /Invalid JSON/);

// too new version
assert.throws(() => deserialize(JSON.stringify({ version: SAVE_VERSION + 1, meta, state })), /newer/);

// v1 -> v2 migration
const v1text = JSON.stringify({ version: 1, meta, state: { pp: 10, other: 'x' } });
const v2 = deserialize(v1text);
assert.strictEqual(v2.state.politicalPower, 10);
assert.strictEqual(v2.state.other, 'x');
assert.strictEqual(v2.state.pp, undefined);

// serialize does not mutate input
const inputState = { a: 1, b: { c: 2 } };
const inputMeta = { nation: 'N', date: 'D', savedAt: 'S' };
const snapshot = JSON.parse(JSON.stringify({ inputState, inputMeta }));
serialize(inputState, inputMeta);
assert.deepStrictEqual(inputState, snapshot.inputState);
assert.deepStrictEqual(inputMeta, snapshot.inputMeta);

console.log('all tests passed');
