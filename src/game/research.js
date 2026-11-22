// Adopted from Inkling 2 Mini's draft local/drafts/research.js (tested; see tests/research.test.js).
(function (root) {
  "use strict";
  function researchDays(tech, currentYear, bonusPercent) {
    if (!tech || typeof tech.year !== 'number' || typeof tech.days !== 'number') {
      throw new TypeError('tech must have numeric year and days');
    }
    const diff = currentYear - tech.year;
    let days;
    if (diff < 0) {
      // Ahead of time: add 50% of base days per year ahead
      days = tech.days * (1 + 0.5 * (-diff));
    } else if (diff > 0) {
      // Behind time: subtract 10% per year behind, capped at -30%
      const reduction = Math.min(0.1 * diff, 0.3);
      days = tech.days * (1 - reduction);
    } else {
      days = tech.days;
    }
    const bonus = typeof bonusPercent === 'number' ? bonusPercent : 0;
    days = days * (1 - bonus / 100);
    return Math.round(Math.max(days, 10));
  }

  const api = { researchDays };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPResearch = api;
})(typeof window !== "undefined" ? window : globalThis);
