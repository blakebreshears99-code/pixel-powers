// How the war ends: capitulations, who holds Moscow/Berlin/Rome/Tokyo/Paris each December, and the governments of Europe at the end.
// Run: node tools/war_outcome.js [seeds=1,7,1936] [end=1946-01-01]
const P = require("path").join(__dirname, "..") + "/";
const { setup, date } = require(P + "tools/sim_setup.js");
const { make } = setup();
const MAJOR = new Set(["GER", "SOV", "ENG", "FRA", "ITA", "USA", "JAP"]);
const seeds = (process.argv[2] || "1,7,1936").split(",").map(Number), END = process.argv[3] || "1946-01-01";
for (const seed of seeds) {
  const start = performance.now();
  const g = make({ seed });
  const tag = i => (i >= 0 && g.nations[i] ? g.nations[i].tag : "-");
  const original = g.states.map(s => tag(s.owner));
  const cities = Object.fromEntries(["SOV", "GER", "ITA", "JAP", "FRA"].map(t => {
    const n = g.nations.find(x => x.tag === t);
    return [t, n ? g.army.mainOf(g.capitalOf(n.id)) : 0];
  }));
  const home = new Map();
  for (const t of ["ITA", "FRA", "JAP"]) {
    const nation = g.nations.find(n => n.tag === t);
    const capital = nation && g.capitalOf(nation.id);
    if (!capital) continue;
    const land = new Set([capital]), queue = [capital];
    for (const state of queue) for (const next of g.army.provsOf(state).flatMap(g.army.neighbours).map(g.army.stateOf)) {
      if (land.has(next) || original[next - 1] !== t) continue;
      land.add(next); queue.push(next);
    }
    if (g.army.graph) for (const s of nation.states)
      if (g.army.graph.dist(cities[t], g.army.mainOf(s.index)) <= 700) land.add(s.index);
    home.set(t, land);
  }
  const eng = g.nations.find(n => n.tag === "ENG")?.id, usa = g.nations.find(n => n.tag === "USA")?.id;
  const westernAlly = id => id === eng || id === usa || (eng !== undefined && g.allies(eng).has(id));
  const caps = [], operations = new Map(), landings = [], changes = [], majorLandings = new Map(), alliedLandings = new Map();
  g.onDiplomacy(e => { if (e.type === "capitulate") caps.push(date(g.clock.now()) + " " + tag(e.actor) + "->" + tag(e.target)); });
  g.army.on("battle", e => {
    if (e.type !== "landing") return;
    const state = g.states[e.state - 1], origin = original[e.state - 1];
    operations.set(e.prov, { date: date(g.clock.now()), owner: e.owner, text: tag(e.owner) + " -> " + origin + " / " + state.name + " (" + e.divisions + ")" });
  });
  const capitalNames = new Map(Object.entries(cities).map(([t, p]) => [p, t]));
  g.army.on("province", (p, next, prev) => {
    const op = operations.get(p);
    if (!op && !capitalNames.has(p)) return;
    const when = date(g.clock.now());
    const elapsed = op ? (Date.parse(when) - Date.parse(op.date)) / 86400000 : Infinity;
    if (elapsed <= 120 && (next === op.owner || g.army.divisions.some(d => d.owner === op.owner && d.prov === p))) {
      landings.push(when + " " + op.text + " [order " + op.date + ", took from " + tag(prev) + "]");
      const country = original[g.army.stateOf(p) - 1];
      if (home.get(country)?.has(g.army.stateOf(p)) && country !== tag(op.owner)) {
        if (MAJOR.has(tag(op.owner)) && !majorLandings.has(country)) majorLandings.set(country, when + " " + op.text);
        if (westernAlly(op.owner) && !alliedLandings.has(country)) alliedLandings.set(country, when + " " + op.text);
      }
      operations.delete(p);
    }
    if (capitalNames.has(p)) changes.push(when + " " + capitalNames.get(p) + " " + tag(prev) + "->" + tag(next));
  });
  const capOf = t => tag(g.army.provCtrl(cities[t]));
  const army = t => g.army.divisions.filter(d => tag(d.owner) === t && !d.train);
  const european = d => g.army.graph.dist(d.prov, cities.GER) < 2300;
  let peakUS = 0, peakUSDay = "", usCombat = "";
  g.onDay(d => {
    if (d.year < 1940) return;
    if (!usCombat) for (const [p, b] of g.army.battles) {
      if (!european({ prov: p })) continue;
      if ([...b.attackers, ...b.defenders].some(i => tag(g.army.byId(i)?.owner) === "USA")) { usCombat = date(d); break; }
    }
    if (d.day % 7) return;
    const count = army("USA").filter(european).length;
    if (count > peakUS) { peakUS = count; peakUSDay = date(d); }
  });
  const snaps = [];
  for (const d of [...["1941-12-01", "1942-12-01", "1943-12-01", "1944-12-01", "1945-12-01"].filter(d => d < END), END]) {
    while (date(g.clock.now()) < d) g.clock.advanceHours(24);
    const german = army("GER"), rifles = german.length ? Math.round(100 * german.reduce((total, d) => total + g.army.fillOf(d), 0) / german.length) : 0;
    const inEurope = army("USA").filter(european).length;
    snaps.push(d.slice(0, 7) + " Moscow:" + capOf("SOV") + " Berlin:" + capOf("GER") + " Rome:" + capOf("ITA") + " Tokyo:" + capOf("JAP") + " Paris:" + capOf("FRA") +
      " German army:" + german.length + " (" + rifles + "% equipped) US in Europe:" + inEurope + " wars:" + g.wars.length);
  }
  const eu = ["GER", "POL", "CZE", "HUN", "ROM", "BUL", "YUG", "ITA", "FRA", "AUS", "FIN", "GRE"].map(t => { const n = g.nations.find(x => x.tag === t); return n && n.states.length ? t + ":" + n.ideology.slice(0, 4) + (n.overlord !== undefined ? "/" + tag(n.overlord) : "") + "(" + n.states.length + ")" : t + ":gone"; });
  const landingsByMajor = ["ITA", "FRA", "JAP"].map(t => t + " " + (majorLandings.get(t) || "none")).join(", ");
  console.log("=== seed " + seed + " (" + ((performance.now() - start) / 1000).toFixed(2) + " s)\n  " + snaps.join("\n  ") +
    "\n  capitulations (victor -> defeated): " + caps.join(", ") + "\n  capital changes: " + changes.join(", ") + "\n  landings: " + landings.join(", ") +
    "\n  unconfirmed landing orders: " + [...operations.values()].map(op => op.date + " " + op.text).join(", ") +
    "\n  First major landings: " + landingsByMajor + "\n  First Western Allied landings: " +
    ["FRA", "ITA"].map(t => t + " " + (alliedLandings.get(t) || "none")).join(", ") + "\n  US Europe peak (weekly): " + peakUS + (peakUSDay ? " on " + peakUSDay : "") + ", first battle: " + (usCombat || "none") +
    "\n  Europe at end: " + eu.join(" "));
}
