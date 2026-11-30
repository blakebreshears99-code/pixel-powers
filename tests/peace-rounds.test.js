// Run: node --test tests/peace-rounds.test.js
// The HOI4-style conference's new rules: liberate as a subject, a new government for the beaten nation, the round's
// bids on the board (contested states with both bidders - the map's stripes), price breakdowns, the preview being the
// peace that is signed, and the same bids as multiplayer orders giving the same peace on every copy.
'use strict';
const assert = require('node:assert');
const test = require('node:test');
const { createGame } = require('../src/game/game.js');
const START = require('../src/game/start1936.js');
const LS = require('../src/game/lockstep.js');
const { createConference, GOV } = require('../src/game/peace.js');

const map = {
  nations: [["Germany", "#555", "GER"], ["Italy", "#5a5", "ITA"], ["Czechoslovakia", "#57a", "CZE"]],
  info: [{ tag: "GER", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "ITA", ideology: "fascist", stability: 0.7, capital: 2 },
    { tag: "CZE", ideology: "democratic", capital: 3 }],
};
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 9, mil: 9, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Lazio", owner: "ITA", manpower: 5e6, civ: 6, mil: 5, infra: 4, vp: [[2, 20]] },
  { id: 3, name: "Bohemia", owner: "CZE", manpower: 4e6, civ: 4, mil: 3, infra: 3, vp: [[3, 20]] },
  { id: 4, name: "Moravia", owner: "CZE", manpower: 2e6, civ: 2, mil: 2, infra: 3 },
  { id: 5, name: "Slovakia", owner: "CZE", manpower: 2e6, civ: 1, mil: 1, infra: 2 },
];
const links = [[1, 3], [2, 4], [3, 4], [4, 5], [2, 5]];
const adj = Array.from({ length: 6 }, () => []);
for (const [a, b] of links) { adj[a].push(b); adj[b].push(a); }
const graph = { adj, sea: adj.map(() => []), coast: adj.map(() => false), centre: adj.map((_, i) => [i * 40, 0]), dist: () => 200, size: 5 };
const start = { ...START, oob: { GER: [["infantry_art", 8]], ITA: [["infantry", 6]], CZE: [["infantry", 2]] }, history: [],
  releasables: [["Slovakia", "#36a79c", "SLO", ["CZE"], ["Slovakia"]]] };
const GER = 0, ITA = 1, CZE = 2;
function make(humans = [GER]) {
  const g = createGame({ map, states: states.map(s => ({ ...s })), start, player: GER, humans, graph, seed: 5 });
  g.diplomacy.declare(GER, CZE); g.diplomacy.declare(ITA, CZE);
  g.army.capitulate(CZE, g.wars[0]);
  return g;
}
const order = (g, nation, path, ...args) => LS.execOrder(g, { path, nation, args });
// play rounds, re-asking for what is not yet ours, until the peace is signed
function playOut(g, who, wanted) {
  for (let k = 0; k < 14 && g.conference; k++) {
    const P = g.conference.peace, v = P.victor(who); let left = v.wallet; const ask = [];
    for (const d of wanted) {
      const h = P.holders.get(d.state); if (h && h.victor === who && h.type === d.type) continue;
      const p = P.priceFor(who, d.state, d.type, d.ideology); if (p !== null && p <= left) { ask.push(d); left -= p; }
    }
    order(g, who, "peaceSubmit", ask); order(g, who, "peaceTurn");
  }
  if (g.conference) order(g, who, "peaceLeave");
}

test("the menu's options: each demand priced, with its breakdown multiplying out to the price", () => {
  const g = make(), o = g.peaceOptions(5);
  assert.ok(o.take && o.puppet && o.liberate && o.liberate_puppet, "Slovakia: take, puppet, liberate, liberate as a subject");
  assert.strictEqual(g.nations[o.to].tag, "SLO");
  assert.ok(o.liberate_puppet.price > o.liberate.price, "a subject costs more than a free people");
  for (const q of [o.take, o.liberate, o.liberate_puppet]) assert.ok(Math.abs(q.why.reduce((a, [, x]) => a * x, 1) - q.price) <= 1, "breakdown x = price");
  const b = g.peaceOptions(3);
  assert.strictEqual(b.liberate, null, "Bohemia has no other people to free");
  const gov = g.peaceOptions(GOV).government;
  assert.deepStrictEqual(gov.map(q => q.ideology).sort(), ["communist", "fascist", "nonaligned"], "every government but the one it has");
});

test("liberate as a subject: the freed nation answers to its liberator", () => {
  const g = make();
  const SLO = g.nations.findIndex(n => n.tag === "SLO");
  playOut(g, GER, [{ state: 5, type: "liberate_puppet" }, { state: 3, type: "take" }]);
  assert.ok(!g.conference);
  assert.strictEqual(g.states[4].owner, SLO);
  assert.strictEqual(g.nations[SLO].overlord, GER, "Slovakia is Germany's subject");
  assert.strictEqual(g.nations[SLO].ideology, "fascist");
});

test("a new government: asked for at the table, the beaten rump takes it", () => {
  const g = make();
  playOut(g, GER, [{ state: GOV, type: "government", ideology: "communist" }]);
  assert.ok(!g.conference);
  assert.strictEqual(g.nations[CZE].ideology, "communist");
  assert.ok(g.nations[CZE].states.length, "the rump remains");
});

test("the board: this round's bids, the computer's included, and a contested state with both bidders", () => {
  const g = make();
  let board = g.peaceBoard();
  for (let k = 0; k < 4 && ![...board.values()].some(b => b.bids.some(d => d.victor === ITA)); k++) { g.peaceSubmit([]); g.peaceTurn(); board = g.peaceBoard(); }
  const ai = [...board.values()].flatMap(b => b.bids).filter(d => d.victor === ITA);
  assert.ok(ai.length, "Italy's bids show before the round is settled");
  const [st] = [...board].find(([, b]) => b.bids.some(d => d.victor === ITA));
  const p = g.conference.peace.priceFor(GER, st, "take");
  assert.ok(p !== null);
  const before = g.conference.peace.turn;
  assert.ok(p <= g.conference.peace.victor(GER).wallet, "Germany can afford to bid against it");
  {
    assert.ok(g.peaceSubmit([{ state: st, type: "take" }]).ok);
    const b2 = g.peaceBoard().get(st);
    assert.ok(b2.contested, "two victors: contested");
    assert.deepStrictEqual(b2.bids.map(d => d.victor).sort(), [GER, ITA], "both bidders (two colours on the map)");
    g.peaceTurn();
    assert.strictEqual(g.conference.peace.turn, before + 1);
    assert.ok(g.conference.peace.log.some(o => o.state === st && o.outcome === "contested"), "the round's log says so");
  }
});

test("the preview is the peace that is signed", () => {
  const g = make();
  let preview = null, rounds = 0;
  while (g.conference && rounds++ < 14) {
    const P = g.conference.peace; let left = P.victor(GER).wallet; const ask = [];
    for (const i of [3, 4, 5]) { const p = P.priceFor(GER, i, "take"); if (!P.holders.get(i) && p !== null && p <= left) { ask.push({ state: i, type: "take" }); left -= p; } }
    g.peaceSubmit(ask);
    preview = g.peacePreview(); // the peace were this round the last
    g.peaceTurn();
  }
  assert.ok(!g.conference && preview);
  for (const [i, o] of preview.states) assert.strictEqual(g.states[i - 1].owner, o.owner, "preview owner of state " + i);
  assert.ok(g.states.slice(2).some(s => s.owner === GER) && g.states.slice(2).some(s => s.owner === ITA), "both victors got land");
});

test("projected leaves the conference untouched and matches a resolve", () => {
  const V = { 1: 100, 2: 60 };
  const opts = { loser: 9, states: [1, 2], value: i => V[i], cost: (v, i, t) => t === "take" ? V[i] : null, want: () => 1, victors: [{ id: 1, points: 1 }] };
  const c = createConference(opts);
  c.submit(1, [{ state: 2, type: "take" }]);
  const before = JSON.stringify(c.toSave()), proj = c.projected(id => id !== 1);
  assert.strictEqual(JSON.stringify(c.toSave()), before);
  c.resolve(id => id !== 1);
  assert.deepStrictEqual(proj, c.results());
});

test("two human victors: bids, a liberate-as-subject and a government as orders give the same peace on every copy", () => {
  const a = make([GER, ITA]), b = make([GER, ITA]);
  for (const g of [a, b]) {
    for (let k = 0; k < 14 && g.conference; k++) {
      for (const n of [GER, ITA]) {
        if (!g.conference || g.conference.peace.victor(n).done) continue;
        const P = g.conference.peace, want = n === GER ? [{ state: 5, type: "liberate_puppet" }, { state: GOV, type: "government", ideology: "fascist" }] : [{ state: 4, type: "take" }, { state: 3, type: "take" }];
        let left = P.victor(n).wallet; const ask = [];
        for (const d of want) { const h = P.holders.get(d.state); if (h && h.victor === n) continue; const p = P.priceFor(n, d.state, d.type, d.ideology); if (p !== null && p <= left) { ask.push(d); left -= p; } }
        order(g, n, "peaceSubmit", ask);
      }
      if (g.conference) { order(g, GER, "peaceTurn"); order(g, ITA, "peaceTurn"); }
    }
    for (const n of [GER, ITA]) if (g.conference) order(g, n, "peaceLeave");
    assert.ok(!g.conference);
  }
  assert.strictEqual(LS.stateHash(a), LS.stateHash(b));
});
