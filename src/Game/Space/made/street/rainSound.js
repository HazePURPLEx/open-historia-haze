/*! Open Historia — made worlds: the sound of rain, made while it plays © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// No recording. A soft, low rush from everywhere, a finer one on the stone close by, and single drops from a gutter: two rolls of noise that begin again at different times, so that no turn is heard. Indoors a wall lies before it all and only the drops on the pane stay near. It is quiet by itself; `much` is how loud he has it.
const LONG = 7.3, SHORT = 4.1;
/** Noise whose high part is weak already (`dull` 0 to 1: how weak), its end drawn over into its beginning. */
export const roll = (n, dull, seed = 1) => { const over = Math.min(4000, n >> 2), raw = new Float32Array(n + over), out = new Float32Array(n); let a = seed, low = 0, most = 0; for (let i = 0; i < raw.length; i += 1) { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; low += (a / 2147483648 - 1 - low) * (1 - dull); raw[i] = low; } for (let i = 0; i < n; i += 1) { const k = i < over ? i / over : 1; out[i] = raw[i] * Math.sqrt(k) + (k < 1 ? raw[n + i] * Math.sqrt(1 - k) : 0); most = Math.max(most, Math.abs(out[i])); } for (let i = 0; i < n; i += 1) out[i] /= most; return out; };

/** It begins with `start()`, which has to come from a key or a press. */
export const createRainSound = ({ Context = globalThis.AudioContext, make = null } = {}) => {
  let c = null, all = null, wall = null, fine = null, pane = null, timer = 0, loud = 0.6, within = false, falls = 1;
  const noise = (long, dull, seed) => { const n = Math.floor(c.sampleRate * long), b = c.createBuffer(1, n, c.sampleRate); b.copyToChannel(roll(n, dull, seed), 0); const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.start(); return s; };
  const gain = (v) => { const g = c.createGain(); g.gain.value = v; return g; }, pass = (type, f, q = 0.5) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  // (One drop: a short round note that falls a little; never two alike, never on a beat.)
  const drop = () => { if (!c || c.state !== "running" || falls < 0.05) return; const at = c.currentTime + Math.random() * 0.2, o = c.createOscillator(), g = gain(0), f = (within ? 900 : 620) * (1 + Math.random() * 0.9); o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f * 0.6, at + 0.05); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime((within ? 0.010 : 0.016) * (0.4 + Math.random() * 0.6), at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.07); o.connect(g).connect(all); o.start(at); o.stop(at + 0.09); };
  const set = (quick = false) => { if (!c) return; const now = c.currentTime, to = (node, v) => (quick ? node.setValueAtTime(v, now) : node.setTargetAtTime(v, now, 0.18)); to(all.gain, loud * falls); to(wall.frequency, within ? 330 : 2600); to(fine.gain, within ? 0 : 0.030); to(pane.gain, within ? 0.012 : 0); };
  return {
    get on() { return Boolean(c) && c.state === "running"; },
    start() {
      if (!c) { if (!make && !Context) return; c = make ? make() : new Context(); all = gain(0); wall = pass("lowpass", 2600); fine = gain(0); pane = gain(0); const rush = noise(LONG, 0.86, 11), near = noise(SHORT, 0.35, 29); rush.connect(pass("highpass", 120)).connect(gain(0.115)).connect(wall).connect(all); near.connect(pass("bandpass", 3400, 0.4)).connect(fine).connect(all); near.connect(pass("bandpass", 1500, 0.8)).connect(pane).connect(all); all.connect(c.destination); set(true); timer = setInterval(drop, 420); }
      void c.resume?.();
    },
    /** `inside`: a roof is over him and the door is shut. */
    at(inside) { if (inside !== within) { within = inside; set(); } },
    /** 0 to 1: how loud he has it. */ loud(much) { loud = much; set(); },
    /** 0 to 1: how much of it falls (0: it has stopped, everything has). */ falls(much) { falls = much; set(); },
    dispose() { clearInterval(timer); void c?.close?.(); c = null; },
  };
};
