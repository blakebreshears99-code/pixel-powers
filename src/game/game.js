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
  const FocusData = node ? require("./focusData.js") : root.PP_FOCUS;

  // building slots per state type (civ + mil factories share them), as in HOI4's state categories
  const SLOTS = { wasteland: 0, enclave: 0, tiny_island: 0, small_island: 1, pastoral: 1, rural: 2, town: 4,
    large_town: 5, city: 6, large_city: 8, metropolis: 10, megalopolis: 12 };
  const MAX_INFRA = 5;

  // game hours per real second at speeds 0 (paused) .. 3
  const SPEEDS = [0, 6, 24, 96];
  // share of the population that can be recruited, by conscription law
  const CONSCRIPTION = { volunteer: 0.015, limited: 0.025, extensive: 0.05, service: 0.08 };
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
      { icon: "l-volunteer", key: "volunteer", name: "Volunteer Army", cost: 0, rate: 0.015, modifiers: { civOutput: 0.05, stability: 0.05 }, text: "Only those who sign up serve. Workers stay at the bench and nobody complains." },
      { icon: "l-limited", key: "limited", name: "Limited Draft", cost: 100, rate: 0.025, modifiers: { civOutput: 0.02 }, text: "Young men are called up by lot for short terms." },
      { icon: "l-extensive", key: "extensive", name: "Extensive Draft", cost: 150, rate: 0.05, modifiers: { civOutput: -0.05, stability: -0.03 }, text: "Most men of military age serve. Workshops feel the loss." },
      { icon: "l-service", key: "service", name: "Universal Service", cost: 200, rate: 0.08, modifiers: { civOutput: -0.1, stability: -0.08 }, text: "Every able man is liable for service, for as long as needed. Five times the soldiers of a volunteer army." },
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
    historicalAI = true, seed = Math.floor(Math.random() * 0x7fffffff), focusData = FocusData }) {
    if (!DIFFICULTY[difficulty] && difficulty !== "custom") difficulty = "regular";
    const level = difficulty === "custom" ? cleanCustom(custom) : DIFFICULTY[difficulty];
    const clock = Clock.createClock(start.date);
    const tagByName = {};
    for (const [t, v] of Object.entries(start.nations || {})) if (v.name) tagByName[v.name] = t;
    const nations = map.nations.map(([name, color, tag], i) => {
      const info = (map.info && map.info[i]) || {};
      const key = tag || info.tag || tagByName[name] || name;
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
        spirits: [...(s.spirits || (focusData && focusData.spirits && focusData.spirits[key]) || [])],
        states: [],
      };
    });
    const byKey = new Map();
    nations.forEach(n => { byKey.set(n.name, n); byKey.set(n.tag, n); });
    const stateList = states.map((st, i) => {
      const owner = byKey.get(st.owner);
      const out = { ...st, index: i + 1, owner: owner ? owner.id : -1 };
      if (owner) owner.states.push(out);
      return out;
    });
    const hasIndustry = stateList.some(s => s.civ || s.mil);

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
    // ---- national focus: every nation has its own tree (or the generic one) ----
    const trees = (focusData && focusData.trees) || {};
    const treeOf = n => trees[n.tag] || trees.GENERIC || [];
    econ.forEach((e, i) => { e.focus = Focus.createFocus(treeOf(nations[i])); });
    function refreshEffects(id) {
      const e = econ[id];
      const d = level, human = id === player && !aiPlayer;
      e.effects = Mods.collect([...e.researched].map(t => techById.get(t)).filter(Boolean).map(t => ({ id: t.name, modifiers: t.modifiers || {} }))
        .concat(e.focus ? e.focus.doneList().map(f => e.focus.byId.get(f)).filter(f => f && f.modifiers).map(f => ({ id: f.name, modifiers: f.modifiers })) : [])
        .concat(nations[id].spirits.map(sp => ({ id: sp.name, modifiers: sp.modifiers || {} })))
        .concat(Object.entries(nations[id].laws).map(([c, k]) => lawOf(c, k)).filter(l => l && Object.keys(l.modifiers).length).map(l => ({ id: l.name, modifiers: l.modifiers })))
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
      if (who === game.player.id) for (const id of done) for (const fn of researchHooks) fn(techById.get(id));
    }

    function resources(id) {
      const n = nations[id];
      let civ = 0, mil = 0, population = 0;
      if (hasIndustry) for (const s of n.states) { civ += s.civ; mil += s.mil; population += s.manpower; }
      else if (estimate) {
        ({ civ, mil, population } = estimate(id));
        for (const s of n.states) { civ += s.civ; mil += s.mil; } // factories built during the game
      }
      const rate = ((lawOf("conscription", n.laws.conscription) || {}).rate ?? CONSCRIPTION.volunteer) + econ[id].effects.totals.manpowerRate;
      const stability = Math.min(1, Math.max(0, n.stability + econ[id].effects.totals.stability));
      return { civ, mil, population, manpower: Math.round(population * rate), politicalPower: n.politicalPower, stability };
    }

    // ---- construction: one queue per nation ----
    const slotsOf = s => (s.category in SLOTS ? SLOTS[s.category] : 4) + (s.extraSlots || 0);
    const queued = (s, type) => s.owner < 0 ? 0 : econ[s.owner].construction.count(s.index, type);
    // civil factories free for construction: minus consumer goods (economy law), plus research bonuses
    function constructionFactories(id) {
      const civ = resources(id).civ, n = nations[id];
      const free = Math.max(0, Math.round(civ * (1 - ((lawOf("economy", n.laws.economy) || {}).consumer ?? CONSUMER.civilian))));
      return Math.round(free * (1 + econ[id].effects.totals.civOutput));
    }
    // construction speed per building type (1 = normal): economy laws favour civil or military works
    function buildSpeed(who) {
      const t = econ[who].effects.totals;
      return { civ: Math.max(0.1, 1 + t.civBuild), mil: Math.max(0.1, 1 + t.milBuild), infra: 1 };
    }
    // why a state can't take a building of this type, or null when it can
    function canBuild(type, index, who = game.player.id) {
      const s = stateList[index - 1];
      if (!s || s.owner !== who) return "Not your territory";
      if (type === "infra") return s.infra + queued(s, "infra") >= MAX_INFRA ? "Infrastructure is at maximum" : null;
      if (type !== "civ" && type !== "mil") return "Unknown building";
      const used = s.civ + s.mil + queued(s, "civ") + queued(s, "mil");
      return used >= slotsOf(s) ? "No free building slots" : null;
    }
    function build(type, index, who = game.player.id) {
      const why = canBuild(type, index, who);
      if (why) return { ok: false, why };
      return { ok: true, project: econ[who].construction.add(type, index) };
    }
    const builtHooks = [];
    function runConstruction(who) {
      const q = econ[who].construction;
      if (!q.size()) return;
      const done = q.dailyTick(constructionFactories(who), buildSpeed(who));
      for (const d of done) {
        const s = stateList[d.stateId - 1];
        if (!s || s.owner !== who) continue;
        if (d.type === "infra") s.infra = Math.min(MAX_INFRA, (s.infra || 0) + 1); else s[d.type] = (s[d.type] || 0) + 1;
        if (who === game.player.id) for (const fn of builtHooks) fn(d, s);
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
        const room = n.states.filter(x => slotsOf(x) - x.civ - x.mil - queued(x, "civ") - queued(x, "mil") > 0)
          .sort((a, b) => (b.infra || 0) - (a.infra || 0) || b.civ + b.mil - a.civ - a.mil || a.index - b.index);
        // no room anywhere: the biggest state gets an extra building slot for it (as HOI4's focuses do)
        let s = room[0];
        if (!s) { s = [...n.states].sort((a, b) => slotsOf(b) - slotsOf(a) || a.index - b.index)[0]; if (s) s.extraSlots = (s.extraSlots || 0) + 1; }
        if (s) s[type] = (s[type] || 0) + 1;
      }
    }
    function applyFocus(who, f) {
      const n = nations[who], e = econ[who], r = f.reward || {};
      for (const type of ["civ", "mil", "infra"]) if (r[type]) placeBuildings(n, type, r[type]);
      if (r.researchSlot) { n.researchSlots += r.researchSlot; e.research.setSlots(n.researchSlots); }
      if (r.spirit && !n.spirits.some(s => s.id === r.spirit.id)) n.spirits.push(r.spirit);
      if (r.removeSpirit) n.spirits = n.spirits.filter(s => s.id !== r.removeSpirit);
      if (r.ideology) n.ideology = r.ideology;
      for (const t of r.tech || []) if (e.research.grant(t)) e.researched.add(t);
      // diplomacy (war, annexation, factions...) arrives with the diplomacy phase: kept so it can act then
      if (f.actions) (n.pendingActions = n.pendingActions || []).push(...f.actions.map(a => ({ ...a, focus: f.id })));
      refreshEffects(who);
      for (const fn of focusHooks) fn(n, f);
    }
    function runFocus(who, year) {
      const f = econ[who].focus.dailyTick(year);
      if (f) applyFocus(who, f);
    }
    // change a law: costs political power; returns { ok } or { ok: false, why }
    function canSetLaw(cat, key, who = game.player.id) {
      const n = nations[who], law = lawOf(cat, key);
      if (!law) return "Unknown law";
      if (n.laws[cat] === key) return "Already in force";
      if (n.politicalPower < law.cost) return "Needs " + law.cost + " political power (you have " + Math.floor(n.politicalPower) + ")";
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
    const lawHooks = [];
    // computer nations: one step toward their target law when they can pay for it (checked monthly)
    function aiLaws(who, year) {
      const n = nations[who], t = lawTargets(n, year);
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
      if (st !== "open") return { ok: false, why: st === "excluded" ? "Ruled out by " + fs.byId.get(fs.excludedBy(id)).name : st === "locked" ? "Needs " + fs.missing(id).map(x => fs.byId.get(x).name).join(" / ") : "Not available" };
      fs.start(id);
      return { ok: true };
    }
    // the political path each computer nation follows this game: history, or (when allowed) sometimes another
    const aiPlans = (focusData && focusData.ai) || {};
    function pathOf(who) {
      const n = nations[who], tag = trees[n.tag] ? n.tag : "GENERIC", plan = aiPlans[tag] || {};
      if (tag === "GENERIC") return { path: ["fascist", "democratic", "communist", "nonaligned"].includes(n.ideology) ? n.ideology : "nonaligned", plan, historical: true };
      if (historicalAI || !plan.alternatives) return { path: plan.historical, plan, historical: true };
      let r = (Math.imul(seed ^ (who * 2654435761), 1597334677) >>> 0) / 0x100000000;
      for (const [p, w] of Object.entries(plan.alternatives)) { if (r < w * 0.5) return { path: p, plan, historical: false }; r -= w * 0.5; }
      return { path: plan.historical, plan, historical: true };
    }
    const paths = nations.map(n => pathOf(n.id));

    const dayHooks = [];
    let ai = null;
    clock.onDay(date => {
      for (const n of nations) {
        if (ai && (n !== game.player || aiPlayer)) ai.day(n.id, date);
        runConstruction(n.id);
        runResearch(n.id);
        runFocus(n.id, date.year);
        if (date.day === 1 && ai && (n !== game.player || aiPlayer)) aiLaws(n.id, date.year);
        n.politicalPower = Math.min(PP_CAP, n.politicalPower + PP_PER_DAY + econ[n.id].effects.totals.ppPerDay);
      }
      for (const fn of dayHooks) fn(date);
    });

    // which map a save belongs to: saves refer to nations and states by position
    const mapId = (() => {
      let h = 2166136261;
      const add = str => { for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); };
      for (const n of nations) add(n.name + "|" + n.tag + ";");
      for (const s of stateList) add(s.id + ":" + s.name + ";");
      return (h >>> 0).toString(36) + "-" + nations.length + "-" + stateList.length;
    })();
    if (save && save.mapId && save.mapId !== mapId)
      throw new Error("This save was made on a different map (" + (save.mapId.includes("-") ? save.mapId.split("-").slice(1).join(" nations, ") + " states" : "?") + "), so it can't be loaded on this one.");

    let carry = 0; // fractional game hours between frames
    const game = {
      clock, nations, states: stateList, player: nations[player], hasIndustry, difficulty, level,
      speed: 1, paused: true,
      resources, canBuild, build, slotsOf, queued, constructionFactories, buildSpeed,
      techs: techList, techById, startResearch,
      // national focus: the player's (game.focus) and anyone's (focusOf(id)); the path the AI follows
      get focus() { return econ[game.player.id].focus; },
      focusOf: id => econ[id].focus, startFocus,
      laws: LAWS, lawOf, canSetLaw, setLaw, onLaw(fn) { lawHooks.push(fn); }, pathOf: id => paths[id], historicalAI, seed,
      cancelFocus: () => econ[game.player.id].focus.cancel(),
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
        return {
          start: start.id, mapId, difficulty, historicalAI, seed, custom: difficulty === "custom" ? { player: level.player, ai: level.ai } : 0, date: clock.now(), player: game.player.id, speed: game.speed,
          nations: nations.map((n, i) => ({ pp: n.politicalPower, stability: n.stability, laws: n.laws,
            ideology: n.ideology, slots: n.researchSlots, spirits: n.spirits, focus: econ[i].focus.toSave(), acts: n.pendingActions || 0 })),
          states: stateList.map(s => s.extraSlots ? [s.civ || 0, s.mil || 0, s.infra || 0, s.extraSlots] : [s.civ || 0, s.mil || 0, s.infra || 0]),
          construction: econ[game.player.id].construction.list(),
          researched: [...econ[game.player.id].researched],
          researching: econ[game.player.id].research.active(),
          // computer nations: queue, researched (as tech indexes) and laboratories
          ai: econ.map((e, i) => i === game.player.id ? 0 : {
            q: e.construction.list().map(p => [p.type, p.stateId, p.progress]),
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
      setSpeed(s) { game.speed = Math.max(1, Math.min(3, s | 0)); },
      setPaused(p) { game.paused = !!p; },
      // advance by real elapsed seconds; returns the whole game hours applied
      step(seconds) {
        if (game.paused) return 0;
        carry += Math.min(seconds, 0.25) * SPEEDS[game.speed]; // a long frame (tab switch) never jumps months
        const hours = Math.floor(carry);
        carry -= hours;
        if (hours) clock.advanceHours(hours);
        return hours;
      },
    };
    if (save) {
      save.nations.forEach((v, i) => {
        const n = nations[i]; if (!n) return;
        n.politicalPower = v.pp; n.stability = v.stability; n.laws = v.laws;
        if (v.ideology) n.ideology = v.ideology;
        if (v.slots) n.researchSlots = v.slots;
        if (v.spirits) n.spirits = v.spirits;
        if (v.focus) econ[i].focus.load(v.focus);
        if (v.acts) n.pendingActions = v.acts;
        econ[i].research.setSlots(n.researchSlots);
        refreshEffects(i);
      });
      save.states.forEach(([c, m, inf, extra], i) => { const st = stateList[i]; if (!st) return; st.civ = c; st.mil = m; st.infra = inf; if (extra) st.extraSlots = extra; });
      const restore = (who, researched, active) => {
        const e = econ[who];
        e.researched = new Set(researched);
        e.research = Research.createResearch({ techs: techList, slots: nations[who].researchSlots, researched });
        e.research.loadActive(active);
        refreshEffects(who);
      };
      econ[player].construction.load(save.construction || []);
      if (save.researched) restore(player, save.researched, save.researching);
      (save.ai || []).forEach((a, i) => {
        if (!a || !econ[i] || i === player) return;
        econ[i].construction.load(a.q.map(([type, stateId, progress], k) => ({ id: k + 1, type, stateId, progress })));
        restore(i, a.r.map(x => techList[x] && techList[x].id).filter(Boolean),
          a.a.map(([x, daysLeft]) => ({ id: techList[x] && techList[x].id, daysLeft })).filter(x => x.id));
      });
      if (save.speed) game.speed = save.speed;
    }
    ai = AI ? AI.createAI(game) : null;
    if (ai && save && save.ai) save.ai.forEach((a, i) => { if (a && a.g) ai.setRngState(i, a.g); });
    return game;
  }

  // a game from a save string: { game } or throws with a readable message
  function loadGame(text, { map, states, starts, estimate, focusData }) {
    const { meta, state } = Save.deserialize(text);
    const start = starts[state.start];
    if (!start) throw new Error("This save needs start date " + state.start + ", which this version doesn't have.");
    const game = createGame({ map, states, start: { ...start, date: state.date }, player: state.player, estimate, save: state, difficulty: state.difficulty, custom: state.custom || null,
      historicalAI: state.historicalAI !== false, seed: state.seed || 1, ...(focusData ? { focusData } : {}) });
    return { game, meta };
  }

  const api = { createGame, loadGame, SPEEDS, CONSCRIPTION, CONSUMER, LAWS, DIFFICULTY, CUSTOM_LIMITS, cleanCustom, SLOTS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPGame = api;
})(typeof window !== "undefined" ? window : globalThis);
