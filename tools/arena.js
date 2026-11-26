// Run node tools/arena.js [--against=<git ref>]. Each column uses the same game and fixtures.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const root = path.join(__dirname, "..");
const cases = ["equal", "mirror", "superior", "mobile", "salient", "islands", "blockade", "withdrawal", "archipelago"];
// Air and sea scenarios: the same two maps with air wings (zones West and East, the strait between) and fleets.
//   airfront   - equal armies; the attacker alone has fighters and dive bombers: it should win the land war
//   airduel    - equal armies and equal fighters; the attacker also has dive bombers: it should still win
//   aircover   - the island landing against an enemy air force over its coast; the attacker has fighters too
//   navalstrike- the island landing; the defender has no fleet worth the name but land-based bombers: they should
//                strike the invasion fleet (fleet strength lost is measured)
//   fleetodds  - the island landing against a medium fleet: the outmatched fleet should not fight to the death
//   raid       - equal armies; the defender's bombers raid the attacker's arms works; the attacker has fighters
const airCases = ["airfront", "airduel", "aircover", "navalstrike", "fleetodds", "raid"];
const BASE = { airfront: "equal", airduel: "equal", raid: "equal", aircover: "islands", navalstrike: "islands", fleetodds: "islands" };
const AIR = {
  airfront: [{ fighter_1: 120, cas_1: 120 }, {}],
  airduel: [{ fighter_1: 120, cas_1: 120 }, { fighter_1: 120 }],
  aircover: [{ fighter_1: 160 }, { fighter_1: 120, cas_1: 80 }],
  navalstrike: [{ fighter_1: 40 }, { cas_1: 160, bomber_1: 160 }],
  fleetodds: [{}, {}],
  raid: [{ fighter_1: 120 }, { bomber_1: 240, fighter_1: 40 }],
};

function setup(scenario, engine = path.join(root, "src/game"), seed = 7, without = null) {
  const { createGame } = require(path.join(engine, "game.js"));
  const defaults = require(path.join(engine, "start1936.js"));
  const name = BASE[scenario] || scenario, air = AIR[scenario];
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
      civ: 0, mil: scenario === "raid" && owner[p] === 0 ? 2 : 0, vp: [[p, vp[p]]] });
    for (const q of [x > 0 && !(islands && x === 4) && p - 1, y > 0 && !(name === "archipelago" && x >= 4 && y === 1) && p - width]) {
      if (q) { adj[p].push(q); adj[q].push(p); }
    }
  }
  const graph = { size, adj, coast, centre, sea: points.map(() => []),
    dist: (a, b) => Math.hypot(centre[a][0] - centre[b][0], centre[a][1] - centre[b][1]) };
  const pgraph = { ...graph, provinces: true, state: points, main: points, provsOf: points.map(p => [p]),
    terrain: points.map(() => "plains"), vp, regions: islands ? [{ name: "Strait", centre: [420, 180], adj: [], provs: [] }] : [],
    coastRegions: coast.map(c => c ? [1] : []) };
  if (air) {
    // two air zones close enough for every wing to reach the other side and the strait
    const west = points.filter(p => p && (p - 1) % width < 4), east = points.filter(p => p && (p - 1) % width >= 4);
    pgraph.zones = [{ name: "West", centre: [380, 180], provs: west }, { name: "East", centre: [460, 180], provs: east }];
    pgraph.zoneOf = points.map(p => (!p ? 0 : (p - 1) % width < 4 ? 1 : 2));
  }
  const oob = { ENG: mobile ? [["infantry", 12], ["mobile_infantry", 4], ["medium_mobile", 2]] :
    [["infantry", islands ? 54 : name === "superior" ? 18 : 12]], ITA: [["infantry", name === "withdrawal" ? 30 : islands ? 8 : 12]] };
  const start = { ...defaults, nations: {}, factions: [], oob };
  const g = createGame({ map, states, start, player: 0,
    aiPlayer: true, graph, pgraph, seed, focusData: { trees: {} } });
  const A = g.army;
  if (without) A.disable(without.side, without.feature); // a head-to-head: this side plays without the feature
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
      const medium = n === 1 && scenario === "fleetodds";
      g.navy.makeFleet(n, 1, strong ? { battleship_0: 12, destroyer_0: 40, carrier_0: scenario === "aircover" || scenario === "navalstrike" ? 0 : 3 } :
        medium ? { battleship_0: 4, destroyer_0: 14 } : { destroyer_0: 4 });
    }
  }
  if (air && g.air) {
    g.air.wings.length = 0;
    const home = [1, 2];
    air.forEach((set, n) => { for (const [id, count] of Object.entries(set)) g.air.makeWing(n, id.replace(/_[0-9]+$/, ""), home[n], { [id]: count }); });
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

function run(name, engine, seed, without) {
  const { g, caps, adj, coast, owner, points, islands, stranded } = setup(name, engine, seed, without);
  const A = g.army, returned = new Set();
  let day = 0, pockets = 0, pocketUnits = new Set(), waveSize = 0, control = 0, counter = false;
  const lost = [0, 0], waves = new Set(), ordered = new Set(), ferried = new Set();
  const fleetPower = n => g.navy ? g.navy.fleets.filter(f => f.owner === n).reduce((a, f) => a + g.navy.strength(f), 0) : 0;
  const fleet0 = [fleetPower(0), fleetPower(1)];
  let bombed = 0;
  g.air?.on?.("bombed", e => { if (e.owner === 1) bombed += e.hits.length; });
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
  const sunk = n => fleet0[n] ? Math.round(100 * (1 - fleetPower(n) / fleet0[n])) : null;
  return { scenario: arguments[0], winner, days: winner === "draw" ? null : day, lostA: lost[0], lostD: lost[1],
    fleetLostA: sunk(0), fleetLostD: sunk(1), bombed,
    waves: waves.size, firstWave: waveSize, ferried: ferried.size, pockets, maxTerritory,
    evacuated: returned.size, control: islands ? Math.round(control * 100) : null, counter };
}

function compare(ref) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pixel-arena-"));
  try {
    fs.cpSync(path.join(root, "src/game"), dir, { recursive: true });
    const sha = execFileSync("git", ["rev-parse", "--verify", "--end-of-options", ref + "^{commit}"], { cwd: root, encoding: "utf8" }).trim();
    for (const file of ["army.js", "navy.js", "air.js"]) fs.writeFileSync(path.join(dir, file),
      execFileSync("git", ["show", sha + ":src/game/" + file], { cwd: root }));
    return [...cases, ...airCases].flatMap(name => [{ version: ref, ...run(name, dir) }, { version: "working", ...run(name) }]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
// Head to head: the same map with one side playing without `feature`, then the other; over several seeds.
// The feature is better if the side using it wins more often, as attacker and as defender.
function duel(feature, names = ["equal", "mobile", "airfront"], seeds = [7, 3, 11]) {
  const rows = [];
  for (const name of names) for (const seed of seeds) for (const side of [1, 0, null]) {
    const r = run(name, undefined, seed, side === null ? null : { side, feature });
    const winnerSide = r.winner === "attacker" ? 0 : r.winner === "defender" ? 1 : null;
    rows.push({ scenario: name, seed, newAI: side === null ? "both" : side === 1 ? "attacker" : "defender",
      winner: r.winner, days: r.days, lostA: r.lostA, lostD: r.lostD,
      newWon: side === null || winnerSide === null ? "" : winnerSide === 1 - side ? "yes" : "no" });
  }
  return rows;
}
if (require.main === module) {
  const feature = process.argv.find(s => s.startsWith("--duel="))?.slice(7);
  if (feature) { console.table(duel(feature)); return; }
  const ref = process.argv.find(s => s.startsWith("--against="))?.slice(10);
  const only = process.argv.find(s => s.startsWith("--only="))?.slice(7).split(",");
  console.table(ref ? compare(ref) : (only || [...cases, ...airCases]).map(n => run(n)));
}
module.exports = { cases, airCases, setup, run, compare, duel };
