// Tests for computer nations in src/game/ai.js. Run: node local/drafts/ai.test.js
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

let _count = 0;
function check(cond, msg) { _count++; assert.ok(cond, msg); }
function checkEq(a, b, msg) { _count++; assert.strictEqual(a, b, msg); }
function checkDeep(a, b, msg) { _count++; assert.deepStrictEqual(a, b, msg); }

const map = {
  nations: [["Germany", "#555", "GER"], ["Poland", "#c77", "POL"]],
  info: [{ tag: "GER", fullName: "German Reich", ideology: "fascist", stability: 0.7 },
         { tag: "POL", ideology: "nonaligned" }],
};
const states = [
  { id: 64, name: "Brandenburg", owner: "GER", manpower: 7e6, civ: 3, mil: 2, infra: 3, category: "city" },
  { id: 59, name: "Silesia", owner: "GER", manpower: 4e6, civ: 2, mil: 1, infra: 2, category: "large_town" },
  { id: 10, name: "Warszawa", owner: "POL", manpower: 3e6, civ: 2, mil: 1, infra: 3, category: "city" },
];

// Default game: POL (1) is the player (AI skips it), GER (0) is the computer nation.
const START_PLAN = {
  ...START,
  nations: { GER: { ...START.nations.GER, ai: { prefer: ["doc_plan"], rearm: 1936 } } },
};

function researchedIds(game, id) {
  const out = [];
  for (const t of game.techs) if (game.isResearched(t.id, id)) out.push(t.id);
  return out.sort();
}
function slotsFree(game, s) {
  return game.slotsOf(s) - s.civ - s.mil - game.queued(s, "civ") - game.queued(s, "mil");
}
function queuedTotal(game, s) { return game.queued(s, "civ") + game.queued(s, "mil"); }

// ---- 1. after 1 day, every computer nation that owns states has ALL research slots busy
{
  const g = createGame({ map, states, start: START, player: 1 });
  g.clock.advanceHours(24);
  for (const n of g.nations) {
    if (n.id === 1 || !n.states.length) continue;
    checkEq(g.researchOf(n.id).active().length, n.researchSlots,
      `${n.tag}: all research slots should be busy after 1 day`);
  }
}

// ---- 2. the AI never starts a tech whose year is more than 1 year after the current year
{
  const g = createGame({ map, states, start: START, player: 1 });
  let violation = null;
  for (let d = 0; d < 400; d++) {
    g.clock.advanceHours(24);
    const year = g.clock.now().year;
    for (const n of g.nations) {
      if (n.id === 1) continue;
      for (const a of g.researchOf(n.id).active()) {
        const t = g.techById.get(a.id);
        if (t.year - year > 1) violation = { tech: t.id, year: t.year, now: year, day: d };
      }
    }
  }
  checkEq(violation, null, `AI started a tech >1 year ahead: ${JSON.stringify(violation)}`);
}

// ---- 3. exclusive choices follow the start-file preference (prefer doc_plan over doc_armour/doc_fire/doc_mass)
{
  const g = createGame({ map, states, start: START_PLAN, player: 1 });
  const forbidden = ["doc_armour", "doc_fire", "doc_mass"];
  let rivalViolation = null;
  let planSeen = false;
  for (let d = 0; d < 400; d++) {
    g.clock.advanceHours(24);
    for (const a of g.researchOf(0).active()) {
      if (forbidden.includes(a.id)) rivalViolation = a.id;
      if (a.id === "doc_plan") planSeen = true;
    }
    if (g.isResearched("doc_plan", 0)) planSeen = true;
  }
  checkEq(rivalViolation, null, `AI activated a prefer-defying tech: ${rivalViolation}`);
  for (const id of forbidden) {
    check(!g.isResearched(id, 0), `nation researched ${id} against its preference`);
  }
  check(planSeen, "preferred doc_plan should appear in this run");
}

// ---- 4. after 8 days, the construction queue holds at least ceil(constructionFactories/15) orders (if free building slots)
{
  const g = createGame({ map, states, start: START, player: 1 });
  for (let d = 0; d < 8; d++) g.clock.advanceHours(24);
  const n = g.nations[0];
  check(n.states.some(s => slotsFree(g, s) > 0), "test setup: at least one GER state has free slots after 8 days");
  const cf = g.constructionFactories(0);
  const need = Math.ceil(cf / 15);
  check(g.constructionOf(0).list().length >= need,
    `queue has ${g.constructionOf(0).list().length} orders, need >= ceil(${cf}/15)=${need}`);
}

// ---- 5. the AI never queues a factory in a state with no free slots (400 days)
{
  const g = createGame({ map, states, start: START, player: 1 });
  let violation = null;
  for (let d = 0; d < 400; d++) {
    g.clock.advanceHours(24);
    for (const n of g.nations) {
      if (n.id === 1) continue;
      for (const s of n.states) {
        const used = s.civ + s.mil + queuedTotal(g, s);
        if (used > g.slotsOf(s)) violation = { state: s.name, used, slots: g.slotsOf(s), day: d };
      }
    }
  }
  checkEq(violation, null, `queue overflow: ${JSON.stringify(violation)}`);
}

// ---- 6. determinism: two identical games run 300 days -> identical civ/mil/infra per state and researched lists
{
  const a = createGame({ map, states, start: START, player: 1 });
  const b = createGame({ map, states, start: START, player: 1 });
  for (let d = 0; d < 300; d++) { a.clock.advanceHours(24); b.clock.advanceHours(24); }
  checkDeep(
    a.states.map(s => [s.civ, s.mil, s.infra]),
    b.states.map(s => [s.civ, s.mil, s.infra]),
    "civ/mil/infra drifted between identical games");
  checkDeep(
    a.nations.map(n => researchedIds(a, n.id)),
    b.nations.map(n => researchedIds(b, n.id)),
    "researched lists drifted between identical games");
}

// ---- 7. difficulty: elite computer nation's civOutput is 0.3 higher than regular; player unchanged
{
  // GER is the player (id 0) here; POL (id 1) is the computer nation
  const reg = createGame({ map, states, start: START, player: 0, difficulty: "regular" });
  const elite = createGame({ map, states, start: START, player: 0, difficulty: "elite" });
  checkEq(Math.round((elite.effectsOf(1).totals.civOutput - reg.effectsOf(1).totals.civOutput) * 1000) / 1000, 0.3,
    "elite computer-nation civOutput should be 0.3 higher than regular");
  checkEq(elite.effectsOf(0).totals.civOutput, reg.effectsOf(0).totals.civOutput,
    "player civOutput unchanged between difficulties");
}

// ---- 8. save/load keeps a computer nation's researched techs and construction queue
{
  const g = createGame({ map, states, start: START, player: 1 });
  for (let d = 0; d < 8; d++) g.clock.advanceHours(24);
  const text = g.serialize();
  const { game: back } = loadGame(text, { map, states, starts: { 1936: START } });
  checkDeep(researchedIds(back, 0), researchedIds(g, 0),
    "computer nation's researched techs must survive save/load");
  checkDeep(
    back.constructionOf(0).list().map(p => [p.type, p.stateId, p.progress]),
    g.constructionOf(0).list().map(p => [p.type, p.stateId, p.progress]),
    "computer nation's construction queue must survive save/load");
}

console.log(`ai tests passed (${_count} assertions)`);
