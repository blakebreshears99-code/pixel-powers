// Tiny synthesized sound effects (no audio files). Created lazily on the first user gesture.
window.PixelSound = (function () {
  let ctx = null, enabled = true;

  function audio() {
    if (!enabled) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }

  // one enveloped oscillator note
  function note(a, { type = "square", freq = 440, start = 0, dur = 0.05, gain = 0.05, attack = 0.004, release = 0.03, filter = 0 }) {
    const t = a.currentTime + start;
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.setValueAtTime(gain, t + dur);
    g.gain.linearRampToValueAtTime(0, t + dur + release);
    let node = osc;
    if (filter) {
      const f = a.createBiquadFilter();
      f.type = "lowpass"; f.frequency.value = filter;
      osc.connect(f); node = f;
    }
    node.connect(g); g.connect(a.destination);
    osc.start(t); osc.stop(t + dur + release + 0.02);
  }

  return {
    setEnabled(v) { enabled = v; },
    // soft switch click when a nation is picked
    click() {
      const a = audio(); if (!a) return;
      note(a, { freq: 1400, dur: 0.012, gain: 0.035, release: 0.02 });
      note(a, { freq: 700, start: 0.018, dur: 0.012, gain: 0.025, release: 0.03 });
    },
    // faint typewriter tick
    tick() {
      const a = audio(); if (!a) return;
      note(a, { type: "square", freq: 2200 + Math.random() * 400, dur: 0.004, gain: 0.012, release: 0.01 });
    },
    // two-tone brass horn for Start
    horn() {
      const a = audio(); if (!a) return;
      const opts = { type: "sawtooth", gain: 0.06, attack: 0.05, release: 0.25, filter: 1400 };
      note(a, { ...opts, freq: 196, dur: 0.28 });             // G3
      note(a, { ...opts, freq: 294, start: 0.3, dur: 0.55 }); // D4
      note(a, { ...opts, freq: 147, start: 0.3, dur: 0.55, gain: 0.04 }); // D3 underneath
    },
  };
})();
