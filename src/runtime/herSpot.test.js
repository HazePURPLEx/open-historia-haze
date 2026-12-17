import test from "node:test";
import assert from "node:assert/strict";
import { secretSpotOf, spotPositions, spotState, spotText, withSpots } from "./herSpot.js";
import { normalizeBedroom } from "./bedroom.js";
import { normalizeHousehold } from "./household.js";

const bedroom = normalizeBedroom({ practices: [{ name: "Missionary", label: "Sex" }, { name: "Doggy", label: "Sex" }, { name: "Cowgirl", label: "Sex" }, { name: "Blowjob", label: "Oral (him)" }, { name: "Stacked", label: "Sex", women: 2 }, { name: "On her back", finish: true }] });

test("each woman has one position of her own, found by trying and hers from then on", () => {
  assert.deepEqual(spotPositions(bedroom), ["Missionary", "Doggy", "Cowgirl"]);
  const spot = secretSpotOf(bedroom, "Daisy Holt");
  assert.equal(secretSpotOf(bedroom, "daisy holt"), spot, "the same every time");
  assert.ok(new Set(["Ana", "Bea", "Cat", "Dee", "Eve", "Fay", "Gia"].map((name) => secretSpotOf(bedroom, name))).size > 1);
  const home = normalizeHousehold({ bedroom, profiles: [{ name: "Daisy Holt" }] });
  const other = spotPositions(bedroom).find((name) => name !== spot);
  assert.equal(spotText({ with: ["Daisy Holt"], beats: [] }, home, other), "");
  assert.match(spotText({ with: ["Daisy Holt"], beats: [] }, home, `${spot} (pace: slow)`), /Nobody knew it until now/);
  const tried = withSpots({ name: "Daisy Holt" }, bedroom, { beats: [{ acts: [other, "Blowjob"] }] }, "Daisy Holt");
  assert.deepEqual(spotState(bedroom, tried), { found: "", tried: 1, of: 3 });
  const found = withSpots(tried, bedroom, { beats: [{ acts: [spot.toLowerCase()] }] }, "Daisy Holt");
  assert.deepEqual(spotState(bedroom, found), { found: spot, tried: 2, of: 3 });
  const kept = normalizeHousehold({ bedroom, profiles: [found] });
  assert.equal(kept.profiles[0].spot, spot);
  assert.match(spotText({ with: ["Daisy Holt"], beats: [] }, kept, spot), /is Daisy Holt's: the angle of him lands exactly right/);
  assert.equal(secretSpotOf(normalizeBedroom({}), "Daisy Holt"), "");
});
