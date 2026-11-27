// war_outcome.js --score on every CPU core: one process per seed, then the per-seed rows and the mean.
// Run: node tools/war_parallel.js [seeds=1,3,5,7,11,21,2,4,6,8,9,10] [end=1946-01-01] [--jobs=N] [--snap=save|load]
// (needs the imported HOI4 map in local/hoi4 like war_outcome itself; it silently uses the bundled map without it)
const { spawn } = require("child_process");
const os = require("os"), path = require("path"), fs = require("fs");
const args = process.argv.slice(2), positional = args.filter(a => !a.startsWith("--"));
const seeds = (positional[0] || "1,3,5,7,11,21,2,4,6,8,9,10").split(",").map(Number);
const end = positional[1] || "1946-01-01";
const jobs = +(args.find(a => a.startsWith("--jobs="))?.slice(7) || Math.max(1, (os.availableParallelism?.() || os.cpus().length) - 1));
const root = path.join(__dirname, "..");
if (!fs.existsSync(path.join(root, "local/hoi4/worldstates.js"))) console.warn("warning: no local/hoi4 map here - this measures the bundled map");
const started = Date.now(), rows = new Map(), queue = [...seeds];
const cols = ["FRA", "ITA", "GER", "JAP", "ROM", "landingFRA", "landingITA", "sovietPenalty", "total"];
function next() {
  const seed = queue.shift();
  if (seed === undefined) return Promise.resolve();
  return new Promise(done => {
    let out = "";
    const p = spawn(process.execPath, [path.join(__dirname, "war_outcome.js"), String(seed), end, "--score", ...args.filter(a => a.startsWith("--snap="))], { cwd: root });
    p.stdout.on("data", d => (out += d));
    p.stderr.on("data", d => (out += d));
    p.on("close", () => {
      const line = out.split("\n").find(l => /│\s+0\s+│\s+\d+\s+│/.test(l));
      const cells = line ? line.split("│").map(x => x.trim()).filter(Boolean).slice(2).map(Number) : null;
      rows.set(seed, cells);
      if (!cells) console.error("seed " + seed + " failed:\n" + out.slice(-600));
      done();
    });
  }).then(next);
}
Promise.all(Array.from({ length: Math.min(jobs, seeds.length) }, next)).then(() => {
  console.log("seed".padStart(5) + cols.map(c => c.padStart(c.length + 1)).join(""));
  const ok = [];
  for (const seed of seeds) {
    const r = rows.get(seed);
    if (!r) { console.log(String(seed).padStart(5) + "  failed"); continue; }
    ok.push(r.at(-1));
    console.log(String(seed).padStart(5) + r.map((v, i) => String(v).padStart(cols[i].length + 1)).join(""));
  }
  console.log("Mean campaign error: " + (ok.reduce((a, b) => a + b, 0) / Math.max(1, ok.length)).toFixed(2) +
    " (" + ok.length + " seeds, " + jobs + " jobs, " + Math.round((Date.now() - started) / 1000) + " s)");
});
