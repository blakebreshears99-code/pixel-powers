// Checks the new (altOnly) focus trees in tools/focus: ids, links, board squares, modifier ranges, icons, names,
// action targets, technologies, all four ideologies, and that each political path can be walked to its end.
// Usage: node tools/bonsai/validate.js [TAG ...]   (default: every altOnly tree)
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..", "..");
const { createFocus } = require(root + "/src/game/focus.js");
const techs = require(root + "/src/game/techs.js");
global.window = global;
const local = fs.existsSync(root + "/local/hoi4/worldstates.js") ? root + "/local/hoi4" : root + "/src";
require(local + "/worldmap.js");
require(local + "/worldstates.js");
const START = require(root + "/src/game/start1936.js");
const TECH = new Set((techs.TECHS || techs).map(t => t.id));
const ICONS = new Set([...fs.readFileSync(root + "/index.html", "utf8").matchAll(/id="(f-[a-z0-9-]+)"/g)].map(m => m[1]));
const RANGE = { stability: [-0.03, 0.055], ppPerDay: [0.025, 0.05], milOutput: [0.025, 0.06], civOutput: [0.025, 0.055], researchSpeed: [0.025, 0.04],
  manpowerRate: [0.003, 0.004], civBuild: [0.03, 0.05] };
const IDEOLOGIES = ["fascist", "democratic", "communist", "nonaligned"];
const tags = new Set(window.WORLDMAP.nations.map((n, i) => n[2] || window.WORLDMAP.info?.[i]?.tag).concat((START.successors || []).map(x => x[2]), (START.releasables || []).map(x => x[2])));
const stateNames = new Set(window.WORLDSTATES.states.map(s => s.name));
const dir = root + "/tools/focus";
const wanted = process.argv.slice(2).length ? process.argv.slice(2)
  : fs.readdirSync(dir).filter(f => /^[A-Z]{3}\.js$/.test(f) && require(path.join(dir, f)).altOnly).map(f => f.slice(0, 3));
const otherIds = new Set();
for (const f of fs.readdirSync(dir).filter(f => /^[A-Z]{3}\.js$/.test(f) || f === "GENERIC.js")) {
  if (wanted.includes(f.slice(0, 3))) continue;
  const t = require(path.join(dir, f));
  for (const x of Array.isArray(t) ? t : t.focuses) otherIds.add(x.id);
}

let bad = 0;
for (const tag of wanted) {
  const problems = [], fail = m => problems.push(m);
  const tree = require(`${dir}/${tag}.js`);
  const list = tree.focuses, byId = new Map(list.map(f => [f.id, f]));
  if (!tree.altOnly) fail("not marked altOnly");
  if (byId.size !== list.length) fail("duplicate ids");
  const squares = new Set(), names = new Set(), got = new Set();
  let civ = 0, mil = 0, infra = 0;
  for (const f of list) {
    if (!f.id.startsWith(tag.toLowerCase() + "_")) fail(f.id + ": id without the tag prefix");
    if (otherIds.has(f.id)) fail(f.id + ": id used by another tree");
    const sq = f.x + "," + f.y;
    if (squares.has(sq)) fail(f.id + ": square " + sq + " taken");
    squares.add(sq);
    if (!Number.isInteger(f.x) || !Number.isInteger(f.y) || f.x < 0 || f.y < 0) fail(f.id + ": bad square");
    const name = f.name.toLowerCase().replace(/^the /, "");
    if (names.has(name)) fail(f.id + ": name repeated: " + f.name);
    names.add(name);
    if (![35, 70].includes(f.days)) fail(f.id + ": days " + f.days);
    if (!f.text || f.text.length < 30) fail(f.id + ": no text");
    if (f.icon && !ICONS.has(f.icon)) fail(f.id + ": unknown icon " + f.icon);
    if (f.path && f.branch !== "political") fail(f.id + ": path outside politics");
    for (const k of ["requires", "requiresAny", "excludes"]) for (const r of f[k] || []) {
      if (!byId.has(r)) fail(f.id + ": " + k + " unknown " + r);
      else if (k !== "excludes" && byId.get(r).y >= f.y) fail(f.id + ": " + r + " is not above it");
    }
    for (const [k, v] of Object.entries(f.modifiers || {})) if (!RANGE[k] || v < RANGE[k][0] || v > RANGE[k][1]) fail(`${f.id}: modifier ${k} ${v}`);
    const r = f.reward || {};
    civ += r.civ || 0; mil += r.mil || 0; infra += r.infra || 0;
    if (r.ideology) got.add(r.ideology);
    for (const t of r.tech || []) if (!TECH.has(t)) fail(f.id + ": unknown tech " + t);
    if (r.spirit) for (const [k, v] of Object.entries(r.spirit.modifiers)) if (!RANGE[k] || v < RANGE[k][0] || v > RANGE[k][1]) fail(`${f.id}: spirit ${k} ${v}`);
    for (const a of f.actions || []) {
      if (a.type === "government") got.add(a.ideology);
      if (a.target && !tags.has(a.target)) fail(f.id + ": unknown target " + a.target);
      if (a.target === tag) fail(f.id + ": targets itself");
      for (const s of a.states || []) if (!stateNames.has(s)) fail(f.id + ": unknown state " + s);
    }
  }
  for (const i of IDEOLOGIES) if (!got.has(i)) fail("cannot reach " + i);
  // walk each path: take everything open that is on it or on no path; what is left must be a rival of something taken
  for (const p of new Set(list.map(f => f.path).filter(Boolean))) {
    const engine = createFocus(list);
    for (let moved = true; moved;) {
      moved = false;
      for (const f of list) if ((!f.path || f.path === p) && engine.status(f.id) === "open") { engine.complete(f.id); moved = true; }
    }
    for (const f of list) if ((!f.path || f.path === p) && !engine.isDone(f.id) && engine.status(f.id) !== "excluded") fail(`path ${p}: ${f.id} can never be reached`);
    if (!list.some(f => f.path === p && f.reward?.spirit && engine.isDone(f.id))) fail(`path ${p}: its capstone is never reached`);
  }
  console.log(`${tag}: ${list.length} focuses, factory rewards civ ${civ} mil ${mil} infra ${infra}${problems.length ? " - PROBLEMS:\n  " + problems.join("\n  ") : " - ok"}`);
  bad += problems.length;
}
process.exitCode = bad ? 1 : 0;
