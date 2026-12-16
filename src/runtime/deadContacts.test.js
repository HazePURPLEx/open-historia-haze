import test from "node:test";
import assert from "node:assert/strict";
import { diedOnHisCards, peopleOfHisLife, withSkipTexts } from "./phoneTexts.js";
const world = { circle: { people: [
  { name: "Lorraine Zandarian", title: "His mother", status: "dead" },
  { name: "Imogen Thursfield", status: "active" },
] }, phone: { threads: [{ author: "Lorraine Zandarian", role: "His mother", messages: [{ from: "them", text: "hi" }] }] } };
test("the dead are known by exact name", () => {
  assert.equal(diedOnHisCards(world, "Lorraine Zandarian"), true);
  assert.equal(diedOnHisCards(world, "Imogen Thursfield"), false);
  assert.equal(diedOnHisCards(world, ""), false);
});
test("the dead are not among those who could text him, even with an old thread", () => {
  assert.deepEqual(peopleOfHisLife(world).map((p) => p.name), ["Imogen Thursfield"]);
});
test("a skip's text from someone dead is not filed", () => {
  const { world: next } = withSkipTexts(world, ["[TEXT] from: Lorraine Zandarian | says: Happy new year love", "[TEXT] from: Imogen Thursfield | says: hello"], { date: "2016-01-01", round: 1 });
  const threads = next.phone?.threads || [];
  const lorraine = threads.find((t) => t.author === "Lorraine Zandarian");
  assert.equal(lorraine?.messages.length, 1);
  assert.equal(threads.find((t) => t.author === "Imogen Thursfield")?.messages.length, 1);
});
