// Do focus and event bonuses really take effect? Plays as a nation, completes focuses in order
// through the normal focus clock, answers its events, and reports what changed after each one.
// Run: node tools/check_focus_effects.js [TAG=path,...]   e.g. node tools/check_focus_effects.js SWE=dem RAJ=fasc
// Default checks a spread of the trees Inkling extended. Exit code 1 if any focus or event did nothing it promised.
const { setup } = require("./sim_setup.js");
const { make, map } = setup();

const CASES = process.argv.slice(2).filter(a => a.includes("=")).map(a => a.split("="));
const RUN = CASES.length ? CASES : [["SWE", "dem"], ["RAJ", "fasc"], ["AUS", "comm"], ["MEX", "gen"], ["NOR", "nat"], ["LIT", "army"], ["BUL", "gen_ind"]];

const idOf = tag => map.nations.findIndex((n, i) => (map.info && map.info[i] && map.info[i].tag) === tag || n[2] === tag);
let problems = 0;

for (const [tag, path] of RUN) {
  const id = idOf(tag);
  if (id < 0) { console.log(tag, "not on this map"); continue; }
  const made = make({ player: id, aiPlayer: false, seed: 7 }), g = made.game || made;
  const fx = () => ({ ...g.effectsOf(id).totals });
  const builds = () => { let c = 0, m = 0, inf = 0; for (const s of g.states) if (s.owner === id) { c += s.civ || 0; m += s.mil || 0; inf += s.infra || 0; } return { c, m, inf }; };
  const f = g.focusOf(id);
  const tree = [...f.byId.values()];
  const chain = tree.filter(x => x.id.startsWith(tag.toLowerCase() + "_" + path + "_")).sort((a, b) => a.y - b.y);
  // complete the prerequisites first (root, start focus) without checking them
  const need = new Set();
  const addReq = x => { for (const r of x.requires || []) { const p = f.byId.get(r); if (p && !need.has(r)) { need.add(r); addReq(p); } } };
  chain.forEach(addReq);
  console.log(`\n== ${tag} (${g.nations[id].name}) path "${path}": ${chain.length} focuses`);
  for (const step of [...tree.filter(x => need.has(x.id) && !chain.includes(x)), ...chain]) {
    const before = { fx: fx(), b: builds(), ideo: g.nations[id].ideology, sp: g.nations[id].spirits.length, tech: g.researchOf ? 0 : 0 };
    const r = g.startFocus(step.id, id);
    if (!r || r.ok === false) { console.log("  CANNOT START", step.id, r && r.why); problems++; break; }
    // a focus can't finish before its year, so run game days until it is done (at most six years)
    for (let d = 0; d < 6 * 366 && f.status(step.id) !== "done"; d++) {
      g.clock.advanceHours(24);
      while (g.pendingEvents.length && !(step.actions || []).some(a => a.event === g.pendingEvents[0].ev.id)) g.answerEvent((g.pendingEvents[0].ev.options || [1]).length - 1); // other events (ultimatums...): refuse, so the nation keeps its land
    }
    if (f.status(step.id) !== "done") { console.log("  NOT DONE after six years", step.id); problems++; break; }
    const evs = [];
    while (g.pendingEvents.length) { const p = g.pendingEvents[0]; evs.push(p.ev.id); const fb = fx(), sb = g.nations[id].spirits.length; g.answerEvent(1); const fa = fx();
      const want = (p.ev.options[1] || {}).modifiers || {};
      const got = Object.keys(want).filter(k => Math.abs((fa[k] || 0) - (fb[k] || 0) - want[k]) < 1e-9);
      if (Object.keys(want).length && got.length !== Object.keys(want).length) { console.log("  EVENT", p.ev.id, "option 2 wanted", JSON.stringify(want), "got", JSON.stringify(Object.fromEntries(Object.keys(want).map(k => [k, +((fa[k] || 0) - (fb[k] || 0)).toFixed(4)])))); problems++; }
      else evs[evs.length - 1] += " ok"; }
    const after = { fx: fx(), b: builds(), ideo: g.nations[id].ideology, sp: g.nations[id].spirits.length };
    if (!need.has(step.id) || chain.includes(step)) {
      const issues = [];
      const expect = { ...(step.modifiers || {}) }; for (const [k, v] of Object.entries((step.reward && step.reward.spirit && step.reward.spirit.modifiers) || {})) expect[k] = (expect[k] || 0) + v;
      for (const [k, v] of Object.entries(expect)) { const d = (after.fx[k] || 0) - (before.fx[k] || 0); if (Math.abs(d - v) > 1e-9 && !evs.length) issues.push(`${k} +${v} -> ${d.toFixed(3)}`); }
      const rw = step.reward || {};
      if (rw.civ && after.b.c - before.b.c < 1) issues.push("civ reward not built (" + (after.b.c - before.b.c) + ")");
      if (rw.mil && after.b.m - before.b.m < 1) issues.push("mil reward not built (" + (after.b.m - before.b.m) + ", states owned " + g.nations[id].states.length + ")");
      if (rw.ideology && after.ideo !== rw.ideology) issues.push("ideology stays " + after.ideo);
      if (rw.spirit && after.sp <= before.sp) issues.push("spirit not added");
      const shown = Object.entries(step.modifiers || {}).map(([k, v]) => k + "+" + v).concat(Object.entries(rw).map(([k, v]) => k + ":" + (typeof v === "object" ? (v.id || JSON.stringify(v)) : v)));
      console.log((issues.length ? "  !! " : "  ok ") + step.id.padEnd(28) + shown.join(" ") + (evs.length ? "  events: " + evs.join(", ") : "") + (issues.length ? "  -> " + issues.join("; ") : ""));
      problems += issues.length;
    }
  }
}
console.log(problems ? `\n${problems} problem(s)` : "\nevery bonus took effect");
process.exit(problems ? 1 : 0);
