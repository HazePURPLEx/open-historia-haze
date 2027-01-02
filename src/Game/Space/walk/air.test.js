/*! Open Historia — the air over an ordinary world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { Color } from "three";
import { soilOf } from "../ground/soils.js";
import { airOf, SKY, whiteOf } from "./air.js";
import { heavensOf } from "./heavens.js";
import { createHeavens } from "./heavensOn.js";

const THIN = { air: 0.06, warmth: 0.4, water: 0.06, life: 0 }, light = ({ r, g, b }) => r * 0.3 + g * 0.5 + b * 0.2, redness = ({ r, b }) => r / b;
const sand = (hex, more = {}) => ({ ...soilOf("mars"), sand: hex, dust: hex, ...more });

test("the dust over an ordinary world has its colour, is as light as before, and is thinner over dark ground", () => {
  for (const hex of ["#8a4030", "#40607a", "#c0b090"]) { const old = airOf(THIN, sand(hex)), own = airOf(THIN, sand(hex), true); for (const name of ["dustLow", "dustHigh"]) assert.ok(Math.abs(light(own[name].value) / light(old[name].value) - 1) < 1e-6); }
  const red = airOf(THIN, sand("#8a4030"), true), blue = airOf(THIN, sand("#40607a"), true); assert.ok(redness(red.dustLow.value) > 2 * redness(blue.dustLow.value));
  const thick = (hex, own) => airOf(THIN, sand(hex), own).airy.value.z; assert.ok(thick("#1c1c1e", true) < 0.5 * thick("#1c1c1e")); assert.equal(thick("#f0f0f0", true), thick("#f0f0f0"));
});
test("snow under a red sun is nearly white to him, on an ordinary world", () => {
  const all = airOf({ ...THIN, air: 0.03 }, sand("#e0e8f0", { airless: true }), true); all.sunTint.value.setRGB(1, 0.75, 0.5); const seen = (own) => { const { x, y, z } = whiteOf(all, sand("#e0e8f0", { airless: true }), own), { r, g, b } = all.sunTint.value; return redness(new Color(r * x, g * y, b * z)); };
  assert.ok(seen(true) < 1.35, String(seen(true))); assert.ok(seen(true) < seen(false));
});
test("a world that was found without air has a sky once it is given air, whatever colour that has", () => {
  const under = (air) => { const all = airOf({ ...THIN, air }, sand("#e0e8f0", { airless: true })); all.ring = { value: 0 }; createHeavens(all, { heavens: { suns: [{ tint: [1, 1, 1] }], air: air >= 0.1 ? { low: "#d8d0c0", high: "#8090a0", ours: 0 } : null, bare: true }, own: {}, code: () => "" }); return all.airy.value; };
  assert.ok(under(0.03).y < 0.02); assert.ok(under(0.03).z < 1e-8); assert.ok(under(0.96).y > 0.99); assert.ok(under(0.96).z > 1e-4);
});
test("an ordinary world of ice that is given air has a clear blue sky", () => {
  const { air } = heavensOf("p:lacaille-9352:5", { air: 0.96, warmth: 0.85, water: 0.7, life: 0.8 }), { r, b } = new Color(air.high); assert.ok(b > 2 * r); assert.ok(air.ours > 0.5); assert.equal(heavensOf("p:lacaille-9352:5", { air: 0.03, warmth: 0.06, water: 0.6, life: 0 }).air, null);
});
// (Everything that stands in the air draws with SKY in its shader. Where it gives something of its own a name that SKY has, the graphics card refuses it, and only holes are seen.)
test("nothing that is drawn in the air has a name of its own that the air has", () => {
  const TYPE = "(?:float|int|bool|vec[234]|mat[234]|void|sampler2D)", plain = SKY.replace(/\/\/.*$/gm, ""), names = [...plain.matchAll(/uniform\s+(?:\w+\s+)+?([\w,\s]+);/g)].flatMap(([, all]) => all.split(",").map((one) => one.trim().split(/\s/).at(-1))).concat([...plain.matchAll(new RegExp(`\\b${TYPE}\\s+(\\w+)\\(`, "g"))].map(([, one]) => one));
  assert.ok(names.includes("hung") && names.length > 10, names.join());
  const top = new URL("../", import.meta.url), wrong = [];
  for (const file of fs.readdirSync(top, { recursive: true })) { if (!/\.js$/.test(file) || /\.test\.js$/.test(file) || file.endsWith("walk/air.js")) continue; const text = fs.readFileSync(new URL(file.split("\\").join("/"), top), "utf8"); if (!/import \{[^}]*\bSKY\b[^}]*\} from "[^"]*air\.js"/.test(text)) continue;
    for (const [, name] of text.matchAll(new RegExp(`\\b${TYPE}\\s+(\\w+)\\(`, "g"))) if (names.includes(name)) wrong.push(`${file}: ${name}`); }
  assert.deepEqual(wrong, []);
});
