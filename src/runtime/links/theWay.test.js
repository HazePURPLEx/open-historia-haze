import assert from "node:assert/strict";
import test from "node:test";
import { comingUp } from "../comingUp.js";
import { weekPlan } from "../schedule.js";
import { waysTo, withCraft } from "../space/program.js";
import { himOn, spotsOn, withHim } from "../space/age/him.js";
import { wayBack } from "./theWay.js";

const DAY = "2034-05-01", when = { date: DAY, round: 3 }, HIM = "Britain", stat = (key) => ({ key, name: key, kind: "number", minimum: 0, decimals: 2 });
const knowing = (...names) => ({
  person: { home: "United Kingdom", stats: [stat("fortune"), stat("publicProfile"), stat("scientificReputation")], values: { fortune: 9e9, publicProfile: 5, scientificReputation: 15 } },
  character: { settings: { fortuneStat: "fortune" } }, hisSpace: { since: "2030-01-01", on: DAY, age: { on: DAY, fleets: [{ id: "fleet-1", name: "Red Sails", ships: { scout: 1 }, at: "earth" }] } }, schedule: { settings: { home: "London" } },
  science: { settings: { fields: [{ name: "Craft", stat: "" }], moneyStat: "fortune", grantedFrom: 6 }, tree: [], discoveries: names.map((name) => ({ name, field: "Craft", date: "2033-01-01" })) },
});
test("from a find back to the world that needs it: what is still in the way there", () => {
  assert.deepEqual(wayBack(knowing(), "Life Support", "mars", DAY).needs, ["Life Support", "Living off the Land"]);
  const half = wayBack(knowing("Life Support"), "Life Support", "mars", DAY); assert.deepEqual(half.needs, ["Living off the Land"]); assert.equal(half.leaves, "");
  const all = wayBack(knowing("Life Support", "Living off the Land"), "Living off the Land", "mars", DAY);
  assert.deepEqual(all.needs, []); assert.equal(all.site, false); assert.equal(all.leaves, waysTo(knowing(), "mars", DAY, { people: true })[0].leaves);
});
test("a find the world doesn't ask for, orbit, and a world of another star say nothing", () => {
  assert.equal(wayBack(knowing(), "Long Voyages", "mars", DAY), null); assert.equal(wayBack(knowing(), "Life Support", "orbit", DAY), null); assert.equal(wayBack(knowing(), "Life Support", "", DAY), null);
});
test("the same world twice: a ship leaves his plans alone, and going himself is in them on the days of the journey", () => {
  const his = knowing("Life Support", "Living off the Land", "Long Voyages"), [spot] = spotsOn(his, "moon", DAY);
  const sent = withCraft(his, HIM, { kind: "probe", to: "moon" }, when); assert.equal(sent.problem, undefined);
  assert.deepEqual(sent.world.schedule, his.schedule); assert.equal(comingUp(sent.world, DAY, {}).filter((row) => row.kind === "away").length, 0);
  const went = withHim(his, { to: spot?.key || "moon", along: [], stay: "7" }, when); assert.equal(went.problem, undefined);
  const now = himOn(went.world, DAY), rows = comingUp(went.world, DAY, {}).filter((row) => row.up), days = weekPlan(went.world, DAY);
  assert.ok(rows.length > 0); assert.equal(rows[0].date, now.left > DAY ? now.left : DAY); assert.ok(now.back.due > now.left);
  assert.ok((days.days || days).some((day) => day.where === rows[0].what));
});
