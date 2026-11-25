const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const start = require("../src/game/start1936.js");

const map = { nations: ["Chile", "China", "Japan", "Germany", "Poland", "United Kingdom", "France", "Soviet Union", "Ethiopia", "Italy"].map(n => [n, "#aaa"]) };
const states = map.nations.map(([owner], i) => ({ name: owner, owner, id: i + 1, civ: 2, mil: 2 }));
const day = (year, month, d) => ({ year, month, day: d, hour: 0 });
const make = (date, player = 0, aiPlayer = true) => createGame({ map, states, player, aiPlayer, seed: 7, start: { ...start, date } });
const id = (g, tag) => g.nations.find(n => n.tag === tag).id;
const advance = (g, days = 1) => g.clock.advanceHours(24 * days);
const war = (g, a, b) => g.atWarWith(id(g, a), id(g, b));

{
  const g = make(day(1937, 7, 6));
  advance(g);
  assert.ok(war(g, "JAP", "CHI"), "Japan attacks China on 7 July");
  assert.ok(!war(g, "JAP", "CHL"), "Chile never aliases China");
}
{
  const g = make(day(1936, 5, 8));
  advance(g);
  assert.strictEqual(g.nations[id(g, "ETH")].states.length, 0, "Ethiopia is annexed when represented on the map");
  const human = make(day(1936, 5, 8), 8, false);
  advance(human);
  assert.ok(human.pendingEvents.length && human.serialize(), "a human Ethiopia can save while considering the terms");
}
{
  const g = make(day(1939, 8, 22), 4, false); // the player is Poland
  advance(g);
  assert.ok(g.diplomacy.hasNap(id(g, "GER"), id(g, "SOV")));
  advance(g, 9);
  assert.ok(war(g, "GER", "POL"));
  assert.ok(!war(g, "GER", "ENG") && !war(g, "GER", "FRA"));
  const { game: loaded } = loadGame(g.serialize(), { map, states, starts: { "1936": start } });
  const declarations = [];
  loaded.onDiplomacy(e => { if (e.type === "war") declarations.push(loaded.nations[e.actor].tag); });
  advance(loaded, 2);
  assert.deepStrictEqual(declarations, ["ENG", "FRA"], "both Allies declare on 3 September and prior orders do not repeat");
  advance(loaded, 14);
  assert.ok(war(loaded, "SOV", "POL") && !war(loaded, "SOV", "ENG"), "the Soviet invasion is a separate war");
  advance(loaded, 644);
  assert.ok(war(loaded, "GER", "SOV") && !loaded.diplomacy.hasNap(id(loaded, "GER"), id(loaded, "SOV")));
}
{
  const g = make(day(1939, 8, 22), 7, false); // the player is the Soviet Union
  advance(g);
  assert.ok(!g.diplomacy.hasNap(id(g, "GER"), id(g, "SOV")));
  assert.strictEqual(g.pendingEvents[0].ev.id, "_history_molotov_ribbentrop");
  g.answerEvent(1);
  assert.ok(!g.diplomacy.hasNap(id(g, "GER"), id(g, "SOV")), "a human can refuse the pact");
  advance(g, 25);
  assert.ok(!war(g, "SOV", "POL"), "the computer does not order a player's invasion");
}
{
  const spanishMap = { nations: [["Spain", "#fec"], ["Germany", "#aaa"], ["Italy", "#dca"], ["Soviet Union", "#c33"], ["Spratly Is.", "#aaa"]] };
  const spanishStates = [
    { id: 1, name: "Madrid", owner: "Spain" }, { id: 2, name: "Navarra", owner: "Spain" },
    ...spanishMap.nations.slice(1).map(([owner], i) => ({ id: i + 3, name: owner, owner })),
  ].map(s => ({ ...s, civ: 2, mil: 2, infra: 2, manpower: 1000000 }));
  const july = { ...start, date: day(1936, 7, 16) };
  const run = aiPlayer => createGame({ map: spanishMap, states: spanishStates, player: 0, aiPlayer, start: july, seed: 7 });
  const g = run(true);
  advance(g);
  const nat = id(g, "XSP");
  assert.ok(war(g, "SPR", "XSP"));
  assert.deepStrictEqual(g.nations[0].states.map(s => s.name), ["Madrid"]);
  assert.deepStrictEqual(g.nations[nat].states.map(s => s.name), ["Navarra"]);
  assert.strictEqual(g.nations[0].ideology, "democratic");
  assert.strictEqual(g.nations[nat].ideology, "fascist");
  assert.deepStrictEqual([...g.diplomacy.treaties].map(t => t.b), [nat, nat, 0], "only the three historical donors send equipment");
  advance(g, 989); // the two-state fixture has no movement graph, so the deadline resolves the war
  assert.strictEqual(g.nations[0].ideology, "fascist");
  assert.strictEqual(g.nations[0].states.length, 2);
  assert.ok(!g.atWar(0) && !g.factionOf(0));

  const human = run(false);
  advance(human);
  const { game: restored } = loadGame(human.serialize(), { map: spanishMap, states: spanishStates, starts: { "1936": july } });
  assert.strictEqual(restored.player.tag, "SPR");
  assert.strictEqual(restored.states[1].owner, nat);
  advance(restored, 989);
  assert.ok(war(restored, "SPR", "XSP"), "a human Spain fights the civil war without a scheduled defeat");
}
{
  const g = make(day(1940, 1, 1));
  const eng = id(g, "ENG"), ger = id(g, "GER"), ita = id(g, "ITA");
  const early = g.clock.now();
  g.doAction({ type: "war", target: "GER", separate: true }, { root: eng });
  advance(g, 10);
  g.doAction({ type: "war", target: "ENG", support: "GER" }, { root: ita });
  const war = g.wars.find(w => w.attackers.has(eng) && w.defenders.has(ita));
  const joined = Date.UTC(1940, 0, 11) / 86400000;
  assert.deepStrictEqual(war.start, early);
  assert.strictEqual(war.joined[ita], joined, "late entry keeps its own preparation date");
  const { game: loaded } = loadGame(g.serialize(), { map, states, starts: { "1936": start } });
  assert.strictEqual(loaded.wars.find(w => w.id === war.id).joined[ita], joined);
}
console.log("historical AI tests passed");
