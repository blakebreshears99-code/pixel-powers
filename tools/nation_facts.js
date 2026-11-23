// Facts per nation for writing challenge ratings: land neighbours, nearby powers, industry. Writes local/drafts/nation-facts.json.
// Usage: node tools/nation_facts.js   (needs the HOI4 import in local/hoi4)
global.window = global;
const path = require("path"), fs = require("fs"), root = path.join(__dirname, "..");
require(path.join(root, "local/hoi4/worldmap.js")); require(path.join(root, "local/hoi4/worldstates.js"));
const WM = window.WORLDMAP, W = WM.width, H = WM.height;
const owner = new Int16Array(W * H), raw = Buffer.from(WM.rle, "base64");
for (let i = 0, k = 0; i < raw.length; i += 2) { const v = raw[i], n = raw[i + 1]; owner.fill(v === 0 ? -1 : v === 1 ? -2 : v - 2, k, k + n); k += n; }
const N = WM.nations.length, border = Array.from({ length: N }, () => new Map());
const sx = new Float64Array(N), sy = new Float64Array(N), cnt = new Float64Array(N);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const o = owner[y * W + x]; if (o < 0) continue;
  sx[o] += x; sy[o] += y; cnt[o]++;
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const xx = (x + dx) % W, yy = y + dy; if (yy >= H) continue;
    const p = owner[yy * W + xx];
    if (p >= 0 && p !== o) { border[o].set(p, (border[o].get(p) || 0) + 1); border[p].set(o, (border[p].get(o) || 0) + 1); }
  }
}
const tagOf = i => (WM.info[i] && WM.info[i].tag) || WM.nations[i][0];
const ind = {}; for (const s of WORLDSTATES.states) { const t = ind[s.owner] ||= { civ: 0, mil: 0, states: 0 }; t.civ += s.civ; t.mil += s.mil; t.states++; }
const MAJORS = ["GER", "SOV", "ENG", "FRA", "ITA", "JAP", "USA"];
const out = WM.nations.map((n, i) => {
  const tag = tagOf(i), info = WM.info[i] || {}, f = ind[tag] || { civ: 0, mil: 0, states: 0 };
  const cx = sx[i] / cnt[i], cy = sy[i] / cnt[i];
  const neighbours = [...border[i].entries()].filter(([, len]) => len >= 3).sort((a, b) => b[1] - a[1])
    .map(([j]) => { const t = tagOf(j), g = ind[t] || { civ: 0, mil: 0 }; return { tag: t, name: WM.nations[j][0], ideology: (WM.info[j] || {}).ideology, factories: g.civ + g.mil }; });
  const nearMajors = MAJORS.filter(t => t !== tag).map(t => {
    const j = WM.nations.findIndex((_, k) => tagOf(k) === t); if (j < 0) return null;
    let dx = Math.abs(sx[j] / cnt[j] - cx); dx = Math.min(dx, W - dx);
    return { tag: t, distancePx: Math.round(Math.hypot(dx, sy[j] / cnt[j] - cy)) };
  }).filter(Boolean).sort((a, b) => a.distancePx - b.distancePx).slice(0, 3);
  return { tag, name: n[0], fullName: info.fullName, ideology: info.ideology, civ: f.civ, mil: f.mil, states: f.states, population: info.population,
    landNeighbours: neighbours, nearestMajors: nearMajors, island: neighbours.length === 0 };
});
fs.writeFileSync(path.join(root, "local/drafts/nation-facts.json"), JSON.stringify(out, null, 1));
console.log(out.length + " nations written to local/drafts/nation-facts.json");
