/*! Open Historia — made worlds: the music of a dance club, made while it plays © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// No recording: four voices of the browser's own sound (a deep drum, a soft bass, bells, a wide chord), written down a second ahead. Everything goes by the world's own seconds, 120 beats a minute, as the
// people dance (crowd/mind.js). So lights, dancers and music keep one time, and the lights keep it with the sound off too.
export const BEAT = 0.5;
/** Where the music is: { hit: 1 on the beat and gone before the next, low: 1 on the deep drum, bars: how many bars have gone }. */
export const beatAt = (seconds) => { const t = seconds / BEAT, k = t - Math.floor(t), n = Math.floor(t) % 4; return { hit: Math.exp(-k * 3.6), low: n % 2 ? Math.exp(-(k + 1) * 2.2) : Math.exp(-k * 2.2), bars: t / 4 }; };
// (Four chords, four bars each, in a mode without a third that pulls: open and like water.)
const CHORDS = [[45, 52, 57, 64, 71], [41, 48, 57, 60, 67], [48, 55, 59, 64, 71], [43, 50, 57, 62, 69]], BELLS = [0, 3, 2, 4, 1, 3, 4, 2], tone = (n) => 440 * 2 ** ((n - 69) / 12);

/** `seconds()`: the world's. It begins to sound with `start()`, which has to come from a key or a press; `at(far, inside)`: how near he is to its door. */
export const createMusic = ({ seconds, Context = globalThis.AudioContext }) => {
  let c = null, out = null, veil = null, room = null, till = 0, timer = 0, loud = 0;
  const swell = (node, at, much, rises, long) => { node.gain.setValueAtTime(0.0001, at); node.gain.exponentialRampToValueAtTime(much, at + rises); node.gain.exponentialRampToValueAtTime(0.0001, at + long); };
  const voice = (type, freq, at, much, rises, long, to = veil, bend = 0) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, at); if (bend) o.frequency.exponentialRampToValueAtTime(bend, at + 0.12); swell(g, at, much, rises, long); o.connect(g).connect(to); o.start(at); o.stop(at + long + 0.05); };
  const write = (n, at) => {
    const chord = CHORDS[Math.floor(n / 32) % 4], step = n % 8, high = Math.floor(n / 128) % 2; if (step % 2 === 0) voice("sine", 118, at, step % 4 ? 0.62 : 0.85, 0.004, 0.32, veil, 42); if (step === 3 || step === 6 || step === 7) voice("triangle", tone(chord[0] - 12 + (step === 7 ? 12 : 0)), at, 0.34, 0.012, 0.30);
    if (step % 2 === 0 || high) { const note = chord[1 + (BELLS[(n + Math.floor(n / 16)) % 8] % 4)] + 12; voice("sine", tone(note), at, 0.10, 0.004, 0.9, room); voice("sine", tone(note) * 2.01, at, 0.03, 0.004, 0.35, room); }
    if (step % 2) { const len = Math.floor(c.sampleRate * 0.05), noise = c.createBuffer(1, len, c.sampleRate), d = noise.getChannelData(0); for (let k = 0; k < len; k += 1) d[k] = (Math.random() * 2 - 1) * (1 - k / len) ** 3; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; f.type = "highpass"; f.frequency.value = 6500; g.gain.value = step === 3 || step === 7 ? 0.12 : 0.07; s.connect(f).connect(g).connect(veil); s.start(at); }
    if (n % 32 === 0) for (const [k, note] of chord.slice(1).entries()) { voice("sawtooth", tone(note) * (1 + (k - 1.5) * 0.002), at, 0.018, 1.2, 15.5 * BEAT / 0.5 / 2 + 0.6, room); voice("triangle", tone(note), at, 0.035, 0.9, 8.4, room); }
  };
  const ahead = () => { const now = seconds(), step = BEAT / 2, first = Math.max(till, Math.ceil(now / step)); for (let n = first; n * step < now + 0.6; n += 1) { if (loud > 0.002) write(n, c.currentTime + (n * step - now)); till = n + 1; } if (till * step > now + 5) till = 0; };
  return {
    get on() { return Boolean(c) && c.state === "running"; },
    start() { if (!Context) return; if (!c) { c = new Context(); out = c.createGain(); out.gain.value = 0; veil = c.createBiquadFilter(); veil.type = "lowpass"; veil.frequency.value = 300; room = c.createGain(); const late = c.createDelay(1), back = c.createGain(); late.delayTime.value = 0.375; back.gain.value = 0.42; room.connect(veil); room.connect(late); late.connect(back).connect(late); late.connect(veil); veil.connect(out).connect(c.destination); timer = setInterval(ahead, 120); } void c.resume(); },
    /** `far`: metres to its door; `inside`: he is in it; `much`: 0 to 1, how loud he has it. */
    at(far, inside, much = 0.6) { loud = much * (inside ? 1 : Math.max(0, 1 - far / 60) ** 2 * 0.55); if (!c) return; out.gain.setTargetAtTime(loud * 0.9, c.currentTime, 0.25); veil.frequency.setTargetAtTime(inside ? 9000 : 260 + 500 * Math.max(0, 1 - far / 20), c.currentTime, 0.2); },
    hush() { loud = 0; if (c) out.gain.setTargetAtTime(0, c.currentTime, 0.1); }, dispose() { clearInterval(timer); void c?.close(); c = null; },
  };
};
