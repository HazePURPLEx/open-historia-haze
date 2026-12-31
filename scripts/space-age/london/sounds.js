/*! Open Historia — London: the sounds of the opening's test page, made while it plays © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Rain, a far crowd, the watch, the telephone's buzz, the bell, and stillness. All of it is worked out here; nothing is recorded.
export const createSounds = () => {
  let ctx = null, all = null, dull = null, rain = null, crowd = null, ticking = null;
  const noise = (seconds) => { const b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1; return b; };
  const bed = (low, high, much) => { const s = ctx.createBufferSource(), a = ctx.createBiquadFilter(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise(4); s.loop = true; a.type = "highpass"; a.frequency.value = low; b.type = "lowpass"; b.frequency.value = high; g.gain.value = much; s.connect(a).connect(b).connect(g).connect(dull); s.start(); return g; };
  const tone = (hz, much, long, to = all, kind = "sine", after = 0) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + after; o.type = kind; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(much, t + .006); g.gain.exponentialRampToValueAtTime(1e-4, t + long); o.connect(g).connect(to); o.start(t); o.stop(t + long + .05); };
  const goes = (param, to, seconds) => param.setTargetAtTime(to, ctx.currentTime, seconds / 3), stops = () => { clearInterval(ticking); ticking = null; };
  const DOES = {
    place(name) { const at = { flat: [.05, .012, 900], street: [.13, .035, 9000], bridge: [.11, .07, 7000] }[name]; if (!at) return; goes(rain.gain, at[0], 1); goes(crowd.gain, at[1], 1); goes(dull.frequency, at[2], .5); stops(); },
    ticks() { stops(); let n = 0; ticking = setInterval(() => { tone(n % 2 ? 2900 : 3400, .05, .03, all, "triangle"); n += 1; }, 500); },
    buzz() { for (let n = 0; n < 2; n += 1) for (let k = 0; k < 12; k += 1) tone(150, .05, .05, all, "square", n * .8 + k * .035); },
    click() { tone(1800, .08, .03, all, "square"); tone(1200, .06, .04, all, "square", .06); },
    dull() { goes(dull.frequency, 320, 4); },
    bell() { for (const [k, much] of [[.5, .16], [1, .22], [1.2, .12], [1.5, .08], [2, .09], [2.74, .04]]) tone(165 * k, much, 6.5); },
    still() { goes(rain.gain, 0, .05); goes(crowd.gain, 0, .05); stops(); },
    lightning() { for (let n = 0; n < 26; n += 1) tone(90 + Math.random() * 2400, .025, .04 + Math.random() * .05, all, "sawtooth", n * .11 + Math.random() * .08); },
  };
  return {
    begin() { const Audio = window.AudioContext || window.webkitAudioContext; if (!Audio) return; ctx = new Audio(); all = ctx.createGain(); all.gain.value = .8; all.connect(ctx.destination); dull = ctx.createBiquadFilter(); dull.type = "lowpass"; dull.frequency.value = 900; dull.connect(all); rain = bed(500, 9000, 0); crowd = bed(180, 1100, 0); },
    hears(name, much) { if (ctx) DOES[name]?.(much); },
  };
};
