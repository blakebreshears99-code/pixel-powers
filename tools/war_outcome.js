// How the war ends: capitulations, who holds Moscow/Berlin/Rome/Tokyo/Paris each December, and the governments of Europe at the end.
// Run: node tools/war_outcome.js [seeds=1,7,1936] [end=1946-01-01]
const P = require("path").join(__dirname, "..") + "/";
const { setup, date } = require(P + "tools/sim_setup.js");
const { make } = setup();
const seeds = (process.argv[2] || "1,7,1936").split(",").map(Number), END = process.argv[3] || "1946-01-01";
for (const seed of seeds) {
  const g = make({ seed });
  const tag = i => (i >= 0 && g.nations[i] ? g.nations[i].tag : "-");
  const caps = [];
  g.onDiplomacy(e => { if (e.type === "capitulate") caps.push(date(g.clock.now()) + " " + tag(e.actor) + "->" + tag(e.target)); });
  const capOf = t => { const n = g.nations.find(x => x.tag === t); const c = n && n.states.length ? g.capitalOf(n.id) : 0; return c ? tag(g.army.ctrlOf(c)) : "gone"; };
  const snaps = [];
  for (const d of ["1941-12-01", "1942-12-01", "1943-12-01", "1944-12-01", END]) {
    while (date(g.clock.now()) < d) g.clock.advanceHours(24);
    snaps.push(d.slice(0, 7) + " Moscow:" + capOf("SOV") + " Berlin:" + capOf("GER") + " Rome:" + capOf("ITA") + " Tokyo:" + capOf("JAP") + " Paris:" + capOf("FRA") + " wars:" + g.wars.length);
  }
  const eu = ["GER", "POL", "CZE", "HUN", "ROM", "BUL", "YUG", "ITA", "FRA", "AUS", "FIN", "GRE"].map(t => { const n = g.nations.find(x => x.tag === t); return n && n.states.length ? t + ":" + n.ideology.slice(0, 4) + (n.overlord !== undefined ? "/" + tag(n.overlord) : "") + "(" + n.states.length + ")" : t + ":gone"; });
  console.log("=== seed " + seed + "\n  " + snaps.join("\n  ") + "\n  capitulations: " + caps.filter(c => !/LUX|HOL|BEL|DEN|NOR|ALB|ETH/.test(c)).join(", ") + "\n  1946 Europe: " + eu.join(" "));
}
