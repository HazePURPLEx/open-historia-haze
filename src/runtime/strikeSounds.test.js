/*! Open Historia — the sound of a strike: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/strikeSounds.test.js

import test from "node:test";
import assert from "node:assert/strict";
import { createStrikeSounds } from "./strikeSounds.js";

const TIMES = { gathers: 0.8, drops: 0.18, holds: 1.6, fades: 0.55 };

// A stand-in Web Audio: counts what is started, and when.
const fakeContext = () => {
  const started = [];
  const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = (kind) => ({ kind, connect(next) { return next ?? this; }, frequency: param(), gain: param(), Q: param(), start(at) { started.push({ kind, at }); }, stop() {} });
  return {
    started,
    state: "running",
    currentTime: 10,
    sampleRate: 8000,
    destination: {},
    createGain: () => node("gain"),
    createOscillator: () => node("tone"),
    createBiquadFilter: () => node("filter"),
    createBufferSource: () => ({ ...node("source"), buffer: null, loop: false }),
    createBuffer: (channels, length) => ({ getChannelData: () => new Float32Array(length) }),
    decodeAudioData: async () => ({ own: true }),
  };
};

test("an ion cannon is heard beam by beam: a charge, a crack and boom when it comes down, and a hum", () => {
  const context = fakeContext();
  const sounds = createStrikeSounds({ makeContext: () => context, enabled: () => true });
  sounds.ionCannon({ delay: 0.7, starts: [0, 0.42], times: TIMES });
  const tones = context.started.filter((entry) => entry.kind === "tone");
  // Five tones a beam, the first of each when it begins to gather, the boom when it comes down.
  assert.equal(tones.length, 10);
  assert.ok(tones.some((entry) => Math.abs(entry.at - 10.7) < 1e-9));
  assert.ok(tones.some((entry) => Math.abs(entry.at - (10.7 + 0.42 + 0.8 + 0.18)) < 1e-9));
  // At most three beams heard, however many are shown.
  const many = fakeContext();
  createStrikeSounds({ makeContext: () => many, enabled: () => true }).ionCannon({ starts: [0, 0.4, 0.8, 1.2, 1.6], times: TIMES });
  assert.equal(many.started.filter((entry) => entry.kind === "tone").length, 15);
});

test("with sound effects off nothing is heard, and no audio is no error", () => {
  const context = fakeContext();
  createStrikeSounds({ makeContext: () => context, enabled: () => false }).ionCannon({ starts: [0], times: TIMES });
  assert.equal(context.started.length, 0);
  assert.doesNotThrow(() => createStrikeSounds({ makeContext: () => null, enabled: () => true }).ionCannon({ starts: [0], times: TIMES }));
});

test("a player's own sound, where they put one, is played in its place, and else the game's recording", async () => {
  const context = fakeContext();
  const asked = [];
  const sounds = createStrikeSounds({ makeContext: () => context, enabled: () => true, fetchOwn: async (url) => { asked.push(url); return url.endsWith(".ogg") ? new ArrayBuffer(8) : null; } });
  sounds.ionCannon({ starts: [0, 0.42], times: TIMES });
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.deepEqual(asked, ["/sounds-local/ion-cannon.mp3", "/sounds-local/ion-cannon.ogg"]);
  assert.equal(context.started.filter((entry) => entry.kind === "tone").length, 0, "none of the game's own");
  assert.equal(context.started.filter((entry) => entry.kind === "source").length, 2, "theirs, once a beam");
  // None of theirs: the game's recording.
  const recorded = [];
  const game = fakeContext();
  createStrikeSounds({ makeContext: () => game, enabled: () => true, fetchOwn: async (url) => { recorded.push(url); return url === "/audio/strikes/ion-cannon.mp3" ? new ArrayBuffer(8) : null; } }).ionCannon({ starts: [0], times: TIMES });
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(recorded.at(-1), "/audio/strikes/ion-cannon.mp3");
  assert.equal(game.started.filter((entry) => entry.kind === "source").length, 1);
  // Nothing to be had at all: made.
  const plain = fakeContext();
  createStrikeSounds({ makeContext: () => plain, enabled: () => true, fetchOwn: async () => null }).ionCannon({ starts: [0], times: TIMES });
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(plain.started.filter((entry) => entry.kind === "tone").length, 5);
});
