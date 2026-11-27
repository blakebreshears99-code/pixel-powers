// Why does the Soviet army shrink in some seeds? Month by month from June 1941: field divisions, divisions raised and
// lost, free manpower against the recruiting buffer, infantry equipment in stock, arms works, states lost.
// Run: node tools/probe_east.js SEED [SEED...]
const { setup } = require("./sim_setup.js");
const { make, map } = setup();
const seeds = process.argv.slice(2).filter(a => /^\d+$/.test(a)).map(Number);
const idOf = tag => map.nations.findIndex((n, i) => (map.info && map.info[i] && map.info[i].tag) === tag || n[2] === tag);
const SOV = idOf("SOV"), GER = idOf("GER");
for (const seed of seeds) {
  const made = make({ seed }), g = made.game || made, A = g.army;
  const start0 = g.nations[SOV].states.length;
  let prev = new Set(), month = -1;
  console.log(`\n== seed ${seed}   (month: SOV field divs | raised / lost | free men K vs pool K | inf eq stock | mil works | states lost | GER divs)`);
  for (let day = 0; ; day++) {
    g.clock.advanceHours(24);
    const d = g.clock.now(), key = d.year * 100 + d.month;
    if (key >= 194507) break;
    if (key < 194106 || d.day !== 1 || key === month) continue;
    month = key;
    const mine = A.divisions.filter(x => x.owner === SOV);
    const ids = new Set(mine.map(x => x.id));
    const raised = [...ids].filter(i => !prev.has(i)).length, lost = [...prev].filter(i => !ids.has(i)).length;
    prev = ids;
    const r = g.resourcesOf(SOV), st = g.nations[SOV].stockpile || {};
    const inf = Object.entries(st).filter(([k]) => /infantry_equipment|^inf/.test(k)).reduce((a, [, v]) => a + v, 0);
    const field = mine.filter(x => !x.train).length, gerDivs = A.divisions.filter(x => x.owner === GER && !x.train).length;
    console.log(`  ${key}: ${String(field).padStart(3)} | +${String(raised).padStart(3)} / -${String(lost).padStart(3)} | ${String(Math.round(A.manpowerFree(SOV) / 1000)).padStart(6)}K of ${String(Math.round(r.manpower / 1000)).padStart(6)}K | ${String(Math.round(inf)).padStart(6)} | ${Math.round(r.mil)} | ${start0 - g.nations[SOV].states.length} | GER ${gerDivs}`);
  }
}
