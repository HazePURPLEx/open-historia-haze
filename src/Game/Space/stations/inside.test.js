/*! Open Historia — test that a station's street can be made after a change of the walk's looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { PerspectiveCamera, ShaderLib, Vector3 } from "three";
import { createSolid } from "../walk/solid.js";
import { folkOf } from "../../../runtime/space/age/races.js";
import { COUNTERS } from "./aboard.js";
import { bazaarHall, LAMP } from "./bazaarHall.js";
import { bazaarStreet } from "./bazaarStreet.js";
import { hallOf } from "./hall.js";
import { FURNACE, ironHall } from "./ironHall.js";
import { ironStreet } from "./ironStreet.js";
import { createInside } from "./inside.js";
import { wallOf } from "./stands.js";
import { FRONT, usesBy } from "./street.js";
import { HEART, tideHall } from "./tideHall.js";
import { tideStreet } from "./tideStreet.js";
import { LAST, shellHall } from "./shellHall.js";
import { shellStreet } from "./shellStreet.js";
import { mawHall, NEST } from "./mawHall.js";
import { mawStreet } from "./mawStreet.js";
import { SHUT, sumHall } from "./sumHall.js";
import { sumStreet } from "./sumStreet.js";
import { hollowHall, RESIN } from "./hollowHall.js";
import { hollowStreet } from "./hollowStreet.js";
import { FLAME, lanternHall } from "./lanternHall.js";
import { lanternStreet } from "./lanternStreet.js";
import { CORE, trenchHall } from "./trenchHall.js";
import { trenchStreet } from "./trenchStreet.js";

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

// The Liss (tideStreet.js), the Kessari (bazaarStreet.js), the Naiun (trenchStreet.js), the Velune (lanternStreet.js), the green Liss (hollowStreet.js), the Hurn (ironStreet.js), the Ouranth (shellStreet.js), the Ordin (sumStreet.js) and the Thrum (mawStreet.js) build otherwise, but whoever walks, trades and works there goes to the same places.
for (const [who, streetOf_, hallAt, corner, id] of [["Liss", tideStreet, tideHall, HEART, "liss"], ["Kessari", bazaarStreet, bazaarHall, LAMP, "kessari"], ["Naiun", trenchStreet, trenchHall, CORE, "naiun"], ["Velune", lanternStreet, lanternHall, FLAME, "velune"], ["green Liss", hollowStreet, hollowHall, RESIN, "green"], ["Hurn", ironStreet, ironHall, FURNACE, "hurn"], ["Ouranth", shellStreet, shellHall, LAST, "ouranth"], ["Ordin", sumStreet, sumHall, SHUT, "ordin"], ["Thrum", mawStreet, mawHall, NEST, "thrum"]]) test(`the street and the harbour of the ${who} leave every way free that is used in them`, () => {
  const lift = -68.6, names = Object.values(COUNTERS).slice(0, 4), street = streetOf_({ from: -128, to: 128, lifts: [lift, -lift], uses: usesBy(lift, names), ends: true }), { attributes: { position, stuff }, index } = street.shape, solid = createSolid().add({ position: position.array, stuff: stuff.array, index: index.array });
  const free = (it, x, z, r = 0.34) => { const to = it.clear(x, z, r); return Math.hypot(to.x - x, to.z - z) < 0.02; };
  assert.deepEqual(street.houses.filter(({ use }) => use).map(({ use }) => use).sort(), [...names].sort());
  for (const { use, x, side } of street.houses) if (use) { const at = x + (use === "Bar" ? 9.4 : 5.2); assert.ok(free(solid, at, side * (FRONT - 1.2)), `behind the counter: ${use}`); }
  for (let x = -122; x <= 122; x += 1) for (const s of [-1, 1]) assert.ok(free(solid, x, s * 6.6), `along the street at ${x}`);
  for (const { name, x, z } of folkOf(`other:${id}`).stands || []) assert.ok(free(solid, x, z), `where ${name} stands`);
  assert.ok(free(solid, lift + 6.4, 1.2)); assert.ok(index.count / 3 < 470000, `${index.count / 3} triangles`);
  const it = hallOf("wheel"), hall = hallAt(it, wallOf(it)), deck = createSolid().add({ position: hall.attributes.position.array, stuff: hall.attributes.stuff.array, index: hall.index.array }); for (let x = 1.5 - it.long / 2; x < corner(it)[0] - 3.5; x += 1) for (const s of [-1, 1]) assert.ok(free(deck, x, s * (it.wide - 5)), `along the harbour at ${x}`); assert.ok(free(deck, it.long / 2 - 4.8, 0));
});
