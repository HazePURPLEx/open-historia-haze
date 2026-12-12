import test from "node:test";
import assert from "node:assert/strict";
import { takenNames, takenNamesBlock } from "./takenNames.js";

const world = {
  circle: { people: [{ name: "Alice Zandarian", title: "Mother", group: "friend" }, { name: "JAX", group: "secret" }] },
  household: { contacts: [{ name: "Callum Price" }, { name: "Dr Anna Kerr (his GP)" }], girlfriends: [{ name: "Jodie Achebe" }] },
  phone: { threads: [{ author: "callum price", messages: [] }, { author: "Ryan Okoye", messages: [] }] },
};

test("the names in his life, once each, without titles or notes, never his own", () => {
  const names = takenNames({ ...world, circle: { people: [...world.circle.people, { name: "Zandar Zandarian" }] } }, { player: "Zandar Zandarian" });
  assert.deepEqual(names, ["Alice Zandarian", "JAX", "Jodie Achebe", "Callum Price", "Anna Kerr", "Ryan Okoye"]);
});

test("the Advisor and the skip are told them, and that a new person takes none of them", () => {
  const block = takenNamesBlock(world, { player: "Zandar Zandarian" });
  assert.match(block, /^\[Names Already in Zandar Zandarian's Life\]/);
  assert.match(block, /Callum Price/);
  assert.match(block, /nobody here has, unless they are family/);
  assert.equal(takenNamesBlock({}), "");
});

test("an over-long list keeps the newest names", () => {
  const contacts = Array.from({ length: 300 }, (_, i) => ({ name: `Person Number${i}` }));
  const block = takenNamesBlock({ household: { contacts } }, { most: 50 });
  assert.match(block, /Person Number299/);
  assert.doesNotMatch(block, /Person Number0,/);
});
