// Run node tools/arena.js [--against=<git ref>] [--only=equal,islands] [--seed=7].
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
//   beachcover - a small carrierless wave needs fighters over the beach to sail
//   navalstrike- the island landing; the defender has no fleet worth the name but land-based bombers: they should
//                strike the invasion fleet (fleet strength lost is measured)
//   fleetodds  - the island landing against a medium fleet: the outmatched fleet should not fight to the death
//   raid       - equal armies; the defender's bombers raid the attacker's arms works; the attacker has fighters
//   intercept  - home industry under bombing while two fighter wings support a land offensive
// Player tactics: side 0 is a scripted human-style player, side 1 the computer. A good AI should not lose these with equal forces.
//   spearhead     - thin screen on the line, everything else massed on the weakest enemy sector, attacking without pause
//                   toward the capital (the classic way to beat a computer that spreads its army evenly)
//   spearheadwide - the same on a wider, deeper front (12 x 7 provinces, 24 divisions a side)
//   careful       - the same mass, but it only takes sectors touching two of ours: the breach is widened before it deepens
//   turtle        - every division on the line, never attacking: the computer should not bleed itself white on it
//                   (judged by the divisions each side loses, not by a capital)
//   backdoor      - two divisions a sector hold the line while four sail round and land at the computer's capital
//                   (a bay washes both rear coasts; the player rules the sea)
const botCases = ["spearhead", "spearheadwide", "careful", "turtle", "backdoor"];
const BOT = { spearhead: "spearhead", spearheadwide: "spearhead", careful: "careful", turtle: "turtle", backdoor: "backdoor" };
const airCases = ["airfront", "airduel", "aircover", "beachcover", "navalstrike", "fleetodds", "raid", "intercept"];
const BASE = { airfront: "equal", airduel: "equal", raid: "equal", intercept: "superior", aircover: "islands", beachcover: "islands", navalstrike: "islands", fleetodds: "islands" };
const AIR = {
  airfront: [{ fighter_1: 120, cas_1: 120 }, {}],
  airduel: [{ fighter_1: 120, cas_1: 120 }, { fighter_1: 120 }],
  aircover: [{ fighter_1: 160 }, { fighter_1: 120, cas_1: 80 }],
  beachcover: [{ fighter_1: 200 }, { fighter_1: 100 }],
  navalstrike: [{ fighter_1: 40 }, { cas_1: 160, bomber_1: 160 }],
  fleetodds: [{}, {}],
  intercept: [{ fighter_1: 120 }, { bomber_1: 200 }],
  raid: [{ fighter_1: 120 }, { bomber_1: 240, fighter_1: 40 }],
};

function setup(scenario, engine = path.join(root, "src/game"), seed = 7, without = null) {
  const { createGame } = require(path.join(engine, "game.js"));
  const defaults = require(path.join(engine, "start1936.js"));
  const name = BASE[scenario] || scenario, air = AIR[scenario];
  const islands = ["islands", "blockade", "withdrawal", "archipelago"].includes(name);
  const mobile = name === "mobile" || name === "salient";
  const wide = scenario === "spearheadwide";
  const width = wide ? 12 : 8, height = wide ? 7 : 5, size = width * height, mid = width / 2;
  const id = (x, y) => 1 + y * width + x;
  const caps = [id(0, (height - 1) / 2), id(width - 1, (height - 1) / 2)];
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
    owner[p] = Number(salient || x >= mid) ^ Number(name === "mirror");
    coast[p] = islands ? x === 3 || x === 4 : scenario === "backdoor" && (x === 0 || x === width - 1);
    centre[p] = [x * 90 + (islands && x >= 4 ? 220 : 0), y * 90];
    vp[p] = caps.includes(p) ? 30 : outlyingIsland && coast[p] ? 16 : coast[p] && y === 2 ? 6 : 0;
    states.push({ id: p, name: "Sector " + p, owner: tags[owner[p]], infra: 5, manpower: 2000,
      civ: 0, mil: ["raid", "intercept"].includes(scenario) && owner[p] === 0 ? 2 : 0, vp: [[p, vp[p]]] });
    for (const q of [x > 0 && !(islands && x === 4) && p - 1, y > 0 && !(name === "archipelago" && x >= 4 && y === 1) && p - width]) {
      if (q) { adj[p].push(q); adj[q].push(p); }
    }
  }
  const graph = { size, adj, coast, centre, sea: points.map(() => []),
    dist: (a, b) => Math.hypot(centre[a][0] - centre[b][0], centre[a][1] - centre[b][1]) };
  const pgraph = { ...graph, provinces: true, state: points, main: points, provsOf: points.map(p => [p]),
    terrain: points.map(() => "plains"), vp, regions: islands ? [{ name: "Strait", centre: [420, 180], adj: [], provs: [] }] :
      scenario === "backdoor" ? [{ name: "Bay", centre: [315, 480], adj: [], provs: [] }] : [],
    coastRegions: coast.map(c => c ? [1] : []) };
  if (air) {
    // two air zones close enough for every wing to reach the other side and the strait
    const west = points.filter(p => p && (p - 1) % width < 4), east = points.filter(p => p && (p - 1) % width >= 4);
    pgraph.zones = [{ name: "West", centre: [380, 180], provs: west }, { name: "East", centre: [460, 180], provs: east }];
    pgraph.zoneOf = points.map(p => (!p ? 0 : (p - 1) % width < 4 ? 1 : 2));
  }
  const per = wide ? 24 : 12;
  const oob = BOT[scenario] ? { ENG: [["infantry", scenario === "backdoor" ? 14 : per]], ITA: [["infantry", scenario === "backdoor" ? 14 : per]] } : { ENG: mobile ? [["infantry", 12], ["mobile_infantry", 4], ["medium_mobile", 2]] :
    [["infantry", scenario === "beachcover" ? 28 : islands ? 54 : name === "superior" ? 18 : 12]], ITA: [["infantry", name === "withdrawal" ? 30 : islands ? 8 : 12]] };
  const start = { ...defaults, nations: {}, factions: [], oob };
  const g = createGame({ map, states, start, player: 0,
    aiPlayer: !BOT[scenario], graph, pgraph, seed, focusData: { trees: {} } });
  const A = g.army;
  // a head-to-head: this side plays without the feature ("all": the old AI against the new)
  if (without) for (const side of [].concat(without.side)) for (const m of [A, g.navy, g.air]) m?.disable?.(side, without.feature);
  for (const n of [0, 1]) {
    const posts = points.filter(p => owner[p] === n && (islands ? !coast[p] : adj[p].some(q => owner[q] !== n)));
    A.divisions.filter(d => d.owner === n).forEach((d, i) => A.place(d, posts[i % posts.length]));
  }
  g.diplomacy.declare(0, 1);
  if (scenario === "backdoor") {
    g.navy.fleets.length = 0;
    g.navy.makeFleet(0, 1, { battleship_0: 12, destroyer_0: 40 });
    g.navy.makeFleet(1, 1, { destroyer_0: 4 });
  }
  if (islands) {
    // The scenario opens in an established war, with fleets still contesting the strait.
    g.wars[0].start.year -= 3;
    g.wars[0].joined = {};
    g.navy.fleets.length = 0;
    for (const n of [0, 1]) {
      const strong = n === Number(name === "blockade");
      const medium = n === 1 && scenario === "fleetodds";
      g.navy.makeFleet(n, 1, strong ? { battleship_0: 12, destroyer_0: 40, carrier_0: ["aircover", "beachcover", "navalstrike"].includes(scenario) ? 0 : 3 } :
        medium ? { battleship_0: 4, destroyer_0: 14 } : { destroyer_0: 4 });
    }
  }
  if (air && g.air) {
    g.air.wings.length = 0;
    const home = [1, 2];
    air.forEach((set, n) => { for (const [id, count] of Object.entries(set)) g.air.makeWing(n, id.replace(/_[0-9]+$/, ""), home[n], { [id]: count }); });
  }
  if (scenario === "intercept") {
    // Two fighter wings are available as the ground offensive begins under an ongoing bombing raid.
    g.air.makeWing(0, "fighter", 1, { fighter_1: 120 });
    for (const wing of g.air.wings.filter(w => w.type === "fighter")) g.air.order(wing, 2, "superiority");
    const bomber = g.air.wings.find(w => w.type === "bomber");
    g.air.order(bomber, 1, "bomb");
    const p = id(mid, 2);
    for (const d of A.divisions.filter(d => d.owner === 0).slice(0, 6)) {
      A.place(d, id(mid - 1, 2));
      A.order(d, p);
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

// ---- the scripted player ----
function backdoorBot(A, adj, points, caps, coast, memo) {
  const ctrl = p => A.provCtrl(p);
  const mine = A.divisions.filter(d => d.owner === 0 && !d.train && !d.retreat);
  const front = points.filter(p => p && ctrl(p) === 0 && adj[p].some(q => ctrl(q) === 1));
  if (!memo.landers) memo.landers = new Set(mine.slice(-4).map(d => d.id));
  const at = p => mine.filter(d => !memo.landers.has(d.id) && (d.path.at(-1) || d.prov) === p).length;
  for (const d of mine) {
    if (d.path.length || A.battleOf(d)) continue;
    if (memo.landers.has(d.id)) {
      if (ctrl(d.prov) === 1) { // ashore: on to the capital
        if (d.prov !== caps[1]) A.order(d, caps[1]);
        continue;
      }
      if (!coast[d.prov]) { A.order(d, caps[0]); continue; } // to our own port
      const beaches = [caps[1], ...points.filter(p => p && coast[p] && ctrl(p) === 1).sort((a, b) => Math.abs(a - caps[1]) - Math.abs(b - caps[1]))];
      for (const b of beaches) if (A.order(d, b).ok) break;
      continue;
    }
    if (front.includes(d.prov) && at(d.prov) <= 2) continue;
    const thin = front.slice().sort((a, b) => at(a) - at(b) || a - b)[0];
    if (thin && thin !== d.prov) A.order(d, thin);
  }
}
function turtleBot(A, adj, points) {
  const ctrl = p => A.provCtrl(p);
  const mine = A.divisions.filter(d => d.owner === 0 && !d.train && !d.retreat && !d.path.length && !A.battleOf(d));
  const front = points.filter(p => p && ctrl(p) === 0 && adj[p].some(q => ctrl(q) === 1));
  const at = p => A.divisions.filter(d => d.owner === 0 && (d.path.at(-1) || d.prov) === p).length;
  for (const d of mine) {
    if (front.includes(d.prov) && at(d.prov) <= Math.ceil(mine.length / front.length)) continue;
    const thin = front.slice().sort((a, b) => at(a) - at(b) || a - b)[0];
    if (thin && thin !== d.prov) A.order(d, thin);
  }
}
function spearheadBot(g, A, adj, points, caps, memo, careful) {
  const ctrl = p => A.provCtrl(p);
  const mine = A.divisions.filter(d => d.owner === 0 && !d.train && !d.retreat);
  const foesAt = q => A.divisions.filter(d => d.owner === 1 && d.prov === q).length;
  const front = points.filter(p => p && ctrl(p) === 0 && adj[p].some(q => ctrl(q) === 1));
  if (!front.length) return;
  const dist = (a, b) => Math.abs(((a - 1) % 99) - ((b - 1) % 99)); // unused fallback
  // the target: keep it until taken; else the enemy sector on our line with the fewest defenders, nearest their capital
  if (!memo.target || ctrl(memo.target) === 0) {
    let options = [...new Set(front.flatMap(p => adj[p].filter(q => ctrl(q) === 1)))];
    if (careful) { const wide = options.filter(q => adj[q].filter(k => ctrl(k) === 0).length >= 2); if (wide.length) options = wide; }
    const hops = q => { const seen = new Map([[caps[1], 0]]), list = [caps[1]]; for (const x of list) for (const k of adj[x]) if (!seen.has(k)) { seen.set(k, seen.get(x) + 1); list.push(k); } return seen.get(q) ?? 99; };
    options.sort((a, b) => foesAt(a) - foesAt(b) || hops(a) - hops(b) || a - b);
    memo.target = options[0];
  }
  const target = memo.target;
  const stage = front.filter(p => adj[p].includes(target)).sort((a, b) => mine.filter(d => d.prov === b).length - mine.filter(d => d.prov === a).length || a - b)[0];
  if (!stage) { memo.target = null; return; }
  // one division holds every other sector of the line; the rest mass at the staging sector
  const held = new Set();
  for (const p of front) {
    if (p === stage) continue;
    const here = mine.filter(d => d.prov === p && !d.path.length);
    if (here.length) { held.add(here[0].id); continue; }
    const spare = mine.filter(d => !held.has(d.id) && d.prov !== stage && !A.battleOf(d)).sort((a, b) => (a.prov === p ? -1 : 0))[0];
    if (spare) { held.add(spare.id); A.order(spare, p); }
  }
  const mass = mine.filter(d => !held.has(d.id));
  for (const d of mass) if (d.prov !== stage && !d.path.length && !A.battleOf(d)) A.order(d, stage);
  const ready = mass.filter(d => d.prov === stage && !d.path.length && !A.battleOf(d) && d.org >= A.stats(d).maxOrg * 0.7);
  if (ready.length >= Math.max(3, Math.floor(mass.length * 0.6)) || A.battles.get(target)) for (const d of ready) A.order(d, target);
}

// watch(day, game, points): called after every simulated day (replays, debugging)
function run(name, engine, seed, without, watch) {
  const { g, caps, adj, coast, owner, points, islands, stranded } = setup(name, engine, seed, without);
  const botMemo = {};
  const A = g.army, returned = new Set();
  let day = 0, pockets = 0, pocketUnits = new Set(), waveSize = 0, control = 0, counter = false;
  const lost = [0, 0], waves = new Set(), ordered = new Set(), ferried = new Set();
  // Measure hull damage inside combat updates. Commissioning and capitulation can also change fleet totals.
  const fleetPower = n => g.navy ? g.navy.fleets.filter(f => f.owner === n).reduce((a, f) => a + g.navy.shipStats(f).hp, 0) : 0;
  const fleet0 = [fleetPower(0), fleetPower(1)];
  const fleetLoss = [0, 0];
  if (fleet0.some(Boolean)) for (const service of [g.navy, g.air]) {
    if (!service) continue;
    const tick = service.day;
    service.day = (...args) => {
      const before = [fleetPower(0), fleetPower(1)];
      const result = tick(...args);
      for (const n of [0, 1]) fleetLoss[n] += Math.max(0, before[n] - fleetPower(n));
      return result;
    };
  }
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
    if (BOT[name] === "turtle" && g.wars.length) turtleBot(g.army, adj, points);
    else if (BOT[name] === "backdoor" && g.wars.length) backdoorBot(g.army, adj, points, caps, coast, botMemo);
    else if (BOT[name] && g.wars.length) spearheadBot(g, g.army, adj, points, caps, botMemo, BOT[name] === "careful");
    if (process.env.TRACE && day % (+process.env.TRACE || 6) === 1 % (+process.env.TRACE || 6)) console.log("D", day, "target", botMemo.target, "ctrl", points.filter(p => p).map(p => A.provCtrl(p)).join(""), "B", A.divisions.filter(d => !d.owner).map(d => d.prov + (A.battleOf(d) ? "*" : "") + ":" + Math.round(d.org)).join(" "), "AI", A.divisions.filter(d => d.owner === 1).map(d => d.prov).join(" "));
    g.clock.advanceHours(24);
    watch?.(day, g, points);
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
  const sunk = n => fleet0[n] ? Math.round(100 * fleetLoss[n] / fleet0[n]) : null;
  return { scenario: arguments[0], winner, days: winner === "draw" ? null : day, lostA: lost[0], lostD: lost[1],
    fleetLostA: sunk(0), fleetLostD: sunk(1), bombed,
    waves: waves.size, firstWave: waveSize, ferried: ferried.size, pockets, maxTerritory,
    evacuated: returned.size, control: islands ? Math.round(control * 100) : null, counter };
}

function compare(ref, names = [...cases, ...airCases, ...botCases], seed = 7) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pixel-arena-"));
  try {
    fs.cpSync(path.join(root, "src/game"), dir, { recursive: true });
    const sha = execFileSync("git", ["rev-parse", "--verify", "--end-of-options", ref + "^{commit}"], { cwd: root, encoding: "utf8" }).trim();
    for (const file of ["army.js", "navy.js", "air.js"]) fs.writeFileSync(path.join(dir, file),
      execFileSync("git", ["show", sha + ":src/game/" + file], { cwd: root }));
    return names.flatMap(name => [{ version: ref, ...run(name, dir, seed) }, { version: "working", ...run(name, undefined, seed) }]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
// Head to head: every scenario and seed is played four ways - new attacker against old defender, old against new,
// old against old and new against new - with "new" meaning the side that uses `feature` ("all": every behaviour
// added since the switches were introduced). The feature is better when, against the same opponent, the side using it
// does better than the side without it: as attacker (wins, wins sooner, loses fewer divisions) and as defender.
const DUEL_CASES = ["equal", "superior", "mobile", "salient", "islands", "blockade", "archipelago", ...airCases, ...botCases];
function outcome(r) { // from the attacker's side: a win is worth more the sooner it comes; division losses break ties
  const win = r.winner === "attacker" || r.winner === "rescued" ? 1 + (1 - (r.days || 0) / 300) : r.winner === "defender" ? -1 - (1 - (r.days || 0) / 300) : 0;
  return win * 10 + ((r.lostD || 0) - (r.lostA || 0)) * 0.2 + ((r.fleetLostD || 0) - (r.fleetLostA || 0)) * 0.01 - r.bombed * 0.1;
}
function duel(feature, names = DUEL_CASES, seeds = [7, 3, 11, 5, 21, 42]) {
  const rows = [];
  for (const name of names) for (const seed of seeds) {
    const play = off => outcome(run(name, undefined, seed, off.length ? { side: off, feature } : null));
    const oo = play([0, 1]), no = play([1]), on = play([0]), nn = play([]);
    const asAttacker = Math.sign(Math.round((no - oo) * 5)), asDefender = Math.sign(Math.round((oo - on) * 5)); // 0.1 or more
    rows.push({ scenario: name, seed, "old v old": +oo.toFixed(2), "new atk v old": +no.toFixed(2), "old atk v new": +on.toFixed(2), "new v new": +nn.toFixed(2),
      attacker: ["worse", "same", "better"][asAttacker + 1], defender: ["worse", "same", "better"][asDefender + 1] });
  }
  return rows;
}
function tally(rows) {
  const t = { better: 0, same: 0, worse: 0 };
  for (const r of rows) { t[r.attacker]++; t[r.defender]++; }
  return t;
}
if (require.main === module) {
  const names = [...cases, ...airCases, ...botCases];
  const only = process.argv.find(s => s.startsWith("--only="))?.slice(7).split(",");
  if (only?.some(name => !names.includes(name))) throw new Error("Unknown scenario in --only");
  const seedArg = process.argv.find(s => s.startsWith("--seed="))?.slice(7);
  const seed = seedArg === undefined ? undefined : Number(seedArg);
  if (seedArg !== undefined && (!seedArg || !Number.isSafeInteger(seed))) throw new Error("--seed requires an integer");
  const feature = process.argv.find(s => s.startsWith("--duel="))?.slice(7);
  if (feature) {
    const rows = duel(feature, only, seed === undefined ? undefined : [seed]);
    console.table(rows); console.log("new AI as attacker and defender, against the same opponent:", tally(rows));
    const out = process.argv.find(s => s.startsWith("--json="))?.slice(7);
    if (out) fs.writeFileSync(out, JSON.stringify({ feature, rows, tally: tally(rows), commit: execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" }).trim() }, null, 1));
    return;
  }
  const ref = process.argv.find(s => s.startsWith("--against="))?.slice(10);
  console.table(ref ? compare(ref, only, seed) : (only || names).map(n => run(n, undefined, seed)));
}
module.exports = { cases, airCases, setup, run, compare, duel, tally };
