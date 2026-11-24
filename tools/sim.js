// Balance check: every nation played by the AI from the start date to 1 Sep 1939 (or --until=YYYY-MM).
// Usage: node tools/sim.js [--until=1939-09] [--difficulty=regular] [--json]
// Uses your own HOI4 import (local/hoi4) when present, else the bundled map.
// Prints the majors' factories at the start and the end next to typical HOI4 numbers for Sept 1939.
const { setup, date } = require("./sim_setup.js");

const arg = k => (process.argv.find(a => a.startsWith("--" + k + "=")) || "").split("=")[1];
const [uy, um] = (arg("until") || "1939-09").split("-").map(Number);
const difficulty = arg("difficulty") || "regular";

// HOI4's own 1 Sept 1939 start (civil, military): its history/states files with every dated change up to then applied
const HOI4_1939 = { GER: [75, 67], SOV: [65, 47], ENG: [40, 18], FRA: [45, 9], ITA: [31, 30], JAP: [31, 20], USA: [137, 11] };

const { make, map, start, imported } = setup(undefined, process.argv.includes("--bundled"));
const germany = map.nations.findIndex(n => n[2] === "GER" || n[0] === start.nations.GER.name);
const g = make({ player: Math.max(0, germany), difficulty, seed: +(arg("seed") || 1) });
const idx = tag => g.nations.findIndex(n => n.tag === tag);
const snap = () => Object.fromEntries(Object.keys(HOI4_1939).map(t => { const i = idx(t); return [t, i < 0 ? null : g.resources(i)]; }));
const before = snap();
const t0 = Date.now();
let days = 0;
const log = process.argv.includes("--wars");
g.onDiplomacy(e => { if (log && ["war", "capitulate", "peace", "annex", "cede", "history"].includes(e.type)) console.log(date(g.clock.now()), e.text); });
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
console.log(`${imported ? "HOI4 import" : "bundled map"}, ${difficulty}: ${days} days in ${ms} ms (${(ms / days).toFixed(2)} ms/day)\n`);
console.log("tag   civ 1936 -> now (HOI4 ~1939)   mil 1936 -> now (HOI4 ~1939)   techs  doctrine");
for (const r of rows) {
  if (r.missing) { console.log(r.tag, "not on this map"); continue; }
  const p = (a, b, h) => `${String(a).padStart(4)} -> ${String(b).padStart(4)} (${String(h).padStart(3)})`;
  console.log(`${r.tag}   ${p(r.civ0, r.civ, r.hoi4[0])}        ${p(r.mil0, r.mil, r.hoi4[1])}       ${String(r.techs).padStart(3)}  ${r.doctrine}`);
}
console.log("armies: " + armies.join(" | "));
