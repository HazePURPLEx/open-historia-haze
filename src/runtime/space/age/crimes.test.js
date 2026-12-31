/*! Open Historia — tests of crimes in another people's city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/space/age/crimes.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { cityRules, dearFor, priceOf, rememberedOf, withCrime } from "./crimes.js";
import { councilOn } from "./councilLiss.js";
import { spaceHolds } from "./credits.js";
import { rulerOf } from "./governments.js";
import { HIGH, highNow, withHighDead } from "./highOnes.js";
import { priceFor } from "./law.js";
import { moodOf, otherBy, POWERS, withKnown } from "./others.js";
import { speakerAfter, speakerOf } from "./races.js";
import { ageOf } from "./record.js";
import { marksOf, withVoiceMark } from "./rule.js";
import { pricesOn, withPricePaid } from "./wanted.js";

const ME = "Somebody", DAY = "2190-03-04", LATER = "2190-03-05", GUN = { id: "id-g", name: "A rifle", arm: "rifle", wearing: true, place: "back" }, COAT = { id: "id-c", name: "A coat" };
const world = (credits = 1e7) => withKnown({ person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5 } }, character: { settings: { fortuneStat: "fortune" }, name: "Somebody", possessions: [GUN, COAT] }, circle: { people: [{ name: "Aeline", status: "alive" }, { name: "Taren", status: "alive" }] }, hisSpace: { age: { credits: credits / 1000 } } }, "liss", "met", "2190-01-01");
const did = (now, crime) => withCrime(now, ME, "liss", crime, { date: DAY });

test("nothing done, nothing changes", () => { const was = world(); assert.equal(did(was, { step: 0 }).world, was); });

test("caught: he pays, loses his weapons and not his coat, and goes to prison", () => {
  const was = world(1e7), got = did(was, { step: 3, ended: "caught", killed: 1, names: ["Aeline"] });
  assert.equal(got.fine, 5e6); assert.equal(got.paid, 5e6); assert.equal(got.owed, 0); assert.equal(got.days, 0); assert.ok(got.prison); assert.deepEqual(got.taken, ["A rifle"]); assert.deepEqual(got.world.character.possessions, [COAT]);
  assert.equal(spaceHolds(got.world, ME), 5e6); assert.equal(pricesOn(got.world, DAY).length, 0); assert.deepEqual(got.world.circle.people.map(({ status }) => status), ["dead", "alive"]);
  assert.equal(moodOf(was, "liss", LATER).mood - moodOf(got.world, "liss", LATER).mood, 15); assert.match(ageOf(got.world).told.at(-1).says, /You killed somebody in a city of the Liss\. They caught you/);
});
test("a shot costs money only: his weapons stay with him", () => { const got = did(world(), { step: 1, ended: "caught" }); assert.equal(got.paid, 1e5); assert.equal(got.days, 0); assert.equal(got.world.character.possessions.length, 2); });
test("what he can't pay stays as a price on his head", () => { const got = did(world(1e6), { step: 3, ended: "caught", killed: 1 }); assert.equal(got.paid, 1e6); assert.equal(got.price, 4e6); assert.equal(pricesOn(got.world, DAY)[0].pays.money, 4e6); });
test("giving himself up halves the fine, and the days only where nobody died", () => { const got = did(world(1e8), { step: 4, ended: "gaveUp", guards: 1 }); assert.equal(got.fine, 7.5e6); assert.equal(got.days, 0); assert.equal(got.years, 25); const none = did(world(1e9), { step: 5, ended: "gaveUp", attacked: "docks" }); assert.equal(none.days, 183); assert.equal(none.years, 0); });
test("everybody he killed is counted, said and paid for with years; away, nobody is sentenced", () => {
  const got = did(world(), { step: 4, ended: "caught", killed: 12, guards: 1 }); assert.equal(got.years, 325); assert.match(got.says[0], /^You killed 12 people and 1 guard in a city of the Liss$/); assert.match(got.says.join(". "), /sentenced to 325 years in prison, 25 for each of the 13 you killed/); assert.equal(got.days, 0);
  assert.equal(did(world(), { step: 5, ended: "caught", attacked: "docks", killed: 1, guards: 2 }).says[0], "You attacked the Tidemother of the docks and killed somebody and 2 guards in a city of the Liss"); assert.equal(did(world(), { step: 5, ended: "caught", attacked: "docks", died: ["docks"], killed: 3, guards: 1 }).years, 125);
  assert.equal(did(world(), { step: 4, ended: "away", killed: 5 }).years, 0);
});
test("away: nothing is taken, the fine is a price only they go by", () => {
  const got = did(world(), { step: 4, ended: "away", guards: 1 }); assert.equal(got.paid, 0); assert.equal(got.taken.length, 0); assert.equal(got.price, 1.5e7);
  assert.ok(priceFor(got.world, "other:liss", DAY)); assert.equal(priceFor(got.world, "other:hurn", DAY), null);
});
test("an attack on a high one: everybody who keeps a law looks for him, no pirate does, and paid once it is gone everywhere", () => {
  const got = did(world(3e8), { step: 5, ended: "away", attacked: "ilvane" }), now = withKnown(got.world, "robbers", "met", DAY, "band");
  for (const party of ["other:liss", "other:hurn", "other:kessari"]) assert.ok(priceFor(now, party, DAY), party); assert.equal(priceFor(now, "other:robbers", DAY), null);
  const paid = withPricePaid(now, ME, "other:liss", { date: DAY }); assert.equal(paid.problem, undefined); assert.equal(priceFor(paid.world, "other:hurn", DAY), null); assert.equal(rulerOf(now, "liss", DAY).name, "Ilvane");
});
test("she dies: another speaks for them the same day, the council stays seven, and what moved her voice is gone with her", () => {
  const was = withVoiceMark(world(), "liss", "ilvane", "gift", 10, "2190-02-01", 120), got = did(was, { step: 5, ended: "away", attacked: "ilvane", died: ["ilvane"] }), seats = councilOn(got.world, DAY).seats || councilOn(got.world, DAY).voices || councilOn(got.world, DAY);
  assert.equal(rulerOf(was, "liss", DAY).name, "Ilvane"); assert.equal(rulerOf(got.world, "liss", DAY).name, "Ondrielle, the First Light"); assert.equal(marksOf(got.world, "liss", "ilvane", DAY).length, 0);
  assert.match(JSON.stringify(seats), /Ondrielle, the First Light/); assert.doesNotMatch(JSON.stringify(seats), /Ilvane, the First Light/); assert.equal(moodOf(was, "liss", LATER).mood - moodOf(got.world, "liss", LATER).mood, Math.min(60, moodOf(was, "liss", LATER).mood));
  assert.equal(speakerAfter("liss", highNow(got.world, "liss", "ilvane", DAY)).body, "sea-liss-tidemother"); assert.equal(speakerAfter("liss", highNow(was, "liss", "ilvane", DAY)), speakerOf("liss")); assert.match(got.says.join(". "), /has the place of Ilvane/);
});
test("nobody's place is ever empty, however many die", () => { let now = world(); for (let n = 0; n < 6; n += 1) for (const { id } of HIGH.liss) { now = withHighDead(now, "liss", id, { date: DAY }).world; assert.ok(highNow(now, "liss", id, DAY).name); } assert.equal(otherBy(now, "liss").fallen.length, HIGH.liss.length * 6); for (const id of Object.keys(HIGH)) assert.ok(POWERS[id]); });
test("they remember it, and their city is dearer, for a year, and think worse of him for longer", () => { const now = did(world(), { step: 2, ended: "caught" }).world; assert.equal(rememberedOf(now, "liss", DAY), 2); const later = `${Number(DAY.slice(0, 4)) + 2}${DAY.slice(4)}`; assert.equal(dearFor(now, "liss", 1000, DAY), 1100); assert.equal(rememberedOf(now, "liss", `${Number(DAY.slice(0, 4)) + 1}${DAY.slice(4)}`), 0); assert.ok(moodOf(world(), "liss", later).mood > moodOf(now, "liss", later).mood); });
test("every number is his: none struck out, each used", () => {
  const free = { ...world(), rules: { ...(world().rules || {}) } }, rules = cityRules(free); assert.deepEqual(rules.guards, [0, 2, 4, 6, 8, 12]); assert.deepEqual(rules.drones, [0, 0, 2, 4, 6, 8]); assert.equal(rules.shield.holds, 3000); assert.equal(priceOf(free, 5).fine, 1e8);
});
