#!/usr/bin/env node
// production2.test.js — asserts efficiency growth, the cap, switch reset,
// fractional carry, save round trip, per-line cap and available limit.
// Expected output: "production2 tests passed (N)"
'use strict';
// fixture: Inkling's draft equipment costs (factory-days per unit)
const costs = {"infantry_equipment_0":{"cost":0.4,"unit":"rifle","perDivision":2000},"infantry_equipment_1":{"cost":0.5,"unit":"rifle","perDivision":2000},"infantry_equipment_2":{"cost":0.7,"unit":"rifle","perDivision":2000},"infantry_equipment_3":{"cost":0.9,"unit":"assault rifle","perDivision":2000},"truck":{"cost":3,"unit":"truck","perDivision":150},"apc":{"cost":5,"unit":"half-track","perDivision":50},"artillery_0":{"cost":3.5,"unit":"gun","perDivision":24},"artillery_1":{"cost":3.8,"unit":"gun","perDivision":24},"artillery_2":{"cost":4.5,"unit":"gun","perDivision":24},"artillery_3":{"cost":5.5,"unit":"gun","perDivision":24},"anti_tank_1":{"cost":4,"unit":"anti-tank gun","perDivision":12},"anti_tank_2":{"cost":5.5,"unit":"anti-tank gun","perDivision":12},"anti_air_1":{"cost":4.2,"unit":"anti-air gun","perDivision":6},"anti_air_2":{"cost":5.6,"unit":"anti-air gun","perDivision":6},"light_tank_0":{"cost":6,"unit":"light tank","perDivision":50},"light_tank_1":{"cost":7,"unit":"light tank","perDivision":50},"light_tank_2":{"cost":8.5,"unit":"light tank","perDivision":50},"medium_tank_1":{"cost":10,"unit":"medium tank","perDivision":40},"medium_tank_2":{"cost":12.5,"unit":"medium tank","perDivision":40},"heavy_tank_1":{"cost":14,"unit":"heavy tank","perDivision":30},"heavy_tank_2":{"cost":18,"unit":"heavy tank","perDivision":30},"fighter_0":{"cost":12,"unit":"plane","perDivision":50},"fighter_1":{"cost":14,"unit":"plane","perDivision":50},"fighter_2":{"cost":16,"unit":"plane","perDivision":50},"fighter_3":{"cost":19,"unit":"plane","perDivision":50},"cas_1":{"cost":16,"unit":"plane","perDivision":24},"cas_2":{"cost":22,"unit":"plane","perDivision":24},"bomber_1":{"cost":20,"unit":"plane","perDivision":24},"bomber_2":{"cost":26,"unit":"plane","perDivision":24},"destroyer_0":{"cost":22,"unit":"destroyer","perDivision":0},"destroyer_1":{"cost":25,"unit":"destroyer","perDivision":0},"destroyer_2":{"cost":30,"unit":"destroyer","perDivision":0},"cruiser_0":{"cost":32,"unit":"cruiser","perDivision":0},"cruiser_1":{"cost":36,"unit":"cruiser","perDivision":0},"cruiser_2":{"cost":42,"unit":"cruiser","perDivision":0},"battleship_0":{"cost":46,"unit":"battleship","perDivision":0},"battleship_1":{"cost":52,"unit":"battleship","perDivision":0},"carrier_1":{"cost":55,"unit":"carrier","perDivision":0},"submarine_0":{"cost":23,"unit":"submarine","perDivision":0},"submarine_1":{"cost":27,"unit":"submarine","perDivision":0},"submarine_2":{"cost":31,"unit":"submarine","perDivision":0}};
const { createProduction } = require('../src/game/production.js');

let n = 0;
let failures = 0;
function assert(cond, msg) {
  n++;
  if (!cond) { failures++; console.error('FAIL [' + n + '] ' + msg); }
  else console.log('ok [' + n + '] ' + msg);
}
function expectThrow(fn, msg, needle) {
  try { fn(); assert(false, msg + ' (did not throw)'); }
  catch (e) { assert(!needle || e.message.indexOf(needle) !== -1, msg + ' (' + e.message + ')'); }
}
function close(a, b, eps) { return Math.abs(a - b) <= (eps ?? 1e-6); }
function fresh() { return createProduction({ costs }); }

// --- creation + validation ---
assert(typeof createProduction === 'function', 'createProduction is a function');
const p = fresh();
const idArt = p.add('artillery_0', 2);
assert(typeof idArt === 'string' && idArt.length > 0, 'add returns a line id');
assert(p.toSave().lines[0].efficiency === 0.1, 'line starts at efficiency 0.1');
assert(p.toSave().lines[0].stock === 0, 'line starts with 0 stock');
assert(p.toSave().lines[0].factories === 2, 'factories recorded (2)');
assert(p.stockpile().artillery_0 === 0, 'stockpile reports 0 for a fresh line');

expectThrow(() => p.add('nonexistent_equipment', 2), 'add: unknown equipment', 'unknown equipment');
expectThrow(() => p.add('artillery_0', 0), 'add: factories >= 1', 'integer 1..');
{ const big = p.add('anti_tank_1', 400); assert(p.toSave().lines.find(l => l.id === big).factories === 400, 'add: no cap on factories per line'); p.remove(big); }

// --- setFactories ---
assert(p.setFactories(idArt, 3).factories === 3, 'setFactories updates the line');
expectThrow(() => p.setFactories('line-99', 3), 'setFactories: unknown line id', 'unknown line');
assert(p.setFactories(idArt, 300).factories === 300, 'setFactories: no cap per line'); p.setFactories(idArt, 3);
expectThrow(() => p.setFactories(idArt, -1), 'setFactories: factories >= 0', 'integer 0..');

// --- dailyTick: units = factories * efficiency * (1+bonus) / cost ---
const r1 = p.dailyTick(0.5, 10);
// 3 * 0.1 * 1.5 / 3.5 = 0.128571...
assert(close(r1.produced.artillery_0, 3 * 0.1 * 1.5 / 3.5, 1e-6),
  'produced per day is factories*eff*(1+bonus)/cost = ' + r1.produced.artillery_0.toFixed(6));

// --- efficiency grows 0.01/day ---
const effAfter1 = p.toSave().lines[0].efficiency;
assert(effAfter1 === 0.11, 'efficiency rises after 1 tick: ' + effAfter1);
p.dailyTick(0, 10);
assert(p.toSave().lines[0].efficiency === 0.12, 'efficiency rises by exactly 0.01: ' + p.toSave().lines[0].efficiency);
p.dailyTick(0, 10);
p.dailyTick(0, 10);
p.dailyTick(0, 10);
p.dailyTick(0, 10);
assert(close(p.toSave().lines[0].efficiency, 0.16, 1e-6), 'efficiency after 4 more ticks: ' + p.toSave().lines[0].efficiency);

// --- efficiency is capped at 1.0 ---
for (let i = 0; i < 90; i++) p.dailyTick(0, 20);
assert(p.toSave().lines[0].efficiency === 1.0, 'efficiency capped at 1.0 after many ticks');
assert(p.toSave().lines[0].efficiency <= 1.0, 'efficiency never exceeds 1.0');

const beforeReselect = p.toSave().lines[0];
p.setEquipment(idArt, beforeReselect.equipmentId);
assert(p.toSave().lines[0].efficiency === 1 && p.toSave().lines[0].stock === beforeReselect.stock, 'keeping the same equipment preserves efficiency and stock');

// --- switch reset ---
p.setFactories(idArt, 4);
assert(p.setEquipment(idArt, 'medium_tank_1').equipmentId === 'medium_tank_1', 'setEquipment switches the line equipment mid-line');
assert(p.toSave().lines[0].efficiency === 0.1, 'efficiency resets to 0.1 on switch');
assert(p.toSave().lines[0].stock === 0, 'leftover units of old equipment cleared on switch');
assert(p.toSave().lines[0].factories === 4, 'factories carry over to the new equipment (4)');

// --- fractional carry ---
const pf = fresh();
pf.add('infantry_equipment_0', 1); // cost 0.4, 1 factory
const expTick = (eff) => 1 * eff / 0.4;
const t1 = pf.dailyTick(0, 15); // eff 0.1
assert(close(t1.produced.infantry_equipment_0, expTick(0.1)), 'produced this day is 0.25 units');
assert(close(pf.stockpile().infantry_equipment_0, expTick(0.1)), 'stockpile accumulates the day\'s units (0.25)');
pf.dailyTick(0, 15); // eff 0.11
assert(close(pf.stockpile().infantry_equipment_0, expTick(0.1) + expTick(0.11), 1e-6),
  'fractional units carry over across days (0.525)');
pf.dailyTick(0, 15); // eff 0.12
pf.dailyTick(0, 15); // eff 0.13
assert(close(pf.stockpile().infantry_equipment_0,
  expTick(0.1) + expTick(0.11) + expTick(0.12) + expTick(0.13), 1e-6),
  'fractional units carry over across many days (1.15)');
pf.dailyTick(0, 15); // eff 0.14
assert(close(pf.stockpile().infantry_equipment_0,
  expTick(0.1) + expTick(0.11) + expTick(0.12) + expTick(0.13) + expTick(0.14), 1e-6),
  'fractional units carry over across many days (1.5)');

// --- stockpile aggregates across lines ---
const pa = fresh();
pa.add('medium_tank_1', 2);
pa.add('artillery_1', 3);
const ra = pa.dailyTick(0, 15);
assert(close(ra.produced.medium_tank_1, 2 * 0.1 / 10),
  'produced dict has medium_tank_1 = ' + ra.produced.medium_tank_1.toFixed(4));
assert(close(ra.produced.artillery_1, 3 * 0.1 / 3.8),
  'produced dict has artillery_1 = ' + ra.produced.artillery_1.toFixed(4));
assert(close(pa.stockpile().medium_tank_1, 2 * 0.1 / 10) && close(pa.stockpile().artillery_1, 3 * 0.1 / 3.8),
  'stockpile aggregates across lines');

// --- save / load round trip ---
const pc = fresh();
const idSave = pc.add('fighter_0', 5);
pc.dailyTick(0.25, 15);
pc.dailyTick(0, 15);
const saved = pc.toSave();
const savedEff = pc.toSave().lines[0].efficiency;
const savedStock = pc.stockpile().fighter_0;
const d = fresh();
d.load(saved);
assert(close(d.stockpile().fighter_0, savedStock, 1e-6), 'load restores the saved stock (' + savedStock.toFixed(6) + ')');
assert(d.toSave().lines[0].efficiency === savedEff, 'load restores efficiency (' + savedEff + ')');
assert(d.toSave().lines[0].factories === 5, 'load restores factories (5)');
assert(d.toSave().nextId === saved.nextId, 'load restores the id counter (' + saved.nextId + ')');
d.setFactories(idSave, 3);
d.dailyTick(0, 15);
assert(d.toSave().lines[0].factories === 3, 'modified instance has new factory count');
d.load(saved);
assert(close(d.stockpile().fighter_0, savedStock, 1e-6), 'load again restores the saved state');
assert(d.toSave().lines[0].factories === 5, 'load again restores the saved factory count');

// --- toSave snapshots are not live references ---
const pSnapshot = fresh();
pSnapshot.add('infantry_equipment_0', 1);
const sa = pSnapshot.toSave();
pSnapshot.dailyTick(0, 15);
assert(sa.lines[0].stock === 0, 'toSave returns a snapshot; later ticks do not mutate it');

// --- remove ---
const pr = fresh();
const idR1 = pr.add('destroyer_0', 3);
const idR2 = pr.add('heavy_tank_1', 4);
pr.dailyTick(0, 15);
assert(pr.stockpile().heavy_tank_1 > 0, 'removed line produces before being removed');
pr.remove(idR2);
assert(!('heavy_tank_1' in pr.stockpile()), 'remove drops the removed line entirely');
assert('heavy_tank_1' in pr.stockpile() === false, 'stockpile no longer reports the removed equipment');
assert(pr.stockpile().destroyer_0 > 0, 'remaining line still produces/reports its stock');
assert(pr.toSave().lines.filter(l => l.equipmentId === 'heavy_tank_1').length === 0,
  'removed line is gone from the save');

// --- available limit: total factories assigned must not exceed it ---
const pa2 = fresh();
pa2.add('medium_tank_1', 5);
pa2.add('heavy_tank_1', 5);
expectThrow(() => pa2.dailyTick(0, 9), 'dailyTick: total factories (10) exceed available (9)', 'exceed available');
assert(typeof pa2.dailyTick(0, 10) === 'object', 'dailyTick passes when total factories equal available (10)');
assert(pa2.toSave().lines.length === 2, 'lines still intact after the allowed tick');

// --- duplicate equipment lines throw ---
const dup = fresh();
dup.add('medium_tank_1', 2);
expectThrow(() => dup.add('medium_tank_1', 2), 'add: second line for medium_tank_1', 'already exists');

// --- setEquipment throws when target equipment is already in a line ---
const dup2 = fresh();
const idDup2 = dup2.add('medium_tank_1', 4);
dup2.add('artillery_1', 2);
expectThrow(() => dup2.setEquipment(idDup2, 'artillery_1'),
  'setEquipment: target equipment already in a line', 'already exists');

// --- test summary ---
if (failures === 0) {
  console.log('production2 tests passed (' + n + ' assertions)');
  // (continues with the in-game checks below)
} else {
  console.log('production2 tests FAILED: ' + failures + ' of ' + n + ' failed');
  process.exit(1);
}
// in the game: 1936 lines exist, equipment flows into the stockpile, the player's orders are checked
const A = require("assert");
{
  const { createGame, loadGame } = require("../src/game/game.js");
  const START = require("../src/game/start1936.js");
  const map = { nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"]], info: [{ tag: "GER" }, { tag: "POL" }] };
  const states = [{ id: 1, name: "Berlin", owner: "GER", manpower: 5e6, civ: 10, mil: 20, infra: 4, category: "metropolis" },
    { id: 2, name: "Warszawa", owner: "POL", manpower: 3e6, civ: 5, mil: 6, infra: 3, category: "city" }];
  const g = createGame({ map, states, start: START, player: 0, focusData: { trees: {}, ai: {}, spirits: {} } });
  const lines = g.production.toSave().lines;
  A.ok(lines.length >= 3, "1936 production lines exist");
  A.ok(lines.reduce((a, l) => a + l.factories, 0) <= 20, "never more works than the nation has");
  for (let d = 0; d < 60; d++) g.clock.advanceHours(24);
  A.ok((g.player.stockpile.infantry_equipment_0 || 0) > 100, "rifles pile up");
  A.strictEqual(g.addLine("medium_tank_2", 5).ok, false, "can't build what isn't researched");
  const back = loadGame(g.serialize(), { map, states, starts: { 1936: START }, focusData: { trees: {}, ai: {}, spirits: {} } }).game;
  A.deepStrictEqual(back.production.toSave().lines.map(l => l.equipmentId), g.production.toSave().lines.map(l => l.equipmentId), "lines saved");
  A.ok(Math.abs(back.player.stockpile.infantry_equipment_0 - g.player.stockpile.infantry_equipment_0) < 1e-6, "stockpile saved");
  console.log("production in the game ok");
}
