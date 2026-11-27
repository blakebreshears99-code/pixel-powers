const fs = require("fs"), path = require("path");

// A second checkout can run the same benchmark with its old engine.
function setup(root = path.join(__dirname, ".."), bundled = false) {
  global.window = global;
  const requested = process.argv.find(a => a.startsWith("--import="))?.slice(9);
  const local = path.resolve(requested || path.join(root, "local/hoi4"));
  const imported = !bundled && fs.existsSync(path.join(local, "worldstates.js"));
  if (requested && !bundled && !imported) throw new Error("No imported worldstates.js in " + local);
  const source = imported ? local : path.join(root, "src");
  require(path.join(source, "worldmap.js"));
  require(path.join(source, "worldstates.js"));
  require(path.join(root, "src/nations.js"));
  const map = window.WORLDMAP, world = window.WORLDSTATES;
  const { createGame, loadGame } = require(path.join(root, "src/game/game.js"));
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
  }),
  // a saved game (g.serialize()) back on the same map: the 1943 snapshots of tools/war_outcome.js --snap
  load: text => loadGame(text, { map, world, states: world.states, graph, pgraph, starts: { [start.id]: start }, estimate }).game };
}

const date = d => [d.year, String(d.month).padStart(2, "0"), String(d.day).padStart(2, "0")].join("-");
module.exports = { setup, date };
