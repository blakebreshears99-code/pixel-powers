// Adopted from Inkling 2 Mini's draft local/drafts/production2.js (49 tests; see tests/production.test.js).
// Production lines for one nation. Built units go to the nation's stockpile (game.js), not the line.
// createProduction({ costs }) where costs = local/drafts/equipmentCosts.js
//   cost: factory-days to produce ONE unit
// Lines are keyed by an internal id; each line makes one equipment.
//
// Methods:
//   add(equipmentId, factories) -> lineId   (creates a line; throws if the equipment is already in a line, or invalid)
//   remove(lineId) -> true                  (throws if unknown)
//   setFactories(lineId, n) -> line          (integer 0..15; throws otherwise)
//   setEquipment(lineId, equipmentId)        (switches the line's equipment; resets
//                                             efficiency to 0.1 and clears stock)
//   dailyTick(milOutputBonus, available)     -> { produced: { equipmentId: units } }
//                                             (available: nation's mil factories; throws if the
//                                              total assigned factories exceed it)
//   stockpile()                              -> { equipmentId: total units across lines }
//   toSave()                                 -> deep-serializable state object
//   load(saveObject)                         -> this           (restore; validates)
//
// Rules (mirror the draft spec):
//   - each factory makes 1 factory-day of value per day, times (1 + milOutputBonus)
//   - each line starts at efficiency 0.1 and rises 0.01/day, capped at 1.0
//   - switching a line's equipment resets its efficiency to 0.1
//   - at most 15 factories per line
//   - total factories assigned across all lines must not exceed the nation's mil
//     factories (pass `available` to dailyTick; throws otherwise)
//   - units produced per day are fractional and carry over into the line's stock

(function (root) {
"use strict";

const MAX_FACTORIES = Infinity; // no cap: a line takes as many factories as the nation gives it
const INIT_EFFICIENCY = 0.1;
const INCREMENT = 0.01;
const MAX_EFFICIENCY = 1.0;

function createProduction({ costs }) {
  if (!costs || typeof costs !== 'object') throw new Error('createProduction: costs object required');
  const costsMap = costs;

  let lines = [];
  let nextId = 1;

  function getCost(equipmentId) {
    let c = costsMap[equipmentId];
    if (!c || typeof c.cost !== 'number') throw new Error('unknown equipment: ' + equipmentId);
    return c;
  }

  function find(lineId) {
    const line = lines.find(l => l.id === lineId);
    if (!line) throw new Error('unknown line id: ' + lineId);
    return line;
  }

  function cloneLine(l) {
    return { id: l.id, equipmentId: l.equipmentId, factories: l.factories, efficiency: l.efficiency, stock: l.stock };
  }

  function api() {
    return {
      add(equipmentId, factories) {
        const c = getCost(equipmentId);
        if (!Number.isInteger(factories) || factories < 1 || factories > MAX_FACTORIES)
          throw new Error('add: factories must be an integer 1..' + MAX_FACTORIES);
        if (lines.some(l => l.equipmentId === equipmentId))
          throw new Error('add: line already exists for equipment ' + equipmentId);
        const line = { id: 'line-' + (nextId++), equipmentId, factories, efficiency: INIT_EFFICIENCY, stock: 0 };
        lines.push(line);
        return line.id;
      },

      remove(lineId) {
        find(lineId);
        lines = lines.filter(l => l.id !== lineId);
        return true;
      },

      setFactories(lineId, n) {
        const line = find(lineId);
        if (!Number.isInteger(n) || n < 0 || n > MAX_FACTORIES)
          throw new Error('setFactories: n must be an integer 0..' + MAX_FACTORIES);
        line.factories = n;
        return line;
      },

      setEquipment(lineId, equipmentId) {
        const line = find(lineId);
        getCost(equipmentId);
        if (line.equipmentId === equipmentId) return line;
        if (lines.some(l => l.id !== line.id && l.equipmentId === equipmentId))
          throw new Error('setEquipment: line already exists for equipment ' + equipmentId);
        // switching equipment: reset efficiency to 0.1 and discard leftover units of the old equipment
        line.equipmentId = equipmentId;
        line.efficiency = INIT_EFFICIENCY;
        line.stock = 0;
        return line;
      },

      dailyTick(milOutputBonus, available) {
        if (!Number.isFinite(milOutputBonus))
          throw new Error('dailyTick: milOutputBonus must be a finite number');
        const total = lines.reduce((s, l) => s + l.factories, 0);
        if (available !== undefined && total > available)
          throw new Error('dailyTick: total factories assigned (' + total + ') exceed available (' + available + ')');
        const produced = {};
        for (const line of lines) {
          const c = getCost(line.equipmentId);
          const units = line.factories * line.efficiency * (1 + milOutputBonus) / c.cost;
          produced[line.equipmentId] = units;
          line.stock += units;
          line.efficiency = Math.min(MAX_EFFICIENCY, line.efficiency + INCREMENT);
        }
        return { produced };
      },

      stockpile() {
        const out = {};
        for (const line of lines) out[line.equipmentId] = out[line.equipmentId] ?? 0;
        for (const line of lines) out[line.equipmentId] += line.stock;
        return out;
      },

      toSave() {
        return {
          nextId: nextId,
          lines: lines.map(cloneLine),
        };
      },

      load(save) {
        if (!save || typeof save !== 'object' || !Array.isArray(save.lines))
          throw new Error('load: save must be an object with a "lines" array');
        if (!Number.isInteger(save.nextId) || save.nextId < 1)
          throw new Error('load: save.nextId must be an integer >= 1');
        const seen = new Set();
        const newLines = save.lines.map(function (l) {
          if (!l || typeof l !== 'object') throw new Error('load: line entries must be objects');
          if (typeof l.id !== 'string' || !l.id) throw new Error('load: line id must be a string');
          if (seen.has(l.id)) throw new Error('load: duplicate line id ' + l.id);
          seen.add(l.id);
          if (typeof l.equipmentId !== 'string') throw new Error('load: line ' + l.id + ' missing equipmentId');
          getCost(l.equipmentId); // throws on unknown equipment
          if (!Number.isInteger(l.factories) || l.factories < 0 || l.factories > MAX_FACTORIES)
            throw new Error('load: line ' + l.id + ' factories out of range');
          if (!Number.isFinite(l.efficiency) || l.efficiency < 0 || l.efficiency > 1.0)
            throw new Error('load: line ' + l.id + ' efficiency out of range');
          if (!Number.isFinite(l.stock) || l.stock < 0)
            throw new Error('load: line ' + l.id + ' stock out of range');
          return { id: l.id, equipmentId: l.equipmentId, factories: l.factories, efficiency: l.efficiency, stock: l.stock };
        });
        lines = newLines;
        nextId = save.nextId;
        return api();
      },
    };
  }

  return api();
}

const api = { createProduction, MAX_FACTORIES, INIT_EFFICIENCY, INCREMENT, MAX_EFFICIENCY };
if (typeof module !== "undefined" && module.exports) module.exports = api;
else root.PPProduction = api;
})(typeof window !== "undefined" ? window : globalThis);
