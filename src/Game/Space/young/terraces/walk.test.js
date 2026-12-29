/*! Open Historia — routes across the Berrotur terraces © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { createWalker } from "../../walk/walker.js";
import { town, valley } from "./parts.js";
import { ground, start, RIM, BAY, polar, homes } from "./plan.js";

const { shapes, solid } = town();
const walker = () => createWalker({ ...start, ground, solid, edge: RIM });

function walkTo(w, x, z) {
  const { me } = w;
  const distance = () => Math.hypot(x - me.x, z - me.z);
  const limit = Math.ceil((distance() + 1) * 40);
  for (let i = 0; i < limit && distance() > 0.12; i++) {
    w.look(Math.atan2(x - me.x, me.z - z) - me.turn, 0);
    w.step(1 / 60, { ahead: true });
  }
  for (let i = 0; i < 30; i++) w.step(1 / 60);
  assert.ok(distance() < 0.2, `Stopped at ${me.x}, ${me.z} on the way to ${x}, ${z}`);
  assert.ok(Math.abs(me.y - ground(x, z)) < 0.04);
}

test("walk both streets, through every doorway, into the common court and back down all ten ways", () => {
  const w = walker();
  const arc = (r, from, to) => {
    const n = Math.ceil(Math.abs(to - from) * r / 2);
    for (let i = 1; i <= n; i++) walkTo(w, ...polar(r, from + (to - from) * i / n));
  };
  for (const r of [83, 48]) {
    walkTo(w, 0, r);
    let last = 0;
    for (const { angle, x, z } of homes.filter((h) => h.r === (r === 83 ? 74 : 40))) {
      arc(r, last, angle);
      walkTo(w, x, z);
      walkTo(w, ...polar(r, angle));
      last = angle;
    }
    arc(r, last, BAY * 10);
  }
  walkTo(w, 0, 0);
  for (let n = 0; n < 10; n++) {
    walkTo(w, ...polar(83, n * BAY));
    walkTo(w, 0, 0);
  }
});

test("running stops at the pool wall and the back of a house", () => {
  for (const [r, angle, stop] of [[66, BAY / 2, 63], [40, BAY / 2, 35]]) {
    const [x, z] = polar(r, angle);
    const w = createWalker({ x, z, turn: -angle, ground, solid });
    for (let i = 0; i < 120; i++) w.step(1 / 30, { ahead: true, fast: true });
    const end = Math.hypot(w.me.x, w.me.z);
    assert.ok(end > stop - 1 && end < stop + 1, `stopped at radius ${end}`);
  }
});

test("finite geometry, own material range and room for the shadow pass", () => {
  let triangles = 0;
  for (const g of shapes) {
    triangles += g.index.count / 3;
    for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite));
    const kind = g.attributes.stuff;
    for (let i = 0; i < kind.count; i++) assert.ok(kind.getX(i) >= 100);
  }
  // The landscape and sky draw once. Count the whole town a second time for
  // the initial shadow map, plus the sky sphere and full-screen finish passes.
  const landscape = valley();
  const worst = 2 * triangles + landscape.index.count / 3 + 48 * 24 * 2 + 64;
  assert.ok(worst < 900000, `${worst} with shadows and landscape`);
  landscape.dispose();
});
