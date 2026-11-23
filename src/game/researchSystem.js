// Adopted from Inkling 2 Mini's draft local/drafts/researchSystem.js (tested; see tests/researchSystem.test.js).
(function (root) {
  "use strict";
  const { researchDays } = (typeof module !== "undefined" && module.exports ? require("./research.js") : root.PPResearch);

  function createResearch({ techs, slots: slotCount, researched = [] }) {
    let slots = slotCount;
    const techById = new Map();
    for (const t of techs) {
      techById.set(t.id, t);
    }

    const done = new Set(researched);
    const activeSlots = new Map(); // id -> daysLeft

    function canResearch(id) {
      const tech = techById.get(id);
      if (!tech) return false;
      if (done.has(id)) return false;
      if (activeSlots.has(id)) return false;
      for (const req of (tech.requires || [])) {
        if (!done.has(req)) return false;
      }
      // either/or prerequisites: at least one must be done
      if ((tech.requiresAny || []).length && !tech.requiresAny.some(r => done.has(r))) return false;
      // exclusive paths (doctrines etc.): blocked once a rival is done or in a slot, in either direction
      if (excludedBy(id)) return false;
      return true;
    }
    // the rival tech that rules this one out, or null
    function excludedBy(id) {
      const tech = techById.get(id);
      for (const other of techById.values()) {
        const rival = (tech.excludes || []).includes(other.id) || (other.excludes || []).includes(id);
        if (rival && other.id !== id && (done.has(other.id) || activeSlots.has(other.id))) return other.id;
      }
      return null;
    }

    function start(id, currentYear, bonusPercent = 0) {
      if (!canResearch(id)) {
        throw new Error(`Cannot start research on ${id}`);
      }
      if (activeSlots.size >= slots) {
        throw new Error('No free research slot');
      }
      const tech = techById.get(id);
      activeSlots.set(id, researchDays(tech, currentYear, bonusPercent));
      return true;
    }

    function cancel(id) {
      if (activeSlots.has(id)) {
        activeSlots.delete(id);
        return true;
      }
      return false;
    }

    function dailyTick() {
      const finished = [];
      for (const [id, days] of [...activeSlots.entries()]) {
        const next = days - 1;
        if (next <= 0) {
          activeSlots.delete(id);
          done.add(id);
          finished.push(id);
        } else {
          activeSlots.set(id, next);
        }
      }
      return finished;
    }

    function active() {
      return [...activeSlots.entries()].map(([id, daysLeft]) => ({ id, daysLeft }));
    }

    function isResearched(id) {
      return done.has(id);
    }

    // restore saved laboratories exactly (days left kept)
    function loadActive(list) {
      activeSlots.clear();
      for (const a of list || []) if (techById.has(a.id) && !done.has(a.id) && activeSlots.size < slots) activeSlots.set(a.id, Math.max(1, a.daysLeft | 0));
    }

    const activeCount = () => activeSlots.size;
    // a focus can add a laboratory or hand over a technology
    function setSlots(n) { slots = n; }
    function grant(id) { if (!techById.has(id) || excludedBy(id)) return false; activeSlots.delete(id); const had = done.has(id); done.add(id); return !had; }
    return { canResearch, start, cancel, dailyTick, active, activeCount, isResearched, loadActive, excludedBy, setSlots, grant };
  }

  const api = { createResearch };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPResearchSystem = api;
})(typeof window !== "undefined" ? window : globalThis);
