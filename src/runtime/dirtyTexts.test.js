import test from "node:test";
import assert from "node:assert/strict";
import { canTextDirty, dirtyLines, dirtyTextRule, heatOf, heatText, mayTextDirty, startsAt, withHeat, withHeatSpent } from "./dirtyTexts.js";
import { normalizePhone, withText } from "./phoneTexts.js";
import { beatFromAnswer, newScene } from "./scene.js";

const DAY = "2016-02-01";
const world = (over = {}) => ({
  character: { born: "1997-03-19" },
  circle: { people: [
    { id: "p1", name: "Daisy Holt", stage: "dating", born: "1993-05-01", status: "active" },
    { id: "p2", name: "Ida Lane", stage: "friend", born: "1990-01-01", status: "active" },
    { id: "p3", name: "Young One", stage: "dating", born: "2000-01-01", status: "active" },
    { id: "p4", name: "No Age", stage: "dating", status: "active" },
  ] },
  household: { bedroom: { body: "Eight inches", inches: 8 } },
  phone: withText(normalizePhone({}), { author: "Daisy Holt", role: "Barista" }, { from: "player", text: "Hi", date: DAY }),
  ...over,
});

test("only a grown woman he has had or is seeing, her age on record, can be texted like that", () => {
  assert.ok(canTextDirty(world(), "Daisy Holt", DAY));
  for (const name of ["Ida Lane", "Young One", "No Age", "Nobody"]) {
    assert.ok(!canTextDirty(world(), name, DAY), name);
    assert.equal(dirtyTextRule(world(), name, DAY), "\"heat\": 0.", name);
  }
  assert.ok(!canTextDirty(world({ character: { born: "2000-03-19" } }), "Daisy Holt", DAY), "nor while he is under 18");
  assert.match(mayTextDirty(world(), DAY), /Daisy Holt\.$/);
  assert.match(dirtyTextRule(world(), "Daisy Holt", DAY), /You never have to/);
});

test("she is wound up a step at a time, it fades, starts the night with her, and is spent by it", () => {
  let now = withHeat(world(), "Daisy Holt", 90, DAY);
  assert.equal(heatOf(now, "Daisy Holt", DAY), 30);
  now = withHeat(withHeat(now, "Daisy Holt", 90, DAY), "Daisy Holt", 90, DAY);
  assert.equal(heatOf(now, "Daisy Holt", DAY), 90);
  assert.equal(heatOf(now, "Daisy Holt", "2016-02-02"), 45);
  assert.equal(heatOf(withHeat(world(), "Ida Lane", 90, DAY), "Ida Lane", DAY), 0);
  assert.match(heatText(now, ["Daisy Holt"], DAY), /already worked up from their texts \(desperate for him\).*about 54/);
  const scene = newScene({ with: ["Daisy Holt"], date: DAY });
  const beat = beatFromAnswer(scene, { text: "Hello.", him: 5, her: 10, women: [] }, { warm: { "Daisy Holt": startsAt(90) } });
  assert.equal(beat.women[0].pct, 54);
  assert.equal(heatOf(withHeatSpent(now, ["Daisy Holt"]), "Daisy Holt", DAY), 0);
  assert.ok(!dirtyLines(now.household, "Daisy Holt").some((line) => line.had), "nothing about last time before there is one");
});
