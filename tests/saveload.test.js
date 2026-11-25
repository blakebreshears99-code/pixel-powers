// Run: node tests/saveload.test.js
// A loaded save plays on exactly as the game it was saved from: the dice, the battles under way, the bombers' and
// landings' timers, trade losses and each nation's state order all travel in the save.
'use strict';

const assert = require('node:assert');
const { setup, date } = require('../tools/sim_setup.js');
const { loadGame } = require('../src/game/game.js');

const { make, map, world, start } = setup(undefined, true); // the bundled map, as every checkout has it
const weights = new Map();
for (const s of world.states) weights.set(s.owner, (weights.get(s.owner) || 0) + (s.weight || 0));
const estimate = id => {
  const [name] = map.nations[id], major = window.NATIONS.majors.find(n => n.name === name);
  if (major) return { civ: major.civ, mil: major.mil, population: parseFloat(major.manpower) * 4e7 };
  const weight = weights.get(name) || 0;
  return { civ: Math.max(1, Math.round(Math.sqrt(weight) / 500)), mil: Math.max(1, Math.round(Math.sqrt(weight) / 1100)), population: Math.max(1e5, weight) };
};
const load = g => loadGame(g.serialize(), { map, states: structuredClone(world.states), starts: { [start.id]: start }, estimate, world, graph: g.graph }).game;

// the world as plain numbers: who owns what, every division, every stockpile
const picture = g => JSON.stringify({
  owners: g.states.map(s => s.owner),
  divisions: g.army.divisions.map(d => [d.id, d.owner, d.prov, d.men, d.org, d.eq]),
  stock: g.nations.map(n => n.stockpile),
  fleets: g.navy.fleets.map(f => [f.id, f.region, f.ships, f.org]),
  wings: g.air.wings.map(w => [w.id, w.zone, w.planes, w.org]),
});

// the all-AI game keeps that setting through a save
const a = make({ seed: 0 });
while (date(a.clock.now()) < '1936-09-01') a.clock.advanceHours(24); // the Spanish Civil War is being fought
let b = load(a);
assert.strictEqual(b.seed, a.seed);
assert.strictEqual(picture(a), picture(b), 'the loaded game starts where the saved one was');
for (let day = 1; day <= 150; day++) {
  a.clock.advanceHours(24); b.clock.advanceHours(24);
  if (day === 75) { b = load(b); a.serialize(); } // a second load from a loaded game
  assert.strictEqual(picture(a), picture(b), 'saved and loaded games part on ' + date(a.clock.now()));
}

// an older save (no dice, no battles, resistance as a bare list) still loads
const old = JSON.parse(a.serialize());
delete old.state.rolls; delete old.state.stateOrder;
old.state.army.rng = 0; delete old.state.army.battles; delete old.state.army.landed;
old.state.occ = old.state.occ.r;
const legacy = loadGame(JSON.stringify(old), { map, states: structuredClone(world.states), starts: { [start.id]: start }, estimate, world, graph: a.graph }).game;
for (let day = 0; day < 10; day++) legacy.clock.advanceHours(24);
assert.ok(legacy.army.divisions.length > 0);

console.log('saveload tests passed');

// a peace conference saved half-way loads at the same turn, with the same demands standing
{
  const tags = make({ seed: 1 }).nations.map(n => n.tag), GER = tags.indexOf('GER'), POL = tags.indexOf('POL'), SOV = tags.indexOf('SOV');
  const g = make({ seed: 1, player: GER, aiPlayer: false });
  g.doAction({ type: 'war', target: 'POL' }, { root: GER });
  g.doAction({ type: 'war', target: 'POL' }, { root: SOV });
  const pol = g.nations[POL].states.map(s => s.index);
  pol.forEach((i, k) => g.army.occupy(i, k % 2 ? SOV : GER));
  g.army.capitulate(POL);
  assert.ok(g.conference, 'a conference');
  assert.ok(g.peaceSubmit([{ state: pol[0], type: 'take' }]).ok);
  g.peaceTurn();
  const h = load(g), c = g.conference.peace, d = h.conference && h.conference.peace;
  assert.ok(d, 'the conference survives the save');
  assert.strictEqual(d.turn, c.turn);
  assert.deepStrictEqual(d.results(), c.results());
  assert.deepStrictEqual(d.victors.map(v => [v.id, v.wallet]), c.victors.map(v => [v.id, v.wallet]));
  assert.ok(h.peaceLeave().ok && !h.conference, 'and can be finished');
  console.log('saveload conference test passed');
}
