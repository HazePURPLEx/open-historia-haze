import assert from "node:assert/strict";
import { test } from "node:test";
import { createFindSounds } from "../made/finds/sound.js";
import { createVoices } from "../made/beasts/voices.js";
import { createWaterSounds } from "../made/water/sounds.js";
import { createSounds } from "./sounds.js";
import { takeOutput } from "./output.js";

const opened = [], param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
const node = () => new Proxy({ to: [], off: false }, { get: (own, name) => { if (name in own) return own[name]; if (name === "connect") return (next) => { own.to.push(next); return next; }; if (name === "disconnect") return () => { own.off = true; }; if (name === "start" || name === "stop") return () => {}; return (own[name] = param()); } });
class Fake { constructor() { opened.push(this); this.state = "running"; this.currentTime = 0; this.sampleRate = 800; this.destination = node(); this.closed = 0; } resume() {} close() { this.closed += 1; } createBuffer(c, n) { return { getChannelData: () => new Float32Array(Math.round(n)), copyToChannel() {} }; } }
for (const name of ["Gain", "DynamicsCompressor", "BiquadFilter", "BufferSource", "StereoPanner", "Oscillator", "Convolver"]) Fake.prototype[`create${name}`] = node;

test("one output, opened by the first and closed by the last", () => {
  opened.length = 0; const a = takeOutput({ Context: Fake, volume: () => 1 }), b = takeOutput({ Context: Fake, volume: () => 1 }); assert.equal(opened.length, 1); assert.equal(a.ctx, b.ctx); assert.equal(a.out.to[0], b.out.to[0]);
  a.gone(); a.gone(); assert.equal(opened[0].closed, 0); assert.ok(a.out.off && !b.out.off); b.gone(); assert.equal(opened[0].closed, 1); const c = takeOutput({ Context: Fake, volume: () => 1 }); assert.equal(opened.length, 2); c.gone();
});
test("each follows the volume he has set, at its own loudness", () => {
  let set = 1; const one = takeOutput({ Context: Fake, volume: () => set, loud: 0.5 }); assert.equal(one.out.gain.value, 0.5); set = 0; one.ctx.currentTime = 1; one.level(); assert.equal(one.out.gain.value, 0); one.gone();
});
test("weapons, animals, finds and water share it", () => {
  const was = globalThis.AudioContext; globalThis.AudioContext = Fake; opened.length = 0;
  try { const all = [createSounds({ fetchBytes: async () => null, volume: () => 1 }), createVoices(), createFindSounds(), createWaterSounds({ volume: () => 1 })]; for (const one of all) { one.wake(); one.wake(); } assert.equal(opened.length, 1); for (const one of all) { assert.equal(opened[0].closed, 0); one.dispose(); } assert.equal(opened[0].closed, 1); } finally { globalThis.AudioContext = was; }
});
