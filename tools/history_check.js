// Run with --seeds=1,7,1936 and optionally --bundled.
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
  ["Albania annexed", "1939-04-07", "annex:ITA:ALB"],
  ["Molotov–Ribbentrop Pact", "1939-08-23", "molotov_ribbentrop"],
  ["Germany attacks Poland", "1939-09-01", "war:GER:POL"],
  ["Britain declares war", "1939-09-03", "war:ENG:GER"],
  ["France declares war", "1939-09-03", "war:FRA:GER"],
  ["Soviet Union attacks Poland", "1939-09-17", "war:SOV:POL"],
  ["Winter War", "1939-11-30", "war:SOV:FIN"],
  ["Germany attacks Denmark", "1940-04-09", "war:GER:DEN"],
  ["Germany attacks Norway", "1940-04-09", "war:GER:NOR"],
  ["Germany attacks Netherlands", "1940-05-10", "war:GER:HOL"],
  ["Germany attacks Belgium", "1940-05-10", "war:GER:BEL"],
  ["Germany attacks Luxembourg", "1940-05-10", "war:GER:LUX"],
  ["Western offensive in France", "1940-05-10", "fall_gelb"],
  ["Italy enters", "1940-06-10", "war:ITA:ENG"],
  ["France falls / armistice", "1940-06-22", "france_armistice", "capitulate:GER:FRA", "capitulate:ITA:FRA"],
  ["Tripartite Pact", "1940-09-27", "tripartite"],
  ["Barbarossa", "1941-06-22", "war:GER:SOV"],
  ["Pearl Harbor / US enters", "1941-12-07", "war:JAP:USA"],
];
const runs = seeds.map(seed => {
  const g = make({ seed }), seen = new Map(), extraWars = [];
  const expected = new Set(milestones.flatMap(row => row.slice(2)).concat(["war:ITA:FRA", "war:JAP:ENG", "war:GER:USA"]));
  const start = performance.now();
  g.onDiplomacy(e => {
    const key = e.id || [e.type, g.nations[e.actor]?.tag, g.nations[e.target]?.tag].join(":");
    const when = date(g.clock.now());
    if (!seen.has(key)) seen.set(key, when);
    if (e.type === "war" && !expected.has(key)) extraWars.push(when + " " + key);
  });
  while (g.clock.now().year < 1942) g.clock.advanceHours(24);
  return { seen, extraWars, seconds: ((performance.now() - start) / 1000).toFixed(2) };
});
console.log((imported ? "Imported" : "Bundled") + " map, seeds " + seeds.join(", "));
console.table(milestones.map(([event, real, ...keys]) => {
  const dates = runs.map(r => keys.map(k => r.seen.get(k)).filter(Boolean).sort()[0]);
  const offsets = dates.filter(Boolean).map(d => (Date.parse(d) - Date.parse(real)) / 86400000);
  return { event, real, ...Object.fromEntries(seeds.map((seed, i) => ["seed " + seed, dates[i] || "—"])),
    observed: offsets.length + "/" + seeds.length, meanDays: offsets.length ? (offsets.reduce((a, b) => a + b, 0) / offsets.length).toFixed(1) : "—",
    worstAbsDays: offsets.length ? Math.max(...offsets.map(Math.abs)) : "—" };
}));
for (const [i, run] of runs.entries()) console.log("Seed", seeds[i], run.seconds + " s.", "Other declarations:", run.extraWars.join(", ") || "none");
