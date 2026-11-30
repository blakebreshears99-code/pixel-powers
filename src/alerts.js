// HOI4-style alerts: what the player's nation is leaving idle (no focus, empty research slots, arms works with no
// line, civil works with nothing to build...). Plain JS, reads the game only; the campaign shows them as a row of
// small icons under the top bar (src/campaign.js renderAlerts), recomputed on its render tick, never per frame.
// compute(game, me) -> [{ id, icon, count, tip, open }] in a fixed order; `open` names the screen a click opens.
(function (root) {
  const PER_PROJECT = 15;          // civil works one construction project can use (construction.js)
  const PP_FULL = 990;             // political power is kept up to 999 (game.js PP_CAP)
  function compute(game, me = game.player.id) {
    const out = [], n = game.nations[me];
    if (!n || !n.states.length) return out;
    const add = (id, icon, count, tip, open) => { if (count > 0) out.push({ id, icon, count, tip, open }); };
    const atWar = game.atWar(me);

    // an event or a peace conference waiting for us
    const evs = (game.pendingEvents || []).length;
    add("event", "f-book", evs, (evs === 1 ? "An event waits" : evs + " events wait") + " for your decision\nClick to read it", "event");
    const c = game.conference;
    const v = c && c.peace && c.peace.victor ? c.peace.victor(me) : null;
    if (v && !v.done && !c.peace.finished && !(c.ready || []).includes(me))
      add("peace", "f-dove", 1, "Peace conference: " + (game.nations[c.loser]?.name || "the beaten nation") + "'s fate waits for your demands\nClick to sit at the table", "peace");

    // national focus: none under way, none queued, and one could start
    const F = game.focus;
    if (F && !F.current && !(game.focusQueue || []).length) {
      const open = F.available().filter(f => !game.focusTimely || game.focusTimely(me, f)).length;
      add("focus", "i-flag", open ? 1 : 0, "No national focus selected\n" + open + " focus" + (open === 1 ? " is" : "es are") + " ready to start\nClick to open the focus tree", "focus");
    }

    // research: idle laboratories (when there is something left to research)
    const R = game.research, slots = n.researchSlots || 0, busy = R ? (R.activeCount ? R.activeCount() : R.active().length) : slots;
    if (R && slots > busy && game.techs.some(t => R.canResearch(t.id)))
      add("research", "i-flask", slots - busy, (slots - busy) + " of " + slots + " research slot" + (slots === 1 ? "" : "s") + " idle\nClick to choose research", "research");

    // production: arms works with no line
    const freeMil = game.freeMil ? game.freeMil(me) : 0;
    add("mil", "i-mil", Math.floor(freeMil), Math.floor(freeMil) + " armament works make nothing\nGive them a production line - click to open Production", "prod");

    // construction: civil works with nothing to build (each project takes up to 15)
    const cf = game.constructionFactories ? game.constructionFactories(me) : 0, projects = game.construction ? game.construction.list().length : 0;
    const idle = Math.max(0, cf - projects * PER_PROJECT);
    add("civ", "i-civ", idle, (projects ? idle + " civil works idle: queue more construction" : "The construction queue is empty: " + idle + " civil works idle") + "\nClick to open Construction", "build");

    // political power at its ceiling: whatever it earns now is lost
    if (n.politicalPower >= PP_FULL) add("pp", "i-pp", 1, "Political power is full (" + Math.floor(n.politicalPower) + " of 999)\nEvery day's gain is wasted - spend it on laws, advisers or diplomacy\nClick to open Politics", "laws");

    // advisers: an empty seat we could fill now
    const A = game.advisers;
    if (A && game.canHire) {
      const h = n.advisers || {}, pool = A.poolFor(n.tag);
      const seats = A.SLOTS.filter(s => !h[s.key] && pool.some(a => A.fits(a, s.key) && !game.canHire(a.id, s.key, me)));
      add("adviser", "f-speech", seats.length, seats.length + " adviser seat" + (seats.length === 1 ? "" : "s") + " empty that you can fill now (" + seats.map(s => s.name).join(", ") + ")\nClick to open Politics", "laws");
    }

    // the army: divisions in training held up by missing equipment; at war, divisions with no general and no high command
    const army = game.army;
    if (army) {
      let short = 0, loose = 0;
      const stock = {}; // the stockpile by family (infantry_equipment_1 -> infantry_equipment)
      for (const [k, v] of Object.entries(n.stockpile || {})) { const f = k.replace(/_\d+$/, ""); stock[f] = (stock[f] || 0) + v; }
      for (const d of army.divisions) {
        if (d.owner !== me) continue;
        // in training and held up: stopped where its equipment stops, or short of something the stockpile has none of
        if (d.train) { const t = army.trainingOf(d); if (t && (t.waiting || Object.keys(t.short).some(f => (stock[f] || 0) < 1))) short++; }
        else if (atWar && !d.army && !d.auto) loose++;
      }
      add("train", "i-crate", short, short + " division" + (short === 1 ? "" : "s") + " in training wait for equipment\nThey train only as far as they are equipped - make more, or train fewer\nClick to open the Army", "army");
      add("general", "f-rifle", loose, loose + " division" + (loose === 1 ? " fights" : "s fight") + " with no general and no high command\nPut them in an army, or hand them to high command - click to open the Army", "army");
    }
    return out;
  }

  const api = { compute, PER_PROJECT, PP_FULL };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPAlerts = api;
})(typeof window !== "undefined" ? window : globalThis);
