// Peace conferences, after HOI4's (By Blood Alone onwards). Plain JS, no DOM. Created by game.js when a nation
// capitulates and the player is among the victors.
//
//   - The beaten nation's states are worth points (value); the victors share value x 1.35 by war participation
//     (occupation and the enemy soldiers each one put out of the fight). With several victors the points arrive in
//     five instalments of 20%, one a turn; a lone victor, and a human one, gets them all at once (unspent points carry
//     over). Nobody gets less than 5% of a turn's instalment (but never more than its own total).
//   - Each turn every victor submits demands at once - take a state, make it part of a subject (puppet), or hand it
//     to the people whose land it is (liberate). Price = the state's value x the asker's modifiers (game.js: core,
//     claim, occupation, distance, a major's land), x1.2 per turn it has been contested, and a rising surcharge to
//     anyone but its holder for a demand that has stood unchallenged.
//   - Two or more victors asking for one state: contested. Nobody gets it this turn; all get their points back (in
//     full the first time, 10% less each time after, never under 70%), and its price goes up. The last turn
//     settles any contest still open in favour of the larger share of the victory.
//   - Demands: take, puppet (the rump as our subject), liberate (an independent country of its own people),
//     liberate_puppet (that country, as our subject) and, on the nation as a whole (state GOV = 0), government
//     (a new government of the ideology asked: { state: 0, type: "government", ideology }).
//   - Each round's bids can be read before it is settled (board: every victor's bids, the computer's as it will make
//     them, and which states are contested) and the peace it would give (projected: settled as if now).
//   - The conference ends after the points have all been issued and a turn passes with no new demand, or after
//     ten turns. Whatever nobody asked for stays with the beaten nation.
(function (root) {
  const SCALE = 1.35, INSTALMENTS = 5, MAX_TURNS = 10;
  const CONTEST = 1.2, CONTEST_CAP = 15;
  const LEFTOVER_DROP = 0.2, LEFTOVER_FLOOR = 0.3;
  const STANDING = [1, 1.15, 1.5, 2.17, 3.47, 5.55, 8.88]; // by turns a demand has stood unchallenged
  const TYPES = ["take", "puppet", "liberate", "liberate_puppet", "government"];
  const GOV = 0; // the "state" of a demand on the beaten nation as a whole (its government)

  /**
   * loser: nation id. victors: [{ id, points, human }] (war participation points; a human's all come in round 1). states: [state index].
   * value(i): the state's worth. cost(victor, i, type): its base price for that victor, or null when not allowed.
   * want(victor, i): how much a computer victor wants it (0 = not at all), for the computer's demands.
   */
  function createConference(opts) {
    const { loser, victors, states, value, cost, want = () => 1, prefer = null, save = null } = opts;
    const pool = Math.round(states.reduce((a, i) => a + value(i), 0) * SCALE);
    const sum = victors.reduce((a, v) => a + Math.max(0, v.points), 0);
    const V = victors.map(v => ({ id: v.id, share: sum > 0 ? Math.max(0, v.points) / sum : 1 / victors.length, total: 0, issued: 0, wallet: 0, done: false, ...(v.human ? { human: true } : {}) }));
    for (const v of V) v.total = Math.round(pool * v.share);
    let turn = 0, finished = false, quiet = false;
    const holders = new Map();   // state -> { victor, type, paid, since (turn) }
    const contests = new Map();  // state -> turns it has been contested
    let pending = new Map();     // victor -> [{ state, type }] this turn
    const log = [];              // [{ turn, state, outcome: "won" | "contested", victors: [] }]
    const byId = id => V.find(v => v.id === id);
    const open = new Set(states);

    function priceFor(victor, i, type, ideology) {
      if (!TYPES.includes(type) || (type === "government") !== (i === GOV) || (i !== GOV && !open.has(i))) return null;
      const base = cost(victor, i, type, ideology);
      if (base === null || base === undefined) return null;
      const h = holders.get(i), held = h && h.victor !== victor ? STANDING[Math.min(STANDING.length - 1, turn - h.since + 1)] : 1;
      // land nobody has claimed yet gets cheaper every round (20% a round, down to 30%), so a beaten nation's leftovers are
      // carved up in the later rounds instead of staying with it for want of points
      const unclaimed = i !== GOV && !h ? Math.max(LEFTOVER_FLOOR, Math.pow(1 - LEFTOVER_DROP, turn - 1)) : 1;
      return Math.max(1, Math.round(base * Math.pow(CONTEST, Math.min(CONTEST_CAP, contests.get(i) || 0)) * held * unclaimed));
    }
    function issue() {
      if (turn > INSTALMENTS) return;
      const single = V.length === 1, tranche = Math.round(pool / INSTALMENTS), floor = tranche * 0.05;
      for (const v of V) {
        const due = single || v.human ? (turn === 1 ? v.total : 0) : Math.min(v.total - v.issued, Math.max(Math.round(v.total / INSTALMENTS), floor));
        const give = Math.max(0, Math.round(turn === INSTALMENTS && !single && !v.human ? v.total - v.issued : due));
        v.issued += give; v.wallet += give;
      }
    }
    // a new turn: the next instalment, and nothing submitted yet
    function begin() { turn++; pending = new Map(); issue(); }
    begin();

    // a victor's demands for this turn (replacing any it submitted before): what it cannot afford is refused
    function submit(victor, demands) {
      const v = byId(victor); if (!v || finished) return { ok: false, why: "Not at this conference" };
      const list = [], seen = new Set(); let spend = 0;
      for (const d of demands || []) {
        if (seen.has(d.state)) continue;
        const h = holders.get(d.state);
        if (h && h.victor === victor && h.type === d.type && h.ideology === d.ideology) continue; // already ours on these terms
        const p = priceFor(victor, d.state, d.type, d.ideology);
        if (p === null) return { ok: false, why: "That demand isn't open to you" };
        seen.add(d.state); list.push(d.type === "government" ? { state: d.state, type: d.type, ideology: d.ideology, price: p } : { state: d.state, type: d.type, price: p }); spend += p;
      }
      if (spend > v.wallet + 0.5) return { ok: false, why: "Those demands cost " + Math.round(spend) + "; you have " + Math.round(v.wallet) };
      pending.set(victor, list);
      return { ok: true, spend };
    }

    // the computer's demands: what it wants most for the points, the contested it still cares for re-asked
    function aiDemands(victor) {
      const v = byId(victor); if (!v) return [];
      let left = v.wallet; const out = [];
      const cands = [];
      for (const i of open) {
        const h = holders.get(i); if (h && h.victor === victor) continue;
        const w = want(victor, i); if (!(w > 0)) continue;
        if (h && w < 2) continue;                 // another's standing demand: only for land it holds or has a right to
        let best = null;
        const pref = prefer && prefer(victor, i);
        for (const type of pref && priceFor(victor, i, pref) !== null ? [pref] : ["take"]) { const p = priceFor(victor, i, type); if (p !== null && (!best || p < best.price || (p === best.price && type === "take"))) best = { type, price: p }; }
        if (!best) continue;
        if ((contests.get(i) || 0) > 0 && w < 2) continue; // a contest only for land it really wants
        // (the price is the value times the asker's modifiers, so value / price alone would rank an industrial heartland
        // with an empty desert: the square root keeps the rich state first while a cheap one still counts)
        cands.push({ state: i, type: best.type, price: best.price, score: w * value(i) ** 1.5 / best.price });
      }
      cands.sort((a, b) => b.score - a.score);
      for (const c of cands) if (c.price <= left) { out.push({ state: c.state, type: c.type }); left -= c.price; }
      return out;
    }

    // everyone's demands are in (the computer's are made now): settle the turn
    function resolve(isComputer = () => true) {
      if (finished) return { finished: true };
      for (const v of V) if (!v.done && isComputer(v.id) && !pending.has(v.id)) submit(v.id, aiDemands(v.id));
      const asks = new Map(); // state -> [{ victor, type, price }]
      let any = false;
      for (const [victor, list] of pending) for (const d of list) { any = true; if (!asks.has(d.state)) asks.set(d.state, []); asks.get(d.state).push({ victor, type: d.type, price: d.price, ideology: d.ideology }); }
      const last = turn >= MAX_TURNS;
      const outcome = [];
      for (const [i, list] of asks) {
        const h = holders.get(i);
        const rivals = list.length + (h && !list.some(d => d.victor === h.victor) ? 1 : 0);
        if (rivals === 1) { // uncontested: it is the asker's, paid for (an old holder of this asker re-asking on new terms is refunded)
          const d = list[0], v = byId(d.victor);
          if (h && h.victor === d.victor) byId(h.victor).wallet += h.paid;
          v.wallet -= d.price; holders.set(i, gov({ victor: d.victor, type: d.type, paid: d.price, since: turn }, d));
          outcome.push({ turn, state: i, outcome: "won", victors: [d.victor] });
          continue;
        }
        const n = (contests.get(i) || 0) + 1;
        if (last) { // the final turn: the larger share of the victory has it
          const all = list.concat(h && !list.some(d => d.victor === h.victor) ? [{ victor: h.victor, type: h.type, price: 0, ideology: h.ideology }] : []);
          all.sort((a, b) => byId(b.victor).share - byId(a.victor).share);
          const win = all[0];
          if (h && h.victor !== win.victor) byId(h.victor).wallet += h.paid;
          if (win.price) byId(win.victor).wallet -= win.price;
          holders.set(i, gov({ victor: win.victor, type: win.type, paid: win.price || (h ? h.paid : 0), since: turn }, win.ideology ? win : h || {}));
          outcome.push({ turn, state: i, outcome: "won", victors: [win.victor] });
          continue;
        }
        // contested: nobody has it; the standing holder is refunded (askers paid nothing yet), the price goes up
        const back = Math.max(0.7, 1 - 0.1 * (n - 1));
        if (h) { byId(h.victor).wallet += h.paid * back; holders.delete(i); }
        contests.set(i, n);
        outcome.push({ turn, state: i, outcome: "contested", victors: [...new Set(list.map(d => d.victor).concat(h ? [h.victor] : []))] });
      }
      log.push(...outcome);
      // computer victors with nothing more to ask, once every point is out, are done
      for (const v of V) if (isComputer(v.id) && turn >= INSTALMENTS && !(pending.get(v.id) || []).length) v.done = true;
      quiet = !any;
      if (last || (turn >= INSTALMENTS && (quiet || V.every(v => v.done)))) { finished = true; return { finished: true, outcome }; }
      begin();
      return { finished: false, outcome };
    }

    // this round's bids so far: every victor's (a computer's as it will make them, unless it has left), by state, and
    // whether each state is contested (two or more askers, or an asker and another's standing demand)
    function board(isComputer = () => true) {
      const out = new Map();
      for (const v of V) {
        const list = pending.has(v.id) ? pending.get(v.id) : !v.done && isComputer(v.id) ? aiDemands(v.id).map(d => ({ ...d, price: priceFor(v.id, d.state, d.type) })) : [];
        for (const d of list) { if (!out.has(d.state)) out.set(d.state, { bids: [], contested: false }); out.get(d.state).bids.push({ victor: v.id, type: d.type, price: d.price, ideology: d.ideology }); }
      }
      for (const [i, b] of out) { const h = holders.get(i); b.holder = h ? h.victor : -1; b.contested = b.bids.length + (h && !b.bids.some(d => d.victor === h.victor) ? 1 : 0) > 1; }
      return out;
    }
    // what the peace would be were the round settled now (a copy settles it; this one is untouched)
    function projected(isComputer = () => true) {
      if (finished) return results();
      const copy = createConference({ ...opts, save: JSON.parse(JSON.stringify(toSave())) });
      copy.resolve(isComputer);
      return copy.results();
    }

    // a victor leaves the table (the player's "Sign and leave"): its standing demands hold, it asks for no more
    function leave(victor) { const v = byId(victor); if (v) { v.done = true; if (!pending.has(victor)) pending.set(victor, []); } }

    // what the peace gives: [{ state, victor, type }]
    function results() { return [...holders].map(([state, h]) => h.ideology ? { state, victor: h.victor, type: h.type, ideology: h.ideology } : { state, victor: h.victor, type: h.type }); }

    function toSave() {
      return { loser, pool, turn, finished, victors: V.map(v => ({ ...v })), holders: [...holders], contests: [...contests], states: [...open], log: log.slice(-200), pending: [...pending] };
    }
    if (save) {
      turn = save.turn; finished = !!save.finished;
      save.victors.forEach((s, k) => { if (V[k] && V[k].id === s.id) Object.assign(V[k], s); });
      holders.clear(); for (const [i, h] of save.holders || []) holders.set(i, h);
      contests.clear(); for (const [i, n] of save.contests || []) contests.set(i, n);
      pending = new Map(save.pending || []); log.push(...(save.log || []));
    }

    return {
      loser, pool, victors: V, TYPES, holders, contests, log,
      get turn() { return turn; }, get finished() { return finished; }, get instalments() { return INSTALMENTS; }, get maxTurns() { return MAX_TURNS; },
      pendingOf: victor => (pending.get(victor) || []).slice(),
      victor: byId, priceFor, submit, aiDemands, resolve, leave, results, toSave, board, projected,
    };
  }

  // a holder record carries the ideology of a government demand
  function gov(h, d) { if (h.type === "government" && d && d.ideology) h.ideology = d.ideology; return h; }

  const api = { createConference, SCALE, INSTALMENTS, MAX_TURNS, GOV, TYPES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPPeace = api;
})(typeof window !== "undefined" ? window : globalThis);
