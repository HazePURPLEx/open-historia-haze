import assert from "node:assert/strict";
import test from "node:test";
import { skinOf } from "../globes.js";
import { heavensOf } from "./heavens.js";
import { skyAhead, skySkin, skySkins } from "./skySkins.js";

test("a body in the sky has the same skin, whether it was worked out ahead or not", () => {
  const bodies = [{ skin: "io", wide: 0.1 }, { skin: "europa", wide: 0.001 }]; let steps = 0; for (const _ of skySkins(bodies, 256)) steps += 1;
  assert.equal(steps, 32 + 16); assert.deepEqual(skySkin(bodies[0], 256), skinOf("io", { w: 256, h: 128 })); assert.deepEqual(skySkin(bodies[1], 256), skinOf("europa", { w: 128, h: 64 }));
  assert.equal(skySkin(bodies[0], 256), skySkin(bodies[0], 256), "and it is worked out once");
  assert.deepEqual([...skySkins(bodies, 256)], [], "what is there already isn't worked out again");
});
test("only the last few are kept", () => {
  const first = skySkin({ skin: "io", wide: 0 }, 256); for (const skin of ["europa", "ganymede", "callisto"]) for (const fine of [32, 64, 96, 128]) skySkin({ skin, wide: 1 }, fine); const again = skySkin({ skin: "io", wide: 0 }, 256); assert.notEqual(again, first); assert.deepEqual(again, first);
});
test("every sky can be asked for its bodies before anybody is there", () => { for (const place of ["moon", "mars", "saturn", "venus", "p:ross-154:3", "p:eta-cassiopeiae:4"]) assert.ok(Array.isArray(heavensOf(place, { air: 0.3, warmth: 0.5, water: 0.3, life: 0 }).bodies)); });
test("the sky over a world is ready before he is there", async () => {
  const made = { place: "moon", world: { look: { bars: { air: 0, warmth: 0.3, water: 0, life: 0 } } }, giant: null }; await skyAhead(made, 50); const bodies = heavensOf("moon", made.world.look.bars).bodies; assert.ok(bodies.length > 0); assert.deepEqual([...skySkins(bodies)], []); await skyAhead({ place: "earth" }); await skyAhead({ place: "moon", world: null });
});
