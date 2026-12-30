/*! Open Historia — a swarm: what hundreds of legs sound like, made of noise as it is heard: no recordings © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
export const createSkitter = () => {
  let ctx = null, out, legs, low, noise, last = 0;
  const start = () => {
    ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination); const { sampleRate: rate } = ctx, long = Math.floor(rate * 3.7), dry = ctx.createBuffer(2, long, rate); noise = ctx.createBuffer(1, rate, rate); { const d = noise.getChannelData(0); for (let n = 0; n < rate; n += 1) d[n] = Math.random() * 2 - 1; }
    // Thousands of small dry ticks, each of its own height, close together: heard at once they are a rustle that never repeats itself plainly.
    for (let c = 0; c < 2; c += 1) { const d = dry.getChannelData(c); for (let k = 0; k < 1500; k += 1) { const at = Math.floor(Math.random() * long), hz = 1300 + Math.random() ** 2 * 5200, many = Math.floor(rate * (0.002 + Math.random() * 0.006)), loud = 0.08 + Math.random() ** 4 * 0.6; for (let n = 0; n < many; n += 1) d[(at + n) % long] += Math.sin((n / rate) * hz * 6.2832) * (Math.random() * 0.7 + 0.3) * loud * (1 - n / many) ** 2; } }
    const loop = (buffer, type, hz, q) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buffer; s.loop = true; f.type = type; f.frequency.value = hz; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(); return { s, f, g }; };
    legs = loop(dry, "lowpass", 5200, 0.4); low = loop(noise, "lowpass", 150, 0.6);
  };
  const on = () => ctx?.state === "running";
  return {
    wake() { if (!ctx) start(); ctx.resume(); },
    /** `near`: how many of them are close, each counted by how near it is; `all`: how many run at all. */
    swarm(near, all) { if (!on() || ctx.currentTime - last < 0.08) return; last = ctx.currentTime; legs.g.gain.setTargetAtTime(Math.min(1.1, near ** 0.6 * 0.12), last, 0.18); legs.s.playbackRate.setTargetAtTime(0.9 + Math.min(0.35, near * 0.006), last, 0.3); low.g.gain.setTargetAtTime(Math.min(0.75, Math.sqrt(all) * 0.026), last, 0.6); },
    /** A giant sets down its feet. */
    thud(far, pan) { if (!on()) return; const at = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(), loud = 0.9 / (1 + far * 0.07); o.frequency.setValueAtTime(74, at); o.frequency.exponentialRampToValueAtTime(30, at + 0.24); g.gain.setValueAtTime(loud, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.3); p.pan.value = pan; o.connect(g); g.connect(p); p.connect(out); o.start(at); o.stop(at + 0.32); },
    /** One shot of a turret, so far off. */
    gun(far, pan) { if (!on()) return; const at = ctx.currentTime, loud = 0.42 / (1 + far * 0.09), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = noise; f.type = "lowpass"; f.frequency.setValueAtTime(3800, at); f.frequency.exponentialRampToValueAtTime(180, at + 0.07); g.gain.setValueAtTime(loud, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.09); p.pan.value = pan; s.connect(f); f.connect(g); g.connect(p); p.connect(out); s.start(at, Math.random() * 0.8, 0.1); },
    /** A shell cracks. */
    crack(far, pan) { if (!on()) return; const at = ctx.currentTime, loud = 0.7 / (1 + far * 0.08); for (let k = 0; k < 4; k += 1) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(), t = at + k * 0.012 + Math.random() * 0.02; s.buffer = noise; f.type = "bandpass"; f.frequency.value = 900 + Math.random() * 2600; f.Q.value = 3; g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); p.pan.value = pan; s.connect(f); f.connect(g); g.connect(p); p.connect(out); s.start(t, Math.random() * 0.8, 0.06); } },
    /** Between waves and at the end: a plain low note that rises or falls. */
    call(from, to) { if (!on()) return; const at = ctx.currentTime; for (const k of [1, 1.5]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(from * k, at); o.frequency.exponentialRampToValueAtTime(to * k, at + 0.7); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.16 / k, at + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, at + 1.3); o.connect(g); g.connect(out); o.start(at); o.stop(at + 1.35); } },
    quiet() { if (ctx) { legs.g.gain.setTargetAtTime(0, ctx.currentTime, 0.1); low.g.gain.setTargetAtTime(0, ctx.currentTime, 0.1); } }, rest() { ctx?.suspend(); }, dispose() { ctx?.close(); ctx = null; },
  };
};
