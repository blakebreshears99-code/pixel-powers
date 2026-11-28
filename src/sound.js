// Tiny synthesized sound effects (no audio files).
// The AudioContext is created and resumed only from a real user gesture; timer-driven
// sounds (typewriter ticks) play only while the context is already running, so nothing queues up.
window.PixelSound = (function () {
  let ctx = null, enabled = true, volume = 1;
  const voices = new Set(); // every scheduled oscillator, so muting can cut them all

  function unlock() {
    if (!enabled) return;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume().catch(() => { /* stays silent */ });
    } catch (e) { ctx = null; }
  }
  // first pointer or key press anywhere unlocks audio
  ["pointerdown", "keydown"].forEach(t => window.addEventListener(t, unlock, { capture: true, passive: true }));

  // shared cleanup for a voice that ended naturally or was cut by mute
  function releaseVoice(voice) {
    if (!voices.delete(voice)) return;
    voice.osc.onended = null;
    for (const n of new Set(voice.nodes)) { try { n.disconnect(); } catch (e) { /* already gone */ } }
  }

  const running = () => (enabled && ctx && ctx.state === "running" ? ctx : null);

  // one enveloped oscillator note
  function note(a, { type = "square", freq = 440, start = 0, dur = 0.05, gain: g0 = 0.05, attack = 0.004, release = 0.03, filter = 0 }) {
    const t = a.currentTime + start, gain = g0 * volume;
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
    const voice = { osc, nodes: [osc, node, g] };
    voices.add(voice);
    osc.onended = () => releaseVoice(voice);
    osc.start(t); osc.stop(t + dur + release + 0.02);
  }

  return {
    setVolume(v) { volume = v; },
    setEnabled(v) {
      enabled = v;
      if (v) return;
      // stop every voice, including notes scheduled to start later, so nothing resumes on unmute
      for (const voice of [...voices]) { try { voice.osc.stop(); } catch (e) { /* not started */ } releaseVoice(voice); }
      if (ctx && ctx.state === "running") ctx.suspend().catch(() => {});
    },
    // soft switch click when a nation is picked (plays once a gesture has unlocked audio)
    click() {
      const a = running(); if (!a) return;
      note(a, { freq: 1400, dur: 0.012, gain: 0.035, release: 0.02 });
      note(a, { freq: 700, start: 0.018, dur: 0.012, gain: 0.025, release: 0.03 });
    },
    // faint typewriter tick (timer-driven: never unlocks, never queues)
    tick() {
      const a = running(); if (!a) return;
      note(a, { type: "square", freq: 2200 + Math.random() * 400, dur: 0.004, gain: 0.012, release: 0.01 });
    },
    // rubber stamp: a low thud with a papery slap on top
    stamp() {
      const a = running(); if (!a) return;
      note(a, { type: "triangle", freq: 85, dur: 0.05, gain: 0.09, attack: 0.002, release: 0.08 });
      note(a, { type: "square", freq: 160, dur: 0.015, gain: 0.03, attack: 0.001, release: 0.04, filter: 900 });
    },
    // telegraph: three short Morse beeps (timer-free: scheduled on the audio clock)
    telegraph() {
      const a = running(); if (!a) return;
      [0, 0.09, 0.27].forEach((t, i) => note(a, { type: "sine", freq: 880, start: t, dur: i === 1 ? 0.12 : 0.05, gain: 0.03, release: 0.01 }));
    },
    // page turn: a quick soft rustle
    page() {
      const a = running(); if (!a) return;
      const len = Math.floor(a.sampleRate * 0.09), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
      src.buffer = buf; bp.type = "bandpass"; bp.frequency.value = 1600; bp.Q.value = 0.7;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.025, t + 0.02); g.gain.linearRampToValueAtTime(0, t + 0.09);
      src.connect(bp).connect(g).connect(a.destination);
      const voice = { osc: src, nodes: [src, bp, g] };
      voices.add(voice);
      src.onended = () => releaseVoice(voice);
      src.start(t); src.stop(t + 0.1);
    },
    // two-tone brass horn for Start (plays once a gesture has unlocked audio)
    horn() {
      const a = running(); if (!a) return;
      const opts = { type: "sawtooth", gain: 0.06, attack: 0.05, release: 0.25, filter: 1400 };
      note(a, { ...opts, freq: 196, dur: 0.28 });             // G3
      note(a, { ...opts, freq: 294, start: 0.3, dur: 0.55 }); // D4
      note(a, { ...opts, freq: 147, start: 0.3, dur: 0.55, gain: 0.04 }); // D3 underneath
    },
  };
})();
