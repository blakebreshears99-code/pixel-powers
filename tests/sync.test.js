// Run: node tests/sync.test.js
// The simulation worker's sync layer (src/game/sync.js, docs/sim-worker.md) without a real Worker: one game plays,
// a second one (the page's mirror) only receives patches. After every patch the mirror's state is the player's
// view of the real game; watching never changes how the real game plays.
'use strict';

const assert = require('node:assert');
const { setup } = require('../tools/sim_setup.js');
const Sync = require('../src/game/sync.js');

const { make } = setup(undefined, true); // the bundled map, as every checkout has it
const opts = { seed: 7, aiPlayer: false, player: 0 };
const real = make(opts), mirror = make(opts), alone = make(opts);
const tracker = Sync.createTracker();
const send = full => {
  const { patch, transfer } = tracker.diff(real.syncState({ full }));
  for (const b of transfer) assert.ok(b instanceof ArrayBuffer);
  const d = Sync.decode(structuredClone(patch)); // (what postMessage does)
  mirror.applySync(d.t, d.rows, d.arrays);
  return patch;
};
const rowsOf = g => g.syncState({ full: true }).rows;
function same(label) {
  const a = rowsOf(real), b = rowsOf(mirror);
  const bad = Object.keys(a).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
  assert.deepStrictEqual(bad, [], label + ": rows differ: " + bad.slice(0, 5).join(", "));
}

// the first patch carries everything; one straight after carries only the clock
const first = send(true);
assert.ok(first.rows > 100, "first patch is full");
same("after the first patch");
assert.strictEqual(send(true).rows, 0, "nothing changed, nothing sent");

// days pass: light patches, a full one now and then; the mirror's date and rows follow
const me = real.player.id;
for (let day = 1; day <= 90; day++) {
  real.clock.advanceHours(24); alone.clock.advanceHours(24);
  if (day === 20) { // the player's orders, given on both sides as the page and the worker do
    const st = real.player.states[0];
    for (const g of [real, alone]) { g.build("civ", st.index); g.setLaw("economy", "early"); }
    mirror.build("civ", st.index); // the mirror's own copy of the order (its answer is shown at once)
    tracker.reset([...Sync.rowsFor("build", me), ...Sync.rowsFor("setLaw", me)]);
  }
  send(day % 5 === 0);
  assert.deepStrictEqual(mirror.clock.now(), real.clock.now());
}
send(true);
same("after 90 days");
assert.deepStrictEqual(mirror.resources(me), real.resources(me));
assert.deepStrictEqual(mirror.construction.list(), real.construction.list());
assert.strictEqual(mirror.army.divisions.length, real.army.divisions.length);
for (const d of real.army.divisions.slice(0, 40)) assert.deepStrictEqual(mirror.army.stats(mirror.army.byId(d.id)), real.army.stats(d));
for (let p = 1; p <= real.army.provinces; p++) assert.strictEqual(mirror.army.provCtrl(p), real.army.provCtrl(p));
assert.strictEqual(mirror.player.laws.economy, real.player.laws.economy);

// watching changes nothing: the watched game and one never watched are the same game
const clean = g => g.serialize().replace(/"savedAt":\d+/, "");
assert.strictEqual(clean(real), clean(alone), "syncState leaves the game as it was");

// a save made from the mirror (the page files one as it closes) is the real game's save
{
  const { patch } = tracker.diff(real.syncState({ full: true, aiProduction: true }));
  const d = Sync.decode(patch); mirror.applySync(d.t, d.rows, d.arrays);
  const a = clean(real), b = clean(mirror);
  if (a !== b) {
    const x = require('../src/game/save.js').deserialize(a).state, y = require('../src/game/save.js').deserialize(b).state;
    const bad = Object.keys(x).filter(k => JSON.stringify(x[k]) !== JSON.stringify(y[k]));
    assert.fail('mirror save differs in: ' + bad.join(', '));
  }
}

// a reset row is sent again in full even when it has not changed
tracker.reset(["pol", "d*"]);
const again = tracker.diff(real.syncState({ full: false })).patch;
assert.ok("pol" in again.set && Object.keys(again.set).some(k => /^d\d/.test(k)), "reset rows resent");
assert.ok(!("ec" + me in again.set), "other rows not resent");

// hook arguments: the game's own objects travel as references and come back as the mirror's objects
const st = real.states[3], div = real.army.divisions[0];
const packed = Sync.packArgs([st, real.nations[2], div, { list: [st], n: 5, set: new Set([1, 2]) }, () => 1], real);
const wire = structuredClone(packed);
const [s2, n2, d2, o2, f2] = Sync.unpackArgs(wire, mirror);
assert.strictEqual(s2, mirror.states[3]);
assert.strictEqual(n2, mirror.nations[2]);
assert.strictEqual(d2, mirror.army.byId(div.id));
assert.strictEqual(o2.list[0], mirror.states[3]);
assert.ok(o2.set instanceof Set && o2.set.has(2));
assert.strictEqual(f2, undefined);
// a division the mirror no longer has comes back as its copy
const [ghost] = Sync.unpackArgs(Sync.packArgs([{ ...div, id: 999999 }], real), mirror);
assert.strictEqual(ghost.name, div.name);

console.log('sync: all checks passed');
