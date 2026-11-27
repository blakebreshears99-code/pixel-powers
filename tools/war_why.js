// Why the war's benchmark events come early or late: month by month, what blocks each one.
//   - Allied landings in Italy / France: an operation under way, too few rested spare divisions, or why every Italian
//     (French) beach was turned down (navy too weak, no base, the plan says hold, too soon in the war...)
//   - Italy's and Romania's armistice: which condition is unmet (home losses, the region's losses, the earliest date)
//   - Germany's and Japan's surrender: core lost against the limit (Japan's limit falls with war-weariness)
// Every core runs one seed; the summary counts, over all seeds, the months each blocker held an event back.
// Run: node tools/war_why.js [seeds=1,3,5,7,11,21,2,4,6,8,9,10] [--seed=N for one seed's month-by-month detail] [--deep]
//      [--snap=load: start each seed from its 1943 snapshot (tools/war_parallel.js --snap=save makes them)]
// (needs the imported HOI4 map in local/hoi4, like war_outcome)
const path = require("path"), os = require("os"), { spawn } = require("child_process");
const args = process.argv.slice(2);
const WINDOWS = { // [from, to] months (YYYYMM) in which each event is watched
  landingITA: [194303, 194406], landingFRA: [194310, 194412], ITA: [194307, 194506], ROM: [194404, 194505],
  GER: [194410, 194512], JAP: [194501, 194512],
};
const ym = d => d.year * 100 + d.month;
const TARGET = { landingITA: 194307, landingFRA: 194406, ITA: 194309, ROM: 194408, GER: 194505, JAP: 194509 }; // the real months

function child(seed) {
  const { setup } = require(path.join(__dirname, "sim_setup.js"));
  const sim = setup(), snap = args.includes("--snap=load") ? JSON.parse(require("fs").readFileSync(path.join(__dirname, "../local/measure/snap", seed + ".json"), "utf8")) : null;
  const g = snap ? sim.load(snap.text) : sim.make({ seed }), A = g.army;
  const id = t => g.nations.find(n => n.tag === t)?.id, tag = i => g.nations[i]?.tag || "-";
  const original = snap ? snap.track.original : g.states.map(s => tag(s.owner));
  const allies = ["ENG", "USA"].map(id);
  let month = null;
  const beaches = new Map(); // `${nation}|${country}` -> Map(reason -> count), this month
  const notes = new Map();   // nation -> note this month (op, too few divisions)
  A.setLandingTrace((nId, p, reason) => {
    if (!allies.includes(nId)) return;
    if (!p) { notes.set(nId, reason); return; }
    const country = original[A.stateOf(p) - 1];
    if (country !== "ITA" && country !== "FRA") return;
    if (reason === "chosen") { notes.set(nId, "chose " + g.states[A.stateOf(p) - 1].name); return; }
    const key = tag(nId) + "|" + country, m = beaches.get(key) || new Map();
    m.set(reason, (m.get(reason) || 0) + 1); beaches.set(key, m);
  });
  const done = {}, rows = [];
  g.onDiplomacy(e => { if (e.type === "capitulate" && !done[tag(e.target)]) done[tag(e.target)] = ym(g.clock.now()); });
  A.on("battle", e => {
    if (e.type !== "landing" || !allies.includes(e.owner)) return;
    const c = original[e.state - 1], k = "landing" + c;
    if ((c === "ITA" || c === "FRA") && !done[k]) done[k] = ym(g.clock.now());
  });
  const pct = x => Math.round(x * 100);
  function snapshot(m) {
    const row = { m };
    for (const t of ["ITA", "FRA"]) {
      const k = "landing" + t, [a, b] = WINDOWS[k];
      if (m < a || m > b || done[k]) continue;
      row[k] = allies.map(n => {
        const op = A.expeditionOf?.(n), note = notes.get(n);
        if (op && !note?.startsWith("chose")) return tag(n) + ": busy with " + (g.states[A.stateOf(op.target) - 1]?.name || "an operation");
        if (note) return tag(n) + ": " + note;
        const r = beaches.get(tag(n) + "|" + t);
        if (!r) return tag(n) + ": no " + t + " beach considered";
        const top = [...r].filter(([k]) => k !== "candidate").sort((x, y) => y[1] - x[1])[0];
        return tag(n) + ": " + (top ? top[0] : r.has("candidate") ? "a beach was open (planner chose nothing?)" : "?");
      });
    }
    for (const t of ["ITA", "ROM"]) {
      const [a, b] = WINDOWS[t], n = id(t);
      if (m < a || m > b || done[t] || n === undefined) continue;
      const s = g.armisticeStatus?.(n);
      if (!s || s.signed) continue;
      const miss = [];
      if (s.from && m * 100 + 1 < s.from) miss.push("before its earliest date");
      if (s.lost < s.threshold) miss.push(`home lost ${pct(s.lost)}% < ${pct(s.threshold)}%`);
      if (s.regional < s.regionalLoss) miss.push(`region lost ${pct(s.regional)}% < ${pct(s.regionalLoss)}%`);
      row[t] = miss.length ? miss.join(", ") : "all conditions met";
    }
    for (const t of ["GER", "JAP"]) {
      const [a, b] = WINDOWS[t], n = id(t);
      if (m < a || m > b || done[t] || n === undefined) continue;
      const lost = A.coreShareLost(n), limit = A.surrenderLimit(n) - (A.exhaustionOf?.(n) || 0);
      row[t] = `core lost ${pct(lost)}% of ${pct(limit)}% needed` + (A.exhaustionOf?.(n) ? ` (weariness -${pct(A.exhaustionOf(n))}%)` : "");
    }
    rows.push(row);
  }
  // --deep: who holds a nation's land when it gives up (or at the end), Japan's war-weariness, the eastern front
  const deep = { at: {}, east: [], japan: [] };
  const holders = n => { const out = {}; for (const s of g.states) if (original[s.index - 1] === tag(n)) { const c = tag(A.ctrlOf(s.index)); if (c !== tag(n)) out[c] = (out[c] || 0) + 1; } return out; };
  const front = () => { const ger = id("GER"), sov = id("SOV"); const lost = g.states.filter(s => original[s.index - 1] === "SOV" && A.ctrlOf(s.index) !== sov).length;
    return { sov: A.divisions.filter(x => x.owner === sov && !x.train).length, ger: A.divisions.filter(x => x.owner === ger && !x.train).length, sovLost: lost,
      sovMil: Math.round(g.resourcesOf(sov).mil), gerMil: Math.round(g.resourcesOf(ger).mil) }; };
  const record = t => { const n = id(t); if (n === undefined) return null; return { m: ym(g.clock.now()), lost: Math.round(A.coreShareLost(n) * 100), limit: Math.round((A.surrenderLimit(n) - (A.exhaustionOf?.(n) || 0)) * 100), held: holders(n), ...front() }; };
  // (the state on the day before it gave up: a capitulation hands its land over at once)
  const last = {};
  const capOf = n => { const c = g.capitalOf(n); return c ? tag(A.ctrlOf(c)) : "-"; };
  const keep = () => { for (const t of ["GER", "JAP", "ROM", "SOV"]) { const n = id(t); if (n !== undefined && !deep.at[t] && g.nations[n].states.length) last[t] = { ...record(t), capital: capOf(n) }; } };
  g.onDiplomacy(e => { const t = tag(e.target); if (e.type === "capitulate" && last[t] && !deep.at[t]) deep.at[t] = { ...last[t], m: ym(g.clock.now()), victor: tag(e.actor) }; });
  const end = { year: 1946, month: 1 };
  for (let d = 0; d < 366 * 11; d++) {
    g.clock.advanceHours(24);
    const now = g.clock.now();
    if (ym(now) >= ym(end)) { for (const t of ["GER", "JAP", "ROM"]) if (!deep.at[t] && last[t]) deep.at[t] = { ...last[t], never: true }; break; }
    keep();
    if (now.day === 1) {
      if (month) snapshot(month); month = ym(now); beaches.clear(); notes.clear();
      if (month >= 194106 && month % 100 % 3 === 1) deep.east.push({ m: month, ...front() });
      const jap = id("JAP");
      if (month >= 194112 && g.nations[jap]?.states.length) { let theirs = 0; for (const f of g.nations) if (f.states.length && !f.exile && A.enemies(jap, f.id)) theirs += g.resourcesOf(f.id).mil;
        deep.japan.push({ m: month, ratio: +(theirs / Math.max(1, g.resourcesOf(jap).mil)).toFixed(2), weary: Math.round((A.exhaustionOf?.(jap) || 0) * 100), lost: Math.round(A.coreShareLost(jap) * 100) }); }
    }
  }
  process.stdout.write(JSON.stringify({ seed, rows, done, deep }));
}

function parent() {
  const positional = args.filter(a => !a.startsWith("--"));
  const one = args.find(a => a.startsWith("--seed="))?.slice(7);
  const seeds = one ? [+one] : (positional[0] || "1,3,5,7,11,21,2,4,6,8,9,10").split(",").map(Number);
  const jobs = Math.max(1, (os.availableParallelism?.() || os.cpus().length) - 1), queue = [...seeds], results = [];
  const started = Date.now();
  const next = () => {
    const seed = queue.shift();
    if (seed === undefined) return Promise.resolve();
    return new Promise(done => {
      let out = "";
      const p = spawn(process.execPath, [__filename, "--child=" + seed, ...args.filter(a => a === "--snap=load")], { cwd: path.join(__dirname, "..") });
      p.stdout.on("data", d => (out += d)); p.stderr.on("data", d => (out += d));
      p.on("close", () => { try { results.push(JSON.parse(out.slice(out.indexOf("{")))); } catch { console.error("seed " + seed + " failed:\n" + out.slice(-500)); } done(); });
    }).then(next);
  };
  Promise.all(Array.from({ length: Math.min(jobs, seeds.length) }, next)).then(() => {
    const events = ["landingITA", "landingFRA", "ITA", "ROM", "GER", "JAP"];
    if (args.includes("--deep")) return deepReport(results);
    if (one) { // one seed: the month-by-month detail
      const r = results[0];
      console.log("seed " + r.seed + " - events: " + JSON.stringify(r.done));
      for (const row of r.rows) {
        const parts = events.filter(e => row[e]).map(e => e + ": " + (Array.isArray(row[e]) ? row[e].join(" | ") : row[e]));
        if (parts.length) console.log(String(row.m).replace(/(\d{4})(\d\d)/, "$1-$2") + "  " + parts.join("   "));
      }
      return;
    }
    for (const e of events) {
      const count = new Map(); let months = 0, missed = 0;
      for (const r of results) {
        if (!r.done[e]) missed++;
        for (const row of r.rows) for (const why of [].concat(row[e] || [])) {
          const key = String(why).replace(/\d+%/g, "N%").replace(/ \d+ rested/, " N rested").replace(/busy with .*/, "busy with another operation").replace(/at sea \d+/, "at sea R").replace(/score too low \(-?\d+\)/, "score too low").replace(/sea lane from .*/, "sea lane from a base").replace(/chose .*/, "chose another target");
          count.set(key, (count.get(key) || 0) + 1); months++;
        }
      }
      const target = TARGET[e], monthsOf = r => Math.floor(r / 100) * 12 + (r % 100);
      const offs = results.filter(r => r.done[e]).map(r => monthsOf(r.done[e]) - monthsOf(target)).sort((a, b) => a - b);
      const timing = offs.length ? `early ${offs.filter(x => x < -1).length}, on time ${offs.filter(x => Math.abs(x) <= 1).length}, late ${offs.filter(x => x > 1).length}; months off: ${offs.join(" ")}` : "";
      console.log(`\n${e}: missed on ${missed} of ${results.length} seeds; ${timing}\n  what held it back (months, all seeds):`);
      for (const [k, v] of [...count].sort((a, b) => b[1] - a[1]).slice(0, 7)) console.log(`  ${String(v).padStart(4)}  ${k}`);
    }
    console.log(`\n(${results.length} seeds, ${jobs} jobs, ${Math.round((Date.now() - started) / 1000)} s; detail for one seed: --seed=N)`);
  });
}

function deepReport(results) {
  const months = r => Math.floor(r / 100) * 12 + (r % 100);
  const off = (t, m) => months(m) - months(TARGET[t]);
  for (const t of ["GER", "JAP", "ROM"]) {
    console.log(`\n${t}: when it gave up (or 1946 if never) - months off, core lost vs limit, who held its land, the eastern front`);
    for (const r of results.sort((a, b) => (a.deep.at[t]?.m || 0) - (b.deep.at[t]?.m || 0))) {
      const a = r.deep.at[t]; if (!a) continue;
      const held = Object.entries(a.held).sort((x, y) => y[1] - x[1]).map(([k, v]) => k + " " + v).join(", ");
      console.log(`  seed ${String(r.seed).padStart(3)} ${a.never ? "NEVER " : String(off(t, a.m)).padStart(4) + "m  "} lost ${a.lost}% / limit ${a.limit}%  capital: ${a.capital}  to ${a.victor || "-"}  held by: ${held || "-"}  | SOV ${a.sov} divs (${a.sovMil} mil) GER ${a.ger} divs (${a.gerMil} mil), Soviet states lost ${a.sovLost}`);
    }
  }
  console.log("\nJapan, every 6 months (enemy arms works / Japan's, war-weariness %, core lost %): first the seeds where it never gave up");
  for (const r of results.sort((a, b) => (b.deep.at.JAP?.never ? 1 : 0) - (a.deep.at.JAP?.never ? 1 : 0)).slice(0, 12))
    console.log(`  seed ${String(r.seed).padStart(3)} ${r.deep.at.JAP?.never ? "never" : "gave up"}: ` + r.deep.japan.filter(x => x.m % 100 === 1 || x.m % 100 === 7).map(x => `${x.m}: x${x.ratio} w${x.weary} l${x.lost}`).join("  "));
  const sov = results.filter(r => r.deep.at.SOV);
  console.log(`\nSoviet collapses: ${sov.length} of ${results.length}. Eastern front every quarter (Soviet / German divisions, Soviet states lost, arms works SOV/GER):`);
  const line = r => r.deep.east.filter(x => x.m <= 194401).map(x => `${x.m}: ${x.sov}/${x.ger} lost ${x.sovLost} mil ${x.sovMil}/${x.gerMil}`).join("  ");
  for (const r of sov) console.log(`  COLLAPSE seed ${r.seed} (${r.deep.at.SOV.m}): ` + line(r));
  for (const r of results.filter(r => !r.deep.at.SOV).slice(0, 3)) console.log(`  normal   seed ${r.seed}: ` + line(r));
}

const c = args.find(a => a.startsWith("--child="));
if (c) child(+c.slice(8)); else parent();
