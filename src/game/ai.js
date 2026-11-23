// What computer-controlled nations build and research. No DOM here.
// Construction follows Inkling's draft (local/drafts/aiBuild.js): keep every civil factory busy,
// lean civil early and military later, prefer well-connected states. Research fills free
// laboratories with the cheapest current tech, industry first, and picks exclusive paths from
// the start file's `ai.prefer` list (data, so a 1930 start can prefer differently).
(function (root) {
  "use strict";

  // stable 0..1 number from a string, so a nation's choices are the same every game
  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return (h >>> 0) / 0x100000000;
  }

  // research order by tab: the economy first, then what an army needs
  const TAB_WEIGHT = { industry: 0, electronics: 2, infantry: 2, doctrine: 3, artillery: 3, armor: 4, air: 5, naval: 6 };
  // island and naval powers care about the navy
  const NAVAL = new Set(["ENG", "JAP", "USA"]);

  // the rival a nation takes from one exclusive group (its preference, else a stable pick)
  function chosenRival(game, n, tech, prefer) {
    const group = [tech.id, ...(tech.excludes || [])].sort();
    const liked = group.find(id => prefer.includes(id));
    return liked || group[Math.floor(hash(n.tag + group.join()) * group.length)];
  }

  function pickResearch(game, id) {
    const n = game.nations[id], r = game.researchOf(id), year = game.clock.now().year;
    const prefer = (n.ai && n.ai.prefer) || [];
    let best = null, bestScore = Infinity;
    for (const t of game.techs) {
      if (!r.canResearch(t.id)) continue;
      if (t.excludes && t.excludes.length && chosenRival(game, n, t, prefer) !== t.id) continue;
      const ahead = t.year - year;
      if (ahead > 1) continue; // never research two years ahead of time
      let w = TAB_WEIGHT[t.category] ?? 4;
      if (t.category === "naval" && NAVAL.has(n.tag)) w = 2;
      const score = Math.max(0, ahead) * 20 + (t.year - 1934) * 2 + w + hash(n.tag + t.id);
      if (score < bestScore) { bestScore = score; best = t; }
    }
    return best;
  }

  // share of new factories that are civil: economy first, then rearm (start file ai.rearm, or by ideology)
  function civShare(n, year) {
    const rearm = (n.ai && n.ai.rearm) || (n.ideology === "fascist" || n.ideology === "communist" ? 1937 : 1939);
    if (year < rearm) return 0.85;
    if (year === rearm) return 0.45;
    return 0.2;
  }

  function freeSlots(game, s) {
    return game.slotsOf(s) - s.civ - s.mil - game.queued(s, "civ") - game.queued(s, "mil");
  }

  function pickBuild(game, id, rng) {
    const n = game.nations[id], year = game.clock.now().year;
    const open = n.states.filter(s => freeSlots(game, s) > 0);
    const byScore = () => {
      let best = null, bs = -Infinity;
      for (const s of open) {
        const sc = s.infra * 10 + s.civ + s.mil - s.index / 1e5;
        if (sc > bs) { bs = sc; best = s; }
      }
      return best;
    };
    const s = byScore();
    // poor roads first: a state with infra under 3 sometimes gets a road instead
    if (s && s.infra < 3 && rng() < 0.25 && !game.canBuild("infra", s.index, id)) return { type: "infra", index: s.index };
    if (!s) {
      // no factory room left: improve infrastructure where it is lowest
      const low = n.states.filter(x => !game.canBuild("infra", x.index, id)).sort((a, b) => a.infra - b.infra || a.index - b.index)[0];
      return low ? { type: "infra", index: low.index } : null;
    }
    return { type: rng() < civShare(n, year) ? "civ" : "mil", index: s.index };
  }

  // next national focus: stay on this game's political path, favour the plan's branch order,
  // then the top of the tree (lower rows first), then left to right
  function pickFocus(game, id) {
    const fs = game.focusOf(id);
    if (!fs || fs.current) return null;
    const { path, plan, historical } = game.pathOf(id) || {};
    const order = (plan && plan.branchOrder) || ["economy", "industry", "military", "army", "air", "navy", "political", "diplomacy"];
    const avoid = new Set(historical && plan && plan.avoid ? plan.avoid : []);
    let best = null, bestScore = Infinity;
    for (const f of fs.available()) {
      if (f.path && path && f.path !== path) continue;
      if (avoid.has(f.id) && f.path !== path) continue; // "avoid" never blocks the path this nation is on
      const b = order.indexOf(f.branch);
      const score = f.y * 10 + (b < 0 ? order.length : b) * 2 + f.x / 100;
      if (score < bestScore) { bestScore = score; best = f; }
    }
    return best;
  }

  function createAI(game) {
    // one seeded generator per nation; its state is saved so a reloaded game decides the same way
    const seeds = new Map();
    const seedOf = id => seeds.has(id) ? seeds.get(id) : (Math.floor(hash(game.nations[id].tag + "build") * 0x7fffffff) || 1);
    const rngOf = id => () => { const s = (Math.imul(seedOf(id), 1664525) + 1013904223) >>> 0; seeds.set(id, s); return s / 0x100000000; };
    function day(id, date) {
      const n = game.nations[id];
      if (!n.states.length) return;
      // laboratories: fill every free one
      const r = game.researchOf(id);
      for (let guard = 0; r.activeCount() < n.researchSlots && guard < 6; guard++) {
        const t = pickResearch(game, id);
        if (!t || !game.startResearch(t.id, id).ok) break;
      }
      // national focus: always working on one
      if (game.focusOf && !game.focusOf(id).current) { const f = pickFocus(game, id); if (f) game.startFocus(f.id, id); }
      // construction: once a week, enough orders to use every civil factory (15 per order)
      if ((date.day + id) % 7) return;
      const q = game.constructionOf(id), want = Math.min(12, Math.max(1, Math.ceil(game.constructionFactories(id) / 15)));
      for (let guard = 0; q.size() < want && guard < 12; guard++) {
        const b = pickBuild(game, id, rngOf(id));
        if (!b || !game.build(b.type, b.index, id).ok) break;
      }
    }
    return { day, pickResearch: id => pickResearch(game, id), pickFocus: id => pickFocus(game, id), pickBuild: id => pickBuild(game, id, rngOf(id)),
      rngState: id => seeds.get(id) || 0, setRngState: (id, s) => { if (s) seeds.set(id, s >>> 0); } };
  }

  const api = { createAI, hash };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPAI = api;
})(typeof window !== "undefined" ? window : globalThis);
