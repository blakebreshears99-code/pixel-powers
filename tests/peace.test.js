// Run: node tests/peace.test.js
// Peace conferences after HOI4's: points by participation in five instalments, simultaneous demands, contests.
'use strict';

const assert = require('node:assert');
const { createConference, SCALE, INSTALMENTS, MAX_TURNS } = require('../src/game/peace.js');

const VALUE = { 1: 100, 2: 100, 3: 50, 4: 50 };
const base = () => ({ loser: 9, states: [1, 2, 3, 4], value: i => VALUE[i], cost: (v, i, type) => (type === 'liberate' ? null : VALUE[i]) });
const human = id => id !== 1; // victor 1 is the player in these tests

// ---- points: the pool by value x 1.35, shared by participation, issued 20% a turn when there are several victors ----
{
  const c = createConference({ ...base(), victors: [{ id: 1, points: 300 }, { id: 2, points: 100 }] });
  assert.strictEqual(c.pool, Math.round(300 * SCALE));
  const [a, b] = c.victors;
  assert.strictEqual(a.share, 0.75);
  assert.strictEqual(a.total, Math.round(c.pool * 0.75));
  assert.strictEqual(a.wallet, Math.round(a.total / INSTALMENTS), 'the first instalment');
  // a lone victor gets everything at once
  const solo = createConference({ ...base(), victors: [{ id: 1, points: 0 }] });
  assert.strictEqual(solo.victors[0].wallet, solo.pool);
  // by the fifth turn every point is out
  const d = createConference({ ...base(), victors: [{ id: 1, points: 300 }, { id: 2, points: 100 }], want: () => 0 });
  for (let k = 0; k < INSTALMENTS - 1; k++) { d.submit(1, []); d.resolve(human); }
  assert.strictEqual(d.turn, INSTALMENTS);
  assert.strictEqual(d.victors[0].issued, d.victors[0].total);
  assert.strictEqual(d.victors[1].issued, d.victors[1].total);
}

// ---- demands: an uncontested one is won and paid; asking beyond the wallet is refused ----
{
  const c = createConference({ ...base(), victors: [{ id: 1, points: 1 }], want: () => 0 });
  assert.strictEqual(c.submit(1, [1, 2, 3, 4, 1].map(state => ({ state, type: 'take' }))).spend, 300, 'a lone victor can afford everything (a repeat is ignored)');
  const c2 = createConference({ ...base(), victors: [{ id: 1, points: 3 }, { id: 2, points: 1 }], want: () => 0 });
  assert.ok(!c2.submit(1, [{ state: 1, type: 'take' }, { state: 2, type: 'take' }]).ok, 'turn one: not enough points yet');
  assert.ok(c2.submit(1, [{ state: 3, type: 'take' }]).ok === (c2.victors[0].wallet >= 50));
  const before = c.victors[0].wallet;
  assert.ok(c.submit(1, [{ state: 1, type: 'take' }]).ok);
  c.resolve(human);
  assert.strictEqual(c.holders.get(1).victor, 1);
  assert.strictEqual(c.victors[0].wallet, before - 100);
  assert.strictEqual(c.priceFor(1, 1, 'liberate'), null, 'a demand the game does not allow');
}

// ---- a contest: nobody gets it, the holder is refunded, the price rises 1.2x; a standing demand costs rivals more ----
{
  const c = createConference({ ...base(), victors: [{ id: 1, points: 100 }, { id: 2, points: 100 }], want: () => 0 });
  for (let k = 0; k < INSTALMENTS - 1; k++) { c.submit(1, []); c.submit(2, []); c.resolve(() => false); } // everyone's points out
  c.submit(1, [{ state: 3, type: 'take' }]); c.submit(2, []); c.resolve(() => false);
  assert.strictEqual(c.holders.get(3).victor, 1, 'won uncontested');
  assert.ok(c.priceFor(2, 3, 'take') > 50, 'a standing demand costs a rival more');
  assert.strictEqual(c.priceFor(1, 3, 'take'), 50, 'but not its holder');
  const w1 = c.victors[0].wallet, paid = c.holders.get(3).paid; // (bought in a late round: unclaimed land had got cheaper)
  assert.ok(paid < 50, 'unclaimed land is cheaper in a later round');
  c.submit(1, []); assert.ok(c.submit(2, [{ state: 3, type: 'take' }]).ok); c.resolve(() => false);
  assert.ok(!c.holders.has(3), 'contested: nobody has it');
  assert.strictEqual(c.contests.get(3), 1);
  assert.strictEqual(c.victors[0].wallet, w1 + paid, 'the holder gets its points back (in full, the first time)');
  assert.strictEqual(c.priceFor(1, 3, 'take'), Math.max(1, Math.round(50 * 1.2 * Math.max(0.3, Math.pow(0.8, c.turn - 1)))), 'and the price rises (still unclaimed: the round discount applies)');
  assert.ok(c.log.some(e => e.state === 3 && e.outcome === 'contested'));
}

// ---- the last turn settles a contest in favour of the larger share; unclaimed land stays with the loser ----
{
  const c = createConference({ ...base(), victors: [{ id: 1, points: 300 }, { id: 2, points: 100 }], want: () => 0 });
  while (!c.finished) { c.submit(1, [{ state: 4, type: 'take' }]); c.submit(2, [{ state: 4, type: 'take' }]); c.resolve(() => false); }
  assert.ok(c.turn <= MAX_TURNS);
  assert.deepStrictEqual(c.results(), [{ state: 4, victor: 1, type: 'take' }], 'the larger share wins the final contest');
}

// ---- the computer asks for what it wants most per point, and finishes the conference ----
{
  const want = (v, i) => (v === 2 && i === 2 ? 4 : 0);
  const c = createConference({ ...base(), victors: [{ id: 1, points: 1 }, { id: 2, points: 3 }], want });
  c.leave(1);
  for (let k = 0; k <= MAX_TURNS && !c.finished; k++) c.resolve(() => true);
  assert.ok(c.finished);
  assert.deepStrictEqual(c.results(), [{ state: 2, victor: 2, type: 'take' }]);
}

// ---- a conference saves and loads mid-way ----
{
  const c = createConference({ ...base(), victors: [{ id: 1, points: 300 }, { id: 2, points: 100 }], want: () => 0 });
  c.submit(1, [{ state: 3, type: 'take' }]); c.resolve(human);
  const saved = JSON.parse(JSON.stringify(c.toSave()));
  const d = createConference({ ...base(), victors: [{ id: 1, points: 300 }, { id: 2, points: 100 }], want: () => 0, save: saved });
  assert.strictEqual(d.turn, c.turn);
  assert.deepStrictEqual(d.results(), c.results());
  assert.deepStrictEqual(d.victors, c.victors);
}

// ---- the computer asks for the valuable state first (price is value x modifiers, so value / price alone ties them) ----
{
  const V2 = { 1: 100, 2: 10 };
  const c = createConference({ loser: 9, states: [1, 2], value: i => V2[i], cost: (v, i, type) => (type === 'liberate' ? null : V2[i]), victors: [{ id: 1, points: 1 }] });
  c.victor(1).wallet = 100; // enough for one of them
  assert.deepStrictEqual(c.aiDemands(1).map(d => d.state), [1], 'the rich state is bought, not the cheap one');
}

// ---- land its armies hold (want 2) is worth contesting a rival's standing demand; land it merely likes (1.5) is not ----
{
  const mk = w => createConference({ ...base(), victors: [{ id: 1, points: 300 }, { id: 2, points: 300 }], want: (v, i) => (v === 1 && i === 1 ? w : 0) });
  for (const [w, asks] of [[2, true], [1.5, false]]) {
    const c = mk(w);
    c.holders.set(1, { victor: 2, type: 'take', since: c.turn }); c.victor(1).wallet = 500;
    assert.strictEqual(c.aiDemands(1).some(d => d.state === 1), asks, 'want ' + w);
  }
}

console.log('peace tests passed');

// ---- a human victor has every point from round 1 (unspent ones carry over); a computer's still come in instalments ----
{
  const c = createConference({ ...base(), victors: [{ id: 1, points: 300, human: true }, { id: 2, points: 100 }], want: () => 0 });
  const [a, b] = c.victors;
  assert.strictEqual(a.wallet, a.total, 'the human: everything at once');
  assert.strictEqual(b.wallet, Math.round(b.total / INSTALMENTS), 'the computer: its first instalment');
  assert.ok(c.submit(1, [{ state: 1, type: 'take' }, { state: 2, type: 'take' }]).ok, 'two big states in round 1');
  c.resolve(human);
  assert.strictEqual(a.wallet, a.total - 200);
  assert.strictEqual(a.issued, a.total, 'nothing more to come');
  c.submit(1, []); c.resolve(human);
  assert.strictEqual(a.wallet, a.total - 200, 'and nothing more given');
  // the same on every copy (multiplayer): a save restores the flag and the wallets
  const d = createConference({ ...base(), victors: [{ id: 1, points: 300, human: true }, { id: 2, points: 100 }], want: () => 0, save: JSON.parse(JSON.stringify(c.toSave())) });
  assert.deepStrictEqual(d.victors.map(v => [v.wallet, v.issued, !!v.human]), c.victors.map(v => [v.wallet, v.issued, !!v.human]));
}

// ---- unclaimed land gets cheaper every round (20% a round, down to 30%), so leftovers get carved up ----
{
  const c = createConference({ ...base(), victors: [{ id: 1, points: 100, human: true }], want: () => 0 });
  const p1 = c.priceFor(1, 2, 'take');
  c.submit(1, []); c.resolve(() => true);
  assert.strictEqual(c.priceFor(1, 2, 'take'), Math.round(p1 * 0.8), 'round 2: 20% cheaper');
  for (let k = 0; k < 8; k++) { c.submit(1, []); c.resolve(() => true); }
  if (!c.finished) assert.strictEqual(c.priceFor(1, 2, 'take'), Math.round(p1 * 0.3), 'never below 30%');
}
console.log('peace: unclaimed land discount ok');
