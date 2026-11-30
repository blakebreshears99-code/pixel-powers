// Armies: divisions on the province map, their equipment, movement, battles, supply, occupation and surrender.
// Divisions stand on, march between and fight over PROVINCES (HOI4's own, when the map was imported from it);
// the economy, diplomacy and peace deals work on STATES, which belong to whoever holds most of their provinces.
// Without province data (test maps, the bundled map) every state is a single province.
// Plain JS, no DOM. Created by createGame (game.js) as createArmy(ctx) and ticked once a day.
//
// Equipment works as in HOI4: a template asks for equipment by FAMILY (rifles, artillery, light tanks...),
// and a division holds whatever MODELS of that family it was given - old and new side by side, e.g.
// 600 Rifles M1936 + 400 Rifles M1918. Its stats are the average of what it holds, so missing equipment
// weakens it. Each day it reinforces from the national stockpile, newest model first and the old ones
// when the new run out; a full division swaps its oldest models for newer ones from the stockpile,
// handing the old ones back (they can still equip someone else).
(function (root) {
  // battalions: equipment needed per family, men, hit points, organisation, speed (km/h), combat width
  const BATTALIONS = {
    infantry:     { name: "Infantry", eq: { infantry_equipment: 100 }, men: 1000, hp: 25, org: 60, speed: 4, width: 2 },
    cavalry:      { name: "Cavalry", eq: { infantry_equipment: 120 }, men: 1200, hp: 20, org: 70, speed: 5, width: 2 },
    motorized:    { name: "Motorised infantry", eq: { infantry_equipment: 100, truck: 35 }, men: 1200, hp: 25, org: 60, speed: 12, width: 2 },
    mechanized:   { name: "Mechanised infantry", eq: { infantry_equipment: 100, apc: 35 }, men: 1200, hp: 27, org: 60, speed: 10, width: 2, hard: 0.35 },
    artillery:    { name: "Artillery", eq: { artillery: 12 }, men: 500, hp: 6, org: 0, speed: 4, width: 3 },
    anti_tank:    { name: "Anti-tank", eq: { anti_tank: 12 }, men: 500, hp: 6, org: 0, speed: 4, width: 1 },
    anti_air:     { name: "Anti-air", eq: { anti_air: 12 }, men: 500, hp: 6, org: 0, speed: 4, width: 1 },
    light_armor:  { name: "Light tanks", eq: { light_tank: 60 }, men: 500, hp: 2, org: 10, speed: 8, width: 2, hard: 0.8 },
    medium_armor: { name: "Medium tanks", eq: { medium_tank: 50 }, men: 500, hp: 2, org: 10, speed: 6, width: 2, hard: 0.9 },
    heavy_armor:  { name: "Heavy tanks", eq: { heavy_tank: 40 }, men: 500, hp: 2, org: 10, speed: 4, width: 2, hard: 0.95 },
  };
  // division templates (the 1936 archetypes)
  const TEMPLATES = {
    infantry:     { name: "Infantry Division", short: "Infantry", battalions: { infantry: 9 } },
    infantry_art: { name: "Infantry Division", short: "Infantry", battalions: { infantry: 9, artillery: 2 } },
    reserve_infantry: { name: "Reserve Infantry Division", short: "Reserve Infantry", battalions: { infantry: 6 } },
    mountain:     { name: "Mountain Division", short: "Mountain", battalions: { infantry: 8, artillery: 2, anti_air: 1 } },
    cavalry:      { name: "Cavalry Division", short: "Cavalry", battalions: { cavalry: 5, infantry: 3, artillery: 1 } },
    motorised:    { name: "Motorised Division", short: "Motorised", battalions: { motorized: 7, artillery: 1, anti_air: 1 } },
    light_armor:  { name: "Light Armour Division", short: "Light Armour", battalions: { light_armor: 3, infantry: 6 } },
    medium_armor: { name: "Panzer Division", short: "Armour", battalions: { medium_armor: 2, infantry: 6, anti_tank: 1 } },
    garrison:     { name: "Garrison Division", short: "Garrison", battalions: { infantry: 3, anti_air: 1 } },
    air_defense:  { name: "Air Defence Division", short: "Air Defence", battalions: { anti_air: 2, anti_tank: 1, infantry: 2 } },
  };
  // Ordered from basic to advanced. Keys are stable across nations and save games.
  const ROLE_TEMPLATES = {
    infantry: [
      ["reserve_infantry"], ["infantry"], ["infantry_art", "artillery_1"],
      ["combined_infantry", "artillery_2", "anti_tank_1", "anti_air_1"],
    ],
    garrison: [
      ["garrison_basic"], ["garrison", "anti_air_1"], ["garrison_at", "anti_air_2", "anti_tank_1"],
    ],
    motorized: [
      ["cavalry"], ["mobile_infantry", "truck"], ["mobile_armour", "truck", "medium_tank_1"],
    ],
    armor: [
      ["light_armor", "light_tank_0"], ["medium_armor", "medium_tank_1", "anti_tank_1"],
      ["medium_mobile", "medium_tank_1", "truck"], ["mechanized_armor", "medium_tank_2", "apc"],
    ],
    special: [
      ["mountain", "artillery_0", "anti_air_1"], ["mountain_late", "artillery_2", "anti_air_2", "anti_tank_1"],
    ],
  };
  const DESIGNS = {
    combined_infantry: ["Combined Arms Infantry", "Infantry", { infantry: 8, artillery: 2, anti_tank: 1, anti_air: 1 }],
    garrison_basic: ["Static Garrison", "Garrison", { infantry: 3 }],
    garrison_at: ["Fortress Garrison", "Garrison", { infantry: 5, anti_tank: 1, anti_air: 1 }],
    mobile_infantry: ["Motorised Infantry", "Motorised", { motorized: 8 }],
    mobile_armour: ["Motorised Battle Group", "Motorised", { motorized: 8, medium_armor: 1 }],
    medium_mobile: ["Mobile Armoured Division", "Armour", { medium_armor: 4, motorized: 5 }],
    mechanized_armor: ["Mechanised Armoured Division", "Armour", { medium_armor: 5, mechanized: 5 }],
    mountain_late: ["Mountain Division", "Mountain", { infantry: 8, artillery: 2, anti_air: 1, anti_tank: 1 }],
  };
  for (const [key, [name, short, battalions]] of Object.entries(DESIGNS)) {
    TEMPLATES[key] = { name, short, battalions, aiDesign: true };
  }
  const ROLE_OF = new Map(Object.entries(ROLE_TEMPLATES).flatMap(([role, entries]) =>
    entries.map(([key]) => [key, role])).concat([["motorised", "motorized"], ["air_defense", "garrison"]]));
  const COMBAT_WIDTH = 80;       // frontage of one battle, per side
  const RESERVE_RATIO = 0.15;
  const PARITY_AT_WAR = 1.0, PARITY_PLANNED = 0.7, PARITY_THREAT = 1.0, PARITY_RIVAL = 0.8; // divisions raised per enemy division on a land front (at war, war planned)
  const RELIEF_ORG = 0.30, RELIEF_EQUIPMENT = 0.50, READY_ORG = 0.85;
  const LANDING_ASSEMBLY_DAYS = 65, COORDINATION_LEAD_DAYS = 45, OFFENSIVE_DAYS = 21;
  const TRAIN_DAYS = 60;         // a new division trains this long
  const REINFORCE = 0.12;        // share of a division's needs it can refill a day
  const UPGRADE = 0.06;          // share of a full division's equipment swapped for newer models a day
  const K_ORG = 1.2, K_HP = 0.35; // damage per hit
  const family = id => String(id).replace(/_\d+$/, "");
  const lerp = (a, b, t) => a + (b - a) * t;

  // a small binary min-heap of [cost, value]
  class Heap {
    constructor() { this.k = []; this.v = []; }
    get size() { return this.k.length; }
    push(k, v) { const K = this.k, V = this.v; let i = K.length; K.push(k); V.push(v); while (i) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; V[i] = V[p]; i = p; } K[i] = k; V[i] = v; }
    pop() { const top = [this.k[0], this.v[0]]; this.drop(); return top; }
    // the smallest cost and its value, without the pair: read topKey/topValue, then drop()
    get topKey() { return this.k[0]; }
    get topValue() { return this.v[0]; }
    drop() {
      const K = this.k, V = this.v, k = K.pop(), v = V.pop();
      if (K.length) { let i = 0; const n = K.length; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= k) break; K[i] = K[c]; V[i] = V[c]; i = c; } K[i] = k; V[i] = v; }
    }
  }
  const NONE = Object.freeze([]);
  // a yes/no remembered per pair of nations (a table for the nations there are; a Map past them)
  class PairMemo {
    constructor(n) { this.n = n; this.t = new Uint8Array(n * n); this.more = new Map(); }
    get(a, b) {
      if (a < this.n && b < this.n) { const x = this.t[a * this.n + b]; return x === 0 ? undefined : x === 2; }
      return this.more.get(a * 4096 + b);
    }
    set(a, b, v) { if (a < this.n && b < this.n) this.t[a * this.n + b] = v ? 2 : 1; else this.more.set(a * 4096 + b, v); }
    clear() { this.t.fill(0); this.more.clear(); }
  }
  // a seeded generator whose state a save can carry (state() reads it, state(s) sets it)
  function mulberry32(a) {
    const next = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    next.state = s => { if (s !== undefined) a = s | 0; return a | 0; };
    return next;
  }

  // what a template needs and is: equipment by family, men, hp, organisation, width
  function templateInfo(key) {
    const t = TEMPLATES[key]; if (!t) return null;
    const need = {}; let men = 0, hp = 0, width = 0, orgSum = 0, orgN = 0;
    for (const [b, c] of Object.entries(t.battalions)) {
      const B = BATTALIONS[b];
      for (const [f, n] of Object.entries(B.eq)) need[f] = (need[f] || 0) + n * c;
      men += B.men * c; hp += B.hp * c; width += B.width * c;
      if (B.org) { orgSum += B.org * c; orgN += c; }
    }
    return { key, ...t, need, equipment: Object.entries(need), men, hp, width, maxOrg: orgN ? orgSum / orgN : 20 };
  }
  const TPL = Object.fromEntries(Object.keys(TEMPLATES).map(k => [k, templateInfo(k)]));

  // ---------------------------------------------------------------------------------------------
  function createArmy(ctx) {
    const { trainingFactor, nations, states, equipById, equipList, resources, allies, atWarWith, wars, transferStates, announce, graph, clock, capitalOf, refresh } = ctx;
    let rng = mulberry32((ctx.seed || 1) ^ 0x5eed1936);
    const divisions = [];              // every division in the world
    let nextId = 1;
    // the map the armies move on: provinces (1..P) and which state each is part of
    const G = ctx.pgraph || (graph ? singleProvinces(graph) : null);
    function singleProvinces(g) {
      const S = states.length, state = new Uint32Array(S + 1), main = new Uint32Array(S + 1), vp = new Float64Array(S + 1), provsOf = [[]];
      for (let i = 1; i <= S; i++) { state[i] = i; main[i] = i; provsOf.push([i]); vp[i] = (states[i - 1].vp || []).reduce((a, [, x]) => a + x, 0); }
      return { ...g, state, main, vp, provsOf, terrain: [], size: S };
    }
    const P = G ? G.size : states.length;
    const stOf = p => (G ? G.state[p] : p);                     // province -> state index
    const provsOf = s => (G ? G.provsOf[s] || [] : [s]);         // state -> its provinces
    const mainOf = s => (G ? G.main[s] : s) || s;                // state -> the province that stands for it (its biggest city)
    const ownerOfProv = p => { const s = states[stOf(p) - 1]; return s ? s.owner : -1; };
    const ctrl = new Int32Array(P + 1).fill(-1);      // who holds each province (occupation); its owner when at peace
    for (let p = 1; p <= P; p++) ctrl[p] = ownerOfProv(p);
    // every province by its controller, in province order: kept up as provinces change hands (setHeld), rebuilt
    // after a load
    let heldBy = null;
    function provincesHeldBy(c) {
      if (!heldBy) {
        heldBy = new Map();
        for (let p = 1; p <= P; p++) { const x = ctrl[p]; let a = heldBy.get(x); if (!a) heldBy.set(x, a = []); a.push(p); }
      }
      return heldBy.get(c) || [];
    }
    const sortedIndex = (a, p) => { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < p) lo = m + 1; else hi = m; } return lo; };
    function setHeld(p, c) { // ctrl[p] = c, and the index with it
      const prev = ctrl[p]; if (prev === c) return;
      ctrl[p] = c;
      if (!heldBy) return;
      const from = heldBy.get(prev); if (from) { const k = sortedIndex(from, p); if (from[k] === p) from.splice(k, 1); }
      let to = heldBy.get(c); if (!to) heldBy.set(c, to = []);
      to.splice(sortedIndex(to, p), 0, p);
    }
    const sctrl = new Int32Array(states.length + 1).fill(-1); // who holds each state: whoever holds most of its provinces
    for (const s of states) sctrl[s.index] = s.owner;
    const mixedControl = -2;
    const entireState = new Int32Array(sctrl);
    const groundWeight = G?.vp ? 0.1 : 1;
    const victoryWeight = p => groundWeight + (G?.vp?.[p] || 0);
    const stateWeight = new Float64Array(states.length + 1);
    for (const s of states) for (const p of provsOf(s.index)) stateWeight[s.index] += victoryWeight(p);
    const battles = new Map();         // province -> { attackers: [ids], defenders: [ids], days, lastAtt, lastDef }
    const hooks = { battle: [], occupy: [], province: [], capitulate: [], division: [], army: [] };
    let quiet = false; // a mirror being brought up to date (applySync): its rules hooks stay silent
    const fire = (k, ...a) => { if (quiet) return; for (const fn of hooks[k]) fn(...a); };
    const ctrlOf = s => sctrl[s];      // a STATE's controller (economy, diplomacy, the map's colours)
    const provCtrl = p => ctrl[p];     // a PROVINCE's controller
    // Overseas possessions do not keep a country in the fight after its homeland falls.
    const homeCapitals = nations.map(n => capitalOf(n.id));
    const originalOwners = states.map(s => s.owner);
    const homelands = nations.map(n => {
      const cap = homeCapitals[n.id];
      if (!graph || !cap) return null;
      const home = new Set([cap]), queue = [cap];
      for (const i of queue) for (const j of graph.adj[i].concat(graph.sea[i] || [])) {
        if (states[j - 1].owner !== n.id || home.has(j)) continue;
        home.add(j); queue.push(j);
      }
      return home;
    });
    function onHomeCoast(id, p) {
      const capital = homeCapitals[id];
      return !!capital && (homelands[id]?.has(stOf(p)) || G.dist(p, mainOf(capital)) <= 1000);
    }
    const coastalHubs = G ? Array.from({ length: P }, (_, i) => i + 1).filter(p => G.coast?.[p] && (G.vp?.[p] || 0) >= 5) : [];
    const strategicSites = nations.map((n, id) => (homelands[id] ? [...homelands[id]] : n.states.map(s => s.index))
      .flatMap(provsOf).filter(p => (G?.vp?.[p] || 0) >= 10).sort((a, b) => G.vp[b] - G.vp[a]).slice(0, 20));
    // recount a state after one of its provinces changed hands (ties stay with the owner)
    function recount(s) {
      const tally = new Map(), owner = states[s - 1].owner;
      for (const p of provsOf(s)) tally.set(ctrl[p], (tally.get(ctrl[p]) || 0) + 1);
      let best = owner, bn = tally.get(owner) || 0;
      for (const [c, n] of tally) if (n > bn) { best = c; bn = n; }
      entireState[s] = tally.size === 1 ? best : mixedControl;
      if (best !== sctrl[s]) { const prev = sctrl[s]; sctrl[s] = best; fire("occupy", s, best, prev); }
    }
    const nationName = id => (nations[id] && nations[id].name) || "?";

    // ---- equipment: per model stats, newest first ----
    const modelsOf = new Map(); // family -> [equipment models], newest (then dearest) first
    for (const e of equipList) { const f = family(e.id); if (!modelsOf.has(f)) modelsOf.set(f, []); modelsOf.get(f).push(e); }
    for (const list of modelsOf.values()) list.sort((a, b) => b.year - a.year || (b.stats.cost || 0) - (a.stats.cost || 0));
    const rankMemo = new Map(); // (the equipment list is fixed for the game)
    const rank = id => { let r = rankMemo.get(id); if (r === undefined) { const e = equipById.get(id); r = e ? e.year * 100 + (e.stats.cost || 0) : 0; rankMemo.set(id, r); } return r; };

    // battalion stats from the models it holds: averages over the NEED (missing equipment counts as zero)
    // (stats() reads the result at once: one scratch object serves every call)
    const famOut = { soft: 0, hard: 0, defense: 0, armour: 0, piercing: 0, air: 0, speed: 0, fill: 0 };
    function famStats(held, need) {
      const out = famOut;
      let soft = 0, hard = 0, defense = 0, armour = 0, piercing = 0, airSum = 0, have = 0, spd = 0;
      if (held) for (const id in held) {
        const n = held[id], e = equipById.get(id); if (!e || n <= 0) continue;
        const s = e.stats; have += n;
        soft += (s.soft || 0) * n; hard += (s.hard || 0) * n; defense += (s.defense || 0) * n;
        armour += (s.armour || 0) * n; piercing += (s.piercing || 0) * n; airSum += (s.air || 0) * n;
        spd += (s.speed || 0) * n;
      }
      const k = need ? 1 / need : 0;
      out.soft = soft * k; out.hard = hard * k; out.defense = defense * k; out.armour = armour * k; out.piercing = piercing * k; out.air = airSum * k;
      out.speed = have ? spd / have : 0;
      out.fill = need ? Math.min(1, have / need) : 1;
      // armour and speed don't shrink with shortages: a half-equipped tank battalion is fewer tanks, not thinner ones
      if (have) out.armour = out.armour * need / have;
      return out;
    }
    // each template's battalions with their equipment needs, as stats() walks them: [battalion, count, [[family, per]...]]
    const batsOf = new Map();
    const battalionsOf = key => {
      let list = batsOf.get(key);
      if (!list) batsOf.set(key, list = Object.entries(TPL[key].battalions).map(([b, c]) => [BATTALIONS[b], c, Object.entries(BATTALIONS[b].eq)]));
      return list;
    };

    // a division's combat numbers, from its template, its equipment and its men
    // ---- what a nation's doctrine and army techs add in battle (techs.js lists them as each tech's "combat" line) ----
    const DOCTRINE = {
      support_wpn_1: { infSoft: 0.05 }, support_wpn_2: { infSoft: 0.05 }, night_vision: { weather: 0.10 },
      doc_root: { org: 0.05 }, doc_armour: { tank: 0.10, speed: 0.10 }, doc_armour_2: { tankBt: 0.15 },
      doc_fire: { art: 0.10, losses: -0.05 }, doc_fire_2: { support: 0.15 }, doc_plan: { plan: 0.15 }, doc_plan_2: { def: 0.15 },
      doc_mass: { orgRegen: 0.15 }, doc_mass_2: { reinforce: -0.10 },
    };
    const doctrineMemo = []; // nId -> totals (cleared daily: research finishes between days)
    function doctrineOf(nId) {
      let b = doctrineMemo[nId];
      if (b) return b;
      b = { key: "" };
      for (const [id, fx] of Object.entries(DOCTRINE)) {
        if (!ctx.hasTech?.(nId, id)) continue;
        b.key += id + ",";
        for (const [k, v] of Object.entries(fx)) b[k] = (b[k] || 0) + v;
      }
      // national spirits with army effects (start data or history: the Red Army unready in June 1941)
      for (const sp of ctx.armySpirits?.(nId) || []) {
        b.key += sp.id + ",";
        for (const [k, v] of Object.entries(sp.army)) b[k] = (b[k] || 0) + v;
      }
      doctrineMemo[nId] = b;
      return b;
    }
    const docOf = (nId, k) => doctrineOf(nId)[k] || 0;
    // maxOrgOf(d) without working out the rest
    const maxOrgOf = d => TPL[d.tpl].maxOrg * (1 + (doctrineOf(d.owner).org || 0));
    function stats(d) {
      const doc = doctrineOf(d.owner);
      if (d._stats && d._statsDay === d._ver && d._statsDoc === doc.key) return d._stats;
      const T = TPL[d.tpl];
      const inf = 1 + (doc.infSoft || 0), art = 1 + (doc.art || 0) + (doc.support || 0), sup = 1 + (doc.support || 0), tank = 1 + (doc.tank || 0);
      let soft = 0, hard = 0, defense = 0, breakthrough = 0, armourSum = 0, armourMax = 0, piercing = 0, hardness = 0, speed = 99, nb = 0, air = 0;
      for (const [B, c, eq] of battalionsOf(d.tpl)) {
        nb += c;
        let bSoft = 0, bHard = 0, bDef = 0, bBt = 0, bArm = 0, bPierce = 0, bSpeed = B.speed;
        for (const [f, per] of eq) {
          const need = per * c, s = famStats(d.eq[f], need);
          if (f === "infantry_equipment") { bSoft += s.soft * inf; bHard += s.hard; bDef += s.defense; bBt += s.soft * 0.6; bPierce = Math.max(bPierce, s.hard * 5); }
          else if (f === "artillery") { bSoft += s.soft * art; bHard += s.hard * art; bDef += 10 * s.fill; bBt += s.soft * 0.2; bPierce = Math.max(bPierce, 5); }
          else if (f === "anti_tank") { bHard += s.hard * sup; bSoft += s.hard * 0.15 * sup; bDef += 4 * s.fill; bBt += s.hard * 0.2; bPierce = Math.max(bPierce, s.piercing); }
          else if (f === "anti_air") { bSoft += s.air * 0.25 * sup; bHard += s.air * 0.25 * sup; bDef += 4 * s.fill; bBt += 1 * s.fill; air += s.air; }
          else if (f === "truck" || f === "apc") {
            if (s.fill > 0.5 && s.speed) bSpeed = s.speed;
            bSoft += s.soft; bDef += s.defense;
          }
          else { // tanks
            bSoft += s.soft * tank; bHard += s.hard * tank; bDef += 4 * s.fill; bBt += (s.soft * 2.5 + s.hard) * tank * (1 + (doc.tankBt || 0)); bArm = s.armour; bPierce = Math.max(bPierce, s.hard * 3);
            if (s.speed) bSpeed = s.speed;
          }
        }
        // per battalion, times count (the needs above were for all c battalions)
        soft += bSoft * c; hard += bHard * c; defense += bDef * c; breakthrough += bBt * c;
        armourSum += bArm * c; armourMax = Math.max(armourMax, bArm); piercing = Math.max(piercing, bPierce);
        hardness += (B.hard || 0) * c; speed = Math.min(speed, bSpeed);
      }
      const men = T.men ? d.men / T.men : 0; // fewer men, weaker attacks
      const out = {
        soft: soft * men * (1 + (doc.attack || 0)), hard: hard * men * (1 + (doc.attack || 0)), defense: defense * men * (1 + (doc.def || 0)),
        breakthrough: breakthrough * men * (1 + (doc.attack || 0)),
        armour: 0.6 * (armourSum / nb) + 0.4 * armourMax, piercing, hardness: hardness / nb, speed: speed * (1 + (doc.speed || 0)), air,
        maxOrg: T.maxOrg * (1 + (doc.org || 0)), width: T.width, strength: men,
      };
      d._stats = out; d._statsDay = d._ver; d._statsDoc = doc.key;
      return out;
    }
    const touch = d => { d._ver = (d._ver || 0) + 1; };

    // equipment held vs needed: { family: { need, have, models: [[id, n]...] newest first } }
    function equipmentOf(d) {
      const T = TPL[d.tpl], out = {};
      for (const [f, need] of Object.entries(T.need)) {
        const held = d.eq[f] || {};
        const models = Object.entries(held).filter(([, n]) => n >= 0.5).sort((a, b) => rank(b[0]) - rank(a[0]));
        out[f] = { need, have: models.reduce((a, [, n]) => a + n, 0), models };
      }
      return out;
    }
    // a division in training (HOI4): it trains only as far as its equipment goes - 60% equipped, at most 60% trained -
    // and waits there for the stockpile; it deploys fully trained and fully equipped
    const FULL = 0.999;
    function trainingOf(d) {
      if (!d.train) return null;
      const total = Math.max(d.trainTotal || TRAIN_DAYS, d.train), fill = fillOf(d), done = (total - d.train) / total;
      const waiting = (total - d.train + 1) / total > fill + 1e-6;
      const short = {};
      if (fill < FULL) for (const [f, e] of Object.entries(equipmentOf(d))) if (e.need - e.have >= 0.5) short[f] = e.need - e.have;
      return { total, left: d.train, done, cap: fill, waiting, short };
    }
    function fillOf(d) {
      if (d._fillVer === d._ver && d._fill !== undefined) return d._fill;
      const T = TPL[d.tpl]; let need = 0, have = 0;
      for (const [f, n] of Object.entries(T.need)) { need += n; for (const v of Object.values(d.eq[f] || {})) have += v; }
      d._fill = need ? Math.min(1, have / need) : 1; d._fillVer = d._ver;
      return d._fill;
    }

    // ---- the stockpile: take newest first, give back ----
    function takeFromStock(nId, fam, want, newerThan = -1) {
      const st = nations[nId].stockpile, got = [];
      for (const e of modelsOf.get(fam) || []) {
        if (want <= 0) break;
        if (newerThan >= 0 && rank(e.id) <= newerThan) break;
        const have = st[e.id] || 0; if (have < 0.5) continue;
        const n = Math.min(have, want);
        st[e.id] = have - n; want -= n; got.push([e.id, n]);
      }
      return got;
    }
    const giveToStock = (nId, id, n) => { if (n > 0 && nations[nId]) nations[nId].stockpile[id] = (nations[nId].stockpile[id] || 0) + n; };

    // ---- manpower: the conscription pool minus everyone in uniform and every man lost ----
    const lost = new Float64Array(nations.length);
    function manpowerFree(nId) {
      let used = lost[nId];
      for (const d of divsOf(nId)) used += d.men;
      return Math.max(0, resources(nId).manpower - used);
    }
    const menIn = nId => divsOf(nId).reduce((a, d) => a + d.men, 0);

    // ---- divisions ----
    function makeDivision(owner, tpl, prov, opts = {}) {
      const T = TPL[tpl]; if (!T) return null;
      const n = nations[owner];
      const count = 1 + divisions.filter(d => d.owner === owner && d.tpl === tpl).length + (n._divSeq || 0);
      const d = { id: nextId++, owner, tpl, prov, name: ordinal(count) + " " + T.short, men: opts.men ?? T.men, org: opts.org ?? T.maxOrg, eq: {},
        path: [], prog: 0, attack: 0, train: opts.train || 0, retreat: false, _ver: 0 };
      if (d.train) d.trainTotal = d.train;
      divisions.push(d); idIndex.set(d.id, d); moved();
      return d;
    }
    function ordinal(n) { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
    function leaveBattle(d) {
      battleIdx = null;
      for (const b of battles.values()) {
        b.attackers = b.attackers.filter(id => id !== d.id);
        b.defenders = b.defenders.filter(id => id !== d.id);
      }
      d.attack = 0;
    }
    function removeDivision(d, how) {
      const i = divisions.indexOf(d); if (i < 0) return;
      divisions.splice(i, 1); idIndex.delete(d.id); moved(); leaveBattle(d);
      if (how === "disband") { for (const [f, held] of Object.entries(d.eq)) for (const [id, n] of Object.entries(held)) giveToStock(d.owner, id, n); }
      else if (how !== "annexed" && how !== "armistice") lost[d.owner] += d.men; // destroyed: the men are casualties and prisoners
      fire("division", d, how);
    }
    const idIndex = new Map();
    const byId = id => idIndex.get(id) || null;
    // where everyone stands: rebuilt only when a division appears, disappears or moves
    let posDirty = true, atProv = new Map(), inState = new Map(), byOwner = new Map();
    const moved = () => { posDirty = true; };
    function indexPositions() {
      if (!posDirty) return;
      atProv = new Map(); inState = new Map(); byOwner = new Map();
      for (const d of divisions) {
        let a = atProv.get(d.prov); if (!a) atProv.set(d.prov, a = []); a.push(d);
        const st = stOf(d.prov); let b = inState.get(st); if (!b) inState.set(st, b = []); b.push(d);
        let o = byOwner.get(d.owner); if (!o) byOwner.set(d.owner, o = []); o.push(d);
      }
      posDirty = false;
    }
    // a division moves: shift it between buckets (no rebuild of the whole index)
    function relocate(d, to) {
      if (d.prov === to) return;
      if (!posDirty) {
        const out = (m, k) => { const a = m.get(k); if (!a) return; const i = a.indexOf(d); if (i >= 0) a.splice(i, 1); };
        const into = (m, k) => { let a = m.get(k); if (!a) m.set(k, a = []); a.push(d); };
        out(atProv, d.prov); into(atProv, to);
        const s0 = stOf(d.prov), s1 = stOf(to);
        if (s0 !== s1) { out(inState, s0); into(inState, s1); }
      }
      d.prov = to;
    }
    const divsAt = p => { indexPositions(); return atProv.get(p) || []; };
    const divsInState = s => { indexPositions(); return inState.get(s) || []; };
    const divsOf = nId => { indexPositions(); return byOwner.get(nId) || []; };

    // 1936: each nation's order of battle, spread over its states (capital and borders first), fully equipped
    function deploy1936(oob) {
      if (!oob || !oob.nations) return;
      for (const n of nations) {
        const entry = oob.nations[n.tag]; if (!entry || !n.states.length) continue;
        const list = [];
        // entries are [template, count] pairs (or { template, count } objects); armour without tank research starts as light armour
        for (const g of Array.isArray(entry) ? entry : entry.divisions || []) {
          let [tpl, count] = Array.isArray(g) ? g : [g.template, g.count];
          if (tpl === "medium_armor" && !(modelsOf.get("medium_tank") || []).some(e => ctx.canMake(n.id, e.id))) tpl = "light_armor";
          for (let i = 0; i < (count || 0); i++) if (TPL[tpl]) list.push(tpl);
        }
        if (!list.length) continue;
        const cap = capitalOf(n.id);
        const border = new Set(n.states.filter(s => (graph ? graph.adj[s.index] : []).some(j => states[j - 1] && states[j - 1].owner !== n.id && states[j - 1].owner >= 0)).map(s => s.index));
        // in a border state, along the border provinces; elsewhere in the state's main city
        const spot = new Map();
        const placeIn = st => {
          let k = spot.get(st) || 0; spot.set(st, k + 1);
          const edge = G ? provsOf(st).filter(p => (G.adj[p] || []).some(q => ownerOfProv(q) !== n.id && ownerOfProv(q) >= 0)) : [];
          return edge.length && border.has(st) ? edge[k % edge.length] : mainOf(st);
        };
        const order = n.states.map(s => s.index).sort((a, b) => ((b === cap) * 4 + border.has(b) * 2) - ((a === cap) * 4 + border.has(a) * 2) || (states[b - 1].manpower || 0) - (states[a - 1].manpower || 0) || a - b);
        const capN = n.states.length <= 2 ? list.length : Math.max(1, Math.ceil(list.length / 3));
        const placed = new Map();
        let k = 0;
        for (const tpl of list) {
          let tries = 0, at = order[k % order.length];
          while ((placed.get(at) || 0) >= capN && tries++ < order.length) { k++; at = order[k % order.length]; }
          placed.set(at, (placed.get(at) || 0) + 1); k++;
          if (k >= Math.min(order.length, Math.max(3, border.size + 1))) k = 0; // keep troops near the capital and the borders
          const d = makeDivision(n.id, tpl, at === cap && placed.get(at) === 1 ? mainOf(at) : placeIn(at));
          equipFully(d, true);
        }
        // a reserve in the depots: 15% of the army's needs, of the same models
        const need = {};
        for (const d of divisions) if (d.owner === n.id) for (const [f, x] of Object.entries(TPL[d.tpl].need)) need[f] = (need[f] || 0) + x;
        for (const [f, x] of Object.entries(need)) { const m = bestModel(n.id, f); if (m) giveToStock(n.id, m.id, Math.round(x * 0.15)); }
      }
    }
    function raise(owner, tpl, spots, count) {
      if (!spots.length) return;
      for (let i = 0; i < count; i++) equipFully(makeDivision(owner, tpl, spots[i % spots.length]), true);
    }
    function splitArmy(owner, rebel, territory, fraction) {
      const troops = [...divsOf(owner)];
      const posts = capture => {
        const side = territory.filter(s => s.rebel === capture);
        const border = side.filter(s => s.front);
        return (border.length ? border : side).map(s => mainOf(s.index));
      };
      const loyal = posts(false), rising = posts(true);
      const defect = Math.round(troops.length * fraction);
      const defectingStates = new Set(territory.filter(s => s.rebel).map(s => s.index));
      troops.sort((a, b) => defectingStates.has(stOf(b.prov)) - defectingStates.has(stOf(a.prov)));
      troops.forEach((d, i) => {
        d.owner = i < defect ? rebel : owner;
        const line = i < defect ? rising : loyal;
        relocate(d, line[i % line.length]);
        d.path = []; d.prog = 0; d.attack = 0;
      });
      moved();
    }
    function reassignArmy(from, to) {
      for (const d of divsOf(from)) { d.owner = to; d.path = []; d.prog = 0; d.attack = 0; }
      moved();
    }
    // the best model of a family this nation has researched, or the oldest one (bought abroad) if none
    function bestModel(nId, fam) {
      const list = modelsOf.get(fam) || [];
      return list.find(e => ctx.canMake(nId, e.id)) || list[list.length - 1] || null;
    }
    function equipFully(d, fromNothing) {
      for (const [f, need] of Object.entries(TPL[d.tpl].need)) {
        const m = bestModel(d.owner, f); if (!m) continue;
        d.eq[f] = fromNothing ? { [m.id]: need } : d.eq[f];
      }
      touch(d);
    }

    // ---- recruiting ----
    function canRecruit(nId, tpl, stateIndex) {
      const T = TPL[tpl]; if (!T) return { ok: false, why: "No such division" };
      const s = states[stateIndex - 1];
      if (!s || s.owner !== nId || sctrl[stateIndex] !== nId || ctrl[mainOf(stateIndex)] !== nId) return { ok: false, why: "Train divisions in your own, unoccupied states" };
      if (T.aiDesign && !templatesForRole(nId, ROLE_OF.get(tpl)).includes(tpl)) return { ok: false, why: "The division's equipment is not researched" };
      if (manpowerFree(nId) < T.men) return { ok: false, why: "Not enough manpower (" + Math.round(T.men / 1000) + "K men needed)" };
      return { ok: true };
    }
    function recruit(nId, tpl, stateIndex) {
      const r = canRecruit(nId, tpl, stateIndex); if (!r.ok) return r;
      const d = makeDivision(nId, tpl, mainOf(stateIndex), { train: Math.round(TRAIN_DAYS * (trainingFactor ? trainingFactor(nId) : 1)), org: 0 }); // hurried or slow drafts train longer
      d.deployTo = stateIndex; // trains "in the depots" (off the map) and deploys there when ready
      return { ok: true, division: d };
    }
    function disband(d) { if (d && !battleOf(d)) { removeDivision(d, "disband"); return true; } return false; }

    // ---- reinforcement and upgrades (daily, per nation) ----
    function reinforce(nId, days = 1) {
      const all = divsOf(nId);
      if (!all.length) return;
      let free = manpowerFree(nId);
      const stock = nations[nId].stockpile, bestInStock = new Map();
      for (const [f, models] of modelsOf) {
        for (const e of models) if ((stock[e.id] || 0) >= 0.5) { bestInStock.set(f, rank(e.id)); break; }
      }
      // the front before the depots (sorting positions by key compares exactly as sorting the divisions would)
      const key = all.map(d => (d.train ? 1 : 0) + fillOf(d) * 0.5);
      const order = all.map((_, i) => i).sort((a, b) => key[a] - key[b]), mine = order.map(i => all[i]);
      for (const d of mine) {
        if (cutOff(d)) continue; // nothing gets through to a pocket
        const T = TPL[d.tpl];
        let changed = false;
        if (d.men < T.men && free > 0) { const cost = 1 + docOf(nId, "reinforce"), add = Math.min(T.men - d.men, T.men * REINFORCE * days, free / cost); d.men += add; free -= add * cost; changed = true; }
        for (const [f, need] of T.equipment) {
          const held = d.eq[f] || (d.eq[f] = {});
          const availableRank = bestInStock.get(f) ?? -1;
          let have = 0, oldest = null, oldestRank = availableRank;
          for (const id in held) {
            const amount = held[id];
            have += amount;
            if (amount < 0.5 || availableRank < 0) continue;
            const modelRank = rank(id);
            if (modelRank < oldestRank) {
              oldest = id;
              oldestRank = modelRank;
            }
          }
          if (have < need - 0.01) {
            for (const [id, n] of takeFromStock(nId, f, Math.min(need - have, need * REINFORCE * days))) { held[id] = (held[id] || 0) + n; changed = true; }
          } else {
            // full: swap the oldest models held for newer ones in the stockpile
            if (!oldest) continue;
            const got = takeFromStock(nId, f, Math.min(held[oldest], need * UPGRADE * days), oldestRank);
            for (const [id, n] of got) { held[id] = (held[id] || 0) + n; held[oldest] -= n; giveToStock(nId, oldest, n); changed = true; }
            if (held[oldest] < 0.5) { giveToStock(nId, oldest, held[oldest]); delete held[oldest]; }
          }
        }
        if (changed) touch(d);
      }
    }

    // ---- who may stand where ----
    // at war? asked thousands of times a day: remembered for the length of one day's step (see beginTick)
    let warMemo = null, warNations = null, industrialPressure = null; // (warMemo: warPairs while a tick runs, else null)
    const warPairs = new PairMemo(nations.length);
    let tickDate = null, dayNumber = 0, calendarDay = 0;
    const activeBelligerents = () => new Set(wars.flatMap(w => [...w.attackers, ...w.defenders]));
    const enemies = (a, b) => {
      if (a < 0 || b < 0 || a === b) return false;
      if (!warMemo) return atWarWith(a, b);
      let v = warMemo.get(a, b); if (v === undefined) { v = atWarWith(a, b); warMemo.set(a, b, v); } return v;
    };
    const friendMemo = new PairMemo(nations.length);
    let accessCheck = () => false, planCheck = () => [];
    let navy = null; // navy.js, once there are seas: landings need a fleet holding the sea; supply crosses safe seas
    let air = null;  // air.js: who holds the sky over a battle, and dive bombers joining it
    let weather = null; // weather.js: mud, snow and frost
    let occupation = null; // occupation.js: resistance in held land
    const friendOf = (a, c) => { if (c === a) return true; if (c < 0) return false; let v = friendMemo.get(a, c); if (v === undefined) { v = allies(a).has(c) || sameSide(a, c) || accessCheck(c, a); friendMemo.set(a, c, v); } return v; };
    const friendly = (nId, i) => friendOf(nId, ctrl[i]);
    function sameSide(a, b) { return wars.some(w => (w.attackers.has(a) && w.attackers.has(b)) || (w.defenders.has(a) && w.defenders.has(b))); }
    const sidesAgainst = (a, foe) => wars.flatMap(w => w.attackers.has(a) && w.defenders.has(foe) ? [w.attackers] : w.defenders.has(a) && w.attackers.has(foe) ? [w.defenders] : []);
    const passable = (nId, i) => friendly(nId, i) || enemies(nId, ctrl[i]);
    const nbList = G ? Array.from({ length: P + 1 }, (_, i) => (G.adj[i] || []).concat(G.sea[i] || [])) : null; // built once
    const neighbours = i => (nbList ? nbList[i] || [] : []);
    const isSea = (a, b) => G && G.sea[a].includes(b);
    // over water a division can only ship to friendly ports: landing on an enemy coast needs a navy (Phase 7)
    const canEnter = (nId, from, to) => {
      if (!passable(nId, to)) return false;
      if (G.adj[from].includes(to)) return true;
      if (friendly(nId, to)) {
        if (isSea(from, to)) return true;
        return friendly(nId, from) && (!navy || (G.coast[from] && G.coast[to] && navy.seaLane(nId, from, to)));
      }
      // a landing on an enemy coast: only where our fleets hold the sea (1.5 to 1)
      return !!navy && enemies(nId, ctrl[to]) && friendly(nId, from) && !!G.coast[from] && !!G.coast[to] && navy.canLand(nId, from, to);
    };
    // terrain: how fast troops move through it, and how hard it is to attack into (HOI4-like)
    const TERRAIN = { plains: [1, 1], desert: [0.9, 1], forest: [0.8, 0.85], hills: [0.75, 0.75], mountain: [0.55, 0.6], jungle: [0.65, 0.7], marsh: [0.55, 0.6], urban: [1, 0.7] };
    const terrainOf = p => (G && G.terrain && TERRAIN[G.terrain[p]]) || TERRAIN.plains;

    // travel days between neighbouring states for a division (two coasts that don't touch: a sea voyage)
    const SEA_KM_DAY = 400, EMBARK_DAYS = 3, LANDING_PREP = 7; // a landing is planned for a week
    const touching = (a, b) => G.adj[a].includes(b) || G.sea[a].includes(b);
    function travelDays(d, a, b) {
      if (G && !touching(a, b)) return EMBARK_DAYS + G.dist(a, b) / SEA_KM_DAY + (enemies(d.owner, ctrl[b]) ? LANDING_PREP : 0);
      const s = stats(d), st = states[stOf(b) - 1], inf = (st && st.infra) || 2;
      const kmPerDay = Math.max(1, s.speed) * 8 * (0.75 + 0.08 * inf) * terrainOf(b)[0] * (weather ? weather.move(b) : 1);
      // by train: a railway through both, on our side of the line
      const train = G.rail && G.rail[a] && G.rail[b] && friendly(d.owner, a) && friendly(d.owner, b) ? 0.5 : 1;
      return G.dist(a, b) / kmPerDay * (isSea(a, b) ? 2 : 1) * train;
    }
    // how fast troops cross each province (roads and terrain), refreshed weekly (roads get built)
    let pfCache = null, pfWeek = -1;
    function provFactors() {
      const d0 = clock.now(), wk = Math.floor((d0.year * 372 + d0.month * 31 + d0.day) / 7);
      if (pfCache && pfWeek === wk) return pfCache;
      pfCache = new Float64Array(P + 1); pfWeek = wk;
      for (let p = 1; p <= P; p++) { const st = states[stOf(p) - 1], inf = (st && st.infra) || 2; pfCache[p] = (0.75 + 0.08 * inf) * terrainOf(p)[0]; }
      return pfCache;
    }
    // cheapest route by travel time through passable provinces (the destination may be hostile)
    let rBest = null, rPrev = null, rStamp = null, rGen = 0, rDone = null, rDoneAt = null;
    // the length of each land and sea step, fixed with the map: [adjacent..., then across the water...] per province
    let stepKm = null;
    const stepsFrom = i => {
      if (!stepKm) stepKm = new Array(P + 1);
      let k = stepKm[i];
      if (!k) { const a = G.adj[i], s = G.sea[i]; k = stepKm[i] = new Float64Array(a.length + s.length); for (let x = 0; x < a.length; x++) k[x] = G.dist(i, a[x]); for (let x = 0; x < s.length; x++) k[a.length + x] = G.dist(i, s[x]); }
      return k;
    };
    function route(d, to, friendlyOnly = false) {
      if (!G || d.prov === to) return [];
      if (!rBest) { rBest = new Float64Array(P + 1); rPrev = new Int32Array(P + 1); rStamp = new Uint32Array(P + 1); rDone = new Float64Array(P + 1); rDoneAt = new Uint32Array(P + 1); }
      const gen = ++rGen, best = i => (rStamp[i] === gen ? rBest[i] : Infinity);
      rStamp[d.prov] = gen; rBest[d.prov] = 0;
      const pf = provFactors(), sp = Math.max(1, stats(d).speed) * 8, owner = d.owner;
      // A*: no step is quicker than by train at best speed, so this never overestimates what is left
      const fastest = sp * 1.2 / 0.5, h = j => G.dist(j, to) / fastest;
      const open = new Heap(); open.push(h(d.prov), d.prov);
      const rail = G.rail;
      let friendI = 0; // friendly(owner, i) for the province being expanded, asked only when a railway needs it (0 not yet)
      const step = (c, i, j, strait, km) => {
        const fj = friendly(owner, j);
        if (strait ? !canEnter(owner, i, j) : !fj && !enemies(owner, ctrl[j])) return; // (a land step: canEnter is passable)
        if (friendlyOnly && !fj) return;
        const train = rail && rail[i] && rail[j] && fj && (friendI ||= friendly(owner, i) ? 1 : 2) === 1 ? 0.5 : 1;
        const t = km / (sp * pf[j] * (weather ? weather.move(j) : 1)) * (strait ? 2 : 1) * train;
        // through hostile land a route may go, but each enemy province costs a fight: weigh them heavier
        const w = c + t * (fj ? 1 : 2.5);
        if (w < best(j)) { rStamp[j] = gen; rBest[j] = w; rPrev[j] = i; open.push(w + h(j), j); }
      };
      while (open.size) {
        const i = open.topValue; open.drop();
        if (i === to) break;
        const c = best(i);
        // (popped again at the cost it was already expanded at: every step would find nothing shorter)
        if (rDoneAt[i] === gen && rDone[i] === c) continue;
        rDoneAt[i] = gen; rDone[i] = c; friendI = 0;
        const adj = G.adj[i], sea = G.sea[i], km = stepsFrom(i);
        for (let x = 0; x < adj.length; x++) step(c, i, adj[x], false, km[x]);
        for (let x = 0; x < sea.length; x++) step(c, i, sea[x], true, km[adj.length + x]);
      }
      if (best(to) === Infinity) return friendlyOnly ? null : seaRoute(d, to) || landingRoute(d, to);
      const path = []; for (let i = to; i !== d.prov; i = rPrev[i]) path.push(i);
      return path.reverse();
    }
    // no way by land to a friendly province: march to a port we can reach, sail to the port nearest the goal, march on
    function seaRoute(d, to) {
      if (!friendly(d.owner, to) || !G.coast) return null;
      const landFrom = new Set(), q = [d.prov]; landFrom.add(d.prov);
      while (q.length) { const i = q.pop(); for (const j of neighbours(i)) if (!landFrom.has(j) && friendly(d.owner, j)) { landFrom.add(j); q.push(j); } }
      const landTo = new Set([to]); q.push(to);
      while (q.length) { const i = q.pop(); for (const j of neighbours(i)) if (!landTo.has(j) && friendly(d.owner, j)) { landTo.add(j); q.push(j); } }
      // the landing port: the coast nearest the goal; the port of departure: our coast nearest that landing
      let b = 0, bd = Infinity;
      for (const x of landTo) if (G.coast[x] && !landFrom.has(x)) { const c = G.dist(x, to); if (c < bd) { bd = c; b = x; } }
      let a = 0; bd = Infinity;
      for (const x of landFrom) if (G.coast[x]) { const c = G.dist(d.prov, x) + G.dist(x, b) * 0.5; if (c < bd) { bd = c; a = x; } }
      if (!a || !b) return null;
      const leg1 = a === d.prov ? [] : route({ ...d, prov: d.prov }, a), leg2 = b === to ? [] : route({ ...d, prov: b }, to);
      if (leg1 === null || leg2 === null) return null;
      return [...leg1, b, ...leg2];
    }
    // a landing: march to our coast nearest the target, then cross where the fleet holds the sea
    function landingRoute(d, to) {
      if (!navy || !G.coast[to] || !enemies(d.owner, ctrl[to])) return null;
      const reach = [], seen = new Set([d.prov]), q = [d.prov];
      while (q.length) { const i = q.pop(); if (G.coast[i]) reach.push(i); for (const j of G.adj[i].concat(G.sea[i])) if (!seen.has(j) && friendly(d.owner, j)) { seen.add(j); q.push(j); } }
      reach.sort((a, b) => G.dist(a, to) - G.dist(b, to));
      for (const a of reach.slice(0, 12)) {
        if (!navy.canLand(d.owner, a, to)) continue;
        const leg = a === d.prov ? [] : route({ ...d }, a);
        if (leg) return [...leg, to];
      }
      return null;
    }
    function order(d, to) {
      if (!d || d.train) return { ok: false, why: d && d.train ? "Still training" : "No division" };
      if (d.retreat) return { ok: false, why: "Retreating" };
      const p = route(d, to);
      if (p === null) return { ok: false, why: G && G.coast[to] && enemies(d.owner, ctrl[to]) && navy ? "No way there - to land on that coast your fleet must hold the sea off it (1.5 to 1)" : "No way there - you can only enter your own, allied or enemy land" };
      d.path = p; d.prog = 0; d.attack = 0; d.rest = false;
      return { ok: true, days: Math.round(p.reduce((a, j, k) => a + travelDays(d, k ? p[k - 1] : d.prov, j), 0)) };
    }
    const enemyDivsIn = (nId, i) => divsAt(i).filter(x => !x.train && enemies(nId, x.owner));

    // ---- supply: how many divisions a state can feed, and whether the way home is open ----
    const supplyCache = new Map(); // nation -> { key, set }
    let ctrlVer = 0;
    // the capital STATE while it holds out (else the biggest state still held); capProv: its main province
    function capitalNow(nId) {
      const c = capitalOf(nId);
      if (c && ctrl[mainOf(c)] === nId) return c;
      const own = nations[nId].states.filter(s => ctrl[mainOf(s.index)] === nId).sort((a, b) => (b.manpower || 0) - (a.manpower || 0));
      return own.length ? own[0].index : 0;
    }
    const capProv = nId => { const c = capitalNow(nId); return c ? mainOf(c) : 0; };
    // ---- supply lines: the friendly land joined to the capital (and, by safe sea lanes, beyond) ----
    // The land is worked out once per SIDE (allies, co-belligerents and those granting access see the same friendly
    // ground): every friendly province labelled with its connected piece. A nation's supply is the piece holding its
    // capital, plus pieces its divisions stand in that a safe sea lane reaches. Refreshed at most every few days.
    const sideCache = new Map(); // side key -> { day, ver, lbl: Int32Array, ports: Map(label -> [coastal provinces]) }
    const fresh = (c, dn, salt) => c && dn - c.day < 10 && (c.ver === ctrlVer || (dn + salt) % 5 !== 0);
    function sideOf(nId) {
      const F = new Set([nId]);
      for (const a of allies(nId)) F.add(a);
      for (const w of wars) { if (w.attackers.has(nId)) w.attackers.forEach(x => F.add(x)); if (w.defenders.has(nId)) w.defenders.forEach(x => F.add(x)); }
      for (const n of nations) if (n.id !== nId && accessCheck(n.id, nId)) F.add(n.id);
      return F;
    }
    function sideLabels(F, dn) {
      const key = [...F].sort((a, b) => a - b).join(","), salt = key.length;
      let c = sideCache.get(key);
      if (fresh(c, dn, salt)) return c;
      const lbl = new Int32Array(P + 1).fill(-1), ports = new Map(), members = [];
      // F.has(ctrl[p]) as a lookup table by nation
      let top = 0; for (const x of F) if (x >= top) top = x + 1;
      const inF = new Uint8Array(top); for (const x of F) if (x >= 0) inF[x] = 1;
      const on = p => { const c = ctrl[p]; return c >= 0 && c < top && inF[c] === 1; };
      // the side's provinces in province order (as a walk over the whole map would meet them)
      let held = [];
      for (const x of F) held = held.concat(provincesHeldBy(x));
      if (F.size > 1) held.sort((a, b) => a - b);
      let k = 0;
      for (const p of held) {
        if (lbl[p] >= 0) continue;
        const id = k++, q = [p], list = []; lbl[p] = id;
        while (q.length) {
          const i = q.pop();
          if (G.coast && G.coast[i] && list.length < 24) list.push(i);
          for (const j of neighbours(i)) if (lbl[j] < 0 && on(j)) { lbl[j] = id; q.push(j); }
        }
        ports.set(id, list.sort((a, b) => (G.vp[b] || 0) - (G.vp[a] || 0))); // (up to 24, the biggest first)
      }
      for (const p of held) (members[lbl[p]] ??= []).push(p);
      c = { day: dn, ver: ctrlVer, lbl, ports, members };
      sideCache.set(key, c);
      if (sideCache.size > 64) sideCache.delete(sideCache.keys().next().value); // old alliances
      return c;
    }
    function connected(nId) {
      const day = tickDate || clock.now(), dn = tickDate ? dayNumber : day.year * 372 + day.month * 31 + day.day;
      const c = supplyCache.get(nId);
      if (fresh(c, dn, nId)) return c.set;
      const start = capProv(nId), bySea = new Map(), linked = new Set(), seaPort = new Map();
      let lbl = null, home = -1, members = [];
      if (start && G) {
        const side = sideLabels(sideOf(nId), dn);
        lbl = side.lbl; members = side.members; home = lbl[start];
        // land beyond the sea (colonies, a bridgehead, an ally's coast) is supplied through a port, if the lane is safe
        if (navy && home >= 0) {
          // (from the eight biggest home ports to any of the far piece's: a colony whose only safe harbour is small still counts)
          const homePorts = (side.ports.get(home) || []).slice(0, 8), tried = new Set([home]);
          for (const d of divsOf(nId)) {
            const L = lbl[d.prov]; if (L < 0 || tried.has(L)) continue;
            tried.add(L);
            let link = 0;
            for (const a of side.ports.get(L) || []) { for (const h of homePorts) if (navy.seaLane(nId, h, a)) { link = a; break; } if (link) break; }
            if (!link) continue;
            const loss = Math.max(...(G.coastRegions[link] || [0]).map(r => (r ? navy.raidLoss(r, nId) : 0)));
            linked.add(L); bySea.set(L, 0.8 * (1 - loss)); seaPort.set(L, link); // a long way round: never quite full
          }
        }
      }
      const has = p => !!lbl && lbl[p] >= 0 && (lbl[p] === home || linked.has(lbl[p]));
      // (in province order; worked out once, as the set never changes)
      let list = null;
      const set = { has, [Symbol.iterator]() {
        if (!list) {
          if (home < 0) list = [];
          else if (!linked.size) list = members[home];
          else { list = []; for (let p = 1; p <= P; p++) if (has(p)) list.push(p); }
        }
        return list[Symbol.iterator]();
      } };
      supplyCache.set(nId, { ver: ctrlVer, day: dn, set, bySea, lbl, seaPort });
      return set;
    }
    // a state's roads and depots feed so many divisions; crowd more into it and all go hungry
    let planningSupply = null;
    function supplyOf(d) {
      if (!planningSupply) return effectiveSupply(d);
      const key = d.owner * (P + 1) + d.prov;
      let supply = planningSupply.get(key);
      if (supply === undefined) {
        supply = effectiveSupply(d);
        planningSupply.set(key, supply);
      }
      return supply;
    }
    function supplyCapacity(s, owner) {
      return (2 + (s.infra || 2) * 1.5 + Math.min(9, provsOf(s.index).length - 1)) * (s.owner === owner ? 1 : 0.7);
    }
    function effectiveSupply(d) {
      const st = stOf(d.prov), s = states[st - 1]; if (!s) return 1;
      let cap = supplyCapacity(s, d.owner);
      const op = expeditions.get(d.owner);
      if (op) {
        // A stocked embarkation port can assemble a wave. Its transports also carry supplies
        // for the first weeks ashore, provided the beachhead is still connected.
        if (!op.landed && d.prov === op.base && friendly(d.owner, op.base)) cap += 28;
        else if (op.landed && friendly(d.owner, op.target) && G.dist(d.prov, op.target) <= 150) cap += 15;
      }
      const fr = friendly(d.owner, d.prov);
      let here = 0; for (const x of divsInState(st)) if (!x.train && (x.owner === d.owner || (fr && friendOf(d.owner, x.owner)))) here++;
      let f = Math.min(1, cap / Math.max(1, here));
      f *= logistics(d.owner, d.prov);
      if (occupation) f *= occupation.supply(d.owner, d.prov); // partisans on the supply lines
      if (weather?.supply) f *= weather.supply(d.prov);           // mud, snow and storms choke the roads
      if (cutOff(d)) f *= 0.25;
      else if (navy) { const c = supplyCache.get(d.owner), s = c && c.bySea && c.lbl && c.bySea.get(c.lbl[d.prov]); if (s !== undefined) f *= s; }
      return s.stronghold && friendOf(d.owner, sctrl[st]) ? Math.min(1, f * 1.1) : f;
    }
    // ---- logistics: how far a province is from a supply hub (railways are short, mountains long) ----
    // hubs: the map's (HOI4's supply nodes, or our big railed cities), the capital and the big ports; recomputed weekly
    const logiCache = new Map();
    function logistics(nId, p) {
      if (!G || !G.hubs || !G.hubs.length) return 1;
      const d0 = tickDate || clock.now(), week = Math.floor(((tickDate ? dayNumber : d0.year * 372 + d0.month * 31 + d0.day) + nId) / 14); // every two weeks, staggered
      let c = logiCache.get(nId);
      const cap = capProv(nId); // (a fallen capital: the roads now run from the new one)
      if (!c || c.week !== week || c.cap !== cap) { c = { week, cap, dist: hubDistances(nId, c && c.dist) }; logiCache.set(nId, c); }
      const k = c.dist[p];
      return k === undefined || !isFinite(k) ? 0.45 : Math.max(0.45, Math.min(1, 1.1 - 0.06 * k));
    }
    // per province, fixed with the map: the cost of a step off the railway (mountains, jungle and marsh 1.5, else 1)
    const OVERSEA_HUB = 4;
    let roughCost = null;
    const friendScratch = [];
    let cutStamp = null, cutVal = null, cutGen = 0;
    function hubDistances(nId, reuse) {
      if (!roughCost) {
        roughCost = new Float64Array(P + 1);
        for (let p = 0; p <= P; p++) { const t = G.terrain && G.terrain[p]; roughCost[p] = t === "mountain" || t === "jungle" || t === "marsh" ? 1.5 : 1; }
      }
      // friendly(nId, p) for this search, by controller (0 unknown, 1 no, 2 yes): nothing changes hands while it runs
      const fr = friendScratch; fr.length = 0;
      const isFriendly = p => { const c = ctrl[p]; if (c < 0) return c === nId; let v = fr[c]; if (v === undefined) fr[c] = v = friendOf(nId, c) ? 2 : 1; return v === 2; };
      // (a railway cut by partisans, per province for this search: resistance changes only weekly)
      if (!cutStamp) { cutStamp = new Uint32Array(P + 1); cutVal = new Uint8Array(P + 1); }
      const gen = ++cutGen;
      const railCut = p => { if (cutStamp[p] !== gen) { cutStamp[p] = gen; cutVal[p] = occupation.railCut(p) ? 1 : 0; } return cutVal[p] === 1; };
      const best = (reuse || new Float32Array(P + 1)).fill(Infinity), open = new Heap(); // (the nation's last map, no longer read)
      const start = (p, c = 0) => { if (isFriendly(p) && best[p] > c) { best[p] = c; open.push(c, p); } };
      // (overseas - France in 1944, Libya, inland China - a railway town taken is no full depot: its lines wrecked and
      // cut off from home, it feeds as if OVERSEA_HUB provinces further off; the ports carry the rest, as in HOI4)
      connected(nId);
      const sc = supplyCache.get(nId), home = sc?.lbl && capProv(nId) ? sc.lbl[capProv(nId)] : undefined;
      for (const h of G.hubs) start(h, home === undefined || sc.lbl[h] === home ? 0 : OVERSEA_HUB);
      const cap = capProv(nId); if (cap) start(cap);
      for (const p of coastalHubs) start(p);
      for (const s of states) if (s.hub) start(mainOf(s.index)); // supply hubs built in play (Construction)
      // land supplied over the sea is fed from the port its convoys use (else an island with no big port sat at the floor)
      for (const p of supplyCache.get(nId)?.seaPort?.values() || []) start(p);
      const rail = G.rail, adj = G.adj;
      while (open.size) {
        const c = open.topKey, i = open.topValue; open.drop(); if (c > best[i]) continue;
        const railI = rail && rail[i] && !(occupation && railCut(i)); // partisans blow the line
        for (const j of adj[i]) {
          if (!isFriendly(j)) continue;
          const w = c + (railI && rail[j] && !(occupation && railCut(j)) ? 0.3 : roughCost[j]);
          if (w < best[j]) { best[j] = w; open.push(w, j); }
        }
      }
      return best;
    }
    // at war and no friendly road home to the capital: no supply, no replacements
    const vpOf = p => (G && G.vp ? G.vp[p] || 0 : 0);
    // (the supply map is redrawn every few days: land taken since then that borders supplied ground of ours is supplied
    // through it - else a spearhead a day ahead of the map would count as a pocket and waste away)
    const cutOff = d => {
      if (!G || !atWarAny(d.owner)) return false;
      const set = connected(d.owner);
      return !set.has(d.prov) && !(friendly(d.owner, d.prov) && G.adj[d.prov].some(j => set.has(j) && friendly(d.owner, j)));
    };
    const atWarAny = nId => warNations ? warNations.has(nId) : wars.some(w => w.attackers.has(nId) || w.defenders.has(nId));

    // ---- battles ----
    let battleIdx = null;
    // ---- generals: the player names a general to each front (an air zone); every division there fights with his
    // attack and defence skill, GEN_SKILL a level. Stored with his skills so the rules need no outside data. ----
    const GEN_SKILL = 0.03;
    const command = new Map(); // nId -> Map(zone -> { id, name, atk, def })
    const zoneOfProv = p => (G && G.zoneOf ? G.zoneOf[p] : 0) || 0;
    // (a division in an army fights under the army's general; else under the front's, as old saves name them)
    function commanderOf(d) { if (d.army) { const a = armyById(d.army); if (a && a.gen) return a.gen; } const m = command.get(d.owner); return m ? m.get(zoneOfProv(d.prov)) || null : null; }
    function setCommander(nId, zone, gen) {
      if (!command.has(nId)) command.set(nId, new Map());
      const m = command.get(nId);
      if (!gen) { m.delete(zone); return { ok: true }; }
      for (const [z, g] of m) if (g.id === gen.id && z !== zone) m.delete(z); // one front each
      m.set(zone, { id: String(gen.id), name: String(gen.name).slice(0, 60), atk: Math.max(0, Math.min(7, gen.atk | 0)), def: Math.max(0, Math.min(7, gen.def | 0)) });
      return { ok: true };
    }
    const commandsOf = nId => new Map(command.get(nId) || []);

    // ---- armies (the player's): up to 24 divisions under a general, one order at a time - Hold (stay and dig in),
    // Defend line (spread along the front near the army), Attack toward a province (the general pushes there with the
    // computer's own attack logic, restricted to his army), Reserve (wait behind the line, plug gaps). The army's
    // general gives its divisions his attack and defence, GEN_SKILL a level. A division moved by hand carries that
    // out, then returns to its army's order. The computer's own nations never form armies. ----
    const ARMY_MAX = 24, ARMY_ORDERS = ["hold", "defend", "attack", "reserve"];
    const BOLDNESS = [1.6, 1.3, 1.05]; // careful, balanced, all-out: the edge an attack wants before it goes in
    const STALL_DAYS = 30, WARN_DAYS = 30;
    const forces = []; // { id, owner, name, gen, order, target, at, aggr, since, best, bestDay, stalled, warned, post }
    let armySeq = 1;
    const armyById = id => forces.find(a => a.id === id) || null;
    const armiesOf = nId => forces.filter(a => a.owner === nId);
    const divsOfArmy = a => divsOf(a.owner).filter(d => d.army === a.id);
    const armyOf = d => (d && d.army ? armyById(d.army) : null);
    const skill = v => Math.max(0, Math.min(7, v | 0));
    const cleanGen = gen => ({ id: String(gen.id), name: String(gen.name).slice(0, 60), atk: skill(gen.atk), def: skill(gen.def) });
    function armyName(nId) {
      const used = new Set(armiesOf(nId).map(a => a.name));
      for (let k = 1; ; k++) if (!used.has(ordinal(k) + " Army")) return ordinal(k) + " Army";
    }
    // the division standing nearest all the others: where the army is
    function centreOf(list) {
      let best = 0, cost = Infinity;
      for (const d of list) { const c = list.reduce((a, e) => a + (G ? G.dist(d.prov, e.prov) : 0), 0); if (c < cost) { cost = c; best = d.prov; } }
      return best;
    }
    const goalOf = d => d.path.at(-1) ?? d.prov;
    // stop attacking (a new order that is not an attack): out of the battles it started, its march cancelled
    function callOff(d) {
      if (d.retreat) return;
      let left = false;
      for (const [i, b] of battles) if (b.attackers.includes(d.id)) { b.attackers = b.attackers.filter(x => x !== d.id); left = true; if (!b.attackers.length) battles.delete(i); }
      if (left) battleIdx = null;
      d.attack = 0; if (!battleOf(d)) { d.path = []; d.prog = 0; }
    }
    function formArmy(nId, ids, opts = {}) {
      const list = [...new Set(ids)].map(byId).filter(d => d && d.owner === nId && !d.train);
      if (!list.length) return { ok: false, why: "Select some divisions first" };
      if (list.length > ARMY_MAX) return { ok: false, why: "An army holds " + ARMY_MAX + " divisions at most - you picked " + list.length };
      const a = { id: armySeq++, owner: nId, name: String(opts.name || armyName(nId)).slice(0, 40), gen: null, order: "hold", target: 0, at: centreOf(list), aggr: 1, since: campaignDay() };
      forces.push(a);
      // (a division on the march finishes it first, then takes the army's order)
      for (const d of list) { d.army = a.id; d.auto = false; d.manual = d.path.length > 0 || !!battleOf(d); }
      if (opts.gen) setArmyGeneral(a.id, opts.gen);
      return { ok: true, army: a };
    }
    function addToArmy(id, ids) {
      const a = armyById(id); if (!a) return { ok: false, why: "No such army" };
      const list = [...new Set(ids)].map(byId).filter(d => d && d.owner === a.owner && !d.train && d.army !== a.id);
      const room = ARMY_MAX - divsOfArmy(a).length;
      if (list.length > room) return { ok: false, why: a.name + " has room for " + room + " more (" + ARMY_MAX + " at most)" };
      for (const d of list) { d.army = a.id; d.auto = false; d.manual = d.path.length > 0 || !!battleOf(d); }
      return { ok: true, n: list.length };
    }
    function leaveArmy(ids) { for (const d of ids.map(byId)) if (d) { d.army = 0; d.manual = false; } return { ok: true }; }
    function disbandArmy(id) {
      const a = armyById(id); if (!a) return { ok: false, why: "No such army" };
      for (const d of divsOfArmy(a)) { d.army = 0; d.manual = false; }
      forces.splice(forces.indexOf(a), 1);
      return { ok: true };
    }
    function setArmyGeneral(id, gen) {
      const a = armyById(id); if (!a) return { ok: false, why: "No such army" };
      if (!gen) { a.gen = null; return { ok: true }; }
      const g = cleanGen(gen);
      for (const b of armiesOf(a.owner)) if (b !== a && b.gen && b.gen.id === g.id) b.gen = null; // one army each
      const m = command.get(a.owner); if (m) for (const [z, c] of m) if (c.id === g.id) m.delete(z); // (and off any old front)
      a.gen = g;
      return { ok: true };
    }
    function setArmyAggression(id, level) { const a = armyById(id); if (!a) return { ok: false, why: "No such army" }; a.aggr = Math.max(0, Math.min(2, level | 0)); return { ok: true }; }
    function setArmyOrder(id, order, target = 0) {
      const a = armyById(id); if (!a) return { ok: false, why: "No such army" };
      if (!ARMY_ORDERS.includes(order)) return { ok: false, why: "Unknown order" };
      if (order === "attack" && !(G && target >= 1 && target <= P)) return { ok: false, why: "Pick a target on the map" };
      const ds = divsOfArmy(a).filter(d => !d.train);
      // an attack on our own side's land: the army goes there and holds the line
      if (order === "attack" && friendly(a.owner, target)) { order = "defend"; a.at = target; }
      else a.at = order === "attack" ? target : centreOf(ds) || a.at;
      Object.assign(a, { order, target: order === "attack" ? target : 0, since: campaignDay(), best: Infinity, bestDay: campaignDay(), stalled: false, post: 0, line: null });
      // the new order takes over at once (divisions moved by hand finish their move first)
      for (const d of ds) if (!d.manual) { if (order === "attack") { if (!battleOf(d) && !d.retreat) { d.path = []; d.prog = 0; } } else callOff(d); }
      return { ok: true, order };
    }
    // our land along the front (enemy land next door; at peace, or with no war front near, any foreign border),
    // nearest a point: the k nearest provinces
    function frontNear(nId, reach, at, k, warOnly = false) {
      const war = atWarAny(nId), line = [], border = [];
      for (const i of reach) {
        if (!friendly(nId, i)) continue;
        let foe = false, foreign = false;
        for (const j of G.adj[i]) {
          const c = ctrl[j]; if (c < 0 || friendly(nId, j)) continue;
          if (war && enemies(nId, c)) { foe = true; break; }
          foreign = true;
        }
        if (foe) line.push(i); else if (foreign && ctrl[i] === nId) border.push(i);
      }
      const near = list => list.sort((a, b) => G.dist(a, at) - G.dist(b, at) || a - b);
      near(line);
      if (!warOnly && (!line.length || G.dist(line[0], at) > 500)) return near(border).slice(0, k);
      return line.slice(0, k);
    }
    const hostileNear = (nId, i) => G.adj[i].reduce((n, j) => n + (enemies(nId, ctrl[j]) ? enemyDivsIn(nId, j).length : 0), 0);
    // spread along the front near the army: one division a sector at least, more where the enemy is massed
    function defendLine(a, ds) {
      if (!ds.length) return;
      const nId = a.owner, reach = connected(nId);
      const line = frontNear(nId, reach, a.at || centreOf(ds), Math.max(1, Math.ceil(ds.length / 2)));
      a.line = line; // (for the map)
      if (!line.length) return;
      const posts = new Map(line.map(i => [i, { i, quota: 1, has: 0, w: 1 + hostileNear(nId, i) }]));
      let left = ds.length - line.length;
      while (left-- > 0) { let best = null; for (const p of posts.values()) if (!best || p.w / (p.quota + 1) > best.w / (best.quota + 1)) best = p; best.quota++; }
      const free = [];
      for (const d of ds) {
        if (battleOf(d)) { const p = posts.get(d.prov); if (p) p.has++; continue; }
        const p = posts.get(goalOf(d));
        if (p && p.has < p.quota) { p.has++; continue; }
        free.push(d);
      }
      for (const d of free) {
        let best = null, cost = Infinity;
        for (const p of posts.values()) if (p.has < p.quota) { const c = G.dist(d.prov, p.i) / (p.has ? 1 : 3); if (c < cost) { cost = c; best = p; } }
        if (!best) break;
        const path = route(d, best.i, true);
        if (path === null) continue;
        d.path = path; d.prog = 0; best.has++;
      }
    }
    // wait behind the front near the army; at war, send a division to any sector of it the enemy could walk into
    function reserveLine(a, ds) {
      if (!ds.length) return;
      const nId = a.owner, reach = connected(nId), war = atWarAny(nId), at = a.at || centreOf(ds);
      const line = frontNear(nId, reach, at, Math.max(4, Math.ceil(ds.length / 2)));
      const onLine = new Set(line);
      a.line = line;
      if (!a.post || ctrl[a.post] !== nId || onLine.has(a.post)) {
        const rear = new Set();
        for (const i of line) for (const j of G.adj[i]) if (ctrl[j] === nId && reach.has(j) && !onLine.has(j) && !G.adj[j].some(k => enemies(nId, ctrl[k]))) rear.add(j);
        a.post = [...rear].sort((x, y) => Number(!!G.rail?.[y]) - Number(!!G.rail?.[x]) || vpOf(y) - vpOf(x) || G.dist(x, at) - G.dist(y, at) || x - y)[0] ||
          (ctrl[at] === nId ? at : 0);
      }
      const idle = [];
      for (const d of ds) {
        if (battleOf(d)) continue;
        // (a division plugging a gap stays while it is the only one there)
        const g = goalOf(d);
        if (onLine.has(g) && hostileNear(nId, g) && !divsAt(g).some(u => u !== d && friendOf(nId, u.owner) && !u.path.length)) continue;
        idle.push(d);
      }
      if (war) for (const i of line) {
        if (!hostileNear(nId, i)) continue;
        if (divisions.some(u => friendOf(nId, u.owner) && !u.train && goalOf(u) === i)) continue; // held, or help on the way
        let best = null, cost = Infinity;
        for (const d of idle) { const c = G.dist(d.prov, i); if (c < cost) { cost = c; best = d; } }
        if (!best) break;
        const path = route(best, i, true);
        if (path === null) continue;
        best.path = path; best.prog = 0; idle.splice(idle.indexOf(best), 1);
      }
      if (a.post) for (const d of idle) {
        if (goalOf(d) === a.post) continue;
        const path = route(d, a.post, true);
        if (path !== null) { d.path = path; d.prog = 0; }
      }
    }
    // how the army is doing: its battles (the share of the fighting going our way), its strength
    function armyStatus(a) {
      const ds = divsOfArmy(a).filter(d => !d.train), war = atWarAny(a.owner);
      let n = 0, sum = 0, org = 0, men = 0;
      for (const d of ds) {
        org += d.org / (maxOrgOf(d) || 1); men += Math.min(1, d.men / TPL[d.tpl].men);
        const i = battleOf(d), b = i && battles.get(i); if (!b) continue;
        n++; sum += b.attackers.includes(d.id) ? b.share ?? 0.5 : 1 - (b.share ?? 0.5);
      }
      const share = n ? sum / n : null, k = ds.length || 1;
      let trend;
      if (!ds.length) trend = "no divisions";
      else if (n) trend = share >= 0.55 ? "winning" : share <= 0.42 ? "losing" : "fighting hard";
      else if (!war) trend = a.order === "attack" ? "waiting for war" : "at peace";
      else if (a.order === "attack") trend = a.stalled ? "stalled" : ds.some(d => d.path.length) ? "moving up" : "looking for an opening";
      else if (ds.some(d => d.path.length && !d.manual)) trend = "moving into place";
      else trend = a.order === "reserve" ? "ready" : "holding";
      return { order: a.order, where: a.order === "attack" ? a.target : a.at, trend, battles: n, share, divisions: ds.length, org: org / k, str: men / k, aggr: a.aggr, stalled: !!a.stalled };
    }
    // the player's armies carry out their orders (every two days, from game.js); telegrams go out through on("army", ...)
    function runArmies(nId) {
      if (!G) return;
      const today = campaignDay(), war = atWarAny(nId);
      for (const d of divsOf(nId)) if (d.army && d.manual && !d.path.length && !battleOf(d) && !d.retreat) d.manual = false; // done: back under orders
      for (const a of armiesOf(nId)) {
        const all = divsOfArmy(a).filter(d => !d.train);
        if (!all.length) continue;
        const ds = all.filter(d => !d.manual && !d.retreat);
        if (a.order === "attack") {
          if (friendOf(nId, ctrl[a.target])) { // taken: hold it
            const where = a.target;
            Object.assign(a, { order: "defend", at: where, target: 0, since: today, stalled: false });
            fire("army", a, "taken", where);
            defendLine(a, ds);
            continue;
          }
          if (!war) continue;
          aiWar(nId, BOLDNESS[a.aggr] ?? 1.3, d => d.army === a.id && !d.manual, { goal: a.target, width: Math.max(3, Math.ceil(all.length / 3)) });
          const near = Math.min(...all.map(d => G.dist(d.prov, a.target)));
          if (near < (a.best ?? Infinity) - 20) { a.best = near; a.bestDay = today; a.stalled = false; }
          else if (!a.stalled && today - (a.bestDay ?? today) >= STALL_DAYS) { a.stalled = true; fire("army", a, "stalled", a.target); }
        } else if (a.order === "defend") defendLine(a, ds);
        else if (a.order === "reserve") reserveLine(a, ds);
        if (war) {
          const s = armyStatus(a);
          if (s.battles >= 2 && (s.share < 0.3 || s.org < 0.25) && today - (a.warned ?? -Infinity) >= WARN_DAYS) { a.warned = today; fire("army", a, "losing", s); }
        }
      }
    }

    // ---- division designs of the player's own (the War Office's designer) ----
    let customSeq = 0;
    function designTemplate(nId, name, battalions) {
      const b = {};
      for (const [k, c] of Object.entries(battalions || {})) { const n = c | 0; if (!BATTALIONS[k]) return { ok: false, why: "Unknown battalion" }; if (n > 0) b[k] = Math.min(25, n); }
      const width = Object.entries(b).reduce((a, [k, c]) => a + BATTALIONS[k].width * c, 0);
      if (!Object.keys(b).some(k => BATTALIONS[k].org)) return { ok: false, why: "A division needs at least one infantry, cavalry or tank battalion" };
      if (width > 40) return { ok: false, why: "Too wide: " + width + " (40 at most)" };
      const nm = String(name || "").trim().slice(0, 32) || "Division";
      const key = "custom_" + nId + "_" + customSeq++;
      TEMPLATES[key] = { name: nm, short: nm.replace(/ Division$/, ""), battalions: b, custom: nId };
      TPL[key] = templateInfo(key);
      return { ok: true, key };
    }
    function dropTemplate(key) {
      const t = TEMPLATES[key]; if (!t || t.custom === undefined) return { ok: false, why: "Only your own designs can be deleted" };
      if (divisions.some(d => d.tpl === key)) return { ok: false, why: "Divisions of this design still serve" };
      delete TEMPLATES[key]; delete TPL[key];
      return { ok: true };
    }

    function battleOf(d) {
      if (!battleIdx) { battleIdx = new Map(); for (const [i, b] of battles) { for (const id of b.attackers) battleIdx.set(id, i); for (const id of b.defenders) battleIdx.set(id, i); } }
      return battleIdx.get(d.id) || 0;
    }
    function sideNumbers(list, foe) {
      let soft = 0, hard = 0, def = 0, bt = 0, armour = 0, pierce = 0, w = 0, hardness = 0;
      for (const d of list) {
        const s = stats(d), sup = supplyOf(d), o = s.maxOrg ? Math.max(0.25, d.org / s.maxOrg) : 1;
        const g = commanderOf(d), ga = g ? 1 + GEN_SKILL * g.atk : 1, gd = g ? 1 + GEN_SKILL * g.def : 1; // the front's general
        // a division that has held its ground digs in: up to +10% defence after ENTRENCH_DAYS standing still (+30% with Deep Planning)
        soft += s.soft * sup * o * ga; hard += s.hard * sup * o * ga; def += s.defense * sup * (1 + entrenchMax(d.owner) * (d.dug || 0)) * gd; bt += s.breakthrough * sup * ga;
        armour += s.armour * s.width; hardness += s.hardness * s.width; w += s.width; pierce = Math.max(pierce, s.piercing);
      }
      return { soft, hard, def, bt, armour: w ? armour / w : 0, hardness: w ? hardness / w : 0, pierce };
    }
    const approaches = list => Math.min(4, new Set(list.map(d => d.prov)).size);
    const attackWidth = list => COMBAT_WIDTH + 30 * Math.max(0, approaches(list) - 1);
    function frontline(list, width = COMBAT_WIDTH, spread = false) {
      const out = []; let w = 0;
      const strength = d => {
        const s = stats(d);
        return spread ? (s.soft + s.hard + s.breakthrough) * d.org / s.width : d.org / (s.maxOrg || 1);
      };
      let ready = [...list].sort((a, b) => strength(b) - strength(a) || a.id - b.id); // ties by id: the same after a load
      if (spread && width > COMBAT_WIDTH) {
        const origins = new Set(), first = [], rest = [];
        for (const d of ready) {
          (origins.has(d.prov) ? rest : first).push(d);
          origins.add(d.prov);
        }
        ready = first.concat(rest);
      }
      for (const d of ready) {
        const dw = stats(d).width; if (out.length && w + dw > width) continue; out.push(d); w += dw;
      }
      return out;
    }
    function fightDay(i, b) {
      let att = b.attackers.map(byId).filter(d => d && d.org > 0.5);
      let def = divsAt(i).filter(x => !x.train && !x.retreat && att.some(a => enemies(a.owner, x.owner)));
      if (!att.length || !def.length) return false;
      b.defenders = def.map(d => d.id); // reserves under fire cannot rest or redeploy out of the battle
      const reserves = def;
      const flanks = approaches(att) - 1;
      att = frontline(att, COMBAT_WIDTH + 30 * flanks, true); def = frontline(def);
      const A = sideNumbers(att), D = sideNumbers(def);
      const sea = att.every(d => !G || !G.adj[d.prov].includes(i)) ? 0.5 : 1; // crossing water (a strait or a landing): -50%
      const rollA = 0.85 + rng() * 0.3, rollD = 0.85 + rng() * 0.3;
      const atkA = (A.soft * (1 - D.hardness) + A.hard * D.hardness) * (A.pierce < D.armour ? 0.5 : 1) * assaultPower(A, D, flanks) * preparation(att, i) * sea * terrainOf(i)[1] * riverAt(att, i) * weatherFor(att[0].owner, i) * rollA;
      const navalFire = navy && G.coast[i] ? navy.shoreFire(att[0].owner, i) : 0;
      const atkD = (D.soft * (1 - A.hardness) + D.hard * A.hardness) * (D.pierce < A.armour ? 0.5 : 1) * rollD * (1 - navalFire);
      let hitsOnD = defendedHits(atkA, D.def, att, i, flanks);
      let hitsOnA = 0.1 * Math.min(atkD, A.bt) + 0.4 * Math.max(0, atkD - A.bt);
      // the air war above: the side holding the sky fights better, dive bombers add hits (anti-air blunts them)
      const sky = air && air.battle(i, att[0].owner, def[0].owner, def.reduce((a, d) => a + stats(d).air, 0), att.reduce((a, d) => a + stats(d).air, 0));
      if (sky) { hitsOnD = hitsOnD * sky.att + sky.casOnDef; hitsOnA = hitsOnA * sky.def + sky.casOnAtt; b.sky = sky; }
      hurt(def, hitsOnD, A.pierce >= D.armour ? 1 : 0.5, att);
      hurt(att, hitsOnA, D.pierce >= A.armour ? 1 : 0.5, def);
      // Reserves can replace losses, but still suffer disruption when the line comes under pressure.
      if (hitsOnD > hitsOnA) {
        const line = new Set(def);
        for (const d of reserves) if (!line.has(d)) d.org = Math.max(0, d.org - (hitsOnD - hitsOnA) * 0.15);
      }
      // A front that has collapsed cannot keep feeding fresh reserves into the same position.
      b.broken = att.some(d => d.org >= maxOrgOf(d) * 0.3) &&
        sumOrg(def) < def.length * 0.5 && (hitsOnD > hitsOnA * 1.5 || flanks || A.armour > D.pierce);
      b.days++; b.lastAtt = hitsOnD; b.lastDef = hitsOnA;
      b.share = (sumOrg(att) + 1) / (sumOrg(att) + sumOrg(def) + 2); // who's winning, for the map
      return true;
    }
    const sumOrg = list => list.reduce((a, d) => a + d.org / (maxOrgOf(d) || 1), 0);
    const assaultPower = (a, d, flanks) => 1.2 + 0.5 * flanks + (a.armour > d.pierce ? 0.65 : 0);
    function fortLevel(p, landing) {
      return ctx.fortLevel?.(landing ? "coastalFort" : "fort", p) || 0;
    }
    function defendedHits(attack, defense, attackers, p, flanks) {
      const landing = G && attackers.every(d => !G.adj[d.prov].includes(p));
      attack *= Math.max(0.1, 1 - 0.15 * Math.max(0, fortLevel(p, landing) - flanks));
      const covered = defense / (1 + 0.4 * flanks);
      return (0.1 * Math.min(attack, covered) + 0.4 * Math.max(0, attack - covered));
    }
    // attacking over a river: -20% (a great river -40%), unless some attackers come from a dry side
    function riverAt(att, i) {
      if (!G || !G.river) return 1;
      let worst = 2;
      for (const d of att) { const r = G.river(d.prov, i); if (r < worst) worst = r; }
      return worst === 2 ? 0.6 : worst === 1 ? 0.8 : 1;
    }
    // the men each nation has put out of the fight, by whom: [killer * 4096 + victim] -> men (a victor's share of a peace)
    const dealt = new Map();
    function hurt(list, hits, armourK, by = []) {
      const w = list.reduce((a, d) => a + stats(d).width, 0) || 1;
      const bw = by.reduce((a, d) => a + stats(d).width, 0) || 1;
      for (const d of list) {
        const share = stats(d).width / w, T = TPL[d.tpl];
        d.org = Math.max(0, d.org - hits * K_ORG * armourK * share);
        const hp = hits * K_HP * armourK * share, frac = Math.min(1, hp / T.hp);
        const deadMen = Math.min(d.men, frac * T.men * (1 + docOf(d.owner, "losses")));
        d.men -= deadMen; lost[d.owner] += deadMen;
        for (const x of by) { const k = x.owner * 4096 + d.owner; dealt.set(k, (dealt.get(k) || 0) + deadMen * stats(x).width / bw); }
        for (const held of Object.values(d.eq)) for (const id of Object.keys(held)) held[id] = Math.max(0, held[id] * (1 - frac * 0.6)); // some equipment is lost with them
        touch(d);
      }
    }
    // after a day's fighting: broken defenders fall back, broken attackers stop, a cleared province is taken
    function resolve(i, b) {
      for (const id of [...b.attackers]) { const d = byId(id); if (!d || d.org < maxOrgOf(d) * 0.1 || d.men < TPL[d.tpl].men * 0.1) { if (d) { d.attack = 0; d.path = []; d.prog = 0; } b.attackers = b.attackers.filter(x => x !== id); } }
      const att = b.attackers.map(byId).filter(Boolean);
      for (const d of divsAt(i).filter(x => !x.train && att.some(a => enemies(a.owner, x.owner)))) {
        if (b.broken || d.org < maxOrgOf(d) * 0.1 || d.men < TPL[d.tpl].men * 0.1 || d.retreat) retreatFrom(d, i, att);
      }
      const left = divsAt(i).filter(x => !x.train && att.some(a => enemies(a.owner, x.owner)));
      if (!att.length) { battles.delete(i); return; }
      if (!left.length) {
        // the attackers march in
        const strongest = att.reduce((m, d) => (stats(d).soft > stats(m).soft ? d : m), att[0]);
        for (const d of att) { relocate(d, i); d.attack = 0; if (d.path[0] === i) d.path.shift(); d.prog = 0; }
        occupyProv(i, strongest.owner);
        battles.delete(i);
      }
    }
    function retreatFrom(d, i, attackers) {
      // the nearest friendly neighbour no enemy is attacking from
      const from = new Set(attackers.map(a => a.prov));
      const opts = neighbours(i).filter(j => friendly(d.owner, j) && !from.has(j) && !enemyDivsIn(d.owner, j).length);
      if (!opts.length) { removeDivision(d, "destroyed"); fire("battle", { type: "destroyed", division: d, prov: i, state: stOf(i) }); return; }
      const pressure = p => G.adj[p].reduce((n, j) => n + (enemies(d.owner, ctrl[j]) ? enemyDivsIn(d.owner, j).length : 0), 0);
      const costs = opts.map(p => ({ p, cost: G.dist(i, p) + 100 * pressure(p) })).sort((a, b) => a.cost - b.cost);
      relocate(d, costs[0].p); d.path = []; d.prog = 0; d.attack = 0; d.retreat = 4;
      d.org = Math.min(d.org, maxOrgOf(d) * 0.2);
    }

    // ---- occupation, surrender, peace ----
    // a province changes hands (liberating your own, or an ally's, land gives it back to its owner)
    function occupyProv(p, by) {
      const prev = ctrl[p];
      if (prev === by) return;
      const owner = ownerOfProv(p);
      let receiver = by;
      if (owner >= 0 && friendOf(by, owner) && !enemies(by, owner)) receiver = owner;
      else if (G && !G.adj[p].some(j => ctrl[j] === by)) {
        const sides = sidesAgainst(by, prev), border = new Map();
        for (const j of G.adj[p]) {
          const c = ctrl[j];
          if (c >= 0 && !enemies(by, c) && sides.some(side => side.has(c))) border.set(c, (border.get(c) || 0) + 1);
        }
        receiver = [...border].sort(([a, an], [b, bn]) => bn - an || a - b)[0]?.[0] ?? by;
      }
      setHeld(p, receiver);
      if (ctrl[p] === prev) return;
      // An amphibious force needs a current route to its new port on the first day ashore.
      if (expeditions.get(by)?.landed && G.coast[p] && !G.adj[p].some(q => friendly(by, q))) {
        sideCache.delete([...sideOf(by)].sort((a, b) => a - b).join(","));
        supplyCache.delete(by);
      }
      ctrlVer++; // supply lines notice within a few days (connected); clearing every cache on each capture was ruinous
      fire("province", p, ctrl[p], prev);
      recount(stOf(p));
    }
    // a whole state (peace deals, scripted events)
    function occupy(s, by) { for (const p of provsOf(s)) occupyProv(p, by); }
    // set a province's controller outright (peace, capitulation, transfers); recount its state after
    function setCtrl(p, c) { const prev = ctrl[p]; if (prev === c) return; setHeld(p, c); fire("province", p, c, prev); }
    function coreShareLost(nId, region = null) {
      let total = 0, lostV = 0;
      // victory points decide it (the capital most of all); every province counts for a little
      const n = nations[nId], cap = capitalOf(nId), capP = cap ? mainOf(cap) : 0;
      const home = homelands[nId];
      const useHomeland = !region && home?.has(cap);
      for (const s of n.states) {
        if (region ? !region(s.index) : useHomeland && !home.has(s.index)) continue;
        total += stateWeight[s.index];
        const holder = entireState[s.index];
        if (holder === mixedControl) {
          for (const p of provsOf(s.index)) if (enemies(nId, ctrl[p])) lostV += victoryWeight(p);
        } else if (enemies(nId, holder)) lostV += stateWeight[s.index];
      }
      if (capP && !region) {
        total += 20;
        if (enemies(nId, ctrl[capP])) lostV += 20;
      }
      return total ? lostV / total : 0;
    }
    function surrenderLimit(nId) {
      const n = nations[nId];
      if (n.surrender) return n.surrender; // the start data's own (the USSR and China fight on far longer: HOI4's vast-country resilience)
      return 0.5 + 0.3 * Math.max(0, Math.min(1, n.stability)); // steadier nations hold out longer
    }
    // war weariness (start data "exhaustion"): a nation fighting a coalition far stronger in industry loses the will to
    // go on, so its surrender limit falls the longer that lasts (Japan, 1945: blockaded, bombed, outproduced - it gave up
    // with the home islands unconquered). Days under heavy pressure count up; better days count back down slowly.
    const weariness = new Map();
    let wearyDay = -1;
    function wearDown() {
      const today = campaignDay();
      if (today === wearyDay) return;
      wearyDay = today;
      for (const n of nations) {
        const cfg = ctx.exhaustion?.[n.id];
        if (!cfg || !n.states.length) continue;
        // the arms works of every country at war with it, against its own
        let theirs = 0;
        for (const foe of nations) if (foe.states.length && !foe.exile && enemies(n.id, foe.id)) theirs += resources(foe.id).mil;
        // (graded: it starts to tell at 1.5x the nation's own arms works and tells fully at the configured ratio - a hard
        // threshold left Japan unwearied for the whole war on seeds where the gap sat at 2.2-2.4x)
        const d = weariness.get(n.id) || 0, ratio = theirs / Math.max(1, resources(n.id).mil), full = cfg.ratio ?? 2.5;
        const pace = Math.max(0, Math.min(1, (ratio - 1.5) / Math.max(0.1, full - 1.5)));
        weariness.set(n.id, pace > 0 ? d + pace : Math.max(0, d - 0.5));
      }
    }
    function exhaustionOf(nId) {
      const cfg = ctx.exhaustion?.[nId];
      return cfg ? Math.min(cfg.cap ?? 0.3, (weariness.get(nId) || 0) / 365 * (cfg.rate ?? 0.1)) : 0;
    }
    function checkSurrender() {
      wearDown();
      const checked = new Set();
      for (const w of [...wars]) {
        for (const side of [w.attackers, w.defenders]) for (const nId of [...side]) {
          if (checked.has(nId) || !nations[nId].states.length) continue;
          checked.add(nId);
          const lost = coreShareLost(nId);
          const armistice = ctx.armistice && ctx.armistice(nId, lost);
          const nation = nations[nId], capital = mainOf(capitalOf(nId));
          const capitalLost = capital && enemies(nId, ctrl[capital]);
          const limit = surrenderLimit(nId) - exhaustionOf(nId);
          const collapse = !nation.surrender && capitalLost && lost >= limit * 0.72 && nations.some(foe => enemies(nId, foe.id) && coalitionPressure(foe.id, nId) > 0.35) &&
            nation.states.some(s => homelands[nId]?.has(s.index) && stOf(capital) !== s.index && enemies(nId, sctrl[s.index]));
          if (armistice || ((lost >= limit || collapse) && (!ctx.canSurrender || ctx.canSurrender(nId)))) capitulate(nId, w, armistice);
        }
      }
    }
    // Only small, landlocked components of the defeated country's states can change hands.
    function reconcileEnclaves(loser, victors, together = sameSide) {
      if (!graph || victors.size < 2) return;
      const seen = new Set(), moves = new Map();
      for (const s of states) {
        if (s.core !== loser || !victors.has(s.owner) || seen.has(s.index)) continue;
        const owner = s.owner, group = [s], border = new Set();
        let anchored = false;
        seen.add(s.index);
        for (const x of group) {
          if (graph.coast[x.index]) anchored = true;
          for (const j of graph.adj[x.index]) {
            const q = states[j - 1];
            if (q.owner !== owner) { border.add(q.owner); continue; }
            if (q.core !== loser) { anchored = true; continue; }
            if (!seen.has(j)) { seen.add(j); group.push(q); }
          }
        }
        const receiver = border.values().next().value;
        if (anchored || group.length > 3 || border.size !== 1 || !victors.has(receiver) || !together(owner, receiver)) continue;
        if (!moves.has(receiver)) moves.set(receiver, []);
        moves.get(receiver).push(...group);
      }
      for (const [owner, list] of moves) transferStates(list, owner);
    }
    function demobilizeArmistice(nId, own, eligible, isMetropolitan) {
      const metropolitan = nations[nId].states.filter(s => isMetropolitan(s.index))
        .flatMap(s => provsOf(s.index)).filter(p => ctrl[p] === nId);
      const keep = new Map();
      let home = 0, overseas = 0;
      // Prioritize garrisons already on retained soil, then withdraw eligible troops
      // from zones ceded by the treaty. Troops in occupied territory cannot withdraw.
      for (const d of own) {
        if (!eligible.has(d.id)) continue;
        if (ownerOfProv(d.prov) !== nId || ctrl[d.prov] !== nId) continue;
        if (isMetropolitan(stOf(d.prov))) {
          if (home >= 8) continue;
          home++;
        } else {
          if (overseas >= 6) continue;
          overseas++;
        }
        keep.set(d.id, d.prov);
      }
      if (home < 8 && metropolitan.length) {
        const transfers = [];
        for (const d of own) {
          if (!eligible.has(d.id) || keep.has(d.id)) continue;
          const fromHome = isMetropolitan(stOf(d.prov));
          if (fromHome ? ownerOfProv(d.prov) === nId : ownerOfProv(d.prov) !== nId || ctrl[d.prov] !== nId) continue;
          const distance = p => G ? G.dist(d.prov, p) : 0;
          const refuge = metropolitan.reduce((best, p) => distance(p) < distance(best) ? p : best);
          transfers.push({ d, fromHome, refuge, distance: distance(refuge) });
        }
        // Withdraw troops from the ceded zone first. Repatriate the closest surplus
        // overseas formations if the unoccupied zone still falls short of its allowance.
        transfers.sort((a, b) => Number(b.fromHome) - Number(a.fromHome) || a.distance - b.distance);
        for (const { d, refuge } of transfers.slice(0, 8 - home)) keep.set(d.id, refuge);
      }
      for (const d of own) {
        const refuge = keep.get(d.id);
        if (!refuge) { removeDivision(d, "armistice"); continue; }
        leaveBattle(d);
        relocate(d, refuge);
        d.path = [];
        d.prog = 0;
        d.retreat = false;
        d.org = Math.min(d.org, maxOrgOf(d) * 0.5);
      }
    }
    function capitulate(nId, w, armistice) {
      const n = nations[nId];
      // everyone at war with it (it may be in several wars at once)
      const foes = new Set(nations.filter(x => x.states.length && enemies(nId, x.id)).map(x => x.id));
      if (!foes.size) return;
      // each occupied state goes to its occupier; the rest to the foe who took the most
      const tally = new Map();
      for (const s of n.states) for (const p of provsOf(s.index)) { const c = ctrl[p]; if (foes.has(c)) tally.set(c, (tally.get(c) || 0) + 1); }
      const leader = [...tally].sort((a, b) => b[1] - a[1])[0]?.[0] ?? [...foes][0];
      const byOcc = new Map();
      for (const s of [...n.states]) {
        if (armistice && !foes.has(sctrl[s.index])) continue;
        const c = foes.has(sctrl[s.index]) ? sctrl[s.index] : leader;
        if (!byOcc.has(c)) byOcc.set(c, []);
        byOcc.get(c).push(s);
      }
      const plan = !armistice && ctx.beforeCapitulation ? ctx.beforeCapitulation(nId, foes, byOcc, leader) : null;
      expeditions.delete(nId);
      navy?.requestLanding(nId, 0);
      const own = divisions.filter(d => d.owner === nId);
      const eligible = armistice && new Set(own.filter(d => !d.train && ownerOfProv(d.prov) === nId &&
        ctrl[d.prov] === nId && !foes.has(sctrl[stOf(d.prov)])).map(d => d.id));
      if (!armistice) for (const d of own) removeDivision(d, "surrender");
      // land it held of others goes back
      const back = new Set();
      for (let p = 1; p <= P; p++) if (ctrl[p] === nId && ownerOfProv(p) !== nId) { setCtrl(p, ownerOfProv(p)); back.add(stOf(p)); }
      for (const s of back) recount(s);
      fire("capitulate", nId, leader, !!armistice); // an armistice leaves the nation standing (Vichy keeps its fleet)
      // conquered land is not core: its factories and people work for the new owner only in part (see resources)
      // a peace conference: nothing changes hands now; every state waits for the terms
      for (const [c, all] of byOcc) { const list = plan && plan.conference ? [] : all; if (!list.length) continue; for (const s of list) if (s.core === undefined) s.core = nId; transferStates(list, c); for (const s of list) { for (const p of provsOf(s.index)) setCtrl(p, c); sctrl[s.index] = entireState[s.index] = c; } }
      reconcileEnclaves(nId, foes, (a, b) => sidesAgainst(a, nId).some(side => side.has(b)));
      ctx.removeFromWars(nId);
      warMemo?.clear();
      if (warNations) warNations = activeBelligerents();
      friendMemo.clear();
      if (armistice) {
        armistice.apply();
        demobilizeArmistice(nId, own, eligible, armistice.isMetropolitan);
      }
      announce({ type: "capitulate", actor: leader, target: nId, text: n.name + " capitulates to " + nationName(leader) + (plan && plan.conference ? " - the victors meet to settle the peace" : "") });
      if (plan && plan.after) plan.after();
      supplyCache.clear(); ctrlVer++;
    }
    // wars that ended (peace, or everyone on a side gone): occupied land goes back to its owner, troops go home
    function tidyPeace() {
      const touched = new Set();
      for (let p = 1; p <= P; p++) {
        const c = ctrl[p], o = ownerOfProv(p);
        if (c !== o && !(c >= 0 && o >= 0 && enemies(c, o))) { setCtrl(p, o); touched.add(stOf(p)); }
      }
      for (const s of touched) recount(s);
      if (touched.size) { supplyCache.clear(); ctrlVer++; }
      friendMemo.clear();
      for (const d of divisions) if (!passable(d.owner, d.prov)) { const c = capProv(d.owner); if (c) { relocate(d, c); d.path = []; d.attack = 0; } }
      for (const d of divisions) if (d.path.length && !d.path.every(j => passable(d.owner, j))) d.path = [];
    }

    // ---- the day ----
    function day() {
      friendMemo.clear(); battleIdx = null; doctrineMemo.length = 0;
      // movement and attacks
      for (const d of divisions) {
        if (d.train) {
          const maxOrg = TPL[d.tpl].maxOrg, total = Math.max(d.trainTotal || TRAIN_DAYS, d.train);
          // no further than its equipment: the next day's training waits until the stockpile has filled it that far
          if ((total - d.train + 1) / total > fillOf(d) + 1e-6) continue;
          d.train--; d.org = Math.min(maxOrg, d.org + maxOrg / TRAIN_DAYS);
          // trained: it deploys where it was meant to, or (that state lost meanwhile) at the capital
          if (!d.train) { const st = d.deployTo || stOf(d.prov), p = mainOf(st); const ok = sctrl[st] === d.owner && friendly(d.owner, p); relocate(d, ok ? p : (capProv(d.owner) || d.prov)); d.deployTo = 0; delete d.trainTotal; fire("division", d, "deployed"); }
          continue;
        }
        if (d.retreat) { d.retreat--; d.dug = 0; continue; }
        // digging in: standing still (or holding under attack) entrenches; marching or attacking leaves the trenches behind
        const fight = battleOf(d) ? battles.get(battleOf(d)) : null;
        // (with the Deep Planning doctrine an attack launched from dug-in positions starts with its planning bonus, which wears off)
        if (fight?.attackers.includes(d.id) && d.dug) d.plan = Math.max(d.plan || 0, d.dug);
        else if (d.plan) d.plan = d.plan > 0.05 ? d.plan * 0.9 : 0;
        d.dug = (d.path.length && !fight) || fight?.attackers.includes(d.id) ? 0 : Math.min(1, (d.dug || 0) + 1 / ENTRENCH_DAYS);
        if (d.rest && d.path.some(p => !friendly(d.owner, p))) { d.path = []; d.prog = 0; }
        if (!d.path.length || battleOf(d)) continue;
        // a day's march may cover more than one small province (what is left of the day carries on)
        let time = 1;
        while (time > 0 && d.path.length) {
          const next = d.path[0];
          if (!canEnter(d.owner, d.prov, next)) { d.path = []; break; }
          const foes = enemyDivsIn(d.owner, next);
          const t = Math.max(0.25, travelDays(d, d.prov, next)), need = (1 - d.prog) * t;
          // Troops aboard a convoy have to reach the coast before joining the fight.
          if ((!foes.length || !touching(d.prov, next)) && need > time) { d.prog += time / t; break; }
          if (foes.length) { // contested: attack it from here
            if (!touching(d.prov, next)) d.prog = 1;
            if (d.org > maxOrgOf(d) * 0.3) { const b = battles.get(next) || { attackers: [], defenders: [], days: 0, share: 0.5 }; if (!b.attackers.includes(d.id)) b.attackers.push(d.id); d.attack = next; battles.set(next, b); }
            break;
          }
          time -= need;
          relocate(d, next); d.path.shift(); d.prog = 0;
          if (enemies(d.owner, ctrl[next])) {
            occupyProv(next, d.owner);
            if (stats(d).speed < 6) break;
          }
        }
      }
      battleIdx = null;
      for (const [i, b] of [...battles]) { if (!fightDay(i, b)) { for (const id of b.attackers) { const d = byId(id); if (d) d.attack = 0; } battles.delete(i); continue; } resolve(i, b); }
      // organisation comes back out of battle (less on the move, little when cut off)
      const localSupply = new Map();
      for (const d of divisions) {
        if (d.train || battleOf(d)) continue;
        const key = d.owner * (P + 1) + d.prov;
        let sup = localSupply.get(key);
        if (sup === undefined) {
          sup = supplyOf(d);
          localSupply.set(key, sup);
        }
        const maxOrg = maxOrgOf(d);
        const rate = maxOrg * 0.07 * (1 + docOf(d.owner, "orgRegen")) * (d.path.length ? 0.4 : 1) * (sup < 0.5 ? sup : 1);
        d.org = Math.min(maxOrg, d.org + rate);
        if (sup < 0.3) d.org = Math.max(0, d.org - maxOrg * 0.02);
        if (d.rest && !d.path.length && d.org >= maxOrg * READY_ORG && fillOf(d) >= 0.8) d.rest = false;
      }
      const frostByZone = new Map();
      for (const d of divisions) {
        if (d.train) continue;
        const st = stOf(d.prov), contested = d.attack ? stOf(d.attack) : st;
        const stronghold = states[contested - 1]?.stronghold && enemies(d.owner, sctrl[contested]);
        let frost = 0;
        if (weather) {
          const zone = G?.zoneOf ? G.zoneOf[d.prov] : d.prov;
          frost = frostByZone.get(zone);
          if (frost === undefined) {
            frost = weather.cold(d.prov);
            frostByZone.set(zone, frost);
          }
        }
        const attrition = frost + (stronghold ? 0.0015 : 0);
        if (!attrition) continue;
        const loss = d.men * attrition;
        d.men -= loss; lost[d.owner] += loss; touch(d);
      }
      // cut off, a division wastes away: men fall sick, desert or are picked off, equipment breaks (as in HOI4,
      // a pocket can still fight and grab empty land, but not for long)
      for (const d of [...divisions]) {
        if (d.train) continue;
        if (!cutOff(d)) { if (d.cut) d.cut = 0; continue; }
        d.cut = (d.cut || 0) + 1; // days in a row without supply: a pocket, not a spearhead a day ahead of its trucks
        const T = TPL[d.tpl], loss = d.men * 0.015;
        d.men -= loss; lost[d.owner] += loss;
        for (const held of Object.values(d.eq)) for (const id of Object.keys(held)) held[id] *= 0.99;
        touch(d);
        if (d.men < T.men * 0.1) { removeDivision(d, "destroyed"); fire("battle", { type: "destroyed", division: d, prov: d.prov, state: stOf(d.prov) }); }
      }
      battleIdx = null;
      const dn = clock.now().day;
      for (const n of nations) if ((n.states.length || divsOf(n.id).length) && (dn + n.id) % 3 === 0) reinforce(n.id, 3); // every third day, three days' worth
      checkSurrender();
    }

    // ---- the computer at war: man the fronts by threat, attack where it is stronger, take empty land ----
    const FRONT_PREP_DAYS = 7, FORT_PREP_DAYS_PER_LEVEL = 23;
    const FRONT_EXPERIENCE_DAYS = 540;
    // digging in, as HOI4 counts it (2% defence a level): about five levels in ten days standing still, +10%;
    // the Deep Planning doctrine's trench drill takes it to +30%
    const ENTRENCH_DAYS = 10, ENTRENCH_MAX = 0.10, ENTRENCH_DOCTRINE = 0.30;
    const entrenchMax = nId => (ctx.hasTech?.(nId, "doc_plan") ? ENTRENCH_DOCTRINE : ENTRENCH_MAX);
    const MASS_EDGE = 1.25, MASS_PREP_DAYS = 14, MASS_HOLD_DAYS = 60; // massing: our edge in numbers, a settled front, kept two months
    const massAt = new Map(); // nId -> { i, until }: the sector being massed on
    const DEFEND_RATIO = 0.5;      // defenders held opposite an enemy stack, per enemy division (the defence has the edge)
    const frontContact = new Map();
    const battlePlans = new Map();
    function coalitionPressure(owner, foe) {
      const key = owner * 4096 + foe;
      if (industrialPressure?.has(key)) return industrialPressure.get(key);
      let mobilized = 0, defending = resources(foe).mil;
      for (const n of nations) {
        if (n.exile || !n.states.length) continue;
        if (enemies(n.id, foe) && !enemies(n.id, owner)) mobilized += resources(n.id).mil;
        if (n.id !== foe && enemies(n.id, owner) && friendOf(foe, n.id)) defending += resources(n.id).mil;
      }
      const pressure = Math.max(0, Math.min(1.25, (mobilized / Math.max(1, defending) - 1.2) * 0.55));
      industrialPressure?.set(key, pressure);
      return pressure;
    }
    const preparation = (att, target) => {
      const owner = att[0].owner, contact = frontContact.get(owner)?.get(ctrl[target]);
      const planned = att.length ? 1 + docOf(owner, "plan") * att.reduce((a, d) => a + (d.plan ?? d.dug ?? 0), 0) / att.length : 1;
      if (contact === undefined || campaignDay() - contact < FRONT_EXPERIENCE_DAYS) return planned;
      const locations = approaches(att);
      const coordination = Math.min(0.65, 0.10 * (att.length - 1) + 0.20 * (locations - 1));
      return planned * (1 + coordination * (1 + coalitionPressure(owner, ctrl[target])));
    };
    // bad weather blunts an attack; night-fighting drill takes a tenth of that penalty off
    const weatherFor = (owner, p) => { const w = weather ? weather.attack(p) : 1; return w < 1 ? 1 - (1 - w) * (1 - docOf(owner, "weather")) : w; };
    const campaignDay = () => {
      if (tickDate) return calendarDay;
      const d = clock.now();
      return Date.UTC(d.year, d.month - 1, d.day) / 86400000;
    };

    function power(list) { return list.reduce((a, d) => { const s = stats(d); return a + (s.soft + s.hard + s.defense * 0.5 + s.breakthrough * 0.5) * (s.maxOrg ? d.org / s.maxOrg : 1); }, 0); }
    function estimate(att, def, j) {
      // expected hits each way for a day, as fightDay would count them
      const A = sideNumbers(att), D = sideNumbers(def);
      const sea = att.every(d => !G || !G.adj[d.prov].includes(j)) ? 0.5 : 1;
      const atkA = (A.soft * (1 - D.hardness) + A.hard * D.hardness) * (A.pierce < D.armour ? 0.5 : 1) * assaultPower(A, D, Math.max(0, approaches(att) - 1)) * preparation(att, j) * sea * terrainOf(j)[1] * riverAt(att, j) * weatherFor(att[0].owner, j);
      const navalFire = navy && G.coast[j] ? navy.shoreFire(att[0].owner, j) : 0;
      const atkD = (D.soft * (1 - A.hardness) + D.hard * A.hardness) * (D.pierce < A.armour ? 0.5 : 1) * (1 - navalFire);
      const onD = defendedHits(atkA, D.def, att, j, Math.max(0, approaches(att) - 1));
      const onA = 0.1 * Math.min(atkD, A.bt) + 0.4 * Math.max(0, atkD - A.bt);
      // in organisation per division-width terms: how fast each side breaks
      const orgD = def.reduce((a, d) => a + d.org, 0) || 1, orgA = att.reduce((a, d) => a + d.org, 0) || 1;
      return (onD / orgD) / ((onA / orgA) || 0.001);
    }
    // Start moving the field army before a planned declaration. Keep the capital
    // garrison, troops already fighting, and existing moves into the assembly area.
    function stageBorder(nId, targets) {
      if (!G) return;
      battlePlans.set(nId, { targets: [...targets].filter(Number.isInteger), until: campaignDay() + 120 });
      const reach = connected(nId), labels = supplyCache.get(nId)?.lbl, cap = mainOf(capitalOf(nId));
      const posts = [];
      for (const p of reach) if (ctrl[p] === nId && p !== cap && G.adj[p].some(q => targets.has(ctrl[q])))
        posts.push({ p, has: 0 });
      if (!posts.length) return;
      const byProv = new Map(posts.map(f => [f.p, f]));
      const units = divsOf(nId).filter(d => !d.train && !d.retreat && !d.rest && !battleOf(d));
      const quota = Math.max(1, Math.ceil(units.length * 0.78 / posts.length));
      for (const d of units) {
        const f = byProv.get(d.path.at(-1) || d.prov);
        if (f) f.has++;
      }
      let left = Math.floor(units.length * 0.78) - posts.reduce((sum, f) => sum + f.has, 0);
      let guard = false;
      for (const d of units) {
        if (left <= 0) break;
        if (d.prov === cap && !guard) { guard = true; continue; }
        if (byProv.has(d.prov) || d.path.length || G.adj[d.prov].some(p => enemies(nId, ctrl[p]))) continue;
        let best = null, dist = Infinity;
        for (const f of posts) {
          if (f.has >= quota || (labels && labels[d.prov] !== labels[f.p])) continue;
          const cost = G.dist(d.prov, f.p) * (1 + f.has / quota);
          if (cost < dist) { best = f; dist = cost; }
        }
        if (!best) continue;
        const path = route(d, best.p, true);
        if (!path) continue;
        d.path = path; d.prog = 0; best.has++; left--;
      }
    }
    // ---- peacetime deployment (HOI4's AI garrisons its borders and key points in peace) ----
    // Every two weeks a computer nation at peace spreads its field army: most along land borders with foreign countries
    // (more facing strong neighbours), the rest in the capital, large cities and naval ports. A border build-up before a
    // planned war (stageBorder) takes over while it lasts.
    const peaceDay = new Map();
    function peaceDeploy(nId) {
      const today = campaignDay();
      if ((battlePlans.get(nId)?.until ?? -Infinity) >= today || (peaceDay.get(nId) ?? -Infinity) + 14 > today) return; // (days before 1970 are negative)
      peaceDay.set(nId, today);
      const units = divsOf(nId).filter(d => !d.train && !d.retreat && !d.rest && !battleOf(d));
      if (units.length < 2) return;
      const reach = connected(nId), labels = supplyCache.get(nId)?.lbl, cap = mainOf(capitalOf(nId));
      const weight = new Map();
      const add = (q, w) => { if (ctrl[q] === nId && reach.has(q)) weight.set(q, (weight.get(q) || 0) + w); };
      for (const s of nations[nId].states) for (const q of provsOf(s.index)) {
        if (ctrl[q] !== nId) continue;
        const others = new Set(G.adj[q].map(r => ctrl[r]).filter(o => o >= 0 && o !== nId));
        let w = 0;
        // a strong neighbour is watched more closely; a friendly border still gets a light guard
        for (const o of others) w += friendOf(nId, o) ? 0.3 : 1 + Math.min(3, resources(o).mil / 25);
        if (w) add(q, w);
        const v = vpOf(q);
        if (v >= 10) add(q, v / 20);                       // large cities
        if (G.coast?.[q] && v >= 5) add(q, 0.5);           // ports
      }
      if (cap) add(cap, 2 + units.length * 0.03);          // the capital keeps a reserve
      const posts = [...weight].sort((a, b) => b[1] - a[1]).slice(0, Math.max(1, Math.min(units.length, 60)));
      const total = posts.reduce((a, [, w]) => a + w, 0);
      // no single post holds more than a tenth of the army (the capital included): the rest spreads out
      const most = Math.max(3, Math.ceil(units.length * 0.1));
      const quota = new Map(posts.map(([q, w]) => [q, Math.min(most, Math.max(1, Math.round(units.length * w / total)))]));
      const has = new Map();
      const spare = [];
      for (const d of units) {
        const at = d.path.at(-1) ?? d.prov;
        if (quota.has(at) && (has.get(at) || 0) < quota.get(at)) has.set(at, (has.get(at) || 0) + 1);
        else if (!d.path.length) spare.push(d);
      }
      let moves = Math.max(4, Math.ceil(units.length / 4)); // a few at a time: no army-wide shuffles every fortnight
      for (const d of spare) {
        if (!moves) break;
        let best = null, cost = Infinity;
        for (const [q, k] of quota) {
          if ((has.get(q) || 0) >= k || (labels && labels[d.prov] !== labels[q])) continue;
          const c = G.dist(d.prov, q) / (1 + (k - (has.get(q) || 0)));
          if (c < cost) { best = q; cost = c; }
        }
        if (best === null) continue;
        const path = route(d, best, true);
        if (!path) continue;
        d.path = path; d.prog = 0; has.set(best, (has.get(best) || 0) + 1); moves--;
      }
    }
    function plannedOpponents(nId) {
      return new Set([...planCheck(nId), ...(ctx.upcomingWars?.(nId) || [])].filter(foe =>
        foe !== nId && nations[foe]?.states.length && !friendOf(nId, foe)));
    }
    function reservePosts(nId, fronts, reach, occupiedPosts, count) {
      const line = new Set(fronts.map(f => f.i));
      const posts = new Map();
      for (const f of fronts) {
        if (!count) break;
        const rear = G.adj[f.i].filter(p => ctrl[p] === nId && reach.has(p) && !line.has(p) && !occupiedPosts.has(p))
          .sort((a, b) => (Number(!!G.rail?.[b]) - Number(!!G.rail?.[a])) || vpOf(b) - vpOf(a));
        const depot = rear.find(p => !posts.has(p));
        if (!depot) continue;
        const quota = Math.min(4, count);
        posts.set(depot, { i: depot, quota, has: 0, reserve: true });
        count -= quota;
      }
      return [...posts.values()];
    }
    // Relief observes actual arrivals. A marching replacement never counts as cover.
    function rotateFront(nId, mine, fronts, posts, reach, cap) {
      const held = new Set(), line = new Set(fronts.map(f => f.i));
      const ready = d => !d.train && !d.retreat && !d.rest && d.org >= maxOrgOf(d) * READY_ORG && fillOf(d) >= 0.85;
      const incoming = new Set(mine.filter(d => d.path.length && ready(d)).map(d => d.path.at(-1)));
      for (const f of fronts) {
        const tired = divsAt(f.i).filter(d => d.owner === nId && !d.train && !d.retreat && !d.rest && !d.path.length &&
          !battleOf(d) && (d.org < maxOrgOf(d) * RELIEF_ORG || fillOf(d) < RELIEF_EQUIPMENT));
        if (!tired.length) continue;
        const depots = G.adj[f.i].filter(p => ctrl[p] === nId && reach.has(p) && !line.has(p) &&
          !G.adj[p].some(q => enemies(nId, ctrl[q]))).sort((a, b) => Number(!!posts.get(b)?.reserve) - Number(!!posts.get(a)?.reserve) ||
            Number(!!G.rail?.[b]) - Number(!!G.rail?.[a]) || vpOf(b) - vpOf(a));
        if (!depots.length) continue;
        const substitute = divsAt(f.i).find(d => !d.path.length && friendOf(nId, d.owner) && ready(d));
        for (const d of tired) held.add(d);
        if (substitute) {
          held.add(substitute);
          for (const d of tired) {
            d.path = [depots[0]]; d.prog = 0; d.rest = true;
          }
          continue;
        }
        if (incoming.has(f.i)) continue;
        const candidates = mine.filter(d => d.prov !== cap && !line.has(d.prov) && reach.has(d.prov) &&
          !d.path.length && !held.has(d) && !battleOf(d) && ready(d))
          .sort((a, b) => G.dist(a.prov, f.i) - G.dist(b.prov, f.i));
        for (const d of candidates) {
          const path = route(d, f.i, true);
          if (!path?.length || path.length > 3) continue;
          d.path = path; d.prog = 0;
          held.add(d);
          break;
        }
      }
      return held;
    }
    // AI behaviours that can be switched off for one nation, so the arena can pit the new against the old head to head
    // (tools/arena.js --duel=<feature>; a feature checks uses(nId, "<feature>"))
    const disabled = new Map(); // nId -> Set of feature names
    const uses = (nId, feature) => { const d = disabled.get(nId); return !d || (!d.has(feature) && !d.has("all")); }; // eslint-disable-line no-unused-vars
    const BREAKOUT_DAYS = 5; // cut off this long: break out
    // the way out of a pocket: the cheapest land route to a supplied province (friendly ground 1, empty enemy ground
    // 1.5, a defended province 3 + 2 a division in it); null when there is none within reach of the search
    function breakout(d, reach) {
      const cost = new Map([[d.prov, 0]]), prev = new Map(), open = new Heap();
      open.push(0, d.prov);
      for (let n = 0; open.size && n < 600; n++) {
        const [c, i] = open.pop(); if (c > cost.get(i)) continue;
        if (i !== d.prov && reach.has(i)) { const path = []; for (let p = i; p !== d.prov; p = prev.get(p)) path.push(p); return path.reverse(); }
        for (const j of G.adj[i]) {
          if (!canEnter(d.owner, i, j)) continue;
          const foes = enemies(d.owner, ctrl[j]) ? enemyDivsIn(d.owner, j).length : 0;
          const w = c + (friendly(d.owner, j) ? 1 : foes ? 3 + 2 * foes : 1.5);
          if (w < (cost.get(j) ?? Infinity)) { cost.set(j, w); prev.set(j, i); open.push(w, j); }
        }
      }
      return null;
    }
    function coordinatedOffensives(nId, today = campaignDay()) {
      const phases = new Map();
      for (const [leader, op] of expeditions) {
        if (leader === nId || !nations[leader]?.states.length || enemies(nId, leader)) continue;
        const foe = op.foe ?? ctrl[op.target];
        if (foe < 0 || !enemies(nId, foe) || !enemies(leader, foe)) continue;
        let phase = null;
        if (op.landed && today >= op.landed && today - op.landed < OFFENSIVE_DAYS) phase = "attack";
        if (!op.landed && today >= op.started + COORDINATION_LEAD_DAYS && today < op.started + LANDING_ASSEMBLY_DAYS)
          phase = "prepare";
        if (phase && (phases.get(foe) !== "attack")) phases.set(foe, phase);
      }
      return phases;
    }
    // aim (the player's armies only, with only): { goal, width } - fight in the sector of `width` front provinces nearest
    // the goal, push toward it, guard nothing else. Without an aim aiWar is exactly the computer's own war.
    function aiWar(nId, boldness = 1.3, only = null, aim = null) {
      if (!G || !atWarAny(nId)) {
        frontContact.delete(nId);
        alliedReserves.delete(nId);
        if (expeditions.delete(nId)) {
          navy?.requestLanding(nId, 0);
          planningSupply?.clear();
        }
        if (G && !only) peaceDeploy(nId);
        return;
      }
      const mine = divsOf(nId).filter(d => !d.train && !d.retreat && (!only || only(d)));
      if (!mine.length) {
        if (!only && expeditions.delete(nId)) {
          navy?.requestLanding(nId, 0);
          planningSupply?.clear();
        }
        return;
      }
      const reach = connected(nId), labels = supplyCache.get(nId)?.lbl, targets = plannedOpponents(nId);
      // a pocket breaks out: cut off, a division wastes away (1.5% of its men a day), so it heads for the nearest
      // supplied ground - through empty enemy land, or through the weakest enemy in the way - instead of holding a post
      const brokeOut = new Set();
      if (uses(nId, "breakout")) for (const d of mine) if (!battleOf(d) && !d.path.length && (d.cut || 0) >= BREAKOUT_DAYS && cutOff(d) && !(expeditions.get(nId) && labels?.[d.prov] === labels?.[expeditions.get(nId).target])) {
        const path = breakout(d, reach); if (path) { d.path = path; d.prog = 0; d.attack = 0; brokeOut.add(d); }
      }
      const originalCap = mainOf(capitalOf(nId)), fallback = capProv(nId);
      // A distant fallback capital is the headquarters of a new defensive line.
      const cap = fallback && G.dist(originalCap, fallback) > 700 ? fallback : originalCap;
      const fronts = [], guards = [], enemyAt = new Map(), powerAt = new Map();
      const nearby = new Set();
      for (const d of mine) {
        nearby.add(d.prov);
        for (const p of G.adj[d.prov]) nearby.add(p);
      }
      const operation = expeditions.get(nId);
      if (!only && operation?.landed && friendly(nId, operation.base) && friendly(nId, operation.target) &&
          !G.adj[operation.target].some(p => friendly(nId, p)) && navy?.seaLane(nId, operation.target, operation.base)) {
        const shore = divsAt(operation.target).filter(d => d.owner === nId);
        const foe = G.adj[operation.target].flatMap(p => enemyDivsIn(nId, p));
        if (shore.length && power(foe) > 2 * power(divsAt(operation.target).filter(d => friendOf(nId, d.owner)))) {
          operation.withdrawing = true;
        }
        if (operation.withdrawing) {
          for (const d of mine) {
            if (battleOf(d)) continue;
            if (d.prov === operation.target && d.path.at(-1) !== operation.base) {
              d.path = [operation.base]; d.prog = 0;
            } else if (d.prov === operation.base && d.path.at(-1) === operation.target) {
              d.path = []; d.prog = 0;
            }
          }
        }
      }
      if (operation?.withdrawing && G.adj[operation.target].some(p => friendly(nId, p))) delete operation.withdrawing;
      const alliedAssembly = !only && !operation && ctx.canSupportLanding?.(nId) ?
        [...allies(nId)].map(id => expeditions.get(id)).filter(op => op && !op.landed && enemies(nId, ctrl[op.target])) : [];
      const overseas = operation && friendly(nId, operation.target) ? labels?.[operation.target] : -1;
      const beachhead = overseas >= 0 ? operation.target : 0;
      const reserve = alliedReserves.get(nId);
      const supported = new Set();
      const alliedFronts = only ? null : ctx.allyFronts?.[nId]; // (null, not false: the player's high command has none)
      if (labels) for (const d of mine) if (labels[d.prov] >= 0 && labels[d.prov] !== labels[cap] &&
          G.adj[d.prov].some(p => enemies(nId, ctrl[p]))) supported.add(labels[d.prov]);
      if (beachhead) supported.add(overseas);
      if (reserve && labels) for (const d of mine) {
        if (labels[d.prov] !== labels[cap] && G.dist(d.prov, reserve) <= 1700) supported.add(labels[d.prov]);
      }
      const contact = frontContact.get(nId) || new Map();
      const today = campaignDay();
      const plan = battlePlans.get(nId);
      if (plan?.until >= today) for (const foe of plan.targets) targets.add(foe);
      else if (plan) battlePlans.delete(nId);
      for (const foe of contact.keys()) if (!enemies(nId, foe)) contact.delete(foe);
      frontContact.set(nId, contact);
      const foesAt = p => { if (!enemyAt.has(p)) enemyAt.set(p, enemyDivsIn(nId, p)); return enemyAt.get(p); };
      const enemyPower = p => {
        if (!powerAt.has(p)) powerAt.set(p, power(foesAt(p)));
        return powerAt.get(p);
      };
      const keyCities = new Map();
      const advance = new Map();
      const strategicValue = (p, foe) => {
        if (advance.has(p)) return advance.get(p);
        if (!keyCities.has(foe)) {
          const capital = capProv(foe);
          keyCities.set(foe, { capital, cities: strategicSites[foe].filter(q => ctrl[q] === foe).slice(0, 10) });
        }
        const { capital, cities } = keyCities.get(foe);
        let score = capital ? 3 / (1 + G.dist(p, capital) / 220) : 0;
        for (const q of cities) score = Math.max(score, 2 / (1 + G.dist(p, q) / 220));
        advance.set(p, score);
        return score;
      };
      const homeland = p => ownerOfProv(p) === nId && (!homelands[nId] || homelands[nId].has(stOf(p)));
      const sector = aim ? new Set(frontNear(nId, reach, aim.goal, aim.width, true)) : null;
      for (const i of reach) {
        if (!friendly(nId, i)) continue;
        if (sector && !sector.has(i)) continue;
        const own = ctrl[i] === nId;
        // Stay on national fronts or the immediate part of an ally's line that we can support.
        const ally = !own && alliedFronts?.has(ctrl[i]) && sameSide(nId, ctrl[i]) ? ctrl[i] : -1;
        if (!own && ally < 0 && !(overseas >= 0 && labels[i] === overseas) && !supported.has(labels?.[i]) && !nearby.has(i) && !G.adj[i].some(j => ctrl[j] === nId)) continue;
        // (most of the land is behind the line: no array made for it)
        let foeNb = null;
        for (const j of G.adj[i]) if (enemies(nId, ctrl[j])) (foeNb ||= []).push(j);
        const priorityAlly = ally >= 0 && foeNb && foeNb.some(j => enemies(ally, ctrl[j])) ? ally : -1;
        if (!foeNb) { for (const j of G.sea[i]) if (enemies(nId, ctrl[j]) && canEnter(nId, i, j)) (foeNb ||= []).push(j); foeNb ||= NONE; }
        for (const j of foeNb) if (!contact.has(ctrl[j])) contact.set(ctrl[j], today);
        const home = foeNb.some(homeland);
        const line = fortLevel(i, false);
        const veteran = foeNb.some(j => today - contact.get(ctrl[j]) >= FRONT_EXPERIENCE_DAYS);
        let threat = (home ? 75 : 0) + (own && !veteran ? line * 20 : 0);
        for (const j of foeNb) {
          threat += enemyPower(j) * (isSea(i, j) ? 0.3 : 1);
          if (homeland(j)) threat += vpOf(j) * 4 + (j === cap ? 200 : 0);
        }
        const planned = !!aim || foeNb.some(j => targets.has(ctrl[j]));
        if (foeNb.length) {
          const pressure = Math.min(...foeNb.map(j => foesAt(j).length));
          const opportunity = Math.max(...foeNb.map(j => (1 + Math.min(1, vpOf(j) / 12) +
            (veteran ? strategicValue(j, ctrl[j]) * 0.45 : 0)) / (1 + (veteran ? Math.max(0, foesAt(j).length - 1) * 0.35 : Math.abs(foesAt(j).length - 1)) +
            0.4 * fortLevel(j, isSea(i, j)))));
          fronts.push({ i, foeNb, threat: (threat + 20) * (own ? 1 : 0.5) * (planned ? 2 : 1),
            opportunity: opportunity + Math.min(threat / 300, 1) + (home ? 2 : 0) + (planned ? 2 : 0) + line * 0.25,
            capacity: 5 + Math.min(3, pressure), quota: 0, has: 0, planned, home, ally: priorityAlly, landing: beachhead && labels[i] === overseas });
        }
        else if ((own && (i === cap || (G.coast?.[i] && vpOf(i) >= 5) || G.adj[i].some(j => ctrl[j] >= 0 && !friendly(nId, j)))) || i === beachhead) {
          guards.push({ i, guard: true, quota: i === beachhead ? 3 : i === cap && mine.length >= 30 ? 2 : 1, has: 0,
            score: i === cap || i === beachhead ? Infinity : vpOf(i) - G.dist(cap, i) / 125 });
        }
      }
      guards.sort((a, b) => b.score - a.score);
      guards.length = Math.min(guards.length, Math.max(1, Math.floor(mine.length / 10)));
      // A prepared offensive gets a concentration of troops, with a screen left on other fronts.
      fronts.sort((a, b) => (b.home - a.home) || (b.threat - a.threat));
      let left = mine.length - guards.reduce((n, f) => n + f.quota, 0);
      const homeCrisis = enemies(nId, ctrl[originalCap]) || fronts.some(f => f.home && G.dist(cap, f.i) <= 350);
      // the enemy inside our land near the capital: sectors held on the enemy's own ground are left (their divisions and
      // any attack not yet joined come home) so the breach is met in strength
      const recall = uses(nId, "danger") && homeCrisis && !only;
      const abroad = f => recall && ownerOfProv(f.i) !== nId && !f.home;
      if (alliedFronts && !homeCrisis) for (const [ally, share] of alliedFronts) {
        const alliedLine = fronts.filter(f => f.ally === ally);
        let aid = Math.min(left, Math.floor(mine.length * share));
        for (const f of alliedLine) {
          if (aid <= 0) break;
          const quota = Math.min(aid, Math.max(1, Math.floor(mine.length * share / alliedLine.length)));
          f.quota = Math.min(quota, f.capacity);
          left -= f.quota;
          aid -= f.quota;
        }
      }
      // meet the enemy's stacks before anything else: a sector facing a concentration is manned in proportion to it - in
      // full once the enemy is inside our own land - while every other sector
      // keeps its one division (an empty flank is the way round). Only what is left goes to reserves and offensives.
      if (uses(nId, "danger")) {
        // (enemies in a bulge - our ground on three sides - are a pocket to close, not a threat to match)
        const trapped = j => G.adj[j].filter(k => friendly(nId, k)).length >= 3;
        const stack = f => Math.max(0, ...f.foeNb.filter(j => !isSea(f.i, j) && !trapped(j)).map(j => foesAt(j).length));
        const full = f => f.foeNb.some(j => homeland(j) && foesAt(j).length);
        // (an army that outnumbers the enemy facing it can afford a thinner guard and keeps more for the attack)
        const facing = new Set(fronts.flatMap(f => f.foeNb.filter(j => !isSea(f.i, j))));
        const foes = [...facing].reduce((n, j) => n + foesAt(j).length, 0);
        const guard = DEFEND_RATIO * Math.min(1, Math.max(0.3, foes / Math.max(1, mine.length)) ** 2);
        // (a sector facing a great stack may hold more than its usual width - half the stack - as a reserve behind it:
        // eight divisions could not stop a forty-division breakout)
        const want = f => Math.min(Math.max(f.capacity, Math.ceil(stack(f) / 2)), Math.ceil(stack(f) * (full(f) ? 1 : guard)));
        let spare = left - fronts.filter(f => !f.quota && !abroad(f)).length;
        // when there are not enough to go round, every threatened sector gets its share in proportion to the threat
        // (all on the biggest stack leaves the rest of the line at one division, which a broad attack walks through)
        // (a sector being given up for the home crisis asks for nothing: its one division was never set aside)
        const asks = fronts.filter(f => f.quota || !abroad(f))
          .map(f => ({ f, base: Math.max(1, f.quota), extra: Math.max(0, want(f) - Math.max(1, f.quota)) })).filter(x => x.extra > 0);
        const total = asks.reduce((n, x) => n + x.extra, 0), share = total > spare ? Math.max(0, spare) / total : 1;
        for (const x of asks) x.add = Math.floor(x.extra * share);
        let rest = Math.max(0, Math.min(spare, total)) - asks.reduce((n, x) => n + x.add, 0);
        for (const x of asks.slice().sort((a, b) => full(b.f) - full(a.f) || (b.extra * share - b.add) - (a.extra * share - a.add) || a.f.i - b.f.i)) {
          if (rest <= 0) break;
          if (x.add < x.extra) { x.add++; rest--; }
        }
        for (const { f, base, add } of asks) {
          if (!add) continue;
          left -= base + add - f.quota; f.quota = base + add; // (an unmanned sector's one division was already set aside)
        }
      }
      const reserves = only ? [] : reservePosts(nId, fronts, reach, new Set(guards.map(g => g.i)),
        Math.max(0, Math.min(left - fronts.length, Math.round(mine.length * RESERVE_RATIO))));
      left -= reserves.reduce((n, post) => n + post.quota, 0);
      // occupied land where the people are rising (resistance 40+, so before an uprising can fire at 70): one division a
      // state, from what is spare after the line and the reserves, at most a tenth of the army, worst first
      const garrisons = [];
      if (occupation && !only && uses(nId, "garrison")) {
        const budget = Math.min(left - fronts.filter(f => !f.quota && !abroad(f)).length, Math.ceil(mine.length * 0.1));
        const taken = new Set([...guards, ...fronts, ...reserves].map(f => f.i));
        const manned = new Set(mine.map(d => stOf(d.path.at(-1) ?? d.prov)));
        const unrest = [];
        for (const s of budget > 0 ? states : []) {
          const h = occupation.held(s), r = h && h.occupier === nId ? occupation.of(s.index) : 0;
          if (r < 40 || manned.has(s.index)) continue;
          const p = provsOf(s.index).filter(q => ctrl[q] === nId && reach.has(q) && !taken.has(q)).sort((a, b) => vpOf(b) - vpOf(a))[0];
          if (p) unrest.push({ p, r });
        }
        for (const { p } of unrest.sort((a, b) => b.r - a.r).slice(0, Math.max(0, budget))) garrisons.push({ i: p, quota: 1, has: 0, guard: true });
        left -= garrisons.length;
      }
      const spearheads = fronts.filter(f => !f.quota && (f.planned || f.landing ||
        (mine.length >= 35 && f.opportunity >= 1.5 &&
          f.foeNb.some(j => fortLevel(j, false) <= 2 && today - contact.get(ctrl[j]) >= FRONT_EXPERIENCE_DAYS))))
        .sort((a, b) => (b.landing - a.landing) || (b.planned - a.planned) || b.opportunity - a.opportunity);
      // Schwerpunkt: an army that outnumbers the enemy facing it masses its surplus on one open sector and keeps it there
      // (with no edge, massing only thins the line for the enemy to walk through - the arena showed it)
      if (uses(nId, "mass") && !aim && !spearheads.length && !homeCrisis && mine.length >= 8) {
        const facing = new Set(fronts.flatMap(f => f.foeNb.filter(j => !isSea(f.i, j))));
        const foes = [...facing].reduce((n, j) => n + foesAt(j).length, 0);
        // (an enemy corner or bulge - our ground on half its land borders or more - is pinched off by attacks from both
        // sides instead: massing on one sector there let the salient stand - the arena showed it)
        const pocketed = j => { const land = G.adj[j].filter(k => !isSea(j, k)); return land.length && land.filter(k => friendly(nId, k)).length * 2 >= land.length; };
        const bulge = [...facing].some(pocketed);
        if (foes && mine.length >= foes * MASS_EDGE && !bulge) {
          const open = fronts.filter(f => !f.home && f.quota < f.capacity && f.foeNb.some(j => fortLevel(j, false) <= 2 && today - contact.get(ctrl[j]) >= MASS_PREP_DAYS));
          // (a sector facing an enemy corner - ground of ours on two sides of it - is where a pincer can close)
          const corner = f => f.foeNb.some(j => !isSea(f.i, j) && foesAt(j).length && G.adj[j].filter(k => friendly(nId, k)).length >= 2) ? 1 : 0;
          const kept = massAt.get(nId);
          const focus = (kept && today < kept.until && open.find(f => f.i === kept.i)) ||
            open.sort((a, b) => corner(b) - corner(a) || b.opportunity - a.opportunity || a.i - b.i)[0] || null;
          if (focus && focus.i !== kept?.i) massAt.set(nId, { i: focus.i, until: today + MASS_HOLD_DAYS });
          const force = focus ? Math.min(left, focus.capacity - focus.quota, Math.ceil((mine.length - foes) * 0.8)) : 0;
          if (force > 0) { focus.quota += force; left -= force; }
        }
      }
      const veterans = spearheads.some(f => !f.planned && !f.landing);
      let commitment = Math.min(left, Math.floor(mine.length * (veterans ? 0.49 : 0.32)));
      for (const f of spearheads) {
        if (commitment < 3) break;
        const force = Math.min(commitment, f.planned ? 3 : 4 + Math.min(2, f.capacity - 5));
        f.quota = force; commitment -= force; left -= force;
      }
      for (const f of fronts) if (left > 0 && !f.quota && !abroad(f)) { f.quota = 1; left--; }
      while (left > 0 && fronts.length) {
        let best = null, score = 0;
        for (const f of fronts) {
          if (f.quota >= f.capacity || (abroad(f) && !f.quota)) continue;
          const s = f.opportunity / (f.quota * f.quota);
          if (s > score) { score = s; best = f; }
        }
        if (!best) break;
        best.quota++; left--;
      }
      const posts = [...guards, ...fronts.filter(f => f.quota), ...reserves, ...garrisons];
      const fAt = new Map(posts.map(f => [f.i, f]));
      const relief = only ? new Set() : rotateFront(nId, mine, fronts, fAt, reach, cap);
      const free = [];
      for (const d of mine) {
        if (d.rest || brokeOut.has(d)) continue;
        if (relief.has(d)) {
          const goal = d.path.at(-1) || d.prov, post = fAt.get(goal);
          if (post) post.has++;
          continue;
        }
        if (battleOf(d)) { const f = fAt.get(d.prov); if (f) f.has++; continue; }
        if (operation && d.path.length && (d.path.at(-1) === operation.target || d.path.at(-1) === operation.base)) continue;
        if (alliedAssembly.some(op => op.base === (d.path.at(-1) || d.prov))) continue;
        if (operation && enemies(nId, ctrl[operation.target]) && d.prov === operation.base) continue;
        const goal = d.path.length ? d.path[d.path.length - 1] : d.prov;
        if (d.path.length && labels?.[goal] >= 0 && labels[goal] !== labels[d.prov]) continue;
        const attack = d.path.length && enemies(nId, ctrl[goal]);
        const f = fAt.get(goal) || (attack ? fAt.get(d.prov) : null);
        if (f && !f.reserve && f.has < f.quota) { f.has++; continue; }
        if (attack && !(recall && !battleOf(d))) continue;
        free.push(d);
      }
      const capitalPost = fAt.get(cap);
      if (capitalPost) {
        while (capitalPost.has < capitalPost.quota) {
          let best = null, dist = Infinity;
          for (const d of free) {
            if (labels && labels[d.prov] !== labels[cap]) continue;
            const dd = G.dist(d.prov, cap);
            if (dd < dist) { best = d; dist = dd; }
          }
          if (!best) break;
          const path = route(best, cap, true);
          if (path === null) break;
          best.path = path; best.prog = 0;
          capitalPost.has++;
          free.splice(free.indexOf(best), 1);
        }
      }
      // First fill open front posts, including from the rear reserve. Surplus units regroup behind the line.
      for (const d of free) {
        let best = null, score = Infinity;
        for (const f of posts) {
          if (f.reserve) continue;
          if (f.has >= f.quota || (labels && labels[d.prov] !== labels[f.i])) continue;
          const dist = d.prov === f.i ? 0 : G.dist(d.prov, f.i);
          const fit = f.guard && ROLE_OF.get(d.tpl) === "garrison" ? 0.5 : 1;
          const s = fit * dist / (!f.has ? 3 : 1);
          if (s < score) { score = s; best = f; }
        }
        if (!best) continue;
        if (d.path.length && d.prov !== best.i && d.path.every(j => friendly(nId, j)) && !best.home && best.has) continue;
        const path = route(d, best.i, true);
        if (path === null) continue;
        d.path = path; d.prog = 0;
        best.has++;
      }
      const unassigned = free.filter(d => {
        const post = fAt.get(d.path.at(-1) || d.prov);
        return post?.reserve || (!post && !d.path.length);
      });
      for (const d of unassigned.sort((a, b) => stats(b).speed - stats(a).speed)) {
        const depot = reserves.filter(f => f.has < f.quota && (!labels || labels[d.prov] === labels[f.i]))
          .sort((a, b) => G.dist(d.prov, a.i) - G.dist(d.prov, b.i))[0];
        if (!depot) continue;
        if (d.path.length && d.path.at(-1) === depot.i) { depot.has++; continue; }
        const path = route(d, depot.i, true);
        if (!path) continue;
        d.path = path; d.prog = 0; depot.has++;
      }
      // quarters: what has no post must not pile up where it was raised (a whole army in the capital starves: a state
      // feeds so many divisions) - spread it over our own states with room, nearest first
      if (uses(nId, "quarters")) {
        const load = new Map(), room = s => supplyCapacity(states[s - 1], nId);
        // (every friendly division in the field, by where it stands or is going; counted nation by nation)
        indexPositions();
        for (const list of byOwner.values()) {
          let asked = false, friend = false;
          for (const x of list) {
            if (x.train) continue;
            if (!asked) { asked = true; friend = friendOf(nId, x.owner); }
            if (!friend) break;
            const s = stOf(x.path.at(-1) ?? x.prov); load.set(s, (load.get(s) || 0) + 1);
          }
        }
        const homes = nations[nId].states.map(s => s.index).filter(s => { const m = mainOf(s); return ctrl[m] === nId && reach.has(m); });
        let seaPorts = null;
        // (idle beyond what the post where it stands wants: the capital's guard is two divisions, not the army)
        // (and a worn-out division resting where nothing reaches it never recovers: it goes back to where supply is)
        const starving = mine.filter(d => d.rest && !d.path.length && !battleOf(d) && supplyOf(d) < 0.5);
        const kept = new Map(), extra = starving.concat(free.filter(d => {
          if (d.path.length || battleOf(d)) return false;
          const n = kept.get(d.prov) || 0, post = fAt.get(d.prov);
          if (post && !post.reserve && n < post.quota) { kept.set(d.prov, n + 1); return false; }
          return true;
        }));
        for (const d of extra) {
          const here = stOf(d.prov);
          if ((load.get(here) || 0) <= room(here) && !(d.rest && supplyOf(d) < 0.5)) continue;
          // (the same land first; else home by a safe sea lane - an army left on a conquered island starves there)
          let best = 0, dist = Infinity;
          const ship = d.rest && supplyOf(d) < 0.5; // (only an army wasting away goes to sea; crowding alone is sorted out on land)
          for (const s of homes) {
            const m = mainOf(s), across = labels && labels[m] !== labels[d.prov];
            if ((load.get(s) || 0) + 1 > room(s) || (across && !ship)) continue;
            const dd = G.dist(d.prov, m) + (across ? 3000 : 0);
            if (dd < dist) { dist = dd; best = s; }
          }
          if (!best) continue;
          const path = labels && labels[mainOf(best)] !== labels[d.prov] ? (seaPorts ??= sideLabels(sideOf(nId), clock.now().year * 372 + clock.now().month * 31 + clock.now().day).ports, expeditionRoute(d, mainOf(best), labels, seaPorts)) : route(d, mainOf(best), true);
          if (!path) continue;
          d.path = path; d.prog = 0;
          load.set(here, load.get(here) - 1); load.set(best, (load.get(best) || 0) + 1);
        }
      }
      const homeUnderAttack = fronts.some(f => f.home && labels?.[f.i] === labels?.[cap]);
      if (navy && !only && ctx.canLeadLanding?.(nId) && (operation || !homeUnderAttack))
        landOps(nId, mine, fAt, labels, today);
      if (navy && !only && !homeUnderAttack && mine.length >= 30 && (((today + nId) % 21) + 21) % 21 <= 2) // (days before 1970 are negative)
        sendAlliedReserve(nId, mine, fAt, labels, cap);
      // Pool attackers from every adjacent sector and spend each division on the best opportunity first.
      const coordination = !only && !homeCrisis ? coordinatedOffensives(nId, today) : new Map();
      const attacks = new Map();
      for (const f of fronts) {
        if (!reach.has(f.i)) continue;
        const standing = divsAt(f.i).filter(d => !d.train && !d.retreat && !enemies(nId, d.owner));
        const here = standing.filter(d => d.owner === nId && (!only || only(d)) && !d.path.length && !d.rest && !relief.has(d) && !battleOf(d) && d.org >= maxOrgOf(d) * 0.8);
        here.sort((a, b) => stats(b).speed - stats(a).speed || b.org - a.org);
        for (const j of f.foeNb) {
          if (!f.landing && today - contact.get(ctrl[j]) < FRONT_PREP_DAYS) continue;
          const reserve = f.i === beachhead ? 2 : f.i === cap || f.foeNb.some(k => k !== j && foesAt(k).length) ? 1 : 0;
          const fixed = standing.filter(d => !here.includes(d) && !d.path.length).length;
          const hold = Math.max(0, reserve - fixed);
          const available = hold ? here.slice(0, -hold) : here;
          if (!available.length) continue;
          if (!attacks.has(j)) attacks.set(j, { j, units: [], planned: targets.has(ctrl[j]) || !!f.landing });
          attacks.get(j).units.push(...available);
        }
      }
      const options = [];
      for (const a of attacks.values()) {
        const { j, units } = a, def = foesAt(j);
        const support = G.adj[j].filter(k => friendly(nId, k) && reach.has(k)).length;
        const danger = G.adj[j].some(k => enemies(nId, ctrl[k]) && foesAt(k).length);
        const closesPocket = G.adj[j].some(k => enemies(nId, ctrl[k]) && foesAt(k).length && !G.coast?.[k] &&
          neighbours(k).every(p => p === j || !friendly(ctrl[k], p)));
        const fort = fortLevel(j, units.every(d => !G.adj[d.prov].includes(j)));
        const intact = fort >= 6 && !G.adj[j].some(p => ownerOfProv(p) === ownerOfProv(j) && friendly(nId, p));
        // A manned, intact line takes a coordinated breach.
        const minimum = intact ? 4 + Math.floor(fort / 2) :
          Math.max(danger && support < 2 ? 2 : 1, 1 + Math.ceil(fort / 3) - support);
        const origins = intact ? 3 : 1;
        if (intact && (approaches(units) < origins || today - contact.get(ctrl[j]) < FRONT_PREP_DAYS + fort * FORT_PREP_DAYS_PER_LEVEL)) continue;
        if (units.length < minimum) continue;
        const engaged = (battles.get(j)?.attackers || []).map(byId).filter(d => d && enemies(d.owner, ctrl[j]) && !enemies(nId, d.owner));
        const defenders = def.length ? frontline(def) : null;
        const ratio = extra => {
          if (!defenders) return 4;
          const force = engaged.concat(extra);
          return estimate(frontline(force, attackWidth(force), true), defenders, j);
        };
        const veteran = today - contact.get(ctrl[j]) >= FRONT_EXPERIENCE_DAYS;
        const phase = coordination.get(ctrl[j]);
        const pace = phase === "attack" ? 1 / 1.35 : phase === "prepare" && def.length ? 1.22 : 1;
        const needed = boldness * pace * (a.planned ? 0.75 : veteran && support >= 2 ? 0.72 : ownerOfProv(j) === nId ? 0.85 : 1);
        const objective = strategicValue(j, ctrl[j]);
        const direction = veteran ? objective : Math.min(2, vpOf(j) / 12) + 0.5 * objective;
        const advantage = ratio(units);
        if (advantage >= needed) options.push({ ...a, ratio, needed, minimum, origins, defenders, support,
          score: Math.min(4, advantage) + direction + Math.min(1, support / 4) + (closesPocket ? 1.5 : 0) - fort * 0.15 +
            (aim ? 3 / (1 + G.dist(j, aim.goal) / 150) : 0) }); // (an army's general pushes toward his objective)
      }
      options.sort((a, b) => b.score - a.score || a.j - b.j);
      for (const a of options) {
        const available = a.units.filter(d => !d.path.length &&
          (divsAt(d.prov).some(u => u !== d && !u.path.length && !u.train && !u.retreat && friendly(nId, u.prov)) ||
            !G.adj[d.prov].some(p => p !== a.j && enemies(nId, ctrl[p]) && foesAt(p).length)));
        // Recheck each origin as the wave is assigned so it cannot empty a contested sector.
        if (available.length < a.minimum || (a.origins > 1 && approaches(available) < a.origins) || a.ratio(available) < a.needed) continue;
        const force = a.defenders ? frontline(available, attackWidth(available), true) : available.slice(0, Math.max(a.minimum, a.support < 2 ? 2 : 1));
        for (const d of force) {
          if (G.adj[d.prov].some(p => p !== a.j && foesAt(p).length) &&
              !divsAt(d.prov).some(u => u !== d && !u.path.length && !u.train && !u.retreat && friendOf(nId, u.owner))) continue;
          d.path = [a.j]; d.prog = 0;
          if (a.defenders || stats(d).speed < 6 || a.support < 2) continue;
          // A mobile spearhead can exploit a gap towards a nearby city or cut a retreat road.
          const follow = G.adj[a.j].filter(p => enemies(nId, ctrl[p]) && today - contact.get(ctrl[p]) >= FRONT_PREP_DAYS &&
            !foesAt(p).length && (fortLevel(p, false) < 6 || stOf(p) === stOf(a.j)));
          const value = p => vpOf(p) + G.adj[p].filter(q => friendly(nId, q)).length * 2;
          follow.sort((p, q) => value(q) - value(p));
          if (follow.length && value(follow[0]) >= 4) d.path.push(follow[0]);
        }
      }
    }
    const expeditions = new Map();
    const alliedReserves = new Map();
    const failedLandings = new Map();
    const coastalValue = p => vpOf(p) + (G.rail?.[p] ? 2 : 0) + (states[stOf(p) - 1]?.dock || 0);
    const LANDING_FORCE = 20;
    const friendsAtWar = (nId, ally, foe) => friendOf(nId, ally) &&
      (enemies(ally, foe) || nations[ally].exile?.host === nId);
    function walkableTheater(nId, source, theaters) {
      if (theaters[source]) return theaters[source];
      const area = new Set([source]), queue = [source];
      for (const p of queue) for (const q of G.adj[p]) {
        if (area.has(q) || !passable(nId, q)) continue;
        area.add(q); queue.push(q);
      }
      for (const p of area) theaters[p] = area;
      return area;
    }
    function expeditionWarDates(nId) {
      const enemySince = new Map(), coalitionSince = new Map();
      const coalition = allies(nId);
      for (const w of wars) {
        const foe = w.attackers.has(nId) ? w.defenders : w.defenders.has(nId) ? w.attackers : [];
        if (!w.start) continue;
        const since = Date.UTC(w.start.year, w.start.month - 1, w.start.day) / 86400000;
        for (const id of foe) {
          const joined = Math.max(w.joined?.[nId] ?? since, w.joined?.[id] ?? since);
          enemySince.set(id, Math.min(enemySince.get(id) ?? Infinity, joined));
        }
        for (const side of [w.attackers, w.defenders]) {
          const partner = Math.min(...[...side].filter(id => coalition.has(id)).map(id => w.joined?.[id] ?? since));
          if (!Number.isFinite(partner)) continue;
          for (const id of side === w.attackers ? w.defenders : w.attackers) {
            const joined = Math.max(partner, w.joined?.[id] ?? since);
            coalitionSince.set(id, Math.min(coalitionSince.get(id) ?? Infinity, joined));
          }
        }
      }
      return { enemySince, coalitionSince };
    }
    function coastPlan(nId, p) {
      const origin = originalOwners[stOf(p) - 1];
      return ctx.landingPlan?.(nId, origin, origin >= 0 && onHomeCoast(origin, p), stOf(p));
    }
    function homeCoastPrepared(foe, p, today, coalitionSince) {
      const days = ctx.homeLandingPrep?.[foe] || 0;
      return !days || originalOwners[stOf(p) - 1] !== foe || !onHomeCoast(foe, p) ||
        (coalitionSince.get(foe) ?? -Infinity) + days <= today;
    }
    function planLanding(nId, today, labels, mine, rear) {
      const escort = navy.invasionFleet(nId);
      if (!escort) return null;
      const staged = new Map();
      for (const d of mine) staged.set(labels[d.prov], (staged.get(labels[d.prov]) || 0) + 1);
      const regions = G.regions, bases = [null], cap = capProv(nId);
      const theaters = [];
      const home = labels[cap];
      const reserves = alliedReserves.get(nId);
      const openSea = sea => Math.max(0, (regions[sea - 1]?.adj.length || 1) - 2);
      const { enemySince, coalitionSince } = expeditionWarDates(nId);
      for (let r = 1; r <= regions.length; r++) {
        const ports = navy.shore(r).filter(p => labels[p] >= 0 && friendly(nId, p) &&
          (ownerOfProv(p) === nId || (staged.get(labels[p]) || 0) >= 8 ||
            (reserves && G.dist(reserves, p) <= 1500) || rear.some(d => labels[d.prov] === home && G.dist(d.prov, p) <= 1800)));
        bases.push(ports.sort((a, b) => coastalValue(b) - coastalValue(a)).slice(0, 12));
      }
      let best = null, high = 0;
      for (let r = 1; r <= regions.length; r++) {
        const nearSea = regions[r - 1].adj;
        const ports = [...new Set([r, ...nearSea, ...nearSea.flatMap(q => regions[q - 1].adj)].flatMap(q => bases[q]))];
        const sea = !ports.length ? "no port to sail from" : !navy.canSupportLanding(nId, r, escort) ? "navy too weak at sea " + r : null;
        if (sea) { if (landingTrace) for (const p of navy.shore(r)) if (enemies(nId, ctrl[p])) landingTrace(nId, p, sea); continue; }
        const sailing = navy.seaPath(escort.region, r);
        if (!sailing) continue;
        for (const p of navy.shore(r)) {
          const foe = ctrl[p], state = states[stOf(p) - 1], owner = state.core ?? state.owner;
          if (!enemies(nId, foe) || (!vpOf(p) && !G.hubs?.includes(p))) continue;
          const plan = coastPlan(nId, p);
          // A priority theatre can bring its escorts in from another ocean.
          if (plan?.hold || (sailing.length > 11 && !(plan?.weight > 0))) { why(nId, p, plan?.hold ? "plan says hold" : "too far, no plan weight"); continue; }
          if ([...expeditions].some(([id, op]) => id !== nId && nations[id].states.length && !nations[id].exile &&
              allies(nId).has(id) && G.dist(op.target, p) < 700)) { why(nId, p, "an ally lands nearby"); continue; }
          const walk = walkableTheater(nId, p, theaters);
          if (mine.some(d => walk.has(d.prov) && friendly(nId, d.prov) && G.dist(d.prov, p) <= 1000)) { why(nId, p, "reachable by land"); continue; }
          if ((failedLandings.get(nId) || []).some(f => f.until > today && G.dist(f.target, p) <= 320)) { why(nId, p, "failed here recently"); continue; }
          // An overseas foothold can support another island, but it does not make a coastal flank a naval invasion.
          let base = 0, baseCost = Infinity;
          for (const port of ports) {
            if (walk.has(port)) continue;
            const distance = G.dist(port, p);
            const available = staged.get(labels[port]) || 0;
            const cost = distance + (available >= LANDING_FORCE ? 0 : 650);
            if (cost < baseCost && distance <= 2800) { base = port; baseCost = cost; }
          }
          if (!base) { why(nId, p, "no base within 2800 km"); continue; }
          const core = owner === foe && onHomeCoast(foe, p);
          const homeland = onHomeCoast(foe, p);
          const liberated = owner >= 0 && owner !== foe && !enemies(nId, owner);
          const needed = liberated ? 1060 : core ? 570 : homeland ? 590 : 0;
          if ((enemySince.get(foe) ?? -Infinity) + needed > today) { why(nId, p, "too soon in the war"); continue; }
          if (!homeCoastPrepared(foe, p, today, coalitionSince)) { why(nId, p, "home coast not yet prepared"); continue; }
          const distance = G.dist(base, p);
          const defenders = enemyDivsIn(nId, p).length;
          const inland = G.adj[p].filter(q => enemies(nId, ctrl[q])).length;
          const available = staged.get(labels[base]) || 0;
          const garrison = Math.min(8, available / 3);
          const alliedTheater = reserves && available >= 8 && G.dist(reserves, p) <= 1700 ? 3 : 0;
          const nearbyCities = G.adj[p].reduce((sum, q) => sum + Math.min(6, vpOf(q)), 0);
          const score = 12 + (plan ? plan.weight : 0) + Math.min(20, vpOf(p)) / 2 + Math.min(4, inland) + garrison + alliedTheater +
            (core ? 11 + 4 * coalitionPressure(nId, foe) + (walk.has(capProv(foe)) ? 7 : 0) : 0) +
            (liberated && friendsAtWar(nId, owner, foe) ? 14 : 0) + nearbyCities * 0.55 -
            distance / 260 - defenders * 2.5 -
            fortLevel(p, true) * 1.5 - sailing.length * 0.55 - openSea(r) * 0.15;
          const lane = score > high && navy.seaLane(nId, base, p, navy.strength(escort));
          if (lane) {
            best = { base, target: p, region: r, started: today }; high = score;
          }
          if (landingTrace) landingTrace(nId, p, score <= high ? (high > 0 ? "another beach scored higher" : "score too low (" + Math.round(score) + ")") : lane ? "candidate" : "no safe sea lane from " + (states[stOf(base) - 1]?.name || "the base"));
        }
      }
      return best;
    }
    // diagnostics (tools/war_why.js): why each enemy beach was not chosen; null in play
    let landingTrace = null;
    const why = (nId, p, reason) => { if (landingTrace) landingTrace(nId, p, reason); };
    function expeditionRoute(d, to, labels, ports) {
      const local = labels[d.prov];
      if (local === labels[to]) return route(d, to, true);
      const origin = (ports.get(local) || []).filter(p => navy.seaLane(d.owner, p, to))
        .sort((a, b) => G.dist(d.prov, a) - G.dist(d.prov, b))[0];
      if (!origin) return null;
      const land = route(d, origin, true);
      return land && [...land, to];
    }
    function expeditionReserves(mine, posts) {
      const held = new Map();
      return mine.filter(d => {
        if (d.path.length || d.rest || battleOf(d)) return false;
        const post = posts.get(d.prov);
        const count = held.get(d.prov) || 0;
        if (!post || count >= post.quota) return true;
        held.set(d.prov, count + 1);
        return false;
      });
    }
    function sendAlliedReserve(nId, mine, posts, labels, cap) {
      if (!labels || ctx.overseasAid?.(nId) === false) return; // (historical Japan sent no army to Europe)
      const home = labels[cap], date = clock.now();
      const { ports, members } = sideLabels(sideOf(nId), date.year * 372 + date.month * 31 + date.day);
      const common = nations.filter(n => enemies(nId, n.id) && n.states.length).map(n => [n.id, capProv(n.id)]);
      let base = 0, best = 0;
      for (const id of allies(nId)) {
        if (id === nId || !atWarAny(id)) continue;
        const allyCap = capProv(id), component = labels[allyCap];
        if (!allyCap || component < 0 || component === home || G.dist(cap, allyCap) < 2000) continue;
        const distance = Math.min(...common.filter(([foe]) => enemies(id, foe)).map(([, p]) => G.dist(allyCap, p)));
        if (distance > 2300) continue;
        const industry = resources(id).mil;
        for (const p of ports.get(component) || []) {
          if (!friendly(nId, p) || G.dist(allyCap, p) > 700) continue;
          const score = industry + coastalValue(p) - (distance + G.dist(allyCap, p)) / 160;
          if (score > best) { base = p; best = score; }
        }
      }
      if (!base) return;
      alliedReserves.set(nId, base);
      const theatre = labels[base];
      const goals = new Map();
      for (const d of divisions) {
        const goal = d.path.at(-1) || d.prov;
        if (d.train || labels[goal] !== theatre || !friendOf(nId, d.owner)) continue;
        const state = stOf(goal);
        goals.set(state, (goals.get(state) || 0) + 1);
      }
      const depots = new Map();
      for (const p of members[theatre] || []) {
        if (!G.coast[p] || !friendly(nId, p) || G.dist(base, p) > 700 ||
            G.adj[p].some(q => enemies(nId, ctrl[q]))) continue;
        const state = stOf(p), old = depots.get(state);
        const value = coastalValue(p) - G.dist(base, p) / 200;
        if (!old || value > old.value) depots.set(state, {
          p, state, value, quota: Math.floor(supplyCapacity(states[state - 1], nId) * logistics(nId, p)),
        });
      }
      const reserve = expeditionReserves(mine, posts);
      const there = mine.filter(d => labels[d.path.at(-1) || d.prov] === theatre).length;
      let needed = Math.min(8, Math.ceil(mine.length * 0.31) - there);
      let moves = 8;
      const assembly = expeditions.get(nId);
      const depotsByValue = [...depots.values()].sort((a, b) => b.value - a.value);
      for (const d of reserve) {
        if (!moves) break;
        const local = labels[d.prov] === theatre, from = stOf(d.prov);
        if (assembly && !assembly.landed && d.prov === assembly.base) continue;
        const stranded = labels[d.prov] >= 0 && labels[d.prov] !== home && supplyOf(d) < 0.3 &&
          !G.adj[d.prov].some(p => enemies(nId, ctrl[p]));
        if (local ? (goals.get(from) || 0) <= (depots.get(from)?.quota ?? 0) :
          needed <= 0 || (labels[d.prov] !== home && !stranded)) continue;
        for (const depot of depotsByValue) {
          if (depot.state === from || (goals.get(depot.state) || 0) >= depot.quota) continue;
          const path = expeditionRoute(d, depot.p, labels, ports);
          if (!path?.length) continue;
          d.path = path; d.prog = 0; moves--;
          if (local) goals.set(from, goals.get(from) - 1); else needed--;
          goals.set(depot.state, (goals.get(depot.state) || 0) + 1);
          break;
        }
      }
      for (const id of allies(nId)) {
        if (id === nId) continue;
        const op = expeditions.get(id);
        if (!op || !friendly(nId, op.target) || G.dist(base, op.target) > 1300 || labels[op.target] === labels[base]) continue;
        let aid = Math.max(0, 10 - mine.filter(d => labels[d.path.at(-1) || d.prov] === labels[op.target]).length);
        for (const d of reserve) {
          if (aid <= 0) break;
          if (labels[d.prov] !== labels[base] || d.path.length) continue;
          const path = expeditionRoute(d, op.target, labels, ports);
          if (!path?.length) continue;
          d.path = path; d.prog = 0; aid--;
        }
      }
    }
    function landOps(nId, mine, fAt, labels, today) {
      if (!labels || (((today + nId) % 7) + 7) % 7 > 2) return;
      if (!ctx.canLeadLanding?.(nId)) return;
      let op = expeditions.get(nId);
      const contested = op && enemies(nId, ctrl[op.target]);
      // A landed expedition stays open while its beachhead holds: the sea lane keeps feeding it (Normandy was
      // reinforced for months, not landed once and left). It ends when the beach is lost or after a year and a half.
      // An island with no remaining land front is a staging port for the next operation.
      const secured = op?.landed && today - op.landed > 28 && labels[op.target] >= 0 && friendly(nId, op.target) &&
        ![...fAt.values()].some(f => f.foeNb?.length && labels[f.i] === labels[op.target]) &&
        ![...walkableTheater(nId, op.target, [])].some(p => enemies(nId, ctrl[p]));
      const beachLost = op && op.landed && !friendly(nId, op.target) && today - op.landed > 10;
      if (op && (!friendly(nId, op.base) || (!op.landed && !contested && !friendly(nId, op.target)) ||
          (!op.landed && (!contested || coastPlan(nId, op.target)?.hold || today - op.started > 170)) ||
          (op.landed && (beachLost || secured || today - op.landed > 540)))) {
        if (enemies(nId, ctrl[op.target])) {
          const history = (failedLandings.get(nId) || []).filter(f => f.until > today);
          history.push({ target: op.target, until: today + 440 });
          failedLandings.set(nId, history);
        }
        expeditions.delete(nId);
        planningSupply?.clear();
        navy.requestLanding(nId, 0);
        op = null;
      }
      const rear = expeditionReserves(mine, fAt).filter(d => d.org >= maxOrgOf(d) * 0.8);
      if (!op) {
        if ((((today + nId) % 28) + 28) % 28 > 2) return;
        if (rear.length < LANDING_FORCE) { landingTrace?.(nId, 0, "only " + rear.length + " rested spare divisions (need " + LANDING_FORCE + ")"); return; }
        op = planLanding(nId, today, labels, mine, rear);
        if (op) landingTrace?.(nId, op.target, "chosen");
        if (!op) return;
        op.foe = ctrl[op.target];
        expeditions.set(nId, op);
        planningSupply?.clear();
      }
      navy.requestLanding(nId, op.region);
      if (op.withdrawing) return;
      const beachhead = friendly(nId, op.target);
      // everything gathers at the embarkation port; after the landing the port ferries it across
      const rally = op.base;
      const waveSize = Math.min(60, Math.max(LANDING_FORCE, Math.floor(mine.length * 0.4)));
      const ashore = op.landed ? mine.filter(d => labels[d.prov] === labels[op.target] && G.dist(d.prov, op.target) <= 600).length : 0;
      const stationed = mine.filter(d => d.prov === rally || d.path.at(-1) === rally).length + ashore;
      const date = clock.now();
      const ports = sideLabels(sideOf(nId), date.year * 372 + date.month * 31 + date.day).ports;
      const support = [];
      if (!beachhead && !op.landed) for (const id of allies(nId)) {
        if (id === nId || !ctx.canSupportLanding?.(id) || !enemies(id, ctrl[op.target])) continue;
        const local = divsOf(id).filter(d => labels[d.prov] === labels[op.base] && !d.train && !d.retreat);
        const limit = Math.min(8, Math.floor(local.length / 4));
        const assigned = d => d.prov === op.base || d.path.at(-1) === op.base;
        support.push(...local.filter(assigned).slice(0, limit));
        let help = limit - local.filter(assigned).length;
        for (const d of local) {
          if (help <= 0) break;
          if (d.path.length || d.rest || battleOf(d) || G.dist(d.prov, op.base) > 450 ||
              G.adj[d.prov].some(p => enemies(id, ctrl[p]))) continue;
          const path = route(d, op.base, true);
          if (!path?.length) continue;
          d.path = path; d.prog = 0; help--;
        }
      }
      // a held beachhead is built up to twice the first wave (more as the enemy commits more)
      const enemyNear = op.landed ? enemyDivsIn(nId, op.target).length + G.adj[op.target].reduce((n, q) => n + enemyDivsIn(nId, q).length, 0) : 0;
      let needed = (op.landed ? Math.max(waveSize * 2, Math.ceil(enemyNear * 1.3)) : waveSize) - stationed - support.length;
      rear.sort((a, b) => G.dist(a.prov, rally) - G.dist(b.prov, rally));
      const reserve = alliedReserves.get(nId);
      for (const d of rear) {
        if (needed <= 0 || d.prov === rally || (beachhead && labels[d.prov] === labels[op.target]) || G.adj[d.prov].some(p => enemies(nId, ctrl[p]))) continue;
        if (reserve && G.dist(reserve, d.prov) <= 1700 && G.dist(reserve, rally) > 1700) continue;
        const path = expeditionRoute(d, rally, labels, ports);
        if (!path?.length) continue;
        d.path = path; d.prog = 0; needed--;
      }
      // the ferry: while the beachhead holds and the sea lane is ours, ready divisions at the port cross to it
      if (op.landed) {
        if (!beachhead || !navy.canSupportLanding(nId, op.region) || !navy.canLand(nId, op.base, op.target)) return;
        for (const d of mine) if (d.prov === op.base && !d.path.length && !d.rest && !battleOf(d) && d.org >= maxOrgOf(d) * 0.6) { d.path = [op.target]; d.prog = 0; }
        return;
      }
      if (beachhead || today - op.started < LANDING_ASSEMBLY_DAYS || !navy.canSupportLanding(nId, op.region) ||
          !navy.canLand(nId, op.base, op.target) || walkableTheater(nId, op.target, []).has(op.base)) return;
      const wave = [...mine, ...support].filter(d => d.prov === op.base && !d.path.length && !d.rest && !battleOf(d) &&
        d.org >= maxOrgOf(d) * 0.8 && (d.owner === nId || navy.canLand(d.owner, op.base, op.target)));
      wave.sort((a, b) => Number(ROLE_OF.get(b.tpl) === "special") - Number(ROLE_OF.get(a.tpl) === "special"));
      if (wave.length < Math.max(LANDING_FORCE, Math.ceil(waveSize * 0.75))) return;
      const zone = air?.zoneOfProv(op.target);
      const escort = navy.invasionFleet(nId);
      const carrierCover = escort && escort.region === op.region && !escort.path.length && navy.shipStats(escort).air > 0;
      const airShare = zone ? air.superiority(zone, nId) : 0.5;
      if (airShare < 0.35 && !carrierCover && wave.length < LANDING_FORCE * 1.5) {
        if (ctx.computer?.(nId)) air.coverLanding?.(nId, zone);
        return;
      }
      const { coalitionSince } = expeditionWarDates(nId);
      if (!homeCoastPrepared(ctrl[op.target], op.target, today, coalitionSince)) return;
      const defenders = enemyDivsIn(nId, op.target);
      const force = wave.slice(0, waveSize);
      // Adjacent beaches spread divisions across more than one supply district.
      const beaches = navy.shore(op.region).filter(p => p !== op.target && enemies(nId, ctrl[p]) &&
        G.adj[op.target].includes(p) && G.dist(p, op.target) <= 180 && fortLevel(p, true) < 3 &&
        !coastPlan(nId, p)?.hold && homeCoastPrepared(ctrl[p], p, today, coalitionSince) &&
        !enemyDivsIn(nId, p).length && force.every(d => navy.canLand(d.owner, op.base, p)));
      beaches.sort((a, b) => G.dist(a, op.target) - G.dist(b, op.target));
      const second = beaches[0];
      if (defenders.length && estimate(frontline(wave), frontline(defenders), op.target) < 1.25) {
        if (!second) return;
        op.target = second;
      }
      const split = second && second !== op.target;
      for (const [i, d] of force.entries()) {
        d.path = [split && i >= Math.ceil(force.length * 0.65) ? second : op.target]; d.prog = 0;
      }
      op.foe = ctrl[op.target];
      op.landed = today;
      if (!carrierCover && escort?.region === op.region && !escort.path.length && ctx.computer?.(op.foe)) {
        air?.interceptLanding?.(op.foe, op.region);
      }
      planningSupply?.clear();
      const main = split ? Math.ceil(force.length * 0.65) : force.length;
      fire("battle", { type: "landing", owner: nId, prov: op.target, state: stOf(op.target), divisions: main });
      if (split && force.length > main) fire("battle", { type: "landing", owner: nId, prov: second, state: stOf(second), divisions: force.length - main });
    }
    // a neighbour to arm against in peace: a large army under a hostile creed (fascism against communism or
    // democracy, communism against the rest)
    const rival = (a, b) => {
      const A = nations[a].ideology, B = nations[b].ideology;
      return A !== B && (A === "fascist" || A === "communist" || B === "fascist" || B === "communist") && resources(b).mil >= 40;
    };
    function frontDemand(nId, major, war) {
      const plans = plannedOpponents(nId);
      const staged = battlePlans.get(nId);
      if (staged?.until >= campaignDay()) for (const foe of staged.targets) if (!friendOf(nId, foe)) plans.add(foe);
      const fronts = new Map(), seen = new Set();
      let ports = 0;
      if (!G) return { line: 0, guards: major ? 2 : 1, planned: false };
      const cap = capProv(nId);
      const inspect = (p, support = 0) => {
        if (seen.has(p)) return;
        seen.add(p);
        if (!support && G.coast?.[p] && vpOf(p) >= 5) ports++;
        const border = G.adj[p].filter(q => ctrl[q] >= 0 && !friendOf(nId, ctrl[q]) &&
          (!support || (enemies(nId, ctrl[q]) && enemies(ctrl[p], ctrl[q]))));
        if (!border.length) return;
        // Attribute a shared border province to the most urgent opponent.
        const urgency = q => enemies(nId, ctrl[q]) ? 2 : plans.has(ctrl[q]) ? 1 : 0;
        const foe = ctrl[border.reduce((a, b) => urgency(b) > urgency(a) ? b : a)];
        const front = fronts.get(foe) || { tiles: 0, demand: 0, nearby: new Set(), value: 0 };
        front.tiles++;
        front.demand += support || 1;
        const s = states[stOf(p) - 1];
        front.value += vpOf(p) + (mainOf(s.index) === p ? s.civ + s.mil : 0) + (G.adj[p].includes(cap) ? 15 : 0);
        for (const q of border) { // the foe's side of the border, two provinces deep
          if (ctrl[q] !== foe) continue;
          front.nearby.add(q);
          for (const r of G.adj[q]) if (ctrl[r] === foe) front.nearby.add(r);
        }
        fronts.set(foe, front);
      };
      for (const s of nations[nId].states) for (const p of provsOf(s.index)) if (ctrl[p] === nId) inspect(p);
      // Include occupied fronts where the field army is operating.
      if (war) for (const d of divsOf(nId)) if (!d.train) {
        for (const p of [d.prov, ...G.adj[d.prov]]) if (friendly(nId, p) && !nations[ctrl[p]]?.exile) inspect(p);
      }
      const alliedFronts = ctx.allyFronts?.[nId];
      if (war && alliedFronts?.size) {
        const reach = connected(nId);
        for (const [ally, share] of alliedFronts) if (sameSide(nId, ally)) {
          for (const s of nations[ally].states) for (const p of provsOf(s.index)) {
            if (ctrl[p] === ally && reach.has(p)) inspect(p, share);
          }
        }
      }
      let line = 0, planned = false, parity = 0;
      for (const [foe, front] of fronts) {
        const fighting = enemies(nId, foe), preparing = plans.has(foe);
        planned ||= preparing && !fighting;
        let strength = 0, massed = 0;
        for (const p of front.nearby) { const there = divsAt(p).filter(d => d.owner === foe && !d.train); strength += power(there); massed += there.length; }
        const threat = Math.min(0.9, strength / (320 * front.tiles) + front.value / (50 * front.tiles));
        line += front.demand * (fighting ? 1.4 + threat : preparing ? 1.1 + threat * 0.7 : 0.35);
        // an army sized against the enemy's, not only the length of the border (HOI4's AI matches the enemy's field
        // army on a land front): Germany did not face France's 100 divisions with 70
        if ((fighting || preparing) && !friendOf(nId, foe) && front.tiles >= 2) {
          const theirs = divsOf(foe).filter(d => !d.train).length;
          parity += theirs * (fighting ? PARITY_AT_WAR : PARITY_PLANNED);
        } else if (!fighting && !friendOf(nId, foe) && rival(nId, foe) && front.tiles >= 2) {
          // a great power of a hostile creed next door is matched in peace (the Soviet and German armies of 1939-41)
          parity += divsOf(foe).filter(d => !d.train).length * PARITY_RIVAL;
          if (massed >= 10) planned = true;
        } else if (!fighting && !friendOf(nId, foe) && massed >= 10) {
          // a foreign army massing on the border is answered (the USSR in spring 1941), at peace too, and as fast
          // as a war being prepared
          parity += massed * PARITY_THREAT;
          planned = true;
        }
      }
      return { line, parity, guards: (major ? 2 : 1) + Math.min(ports, major ? 24 : 8), planned };
    }
    function recruitmentNeeds(nId, major, mil, war) {
      const { line, parity, guards, planned } = frontDemand(nId, major, war);
      const capacity = Math.round((major ? 8 : 2) + mil * (war || planned ? 1.85 : 1.4));
      // Large navies need troops for overseas operations even when the homeland has no land front.
      const expedition = ctx.navalPower?.(nId) ? Math.min(war ? 90 : 45, Math.round(mil * (war ? 1 : 0.65))) : 0;
      const reserve = Math.round(line * RESERVE_RATIO);
      const target = Math.min(capacity, Math.round(Math.max(line + reserve, parity) + guards + expedition));
      return { target, guards: Math.min(guards, target), reserve: Math.min(reserve, Math.round(target * RESERVE_RATIO)), planned };
    }
    function recruitTarget(nId, major, mil = resources(nId).mil, war = atWarAny(nId)) {
      return recruitmentNeeds(nId, major, mil, war).target;
    }
    function templatesForRole(nId, role) {
      return ROLE_TEMPLATES[role].filter(([, ...required]) => required.every(e => ctx.canMake(nId, e)))
        .map(([key]) => key).reverse();
    }
    function draftPlan(nId, major, mil, war) {
      const { target, guards, reserve, planned } = recruitmentNeeds(nId, major, mil, war);
      const coastal = guards - (major ? 2 : 1);
      const goals = {
        garrison: Math.min(guards, Math.round(target * (coastal > 3 ? 0.15 : 0.1))),
        armor: Math.round(target * (major ? 0.16 : 0.05)),
        motorized: Math.min(reserve, Math.round(target * (major ? 0.12 : 0.05))),
        special: major && war ? Math.round(target * 0.04) : 0,
      };
      goals.infantry = target - Object.values(goals).reduce((a, b) => a + b, 0);
      const counts = {};
      for (const d of divsOf(nId)) {
        const role = ROLE_OF.get(d.tpl) || "infantry";
        counts[role] = (counts[role] || 0) + 1;
      }
      const candidates = Object.keys(goals).map(role => [role, templatesForRole(nId, role)]);
      const limit = Math.min(Math.max(0, target - divsOf(nId).length),
        war || planned ? Math.max(3, Math.round(mil / (ctx.recruitWorks || 12))) : (mil >= 30 ? 3 : 2));
      function choose(ready) {
        const ranked = candidates.slice().sort(([a], [b]) => {
          const deficit = role => (goals[role] - (counts[role] || 0)) / Math.max(1, goals[role]);
          return deficit(b) - deficit(a) || goals[b] - goals[a];
        });
        for (const [role, templates] of ranked) {
          if (role !== "infantry" && goals[role] <= (counts[role] || 0)) continue;
          const key = templates.find(ready);
          if (!key) continue;
          counts[role] = (counts[role] || 0) + 1;
          return key;
        }
        return null;
      }
      return { limit, choose };
    }
    function upcomingRecruitTemplates(nId, major, mil, war) {
      const { limit, choose } = draftPlan(nId, major, mil, war);
      return Array.from({ length: limit }, () => choose(() => true)).filter(Boolean);
    }
    function upgradeFieldTemplates(nId, field, stock, buffer) {
      let slots = Math.max(1, Math.floor(field.length / 20));
      const preferred = Object.fromEntries(Object.keys(ROLE_TEMPLATES).map(role => [role, templatesForRole(nId, role)]));
      for (const d of field) {
        if (!slots) break;
        if (d.path.length || d.retreat || battleOf(d) || !friendly(nId, d.prov) ||
            G?.adj[d.prov].some(p => enemies(nId, ctrl[p])) || fillOf(d) < 0.85) continue;
        const role = ROLE_OF.get(d.tpl);
        const unlocked = preferred[role] || [];
        const current = unlocked.indexOf(d.tpl);
        // Keep legacy OOB designs until a replacement has the equipment to operate in the same role.
        const candidates = current >= 0 ? unlocked.slice(0, current) :
          d.tpl === "motorised" ? unlocked.filter(k => k.startsWith("mobile_")) : [];
        const old = TPL[d.tpl];
        const held = Object.fromEntries(Object.entries(d.eq).map(([f, models]) =>
          [f, Object.values(models).reduce((a, b) => a + b, 0)]));
        const freeMen = manpowerFree(nId) - buffer;
        const key = candidates.find(k => freeMen >= Math.max(0, TPL[k].men - old.men) &&
          Object.entries(TPL[k].need).every(([f, n]) => stock(f) + (held[f] || 0) >= n));
        if (!key) continue;
        const next = TPL[key];
        for (const [f, models] of Object.entries(d.eq)) {
          let excess = (held[f] || 0) - (next.need[f] || 0);
          for (const id of Object.keys(models).sort((a, b) => rank(a) - rank(b))) {
            if (excess <= 0) break;
            const surplus = Math.min(excess, models[id]);
            giveToStock(nId, id, surplus); models[id] -= surplus; excess -= surplus;
            if (models[id] <= 0) delete models[id];
          }
        }
        for (const [f, n] of Object.entries(next.need)) {
          const models = d.eq[f] ||= {};
          for (const [id, qty] of takeFromStock(nId, f, n - (held[f] || 0))) models[id] = (models[id] || 0) + qty;
        }
        d.tpl = key;
        d.men *= next.men / old.men;
        d.org *= next.maxOrg / old.maxOrg;
        touch(d);
        slots--;
      }
    }
    function aiRecruit(nId, major) {
      const n = nations[nId]; if (!n.states.length) return;
      const field = divsOf(nId).filter(d => !d.train);
      const war = atWarAny(nId), { mil, manpower } = resources(nId);
      const buffer = Math.max(manpower * 0.1, Math.min(20000, manpower * 0.2));
      if (manpowerFree(nId) <= buffer) return;
      const st = n.stockpile, stock = f => (modelsOf.get(f) || []).reduce((a, e) => a + (st[e.id] || 0), 0);
      upgradeFieldTemplates(nId, field, stock, buffer);
      const cap = capitalNow(nId); if (!cap) return;
      const { limit, choose } = draftPlan(nId, major, mil, war);
      const avgFill = field.length ? field.reduce((a, d) => a + fillOf(d), 0) / field.length : 1;
      // the recruits already in the depots have first claim on the stockpile: a new draft only on what is left over,
      // so the men are not locked up in divisions the works cannot equip
      const owed = {};
      for (const d of divsOf(nId)) if (d.train) for (const [f, e] of Object.entries(equipmentOf(d))) owed[f] = (owed[f] || 0) + Math.max(0, e.need - e.have);
      for (let i = 0; i < limit; i++) {
        const free = manpowerFree(nId) - buffer;
        const ready = key => free >= TPL[key].men && Object.entries(TPL[key].need).every(([f, need]) =>
          stock(f) - (owed[f] || 0) >= need * (f === "infantry_equipment" && war ? (avgFill >= 0.75 ? 0.3 : 0.75) : 1));
        const tpl = choose(ready);
        if (!tpl) break;
        const result = recruit(nId, tpl, cap);
        if (!result.ok) break;
        const d = result.division;
        for (const [f, need] of Object.entries(TPL[tpl].need)) {
          d.eq[f] = Object.fromEntries(takeFromStock(nId, f, need));
          const got = Object.values(d.eq[f]).reduce((a, n) => a + n, 0);
          if (got < need) owed[f] = (owed[f] || 0) + need - got;
        }
        touch(d);
      }
    }

    // ---- save ----
    // supply, side and logistics answers are kept for days at a time; a loaded game has none.  Saving drops them in
    // the running game too, so playing on after a save and loading that save go on exactly alike.
    function dropCaches() {
      supplyCache.clear(); sideCache.clear(); logiCache.clear(); pfCache = null; ctrlVer++;
      posDirty = true; // the province buckets rebuilt in division order, as a loaded game builds them
      for (const d of divisions) { d._statsDay = -1; d._fillVer = -1; } // a division's stats and fill, worked out again
    }
    const divRow = (d, eq = true) => [d.id, d.owner, d.tpl, d.prov, d.men, d.org, d.train, d.retreat || 0, d.path, d.prog, d.name,
      eq ? Object.entries(d.eq).map(([f, h]) => [f, Object.entries(h)]) : 0, d.auto ? 1 : 0, d.attack || 0, d.deployTo || 0, d.rest ? 1 : 0, d.dug || 0, d.plan || 0, d.cut || 0, d.army || 0, d.manual ? 1 : 0, d.train ? d.trainTotal || TRAIN_DAYS : 0];
    // a saved division row back into a division (load, and the mirror's applySync)
    function divFromRow([id, owner, tpl, at, men, org, train, retreat, path, prog, name, eq, auto, attack, deployTo, rest, dug, plan, cut, armyId, manual, trainTotal], same = true) {
      const d = { id, owner, tpl, prov: same ? at : mainOf(at), men, org, train, retreat, path: same ? path || [] : [], prog: same ? prog || 0 : 0, attack: same ? attack || 0 : 0, name, auto: !!auto,
        eq: Object.fromEntries((eq || []).map(([f, h]) => [f, Object.fromEntries(h)])), _ver: 0 };
      if (deployTo) d.deployTo = deployTo;
      if (train) d.trainTotal = Math.max(trainTotal || TRAIN_DAYS, train);
      if (rest) d.rest = true;
      if (cut) d.cut = cut; // (days cut off: the breakout waits for five)
      if (dug && same) d.dug = dug; // (dug in on this map's provinces only)
      if (plan && same) d.plan = plan;
      if (armyId) { d.army = armyId; if (manual) d.manual = true; }
      return d;
    }
    // everything but the divisions and the control map (the mirror takes those row by row)
    function miscSave() {
      return { next: nextId, rng: rng.state(), lost: [...lost], battles: [...battles], expeditions: [...expeditions].map(([id, op]) => [id, { ...op }]),
        alliedReserves: [...alliedReserves], failedLandings: [...failedLandings], dealt: [...dealt],
        fronts: [...frontContact].map(([id, contact]) => [id, [...contact]]), plans: [...battlePlans],
        weariness: [...weariness], peace: [...peaceDay], cmd: [...command].map(([n, m]) => [n, [...m]]), seq: customSeq,
        armies: forces.map(({ line, ...a }) => ({ ...a, best: Number.isFinite(a.best) ? a.best : null, warned: Number.isFinite(a.warned) ? a.warned : null })), armySeq,
        tpls: Object.entries(TEMPLATES).filter(([, t]) => t.custom !== undefined).map(([k, t]) => [k, t.custom, t.name, t.battalions]) };
    }
    // ---- the sync layer (src/game/sync.js): the worker's army as rows; a mirror brought up to date in place ----
    // syncRows never changes the game (no caches dropped), so a game that is watched plays exactly as one that isn't
    function syncRows() { return { ctrl, divs: divisions, row: divRow, misc: miscSave() }; }
    // u: { ctrl: [p, c, p, c...], divs: [rows] (new or changed), gone: [ids], order: [ids] | undefined, misc, owners: [state indexes] }
    function applySync(u) {
      quiet = true;
      try {
        if (u.misc) {
          const m = u.misc;
          for (const [k, nId, name, b] of m.tpls || []) if (!TPL[k] || JSON.stringify(TEMPLATES[k]?.battalions) !== JSON.stringify(b)) { TEMPLATES[k] = { name, short: String(name).replace(/ Division$/, ""), battalions: b, custom: nId }; TPL[k] = templateInfo(k); batsOf.delete(k); }
          for (const k of Object.keys(TEMPLATES)) if (TEMPLATES[k].custom !== undefined && !(m.tpls || []).some(t => t[0] === k)) { delete TEMPLATES[k]; delete TPL[k]; batsOf.delete(k); }
          customSeq = m.seq || 0; nextId = m.next || nextId; if (m.rng) rng.state(m.rng);
          command.clear(); for (const [n, list] of m.cmd || []) command.set(n, new Map(list));
          (m.lost || []).forEach((v, k) => { lost[k] = v; });
          battles.clear(); for (const [i, b] of m.battles || []) battles.set(i, b);
          expeditions.clear(); for (const [n, op] of m.expeditions || []) expeditions.set(n, { ...op });
          failedLandings.clear(); for (const [n, e] of m.failedLandings || []) failedLandings.set(n, e);
          alliedReserves.clear(); for (const [n, port] of m.alliedReserves || []) alliedReserves.set(n, port);
          frontContact.clear(); for (const [n, contact] of m.fronts || []) frontContact.set(n, new Map(contact));
          battlePlans.clear(); for (const [n, plan] of m.plans || []) battlePlans.set(n, plan);
          dealt.clear(); for (const [k, v] of m.dealt || []) dealt.set(k, v);
          weariness.clear(); for (const [id, d] of m.weariness || []) weariness.set(id, d);
          peaceDay.clear(); for (const [id, d] of m.peace || []) peaceDay.set(id, d);
          forces.length = 0; armySeq = m.armySeq || 1;
          for (const a of m.armies || []) forces.push({ ...a, best: a.best ?? Infinity, warned: a.warned ?? -Infinity });
        }
        const touched = new Set(u.owners || []);
        if (u.ctrl) for (let k = 0; k < u.ctrl.length; k += 2) { setHeld(u.ctrl[k], u.ctrl[k + 1]); touched.add(stOf(u.ctrl[k])); }
        for (const s of touched) if (s >= 1 && s <= states.length) { sctrl[s] = -3; recount(s); }
        for (const id of u.gone || []) { const d = idIndex.get(id); if (!d) continue; divisions.splice(divisions.indexOf(d), 1); idIndex.delete(id); }
        for (const row of u.divs || []) {
          const fresh = divFromRow(row), d = idIndex.get(fresh.id);
          if (!d) { divisions.push(fresh); idIndex.set(fresh.id, fresh); continue; }
          for (const k of Object.keys(d)) if (!(k in fresh)) delete d[k];
          Object.assign(d, fresh); d._statsDay = -1; d._fillVer = -1;
        }
        if (u.order) { const at = new Map(u.order.map((id, k) => [id, k])); divisions.sort((a, b) => (at.get(a.id) ?? 1e9) - (at.get(b.id) ?? 1e9)); }
        moved(); battleIdx = null; friendMemo.clear(); doctrineMemo.length = 0;
        supplyCache.clear(); sideCache.clear(); logiCache.clear(); pfCache = null; ctrlVer++;
      } finally { quiet = false; }
    }
    function toSave() {
      return {
        // exact values, the dice and the battles under way, so a loaded game plays on exactly as it would have
        next: nextId, rng: rng.state(), ctrl: [...ctrl.slice(1)], prov: G && G.provinces ? P : 0, lost: [...lost],
        divs: divisions.map(d => divRow(d)),
        battles: [...battles].map(([i, b]) => [i, b]), expeditions: [...expeditions].map(([id, op]) => [id, { ...op }]),
        alliedReserves: [...alliedReserves], failedLandings: [...failedLandings], dealt: [...dealt],
        fronts: [...frontContact].map(([id, contact]) => [id, [...contact]]), plans: [...battlePlans],
        weariness: [...weariness], peace: [...peaceDay],
        cmd: [...command].map(([n, m]) => [n, [...m]]), seq: customSeq,
        armies: forces.map(({ line, ...a }) => ({ ...a, best: Number.isFinite(a.best) ? a.best : null, warned: Number.isFinite(a.warned) ? a.warned : null })), armySeq,
        tpls: Object.entries(TEMPLATES).filter(([, t]) => t.custom !== undefined).map(([k, t]) => [k, t.custom, t.name, t.battalions]),
      };
    }
    function load(s) {
      if (!s) return;
      // the player's own designs first (divisions below may be of them), then the generals at the fronts
      for (const [k, nId, name, b] of s.tpls || []) { TEMPLATES[k] = { name, short: String(name).replace(/ Division$/, ""), battalions: b, custom: nId }; TPL[k] = templateInfo(k); }
      customSeq = s.seq || 0;
      command.clear(); for (const [n, list] of s.cmd || []) command.set(n, new Map(list));
      divisions.length = 0; battles.clear(); idIndex.clear(); moved(); battleIdx = null;
      nextId = s.next || 1;
      // saves from before provinces hold states: put each division in its state's main province.
      // A save made on a different province map can't be placed: refuse it rather than scramble the world.
      const here = G && G.provinces ? P : 0, legacy = !s.prov;
      if (!legacy && s.prov !== here) throw new Error("This save was made on a different map (" + s.prov + " provinces, this map has " + (here || states.length) + ")");
      const same = !legacy || !here;
      if (same) (s.ctrl || []).forEach((c, k) => { ctrl[k + 1] = c; });
      else (s.ctrl || []).forEach((c, k) => { for (const p of provsOf(k + 1)) ctrl[p] = c; });
      heldBy = null;
      for (const st of states) recount(st.index);
      supplyCache.clear(); ctrlVer++;
      (s.lost || []).forEach((v, k) => { lost[k] = v; });
      weariness.clear(); for (const [id, d] of s.weariness || []) weariness.set(id, d);
      peaceDay.clear(); for (const [id, d] of s.peace || []) peaceDay.set(id, d);
      for (const row of s.divs || []) {
        if (!TPL[row[2]]) continue;
        const d = divFromRow(row, same);
        if (!(d.prov >= 1 && d.prov <= P)) continue; // a position this map doesn't have
        divisions.push(d); idIndex.set(d.id, d);
      }
      // older saves carry no dice (0) and no battles: those start afresh, as they always did
      if (s.rng) rng.state(s.rng);
      if (same) for (const [i, b] of s.battles || []) battles.set(i, b);
      expeditions.clear(); if (same) for (const [n, op] of s.expeditions || []) expeditions.set(n, { ...op });
      failedLandings.clear(); if (same) for (const [n, entries] of s.failedLandings || []) failedLandings.set(n, entries);
      alliedReserves.clear(); if (same) for (const [n, port] of s.alliedReserves || []) alliedReserves.set(n, port);
      frontContact.clear(); for (const [n, contact] of s.fronts || []) frontContact.set(n, new Map(contact));
      battlePlans.clear(); for (const [n, plan] of s.plans || []) battlePlans.set(n, plan);
      dealt.clear(); for (const [k, v] of s.dealt || []) dealt.set(k, v);
      forces.length = 0; armySeq = s.armySeq || 1;
      for (const a of s.armies || []) forces.push({ ...a, best: a.best ?? Infinity, warned: a.warned ?? -Infinity });
      for (const d of divisions) if (d.army && !armyById(d.army)) { d.army = 0; d.manual = false; }
      // a save from before armies: each general named to a front leads an army of the divisions there (24 at most)
      if (!s.armies) for (const [nId, m] of command) for (const [z, gen] of [...m]) {
        const here = divisions.filter(d => d.owner === nId && !d.train && !d.army && zoneOfProv(d.prov) === z).sort((a, b) => a.id - b.id).slice(0, ARMY_MAX);
        if (!here.length) continue;
        const r = formArmy(nId, here.map(d => d.id), { gen });
        if (r.ok) { r.army.order = "defend"; for (const d of here) d.manual = false; }
      }
    }

    return {
      TEMPLATES: TPL, BATTALIONS, divisions, battles, family, modelsOf, designTemplate, dropTemplate, setCommander, commanderOf, commandsOf, zoneOfProv, GEN_SKILL,
      ARMY_MAX, BOLDNESS, armies: forces, armiesOf, armyById, armyOf, divsOfArmy, armyCentre: a => centreOf(divsOfArmy(a).filter(d => !d.train)), formArmy, addToArmy, leaveArmy, disbandArmy, setArmyGeneral, setArmyOrder, setArmyAggression, armyStatus, runArmies,
      deploy1936, recruit, canRecruit, disband, order, route, travelDays, stats, maxOrgOf, equipmentOf, fillOf, trainingOf, supplyOf, manpowerFree, menIn,
      aiWar, aiRecruit, cutOff, setLandingTrace(fn) { landingTrace = fn; }, disable(nId, feature) { if (!disabled.has(nId)) disabled.set(nId, new Set()); disabled.get(nId).add(feature); }, recruitTarget, coordinatedOffensives, upcomingRecruitTemplates, stageBorder, estimate, reconcileEnclaves, splitArmy, reassignArmy, raise,
      ctrlOf, provCtrl, occupy, occupyProv, day, tidyPeace, capitulate, coreShareLost, surrenderLimit, exhaustionOf, enemies, friendly, passable, neighbours, capitalNow, byId, battleOf,
      graph: G, stateOf: stOf, provsOf, mainOf, terrainOf, provinces: P,
      expeditionOf: nId => expeditions.get(nId) || null, // a naval invasion being prepared or fought (air cover follows it)
      on(type, fn) { hooks[type].push(fn); },
      remove: (d, how) => removeDivision(d, how),
      place: (d, p) => { d.dug = d.plan = 0; relocate(d, p); }, // put a division somewhere outright (scenarios, tests): not dug in
      bindDiplomacy(access, plans) { accessCheck = access; planCheck = plans; friendMemo.clear(); },
      bindNavy(n) { navy = n; supplyCache.clear(); },
      bindAir(a) { air = a; },
      bindWeather(w) { weather = w; },
      bindOccupation(o) { occupation = o; },
      beginTick(date = clock.now()) {
        tickDate = date;
        dayNumber = date.year * 372 + date.month * 31 + date.day;
        calendarDay = Date.UTC(date.year, date.month - 1, date.day) / 86400000;
        warMemo = warPairs; warMemo.clear();
        warNations = activeBelligerents();
        industrialPressure = new Map();
      },
      beginPlanPhase() { planningSupply = new Map(); },
      endTick() { warMemo = warNations = industrialPressure = tickDate = planningSupply = null; },
      logistics,
      toSave, load, dropCaches, syncRows, applySync, equipmentRows: id => { const d = idIndex.get(id); return d ? Object.entries(d.eq).map(([f, h]) => [f, Object.entries(h)]) : []; },
      setEquipmentRows(id, eq) { const d = idIndex.get(id); if (!d) return; d.eq = Object.fromEntries((eq || []).map(([f, h]) => [f, Object.fromEntries(h)])); d._statsDay = -1; d._fillVer = -1; },
      kills: (by, of) => dealt.get(by * 4096 + of) || 0, lostOf: nId => lost[nId] || 0,
      setOwner(s, o) { for (const p of provsOf(s)) setCtrl(p, o); sctrl[s] = entireState[s] = o; supplyCache.clear(); ctrlVer++; },
    };
  }

  const api = { createArmy, BATTALIONS, TEMPLATES, templateInfo };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPArmy = api;
})(typeof window !== "undefined" ? window : globalThis);
