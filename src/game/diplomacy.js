// Diplomacy: what nations think of each other, treaties, war goals, and how a government weighs a proposal.
// Plain JS, no DOM. createDiplomacy(ctx) is built by createGame (game.js).
//
// Every proposal gets an honest assessment from the rules: a score and its reasons (like HOI4's acceptance
// tooltip). A clear yes or no is final. In between (UNDECIDED) the other government can be talked round:
// the diplomacy model (src/diplomat.js) reads the player's message and decides, in character.
(function (root) {
  const DAY = d => d.year * 372 + (d.month - 1) * 31 + (d.day - 1);
  const Treaty = typeof module !== "undefined" && module.exports ? require("./treaty.js") : root.PPTreaty;
  const FIRM = 25;        // |score| at or above this is a firm answer; below it, persuasion decides
  const NAP_DAYS = 730, PLAN_DAYS = 120, JUSTIFY_DAYS = 30;
  const COST = { improve: 25, justify: 50, guarantee: 15, alliance: 0, join: 0, nap: 10, access: 10, call: 10, plan: 0, demand: 25 };
  // a faction's name and colour, as its founder chooses them (the Factions map mode paints it in this colour)
  const FACTION_COLOURS = ["#3e7ce4", "#d62626", "#7a3422", "#e8ba2e", "#26b29e", "#9658d6", "#60ba40", "#f08024", "#e460b2", "#54c8e8", "#a8a838", "#e8e8e0"];
  const cleanFactionName = s => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f<>{}\[\]\`"]/g, "").replace(/\s+/g, " ").trim().slice(0, 32).trim();
  const cleanColour = c => typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c) ? c.toLowerCase() : null;
  // { name, color } for a new faction from what the player typed (only what is valid)
  function factionStyle(st) {
    if (!st || typeof st !== "object") return {};
    const name = cleanFactionName(st.name), color = cleanColour(st.color);
    return { ...name ? { name } : {}, ...color ? { color } : {} };
  }
  const IDEO_PAIR = {
    "fascist|fascist": 25, "communist|communist": 25, "democratic|democratic": 30, "nonaligned|nonaligned": 10,
    "fascist|communist": -40, "fascist|democratic": -20, "communist|democratic": -25,
  };
  const ideoScore = (a, b) => IDEO_PAIR[a + "|" + b] ?? IDEO_PAIR[b + "|" + a] ?? 0;
  // old grudges and friendships of 1936 (a's view of b)
  const HISTORY = {
    "FRA>GER": -30, "GER>FRA": -25, "POL>GER": -20, "GER>POL": -20, "POL>SOV": -35, "SOV>POL": -25, "ENG>FRA": 30, "FRA>ENG": 30,
    "USA>ENG": 25, "ENG>USA": 25, "GER>ITA": 15, "ITA>GER": 5, "JAP>CHI": -40, "CHI>JAP": -60, "SOV>GER": -30, "GER>SOV": -40,
    "ITA>FRA": -15, "FRA>ITA": -5, "ITA>ETH": -40, "ETH>ITA": -50, "HUN>ROM": -30, "ROM>HUN": -30, "HUN>CZE": -30, "CZE>HUN": -20,
    "CZE>GER": -25, "AUS>GER": -5, "GER>CZE": -20, "SOV>JAP": -30, "JAP>SOV": -30, "CHI>PRC": -40, "PRC>CHI": -40, "FIN>SOV": -40,
    "SOV>FIN": -15, "LIT>POL": -30, "POL>LIT": -15, "BUL>ROM": -15, "BUL>YUG": -15, "BUL>GRE": -15, "GRE>ITA": -15, "ALB>ITA": -20,
    "YUG>ITA": -20, "ITA>YUG": -20, "USA>JAP": -15, "JAP>USA": -15, "ENG>GER": -5, "GER>ENG": 5, "FRA>CZE": 25, "CZE>FRA": 30,
    "FRA>POL": 15, "POL>FRA": 20, "ENG>POL": 5, "SOV>CZE": 10, "MAN>JAP": 40, "JAP>MAN": 30, "SPR>ITA": 5, "POR>ENG": 25,
  };
  // what each government nurses: [label, words in a letter that touch it]
  const GRIEVANCE = {
    HUN: ["Lost lands of Trianon", ["trianon", "lost land", "lost territor", "slovakia", "transylvania", "felvid", "partium", "vojvodina", "revision", "greater hungary", "home"]],
    GER: ["Revisiting Versailles", ["versailles", "living space", "lebensraum", "danzig", "corridor", "sudeten", "rhineland", "colonies"]],
    ITA: ["A new Roman empire", ["mediterranean", "mare nostrum", "our sea", "empire", "rome", "roman", "ethiopia", "abyssinia", "africa", "nice", "corsica", "tunisia", "dalmatia"]],
    JAP: ["Japan's destiny in Asia", ["asia", "china", "manchuria", "pacific", "co prosperity", "emperor", "oil", "resources"]],
    SOV: ["The revolution's safety", ["revolution", "workers", "proletariat", "socialism", "capitalist", "encircle", "baltic", "bessarabia", "poland"]],
    FRA: ["Security against Germany", ["security", "rhine", "maginot", "alsace", "lorraine", "little entente", "collective security"]],
    ENG: ["The Empire and the balance of power", ["empire", "balance of power", "trade", "sea lanes", "navy", "india", "suez", "peace in europe"]],
    USA: ["Staying out of foreign wars", ["trade", "neutrality", "commerce", "loans", "free trade", "isolation", "hemisphere", "pacific"]],
    POL: ["Independence between two giants", ["independence", "sovereignty", "danzig", "corridor", "between", "partition", "intermarium"]],
    CZE: ["Defending the republic", ["sudeten", "fortifications", "little entente", "independence", "republic", "masaryk"]],
    ROM: ["Holding Greater Romania", ["transylvania", "bessarabia", "dobruja", "greater romania", "oil"]],
    BUL: ["Lands lost at Neuilly", ["dobruja", "macedonia", "thrace", "neuilly", "aegean", "lost land"]],
    YUG: ["Holding the kingdom together", ["unity", "dalmatia", "adriatic", "serbs", "croats", "slovenes"]],
    CHI: ["Resisting invasion", ["japan", "japanese", "unity", "invader", "manchuria", "sovereignty"]],
    FIN: ["Safety from Russia", ["russia", "russian", "soviet", "karelia", "independence"]],
    SPR: ["Order at home", ["order", "republic", "civil war", "stability"]],
    AUS: ["Austrian independence", ["independence", "anschluss", "habsburg", "vienna"]],
    LIT: ["Vilnius", ["vilnius", "vilna", "memel", "klaipeda"]],
    GRE: ["Safety in the Aegean", ["aegean", "italy", "italian", "bulgaria", "islands"]],
    TUR: ["The straits and neutrality", ["straits", "bosporus", "dardanelles", "neutrality", "hatay"]],
  };
  const DEMONYM = {
    GER: ["german", "reich", "berlin"], SOV: ["soviet", "russian", "russia", "bolshevik", "moscow", "communis"], ENG: ["british", "britain", "england", "english", "london"],
    FRA: ["french", "paris"], ITA: ["italian", "rome"], JAP: ["japanese", "tokyo"], USA: ["american", "america", "washington"], POL: ["polish", "pole", "warsaw"],
    CZE: ["czech", "prague", "czechoslovak"], ROM: ["romanian", "bucharest"], HUN: ["hungarian", "magyar", "budapest"], YUG: ["yugoslav", "serbian", "serb", "belgrade"],
    CHI: ["chinese", "nanking"], AUS: ["austrian", "vienna"], BUL: ["bulgarian", "sofia"], GRE: ["greek", "athens"], TUR: ["turkish", "turk", "ankara"], FIN: ["finnish", "finn", "helsinki"],
    LIT: ["lithuanian", "kaunas"], SPR: ["spanish", "madrid"], ETH: ["ethiopian", "abyssinia"],
  };
  const IDEO_WORDS = {
    fascist: ["Strength and national destiny", ["strength", "destiny", "glory", "order", "will", "new order", "greatness", "bold"]],
    communist: ["The workers' cause", ["workers", "revolution", "comrade", "peasants", "class", "socialis", "imperialis"]],
    democratic: ["Peace, law and liberty", ["peace", "liberty", "freedom", "democra", "law", "treaty", "league of nations", "parliament"]],
    nonaligned: ["Their independence", ["independence", "sovereignty", "neutral", "your own", "freedom of action"]],
  };
  const PROTECT = ["protect", "defend", "shield", "guarantee", "safety", "safe from", "security", "stand by you", "come to your aid", "help you"];
  const ALLY = ["together", "side by side", "alliance", "common enemy", "common danger", "against"];
  const OFFERS = ["trade", "aid", "weapons", "arms", "gold", "loans", "factories", "support", "respect your", "return your", "give you", "will be yours", "come home"];
  const RESPECT = ["honour", "honor", "respect", "great nation", "noble", "esteem", "friendship", "brother"];
  const THREATS = ["or else", "crush", "destroy", "regret", "consequences", "obey", "submit", "annihilat", "wipe", "or face", "burn", "invade you", "last chance"];
  const INSULTS = ["weak", "coward", "fool", "pathetic", "insect", "worm", "inferior", "puppet", "vermin", "rats"];
  const SCORN = { democratic: ["decadent", "corrupt democra", "weak democra"], fascist: ["fascist thug", "tyrant", "dictator"], communist: ["red plague", "bolshevik scum", "godless"], nonaligned: ["backward", "relic"] };
  const label = v => v >= 60 ? "Allied in spirit" : v >= 30 ? "Friendly" : v >= 10 ? "Cordial" : v > -10 ? "Neutral" : v > -30 ? "Cool" : v > -60 ? "Hostile" : "Bitter enemies";

  function createDiplomacy(ctx) {
    const { nations, factions, wars, guarantees, claims, doAction, joinWar, atWarWith, atWar, allies, factionOf, resources, army, clock, announce, transferStates, graph, states } = ctx;
    const playerId = () => (ctx.playerId ? ctx.playerId() : -1); // the human's nation (-1 when the computer plays everyone)
    const human = id => (ctx.isHuman ? ctx.isHuman(id) : id === playerId()); // multiplayer: any of the people's nations
    let roll = ((ctx.seed || 1) ^ 0x7ea7e5) >>> 0;
    const chance = () => { roll = (Math.imul(roll, 1664525) + 1013904223) >>> 0; return roll / 0x100000000; };
    const leaders = new Map();    // nation id -> { name, title, manner } when events (not the calendar) changed who leads
    const today = () => DAY(clock.now());
    const key = (a, b) => a + ">" + b;
    const pair = (a, b) => Math.min(a, b) + "-" + Math.max(a, b);
    const mods = new Map();      // "a>b" -> { v, why } opinion changes that fade (improve relations, talk, slights)
    const naps = new Map();      // "a-b" -> day it ends
    const access = new Set();    // "a>b": a lets b's troops through
    const goals = new Map();     // "a>b" -> { ready: day } war goal (being justified until ready)
    const plans = [];            // { a, b, target, until } joint offensives
    const talk = new Map();      // nation id -> [{ who: "me"|"them"|"sys", text, verdict, day }]  the player's correspondence
    const talkBudget = new Map(); // nation id -> opinion gained by talk this month (capped)
    const asked = new Map();      // "type:from" -> day the computer last wrote to the player with that offer
    const treaties = [];          // { id, a, b, name, signed, terms: [standing promises: noWar, demil] } written treaties in force
    let treatySeq = 1;

    // ---- strength and neighbours ----
    function power(id) {
      let p = 0;
      if (army) for (const d of army.divisions) if (d.owner === id && !d.train) { const s = army.stats(d); p += (s.soft + s.hard * 2 + s.defense * 0.3 + s.breakthrough * 0.3) * army.fillOf(d); }
      return p + resources(id).mil * 25 + resources(id).civ * 5;
    }
    const nbCache = new Map();
    function neighbours(id) {
      const n = nations[id], hit = nbCache.get(id);
      if (hit && hit.k === n.states.length) return hit.set; // (cleared whenever land changes hands: ownersChanged)
      const set = new Set();
      if (graph) for (const s of n.states) for (const j of graph.adj[s.index].concat(graph.sea[s.index])) { const o = states[j - 1] && states[j - 1].owner; if (o >= 0 && o !== id) set.add(o); }
      nbCache.set(id, { k: n.states.length, set });
      return set;
    }
    const isMajor = id => ["GER", "SOV", "ENG", "FRA", "ITA", "USA", "JAP"].includes(nations[id].tag);
    const claimsOn = (a, b) => { const c = claims.get(a); return !!c && nations[b].states.some(s => c.has(s.index)); };
    const hasNap = (a, b) => (naps.get(pair(a, b)) || 0) > today();
    const enemiesOf = id => { const s = new Set(); for (const w of wars) { if (w.attackers.has(id)) w.defenders.forEach(x => s.add(x)); if (w.defenders.has(id)) w.attackers.forEach(x => s.add(x)); } return s; };

    // ---- opinion: a's view of b, with its reasons ----
    function opinionParts(a, b) {
      const A = nations[a], B = nations[b], out = [];
      if (atWarWith(a, b)) return [["At war", -100]];
      const ide = ideoScore(A.ideology, B.ideology); if (ide) out.push([ide > 0 ? "Kindred government" : "Rival ideology", ide]);
      const h = HISTORY[key(A.tag, B.tag)]; if (h) out.push([h > 0 ? "Old friendship" : "Old grudges", h]);
      const fa = factionOf(a); if (fa && fa === factionOf(b)) out.push(["Same alliance (" + fa.name + ")", 40]);
      if (A.overlord === b || B.overlord === a) out.push(["Overlord and subject", 30]);
      if (claimsOn(b, a)) out.push(["They claim our land", -35]);
      if (claimsOn(a, b)) out.push(["We claim their land", -10]);
      if ((guarantees.get(b) || new Set()).has(a)) out.push(["They guarantee us", 25]);
      if ((guarantees.get(a) || new Set()).has(b)) out.push(["We guarantee them", 10]);
      if (hasNap(a, b)) out.push(["Non-aggression pact", 10]);
      if (treaties.some(t => (t.a === a && t.b === b) || (t.a === b && t.b === a))) out.push(["Treaty partners", 10]);
      if (access.has(key(a, b)) || access.has(key(b, a))) out.push(["Military access", 5]);
      const enA = enemiesOf(a), enB = enemiesOf(b);
      if ([...enA].some(x => enB.has(x))) out.push(["Common enemy", 25]);
      if ([...enA].some(x => allies(b).has(x) && x !== b)) out.push(["Allied with our enemies", -30]);
      const m = mods.get(key(a, b)); if (m && Math.round(m.v)) out.push([m.why || "Recent dealings", Math.round(m.v)]);
      return out;
    }
    function opinion(a, b) {
      const parts = opinionParts(a, b);
      return Math.max(-100, Math.min(100, parts.reduce((s, [, v]) => s + v, 0)));
    }
    function addOpinion(a, b, v, why) {
      const k = key(a, b), m = mods.get(k) || { v: 0, why };
      m.v = Math.max(-60, Math.min(60, m.v + v)); if (why) m.why = why; mods.set(k, m);
    }

    // ---- how a government weighs a proposal from `from` (score, reasons, firm or open) ----
    function assess(type, from, to, extra = {}) {
      const F = nations[from], T = nations[to], R = [], add = (t, v) => { if (v) R.push([t, Math.round(v)]); };
      const op = opinion(to, from);
      const pf = power(from), pt = power(to), ratio = pf / Math.max(1, pt);
      const ide = ideoScore(T.ideology, F.ideology);
      let allowed = true, why = "";
      const no = w => { allowed = false; why = why || w; };
      if (!T.states.length) no(T.name + " no longer exists");
      const cost = COST[type] || 0;
      if (cost && F.politicalPower < cost) no("Needs " + cost + " political power");
      switch (type) {
        case "alliance": case "join": {
          const theirs = factionOf(to), mine = factionOf(from);
          if (atWarWith(from, to)) no("You are at war with them");
          if (type === "alliance" && theirs && theirs === mine) no("Already allies");
          if (type === "join" && !theirs) no("They lead no alliance to join");
          if (type === "join" && mine && mine === theirs) no("Already allies");
          add("Their opinion of you", op / 2);
          add(ide >= 25 ? "Kindred government" : ide < -30 ? "Sworn ideological enemy" : ide < 0 ? "Different ideology" : "", ide >= 25 ? 15 : ide < -30 ? -50 : ide < 0 ? -20 : 0);
          if (T.ideology === "democratic" && F.ideology !== "democratic") add("Democracies shun dictatorships", -25);
          if (type === "alliance" && theirs) add("Already in the " + theirs.name, -80);
          if (type === "join" && mine) add("You are in another alliance", -60);
          const enF = enemiesOf(from), enT = enemiesOf(to);
          if ([...enF].some(x => enT.has(x))) add("Common enemy", 30);
          if (enF.size && !enT.size) { const ep = [...enF].reduce((s, x) => s + power(x), 0); add("Your wars would become theirs", -15 - 25 * Math.min(2, ep / Math.max(1, pt + pf))); }
          if (enT.size && !enF.size) add("You would join their war", 20);
          // protection: a strong friend against a feared neighbour
          const feared = [...neighbours(to)].filter(x => x !== from && opinion(to, x) < -15).reduce((m, x) => Math.max(m, power(x)), 0);
          if (feared > pt * 1.5 && pf > feared * 0.6) add("They need protection from a stronger neighbour", 20);
          if (type === "alliance") { if (isMajor(to) && !isMajor(from)) add("A great power will not follow a lesser one", -35); else if (ratio > 1.5) add("You are the stronger power", 10); }
          if (type === "join") add(ratio > 0.3 ? "You would strengthen their alliance" : "You would add little to their alliance", ratio > 0.3 ? 15 : -10);
          break;
        }
        case "nap": {
          if (atWarWith(from, to)) no("You are at war - offer peace instead");
          if (hasNap(from, to)) no("A pact is already in force");
          add("Their opinion of you", op / 3);
          add("Peace on one border", 10);
          if (ratio > 1.5) add("They fear your strength", 20);
          if (claimsOn(to, from)) add("They have designs on your land", -35);
          if (goals.has(key(to, from))) add("They are preparing war on you", -60);
          if (ide < -30) add("Ideological enemies", -15);
          break;
        }
        case "access": {
          if (atWarWith(from, to)) no("You are at war with them");
          if (access.has(key(to, from))) no("They already let your troops through");
          add("Their opinion of you", op / 2);
          add("Foreign troops on their soil", -15);
          if (factionOf(to) && factionOf(to) === factionOf(from)) add("Allies", 40);
          const enF = enemiesOf(from);
          if ([...neighbours(to)].some(x => enF.has(x))) add("It would anger your enemies next door", -25);
          break;
        }
        case "call": { // join our war against extra.target
          const X = extra.target;
          if (X === undefined || !atWarWith(from, X)) no("You are not at war with them");
          else if (atWarWith(to, X)) no("They are already at war with " + nations[X].name);
          else if (X === to) no("That makes no sense");
          if (X !== undefined && allowed) {
            add("Their opinion of you", op / 2);
            add("Their opinion of " + nations[X].name, -opinion(to, X) / 2);
            const r = pt / Math.max(1, power(X));
            add(r < 0.5 ? nations[X].name + " is far stronger" : r > 1.5 ? "They could win" : "", r < 0.5 ? -35 : r > 1.5 ? 15 : 0);
            if (neighbours(to).has(X)) add("Their border with " + nations[X].name, 10);
            if (factionOf(to) && factionOf(to) === factionOf(from)) add("Allied duty", 30);
            if (hasNap(to, X)) add("They have a pact with " + nations[X].name, -40);
          }
          break;
        }
        case "plan": { // a joint offensive against extra.target
          const X = extra.target;
          if (X === undefined || !atWarWith(to, X)) no("They are not at war with " + (X !== undefined ? nations[X].name : "that nation"));
          if (!atWarWith(from, X)) no("You are not at war with " + (X !== undefined ? nations[X].name : "that nation"));
          if (allowed) {
            add("Their opinion of you", op / 2);
            add("A shared enemy", 20);
            if (!neighbours(to).has(X)) add("They have no border to attack across", -40);
          }
          break;
        }
        case "peace": case "demand": {
          if (!atWarWith(from, to)) no("You are not at war with them");
          if (allowed) {
            const lostT = army ? army.coreShareLost(to) : 0, lostF = army ? army.coreShareLost(from) : 0;
            add("Their land under your occupation", lostT * 120);
            add("Your land under their occupation", -lostF * 120);
            add(ratio > 1.3 ? "Your armies are stronger" : ratio < 0.75 ? "Their armies are stronger" : "", ratio > 1.3 ? Math.min(25, (ratio - 1) * 15) : ratio < 0.75 ? -Math.min(30, (1 / ratio - 1) * 15) : 0);
            const warDays = wars.filter(w => (w.attackers.has(from) && w.defenders.has(to)) || (w.attackers.has(to) && w.defenders.has(from))).reduce((m, w) => Math.max(m, w.start ? today() - DAY(w.start) : 0), 0);
            add("War weariness", Math.min(20, warDays / 30));
            if (type === "demand") add("You demand the land you hold", -25);
            else add("A white peace returns all land", 0);
            add("Their opinion of you", op / 5 + 15);
          }
          break;
        }
        case "cede": { // a peacetime ultimatum: hand over the states we claim
          if (atWarWith(from, to)) no("You are at war - demand it in a peace deal");
          if (!claimsOn(from, to)) no("You have no claim on their land - justify a war goal first");
          if (allowed) {
            add(ratio > 3 ? "You are overwhelmingly stronger" : ratio > 1.5 ? "You are stronger" : "You are not strong enough to threaten", ratio > 3 ? 35 : ratio > 1.5 ? 5 : -40);
            const shield = [...guarantees].some(([g, s]) => s.has(to) && g !== from) || !!factionOf(to);
            if (shield) add("Allies or guarantors would stand by them", -45);
            add("Their opinion of you", op / 4);
            add("Giving up their land", -20);
          }
          break;
        }
        default: no("Unknown proposal");
      }
      const score = R.reduce((s, [, v]) => s + v, 0);
      const lean = !allowed ? "REFUSE" : score >= FIRM ? "ACCEPT" : score <= -FIRM ? "REFUSE" : "UNDECIDED";
      return { type, from, to, allowed, why, score, reasons: R, lean, cost };
    }

    // ---- carrying out an accepted proposal ----
    function carryOut(a, extra = {}) {
      const { type, from, to } = a, F = nations[from], T = nations[to];
      F.politicalPower -= a.cost || 0;
      switch (type) {
        case "alliance": doAction({ type: "faction_join", target: "FROM", ...factionStyle(extra.faction) }, { root: to, from }); break;
        case "join": doAction({ type: "faction_join", target: "FROM" }, { root: from, from: to }); break;
        case "nap": naps.set(pair(from, to), today() + NAP_DAYS); announce({ type: "nap", actor: from, target: to, text: F.name + " and " + T.name + " sign a non-aggression pact" }); break;
        case "access": access.add(key(to, from)); announce({ type: "access", actor: to, target: from, text: T.name + " grants military access to " + F.name }); break;
        case "call": {
          const X = extra.target;
          for (const w of wars) {
            if (w.attackers.has(from) && w.defenders.has(X)) joinWar(w, w.attackers, to);
            else if (w.defenders.has(from) && w.attackers.has(X)) joinWar(w, w.defenders, to);
          }
          announce({ type: "war", actor: to, target: X, text: T.name + " joins the war against " + nations[X].name });
          break;
        }
        case "plan": plans.push({ a: from, b: to, target: extra.target, until: today() + PLAN_DAYS }); announce({ type: "plan", actor: from, target: to, text: F.name + " and " + T.name + " agree a joint offensive against " + nations[extra.target].name }); break;
        case "peace": doAction({ type: "peace", target: "FROM" }, { root: to, from }); break;
        case "demand": {
          // the states of `to` that `from`'s side holds change hands, then peace
          const take = army ? T.states.filter(s => { const c = army.ctrlOf(s.index); return c === from || (c >= 0 && allies(from).has(c)); }) : [];
          const by = new Map(); for (const s of take) { const c = army.ctrlOf(s.index); if (!by.has(c)) by.set(c, []); by.get(c).push(s); }
          for (const [c, list] of by) { for (const s of list) if (s.core === undefined) s.core = to; transferStates(list, c); }
          doAction({ type: "peace", target: "FROM" }, { root: to, from });
          announce({ type: "peace", actor: from, target: to, text: T.name + " cedes " + take.length + " states to " + F.name + " and makes peace" });
          break;
        }
        case "cede": {
          // `from` demanded `to`'s land (player's ultimatum) - or, answered by the player, the reverse is handled by answer()
          const c = claims.get(from) || new Set(), list = T.states.filter(s => c.has(s.index));
          transferStates(list, from);
          announce({ type: "annex", actor: from, target: to, text: T.name + " gives in and hands " + list.map(s => s.name).join(", ") + " to " + F.name });
          break;
        }
      }
      addOpinion(to, from, 5, "Recent agreement");
    }
    // asking is free: a plain "no" costs nothing. Only a refused ultimatum sours things, and it is a reason for war
    function refused(a) {
      if (a.type !== "cede") return;
      goals.set(key(a.from, a.to), { ready: today() });
      addOpinion(a.to, a.from, -3, "Refused ultimatum");
    }

    // ---- the player's own moves that need no answer ----
    function improve(from, to) {
      const F = nations[from];
      if (F.politicalPower < COST.improve) return { ok: false, why: "Needs " + COST.improve + " political power" };
      if (atWarWith(from, to)) return { ok: false, why: "You are at war" };
      F.politicalPower -= COST.improve; addOpinion(to, from, 15, "Improved relations");
      return { ok: true };
    }
    function guarantee(from, to) {
      const F = nations[from];
      if (F.politicalPower < COST.guarantee) return { ok: false, why: "Needs " + COST.guarantee + " political power" };
      if ((guarantees.get(from) || new Set()).has(to)) return { ok: false, why: "Already guaranteed" };
      F.politicalPower -= COST.guarantee; doAction({ type: "guarantee", target: "FROM" }, { root: from, from: to });
      return { ok: true };
    }
    function justify(from, to) {
      const F = nations[from];
      if (F.politicalPower < COST.justify) return { ok: false, why: "Needs " + COST.justify + " political power" };
      if (goals.has(key(from, to))) return { ok: false, why: "Already " + (goals.get(key(from, to)).ready > today() ? "justifying" : "have a war goal") };
      if (atWarWith(from, to)) return { ok: false, why: "Already at war" };
      F.politicalPower -= COST.justify; goals.set(key(from, to), { ready: today() + JUSTIFY_DAYS }); raiseTension(2);
      for (const n of nations) if (n.id !== from && n.id !== to && n.states.length && (allies(to).has(n.id) || neighbours(to).has(n.id))) addOpinion(n.id, from, -5, "Warmongering");
      return { ok: true, days: JUSTIFY_DAYS };
    }
    const goalOn = (a, b) => { const g = goals.get(key(a, b)); return g ? (g.ready <= today() ? "ready" : g.ready - today()) : claimsOn(a, b) ? "ready" : 0; };
    function canDeclare(from, to) {
      if (from === to || !nations[to].states.length) return { ok: false, why: "No" };
      if (atWarWith(from, to)) return { ok: false, why: "Already at war" };
      const g = goalOn(from, to);
      const t = promiseNotToAttack(from, to);
      return { ok: true, goal: g === "ready", nap: hasNap(from, to), treaty: t ? t.name : "", stabilityHit: (g === "ready" ? 0 : 0.15) + (hasNap(from, to) ? 0.1 : 0) + (t ? 0.15 : 0) };
    }
    function declare(from, to) {
      const c = canDeclare(from, to); if (!c.ok) return c;
      const F = nations[from];
      if (c.stabilityHit) F.stability = Math.max(0, F.stability - c.stabilityHit);
      if (c.nap) { naps.delete(pair(from, to)); for (const n of nations) if (n.id !== from && n.states.length) addOpinion(n.id, from, -10, "Broke a pact"); }
      if (c.treaty) breach(from, promiseNotToAttack(from, to), "attacked " + nations[to].name, true);
      goals.delete(key(from, to));
      doAction({ type: "war", target: "FROM" }, { root: from, from: to });
      return { ok: true };
    }

    // ---- world tension (HOI4): aggression raises it, peace lowers it; it gates who may start a war ----
    let tension = 0;
    const TENSION_TO_JUSTIFY = { fascist: 0, communist: 25, nonaligned: 50, democratic: 75 };
    const AGGRESSION = { fascist: 0.35, communist: 0.2, nonaligned: 0.06, democratic: 0.02 }; // monthly odds of starting a plan
    const STRENGTH_NEEDED = { fascist: 1.3, communist: 1.5, nonaligned: 2, democratic: 2 };
    function raiseTension(v) { tension = Math.max(0, Math.min(100, tension + v)); }
    function tensionFor(aggressor, target) { // a war's weight on the world: a great power's victim counts more
      return 1 + (isMajor(target) ? 7 : 1) + ([...guarantees.values()].some(s => s.has(target)) ? 2 : 0) + (isMajor(aggressor) ? 3 : 0);
    }
    // after the world war: two blocs of opposed ideologies keep the world from relaxing (a cold war)
    function coldWarFloor() {
      if (!ctx.dateKey || ctx.dateKey() < 19450902) return 0;
      const leads = ideology => factions.some(f => f.members.length > 1 && nations[f.leader]?.states.length && nations[f.leader].ideology === ideology && isMajor(f.leader));
      return leads("communist") && (leads("democratic") || leads("fascist")) ? 30 : 0;
    }
    const landNeighbours = id => {
      const set = new Set();
      if (graph) for (const s of nations[id].states) for (const j of graph.adj[s.index]) { const o = states[j - 1] && states[j - 1].owner; if (o >= 0 && o !== id) set.add(o); }
      return set;
    };
    const sidePower = id => [...allies(id)].reduce((p, m) => p + (nations[m].states.length ? power(m) : 0), 0);
    const guarantorsOf = id => [...guarantees].filter(([g, set]) => set.has(id) && nations[g].states.length).map(([g]) => g);
    // land this nation held at the start and someone else holds now (revanchism)
    const lostTo = (a, b) => ctx.originalOwners ? nations[b].states.filter(s => ctx.originalOwners[s.index - 1] === a).length : 0;

    // ---- the computer's own wars (HOI4's ai_strategy "conquer"): pick a target, justify, declare when ready ----
    function warTarget(a) {
      const A = nations[a], need = (STRENGTH_NEEDED[A.ideology] ?? 2) * (isMajor(a) ? 1 : 1.5);
      const mine = sidePower(a);
      let best = null;
      for (const b of landNeighbours(a)) {
        const B = nations[b];
        if (!B.states.length || allies(a).has(b) || atWarWith(a, b) || hasNap(a, b) || bound(a, b)) continue;
        if (ctx.mayTarget && !ctx.mayTarget(a, b)) continue;
        if (factionOf(a) && factionOf(a) === factionOf(b)) continue;
        const theirs = sidePower(b) + guarantorsOf(b).reduce((p, g) => p + power(g), 0);
        const ratio = mine / Math.max(1, theirs);
        if (ratio < need) continue;
        let score = Math.min(ratio, 4) * 5 - opinion(a, b) / 2;
        if (claimsOn(a, b)) score += 40;
        score += Math.min(3, lostTo(a, b)) * 20;
        if (A.ideology !== B.ideology) score += A.ideology === "fascist" ? 15 : A.ideology === "communist" ? 10 : 0;
        if (A.ideology === "democratic" && !(B.ideology === "fascist" || B.ideology === "communist")) continue; // democracies only fight dictatorships
        if (atWar(b)) score += 10; // already busy elsewhere
        if (score >= 20 && (!best || score > best.score)) best = { b, score };
      }
      return best;
    }
    function warPlanner() {
      if (!ctx.canPlanWar) return;
      for (const A of nations) {
        const a = A.id;
        if (!A.states.length || A.overlord !== undefined || !ctx.canPlanWar(a) || atWar(a)) continue;
        // small countries rarely start wars, and only dictatorships do (HOI4's minors mostly follow the great powers)
        const minor = !isMajor(a);
        if (minor && !["fascist", "communist"].includes(A.ideology)) continue;
        const pending = [...goals].find(([k, g]) => k.startsWith(a + ">") && !g.ultimatum);
        if (pending) {
          const b = +pending[0].split(">")[1];
          if (pending[1].ready > today()) continue; // still justifying
          const t = warTarget(a);
          if (!t || t.b !== b) { if (pending[1].ready + 180 < today()) goals.delete(pending[0]); continue; } // no longer wise: let it lapse
          declare(a, b);
          continue;
        }
        if (tension < (TENSION_TO_JUSTIFY[A.ideology] ?? 50) || chance() >= (AGGRESSION[A.ideology] ?? 0.05) * (minor ? 0.25 : 1)) continue;
        const t = warTarget(a);
        if (t && A.politicalPower >= COST.justify) justify(a, t.b);
      }
    }
    // threatened countries look for protectors: democracies guarantee the victims of a dictatorship's war goal,
    // and a small country in danger joins the side of a great power that dislikes its enemy
    function reactions() {
      if (tension < 30) return;
      for (const [k, g] of goals) {
        if (g.ultimatum) continue;
        const [a, b] = k.split(">").map(Number), A = nations[a], B = nations[b];
        if (!A.states.length || !B.states.length || isMajor(b) || !["fascist", "communist"].includes(A.ideology)) continue;
        for (const G of nations) {
          const gId = G.id;
          if (gId === b || gId === a || human(gId) || !isMajor(gId) || !G.states.length || G.ideology !== "democratic") continue;
          if ((guarantees.get(gId) || new Set()).has(b) || opinion(gId, b) < -20 || chance() > 0.3) continue;
          guarantee(gId, b); // (announced by the guarantee itself; refused without the political power)
        }
        if (!human(b) && !factionOf(b) && tension >= 40 && chance() < 0.25) {
          const lead = factions.filter(f => nations[f.leader]?.states.length && f.leader !== a && !allies(a).has(f.leader) && opinion(f.leader, a) < 0 && opinion(f.leader, b) >= 0)
            .sort((x, y) => power(y.leader) - power(x.leader))[0];
          if (lead) doAction({ type: "faction_join", target: "FROM" }, { root: b, from: lead.leader });
        }
      }
    }

    // ---- the computer: avoid attacking pact partners; plans shape its fronts ----
    const planTargets = id => plans.filter(p => (p.a === id || p.b === id) && p.until > today()).map(p => p.target);
    function monthly() {
      tension = Math.max(coldWarFloor(), tension * (wars.some(w => [...w.attackers, ...w.defenders].some(isMajor)) ? 0.98 : 0.94));
      warPlanner();
      reactions();
      ultimatums();
      for (const [k, m] of mods) { m.v *= 0.85; if (Math.abs(m.v) < 0.5) mods.delete(k); }
      talkBudget.clear();
      for (const [k, until] of naps) if (until <= today()) naps.delete(k);
      for (let i = plans.length - 1; i >= 0; i--) if (plans[i].until <= today()) plans.splice(i, 1);
      policeTreaties();
      temptations();
      politics();
    }

    // ---- written treaties: terms read from a letter, weighed, signed, kept (or broken) ----
    function readLetter(from, to, text) { return Treaty ? Treaty.readTreaty(text, { me: from, them: to, nations, states }) : { terms: [], unread: [] }; }
    const describeTerm = t => (Treaty ? Treaty.describe(t, nations, states) : t.type);
    const stateWorth = s => 8 + (s.civ || 0) * 4 + (s.mil || 0) * 5 + (s.vp || []).reduce((a, [, v]) => a + v, 0) * 0.4;
    const ARMS_WORTH = { infantry_equipment: 0.01, artillery: 0.15, light_tank: 0.4, medium_tank: 0.6, truck: 0.05, anti_tank: 0.12, anti_air: 0.12, fighter: 0.5, cas: 0.5, bomber: 0.7 };
    const stockOf = (id, fam) => Object.entries(nations[id].stockpile || {}).reduce((a, [k, v]) => a + (k.replace(/_\d+$/, "") === fam ? v : 0), 0);
    // how `to` weighs a treaty `from` proposes: one score, its reasons, a lean - like any other proposal
    function assessTreaty(from, to, terms) {
      const R = [], add = (t, v) => { if (v) R.push([t, Math.round(v)]); };
      let allowed = true, why = "";
      const no = w => { allowed = false; why = why || w; };
      const T = nations[to], op = opinion(to, from), ratio = power(from) / Math.max(1, power(to));
      if (!terms.length) no("No terms the courts could hold anyone to");
      if (atWarWith(from, to)) no("You are at war - make peace first");
      if (!T.states.length) no(T.name + " no longer exists");
      const part = (type, drop) => { const a = assess(type, from, to); if (!a.allowed) no(a.why); return a.reasons.filter(([t]) => t !== drop).reduce((s, [, v]) => s + v, 0); };
      add("Their opinion of you", op / 3);
      for (const t of terms) {
        const mine = t.by === to, other = t.by === to ? from : to; // `mine`: a promise or gift from the reader
        switch (t.type) {
          case "cede": {
            const list = t.states.map(i => states[i - 1]).filter(Boolean);
            if (list.some(s => s.owner !== t.by)) no("Some of that land has changed hands");
            const w = list.reduce((a, s) => a + stateWorth(s), 0);
            if (mine) { add("Giving up " + list.map(s => s.name).join(", "), -w - 15); if (ratio > 3) add("Your overwhelming strength", 12); }
            else { add("Gaining " + list.map(s => s.name).join(", "), w * 0.8); const c = claims.get(to); if (c && list.some(s => c.has(s.index))) add("Land they have long claimed", 15); }
            break;
          }
          case "nap": if (hasNap(from, to)) no("A pact is already in force"); else add("Non-aggression", part("nap", "Their opinion of you")); break;
          case "alliance": add("Alliance", part("alliance", "Their opinion of you")); break;
          case "access": if (mine) add("Your troops on their soil", part("access", "Their opinion of you")); else add("Passage for their troops", 5); break;
          case "noWar": {
            const X = t.target, xo = opinion(to, X);
            if (!nations[X] || !nations[X].states.length) { no("No such country"); break; }
            if (mine) {
              if (atWarWith(to, X)) no("They are at war with " + nations[X].name);
              else if (X === from) add("A promise not to attack you", 5 - (claimsOn(to, from) ? 30 : 0) - (goals.has(key(to, from)) ? 40 : 0));
              else add("Their hands tied over " + nations[X].name, claimsOn(to, X) ? -35 : goals.has(key(to, X)) ? -50 : xo < -30 ? -15 : -3);
            } else if (X === to) add("Your promise not to attack them", 8 + (ratio > 1.5 ? 10 : 0) + (ratio > 3 ? 7 : 0)); // worth more from the strong, but only a promise
            else add(xo > 20 || allies(to).has(X) ? "You spare their friend " + nations[X].name : xo < -30 ? "You spare their rival " + nations[X].name : "", xo > 20 || allies(to).has(X) ? 12 : xo < -30 ? -8 : 0);
            break;
          }
          case "guarantee": {
            const X = t.target;
            if (mine) add(X === from ? "Bound to defend you" : "Bound to defend " + nations[X].name, -15 - (X !== from && opinion(to, X) < 0 ? 15 : 0));
            else add(X === to ? "Your protection" : opinion(to, X) > 20 ? "You protect their friend" : opinion(to, X) < -30 ? "You would shield their rival" : "", X === to ? 20 : opinion(to, X) > 20 ? 10 : opinion(to, X) < -30 ? -15 : 0);
            break;
          }
          case "demil": {
            const n = t.states.length, border = t.states.some(i => (graph ? graph.adj[i] : []).some(j => states[j - 1] && states[j - 1].owner === other));
            if (mine) add("No troops in " + t.states.map(i => states[i - 1].name).join(", "), -18 * n - (border ? 10 : 0));
            else add("You keep troops away", 10 * n + (ratio > 1.2 ? 10 : 0));
            break;
          }
          case "arms": {
            const v = Math.min(t.monthly ? 50 : 40, t.amount * (ARMS_WORTH[t.family] || 0.05) * (t.monthly ? Math.min(12, t.months || 12) * 0.5 : 1));
            if (stockOf(t.by, t.family) < t.amount) no((t.by === from ? "You don't" : "They don't") + " have " + t.amount.toLocaleString("en-GB") + " of those in stock");
            if (mine) add("Handing over arms", -v * 1.5); else add("Your arms", v);
            break;
          }
        }
      }
      const score = R.reduce((s, [, v]) => s + v, 0);
      const lean = !allowed ? "REFUSE" : score >= FIRM ? "ACCEPT" : score <= -FIRM ? "REFUSE" : "UNDECIDED";
      return { type: "treaty", from, to, allowed, why, score, reasons: R, lean, cost: 0, terms };
    }
    // the treaty is signed: what happens now happens now; the promises are kept on file
    function signTreaty(from, to, terms) {
      const cap = states[(nations[to].states.find(s => s.vp && s.vp.length) || nations[to].states[0] || {}).index - 1];
      const name = "Treaty of " + (cap ? cap.name : nations[to].name);
      const standing = [];
      for (const t of terms) {
        switch (t.type) {
          case "cede": { const list = t.states.map(i => states[i - 1]).filter(s => s && s.owner === t.by); for (const s of list) if (s.core === undefined) s.core = t.by; if (list.length) transferStates(list, t.to); break; }
          case "nap": naps.set(pair(from, to), today() + (t.months || 24) * 31); break;
          case "access": access.add(key(t.by, t.by === from ? to : from)); break;
          case "alliance": doAction({ type: "faction_join", target: "FROM" }, { root: to, from }); break;
          case "guarantee": doAction({ type: "guarantee", target: "FROM" }, { root: t.by, from: t.target }); break;
          case "arms": ship(t.by, t.by === from ? to : from, t.family, t.amount); if (t.monthly) standing.push({ ...t, until: today() + (t.months || 12) * 31 }); break;
          case "noWar": case "demil": standing.push({ ...t, until: today() + (t.months || 24) * 31 }); break;
        }
      }
      if (standing.length || terms.length > 1) treaties.push({ id: treatySeq++, a: from, b: to, name, signed: today(), terms: standing, text: terms.map(describeTerm) });
      addOpinion(to, from, 8, "Signed a treaty with us");
      announce({ type: "treaty", actor: from, target: to, text: nations[from].name + " and " + nations[to].name + " sign the " + name });
      return name;
    }
    // equipment from one stockpile to another, newest models first; returns how much went
    function ship(give, get, fam, amount) {
      const st = nations[give].stockpile, out = nations[get].stockpile;
      let left = amount;
      for (const [k, v] of Object.entries(st).filter(([k]) => k.replace(/_\d+$/, "") === fam).sort((a, b) => b[0].localeCompare(a[0]))) {
        const n = Math.min(v, left); if (n <= 0) continue; st[k] = v - n; out[k] = (out[k] || 0) + n; left -= n; if (left <= 0) break;
      }
      return amount - Math.max(0, left);
    }
    // a standing promise by `a` not to attack `b` (or a treaty pact between them)
    function promiseNotToAttack(a, b) {
      return treaties.find(t => (t.a === a || t.b === a) && t.terms.some(x => x.type === "noWar" && x.by === a && x.target === b && x.until > today())) || null;
    }
    const bound = (a, b) => !!promiseNotToAttack(a, b);
    // a treaty broken: the breaker loses face everywhere, the wronged side has a reason for war; the treaty is void
    function breach(by, t, what, declared) {
      if (!t) return;
      const wronged = t.a === by ? t.b : t.a;
      nations[by].stability = Math.max(0, nations[by].stability - (declared ? 0 : 0.15)); // a declaration already paid above
      addOpinion(wronged, by, -50, "Broke our treaty");
      for (const n of nations) if (n.id !== by && n.id !== wronged && n.states.length) addOpinion(n.id, by, -15, "Broke a treaty");
      if (!atWarWith(wronged, by)) goals.set(key(wronged, by), { ready: today() });
      const i = treaties.indexOf(t); if (i >= 0) treaties.splice(i, 1);
      announce({ type: "breach", actor: by, target: wronged, text: nations[by].name + " breaks the " + t.name + " (" + what + ")" });
    }
    // monthly: promises run out; troops where they were promised not to be break the treaty
    function policeTreaties() {
      for (let i = treaties.length - 1; i >= 0; i--) {
        const t = treaties[i];
        t.terms = t.terms.filter(x => x.until > today());
        if (!t.terms.length) { treaties.splice(i, 1); continue; }
        if (!army) continue;
        // this month's shipments (what is in stock goes; a missed one is noticed)
        for (const x of t.terms) if (x.type === "arms" && x.monthly) {
          const get = x.by === t.a ? t.b : t.a, sent = ship(x.by, get, x.family, x.amount);
          if (sent < x.amount * 0.5) addOpinion(get, x.by, -5, "Missed a shipment");
        }
        for (const x of t.terms) if (x.type === "demil") {
          const zone = new Set(x.states);
          if (army.divisions.some(d => d.owner === x.by && !d.train && zone.has(army.stateOf(d.prov)))) { breach(x.by, t, "troops in " + x.states.map(s => states[s - 1].name).join(", ")); break; }
        }
      }
    }
    const treatiesOf = id => treaties.filter(t => t.a === id || t.b === id);

    // ---- governments that break their word: when a promise stands between them and a war they want ----
    function temptations() {
      for (const t of [...treaties]) for (const x of t.terms) {
        if (x.type !== "noWar" || human(x.by) || x.until <= today()) continue;
        const a = x.by, b = x.target, A = nations[a];
        if (!A.states.length || !nations[b].states.length || atWarWith(a, b)) continue;
        const want = goalOn(a, b) === "ready" || claimsOn(a, b);
        if (!want || power(a) < power(b) * 1.8) continue;
        const odds = A.ideology === "fascist" || A.ideology === "communist" ? 0.12 : 0.01;
        if (chance() >= odds) continue;
        // half the time they explain themselves first; the other half the troops simply cross
        if (human(b) && chance() < 0.5) announce({ type: "letter", actor: a, target: b, purpose: "telling them plainly that you are tearing up the " + t.name + " and why: you no longer consider yourself bound by it, and your armies are marching", text: nations[a].name + " repudiates the " + t.name });
        breach(a, t, "attacked " + nations[b].name);
        doAction({ type: "war", target: "FROM" }, { root: a, from: b });
        break;
      }
    }

    // ---- other governments notice your laws: rearming worries some and pleases others ----
    const RISE = { conscription: ["extensive", "service", "adults", "scraping"], economy: ["partial", "war", "total"], trade: ["closed"] };
    const FALL = { conscription: ["volunteer", "disarmed"], economy: ["civilian"] };
    function lawChanged(n, cat, law) {
      if (!law || !human(n.id)) return;
      const up = (RISE[cat] || []).includes(law.key), down = (FALL[cat] || []).includes(law.key);
      if (!up && !down) return;
      const watchers = nations.filter(x => x.id !== n.id && x.states.length && (isMajor(x.id) || neighbours(n.id).has(x.id)));
      for (const x of watchers) {
        const kin = x.ideology === n.ideology && x.ideology !== "democratic", fear = neighbours(n.id).has(x.id) && power(n.id) > power(x.id);
        if (up) addOpinion(x.id, n.id, kin ? 3 : x.ideology === "democratic" || fear ? -4 : 0, kin ? "Strong like us" : "Rearming");
        else addOpinion(x.id, n.id, x.ideology === "democratic" ? 3 : 0, "Peaceful policy");
      }
      // at most two letters: a friend's and a worried one
      const what = law.name + " (" + cat + ")";
      const friend = watchers.filter(x => opinion(x.id, n.id) > 10).sort((a, b) => opinion(b.id, n.id) - opinion(a.id, n.id))[0];
      const worried = watchers.filter(x => x !== friend && (x.ideology === "democratic" || neighbours(n.id).has(x.id)) && opinion(x.id, n.id) < 20).sort((a, b) => power(b.id) - power(a.id))[0];
      if (up && friend) announce({ type: "letter", actor: friend.id, target: n.id, purpose: "congratulating them, as a friend, on adopting " + what + " - a sign of strength", text: friend.name + " writes about our " + law.name });
      if (up && worried) announce({ type: "letter", actor: worried.id, target: n.id, purpose: "expressing your concern that they have adopted " + what + ", and asking what they intend by it", text: worried.name + " writes, concerned by our " + law.name });
      if (down && worried) announce({ type: "letter", actor: worried.id, target: n.id, purpose: "welcoming their move to " + what + " as a step toward peace", text: worried.name + " welcomes our " + law.name });
    }

    // ---- who leads: the calendar, unless events made a change (a war, a defeat, an election) ----
    const ym = () => { const d = clock.now(); return d.year * 100 + d.month; };
    function setLeader(id, L, why) {
      const cur = leaders.get(id);
      if (cur && cur.name === L.name) return;
      leaders.set(id, L);
      announce({ type: "leader", actor: id, target: id, text: L.name + " becomes " + L.title + " of " + nations[id].name + (why ? " " + why : "") });
    }
    function politics() {
      const d = clock.now(), byTag = t => nations.find(n => n.tag === t && n.states.length);
      const ENG = byTag("ENG"), FRA = byTag("FRA"), USA = byTag("USA");
      // Britain: when appeasement fails - Britain at war with a great dictatorship, or a nation it guaranteed attacked
      if (ENG && ENG.ideology === "democratic" && ym() >= 193705 && ym() < 194005 && !leaders.has(ENG.id)) {
        const g = guarantees.get(ENG.id) || new Set();
        const failed = [...enemiesOf(ENG.id)].some(x => isMajor(x) && nations[x].ideology !== "democratic") || [...g].some(x => [...enemiesOf(x)].some(y => nations[y].ideology === "fascist"));
        if (failed) { setLeader(ENG.id, { name: "Winston Churchill", title: "Prime Minister", manner: "vivid, defiant and eloquent; relishes a fine phrase and never yields" }, "as appeasement collapses"); ENG.stability = Math.min(1, ENG.stability + 0.05); }
      }
      // France: a lost war brings the old marshal
      if (FRA && army && atWar(FRA.id) && army.coreShareLost(FRA.id) > 0.25 && !(leaders.get(FRA.id) || {}).name?.includes("Pétain"))
        setLeader(FRA.id, { name: "Philippe Pétain", title: "Head of the French State", manner: "old, stiff and fatherly; seeks an armistice" }, "as the front collapses");
      // elections in November: a discontented democracy turns its government out
      if (d.month === 11 && d.day === 1) {
        if (USA && USA.ideology === "democratic" && d.year === 1940 && USA.stability < 0.4) setLeader(USA.id, { name: "Wendell Willkie", title: "President", manner: "a plain-spoken businessman, new to office; keen to prove himself" }, "after the election");
        if (ENG && ENG.ideology === "democratic" && d.year % 4 === 1 && !atWar(ENG.id) && ENG.stability < 0.35) setLeader(ENG.id, { name: "Clement Attlee", title: "Prime Minister", manner: "terse, modest and reforming" }, "after the election");
        for (const n of nations) {
          if (n.ideology !== "democratic" || !n.states.length || [ENG, FRA, USA].includes(n) || (d.year - 1936) % 4 !== n.id % 4) continue;
          if (n.stability < 0.3) setLeader(n.id, { name: "the new Prime Minister of " + n.name, title: "Prime Minister", manner: "new to office, cautious and eager to steady the country", generic: true }, "after the government falls");
        }
      }
      // a change of government (ideology) ends an elected leader's term
      for (const [id] of leaders) if (nations[id].ideology !== "democratic") leaders.delete(id);
    }
    const leaderOf = id => leaders.get(id) || null;

    // ---- persuasion: a letter is judged against what its reader cares about ----
    // what a government cares about: [label, [words that touch it]] - shown to the player as a hint
    function interests(id) {
      const n = nations[id], out = [];
      const g = GRIEVANCE[n.tag]; if (g) out.push(g);
      const fearList = [...neighbours(id)].filter(x => opinion(id, x) < -15 && power(x) > power(id) * 0.8).sort((a, b) => power(b) - power(a)).slice(0, 3);
      for (const x of fearList) out.push(["Fear of " + nations[x].name, namesOf(x)]);
      for (const x of enemiesOf(id)) if (nations[x].states.length) out.push(["The war with " + nations[x].name, namesOf(x)]);
      const c = claims.get(id);
      if (c && c.size) { const names = [...c].map(i => states[i - 1]).filter(s => s && s.owner !== id).map(s => s.name.toLowerCase()); if (names.length) out.push(["Their claims: " + names.slice(0, 3).join(", "), names]); }
      const iw = IDEO_WORDS[n.ideology]; if (iw) out.push(iw);
      return out;
    }
    function namesOf(x) { const n = nations[x]; return [n.name.toLowerCase(), ...(DEMONYM[n.tag] || [])]; }
    // returns { score, notes: [[text, value]] } in about -30..+30
    function persuade(to, from, text) {
      const t = " " + String(text || "").toLowerCase().replace(/[^a-zÀ-ɏ' ]+/g, " ") + " ";
      const has = w => t.includes(" " + w) ;
      const notes = []; let score = 0;
      const add = (why, v) => { notes.push([why, v]); score += v; };
      if (t.trim().length < 25) add("A curt letter", -3);
      let hit = 0;
      for (const [label, words] of interests(to)) {
        if (words.some(has)) {
          const kind = /^Fear of|^The war/.test(label) ? "fear" : IDEO_WORDS[nations[to].ideology] && IDEO_WORDS[nations[to].ideology][0] === label ? "ideology" : "aim";
          const v = kind === "fear" ? (PROTECT.some(has) || ALLY.some(has) ? 14 : 7) : kind === "aim" ? 14 : 5;
          if (hit < 3) add("Speaks to " + label.charAt(0).toLowerCase() + label.slice(1), v); hit++;
        }
      }
      const assure = PROTECT.concat(OFFERS).filter(has).length; if (assure) add("Offers assurances", Math.min(8, assure * 4));
      if (RESPECT.some(has)) add("Respectful", 3);
      const threats = THREATS.filter(has).length; if (threats) add("Threatening", -15 * Math.min(2, threats));
      if (INSULTS.some(has)) add("Insulting", -10);
      const scorn = SCORN[nations[to].ideology] || []; if (scorn.some(has)) add("Scorns their way of government", -12);
      score = Math.max(-30, Math.min(30, score));
      const mood = score >= 12 ? "WARM" : score >= 0 ? "NEUTRAL" : score >= -12 ? "COLD" : "HOSTILE";
      return { score, notes, mood };
    }

    // ---- the computer writes to the player: at most one letter a month ----
    // returns { type, from, extra } or null; `roll` is a 0..1 random number
    function proposalFor(player, roll) {
      if (roll > 0.35) return null;
      const P = nations[player]; if (!P.states.length) return null;
      const cands = [];
      for (const n of nations) {
        const x = n.id;
        if (x === player || !n.states.length || atWarWith(x, player)) continue;
        const op = opinion(x, player), fx = factionOf(x), fp = factionOf(player);
        // an alliance: real friends with a common enemy (or a strong neighbour they fear)
        // only those it matters to: neighbours, great powers, or nations facing the same enemy
        const enP = enemiesOf(player), shared = [...enemiesOf(x)].some(e => enP.has(e)) || [...neighbours(player)].some(e => opinion(player, e) < -30 && opinion(x, e) < -30);
        const relevant = neighbours(player).has(x) || isMajor(x) || shared;
        if (op >= 30 && relevant && !(fx && fx === fp) && (!fx || fx.leader === x) && !fp) {
          const a = assess("alliance", player, x); // would they say yes if asked? then they may ask themselves
          if (a.allowed && a.lean === "ACCEPT") cands.push({ type: "alliance", from: x, w: op });
        }
        // a pact: a neighbour that fears the player's strength
        if (op > -20 && op < 40 && neighbours(player).has(x) && !hasNap(x, player) && power(player) > power(x) * 1.5) cands.push({ type: "nap", from: x, w: 15 });
        // an ultimatum: a much stronger, hungry neighbour with claims on the player's land
        if (claimsOn(x, player) && power(x) > power(player) * 3 && n.ideology !== "democratic" && !goals.has(key(x, player))) cands.push({ type: "cede", from: x, w: 25 });
      }
      for (let i = cands.length - 1; i >= 0; i--) if ((asked.get(cands[i].type + ":" + cands[i].from) || -1e9) > today() - 365) cands.splice(i, 1); // not again within a year
      if (!cands.length) return null;
      cands.sort((a, b) => b.w - a.w);
      const c = cands[Math.floor(roll / 0.35 * Math.min(3, cands.length))] || cands[0];
      asked.set(c.type + ":" + c.from, today());
      return { type: c.type, from: c.from, extra: {} };
    }
    // the player answers a letter from the computer
    function answer(type, from, to, yes, extra = {}) {
      if (yes) {
        if (type === "alliance") doAction({ type: "faction_join", target: "FROM" }, { root: to, from });
        else carryOut({ type, from, to, cost: 0 }, extra); // a pact, or (an ultimatum given in to) the land goes
      } else {
        addOpinion(from, to, -8, "Rebuffed us");
        if (type === "cede") goals.set(key(from, to), { ready: today(), ultimatum: today() + 30 });
      }
    }
    // a rebuffed ultimatum is followed by war, if the threat was meant
    function ultimatums() {
      for (const [k, g] of goals) {
        if (!g.ultimatum || g.ultimatum > today()) continue;
        const [a, b] = k.split(">").map(Number);
        goals.delete(k);
        if (nations[a].states.length && nations[b].states.length && !atWarWith(a, b) && power(a) > power(b) * 2) doAction({ type: "war", target: "FROM" }, { root: a, from: b });
      }
    }

    // ---- the player's correspondence ----
    function log(id, entry) { const l = talk.get(id) || []; l.push({ ...entry, day: today() }); while (l.length > 24) l.shift(); talk.set(id, l); }
    // talk can warm (or chill) relations a little: at most 10 a month per nation
    function talkMood(id, playerId, mood) {
      const v = { WARM: 3, NEUTRAL: 0, COLD: -2, HOSTILE: -5 }[mood] || 0;
      const used = talkBudget.get(id) || 0;
      if (v > 0 && used >= 10) return 0;
      talkBudget.set(id, used + Math.max(0, v));
      if (v) addOpinion(id, playerId, v, v > 0 ? "Warm words" : "Harsh words");
      return v;
    }

    function toSave(exact = false) { // exact: multiplayer checkpoints (the opinions' fading must go on identically)
      return { mods: [...mods].map(([k, m]) => [k, exact ? m.v : Math.round(m.v * 10) / 10, m.why]), naps: [...naps], access: [...access], goals: [...goals].map(([k, g]) => g.ultimatum ? [k, g.ready, g.ultimatum] : [k, g.ready]),
        plans, talk: [...talk].map(([id, l]) => [id, l.slice(-12)]), asked: [...asked], treaties, treatySeq, leaders: [...leaders], roll, tension }; // (full precision: a rounded value could cross a threshold on reload)
    }
    function load(s) {
      if (!s) return;
      for (const [k, v, why] of s.mods || []) mods.set(k, { v, why });
      for (const [k, v] of s.naps || []) naps.set(k, v);
      for (const k of s.access || []) access.add(k);
      for (const [k, r, u] of s.goals || []) goals.set(k, u ? { ready: r, ultimatum: u } : { ready: r });
      plans.push(...(s.plans || []));
      for (const [id, l] of s.talk || []) talk.set(id, l);
      for (const [k, v] of s.asked || []) asked.set(k, v);
      treaties.push(...(s.treaties || [])); treatySeq = s.treatySeq || treaties.length + 1;
      for (const [id, L] of s.leaders || []) leaders.set(id, L);
      if (s.roll) roll = s.roll;
      if (s.tension) tension = s.tension;
    }

    // the leader renames / recolours its faction (color null: back to the automatic colour)
    function styleFaction(who, name, color) {
      const f = factionOf(who);
      if (!f) return { ok: false, why: "You are in no faction" };
      if (f.leader !== who) return { ok: false, why: "Only the faction leader can rename it" };
      const n = cleanFactionName(name), c = color === null ? null : cleanColour(color);
      if (!n) return { ok: false, why: "Give the faction a name" };
      if (color !== null && color !== undefined && !c) return { ok: false, why: "Not a colour" };
      const old = f.name; f.name = n;
      if (c) f.color = c; else if (color === null) delete f.color;
      if (old !== n) announce({ type: "faction", actor: who, faction: n, text: "The " + old + " is now the " + n });
      return { ok: true };
    }

    return {
      FIRM, COST, label, styleFaction, opinion, opinionParts, addOpinion, power, neighbours, isMajor, claimsOn, hasNap, enemiesOf,
      assess, carryOut, refused, persuade, interests, proposalFor, answer, improve, guarantee, justify, goalOn, canDeclare, declare, planTargets, monthly,
      endNap: (a, b) => naps.delete(pair(a, b)), ownersChanged: () => nbCache.clear(), raiseTension, tensionFor, tension: () => tension, warTarget,
      talk, log, talkMood, access: (a, b) => access.has(key(a, b)), toSave, load,
      // a mirror brought up to date (src/game/sync.js): everything replaced, not added to
      reload(s) { mods.clear(); naps.clear(); access.clear(); goals.clear(); plans.length = 0; talk.clear(); asked.clear(); treaties.length = 0; leaders.clear(); load(s); },
      readLetter, assessTreaty, signTreaty, describeTerm, treatiesOf, bound, promiseNotToAttack, breach, treaties, lawChanged, leaderOf, setLeader,
    };
  }

  const api = { createDiplomacy, DAY, FACTION_COLOURS, cleanFactionName, cleanColour, factionStyle };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPDiplomacy = api;
})(typeof window !== "undefined" ? window : globalThis);
