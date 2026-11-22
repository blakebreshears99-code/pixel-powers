// Campaign state and rules: nations, states, resources and time. No DOM here.
// A start date (src/game/start1936.js) is plain data, so another start date (e.g. 1930) is
// just another data file: what each nation has already researched, focused, legislated.
(function (root) {
  const Clock = typeof module !== "undefined" && module.exports ? require("./clock.js") : root.PPClock;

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
  function createGame({ map, states, start, player, estimate }) {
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
    function resources(id) {
      const n = nations[id];
      let civ = 0, mil = 0, population = 0;
      if (hasIndustry) for (const s of n.states) { civ += s.civ; mil += s.mil; population += s.manpower; }
      else if (estimate) ({ civ, mil, population } = estimate(id));
      const rate = CONSCRIPTION[n.laws.conscription] || CONSCRIPTION.volunteer;
      return { civ, mil, population, manpower: Math.round(population * rate), politicalPower: n.politicalPower, stability: n.stability };
    }

    const dayHooks = [];
    clock.onDay(date => {
      for (const n of nations) n.politicalPower = Math.min(PP_CAP, n.politicalPower + PP_PER_DAY);
      for (const fn of dayHooks) fn(date);
    });

    let carry = 0; // fractional game hours between frames
    const game = {
      clock, nations, states: stateList, player: nations[player], hasIndustry,
      speed: 1, paused: true,
      resources,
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
    return game;
  }

  const api = { createGame, SPEEDS, CONSCRIPTION };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPGame = api;
})(typeof window !== "undefined" ? window : globalThis);
