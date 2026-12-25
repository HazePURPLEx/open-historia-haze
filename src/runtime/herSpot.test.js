import test from "node:test";
import assert from "node:assert/strict";
import { atSpot, lovedCloseness, lovedPace, secretSpotOf, spotPositions, spotState, spotText, withSpots } from "./herSpot.js";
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

test("her spot is a position at the closeness she loves, and she has a pace she loves too, hers for good", () => {
  const her = "Daisy Holt", spot = secretSpotOf(bedroom, her), loved = lovedCloseness(her), other = ["tease", "close", "all"].find((word) => word !== loved);
  assert.deepEqual([lovedCloseness("daisy  holt"), lovedPace("DAISY HOLT")], [loved, lovedPace(her)]);
  const names = "Ana Bea Cat Dee Eve Fay Gia Hana Isla Jo Kat Lea Mia Olga Pia Quin Rosa Sue Tess Una".split(" ");
  assert.equal(new Set(names.map(lovedCloseness)).size, 3);
  assert.equal(new Set(names.map(lovedPace)).size, 4);
  const beat = (closeness, more = {}) => ({ how: { position: spot, closeness }, acts: [], ...more });
  assert.deepEqual([atSpot(beat(loved), spot, her), atSpot(beat(other), spot, her), atSpot(beat(loved, { turn: { sexual: false } }), spot, her)], [true, false, false]);
  assert.equal(withSpots({ name: her }, bedroom, { beats: [beat(other)] }, her).spot, undefined);
  assert.deepEqual(withSpots({ name: her }, bedroom, { beats: [beat(other)] }, her).tried, [spot]);
  assert.equal(withSpots({ name: her }, bedroom, { beats: [beat(loved)] }, her).spot, spot);
  const home = normalizeHousehold({ bedroom, profiles: [{ name: her }] }), said = (closeness) => spotText({ with: [her], beats: [] }, home, spot, { closeness });
  assert.match(said(loved), /Nobody knew it until now/);
  assert.match(said(other), /very nearly right/);
});
