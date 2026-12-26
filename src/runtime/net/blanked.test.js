/*! Open Historia — the cities whose cameras he has blanked © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { runDays } from "../countryDays.js";
import { addGameDays } from "../gameDates.js";
import { movementsOf, withMovementIn } from "../movements.js";
import { fileParagonReply } from "../paragonsLedger.js";
import { withStand } from "../races.js";
import { provinceTable } from "../regions/provinces.js";
import { heldNow, wantedOn } from "../standoff.js";
import { citiesToBlank, isBlank } from "./blanked.js";
import { withUse } from "./program.js";

const player = "Rowan Marsh", GB = "United Kingdom", LONDON = `${GB}|London`, YORKSHIRE = `${GB}|Yorkshire`, date = "2016-05-05", END = "2016-05-30";
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
// He lives in Hackney, with a movement of millions and four thousand robots, some of them up in Leeds, and has Britain's cameras.
const start = (person = {}) => {
  let { world } = withMovementIn({
    regionOwnershipOverrides, character: { born: "1990-01-01" }, person: { name: player, home: GB, at: GB, stats: [{ key: "publicProfile", label: "Public profile", value: 20 }], values: { publicProfile: 20 }, ...person }, schedule: { settings: { home: "Hackney, London" } },
    politicalActors: { byPolity: { [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties: [], leader: { name: "David Cameron", title: "Prime Minister" }, government: { approval: { percent: 40 } } } } },
    net: { on: date, ais: [], sites: [{ id: "site-1", town: "London", country: GB, lng: 0, lat: 51.5, since: date }], countries: [{ name: GB, held: { cameras: "" }, coming: [], notice: 0, caught: null }] },
  }, { name: "New Dawn", place: "Leeds" }, { date });
  for (let i = 0; i < 5; i += 1) world = fileParagonReply(world, `[LEDGER] movement update | name: New Dawn | grew: huge | why: rally ${i}`, { date }).world;
  const robots = (name, count, job) => ({ name, does: "Guards", size: "robot", mark: 3, status: "ready", count, worker: true, ...(job ? { job } : {}) });
  return { ...world, character: { ...world.character, builds: [robots("Sentinel", 3000), robots("Warden", 1000, { what: "Waiting there", place: "Leeds" })] } };
};
const blank = (world, at, use = "control", day = date) => { const done = withUse(world, { country: GB, systems: ["cameras"], use, at }, { date: day }); assert.equal(done.problem, undefined); return done.world; };
const demand = (world) => withStand(world, { for: "rule", country: GB }, { date, player, beats: [] }).world;
const play = (world, to = END, from = date) => { const done = runDays(world, { from, to, beats: [] }); return { ...done, world: JSON.parse(JSON.stringify(done.world)) }; };
const race = (world) => world.votes.findLast((entry) => entry.race?.kind === "rule").race, robots = (world) => Object.fromEntries(world.character.builds.map((one) => [one.name, one.count]));
// (With nobody to arrest they go for the marches a week sooner.)
const lost = (world, province, day = "2016-05-26") => { const n = (on) => movementsOf(play(world, on).world)[0].backers.by[province]; return n(addGameDays(day, -1)) - n(day); };
const without = demand(blank(start(), [])), plain = play(without).world;

test("with none blank, the police come as they always did", () => {
  assert.deepEqual(race(plain).hits.map((one) => one.on), ["guns", "him", "people"]); assert.ok(heldNow(play(without, "2016-05-18").world, "2016-05-18")); assert.deepEqual(robots(plain), { Sentinel: 2550, Warden: 850 });
  assert.deepEqual(race(play(demand(blank(start(), ["London"], "siphon"))).world), race(plain), "only a city he blanks by controlling them");
});
test("in the city he is in, he isn't arrested, no march there is broken up, and what he has there is safe", () => {
  const made = demand(blank(start(), ["London"])), { world, events } = play(made);
  assert.ok(!race(world).hits.some((one) => one.on === "him")); assert.equal(race(world).held, undefined);
  assert.equal(race(world).hits[1].date, "2016-05-18"); assert.equal(lost(made, LONDON, "2016-05-18"), 0); assert.ok(lost(without, LONDON) > 0); assert.ok(lost(made, YORKSHIRE, "2016-05-18") > 0, "and nowhere else"); assert.deepEqual(robots(world), { Sentinel: 3000, Warden: 850 });
  assert.ok(events.every((one) => !/camera|word from/i.test(`${one.title} ${one.description}`)), "nobody is told why");
});
test("another city keeps what is in that one", () => {
  const made = demand(blank(start(), ["Leeds"])), { world } = play(made);
  assert.deepEqual(race(world).held, race(plain).held); assert.deepEqual(robots(world), { Sentinel: 2550, Warden: 1000 }); assert.ok(lost(made, YORKSHIRE) < lost(without, YORKSHIRE)); assert.ok(lost(made, YORKSHIRE) > 0);
});
test("a warrant finds nobody there, and does the day the cameras are back", () => {
  const refused = play(play(demand(start({ at: "France" })), "2016-05-18").world, "2016-06-04", "2016-05-18").world, back = { ...refused, person: { ...refused.person, at: GB } };
  assert.equal(wantedOn(back, "2016-06-04"), "2016-06-05"); const hidden = blank(back, ["London"], "control", "2016-06-04"); assert.equal(wantedOn(hidden, "2016-06-04"), "");
  assert.equal(wantedOn(blank(hidden, undefined, "", "2016-06-04"), "2016-06-04"), "2016-06-05");
});
test("one long skip and many short ones come to the same", () => {
  const made = demand(blank(start(), ["London", "Leeds"])), whole = play(made).world, cut = [3, 10, 5, 7].reduce(({ world, at }, days) => { const to = addGameDays(at, days); return { world: play(world, to, at).world, at: to }; }, { world: made, at: date }).world;
  assert.deepEqual(race(cut), race(whole)); assert.deepEqual(robots(cut), robots(whole)); assert.deepEqual(movementsOf(cut)[0].backers.by, movementsOf(whole)[0].backers.by);
});
test("the city he is in is offered first", () => {
  const home = (town) => ({ ...start(), schedule: { settings: { home: town } } }); assert.equal(citiesToBlank(start(), GB)[0], "London"); assert.deepEqual(citiesToBlank(home("Leeds"), GB).slice(0, 2), ["Leeds", "London"]);
  assert.ok(isBlank(blank(start(), ["London"]), GB, "Hackney, London")); assert.ok(!isBlank(blank(start(), ["London"]), GB, "Manchester"));
});
