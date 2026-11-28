// Adopted from Inkling 2 Mini's draft local/drafts/construction.js (tested; see tests/construction.test.js).
(function (root) {
  "use strict";
  // local/drafts/construction.js
  // Plain JS, no imports. Construction queue for "Pixel Powers".

  // aa (anti-air), airbase and hub (supply hub) are state levels like infra: they need no building slot
  const COST = { civ: 10800, mil: 7200, infra: 3000, dock: 5400, fort: 500, coastalFort: 500, stronghold: 20000, aa: 1500, airbase: 2500, hub: 6000 };
  const MAX_LEVEL = { infra: 5, fort: 10, coastalFort: 10, aa: 5, airbase: 5, hub: 1 };
  const isFort = type => type === "fort" || type === "coastalFort";
  const costOf = project => COST[project.type] + (isFort(project.type) ? 500 * (project.level || 0) : 0);
  const FACTORY_POINTS = 5;
  const MAX_FACTORIES_PER_PROJECT = 15;

  function createQueue() {
    let projects = [];
    let nextId = 1;

    function add(type, stateId, province, level) {
      if (!(type in COST)) throw new Error(`Unknown project type: ${type}`);
      const project = { id: nextId++, type, stateId, progress: 0 };
      if (province) Object.assign(project, { province, level });
      projects.push(project);
      return project;
    }

    function remove(id) {
      const idx = projects.findIndex(p => p.id === id);
      if (idx === -1) return false;
      const [removed] = projects.splice(idx, 1);
      if (removed.province) for (const project of projects) {
        if (project.type !== removed.type || project.province !== removed.province || project.level <= removed.level) continue;
        project.level--;
        project.progress = Math.min(project.progress, costOf(project));
      }
      return true;
    }

    function moveUp(id) {
      const idx = projects.findIndex(p => p.id === id);
      if (idx <= 0) return false;
      const next = projects[idx], previous = projects[idx - 1];
      if (next.province && next.province === previous.province && next.type === previous.type) {
        [next.level, previous.level] = [previous.level, next.level];
        next.progress = Math.min(next.progress, costOf(next));
      }
      [projects[idx - 1], projects[idx]] = [next, previous];
      return true;
    }

    function list() {
      return projects.map(p => ({ ...p }));
    }

    // speed: optional per-type multipliers, e.g. { civ: 1.15, mil: 0.5 } (economy laws)
    function dailyTick(civFactories, speed) {
      const done = [];
      let remaining = civFactories;
      for (const project of projects) {
        const cap = Math.min(remaining, MAX_FACTORIES_PER_PROJECT);
        project.progress += cap * FACTORY_POINTS * (speed ? (typeof speed === "function" ? speed(project) : speed[project.type] ?? 1) : 1);
        remaining -= cap;
      }
      const still = [];
      for (const project of projects) {
        if (project.progress >= costOf(project)) {
          const { progress, ...completed } = project;
          done.push(completed);
        } else {
          still.push(project);
        }
      }
      projects = still;
      return done;
    }

    // restore a saved queue (ids and progress kept)
    function load(saved) {
      projects = saved.filter(p => p.type in COST).map(p => ({ id: p.id, type: p.type, stateId: p.stateId, progress: p.progress || 0, ...(p.province ? { province: p.province, level: p.level } : {}) }));
      nextId = projects.reduce((m, p) => Math.max(m, p.id), 0) + 1;
    }

    const size = () => projects.length;
    const count = (stateId, type, province) => { let n = 0; for (const p of projects) if (p.stateId === stateId && p.type === type && (!province || p.province === province)) n++; return n; };
    return { add, remove, moveUp, list, dailyTick, load, size, count };
  }

  const api = { createQueue, COST, MAX_LEVEL, isFort, costOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPConstruction = api;
})(typeof window !== "undefined" ? window : globalThis);
