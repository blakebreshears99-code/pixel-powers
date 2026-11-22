// Regression checks for src/sound.js with a mocked Web Audio API.
// Run: node tests/sound.test.js
const fs = require("fs");
const listeners = {};
const oscs = [];
function Ctx() {
  this.state = "suspended"; this.currentTime = 0; this.destination = {};
  this.createOscillator = () => {
    const o = { type: "", frequency: { setValueAtTime() {} }, dc: 0, stopped: 0,
      connect() {}, disconnect() { o.dc++; }, start() {}, stop() { o.stopped++; } };
    oscs.push(o); return o;
  };
  this.createGain = () => ({ gain: { setValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {}, disconnect() {} });
  this.createBiquadFilter = () => ({ frequency: {}, connect() {}, disconnect() {} });
  this.resume = () => { this.state = "running"; return Promise.resolve(); };
  this.suspend = () => { this.state = "suspended"; return Promise.resolve(); };
}
global.window = { AudioContext: Ctx, addEventListener(t, fn) { listeners[t] = fn; } };
eval(fs.readFileSync(require("path").join(__dirname, "..", "src", "sound.js"), "utf8"));
const S = window.PixelSound;

let fails = 0;
const check = (ok, msg) => { console.log((ok ? "PASS " : "FAIL ") + msg); if (!ok) fails++; };

S.click();
check(oscs.length === 0, "no sound before a user gesture");
listeners.pointerdown();                 // user gesture unlocks audio
S.click();
check(oscs.length === 2, "click plays two notes after the gesture");
oscs.forEach(o => o.onended());          // natural completion
check(oscs.every(o => o.dc === 1), "each voice disconnected exactly once on natural end");
oscs.forEach(o => o.onended && o.onended()); // a second end event must be harmless
check(oscs.every(o => o.dc === 1), "repeat end events don't disconnect again");

oscs.length = 0;
S.horn();
check(oscs.length === 3, "horn schedules three notes");
S.setEnabled(false);                     // mute mid-horn
check(oscs.every(o => o.stopped === 2 && o.dc === 1), "mute stops (beyond the scheduled stop) and disconnects every voice once");
S.tick();
check(oscs.length === 3, "no sounds while muted");
process.exit(fails ? 1 : 0);
