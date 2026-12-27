/*! Open Historia — the ground a satellite passes over © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { groundUnder, trackFrom, trackOf, WEST } from "./groundTrack.js";
import { launchSaid } from "./launchSaid.js";
import { onTheWay, skyOf, spanSaid, waySaid } from "./spaceView.js";

test("one that has just gone up is over the site it left from, and goes round between two latitudes", () => {
  for (const [lng, lat] of [[-4.51, 58.51], [-80.58, 28.49], [177.86, -39.26], [0, 0]]) { const track = trackFrom("a", lng, lat), at = groundUnder(track, 0); assert.ok(Math.abs(at.lat - lat) < 0.01 && Math.abs(((at.lng - lng + 540) % 360) - 180) < 0.01, `${lng} ${lat}`); }
  const track = trackOf("kite:3"), all = Array.from({ length: 200 }, (_, n) => groundUnder(track, (n / 200) * Math.PI * 2)); assert.ok(Math.max(...all.map(({ lat }) => lat)) <= Math.min(track.tilt, 180 - track.tilt) + 0.01);
  const next = groundUnder(track, Math.PI * 2), first = groundUnder(track, 0); assert.ok(Math.abs((((first.lng - next.lng) % 360) + 360) % 360 - WEST) < 0.01); assert.deepEqual(trackOf("kite:3"), track);
});
const DAY = "2017-07-15", craft = (more) => ({ id: "a", name: "Red Kite", kind: "satellites", job: "internet", count: 4, to: "orbit", left: DAY, due: DAY, ...more });
const probe = craft({ id: "p", name: "Skylark", kind: "probe", count: undefined, to: "mars", left: "2017-07-01", due: "2018-03-01", back: { left: "2019-01-01", due: "2019-09-01" } });
test("what is said once a rocket is up is what it carried and where that is now", () => {
  const world = { markers: [{ name: "Ion Beam", kind: "satellite", family: "space" }], hisSpace: { craft: [craft(), probe], bases: [{ id: "m", name: "Moon Base", place: "moon", since: DAY, left: DAY, people: 6, adds: [{ what: "farm", on: "2017-07-18" }, { what: "people", count: 4, on: "2017-07-18" }] }] }, strikes: [{ id: "event-strike:x:0", owner: "Zed Smith", from: { name: "structure: Hackney Pad" }, to: { name: "structure: Ion Beam" } }, { id: "event-strike:x:1", owner: "France", to: { name: "Kourou" } }, { id: "event-strike:x:2", owner: "Zed Smith", from: { name: "Pad" }, to: { name: "orbit" } }] }, say = (id) => launchSaid(world, "Zed Smith", id)?.text;
  assert.equal(say("his-launch:a"), "Red Kite: 4 satellites are in orbit."); assert.equal(say("his-launch:p"), "Skylark is on its way to Mars."); assert.equal(say("his-launch:m"), "Moon Base is on its way to the Moon."); assert.equal(say("his-launch:m:1"), "Farm for it: a ship is on the way to Moon Base."); assert.equal(say("his-launch:m:2"), "4 more people are on the way to Moon Base.");
  assert.equal(say("event-strike:x:0"), "Ion Beam is in orbit."); assert.equal(say("event-strike:x:1"), undefined); assert.equal(say("event-strike:x:2"), "Your rocket is in orbit.");
});
test("a rocket still climbing on the map when the skip is over: what it carried is there by then", () => {
  const world = { hisSpace: { craft: [probe], bases: [{ id: "m", name: "Moon Base", place: "moon", left: DAY, since: "2017-07-18", people: 6, adds: [{ what: "farm", on: "2017-07-20" }] }] } }, say = (id, date) => launchSaid(world, "Zed", `his-launch:${id}`, date);
  assert.equal(say("m", DAY).text, "Moon Base is on its way to the Moon."); assert.deepEqual([say("m", "2017-07-18").text, say("m", "2017-07-18").place], ["Moon Base is standing on the Moon.", "moon"]);
  assert.equal(say("m:1", "2017-07-19").text, "Farm for it: a ship is on the way to Moon Base."); assert.equal(say("m:1", "2017-07-20").text, "Farm for it is at Moon Base.");
  assert.equal(say("p", "2018-03-01").text, "Skylark has reached Mars."); assert.equal(say("p", "2019-09-01").text, "Skylark is home again.");
});
test("the view has what is up there on the day, and each ship where it is on its way", () => {
  const world = { hisSpace: { craft: [craft(), probe] } }, sky = skyOf(world, "Zed Smith", DAY); assert.equal(sky.satellites.length, 4); assert.deepEqual(sky.craft.map(({ id, at, trip }) => [id, at, trip?.to]), [["p", "", "mars"]]);
  assert.equal(skyOf(world, "Zed Smith", "2018-04-01").craft[0].at, "mars"); assert.equal(skyOf(world, "Zed Smith", "2019-02-01").craft[0].trip.to, "earth");
  assert.equal(waySaid(onTheWay(world, DAY)[0]), "On its way to Mars, 8 months to go"); assert.deepEqual([1, 40, 260, 2900].map(spanSaid), ["1 day", "6 weeks", "9 months", "7.9 years"]);
});
