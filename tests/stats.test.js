// Run: node tests/stats.test.js
// The Statistics screen's history: one reading on the 1st of each month (and one at the start), kept small
// (old months thinned out past the cap), and carried through a save and load unchanged.
'use strict';

const assert = require('node:assert');
const { setup, date } = require('../tools/sim_setup.js');
const Stats = require('../src/game/stats.js');

// ---- the history on its own: once a date, rows for the largest nations and the player, thinning past the cap ----
{
  const h = Stats.createHistory();
  const row = v => Stats.FIELDS.map(() => v);
  const rows = Array.from({ length: 15 }, (_, i) => i === 3 ? null : row(i)); // nation 3 is gone
  assert.ok(h.record({ year: 1936, month: 1, day: 1 }, rows, 0));
  assert.ok(!h.record({ year: 1936, month: 1, day: 1 }, rows, 0), 'one reading a date');
  const s = h.samples[0];
  assert.strictEqual(Object.keys(s.r).length, Stats.TRACKED);
  assert.ok(s.r[0], 'the player (the smallest here) always has a row');
  assert.ok(s.r[14] && !s.r[3], 'the largest nations have rows; a nation without states none');
  assert.strictEqual(s.w[Stats.F.civ], rows.reduce((a, r) => a + (r ? r[0] : 0), 0), 'the world totals add up');
  for (let m = 0; m < Stats.MAX_SAMPLES + 30; m++) h.record(19370101 + Math.floor(m / 12) * 10000 + (m % 12) * 100, rows, 0);
  assert.ok(h.samples.length <= Stats.MAX_SAMPLES, 'capped at ' + Stats.MAX_SAMPLES + ': ' + h.samples.length);
  const ds = h.samples.map(x => x.d);
  assert.deepStrictEqual(ds, ds.slice().sort((a, b) => a - b), 'still in date order after thinning');
  assert.strictEqual(ds[ds.length - 1], 19370101 + Math.floor((Stats.MAX_SAMPLES + 29) / 12) * 10000 + ((Stats.MAX_SAMPLES + 29) % 12) * 100, 'the newest month kept');
  // tallies
  h.divisionLost(2); h.divisionLost(2); h.statesMoved([{}, {}], 5, [2, 2]); h.shipsSunk({ 2: { destroyer_1: 1.5, cruiser_1: 1 } });
  h.seeWars([{ id: 7, name: 'Test war', attackers: new Set([5]), defenders: new Set([2]), start: { year: 1939, month: 9, day: 1 } }], { year: 1940, month: 9, day: 1 });
  assert.deepStrictEqual([h.tally.dl[2], h.tally.sg[5], h.tally.sl[2], h.tally.ss[2]], [2, 2, 2, 2.5]);
  assert.strictEqual(Stats.warDays(h.tally.wars[7]), 366);
  const back = Stats.createHistory(JSON.parse(JSON.stringify(h.toSave())));
  assert.deepStrictEqual(back.toSave(), h.toSave(), 'the history survives JSON');
}

// ---- in a game: a reading at the start and on each 1st; a save and load keeps it and goes on ----
const { make, load } = setup(undefined, true);
const g = make({ seed: 0 });
assert.strictEqual(g.stats.samples.length, 1, 'a reading when the campaign begins');
while (date(g.clock.now()) < '1936-04-15') g.clock.advanceHours(24);
const ds = g.stats.samples.map(s => s.d);
assert.deepStrictEqual(ds.slice(1), [19360201, 19360301, 19360401], 'one reading on the 1st of each month: ' + ds);
const me = g.player.id, last = g.stats.samples[ds.length - 1];
assert.ok(last.r[me], 'the player has a row');
assert.strictEqual(last.r[me].length, Stats.FIELDS.length);
assert.ok(last.w[Stats.F.civ] > 0 && last.w[Stats.F.divs] > 0, 'the world has factories and divisions');
const live = g.statsNow();
assert.strictEqual(live.length, g.nations.length);
assert.strictEqual(live.filter(Boolean).length, g.nations.filter(n => n.states.length).length);
const text = g.serialize();
const b = load(text);
assert.deepStrictEqual(b.stats.toSave(), g.stats.toSave(), 'the loaded game has the same history');
while (date(b.clock.now()) < '1936-05-02') b.clock.advanceHours(24);
assert.strictEqual(b.stats.samples.length, ds.length + 1, 'and goes on taking readings');
assert.strictEqual(b.stats.samples[b.stats.samples.length - 1].d, 19360501);
// an older save (no history) starts one when loaded
const old = JSON.parse(text); delete old.state.stats;
const c = load(JSON.stringify(old));
assert.strictEqual(c.stats.samples.length, 1);
console.log('stats: history sampling, thinning and save/load ok');
