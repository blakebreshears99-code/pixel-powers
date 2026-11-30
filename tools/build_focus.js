// Bundles the focus trees and their data into src/game/focusData.js (one file the game loads).
// Edit the national trees, late-war branches and supporting data in tools/focus, then rebuild.
// Usage: node tools/build_focus.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), dir = path.join(__dirname, "focus");
const load = f => require(path.join(dir, f));

// an icon a player reads at a glance, for focuses that don't name one (generic and minor trees)
const ICON_RULES = [
  [a => (a.actions || []).some(x => x.type === "war"), "f-swords"],
  [a => (a.actions || []).some(x => x.type === "faction_create" || x.type === "faction_join" || x.type === "faction_invite"), "f-handshake"],
  [a => (a.actions || []).some(x => x.type === "guarantee"), "f-shield"],
  [a => (a.actions || []).some(x => ["annex", "claim", "puppet"].includes(x.type)), "f-map"],
  [a => a.reward && a.reward.ideology === "communist", "f-star"],
  [a => a.reward && a.reward.ideology === "democratic", "f-ballot"],
  [a => a.reward && a.reward.ideology === "fascist", "f-fist"],
  [a => (a.branch === "political" || a.branch === "diplomacy") && /\b(?:monarch|king|crown|royal|regen|throne|dynast)/i.test(a.name), "f-crown"],
  [a => (a.branch === "political" || a.branch === "diplomacy") && /\b(?:independ|liberat|free(dom)? |revolt|uprising)/i.test(a.name), "f-chain"],
  [a => (a.branch === "political" || a.branch === "diplomacy") && /\b(?:neutral|peace|pacif|mediat)/i.test(a.name), "f-dove"],
  [a => (a.branch === "political" || a.branch === "diplomacy") && /\b(?:propagand|radio|press|speech|broadcast)/i.test(a.name), "f-speech"],
  [a => (a.branch === "political" || a.branch === "diplomacy") && /\b(?:intellig|police|secret|spy|counter)/i.test(a.name), "f-eye"],
  [a => /\b(?:fort|line|bunker|defen[cs]e line|bastion)/i.test(a.name), "f-fort"],
  [a => /\b(?:radar|radio direction|signal)/i.test(a.name), "f-radar"],
  [a => /\b(?:rail|railway|road|motorway|autobahn|transport)/i.test(a.name), "f-rail"],
  [a => /\b(?:oil|fuel|petrol|refiner|synthetic)/i.test(a.name), "f-oil"],
  [a => /\b(?:steel|iron|smelt|foundr)/i.test(a.name), "f-steel"],
  [a => /\b(?:mine|mining|coal|ore|bauxite|chromium|tungsten)/i.test(a.name), "f-mine"],
  [a => /\b(?:research|science|universit|laborator|institute|academy)/i.test(a.name) || (a.reward && a.reward.researchSlot), "f-flask"],
  [a => /\b(?:tank|armou?r|panzer|mechani)/i.test(a.name), "f-tank"],
  [a => /\b(?:artiller|gun|howitzer|cannon)/i.test(a.name), "f-gun"],
  [a => /\b(?:rifle|infantry|small arms)/i.test(a.name), "f-rifle"],
  [a => /\b(?:bomb)/i.test(a.name), "f-bomber"],
  [a => /\b(?:submarin|u-boat|u boat)/i.test(a.name), "f-sub"],
  [a => /\b(?:port|dock|harbou?r|naval base|anchor)/i.test(a.name), "f-anchor"],
  [a => a.branch === "navy" || /\b(?:fleet|navy|naval|ship|cruiser|battleship|carrier|destroyer)/i.test(a.name), "f-ship"],
  [a => a.branch === "air" || /\b(?:air|aviation|plane|fighter)/i.test(a.name), "f-plane"],
  [a => /\b(?:trade|export|tariff|gold|finance|budget|bank|tax|currenc)/i.test(a.name), "f-coin"],
  [a => /\b(?:housing|welfare|worker|labou?r|social)/i.test(a.name), "f-house"],
  [a => /\b(?:machine|tool|engineer|plan|reform|moderni)/i.test(a.name), "f-gears"],
  [a => a.reward && (a.reward.civ || a.reward.mil), "f-factory"],
  [a => a.branch === "army" || a.branch === "military", "f-soldier"],
  [a => a.branch === "political", "f-flag"],
  [a => a.branch === "diplomacy", "f-handshake"],
  [a => a.branch === "economy" || a.branch === "industry", "f-factory"],
];
const iconFor = x => (ICON_RULES.find(([t]) => t(x)) || [0, "f-flag"])[1];
const trees = {};
// trees marked altOnly (the new ones): the computer uses them only in Alternate history (see src/game/game.js)
const altOnly = [];
for (const f of fs.readdirSync(dir).filter(f => /^[A-Z]{3}\.js$/.test(f) || f === "GENERIC.js")) {
  const t = load(f), tag = f.replace(".js", "");
  if (t.altOnly) altOnly.push(tag);
  trees[tag] = (Array.isArray(t) ? t : t.focuses).map(x => {
    const o = { id: x.id, name: x.name, days: x.days, x: x.x, y: x.y, branch: x.branch };
    if (x.path) o.path = x.path;
    for (const k of ["requires", "requiresAny", "excludes"]) if (x[k] && x[k].length) o[k] = x[k];
    if (x.year) o.year = x.year;
    if (x.modifiers && Object.keys(x.modifiers).length) o.modifiers = x.modifiers;
    if (x.reward && Object.keys(x.reward).length) o.reward = x.reward;
    if (x.actions && x.actions.length) o.actions = x.actions;
    if (x.text) o.text = x.text;
    o.icon = x.icon || iconFor(x);
    return o;
  });
}
// The generic tree is finished by small nations in every branch, so its factory rewards are rescaled to a
// whole-tree budget per branch (spread by cumulative rounding, earliest focuses first). Without this a minor
// gained ~140 factories from it.
const GENERIC_BUDGET = { industry: [5, 2], army: [0, 2], air: [0, 1], navy: [0, 1], political: [2, 1] };
if (trees.GENERIC) {
  for (const [branch, [civB, milB]] of Object.entries(GENERIC_BUDGET)) {
    const fs = trees.GENERIC.filter(f => f.branch === branch).sort((a, b) => a.y - b.y || a.x - b.x);
    for (const [key, budget] of [["civ", civB], ["mil", milB]]) {
      const total = fs.reduce((n, f) => n + ((f.reward && f.reward[key]) || 0), 0);
      if (!total) continue;
      let acc = 0, given = 0;
      for (const f of fs) {
        const v = (f.reward && f.reward[key]) || 0;
        if (!v) continue;
        acc += v * budget / total;
        const now = Math.round(acc) - given;
        given += now;
        if (now) f.reward[key] = now; else delete f.reward[key];
      }
    }
  }
  for (const f of trees.GENERIC) if (f.reward && !Object.keys(f.reward).length) delete f.reward;
}
// Bulgaria shares the baseline generic focuses and their factory budget.
trees.BUL = [...trees.GENERIC];
const lateDir = path.join(dir, "late");
for (const file of fs.readdirSync(lateDir).filter(f => f.endsWith(".json"))) {
  const tag = path.basename(file, ".json");
  const additions = require(path.join(lateDir, file));
  if (!trees[tag]) throw new Error("No base tree for " + tag);
  trees[tag].push(...additions);
}
const ai = load("focusAI.js");
const spirits = load("spirits1936.js");
const newsFile = path.join(dir, "focusNews.js");
const news = fs.existsSync(newsFile) ? require(newsFile) : {};

// events by id (Sol: local/drafts/focus/events/<TAG>.js)
const events = {};
const evDir = path.join(dir, "events");
if (fs.existsSync(evDir)) for (const f of fs.readdirSync(evDir).filter(f => f.endsWith(".js"))) for (const ev of require(path.join(evDir, f))) events[ev.id] = ev;
const data = { trees, ai, spirits, news, events, altOnly: altOnly.sort() };
const out = `// Generated by tools/build_focus.js. Edit the sources in tools/focus and rebuild.
(function (root) {
  const D = ${JSON.stringify(data)};
  if (typeof module !== "undefined" && module.exports) module.exports = D;
  else root.PP_FOCUS = D;
})(typeof window !== "undefined" ? window : globalThis);
`;
fs.writeFileSync(path.join(root, "src/game/focusData.js"), out);
const n = Object.values(trees).reduce((a, t) => a + t.length, 0);
console.log(`src/game/focusData.js: ${Object.keys(trees).length} trees, ${n} focuses, ${Object.keys(news).length} headlines, ${Object.keys(events).length} events, ${(out.length / 1024).toFixed(0)} KB`);
