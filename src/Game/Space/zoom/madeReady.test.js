/*! Open Historia — tests of having the graphics card make things ready beside the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/zoom/madeReady.test.js
import assert from "node:assert/strict";
import test from "node:test";
import { DataArrayTexture } from "three";
import { inLayers } from "./madeReady.js";

// (What three.js does with a pile: the layers it is told of, or all of it. `mipmapsAutoUpdate` is part of what it knows a pile by: with another value it begins a new, empty one. `holds()`: the layers in the one that is drawn with.)
const card = () => {
  const sent = [], piles = new Map(), props = {}; let smaller = 0;
  const renderer = {
    initTexture(one) { const { depth } = one.image, layers = one.layerUpdates.size ? [...one.layerUpdates] : Array.from({ length: depth }, (_, n) => n), key = one.mipmapsAutoUpdate; one.clearLayerUpdates(); if (!piles.has(key)) piles.set(key, new Set()); props.__webglTexture = piles.get(key); for (const n of layers) props.__webglTexture.add(n); if (key) smaller += 1; sent.push({ layers, version: one.version }); },
    properties: { get: () => props }, state: { bindTexture(kind, what) { assert.equal(what, props.__webglTexture); } }, getContext: () => ({ TEXTURE_2D_ARRAY: 1, generateMipmap() { smaller += 1; } }),
  };
  return { sent, renderer, holds: () => [...props.__webglTexture].sort((a, b) => a - b), smaller: () => smaller };
};
const pile = (side, depth) => { const one = new DataArrayTexture(new Uint8Array(side * side * 4 * depth), side, side, depth); one.generateMipmaps = true; one.needsUpdate = true; return one; };

test("a large pile goes over a few pictures at a time, each once, and is made smaller for far off once, at the end", async () => {
  const { sent, renderer, holds, smaller } = card(), one = pile(1024, 10); await inLayers(renderer, one);
  assert.ok(sent.length > 5); assert.deepEqual(sent.flatMap(({ layers }) => layers), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); assert.deepEqual(holds(), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); assert.equal(smaller(), 1);
  assert.equal(new Set(sent.map(({ version }) => version)).size, sent.length); assert.equal(one.mipmapsAutoUpdate, true);
});
test("a small one goes over at once", async () => { const { sent, renderer } = card(); await inLayers(renderer, pile(64, 12)); assert.deepEqual(sent.map(({ layers }) => layers.length), [12]); });
test("given up half way it goes over whole the next time it is drawn", async () => {
  const { sent, renderer } = card(), one = pile(1024, 10); let asked = 0; await inLayers(renderer, one, () => { asked += 1; return asked > 3; });
  assert.equal(sent.length, 3); assert.equal(one.layerUpdates.size, 0); assert.ok(one.version > sent.at(-1).version); assert.equal(one.mipmapsAutoUpdate, true);
});
