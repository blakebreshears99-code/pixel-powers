const assert = require("assert");
const { createGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

// A and B share a war against C. The pocket touches B on both sides and the sea
// link to A is deliberately excluded from the land border.
const map = { nations: [["A", "#aaa", "AAA"], ["B", "#bbb", "BBB"], ["C", "#ccc", "CCC"], ["D", "#ddd", "DDD"]] };
const states = [0, 1, 2, 1, 2, 3, 2].map((owner, i) => ({ id: i + 1, name: "State " + i, owner: map.nations[owner][2] }));
const graph = {
  size: states.length, coast: [false, true, false, false, false, false, false, false],
  adj: [[], [5], [3], [2, 4], [3], [1], [7], [6]],
  sea: [[], [3], [], [1], [], [], [], []], dist: () => 100,
};
function setup(aiPlayer) {
  const g = createGame({ map, states, graph, start: START, player: 0, aiPlayer });
  g.doAction({ type: "faction_join", target: "AAA" }, { root: 1 });
  g.doAction({ type: "war", target: "CCC" }, { root: 0 });
  g.doAction({ type: "war", target: "CCC" }, { root: 3 });
  return g;
}
{
  const g = setup(false), a = g.army;
  a.occupyProv(3, 0);
  assert.equal(a.provCtrl(3), 1, "player capture behind B's land border goes to B");
  a.occupyProv(5, 0);
  assert.equal(a.provCtrl(5), 0, "player keeps its own contiguous capture");
  a.occupyProv(7, 0);
  assert.equal(a.provCtrl(7), 0, "a country in a separate war is not a co-belligerent");
}
{
  const g = setup(true);
  // Load a pre-existing pocket and capitulate through the normal settlement path.
  const saved = g.army.toSave();
  saved.ctrl[2] = 0;
  g.army.load(saved);
  g.army.capitulate(2, g.wars[0]);
  assert.equal(g.states[2].owner, 1, "a landlocked pocket is handed to the surrounding victor");
  assert.equal(g.states[4].owner, 0, "the contiguous state stays with A");
}
{
  const g = setup(false);
  g.army.occupyProv(5, 0);
  g.army.capitulate(2, g.wars[0]);
  // Let the daily tick remove the concluded wars before the player chooses terms.
  g.clock.advanceHours(24);
  assert.ok(g.settlePeace({ take: [3] }).ok);
  assert.equal(g.states[2].owner, 1, "the conference retains the original coalition after the war closes");
}
console.log("all tests passed (co-belligerent captures, capitulation enclaves, player terms)");
