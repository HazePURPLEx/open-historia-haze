import test from "node:test";
import assert from "node:assert/strict";
import { COUNTRIES_WITH_A_CAST, castOf, inPowerNamed, latelyOf } from "./index.js";
import { placeNamed } from "../regions/index.js";
import { VOTES } from "../votes.js";

// (Not on the map by name yet: a request to regions/, 2026-12-23.)
const NOT_YET = ["Washington"];
test("everyone in power has what a page needs, and a real one only what was public", () => {
  const ids = new Set(), names = new Set();
  for (const country of COUNTRIES_WITH_A_CAST) {
    const cast = castOf(country);
    assert.ok(cast.length >= 18, `${country}: ${cast.length}`);
    for (const one of cast) {
      const at = `${country}, ${one.name}`;
      assert.ok(!ids.has(one.id) && !names.has(one.name.toLowerCase()), `${at}: twice`);
      ids.add(one.id); names.add(one.name.toLowerCase());
      for (const field of ["role", "province", "wants", "stuck", "opening"]) assert.ok(one[field]?.trim() && one[field].length <= 110, `${at}: ${field}`);
      assert.ok(one.weight >= 1 && one.weight <= 5 && one.asks.length >= 2 && one.asks.every((ask) => ask.say && ["", "owes", "his"].includes(ask.needs)), at);
      assert.ok(placeNamed(one.province, country) || NOT_YET.includes(one.province), `${at}: ${one.province} is not on the map`);
      for (const [id, side] of Object.entries(one.leans)) assert.ok(VOTES.find((vote) => vote.id === id)?.sides.some((entry) => entry.name === side), `${at}: ${id} ${side}`);
      if (one.real) assert.deepEqual([one.doings, one.secret, one.asks.every((ask) => !ask.needs)], [[], undefined, true], `${at}: a real person has nothing invented`);
      else assert.ok(one.doings.length >= 6 && new Set(one.doings).size === one.doings.length && one.secret, at);
    }
    assert.ok(cast.filter((one) => !one.real).length >= cast.length / 2, `${country}: mostly invented`);
    // (Nobody reads like anybody else: no line is used twice.)
    const lines = cast.filter((one) => !one.real).flatMap((one) => [...one.doings, one.secret, one.opening, one.wants, one.stuck]);
    assert.equal(new Set(lines).size, lines.length, country);
    assert.ok(new Set(cast.map((one) => one.province)).size >= 6, `${country}: from all over`);
  }
  assert.equal(castOf("Atlantis").length, 0);
  assert.equal(inPowerNamed(" denise okafor ").role, "Councillor, Hackney");
});

test("what they have been doing is the same however often it is read, newest first, and never told twice", () => {
  const denise = inPowerNamed("Denise Okafor"), july = latelyOf(denise, "2016-02-21");
  assert.equal(july.length, 3);
  assert.deepEqual(latelyOf(denise, "2016-02-21"), july);
  assert.ok(july[0].date > july[1].date && july[0].date <= "2016-02-21");
  assert.equal(new Set(latelyOf(denise, "2016-12-31", 99).map((one) => one.text)).size, denise.doings.length);
  assert.deepEqual(latelyOf(inPowerNamed("Theresa May"), "2016-02-21"), []);
  assert.deepEqual(latelyOf(denise, "2015-01-01"), []);
});
