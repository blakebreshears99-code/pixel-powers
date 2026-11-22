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

  // building slots per state type (civ + mil factories share them), as in HOI4's state categories
  const SLOTS = { wasteland: 0, enclave: 0, tiny_island: 0, small_island: 1, pastoral: 1, rural: 2, town: 4,
    large_town: 5, city: 6, large_city: 8, metropolis: 10, megalopolis: 12 };
  const MAX_INFRA = 5;

  // game hours per real second at speeds 0 (paused) .. 3
  const SPEEDS = [0, 6, 24, 96];
  // share of the population that can be recruited, by conscription law
  const CONSCRIPTION = { volunteer: 0.015, limited: 0.025, extensive: 0.05, service: 0.08 };
  const PP_PER_DAY = 2, PP_CAP = 999;

  /**
   * map:    WORLDMAP (nations [name, colour, tag?], info[] with 1936 politics when imported from HOI4)
   * states: WORLDSTATES.states ({ id, name, owner (tag or name), manpower, civ, mil, infra, ... })
   * start:  start data ({ date, defaultLaws, nations: { TAG or name: overrides } })
   * player: index into map.nations
   * estimate(id): fallback { civ, mil, manpower } for maps without state industry data
   */
  function createGame({ map, states, start, player, estimate, save, techs = TechData && TechData.TECHS }) {
    const clock = Clock.createClock(start.date);
    const nations = map.nations.map(([name, color, tag], i) => {
      const info = (map.info && map.info[i]) || {};
      const key = tag || info.tag || name;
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
        laws: { ...start.defaultLaws, ...(s.laws || {}) },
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
    // ---- research (the player's; AI nations come with the AI) ----
    const techList = techs || [];
    const techById = new Map(techList.map(t => [t.id, t]));
    const startYear = start.date.year;
    // a start date's research: techs dated before the start year, plus any the start file lists
    const preResearched = techList.filter(t => t.year < startYear).map(t => t.id).concat(start.researched || []);
    let research = Research.createResearch({ techs: techList, slots: nations[player].researchSlots, researched: preResearched });
    let researchedIds = new Set(preResearched);
    let effects = Mods.collect([]);
    function refreshEffects() {
      effects = Mods.collect([...researchedIds].map(id => techById.get(id)).filter(Boolean).map(t => ({ id: t.name, modifiers: t.modifiers || {} })));
    }
    refreshEffects();
    const researchHooks = [];
    function startResearch(id) {
      if (!research.canResearch(id)) return { ok: false, why: "Not available" };
      if (research.active().length >= game.player.researchSlots) return { ok: false, why: "Every laboratory is busy" };
      research.start(id, clock.now().year, Math.round(effects.totals.researchSpeed * 100));
      return { ok: true };
    }
    function runResearch() {
      const done = research.dailyTick();
      if (!done.length) return;
      for (const id of done) researchedIds.add(id);
      refreshEffects();
      for (const id of done) for (const fn of researchHooks) fn(techById.get(id));
    }

    function resources(id) {
      const n = nations[id];
      let civ = 0, mil = 0, population = 0;
      if (hasIndustry) for (const s of n.states) { civ += s.civ; mil += s.mil; population += s.manpower; }
      else if (estimate) {
        ({ civ, mil, population } = estimate(id));
        for (const s of n.states) { civ += s.civ; mil += s.mil; } // factories built during the game
      }
      const mine = id === game.player.id;
      const rate = (CONSCRIPTION[n.laws.conscription] || CONSCRIPTION.volunteer) + (mine ? effects.totals.manpowerRate : 0);
      return { civ, mil, population, manpower: Math.round(population * rate), politicalPower: n.politicalPower, stability: n.stability };
    }

    // ---- construction (the player's queue; AI nations come with the AI) ----
    const construction = Construction.createQueue();
    const slotsOf = s => (s.category in SLOTS ? SLOTS[s.category] : 4);
    const queued = (s, type) => construction.list().filter(p => p.stateId === s.index && p.type === type).length;
    // why a state can't take a building of this type, or null when it can
    function canBuild(type, index) {
      const s = stateList[index - 1];
      if (!s || s.owner !== game.player.id) return "Not your territory";
      if (type === "infra") return s.infra + queued(s, "infra") >= MAX_INFRA ? "Infrastructure is at maximum" : null;
      if (type !== "civ" && type !== "mil") return "Unknown building";
      const used = s.civ + s.mil + queued(s, "civ") + queued(s, "mil");
      return used >= slotsOf(s) ? "No free building slots" : null;
    }
    function build(type, index) {
      const why = canBuild(type, index);
      if (why) return { ok: false, why };
      return { ok: true, project: construction.add(type, index) };
    }
    const builtHooks = [];
    function runConstruction() {
      // civil output bonuses from research speed construction up (more points per factory)
      const civ = resources(game.player.id).civ;
      const done = construction.dailyTick(Math.round(civ * (1 + effects.totals.civOutput)));
      for (const d of done) {
        const s = stateList[d.stateId - 1];
        if (!s) continue;
        if (d.type === "infra") s.infra = Math.min(MAX_INFRA, s.infra + 1); else s[d.type] += 1;
        for (const fn of builtHooks) fn(d, s);
      }
    }

    const dayHooks = [];
    clock.onDay(date => {
      runConstruction();
      runResearch();
      for (const n of nations) n.politicalPower = Math.min(PP_CAP, n.politicalPower + PP_PER_DAY + (n === game.player ? effects.totals.ppPerDay : 0));
      for (const fn of dayHooks) fn(date);
    });

    let carry = 0; // fractional game hours between frames
    const game = {
      clock, nations, states: stateList, player: nations[player], hasIndustry,
      speed: 1, paused: true,
      resources, construction, canBuild, build, slotsOf, queued,
      techs: techList, techById, startResearch,
      get research() { return research; },
      get effects() { return effects; },
      isResearched: id => researchedIds.has(id),
      excludedBy: id => research.excludedBy(id),
      // best equipment researched so far, per equipment kind line (for Production)
      equipment: () => techList.filter(t => t.equipment && researchedIds.has(t.id)).map(t => t.equipment),
      cancelResearch: id => research.cancel(id),
      onResearched(fn) { researchHooks.push(fn); },
      onBuilt(fn) { builtHooks.push(fn); },
      // everything that changes during play, as plain data for PPSave
      toSave() {
        return {
          start: start.id, date: clock.now(), player: game.player.id, speed: game.speed,
          nations: nations.map(n => ({ pp: n.politicalPower, stability: n.stability, laws: n.laws })),
          states: stateList.map(s => [s.civ || 0, s.mil || 0, s.infra || 0]),
          construction: construction.list(),
          researched: [...researchedIds],
          researching: research.active(),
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
      save.nations.forEach((v, i) => { const n = nations[i]; if (!n) return; n.politicalPower = v.pp; n.stability = v.stability; n.laws = v.laws; });
      save.states.forEach(([c, m, inf], i) => { const st = stateList[i]; if (!st) return; st.civ = c; st.mil = m; st.infra = inf; });
      construction.load(save.construction || []);
      if (save.researched) {
        researchedIds = new Set(save.researched);
        research = Research.createResearch({ techs: techList, slots: nations[player].researchSlots, researched: save.researched });
        research.loadActive(save.researching);
        refreshEffects();
      }
      if (save.speed) game.speed = save.speed;
    }
    return game;
  }

  // a game from a save string: { game } or throws with a readable message
  function loadGame(text, { map, states, starts, estimate }) {
    const { meta, state } = Save.deserialize(text);
    const start = starts[state.start];
    if (!start) throw new Error("This save needs start date " + state.start + ", which this version doesn't have.");
    const game = createGame({ map, states, start: { ...start, date: state.date }, player: state.player, estimate, save: state });
    return { game, meta };
  }

  const api = { createGame, loadGame, SPEEDS, CONSCRIPTION, SLOTS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPGame = api;
})(typeof window !== "undefined" ? window : globalThis);
