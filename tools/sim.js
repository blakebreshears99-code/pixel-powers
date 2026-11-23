// Balance check: every nation played by the AI from the start date to 1 Sep 1939 (or --until=YYYY-MM).
// Usage: node tools/sim.js [--until=1939-09] [--difficulty=regular] [--json]
// Uses your own HOI4 import (local/hoi4) when present, else the bundled map.
// Prints the majors' factories at the start and the end next to typical HOI4 numbers for Sept 1939.
const fs = require("fs"), path = require("path");
global.window = global;
const root = path.join(__dirname, "..");
const local = fs.existsSync(path.join(root, "local/hoi4/worldstates.js"));
require(path.join(root, local ? "local/hoi4/worldmap.js" : "src/worldmap.js"));
require(path.join(root, local ? "local/hoi4/worldstates.js" : "src/worldstates.js"));
const { createGame } = require(path.join(root, "src/game/game.js"));
const START = require(path.join(root, "src/game/start1936.js"));

const arg = k => (process.argv.find(a => a.startsWith("--" + k + "=")) || "").split("=")[1];
const [uy, um] = (arg("until") || "1939-09").split("-").map(Number);
const difficulty = arg("difficulty") || "regular";

// what HOI4's own AI typically has in September 1939 (civil, military), rounded from many runs
const HOI4_1939 = { GER: [55, 60], SOV: [70, 55], ENG: [45, 30], FRA: [40, 30], ITA: [25, 25], JAP: [40, 30], USA: [120, 20] };

const WM = window.WORLDMAP, WS = window.WORLDSTATES;
const idx = tag => WM.nations.findIndex((n, i) => (n[2] || (WM.info && WM.info[i] && WM.info[i].tag) || n[0]) === tag || n[0] === (START.nations[tag] || {}).name);
const g = createGame({ map: WM, states: WS.states, start: START, player: Math.max(0, idx("GER")), aiPlayer: true, difficulty, world: WS, seed: +(arg("seed") || 1),
  estimate: () => ({ civ: 0, mil: 0, population: 0 }) });
const snap = () => Object.fromEntries(Object.keys(HOI4_1939).map(t => { const i = idx(t); return [t, i < 0 ? null : g.resources(i)]; }));
const before = snap();
const t0 = Date.now();
let days = 0;
const log = process.argv.includes("--wars");
g.onDiplomacy(e => { if (log && ["war", "capitulate", "peace", "annex"].includes(e.type)) { const d = g.clock.now(); console.log(d.year + "-" + String(d.month).padStart(2, "0") + "-" + String(d.day).padStart(2, "0"), e.text); } });
while (g.clock.now().year < uy || (g.clock.now().year === uy && g.clock.now().month < um)) { g.clock.advanceHours(24); days++; }
const ms = Date.now() - t0, after = snap();

const rows = Object.keys(HOI4_1939).map(t => {
  const a = before[t], b = after[t], i = idx(t);
  if (!a) return { tag: t, missing: true };
  const r = g.researchOf(i);
  return { tag: t, civ0: a.civ, mil0: a.mil, civ: b.civ, mil: b.mil, hoi4: HOI4_1939[t],
    techs: g.techs.filter(x => g.isResearched(x.id, i)).length, doctrine: g.techs.filter(x => x.category === "doctrine" && x.excludes && g.isResearched(x.id, i)).map(x => x.id).join(" "),
    queue: g.constructionOf(i).list().length, labs: r.active().length };
});
const armies = Object.keys(HOI4_1939).map(t => { const i = idx(t); const ds = g.army.divisions.filter(d => d.owner === i); return t + " " + ds.length + " divs " + Math.round(ds.reduce((a, d) => a + g.army.fillOf(d), 0) / (ds.length || 1) * 100) + "% equipped"; });
if (process.argv.includes("--json")) { console.log(JSON.stringify({ days, ms, rows })); return; }
console.log(`${local ? "HOI4 import" : "bundled map"}, ${difficulty}: ${days} days in ${ms} ms (${(ms / days).toFixed(2)} ms/day)\n`);
console.log("tag   civ 1936 -> now (HOI4 ~1939)   mil 1936 -> now (HOI4 ~1939)   techs  doctrine");
for (const r of rows) {
  if (r.missing) { console.log(r.tag, "not on this map"); continue; }
  const p = (a, b, h) => `${String(a).padStart(4)} -> ${String(b).padStart(4)} (${String(h).padStart(3)})`;
  console.log(`${r.tag}   ${p(r.civ0, r.civ, r.hoi4[0])}        ${p(r.mil0, r.mil, r.hoi4[1])}       ${String(r.techs).padStart(3)}  ${r.doctrine}`);
}
console.log("armies: " + armies.join(" | "));
