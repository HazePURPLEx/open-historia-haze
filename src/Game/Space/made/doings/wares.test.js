import assert from "node:assert/strict";
import test from "node:test";
import { armsSoldBy, menuOf } from "../../../../runtime/space/age/cityGoods.js";
import { FOOD_SHOWN } from "./liss/rooms.js";
import { looksAt, waresIn } from "./wares.js";

test("he looks at the thing his look passes closest, and at nothing that is far off, behind him or beside it", () => {
  const list = [{ id: "a", at: [0, 1.6, -2], size: [1, 0.3, 0.2] }, { id: "b", at: [1, 1.6, -2], size: [1, 0.3, 0.2] }, { id: "c", at: [0, 1.6, -9], size: [1, 1, 1] }], eye = { x: 0, y: 1.68, z: 0 }, look = (x, y, z) => { const l = Math.hypot(x, y, z); return { x: x / l, y: y / l, z: z / l }; };
  assert.equal(looksAt(list, eye, look(0, 0, -1)).id, "a"); assert.equal(looksAt(list, eye, look(0.45, 0, -1)).id, "b"); assert.equal(looksAt(list, eye, look(0, 0, 1)), null); assert.equal(looksAt(list, eye, look(-1, 0, -1)), null); assert.equal(looksAt([list[2]], eye, look(0, 0, -1)), null);
});
test("a room's wares stand where the room stands", () => { const [one] = waresIn([{ id: "a", at: [2, 1, 3], size: [1, 1, 1] }], { at: [10, 20], turn: Math.PI / 2 }); assert.ok(Math.abs(one.at[0] - 7) < 1e-9 && Math.abs(one.at[2] - 22) < 1e-9); });
test("everything on show is really sold", () => { const food = new Set(menuOf("liss").map(({ id }) => id)); for (const { id } of FOOD_SHOWN) assert.ok(food.has(id), id); assert.equal(armsSoldBy("liss").length, 4); });
