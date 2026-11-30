// Navies: fleets in named sea regions, their battles, who controls each sea, and what that allows ashore
// (supply by sea, landings). Plain JS, no DOM. Created by createGame (game.js) as createNavy(ctx), ticked daily.
//
// A fleet is ships by model: { id, owner, name, region, ships: { destroyer_1: 6, battleship_0: 2 }, org, mission,
// path: [regions], prog }. Missions: "patrol" (hold the sea, fight what comes), "raid" (hunt convoys: submarines),
// "port" (rest and repair at home, out of the fight). Ships come from the national stockpile: production lines
// build them (game.js aiProduction / the Production screen) and finished ones are launched into the home fleet.
(function (root) {
  const CLASSES = ["destroyer", "cruiser", "battleship", "carrier", "submarine"];
  const HULL = { destroyer: 10, cruiser: 30, battleship: 100, carrier: 60, submarine: 8 };   // hit points per ship
  const SCREEN = new Set(["destroyer", "cruiser"]);                                          // protect the capital ships
  const KM_PER_KNOT_DAY = 44;            // a knot, sailed all day
  const RETREAT_AT = 0.4;
  const OUTGUNNED = 0.45;                // a side with less than this share of the enemy's fighting strength breaks off                // a side that has lost this share of its hull in a battle withdraws
  const SUPERIOR = 0.6;                  // control of a sea: 60% of the strength there (1.5 to 1)
  const cls = id => String(id).replace(/_\d+$/, "");

  // 1936 navies, roughly as they stood (destroyers, cruisers, battleships, carriers, submarines)
  const FLEETS_1936 = {
    ENG: [140, 55, 15, 5, 50], USA: [170, 30, 15, 4, 80], JAP: [100, 35, 9, 4, 60], FRA: [60, 19, 7, 1, 75], ITA: [60, 22, 4, 0, 70],
    GER: [12, 9, 2, 0, 24], SOV: [20, 5, 3, 0, 60], SPR: [16, 8, 2, 0, 12], HOL: [8, 5, 0, 0, 20], TUR: [8, 2, 1, 0, 5], GRE: [10, 1, 0, 0, 6],
    ARG: [12, 3, 2, 0, 3], BRA: [10, 2, 2, 0, 4], CHL: [8, 3, 1, 0, 9], SWE: [12, 2, 3, 0, 16], NOR: [4, 0, 2, 0, 9], DEN: [3, 0, 1, 0, 6],
    POL: [4, 0, 0, 0, 5], YUG: [4, 1, 0, 0, 4], ROM: [4, 0, 0, 0, 1], AST: [5, 4, 0, 0, 0], CAN: [6, 0, 0, 0, 0], CHI: [2, 3, 0, 0, 0],
    FIN: [0, 0, 2, 0, 5], PRU: [2, 2, 0, 0, 4], POR: [5, 0, 0, 0, 3], SIA: [4, 0, 2, 0, 4], MEX: [3, 0, 0, 0, 0], RAJ: [4, 1, 0, 0, 0],
    EST: [2, 0, 0, 0, 2], LAT: [0, 0, 0, 0, 2], BUL: [2, 0, 0, 0, 0], IRE: [0, 0, 0, 0, 0], NZL: [0, 2, 0, 0, 0], SAF: [1, 0, 0, 0, 0],
  };

  // a seeded generator whose state a save can carry (state() reads it, state(s) sets it)
  function mulberry32(a) {
    const next = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    next.state = s => { if (s !== undefined) a = s | 0; return a | 0; };
    return next;
  }

  function createNavy(ctx) {
    const { nations, G, equipById, equipList, canMake, atWarWith, allies, announce, clock } = ctx;
    const R = (G && G.regions) || [];
    const fleets = [];
    let nextId = 1, rng = mulberry32((ctx.seed || 1) ^ 0x0ce4);
    const hooks = { battle: [], sunk: [], airsunk: [] };
    const fire = (k, ...a) => { for (const fn of hooks[k]) fn(...a); };
    const enemies = (a, b) => a !== b && a >= 0 && b >= 0 && atWarWith(a, b);
    const friends = (a, b) => a === b || (allies(a) && allies(a).has(b));

    // ---- ships: stats per model; the best (or oldest) model of a class a nation can field ----
    const models = new Map(); // class -> [equipment], newest first
    for (const e of equipList) { const c = cls(e.id); if (HULL[c]) { if (!models.has(c)) models.set(c, []); models.get(c).push(e); } }
    for (const l of models.values()) l.sort((a, b) => b.year - a.year);
    const statsOf = id => (equipById.get(id) || {}).stats || {};
    function shipStats(fleet) {
      const s = { attack: 0, torpedo: 0, armour: 0, air: 0, hp: 0, screens: 0, capitals: 0, subs: 0, speed: 99, ships: 0 };
      for (const [id, n] of Object.entries(fleet.ships)) {
        if (n <= 0.01) continue;
        const st = statsOf(id), c = cls(id);
        s.attack += (st.attack || 0) * n; s.torpedo += (st.torpedo || 0) * n; s.armour += (st.armour || 0) * n; s.air += (st.air || 0) * n;
        s.hp += HULL[c] * n; s.ships += n; s.speed = Math.min(s.speed, st.speed || 20);
        if (SCREEN.has(c)) s.screens += n; else if (c === "submarine") s.subs += n; else s.capitals += n;
      }
      if (s.speed === 99) s.speed = 0;
      return s;
    }
    // one number for how much a fleet matters in a fight (org scales it: a battered fleet counts for less)
    function strength(f) { const s = shipStats(f); return (s.attack + s.torpedo * 0.6 + s.air * 0.9 + s.armour * 0.5 + s.hp * 0.05) * (0.4 + 0.6 * f.org / 100) * (1 + (ctx.advNavy ? ctx.advNavy(f.owner) : 0)); } // + the navy chief

    // ---- fleets ----
    function homeRegion(nId) {
      const n = nations[nId], cap = ctx.capitalProv ? ctx.capitalProv(nId) : 0;
      if (cap && G.coastRegions[cap] && G.coastRegions[cap].length) return G.coastRegions[cap][0];
      // an inland capital: the sea off the coast nearest to it (else the biggest port anywhere)
      let best = 0, bd = Infinity;
      for (const s of n.states) for (const p of (G.provsOf[s.index] || [])) {
        const r = G.coastRegions[p]; if (!r || !r.length) continue;
        const d = cap && G.dist ? G.dist(cap, p) : -((G.vp[p] || 0) + 1);
        if (d < bd) { bd = d; best = r[0]; }
      }
      return best;
    }
    function makeFleet(owner, region, ships, name) {
      const n = nations[owner], k = fleets.filter(f => f.owner === owner).length + 1;
      const f = { id: nextId++, owner, name: name || (k === 1 ? "Home Fleet" : ordinal(k) + " Fleet"), region, ships: { ...ships }, org: 100, mission: "patrol", path: [], prog: 0, home: region };
      fleets.push(f);
      return f;
    }
    function ordinal(n) { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
    // 1936: each nation's navy in its home waters, of the best models it had researched (else the oldest)
    function deploy1936() {
      if (!R.length) return;
      for (const n of nations) {
        const counts = FLEETS_1936[n.tag]; if (!counts || !n.states.length) continue;
        const home = homeRegion(n.id); if (!home) continue;
        const ships = {};
        CLASSES.forEach((c, i) => {
          if (!counts[i]) return;
          const list = models.get(c) || [], m = list.find(e => canMake(n.id, e.id)) || list[list.length - 1];
          if (m) ships[m.id] = counts[i];
        });
        if (!Object.keys(ships).length) continue;
        // a big navy keeps its submarines apart, raiding
        const subs = Object.keys(ships).filter(id => cls(id) === "submarine");
        const main = { ...ships }; for (const id of subs) delete main[id];
        if (Object.keys(main).length) makeFleet(n.id, home, main, "Home Fleet");
        if (subs.length) { const f = makeFleet(n.id, home, Object.fromEntries(subs.map(id => [id, ships[id]])), "Submarine Flotilla"); f.mission = "raid"; }
      }
    }
    // finished ships in the stockpile go to sea (the nation's first fleet, or a new one at home)
    function launch(nId) {
      const st = nations[nId].stockpile || {};
      const ready = Object.entries(st).filter(([id, v]) => HULL[cls(id)] && v >= 1);
      if (!ready.length) return;
      let f = fleets.find(x => x.owner === nId && !x.reserve && x.mission !== "raid") ||
        fleets.find(x => x.owner === nId && x.mission !== "raid");
      const home = homeRegion(nId); if (!home && !f) return;
      if (!f) f = makeFleet(nId, home, {});
      for (const [id, v] of ready) {
        const n = Math.floor(v); st[id] = v - n;
        const target = cls(id) === "submarine" ? (fleets.find(x => x.owner === nId && x.mission === "raid") || f) : f;
        target.ships[id] = (target.ships[id] || 0) + n;
      }
    }

    // ---- moving between regions ----
    function regionDist(a, b) {
      const p = R[a - 1].centre, q = R[b - 1].centre; let dx = Math.abs(p[0] - q[0]); const W = ctx.mapWidth || 5632; if (dx > W / 2) dx = W - dx;
      return Math.max(150, Math.hypot(dx, p[1] - q[1]) * 5);
    }
    // shortest way by sea (regions), optionally avoiding seas the enemy controls
    function seaPath(from, to, avoid) {
      if (from === to) return [];
      const prev = new Map([[from, 0]]), q = [from];
      for (let i = 0; i < q.length; i++) {
        const a = q[i]; if (a === to) break;
        for (const b of R[a - 1].adj) if (!prev.has(b) && !(avoid && avoid(b) && b !== to)) { prev.set(b, a); q.push(b); }
      }
      if (!prev.has(to)) return null;
      const out = []; for (let x = to; x !== from; x = prev.get(x)) out.unshift(x);
      return out;
    }
    function order(f, to, mission) {
      if (!f || !R[to - 1]) return { ok: false, why: "No such sea" };
      if (mission) f.mission = mission;
      if (to === f.region) { f.path = []; return { ok: true, days: 0 }; }
      const p = seaPath(f.region, to); if (!p) return { ok: false, why: "No way there by sea" };
      f.path = p; f.prog = 0;
      const sp = Math.max(8, shipStats(f).speed);
      return { ok: true, days: Math.round(p.reduce((a, r, i) => a + regionDist(i ? p[i - 1] : f.region, r), 0) / (sp * KM_PER_KNOT_DAY)) };
    }

    // ---- who holds a sea: strength of a nation's side present there against its enemies' ----
    const at = r => fleets.filter(f => f.region === r && f.mission !== "port" && !f.path.length);
    let landRoutes = null;
    const beginLandPhase = () => { landRoutes = { forces: new Map(), lanes: new Map() }; };
    const endLandPhase = () => { landRoutes = null; };
    function presence(r, nId) {
      const key = r * nations.length + nId;
      const cached = landRoutes?.forces.get(key);
      if (cached) return cached;
      let mine = 0, theirs = 0;
      // (raiders slip about sinking shipping - that is raidLoss; they do not hold a sea against a battle line, as HOI4's
      // submarines count little toward naval supremacy)
      for (const f of at(r)) { const s = strength(f) * (f.mission === "raid" ? 0.25 : 1); if (friends(nId, f.owner)) mine += s; else if (enemies(nId, f.owner)) theirs += s; }
      const answer = { mine, theirs };
      landRoutes?.forces.set(key, answer);
      return answer;
    }
    // share of the sea `nId`'s side commands (1 when only it is there, 0.5 when nobody is)
    function control(r, nId) { const { mine, theirs } = presence(r, nId); return mine + theirs > 0 ? mine / (mine + theirs) : 0.5; }
    const enemyHolds = (r, nId) => { const { mine, theirs } = presence(r, nId); return theirs > 0 && theirs >= mine * 1.5; };
    // can `nId` put troops ashore from province `from` onto enemy coast `to`? Its fleets must hold the sea there
    function canLand(nId, from, to) {
      const a = G.coastRegions[from] || [], b = G.coastRegions[to] || [];
      for (const rb of b) {
        const { mine, theirs } = presence(rb, nId);
        if (mine <= 0 || mine < theirs * 1.5) continue;              // superiority at the landing
        for (const ra of a) if (ra === rb || seaPath(ra, rb, r => enemyHolds(r, nId))) return true;
      }
      return false;
    }
    // can supplies cross from coast `from` to coast `to` (own ports), without passing a sea the enemy holds?
    // escort: the strength of a fleet that sails with the convoy (a landing's escort clears its own way - planning a
    // landing must count it here as canSupportLanding does, or a beach 90 km from Malta has "no safe lane")
    function seaLane(nId, from, to, escort = 0) {
      const a = G.coastRegions[from] || [], b = G.coastRegions[to] || [];
      const width = R.length + 1;
      const holds = escort ? r => { const { mine, theirs } = presence(r, nId); return theirs > 0 && theirs >= (mine + escort) * 1.5; } : r => enemyHolds(r, nId);
      for (const ra of a) for (const rb of b) {
        const key = (nId * width + ra) * width + rb;
        let safe = escort ? undefined : landRoutes?.lanes.get(key);
        if (safe === undefined) {
          safe = !holds(ra) && !holds(rb) && (ra === rb || !!seaPath(ra, rb, holds));
          if (!escort) landRoutes?.lanes.set(key, safe);
        }
        if (safe) return true;
      }
      return false;
    }
    // how badly raiders hurt a nation's convoys in a sea (0..0.8): enemy submarines and raiders there
    function raidLoss(r, nId) {
      let raid = 0, escort = 0;
      for (const f of fleets) if (f.region === r && !f.path.length) {
        const s = shipStats(f);
        if (enemies(nId, f.owner) && f.mission === "raid") raid += s.subs * 2 + s.torpedo * 0.05;
        if (friends(nId, f.owner) && f.mission !== "port") escort += s.screens * 2;
      }
      return Math.min(0.8, raid / (raid + escort + 10));
    }

    // ---- battles: a day's fighting in every sea where enemies meet ----
    function fight(r) {
      // raiders are hard to find: a submarine flotilla is only brought to battle when the enemy's escorts spot it
      // (radar: escorts that carry it find raiders more often)
      const escorts = nId => at(r).filter(f => enemies(nId, f.owner)).reduce((a, f) => a + shipStats(f).screens * (ctx.hasTech?.(f.owner, "radar") ? 1.15 : 1), 0);
      const here = at(r).filter(f => shipStats(f).ships > 0.5 && (f.mission !== "raid" || battleOf(r) || rng() < Math.min(0.85, escorts(f.owner) / (escorts(f.owner) + 25))));
      if (here.length < 2) return;
      // sides: the first fleet's friends against everyone at war with them
      const a0 = here[0].owner, A = here.filter(f => friends(a0, f.owner)), B = here.filter(f => !friends(a0, f.owner) && A.some(x => enemies(x.owner, f.owner)));
      if (!B.length) return;
      const b = battleOf(r) || { region: r, days: 0, start: { a: A.map(f => shipStats(f).hp), b: B.map(f => shipStats(f).hp) }, sunk: {} };
      battles.set(r, b); b.days++;
      const sa = A.map(shipStats).reduce(sum), sb = B.map(shipStats).reduce(sum);
      hit(B, volley(sa, sb), b); hit(A, volley(sb, sa), b);
      // withdraw after heavy losses (or when there is nothing left) - or, after the first day's exchange shows the odds,
      // when hopelessly outgunned: a fleet that cannot win saves its ships for another day
      const power = side => side.reduce((x, f) => x + strength(f), 0), pa = power(A), pb = power(B);
      for (const [side, start, mine, theirs] of [[A, b.start.a, pa, pb], [B, b.start.b, pb, pa]]) {
        const hp0 = start.reduce((x, y) => x + y, 0), hp = side.map(shipStats).reduce((x, s) => x + s.hp, 0);
        if (hp < hp0 * (1 - RETREAT_AT) || hp < 1 || (b.days >= 1 && mine < theirs * OUTGUNNED && uses(side[0].owner, "fleets"))) for (const f of side) retreat(f, r);
      }
      if (!at(r).some(f => A.includes(f)) || !at(r).some(f => B.includes(f))) { battles.delete(r); fire("battle", { region: r, name: R[r - 1].name, days: b.days, sunk: b.sunk, sides: [A.map(f => f.owner), B.map(f => f.owner)] }); }
    }
    const sum = (x, y) => ({ attack: x.attack + y.attack, torpedo: x.torpedo + y.torpedo, air: x.air + y.air, armour: x.armour + y.armour, hp: x.hp + y.hp, screens: x.screens + y.screens, capitals: x.capitals + y.capitals, subs: x.subs + y.subs, ships: x.ships + y.ships });
    // damage one side deals: guns and torpedoes, aircraft from carriers, submarines strike hard where destroyers are few
    function volley(s, foe) {
      const roll = 0.8 + rng() * 0.4;
      const subBonus = foe.screens < Math.max(1, foe.capitals) * 2 ? 1.6 : 0.4;     // few escorts: the submarines get through
      const subTorp = s.subs ? s.torpedo * (s.subs / Math.max(1, s.ships)) : 0;
      return { gun: (s.attack + (s.torpedo - subTorp) * 0.5) * 0.02 * roll, sub: subTorp * 0.03 * subBonus * roll, air: s.air * 0.03 * roll,
        antiSub: s.screens * 0.5 * roll }; // escorts hunt submarines
    }
    function hit(side, v, battle) {
      // screens soak gunfire first (in proportion to how many there are); aircraft go for the capital ships
      const s = side.map(shipStats).reduce(sum);
      const screenShare = s.screens + s.capitals > 0 ? Math.min(0.8, s.screens / (s.screens + s.capitals)) : 0;
      const dmg = { destroyer: 0, cruiser: 0, battleship: 0, carrier: 0, submarine: 0 };
      const toScreens = (v.gun + v.sub) * screenShare, toCapitals = (v.gun + v.sub) * (1 - screenShare) + v.air;
      const spread = (amount, classes) => { const n = classes.reduce((a, c) => a + countOf(side, c), 0); if (!n) return 0; for (const c of classes) dmg[c] += amount * countOf(side, c) / n; return amount; };
      if (!spread(toScreens, ["destroyer", "cruiser"])) spread(toScreens, ["battleship", "carrier"]);
      if (!spread(toCapitals, ["battleship", "carrier"])) spread(toCapitals, ["destroyer", "cruiser"]);
      spread(v.antiSub, ["submarine"]);
      // armour turns some of it away
      const arm = s.ships ? s.armour / s.ships : 0;
      for (const c of CLASSES) {
        if (!dmg[c]) continue;
        const lost = dmg[c] * (1 - Math.min(0.6, arm / 100)) / HULL[c];           // ships lost today (fractions add up)
        const total = countOf(side, c);                                             // before anyone loses ships, so equal fleets lose equally
        for (const f of side) {
          const n = countOf([f], c); if (!n) continue;
          let left = lost * n / total;
          // the cheapest ships of the class go first; what one type cannot cover falls on the next
          for (const id of Object.keys(f.ships).filter(id => cls(id) === c).sort((a, b) => (statsOf(a).cost || 0) - (statsOf(b).cost || 0))) {
            const take = Math.min(f.ships[id], left); f.ships[id] -= take; left -= take; battle.sunk[f.owner] = battle.sunk[f.owner] || {}; battle.sunk[f.owner][id] = (battle.sunk[f.owner][id] || 0) + take;
            if (f.ships[id] < 0.05) delete f.ships[id];
            if (left <= 1e-9) break;
          }
          f.org = Math.max(0, f.org - 8);
        }
      }
    }
    const countOf = (side, c) => side.reduce((a, f) => a + Object.entries(f.ships).reduce((x, [id, n]) => x + (cls(id) === c ? n : 0), 0), 0);
    const battles = new Map();
    const battleOf = r => battles.get(r);
    // aircraft strike the enemy's fleets in a sea (air.js naval missions): like a carrier's strike, at the capital ships
    function airStrike(r, attacker, power) {
      const side = at(r).filter(f => enemies(attacker, f.owner));
      if (!side.length || power <= 0) return;
      const open = battleOf(r), b = open || { region: r, days: 0, start: { a: [], b: [] }, sunk: {} };
      hit(side, { gun: 0, sub: 0, air: power, antiSub: 0 }, b);
      // no battle there to report them: ships the aircraft sank are told on their own (the statistics count them)
      if (!open && Object.keys(b.sunk).length) fire("airsunk", { region: r, sunk: b.sunk });
    }
    // back to port - or, when the battle is in the home port itself, out to the nearest sea free of the enemy
    function retreat(f, from = f.region) {
      f.prog = 0; f.mission = "port";
      if (from !== f.home) { f.path = seaPath(f.region, f.home) || []; return; }
      const safe = R[from - 1].adj.filter(q => !at(q).some(x => enemies(f.owner, x.owner))).sort((a, b) => a - b)[0];
      f.path = safe ? [safe] : [];
    }

    // ---- the day ----
    function day() {
      if (!R.length) return;
      for (const f of fleets) {
        if (f.path.length) {
          const next = f.path[0], sp = Math.max(8, shipStats(f).speed);
          f.prog += sp * KM_PER_KNOT_DAY / regionDist(f.region, next);
          if (f.prog >= 1) { f.region = next; f.path.shift(); f.prog = 0; }
          if (!f.path.length && f.mission === "port" && f.region !== f.home) f.path = seaPath(f.region, f.home) || [];
        } else {
          // at sea, a fleet slowly wears down; in port it recovers
          f.org = f.mission === "port" && f.region === f.home ? Math.min(100, f.org + 5) : Math.max(30, f.org - 0.2);
          if (f.mission === "port" && f.region === f.home && f.org >= 95 && f.back) { f.mission = f.back; f.back = null; }
        }
      }
      for (const r of new Set(fleets.map(f => f.region))) fight(r);
      // sunk to nothing: the fleet is gone
      for (let i = fleets.length - 1; i >= 0; i--) if (shipStats(fleets[i]).ships < 0.5) { fire("sunk", fleets[i]); fleets.splice(i, 1); }
    }
    // once a month: launch new ships; the computer's admirals choose their seas
    function monthly(isPlayer) {
      if (!R.length) return;
      for (const n of nations) if (n.states.length) launch(n.id);
      for (const n of nations) if (n.states.length && !isPlayer(n.id)) admiral(n.id);
      updateTrade();
    }
    // a nation's home waters: the seas its fleets are based in, and the seas next to them
    function homeWaters(nId) {
      const set = new Set();
      for (const f of fleets) if (f.owner === nId && R[f.home - 1]) { set.add(f.home); for (const q of R[f.home - 1].adj) set.add(q); }
      const h = homeRegion(nId);
      if (h && R[h - 1]) { set.add(h); for (const q of R[h - 1].adj) set.add(q); }
      return set;
    }
    // the computer: hold home waters; at war, seek out a weaker enemy fleet nearby; submarines raid the enemy's seas
    // AI behaviours that can be switched off for one nation (the arena's head-to-head; "all" switches off every new one)
    const disabled = new Map();
    const uses = (nId, feature) => { const d = disabled.get(nId); return !d || (!d.has(feature) && !d.has("all")); };
    // the seas along the enemy's coasts: where its trade and its sea supply run (what raiders sink there costs it)
    function enemyCoasts(nId) {
      const seas = new Set();
      for (const n of nations) if (n.states.length && enemies(nId, n.id))
        for (const s of n.states) for (const p of (G.provsOf[s.index] || [])) for (const r of (G.coastRegions[p] || [])) if (r) seas.add(r);
      return seas;
    }
    // where a raider does most harm and lives longest: an enemy coastal sea with few escorts, no enemy battle fleet
    // near that outguns it, not too far, and not already worked by another of our raiders
    function raidTarget(nId, f, plan) {
      const s = strength(f), here = r => at(r).filter(x => enemies(nId, x.owner) && x.mission !== "port");
      let best = 0, score = -Infinity;
      for (const r of plan.seas) {
        const p = r === f.region ? [] : seaPath(f.region, r); if (!p || p.length > 10) continue;
        const escorts = here(r).reduce((a, x) => a + shipStats(x).screens, 0);
        const hunters = [r, ...R[r - 1].adj].flatMap(here).filter(x => x.mission !== "raid").reduce((a, x) => a + strength(x), 0);
        const v = 1 / (1 + escorts / 10) - 0.04 * p.length - (hunters > s ? 5 : 0) - 0.3 * (plan.taken.get(r) || 0);
        if (v > score || (v === score && r < best)) { score = v; best = r; }
      }
      if (score < -1) return 0; // every reachable sea is a death trap: stay out of it
      if (best) plan.taken.set(best, (plan.taken.get(best) || 0) + 1);
      return best;
    }
    function admiral(nId) {
      const atWar = nations.some(x => x.states.length && enemies(nId, x.id));
      if (atWar) detachHomeFleet(nId);
      const mine = fleets.filter(f => f.owner === nId && !f.path.length);
      const foes = fleets.filter(f => enemies(nId, f.owner));
      const region = landing.get(nId);
      const escort = invasionFleet(nId);
      // an enemy invasion aimed at our home waters comes first: every battle fleet in reach sails to meet it
      // (the Royal Navy against Sea Lion)
      const waters = atWar ? homeWaters(nId) : null;
      // (only a real threat: the enemy's escort is within four seas of the beach, so the fleet is free otherwise)
      const threat = waters && [...landing].find(([e, r]) => {
        if (!enemies(nId, e) || !waters.has(r)) return false;
        const esc = invasionFleet(e);
        return !!esc && (esc.region === r || (seaPath(esc.region, r)?.length ?? 99) <= 4);
      })?.[1];
      let raidPlan = null;
      for (const f of mine) {
        // a fleet in being: an outgunned fleet stays in harbour rather than sail out into the enemy's battle line
        if (f.mission === "port" && f.org >= 90 && uses(nId, "fleets") && strength(f) < at(f.region).filter(x => enemies(nId, x.owner)).reduce((a, x) => a + strength(x), 0) * OUTGUNNED) continue;
        if (f.mission === "port") { if (f.org >= 90) f.mission = shipStats(f).subs > shipStats(f).ships / 2 ? "raid" : "patrol"; else continue; }
        if (!foes.length && !atWar) { landing.delete(nId); if (f.region !== f.home && f.mission === "patrol") order(f, f.home); continue; }
        if (threat && f.mission !== "raid") {
          const p = f.region === threat ? [] : seaPath(f.region, threat);
          if (p && p.length <= 10) { if (f.region !== threat) order(f, threat); continue; }
        }
        if (f.mission === "raid") {
          if (uses(nId, "raiding")) {
            // worn out: home to refit (a raider in battle fights its way out first)
            if (f.org < 45 && !battleOf(f.region)) { f.back = "raid"; f.mission = "port"; if (f.region !== f.home) order(f, f.home, "port"); continue; }
            const t = raidTarget(nId, f, raidPlan || (raidPlan = { seas: enemyCoasts(nId), taken: new Map() }));
            if (t && t !== f.region) order(f, t);
            continue;
          }
          // the busiest enemy sea lane we can reach: an enemy's home waters
          const t = foes.map(x => x.home).find(r => seaPath(f.region, r)); if (t && t !== f.region) order(f, t);
          continue;
        }
        if (f.reserve) { if (f.region !== f.home) order(f, f.home); continue; }
        // worn out at sea: back to port to refit - unless it is covering a landing or meeting an invasion, or leaving would
        // hand the sea to an enemy fleet nearby (another of ours must hold it meanwhile)
        const relieved = () => foes.every(e => (seaPath(e.region, f.region)?.length ?? 99) > 3) ||
          mine.some(x => x !== f && x.region === f.region && x.mission === "patrol" && x.org >= 60 && strength(x) >= strength(f) * 0.5);
        if (f.org < 45 && f.mission === "patrol" && !battleOf(f.region) && !threat && !(f === escort && region) && uses(nId, "fleets") && relieved()) {
          f.back = "patrol"; f.mission = "port"; if (f.region !== f.home) order(f, f.home, "port"); continue;
        }
        const s = strength(f);
        if (f === escort && region && canSupportLanding(nId, region)) {
          if (f.region !== region) order(f, region);
          continue;
        }
        let best = null, bd = Infinity;
        for (const e of foes) {
          if (strength(e) * 1.3 > s) continue;
          const p = seaPath(f.region, e.region); if (!p || p.length > 6) continue;
          if (p.length < bd) { bd = p.length; best = e; }
        }
        if (best) { order(f, best.region); continue; }
        if (f.region !== f.home) order(f, f.home);
      }
    }

    function detachHomeFleet(nId) {
      if (fleets.some(f => f.owner === nId && f.reserve)) return;
      const f = invasionFleet(nId);
      if (!f || f.path.length || f.region !== f.home || shipStats(f).ships < 120) return;
      const ships = Object.fromEntries(Object.entries(f.ships).map(([id, count]) => [id, Math.floor(count * 0.40)]));
      for (const id of Object.keys(ships)) f.ships[id] -= ships[id];
      const reserve = makeFleet(nId, f.home, ships, "Home Guard");
      reserve.reserve = true; reserve.org = f.org;
    }

    // ---- the land a sea washes (for landings), lazily ----
    let shoreOf = null;
    function shore(r) {
      if (!shoreOf) { shoreOf = R.map(() => []); (G.coastRegions || []).forEach((list, p) => { if (list) for (const x of list) shoreOf[x - 1].push(p); }); }
      return shoreOf[r - 1] || [];
    }
    const landing = new Map(); // nation -> requested escort region
    function invasionFleet(nId) {
      let best = null, power = 0;
      for (const f of fleets) {
        if (f.owner !== nId || f.reserve || f.mission !== "patrol") continue;
        const s = strength(f);
        if (s > power) { best = f; power = s; }
      }
      return best;
    }
    function canSupportLanding(nId, r, escort = invasionFleet(nId)) {
      if (!R[r - 1]) return false;
      const { mine, theirs } = presence(r, nId);
      // A nearby enemy battle fleet can contest the beach even while it patrols the next sea.
      let reserves = 0;
      const near = R[r - 1].adj;
      for (const f of fleets) {
        if (f.mission !== "patrol" || !enemies(nId, f.owner)) continue;
        if (near.includes(f.region)) reserves += strength(f) * 0.7;
        else if (f.reserve && f.region !== r && near.some(q => R[q - 1].adj.includes(f.region))) reserves += strength(f) * 0.4;
        // a landing on a naval power's home shore must also reckon with its fleets that can sail home in time
        else if (f.region !== r && (f.home === r || R[f.home - 1]?.adj.includes(r)) && (seaPath(f.region, r)?.length ?? 99) <= 6) reserves += strength(f) * 0.5; // (one already there counts once)
      }
      const strengthThere = mine + (escort && (escort.region !== r || escort.path.length) ? strength(escort) : 0);
      return strengthThere >= Math.max(250, (theirs + reserves) * 1.5);
    }
    function requestLanding(nId, region) {
      if (!region) { landing.delete(nId); return; }
      landing.set(nId, region);
      const escort = invasionFleet(nId);
      if (escort && escort.path.at(-1) !== region && (escort.path.length || escort.region !== region) &&
          canSupportLanding(nId, region, escort)) order(escort, region);
    }
    function shoreFire(nId, shore) {
      let aid = 0;
      for (const r of G.coastRegions[shore] || []) {
        const { mine, theirs } = presence(r, nId);
        if (mine > theirs * 1.5) aid = Math.max(aid, Math.min(0.25, (mine - theirs) / 4000));
      }
      return aid;
    }
    // trade at sea: how much of a nation's shipping raiders sink (0..0.8), refreshed monthly
    const trade = new Map();
    function tradeLoss(nId) { return trade.get(nId) || 0; }
    function updateTrade() {
      trade.clear();
      for (const n of nations) {
        if (!n.states.length) continue;
        const seas = new Set();
        for (const s of n.states) for (const p of (G.provsOf[s.index] || [])) for (const r of (G.coastRegions[p] || [])) seas.add(r);
        if (!seas.size) continue;
        let sum = 0; for (const r of seas) sum += raidLoss(r, n.id);
        const loss = sum / seas.size;
        if (loss > 0.01) trade.set(n.id, loss);
      }
    }

    // ---- save ----
    function toSave() { return { next: nextId, rng: rng.state(), battles: [...battles], landing: [...landing], trade: [...trade], fleets: fleets.map(f => [f.id, f.owner, f.name, f.region, f.ships, f.org, f.mission, f.path, f.prog, f.home, f.reserve ? 1 : 0, f.back || null]) }; }
    function load(s) {
      fleets.length = 0; battles.clear();
      if (!s) return;
      nextId = s.next || 1;
      for (const [id, owner, name, region, ships, org, mission, path, prog, home, reserve, back] of s.fleets || []) {
        if (R[region - 1]) fleets.push({ id, owner, name, region, ships, org, mission, path: path || [], prog: prog || 0,
          home: home || region, reserve: !!reserve, back });
      }
      if (s.rng) rng.state(s.rng);
      for (const [r, b] of s.battles || []) battles.set(r, b);
      landing.clear(); for (const [n, r] of s.landing || []) landing.set(n, r);
      trade.clear(); for (const [n, v] of s.trade || []) trade.set(n, v);
    }
    // Crews can escape to a friendly port or scuttle. Only ships caught in port can be captured.
    function surrender(nId, to, ally) {
      for (const f of fleets.filter(x => x.owner === nId)) {
        const refuge = ally >= 0 ? homeRegion(ally) : 0;
        const escape = refuge && seaPath(f.region, refuge, r => enemyHolds(r, nId));
        if (escape) {
          f.owner = ally; f.home = refuge; f.path = escape; f.mission = "port"; f.prog = 0; f.reserve = false;
        } else if (f.mission === "port" && !f.path.length && to >= 0 && nations[to]?.states.length) {
          for (const id of Object.keys(f.ships)) f.ships[id] *= 0.15;
          f.owner = to; f.home = homeRegion(to) || f.home; f.path = seaPath(f.region, f.home) || []; f.prog = 0; f.reserve = false;
        } else fleets.splice(fleets.indexOf(f), 1);
      }
      if (landRoutes) beginLandPhase();
    }

    return {
      disable(nId, feature) { if (!disabled.has(nId)) disabled.set(nId, new Set()); disabled.get(nId).add(feature); },
      CLASSES, HULL, FLEETS_1936, fleets, battles, regions: R, deploy1936, launch, order, day, monthly, strength, shipStats, control, presence,
      canLand, seaLane, raidLoss, seaPath, homeRegion, makeFleet, surrender, toSave, load, tradeLoss, shore, airStrike,
      requestLanding, canSupportLanding, invasionFleet, shoreFire, beginLandPhase, endLandPhase,
      on(type, fn) { hooks[type].push(fn); },
      fleetsOf: nId => fleets.filter(f => f.owner === nId),
      setMission(f, m) { if (f && ["patrol", "raid", "port"].includes(m)) { f.mission = m; if (m === "port") { f.path = seaPath(f.region, f.home) || []; f.prog = 0; } } },
    };
  }

  const api = { createNavy, CLASSES, HULL };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPNavy = api;
})(typeof window !== "undefined" ? window : globalThis);
