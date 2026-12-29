/*! Open Historia — test that a station's street can be made after a change of the walk's looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { PerspectiveCamera, ShaderLib, Vector3 } from "three";
import { createInside } from "./inside.js";

// (Canvases that take whatever is drawn on them: only whether the street can be put together is asked here.)
const pen = () => new Proxy({}, { get: (own, key) => own[key] ?? (key === "getImageData" ? (_x, _y, width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }) : key === "measureText" ? () => ({ width: 10 }) : key.startsWith?.("create") ? (width = 1, height = 1) => ({ width, height, data: new Uint8ClampedArray(4), addColorStop() {} }) : () => {}), set: (own, key, to) => { own[key] = to; return true; } });
const canvas = () => { const one = pen(); return { width: 1, height: 1, style: {}, addEventListener() {}, getContext: () => one }; };

// Its trees, grass, walls and windows are the walk's (walk/green.js, walk/stuff.js). When those want something else, the lift ended in a black screen.
test("the street of a station can be put together, with its trees and its bent walls", () => {
  const before = globalThis.document; globalThis.document = { createElement: canvas };
  try {
    const all = { toSun: { value: new Vector3(0, 1, 0) } }, street = createInside({ house: { renderer: {}, camera: new PerspectiveCamera(), all, env: null }, lifts: [0], boards: [{ x: 6, y: 1.75, z: 4.9, rows: [] }] });
    assert.ok(street.at.trees.length > 0); assert.ok(street.town.children.length > 2);
    for (const { material } of street.town.children) { const { vertexShader, fragmentShader } = ShaderLib.standard; material.onBeforeCompile?.({ uniforms: {}, defines: {}, vertexShader, fragmentShader }, null); }
  } finally { globalThis.document = before; }
});
