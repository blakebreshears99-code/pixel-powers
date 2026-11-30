// Campaign state and rules: nations, states, resources and time. No DOM here.
// A start date (src/game/start1936.js) is plain data, so another start date (e.g. 1930) is
// just another data file: what each nation has already researched, focused, legislated.
(function (root) {
  const node = typeof module !== "undefined" && module.exports;
  const Clock = node ? require("./clock.js") : root.PPClock;
  const Construction = node ? require("./construction.js") : root.PPConstruction;
  const Save = node ? require("./save.js") : root.PPSave;
  const Research = node ? require("./researchSystem.js") : root.PPResearchSystem;
  const Mods = node ? require("./modifiers.js") : root.PPModifiers;
  const TechData = node ? require("./techs.js") : root.PP_TECHS;
  const AI = node ? require("./ai.js") : root.PPAI;
  const Focus = node ? require("./focus.js") : root.PPFocus;
  const Production = node ? require("./production.js") : root.PPProduction;
  const FocusData = node ? require("./focusData.js") : root.PP_FOCUS;
  const Army = node ? require("./army.js") : root.PPArmy;
  const Navy = node ? require("./navy.js") : root.PPNavy;
  const Air = node ? require("./air.js") : root.PPAir;
  const Weather = node ? require("./weather.js") : root.PPWeather;
  const Occupation = node ? require("./occupation.js") : root.PPOccupation;
  const Advisers = node ? require("./advisers.js") : root.PPAdvisers;
  const Peace = node ? require("./peace.js") : root.PPPeace;
  const Graph = node ? require("./graph.js") : root.PPGraph;
  const OOB = node ? { "1936": require("./oob1936.js") } : root.PP_OOB;
  const Diplomacy = node ? require("./diplomacy.js") : root.PPDiplomacy;
  const Stats = node ? require("./stats.js") : root.PPStats;

  // building slots per state type (civ + mil factories share them), as in HOI4's state categories
  // dockyards in 1936, for maps that don't say (our own): roughly HOI4's
  const DOCKS_1936 = { ENG: 11, USA: 12, JAP: 8, GER: 4, ITA: 4, FRA: 5, SOV: 3, HOL: 1, SPR: 1, SWE: 1, ARG: 1, BRA: 1, TUR: 1, AST: 1, CAN: 1, CHL: 1, POL: 1, NOR: 1, DEN: 1, GRE: 1, YUG: 1, POR: 1 };
  const SLOTS = { wasteland: 0, enclave: 0, tiny_island: 0, small_island: 1, pastoral: 1, rural: 2, town: 4,
    large_town: 5, city: 6, large_city: 8, metropolis: 10, megalopolis: 12 };
  const MAX_INFRA = 5;

  // game hours per real second at speeds 0 (paused) .. 3
  const SPEEDS = [0, 6, 24, 48, 96, 192]; // game hours per real second: 1x, 4x, 8x, 16x, 32x
  const TURBO = 99; // secret testing speed (shift-click 32x): uncapped
  // share of the population that can be recruited, by conscription law
  const CONSCRIPTION = { disarmed: 0.01, volunteer: 0.015, limited: 0.025, extensive: 0.05, service: 0.1, adults: 0.2, scraping: 0.25 };
  const PP_PER_DAY = 2, PP_CAP = 999;
  // share of civil factories busy making consumer goods, by economy law (HOI4's values)
  // HOI4's five difficulties. The bonuses go to the player (easier) or to every computer nation (harder);
  // the menu shows `about` and the exact numbers as a tooltip.
  const DIFFICULTY = {
    civilian: { name: "Civilian", about: "For learning the game. You get big bonuses.",
      player: { civOutput: 0.3, milOutput: 0.3, researchSpeed: 0.2, stability: 0.15, manpowerRate: 0.01 }, ai: {} },
    recruit: { name: "Recruit", about: "A little help while you find your feet.",
      player: { civOutput: 0.15, milOutput: 0.15, researchSpeed: 0.1, stability: 0.05 }, ai: {} },
    regular: { name: "Regular", about: "The intended experience. Nobody gets bonuses.", player: {}, ai: {} },
    veteran: { name: "Veteran", about: "The computer nations get bonuses. For experienced players.",
      player: {}, ai: { civOutput: 0.15, milOutput: 0.15, researchSpeed: 0.1, stability: 0.05 } },
    elite: { name: "Elite", about: "The computer nations get big bonuses. Expect to lose.",
      player: {}, ai: { civOutput: 0.3, milOutput: 0.3, researchSpeed: 0.2, stability: 0.15, manpowerRate: 0.01 } },
  };
  // Custom difficulty: the same five bonuses, each set by the player within these limits
  const CUSTOM_LIMITS = { civOutput: [-0.5, 1, 0.05], milOutput: [-0.5, 1, 0.05], researchSpeed: [-0.5, 1, 0.05],
    stability: [-0.3, 0.3, 0.05], manpowerRate: [-0.01, 0.03, 0.005] };
  function cleanCustom(c) {
    const side = o => Object.fromEntries(Object.entries(CUSTOM_LIMITS).map(([k, [lo, hi]]) => {
      const v = Number(o && o[k]);
      return [k, Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : 0];
    }).filter(([, v]) => v));
    return { name: "Custom", about: "Your own rules.", player: side(c && c.player), ai: side(c && c.ai) };
  }

  // ---- laws: four categories, each a ladder; changing one costs political power ----
  // rate = share of the population that can be recruited (conscription); consumer = share of civil
  // factories making consumer goods (economy). Names and effects are data, so they can be retuned freely.
  const LAWS = {
    conscription: { name: "Conscription", laws: [
      // HOI4's mobilization laws (common/ideas/_manpower.txt): share recruitable, and what calling men up costs the works
      { icon: "l-disarmed", key: "disarmed", name: "Disarmed Nation", cost: 150, rate: 0.01, modifiers: {}, text: "A token force, as a treaty or a pacifist parliament allows." },
      { icon: "l-volunteer", key: "volunteer", name: "Volunteer Only", cost: 0, rate: 0.015, modifiers: {}, text: "Only those who sign up serve." },
      { icon: "l-limited", key: "limited", name: "Limited Conscription", cost: 150, rate: 0.025, modifiers: {}, text: "Young men are called up by lot for short terms. Needs war support above 10%." },
      { icon: "l-extensive", key: "extensive", name: "Extensive Conscription", cost: 150, rate: 0.05, modifiers: { trainingTime: 0.1 }, text: "Most men of military age serve; training is hurried. Needs war, or war support above 20%." },
      { icon: "l-service", key: "service", name: "Service by Requirement", cost: 150, rate: 0.1, modifiers: { civOutput: -0.1, milOutput: -0.1, civBuild: -0.1, milBuild: -0.1, trainingTime: 0.2 }, text: "Every man the army needs is called, skilled workers too. Needs war, or war support above 60%." },
      { icon: "l-adults", key: "adults", name: "All Adults Serve", cost: 150, rate: 0.2, modifiers: { civOutput: -0.3, milOutput: -0.3, civBuild: -0.3, milBuild: -0.3, trainingTime: 0.3 }, text: "Men and women, young and old: the factories empty into the depots. Needs war, and war support above 70% or enemy troops on our soil." },
      { icon: "l-scraping", key: "scraping", name: "Scraping the Barrel", cost: 150, rate: 0.25, modifiers: { civOutput: -0.4, milOutput: -0.4, civBuild: -0.4, milBuild: -0.4, trainingTime: 0.5 }, text: "Boys and old men with a week's drill. Needs war, and war support above 85% or a quarter of the country lost." },
    ] },
    economy: { name: "Economy", laws: [
      { icon: "l-civilian", key: "civilian", name: "Civilian Economy", cost: 0, consumer: 0.35, modifiers: { civBuild: 0.15, milBuild: -0.5, milOutput: -0.1, stability: 0.05 }, text: "Shops come first. A third of industry makes goods for homes; arms plants wait." },
      { icon: "l-early", key: "early", name: "Early Mobilisation", cost: 100, consumer: 0.3, modifiers: { civBuild: 0.1, milBuild: -0.2, milOutput: -0.05 }, text: "Arms contracts get priority for steel and skilled hands." },
      { icon: "l-partial", key: "partial", name: "Partial Mobilisation", cost: 150, consumer: 0.25, modifiers: { milBuild: 0.1, milOutput: 0.05, stability: -0.02 }, text: "Rationing begins. Factories retool for the armed forces." },
      { icon: "l-war", key: "war", name: "War Economy", cost: 200, consumer: 0.2, modifiers: { civBuild: -0.15, milBuild: 0.2, milOutput: 0.1, stability: -0.05 }, text: "The state directs labour and materials toward the war." },
      { icon: "l-total", key: "total", name: "Total Mobilisation", cost: 250, consumer: 0.1, modifiers: { civBuild: -0.3, milBuild: 0.3, milOutput: 0.15, stability: -0.1, manpowerRate: -0.005 }, text: "Everything for the front. Women and the old run the factories." },
    ] },
    trade: { name: "Trade", laws: [
      { icon: "l-free", key: "free", name: "Free Trade", cost: 100, modifiers: { civOutput: 0.1, civBuild: 0.05, researchSpeed: 0.05, milOutput: -0.05, stability: -0.02 }, text: "Open ports and low tariffs: foreign tools and ideas flow in, but arms makers face competition." },
      { icon: "l-export", key: "export", name: "Export Focus", cost: 0, modifiers: { civOutput: 0.05, researchSpeed: 0.02 }, text: "Sell abroad to earn the currency for machinery." },
      { icon: "l-limited-trade", key: "limited", name: "Limited Exports", cost: 100, modifiers: { civOutput: 0.02, milOutput: 0.03 }, text: "Strategic goods stay home for the country's own use." },
      { icon: "l-closed", key: "closed", name: "Closed Economy", cost: 150, modifiers: { milOutput: 0.1, milBuild: 0.1, stability: 0.05, civOutput: -0.05, researchSpeed: -0.05 }, text: "Autarky: nothing leaves, little comes in. Arms first, and a nation that can't be starved by blockade." },
    ] },
    research: { name: "Research & education", laws: [
      { icon: "l-academic", key: "academic", name: "Academic Freedom", cost: 0, modifiers: { stability: 0.03, ppPerDay: 0.1 }, text: "Universities choose their own work, at their own pace. Cheap, popular and quiet." },
      { icon: "l-grants", key: "grants", name: "State Research Grants", cost: 100, modifiers: { researchSpeed: 0.05, ppPerDay: -0.1 }, text: "Ministries fund the laboratories and expect results." },
      { icon: "l-institutes", key: "institutes", name: "Technical Institutes", cost: 150, modifiers: { researchSpeed: 0.1, civOutput: -0.03, ppPerDay: -0.15 }, text: "Engineers are trained by the thousand; some leave the factory floor." },
      { icon: "l-bureau", key: "bureau", name: "War Research Bureau", cost: 200, modifiers: { researchSpeed: 0.15, civOutput: -0.05, stability: -0.03, ppPerDay: -0.2 }, text: "Scientists are drafted into secret programmes under military control." },
    ] },
  };
  const lawOf = (cat, key) => (LAWS[cat] && LAWS[cat].laws.find(l => l.key === key)) || null;
  // the law a computer nation aims for in each category, by year and government
  function lawTargets(n, year) {
    const hawk = n.ideology === "fascist" || n.ideology === "communist";
    const rearm = (n.ai && n.ai.rearm) || (hawk ? 1937 : 1939);
    const after = year - rearm;
    return {
      conscription: after < 0 ? (hawk ? "limited" : "volunteer") : after < 2 ? "limited" : "extensive",
      economy: after < 0 ? (hawk ? "partial" : "civilian") : after === 0 ? "partial" : after < 3 ? "war" : "total",
      trade: hawk && after >= 1 ? "limited" : n.laws.trade,
      research: after < 0 ? "academic" : "grants",
    };
  }
  const CONSUMER = { civilian: 0.35, early: 0.3, partial: 0.25, war: 0.2, total: 0.1 };

  /**
   * map:    WORLDMAP (nations [name, colour, tag?], info[] with 1936 politics when imported from HOI4)
   * states: WORLDSTATES.states ({ id, name, owner (tag or name), manpower, civ, mil, infra, ... })
   * start:  start data ({ date, defaultLaws, nations: { TAG or name: overrides } })
   * player: index into map.nations
   * estimate(id): fallback { civ, mil, manpower } for maps without state industry data
   */
  function createGame({ map, states, start, player, estimate, save, techs = TechData && TechData.TECHS, aiPlayer = false, difficulty = "regular", custom = null,
    historicalAI = true, seed = Math.floor(Math.random() * 0x7fffffff), focusData = FocusData, world = null, graph = null, pgraph = null, humans = null }) {
    if (!DIFFICULTY[difficulty] && difficulty !== "custom") difficulty = "regular";
    if (!graph && world && Graph) graph = Graph.buildGraph(world, map.width);
    if (!pgraph && graph && Graph?.provinceGraph) pgraph = Graph.provinceGraph(world, map.width, graph);
    const level = difficulty === "custom" ? cleanCustom(custom) : DIFFICULTY[difficulty];
    const clock = Clock.createClock(start.date);
    // the human nations (multiplayer: several; one player: just the player; the computer plays everyone: none)
    const humanSet = new Set(aiPlayer ? [] : (humans || save?.humans || [player]).map(Number));
    // a multiplayer game (made with several humans): its saves keep every number exactly, since a copy loaded from
    // the host's checkpoint must go on exactly as the copies that never stopped (one player: saves as always)
    const mpGame = !aiPlayer && ((humans || save?.humans || []).length > 1 || !!save?.mpExact);
    const tagByName = {};
    for (const [t, v] of Object.entries(start.nations || {})) if (v.name) tagByName[v.name] = t;
    const mapTag = ([name, , tag], i) => tag || map.info?.[i]?.tag || tagByName[name] || start.tags?.[name] || name;
    const baseTags = new Set(map.nations.map(mapTag));
    const successors = (start.successors || []).filter(([, , tag, parent]) => baseTags.has(parent) && !baseTags.has(tag));
    // releasable peoples (a peace conference can set them free): in play when one of their host countries is
    const releasables = (start.releasables || []).filter(([, , tag, parents]) => parents.some(t => baseTags.has(t)) && !baseTags.has(tag) && !successors.some(x => x[2] === tag));
    for (const [name, color, tag, parents] of releasables) successors.push([name, color, tag, parents.find(t => baseTags.has(t))]);
    const nations = map.nations.concat(successors).map(([name, color, tag], i) => {
      const info = (map.info && map.info[i]) || {};
      const key = mapTag([name, color, tag], i);
      const s = (start.nations && (start.nations[key] || start.nations[name])) || {};
      return {
        id: i, name, color, tag: key.length === 3 ? key : name.slice(0, 3).toUpperCase(),
        fullName: s.fullName || info.fullName || name,
        ideology: s.ideology || info.ideology || "nonaligned",
        stability: s.stability ?? info.stability ?? 0.5,
        warSupport: s.warSupport ?? info.warSupport ?? 0.3,
        politicalPower: s.politicalPower ?? start.politicalPower ?? 50,
        researchSlots: s.researchSlots ?? info.researchSlots ?? 3,
        researched: [...(s.researched || start.researched || [])],
        focuses: [...(s.focuses || [])],
        laws: { research: "academic", ...start.defaultLaws, ...(s.laws || {}) },
        ai: s.ai || null,
        popGrowth: s.popGrowth ?? start.popGrowth ?? 0.011, popFactor: 1,
        surrender: s.surrender ?? null, // a fixed share of the homeland's worth it must lose to give up (vast countries: high)
        // the focus data's flavour spirits plus the start date's own (historical penalties); the start's win on a shared id
        spirits: [...((focusData && focusData.spirits && focusData.spirits[key]) || []).filter(f => !(s.spirits || []).some(x => x.id === f.id)), ...(s.spirits || [])],
        states: [],
      };
    });
    const byKey = new Map(), byTag = new Map();
    nations.forEach(n => { byKey.set(n.name, n); byKey.set(n.tag, n); if (!byTag.has(n.tag)) byTag.set(n.tag, n); });
    const stateList = states.map((st, i) => {
      const owner = byKey.get(st.owner);
      const out = { ...st, index: i + 1, owner: owner ? owner.id : -1 };
      out.stronghold = st.stronghold ? 1 : 0;
      delete out.fort; delete out.coastalFort;
      if (owner) owner.states.push(out);
      return out;
    });
    const fortLevels = {
      fort: new Uint8Array((pgraph?.size ?? states.length) + 1),
      coastalFort: new Uint8Array((pgraph?.size ?? states.length) + 1),
    };
    const fortLevel = (type, province) => fortLevels[type]?.[province] || 0;
    const originalOwners = stateList.map(s => s.owner);
    // state -> the releasable people living there (the first listed wins where two share a state)
    const releaseOf = new Map();
    for (const [, , tag, hosts, names] of releasables) {
      const id = nations.findIndex(n => n.tag === tag); if (id < 0) continue;
      // only a state of the same name inside one of its host countries (the US state of Georgia is not Georgia)
      for (const nm of names) { const st = stateList.find(x => x.name === nm && hosts.includes(nations[x.owner]?.tag)); if (st && !releaseOf.has(st.index)) releaseOf.set(st.index, id); }
    }
    let hasIndustry = stateList.some(s => s.civ || s.mil);
    // our own map has no factory data, only how many people live in each state (weight): share each nation's
    // 1936 totals (the estimate) out over its states, so states have factories and people to win and lose
    const shared = !hasIndustry && !!estimate && stateList.some(s => s.weight > 0);
    if (shared) {
      const split = (list, total, w, key) => {
        const W = list.reduce((a, s) => a + w(s), 0) || 1, raw = list.map(s => total * w(s) / W), out = raw.map(Math.floor);
        let left = Math.round(total) - out.reduce((a, b) => a + b, 0);
        raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) out[i]++; });
        list.forEach((s, i) => { s[key] = out[i]; });
      };
      const coastal = s => !!(graph && graph.coast && graph.coast[s.index]);
      for (const n of nations) {
        if (!n.states.length) continue;
        const e = (n.id < map.nations.length ? estimate(n.id) : null) || {}; // (successors and freed peoples: no estimate of their own)
        // dockyards: the naval powers' 1936 yards in their biggest coastal states
        const yards = DOCKS_1936[n.tag] || 0, shore = n.states.filter(coastal);
        if (yards && shore.length) split(shore, yards, s => Math.pow(s.weight, 1.2), "dock");
        split(n.states, e.civ || 0, s => s.weight, "civ");
        split(n.states, e.mil || 0, s => Math.pow(s.weight, 1.3), "mil"); // arms works cluster in the big industrial cities
        split(n.states, e.population || 0, s => s.weight, "manpower");
      }
      hasIndustry = true;
    }

    // what a nation has right now, derived from its states (or the estimate on maps without industry data)
    // ---- research: every nation has its own laboratories, researched set and bonuses ----
    const techList = techs || [];
    const techById = new Map(techList.map(t => [t.id, t]));
    const startYear = start.date.year;
    // a start date's research: techs dated before the start year, plus any the start file lists
    const preResearched = n => techList.filter(t => t.year < startYear).map(t => t.id).concat(start.researched || [], n.researched || []);
    const econ = nations.map(n => {
      const done = preResearched(n);
      return { research: Research.createResearch({ techs: techList, slots: n.researchSlots, researched: done }),
        researched: new Set(done), effects: null, construction: Construction.createQueue() };
    });

    // ---- production: military factories make equipment on lines (Inkling's engine) into a national stockpile ----
    const equipList = techList.filter(t => t.equipment).map(t => ({ ...t.equipment, tech: t.id, year: t.year }));
    const equipById = new Map(equipList.map(e => [e.id, e]));
    const equipCosts = Object.fromEntries(equipList.map(e => [e.id, { cost: e.stats.cost || 1 }]));
    econ.forEach((e, i) => { e.production = Production.createProduction({ costs: equipCosts }); nations[i].stockpile = {}; });
    // equipment a nation can build: researched techs' equipment
    const canMake = (who, eqId) => { const e = equipById.get(eqId); return !!e && econ[who].researched.has(e.tech); };
    function runProduction(who) {
      const p = econ[who].production, lines = p.toSave().lines;
      if (!lines.length) return;
      // lost factories or yards (annexed, bombed later): the newest lines give theirs up first
      const r = resources(who);
      for (const [yard, cap] of [[false, r.mil], [true, r.dock || 0]]) {
        const mine = lines.filter(l => isShip(l.equipmentId) === yard);
        let over = mine.reduce((a, l) => a + l.factories, 0) - cap;
        for (let i = mine.length - 1; over > 0 && i >= 0; i--) { const cut = Math.min(over, mine[i].factories); p.setFactories(mine[i].id, mine[i].factories - cut); mine[i].factories -= cut; over -= cut; }
      }
      const { produced } = p.dailyTick(econ[who].effects.totals.milOutput - convoyPenalty(who), r.mil + (r.dock || 0));
      const st = nations[who].stockpile;
      for (const [id, u] of Object.entries(produced)) { st[id] = (st[id] || 0) + u; if (who === flowWho()) { madeToday[family(id)] = (madeToday[family(id)] || 0) + u; madeEver[id] = (madeEver[id] || 0) + u; } }
    }
    // ---- the player's stockpile flows (the Stockpile screen): made and used by family, the last 30 days ----
    // "used" is everything that left the stockpile: divisions refitting and training, new ships and aircraft,
    // shipments abroad - worked out as made minus what the stockpile grew by
    const family = id => id.replace(/_\d+$/, "");
    let madeToday = {}, lastStock = null;
    const flowDays = []; // [{ made: {fam: n}, used: {fam: n} }], newest last, 30 at most
    // the Stockpile screen's charts: the stock of each family once a week (two years kept) and everything ever made, by model
    let stockWeeks = [], madeEver = {}, flowCount = 0;
    // whose flows are counted: the player's (multiplayer: each copy's own player's, set by the worker; not in the hash)
    let flowNation = null;
    const flowWho = () => flowNation ?? game.player.id;
    function setFlowNation(id) {
      if (id === flowWho() && flowNation !== null) return;
      if (id !== flowWho()) { stockWeeks = []; madeEver = {}; flowCount = 0; flowDays.length = 0; lastStock = null; madeToday = {}; }
      flowNation = id;
    }
    function stockTotals(who) { const t = {}; for (const [id, v] of Object.entries(nations[who].stockpile)) t[family(id)] = (t[family(id)] || 0) + v; return t; }
    function recordFlows() {
      const now = stockTotals(flowWho()), made = madeToday, used = {};
      if (lastStock) for (const f of new Set([...Object.keys(now), ...Object.keys(lastStock), ...Object.keys(made)])) {
        const u = (made[f] || 0) - ((now[f] || 0) - (lastStock[f] || 0));
        if (u > 0.001) used[f] = u;
      }
      flowDays.push({ made, used }); if (flowDays.length > 30) flowDays.shift();
      if (flowCount++ % 7 === 0) { const c = clock.now(); stockWeeks.push({ d: c.year * 10000 + c.month * 100 + c.day, s: Object.fromEntries(Object.entries(now).map(([f, v]) => [f, Math.round(v)])) }); if (stockWeeks.length > 104) stockWeeks.shift(); }
      lastStock = now; madeToday = {};
    }
    // per family: { stock, made, used } (made and used over the last 30 days), and what the army lacks
    function stockReport() {
      const out = {}, now = stockTotals(game.player.id);
      const add = (f, k, v) => { (out[f] = out[f] || { stock: 0, made: 0, used: 0, short: 0 })[k] += v; };
      for (const [f, v] of Object.entries(now)) add(f, "stock", v);
      for (const d of flowDays) { for (const [f, v] of Object.entries(d.made)) add(f, "made", v); for (const [f, v] of Object.entries(d.used)) add(f, "used", v); }
      if (army) for (const d of army.divisions) if (d.owner === game.player.id) {
        for (const [f, need] of Object.entries(army.TEMPLATES[d.tpl].need)) { const have = Object.values(d.eq[f] || {}).reduce((a, b) => a + b, 0); if (have < need) add(f, "short", need - have); }
      }
      return { families: out, days: flowDays.length, weeks: stockWeeks, madeEver: { ...madeEver } };
    }
    // raiders sinking a nation's shipping: up to 40% off its factories' output (navy.js tradeLoss)
    const convoyPenalty = who => { let n = null; try { n = navy; } catch (e) { return 0; } return n ? Math.min(0.4, n.tradeLoss(who) * 0.5) : 0; }; // (navy is set up further down)
    // ships are built in dockyards; everything else in armament works
    const isShip = eqId => (equipById.get(eqId) || {}).kind === "ship";
    const used = (who, yard) => econ[who].production.toSave().lines.filter(l => isShip(l.equipmentId) === yard).reduce((a, l) => a + l.factories, 0);
    function freeMil(who) { return Math.max(0, resources(who).mil - used(who, false)); }
    function freeDock(who) { return Math.max(0, (resources(who).dock || 0) - used(who, true)); }
    const freeFor = (who, eqId) => (isShip(eqId) ? freeDock(who) : freeMil(who));
    // the player's (and the AI's) production orders, checked
    function addLine(eqId, factories = 1, who = game.player.id) {
      if (!canMake(who, eqId)) return { ok: false, why: "Not researched yet" };
      const p = econ[who].production;
      if (p.toSave().lines.some(l => l.equipmentId === eqId)) return { ok: false, why: "Already in production" };
      const f = Math.max(1, Math.min(factories, freeFor(who, eqId))) // no cap per line: a line takes every factory given it;
      if (freeFor(who, eqId) < 1) return { ok: false, why: isShip(eqId) ? ((resources(who).dock || 0) ? "Every dockyard is busy" : "You have no dockyards - build them in a coastal state") : "Every armament works is busy" };
      return { ok: true, line: p.add(eqId, f) };
    }
    function setLineFactories(lineId, n, who = game.player.id) {
      const p = econ[who].production, l = p.toSave().lines.find(x => x.id === lineId);
      if (!l) return { ok: false, why: "No such line" };
      const max = l.factories + freeFor(who, l.equipmentId);
      p.setFactories(lineId, Math.max(0, Math.min(max, n | 0)));
      return { ok: true };
    }
    function switchLine(lineId, eqId, who = game.player.id) {
      if (!canMake(who, eqId)) return { ok: false, why: "Not researched yet" };
      const l = econ[who].production.toSave().lines.find(x => x.id === lineId);
      if (l && isShip(l.equipmentId) !== isShip(eqId)) return { ok: false, why: "Ships are built in dockyards, other equipment in armament works" };
      try { econ[who].production.setEquipment(lineId, eqId); return { ok: true }; } catch (e) { return { ok: false, why: "Already in production" }; }
    }
    // what a computer nation wants out of its works. Dockyards: shares by kind (naval powers build a battle fleet).
    // Armament works: first whatever the army lacks - its divisions' shortfall, the recruits of the coming months and
    // a reserve against losses - enough to close the gap in about three months; then the rest by doctrine shares,
    // leaving out what already lies in store in plenty. Every factory is used; a line takes any number of them.
    const NAVAL = new Set(["ENG", "JAP", "USA"]);
    const SHIPS = new Set(["destroyer", "submarine", "cruiser", "battleship", "carrier"]);
    const famOf = id => id.replace(/_\d+$/, "");
    // `total` whole factories split by weight (largest remainder, ties by name: the same every game)
    function splitWhole(total, weight) {
      const keys = Object.keys(weight).filter(k => weight[k] > 0).sort(), sum = keys.reduce((a, k) => a + weight[k], 0), out = {};
      if (!sum || total <= 0) return out;
      let used = 0; const rest = [];
      for (const k of keys) { const x = total * weight[k] / sum, f = Math.floor(x); out[k] = f; used += f; rest.push([x - f, k]); }
      rest.sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1));
      for (let i = 0; i < total - used; i++) out[rest[i % rest.length][1]]++;
      return out;
    }
    function aiProduction(who) {
      const n = nations[who], p = econ[who].production, mil = resources(who).mil, dock = resources(who).dock || 0;
      if (!mil && !dock) return;
      const naval = NAVAL.has(n.tag), armour = econ[who].researched.has("doc_armour"), war = atWar(who);
      // doctrine shares by model family (infantry_equipment, light_tank, fighter, destroyer...)
      const plan = { infantry_equipment: 0.3, artillery: 0.14, anti_tank: 0.05, anti_air: 0.05, truck: 0.04,
        light_tank: 0.06, medium_tank: armour ? 0.12 : 0.05, fighter: 0.1, cas: armour ? 0.06 : 0.03, bomber: 0.02,
        destroyer: naval ? 0.3 : 0.5, submarine: naval ? 0.25 : 0.5, cruiser: naval ? 0.2 : 0, battleship: naval ? 0.15 : 0, carrier: naval ? 0.1 : 0 };
      const best = {};
      for (const e of equipList) { const f = famOf(e.id); if (canMake(who, e.id) && (!best[f] || e.year > best[f].year)) best[f] = e; }
      const stock = {};
      for (const [id, v] of Object.entries(n.stockpile || {})) stock[famOf(id)] = (stock[famOf(id)] || 0) + v;
      // the army's gap by family, in units: shortfall of the divisions + the coming recruits + a reserve - the store
      const gap = {}, field = {};
      if (army && mil > 0) {
        const short = {}, mine = army.divisions.filter(d => d.owner === who);
        for (const d of mine) for (const [f, e] of Object.entries(army.equipmentOf(d))) { short[f] = (short[f] || 0) + Math.max(0, e.need - e.have); field[f] = (field[f] || 0) + e.need; }
        const coming = {};
        for (const key of army.upcomingRecruitTemplates(who, MAJOR_TAGS.has(n.tag), mil, war)) {
          for (const [f, need] of Object.entries(army.TEMPLATES[key].need)) coming[f] = (coming[f] || 0) + need;
        }
        for (const f of new Set([...Object.keys(short), ...Object.keys(coming)])) {
          const want = (short[f] || 0) + (coming[f] || 0) + (war ? 0.15 : 0.05) * (field[f] || 0);
          gap[f] = Math.max(0, want - (stock[f] || 0));
        }
      }
      const kinds = [...new Set([...Object.keys(plan), ...Object.keys(gap)])].filter(k => best[k] && (SHIPS.has(k) ? dock > 0 : mil > 0));
      // one line per kind, on its newest model (an older model's line is switched over), emptied before sharing out
      const lines = p.toSave().lines, lineOf = {};
      for (const k of kinds) {
        const eq = best[k];
        let line = lines.find(l => famOf(l.equipmentId) === k);
        if (line && line.equipmentId !== eq.id && !lines.some(l => l.equipmentId === eq.id)) {
          // A new rifle model takes months to ramp up. Keep an established line during a shortage.
          const scarce = war && k === "infantry_equipment" && line.efficiency > 0.6 &&
            (stock[k] || 0) < Math.max(1500, (field[k] || 0) * 0.05);
          if (scarce) best[k] = equipById.get(line.equipmentId);
          else p.setEquipment(line.id, eq.id);
        }
        if (!line && !lines.some(l => l.equipmentId === eq.id)) { try { const id = p.add(eq.id, 1); line = { id, equipmentId: eq.id, factories: 1 }; lines.push(line); } catch (e) { continue; } }
        if (line) { p.setFactories(line.id, 0); lineOf[k] = line.id; }
      }
      // armament works: the gap first (factories that would close it in ~90 days), up to most of the works
      const land = kinds.filter(k => !SHIPS.has(k) && lineOf[k]), weight = {};
      const rifles = "infantry_equipment";
      // Rifle shortages weaken almost every division. Keep an infantry line running
      // while expensive armour and aircraft orders compete for the other factories.
      const rifleFloor = gap[rifles] > 0 && land.includes(rifles) ? Math.ceil(mil * (war ? 0.68 : 0.43)) : 0;
      let need = 0;
      for (const k of land) if (gap[k] > 0) {
        weight[k] = Math.max(0, gap[k] * (best[k].stats.cost || 1) / (90 * 0.8) - (k === rifles ? rifleFloor : 0));
        need += weight[k];
      }
      const budget = Math.max(0, mil * (war ? 0.85 : 0.6) - rifleFloor), scale = need > budget ? budget / need : 1;
      for (const k in weight) weight[k] *= scale;
      // the rest by doctrine; a kind already stored in plenty (half the field army's need in store) is left out
      const left = Math.max(0, mil - need * scale - rifleFloor);
      const plenty = k => field[k] && (stock[k] || 0) >= 0.5 * field[k];
      const doctrine = land.filter(k => plan[k] && !plenty(k)), dsum = doctrine.reduce((a, k) => a + plan[k], 0);
      for (const k of doctrine) weight[k] = (weight[k] || 0) + left * plan[k] / dsum;
      const landShare = splitWhole(mil - rifleFloor, weight);
      if (rifleFloor) landShare[rifles] = (landShare[rifles] || 0) + rifleFloor;
      const shipShare = splitWhole(dock, Object.fromEntries(kinds.filter(k => SHIPS.has(k) && lineOf[k]).map(k => [k, plan[k]])));
      for (const [k, f] of Object.entries({ ...landShare, ...shipShare })) if (f > 0) p.setFactories(lineOf[k], f);
    }

    // ---- national focus: every nation has its own tree (or the generic one) ----
    const trees = (focusData && focusData.trees) || {};
    // New trees (focusData.altOnly) are the people's in any history and the computer's only in Alternate history: in
    // Historical a computer nation that has one stays on the generic tree. ownTree: the nations that hold such a tree.
    // A save says it by the focuses a nation has; one with none yet goes by who plays it (or save.ownTrees).
    const altOnly = new Set(((focusData && focusData.altOnly) || []).filter(t => trees[t]));
    const ownTree = new Set();
    nations.forEach((n, i) => {
      if (!altOnly.has(n.tag)) return;
      const f = save && save.nations && save.nations[i] && save.nations[i].focus;
      const had = f ? [...(f.done || []), ...(f.current ? [f.current[0]] : [])] : [];
      const mine = had.length ? had.some(id => trees[n.tag].some(x => x.id === id))
        : !historicalAI || humanSet.has(i) || !!(save && save.ownTrees && save.ownTrees.includes(i));
      if (mine) ownTree.add(i);
    });
    const treeTag = n => altOnly.has(n.tag) && !ownTree.has(n.id) ? "GENERIC" : n.tag;
    // HOI4's way with history: the political events of 1936-45 are focuses the historical AI takes, each with an earliest
    // date and conditions, finishing near the real date when the world allows it. Every dated history step that does
    // something (war, pact, annexation, faction) becomes a focus in its nation's tree: an existing focus it names is given
    // the step's actions, date and conditions; a step without one gets a new focus. Only world events stay dated
    // (the Spanish rising, troop staging, lend-lease).
    const historySteps = historicalAI && focusData === FocusData ? start.history || [] : [];
    const convertedSteps = new Set(), histTrees = new Map();
    const stepName = step => step.name || (step.text ? step.text.slice(0, 48) :
      step.actions.map(a => (a.id || a.type).replace(/_/g, " ") + (a.target ? " " + a.target : "")).join(", "));
    for (const step of historySteps) {
      if (step.civilWar || step.afterWar || !Array.isArray(step.actions) || !step.actions.length) continue; // a reaction to a war stays an event
      let t = histTrees.get(step.actor);
      if (!t) { t = ((!altOnly.has(step.actor) && trees[step.actor]) || trees.GENERIC || []).map(f => ({ ...f })); histTrees.set(step.actor, t); }
      const f = step.focus && t.find(x => x.id === step.focus);
      // a step with no focus of its own (a pact, a demand) stays an event for now, like HOI4's decisions beside the focus
      if (!f) continue;
      Object.assign(f, { actions: step.actions, date: step.date, historical: true, text: step.text || f.text });
      convertedSteps.add(step);
    }
    const treeOf = n => (ownTree.has(n.id) && trees[n.tag]) || histTrees.get(n.tag) || trees[treeTag(n)] || trees.GENERIC || [];
    // a game that starts after 1936 (a bookmark) begins with its nations' historical focuses that fall before the start
    // done, and the ones due within their length already under way (HOI4's 1939 start does the same)
    function bookmarkFocuses() {
      const startKey = start.date.year * 10000 + start.date.month * 100 + start.date.day, startStamp = Date.UTC(start.date.year, start.date.month - 1, start.date.day) / 86400000;
      if (save || startKey <= 19360101 || !histTrees.size) return;
      const stampOf = k => Date.UTC(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100) / 86400000;
      nations.forEach((n, i) => {
        const fs = econ[i].focus, ahead = [];
        const finish = id => { const stack = [id]; while (stack.length) { const x = stack.pop(); const q = fs.byId.get(x); if (!q || fs.isDone(x) || (q.historical && q.date >= startKey)) continue; fs.complete(x); stack.push(...(q.requires || []), ...(q.requiresAny || []).slice(0, 1)); } };
        for (const f of fs.focuses) if (f.historical && f.date && f.date < startKey) finish(f.id);
        for (const f of fs.focuses) if (f.historical && f.date && f.date >= startKey) ahead.push(f);
        ahead.sort((a, b) => a.date - b.date);
        for (const f of ahead) for (const r of [...(f.requires || []), ...(f.requiresAny || []).slice(0, 1)]) finish(r);
        const next = ahead[0];
        if (next && !humanSet.has(i) && stampOf(next.date) - (next.days || 0) <= startStamp) fs.resume(next.id, stampOf(next.date) - startStamp);
      });
    }
    econ.forEach((e, i) => { e.focus = Focus.createFocus(treeOf(nations[i])); });
    bookmarkFocuses();
    // ---- advisers (Politics screen): six seats, each adviser a gain and a cost ----
    function hiredAdvisers(id) { const h = nations[id].advisers || {}; return Object.values(h).map(x => Advisers && Advisers.byId(x)).filter(Boolean); }
    function canHire(advId, slot, who = game.player.id) {
      const n = nations[who], a = Advisers && Advisers.byId(advId);
      if (!a) return "Unknown adviser";
      if (!Advisers.SLOTS.some(s => s.key === slot) || !Advisers.fits(a, slot)) return "That seat is for someone else";
      if (!Advisers.poolFor(n.tag).includes(a)) return "Not one of your people";
      const h = n.advisers || {};
      if (h[slot] === advId) return "Already in that seat";
      if (Object.entries(h).some(([k, v]) => v === advId && k !== slot)) return "Already advising you";
      if (n.politicalPower < a.cost) return "Needs " + a.cost + " political power (you have " + Math.floor(n.politicalPower) + ")";
      return null;
    }
    function hireAdviser(advId, slot, who = game.player.id) {
      const why = canHire(advId, slot, who);
      if (why) return { ok: false, why };
      const n = nations[who], a = Advisers.byId(advId);
      n.politicalPower -= a.cost;
      n.advisers = { ...(n.advisers || {}), [slot]: advId };
      refreshEffects(who); advChanged(who);
      return { ok: true };
    }
    function dismissAdviser(slot, who = game.player.id) {
      const n = nations[who]; if (!n.advisers || !n.advisers[slot]) return { ok: false, why: "Nobody in that seat" };
      const { [slot]: gone, ...rest } = n.advisers; n.advisers = rest;
      refreshEffects(who); advChanged(who);
      return { ok: true };
    }
    // battle bonuses for army.js (as a spirit with army effects), air.js and navy.js
    const advArmy = id => hiredAdvisers(id).filter(a => Object.keys(a.army).length).map(a => ({ id: "adv:" + a.id, name: a.name, army: a.army }));
    const advAir = (id, k) => hiredAdvisers(id).reduce((s, a) => s + (a.air[k] || 0), 0);
    const advNavy = id => hiredAdvisers(id).reduce((s, a) => s + (a.navy || 0), 0);
    let advChanged = () => {};
    function refreshEffects(id) {
      const e = econ[id];
      const d = level, human = humanSet.has(id);
      e.effects = Mods.collect([...e.researched].map(t => techById.get(t)).filter(Boolean).map(t => ({ id: t.name, modifiers: t.modifiers || {} }))
        .concat(e.focus ? e.focus.doneList().map(f => e.focus.byId.get(f)).filter(f => f && f.modifiers).map(f => ({ id: f.name, modifiers: f.modifiers })) : [])
        .concat(nations[id].spirits.map(sp => ({ id: sp.name, modifiers: sp.modifiers || {} })))
        .concat(Object.entries(nations[id].laws).map(([c, k]) => lawOf(c, k)).filter(l => l && Object.keys(l.modifiers).length).map(l => ({ id: l.name, modifiers: l.modifiers })))
        .concat(hiredAdvisers(id).filter(a => Object.keys(a.modifiers).length).map(a => ({ id: a.name, modifiers: a.modifiers })))
        .concat([{ id: "Difficulty: " + d.name, modifiers: human ? d.player : d.ai }]));
    }
    nations.forEach(n => refreshEffects(n.id));
    const researchHooks = [];
    function startResearch(id, who = game.player.id) {
      const e = econ[who];
      if (!e.research.canResearch(id)) return { ok: false, why: "Not available" };
      if (e.research.activeCount() >= nations[who].researchSlots) return { ok: false, why: "Every laboratory is busy" };
      e.research.start(id, clock.now().year, Math.round(e.effects.totals.researchSpeed * 100));
      return { ok: true };
    }
    function runResearch(who) {
      const e = econ[who], done = e.research.dailyTick();
      if (!done.length) return;
      for (const id of done) e.researched.add(id);
      refreshEffects(who);
      if (who === game.player.id || humanSet.has(who)) for (const id of done) for (const fn of researchHooks) fn(techById.get(id), who);
    }

    function resources(id) {
      const n = nations[id];
      let civ = 0, mil = 0, population = 0;
      // conquered (non-core) states give 40% of their factories and 20% of their people
      let dock = 0;
      if (hasIndustry) { for (const s of n.states) { const k = s.core >= 0 && s.core !== id ? 1 : 0, r = k && occ ? occ.output(s) : 1; civ += s.civ * (k ? 0.4 * r : 1); mil += s.mil * (k ? 0.4 * r : 1); dock += (s.dock || 0) * (k ? 0.4 * r : 1); population += s.manpower * (k ? 0.2 : 1); } civ = Math.round(civ); mil = Math.round(mil); dock = Math.round(dock); }
      else if (estimate && id < map.nations.length) {
        ({ civ, mil, population } = estimate(id));
        population = Math.round(population * (n.popFactor || 1)); // grown since 1936
        for (const s of n.states) { civ += s.civ; mil += s.mil; } // factories built during the game
      }
      const rate = ((lawOf("conscription", n.laws.conscription) || {}).rate ?? CONSCRIPTION.volunteer) + econ[id].effects.totals.manpowerRate;
      const stability = Math.min(1, Math.max(0, n.stability + econ[id].effects.totals.stability));
      return { civ, mil, dock, population, manpower: Math.round(population * rate), politicalPower: n.politicalPower, stability };
    }

    // ---- construction: one queue per nation ----
    const slotsOf = s => (s.category in SLOTS ? SLOTS[s.category] : 4) + (s.extraSlots || 0);
    // factories, dockyards and strongholds share building slots
    const slotsUsed = s => s.civ + s.mil + (s.dock || 0) + s.stronghold + queued(s, "civ") + queued(s, "mil") + queued(s, "dock") + queued(s, "stronghold");
    const coastalState = s => pgraph?.provsOf?.[s.index]?.some(p => pgraph.coast?.[p]) ?? !!graph?.coast?.[s.index];
    const queued = (s, type, province) => s.owner < 0 ? 0 : econ[s.owner].construction.count(s.index, type, province);
    const fortCap = s => 10 + 2 * s.stronghold;
    // civil factories free for construction: minus consumer goods (economy law), plus research bonuses
    function constructionFactories(id) {
      const civ = resources(id).civ, n = nations[id];
      const free = Math.max(0, Math.round(civ * (1 - ((lawOf("economy", n.laws.economy) || {}).consumer ?? CONSUMER.civilian))));
      return Math.round(free * (1 + econ[id].effects.totals.civOutput - convoyPenalty(id)));
    }
    // construction speed per building type (1 = normal): economy laws favour civil or military works
    function buildSpeed(who, project) {
      if (project && Construction.isFort(project.type)) return 1 + 0.1 * stateList[project.stateId - 1].stronghold;
      const t = econ[who].effects.totals;
      const speed = { civ: Math.max(0.1, 1 + t.civBuild), mil: Math.max(0.1, 1 + t.milBuild), dock: Math.max(0.1, 1 + t.milBuild), infra: 1, stronghold: 1, aa: 1, airbase: 1, hub: 1 };
      return project ? speed[project.type] : speed;
    }
    const NAME_OF = { aa: "Anti-air", airbase: "The air base" };
    // A fort takes a province index. Other buildings take a state index.
    function canBuild(type, index, who = game.player.id) {
      const fort = Construction.isFort(type);
      const s = stateList[(fort && army ? army.stateOf(index) : index) - 1];
      if (!s || s.owner !== who) return "Not your territory";
      if (fort) {
        if (type === "coastalFort" && !(army?.graph?.coast?.[index] ?? graph?.coast?.[index])) return "Coastal forts need a coast";
        if (army && army.provCtrl(index) !== who) return "Forts need territory you control";
        return fortLevel(type, index) + queued(s, type, index) >= fortCap(s) ? "Maximum level reached" : null;
      }
      const max = Object.hasOwn(Construction.MAX_LEVEL, type) ? Construction.MAX_LEVEL[type] : 0;
      if (max) return (s[type] || 0) + queued(s, type) >= max ? (type === "hub" ? "A state can have one supply hub" : type === "infra" ? "Infrastructure is at maximum" : NAME_OF[type] + " is at its highest level") : null;
      if (!Object.hasOwn(Construction.COST, type)) return "Unknown building";
      if (type === "stronghold" && (s.stronghold || queued(s, type))) return "A state can have one stronghold network";
      if (type === "stronghold" && army && army.ctrlOf(index) !== who) return "Strongholds need territory you control";
      if (type === "dock" && !coastalState(s)) return "Dockyards need a coast";
      return slotsUsed(s) >= slotsOf(s) ? "No free building slots" : null;
    }
    function build(type, index, who = game.player.id) {
      const why = canBuild(type, index, who);
      if (why) return { ok: false, why };
      const q = econ[who].construction;
      if (!Construction.isFort(type)) return { ok: true, project: q.add(type, index) };
      const state = army ? army.stateOf(index) : index;
      return { ok: true, project: q.add(type, state, index, fortLevel(type, index) + q.count(state, type, index)) };
    }
    const builtHooks = [];
    function runConstruction(who) {
      const q = econ[who].construction;
      if (!q.size()) return;
      const speed = buildSpeed(who);
      const done = q.dailyTick(constructionFactories(who), p => speed[p.type] ?? buildSpeed(who, p));
      for (const d of done) {
        const s = stateList[d.stateId - 1];
        if (!s || s.owner !== who) continue;
        if (Construction.isFort(d.type)) {
          if (army && army.provCtrl(d.province) !== who) continue;
          fortLevels[d.type][d.province] = Math.min(fortCap(s), fortLevel(d.type, d.province) + 1);
        } else {
          if (d.type === "stronghold" && army && army.ctrlOf(s.index) !== who) continue;
          s[d.type] = Math.min(d.type === "stronghold" ? 1 : Construction.MAX_LEVEL[d.type] || Infinity, (s[d.type] || 0) + 1);
        }
        if (who === game.player.id || humanSet.has(who)) for (const fn of builtHooks) fn(d, s, who);
      }
    }

    // ---- focus rewards ----
    const focusHooks = [];
    // n factories of a type into the nation's best states with room (most infrastructure first)
    function placeBuildings(n, type, count) {
      for (let k = 0; k < count; k++) {
        if (type === "infra") {
          const s = n.states.filter(x => (x.infra || 0) < MAX_INFRA).sort((a, b) => (a.infra || 0) - (b.infra || 0) || b.civ + b.mil - a.civ - a.mil)[0];
          if (s) s.infra = (s.infra || 0) + 1;
          continue;
        }
        const room = n.states.filter(x => slotsOf(x) - slotsUsed(x) > 0 && (type !== "dock" || coastalState(x)))
          .sort((a, b) => (b.infra || 0) - (a.infra || 0) || b.civ + b.mil - a.civ - a.mil || a.index - b.index);
        // no room anywhere: the biggest state gets an extra building slot for it (as HOI4's focuses do)
        let s = room[0];
        if (!s) { s = [...n.states].sort((a, b) => slotsOf(b) - slotsOf(a) || a.index - b.index)[0]; if (s) s.extraSlots = (s.extraSlots || 0) + 1; }
        if (s) s[type] = (s[type] || 0) + 1;
      }
    }

    // ---- diplomacy: factions, guarantees, claims, subjects, wars, events ----
    // Focus and event actions happen at once. Fighting arrives with armies; the state of war is real now.
    const factions = [];          // { id, name, leader, members: [nation ids] }
    const wars = [];              // { id, name, attackers: Set, defenders: Set, start }
    const guarantees = new Map(); // guarantor id -> Set of guaranteed ids
    const claims = new Map();     // claimant id -> Set of state indexes (or of nation ids when no states named)
    const events = (focusData && focusData.events) || {};
    const pendingEvents = [];     // the player's unanswered events: { id, from }
    const diploHooks = [];        // fn({ type, actor, target, faction, war, text })
    const tagged = t => byTag.get(t) || null;
    const alive = n => !!n && n.states.length > 0;
    const computer = id => !humanSet.has(id);
    // the nations the Statistics keep rows for whatever their size: every human's (one player: the player's)
    const statsIds = () => aiPlayer || !humanSet.size ? game.player.id : [...humanSet].sort((x, y) => x - y);
    const asPlayer = (id, fn) => { const was = game.player; game.player = nations[id]; try { return fn(); } finally { game.player = was; } };
    const dateKey = d => d.year * 10000 + d.month * 100 + d.day;
    const dayStamp = n => Date.UTC(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100) / 86400000;
    const stepKey = step => step.actor + ":" + step.date;
    // a history step's news (start data news: { headline, text }): the world wire carries the headline, once
    const newsDone = new Set(), stepByFocus = new Map();
    for (const step of start.history || []) if (step.focus && step.news) stepByFocus.set(step.actor + ":" + step.focus, step);
    function sayNews(step, actor) {
      if (!step?.news || newsDone.has(stepKey(step))) return;
      newsDone.add(stepKey(step));
      announce({ type: "news", actor, text: step.news.headline, detail: step.news.text });
    }
    const history = historySteps.filter(step => !convertedSteps.has(step)); // the world events still dated
    // a reaction (afterWar) keeps its historical delay after the war that sets it off: Britain 2 days after Poland is
    // attacked, the USSR 16; when that war comes early or late, so does the reaction
    const reactionLag = new Map();
    for (const step of history) {
      if (!step.afterWar) continue;
      const [a, b] = step.afterWar;
      const trigger = historySteps.find(h => (h.actions || []).some(x => x.type === "war" && ((h.actor === a && x.target === b) || (h.actor === b && x.target === a))));
      reactionLag.set(step, trigger && trigger.date <= step.date ? Math.round(dayStamp(step.date) - dayStamp(trigger.date)) : null);
    }
    const assemblies = historySteps.filter(step => step.stage).map(step => ({ ...step, due: dayStamp(step.date) })); // armies gather for focuses too
    const historicalFocus = new Set();
    if (history.length) {
      for (const id of start.historicalSkip || []) historicalFocus.add(id);
      for (const step of historySteps) {
        if (!step.focus) continue;
        if (!convertedSteps.has(step)) historicalFocus.add(step.focus); // a converted one the AI takes itself; its rivals stay closed
        for (const f of (!altOnly.has(step.actor) && trees[step.actor]) || []) {
          if ((f.excludes || []).includes(step.focus)) historicalFocus.add(f.id);
          if (f.id === step.focus) for (const id of f.excludes || []) historicalFocus.add(id);
        }
      }
    }
    const historyDone = new Set(save ? save.historyDone || history.filter(h => h.date <= dateKey(save.date)).map(stepKey) : []);
    const factionOf = id => factions.find(f => f.members.includes(id)) || null;
    // a nation's side: its alliance and its subjects (remembered until alliances change; asked very often)
    let alliesMemo = new Map();
    const alliesChanged = () => { alliesMemo = new Map(); };
    const allies = id => { let s = alliesMemo.get(id); if (s) return s; const f = factionOf(id); s = new Set(f ? f.members : [id]); for (const n of nations) if (n.overlord === id || n.id === nations[id].overlord) s.add(n.id); alliesMemo.set(id, s); return s; };
    const atWarWith = (a, b) => wars.some(w => (w.attackers.has(a) && w.defenders.has(b)) || (w.attackers.has(b) && w.defenders.has(a)));
    const atWar = id => wars.some(w => w.attackers.has(id) || w.defenders.has(id));
    function announce(e) { for (const fn of diploHooks) fn(e); }
    // move states to a new owner (annexation, ceding); refreshes both nations
    const ownerHooks = [];
    function transferStates(list, toId) {
      const to = nations[toId], moved = [], prev = [];
      for (const s of list) {
        if (s.owner === toId) continue;
        prev.push(s.owner);
        const from = nations[s.owner];
        if (from) { from.states = from.states.filter(x => x !== s); for (const p of econ[from.id].construction.list()) if (p.stateId === s.index) econ[from.id].construction.remove(p.id); }
        s.owner = toId; to.states.push(s); moved.push(s);
      }
      if (moved.length) for (const fn of ownerHooks) fn(moved, toId, prev);
      return moved;
    }
    // HOI4: a minor that joins a faction at war joins the leader's wars (except against a nation it has a pact with);
    // a great power signs a pact without going to war (Japan in 1940 fought nobody new until it chose to)
    function joinFaction(id, f) {
      if (f.members.some(m => m !== id && atWarWith(id, m))) return; // not into an alliance with someone we are fighting
      alliesChanged(); const cur = factionOf(id); if (cur === f) return; if (cur) cur.members = cur.members.filter(m => m !== id); f.members.push(id);
      if (MAJOR_TAGS.has(nations[id].tag)) return;
      for (const w of wars) {
        const side = w.attackers.has(f.leader) ? w.attackers : w.defenders.has(f.leader) ? w.defenders : null;
        if (!side || w.attackers.has(id) || w.defenders.has(id)) continue;
        const foes = side === w.attackers ? w.defenders : w.attackers;
        if ([...foes].some(x => bound(id, x))) continue;
        joinWar(w, side, id);
      }
    }
    // a non-aggression pact (or a neutrality treaty) keeps a nation out of its friends' wars on that country
    const bound = (a, b) => { try { return !!(diplo && diplo.hasNap(a, b)); } catch (e) { return false; } };
    function joinWar(war, side, id) {
      if (side.has(id)) return;
      side.add(id);
      (war.joined ??= {})[id] = dayStamp(dateKey(clock.now()));
    }
    function declareWar(aId, dId, action) {
      if (aId === dId || atWarWith(aId, dId) || !alive(nations[dId])) return null;
      if (!action.support && factionOf(aId) && factionOf(aId) === factionOf(dId)) return null; // no war inside an alliance (HOI4: leave it first)
      if (action.support) {
        const supporter = tagged(action.support);
        if (!alive(supporter)) return null;
        const w = wars.find(w => w.attackers.has(supporter.id) && w.defenders.has(dId) || w.defenders.has(supporter.id) && w.attackers.has(dId));
        if (w) joinWar(w, w.attackers.has(supporter.id) ? w.attackers : w.defenders, aId);
        return w;
      }
      // the call to arms (HOI4): a war that is not separate brings in both sides' factions, except where a pact binds
      const attackers = new Set(action.separate ? [aId] : [...allies(aId)].filter(m => m === aId || !bound(m, dId)));
      const defenders = new Set(action.separate ? [dId] : [...allies(dId)].filter(m => m === dId || !bound(m, aId)));
      for (const tag of action.with || []) { const n = tagged(tag); if (alive(n) && n.id !== dId) attackers.add(n.id); }
      for (const tag of action.defendWith || []) { const n = tagged(tag); if (alive(n) && n.id !== aId) defenders.add(n.id); }
      // a guarantee protects a small country; a great power fights its own wars
      if (!action.separate && !MAJOR_TAGS.has(nations[dId].tag)) for (const [g, set] of guarantees) if (set.has(dId) && !attackers.has(g)) defenders.add(g);
      for (const d of [...defenders]) attackers.delete(d);
      if (!attackers.has(aId)) return null;
      const w = { id: Math.max(0, ...wars.map(w => w.id)) + 1, name: nations[aId].name + " - " + nations[dId].name + " war", attackers, defenders, start: clock.now() };
      wars.push(w);
      return w;
    }
    // resolve "FROM" / "ROOT" / "self" / a tag to a nation id (or -1)
    function who(t, ctx) {
      if (t === undefined || t === "self" || t === "ROOT") return ctx.root;
      if (t === "FROM") return ctx.from ?? ctx.root;
      const n = tagged(t); return n ? n.id : -1;
    }
    function doAction(a, ctx) {
      alliesChanged();
      const actor = a.by !== undefined ? who(a.by, ctx) : ctx.root, target = who(a.target, ctx);
      const A = nations[actor], T = target >= 0 ? nations[target] : null;
      if (!A || !alive(A)) return;
      if (ctx.unscheduled && T && computer(T.id) && ["war", "annex", "puppet", "peace"].includes(a.type)) return;
      if (history.length && computer(actor) && ["SPR", "XSP"].includes(A.tag) && ["faction_create", "faction_join", "faction_invite"].includes(a.type)) return;
      switch (a.type) {
        case "annex": {
          if (!T || T === A || !alive(T)) return;
          transferStates([...T.states], actor);
          if (diplo) diplo.raiseTension(["GER", "SOV", "ENG", "FRA", "ITA", "USA", "JAP"].includes(T.tag) ? 8 : 4);
          for (const f of factions) f.members = f.members.filter(m => m !== target);
          for (const w of wars) { w.attackers.delete(target); w.defenders.delete(target); }
          T.overlord = undefined;
          announce({ type: "annex", actor, target, text: A.name + " annexes " + T.name });
          break;
        }
        case "cede": {
          if (!T || T === A) return;
          const list = A.states.filter(s => a.states.includes(s.name));
          for (const s of list) if (s.core === undefined) s.core = actor;
          if (list.length) {
            transferStates(list, target);
            announce({ type: "cede", actor, target, id: a.id, text: A.name + " cedes " + list.map(s => s.name).join(", ") + " to " + T.name });
          }
          break;
        }
        case "offer": {
          if (!alive(T)) return;
          fireEvent({ id: "_history_" + (a.id || A.tag + "_" + T.tag), title: "Terms from " + A.name, picture: "f-handshake",
            text: a.text || A.name + (a.terms.some(x => x.type === "annex") ? " demands annexation." : " demands territorial concessions."),
            options: [{ text: "Accept the terms", actions: a.id ? a.terms.map(x => ({ ...x, id: a.id })) : a.terms }, { text: "Refuse the terms" }] }, target, actor, 0);
          break;
        }
        case "dispatch": announce({ type: "history", id: a.id, actor, target, text: a.text }); break;
        case "spirit": { // a national spirit for the actor (or the target): { id, name, army: { def, org, attack... }, until }
          const n = T || A;
          if (a.spirit && !n.spirits.some(sp => sp.id === a.spirit.id)) { n.spirits.push({ ...a.spirit }); refreshEffects(n.id); }
          break;
        }
        case "puppet":
          if (!T || T === A || !alive(T)) return;
          T.overlord = actor; { const f = factionOf(actor); if (f) joinFaction(target, f); }
          announce({ type: "puppet", actor, target, text: T.name + " becomes a subject of " + A.name });
          break;
        case "faction_create": {
          if (factionOf(actor) && factionOf(actor).leader === actor) return;
          const f = { id: factions.length + 1, name: a.name || A.name + " Pact", leader: actor, members: [], ...a.color ? { color: a.color } : {} };
          factions.push(f); joinFaction(actor, f);
          announce({ type: "faction", actor, faction: f.name, text: A.name + " founds the " + f.name });
          break;
        }
        case "faction_join": {
          if (!T) return;
          let f = factionOf(target);
          if (!f) { f = { id: factions.length + 1, name: a.name || T.name + " Pact", leader: target, members: [], ...a.color ? { color: a.color } : {} }; factions.push(f); joinFaction(target, f); }
          joinFaction(actor, f);
          announce({ type: "faction", actor, target, faction: f.name, text: A.name + " joins the " + f.name });
          break;
        }
        case "faction_invite": {
          if (!T || !alive(T)) return;
          const f = factionOf(actor) || (() => { const nf = { id: factions.length + 1, name: A.name + " Pact", leader: actor, members: [] }; factions.push(nf); joinFaction(actor, nf); return nf; })();
          fireEvent({ id: "_invite", title: "An invitation from " + A.name, text: A.name + " invites " + T.name + " to join the " + f.name + ".", picture: "f-handshake", receiver: T.tag,
            options: [{ text: "Join the " + f.name, ai: inviteWeight(actor, target), actions: [{ type: "faction_join", target: "FROM" }] },
              { text: "Decline politely", ai: 100 - inviteWeight(actor, target) }] }, target, actor);
          break;
        }
        case "leave_faction": { // a leader does not walk out on its own members (HOI4); "found a pact" focuses then keep the faction
          const f = factionOf(actor); if (f && !(f.leader === actor && f.members.length > 1)) f.members = f.members.filter(m => m !== actor); break; }
        case "guarantee":
          if (!T) return;
          if (!guarantees.has(actor)) guarantees.set(actor, new Set());
          guarantees.get(actor).add(target);
          announce({ type: "guarantee", actor, target, text: A.name + " guarantees " + T.name });
          break;
        case "claim": {
          if (!T) return;
          if (!claims.has(actor)) claims.set(actor, new Set());
          const named = (a.states || []).map(nm => T.states.find(s => s.name === nm)).filter(Boolean);
          for (const s of named.length ? named : T.states) claims.get(actor).add(s.index);
          announce({ type: "claim", actor, target, text: A.name + " claims " + (named.length ? named.map(s => s.name).join(", ") : T.name) });
          break;
        }
        case "war": {
          if (!T) return;
          if (diplo && diplo.bound(actor, target)) {
            if (computer(actor)) return; // the computer keeps its word
            diplo.breach(actor, diplo.promiseNotToAttack(actor, target), "attacked " + T.name);
          }
          const w = declareWar(actor, target, a);
          if (w) announce({ type: "war", id: a.id, actor, target, war: w.name, text: a.text || A.name + " declares war on " + T.name });
          if (w && diplo) diplo.raiseTension(diplo.tensionFor(actor, target));
          break;
        }
        case "peace":
          if (!T) return;
          for (let i = wars.length - 1; i >= 0; i--) {
            const w = wars[i], side = w.attackers.has(actor) && w.defenders.has(target) ? w.attackers :
              w.defenders.has(actor) && w.attackers.has(target) ? w.defenders : null;
            if (!side) continue;
            if (army) army.reconcileEnclaves(target, side, () => true);
            wars.splice(i, 1);
          }
          announce({ type: "peace", actor, target, text: A.name + " and " + T.name + " make peace" });
          break;
        case "treaty": // a letter from a computer nation, answered by the player
          if (diplo && T) diplo.answer(a.treaty, actor, target, a.yes !== false, a.extra || {});
          break;
        case "nap": if (diplo && T) diplo.carryOut({ type: "nap", from: actor, to: target, cost: 0 }); break;
        case "end_nap": if (diplo && T) diplo.endNap(actor, target); break;
        case "government": // a change of government (revolution, coup, election)
          if (["fascist", "democratic", "communist", "nonaligned"].includes(a.ideology)) { applyReward(actor, { ideology: a.ideology }); refreshEffects(actor); }
          break;
        case "event": {
          const ev = events[a.event]; if (!ev) return;
          const r = a.target === undefined || a.target === "self" ? actor : target;
          if (r >= 0 && alive(nations[r])) fireEvent(ev, r, actor, a.option, ctx.unscheduled);
          break;
        }
      }
    }
    // a computer nation weighs an invitation like any proposal (no more whole continents joining on a whim)
    function inviteWeight(from, to) {
      if (!diplo) return nations[to].ideology === nations[from].ideology ? 70 : 25;
      const a = diplo.assess("alliance", from, to);
      return !a.allowed ? 0 : a.lean === "ACCEPT" ? 85 : a.lean === "UNDECIDED" ? 30 : 4;
    }
    // effects of an event option or a focus: reward, permanent modifiers, actions
    function applyReward(whoId, r, ctx) {
      const n = nations[whoId], e = econ[whoId];
      if (!r) return;
      for (const type of ["civ", "mil", "infra"]) if (r[type]) placeBuildings(n, type, r[type]);
      if (r.researchSlot) { n.researchSlots += r.researchSlot; e.research.setSlots(n.researchSlots); }
      if (r.spirit && !n.spirits.some(s => s.id === r.spirit.id)) n.spirits.push(r.spirit);
      if (r.removeSpirit) n.spirits = n.spirits.filter(s => s.id !== r.removeSpirit);
      if (r.color) { n.color = r.color; n.keepColor = true; } // a focus can repaint the nation (the Winter Throne turns Poland white)
      if (r.flag) n.flag = r.flag; // ... and give it a flag of its own (src/flags.js CUSTOM)
      if (r.ideology && r.ideology !== n.ideology) {
        n.ideology = r.ideology;
        const names = (map.info && map.info[whoId] && map.info[whoId].names) || {};
        if (names[r.ideology]) { n.fullName = names[r.ideology]; n.mapName = undefined; } // "German Reich" -> "German Democratic Republic"...
        announce({ type: "government", quiet: ctx?.quiet, actor: whoId, ideology: r.ideology, text: n.name + " has a new " + ({ fascist: "fascist", democratic: "democratic", communist: "communist", nonaligned: "non-aligned" }[r.ideology] || r.ideology) + " government" });
        // a new government leaves a faction led by a different ideology
        const f = factionOf(whoId);
        if (f && f.leader !== whoId && nations[f.leader].ideology !== n.ideology) {
          f.members = f.members.filter(m => m !== whoId);
          announce({ type: "faction", actor: whoId, faction: f.name, text: n.name + " leaves the " + f.name });
        }
      }
      for (const t of r.tech || []) if (e.research.grant(t)) e.researched.add(t);
      // a new name for the country ("Greater German Reich", "Danube Confederation"): full name + map label
      if (r.rename && r.rename.name) {
        const fill = t => String(t).replace(/\{name\}/g, n.name); // generic names: "People's Republic of {name}"
        n.fullName = fill(r.rename.name); n.mapName = fill(r.rename.short || r.rename.name);
        announce({ type: "rename", quiet: ctx?.quiet, actor: whoId, text: "The " + n.name + " government proclaims the " + n.fullName });
      }
    }
    // an event arrives: the computer answers at once (weighted), the player gets it on screen
    let eventRoll = save && save.rolls ? save.rolls[0] >>> 0 : seed >>> 0;
    function fireEvent(ev, receiver, from, fixed, unscheduled) {
      if (humanSet.has(receiver)) {
        pendingEvents.push({ ev, from, to: receiver });
        for (const fn of eventHooks) fn(ev, from, receiver);
        return;
      }
      if (fixed !== undefined) { chooseOption(ev, receiver, from, fixed, unscheduled); return; }
      const opts = ev.options || [], total = opts.reduce((a, o) => a + Math.max(0, o.ai ?? 50), 0);
      eventRoll = (Math.imul(eventRoll ^ (receiver + 1), 1664525) + 1013904223) >>> 0;
      let r = (eventRoll / 0x100000000) * (total || 1), pick = 0;
      for (let i = 0; i < opts.length; i++) { r -= Math.max(0, opts[i].ai ?? 50); if (r < 0) { pick = i; break; } }
      chooseOption(ev, receiver, from, pick, unscheduled);
    }
    function chooseOption(ev, receiver, from, i, unscheduled) {
      const o = (ev.options || [])[i];
      if (!o) return;
      const ctx = { root: receiver, from, unscheduled };
      applyReward(receiver, o.reward, ctx);
      if (o.modifiers && Object.keys(o.modifiers).length) nations[receiver].spirits.push({ id: ev.id + "_" + i, name: ev.title, modifiers: o.modifiers, text: o.text });
      for (const a of o.actions || []) doAction(a, ctx);
      refreshEffects(receiver);
      announce({ type: "event", actor: receiver, from, text: nations[receiver].name + ": " + o.text, event: ev.id });
    }
    const eventHooks = [];

    function applyFocus(whoId, f, scheduled = false) {
      const n = nations[whoId];
      applyReward(whoId, f.reward, { root: whoId });
      refreshEffects(whoId);
      for (const fn of focusHooks) fn(n, f);
      const unscheduled = !scheduled && history.length && computer(whoId) && dateKey(clock.now()) <= Math.max(history[history.length - 1].date, start.historyEnd || 0);
      for (const a of f.actions || []) doAction(a, { root: whoId, unscheduled });
      refreshEffects(whoId);
    }
    function runHistory(date) {
      if (!history.length) return;
      const today = dateKey(date);
      const stamp = dayStamp(today);
      for (const step of assemblies) {
        const daysLeft = step.due - stamp;
        if (daysLeft <= 0 || daysLeft > 42 || daysLeft % 7) continue;
        const actor = tagged(step.actor);
        if (alive(actor) && computer(actor.id) && army) army.stageBorder(actor.id, new Set(step.stage.map(tag => tagged(tag)?.id)));
      }
      for (const step of history) {
        if (!step.afterWar && step.date > today) continue;
        if (step.afterWar && reactionLag.get(step) === null && step.date > today) continue; // no known trigger: its date
        const key = stepKey(step);
        if (historyDone.has(key)) continue;
        const n = tagged(step.actor);
        if (step.civilWar) { historyDone.add(key); if (today < 19390401) { startSpanishWar(n); sayNews(step, n?.id ?? -1); } continue; }
        if (!alive(n) || !computer(n.id)) { historyDone.add(key); continue; }
        if (step.afterWar) {
          const [a, b] = step.afterWar.map(tagged);
          if (!alive(a) || !alive(b)) { historyDone.add(key); continue; }
          if (!atWarWith(a.id, b.id)) continue;
          const lag = reactionLag.get(step), w = lag !== null && lag !== undefined ? wars.find(x => (x.attackers.has(a.id) && x.defenders.has(b.id)) || (x.attackers.has(b.id) && x.defenders.has(a.id))) : null;
          if (w && w.start && stamp - Date.UTC(w.start.year, w.start.month - 1, w.start.day) / 86400000 < lag) continue; // its delay after the war began
        }
        historyDone.add(key);
        const fs = econ[n.id].focus, f = step.focus && fs.byId.get(step.focus);
        if (f && !fs.isDone(f.id)) { fs.complete(f.id); applyFocus(n.id, { ...f, actions: step.actions ?? f.actions }, true); }
        else for (const action of step.actions || []) doAction(action, { root: n.id });
        for (const shipment of step.aid || []) {
          const to = tagged(shipment.target);
          if (alive(to)) armsAid(n, to, shipment.amount, shipment.months);
        }
        if (step.id) announce({ type: "history", id: step.id, actor: n.id, text: step.text });
        sayNews(step, n.id);
      }
    }
    function armsAid(from, to, amount, months) {
      if (diplo) diplo.signTreaty(from.id, to.id, [{ type: "arms", by: from.id, family: "infantry_equipment", amount, monthly: true, months }]);
    }
    function startSpanishWar(spain) {
      const rebel = tagged("XSP");
      if (!alive(spain) || !rebel || alive(rebel) || atWar(spain.id)) return;
      const selected = new Set(start.spanishRising || []);
      const territory = spain.states.map(s => ({ index: s.index, rebel: selected.has(s.name),
        front: graph?.adj[s.index]?.some(i => stateList[i - 1].owner === spain.id && selected.has(stateList[i - 1].name) !== selected.has(s.name)) }));
      const rising = spain.states.filter(s => selected.has(s.name));
      if (!rising.length || rising.length === spain.states.length) return;
      const republic = spain.id, nationalist = rebel.id;
      if (army) army.splitArmy(republic, nationalist, territory, start.spanishArmyShare ?? 0.55); // the Army of Africa went with the rising
      for (const s of rising) s.core = nationalist;
      transferStates(rising, nationalist);
      applyReward(nationalist, { rename: { name: rebel.fullName, short: "Nationalists" } }, { quiet: true });
      applyReward(republic, { ideology: "democratic", rename: { name: "Spanish Republic", short: "Republican Spain" } }, { quiet: true });
      refreshEffects(republic);
      doAction({ type: "war", target: "SPR", separate: true, id: "spanish_civil_war",
        text: "The Nationalist rising begins the Spanish Civil War" }, { root: nationalist });
      if (army) {
        const posts = id => nations[id].states.filter(s => graph?.adj[s.index]?.some(i => stateList[i - 1].owner === (id === republic ? nationalist : republic))).map(s => army.mainOf(s.index));
        army.raise(nationalist, "infantry_art", posts(nationalist), start.spanishVolunteers ?? 5); // the Italian corps and German help
        army.raise(republic, "infantry", posts(republic), 5);
      }
      for (const [donor, side, amount] of [["GER", rebel, 1200], ["ITA", rebel, 900], ["SOV", spain, 1000]]) {
        const n = tagged(donor);
        if (alive(n) && computer(n.id)) armsAid(n, side, amount, 27);
      }
    }
    function spanishSides() {
      const r = tagged("SPR"), n = tagged("XSP");
      return alive(r) && alive(n) && atWarWith(r.id, n.id) ? [r, n] : [];
    }
    function settleSpain(loser, winner) {
      const r = tagged("SPR"), n = tagged("XSP");
      const nationalist = winner === n.id;
      for (const s of [...r.states, ...n.states]) s.core = r.id;
      if (nationalist) {
        army?.reassignArmy(n.id, r.id);
        for (const [eq, amount] of Object.entries(n.stockpile)) r.stockpile[eq] = (r.stockpile[eq] || 0) + amount;
        n.stockpile = {};
      }
      transferStates([...n.states], r.id);
      // the winners' Spain keeps the winners' look: Franco's Spain in the Nationalists' colour, not the Republic's
      if (nationalist) { r.color = n.color; r.keepColor = true; }
      applyReward(r.id, { ideology: nationalist ? "fascist" : "democratic",
        rename: { name: nationalist ? "Spanish State" : "Spanish Republic", short: "Spain" } }, { quiet: true });
      refreshEffects(r.id);
      announce({ type: "government", quiet: true, actor: r.id, ideology: r.ideology, text: "" }); // repaint its colour and name
      if (nationalist) diplo?.setLeader(r.id, { name: "Francisco Franco", title: "Head of State", manner: "military and conservative" });
      announce({ type: "history", id: nationalist ? "spanish_nationalist_victory" : "spanish_republican_victory",
        actor: r.id, target: loser, text: "The " + (nationalist ? "Nationalists" : "Republicans") + " reunite Spain" });
    }
    // the civil war is decided in the field, by the ordinary surrender rules (no calendar winner)
    function canSurrender() { return true; }
    function runSpanishSettlement() {}
    // may a focus be started now? HOI4's available: its date minus its length has come, and its conditions hold
    function focusTimely(who, f) {
      if (!f) return false;
      const today = dateKey(clock.now());
      if (f.date && dayStamp(today) < dayStamp(f.date) - (f.days || 0)) return false;
      if (f.when && f.when.atWar) { const [a, b] = f.when.atWar.map(tagged); if (!alive(a) || !alive(b) || !atWarWith(a.id, b.id)) return false; }
      for (const a of f.actions || []) {
        if (!["war", "offer", "event"].includes(a.type) || !a.target || ["FROM", "ROOT", "self"].includes(a.target)) continue;
        const t = tagged(a.target);
        if (!alive(t)) return false; // the country it is about is gone
        if (a.type === "war" && atWarWith(who, t.id)) return false;
      }
      return true;
    }
    // HOI4's bypass: an open focus whose subject is gone (a country it targets no longer exists, or never did on this
    // map) is skipped as done, without its effects, so the tree behind it is not stuck
    function focusGone(f) {
      for (const a of f.actions || []) {
        if (!["war", "offer", "event", "faction_join", "puppet", "annex"].includes(a.type) || !a.target || ["FROM", "ROOT", "self"].includes(a.target)) continue;
        if (!alive(tagged(a.target))) return true;
      }
      return false;
    }
    function bypassFocuses(who) {
      const fs = econ[who].focus;
      for (let guard = 0; guard < 8; guard++) {
        // never a focus with a rival: marking it done would close the other path for good (Japan's Tripartite Pact
        // stood behind a Pacific pact with Siam, which is not on this map)
        const gone = fs.available().filter(f => focusGone(f) && !(f.excludes || []).length && !fs.focuses.some(q => (q.excludes || []).includes(f.id)));
        if (!gone.length) return;
        for (const f of gone) fs.complete(f.id);
      }
    }
    function runFocus(who, year) {
      const fs = econ[who].focus;
      if (!fs.current && (clock.now().day === 1 || clock.now().day === 15)) bypassFocuses(who);
      const queued = who === game.player.id ? startQueued : humanSet.has(who) ? () => asPlayer(who, startQueued) : null;
      if (queued && !fs.current) queued();
      const f = fs.dailyTick(year, dateKey(clock.now()));
      if (f) { applyFocus(who, f, !!f.historical); if (queued) queued(); } // a historical focus carries out history (wars on computer nations too)
      if (f?.historical) sayNews(stepByFocus.get(nations[who].tag + ":" + f.id), who);
    }
    // ---- the player's focus queue: what to work on next, in order ----
    const focusQueues = {}; // nation id -> its queue (the player's: game.player's)
    const fqOf = id => focusQueues[id] || (focusQueues[id] = []);
    // would this focus be open once everything done, under way and queued before it is finished?
    function plannable(id, ahead) {
      const fs = econ[game.player.id].focus, f = fs.byId.get(id); if (!f) return "Not available";
      const has = x => fs.isDone(x) || (fs.current && fs.current.id === x) || ahead.includes(x);
      if (has(id)) return "Already done, under way or queued";
      for (const x of f.excludes || []) if (has(x)) return "Ruled out by " + fs.byId.get(x).name;
      for (const g of fs.focuses) if ((g.excludes || []).includes(id) && has(g.id)) return "Ruled out by " + g.name;
      const all = (f.requires || []).filter(x => !has(x));
      if (all.length) return "Needs " + all.map(x => fs.byId.get(x).name).join(" / ") + " (queue it first)";
      if (f.requiresAny && f.requiresAny.length && !f.requiresAny.some(has)) return "Needs one of " + f.requiresAny.map(x => fs.byId.get(x).name).join(" / ");
      return null;
    }
    function queueFocus(id) {
      const focusQueue = fqOf(game.player.id), why = plannable(id, focusQueue);
      if (why) return { ok: false, why };
      focusQueue.push(id);
      return { ok: true, place: focusQueue.length };
    }
    // take a focus (and everything queued after it that needed it) off the queue
    function unqueueFocus(id) {
      const i = fqOf(game.player.id).indexOf(id); if (i < 0) return false;
      const keep = fqOf(game.player.id).slice(0, i), rest = fqOf(game.player.id).slice(i + 1);
      const focusQueue = focusQueues[game.player.id] = keep;
      for (const x of rest) if (!plannable(x, focusQueue)) focusQueue.push(x);
      return true;
    }
    // start the first queued focus that can start now (ones that can never start any more are dropped)
    function startQueued() {
      const fs = econ[game.player.id].focus, focusQueue = fqOf(game.player.id);
      while (focusQueue.length && !fs.current) {
        const id = focusQueue[0];
        // (the same rules as starting one by hand: its date, its war, its target - a queued focus waits until it may start)
        if (fs.status(id) === "open" && focusTimely(game.player.id, fs.byId.get(id))) { fs.start(id); focusQueue.shift(); for (const fn of focusQueueHooks) fn(id, game.player.id); return; }
        if (plannable(id, focusQueue.slice(1)) && fs.status(id) !== "locked") { focusQueue.shift(); continue; } // ruled out now
        break; // still waiting on something
      }
    }
    const focusQueueHooks = [];
    // change a law: costs political power; returns { ok } or { ok: false, why }
    function canSetLaw(cat, key, who = game.player.id) {
      const n = nations[who], law = lawOf(cat, key);
      if (!law) return "Unknown law";
      if (n.laws[cat] === key) return "Already in force";
      if (n.politicalPower < law.cost) return "Needs " + law.cost + " political power (you have " + Math.floor(n.politicalPower) + ")";
      return cat === "conscription" ? draftBar(key, who) : null;
    }
    // HOI4's bars to the higher drafts: war, war support (the nation's own, +20% while it fights), or losing ground
    const warSupportOf = who => (nations[who].warSupport ?? 0.3) + (atWar(who) ? 0.2 : 0);
    function groundLost(who) {
      const own = nations[who].states; if (!own.length || !army) return 0;
      return own.filter(s => army.ctrlOf(s.index) !== who).length / own.length;
    }
    function draftBar(key, who) {
      const war = atWar(who), ws = warSupportOf(who), pct = Math.round(ws * 100) + "%";
      if (key === "limited" && ws <= 0.1) return "Needs war support above 10% (" + pct + ")";
      if (key === "extensive" && !war && ws <= 0.2) return "Needs a war, or war support above 20% (" + pct + ")";
      if (key === "service" && !war && ws <= 0.6) return "Needs a war, or war support above 60% (" + pct + ")";
      if (key === "adults" && !(war && (ws > 0.7 || groundLost(who) > 0))) return "Needs a war, and war support above 70% or enemy troops on our soil";
      if (key === "scraping" && !(war && (ws > 0.85 || groundLost(who) > 0.25))) return "Needs a war, and war support above 85% or a quarter of the country lost";
      return null;
    }
    function setLaw(cat, key, who = game.player.id) {
      const why = canSetLaw(cat, key, who);
      if (why) return { ok: false, why };
      const n = nations[who];
      n.politicalPower -= lawOf(cat, key).cost;
      n.laws[cat] = key;
      refreshEffects(who);
      for (const fn of lawHooks) fn(n, cat, lawOf(cat, key));
      return { ok: true };
    }
    // other governments notice the player's laws (diplomacy is created further down; laws change only in play)
    const lawHooks = [(n, cat, law) => { let d = null; try { d = diplo; } catch (e) { return; } if (d) d.lawChanged(n, cat, law); }];
    // computer nations: one step toward their target law when they can pay for it (checked monthly)
    function aiLaws(who, year) {
      const n = nations[who], t = lawTargets(n, year);
      if (atWar(who)) { t.economy = t.economy === "total" ? "total" : "war"; t.conscription = t.conscription === "service" ? "service" : "extensive"; }
      // a long war that has used up the draft: every able man is called (without it Germany's army bled out by 1944)
      // (and once called, they stay called while the war lasts)
      // further, one law at a time and only while the depots are empty: All Adults Serve, then Scraping the Barrel
      if (atWar(who) && army) {
        const DRAFT = ["extensive", "service", "adults", "scraping"], at = DRAFT.indexOf(n.laws.conscription);
        const dry = army.manpowerFree(who) < 0.1 * resources(who).manpower;
        if (at >= 1) t.conscription = n.laws.conscription; // once called, they stay called while the war lasts
        if (at >= 0 && at < DRAFT.length - 1 && dry) t.conscription = DRAFT[at + 1];
      }
      // Historical AI: no faster mobilisation than the real country managed (HOI4's 1939 laws), until its date
      if (history.length) for (const cap of (start.lawCaps || {})[n.tag] || []) {
        if (dateKey(clock.now()) >= cap.until) continue;
        for (const cat of ["economy", "conscription"]) {
          const ladder = LAWS[cat].laws.map(l => l.key), lim = ladder.indexOf(cap[cat]);
          if (lim >= 0 && ladder.indexOf(t[cat]) > lim) t[cat] = cap[cat];
        }
        break;
      }
      for (const cat of ["economy", "conscription", "research", "trade"]) {
        const ladder = LAWS[cat].laws.map(l => l.key), cur = ladder.indexOf(n.laws[cat]), want = ladder.indexOf(t[cat]);
        if (cur < 0 || want < 0 || cur === want) continue;
        const next = ladder[cur + Math.sign(want - cur)];
        if (setLaw(cat, next, who).ok) return; // one change a month
      }
    }
    function startFocus(id, who = game.player.id) {
      const fs = econ[who].focus;
      if (fs.current) return { ok: false, why: "Already working on " + fs.byId.get(fs.current.id).name };
      const st = fs.byId.has(id) ? fs.status(id) : "missing";
      if (st === "open" && !focusTimely(who, fs.byId.get(id))) {
        const f = fs.byId.get(id), ready = dayStamp(dateKey(clock.now())) >= dayStamp(f.date || 0) - (f.days || 0);
        return { ok: false, why: ready && f.when && f.when.atWar ? "Needs " + f.when.atWar.join(" and ") + " at war" : ready ? "Its target is gone or already at war" : "Available from " + String(f.date).replace(/(\d{4})(\d\d)(\d\d)/, "$1-$2-$3") };
      }
      if (st !== "open") return { ok: false, why: st === "excluded" ? "Ruled out by " + fs.byId.get(fs.excludedBy(id)).name : st === "locked" ? "Needs " + fs.missing(id).map(x => fs.byId.get(x).name).join(" / ") : "Not available" };
      fs.start(id);
      return { ok: true };
    }
    // the political path each computer nation follows this game: history, or (when allowed) sometimes another
    const aiPlans = (focusData && focusData.ai) || {};
    // Historical AI on: every nation follows its real path. Off: each nation's path is a fair random pick
    // among ALL its political paths - history is just one of them.
    function pathOf(who) {
      const n = nations[who], tag = trees[treeTag(n)] ? treeTag(n) : "GENERIC", plan = aiPlans[tag] || {};
      const own = ["fascist", "democratic", "communist", "nonaligned"].includes(n.ideology) ? n.ideology : "nonaligned";
      const hist = tag === "GENERIC" ? own : plan.historical;
      if (historicalAI) return { path: hist, plan, historical: true };
      const all = [...new Set((trees[tag] || []).filter(f => f.path).map(f => f.path))];
      if (!all.length) return { path: hist, plan, historical: true };
      const r = (Math.imul(seed ^ Math.imul(who + 1, 2654435761), 1597334677) >>> 0) / 0x100000000;
      const path = all[Math.floor(r * all.length) % all.length];
      return { path, plan, historical: path === hist };
    }
    const paths = nations.map(n => pathOf(n.id));
    // a person takes over a nation the computer ran on the generic tree: its own tree, unless focuses are done there
    function takeOwnTree(id) {
      if (!altOnly.has(nations[id].tag) || ownTree.has(id) || econ[id].focus.doneList().length) return;
      ownTree.add(id); econ[id].focus = Focus.createFocus(trees[nations[id].tag]); paths[id] = pathOf(id); focusQueues[id] = [];
    }

    // ---- population: each state grows every month at the nation's yearly rate; war and unrest slow it ----
    function popRate(n) {
      const t = econ[n.id].effects.totals;
      let r = (n.popGrowth || 0) + (t.popGrowth || 0);
      if (atWar(n.id)) r -= 0.005;                                    // men at the front, fewer births, losses
      const stab = Math.min(1, Math.max(0, n.stability + t.stability));
      if (stab < 0.3) r -= 0.003;                                     // hunger and unrest
      return r;
    }
    function growPopulation(n) {
      const f = 1 + popRate(n) / 12;
      n.popFactor = (n.popFactor || 1) * f;
      for (const s of n.states) if (s.manpower) s.manpower = Math.round(s.manpower * f);
    }

    // ---- armies: divisions on the state map (army.js) ----
    // the capital: the map's say (HOI4 import), else the state our map marks as the capital, else (capitalOf) the biggest
    const capitalIdx = nations.map((n, i) => { const c = map.info && map.info[i] && map.info[i].capital; const k = c ? stateList.findIndex(s => s.id === c) : stateList.findIndex(s => s.capital && s.owner === i); return k >= 0 ? k + 1 : 0; });
    function capitalOf(id) {
      const n = nations[id], c = capitalIdx[id];
      if (c && stateList[c - 1].owner === id) return c;
      const vp = s => (s.vp || []).reduce((a, [, v]) => a + v, 0);
      const best = n.states.slice().sort((a, b) => vp(b) - vp(a) || (b.manpower || 0) - (a.manpower || 0))[0];
      return best ? best.index : 0;
    }
    function removeFromWars(id) {
      alliesChanged();
      for (const w of wars) { w.attackers.delete(id); w.defenders.delete(id); }
      for (const f of factions) f.members = f.members.filter(m => m !== id);
      nations[id].overlord = undefined;
    }
    function inOriginalRegion(id, index, bounds) {
      const point = graph?.centre?.[index] || pgraph?.centre?.[pgraph.main?.[index]];
      if (!point || originalOwners[index - 1] !== id) return false;
      const [x, y] = lonLat(...point), [west, south, east, north] = bounds;
      return x >= west && x <= east && y >= south && y <= north;
    }
    const armisticeRules = nations.map(n => (start.nations?.[n.tag] || start.nations?.[n.name])?.armistice);
    function armisticeFor(id, lost) {
      const n = nations[id], rule = armisticeRules[id];
      if (!rule) return frenchArmistice(id, lost);
      const key = "armistice:" + n.tag;
      // (the loss is measured over the rule's homeland box when it has one: Italy's islands are not joined to Rome by land,
      // so the plain homeland left out Sicily - the very loss that made Italy sign)
      if (!computer(id) || historyDone.has(key)) return null;
      if (rule.from && dateKey(clock.now()) < rule.from) return null; // (not while the war still seems winnable)
      // (its senior partner beaten: a minor ally of a fallen power gives up whatever it still holds - Romania after Germany)
      const patron = rule.afterFall && tagged(rule.afterFall);
      const patronFallen = !!patron && !wars.some(w => w.attackers.has(patron.id) || w.defenders.has(patron.id));
      if (!patronFallen) {
        if (rule.homeland && army) lost = army.coreShareLost(id, index => inOriginalRegion(id, index, rule.homeland));
        if (lost < rule.threshold) return null;
        const inRegion = index => inOriginalRegion(id, index, rule.region);
        if (army.coreShareLost(id, inRegion) < rule.regionalLoss) return null;
      }
      return {
        isMetropolitan: index => inOriginalRegion(id, index, rule.homeland),
        apply() {
          historyDone.add(key);
          if (rule.ideology) {
            applyReward(id, { ideology: rule.ideology });
            refreshEffects(id);
          }
          announce({ type: "history", id: rule.id || key, actor: id, text: n.name + " signs an armistice" });
          if (rule.news) announce({ type: "news", actor: id, text: rule.news.headline, detail: rule.news.text });
        },
      };
    }
    // diagnostics (tools/war_why.js): how near a nation is to its armistice, with no side effects
    function armisticeStatus(id) {
      const rule = armisticeRules[id];
      if (!rule || !army) return null;
      const home = rule.homeland ? army.coreShareLost(id, index => inOriginalRegion(id, index, rule.homeland)) : army.coreShareLost(id);
      return { lost: home, threshold: rule.threshold, regional: army.coreShareLost(id, index => inOriginalRegion(id, index, rule.region)),
        regionalLoss: rule.regionalLoss, from: rule.from || 0, signed: historyDone.has("armistice:" + nations[id].tag) };
    }
    function frenchArmistice(id, lost) {
      const n = nations[id];
      // HOI4's Vichy: when France has lost enough to capitulate to Germany, it signs an armistice instead (no fixed date)
      if (!history.length || n.tag !== "FRA" || !computer(id) || lost < army.surrenderLimit(id)) return null;
      const ger = tagged("GER");
      if (!alive(ger) || !computer(ger.id) || !atWarWith(id, ger.id)) return null;
      const location = i => {
        const point = graph?.centre?.[i] || pgraph?.centre?.[pgraph.main?.[i]];
        return point && originalOwners[i - 1] === id ? lonLat(...point) : null;
      };
      return {
        isMetropolitan(i) {
          const point = location(i);
          if (!point) return !graph;
          const [x, y] = point;
          return x >= -6 && x <= 10 && y >= 41 && y <= 52;
        },
        apply() {
          // Cede the northern and Atlantic occupation zones, including French-held garrisons.
          const zone = n.states.filter(s => {
            const point = location(s.index);
            if (!point) return false;
            const [x, y] = point;
            return x > -5.5 && x < 8.5 && y <= 51.2 && (y > 46.4 || y > 43.3 && x < 0.55);
          });
          for (const s of zone) if (s.core === undefined) s.core = id;
          transferStates(zone, ger.id);
          applyReward(id, { rename: { name: "French State", short: "Vichy France" } });
          announce({ type: "history", id: "france_armistice", actor: id, target: ger.id, text: "France signs an armistice with Germany" });
        },
      };
    }
    let occ = null; // occupation.js, below
    // the historical AI's invasion priorities (start.strategies, HOI4's ai_strategy): weight and hold for a target country
    function landingPlan(nId, targetId, homeland, stateIndex = 0) {
      if (!history.length || !computer(nId) || targetId < 0 || !nations[targetId]) return null;
      const plans = start.strategies || {}, f = factionOf(nId);
      const list = plans[nations[nId].tag] || (f && f.leader !== nId && plans[nations[f.leader].tag]) || null;
      if (!list) return null;
      const today = dateKey(clock.now()), t = nations[targetId].tag;
      let weight = 0, hold = false;
      for (const p of list) {
        // ("*" with except: every other country - how a plan says "nowhere else")
        const named = p.invade.includes(t) || (p.invade.includes("*") && !(p.except || []).includes(t));
        if (!named || (p.home && !homeland) || (p.from && today < p.from) || (p.until && today >= p.until)) continue;
        // (a [west, south, east, north] box: Sicily, Normandy; outside: everywhere but the box)
        if (p.region && !(stateIndex && inOriginalRegion(targetId, stateIndex, p.region))) continue;
        if (p.outside && stateIndex && inOriginalRegion(targetId, stateIndex, p.outside)) continue;
        if (p.hold) hold = true; else weight += p.weight || 0;
      }
      return { weight, hold };
    }
    const plannedWars = new Map();
    for (const step of historySteps) for (const action of step.actions || []) {
      if (action.type !== "war") continue;
      const actor = tagged(action.by || step.actor), foe = tagged(action.target);
      if (!actor || !foe) continue;
      if (!plannedWars.has(actor.id)) plannedWars.set(actor.id, []);
      plannedWars.get(actor.id).push({ foe: foe.id, day: dayStamp(step.date) });
    }
    function upcomingWars(id) {
      const today = dayStamp(dateKey(clock.now())), fs = econ[id].focus;
      const targets = (plannedWars.get(id) || []).filter(p => p.day >= today && p.day <= today + 120).map(p => p.foe);
      const focus = fs.byId.get(fs.current?.id);
      for (const action of focus?.actions || []) if (action.type === "war" && !action.by) {
        const foe = tagged(action.target);
        if (foe) targets.push(foe.id);
      }
      return targets.filter(foe => alive(nations[foe]) && !atWarWith(id, foe));
    }
    const allyFronts = nations.map(n => new Map(Object.entries((start.nations?.[n.tag] || start.nations?.[n.name])?.ai?.supportFronts || {})
      .flatMap(([tag, share]) => tagged(tag) && share > 0 ? [[tagged(tag).id, Math.min(1, share)]] : [])));
    const homeLandingPrep = nations.map(n => (start.nations?.[n.tag] || start.nations?.[n.name])?.homeLandingPrep || 0);
    const exhaustion = nations.map(n => (start.nations?.[n.tag] || start.nations?.[n.name])?.exhaustion || null);
    const army = Army ? Army.createArmy({ overseasAid: id => !historicalAI || (start.nations?.[nations[id].tag]?.ai?.overseasAid ?? true), armySpirits: id => (nations[id]?.spirits || []).filter(sp => sp.army).concat(advArmy(id)), landingPlan, upcomingWars, allyFronts, homeLandingPrep, exhaustion, navalPower: id => NAVAL.has(nations[id].tag), recruitWorks: start.recruitWorks || 12, trainingFactor: id => Math.max(0.5, 1 + (econ[id].effects.totals.trainingTime || 0)), nations, states: stateList, equipById, equipList, resources, allies, atWarWith, wars, transferStates, announce, graph, pgraph, clock,
      capitalOf, fortLevel, canLeadLanding: id => !nations[id].exile && (isMajor(id) || factionOf(id)?.leader === id),
      computer, canSupportLanding: id => computer(id) && !nations[id].exile, canMake, hasTech: (id, t) => !!econ[id]?.researched.has(t), removeFromWars, seed, beforeCapitulation: (...a) => beforeCapitulation(...a), armistice: armisticeFor, canSurrender }) : null;
    if (army) { occ = Occupation ? Occupation.createOccupation({ nations, states: stateList, army, G: army.graph, atWarWith, announce, seed }) : null; if (occ) army.bindOccupation(occ); }

    const provincesOf = s => army?.provsOf(s) || [s];
    const provinceMap = army?.graph || graph;
    const fortPositions = (s, type, historical) => {
      const provinces = provincesOf(s.index);
      if (type === "coastalFort") return provinces.filter(p => provinceMap?.coast?.[p]);
      if (!historical || provinces.length === 1) return historical ? provinces : [army?.mainOf(s.index) ?? s.index];
      const frontier = start.fortFrontiers?.[nations[s.owner]?.tag];
      return provinces.filter(p => provinceMap.adj[p].some(q => {
        const other = stateList[(army?.stateOf(q) ?? q) - 1]?.owner;
        return other >= 0 && other !== s.owner && (!frontier || frontier.includes(nations[other].tag));
      }));
    };
    const setStateFort = (s, type, level, historical) => {
      const value = Math.max(0, Math.min(fortCap(s), Math.floor(level)));
      for (const p of fortPositions(s, type, historical)) fortLevels[type][p] = value;
    };
    for (const s of stateList) {
      const forts = start.fortifications?.[nations[s.owner]?.tag];
      for (const type of Object.keys(fortLevels)) {
        const level = states[s.index - 1][type] ?? forts?.[type]?.[s.name];
        if (level) setStateFort(s, type, level, true);
      }
    }
    function restoreConstruction(who, projects) {
      const q = econ[who].construction;
      const levels = new Map();
      q.load(projects.flatMap(p => {
        if (!Construction.isFort(p.type) || p.province) return [p];
        const s = stateList[p.stateId - 1];
        if (!s) return [];
        const province = fortPositions(s, p.type, false)[0];
        if (!province) return [];
        const key = p.type + ":" + province, level = levels.get(key) ?? fortLevel(p.type, province);
        levels.set(key, level + 1);
        return [{ ...p, province, level }];
      }));
    }

    // ---- a nation beaten: governments in exile, and a peace conference when the player is among the victors ----
    // conference: { loser, foes, coalitions, leader, host, former, cap, victors, points, states, peace (peace.js) }
    let conference = null;
    const stateWorth = s => 5 + (s.civ || 0) * 3 + (s.mil || 0) * 4 + (s.dock || 0) * 3 + (s.vp || []).reduce((a, [, v]) => a + v, 0) * 0.5;
    // a state's worth at the peace table, as HOI4 counts it: 10, its people, its kind of land, its buildings
    const LAND_VALUE = { wasteland: 0, enclave: 0, tiny_island: 0, small_island: 4, pastoral: 4, rural: 8, town: 16, large_town: 20, city: 24, large_city: 32, metropolis: 40, megalopolis: 48 };
    const peaceValue = s => Math.round(10 + (s.manpower || 0) / 1e5 + (LAND_VALUE[s.category] ?? 8) + 5 * (s.civ || 0) + 8 * (s.mil || 0) + 5 * (s.dock || 0) + (s.infra || 0));
    function beforeCapitulation(nId, foes, byOcc, leader) {
      const n = nations[nId], cap = capitalOf(nId);
      if (spanishSides().some(x => x.id === nId) && ["SPR", "XSP"].includes(nations[leader].tag))
        return { after: () => settleSpain(nId, leader) };
      // allies fighting on: the government goes abroad, to the alliance's leader
      const f = factionOf(nId), host = f && f.leader !== nId && nations[f.leader] && nations[f.leader].states.length && [...foes].some(x => atWarWith(f.leader, x))
        && ![...foes].some(x => allies(f.leader).has(x)) ? f.leader : -1; // (never a host allied to the conqueror: it would 'free' the land from its own ally)
      const former = n.states.map(s => s.index);
      const player = game.player.id;
      // every human victor sits at the table (multiplayer: each on their own copy, their choices sent as orders)
      const seated = aiPlayer ? [] : [...foes].filter(x => humanSet.has(x) && x !== nId).sort((a, b) => a - b);
      const meet = seated.length > 0;
      const today = dayStamp(dateKey(clock.now()));
      const elapsed = wars.filter(w => w.start && (w.attackers.has(nId) || w.defenders.has(nId)))
        .reduce((days, w) => Math.max(days, today - dayStamp(dateKey(w.start))), 0);
      const negotiate = !conference && computer(nId) && (isMajor(nId) || (isMajor(leader) && elapsed >= 365));
      if (meet || negotiate) {
        if (meet && conference) closeConference(); // one table at a time: the earlier peace is signed as it stands
        // war participation (HOI4): the land each victor holds of the beaten nation, and the soldiers it put out of the fight
        const victors = [...foes].filter(x => nations[x].states.length);
        const points = victors.map(v => n.states.reduce((a, s) => a + (army.ctrlOf(s.index) === v ? 4 * (0.2 * peaceValue(s) + 1) : 0), 0) + army.kills(v, nId) / 1000 * 0.5);
        const coalitions = wars.flatMap(w => w.attackers.has(nId) ? [[...w.defenders]] : w.defenders.has(nId) ? [[...w.attackers]] : []);
        conference = { loser: nId, foes: [...foes], coalitions, leader, host, former, cap, victors, points };
      }
      return { conference: meet || negotiate, after: () => {
        if (meet) { openConference(conference); announce({ type: "conference", actor: seated.includes(player) ? player : seated[0], target: nId, text: "Peace conference: the terms for " + n.name }); }
        else if (negotiate) {
          openConference(conference);
          for (let turn = 0; turn < Peace.MAX_TURNS && conference; turn++) settleTurn();
        }
        else if (host >= 0 && !n.states.length) { n.exile = { host, states: former, cap, foes: [...foes] }; announce({ type: "exile", actor: nId, target: host, text: "The " + n.name + " government flees to " + nations[host].name + " and fights on in exile" }); }
      } };
    }
    // the table: every state the beaten nation still owns; prices and wants per victor (see peace.js)
    function openConference(c, save = null) {
      c.states = c.states || nations[c.loser].states.map(s => s.index);
      c.hops = new Map();
      c.peace = Peace.createConference({ loser: c.loser, victors: c.victors.map((id, k) => ({ id, points: c.points[k], human: !aiPlayer && humanSet.has(id) })), states: c.states,
        value: i => peaceValue(stateList[i - 1]), cost: (v, i, type, ideology) => peaceCost(c, v, i, type, ideology), want: (v, i) => peaceWant(c, v, i), prefer: (v, i) => peacePrefer(c, v, i), save });
    }
    // how many states away a victor's own land (or what its armies hold) is - HOI4's "influence"
    function peaceHops(c, v, i, own = false) {
      const key = own ? -1 - v : v; // own: from its own land only, not what its armies hold
      if (!c.hops.has(key)) {
        const d = new Map(), q = [];
        for (const s of stateList) if (s.owner === v || (!own && army && army.ctrlOf(s.index) === v)) { d.set(s.index, 0); q.push(s.index); }
        for (let k = 0; k < q.length; k++) { const x = q[k], h = d.get(x); if (h >= 4) continue; for (const y of (graph && graph.adj[x]) || []) if (!d.has(y)) { d.set(y, h + 1); q.push(y); } }
        c.hops.set(key, d);
      }
      return c.hops.get(key).get(i) ?? 9;
    }
    // whose home a state is: its core nation, or the beaten nation's own
    // (land the beaten nation took during the war - France's north after the armistice - is still its first owner's)
    const coreNation = (c, s) => {
      if (s.core >= 0) return s.core;
      const first = originalOwners[s.index - 1];
      return first >= 0 && first !== c.loser && nations[first] ? first : c.loser;
    };
    // who a state is handed to when liberated: its own people (land taken from them), or a people living within the
    // beaten nation's own land that can be set free (Slovakia, Croatia, Ukraine...)
    const liberateTo = (c, s) => { const core = coreNation(c, s); return core !== c.loser ? core : (releaseOf.get(s.index) ?? -1); };
    // a democracy does not annex other peoples' homes: it frees them (or leaves them alone)
    const democraticVictor = v => nations[v]?.ideology === "democratic";
    const isMajor = id => !!nations[id] && MAJOR_TAGS.has(nations[id].tag);
    // a demand's price before the conference's own surcharges (HOI4's static modifiers, simplified); why: [label, x]
    // collects the breakdown for the screen. The beaten nation's government (state 0) costs 30% of what it still holds.
    const IDEOLOGIES = ["democratic", "fascist", "communist", "nonaligned"];
    function peaceCost(c, v, i, type, ideology, why = null) {
      let k = 1;
      const f = (label, x) => { k *= x; if (why) why.push([label, x]); };
      if (type === "government") {
        const L = nations[c.loser];
        if (i !== 0 || !IDEOLOGIES.includes(ideology) || ideology === L.ideology || !L.states.length) return null;
        const worth = L.states.reduce((a, s) => a + peaceValue(s), 0) * 0.3;
        if (why) why.push(["A new government: 30% of the nation's worth", worth]);
        if (isMajor(c.loser)) f("A great power beaten", 0.8);
        return Math.max(10, worth * k);
      }
      const s = stateList[i - 1]; if (!s || s.owner !== c.loser) return null;
      if (why) why.push(["State value", peaceValue(s)]);
      const core = coreNation(c, s);
      if (type === "liberate" || type === "liberate_puppet") {
        const to = liberateTo(c, s);
        if (to < 0 || to === v || to === c.loser || !nations[to]) return null;
        if (c.victors.some(x => atWarWith(to, x))) return null; // not for the beaten side's friends
        if (type === "liberate_puppet" && c.victors.includes(to)) return null; // a fellow victor is nobody's subject
        if (type === "liberate") f("Setting a people free", 0.9); else f("A new subject", 1.1);
      } else if (type === "puppet") {
        if (core !== c.loser) return null; // a subject is made of the beaten nation's own land
      } else if (core === v) f("Our own people (core)", 0.25);
      else if (c.victors.includes(core)) f("An ally's home", 3);
      else if (claims.get(v)?.has(i)) f("Our claim", 0.9);
      if (army && army.ctrlOf(i) === v) f("Our armies hold it", 0.95);
      if (isMajor(c.loser)) f("A great power beaten", 0.8);
      const h = peaceHops(c, v, i);
      f(h <= 1 ? "Next to our land" : h === 2 ? "Near our land" : h === 3 ? "Some way off" : h === 4 ? "Far away" : "Very far away", h <= 1 ? 0.8 : h === 2 ? 0.9 : h === 3 ? 1 : h === 4 ? 1.1 : 1.2);
      return peaceValue(s) * k;
    }
    // what a computer victor asks for: its own people, a friend's freed land, its claims, what its armies hold, then nearby
    function peaceWant(c, v, i) {
      const s = stateList[i - 1], core = coreNation(c, s);
      if (core === v) return 4;
      if (democraticVictor(v) && core !== c.loser) return peaceCost(c, v, i, "liberate") !== null ? 2.5 : 0;
      if (claims.get(v)?.has(i)) return 3;
      if (core !== c.loser && canSponsor(v, core)) return 2.5;
      if (army && army.ctrlOf(i) === v) return 2;
      const h = peaceHops(c, v, i);
      return h <= 1 ? 1.5 : h <= 3 ? 0.8 : isMajor(v) ? 0.3 : 0;
    }
    function peacePrefer(c, v, i) {
      const s = stateList[i - 1], core = coreNation(c, s);
      if (core !== c.loser && core !== v && (canSponsor(v, core) || democraticVictor(v))) return "liberate";
      if (core === c.loser && democraticVictor(v) && releaseOf.has(i)) return "liberate"; // set a captive people free
      if (core === c.loser && isMajor(v) && !claims.get(v)?.has(i) &&
          (isMajor(c.loser) || nations[c.loser].ideology !== nations[v].ideology) && peaceHops(c, v, i, true) >= 2)
        return "puppet";
      return "take";
    }
    function canSponsor(v, core) {
      const n = nations[core];
      return n && (allies(v).has(core) || n.exile || (isMajor(v) && !n.states.length));
    }
    // the player's demands for this turn
    function peaceSubmit(demands) { const c = conference; if (!c) return { ok: false, why: "No peace to settle" }; return c.peace.submit(game.player.id, demands); }
    // the human victors still at the table who have not said "ready" this turn (one player: nobody but the player)
    const seatedHumans = c => c.victors.filter(v => !computer(v) && c.peace.victor(v) && !c.peace.victor(v).done);
    const notReady = c => seatedHumans(c).filter(v => !(c.ready || []).includes(v));
    // settle the turn: the computer victors (and anyone the computer plays for now) ask; the last turn signs the peace
    function settleTurn() {
      const c = conference; if (!c) return { ok: false, why: "No peace to settle" };
      delete c.ready;
      const r = c.peace.resolve(computer);
      if (r.finished) finishConference();
      return { ok: true, ...r };
    }
    // this victor's demands are in: the turn is settled once every human victor's are (HOI4: everyone at once)
    function peaceTurn() {
      const c = conference; if (!c) return { ok: false, why: "No peace to settle" };
      const me = game.player.id;
      if (humanSet.size > 1 && seatedHumans(c).includes(me)) {
        if (!(c.ready || []).includes(me)) c.ready = [...(c.ready || []), me].sort((a, b) => a - b);
        const wait = notReady(c);
        if (wait.length) return { ok: true, finished: false, waiting: wait };
      }
      return settleTurn();
    }
    // nobody human left at the table: the computer finishes the conference; else the turn goes on when all are ready
    function peaceGoOn(c) {
      if (!seatedHumans(c).length) { for (let k = 0; k <= Peace.MAX_TURNS && conference === c; k++) settleTurn(); return; }
      if (c.ready && !notReady(c).length) settleTurn();
    }
    // the player signs and leaves: its standing demands hold; the others finish the conference without it
    function peaceLeave() {
      const c = conference; if (!c) return { ok: false, why: "No peace to settle" };
      c.peace.leave(game.player.id);
      if (c.ready) { c.ready = c.ready.filter(v => v !== game.player.id); if (!c.ready.length) delete c.ready; }
      peaceGoOn(c);
      return { ok: true };
    }
    // a new table: every human victor of the old one signs as it stands
    function closeConference() {
      const c = conference; if (!c) return;
      for (const v of c.victors) if (humanSet.has(v) || v === game.player.id) c.peace.leave(v);
      delete c.ready;
      for (let k = 0; k <= Peace.MAX_TURNS && conference === c; k++) settleTurn();
    }
    function finishConference() {
      const c = conference; if (!c) return;
      const loser = nations[c.loser], speaker = !aiPlayer && c.victors.includes(game.player.id) ? game.player.id : c.leader;
      const { take, free, freer, subj, lord, government } = peacePlan(c, c.peace.results());
      for (const [v, list] of take) { for (const s of list) if (s.core === undefined) s.core = c.loser; transferStates(list, v); }
      for (const [to, list] of free) {
        for (const s of list) s.core = to;
        transferStates(list, to);
        const n = nations[to];
        if (n.exile) { n.exile = undefined; announce({ type: "liberated", actor: to, text: "The government of " + n.name + " returns from exile" }); }
        if (subj.has(to)) { alliesChanged(); n.overlord = subj.get(to); const f = factionOf(subj.get(to)); if (f) joinFaction(to, f); }
        followGovernment(to, subj.get(to) ?? freer.get(to)); // HOI4: a liberated country takes its liberator's kind of government
      }
      if (army) army.reconcileEnclaves(c.loser, new Set(c.foes), (a, b) => c.coalitions ? c.coalitions.some(side => side.includes(a) && side.includes(b)) : allies(a).has(b));
      if (loser.states.length && lord !== undefined) { alliesChanged(); loser.overlord = lord; followGovernment(c.loser, lord); const f = factionOf(lord); if (f) joinFaction(c.loser, f); }
      else if (!loser.states.length && c.host >= 0 && nations[c.host].states.length) loser.exile = { host: c.host, states: c.former, cap: c.cap, foes: c.foes };
      const parts = [];
      for (const [v, list] of take) parts.push(list.length + (list.length === 1 ? " state" : " states") + " to " + nations[v].name);
      for (const [to, list] of free) parts.push(list.length + " freed for " + nations[to].name);
      if (lord !== undefined && loser.states.length) parts.push(loser.name + " becomes a subject of " + nations[lord].name);
      // a new government, asked for at the table (after the lord's, which it overrides)
      if (government && loser.states.length && loser.ideology !== government.ideology) {
        applyReward(c.loser, { ideology: government.ideology }); parts.push(loser.name + " gets a " + government.ideology + " government");
      }
      announce({ type: "peace", actor: speaker, target: c.loser, text: "The peace with " + loser.name + " is signed" + (parts.length ? ": " + parts.join("; ") : "") });
      conference = null;
      for (const id of new Set([c.loser, ...c.victors, ...free.keys()])) if (nations[id] && nations[id].states.length) { refreshEffects(id); if (computer(id)) aiProduction(id); }
    }
    // who gets what from these results (finishConference and the screen's preview both read it, so they agree):
    // take: victor -> [state]; free: liberated nation -> [state] (freer: its liberator; subj: its overlord when it was
    // asked for as a subject); lord: the maker of the largest subject, who keeps the rump; government: { victor, ideology }
    function peacePlan(c, results) {
      const push = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
      const take = new Map(), free = new Map(), puppet = new Map(), freer = new Map(), subj = new Map();
      let government = null;
      for (const r of results) {
        if (r.type === "government") { government = r; continue; }
        const s = stateList[r.state - 1]; if (!s || s.owner !== c.loser) continue;
        const to = liberateTo(c, s);
        if ((r.type === "liberate" || r.type === "liberate_puppet") && to >= 0 && nations[to]) {
          push(free, to, s); if (!freer.has(to)) freer.set(to, r.victor);
          if (r.type === "liberate_puppet" && !subj.has(to)) subj.set(to, r.victor);
        }
        else if (r.type === "puppet") push(puppet, r.victor, s);
        else push(take, r.victor, s);
      }
      // the largest subject's maker keeps the rump as its subject; other subject demands are taken outright
      const lord = [...puppet].sort((a, b) => b[1].length - a[1].length)[0]?.[0];
      for (const [v, list] of puppet) if (v !== lord) for (const s of list) push(take, v, s);
      return { take, free, freer, subj, lord, government };
    }
    // the screen's view of the table: the peace as it would be after this round's bids (owner and overlord per state)
    function peacePreview() {
      const c = conference; if (!c) return null;
      const plan = peacePlan(c, c.peace.projected(computer)), out = new Map();
      for (const i of c.states) if (stateList[i - 1].owner === c.loser) out.set(i, { owner: c.loser, overlord: plan.lord ?? nations[c.loser].overlord ?? -1 });
      for (const [v, list] of plan.take) for (const s of list) out.set(s.index, { owner: v, overlord: -1 });
      for (const [to, list] of plan.free) for (const s of list) out.set(s.index, { owner: to, overlord: plan.subj.get(to) ?? -1 });
      return { states: out, lord: plan.lord ?? -1, government: plan.government };
    }
    // this round's bids by state (the computer's as it will make them) and which are contested
    function peaceBoard() { const c = conference; return c ? c.peace.board(computer) : new Map(); }
    // what can be asked for a state: each kind of demand, its price for us, who it is for, and the price's breakdown
    function peaceOptions(i, who = game.player.id) {
      const c = conference; if (!c) return null;
      const P = c.peace, quote = (type, ideology) => {
        const why = [], base = peaceCost(c, who, i, type, ideology, why), price = P.priceFor(who, i, type, ideology);
        if (price === null || base === null) return null;
        const h = P.holders.get(i), n = P.contests.get(i) || 0;
        if (Math.abs(price / Math.max(1e-9, base) - 1) > 0.005) why.push([[n ? "Contested " + n + "x before" : "", h && h.victor !== who ? "another's standing demand" : "", !h && P.turn > 1 ? "Nobody has claimed it: cheaper each round" : ""].filter(Boolean).join(", ") || "Rounded", price / base]);
        return { type, price, why, ...(ideology ? { ideology } : {}) };
      };
      if (i === Peace.GOV) return { government: IDEOLOGIES.map(id => quote("government", id)).filter(Boolean) };
      const s = stateList[i - 1]; if (!s) return null;
      const to = liberateTo(c, s);
      return { take: quote("take"), puppet: quote("puppet"), liberate: quote("liberate"), liberate_puppet: quote("liberate_puppet"), to: to >= 0 && nations[to] ? to : -1 };
    }
    // one-step terms (tests, scripts): ask for these states (and perhaps the rest as a subject) turn after turn as the
    // points come in, then sign and leave; refused at once when they cost more than our whole share of the victory
    // a subject or a liberated country made at the peace takes its maker's government (the Eastern Bloc after 1945:
    // the Soviet Union's subjects turn communist; a democracy's turn democratic) - only a great power imposes it
    function followGovernment(id, maker) {
      const n = nations[id], m = nations[maker];
      if (!n || !m || !n.states.length || !MAJOR_TAGS.has(m.tag) || n.ideology === m.ideology) return;
      applyReward(id, { ideology: m.ideology }); refreshEffects(id);
      announce({ type: "government", actor: id, ideology: m.ideology, text: n.name + " takes a " + m.ideology + " government under " + m.name + "'s eye" });
    }
    function settlePeace({ take = [], puppet = false } = {}) {
      const c = conference; if (!c) return { ok: false, why: "No peace to settle" };
      const me = game.player.id, P = c.peace, v = P.victor(me);
      const wanted = take.map(i => ({ state: i, type: "take" }));
      if (puppet) for (const s of nations[c.loser].states) if (!take.includes(s.index) && coreNation(c, s) === c.loser) wanted.push({ state: s.index, type: "puppet" });
      const total = wanted.reduce((a, d) => a + (P.priceFor(me, d.state, d.type) ?? Infinity), 0);
      if (!v || total > v.total + 0.5) return { ok: false, why: "Those terms are worth " + Math.round(total) + "; your share of the victory is " + (v ? v.total : 0) };
      for (let k = 0; k <= Peace.MAX_TURNS && conference === c; k++) {
        const ask = []; let left = v.wallet;
        for (const d of wanted) {
          const h = P.holders.get(d.state); if (h && h.victor === me && h.type === d.type) continue;
          const p = P.priceFor(me, d.state, d.type); if (p !== null && p <= left) { ask.push(d); left -= p; }
        }
        if (!ask.length && wanted.every(d => { const h = P.holders.get(d.state); return h && h.victor === me; })) break;
        P.submit(me, ask);
        const r = peaceTurn();
        if (r.waiting) return r; // (multiplayer: the other human victors' demands are awaited)
      }
      return conference === c ? peaceLeave() : { ok: true };
    }
    // each month, in Alternate history (HOI4-like): a subject stands in its master's faction (or in none, if the master has none), making
    // peace with that faction first; and a faction left with only its founder for FACTION_ALONE_DAYS is dissolved
    const FACTION_ALONE_DAYS = 180;
    function dissolveFaction(f, why) {
      alliesChanged();
      const k = factions.indexOf(f); if (k >= 0) factions.splice(k, 1);
      announce({ type: "faction", actor: f.leader, faction: f.name, text: "The " + f.name + " is dissolved" + (why ? " - " + why : "") });
    }
    function factionsMonthly() {
      if (historicalAI) return; // Alternate history only: in Historical mode the factions follow history's own script
      for (const n of nations) {
        if (n.overlord === undefined || !nations[n.overlord] || !n.states.length) continue;
        const mf = factionOf(n.overlord), sf = factionOf(n.id);
        if (sf === mf) continue;
        if (sf) { if (sf.leader === n.id) dissolveFaction(sf, "its leader is now a subject of " + nations[n.overlord].name); else { alliesChanged(); sf.members = sf.members.filter(m => m !== n.id); } }
        if (!mf) continue;
        // peace with the master's friends first: the subject leaves any war against them
        for (const w of wars) {
          if (w.attackers.has(n.id) && [...w.defenders].some(x => mf.members.includes(x))) w.attackers.delete(n.id);
          if (w.defenders.has(n.id) && [...w.attackers].some(x => mf.members.includes(x))) w.defenders.delete(n.id);
        }
        joinFaction(n.id, mf);
        if (mf.members.includes(n.id)) announce({ type: "faction", actor: n.id, faction: mf.name, text: n.name + " follows " + nations[n.overlord].name + " into the " + mf.name });
      }
      const today = dayStamp(dateKey(clock.now()));
      for (const f of [...factions]) {
        const alive = f.members.filter(m => nations[m] && (nations[m].states.length || nations[m].exile));
        if (!f.members.includes(f.leader)) { dissolveFaction(f, "its leader has left it"); continue; } // a ghost: led by a nation that is not in it
        if (alive.length > 1 || atWar(f.leader)) { delete f.aloneSince; continue; } // a faction at war stands even alone
        if (f.aloneSince === undefined) f.aloneSince = today;
        else if (today - f.aloneSince >= FACTION_ALONE_DAYS) dissolveFaction(f, "nobody joined it");
      }
    }
    // each month: a government in exile comes home when its allies free its capital; it writes to its friends
    let exileRoll = save && save.rolls ? save.rolls[1] >>> 0 : (seed ^ 0xe7e1e) >>> 0;
    function exiles() {
      for (const n of nations) {
        const ex = n.exile; if (!ex) continue;
        if (!nations[ex.host] || !nations[ex.host].states.length) { n.exile = undefined; continue; }
        const side = allies(ex.host), cap = ex.cap || ex.states[0];
        const beat = new Set(ex.foes || []);
        if ([...beat].some(x => side.has(x))) { n.exile = undefined; continue; } // its conqueror is now the host's ally: nobody left to free it
        if (cap && side.has(army.ctrlOf(cap)) && !beat.has(army.ctrlOf(cap))) {
          const back = ex.states.map(i => stateList[i - 1]).filter(s => s && (side.has(army.ctrlOf(s.index)) && s.owner !== n.id && !side.has(s.owner) || (side.has(s.owner) && s.core === n.id)));
          if (back.length) transferStates(back, n.id);
          const f = factionOf(ex.host); if (f) joinFaction(n.id, f);
          for (const w of wars) { if (w.attackers.has(ex.host)) joinWar(w, w.attackers, n.id); else if (w.defenders.has(ex.host)) joinWar(w, w.defenders, n.id); }
          n.exile = undefined;
          announce({ type: "liberated", actor: n.id, target: ex.host, text: n.name + " is liberated: its government returns from exile" });
          continue;
        }
        exileRoll = (Math.imul(exileRoll, 1664525) + 1013904223) >>> 0;
        if (!aiPlayer && exileRoll / 0x100000000 < 0.2) for (const me of [...humanSet].sort((a, b) => a - b)) if ((allies(me).has(ex.host) || wars.some(w => (w.attackers.has(me) && [...w.defenders].some(x => ex.states.some(i => stateList[i - 1].owner === x))) || (w.defenders.has(me) && [...w.attackers].some(x => ex.states.some(i => stateList[i - 1].owner === x))))))
          announce({ type: "letter", actor: n.id, target: me, purpose: "writing from exile in " + nations[ex.host].name + ", asking them to help free " + (stateList[cap - 1] || {}).name + " and your occupied homeland", text: n.name + "'s government in exile writes to us" });
      }
    }
    if (army) {
      // land changing hands by treaty: control follows; a nation that is gone takes its army with it
      ownerHooks.unshift((moved, toId, prev) => {
        for (const s of moved) army.setOwner(s.index, toId);
        for (const p of new Set(prev)) if (p >= 0 && !nations[p].states.length)
          for (const d of army.divisions.filter(x => x.owner === p)) { for (const h of Object.values(d.eq)) for (const [id, n] of Object.entries(h)) nations[toId].stockpile[id] = (nations[toId].stockpile[id] || 0) + n; army.remove(d, "annexed"); }
        army.tidyPeace();
      });
    }
    // ---- navies: fleets in named seas (navy.js); the army asks them about landings and supply by sea ----
    const navy = Navy && army && pgraph && pgraph.regions && pgraph.regions.length ? Navy.createNavy({ advNavy, nations, G: pgraph, equipById, equipList, canMake, hasTech: (id, t) => !!econ[id]?.researched.has(t), atWarWith, allies, announce, clock, seed,
      mapWidth: map.width, capitalProv: id => { const c = army.capitalNow(id); return c ? army.mainOf(c) : 0; } }) : null;
    if (navy) {
      army.bindNavy(navy);
      army.on("capitulate", (nId, leader, armistice) => {
        if (armistice) return; // Vichy kept the French fleet (scuttled at Toulon, 1942)
        const host = [...allies(nId)].find(id => id !== nId && alive(nations[id]) && atWarWith(id, leader));
        navy.surrender(nId, leader, host ?? -1);
      });
    }
    // ---- weather (weather.js): mud, snow, frost and storms by zone and season ----
    const lonLat = (x, y) => {
      const PJ = map.proj;
      if (PJ) return [PJ.lon0 + x * PJ.sx / map.width, (2.5 * Math.atan(Math.exp((PJ.y0 - y) / PJ.k / 1.25)) - 0.625 * Math.PI) * 180 / Math.PI];
      const k = map.pxPerDeg || map.width / 360; return [x / k - 180, (map.latTop ?? 80) - y / k];
    };
    const weather = Weather && army && pgraph && pgraph.zones && pgraph.zones.length ? Weather.createWeather({ G: pgraph, clock, seed, lonLat }) : null;
    if (weather) army.bindWeather(weather);
    // ---- the air war: wings over land zones and seas (air.js) ----
    // (the army clears its doctrine memo every day, so a new army chief counts from the next day)
    const air = Air && army && pgraph && pgraph.zones && pgraph.zones.length ? Air.createAir({ advAir, nations, G: pgraph, equipById, equipList, canMake, hasTech: (id, t) => !!econ[id]?.researched.has(t), atWarWith, allies, clock, seed,
      states: stateList, mapWidth: map.width, army, navy, weather, capitalProv: id => { const c = army.capitalNow(id); return c ? army.mainOf(c) : 0; }, provCtrl: p => army.provCtrl(p) }) : null;
    if (air) { army.bindAir(air); army.on("capitulate", (nId, leader, armistice) => { if (!armistice) air.surrender(nId); }); }
    const MAJOR_TAGS = new Set(["GER", "SOV", "ENG", "FRA", "ITA", "USA", "JAP"]);
    // ---- diplomacy: opinions, treaties, war goals, proposals (diplomacy.js) ----
    const diplo = Diplomacy ? Diplomacy.createDiplomacy({ nations, factions, wars, guarantees, claims, doAction, joinWar, atWarWith, atWar, allies, factionOf, resources, army, clock,
      announce, transferStates, graph, states: stateList, seed, playerId: () => (aiPlayer ? -1 : game.player.id), isHuman: id => humanSet.has(id), originalOwners,
      dateKey: () => dateKey(clock.now()),
      // the computer plans its own wars where history does not: without the historical AI, and after the world war
      // Under the historical AI the computer keeps to history before September 1945, except against the human player:
      // a player who conquers more than history did makes enemies. After the war only the great powers and communist
      // movements plan wars (a cold war, not a free-for-all).
      canPlanWar: id => computer(id),
      mayTarget: (id, target) => {
        if (!historicalAI) return true;
        if (humanSet.has(target)) return true;
        return dateKey(clock.now()) >= 19450902 && (MAJOR_TAGS.has(nations[id].tag) || nations[id].ideology === "communist");
      } }) : null;
    if (diplo) ownerHooks.push(() => diplo.ownersChanged()); // a neighbour's land changing hands changes who is next door
    if (army && diplo) army.bindDiplomacy((owner, guest) => diplo.access(owner, guest), id => diplo.planTargets(id));
    // once a month a computer government may write to the player: an offer, or an ultimatum
    let letterRoll = save && save.rolls ? save.rolls[2] >>> 0 : (seed ^ 0x1e77e5) >>> 0;
    const LETTER = {
      alliance: (F, P) => ({ title: F.name + " offers an alliance", text: "The government of " + F.fullName + " proposes that " + P.name + " join it as an ally.", picture: "f-handshake", yes: "Accept the alliance", no: "Decline" }),
      nap: (F, P) => ({ title: F.name + " proposes a pact", text: "The government of " + F.fullName + " proposes a non-aggression pact for two years.", picture: "f-dove", yes: "Sign the pact", no: "Decline" }),
      cede: (F, P, lands) => ({ title: "An ultimatum from " + F.name, text: F.fullName + " demands that " + P.name + " hand over " + lands + " - or face war.", picture: "f-swords", yes: "Give in: hand over " + lands, no: "Refuse - let them come" }),
    };
    function letterToPlayer() {
      letterRoll = (Math.imul(letterRoll, 1664525) + 1013904223) >>> 0;
      const p = diplo.proposalFor(game.player.id, letterRoll / 0x100000000);
      if (!p) return;
      const F = nations[p.from], P = game.player;
      const lands = p.type === "cede" ? P.states.filter(s => (claims.get(p.from) || new Set()).has(s.index)).map(s => s.name).slice(0, 4).join(", ") : "";
      const L = LETTER[p.type](F, P, lands);
      fireEvent({ id: "_diplo", proposal: { type: p.type, from: p.from }, title: L.title, text: L.text, picture: L.picture, receiver: P.tag,
        options: [{ text: L.yes, actions: [{ type: "treaty", treaty: p.type, by: F.tag, target: P.tag, yes: true }] },
          { text: L.no, actions: [{ type: "treaty", treaty: p.type, by: F.tag, target: P.tag, yes: false }] }] }, P.id, p.from);
    }
    let warSig = "";
    const warSignature = () => wars.map(w => w.id + ":" + [...w.attackers].join(".") + "/" + [...w.defenders].join(".")).join("|");
    const dayNo0 = d => d.year * 372 + d.month * 31 + d.day;
    function runArmies(date) {
      alliesChanged(); // once a day, in case anything changed sides without saying
      if (!army) return;
      // wars where one side has no one left are over
      for (let i = wars.length - 1; i >= 0; i--) { const w = wars[i]; const live = s => [...s].some(x => nations[x].states.length); if (!live(w.attackers) || !live(w.defenders)) wars.splice(i, 1); }
      const sig = warSignature();
      if (sig !== warSig) { warSig = sig; army.tidyPeace(); }
      if (occ && dayNo0(date) % 7 === 0) occ.weekly();
      if (date.day === 1) { exiles(); factionsMonthly(); }
      army.beginTick(date); // wars are settled for the rest of this step: remember who fights whom
      if (navy) { navy.day(); if (date.day === 1) navy.monthly(id => humanSet.has(id)); }
      if (air) { if (date.day === 1) air.monthly(id => humanSet.has(id)); air.day(); }
      navy?.beginLandPhase();
      if (ai) for (const n of nations) {
        if (n.states.length && computer(n.id) && date.day === 1 + (n.id % 28)) army.aiRecruit(n.id, MAJOR_TAGS.has(n.tag));
      }
      army.day();
      army.beginPlanPhase();
      const dayNo = date.year * 372 + date.month * 31 + date.day;
      for (const n of nations) {
        if (humanSet.has(n.id)) { // the players' generals: divisions handed to the high command, then the armies' orders
          if ((dayNo + n.id) % 2 === 0) { army.aiWar(n.id, 1.3, d => d.auto && !d.army); army.runArmies(n.id); }
          continue;
        }
        if (!n.states.length || !ai) continue;
        if ((dayNo + n.id) % 14 === 0) {
          const targets = upcomingWars(n.id);
          if (targets.length) army.stageBorder(n.id, new Set(targets));
        }
        if ((dayNo + n.id) % 3 === 0) army.aiWar(n.id, 1.3);
      }
      army.endTick();
      navy?.endLandPhase();
    }

    const dayHooks = [];
    let ai = null, statsLog = null; // statsLog: the Statistics screen's monthly history and tallies (never changes the game)
    clock.onDay(date => {
      runHistory(date);
      if (history.length && army) runSpanishSettlement(dateKey(date));
      for (const n of nations) {
        if (ai && computer(n.id)) ai.day(n.id, date);
        runConstruction(n.id);
        runResearch(n.id);
        runFocus(n.id, date.year);
        runProduction(n.id);
        const chores = date.day === 1 + ((n.id * 7) % 28); // each nation on its own day of the month
        if (chores && ai && computer(n.id)) aiProduction(n.id);
        if (chores && ai && computer(n.id)) aiLaws(n.id, date.year);
        if (date.day === 1) growPopulation(n);
        if (date.day === 1 && n.spirits.some(sp => sp.until && sp.until <= dateKey(date))) { // historical spirits run out
          for (const sp of n.spirits.filter(sp => sp.until && sp.until <= dateKey(date)))
            if (n === game.player || humanSet.has(n.id)) announce({ type: "spirit", actor: n.id, text: sp.name + " is over" });
          n.spirits = n.spirits.filter(sp => !sp.until || sp.until > dateKey(date)); refreshEffects(n.id);
        }
        n.politicalPower = Math.min(PP_CAP, n.politicalPower + PP_PER_DAY + econ[n.id].effects.totals.ppPerDay);
      }
      if (diplo && date.day === 1) { diplo.monthly(); for (const id of [...humanSet].sort((a, b) => a - b)) if (id === game.player.id) letterToPlayer(); else asPlayer(id, letterToPlayer); }
      runArmies(date);
      recordFlows();
      if (statsLog && date.day === 1) { statsLog.seeWars(wars, date); statsLog.record(date, Stats.snapshot(game), statsIds()); }
      for (const fn of dayHooks) fn(date);
    });

    // which map a save belongs to: saves refer to nations and states by position
    function mapIdentity(legacy = false) {
      let h = 2166136261;
      const add = str => { for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); };
      for (const n of nations.slice(0, map.nations.length)) {
        const old = map.nations[n.id][2] || map.info?.[n.id]?.tag || tagByName[n.name] || n.name;
        add(n.name + "|" + (legacy ? (old.length === 3 ? old : n.name.slice(0, 3).toUpperCase()) : n.tag) + ";");
      }
      for (const s of stateList) add(s.id + ":" + s.name + ";");
      return (h >>> 0).toString(36) + "-" + map.nations.length + "-" + stateList.length;
    }
    const mapId = mapIdentity();
    if (save && save.mapId && save.mapId !== mapId && save.mapId !== mapIdentity(true))
      throw new Error("This save was made on a different map (" + (save.mapId.includes("-") ? save.mapId.split("-").slice(1).join(" nations, ") + " states" : "?") + "), so it can't be loaded on this one.");

    let carry = 0; // fractional game hours between frames
    const game = {
      clock, nations, states: stateList, player: nations[player], hasIndustry, difficulty, level,
      speed: 1, paused: true,
      popRate, resources, canBuild, build, slotsOf, slotsUsed, queued, fortLevel, fortCap, constructionFactories, buildSpeed,
      techs: techList, techById, startResearch,
      // national focus: the player's (game.focus) and anyone's (focusOf(id)); the path the AI follows
      get focus() { return econ[game.player.id].focus; },
      focusOf: id => econ[id].focus, startFocus,
      // production
      equipmentList: equipList, equipById, canMake, addLine, setLineFactories, switchLine, freeMil, freeDock, isShip, coastalState,
      // armies
      armisticeStatus, resourcesOf: id => resources(id), army, navy, air, weather, graph, capitalOf, diplomacy: diplo, occupation: occ, settlePeace, stateWorth, peaceValue, peaceSubmit, peaceTurn, peaceLeave, peacePreview, peaceBoard, peaceOptions,
      get conference() { return conference; },
      get production() { return econ[game.player.id].production; },
      productionOf: id => econ[id].production,
      removeLine: lineId => { try { return econ[game.player.id].production.remove(lineId); } catch (e) { return false; } },
      laws: LAWS, lawOf, canSetLaw, setLaw, onLaw(fn) { lawHooks.push(fn); },
      // diplomacy and events
      factions, wars, guarantees, claims, factionOf, atWar, atWarWith, allies, doAction, transferStates,
      get pendingEvents() { return humanSet.size > 1 ? pendingEvents.filter(p => p.to === game.player.id) : pendingEvents; },
      answerEvent(i = 0) {
        const k = humanSet.size > 1 ? pendingEvents.findIndex(p => p.to === game.player.id) : 0;
        const p = k < 0 ? null : pendingEvents.splice(k, 1)[0]; if (p) chooseOption(p.ev, game.player.id, p.from, i); return !!p;
      },
      // multiplayer: the nations people play, and a nation handed to the computer (a player away) or back
      get humans() { return [...humanSet].sort((a, b) => a - b); }, isHuman: id => humanSet.has(id),
      setHuman(id, on) {
        id = Number(id); on = !!on; if (!nations[id] || on === humanSet.has(id)) return false;
        if (on) humanSet.add(id);
        if (on) takeOwnTree(id);
        if (!on) { humanSet.delete(id); for (let k = pendingEvents.length - 1; k >= 0; k--) if (pendingEvents[k].to === id) { const p = pendingEvents.splice(k, 1)[0]; chooseOption(p.ev, id, p.from, 0); } }
        refreshEffects(id);
        if (conference && conference.victors.includes(id)) { // a victor handed to the computer asks as the computer does; the turn may go on
          if (conference.ready) { conference.ready = conference.ready.filter(v => v !== id); if (!conference.ready.length) delete conference.ready; }
          if (!on) peaceGoOn(conference);
        }
        return true;
      },
      onDiplomacy(fn) { diploHooks.push(fn); }, onEvent(fn) { eventHooks.push(fn); }, onOwners(fn) { ownerHooks.push(fn); },
      events, pathOf: id => paths[id], historicalAI, historicalFocus, focusTimely, seed,
      cancelFocus: () => econ[game.player.id].focus.cancel(),
      stockReport, setFlowNation, get stats() { return statsLog; }, statsNow: () => Stats ? Stats.snapshot(game) : [], advisers: Advisers, hiredAdvisers, canHire, hireAdviser, dismissAdviser, queueFocus, unqueueFocus, get focusQueue() { return fqOf(game.player.id).slice(); }, onFocusStart(fn) { focusQueueHooks.push(fn); },
      onFocus(fn) { focusHooks.push(fn); },
      // the player's (game.construction / game.research / game.effects) and anyone's (...Of(id))
      get construction() { return econ[game.player.id].construction; },
      get research() { return econ[game.player.id].research; },
      get effects() { return econ[game.player.id].effects; },
      constructionOf: id => econ[id].construction,
      researchOf: id => econ[id].research,
      effectsOf: id => econ[id].effects,
      isResearched: (id, who = game.player.id) => econ[who].researched.has(id),
      excludedBy: id => econ[game.player.id].research.excludedBy(id),
      // equipment researched so far (for Production)
      equipment: (who = game.player.id) => techList.filter(t => t.equipment && econ[who].researched.has(t.id)).map(t => t.equipment),
      cancelResearch: id => econ[game.player.id].research.cancel(id),
      onResearched(fn) { researchHooks.push(fn); },
      onBuilt(fn) { builtHooks.push(fn); },
      // everything that changes during play, as plain data for PPSave
      toSave() {
        if (army) army.dropCaches(); // see army.dropCaches: the game after a save plays on as its loaded copy would
        return {
          start: start.id, mapId, difficulty, historicalAI, ...(historicalAI && ownTree.size ? { ownTrees: [...ownTree].sort((a, b) => a - b) } : {}), historyDone: [...historyDone], seed, aiPlayer: aiPlayer ? 1 : 0, rolls: [eventRoll, exileRoll, letterRoll], custom: difficulty === "custom" ? { player: level.player, ai: level.ai } : 0, date: clock.now(), player: game.player.id, speed: game.speed,
          nations: nations.map((n, i) => ({ pp: n.politicalPower, stability: n.stability, laws: n.laws, name: n.fullName, mapName: n.mapName || 0, color: n.keepColor ? n.color : 0, flag: n.flag || 0, pop: n.popFactor || 1,
            prod: econ[i].production.toSave(), stock: n.stockpile, divSeq: n._divSeq || 0,
            ideology: n.ideology, slots: n.researchSlots, spirits: n.spirits, focus: econ[i].focus.toSave(), acts: n.pendingActions || 0, adv: n.advisers || 0 })),
          states: stateList.map(s => [s.civ || 0, s.mil || 0, s.infra || 0, s.extraSlots || 0, s.manpower || 0, s.core ?? -1, s.dock || 0, null, null, s.stronghold, s.aa || 0, s.airbase || 0, s.hub || 0]), shared: shared ? 1 : 0,
          forts: Object.fromEntries(Object.entries(fortLevels).map(([type, levels]) =>
            [type, [...levels.entries()].filter(([, level]) => level)])),
          construction: econ[game.player.id].construction.list(),
          researched: [...econ[game.player.id].researched],
          researching: econ[game.player.id].research.active(),
          // computer nations: queue, researched (as tech indexes) and laboratories
          owners: stateList.map(s => s.owner), stateOrder: nations.map(n => n.states.map(s => s.index)), // the order matters: sums and ties
          army: army ? army.toSave() : 0, navy: navy ? navy.toSave() : 0, air: air ? air.toSave() : 0, focusQueue: fqOf(game.player.id), ...(humanSet.size !== 1 || !humanSet.has(game.player.id)) && !aiPlayer ? { humans: [...humanSet].sort((a, b) => a - b), focusQueues: Object.fromEntries(Object.entries(focusQueues).filter(([k, q]) => +k !== game.player.id && q.length)) } : {}, occ: occ ? occ.toSave() : 0, conference: conference ? (({ peace, hops, ...meta }) => ({ ...meta, peace: peace.toSave() }))(conference) : null,
          exiles: nations.map(n => n.exile || 0),
          diplomacy: diplo ? diplo.toSave(mpGame) : 0, ...mpGame ? { mpExact: 1 } : {},
          stockLog: { weeks: stockWeeks, made: madeEver, n: flowCount, days: flowDays, ...flowNation !== null ? { who: flowNation } : {} },
          stats: statsLog ? statsLog.toSave() : 0,
          diplo: {
            factions: factions.map(f => ({ ...f, members: [...f.members] })),
            wars: wars.map(w => ({ id: w.id, name: w.name, attackers: [...w.attackers], defenders: [...w.defenders], start: w.start, joined: w.joined ?? null })),
            guarantees: [...guarantees].map(([g, s]) => [g, [...s]]), claims: [...claims].map(([c, s]) => [c, [...s]]),
            overlords: nations.map(n => n.overlord ?? -1),
            pending: pendingEvents.map(p => ({ id: p.ev.id, ev: p.ev.id.startsWith("_") ? p.ev : 0, from: p.from, ...(p.to !== undefined && p.to !== game.player.id ? { to: p.to } : {}) })),
          },
          ai: econ.map((e, i) => i === game.player.id ? 0 : {
            q: e.construction.list().map(p => [p.type, p.stateId, p.progress, p.province ?? null, p.level ?? null]),
            r: [...e.researched].map(id => techList.findIndex(t => t.id === id)).filter(x => x >= 0),
            a: e.research.active().map(a => [techList.findIndex(t => t.id === a.id), a.daysLeft]),
            g: ai ? ai.rngState(i) : 0,
          }),
        };
      },
      serialize() {
        const d = clock.now();
        return Save.serialize(game.toSave(), { nation: game.player.fullName, tag: game.player.tag, date: d, savedAt: Date.now() });
      },
      onDay(fn) { dayHooks.push(fn); },
      setSpeed(s) { game.speed = s === TURBO ? TURBO : Math.max(1, Math.min(SPEEDS.length - 1, s | 0)); },
      setPaused(p) { game.paused = !!p; },
      // advance by real elapsed seconds; returns the whole game hours applied
      step(seconds) {
        if (game.paused) return 0;
        if (game.speed === TURBO) { // testing: as many whole days as fit in ~30 ms of this frame
          const t0 = Date.now(); let h = 0;
          do { clock.advanceHours(24); h += 24; } while (Date.now() - t0 < 30);
          return h;
        }
        carry += Math.min(seconds, 0.25) * SPEEDS[game.speed]; // a long frame (tab switch) never jumps months
        const hours = Math.floor(carry);
        carry -= hours;
        if (hours) clock.advanceHours(hours);
        return hours;
      },
    };
    // ---- the sync layer (src/game/sync.js; docs/sim-worker.md) ----
    // The game run in a Web Worker is the real one; the page keeps a mirror built by the same createGame call and
    // brings it up to date with the rows that changed. syncState() only reads (it drops no caches, unlike toSave),
    // so a watched game plays exactly as an unwatched one.
    // rows are split by how often they change, so a day's patch carries little: a nation's political power moves
    // daily (nv), its stockpile too (nk), the rest of it seldom (n); a focus's progress daily (fc), what is done seldom
    // (fd); a division's place and strength (d) apart from its equipment (q). The dice travel in full patches only.
    const NATION_STATIC = new Set(["id", "states", "researched", "focuses", "ai", "politicalPower", "stability", "warSupport", "popFactor", "stockpile"]);
    // full: every row. Otherwise (a light patch, between full ones) only what moves daily that the screens show at
    // once: the clock, the player's own rows, every division's place and strength, the wars and the control map.
    function syncState({ full = true, aiProduction = false, me = game.player.id } = {}) {
      const rows = {};
      nations.forEach((n, i) => {
        if (!full && i !== me) { rows["nv" + i] = [n.politicalPower, n.stability, n.warSupport, n.popFactor]; return; }
        const row = { si: n.states.map(x => x.index) };
        for (const k in n) if (!NATION_STATIC.has(k) && n[k] !== undefined) row[k] = n[k];
        rows["n" + i] = row;
        rows["nv" + i] = [n.politicalPower, n.stability, n.warSupport, n.popFactor];
        rows["nk" + i] = n.stockpile;
        const e = econ[i], f = e.focus.toSave();
        rows["rr" + i] = [...e.researched];
        rows["ra" + i] = e.research.active();
        rows["fd" + i] = f.done; rows["fc" + i] = f.current;
        rows["ec" + i] = e.construction.list();
        if (i === me || aiProduction) rows["ep" + i] = e.production.toSave();
      });
      if (full) for (const st of stateList) { const row = {}; for (const k in st) { const v = st[k]; if (v === null || typeof v !== "object") row[k] = v; } rows["s" + st.index] = row; }
      rows.pol = {
        factions, wars: wars.map(w => ({ id: w.id, name: w.name, attackers: [...w.attackers], defenders: [...w.defenders], start: w.start, joined: w.joined ?? null })),
        guarantees: [...guarantees].map(([g, x]) => [g, [...x]]), claims: [...claims].map(([c, x]) => [c, [...x]]),
        pending: pendingEvents.map(x => ({ id: x.ev.id, ev: x.ev.id.startsWith("_") || !events[x.ev.id] ? x.ev : 0, from: x.from, to: x.to })), focusQueue: fqOf(me), humans: [...humanSet],
        conference: conference ? (({ peace, hops, ...meta }) => ({ ...meta, peace: peace.toSave() }))(conference) : null,
      };
      if (full) {
        rows.stk = { weeks: stockWeeks, made: madeEver }; rows.stkd = [flowCount, flowDays];
        if (statsLog) rows.sta = statsLog.toSave();
        // what a save of the mirror needs to play on like the real game (the page files one when it closes)
        rows.meta = { hd: [...historyDone], rolls: [eventRoll, exileRoll, letterRoll], ai: ai ? nations.map((n, i) => ai.rngState(i)) : 0 };
        if (diplo) rows.dip = diplo.toSave();
        if (occ) rows.occ = occ.toSave();
        if (navy) rows.nav = navy.toSave();
        if (air) rows.air = air.toSave();
      }
      const A = army ? army.syncRows() : null;
      if (A) {
        rows.am = A.misc; rows.order = A.divs.map(d => d.id);
        for (const d of A.divs) { const r = A.row(d, full || d.owner === me); if (r[11]) rows["q" + d.id] = r[11]; r[11] = 0; rows["d" + d.id] = r; }
      }
      return { t: clock.now(), rows, arrays: { ctrl: A ? A.ctrl : null, fort: fortLevels.fort, cfort: fortLevels.coastalFort } };
    }
    // a mirror: take the changed rows (parsed) and array entries ({ name: [index, value, ...] })
    function applySync(t, rows, arrays = {}) {
      if (t) clock.set(t);
      const keys = Object.keys(rows), effects = new Set(), owners = [];
      const each = (kind, fn) => { for (const k of keys) { const m = /^([a-z]+)(\d*)$/.exec(k); if (m && m[1] === kind) fn(rows[k], m[2] === "" ? -1 : +m[2]); } };
      each("n", (v, i) => {
        const n = nations[i]; if (!n) return;
        for (const k of Object.keys(n)) if (!NATION_STATIC.has(k) && !(k in v)) n[k] = undefined;
        for (const k in v) if (k !== "si") n[k] = v[k];
        n.states = v.si.map(x => stateList[x - 1]).filter(Boolean);
        econ[i].research.setSlots(n.researchSlots); effects.add(i);
      });
      each("nv", (v, i) => { const n = nations[i]; if (n) [n.politicalPower, n.stability, n.warSupport, n.popFactor] = v; });
      each("nk", (v, i) => { if (nations[i]) nations[i].stockpile = v; });
      each("s", (v, i) => { const st = stateList[i - 1]; if (!st) return; if (st.owner !== v.owner) owners.push(i); Object.assign(st, v); });
      each("rr", (v, i) => {
        const e = econ[i], active = rows["ra" + i] || e.research.active();
        e.researched = new Set(v);
        e.research = Research.createResearch({ techs: techList, slots: nations[i].researchSlots, researched: v });
        e.research.loadActive(active); effects.add(i);
      });
      each("ra", (v, i) => { if (!rows["rr" + i]) econ[i].research.loadActive(v); });
      for (const h of rows.pol?.humans || []) if (!humanSet.has(h)) takeOwnTree(h); // before the focus rows: they are that tree's
      for (const i of new Set(keys.filter(k => /^f[dc]\d/.test(k)).map(k => +k.slice(2)))) {
        const F = econ[i].focus, cur = F.current;
        F.load({ done: rows["fd" + i] || F.doneList(), current: "fc" + i in rows ? rows["fc" + i] : cur ? [cur.id, cur.daysLeft] : 0 });
        if (rows["fd" + i]) effects.add(i);
      }
      each("ec", (v, i) => restoreConstruction(i, v));
      each("ep", (v, i) => { try { econ[i].production.load(v); } catch (e) { /* a line this copy can't hold: the next full sync brings it */ } });
      if (rows.pol) {
        const d = rows.pol;
        factions.splice(0, factions.length, ...d.factions);
        wars.splice(0, wars.length, ...d.wars.map(w => ({ ...w, attackers: new Set(w.attackers), defenders: new Set(w.defenders) })));
        guarantees.clear(); for (const [g, x] of d.guarantees) guarantees.set(g, new Set(x));
        claims.clear(); for (const [c, x] of d.claims) claims.set(c, new Set(x));
        pendingEvents.splice(0, pendingEvents.length, ...d.pending.map(x => ({ ev: x.ev || events[x.id], from: x.from, to: x.to ?? player })).filter(x => x.ev));
        focusQueues[game.player.id] = d.focusQueue.slice();
        if (d.humans) { humanSet.clear(); for (const h of d.humans) humanSet.add(h); }
        if (!d.conference) conference = null;
        else { const { peace, ...meta } = d.conference; conference = meta; openConference(conference, peace); }
        warSig = warSignature();
      }
      if (rows.stk) { stockWeeks = rows.stk.weeks; madeEver = rows.stk.made; }
      if (rows.stkd) { flowCount = rows.stkd[0]; flowDays.splice(0, flowDays.length, ...rows.stkd[1]); }
      if (rows.sta && Stats) statsLog = Stats.createHistory(rows.sta);
      if (rows.meta) {
        historyDone.clear(); for (const k of rows.meta.hd) historyDone.add(k);
        [eventRoll, exileRoll, letterRoll] = rows.meta.rolls;
        if (ai && rows.meta.ai) rows.meta.ai.forEach((g, i) => { if (g) ai.setRngState(i, g); });
      }
      if (rows.dip && diplo) diplo.reload(rows.dip);
      if (rows.occ && occ) occ.load(rows.occ);
      if (rows.nav && navy) navy.load(rows.nav);
      if (rows.air && air) air.load(rows.air, true);
      for (const [name, type] of [["fort", "fort"], ["cfort", "coastalFort"]]) { const a = arrays[name]; if (a) for (let k = 0; k < a.length; k += 2) fortLevels[type][a[k]] = a[k + 1]; }
      if (army) {
        const divs = [], gone = [];
        const num = k => k[1] >= "0" && k[1] <= "9";
        for (const k of keys) if (k[0] === "d" && num(k)) { const r = rows[k].slice(); r[11] = rows["q" + k.slice(1)] ?? army.equipmentRows(+k.slice(1)); divs.push(r); }
        for (const k of keys) if (k[0] === "q" && num(k) && !rows["d" + k.slice(1)]) army.setEquipmentRows(+k.slice(1), rows[k]);
        if (rows.order) { const live = new Set(rows.order); for (const d of army.divisions) if (!live.has(d.id)) gone.push(d.id); }
        army.applySync({ misc: rows.am, ctrl: arrays.ctrl, divs, gone, order: rows.order, owners });
      }
      alliesChanged();
      for (const i of effects) refreshEffects(i);
      return { owners };
    }
    game.syncState = syncState;
    game.applySync = applySync;
    if (save) {
      save.nations.forEach((v, i) => {
        const n = nations[i]; if (!n) return;
        n.politicalPower = v.pp; n.stability = v.stability; n.laws = v.laws;
        if (v.ideology) n.ideology = v.ideology;
        if (v.name) n.fullName = v.name;
        if (v.mapName) n.mapName = v.mapName;
        if (v.color) { n.color = v.color; n.keepColor = true; }
        if (v.flag) n.flag = v.flag;
        if (v.pop) n.popFactor = v.pop;
        if (v.prod) { try { econ[i].production.load(v.prod); } catch (e) { /* an older save: no lines */ } }
        if (v.stock) n.stockpile = v.stock;
        if (v.slots) n.researchSlots = v.slots;
        if (v.spirits) n.spirits = v.spirits;
        if (v.focus) econ[i].focus.load(v.focus);
        if (v.acts) n.pendingActions = v.acts;
        if (v.adv) n.advisers = v.adv;
        econ[i].research.setSlots(n.researchSlots);
        refreshEffects(i);
      });
      // a save from before factories were shared out holds only what was built in play: add it to the shares
      const add = shared && !save.shared;
      save.states.forEach(([c, m, inf, extra, pop, core, dock, fort, coastalFort, stronghold, aa, airbase, hub], i) => {
        const st = stateList[i]; if (!st) return;
        st.civ = add ? st.civ + c : c; st.mil = add ? st.mil + m : m; st.infra = add ? Math.max(st.infra, inf) : inf;
        if (extra) st.extraSlots = extra;
        if (pop && !add) st.manpower = pop;
        if (core >= 0) st.core = core;
        if (dock !== undefined) st.dock = dock;
        st.stronghold = stronghold ?? st.stronghold;
        st.aa = aa || 0; st.airbase = airbase || 0; st.hub = hub || 0;
        if (!save.forts) {
          if (fort != null && fortPositions(st, "fort", true).length) setStateFort(st, "fort", fort, true);
          else if (fort != null) setStateFort(st, "fort", fort, false);
          if (coastalFort != null) setStateFort(st, "coastalFort", coastalFort, true);
        }
      });
      if (save.forts) for (const [type, levels] of Object.entries(fortLevels)) {
        levels.fill(0);
        for (const [p, level] of save.forts[type] || []) levels[p] = level;
      }
      const restore = (who, researched, active) => {
        const e = econ[who];
        e.researched = new Set(researched);
        e.research = Research.createResearch({ techs: techList, slots: nations[who].researchSlots, researched });
        e.research.loadActive(active);
        refreshEffects(who);
      };
      restoreConstruction(player, save.construction || []);
      if (save.researched) restore(player, save.researched, save.researching);
      (save.ai || []).forEach((a, i) => {
        if (!a || !econ[i] || i === player) return;
        restoreConstruction(i, a.q.map(([type, stateId, progress, province, level], k) => ({ id: k + 1, type, stateId, progress, province, level })));
        restore(i, a.r.map(x => techList[x] && techList[x].id).filter(Boolean),
          a.a.map(([x, daysLeft]) => ({ id: techList[x] && techList[x].id, daysLeft })).filter(x => x.id));
      });
      if (save.owners) {
        for (const n of nations) n.states = [];
        save.owners.forEach((o, i) => { const st = stateList[i]; if (!st) return; st.owner = o; if (nations[o]) nations[o].states.push(st); });
        (save.stateOrder || []).forEach((order, id) => { // each nation's states in the order it gained them
          const n = nations[id]; if (!n || !Array.isArray(order) || order.length !== n.states.length) return;
          const at = new Map(order.map((index, k) => [index, k]));
          if (n.states.every(s => at.has(s.index))) n.states.sort((a, b) => at.get(a.index) - at.get(b.index));
        });
      }
      if (save.diplo) {
        const d = save.diplo;
        factions.push(...(d.factions || []));
        wars.push(...(d.wars || []).map(w => ({ ...w, attackers: new Set(w.attackers), defenders: new Set(w.defenders) })));
        for (const [g, s] of d.guarantees || []) guarantees.set(g, new Set(s));
        for (const [c, s] of d.claims || []) claims.set(c, new Set(s));
        (d.overlords || []).forEach((o, i) => { if (o >= 0 && nations[i]) nations[i].overlord = o; });
        alliesChanged();
        for (const p of d.pending || []) { const ev = p.ev || events[p.id]; if (ev) pendingEvents.push({ ev, from: p.from, to: p.to ?? player }); }
      }
      if (save.speed) game.speed = save.speed;
      if (army && save.army) { army.load(save.army); warSig = warSignature(); }
      if (navy) { if (save.navy) navy.load(save.navy); else navy.deploy1936(); } // a save from before navies: the 1936 fleets
      if (air) { if (save.air) air.load(save.air); else air.deploy1936(); }
      if (occ && save.occ) occ.load(save.occ);
      if (save.focusQueue) focusQueues[player] = save.focusQueue.slice();
      for (const [k, q] of Object.entries(save.focusQueues || {})) focusQueues[k] = q.slice();
      if (save.stockLog) { if (save.stockLog.who !== undefined) flowNation = save.stockLog.who; stockWeeks = save.stockLog.weeks || []; madeEver = save.stockLog.made || {}; flowCount = save.stockLog.n || 0; flowDays.splice(0, flowDays.length, ...(save.stockLog.days || [])); }
      if (save.conference && save.conference.peace) { const { peace, ...meta } = save.conference; conference = meta; openConference(conference, peace); } // (an old one-step conference is dropped)
      (save.exiles || []).forEach((e, i) => { if (e && nations[i]) nations[i].exile = e; });
      if (diplo && save.diplomacy) diplo.load(save.diplomacy);
    }
    ai = AI ? AI.createAI(game) : null;
    // 1936: every nation's armament works are already producing (as in HOI4); the player can change it all
    if (!save) for (const sf of start.factions || []) { // the factions standing at the start date
      const lead = tagged(sf.leader); if (!alive(lead) || factionOf(lead.id)) continue;
      const f = { id: factions.length + 1, name: sf.name, leader: lead.id, members: [lead.id] }; factions.push(f);
      for (const t of sf.members || []) { const m = tagged(t); if (alive(m) && !factionOf(m.id)) f.members.push(m.id); }
      alliesChanged();
    }
    if (!save) for (const n of nations) if (n.states.length) aiProduction(n.id);
    if (army && !save) { army.deploy1936((start.oob && { nations: start.oob }) || (OOB && OOB[start.id] && { nations: OOB[start.id] })); warSig = warSignature(); }
    if (navy && !save) navy.deploy1936();
    if (air && !save) air.deploy1936();
    if (ai && save && save.ai) save.ai.forEach((a, i) => { if (a && a.g) ai.setRngState(i, a.g); });
    if (Stats) { // the Statistics screen: a month-by-month history, and what the rules don't count themselves
      statsLog = Stats.createHistory(save && save.stats);
      if (army) army.on("division", (d, how) => { if (how === "destroyed") statsLog.divisionLost(d.owner); });
      if (navy) for (const type of ["battle", "airsunk"]) navy.on(type, e => statsLog.shipsSunk(e.sunk));
      ownerHooks.push((moved, toId, prev) => statsLog.statesMoved(moved, toId, prev));
      if (!statsLog.samples.length) { statsLog.seeWars(wars, clock.now()); statsLog.record(clock.now(), Stats.snapshot(game), statsIds()); }
    }
    return game;
  }

  // a game from a save string: { game } or throws with a readable message
  function loadGame(text, { map, states, starts, estimate, focusData, world = null, graph = null, pgraph = null }) {
    const { meta, state } = Save.deserialize(text);
    const start = starts[state.start];
    if (!start) throw new Error("This save needs start date " + state.start + ", which this version doesn't have.");
    const game = createGame({ map, states, start: { ...start, date: state.date }, player: state.player, estimate, save: state, difficulty: state.difficulty, custom: state.custom || null,
      historicalAI: state.historicalAI !== false, seed: state.seed ?? 1, aiPlayer: !!state.aiPlayer, world, graph, pgraph, ...(focusData ? { focusData } : {}) });
    return { game, meta };
  }

  const api = { createGame, loadGame, SPEEDS, TURBO, CONSCRIPTION, CONSUMER, LAWS, DIFFICULTY, CUSTOM_LIMITS, cleanCustom, SLOTS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPGame = api;
})(typeof window !== "undefined" ? window : globalThis);
