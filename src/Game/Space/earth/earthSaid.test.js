import assert from "node:assert/strict";
import { test } from "node:test";
import { beingBuilt, doing, earthPage, leftSaid } from "./earthSaid.js";

const DATE = "2016-09-20", when = { date: DATE, round: 1 };
const world = (space = {}, more = {}) => ({ person: { home: "GB" }, hisSpace: { craft: [], bases: [], jobs: {}, on: DATE, ...space }, ...more });
const sats = (job, count) => ({ id: job, name: "Red Kite", kind: "satellites", job, count, to: "orbit", engine: "rocket", from: { name: "a", lng: 0, lat: 0 }, left: "2016-01-01", due: "2016-01-01" });
// Star Metal makes his soldiers a quarter better by itself.
const METAL = { age: { found: ["Star Metal", "Small Satellites"] }, bases: [{ id: "b", name: "Moon Base", place: "moon", site: "", left: "2016-01-01", since: "2016-01-01", people: 6, engine: "rocket", from: { name: "a", lng: 0, lat: 0 }, adds: [] }] };

test("what is said of his satellites is theirs alone, and not his research's", async () => {
  const { withAllFound } = await import("../../../runtime/devTools.js");
  const found = withAllFound(world(METAL), when), all = found.world || found;
  assert.deepEqual(doing(all, DATE), { internet: "", weather: "", phones: "", watch: "" });
  const with10 = { ...all, hisSpace: { ...all.hisSpace, craft: [sats("watch", 10)] } }, says = doing(with10, DATE).watch, percent = Number(says.match(/([\d.]+)%/)[1]);
  assert.ok(percent > 0 && percent < 25, says);
});

test("a station and an outpost on their way are shown, and nothing that stands already", () => {
  const row = (id, since) => ({ id, name: id, size: "wheel", owner: "you", place: "earth", begun: "2016-05-08", since, parts: [], people: 0 });
  const all = beingBuilt(world({ bases: [{ ...METAL.bases[0], id: "o", name: "Station One", place: "orbit", since: "2016-10-01", left: "2016-09-10" }], age: { stations: [row("station-1", "2017-05-08"), row("station-2", "2016-05-08")] } }), DATE);
  assert.deepEqual(all.map(({ id, left }) => [id, left]), [["o", 11], ["station-1", 230]]);
  assert.ok(all[1].part > 0.36 && all[1].part < 0.38);
});

test("what he asked for opens the page that does it", () => {
  const his = world({ craft: [sats("internet", 1)] });
  assert.equal(earthPage(his, { form: "site" }), "launch");
  assert.equal(earthPage(his, { form: "earth" }), "overview");
  assert.equal(earthPage(his, { pick: "internet" }), "satellites");
  assert.equal(earthPage(his, { pick: "gone" }), "overview");
  assert.equal(leftSaid(1), "1 day left");
  assert.equal(leftSaid(230), "8 months left");
});
