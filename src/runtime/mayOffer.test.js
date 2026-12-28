import test from "node:test";
import assert from "node:assert/strict";
import { canOffer } from "./mayOffer.js";

// (These hold with addedLimits.js and without it.)
test("nobody known to be under 18 is offered a drink, a smoke or a drug, whichever record says so, nor does anybody under 18 offer one", () => {
  const day = "2016-03-04", card = (name, more) => ({ id: name, name, group: "friend", ...more });
  const people = [card("By Birth", { born: "2000" }), card("By Mark", { grown: "child" }), card("By Words", { born: "1990", notes: "A 15-year-old." }), card("By Record", {}), card("His Own", {}), card("Gone", { born: "1980", status: "dead" }), card("Grown Up", { born: "1980" })];
  const household = { contacts: [{ name: "By Record", age: "16" }], children: [{ name: "His Own", born: "2010-01-01" }] };
  const world = { character: { born: "1990-01-01" }, circle: { people }, household };
  assert.deepEqual(people.filter((one) => canOffer(world, one.name, day)).map((one) => one.name), ["Grown Up"]);
  assert.equal(canOffer({ ...world, character: { born: "2001-01-01" } }, "Grown Up", day), false);
  assert.equal(canOffer(world, "Nobody Known", day), false);
});
