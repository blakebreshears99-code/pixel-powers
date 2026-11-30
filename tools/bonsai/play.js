// The computer plays the new trees: one Alternate-history game per seed (every altOnly nation is the computer's).
// Reports, per nation, the political path it took, how many focuses it finished and whether it reached that path's
// capstone. Usage: node tools/bonsai/play.js SEED [end=1942-01-01] [TAG ...]   (prints one JSON line)
const P = require("path").join(__dirname, "..", "..");
const { setup, date } = require(P + "/tools/sim_setup.js");
const DATA = require(P + "/src/game/focusData.js");
const { make } = setup();
const [seed = "1", end = "1942-01-01", ...only] = process.argv.slice(2);
const g = make({ seed: +seed, historicalAI: false });
const tags = only.length ? only : DATA.altOnly;
while (date(g.clock.now()) < end) g.clock.advanceHours(24);
const out = {};
for (const tag of tags) {
  const n = g.nations.find(x => x.tag === tag); if (!n) continue;
  const fs = g.focusOf(n.id), path = (g.pathOf(n.id) || {}).path;
  if (fs.focuses[0].id !== DATA.trees[tag][0].id) throw new Error(tag + " is not on its own tree");
  const done = fs.doneList();
  const cap = fs.focuses.find(f => f.path === path && f.reward && f.reward.spirit);
  out[tag] = { path, done: done.length, cap: cap ? fs.isDone(cap.id) : false, gov: n.ideology, alive: n.states.length > 0, current: fs.current ? fs.current.id : null };
}
console.log(JSON.stringify({ seed: +seed, end, out }));
