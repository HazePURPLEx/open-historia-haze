/*! Open Historia — tests for the still lake and the town over it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { VELUNE_HOME } from "../../../runtime/space/age/veluneHome.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { FIRST } from "../walk/weepers.js";
import { createHeights } from "./height.js";
import { REACH } from "./mere.js";

const radius = 5.2e6, bars = { air: 0.76, warmth: 0.6, water: 0.5, life: 0.4 }, theme = themeOf(VELUNE_HOME, bars), { mere } = theme, map = (fill) => ({ w: 8, h: 4, data: Uint8Array.from({ length: 128 }, (_, n) => fill[n % 4]) });
const maps = { heights: map([140, 60, 0, 255]), rivers: map([0, 0, 0, 255]), base: map([90, 90, 90, 255]) }, made = (look) => createHeights({ maps, look: { bars, sea: -4000, ...look }, radius }), heights = made({ mere, moss: true }), plain = made({ moss: true });
const k = Math.PI / 180, la = mere.lat * k, lo = mere.lng * k, up = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east = [Math.cos(lo), 0, -Math.sin(lo)], south = [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)];
const at = (e, s, its = heights, fine = 1.3) => { const p = up.map((v, n) => v + (east[n] * e + south[n] * s) / radius), l = Math.hypot(...p), it = its.at(...p.map((v) => v / l), fine, false); return { high: it.high, water: it.water }; }, [E, S] = mere.shore;

test("the place where one lands beside the lake is dry and level, and the water is a few steps away", () => {
  const here = at(E, S); assert.ok(here.high - here.water > 0.4, `${here.high - here.water}`); let wet = 1e9;
  for (let a = 0; a < 6.28; a += 0.2) { for (const r of [6, 12]) { const one = at(E + Math.cos(a) * r, S + Math.sin(a) * r); assert.ok(one.high > one.water + 0.2); assert.ok(Math.abs(one.high - here.high) < 1.6, `${one.high - here.high}`); } for (let r = 14; r < 60; r += 2) { const one = at(E + Math.cos(a) * r, S + Math.sin(a) * r); if (one.high < one.water) wet = Math.min(wet, r); } }
  assert.ok(wet > 16 && wet < 45, `${wet}`);
});
test("the lake lies level, is deep under the town, and has its islands", () => {
  const { water, high } = at(0, 0); assert.ok(water - high > 6, `${water - high}`); for (const [e, s, , tall] of mere.isles) { const one = at(e, s); assert.ok(one.high > one.water + tall * 0.6, `${e} ${s}`); } for (const [e, s] of [[200, 100], [-500, 300], [E - 60, S + 30]]) assert.ok(Math.abs(at(e, s).water - water) < 0.01);
});
test("far from the lake the land is as it would be without it, and in between nothing tears", () => {
  const far = REACH[1] + 2200; for (const [e, s] of [[far, 0], [0, far], [far, far]]) assert.ok(Math.abs(at(e, s).high - at(e, s, plain).high) < 0.01, `${e} ${s}`);
  let last = at(E, S).high, most = 0; for (let e = E + 2; e < far; e += 2) { const now = at(e, S).high; most = Math.max(most, Math.abs(now - last)); last = now; } assert.ok(most < 2.4, `${most}`);
});
test("the trees at the shore leave room for a ship", () => { for (const [e, s, tall] of FIRST) { assert.ok(Math.hypot(e, s) > 25, `${e} ${s}`); assert.ok(tall > 8); } });
