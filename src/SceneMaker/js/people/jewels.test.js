import test from "node:test"; import assert from "node:assert/strict";
import { jewels } from "./jewels.js"; import { WARDROBE } from "./names.js"; import { existsSync } from "node:fs";

test("every ornament has a shape, with sound numbers, near the place it was put", () => {
  for (const kind of ["star", "crest", "swag", "bow", "leaves", "blossom", "ring", "pendant", "band"]) {
    const made = jewels([{ kind, at: [.05, .1, .02], to: [.08, .06, 0], out: [1, .2, .3], up: [0, 1, 0], size: 1, drop: .03 }]); assert.ok(made.length, kind);
    for (const [g, what] of made) { const p = g.attributes.position.array; assert.ok(p.length && p.every(Number.isFinite), `${kind} ${what}`); for (let i = 0; i < p.length; i += 3) assert.ok(Math.hypot(p[i] - .05, p[i + 1] - .1, p[i + 2] - .02) < .16, `${kind} ${what} is off by itself`); assert.ok(g.index.array.every((i) => i < p.length / 3)); }
  }
});
test("every hairstyle on the lists has its file", () => {
  for (const who of ["her", "him"]) for (const { key } of WARDROBE[who].hair) if (key !== "none") assert.ok(existsSync(new URL(`../../../../public/scene-maker/assets/people/${who}.hair-${key}.bin`, import.meta.url)), `${who} ${key}`);
});
