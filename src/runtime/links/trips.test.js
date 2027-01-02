import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../gameDates.js";
import { normalizeCharacter } from "../character.js";
import { findWorth, happened, settleSpace, SHIPS_FOUND } from "../space/program.js";
import { broughtBy, tripsBehind } from "./trips.js";

const FROM = "2030-01-01", ships = [
  { id: "near", name: "Near", kind: "probe", to: "moon", engine: "chemical", from: "The Cape", left: "2030-01-05", due: "2030-01-09" },
  { id: "far", name: "Far", kind: "probe", to: "mars", engine: "chemical", from: "The Cape", left: "2030-01-02", due: "2030-01-20" },
  { id: "late", name: "Late", kind: "probe", to: "venus", engine: "chemical", from: "The Cape", left: "2030-01-03", due: "2030-03-20" },
];
const begun = { hisSpace: { since: FROM, craft: ships }, character: { settings: { fortuneStat: "fortune" } }, person: { home: "Britain", stats: [{ key: "fortune", name: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1000000 } } };
const live = (steps) => { let world = begun, from = FROM; for (const days of steps) { const to = addGameDays(from, days); world = settleSpace(world, "Britain", from, to, { round: 1 }).world; from = to; } return { world, to: from }; };
const linesOf = (world) => normalizeCharacter(world.character).ledger;

test("two ships that came the same month: one line in the Bank, and what each of them brought", () => {
  const { world } = live([40, 60]), ledger = linesOf(world), lines = ledger.filter((line) => line.text === SHIPS_FOUND), behind = tripsBehind(world, ledger);
  assert.equal(lines.length, 2);
  assert.deepEqual(behind.get(lines[0]).map((one) => one.name), ["Far", "Near"]);
  assert.deepEqual(behind.get(lines[1]).map((one) => one.name), ["Late"]);
  for (const line of lines) assert.equal(behind.get(line).reduce((sum, one) => sum + one.pounds, 0), line.amount);
});
test("each ship's own sum is the same, however the days were cut", () => {
  const whole = live([100]), cut = live([5, 15, 30, 50]);
  for (const { id } of ships) { const sum = broughtBy(whole.world, id, whole.to); assert.ok(sum > 0); assert.equal(broughtBy(cut.world, id, cut.to), sum); }
  const all = [...tripsBehind(cut.world, linesOf(cut.world)).values()].flat();
  assert.equal(all.reduce((sum, one) => sum + one.pounds, 0), happened(whole.world, "", whole.to).reduce((sum, row) => sum + findWorth(row), 0));
});
test("a line that the ships' days don't come to says nothing, and neither does any other line", () => {
  const { world } = live([40]), ledger = linesOf(world).map((line) => (line.text === SHIPS_FOUND ? { ...line, amount: line.amount + 5000 } : line));
  assert.equal(tripsBehind(world, ledger).size, 0);
  assert.equal(tripsBehind(world, [{ date: FROM, text: "Rent", amount: 10 }]).size, 0);
});
