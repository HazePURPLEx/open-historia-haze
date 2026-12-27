// Run: node --test js/move/stout.test.js
import test from "node:test"; import assert from "node:assert/strict"; import { SPOTS } from "./spots.js"; import { N } from "./rig.js";
// Hands on one's own lap: how far along the thigh, 0 at the hip and 1 at the knee.
const along = (wide, u, loose = false) => { const radius = []; for (const k of Object.keys(N)) radius[N[k]] = .08; const Q = []; for (const k of Object.keys(N)) Q[N[k]] = [0, 0, 0, 1]; const B = { Q, radius, girth: { spine04: [wide, .05, .15] }, cover: { loose }, hipJ: [[.1, 0, 0], [-.1, 0, 0]], knee: [[.1, -.44, 0], [-.1, -.44, 0]], l: [0, 1].map((k) => ({ a: .44, ids: ["upperleg01", "upperleg02", "lowerleg01"].map((b) => N[`${b}.${k ? "R" : "L"}`]) })) }; const o = [0, 0, 0]; SPOTS.ownknee.at(B, 1, u, 0, null, o, [0, 0, 0]); return -o[1] / .44; };
test("somebody stout has their hands further from the belly, everybody else as before, and in a skirt too", () => {
  for (const u of [-.5, .1]) { assert.ok(Math.abs(along(.167, u) - (.72 + u * .2)) < 1e-6); assert.ok(along(.27, u) > .82 && along(.27, u) < .9, `${along(.27, u)}`); assert.ok(Math.abs(along(.27, u, true) - (.72 + u * .2)) < 1e-6); }
});
