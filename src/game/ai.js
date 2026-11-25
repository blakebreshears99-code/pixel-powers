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

  const MAJORS = new Set(["GER", "SOV", "ENG", "FRA", "ITA", "JAP", "USA"]);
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
    return game.slotsOf(s) - game.slotsUsed(s);
  }

  function pickFort(game, n) {
    const A = game.army, G = A?.graph;
    if (!G || game.constructionOf(n.id).list().some(p => p.type === "fort" || p.type === "coastalFort")) return null;
    const mine = game.resources(n.id).mil;
    const peers = new Set(game.nations.filter(x => game.atWarWith(n.id, x.id) && game.resources(x.id).mil >= mine * 0.9).map(x => x.id));
    const seaThreat = new Set(game.navy?.fleets.filter(f => f.mission === "patrol" && !f.path.length &&
      game.atWarWith(n.id, f.owner) && game.navy.control(f.region, n.id) <= 0.4).map(f => f.region));
    const cap = A.mainOf(game.capitalOf(n.id));
    let best = null, highest = 0;
    for (const s of n.states) for (const p of A.provsOf(s.index)) {
      if (A.provCtrl(p) !== n.id) continue;
      const land = game.fortLevel("fort", p) < 4 && G.adj[p].some(q => peers.has(A.provCtrl(q)));
      const coast = game.fortLevel("coastalFort", p) < 3 && G.coastRegions?.[p]?.some(r => seaThreat.has(r));
      for (const [type, threat] of [["fort", land], ["coastalFort", coast]]) {
        if (!threat) continue;
        const value = (p === A.mainOf(s.index) ? s.civ + s.mil + (s.dock || 0) : 0) +
          Math.min(10, G.vp?.[p] || 0) - game.fortLevel(type, p) * 2;
        const score = 5 + value - G.dist(cap, p) / 600;
        if (score > highest) { best = { type, index: p }; highest = score; }
      }
    }
    return best;
  }

  function pickBuild(game, id, rng) {
    const n = game.nations[id], year = game.clock.now().year;
    if (game.atWar(id) && rng() < 0.2) {
      const fort = pickFort(game, n);
      if (fort) return fort;
    }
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
    // dockyards: a naval power keeps about one for every two armament works, others a few, if it has a coast
    const r = game.resources(id), naval = ["ENG", "USA", "JAP"].includes(n.tag);
    if (game.coastalState && (r.dock || 0) < (naval ? r.mil / 2 : r.mil / 8) && rng() < (naval ? 0.35 : 0.1)) {
      const yard = open.filter(x => game.coastalState(x)).sort((a, b) => b.infra - a.infra || (b.dock || 0) - (a.dock || 0) || a.index - b.index)[0];
      if (yard) return { type: "dock", index: yard.index };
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
    const year = game.clock.now().year, me = game.nations[id];
    const strength = n => { const r = game.resources(n.id); return r.civ + r.mil * 2; };
    let best = null, bestScore = Infinity;
    // HOI4's ai_focuses: the focuses that lead to a dated (historical) focus due within ~18 months are worked on ahead of it
    // (18 months on, as a YYYYMMDD key: month arithmetic, not adding digits)
    const now = game.clock.now(), m18 = now.month - 1 + 18, horizon = (now.year + Math.floor(m18 / 12)) * 10000 + (m18 % 12 + 1) * 100 + now.day;
    const toward = new Set();
    for (const f of fs.focuses) if (f.historical && f.date && f.date <= horizon && !fs.isDone(f.id)) {
      const stack = [...(f.requires || []), ...(f.requiresAny || []).slice(0, 1)];
      while (stack.length) { const r = stack.pop(); if (toward.has(r) || fs.isDone(r)) continue; toward.add(r); const q = fs.byId.get(r); if (q) stack.push(...(q.requires || []), ...(q.requiresAny || []).slice(0, 1)); }
    }
    // the day the next historical focus opens: a side focus that would still be running then is left for later
    const stampOf = k => Date.UTC(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100) / 86400000;
    const today = Date.UTC(now.year, now.month - 1, now.day) / 86400000;
    let nextOpen = Infinity;
    for (const f of fs.focuses) if (f.historical && f.date && !fs.isDone(f.id) && (fs.status(f.id) === "open" || toward.size)) {
      const opens = stampOf(f.date) - (f.days || 0);
      if (opens > today) nextOpen = Math.min(nextOpen, opens);
    }
    for (const f of fs.available()) {
      if (!me.states.length && (f.reward?.civ || f.reward?.mil || f.reward?.infra)) continue;
      if (game.historicalFocus?.has(f.id) || (game.historicalFocus?.size && f.year > year)) continue;
      if (!f.historical && !toward.has(f.id) && today + (f.days || 0) > nextOpen) continue;
      if (game.focusTimely && !game.focusTimely(id, f)) continue; // not yet (its date), or its conditions do not hold
      if (f.path && path && f.path !== path) continue;
      if (avoid.has(f.id) && f.path !== path) continue; // "avoid" never blocks the path this nation is on
      // a member of another nation's faction does not take a focus that walks out of it (the dominions stay Allied)
      if ((f.actions || []).some(a => a.type === "leave_faction")) { const mine = game.factionOf(id); if (mine && mine.leader !== id) continue; }
      // a democracy does not join a faction that is at war until it is attacked itself (the Low Countries, Norway, the
      // USA kept out until invaded or attacked); dictatorships may sign up beforehand (Hungary, Romania, Bulgaria)
      if (me.ideology === "democratic" && !game.atWar(id) && (f.actions || []).some(a => a.type === "faction_join" && (() => {
        const t = game.nations.find(n => n.tag === a.target); const fl = t && game.factionOf(t.id); return t && (game.atWar(t.id) || (fl && game.atWar(fl.leader)));
      })())) continue;
      // a minor on the generic tree joins a faction only when war is at its door: it fights, or a neighbour does
      // (HOI4's neutrals - Sweden, Switzerland, the Americas - stay out of the great powers' pacts)
      if (f.id.startsWith("gen_") && (f.actions || []).some(a => a.type === "faction_join") && !game.atWar(id)) {
        const nb = game.diplomacy && game.diplomacy.neighbours ? [...game.diplomacy.neighbours(id)] : [];
        if (!nb.some(x => game.atWar(x))) continue;
      }
      // never start a hopeless war: the enemy (with its friends) must not dwarf us, unless our side already fights it
      // (a great power on its historical path follows history: Germany still attacks guaranteed Poland)
      const wars = historical && MAJORS.has(me.tag) ? [] : (f.actions || []).filter(a => a.type === "war");
      if (wars.some(a => {
        const t = game.nations.find(n => n.tag === a.target);
        if (!t || !t.states.length) return true;
        if ([...game.allies(id)].some(x => game.atWarWith(x, t.id))) return false;
        let mine = 0, theirs = 0;
        for (const x of game.allies(id)) mine += strength(game.nations[x]);
        for (const x of game.allies(t.id)) theirs += strength(game.nations[x]);
        return theirs > mine * 1.5;
      })) continue;
      // politics and diplomacy are the story: taken as soon as their year has come (HOI4's AI does the same)
      const story = (f.branch === "political" || f.branch === "diplomacy") && (!f.year || f.year <= year + 1);
      const b = story ? -2 : order.indexOf(f.branch);
      // story first: an available political/diplomatic focus beats any economy or army focus
      const score = (f.historical ? -3000 : toward.has(f.id) ? -1500 : 0) + (story ? -1000 - (f.actions ? 50 : 0) : 0) + f.y * 10 + (story ? 0 : (b < 0 ? order.length : b)) * 2 + f.x / 100;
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
      const hasLand = n.states.length > 0;
      if (!hasLand && !n.exile) return;
      // laboratories: fill every free one
      if (hasLand) {
        const r = game.researchOf(id);
        for (let guard = 0; r.activeCount() < n.researchSlots && guard < 6; guard++) {
          const t = pickResearch(game, id);
          if (!t || !game.startResearch(t.id, id).ok) break;
        }
      }
      // national focus: always working on one
      if (game.focusOf && !game.focusOf(id).current) { const f = pickFocus(game, id); if (f) game.startFocus(f.id, id); }
      // construction: once a week, enough orders to use every civil factory (15 per order)
      if (!hasLand || (date.day + id) % 7) return;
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
