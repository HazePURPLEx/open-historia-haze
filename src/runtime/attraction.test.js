// How attractive he finds someone, set on their Inner Circle card and kept on their profile (household.js withAttraction).
import test from "node:test";
import assert from "node:assert/strict";
import { fileReply, withAttraction } from "./household.js";

test("his rating is kept on their profile as his own, and can be taken off", () => {
  const h = withAttraction(null, "Imogen Thursfield", 9, 20);
  assert.equal(h.profiles[0].attraction, 9);
  assert.equal(h.profiles[0].attractionBy, "you");
  const filed = fileReply(h, "[HOUSEHOLD] profile update | name: Imogen Thursfield | attraction: 4 | job: researcher", { date: "2016-02-03" }).household;
  assert.equal(filed.profiles[0].attraction, 9);
  const off = withAttraction(filed, "imogen thursfield", 0, 20);
  assert.equal(off.profiles.length, 1);
  assert.equal(off.profiles[0].attraction, undefined);
  assert.equal(off.profiles[0].attractionBy, undefined);
});

test("never for anyone under 18, of unknown age, or one of his children", () => {
  for (const age of [17, NaN, undefined]) assert.equal(withAttraction(null, "Someone", 8, age), null);
  const family = { children: [{ name: "Ada" }] };
  assert.equal(withAttraction(family, "Ada", 8, 25), family);
});
