/*! Open Historia — a world destroyed by hand stays destroyed: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { madeOf, skyAfter } from "../../../Game/Space/made/ofPlace.js";
import { twinGone, twinOf } from "../../../Game/Space/fly/twins.js";
import { settleSpace } from "../program.js";
import { placesFor } from "../../../Game/Space/send/whereTo.js";
import { homeWorlds, livedOn } from "./homes.js";
import { STARS, worldsRound } from "./stars.js";
import { endWorld } from "./ends.js";
import { isGone } from "./gone.js";
import { freeLands, othersOn } from "./settled.js";
import { ageOf } from "./record.js";
import { coloniesOf } from "./standing.js";
import { withOrder } from "./fleets.js";

const DAY = "2070-01-01", HIM = "Zed Smith", plain = (value) => JSON.parse(JSON.stringify(value));
const colony = (n, place, people) => ({ id: `colony-${n}`, name: `Town ${n}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2030-01-01", base: "", calling: "", people, got: 1, plots: ["homes", "farm", "power"].map((what, at) => ({ at, what, since: "2029-01-01", on: "2029-06-01" })), next: [] });
const world = () => ({ person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e12 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: [] }, hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: 1e9, on: DAY, colonies: [colony(1, "moon", 900), colony(2, "mars", 4000)], stars: {}, regions: {}, galaxy: { grown: 9e6 }, tree: { found: [] } } } });
const ended = (now, place) => endWorld(now, place, { date: DAY, by: "Your planet breaker" });

test("a world he destroys is gone for good: from every list, from the sky beside it, through a skip and a saved game", () => {
  const before = world(), { world: after, told, problem } = ended(before, "mars"); assert.ok(!problem, problem);
  assert.ok(isGone(after, "mars")); assert.ok(!isGone(before, "mars")); assert.equal(coloniesOf(after).some(({ place }) => place === "mars"), false); assert.equal(othersOn(after, "mars", DAY).length, 0); assert.equal(freeLands(after, "mars").length, 0);
  assert.equal(placesFor(after, { key: "fleet-1", at: "earth" }, DAY).find(({ key }) => key === "sun").rows.some(({ key }) => key === "mars"), false); assert.ok(withOrder(after, HIM, "fleet-1", { do: "carry", from: "earth", to: "mars" }, { date: DAY }).problem);
  const later = plain(settleSpace(plain(after), HIM, DAY, addGameDays(DAY, 400)).world); assert.ok(isGone(later, "mars")); assert.equal(coloniesOf(later).some(({ place }) => place === "mars"), false); assert.equal(ended(later, "mars").problem, "It is gone already.");
  assert.deepEqual([told.place, told.who, told.how, told.on], ["mars", "you", "breaks", DAY]);
});

test("who lived there and whose it was is told once, and they are dead, not moved", () => {
  const before = world(), { world: after, told, happened } = ended(before, "mars"); assert.deepEqual(told.homes, [{ id: "colony-2", name: "Town 2", people: 4000, left: "" }]); assert.equal(told.home, false); assert.equal(happened.length, 1); assert.equal(ageOf(after).told.filter(({ what }) => what === "gone").length, 1);
  const count = (now) => ageOf(now).colonies.reduce((sum, one) => sum + one.people + (one.coming || []).reduce((all, { people }) => all + people, 0), 0); assert.equal(count(before) - count(after), 4000);
  // Somebody's home, and he has not met them: that somebody lived there, and that he doesn't know who.
  const [home] = homeWorlds(), lost = ended(world(), home); assert.equal(lost.told.home, true); assert.equal(lost.told.people, ""); assert.equal(livedOn(lost.world, home, DAY), null);
});

test("the Earth can't be, as with the superweapons", () => { for (const place of ["earth", "orbit"]) assert.ok(ended(world(), place).problem); });

test("what was destroyed hangs in no sky of its neighbours, and its twin's neither", () => {
  const say = madeOf("p:van-maanens-star:3"), had = say.sky.heavens.bodies, [lost] = had, after = ended(world(), lost.place).world, sky = skyAfter(say, (place) => isGone(after, place)).sky.heavens.bodies; assert.ok(lost.place); assert.equal(sky.length, had.length - 1); assert.ok(!sky.includes(lost)); assert.equal(skyAfter(say, () => false), say);
  const pair = STARS.flatMap(({ key: id }) => worldsRound(id)).find(({ key }) => twinOf(key)), twin = twinOf(pair.key).key; assert.equal(twinGone(world(), pair.key, DAY), false); assert.equal(twinGone(ended(world(), twin).world, pair.key, DAY), true);
});
