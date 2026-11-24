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
console.log("historical AI tests passed");
