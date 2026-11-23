// Diplomacy rules (src/game/diplomacy.js): opinions, proposals and their odds, persuasion by letter, treaties,
// war goals and declarations, letters from the computer, saves. The envoy model is not needed here.
// Run: node tests/diplomacy2.test.js
const assert = require("assert");
const { createGame, loadGame } = require("../src/game/game.js");
const START = require("../src/game/start1936.js");

const map = {
  nations: [["Germany", "#555", "GER"], ["Hungary", "#7a5", "HUN"], ["Czechoslovakia", "#57a", "CZE"], ["France", "#36c", "FRA"], ["Italy", "#3a3", "ITA"]],
  info: [{ tag: "GER", ideology: "fascist", stability: 0.7, capital: 1 }, { tag: "HUN", ideology: "nonaligned", capital: 3 }, { tag: "CZE", ideology: "democratic", capital: 4 },
    { tag: "FRA", ideology: "democratic", capital: 5 }, { tag: "ITA", ideology: "fascist", capital: 6 }],
};
const states = [
  { id: 1, name: "Brandenburg", owner: "GER", manpower: 9e6, civ: 9, mil: 9, infra: 4, vp: [[1, 30]] },
  { id: 2, name: "Bavaria", owner: "GER", manpower: 7e6, civ: 6, mil: 6, infra: 4 },
  { id: 3, name: "Pest", owner: "HUN", manpower: 3e6, civ: 2, mil: 1, infra: 3, vp: [[2, 20]] },
  { id: 4, name: "Bohemia", owner: "CZE", manpower: 4e6, civ: 4, mil: 3, infra: 3, vp: [[3, 20]] },
  { id: 5, name: "Ile de France", owner: "FRA", manpower: 9e6, civ: 9, mil: 4, infra: 4, vp: [[4, 30]] },
  { id: 6, name: "Lazio", owner: "ITA", manpower: 5e6, civ: 4, mil: 3, infra: 4, vp: [[5, 30]] },
  { id: 7, name: "Sudetenland", owner: "CZE", manpower: 2e6, civ: 2, mil: 1, infra: 3 },
];
// Bavaria - Bohemia/Sudetenland - Pest; France next to Brandenburg; Italy next to Bavaria
const links = [[1, 2], [2, 4], [2, 7], [4, 7], [4, 3], [1, 5], [2, 6]];
const adj = Array.from({ length: 8 }, () => []);
for (const [a, b] of links) { adj[a].push(b); adj[b].push(a); }
const graph = { adj, sea: Array.from({ length: 8 }, () => []), coast: [], centre: Array.from({ length: 8 }, (_, i) => [i * 40, 0]), dist: () => 200, size: 7 };
const oob = { GER: [["infantry_art", 12]], HUN: [["infantry", 2]], CZE: [["infantry", 3]], FRA: [["infantry_art", 8]], ITA: [["infantry", 5]] };
const make = (player = 0) => createGame({ map, states, start: { ...START, oob }, player, graph, seed: 9 });
const [GER, HUN, CZE, FRA, ITA] = [0, 1, 2, 3, 4];

// ---- opinions come with reasons ----
const g = make(), D = g.diplomacy;
assert.ok(D.opinion(ITA, GER) > 0, "fascist Italy likes fascist Germany");
assert.ok(D.opinion(FRA, GER) < -20, "France distrusts Germany (old grudges, rival ideology)");
assert.ok(D.opinionParts(FRA, GER).some(([t]) => t === "Old grudges"));

// ---- proposals: a score, its reasons, and a lean ----
assert.strictEqual(D.assess("alliance", GER, ITA).lean, "ACCEPT");
assert.strictEqual(D.assess("alliance", GER, FRA).lean, "REFUSE", "France won't ally with the Reich");
assert.ok(D.assess("alliance", GER, FRA).reasons.some(([t]) => t === "Democracies shun dictatorships"));
const nap = D.assess("nap", GER, HUN);
assert.ok(["UNDECIDED", "ACCEPT"].includes(nap.lean));
assert.ok(!D.assess("peace", GER, FRA).allowed, "no peace without a war");
assert.ok(!D.assess("cede", GER, CZE).allowed, "no ultimatum without a claim");

// ---- persuasion: letters are judged against what the reader cares about ----
const trianon = D.persuade(HUN, GER, "Join us and Trianon will be undone. Your lost lands will come home.");
assert.ok(trianon.score >= 12 && trianon.mood === "WARM", "Hungary hears its lost lands: " + JSON.stringify(trianon));
const curt = D.persuade(HUN, GER, "Join us.");
assert.ok(curt.score < 0, "a curt letter does nothing for you");
const threat = D.persuade(HUN, GER, "Sign, or you will regret it. We will crush you.");
assert.ok(threat.score <= -15 && threat.mood === "HOSTILE", "threats offend");
assert.ok(D.persuade(FRA, GER, "Your decadent democracy will fall.").notes.some(([t]) => t === "Scorns their way of government"));
assert.ok(D.interests(HUN).some(([l]) => /Trianon/.test(l)), "the dossier can tell the player what Hungary cares about");

// ---- treaties are carried out ----
D.carryOut({ type: "nap", from: GER, to: HUN, cost: 0 });
assert.ok(D.hasNap(GER, HUN));
assert.ok(D.assess("nap", GER, HUN).allowed === false, "no second pact while one is in force");
D.carryOut({ type: "access", from: GER, to: HUN, cost: 0 });
assert.ok(D.access(HUN, GER), "Hungary lets German troops through");
D.carryOut({ type: "alliance", from: GER, to: ITA, cost: 0 });
assert.ok(g.factionOf(ITA) && g.factionOf(ITA) === g.factionOf(GER), "Italy joins Germany's alliance");

// ---- war goals: justified ones cost nothing at home, unjustified wars cost stability ----
g.player.politicalPower = 200;
const st0 = g.player.stability;
assert.ok(D.justify(GER, CZE).ok);
assert.ok(D.goalOn(GER, CZE) > 0, "justifying takes time");
for (let i = 0; i < 31; i++) g.clock.advanceHours(24);
assert.strictEqual(D.goalOn(GER, CZE), "ready");
assert.ok(D.declare(GER, CZE).ok);
assert.ok(g.atWarWith(GER, CZE));
assert.strictEqual(g.player.stability, st0, "a justified war costs no stability");
const g2 = make(), st1 = g2.player.stability;
g2.diplomacy.declare(GER, FRA);
assert.ok(g2.player.stability < st1, "an unjustified war does");

// ---- peace by letter: a white peace returns occupied land ----
assert.ok(D.assess("peace", GER, CZE).allowed);
D.carryOut({ type: "peace", from: GER, to: CZE, cost: 0 });
assert.ok(!g.atWarWith(GER, CZE));

// ---- letters from the computer: an ultimatum the player can refuse ----
const p = make(HUN), PD = p.diplomacy;
p.claims.set(GER, new Set([3])); // Germany claims Pest (just for the test)
const prop = PD.proposalFor(HUN, 0.01);
assert.ok(prop && prop.from === GER && prop.type === "cede", "a strong, hungry neighbour sends an ultimatum: " + JSON.stringify(prop));
PD.answer("cede", GER, HUN, false);
assert.ok(PD.goalOn(GER, HUN) === "ready", "refusing gives them a war goal");
assert.ok(!PD.proposalFor(HUN, 0.01) || PD.proposalFor(HUN, 0.01).type !== "cede", "the same ultimatum is not sent twice");
for (let i = 0; i < 70 && !p.atWarWith(GER, HUN); i++) p.clock.advanceHours(24);
assert.ok(p.atWarWith(GER, HUN), "a refused ultimatum is followed by war");

// ---- the correspondence and treaties survive a save ----
D.log(ITA, { who: "me", text: "Greetings" }); D.log(ITA, { who: "them", text: "Welcome", verdict: "NONE", mood: "WARM" });
const { game: back } = loadGame(g.serialize(), { map, states, graph, starts: { "1936": { ...START, oob } } });
assert.ok(back.diplomacy.hasNap(GER, HUN));
assert.ok(back.diplomacy.access(HUN, GER));
assert.strictEqual(back.diplomacy.talk.get(ITA).length, 2);
console.log("diplomacy rules tests passed");
