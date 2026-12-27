/*! Open Historia — what is said over the ground of a colony © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { campedOn, flagPlot, signsOf } from "./groundSigns.js";

const DAY = "2040-03-10", colony = { id: "colony-1", name: "Ares", place: "mars", since: "2030-01-01", people: 5000, plots: [{ at: 0, what: "homes", on: "2030-01-01" }, { at: 1, what: "port", on: "2031-01-01" }, { at: 3, what: "farm", on: "2040-05-03", was: "park" }] };
const world = (age) => ({ hisSpace: { age: { colonies: [colony], ...age } } }), said = (age, date = DAY) => signsOf(world(age), colony, date), faction = (more) => ({ factions: [{ id: "faction-1", kind: "city", since: "2039-01-01", of: ["colony-1"], mood: 20, ...more }] });

test("what is being built says so at its own plot till it is ready, and a quiet colony says nothing", () => {
  assert.deepEqual(said({}), [{ at: 3, text: "Farm, ready 3 May", tone: "gold" }]); assert.deepEqual(said({}, "2040-05-03"), []);
});
test("a strike, a day they leave, and those who have left: one of them at a time, and nothing is built for him where they rule themselves", () => {
  const over = (more) => said(faction(more)).filter(({ at }) => at === -1);
  assert.deepEqual(over({ strike: "2040-04-01" }), [{ at: -1, text: "On strike until 1 April 2040", tone: "red" }]); assert.deepEqual(over({ strike: "2040-03-01" }), []);
  assert.equal(over({ goes: "2040-06-01" })[0].tone, "red"); assert.deepEqual(said(faction({ left: "2040-01-01" })), [{ at: -1, text: "The people of Ares: they rule themselves", tone: "left" }]);
});
test("a storm is said at the port, and who governs over the town", () => {
  const storm = { surprise: { kind: "storm", at: "sun", on: "2040-04-01", until: "2040-05-01" } }, [one] = said(storm).filter(({ tone }) => tone === "red"); assert.equal(one.at, 1); assert.match(one.text, /April/);
  assert.deepEqual(said({ posts: { mars: { run: "robots", since: "2039-01-01" } } })[0], { at: -1, text: "Your AI governs here", tone: "" });
});
test("their flag stands on the first free plot, and nowhere when there is none", () => { assert.equal(flagPlot(colony), 2); assert.equal(flagPlot({ plots: Array.from({ length: 61 }, (_, at) => ({ at })) }), -1); });

test("what they landed in stands on the ground until they have homes, and keeps no plot from him", () => {
  const home = { id: "colony-1", land: "utopia", since: "2030-01-01", people: 6 }, day = "2030-02-01", on = (plots, more = {}, date = day) => campedOn({ plots }, { ...home, ...more }, "utopia", date).plots.filter(({ what }) => what === "camp").map(({ at }) => at);
  assert.deepEqual(on([]), [5]); assert.deepEqual(on([{ at: 5, what: "mine" }]), [4]); assert.deepEqual(on([{ at: 0, what: "site" }]), [5], "homes half built are no homes yet");
  assert.deepEqual(on([{ at: 0, what: "homes" }]), []); assert.deepEqual(on([], {}, "2029-12-31"), [], "nobody has landed"); assert.deepEqual(on([], { people: 0 }), []); assert.deepEqual(on([], { land: "ares" }), [], "gone on to there from somewhere else");
  assert.equal(campedOn({ place: "moon" }, null, "x", day).plots, undefined);
});
