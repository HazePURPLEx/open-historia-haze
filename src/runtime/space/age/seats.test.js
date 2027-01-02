/*! Open Historia — tests: which worlds have the sign of a capital or a colony © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { GREAT_HOMES, homeOf, homeWorlds } from "./homes.js";
import { NOVA } from "./novaWorld.js";
import { POWERS, withKnown } from "./others.js";
import { peoples, youngId } from "./peoples.js";
import { seatsSeen } from "./seats.js";

const DAY = "2060-01-01", LISS = homeOf("liss"), colony = (id, place, more = {}) => ({ id, name: `Colony ${id}`, place, since: "2050-01-01", people: 100, plots: [], ...more });
const world = (age = {}) => ({ hisSpace: { on: DAY, bases: [], age: { on: DAY, ...age } } }), at = (rows, place) => rows.find((one) => one.place === place);

test("from the first day the Earth is a capital, and no other world has a sign", () => {
  assert.deepEqual(seatsSeen(world(), DAY), [{ place: "orbit", star: "sun", owner: "earth", rank: "capital", name: "Earth" }]);
});

test("the home of a people is a capital from the day he has met it, and never before", () => {
  for (const [id, kind] of [...Object.keys(POWERS).filter(homeOf).map((one) => [one]), ...peoples().map((one) => [youngId(one), "young"])]) {
    const met = withKnown(world(), id === "hurn" ? "hurn-3" : id, "met", "2055-06-01", kind), homes = homeWorlds().filter((place) => (GREAT_HOMES[place]?.people || "") === id || homeOf(id) === place);
    assert.equal(seatsSeen(met, "2055-05-31").length, 1, id); const rows = seatsSeen(met, DAY).slice(1);
    assert.deepEqual(rows.map(({ place }) => place).sort(), homes.sort()); for (const one of rows) { assert.equal(one.owner, `other:${id}`); assert.equal(one.rank, "capital"); assert.ok(one.name && one.star !== "sun"); }
    assert.equal(seatsSeen(withKnown(world(), id, "seen", "2055-06-01", kind), DAY).length, 1, "only seen from far off it stays hidden");
  }
});

test("a world with colonies of his has one sign, whatever number stands on it, from the day the first does", () => {
  const now = world({ colonies: [colony("a", "mars"), colony("b", "mars"), colony("c", "p:tau-ceti:1", { since: "2059-01-01" }), colony("d", "p:moonship", { moon: true })] });
  assert.deepEqual(seatsSeen(now, DAY).slice(1).map(({ place, star, owner, rank }) => [place, star, owner, rank]), [["mars", "sun", "his", "colony"], ["p:tau-ceti:1", "tau-ceti", "his", "colony"]]);
  assert.deepEqual(seatsSeen(now, "2058-01-01").slice(1).map(({ place }) => place), ["mars"]);
});

test("the world he made his capital is one, and his old colony on a home gives nothing away", () => {
  const now = world({ capital: { place: NOVA, on: "2058-01-01" }, colonies: [colony("a", NOVA), colony("b", LISS)] });
  assert.equal(at(seatsSeen(now, DAY), NOVA).rank, "capital"); assert.equal(at(seatsSeen(now, "2057-01-01"), NOVA).rank, "colony");
  assert.deepEqual([at(seatsSeen(now, DAY), LISS).rank, at(seatsSeen(now, DAY), LISS).owner], ["colony", "his"]);
  assert.equal(at(seatsSeen(withKnown(now, "liss", "met", "2055-01-01"), DAY), LISS).owner, "other:liss");
});

test("a world that was destroyed has none", () => {
  const now = withKnown(world({ colonies: [colony("a", "mars")], gone: { mars: "2059-01-01", [LISS]: "2059-01-01" } }), "liss", "met", "2055-01-01");
  assert.deepEqual(seatsSeen(now, DAY).map(({ place }) => place), ["orbit"]); assert.equal(seatsSeen(now, "2058-01-01").length, 3);
});

test("colonies of other peoples come from their own list, once he has met them and they stand", () => {
  const theirs = [{ place: "p:r165-3:4", owner: "other:liss", name: "Low Water", since: "2057-01-01" }, { place: "p:r212-3:2", owner: "other:hurn", name: "The Anvil", since: "2057-01-01" }], now = withKnown(world(), "liss", "met", "2055-01-01");
  assert.deepEqual(seatsSeen(now, DAY, theirs).filter(({ rank }) => rank === "colony"), [{ place: "p:r165-3:4", star: "r165-3", owner: "other:liss", rank: "colony", name: "Low Water" }]);
  assert.equal(seatsSeen(now, "2056-01-01", theirs).some(({ rank }) => rank === "colony"), false);
});
