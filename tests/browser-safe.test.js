// The game code runs in the browser too: no Node-only globals in src/ (a tuning knob read from process.env
// once slipped into army.js and would have thrown on the first pocket).
// Run: node tests/browser-safe.test.js
const assert = require("assert");
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..", "src");
const files = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (p.endsWith(".js")) files.push(p); } })(root);
for (const f of files) assert.ok(!/process\.env/.test(fs.readFileSync(f, "utf8")), path.relative(root, f) + " reads process.env");
console.log("browser-safe: " + files.length + " files checked");
