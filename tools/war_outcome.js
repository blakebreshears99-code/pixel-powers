// How the war ends: capitulations, who holds Moscow/Berlin/Rome/Tokyo/Paris each December, and the governments of Europe at the end.
// Run: node tools/war_outcome.js [seeds=1,7,1936] [end=1946-01-01] [--score]
const P = require("path").join(__dirname, "..") + "/";
const { setup, date } = require(P + "tools/sim_setup.js");
const { make, load } = setup();
const fs = require("fs");
// --snap=save: also write each seed's game and tracking on SNAP_DATE to local/measure/snap/<seed>.json;
// --snap=load: start from that file and simulate only SNAP_DATE onwards (late-war tuning, ~1/3 of the time; only for
// changes that cannot matter before 1943 - rebuild the snapshots after any change that can)
const snapMode = process.argv.find(a => a.startsWith("--snap="))?.slice(7), SNAP_DATE = "1943-01-01";
const snapDir = require("path").join(__dirname, "../local/measure/snap"), snapFile = seed => require("path").join(snapDir, seed + ".json");
const MAJOR = new Set(["GER", "SOV", "ENG", "FRA", "ITA", "USA", "JAP"]);
const positional = process.argv.slice(2).filter(a => !a.startsWith("--"));
const seeds = (positional[0] || "1,7,1936").split(",").map(Number), END = positional[1] || "1946-01-01";
const score = process.argv.includes("--score"), scores = [];
// Benchmark dates are used only after simulation. Missing events cost 900 points each.
const targets = { FRA: "1940-06-22", ITA: "1943-09-08", GER: "1945-05-08", JAP: "1945-09-02",
  ROM: "1944-08-23", landingFRA: "1944-06-06", landingITA: "1943-07-10" };
for (const seed of seeds) {
  const start = performance.now();
  const snap = snapMode === "load" ? JSON.parse(fs.readFileSync(snapFile(seed), "utf8")) : null;
  const g = snap ? load(snap.text) : make({ seed });
  const tag = i => (i >= 0 && g.nations[i] ? g.nations[i].tag : "-");
  const original = snap ? snap.track.original : g.states.map(s => tag(s.owner));
  const cities = snap ? snap.track.cities : Object.fromEntries(["SOV", "GER", "ITA", "JAP", "FRA"].map(t => {
    const n = g.nations.find(x => x.tag === t);
    return [t, n ? g.army.mainOf(g.capitalOf(n.id)) : 0];
  }));
  const home = new Map(snap ? snap.track.home.map(([t, a]) => [t, new Set(a)]) : []);
  if (!snap) for (const t of ["ITA", "FRA", "JAP"]) {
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
  const T = snap?.track;
  const caps = T ? T.caps : [], operations = new Map(T ? T.operations : []), landings = T ? T.landings : [], changes = T ? T.changes : [];
  const majorLandings = new Map(T ? T.majorLandings : []), alliedLandings = new Map(T ? T.alliedLandings : []);
  const firstEvents = new Map(T ? T.firstEvents : []);
  g.onDiplomacy(e => {
    if (e.type !== "capitulate") return;
    const loser = tag(e.target), when = date(g.clock.now());
    caps.push(when + " " + tag(e.actor) + "->" + loser);
    if (!firstEvents.has(loser)) firstEvents.set(loser, when);
  });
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
  let peakUS = T ? T.peakUS : 0, peakUSDay = T ? T.peakUSDay : "", usCombat = T ? T.usCombat : "";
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
  const snaps = T ? T.snaps : [];
  const stops = [...["1941-12-01", "1942-12-01", "1943-12-01", "1944-12-01", "1945-12-01"].filter(d => d < END), END].filter(d => !snap || d > SNAP_DATE);
  if (snapMode === "save") stops.push(SNAP_DATE), stops.sort();
  for (const d of stops) {
    while (date(g.clock.now()) < d) g.clock.advanceHours(24);
    if (snapMode === "save" && d === SNAP_DATE) {
      fs.mkdirSync(snapDir, { recursive: true });
      fs.writeFileSync(snapFile(seed), JSON.stringify({ seed, date: SNAP_DATE, text: g.serialize(), track: { original, cities, home: [...home].map(([t, s]) => [t, [...s]]),
        caps, operations: [...operations], landings, changes, majorLandings: [...majorLandings], alliedLandings: [...alliedLandings],
        firstEvents: [...firstEvents], snaps, peakUS, peakUSDay, usCombat } }));
      continue;
    }
    const german = army("GER"), rifles = german.length ? Math.round(100 * german.reduce((total, d) => total + g.army.fillOf(d), 0) / german.length) : 0;
    const inEurope = army("USA").filter(european).length;
    snaps.push(d.slice(0, 7) + " Moscow:" + capOf("SOV") + " Berlin:" + capOf("GER") + " Rome:" + capOf("ITA") + " Tokyo:" + capOf("JAP") + " Paris:" + capOf("FRA") +
      " German army:" + german.length + " (" + rifles + "% equipped) US in Europe:" + inEurope + " wars:" + g.wars.length);
  }
  const eu = ["GER", "POL", "CZE", "HUN", "ROM", "BUL", "YUG", "ITA", "FRA", "AUS", "FIN", "GRE"].map(t => { const n = g.nations.find(x => x.tag === t); return n && n.states.length ? t + ":" + n.ideology.slice(0, 4) + (n.overlord !== undefined ? "/" + tag(n.overlord) : "") + "(" + n.states.length + ")" : t + ":gone"; });
  if (score) {
    for (const country of ["FRA", "ITA"]) {
      const landing = alliedLandings.get(country);
      if (landing) firstEvents.set("landing" + country, landing.slice(0, 10));
    }
    const errors = Object.fromEntries(Object.entries(targets).map(([event, target]) => {
      const actual = firstEvents.get(event);
      return [event, actual ? Math.abs(Date.parse(actual) - Date.parse(target)) / 86400000 : 900];
    }));
    const sovietPenalty = firstEvents.has("SOV") ? 2000 : 0;
    scores.push({ seed, ...errors, sovietPenalty, total: Object.values(errors).reduce((a, b) => a + b, sovietPenalty) });
  }
  const landingsByMajor = ["ITA", "FRA", "JAP"].map(t => t + " " + (majorLandings.get(t) || "none")).join(", ");
  console.log("=== seed " + seed + " (" + ((performance.now() - start) / 1000).toFixed(2) + " s)\n  " + snaps.join("\n  ") +
    "\n  capitulations (victor -> defeated): " + caps.join(", ") + "\n  capital changes: " + changes.join(", ") + "\n  landings: " + landings.join(", ") +
    "\n  unconfirmed landing orders: " + [...operations.values()].map(op => op.date + " " + op.text).join(", ") +
    "\n  First major landings: " + landingsByMajor + "\n  First Western Allied landings: " +
    ["FRA", "ITA"].map(t => t + " " + (alliedLandings.get(t) || "none")).join(", ") + "\n  US Europe peak (weekly): " + peakUS + (peakUSDay ? " on " + peakUSDay : "") + ", first battle: " + (usCombat || "none") +
    "\n  Europe at end: " + eu.join(" "));
}
if (score) {
  console.table(scores);
  const mean = scores.reduce((sum, row) => sum + row.total, 0) / scores.length;
  console.log("Mean campaign error:", mean.toFixed(2));
}
