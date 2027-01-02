/*! Open Historia — tests of the great portals of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/space/age/warpPortals.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { withCrime } from "./crimes.js";
import { himOn } from "./him.js";
import { withKnown } from "./others.js";
import { fliesRound } from "./pilot.js";
import { withEscape } from "./prison.js";
import { ageOf, withAge } from "./record.js";
import { sheetOf } from "./galaxyAdvisor.js";
import { PORTAL_WORLDS, portalShut, portalsFrom, portalToll, withPortal } from "./warpPortals.js";

const ME = "Somebody", DAY = "2190-03-04", WHEN = { date: DAY, round: 3 }, HOME = "p:r165-3:3", ICE = "p:r165-3:4";
const world = (more = {}, age = {}) => withKnown({ person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5 } }, character: { settings: { fortuneStat: "fortune" }, name: ME }, circle: { people: [] }, hisSpace: { age: { credits: 1000, him: { at: HOME, since: "2190-01-02", left: "2190-01-01", due: "2190-01-02", from: "earth", flown: true }, pilot: { kind: "fighter", at: { place: HOME, lng: 0, lat: 0 } }, ...age } }, ...more }, "liss", "met", "2190-01-01");

test("one stands at each of their five worlds and leads to the other four; nowhere else, and not before he knows them", () => {
  assert.equal(PORTAL_WORLDS.length, 5);
  for (const { place } of PORTAL_WORLDS) { const to = portalsFrom(world(), place, DAY).map((one) => one.place); assert.equal(to.length, 4); assert.ok(!to.includes(place)); }
  for (const place of ["moon", "earth", "p:r165-3:9", ""]) assert.deepEqual(portalsFrom(world(), place, DAY), []);
});
test("he is there on the same day, his ship with him, for the toll and nothing else", () => {
  const was = world(), got = withPortal(was, ME, ICE, WHEN); assert.equal(got.problem, undefined); assert.equal(fliesRound(got.world, DAY), ICE); assert.equal(himOn(got.world, DAY).at, ICE); assert.equal(himOn(got.world, DAY).state, "there");
  assert.equal(portalToll(was), 25000); assert.equal(ageOf(got.world).credits, 975);
  const back = withPortal(got.world, ME, HOME, WHEN); assert.equal(back.problem, undefined); assert.equal(fliesRound(back.world, DAY), HOME); assert.equal(ageOf(back.world).credits, 950);
  // (The first time he sees a world is told as with any ship of his. After that only where he is, what he has and his log change.)
  const again = withPortal(back.world, ME, ICE, WHEN).world, changed = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((key) => JSON.stringify(a[key]) !== JSON.stringify(b[key]));
  assert.deepEqual(changed(ageOf(back.world), ageOf(again)).sort(), ["credits", "him", "told"]); for (const key of changed(back.world, again)) assert.ok(["hisSpace", "schedule"].includes(key), key);
});
test("the toll stands on the Rules & AI page: another number, or none", () => {
  const dear = world({ builtInRules: { "s-portal-toll": "400" } }), free = world({ builtInRules: { "s-portal-toll": "" } });
  assert.equal(ageOf(withPortal(dear, ME, ICE, WHEN).world).credits, 600); assert.equal(ageOf(withPortal(free, ME, ICE, WHEN).world).credits, 1000);
});
test("it doesn't lead to where he is, or to any other world", () => { for (const to of [HOME, "moon", "p:r165-3:9", ""]) { const was = world(), got = withPortal(was, ME, to, WHEN); assert.ok(got.problem); assert.equal(got.world, was); } });
test("shut with a price on his head, and in prison", () => {
  const caught = withCrime(world(), ME, "liss", { step: 3, ended: "caught", killed: 1 }, { date: DAY }).world, out = withEscape(caught, {}, { date: DAY }).world;
  assert.match(portalShut(caught, DAY, ME), /in prison/); assert.match(portalShut(out, DAY, ME), /price on your head/); const got = withPortal(out, ME, ICE, WHEN); assert.ok(got.problem); assert.equal(got.world, out);
});
test("shut in a war with the Liss, on either side of it, and open in a war of others", () => {
  const war = (sideA, sideB) => world({ wars: [{ id: "w", name: "War", sideA, sideB, startDate: "2190-02-01", status: "active" }] });
  for (const now of [war([ME], ["The Liss"]), war(["The Liss", "Peru"], [ME])]) assert.match(portalShut(now, DAY, ME), /at war with the Liss/);
  assert.equal(portalShut(war(["Peru"], ["The Liss"]), DAY, ME), ""); assert.equal(portalShut(war([ME], ["Peru"]), DAY, ME), "");
});
test("shut while he can't pay, and it says what it costs", () => { const poor = withAge(world(), () => ({ credits: 3 })), said = portalShut(poor, DAY, ME); assert.match(said, /costs 25/); assert.equal(withPortal(poor, ME, ICE, WHEN).world, poor); });
test("the galaxy Advisor's AI is told nothing of the portal or its toll", () => { assert.doesNotMatch(sheetOf(withPortal(world(), ME, ICE, WHEN).world, ME, DAY), /portal|toll/i); });
