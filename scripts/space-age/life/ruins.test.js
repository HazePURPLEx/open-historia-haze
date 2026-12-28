// The trial of ruins (docs/integration/space-age/next/life.md). Not part of the game.
import assert from "node:assert/strict";
import test from "node:test";
import { starsIn } from "../../../src/runtime/space/age/farStars.js";
import { worldsRound } from "../../../src/runtime/space/age/stars.js";
import { ruinOn } from "./ruins.js";

test("ruins lie thick towards the middle and thin near the Sun, and never on a green world", () => {
  const share = (all) => all.filter((world) => ruinOn(world)).length / all.length, of = (from, to) => { const all = []; for (let n = from; n <= to; n += 1) all.push(...starsIn(n).flatMap(({ key }) => worldsRound(key))); return all; };
  const middle = of(1, 40), out = of(200, 300); assert.ok(share(middle) > 3 * share(out)); assert.ok(share(out) > 0); for (const world of middle) if (["green", "sea", "giant"].includes(world.kind)) assert.equal(ruinOn(world), "");
});
