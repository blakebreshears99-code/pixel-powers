// Repeatable combat scenarios. --engine=<checkout> compares an older engine on the same fixtures.
const path = require("path");
const { setup, date } = require("./sim_setup.js");
const engine = path.resolve(process.argv.find(a => a.startsWith("--engine="))?.slice(9) || path.join(__dirname, ".."));
const { start, make } = setup(engine, true);
const infantry = n => [["infantry_art", n]];
const scenarios = [
  { name: "Poland", date: [1939, 9, 1], days: 120, main: "Poland", forces: {
    Germany: [...infantry(46), ["medium_armor", 7], ["motorised", 9]],
    Poland: [...infantry(8), ["infantry", 20], ["cavalry", 7], ["garrison", 2]],
  } },
  { name: "Western campaign", date: [1940, 5, 10], days: 365, main: "France", cover: { France: ["Belgium", "Luxembourg"] }, forces: {
    Germany: [...infantry(108), ["medium_armor", 10], ["motorised", 15], ["mountain", 8]],
    France: [...infantry(48), ["infantry", 27], ["garrison", 9], ["light_armor", 5], ["motorised", 5]],
    Belgium: infantry(18), Netherlands: infantry(9),
  } },
];

function run(s) {
  const [year, month, day] = s.date;
  const g = make({ seed: 7, historicalAI: false, focusData: {}, start: { ...start, date: { year, month, day, hour: 0 }, oob: s.forces } });
  // OOB keys follow the engine's tag resolution so both revisions use the same forces.
  g.army.deploy1936({ nations: Object.fromEntries(Object.entries(s.forces).map(([name, force]) => [g.nations.find(n => n.name === name).tag, force])) });
  const a = g.army, G = a.graph;
  const ger = g.nations.find(n => n.name === "Germany").id;
  const targets = g.nations.filter(n => n.id !== ger && s.forces[n.name]);
  const capital = id => a.mainOf(g.capitalOf(id));
  const berlin = capital(ger);
  // OOBs here represent the forces committed to the theater. Start them on their own side
  // of the relevant border, with the capital and one line of space behind the front.
  function stage(id, foes) {
    const cap = capital(id), fronts = [];
    const linked = new Set([cap]), queue = [cap];
    for (const p of queue) for (const j of a.neighbours(p)) if (!linked.has(j) && a.provCtrl(j) === id) { linked.add(j); queue.push(j); }
    for (const p of queue) if (G.dist(p, cap) < 1250 && G.adj[p].some(j => foes.includes(a.provCtrl(j)))) fronts.push(p);
    fronts.sort((x, y) => x - y);
    if (process.argv.includes("--trace")) console.log(g.nations[id].name, fronts.length, "provinces on starting line");
    const units = a.divisions.filter(d => d.owner === id);
    if (units.length) a.place(units[0], cap);
    const line = new Set(fronts);
    const rear = [...new Set(fronts.flatMap(p => G.adj[p]))].filter(p => linked.has(p) && !line.has(p));
    const places = [...fronts, ...fronts, ...rear];
    if (places.length) units.slice(1).forEach((d, i) => a.place(d, places[i % places.length]));
  }
  stage(ger, targets.map(n => n.id));
  for (const n of targets) {
    const cover = (s.cover?.[n.name] || []).map(name => g.nations.find(x => x.name === name).id);
    stage(n.id, [ger, ...cover]);
    g.doAction({ type: "war", target: n.tag, separate: true }, { root: ger });
  }
  let end = null, total = 0, gaps = 0, pockets = 0, samples = 0, capitalLost = false;
  const started = performance.now();
  for (let d = 1; d <= s.days; d++) {
    g.clock.advanceHours(24);
    if (!g.nations.find(n => n.name === s.main).states.length && !end) end = { d, date: date(g.clock.now()) };
    if (a.provCtrl(berlin) !== ger) capitalLost = true;
    if (process.argv.includes("--trace") && d % 30 === 0) console.log(s.name, d, "battles",
      [...a.battles].map(([p, b]) => [p, b.days, b.attackers.length, b.defenders.length, Math.round(b.share * 100)]),
      [g.nations[ger], ...targets].map(n => {
        const ds = a.divisions.filter(x => x.owner === n.id && !x.train);
        return [n.name, a.coreShareLost(n.id).toFixed(2), ds.length, Math.round(100 * ds.reduce((t, x) => t + a.fillOf(x), 0) / (ds.length || 1)),
          Math.round(ds.reduce((t, x) => t + x.men, 0) / 1000)];
      }));
    if (d % 7 || end) continue;
    samples++;
    const linked = new Set([berlin]), queue = [berlin];
    for (const p of queue) for (const j of a.neighbours(p)) if (!linked.has(j) && a.friendly(ger, j)) { linked.add(j); queue.push(j); }
    const units = a.divisions.filter(d => d.owner === ger && !d.train);
    const occupied = new Set(units.map(d => d.prov));
    for (const p of linked) if (a.provCtrl(p) === ger && G.adj[p].some(j => a.enemies(ger, a.provCtrl(j)))) { total++; if (!occupied.has(p)) gaps++; }
    const cut = units.filter(d => !linked.has(d.prov));
    pockets += cut.length;
    if (cut.length && process.argv.includes("--trace")) console.log("land-disconnected", d, [...new Set(cut.map(x => g.states[a.stateOf(x.prov) - 1].name))]);
  }
  return { scenario: s.name, outcome: end ? end.d + " days (" + end.date + ")" : "held " + s.days + " days",
    gapPct: total ? (100 * gaps / total).toFixed(1) : "—",
    cutoffMean: samples ? (pockets / samples).toFixed(2) : "—",
    capitalLost, simulatedDays: s.days, seconds: ((performance.now() - started) / 1000).toFixed(2) };
}

function raid() {
  const map = { nations: [["Germany", "#aaa", "GER"], ["Minor", "#ccc", "MNR"], ["Opponent", "#bbb", "OPP"]],
    info: [{ capital: 1 }, { capital: 7 }, { capital: 8 }] };
  const adj = [[], [2, 3, 4], [1, 5], [1, 8], [1, 8], [2, 6], [5, 7], [6], [3, 4]];
  const states = adj.slice(1).map((_, i) => ({
    id: i + 1, name: "State " + (i + 1), owner: i < 5 ? "GER" : i < 7 ? "MNR" : "OPP",
    mil: 2, infra: 4, manpower: 1e7, vp: [[i + 1, i === 0 ? 30 : 4]],
  }));
  const graph = { adj, sea: adj.map(() => []), coast: adj.map(() => false), dist: (a, b) => a === b ? 0 : 70, size: states.length };
  const g = make({ map, world: null, states, graph, pgraph: null, seed: 7, historicalAI: false, focusData: {},
    start: { ...start, oob: { GER: infantry(8), OPP: infantry(5), MNR: [["motorised", 1]] } } });
  const a = g.army;
  a.divisions.filter(d => d.owner === 0).forEach((d, i) => a.place(d, i ? 3 + i % 2 : 1));
  a.place(a.divisions.find(d => d.owner === 1), 6);
  const attacks = [1, 2];
  for (const i of attacks) g.doAction({ type: "war", target: "GER", separate: true }, { root: i });
  let capitalLost = false, capitalVacantDays = 0, farthest = 0;
  for (let day = 0; day < 45; day++) {
    g.clock.advanceHours(24);
    capitalLost ||= a.provCtrl(1) !== 0;
    if (!a.divisions.some(d => d.owner === 0 && d.prov === 1 && !d.train)) capitalVacantDays++;
    farthest = Math.max(farthest, [5, 2, 1].filter(p => a.provCtrl(p) === 1).length);
  }
  return { capitalLost, capitalVacantDays, raiderMaxTerritory: farthest };
}
console.table(scenarios.map(run));
console.log("45-day lone-raider check:", raid());
