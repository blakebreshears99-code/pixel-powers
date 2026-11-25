// Run with --seeds=1,7,1936 and optionally --bundled or --import=<local HOI4 map folder>.
const { setup, date } = require("./sim_setup.js");
const { make, imported } = setup(undefined, process.argv.includes("--bundled"));
const seeds = (process.argv.find(a => a.startsWith("--seeds="))?.split("=")[1] || "1,7,1936").split(",").map(Number);
// Use the dispatched action or actual change in ownership, not just the focus completion.
const milestones = [
  ["Rhineland", "1936-03-07", "rhineland"],
  ["Ethiopia annexed", "1936-05-09", "annex:ITA:ETH"],
  ["Spanish Civil War", "1936-07-17", "spanish_civil_war"],
  ["Anti-Comintern Pact", "1936-11-25", "anti_comintern"],
  ["Japan attacks China", "1937-07-07", "war:JAP:CHI"],
  ["Anschluss", "1938-03-12", "annex:GER:AUS"],
  ["Munich / Sudetenland", "1938-09-30", "munich"],
  ["Prague / Protectorate", "1939-03-15", "prague"],
  ["Memel", "1939-03-22", "memel"],
  ["Nationalist victory", "1939-04-01", "spanish_nationalist_victory"],
  ["Albania annexed", "1939-04-07", "annex:ITA:ALB"],
  ["Molotov–Ribbentrop Pact", "1939-08-23", "molotov_ribbentrop"],
  ["Germany attacks Poland", "1939-09-01", "war:GER:POL"],
  ["Britain declares war", "1939-09-03", "war:ENG:GER"],
  ["France declares war", "1939-09-03", "war:FRA:GER"],
  ["Soviet Union attacks Poland", "1939-09-17", "war:SOV:POL"],
  ["Winter War", "1939-11-30", "war:SOV:FIN"],
  ["Moscow Peace", "1940-03-13", "peace:SOV:FIN", "peace:FIN:SOV"],
  ["Germany attacks Denmark", "1940-04-09", "war:GER:DEN"],
  ["Germany attacks Norway", "1940-04-09", "war:GER:NOR"],
  ["Germany attacks Netherlands", "1940-05-10", "war:GER:HOL"],
  ["Germany attacks Belgium", "1940-05-10", "war:GER:BEL"],
  ["Germany attacks Luxembourg", "1940-05-10", "war:GER:LUX"],
  ["Western offensive in France", "1940-05-10", "fall_gelb"],
  ["Italy enters", "1940-06-10", "war:ITA:ENG"],
  ["France falls / armistice", "1940-06-22", "france_armistice", "capitulate:GER:FRA", "capitulate:ITA:FRA"],
  ["Bessarabia ceded", "1940-06-28", "bessarabia"],
  ["Estonia incorporated", "1940-08-06", "annex:SOV:EST"],
  ["Latvia incorporated", "1940-08-06", "annex:SOV:LAT"],
  ["Lithuania incorporated", "1940-08-06", "annex:SOV:LIT"],
  ["Tripartite Pact", "1940-09-27", "tripartite"],
  ["Barbarossa", "1941-06-22", "war:GER:SOV"],
  ["Continuation War", "1941-06-25", "war:FIN:SOV"],
  ["Moscow holds in winter", "1941-12-05", "moscow_holds"],
  ["Pearl Harbor / US enters", "1941-12-07", "war:JAP:USA"],
  ["Allied landing order in Italy", "1943-07-10", "sicily"],
  ["Italy surrenders", "1943-09-08", "surrender:ITA"],
  ["Allied landing order in France", "1944-06-06", "d_day"],
  ["Allied beachhead in France", "1944-06-06", "d_day_beachhead"],
  ["Germany capitulates", "1945-05-08", "surrender:GER"],
  ["Soviet–Japan war", "1945-08-09", "war:SOV:JAP"],
  ["Japan capitulates", "1945-09-02", "surrender:JAP"],
];
// Post-war borders: the historical outcome, for reference only - the peace conference decides them now, so a
// difference is information, not a failure. Names alternate between map editions.
const borders = [
  ["Spain", "SPR", "Madrid"], ["Austria", "AUS", "Wien", "Lower Austria"], ["Czechoslovakia", "CZE", "Prague", "Bohemia"],
  ["Warsaw", "POL", "Masovian", "Warsaw"], ["Lwów", "SOV", "L'viv", "Lwów"], ["Vilnius", "SOV", "Vilniaus", "Vilna"],
  ["Lower Silesia", "POL", "Lower Silesian", "Lower Silesia"], ["South East Prussia", "POL", "Warmian-Masurian", "Ermland-Masuren"],
  ["Königsberg", "SOV", "Kaliningrad", "Königsberg"], ["Pomerania east of the Oder", "POL", "West Pomeranian", "Hinterpommern"],
  ["West Germany", "GER", "Bayern", "Oberbayern"], ["East Germany", "XDE", "Berlin", "Brandenburg"],
  ["France", "FRA", "Val-de-Marne", "Ile de France"], ["Normandy", "FRA", "Calvados", "Normandy"],
  ["Belgium", "BEL", "Flemish Brabant", "Flanders"], ["Netherlands", "HOL", "Zuid-Holland", "Holland"], ["Luxembourg", "LUX", "Luxembourg"],
  ["Denmark", "DEN", "Hovedstaden", "Sjaelland"], ["Norway", "NOR", "Oslo", "Oslofjord"],
  ["Greece", "GRE", "Attiki", "Attica"], ["Yugoslavia", "YUG", "Grad Beograd", "Serbia"], ["Albania", "ALB", "Tiranë", "Central Albania"],
  ["Estonia", "SOV", "Harju"], ["Latvia", "SOV", "Riga", "Rīga"], ["Lithuania", "SOV", "Kauno", "Kaunas"],
  ["Bessarabia", "SOV", "Chişinău", "Bessarabia"], ["Finnish Karelia", "SOV", "Karjala"],
  ["Finland", "FIN", "Uusimaa"], ["Italy", "ITA", "Roma", "Lazio"], ["Libya", "XLY", "Benghazi", "Benghasi"], ["Ethiopia", "ETH", "Addis Ababa", "Shewa"],
  ["Japan", "JAP", "Tokyo", "Kanto"], ["Korea", "XKR", "Seoul", "Gyeonggi"], ["Manchuria", "CHI", "Liaoning"], ["Taiwan", "CHI", "Taipei City", "Taiwan"],
];
const runs = seeds.map(seed => {
  const g = make({ seed }), seen = new Map(), extraWars = [];
  const expected = new Set(milestones.flatMap(row => row.slice(2)).concat(["war:XSP:SPR", "war:ITA:FRA", "war:JAP:ENG", "war:GER:USA"]));
  const start = performance.now();
  const id = tag => g.nations.find(n => n.tag === tag)?.id;
  const a = g.army, ger = id("GER"), sov = id("SOV"), eng = id("ENG"), usa = id("USA"), man = id("MAN");
  const luxembourg = g.nations[id("LUX")].states.find(s => s.name === "Luxembourg");
  const moscow = a.mainOf(g.capitalOf(sov)), east = g.nations[sov].states.flatMap(s => a.provsOf(s.index));
  const normandy = new Set(g.states.filter(s => g.nations[s.owner] && g.nations[s.owner].tag === "FRA" && g.graph.dist(g.capitalOf(s.owner), s.index) <= 900).map(s => s.index)); // metropolitan France (1936), not its colonies
  const sicily = new Set(g.states.filter(s => g.nations[s.owner] && g.nations[s.owner].tag === "ITA" && g.graph.dist(g.capitalOf(s.owner), s.index) <= 700).map(s => s.index)); // Italy and its islands (1936), not Libya
  const normandyOrders = new Map();
  const eastern = {};
  let moscowLost = false, nearest = Infinity, bridgehead = null, manchurianWar = false;
  a.on("battle", e => {
    if (e.type !== "landing" || (e.owner !== eng && e.owner !== usa && !g.allies(eng).has(e.owner))) return;
    const when = date(g.clock.now());
    if (sicily.has(e.state) && !seen.has("sicily")) seen.set("sicily", when);
    if (normandy.has(e.state)) {
      normandyOrders.set(e.prov, when);
      if (!seen.has("d_day")) seen.set("d_day", when);
    }
  });
  a.on("province", (p, to, prev) => {
    const order = normandyOrders.get(p);
    if (!order || bridgehead || prev !== ger || (to !== eng && to !== usa && !g.allies(eng).has(to))) return;
    const when = date(g.clock.now());
    if (Date.parse(when) - Date.parse(order) > 120 * 86400000) return;
    bridgehead = when;
    seen.set("d_day_beachhead", when);
  });
  g.onDiplomacy(e => {
    const key = e.id || [e.type, g.nations[e.actor]?.tag, g.nations[e.target]?.tag].join(":");
    const when = date(g.clock.now());
    if (!seen.has(key)) seen.set(key, when);
    if (key === "war:SOV:JAP") manchurianWar = g.atWarWith(sov, man);
    if (e.type === "capitulate") {
      const surrender = "surrender:" + g.nations[e.target]?.tag;
      if (!seen.has(surrender)) seen.set(surrender, when);
    }
    if (e.type === "war" && !expected.has(key)) extraWars.push(when + " " + key);
  });
  while (g.clock.now().year < 1946) {
    g.clock.advanceHours(24);
    const when = date(g.clock.now());
    if (when >= "1941-06-22" && when <= "1941-12-05") {
      moscowLost ||= a.provCtrl(moscow) !== sov;
      if (g.clock.now().day === 5) for (const p of east) if (a.provCtrl(p) === ger) nearest = Math.min(nearest, a.graph.dist(moscow, p));
      if (when === "1941-12-05" && !moscowLost && seen.has("war:GER:SOV")) seen.set("moscow_holds", when);
    }
    if (["1941-12-05", "1943-01-01", "1944-01-01", "1945-04-01"].includes(when)) eastern[when] = east.filter(p => a.provCtrl(p) === ger).length;
  }
  const checks = borders.map(([label, owner, ...names]) => {
    const s = label === "Luxembourg" ? luxembourg : names.map(name => g.states.find(s => s.name === name)).find(Boolean);
    return { label, state: s?.name, owner, actual: s && g.nations[s.owner]?.tag };
  });
  const west = g.nations[ger], eastGermany = g.nations[id("XDE")], spain = g.nations[id("SPR")];
  const outcomes = { westSubject: west.overlord === eng, eastSubject: eastGermany?.overlord === sov,
    spanishNeutral: spain.ideology === "fascist" && !g.atWar(spain.id) && !g.factionOf(spain.id),
    activeWars: g.wars.length, nearestMoscowKm: Number.isFinite(nearest) ? Math.round(nearest) : null,
    eastern, bridgehead, manchurianWar };
  return { seen, extraWars, checks, outcomes, seconds: (performance.now() - start) / 1000 };
});
console.log((imported ? "Imported" : "Bundled") + " map, seeds " + seeds.join(", "));
console.table(milestones.map(([event, real, ...keys]) => {
  const dates = runs.map(r => keys.map(k => r.seen.get(k)).filter(Boolean).sort()[0]);
  const offsets = dates.filter(Boolean).map(d => (Date.parse(d) - Date.parse(real)) / 86400000);
  return { event, real, ...Object.fromEntries(seeds.map((seed, i) => ["seed " + seed, dates[i] || "—"])),
    observed: offsets.length + "/" + seeds.length, meanDays: offsets.length ? (offsets.reduce((a, b) => a + b, 0) / offsets.length).toFixed(1) : "—",
    worstAbsDays: offsets.length ? Math.max(...offsets.map(Math.abs)) : "—" };
}));
for (const [i, run] of runs.entries()) {
  const represented = run.checks.filter(c => c.state), misses = represented.filter(c => c.actual !== c.owner);
  console.log("Seed", seeds[i], run.seconds.toFixed(2) + " s (" + (run.seconds / 10).toFixed(2) + " s/year).",
    "Post-war borders as in history (reference):", (represented.length - misses.length) + "/" + represented.length, "Other declarations:", run.extraWars.join(", ") || "none");
  if (misses.length) console.table(misses);
  const absent = run.checks.filter(c => !c.state);
  if (absent.length) console.log("No matching state:", absent.map(c => c.label).join(", "));
  console.log(run.outcomes);
  console.log("Surrender deadlines used:", ["ITA", "GER", "JAP"].filter(tag => run.seen.has("deadline_" + tag)).join(", ") || "none");
}
