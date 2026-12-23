/*! Open Historia — spending in one place of a country he leads © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { sumsOf, withSumsBegun } from "./countrySums.js";
import { runDays } from "./countryDays.js";
import { SPENDS, spendsIn, withSpending } from "./inCharge.js";
import { figuresOf } from "./regions/figures.js";
import { provinceTable } from "./regions/provinces.js";

const GB = "United Kingdom", player = "Rowan Marsh", YORKSHIRE = "United Kingdom|Yorkshire", date = "2016-05-10";
const OWNERS = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const game = (leader = player) => ({
  regionOwnershipOverrides: OWNERS, countrySums: [],
  person: { home: GB, stats: [], values: {} },
  politicalActors: { byPolity: { [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties: [], leader: { name: leader, title: "Prime Minister" }, government: { approval: 50, stability: 60, headOfGovernment: leader } } } },
});
const out = (world) => figuresOf(world, GB, date).at.get(YORKSHIRE).out;

test("a Prime Minister puts money into one place: it is better for it, and the country's own is spent", () => {
  const before = runDays(withSumsBegun(game(), GB, "2016-05-01"), { from: "2016-05-01", to: date }).world, done = withSpending(before, { id: YORKSHIRE, on: "jobs", size: "large" }, { date, player });
  assert.match(done.note, /^Yorkshire: new jobs/);
  assert.ok(out(done.world) < out(before) - 1.5, `${out(before)} → ${out(done.world)}`);
  assert.ok(sumsOf(done.world, GB).now.money < sumsOf(before, GB).now.money);
  assert.ok(sumsOf(done.world, GB).now.jobs > sumsOf(before, GB).now.jobs);
  for (const on of Object.keys(SPENDS).filter((key) => key !== "rebuild")) assert.ok(withSpending(before, { id: YORKSHIRE, on, size: "huge" }, { date, player }).note, on);
});

test("only where he leads, and rebuilding only where something is broken", () => {
  assert.deepEqual(spendsIn(game("David Cameron"), YORKSHIRE, player), []);
  assert.ok(withSpending(game("David Cameron"), { id: YORKSHIRE, on: "jobs", size: "small" }, { date, player }).problem);
  assert.deepEqual(spendsIn(game(), YORKSHIRE, player).map((one) => one.key), ["jobs", "hospitals", "homes", "police"]);
  assert.deepEqual(spendsIn(game(), "France|Paris Region", player), []);
  const hurt = { ...game(), regions: { on: date, kept: { [YORKSHIRE]: { damage: 40 } } } };
  assert.ok(spendsIn(hurt, YORKSHIRE, player).some((one) => one.key === "rebuild"));
  const mended = withSpending(hurt, { id: YORKSHIRE, on: "rebuild", size: "large" }, { date, player }).world;
  assert.ok(figuresOf(mended, GB, date).at.get(YORKSHIRE).damage <= 6);
});
