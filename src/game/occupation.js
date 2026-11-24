// Occupation: resistance in land held against its people's will - occupied in a war, or conquered and not yet
// accepted. Plain JS, no DOM. Created by createGame (game.js), ticked weekly.
//
// Resistance (0-100 per state) grows with the people there, rough country to hide in, a rival ideology, and a
// government still fighting (or in exile); garrisons keep it down. It thins the occupier's supply, cuts railways
// (above 50), costs output in conquered states, and above 70 with no garrison can rise up: the province goes back
// to its people (if their nation still fights) or the occupier's stability suffers.
(function (root) {
  // a seeded generator whose state a save can carry (state() reads it, state(s) sets it)
  function mulberry32(a) {
    const next = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    next.state = s => { if (s !== undefined) a = s | 0; return a | 0; };
    return next;
  }
  const ROUGH = new Set(["mountain", "forest", "jungle", "marsh", "hills"]);

  function createOccupation(ctx) {
    const { nations, states, army, G, atWarWith, announce } = ctx;
    const resistance = new Map(); // state index -> 0..100
    const rng = mulberry32((ctx.seed || 1) ^ 0x0cc0);
    const hooks = { uprising: [] };
    const fire = (k, ...a) => { for (const fn of hooks[k]) fn(...a); };
    // who holds a state against whose will: { occupier, people } or null
    function held(s) {
      const c = army.ctrlOf(s.index);
      if (c >= 0 && s.owner >= 0 && c !== s.owner && atWarWith(c, s.owner)) return { occupier: c, people: s.owner, war: true };
      if (s.core !== undefined && s.core >= 0 && s.core !== s.owner && s.owner >= 0) return { occupier: s.owner, people: s.core, war: false };
      return null;
    }
    const rough = s => { const ps = army.provsOf(s.index); if (!ps.length || !G.terrain) return 0; return ps.filter(p => ROUGH.has(G.terrain[p])).length / ps.length; };
    const fighting = id => nations[id] && (nations[id].states.length > 0 || !!nations[id].exile);
    // once a week: resistance moves; it may rise up
    function weekly() {
      // garrisons by state, once
      const gar = new Map();
      for (const d of army.divisions) { if (d.train) continue; const st = army.stateOf(d.prov); const k = st * 4096 + d.owner; gar.set(k, (gar.get(k) || 0) + 1); }
      for (const s of states) {
        const h = held(s);
        if (!h) { if (resistance.has(s.index)) { const v = resistance.get(s.index) - 5; if (v <= 0) resistance.delete(s.index); else resistance.set(s.index, v); } continue; }
        const O = nations[h.occupier], Pn = nations[h.people];
        let grow = 0.8 + (s.manpower > 1e6 ? 0.5 : 0) + rough(s) * 1.5;
        if (Pn && O && Pn.ideology !== O.ideology) grow += 0.8;
        if (fighting(h.people) && atWarWith(h.occupier, h.people)) grow += 1;
        if (Pn && Pn.exile) grow += 1;
        const gone = !h.war && !fighting(h.people); // a nation that is gone: its memory fades, and nobody leads a rising
        if (gone) grow *= 0.3;
        grow -= 2 * (gar.get(s.index * 4096 + h.occupier) || 0);
        const v = Math.max(0, Math.min(gone ? 60 : 100, (resistance.get(s.index) || 0) + grow));
        if (v > 0) resistance.set(s.index, v); else resistance.delete(s.index);
        // an uprising: strong resistance, no garrison
        if (v >= 70 && !(gar.get(s.index * 4096 + h.occupier)) && rng() < 0.08) {
          resistance.set(s.index, v - 35);
          const free = fighting(h.people) && atWarWith(h.occupier, h.people);
          if (free) { for (const p of army.provsOf(s.index)) if (army.provCtrl(p) === h.occupier && !army.divisions.some(d => d.prov === p && d.owner === h.occupier)) army.occupyProv(p, h.people); }
          else if (O) O.stability = Math.max(0, O.stability - 0.01);
          announce({ type: "uprising", actor: h.people, target: h.occupier, state: s.index, text: "Uprising in " + s.name + (free ? ": partisans drive out the " + O.name + " occupiers" : " against " + O.name + " rule") });
          fire("uprising", { state: s, occupier: h.occupier, people: h.people, freed: free });
        }
      }
    }
    const of = i => resistance.get(i) || 0;
    // effects asked for by the army and the economy
    const supply = (nId, p) => { const st = army.stateOf(p), v = of(st); if (!v) return 1; const h = held(states[st - 1]); return h && h.occupier === nId ? 1 - v / 200 : 1; };
    const railCut = p => of(army.stateOf(p)) >= 50;
    const output = s => 1 - of(s.index) / 150;
    function toSave() { return { r: [...resistance], rng: rng.state() }; }
    function load(s) { // older saves: just the [state, resistance] list
      resistance.clear(); for (const [k, v] of (Array.isArray(s) ? s : s && s.r) || []) resistance.set(k, v);
      if (s && !Array.isArray(s) && s.rng) rng.state(s.rng);
    }
    return { weekly, of, held, supply, railCut, output, toSave, load, resistance, on(t, fn) { hooks[t].push(fn); } };
  }

  const api = { createOccupation };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPOccupation = api;
})(typeof window !== "undefined" ? window : globalThis);
