// Adopted from Inkling 2 Mini's draft local/drafts/construction.js (tested; see tests/construction.test.js).
(function (root) {
  "use strict";
  // local/drafts/construction.js
  // Plain JS, no imports. Construction queue for "Pixel Powers".

  const COST = { civ: 10800, mil: 7200, infra: 3000, dock: 5400, fort: 1500, coastalFort: 1800 };
  const MAX_LEVEL = { infra: 5, fort: 10, coastalFort: 10 };
  const FACTORY_POINTS = 5;
  const MAX_FACTORIES_PER_PROJECT = 15;

  function createQueue() {
    let projects = [];
    let nextId = 1;

    function add(type, stateId) {
      if (!(type in COST)) throw new Error(`Unknown project type: ${type}`);
      const project = { id: nextId++, type, stateId, progress: 0 };
      projects.push(project);
      return project;
    }

    function remove(id) {
      const idx = projects.findIndex(p => p.id === id);
      if (idx === -1) return false;
      projects.splice(idx, 1);
      return true;
    }

    function moveUp(id) {
      const idx = projects.findIndex(p => p.id === id);
      if (idx <= 0) return false;
      [projects[idx - 1], projects[idx]] = [projects[idx], projects[idx - 1]];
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
        project.progress += cap * FACTORY_POINTS * (speed && speed[project.type] !== undefined ? speed[project.type] : 1);
        remaining -= cap;
      }
      const still = [];
      for (const project of projects) {
        if (project.progress >= COST[project.type]) {
          done.push({ id: project.id, type: project.type, stateId: project.stateId });
        } else {
          still.push(project);
        }
      }
      projects = still;
      return done;
    }

    // restore a saved queue (ids and progress kept)
    function load(saved) {
      projects = saved.filter(p => p.type in COST).map(p => ({ id: p.id, type: p.type, stateId: p.stateId, progress: p.progress || 0 }));
      nextId = projects.reduce((m, p) => Math.max(m, p.id), 0) + 1;
    }

    const size = () => projects.length;
    const count = (stateId, type) => { let n = 0; for (const p of projects) if (p.stateId === stateId && p.type === type) n++; return n; };
    return { add, remove, moveUp, list, dailyTick, load, size, count };
  }

  const api = { createQueue, COST, MAX_LEVEL };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPConstruction = api;
})(typeof window !== "undefined" ? window : globalThis);
