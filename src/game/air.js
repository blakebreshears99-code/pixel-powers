// The air war: wings of fighters, dive bombers and bombers over air zones (land zones and the navies' seas).
// Plain JS, no DOM. Created by createGame (game.js) as createAir(ctx), ticked daily.
//
// A wing: { id, owner, type: "fighter" | "cas" | "bomber", planes: { fighter_1: 100 }, zone, mission, org }.
// zone > 0 is a land zone (graph.zones), zone < 0 is a sea (graph.regions, by -index).
// Missions:  "superiority" - fighters contest the sky; whoever holds it fights better below (up to +/-12%)
//            "cas"         - close air support: dive bombers (and bombers) join the land battles in the zone
//            "bomb"        - strategic bombing: bombers wreck the enemy's factories and dockyards in the zone
//            "naval"       - strikes on enemy fleets at sea
//            "rest"        - grounded: no flying, recovering
// Planes come from production (the national stockpile) and join a wing of their kind each month.
(function (root) {
  const TYPES = ["fighter", "cas", "bomber"];
  const RANGE = { fighter: 900, cas: 700, bomber: 1600 }; // km a wing can fly from friendly ground
  const KM_PER_PX = 5;
  const kind = id => { const f = String(id).replace(/_\d+$/, ""); return TYPES.includes(f) ? f : null; };
  // 1936 air forces (fighters, dive bombers, bombers), roughly as they stood
  const AIR_1936 = {
    SOV: [1500, 300, 800], FRA: [700, 100, 400], ITA: [600, 100, 400], ENG: [500, 0, 300], USA: [700, 100, 300], JAP: [600, 150, 300], GER: [500, 100, 300],
    POL: [200, 0, 50], CZE: [150, 0, 50], SPR: [100, 0, 40], ROM: [100, 0, 30], YUG: [100, 0, 30], CHI: [150, 0, 30], TUR: [80, 0, 20], HUN: [40, 0, 10],
    SWE: [60, 0, 20], HOL: [60, 0, 20], BEL: [60, 0, 20], GRE: [40, 0, 10], AST: [40, 0, 20], CAN: [30, 0, 10], ARG: [60, 0, 20], BRA: [60, 0, 20],
    FIN: [40, 0, 10], NOR: [20, 0, 10], DEN: [20, 0, 5], POR: [30, 0, 10], RAJ: [40, 0, 20], MAN: [30, 0, 10], SIA: [30, 0, 10], MEX: [30, 0, 10],
  };
  // a seeded generator whose state a save can carry (state() reads it, state(s) sets it)
  function mulberry32(a) {
    const next = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    next.state = s => { if (s !== undefined) a = s | 0; return a | 0; };
    return next;
  }

  function createAir(ctx) {
    const { nations, G, equipById, equipList, canMake, atWarWith, allies, clock, states } = ctx;
    const Z = (G && G.zones) || [], R = (G && G.regions) || [], W = ctx.mapWidth || 5632;
    const wings = [];
    let nextId = 1, rng = mulberry32((ctx.seed || 1) ^ 0xa1e0);
    const hooks = { bombed: [], air: [] };
    const fire = (k, ...a) => { for (const fn of hooks[k]) fn(...a); };
    const enemies = (a, b) => a !== b && a >= 0 && b >= 0 && atWarWith(a, b);
    const friends = (a, b) => a === b || (allies(a) && allies(a).has(b));
    const stat = (id, k) => (((equipById.get(id) || {}).stats) || {})[k] || 0;

    // ---- zones: where they are, which provinces they cover, who may fly there ----
    const centreOf = z => (z > 0 ? (Z[z - 1] || {}).centre : (R[-z - 1] || {}).centre);
    const zoneName = z => (z > 0 ? (Z[z - 1] || {}).name : (R[-z - 1] || {}).name) || "?";
    const zoneOfProv = p => (G.zoneOf ? G.zoneOf[p] : 0);
    function dist(a, b) { const p = centreOf(a), q = centreOf(b); if (!p || !q) return Infinity; let dx = Math.abs(p[0] - q[0]); if (dx > W / 2) dx = W - dx; return Math.hypot(dx, p[1] - q[1]) * KM_PER_PX; }
    // land zones where a nation (or its friends) holds ground to fly from - refreshed monthly
    const bases = new Map(), ownBases = new Map(); // with allies' airfields / only its own
    function refreshBases() {
      bases.clear();
      if (!ctx.provCtrl) return;
      const held = new Map(); // zone -> set of controllers
      for (let z = 1; z <= Z.length; z++) { const s = new Set(); for (const p of Z[z - 1].provs) s.add(ctx.provCtrl(p)); held.set(z, s); }
      for (const n of nations) {
        if (!n.states.length) continue;
        const mine = [], own = [];
        for (const [z, s] of held) { for (const c of s) if (c >= 0 && friends(n.id, c)) { mine.push(z); break; } if (s.has(n.id)) own.push(z); }
        bases.set(n.id, mine); ownBases.set(n.id, own);
      }
    }
    let basesStale = false; // a mirror (load(s, true)) works its bases out when first asked
    function inRange(nId, type, z, ownOnly) {
      if (basesStale) { basesStale = false; refreshBases(); }
      const list = (ownOnly ? ownBases : bases).get(nId) || [];
      const r = RANGE[type] || 900;
      for (const b of list) if (b === z || dist(b, z) <= r) return true;
      return false;
    }
    const homeZone = nId => { const p = ctx.capitalProv ? ctx.capitalProv(nId) : 0; if (basesStale) { basesStale = false; refreshBases(); } return (p && zoneOfProv(p)) || (bases.get(nId) || [])[0] || 0; };

    // ---- wings ----
    const planes = w => Object.values(w.planes).reduce((a, n) => a + n, 0);
    // air doctrine (techs.js "combat" lines): staff college +5% on every mission, then each school's own speciality
    const has = (nId, t) => !!ctx.hasTech?.(nId, t);
    const ownZone = (nId, z) => z > 0 && Z[z - 1]?.provs.some(p => states[G.state[p] - 1]?.owner === nId);
    const doctrine = (nId, k) => 1 + (has(nId, "air_root") ? 0.05 : 0) + (k === "air_attack" && has(nId, "air_superiority") ? 0.10 : 0) +
      (k === "strategic" && has(nId, "air_strategic") ? 0.15 : 0) + (k === "ground_attack" && has(nId, "air_support") ? 0.15 : 0) + (ctx.advAir ? ctx.advAir(nId, k) : 0); // + the air chief
    function power(w, k) { let s = 0; for (const [id, n] of Object.entries(w.planes)) s += stat(id, k) * n; return s * (0.4 + 0.6 * w.org / 100) * doctrine(w.owner, k); }
    const fightPower = w => (power(w, "air_attack") * (1 + (avg(w, "agility") - 40) / 100) + (w.type !== "fighter" ? planes(w) * 1.5 : 0)) * // bombers have gunners
      (w.type === "fighter" && has(w.owner, "radio_detection") && ownZone(w.owner, w.zone) ? 1.10 : 1); // radio detection: interceptors at home are put on the raiders sooner
    function avg(w, k) { const n = planes(w); if (!n) return 0; let s = 0; for (const [id, x] of Object.entries(w.planes)) s += stat(id, k) * x; return s / n; }
    function makeWing(owner, type, zone, pl, mission) {
      const k = wings.filter(w => w.owner === owner && w.type === type).length + 1;
      const name = ordinal(k) + " " + ({ fighter: "Fighter Wing", cas: "Dive Bomber Wing", bomber: "Bomber Wing" })[type];
      const w = { id: nextId++, owner, type, name, planes: { ...pl }, zone, mission: mission || (type === "fighter" ? "superiority" : "rest"), org: 100 };
      wings.push(w);
      return w;
    }
    function ordinal(n) { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
    const best = (nId, type) => { const list = equipList.filter(e => kind(e.id) === type).sort((a, b) => b.year - a.year); return list.find(e => canMake(nId, e.id)) || null; };
    function deploy1936() {
      if (!Z.length) return;
      refreshBases();
      for (const n of nations) {
        const c = AIR_1936[n.tag]; if (!c || !n.states.length) continue;
        const z = homeZone(n.id); if (!z) continue;
        // the best model researched, else the oldest (the 1936 air forces flew types older than the research tree)
        TYPES.forEach((t, i) => { const m = best(n.id, t) || equipList.filter(e => kind(e.id) === t).sort((a, b) => a.year - b.year)[0]; if (c[i] && m) makeWing(n.id, t, z, { [m.id]: c[i] }); });
      }
    }
    // new planes from the stockpile join a wing of their kind (at home, or a new one there)
    function launch(nId) {
      const st = nations[nId].stockpile || {};
      for (const [id, v] of Object.entries(st)) {
        const t = kind(id); if (!t || v < 1) continue;
        const n = Math.floor(v); st[id] = v - n;
        let w = wings.filter(x => x.owner === nId && x.type === t).sort((a, b) => planes(a) - planes(b))[0];
        if (!w || planes(w) > 600) { const z = homeZone(nId); if (!z) { st[id] += n; continue; } w = makeWing(nId, t, z, {}); }
        w.planes[id] = (w.planes[id] || 0) + n;
      }
    }

    // ---- the sky over a zone: who holds it ----
    const over = z => wings.filter(w => w.zone === z && w.mission !== "rest");
    // share of the sky `nId`'s side holds over zone z (0.5 when nobody flies; fighters on superiority count most)
    function superiority(z, nId) {
      let mine = 0, theirs = 0;
      for (const w of over(z)) { const p = fightPower(w) * (w.mission === "superiority" ? 1 : 0.3); if (friends(nId, w.owner)) mine += p; else if (enemies(nId, w.owner)) theirs += p; }
      return mine + theirs > 0 ? mine / (mine + theirs) : 0.5;
    }
    // ---- what the air war does to a land battle in province p, from the attacker's side ----
    // { att, def } multipliers on each side's attacks, plus { casOnDef, casOnAtt } extra hits from dive bombers
    function battle(p, attOwner, defOwner, defAA, attAA) {
      const z = zoneOfProv(p); if (!z) return null;
      const fly = ctx.weather ? ctx.weather.air(z) : 1; // in a blizzard nobody flies
      const s = superiority(z, attOwner), out = { att: 1 + 0.25 * (s - 0.5) * fly, def: 1 - 0.25 * (s - 0.5) * fly, casOnDef: 0, casOnAtt: 0 };
      for (const w of over(z)) {
        if (w.mission !== "cas") continue;
        const side = friends(attOwner, w.owner) ? "casOnDef" : enemies(attOwner, w.owner) ? "casOnAtt" : null; if (!side) continue;
        const sky = side === "casOnDef" ? s : 1 - s, aa = side === "casOnDef" ? defAA : attAA;
        out[side] += power(w, "ground_attack") * 0.004 * sky * fly * Math.max(0.3, 1 - aa / 60);
        if (aa > 0) lose(w, Math.min(0.02, aa / 3000)); // anti-air shoots some down
      }
      return out;
    }
    // the best air base a friend of `owner` holds in zone z (land zones only)
    function airbaseIn(z, owner) {
      if (!(z > 0) || !Z[z - 1] || !G) return 0;
      let best = 0;
      for (const p of Z[z - 1].provs) { const st = states[G.state[p] - 1]; if (st && st.airbase > best && friends(owner, st.owner)) best = st.airbase; }
      return best;
    }
    function lose(w, share) { for (const id of Object.keys(w.planes)) { w.planes[id] *= 1 - share; } }

    // ---- the day: dogfights over every zone where enemies fly ----
    function day() {
      if (!Z.length) return;
      const zs = new Set(wings.map(w => w.zone));
      for (const z of zs) {
        const here = over(z); if (here.length < 2) continue;
        const a0 = here[0].owner, A = here.filter(w => friends(a0, w.owner)), B = here.filter(w => !friends(a0, w.owner) && A.some(x => enemies(x.owner, w.owner)));
        if (!B.length) continue;
        const pa = A.reduce((s, w) => s + fightPower(w), 0), pb = B.reduce((s, w) => s + fightPower(w), 0);
        const roll = () => 0.8 + rng() * 0.4;
        // each side loses planes in proportion to the other's fighting power (fighters on superiority fly the intercepts)
        const shot = (side, enemyPower, ownPower) => { const share = Math.min(0.08, 0.02 * enemyPower / Math.max(1, ownPower) * roll()); for (const w of side) { lose(w, share * (w.mission === "superiority" ? 1 : 1.4)); w.org = Math.max(10, w.org - 4); } };
        shot(A, pb, pa); shot(B, pa, pb);
      }
      for (const w of wings) {
        const base = airbaseIn(w.zone, w.owner); // air bases: faster recovery, slower wear (each level +20%)
        if (w.mission === "rest") w.org = Math.min(100, w.org + 6 * (1 + 0.2 * base)); else w.org = Math.max(20, w.org - 0.5 / (1 + 0.2 * base));
        if (w.mission === "naval" && w.zone < 0 && ctx.navy) { // strikes on enemy fleets at sea
          const s = superiority(w.zone, w.owner), hit = (power(w, "ground_attack") + power(w, "strategic") * 0.5) * 0.02 * s * (ctx.weather ? ctx.weather.air(w.zone) : 1);
          if (hit > 0) ctx.navy.airStrike(-w.zone, w.owner, hit);
        }
      }
      for (let i = wings.length - 1; i >= 0; i--) if (planes(wings[i]) < 1) wings.splice(i, 1);
    }

    // ---- once a month: bases, new planes, bombing raids, the computer's air marshals ----
    function monthly(isPlayer) {
      if (!Z.length) return;
      refreshBases();
      for (const n of nations) if (n.states.length) launch(n.id);
      for (const w of wings) if (w.mission !== "rest" && !inRange(w.owner, w.type, w.zone)) { w.zone = homeZone(w.owner) || w.zone; w.mission = w.type === "fighter" ? "superiority" : "rest"; }
      bombing();
      for (const n of nations) if (n.states.length && !isPlayer(n.id)) marshal(n.id);
    }
    // strategic bombing: factories and dockyards in the zone's enemy states, wrecked by bombers that get through
    const COST = 250; // bombing points to wreck one building; a wing wrecks at most three a month
    function bombing() {
      for (const w of wings) {
        if (w.mission !== "bomb" || w.zone <= 0) continue;
        const s = superiority(w.zone, w.owner), points = power(w, "strategic") * s * 0.3 * (ctx.weather ? 0.5 + 0.5 * ctx.weather.air(w.zone) : 1) + (w._carry || 0);
        let left = points;
        const targets = [...new Set(Z[w.zone - 1].provs.map(p => G.state[p]))].map(i => states[i - 1]).filter(st => st && enemies(w.owner, st.owner) && (st.mil || st.dock || st.civ));
        targets.sort((a, b) => (b.mil + (b.dock || 0)) - (a.mil + (a.dock || 0)));
        const hits = [];
        let flak = 0;
        for (const st of targets) {
          const cost = COST * (1 + 0.25 * (st.aa || 0)); flak = Math.max(flak, st.aa || 0); // anti-air: each level makes a hit 25% dearer
          for (const k of ["mil", "dock", "civ"]) while (left >= cost && st[k] > 0 && hits.length < 3) { st[k]--; left -= cost; hits.push([st, k]); }
          if (left < cost || hits.length >= 3) break;
        }
        w._carry = Math.min(COST, left);
        lose(w, (1 - s) * 0.05 + 0.006 * flak); // flak and fighters over the target (anti-air: +0.6% a level)
        if (hits.length) fire("bombed", { owner: w.owner, zone: w.zone, hits });
      }
    }
    // the computer: fighters and dive bombers over the zone where its armies fight most, bombers at the enemy's
    // industry within range, wings in the sea zone where its fleets meet the enemy; at peace, at home
    // AI behaviours that can be switched off for one nation (the arena's head-to-head; "all" switches off every new one)
    const disabled = new Map();
    const uses = (nId, feature) => { const d = disabled.get(nId); return !d || (!d.has(feature) && !d.has("all")); };
    function marshal(nId) {
      const mine = wings.filter(w => w.owner === nId), home = homeZone(nId);
      const atWar = nations.some(x => x.states.length && enemies(nId, x.id));
      if (!atWar) { for (const w of mine) { w.zone = home || w.zone; w.mission = w.type === "fighter" ? "superiority" : "rest"; } return; }
      // the busiest front: our divisions in battle, by zone (a big battle outweighs a skirmish)
      const fights = new Map();
      if (ctx.army) for (const [p, b] of ctx.army.battles) {
        const z = zoneOfProv(p); if (!z) continue;
        let ours = 0; for (const id of [...b.attackers, ...b.defenders]) { const d = ctx.army.byId(id); if (d && d.owner === nId) ours++; } // its own men, not an ally's
        if (ours) fights.set(z, (fights.get(z) || 0) + ours);
      }
      // no battle yet: half the fighters and the dive bombers contest the sky over the enemy ground our troops face, ready for the attack
      const staged = !fights.size && uses(nId, "staging");
      if (staged && ctx.army) for (const d of ctx.army.divisions) {
        if (d.owner !== nId || d.path?.length) continue;
        for (const q of G.adj[d.prov] || []) {
          const st = states[G.state[q] - 1], z = zoneOfProv(q);
          if (st && z && enemies(nId, st.owner)) { fights.set(z, (fights.get(z) || 0) + 1); break; }
        }
      }
      const front = [...fights].sort((a, b) => b[1] - a[1]).map(([z]) => z);
      const target = enemyIndustry(nId);
      let fi = 0, guard = 0;
      for (const w of mine.sort((a, b) => b.org - a.org)) {
        if (w.org < 40) { w.mission = "rest"; continue; }
        if (staged && w.type === "fighter" && guard++ % 2 === 0) { w.zone = home || w.zone; w.mission = "superiority"; continue; }
        if (w.type === "bomber" && target && inRange(nId, "bomber", target)) { w.zone = target; w.mission = "bomb"; continue; }
        const z = front.length ? front[fi++ % Math.min(3, front.length)] : home;
        if (!z || !inRange(nId, w.type, z)) { w.zone = home || w.zone; w.mission = w.type === "fighter" ? "superiority" : "rest"; continue; }
        w.zone = z; w.mission = w.type === "fighter" ? "superiority" : "cas";
      }
    }
    function coverLanding(nId, zone) {
      if (!zone || !uses(nId, "landingCover") || !inRange(nId, "fighter", zone)) return;
      const fighters = wings.filter(w => w.owner === nId && w.type === "fighter" && w.org >= 40);
      const wing = fighters.sort((a, b) => fightPower(b) - fightPower(a))[0];
      if (wing) { wing.zone = zone; wing.mission = "superiority"; }
    }
    // A surface escort without carrier cover is exposed while the transports unload.
    function interceptLanding(nId, region) {
      if (!region || !uses(nId, "jointAir")) return;
      const wing = wings.find(w => w.owner === nId && w.type === "cas" && w.org >= 40 && inRange(nId, w.type, -region));
      if (wing) { wing.zone = -region; wing.mission = "naval"; }
    }
    // the enemy zone with the most factories that our bombers can reach
    function enemyIndustry(nId) {
      let best = 0, bv = 0;
      for (let z = 1; z <= Z.length; z++) {
        if (!inRange(nId, "bomber", z, true)) continue; // the computer bombs from its own airfields
        let v = 0; for (const i of new Set(Z[z - 1].provs.map(p => G.state[p]))) { const st = states[i - 1]; if (st && enemies(nId, st.owner)) v += (st.mil || 0) * 2 + (st.dock || 0) * 2 + (st.civ || 0); }
        if (v > bv) { bv = v; best = z; }
      }
      return best;
    }

    // ---- orders (the player) ----
    function order(w, z, mission) {
      if (!w || !centreOf(z)) return { ok: false, why: "No such zone" };
      if (!inRange(w.owner, w.type, z)) return { ok: false, why: "Out of range - " + w.name + " can fly " + RANGE[w.type] + " km from friendly ground" };
      const m = mission || w.mission;
      if (m === "bomb" && (w.type !== "bomber" || z < 0)) return { ok: false, why: "Only bombers bomb, and only over land" };
      if (m === "naval" && z > 0) return { ok: false, why: "Naval strikes are flown over the sea" };
      if (m === "cas" && z < 0) return { ok: false, why: "Close support is flown over land" };
      if (m === "superiority" && w.type !== "fighter") return { ok: false, why: "Only fighters fly for air superiority" };
      w.zone = z; w.mission = m;
      return { ok: true };
    }
    const MISSIONS = { fighter: ["superiority", "rest"], cas: ["cas", "naval", "rest"], bomber: ["bomb", "cas", "naval", "rest"] };

    // ---- save ----
    function toSave() { return { next: nextId, rng: rng.state(), wings: wings.map(w => [w.id, w.owner, w.type, w.name, w.planes, w.zone, w.mission, w.org, w._carry || 0]) }; }
    function load(s, lazy = false) {
      wings.length = 0;
      if (!s) return;
      nextId = s.next || 1;
      for (const [id, owner, type, name, pl, zone, mission, org, carry] of s.wings || []) if (centreOf(zone)) wings.push({ id, owner, type, name, planes: pl, zone, mission, org, ...(carry ? { _carry: carry } : {}) });
      if (s.rng) rng.state(s.rng);
      if (lazy) basesStale = true; else refreshBases();
    }
    // a nation gone: its planes are lost
    function surrender(nId) { for (let i = wings.length - 1; i >= 0; i--) if (wings[i].owner === nId) wings.splice(i, 1); }

    return {
      interceptLanding, coverLanding,
      disable(nId, feature) { if (!disabled.has(nId)) disabled.set(nId, new Set()); disabled.get(nId).add(feature); },
      TYPES, RANGE, MISSIONS, AIR_1936, wings, deploy1936, launch, day, monthly, superiority, battle, order, inRange, homeZone, refreshBases,
      planes, fightPower, power, makeWing, zoneName, centreOf, zoneOfProv, toSave, load, surrender, enemyIndustry,
      wingsOf: nId => wings.filter(w => w.owner === nId),
      on(type, fn) { hooks[type].push(fn); },
    };
  }

  const api = { createAir, TYPES, RANGE };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPAir = api;
})(typeof window !== "undefined" ? window : globalThis);
