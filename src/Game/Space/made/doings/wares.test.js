import assert from "node:assert/strict";
import test from "node:test";
import { armsSoldBy, clothOf, menuOf } from "../../../../runtime/space/age/cityGoods.js";
import { FOOD_SHOWN } from "./liss/rooms.js";
import { createStops } from "../stops.js";
import { stopsOf } from "../inside/stops.js";
import city from "./liss/city.js";
import { looksAt, waresIn } from "./wares.js";

test("he looks at the thing his look passes closest, and at nothing that is far off, behind him or beside it", () => {
  const list = [{ id: "a", at: [0, 1.6, -2], size: [1, 0.3, 0.2] }, { id: "b", at: [1, 1.6, -2], size: [1, 0.3, 0.2] }, { id: "c", at: [0, 1.6, -9], size: [1, 1, 1] }], eye = { x: 0, y: 1.68, z: 0 }, look = (x, y, z) => { const l = Math.hypot(x, y, z); return { x: x / l, y: y / l, z: z / l }; };
  assert.equal(looksAt(list, eye, look(0, 0, -1)).id, "a"); assert.equal(looksAt(list, eye, look(0.45, 0, -1)).id, "b"); assert.equal(looksAt(list, eye, look(0, 0, 1)), null); assert.equal(looksAt(list, eye, look(-1, 0, -1)), null); assert.equal(looksAt([list[2]], eye, look(0, 0, -1)), null);
});
test("a room's wares stand where the room stands", () => { const [one] = waresIn([{ id: "a", at: [2, 1, 3], size: [1, 1, 1] }], { at: [10, 20], turn: Math.PI / 2 }); assert.ok(Math.abs(one.at[0] - 7) < 1e-9 && Math.abs(one.at[2] - 22) < 1e-9); });
test("everything on show is really sold", () => { const food = new Set(menuOf("liss").map(({ id }) => id)); for (const { id } of FOOD_SHOWN) assert.ok(food.has(id), id); assert.equal(armsSoldBy("liss").length, 4); });
test("the shops of the street stand where the city has them, all that lies there is sold, and all that is sold there lies there", () => {
  for (const { id, unit, house, wares } of city.shops) {
    const [, x, z, turn] = city.say.insides.units.find(([name]) => name === unit), one = city.doings.find((place) => place.id === id); assert.deepEqual([...house.at, house.turn], [x, z, turn], id); const lie = new Set(wares.map((ware) => ware.id));
    if (one.menu) assert.deepEqual([...lie].sort(), [...one.menu].sort()); else for (const what of lie) assert.ok(clothOf(one.who, what)?.says, what); for (const what of one.menu || []) assert.ok(menuOf(one.who, [what]).length, what);
  }
});
test("he can come near enough to one of each kind", () => {
  const stops = createStops({ besides: () => -9, height: () => 0, towns: {} }, () => 0); stops.fixed(stopsOf(city.say.insides.units));
  for (const { id, house, size, wares } of city.shops) { const spots = []; for (let a = -4.5; a <= 4.5; a += 0.5) for (let b = 2.2; b < size[1]; b += 0.5) { const c = Math.cos(house.turn), s = Math.sin(house.turn), x = house.at[0] + a * c - b * s, z = house.at[1] + a * s + b * c, to = stops.clear(x, z, 0.3); if (Math.hypot(to.x - x, to.z - z) < 0.01) spots.push([x, z]); } assert.ok(spots.length > 20, id);
    const near = new Set(waresIn(wares, house).filter(({ at: [x, y, z] }) => spots.some(([a, b]) => Math.hypot(x - a, y - 1.68, z - b) < 3.2)).map((one) => one.id)); for (const one of wares) assert.ok(near.has(one.id), `${id}: ${one.id}`); }
});
