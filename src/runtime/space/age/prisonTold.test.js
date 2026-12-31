/*! Open Historia — tests of what the AI is told of a prison he sits in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/space/age/prisonTold.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { JUMP_FORWARD_TOOL, validateGameplayPayload, withPlayerRecords } from "../../../Game/AI/gameplaySchemas.js";
import { mergeSegmentPayloads } from "../../../Game/AI/jumpSegments.js";
import { withCrime } from "./crimes.js";
import { fledFrom, heldOn } from "./held.js";
import { withKnown } from "./others.js";
import { outOn, prisonLine, withWrittenEscape } from "./prisonTold.js";
import { pricesOn } from "./wanted.js";

const ME = "Somebody", DAY = "2190-03-04", SPAN = { from: DAY, to: "2190-03-11" };
const free = withKnown({ person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5 } }, character: { settings: { fortuneStat: "fortune" }, name: ME, possessions: [] }, circle: { people: [] }, hisSpace: { age: { credits: 1e6 } } }, "liss", "met", "2190-01-01"), caught = (killed) => withCrime(free, ME, "liss", { step: 3, ended: "caught", killed }, { date: DAY }).world;

test("the words are those the owner saw, and there are none for whoever isn't in prison", () => {
  assert.equal(prisonLine(caught(2), DAY), "He is held in the prison of the Liss for killing 2 people, with 50 years still to serve. If one of his Actions gets him out, it happens exactly as he wrote it: give the day he is out as prisonEscape (YYYY-MM-DD). Otherwise leave prisonEscape out.");
  assert.match(prisonLine(caught(1), DAY), /for killing 1 person, with 25 years/); assert.equal(prisonLine(free, DAY), ""); assert.equal(prisonLine(withWrittenEscape(caught(1), DAY, SPAN).world, DAY), "");
});
test("the answer has a place for the day only while he is held", () => {
  const keys = (records) => Object.keys(withPlayerRecords(JUMP_FORWARD_TOOL, records).schema.properties); assert.ok(keys({ prison: true }).includes("prisonEscape")); assert.ok(!keys({ character: true, science: true }).includes("prisonEscape")); assert.equal(withPlayerRecords(JUMP_FORWARD_TOOL, { prison: false }), JUMP_FORWARD_TOOL);
  assert.ok(!(validateGameplayPayload("jumpForward", { events: [], stopDate: DAY, summary: "", clearActions: true, prisonEscape: DAY }).error || "").includes("prisonEscape")); assert.equal(mergeSegmentPayloads([{ events: [] }, { events: [], prisonEscape: "2190-03-06" }, { events: [], prisonEscape: "2190-03-09" }]).prisonEscape, "2190-03-06"); assert.ok(!("prisonEscape" in mergeSegmentPayloads([{ events: [], prisonEscape: "" }])));
});
test("he is out from that day on, with the price every other way out has", () => {
  const got = withWrittenEscape(caught(2), "2190-03-07", SPAN); assert.ok(heldOn(got.world, DAY) === null); assert.equal(fledFrom(got.world, "liss").out, "2190-03-07"); assert.equal(pricesOn(got.world, "2300-01-01").length, 1); assert.ok(got.says.length);
});
test("no day, one that isn't a day, and one still to come leave him where he is; one before these days counts from their first", () => {
  const now = caught(1); for (const said of ["", null, undefined, true, "soon", "none", "2190-03-12"]) assert.equal(withWrittenEscape(now, said, SPAN).world, now, String(said)); assert.equal(outOn("2190-02-01", SPAN), DAY); assert.equal(outOn("7 March 2190", SPAN), "2190-03-07"); assert.equal(withWrittenEscape(free, "2190-03-07", SPAN).world, free);
});
