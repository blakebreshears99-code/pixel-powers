// Adopted from Inkling 2 Mini's draft local/drafts/modifiers.js (tested; see tests/modifiers.test.js).
(function (root) {
  "use strict";
  // civBuild / milBuild: construction speed of civil / military factories (economy laws)
  const KEYS = ["civOutput", "milOutput", "manpowerRate", "ppPerDay", "stability", "researchSpeed", "civBuild", "milBuild", "popGrowth", "trainingTime"];

  function collect(sources) {
    const totals = Object.fromEntries(KEYS.map(k => [k, 0]));
    const breakdown = Object.fromEntries(KEYS.map(k => [k, []]));
    for (const source of sources) {
      for (const [key, value] of Object.entries(source.modifiers || {})) {
        if (!KEYS.includes(key)) {
          throw new Error(`Unknown modifier key "${key}" for source "${source.id}"`);
        }
        totals[key] += value;
        breakdown[key].push({ id: source.id, value });
      }
    }
    return { totals, breakdown };
  }

  function apply(base, totals) {
    return {
      civ: Math.round(base.civ * (1 + (totals.civOutput || 0))),
      mil: Math.round(base.mil * (1 + (totals.milOutput || 0))),
      manpower: Math.round(base.population * (totals.manpowerRate || 0)),
      ppPerDay: base.ppPerDay + (totals.ppPerDay || 0),
      stability: Math.min(1, Math.max(0, base.stability + (totals.stability || 0))),
      researchDays: Math.max(1, Math.round(base.researchDays / (1 + (totals.researchSpeed || 0)))),
    };
  }

  const api = { collect, apply, KEYS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPModifiers = api;
})(typeof window !== "undefined" ? window : globalThis);
