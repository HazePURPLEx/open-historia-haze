/*! Open Historia — how a boat of the Liss sounds: a low hum like a bowed glass, water along its sides, a chime when it rises © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// No recording: the browser's own sound. Three soft voices a fifth and an octave apart, a rush of water that opens the faster it goes. It begins with `start()`, which has to come from a key or a press.
export const createHum = ({ Context = globalThis.AudioContext } = {}) => {
  let c = null, out = null, voices = null, water = null, on = false, volume = 0.6, up = false, last = -9;
  const make = () => {
    if (c || !Context) return; c = new Context(); out = c.createGain(); out.gain.value = 0; out.connect(c.destination);
    const veil = c.createBiquadFilter(); veil.type = "lowpass"; veil.frequency.value = 420; veil.Q.value = 0.6; const body = c.createGain(); body.gain.value = 0.0; veil.connect(body).connect(out); voices = { veil, body, all: [[55, "sine", 0.5], [82.5, "triangle", 0.26], [110.4, "sine", 0.20], [219.6, "sine", 0.05]].map(([freq, type, much]) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = freq; g.gain.value = much; o.connect(g).connect(veil); o.start(); return { o, freq }; }) };
    // (A slow beating, as of something alive.)
    const slow = c.createOscillator(), deep = c.createGain(); slow.frequency.value = 0.9; deep.gain.value = 0.05; slow.connect(deep).connect(body.gain); slow.start(); voices.slow = slow;
    const long = c.sampleRate * 2, noise = c.createBuffer(1, long, c.sampleRate), d = noise.getChannelData(0); let was = 0; for (let k = 0; k < long; k += 1) { was = was * 0.86 + (Math.random() * 2 - 1) * 0.14; d[k] = was * 2.4; } for (let k = 0; k < 4000; k += 1) { const t = k / 4000; d[k] = d[k] * t + d[long - 4000 + k] * (1 - t); }
    const s = c.createBufferSource(), low = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.loop = true; s.loopEnd = 2 - 4000 / c.sampleRate; low.type = "bandpass"; low.frequency.value = 500; low.Q.value = 0.5; g.gain.value = 0; s.connect(low).connect(g).connect(out); s.start(); water = { low, g, s };
  };
  const bell = (freq, much, long, at = c.currentTime) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = freq; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(much, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + long); o.connect(g).connect(out); o.start(at); o.stop(at + long + 0.05); };
  return {
    get volume() { return volume; }, set volume(v) { volume = v; if (on && out) out.gain.setTargetAtTime(v * 0.5, c.currentTime, 0.1); },
    start() { make(); if (!c) return; on = true; c.resume?.(); out.gain.cancelScheduledValues(c.currentTime); out.gain.setTargetAtTime(volume * 0.5, c.currentTime, 0.35); }, stop() { on = false; if (c) out.gain.setTargetAtTime(0, c.currentTime, 0.4); },
    at({ speed, power, lift, turn }) { if (!on || !c) return; const now = c.currentTime, v = Math.min(1, Math.abs(speed) / 32); for (const { o, freq } of voices.all) o.frequency.setTargetAtTime(freq * (1 + 0.62 * v + 0.10 * power), now, 0.18); voices.veil.frequency.setTargetAtTime(300 + 900 * v + 260 * power, now, 0.15); voices.body.gain.setTargetAtTime(0.16 + 0.20 * power + 0.12 * v, now, 0.15); water.low.frequency.setTargetAtTime(380 + 1500 * v, now, 0.2); water.g.gain.setTargetAtTime(Math.min(0.55, v * 0.9 * (1 - 0.35 * lift) + turn * v * 0.5), now, 0.15); if (lift > 0.6 !== up && now - last > 1) { up = lift > 0.6; last = now; if (up) { bell(659, 0.05, 1.6); bell(988, 0.035, 2.0, now + 0.09); } } },
    knock(hard) { if (!on || !c || c.currentTime - last < 0.15) return; last = c.currentTime; bell(92, Math.min(0.5, hard * 0.06), 0.35); bell(147, Math.min(0.25, hard * 0.03), 0.22); }, gate() { if (!on || !c) return; for (const [k, f] of [440, 660, 990, 1320].entries()) bell(f, 0.06, 2.2, c.currentTime + k * 0.07); },
    dispose() { on = false; c?.close?.(); c = null; },
  };
};
