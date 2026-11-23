// Diplomacy-lite: focus/event actions happen now. Run: node tests/diplomacy.test.js
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

const map = {
  nations: [["Germany", "#555", "GER"], ["Austria", "#ccc", "AUS"], ["Poland", "#c77", "POL"], ["United Kingdom", "#b23", "ENG"], ["Italy", "#4e8", "ITA"]],
  info: [{ tag: "GER", ideology: "fascist" }, { tag: "AUS" }, { tag: "POL" }, { tag: "ENG", ideology: "democratic" }, { tag: "ITA", ideology: "fascist" }],
};
const states = [
  { id: 1, name: "Berlin", owner: "GER", manpower: 5e6, civ: 5, mil: 5, infra: 4, category: "city" },
  { id: 2, name: "Wien", owner: "AUS", manpower: 2e6, civ: 2, mil: 1, infra: 3, category: "city" },
  { id: 3, name: "Tirol", owner: "AUS", manpower: 5e5, civ: 0, mil: 0, infra: 2, category: "rural" },
  { id: 4, name: "Warszawa", owner: "POL", manpower: 3e6, civ: 2, mil: 1, infra: 2, category: "city" },
  { id: 5, name: "London", owner: "ENG", manpower: 8e6, civ: 9, mil: 3, infra: 5, category: "metropolis" },
  { id: 6, name: "Roma", owner: "ITA", manpower: 4e6, civ: 3, mil: 3, infra: 3, category: "city" },
];
const events = {
  ger_ev_anschluss: { id: "ger_ev_anschluss", title: "Union with Germany?", text: "Berlin demands union.", picture: "f-map", receiver: "AUS",
    options: [{ text: "Accept union", ai: 100, actions: [{ type: "annex", by: "FROM", target: "ROOT" }] }, { text: "Resist", ai: 0, actions: [{ type: "war", by: "FROM", target: "ROOT" }] }] },
  ger_ev_generals: { id: "ger_ev_generals", title: "Generals warn against war", text: "...", picture: "f-soldier", receiver: "GER",
    options: [{ text: "Overrule them", ai: 50, modifiers: { stability: -0.05 } }, { text: "Listen", ai: 50, reward: { mil: 1 } }] },
};
const data = { trees: { GER: [], GENERIC: [] }, ai: {}, spirits: {}, events };
const fresh = (player = 3) => createGame({ map, states: states.map(s => ({ ...s })), start: START, player, focusData: data });
const T = (g, tag) => g.nations.find(n => n.tag === tag).id;

// factions and guarantees; a war pulls in the faction and the guarantors
const g = fresh();
const log = []; g.onDiplomacy(e => log.push(e.type));
g.doAction({ type: "faction_create", name: "Axis Pact" }, { root: T(g, "GER") });
g.doAction({ type: "faction_join", target: "GER" }, { root: T(g, "ITA") });
assert.deepStrictEqual(g.factionOf(T(g, "ITA")).members, [T(g, "GER"), T(g, "ITA")]);
g.doAction({ type: "guarantee", target: "POL" }, { root: T(g, "ENG") });
g.doAction({ type: "claim", target: "POL", states: ["Warszawa"] }, { root: T(g, "GER") });
assert.ok(g.claims.get(T(g, "GER")).has(4));
g.doAction({ type: "war", target: "POL" }, { root: T(g, "GER") });
assert.ok(g.atWarWith(T(g, "GER"), T(g, "POL")));
assert.ok(g.atWarWith(T(g, "ITA"), T(g, "POL")), "the faction joins");
assert.ok(g.atWarWith(T(g, "GER"), T(g, "ENG")), "the guarantor joins");
assert.ok(!g.atWarWith(T(g, "GER"), T(g, "AUS")));
assert.deepStrictEqual(log, ["faction", "faction", "guarantee", "claim", "war"]);

// an event to a computer nation: it answers (Austria accepts) and the annexation moves states
const moved = []; g.onOwners((list, to) => moved.push(...list.map(s => s.name + ">" + to)));
g.doAction({ type: "event", event: "ger_ev_anschluss", target: "AUS" }, { root: T(g, "GER") });
assert.deepStrictEqual(g.nations[T(g, "GER")].states.map(s => s.name).sort(), ["Berlin", "Tirol", "Wien"]);
assert.strictEqual(g.nations[T(g, "AUS")].states.length, 0);
assert.deepStrictEqual(moved.sort(), ["Tirol>0", "Wien>0"]);
assert.strictEqual(g.resources(T(g, "GER")).civ, 7, "Austria's industry counts for Germany now");

// an event for the player waits on screen; the answer applies its effects
const p = fresh(0);
let shown = null; p.onEvent(ev => { shown = ev.id; });
p.doAction({ type: "event", event: "ger_ev_generals", target: "self" }, { root: 0 });
assert.strictEqual(shown, "ger_ev_generals");
assert.strictEqual(p.pendingEvents.length, 1);
// it survives a save
const back = loadGame(p.serialize(), { map, states: states.map(s => ({ ...s })), starts: { 1936: START }, focusData: data }).game;
assert.strictEqual(back.pendingEvents.length, 1);
const mil0 = p.resources(0).mil;
p.answerEvent(1);
assert.strictEqual(p.resources(0).mil, mil0 + 1);
assert.strictEqual(p.pendingEvents.length, 0);

// saving keeps owners, factions, wars, guarantees, claims, subjects
g.doAction({ type: "puppet", target: "POL" }, { root: T(g, "GER") });
const g2 = loadGame(g.serialize(), { map, states: states.map(s => ({ ...s })), starts: { 1936: START }, focusData: data }).game;
assert.strictEqual(g2.nations[T(g2, "AUS")].states.length, 0);
assert.ok(g2.atWarWith(T(g2, "GER"), T(g2, "ENG")));
assert.strictEqual(g2.factionOf(T(g2, "ITA")).name, "Axis Pact");
assert.ok(g2.guarantees.get(T(g2, "ENG")).has(T(g2, "POL")));
assert.strictEqual(g2.nations[T(g2, "POL")].overlord, T(g2, "GER"));
// a computer nation at war mobilises
const w = fresh(3);
w.doAction({ type: "war", target: "POL" }, { root: T(w, "GER") });
for (let d = 0; d < 400; d++) w.clock.advanceHours(24);
assert.ok(["war", "total"].includes(w.nations[T(w, "POL")].laws.economy), "at war, the AI moves to a war economy");
console.log("all tests passed (diplomacy, events)");
// a change of government leaves a faction led by another ideology
{
  const h = fresh(3);
  h.doAction({ type: "faction_create", name: "Axis Pact" }, { root: T(h, "GER") });
  h.doAction({ type: "faction_join", target: "GER" }, { root: T(h, "ITA") });
  const evs = { ...events, ita_ev_rev: { id: "ita_ev_rev", title: "Revolution", text: "...", receiver: "ITA", options: [{ text: "Red flag", ai: 100, reward: { ideology: "communist" } }] } };
  const h2 = createGame({ map, states: states.map(s => ({ ...s })), start: START, player: 3, focusData: { ...data, events: evs } });
  h2.doAction({ type: "faction_create", name: "Axis Pact" }, { root: T(h2, "GER") });
  h2.doAction({ type: "faction_join", target: "GER" }, { root: T(h2, "ITA") });
  h2.doAction({ type: "event", event: "ita_ev_rev", target: "self" }, { root: T(h2, "ITA") });
  assert.strictEqual(h2.nations[T(h2, "ITA")].ideology, "communist");
  assert.strictEqual(h2.factionOf(T(h2, "ITA")), null, "communist Italy leaves the fascist pact");
  console.log("ideology change leaves faction ok");
}
// a proclaimed new name (focus/event reward) - kept by saves
{
  const evs = { ...events, ger_ev_reich: { id: "ger_ev_reich", title: "A new Reich", text: "...", receiver: "GER", options: [{ text: "Proclaim it", ai: 100, reward: { rename: { name: "Greater German Reich", short: "Greater Germany" } } }] } };
  const r = createGame({ map, states: states.map(s => ({ ...s })), start: START, player: 3, focusData: { ...data, events: evs } });
  const seen = []; r.onDiplomacy(e => seen.push(e.type));
  r.doAction({ type: "event", event: "ger_ev_reich", target: "self" }, { root: T(r, "GER") });
  assert.strictEqual(r.nations[T(r, "GER")].fullName, "Greater German Reich");
  assert.ok(seen.includes("rename"));
  const rb = loadGame(r.serialize(), { map, states: states.map(s => ({ ...s })), starts: { 1936: START }, focusData: { ...data, events: evs } }).game;
  assert.strictEqual(rb.nations[T(rb, "GER")].mapName, "Greater Germany");
  console.log("rename ok");
}
