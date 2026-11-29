// How well the computer fights in Alternate history (no scripted history to score against): per seed, each great
// power's field army month by month, its collapses (40%+ of its divisions gone within three months) and whether it
// recovers, and who surrendered when. Compare the smarter AI with the plain one:
//   node tools/alt_check.js SEED [end=1946-01-01] [--plain]      (one seed; prints one JSON line)
const P = require("path").join(__dirname, "..") + "/";
const { setup, date } = require(P + "tools/sim_setup.js");
const { make } = setup();
const args = process.argv.slice(2), pos = args.filter(a => !a.startsWith("--"));
const seed = +(pos[0] || 1), END = pos[1] || "1946-01-01", plain = args.includes("--plain");
const MAJOR = ["GER", "SOV", "ENG", "FRA", "ITA", "USA", "JAP"];
const g = make({ seed, historicalAI: false, plainAI: plain });
const id = Object.fromEntries(MAJOR.map(t => [t, g.nations.findIndex(n => n.tag === t)]));
const series = Object.fromEntries(MAJOR.map(t => [t, []])), fell = {};
let lastMonth = -1;
while (date(g.clock.now()) < END) {
  g.clock.advanceHours(24);
  const c = g.clock.now(), m = c.year * 12 + c.month;
  if (m === lastMonth) continue;
  lastMonth = m;
  for (const t of MAJOR) {
    const n = g.nations[id[t]];
    if (!n || !n.states.length) { if (!fell[t]) fell[t] = date(c); series[t].push(0); continue; }
    series[t].push(g.army.divisions.filter(d => d.owner === id[t] && !d.train).length);
  }
}
// a collapse: the field army falls 40%+ below its best of the last 3 months (from at least 20 divisions)
const collapses = {}, recovered = {};
for (const t of MAJOR) {
  const s = series[t]; let n = 0, back = 0;
  for (let i = 3; i < s.length; i++) {
    const peak = Math.max(...s.slice(i - 3, i));
    if (peak >= 20 && s[i] <= peak * 0.6 && !(s[i - 1] <= Math.max(...s.slice(Math.max(0, i - 4), i - 1)) * 0.6)) {
      n++;
      if (s.slice(i + 1, i + 13).some(v => v >= peak * 0.9)) back++; // back to 90% within a year
    }
  }
  collapses[t] = n; recovered[t] = back;
}
console.log(JSON.stringify({ seed, plain, fell, collapses, recovered, peak: Object.fromEntries(MAJOR.map(t => [t, Math.max(0, ...series[t])])),
  end: Object.fromEntries(MAJOR.map(t => [t, series[t].at(-1)])) }));
