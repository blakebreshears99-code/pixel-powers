// The envoys: other governments answer the player's letters in character, through the local diplomacy model
// (Raon-1 nano on llama-server, reached at /llm/ via tools/serve.py). The game's rules (diplomacy.js) decide
// every firm yes or no; the model only words it - and, when a government is undecided, judges the letter.
// Without the model, answers come by "diplomatic pouch": short written templates.
(function (root) {
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const TEMPER = {
    GER: "assertive and exacting; demands respect for the Reich, resents the Treaty of Versailles, speaks of the Reich's rightful place",
    ITA: "theatrical and proud; dreams of a new Roman empire and calls the Mediterranean 'our sea'",
    ENG: "dry, understated and legalistic; guards the Empire and the balance of power in Europe, prefers careful phrasing",
    FRA: "elegant but anxious; security against Germany comes first, trusts treaties and the Little Entente",
    SOV: "blunt and suspicious of capitalists and fascists alike; speaks of the workers, the Revolution and imperialist intrigues",
    USA: "plain-spoken and firm; wary of foreign entanglements, believes in trade, fair dealing and keeping out of Europe's quarrels",
    JAP: "very formal and courteous; speaks of honour, the Emperor and Japan's destiny in Asia",
    POL: "proud and defiant; caught between two giants, will never bow, remembers every partition",
    CHI: "weary but determined; speaks of national unity and resisting invaders",
    CZE: "earnest and worried; a small democracy surrounded by larger powers, relies on its fortifications and its friends",
    SPR: "tense and divided; a country on the edge of civil war",
    HUN: "aggrieved; still mourning the lands lost at Trianon",
  };
  // who writes: each country's real leader, by date ([until year*100+month, name, title, manner]; 0 = no end)
  const LEADERS = {
    GER: [[0, "Adolf Hitler", "Führer and Reich Chancellor", "speaks in sweeping, emotional terms of destiny, grievance and will; flatters, then turns sharp and impatient"]],
    ITA: [[194307, "Benito Mussolini", "Duce and Head of Government", "bombastic and vain; loves grand Roman images and his own place in history"]],
    ENG: [[193705, "Stanley Baldwin", "Prime Minister", "genial, unhurried and cautious; a country squire's calm"], [194005, "Neville Chamberlain", "Prime Minister", "precise and businesslike; earnestly hopes to settle quarrels by sensible agreement"],
      [0, "Winston Churchill", "Prime Minister", "vivid, defiant and eloquent; relishes a fine phrase and never yields"]],
    FRA: [[193606, "Albert Sarraut", "President of the Council", "a careful, worldly radical"], [193706, "Léon Blum", "President of the Council", "cultured, idealistic and humane"],
      [193804, "Camille Chautemps", "President of the Council", "smooth and evasive"], [194003, "Édouard Daladier", "President of the Council", "blunt and worried; a soldier of Verdun who dreads another war"],
      [194007, "Paul Reynaud", "President of the Council", "sharp, energetic and combative"], [0, "Philippe Pétain", "Head of the French State", "old, stiff and fatherly"]],
    SOV: [[0, "Joseph Stalin", "General Secretary", "terse, cold and sardonic; suspects everyone, wastes no words"]],
    USA: [[0, "Franklin D. Roosevelt", "President", "warm, confident and folksy; speaks of good neighbours and plain dealing"]],
    JAP: [[193603, "Keisuke Okada", "Prime Minister", "a cautious old admiral"], [193702, "Kōki Hirota", "Prime Minister", "smooth and formal"], [193706, "Senjūrō Hayashi", "Prime Minister", "a stiff general"],
      [193901, "Fumimaro Konoe", "Prime Minister", "aristocratic, polished and ambitious"], [193908, "Kiichirō Hiranuma", "Prime Minister", "a severe nationalist lawyer"],
      [194001, "Nobuyuki Abe", "Prime Minister", "a mild retired general"], [194007, "Mitsumasa Yonai", "Prime Minister", "a cautious admiral who distrusts Berlin"],
      [194110, "Fumimaro Konoe", "Prime Minister", "aristocratic, polished and ambitious"], [0, "Hideki Tōjō", "Prime Minister", "hard, disciplined and unbending"]],
    POL: [[0, "Edward Rydz-Śmigły", "Marshal of Poland", "a proud soldier; will never bow to anyone"]],
    CHI: [[0, "Chiang Kai-shek", "Generalissimo", "stern, weary and determined"]],
    CZE: [[193810, "Edvard Beneš", "President", "earnest, legalistic and anxious"], [0, "Emil Hácha", "President", "a tired, cornered old judge"]],
    SPR: [[0, "Manuel Azaña", "President of the Republic", "an intellectual, eloquent and tense"]],
    HUN: [[0, "Miklós Horthy", "Regent", "an old admiral; proud, gruff, never forgets Trianon"]],
    ROM: [[194009, "Carol II", "King of Romania", "a vain and scheming monarch"], [0, "Ion Antonescu", "Conducător", "a harsh, suspicious general"]],
    YUG: [[194103, "Prince Paul", "Prince Regent", "a cultivated aesthete who wants to stay out of trouble"], [0, "Peter II", "King of Yugoslavia", "young and stubborn"]],
    TUR: [[193811, "Mustafa Kemal Atatürk", "President", "commanding, modern and shrewd"], [0, "İsmet İnönü", "President", "careful and patient; keeps Turkey out of wars"]],
    SWE: [[0, "Per Albin Hansson", "Prime Minister", "homely and practical; neutrality above all"]],
    AUS: [[0, "Kurt Schuschnigg", "Federal Chancellor", "a solemn, devout lawyer fighting for Austria's independence"]],
    FIN: [[193703, "Pehr Evind Svinhufvud", "President", "a stubborn old patriot"], [194012, "Kyösti Kallio", "President", "a modest farmer"], [0, "Risto Ryti", "President", "a cool banker"]],
    GRE: [[193604, "George II", "King of the Hellenes", "a reserved monarch"], [194101, "Ioannis Metaxas", "Prime Minister", "an authoritarian general; proud and wary"]],
    BEL: [[0, "Leopold III", "King of the Belgians", "young and earnest; clings to neutrality"]], HOL: [[0, "Wilhelmina", "Queen of the Netherlands", "formidable and upright"]],
    NOR: [[0, "Haakon VII", "King of Norway", "plain and steadfast"]], DEN: [[0, "Thorvald Stauning", "Prime Minister", "an old, practical social democrat"]],
    CAN: [[0, "William Lyon Mackenzie King", "Prime Minister", "cautious and roundabout"]],
    AST: [[193904, "Joseph Lyons", "Prime Minister", "friendly and plain"], [194108, "Robert Menzies", "Prime Minister", "polished and loyal to the Empire"], [0, "John Curtin", "Prime Minister", "earnest and anxious about the Pacific"]],
    SAF: [[193909, "J. B. M. Hertzog", "Prime Minister", "touchy about South Africa's independence"], [0, "Jan Smuts", "Prime Minister", "a learned old soldier-statesman"]],
    IRE: [[0, "Éamon de Valera", "President of the Executive Council", "austere and proud; Ireland stays neutral"]], POR: [[0, "António de Oliveira Salazar", "President of the Council", "a dry, frugal professor"]],
    MEX: [[194012, "Lázaro Cárdenas", "President", "a reforming general, proud of Mexico's oil"], [0, "Manuel Ávila Camacho", "President", "moderate and conciliatory"]],
    BRA: [[0, "Getúlio Vargas", "President", "a smiling, cunning politician"]], ARG: [[193802, "Agustín P. Justo", "President", "a conservative general"], [0, "Roberto Ortiz", "President", "a cautious lawyer"]],
    MAN: [[0, "Puyi", "Emperor of Manchukuo", "formal and hollow; says what Tokyo wants"]], ETH: [[0, "Haile Selassie", "Emperor of Ethiopia", "dignified and grave"]],
  };
  const GENERIC = { fascist: "Leader", communist: "Chairman", democratic: "Prime Minister", nonaligned: "Head of State" };
  // the person who speaks for a country today (a country that has changed its government gets a nameless new leader)
  function leaderOf(g, id) {
    const n = g.nations[id], d = g.clock.now(), ym = d.year * 100 + d.month;
    const ev = g.diplomacy && g.diplomacy.leaderOf && g.diplomacy.leaderOf(id); // a war, a defeat or an election changed it
    if (ev) return { name: ev.name, title: ev.title, manner: ev.manner || "", generic: !!ev.generic };
    const list = n.ideology === ideologyAtStart(g, id) && LEADERS[n.tag];
    const L = list && list.find(([until]) => !until || ym < until);
    if (L) return { name: L[1], title: L[2], manner: L[3] };
    return { name: "the " + GENERIC[n.ideology] + " of " + n.name, title: GENERIC[n.ideology], manner: "", generic: true };
  }
  // the laws in force, and what could be changed (and whether there is political power for it)
  function lawsLine(g, id, own) {
    const n = g.nations[id], L = g.laws; if (!L || !n.laws) return "";
    const now = Object.keys(L).map(c => { const l = g.lawOf(c, n.laws[c]); return l ? l.name : null; }).filter(Boolean);
    if (!own) return now.length ? "- Their laws: " + now.join(", ") + "." : "";
    const pp = Math.floor(n.politicalPower || 0);
    const next = Object.keys(L).map(c => {
      const ladder = L[c].laws, i = ladder.findIndex(l => l.key === n.laws[c]);
      return [ladder[i - 1], ladder[i + 1]].filter(Boolean).map(l => l.name + (l.cost > pp ? " (too costly now)" : "")).join(" or ");
    }).filter(Boolean);
    return "- Your laws (mention them only when they matter, e.g. rearming or trade): " + now.join(", ") + ". You could change to: " + next.join("; ") + ". You have " + pp + " political power.";
  }
  const IDEO_VOICE = {
    fascist: "A nationalist dictatorship: proud, grandiose, speaks of national destiny, strength and will; despises weakness.",
    communist: "A communist state: speaks of the workers, the revolution and the struggle against imperialists; distrusts capitalists.",
    democratic: "A parliamentary democracy: measured and legalistic, speaks of treaties, peace and public opinion; cautious about war.",
    nonaligned: "A conservative, independent government: pragmatic and guarded, protects its sovereignty, plays the great powers against each other.",
  };
  const IDEO_NAME = { fascist: "fascist", communist: "communist", democratic: "democratic", nonaligned: "non-aligned" };

  // ---------- what the other government knows (kept short: speed) ----------
  function describe(type, extra, g, them, me) {
    const X = extra && extra.target !== undefined ? g.nations[extra.target].name : "";
    return ({
      alliance: "to join " + me.name + "'s alliance as allies", join: me.name + " asks to join YOUR alliance", nap: "a non-aggression pact for two years",
      access: "military access: to let " + me.name + "'s troops pass through your land", call: "to declare war on " + X + " at " + me.name + "'s side",
      plan: "a joint offensive against " + X + " in the coming months", peace: "a white peace: the war ends and all occupied land is returned",
      demand: "peace, with you handing over the land " + me.name + "'s armies hold", cede: "an ultimatum: hand over the land " + me.name + " claims, or face war",
      treaty: "a treaty with these terms: " + ((extra && extra.terms) || []).map(t => g.diplomacy.describeTerm(t)).join("; "),
    })[type] || type;
  }
  function briefing(g, themId, a) {
    const D = g.diplomacy, them = g.nations[themId], me = g.player, d = g.clock.now();
    const L = leaderOf(g, themId), P = leaderOf(g, me.id);
    const temper = TEMPER[them.tag] && them.ideology === ideologyAtStart(g, themId) ? TEMPER[them.tag] + ". " : "";
    const who = L.generic ? "the leader of " + them.fullName : L.name + ", " + L.title + " of " + them.fullName;
    const to = P.generic ? "the leader of " + me.fullName : P.name + " (" + P.title + " of " + me.fullName + ")";
    const wars = g.wars.filter(w => w.attackers.has(themId) || w.defenders.has(themId)).map(w => [...(w.attackers.has(themId) ? w.defenders : w.attackers)].filter(x => g.nations[x].states.length).slice(0, 3).map(x => g.nations[x].name).join(", "));
    const fac = g.factionOf(themId);
    const pThem = D.power(themId), pMe = D.power(me.id), r = pMe / Math.max(1, pThem);
    const strength = r > 2.5 ? me.name + " is far stronger than you" : r > 1.3 ? me.name + " is stronger than you" : r < 0.4 ? "you are far stronger than " + me.name : r < 0.77 ? "you are stronger than " + me.name : "you and " + me.name + " are about equal in strength";
    const nb = [...D.neighbours(themId)].filter(x => x !== me.id && D.opinion(themId, x) < -15).sort((a, b) => D.power(b) - D.power(a))[0];
    const op = D.opinion(themId, me.id), parts = D.opinionParts(themId, me.id).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 4).map(([t]) => t.toLowerCase());
    const treaties = [D.hasNap(themId, me.id) && "a non-aggression pact", fac && fac === g.factionOf(me.id) && "you are allies", g.atWarWith(themId, me.id) && "YOU ARE AT WAR WITH THEM"].filter(Boolean);
    const lines = [
      "You are " + who + ". It is " + MONTHS[d.month - 1] + " " + d.year + ". You are writing a personal letter, in your own words, to " + to + ", who leads a " + IDEO_NAME[me.ideology] + " country.",
      "Your character: " + (L.manner ? L.manner + ". " : "") + "Your country: " + temper + IDEO_VOICE[them.ideology],
      "Facts you know:",
      "- You are " + (wars.length ? "at war with " + wars.join("; ") : "at peace") + "; " + (fac ? "a member of the " + fac.name : "in no alliance") + "; " + strength + ".",
      "- Your capital: " + capitalName(g, themId) + ". Your borders touch: " + ([...D.neighbours(themId)].filter(x => g.nations[x].states.length).sort((x, y) => D.power(y) - D.power(x)).slice(0, 5).map(x => g.nations[x].name).join(", ") || "only the sea") + ".",
      nb !== undefined ? "- You fear " + g.nations[nb].name + "." : "",
      ambitions(g, themId),
      plans(g, themId),
      lawsLine(g, themId, true),
      lawsLine(g, me.id, false),
      "- Your view of " + me.name + ": " + D.label(op).toLowerCase() + (parts.length ? " (" + parts.join(", ") + ")" : "") + "." + (treaties.length ? " Between you: " + treaties.join(", ") + "." : ""),
      a ? "- " + me.name + " proposes " + describe(a.type, a.extra, g, them, me) + "." : "",
      a ? (a.lean === "ACCEPT" ? "- You HAVE DECIDED TO ACCEPT, because: " : a.lean === "REFUSE" ? "- You HAVE DECIDED TO REFUSE, because: " : "- You are UNDECIDED. Weighing: ")
        + a.reasons.slice().sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 4).map(([t, v]) => theirSide(t, me.name) + (v > 0 ? " (for)" : " (against)")).join("; ") + "."
        + (a.lean === "UNDECIDED" ? " On balance you lean slightly " + (a.score >= 0 ? "towards yes" : "towards no") + ". Their letter decides it: if it speaks to your real interests, fears or ambitions, ACCEPT; if it is empty or insulting, REFUSE." : "") : "",
      "Rules:",
      "- Write as yourself, a person, not as a ministry: say \"I\" and \"my\", speak to " + (P.generic ? "them" : P.name.split(" ").slice(-1)[0]) + " directly as one leader to another, and let your own temper, pride, humour or irritation show. 1 to 3 sentences, at most 60 words, 1930s language. Vary how you begin.",
      "- Use your own words; do not repeat the wording of these notes. Only mention places that belong to you or to them.",
      "- Never mention being an AI, a game, numbers, scores or this briefing. Do not invent treaties or events.",
      "- Stay diplomatic even when hostile: no slurs, no hatred of any people.",
      "Examples of the right tone (from other leaders):",
      "I have read your letter twice, and I must say no. I will not tie my people to a quarrel that is not ours. [REFUSE|COLD]",
      "Gladly! I have long thought our two nations were meant to stand together - let the old powers chew on that. [ACCEPT|WARM]",
      "Frankly, I have no wish to take sides. My ships will trade with anyone who pays, and my soldiers will mind our own frontier. [NONE|NEUTRAL]",
      "- Write the letter first, then end with a tag [VERDICT|MOOD] that matches what you wrote. VERDICT: " + (a ? (a.lean === "UNDECIDED" ? "ACCEPT or REFUSE" : a.lean) : "NONE") + ". MOOD: how their letter made you feel - WARM, NEUTRAL, COLD or HOSTILE.",
    ];
    return lines.filter(Boolean).join("\n");
  }
  // "Their opinion of you" (said to the player) -> "your opinion of Germany" (read by the other government)
  function theirSide(t, meName) {
    return t.toLowerCase()
      .replace(/\bthey\b/g, "\u0001").replace(/\btheirs\b/g, "\u0004").replace(/\btheir\b/g, "\u0002").replace(/\bthem\b/g, "\u0003")
      .replace(/\byou are\b/g, meName + " is").replace(/\byou\b/g, meName).replace(/\byours\b/g, meName + "'s").replace(/\byour\b/g, meName + "'s")
      .replace(/\u0001 are\b/g, "you are").replace(/\u0001/g, "you").replace(/\u0004/g, "yours").replace(/\u0002/g, "your").replace(/\u0003/g, "you");
  }
  function capitalName(g, id) {
    const c = g.capitalOf ? g.capitalOf(id) : 0, s = c && g.states[c - 1];
    return s ? s.name : g.nations[id].name;
  }
  // what this government wants: land it claims, wars it plans
  // what they are busy with, so they can answer "what are you doing?": their national focus and any war they are preparing
  function plans(g, id) {
    const out = [], F = g.focusOf && g.focusOf(id), cur = F && F.current, f = cur && F.byId && F.byId.get(cur.id);
    if (f) out.push("you are working on: " + f.name + (f.text ? " (" + f.text.replace(/\.$/, "") + ")" : ""));
    const D = g.diplomacy, prep = g.nations.filter(n => n.id !== id && n.states.length && D.goalOn(id, n.id) && !D.claimsOn(id, n.id)).slice(0, 2);
    for (const n of prep) out.push("you are preparing a case for war against " + n.name);
    return out.length ? "- Your plans: " + out.join("; ") + ". If asked what you are doing, you may answer frankly or evasively, as your character would, but never invent plans beyond these." : "";
  }
  function ambitions(g, id) {
    const c = g.claims.get(id); if (!c || !c.size) return "";
    const by = new Map();
    for (const i of c) { const s = g.states[i - 1]; if (s && s.owner !== id && s.owner >= 0) { const n = g.nations[s.owner].name; if (!by.has(n)) by.set(n, []); by.get(n).push(s.name); } }
    if (!by.size) return "";
    return "- You claim: " + [...by].slice(0, 3).map(([n, l]) => l.slice(0, 3).join(", ") + " (held by " + n + ")").join("; ") + ".";
  }
  function ideologyAtStart(g, id) {
    const s = (root.PP_STARTS && root.PP_STARTS["1936"] && root.PP_STARTS["1936"].nations[g.nations[id].tag]) || {};
    const info = root.WORLDMAP && root.WORLDMAP.info && root.WORLDMAP.info[id];
    return s.ideology || (info && info.ideology) || g.nations[id].ideology;
  }

  // ---------- the model ----------
  let state = "unknown"; // "ready" | "offline" | "unknown"
  async function check() {
    try { const r = await fetch("llm/health", { cache: "no-store" }); state = r.ok ? "ready" : "offline"; }
    catch (e) { state = "offline"; }
    return state;
  }
  // how a reply opens, by decision and ideology: it keeps a small model's words in line with the decision
  const OPENERS = {
    ACCEPT: {
      fascist: ["Gladly", "Agreed", "I accept", "So be it", "You have my hand"],
      communist: ["Agreed", "I accept", "Very well", "Good"],
      democratic: ["I am glad to accept", "After some thought, I accept", "With pleasure", "I agree"],
      nonaligned: ["I accept", "Very well", "I agree", "It is agreed"],
    },
    REFUSE: {
      fascist: ["No", "I refuse", "Never", "Out of the question", "You cannot be serious"],
      communist: ["No", "I refuse", "Rejected", "Do not take me for a fool"],
      democratic: ["I must decline", "I am sorry, but no", "I cannot agree", "I am afraid I must say no"],
      nonaligned: ["I must decline", "I cannot accept", "Regrettably, no", "I think not"],
    },
  };
  function grammarFor(verdicts, opener) {
    const lit = t => '"' + t.replace(/["\\]/g, "") + '"';
    return 'root ::= t " [" v "|" m "]"\n' +
      "v ::= " + verdicts.map(lit).join(" | ") + "\n" +
      'm ::= "WARM" | "NEUTRAL" | "COLD" | "HOSTILE"\n' +
      (opener ? "t ::= " + lit(opener) + " [^\\[\\]\\n]{8,400}\n" : "t ::= [^\\[\\]\\n]{8,420}\n");
  }
  // ask({ game, them, text, assessment, onText }) -> { verdict, mood, text, offline, persuasion }
  async function ask({ game, them, text, assessment, onText }) {
    const D = game.diplomacy;
    let a = assessment || null;
    // the letter is weighed by the rules (what this government cares about), then the envoy writes knowing the answer
    const p = D.persuade(them, game.player.id, text), judged = p.mood;
    if (a && a.lean === "UNDECIDED") a = { ...a, lean: a.score + p.score >= 0 ? "ACCEPT" : "REFUSE", persuasion: p };
    const hist = (D.talk.get(them) || []).filter(e => e.who !== "sys").slice(-6);
    const messages = [{ role: "system", content: briefing(game, them, a) }];
    for (const e of hist) messages.push(e.who === "me" ? { role: "user", content: e.text } : { role: "assistant", content: e.text + " [" + (e.verdict || "NONE") + "|" + (e.mood || "NEUTRAL") + "]" });
    const letter = (text || "").trim();
    const tone = { WARM: "Their letter pleased you", NEUTRAL: "Their letter left you unmoved", COLD: "Their letter left you cold", HOSTILE: "Their letter offended you" }[p.mood];
    const touched = p.notes.filter(([, v]) => v > 0).map(([w]) => w.toLowerCase()).slice(0, 2).join(" and ");
    const decide = !a ? "\n(" + tone + (touched ? ": it " + touched.replace(/^speaks/, "spoke") : "") + ".)" : a.lean === "ACCEPT" ? "\n(You ACCEPT. " + tone + ". Write a letter that clearly and warmly accepts, with no reservations or conditions.)"
      : "\n(You REFUSE. " + tone + ". Write a letter that clearly refuses.)";
    messages.push({ role: "user", content: a ? "Formal proposal from " + game.player.name + ": " + describe(a.type, a.extra, game, game.nations[them], game.player) + "." + (letter ? "\nTheir letter: " + letter : "\n(No letter.)") + decide : letter + decide });
    const verdicts = a ? [a.lean] : ["NONE"];
    const ideo = game.nations[them].ideology, list = a && OPENERS[a.lean] ? OPENERS[a.lean][ideo] || OPENERS[a.lean].nonaligned : null;
    const opener = list ? list[Math.floor(Math.random() * list.length)] + (/^(No|Never|Gladly|Agreed|Rejected)$/.test(list[0]) ? "" : "") : null;
    if (state !== "offline") {
      try {
        const out = await stream(messages, verdicts, onText, opener);
        state = "ready";
        const verdict = a ? a.lean : "NONE";
        return { verdict, mood: judged || out.mood || "NEUTRAL", text: out.text, offline: false, persuasion: p };
      } catch (e) { state = "offline"; console.warn("diplomacy model:", e.message); }
    }
    const r = { ...pouch(game, them, a), mood: judged, persuasion: p };
    if (onText) onText(r.text);
    return r;
  }
  async function stream(messages, verdicts, onText, opener) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 45000);
    const res = await fetch("llm/v1/chat/completions", {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal,
      body: JSON.stringify({ model: "diplomat", messages, stream: true, max_tokens: 110, temperature: 0.45, top_p: 0.9, presence_penalty: 1.0,
        cache_prompt: true, grammar: grammarFor(verdicts, opener), chat_template_kwargs: { enable_thinking: false } }),
    });
    if (!res.ok || !res.body) { clearTimeout(timer); throw new Error("HTTP " + res.status); }
    const reader = res.body.getReader(), dec = new TextDecoder();
    let buf = "", all = "", shown = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let nl;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1);
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim(); if (data === "[DONE]") continue;
        try { const j = JSON.parse(data); const c = j.choices && j.choices[0] && (j.choices[0].delta || {}).content; if (c) all += c; } catch (e) { /* partial */ }
      }
      if (onText) { const cut = all.indexOf("["), t = clean(cut >= 0 ? all.slice(0, cut) : all); if (t !== shown) { shown = t; onText(t); } }
    }
    clearTimeout(timer);
    const m = all.match(/\[([A-Z]+)\|([A-Z]+)\]\s*$/) || all.match(/^\s*\[([A-Z]+)\|([A-Z]+)\]/);
    const text = clean(all.replace(/\[[A-Z]+\|[A-Z]+\]/g, ""));
    if (!text) throw new Error("empty reply");
    return { verdict: m ? m[1] : null, mood: m ? m[2] : null, text };
  }
  const clean = t => t.replace(/<\/?think>/g, "").replace(/\s+/g, " ").trim();

  // ---------- by diplomatic pouch: when the model is not running ----------
  const POUCH = {
    ACCEPT: {
      fascist: ["I welcome your proposal. Together our nations will be feared.", "Agreed. History favours the bold, and so do we."],
      communist: ["I accept. Remember that I keep my word.", "Agreed - for now our interests run together."],
      democratic: ["After careful thought, I am pleased to accept.", "I accept, and trust this will serve the peace."],
      nonaligned: ["I accept, in the interest of both our peoples.", "Very well. I agree."],
    },
    REFUSE: {
      fascist: ["I reject this. I do not bargain from weakness.", "No. My country's destiny is not yours to arrange."],
      communist: ["No. I am not a fool to be used by others.", "Rejected. My interests lie elsewhere."],
      democratic: ["I am sorry, but I cannot accept at this time.", "I must decline. My people would not stand for it."],
      nonaligned: ["I must decline. Our independence comes first.", "I cannot agree to this."],
    },
    NONE: {
      fascist: ["I have your letter. I will remember it.", "I have read your words. Deeds will tell me more."],
      communist: ["I have your letter. I will think on it.", "Noted. I will watch what you do."],
      democratic: ["Thank you for your letter. I will consider it carefully.", "I read your message with interest."],
      nonaligned: ["I have your letter, and I am listening.", "Thank you for your message."],
    },
  };
  function pouch(g, them, a) {
    const n = g.nations[them], v = a ? (a.lean === "UNDECIDED" ? (a.score >= 0 ? "ACCEPT" : "REFUSE") : a.lean) : "NONE";
    const list = POUCH[v][n.ideology] || POUCH[v].nonaligned;
    let text = list[(g.clock.now().day + them) % list.length];
    if (v === "NONE" && n.ideology === "fascist" && n.tag !== "GER" && n.tag !== "ITA") text = "I have read your words. Deeds will tell me more.";
    return { verdict: v, mood: "NEUTRAL", text, offline: true };
  }

  // a computer government writes first: an offer or an ultimatum to the player (streams into the event window)
  const PURPOSE = {
    alliance: P => "inviting " + P + " to join you as allies",
    nap: P => "proposing a non-aggression pact for two years with " + P,
    cede: (P, lands) => "demanding that " + P + " hand over " + lands + " to you, or face war",
  };
  async function compose({ game, from, type, lands, purpose, onText }) {
    if (state === "offline") return null;
    const P = game.player.name;
    if (purpose) PURPOSE.custom = () => purpose;
    const messages = [{ role: "system", content: briefing(game, from, null).replace(/- Write the letter first[\s\S]*$/, "- Write only the letter, then end with the tag [NONE|NEUTRAL].") },
      { role: "user", content: "(Write a personal letter to the leader of " + P + ", " + PURPOSE[type](P, lands) + ". Make your reasons plain, in your own voice.)" }];
    const OPEN = { alliance: ["I propose", "Let us stand together", "I write to invite you", "I offer you my hand"], nap: ["I propose a pact", "Let there be peace between us", "I offer you a pact"],
      cede: ["I demand", "I will be plain", "This is my final word", "Hear my terms"] }[type];
    const opener = OPEN && type !== "custom" ? OPEN[Math.floor(Math.random() * OPEN.length)] : null;
    try { const out = await stream(messages, ["NONE"], onText, opener); state = "ready"; return out.text; }
    catch (e) { state = "offline"; return null; }
  }

  root.PPDiplomat = { ask, compose, check, briefing, leaderOf, get state() { return state; } };
})(typeof window !== "undefined" ? window : globalThis);
