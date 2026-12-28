/*! Open Historia — the sound of space: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/spaceSound.test.js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createSpaceSound, IN_TURN, MUSIC, ROUNDS } from "./spaceSound.js";
import { createMusicDirector } from "./ambientMusic.js";
import { effectsVolumeOf } from "./vaultSounds.js";

const BAR = 240 / 132, settle = async () => { for (let n = 0; n < 12; n += 1) await Promise.resolve(); };
// A stand-in for the browser's sound, whose clock the test moves; `timers` go off by the same clock.
const stand = ({ music = 0.25, effects = 1 } = {}) => {
  const started = [], asked = [], waiting = [], volumes = { music, effects };
  const param = () => ({ value: 0, last: null, setValueAtTime(v) { this.last = v; }, linearRampToValueAtTime(v) { this.last = v; }, setTargetAtTime(v) { this.last = v; }, cancelScheduledValues() {} });
  const ctx = { state: "running", currentTime: 0, destination: {}, suspend: async () => { ctx.state = "suspended"; }, resume: async () => { ctx.state = "running"; },
    createDynamicsCompressor: () => ({ threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), connect() {} }), createGain: () => ({ gain: param(), connect() {} }), createStereoPanner: () => ({ pan: param(), connect() {} }), decodeAudioData: async (bytes) => bytes,
    createBufferSource: () => { const one = { buffer: null, playbackRate: param(), connect() {}, start(at, from) { Object.assign(one, { at, from, name: one.buffer.name }); started.push(one); }, stop(at) { one.ends = at; } }; return one; } };
  const timers = { set: (fn, ms) => { const one = { fn, at: ctx.currentTime + ms / 1000 }; waiting.push(one); return one; }, clear: (one) => { const at = waiting.indexOf(one); if (at >= 0) waiting.splice(at, 1); } };
  const sound = createSpaceSound({ makeContext: () => ctx, fetchBytes: async (name) => { asked.push(name); return { name }; }, read: () => volumes, timers });
  const pass = async (seconds) => { const until = ctx.currentTime + seconds; for (;;) { const next = [...waiting].sort((a, b) => a.at - b.at)[0]; if (!next || next.at > until) break; waiting.splice(waiting.indexOf(next), 1); ctx.currentTime = Math.max(ctx.currentTime, next.at); next.fn(); await settle(); } ctx.currentTime = until; await settle(); };
  return { ctx, started, asked, volumes, sound, pass };
};

test("every file it plays is there, and nothing is there that it doesn't play", () => {
  const once = ["hyperdrive", "way-begins", "way-ends", "beam-opens", "bolt-1", "bolt-2", "bolt-3", "slug", "missile-1", "missile-2", "hit", "bump", "burst-1", "burst-2"];
  assert.deepEqual(fs.readdirSync(new URL("../../public/audio/space/", import.meta.url)).sort(), ["CREDITS.txt", ...[...Object.keys(MUSIC), ...Object.keys(ROUNDS), ...once].map((name) => `${name}.mp3`)].sort());
});

test("space's pieces take turns, each beginning as the one before ends its last round", async () => {
  const { sound, started, pass } = stand(); sound.music(true); await settle(); assert.equal(sound.playing, "exploring");
  await pass(1000); const wanted = IN_TURN.concat(IN_TURN).map(([name]) => name); assert.ok(started.length > 5); started.forEach((one, n) => assert.equal(one.name, wanted[n]));
  for (let n = 1; n < started.length; n += 1) { const [name, rounds] = IN_TURN[(n - 1) % IN_TURN.length]; assert.ok(Math.abs(started[n].at - started[n - 1].at - rounds * MUSIC[name].round) < 1e-6); assert.ok(started[n - 1].ends > started[n].at); }
});

test("battle comes in at the start of a bar, stays, and goes back to what was playing", async () => {
  const { sound, started, pass } = stand(); sound.music(true); await settle(); await pass(10.3); sound.mood("battle"); await settle();
  assert.equal(started[1].name, "battle"); const bars = (started[1].at - started[0].at) / BAR; assert.ok(started[1].at > 10.3 && Math.abs(bars - Math.round(bars)) < 1e-6);
  await pass(200); assert.equal(started.length, 2); sound.mood(""); await settle(); assert.equal(sound.playing, "exploring");
});

test("closed, it goes out, and goes on from there when it is opened again", async () => {
  const { sound, started, pass } = stand(); sound.music(true); await settle(); await pass(20); sound.music(false); assert.equal(sound.playing, ""); assert.ok(started[0].ends < 21.5);
  await pass(60); assert.equal(started.length, 1); sound.music(true); await settle(); assert.equal(started[1].name, "exploring"); assert.ok(Math.abs(started[1].from - 0.1 - 20) < 0.2);
});

test("many short looks at space get to the next piece as one long one does", async () => {
  const { sound, started, pass } = stand(); for (let n = 0; n < 8; n += 1) { sound.music(true); await settle(); await pass(25); sound.music(false); await pass(60); }
  assert.ok(started.every((one) => one.from < MUSIC[one.name].round + 0.1)); assert.equal(started.at(-1).name, "techno-dive");
});

test("closed again before the file is there, nothing plays", async () => { const { sound, started } = stand(); sound.music(true); sound.music(false); await settle(); assert.equal(started.length, 0); });

test("a black hole hums only near it; with effects off nothing is fetched", async () => {
  const { sound, started, asked } = stand(); sound.hole(0); await settle(); assert.deepEqual(asked, []); sound.hole(0.5); sound.hole(0.6); await settle(); assert.deepEqual(asked, ["black-hole"]); assert.equal(started.length, 1); sound.hole(0); assert.ok(started[0].ends > 0);
  const off = stand({ effects: 0 }); off.sound.hole(1); off.sound.jump(); off.sound.flight().shot("bolt"); await settle(); assert.deepEqual(off.asked, []);
});

test("a ship's engine, its beam and its shots", async () => {
  const { sound, started } = stand(), ship = sound.flight(); ship.set({ ship: "kestrel", burn: 0.07 }); await settle(); assert.deepEqual(started.map((one) => one.name), ["kestrel-flying"]);
  ship.set({ ship: "kestrel", burn: 1.2 }); await settle(); assert.equal(started[1].name, "kestrel-full"); ship.set({ ship: "splinter", burn: 0.6, beam: true }); await settle(); assert.ok(started[0].ends || started[1].ends);
  assert.deepEqual(started.slice(2).map((one) => one.name).sort(), ["beam", "beam-opens", "splinter-flying"]); ship.shot("bolt"); ship.shot("slug"); ship.shot("missile"); await settle(); assert.deepEqual(started.slice(5).map((one) => one.name.replace(/-\d/, "")), ["bolt", "slug", "missile"]);
});

test("the way between two worlds: it begins, goes on for as long as it takes, and ends; let go of half way, it only stops", async () => {
  const { sound, started, pass } = stand(), ship = sound.flight(), names = () => started.map((one) => one.name).filter((name) => /way/.test(name)), fly = (way) => ship.set({ ship: "kestrel", burn: 1.2, way });
  fly(true); await settle(); fly(true); assert.deepEqual(names(), ["way-begins"]); await pass(2); fly(true); await settle(); assert.deepEqual(names(), ["way-begins", "way"]); await pass(20); assert.equal(names().length, 2);
  fly(false); await settle(); assert.deepEqual(names(), ["way-begins", "way", "way-ends"]); assert.ok(started.find((one) => one.name === "way").ends);
  fly(true); await settle(); ship.stop(); await pass(5); assert.deepEqual(names().slice(3), ["way-begins"]);
});

test("a ship with no engine of its own here has the small one's", async () => { const { sound, started } = stand(); sound.flight().set({ ship: "his-own", burn: 0.6 }); await settle(); assert.deepEqual(started.map((one) => one.name), ["kestrel-flying"]); });

test("the game's music goes out for space's and comes back after it; off or out of sight, space is told to be still", () => {
  const told = [], settings = { enabled: true, volume: 25 }, waiting = []; const make = () => ({ paused: true, currentTime: 0, volume: 1, play() { this.paused = false; return Promise.resolve(); }, pause() { this.paused = true; }, addEventListener() {} });
  const director = createMusicDirector({ makeAudio: make, addressOf: (file) => file, read: () => settings, timers: { set: (fn) => { waiting.push(fn); return fn; }, clear: (fn) => { const at = waiting.indexOf(fn); if (at >= 0) waiting.splice(at, 1); } }, onSpace: (on) => told.push(on), now: () => 0 });
  const go = () => { for (let n = 0; n < 200 && waiting.length; n += 1) waiting.shift()(); };
  director.unlock(); director.setScene("game"); go(); assert.equal(director.channels.game.want, true); director.setScene("space"); go(); assert.deepEqual(told, [true]); assert.equal(director.channels.game.want, false);
  director.setHidden(true); director.setHidden(false); settings.enabled = false; director.sync(); settings.enabled = true; director.sync(); assert.deepEqual(told, [true, false, true, false, true]);
  director.setScene("war"); go(); director.setScene("space"); go(); director.setScene("game"); go(); assert.deepEqual(told.slice(5), [false, true, false]); assert.equal(director.channels.game.want, true);
});

test("the effects' volume is all of it until one is set", () => { assert.equal(effectsVolumeOf(""), 100); assert.equal(effectsVolumeOf("0"), 0); assert.equal(effectsVolumeOf("140"), 100); assert.equal(effectsVolumeOf("40"), 40); });
/*! Open Historia — the sound of space: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/spaceSound.test.js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createSpaceSound, IN_TURN, MUSIC, ROUNDS } from "./spaceSound.js";
import { createMusicDirector } from "./ambientMusic.js";
import { effectsVolumeOf } from "./vaultSounds.js";

const BAR = 240 / 132, settle = async () => { for (let n = 0; n < 12; n += 1) await Promise.resolve(); };
// A stand-in for the browser's sound, whose clock the test moves; `timers` go off by the same clock.
const stand = ({ music = 0.25, effects = 1 } = {}) => {
  const started = [], asked = [], waiting = [], volumes = { music, effects };
  const param = () => ({ value: 0, last: null, setValueAtTime(v) { this.last = v; }, linearRampToValueAtTime(v) { this.last = v; }, setTargetAtTime(v) { this.last = v; }, cancelScheduledValues() {} });
  const ctx = { state: "running", currentTime: 0, destination: {}, suspend: async () => { ctx.state = "suspended"; }, resume: async () => { ctx.state = "running"; },
    createDynamicsCompressor: () => ({ threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), connect() {} }), createGain: () => ({ gain: param(), connect() {} }), createStereoPanner: () => ({ pan: param(), connect() {} }), decodeAudioData: async (bytes) => bytes,
    createBufferSource: () => { const one = { buffer: null, playbackRate: param(), connect() {}, start(at, from) { Object.assign(one, { at, from, name: one.buffer.name }); started.push(one); }, stop(at) { one.ends = at; } }; return one; } };
  const timers = { set: (fn, ms) => { const one = { fn, at: ctx.currentTime + ms / 1000 }; waiting.push(one); return one; }, clear: (one) => { const at = waiting.indexOf(one); if (at >= 0) waiting.splice(at, 1); } };
  const sound = createSpaceSound({ makeContext: () => ctx, fetchBytes: async (name) => { asked.push(name); return { name }; }, read: () => volumes, timers });
  const pass = async (seconds) => { const until = ctx.currentTime + seconds; for (;;) { const next = [...waiting].sort((a, b) => a.at - b.at)[0]; if (!next || next.at > until) break; waiting.splice(waiting.indexOf(next), 1); ctx.currentTime = Math.max(ctx.currentTime, next.at); next.fn(); await settle(); } ctx.currentTime = until; await settle(); };
  return { ctx, started, asked, volumes, sound, pass };
};

test("every file it plays is there, and nothing is there that it doesn't play", () => {
  const once = ["hyperdrive", "beam-opens", "bolt-1", "bolt-2", "bolt-3", "slug", "missile-1", "missile-2", "hit", "bump", "burst-1", "burst-2"];
  assert.deepEqual(fs.readdirSync(new URL("../../public/audio/space/", import.meta.url)).sort(), ["CREDITS.txt", ...[...Object.keys(MUSIC), ...Object.keys(ROUNDS), ...once].map((name) => `${name}.mp3`)].sort());
});

test("space's pieces take turns, each beginning as the one before ends its last round", async () => {
  const { sound, started, pass } = stand(); sound.music(true); await settle(); assert.equal(sound.playing, "exploring");
  await pass(1000); const wanted = IN_TURN.concat(IN_TURN).map(([name]) => name); assert.ok(started.length > 5); started.forEach((one, n) => assert.equal(one.name, wanted[n]));
  for (let n = 1; n < started.length; n += 1) { const [name, rounds] = IN_TURN[(n - 1) % IN_TURN.length]; assert.ok(Math.abs(started[n].at - started[n - 1].at - rounds * MUSIC[name].round) < 1e-6); assert.ok(started[n - 1].ends > started[n].at); }
});

test("battle comes in at the start of a bar, stays, and goes back to what was playing", async () => {
  const { sound, started, pass } = stand(); sound.music(true); await settle(); await pass(10.3); sound.mood("battle"); await settle();
  assert.equal(started[1].name, "battle"); const bars = (started[1].at - started[0].at) / BAR; assert.ok(started[1].at > 10.3 && Math.abs(bars - Math.round(bars)) < 1e-6);
  await pass(200); assert.equal(started.length, 2); sound.mood(""); await settle(); assert.equal(sound.playing, "exploring");
});

test("closed, it goes out, and goes on from there when it is opened again", async () => {
  const { sound, started, pass } = stand(); sound.music(true); await settle(); await pass(20); sound.music(false); assert.equal(sound.playing, ""); assert.ok(started[0].ends < 21.5);
  await pass(60); assert.equal(started.length, 1); sound.music(true); await settle(); assert.equal(started[1].name, "exploring"); assert.ok(Math.abs(started[1].from - 0.1 - 20) < 0.2);
});

test("many short looks at space get to the next piece as one long one does", async () => {
  const { sound, started, pass } = stand(); for (let n = 0; n < 8; n += 1) { sound.music(true); await settle(); await pass(25); sound.music(false); await pass(60); }
  assert.ok(started.every((one) => one.from < MUSIC[one.name].round + 0.1)); assert.equal(started.at(-1).name, "techno-dive");
});

test("closed again before the file is there, nothing plays", async () => { const { sound, started } = stand(); sound.music(true); sound.music(false); await settle(); assert.equal(started.length, 0); });

test("a black hole hums only near it; with effects off nothing is fetched", async () => {
  const { sound, started, asked } = stand(); sound.hole(0); await settle(); assert.deepEqual(asked, []); sound.hole(0.5); sound.hole(0.6); await settle(); assert.deepEqual(asked, ["black-hole"]); assert.equal(started.length, 1); sound.hole(0); assert.ok(started[0].ends > 0);
  const off = stand({ effects: 0 }); off.sound.hole(1); off.sound.jump(); off.sound.flight().shot("bolt"); await settle(); assert.deepEqual(off.asked, []);
});

test("a ship's engine, its beam and its shots", async () => {
  const { sound, started } = stand(), ship = sound.flight(); ship.set({ ship: "kestrel", burn: 0.07 }); await settle(); assert.deepEqual(started.map((one) => one.name), ["kestrel-flying"]);
  ship.set({ ship: "kestrel", burn: 1.2 }); await settle(); assert.equal(started[1].name, "kestrel-full"); ship.set({ ship: "splinter", burn: 0.6, beam: true }); await settle(); assert.ok(started[0].ends || started[1].ends);
  assert.deepEqual(started.slice(2).map((one) => one.name).sort(), ["beam", "beam-opens", "splinter-flying"]); ship.shot("bolt"); ship.shot("slug"); ship.shot("missile"); await settle(); assert.deepEqual(started.slice(5).map((one) => one.name.replace(/-\d/, "")), ["bolt", "slug", "missile"]);
});

test("the game's music goes out for space's and comes back after it; off or out of sight, space is told to be still", () => {
  const told = [], settings = { enabled: true, volume: 25 }, waiting = []; const make = () => ({ paused: true, currentTime: 0, volume: 1, play() { this.paused = false; return Promise.resolve(); }, pause() { this.paused = true; }, addEventListener() {} });
  const director = createMusicDirector({ makeAudio: make, addressOf: (file) => file, read: () => settings, timers: { set: (fn) => { waiting.push(fn); return fn; }, clear: (fn) => { const at = waiting.indexOf(fn); if (at >= 0) waiting.splice(at, 1); } }, onSpace: (on) => told.push(on), now: () => 0 });
  const go = () => { for (let n = 0; n < 200 && waiting.length; n += 1) waiting.shift()(); };
  director.unlock(); director.setScene("game"); go(); assert.equal(director.channels.game.want, true); director.setScene("space"); go(); assert.deepEqual(told, [true]); assert.equal(director.channels.game.want, false);
  director.setHidden(true); director.setHidden(false); settings.enabled = false; director.sync(); settings.enabled = true; director.sync(); assert.deepEqual(told, [true, false, true, false, true]);
  director.setScene("war"); go(); director.setScene("space"); go(); director.setScene("game"); go(); assert.deepEqual(told.slice(5), [false, true, false]); assert.equal(director.channels.game.want, true);
});

test("the effects' volume is all of it until one is set", () => { assert.equal(effectsVolumeOf(""), 100); assert.equal(effectsVolumeOf("0"), 0); assert.equal(effectsVolumeOf("140"), 100); assert.equal(effectsVolumeOf("40"), 40); });
