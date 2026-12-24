// How attractive he finds someone, set on their Inner Circle card and kept on their profile (household.js withAttraction).
import test from "node:test";
import assert from "node:assert/strict";
import { canRateLooks, fileReply, withAttraction, withLooks, advisorHouseholdBlock } from "./household.js";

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

test("what he writes of their looks is theirs for good, and the Advisor reads it when they are named", () => {
  const said = "Tall, dark hair to her shoulders, grey eyes";
  const h = withLooks(withAttraction(null, "Imogen Thursfield", 9, 20), "Imogen Thursfield", said, 20);
  assert.equal(h.profiles.length, 1);
  assert.equal(h.profiles[0].attraction, 9);
  const filed = fileReply(h, "[HOUSEHOLD] profile update | name: Imogen Thursfield | looks: Blonde | job: researcher", { date: "2016-02-03" }).household;
  assert.equal(filed.profiles[0].looks, said);
  assert.ok(advisorHouseholdBlock(filed, { date: "2016-02-03", focus: "I text Imogen Thursfield" }).includes(said));
  const off = withLooks(filed, "Imogen Thursfield", "", 20);
  assert.equal(off.profiles[0].looks || "", "");
  assert.equal(fileReply(off, "[HOUSEHOLD] profile update | name: Imogen Thursfield | looks: Dark-haired").household.profiles[0].looks, "Dark-haired");
  assert.equal(withLooks(null, "Someone", "Tall", 15), null);
});

test("no number for one whom any record of his says is under 18, whatever her card says", () => {
  const house = (list, record) => ({ [list]: [{ name: "Nell Hart", ...record }] });
  for (const list of ["profiles", "contacts", "girlfriends", "brides", "lovers"]) assert.equal(canRateLooks(house(list, { age: "16" }), "Nell Hart", 26), false, list);
  assert.equal(canRateLooks(house("profiles", { age: "26" }), "Nell Hart", 26), true);
  assert.equal(canRateLooks({}, "Nell Hart", 26), true);
  assert.equal(canRateLooks({}, "Nell Hart", 17), false);
});
