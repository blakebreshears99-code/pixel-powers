// A nation's national focus: one focus at a time, prerequisites, exclusive paths, earliest years.
// No DOM, no rewards here (game.js applies those when a focus completes).
(function (root) {
  "use strict";

  function createFocus(tree) {
    const focuses = tree || [];
    const byId = new Map(focuses.map(f => [f.id, f]));
    // rivals both ways: a focus excludes another if either lists the other
    const rivals = new Map(focuses.map(f => [f.id, new Set(f.excludes || [])]));
    for (const f of focuses) for (const x of f.excludes || []) if (rivals.has(x)) rivals.get(x).add(f.id);
    let done = new Set(), current = null; // current = { id, daysLeft }

    // the focus that rules this one out (done or in progress), or null
    function excludedBy(id) {
      for (const r of rivals.get(id) || []) if (done.has(r) || (current && current.id === r)) return r;
      return null;
    }
    function missing(id) {
      const f = byId.get(id);
      const all = (f.requires || []).filter(r => !done.has(r));
      const any = f.requiresAny && f.requiresAny.length && !f.requiresAny.some(r => done.has(r)) ? f.requiresAny : [];
      return all.length ? all : any;
    }
    // "done" | "current" | "excluded" | "locked" | "open"
    function status(id) {
      if (done.has(id)) return "done";
      if (current && current.id === id) return "current";
      if (excludedBy(id)) return "excluded";
      if (missing(id).length) return "locked";
      return "open";
    }
    const canStart = id => byId.has(id) && !current && status(id) === "open";
    function start(id) {
      if (!canStart(id)) return false;
      current = { id, daysLeft: byId.get(id).days };
      return true;
    }
    // a bookmark start: the focus already under way, this many days from done
    function resume(id, daysLeft) { if (!byId.has(id) || done.has(id)) return false; current = { id, daysLeft: Math.max(1, daysLeft | 0) }; return true; }
    function cancel() { const had = !!current; current = null; return had; }
    // one day of work; returns the completed focus or null. A focus can't finish before its year (or its date, yyyymmdd).
    function dailyTick(year, today) {
      if (!current) return null;
      const f = byId.get(current.id);
      if (current.daysLeft > 1) { current.daysLeft--; return null; }
      if (f.year && year < f.year) return null; // ready, waiting for its year
      if (f.date && today && today < f.date) return null; // ready, waiting for its day (HOI4: date > ... in available)
      done.add(f.id);
      current = null;
      return f;
    }
    // a focus done some other way (a start date that begins with it done)
    function complete(id) { if (byId.has(id)) { done.add(id); if (current && current.id === id) current = null; } }
    const available = () => focuses.filter(f => !current && status(f.id) === "open");
    function toSave() { return { done: [...done], current: current ? [current.id, current.daysLeft] : 0 }; }
    function load(s) {
      done = new Set((s && s.done || []).filter(id => byId.has(id)));
      current = s && s.current && byId.has(s.current[0]) ? { id: s.current[0], daysLeft: Math.max(1, s.current[1] | 0) } : null;
    }

    return {
      focuses, byId, status, canStart, start, resume, cancel, dailyTick, complete, available, excludedBy, missing,
      isDone: id => done.has(id), doneList: () => [...done], get current() { return current && { ...current }; },
      toSave, load,
    };
  }

  const api = { createFocus };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPFocus = api;
})(typeof window !== "undefined" ? window : globalThis);
