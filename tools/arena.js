// Run node tools/arena.js [--against=<git ref>]. Each column uses the same game and fixtures.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const root = path.join(__dirname, "..");
const cases = ["equal", "mirror", "superior", "mobile", "salient", "islands", "blockade", "withdrawal", "archipelago"];

function setup(name, engine = path.join(root, "src/game"), seed = 7) {
  const { createGame } = require(path.join(engine, "game.js"));
  const defaults = require(path.join(engine, "start1936.js"));
  const islands = ["islands", "blockade", "withdrawal", "archipelago"].includes(name);
  const mobile = name === "mobile" || name === "salient";
  const width = 8, height = 5, size = width * height;
  const id = (x, y) => 1 + y * width + x;
  const caps = [id(0, 2), id(7, 2)];
  const tags = ["ENG", "ITA"];
  if (name === "mirror") caps.reverse();
  const map = { nations: tags.map(t => [t, "#555", t]), info: tags.map((tag, n) => ({ tag, capital: caps[n] })) };
  const points = Array.from({ length: size + 1 }, (_, p) => p);
  const adj = points.map(() => []), centre = [[0, 0]], states = [];
  const coast = [false], owner = [-1], vp = [0];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const p = id(x, y);
    const outlyingIsland = name === "archipelago" && x >= 4 && y === 0;
    const salient = name === "salient" && y === 2 && x >= 2;
    owner[p] = Number(salient || x >= 4) ^ Number(name === "mirror");
    coast[p] = islands && (x === 3 || x === 4);
    centre[p] = [x * 90 + (islands && x >= 4 ? 220 : 0), y * 90];
    vp[p] = caps.includes(p) ? 30 : outlyingIsland && coast[p] ? 16 : coast[p] && y === 2 ? 6 : 0;
    states.push({ id: p, name: "Sector " + p, owner: tags[owner[p]], infra: 5, manpower: 2000,
      civ: 0, mil: 0, vp: [[p, vp[p]]] });
    for (const q of [x > 0 && !(islands && x === 4) && p - 1, y > 0 && !(name === "archipelago" && x >= 4 && y === 1) && p - width]) {
      if (q) { adj[p].push(q); adj[q].push(p); }
    }
  }
  const graph = { size, adj, coast, centre, sea: points.map(() => []),
    dist: (a, b) => Math.hypot(centre[a][0] - centre[b][0], centre[a][1] - centre[b][1]) };
  const pgraph = { ...graph, provinces: true, state: points, main: points, provsOf: points.map(p => [p]),
    terrain: points.map(() => "plains"), vp, regions: islands ? [{ name: "Strait", centre: [420, 180], adj: [], provs: [] }] : [],
    coastRegions: coast.map(c => c ? [1] : []) };
  const oob = { ENG: mobile ? [["infantry", 12], ["mobile_infantry", 4], ["medium_mobile", 2]] :
    [["infantry", islands ? 54 : name === "superior" ? 18 : 12]], ITA: [["infantry", name === "withdrawal" ? 30 : islands ? 8 : 12]] };
  const start = { ...defaults, nations: {}, factions: [], oob };
  const g = createGame({ map, states, start, player: 0,
    aiPlayer: true, graph, pgraph, seed, focusData: { trees: {} } });
  const A = g.army;
  for (const n of [0, 1]) {
    const posts = points.filter(p => owner[p] === n && (islands ? !coast[p] : adj[p].some(q => owner[q] !== n)));
    A.divisions.filter(d => d.owner === n).forEach((d, i) => A.place(d, posts[i % posts.length]));
  }
  g.diplomacy.declare(0, 1);
  if (islands) {
    // The scenario opens in an established war, with fleets still contesting the strait.
    g.wars[0].start.year -= 3;
    g.wars[0].joined = {};
    g.navy.fleets.length = 0;
    for (const n of [0, 1]) {
      const strong = n === Number(name === "blockade");
      g.navy.makeFleet(n, 1, strong ? { battleship_0: 12, destroyer_0: 40, carrier_0: 3 } : { destroyer_0: 4 });
    }
  }
  const stranded = new Set();
  if (name === "withdrawal") {
    // Start after the perimeter has collapsed to its last port. The escorts still hold the strait.
    const base = id(3, 2), beach = id(4, 2);
    A.occupyProv(beach, 0);
    const trapped = A.divisions.filter(d => !d.owner).slice(0, 6);
    for (const d of trapped) {
      A.place(d, beach);
      d.org *= 0.55;
      stranded.add(d.id);
    }
    const ring = adj[beach];
    A.divisions.filter(d => d.owner === 1).forEach((d, i) => A.place(d, ring[i % ring.length]));
    const date = g.clock.now();
    const today = Date.UTC(date.year, date.month - 1, date.day) / 86400000;
    A.load({ ...A.toSave(), expeditions: [[0, { base, target: beach, foe: 1, region: 1, started: today - 90, landed: today - 20 }]] });
  }
  const loadOptions = { map, states, graph, pgraph, starts: { [start.id]: start }, focusData: { trees: {} } };
  return { g, loadOptions, caps, adj, coast, owner, points, islands, stranded };
}

function run(name, engine, seed) {
  const { g, caps, adj, coast, owner, points, islands, stranded } = setup(name, engine, seed);
  const A = g.army, returned = new Set();
  let day = 0, pockets = 0, pocketUnits = new Set(), waveSize = 0, control = 0, counter = false;
  const lost = [0, 0], waves = new Set(), ordered = new Set(), ferried = new Set();
  A.on("division", (d, why) => { if (why === "destroyed") lost[d.owner]++; });
  A.on("battle", e => {
    if (e.type !== "landing" || e.owner !== 0) return;
    waves.add(day);
    if (waves.size === 1) waveSize += e.divisions;
    for (const d of A.divisions) if (!d.owner && owner[d.path.at(-1)] === 1) ordered.add(d.id);
  });
  const limit = islands ? 240 : 180;
  let winner = "draw", maxTerritory = 0;
  // A same-day peace settlement can return a captured capital before the next clock sample.
  A.on("province", (p, by) => {
    if (g.wars.length && p === caps[1] && by === 0) winner = "attacker";
    if (g.wars.length && p === caps[0] && by === 1) winner = "defender";
  });
  for (day = 1; day <= limit; day++) {
    g.clock.advanceHours(24);
    if (islands) {
      control = Math.max(control, g.navy.control(1, 0));
      for (const d of A.divisions) {
        if (stranded.has(d.id) && owner[d.prov] === 0) returned.add(d.id);
        if (!d.owner && owner[d.prov] === 1 && !ordered.has(d.id) && waves.size) ferried.add(d.id);
        const goal = d.path[0];
        if (d.owner === 1 && owner[goal] === 1 && (coast[goal] || adj[goal].some(q => coast[q])) && A.provCtrl(goal) === 0) counter = true;
      }
    }
    maxTerritory = Math.max(maxTerritory, points.filter(p => p && A.provCtrl(p) !== owner[p]).length);
    if (stranded.size && returned.size === stranded.size) winner = "rescued";
    if (winner !== "draw") break;
    // Count newly disconnected, occupied inland components once, including multi-province pockets.
    const current = new Set();
    for (const n of [0, 1]) {
      const seen = new Set();
      for (const p of points) {
        if (!p || seen.has(p) || A.provCtrl(p) !== n) continue;
        const area = [p]; seen.add(p);
        for (const q of area) for (const k of adj[q]) if (!seen.has(k) && A.provCtrl(k) === n) { seen.add(k); area.push(k); }
        if (area.includes(caps[n]) || area.some(q => coast[q])) continue;
        const units = A.divisions.filter(d => d.owner === n && area.includes(d.prov));
        if (units.length && units.every(d => !pocketUnits.has(d.id))) pockets++;
        for (const d of units) current.add(d.id);
      }
    }
    pocketUnits = current;
  }
  return { scenario: name, winner, days: winner === "draw" ? null : day, lostA: lost[0], lostD: lost[1],
    waves: waves.size, firstWave: waveSize, ferried: ferried.size, pockets, maxTerritory,
    evacuated: returned.size, control: islands ? Math.round(control * 100) : null, counter };
}

function compare(ref) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pixel-arena-"));
  try {
    fs.cpSync(path.join(root, "src/game"), dir, { recursive: true });
    const sha = execFileSync("git", ["rev-parse", "--verify", "--end-of-options", ref + "^{commit}"], { cwd: root, encoding: "utf8" }).trim();
    for (const file of ["army.js", "navy.js"]) fs.writeFileSync(path.join(dir, file),
      execFileSync("git", ["show", sha + ":src/game/" + file], { cwd: root }));
    return cases.flatMap(name => [{ version: ref, ...run(name, dir) }, { version: "working", ...run(name) }]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
if (require.main === module) {
  const ref = process.argv.find(s => s.startsWith("--against="))?.slice(10);
  console.table(ref ? compare(ref) : cases.map(n => run(n)));
}
module.exports = { cases, setup, run, compare };
