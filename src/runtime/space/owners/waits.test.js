import assert from "node:assert/strict";
import test from "node:test";
import { rivalEnded, rivalsWaiting } from "./waits.js";

const DAY = "2040-02-03", row = { id: "quarrel-1", by: "country:China", how: "comes", place: "moon", land: "shackleton", price: 1e6, due: "2040-08-01", leaves: "2040-07-29", ships: { cruiser: 1 }, since: "2040-02-01" };
const world = (quarrel, told = []) => ({ hisSpace: { on: DAY, age: { on: DAY, told } }, spaceShared: { rivals: true, quarrels: [{ ...row, ...quarrel }] } });

test("whoever comes waits for an answer and stops a skip; once he fights, nothing waits", () => {
  const [one] = rivalsWaiting(world({})); assert.equal(one.kind, "rival"); assert.equal(one.stops, true); assert.match(one.says, /^China wants Shackleton/);
  assert.equal(rivalsWaiting(world({ how: "asks" }))[0].stops, false); assert.deepEqual(rivalsWaiting(world({ answer: "fight" })), []); assert.deepEqual(rivalsWaiting({}), []);
});
test("what came of it is said on the day it ended, and not after", () => {
  const over = world({ over: DAY, end: "believed" }, [{ on: DAY, what: "owner", id: "quarrel-1", says: "China believed you, and turned its ships round" }]);
  assert.match(rivalEnded(over, DAY), /believed you/); assert.equal(rivalEnded(over, "2040-02-04"), ""); assert.deepEqual(rivalsWaiting(over), []);
});
