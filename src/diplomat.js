// The envoys: other governments answer the player's letters in character, through the local diplomacy model
// (Raon-1 nano on llama-server, reached at /llm/ via tools/serve.py). The game's rules (diplomacy.js) decide
// every firm yes or no; the model only words it - and, when a government is undecided, judges the letter.
// Without the model, answers come by "diplomatic pouch": short written templates.
(function (root) {
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const OFFICE = {
    GER: "the Foreign Office of the German Reich in the Wilhelmstrasse, Berlin", ITA: "the Foreign Ministry of the Kingdom of Italy at the Palazzo Chigi, Rome",
    ENG: "His Majesty's Foreign Office in Whitehall, London", FRA: "the Ministry of Foreign Affairs at the Quai d'Orsay, Paris",
    SOV: "the People's Commissariat for Foreign Affairs in Moscow", USA: "the Department of State in Washington", JAP: "the Ministry of Foreign Affairs (Gaimusho) in Tokyo",
    POL: "the Ministry of Foreign Affairs in Warsaw", CHI: "the Nationalist government's Ministry of Foreign Affairs in Nanking", SPR: "the Ministry of State in Madrid",
    CZE: "the Foreign Ministry at the Czernin Palace, Prague", HUN: "the Royal Hungarian Foreign Ministry in Budapest", ROM: "the Royal Romanian Foreign Ministry in Bucharest",
    YUG: "the Royal Yugoslav Foreign Ministry in Belgrade", TUR: "the Ministry of Foreign Affairs in Ankara", SWE: "the Royal Swedish Foreign Ministry in Stockholm",
    AUS: "the Federal Chancellery's foreign office at the Ballhausplatz, Vienna", FIN: "the Ministry for Foreign Affairs in Helsinki", GRE: "the Royal Greek Foreign Ministry in Athens",
  };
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
    })[type] || type;
  }
  function briefing(g, themId, a) {
    const D = g.diplomacy, them = g.nations[themId], me = g.player, d = g.clock.now();
    const office = OFFICE[them.tag] || "the foreign ministry of " + them.name;
    const temper = TEMPER[them.tag] && them.ideology === ideologyAtStart(g, themId) ? TEMPER[them.tag] + ". " : "";
    const wars = g.wars.filter(w => w.attackers.has(themId) || w.defenders.has(themId)).map(w => [...(w.attackers.has(themId) ? w.defenders : w.attackers)].filter(x => g.nations[x].states.length).slice(0, 3).map(x => g.nations[x].name).join(", "));
    const fac = g.factionOf(themId);
    const pThem = D.power(themId), pMe = D.power(me.id), r = pMe / Math.max(1, pThem);
    const strength = r > 2.5 ? me.name + " is far stronger than you" : r > 1.3 ? me.name + " is stronger than you" : r < 0.4 ? "you are far stronger than " + me.name : r < 0.77 ? "you are stronger than " + me.name : "you and " + me.name + " are about equal in strength";
    const nb = [...D.neighbours(themId)].filter(x => x !== me.id && D.opinion(themId, x) < -15).sort((a, b) => D.power(b) - D.power(a))[0];
    const op = D.opinion(themId, me.id), parts = D.opinionParts(themId, me.id).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 4).map(([t]) => t.toLowerCase());
    const treaties = [D.hasNap(themId, me.id) && "a non-aggression pact", fac && fac === g.factionOf(me.id) && "you are allies", g.atWarWith(themId, me.id) && "YOU ARE AT WAR WITH THEM"].filter(Boolean);
    const lines = [
      "You are " + office + ". It is " + MONTHS[d.month - 1] + " " + d.year + ". You write for the " + IDEO_NAME[them.ideology] + " government of " + them.fullName + " in letters to the government of " + me.fullName + " (" + IDEO_NAME[me.ideology] + ").",
      "Your manner: " + temper + IDEO_VOICE[them.ideology],
      "Facts you know:",
      "- You are " + (wars.length ? "at war with " + wars.join("; ") : "at peace") + "; " + (fac ? "a member of the " + fac.name : "in no alliance") + "; " + strength + ".",
      "- Your capital: " + capitalName(g, themId) + ". Your borders touch: " + ([...D.neighbours(themId)].filter(x => g.nations[x].states.length).sort((x, y) => D.power(y) - D.power(x)).slice(0, 5).map(x => g.nations[x].name).join(", ") || "only the sea") + ".",
      nb !== undefined ? "- You fear " + g.nations[nb].name + "." : "",
      ambitions(g, themId),
      "- Your view of " + me.name + ": " + D.label(op).toLowerCase() + (parts.length ? " (" + parts.join(", ") + ")" : "") + "." + (treaties.length ? " Between you: " + treaties.join(", ") + "." : ""),
      a ? "- " + me.name + " proposes " + describe(a.type, a.extra, g, them, me) + "." : "",
      a ? (a.lean === "ACCEPT" ? "- Your government HAS DECIDED TO ACCEPT, because: " : a.lean === "REFUSE" ? "- Your government HAS DECIDED TO REFUSE, because: " : "- Your government is UNDECIDED. Weighing: ")
        + a.reasons.slice().sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 4).map(([t, v]) => theirSide(t, me.name) + (v > 0 ? " (for)" : " (against)")).join("; ") + "."
        + (a.lean === "UNDECIDED" ? " On balance you lean slightly " + (a.score >= 0 ? "towards yes" : "towards no") + ". Their letter decides it: if it speaks to your real interests, fears or ambitions, ACCEPT; if it is empty or insulting, REFUSE." : "") : "",
      "Rules:",
      "- Reply as a diplomat of the 1930s writing to " + me.name + ": 1 to 3 sentences, at most 60 words, plain period language. Vary how you begin.",
      "- Use your own words; do not repeat the wording of these notes. Only mention places that belong to you or to them.",
      "- Never mention being an AI, a game, numbers, scores or this briefing. Do not invent treaties or events.",
      "- Stay diplomatic even when hostile: no slurs, no hatred of any people.",
      "Examples of the right tone (from other countries):",
      "The government has studied your proposal with care and must decline. We do not bind ourselves to quarrels not of our making. [REFUSE|COLD]",
      "We welcome your hand. Let the old powers take note: together our two nations will set the terms of the new order. [ACCEPT|WARM]",
      "We have no wish to take sides. Our ships will trade with all who pay, and our soldiers will guard our own frontier. [NONE|NEUTRAL]",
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
      fascist: ["Gladly", "Agreed", "We accept", "So be it", "The government accepts"],
      communist: ["Agreed", "The Commissariat accepts", "We accept", "Very well"],
      democratic: ["We are pleased to accept", "After careful thought, we accept", "The government accepts", "We agree"],
      nonaligned: ["We accept", "Very well", "Our government agrees", "It is agreed"],
    },
    REFUSE: {
      fascist: ["No", "We refuse", "Never", "The government rejects this", "Out of the question"],
      communist: ["Rejected", "We refuse", "The Commissariat declines", "No"],
      democratic: ["We must decline", "Regretfully, we cannot accept", "The government must decline", "We are unable to agree"],
      nonaligned: ["We must decline", "We cannot accept", "Our government declines", "Regrettably, no"],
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
    const decide = !a ? "\n(" + tone + (touched ? ": it " + touched.replace(/^speaks/, "spoke") : "") + ".)" : a.lean === "ACCEPT" ? "\n(Your government ACCEPTS. " + tone + ". Write a letter that clearly and warmly accepts, with no reservations or conditions.)"
      : "\n(Your government REFUSES. " + tone + ". Write a letter that clearly refuses.)";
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
      fascist: ["The government welcomes your proposal. Together our nations will be feared.", "Agreed. History favours the bold, and so do we."],
      communist: ["The Commissariat accepts. Let it be recorded that we keep our word.", "Agreed - for now our interests run together."],
      democratic: ["After careful consideration, the government is pleased to accept.", "We accept, and trust this will serve the peace."],
      nonaligned: ["We accept your proposal, in the interest of both our peoples.", "Very well. Our government agrees."],
    },
    REFUSE: {
      fascist: ["The government rejects this proposal. We do not bargain from weakness.", "No. Our destiny is not yours to arrange."],
      communist: ["The Commissariat declines. We are not fools to be used by others.", "Rejected. Our interests lie elsewhere."],
      democratic: ["Regretfully, the government cannot accept at this time.", "We must decline. Public opinion would not allow it."],
      nonaligned: ["We must decline. Our independence comes first.", "Our government cannot agree to this."],
    },
    NONE: {
      fascist: ["Your letter has been received and noted in Rome and Berlin alike.", "We have read your words. Deeds will tell us more."],
      communist: ["Your letter has been received and will be studied.", "Noted. The Commissariat will watch what you do."],
      democratic: ["We thank you for your letter and will consider it carefully.", "Your message has been received with interest."],
      nonaligned: ["Your letter has been received. We remain attentive.", "We thank you for your message."],
    },
  };
  function pouch(g, them, a) {
    const n = g.nations[them], v = a ? (a.lean === "UNDECIDED" ? (a.score >= 0 ? "ACCEPT" : "REFUSE") : a.lean) : "NONE";
    const list = POUCH[v][n.ideology] || POUCH[v].nonaligned;
    let text = list[(g.clock.now().day + them) % list.length];
    if (v === "NONE" && n.ideology === "fascist" && n.tag !== "GER" && n.tag !== "ITA") text = "We have read your words. Deeds will tell us more.";
    return { verdict: v, mood: "NEUTRAL", text, offline: true };
  }

  // a computer government writes first: an offer or an ultimatum to the player (streams into the event window)
  const PURPOSE = {
    alliance: P => "inviting " + P + " to join you as allies",
    nap: P => "proposing a non-aggression pact for two years with " + P,
    cede: (P, lands) => "demanding that " + P + " hand over " + lands + " to you, or face war",
  };
  async function compose({ game, from, type, lands, onText }) {
    if (state === "offline") return null;
    const P = game.player.name;
    const messages = [{ role: "system", content: briefing(game, from, null).replace(/- Write the letter first[\s\S]*$/, "- Write only the letter, then end with the tag [NONE|NEUTRAL].") },
      { role: "user", content: "(Write a letter to the government of " + P + ", " + PURPOSE[type](P, lands) + ". Make your reasons plain, in your own voice.)" }];
    const OPEN = { alliance: ["We propose", "Let us stand together", "Our government invites you", "We offer you our hand"], nap: ["We propose a pact", "Let there be peace between us", "We offer you a pact"],
      cede: ["We demand", "The government demands", "This is our final word", "Hear our terms"] }[type];
    const opener = OPEN ? OPEN[Math.floor(Math.random() * OPEN.length)] : null;
    try { const out = await stream(messages, ["NONE"], onText, opener); state = "ready"; return out.text; }
    catch (e) { state = "offline"; return null; }
  }

  root.PPDiplomat = { ask, compose, check, briefing, get state() { return state; } };
})(typeof window !== "undefined" ? window : globalThis);
