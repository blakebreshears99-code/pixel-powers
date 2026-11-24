const fs = require("fs"), path = require("path");

// A second checkout can run the same benchmark with its old engine.
function setup(root = path.join(__dirname, ".."), bundled = false) {
  global.window = global;
  const imported = !bundled && fs.existsSync(path.join(root, "local/hoi4/worldstates.js"));
  const source = imported ? "local/hoi4" : "src";
  require(path.join(root, source, "worldmap.js"));
  require(path.join(root, source, "worldstates.js"));
  require(path.join(root, "src/nations.js"));
  const map = window.WORLDMAP, world = window.WORLDSTATES;
  const { createGame } = require(path.join(root, "src/game/game.js"));
  const { buildGraph, provinceGraph } = require(path.join(root, "src/game/graph.js"));
  const start = require(path.join(root, "src/game/start1936.js"));
  const graph = buildGraph(world, map.width), pgraph = provinceGraph(world, map.width, graph);
  const weights = new Map();
  for (const s of world.states) weights.set(s.owner, (weights.get(s.owner) || 0) + (s.weight || 0));
  const estimate = id => {
    const [name] = map.nations[id], major = window.NATIONS.majors.find(n => n.name === name);
    if (major) return { civ: major.civ, mil: major.mil, population: parseFloat(major.manpower) * 4e7 };
    const weight = weights.get(name) || 0;
    return { civ: Math.max(1, Math.round(Math.sqrt(weight) / 500)), mil: Math.max(1, Math.round(Math.sqrt(weight) / 1100)), population: Math.max(1e5, weight) };
  };
  return { map, world, start, imported, make: options => createGame({
    map, world, states: world.states, graph, pgraph, start, player: 0, aiPlayer: true, estimate, ...options,
  }) };
}

const date = d => [d.year, String(d.month).padStart(2, "0"), String(d.day).padStart(2, "0")].join("-");
module.exports = { setup, date };
