// Treaties in your own words: read the terms out of a letter ("I won't attack Poland, and you give me Memel"),
// so the game can weigh them and then hold both sides to them. Plain JS, no DOM; used by diplomacy.js.
//
// readTreaty(text, { me, them, nations, states }) -> { terms: [term], unread: [clause] }
// A term is one of:
//   { type: "cede", by, to, states: [index] }          land changes hands now (the owner gives it)
//   { type: "nap", months }                             neither attacks the other
//   { type: "noWar", by, target, months }               `by` promises not to attack `target`
//   { type: "access", by }                              `by` lets the other's troops through
//   { type: "alliance" }                                the two become allies
//   { type: "guarantee", by, target }                   `by` guarantees `target`'s independence
//   { type: "demil", by, states: [index], months }      `by` keeps no troops in those states
//   { type: "arms", by, family, amount }                `by` hands over equipment now
// `by` and `to` are nation ids (me or them).
(function (root) {
  const ARMS = { rifle: "infantry_equipment", rifles: "infantry_equipment", "small arms": "infantry_equipment", gun: "artillery", guns: "artillery",
    artillery: "artillery", cannon: "artillery", tank: "light_tank", tanks: "light_tank", truck: "truck", trucks: "truck", lorries: "truck", lorry: "truck",
    "anti-tank": "anti_tank", "anti-air": "anti_air", "aa guns": "anti_air", "at guns": "anti_tank",
    fighter: "fighter", fighters: "fighter", bomber: "bomber", bombers: "bomber", "dive bombers": "cas", "dive bomber": "cas" };
  const NUMBER = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twenty: 20, fifty: 50,
    hundred: 100, "a hundred": 100, thousand: 1000, "a thousand": 1000 };
  const DEFAULT_MONTHS = 24;
  // words too common in place names to pick a region by ("North Rhine", "Upper Silesia" -> only the region word counts)
  const COMMON = new Set(["north", "south", "eastern", "western", "northern", "southern", "central", "upper", "lower", "greater", "province", "region", "territory", "district", "islands", "island", "coast", "county", "oblast", "krai", "state"]);

  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const words = s => new RegExp("(^|[^a-zà-ɏ])(" + s + ")(?=$|[^a-zà-ɏ])", "i");

  function readTreaty(text, { me, them, nations, states }) {
    const N = id => nations[id];
    // countries by name (longest first, so "South Africa" wins over "Africa")
    const countries = nations.filter(n => n.states.length).map(n => [n.name.toLowerCase(), n.id]).sort((a, b) => b[0].length - a[0].length);
    // states of the two parties, by name (others can't be traded in a treaty between two)
    const ours = states.filter(s => s.owner === me || s.owner === them).map(s => [s.name.toLowerCase(), s.index, s.owner]).filter(([n]) => n.length >= 3).sort((a, b) => b[0].length - a[0].length);

    const clauses = String(text || "").replace(/\s+/g, " ")
      .split(/[.;!?]+(?!\d)|,(?!\d{3})\s*(?:and\s+|but\s+)?|\s+(?:and|but|while|whereas|in return|in exchange|if)\s+/i)
      .map(c => c.trim()).filter(c => c.length > 2);
    const terms = [], unread = [];
    const months = c => {
      const m = c.match(/for (\d+|a|an|one|two|three|four|five|ten) (year|years|month|months)/i);
      if (!m) return null;
      const n = /^\d+$/.test(m[1]) ? Number(m[1]) : NUMBER[m[1].toLowerCase()] || 1;
      return /year/i.test(m[2]) ? n * 12 : n;
    };
    // who does it: the first party named as the subject ("I", "we", "you", or a country's name), else `fallback`
    const subject = (c, fallback) => {
      const lc = c.toLowerCase().replace(/^(and|also|then|so|now|but|finally)\s+/, "");
      const first = lc.split(/\s+/)[0].replace(/[^a-zà-ɏ']/g, "");
      if (/^(i|we|i'll|we'll|i'd|we'd|my|our)$/.test(first)) return me;
      if (/^(you|you'll|you'd|your)$/.test(first)) return them;
      if (lc.startsWith(N(me).name.toLowerCase())) return me;
      if (lc.startsWith(N(them).name.toLowerCase())) return them;
      return fallback;
    };
    const countryIn = (c, skip) => {
      const lc = " " + c.toLowerCase() + " ";
      for (const [name, id] of countries) if (id !== skip && words(esc(name)).test(lc)) return id;
      if (/\b(you|your country|your nation|you people)\b/i.test(c)) return them;
      if (/\b(me|us|my country|our country)\b/i.test(c)) return me;
      return -1;
    };
    const statesIn = c => {
      const lc = " " + c.toLowerCase() + " ", out = [];
      let rest = lc;
      for (const [name, idx, owner] of ours) if (words(esc(name)).test(rest)) { out.push([idx, owner]); rest = rest.replace(new RegExp(esc(name), "ig"), " "); }
      // a region by its own word: "the Sudetenland" is North and South Sudetenland and Sudeten Silesia
      const said = rest.split(/[^a-zà-ɏ]+/).filter(w => w.length >= 6 && !COMMON.has(w));
      for (const [name, idx, owner] of ours) {
        if (out.some(([i]) => i === idx)) continue;
        const own = name.split(/[^a-zà-ɏ]+/).filter(w => w.length >= 6 && !COMMON.has(w));
        if (own.some(t => said.some(w => w === t || (w.startsWith(t) && t.length >= 6) || (t.startsWith(w) && w.length >= 7)))) out.push([idx, owner]);
      }
      return out;
    };
    const other = id => (id === me ? them : me);
    const add = t => { if (!terms.some(x => JSON.stringify(x) === JSON.stringify(t))) terms.push(t); };

    let lastArms = -1, lastCede = false, lastMonthly = false;
    for (const c of clauses) {
      const lc = c.toLowerCase();
      let read = false;
      // non-aggression between the two
      if (/non-?aggression|not (attack|fight) each other|never (attack|fight) each other|peace between us|no war between us/.test(lc)) { add({ type: "nap", months: months(c) || DEFAULT_MONTHS }); read = true; }
      // an alliance
      else if (/\b(alliance|allies|ally|join (my|our|your) (side|pact|faction|alliance))\b/.test(lc) && !/\bnot\b|\bnever\b/.test(lc)) { add({ type: "alliance" }); read = true; }
      // military access
      if (/military access|right of passage|troops (pass|through|cross)|pass through|march through|transit/.test(lc)) {
        const by = /\b(let|give|grant|allow|open)\b.*\b(you|your)\b/.test(lc) && subject(c, them) === me ? me : subject(c, them) === me && !/(my|our) troops/.test(lc) ? me : them;
        add({ type: "access", by }); read = true;
      }
      // a promise not to attack someone
      if (/stay out of|keep out of|leave .* alone|(won'?t|will not|shall not|never|promise not to|not)( to)? (attack|invade|declare war|go to war|march on|move against|touch)/.test(lc) && !/troops out of|army out of|soldiers out of/.test(lc)) {
        const by = subject(c, them);
        // the target is whoever is named after the subject ("You will never attack me": me, not you)
        let target = countryIn(c.replace(new RegExp("^\\s*(?:and |also |then )?(" + esc(N(by).name) + "|you'll|you|i'll|i|we'll|we)\\b", "i"), ""), by);
        if (target < 0) target = other(by);
        if (target === other(by) && target !== -1 && /each other/.test(lc)) add({ type: "nap", months: months(c) || DEFAULT_MONTHS });
        else if (target >= 0 && target !== by) add({ type: "noWar", by, target, months: months(c) || DEFAULT_MONTHS });
        read = true;
      }
      // guarantees
      if (/guarantee/.test(lc)) {
        const by = subject(c, them), target = countryIn(c.replace(/^\s*\w+/, ""), by);
        if (target >= 0 && target !== by) { add({ type: "guarantee", by, target }); read = true; }
      }
      // land: whoever owns a named state hands it to the other party
      // ("hand over Danzig and Memel": a clause that is only a place name carries on the hand-over before it)
      if (/\b(give|gives|hand|hands|cede|cedes|transfer|return|returns|yield|surrender|goes to|go to|become|becomes|belong|belongs)\b/.test(lc) || (lastCede && statesIn(c).length && c.split(/\s+/).length <= 4)) {
        const found = statesIn(c);
        const byOwner = new Map(); for (const [idx, owner] of found) { if (!byOwner.has(owner)) byOwner.set(owner, []); byOwner.get(owner).push(idx); }
        for (const [owner, list] of byOwner) add({ type: "cede", by: owner, to: other(owner), states: list });
        if (found.length) read = true;
        lastCede = found.length > 0;
      } else lastCede = false;
      // demilitarised zones
      if (/demilitari[sz]|no troops in|keep (my|our|your) (troops|army|armies|soldiers|forces) out of|withdraw (my|our|your) (troops|army|forces) from/.test(lc)) {
        const found = statesIn(c);
        const by = /\b(your)\b (troops|army|armies|soldiers|forces)/.test(lc) ? them : /\b(my|our)\b (troops|army|armies|soldiers|forces)/.test(lc) ? me : found.length ? found[0][1] : subject(c, them);
        const list = found.filter(([, o]) => o === by).map(([i]) => i);
        if (list.length) { add({ type: "demil", by, states: list, months: months(c) || DEFAULT_MONTHS }); read = true; }
      }
      // equipment
      const arms = lc.match(/(\d[\d,]*|a hundred|a thousand|hundred|thousand|twenty|fifty|ten)\s+(rifles|rifle|small arms|guns|gun|artillery|cannon|tanks|tank|trucks|truck|lorries|anti-tank|anti-air|aa guns|at guns|dive bombers|dive bomber|fighters|fighter|bombers|bomber)/);
      if (arms) {
        const n = /^\d/.test(arms[1]) ? Number(arms[1].replace(/,/g, "")) : NUMBER[arms[1]] || 0;
        // "... 500 rifles and 20 tanks": a clause that starts with the number carries on the one before
        const by = /^\d/.test(lc) && lastArms >= 0 ? lastArms : /\b(send|give|hand)\s+(me|us)\b/.test(lc) ? them : subject(c, /\b(i|we)\b/.test(lc) ? me : them);
        lastArms = by;
        // "every month" / "monthly": a standing shipment, for the treaty's length
        const monthly = /every month|each month|monthly|a month\b|per month/.test(lc) || (/^\d/.test(lc) && lastMonthly);
        lastMonthly = monthly;
        if (n > 0) { add(monthly ? { type: "arms", by, family: ARMS[arms[2]], amount: Math.min(100000, n), monthly: true, months: months(c) || 12 } : { type: "arms", by, family: ARMS[arms[2]], amount: Math.min(100000, n) }); read = true; }
      }
      if (!read && !/^(in return|in exchange|or else|please|thank you|sincerely|yours|regards|dear)\b/i.test(c)) unread.push(c);
    }
    return { terms, unread };
  }

  // a term in plain words, from the reader's side or neutrally ("Germany promises not to attack Poland")
  function describe(t, nations, states) {
    const n = id => nations[id].name, st = list => list.map(i => states[i - 1].name).join(", ");
    const span = m => m ? " for " + (m % 12 ? m + " months" : m / 12 + (m === 12 ? " year" : " years")) : "";
    switch (t.type) {
      case "cede": return n(t.by) + " hands " + st(t.states) + " to " + n(t.to);
      case "nap": return "Non-aggression pact" + span(t.months);
      case "noWar": return n(t.by) + " will not attack " + n(t.target) + span(t.months);
      case "access": return n(t.by) + " grants military access";
      case "alliance": return "Alliance";
      case "guarantee": return n(t.by) + " guarantees " + n(t.target);
      case "demil": return n(t.by) + " keeps no troops in " + st(t.states) + span(t.months);
      case "arms": return n(t.by) + " sends " + t.amount.toLocaleString("en-GB") + " " + ({ infantry_equipment: "rifles", artillery: "guns", light_tank: "tanks", truck: "lorries", anti_tank: "anti-tank guns", anti_air: "anti-air guns", fighter: "fighters", bomber: "bombers", cas: "dive bombers" }[t.family] || t.family) + (t.monthly ? " every month" + span(t.months) : "");
    }
    return t.type;
  }

  const api = { readTreaty, describe };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPTreaty = api;
})(typeof window !== "undefined" ? window : globalThis);
