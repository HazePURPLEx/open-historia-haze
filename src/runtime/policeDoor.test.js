/*! Open Historia — his women in the police, level by level © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { runDays } from "./countryDays.js";
import { withRecord } from "./household.js";
import { isPrivateLifeEvent } from "./lifeEvents.js";
import { movementsOf, withMovementIn } from "./movements.js";
import { fileParagonReply } from "./paragonsLedger.js";
import { withStand } from "./races.js";
import { provinceTable } from "./regions/provinces.js";
import { heldNow, wantedOn } from "./standoff.js";
import { doorAt, LOCAL, NATIONAL, placeFrom, putOnWeb, REGIONAL, withJob, WORLD } from "./theWeb.js";
import { normalizeVotes, voteThatStops } from "./votes.js";


const player = "Rowan Marsh", GB = "United Kingdom", LONDON = `${GB}|London`, YORKSHIRE = `${GB}|Yorkshire`, date = "2016-05-05", at = { date, player, beats: [] };
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const DANA = { id: "dana-holt", name: "Dana Holt", group: "people", born: "1984-05-02" };
// He lives in Hackney with a movement of millions and four thousand robots, some of them sent up to Leeds.
const start = (person = {}) => {
  let { world } = withMovementIn({
    regionOwnershipOverrides, character: { born: "1990-01-01" }, household: {}, circle: { people: [DANA] },
    person: { name: player, home: GB, at: GB, stats: [{ key: "publicProfile", label: "Public profile", value: 20 }], values: { publicProfile: 20 }, ...person }, schedule: { settings: { home: "Hackney, London" } },
    politicalActors: { byPolity: { [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties: [], leader: { name: "David Cameron", title: "Prime Minister" }, government: { approval: { percent: 40 } } } } },
  }, { name: "New Dawn", place: "Leeds" }, { date });
  for (let i = 0; i < 5; i += 1) world = fileParagonReply(world, `[LEDGER] movement update | name: New Dawn | grew: huge | why: rally ${i}`, { date }).world;
  const robots = (name, count, job) => ({ name, does: "Guards", size: "robot", mark: 3, status: "ready", count, worker: true, ...(job ? { job } : {}) });
  return { ...world, character: { ...world.character, builds: [robots("Sentinel", 3000), robots("Warden", 1000, { what: "Waiting there", place: "Leeds" })] } };
};
const must = (done) => { assert.equal(done.problem, ""); return done.world; };
const inside = (world, level, place) => { const on = must(putOnWeb(world, DANA.name, { class: "police", level, place }, { date })); return must(withJob({ ...on, household: withRecord(on.household, "lovers", { name: DANA.name, status: "ongoing", firstNight: date }) }, DANA.name, "open", { date })); };
const demand = (world) => withStand(world, { for: "rule", country: GB }, at).world;
const play = (world, to = "2016-05-30", from = date) => runDays(world, { from, to, beats: [] });
const race = (world) => world.votes.findLast((entry) => entry.race?.kind === "rule").race;
const robots = (world) => Object.fromEntries(world.character.builds.map((one) => [one.name, one.count]));
const lost = (made, province) => { const n = (day) => movementsOf(play(made, day).world)[0].backers.by[province]; return n("2016-05-25") - n("2016-05-26"); };
const words = (events) => events.filter((one) => one.title === "A word from Dana Holt");
const without = demand(start()), plain = play(without);

test("without her: robots seized everywhere, an arrest that lasts, marches broken up, and nobody sends word", () => {
  assert.deepEqual(race(plain.world).hits.map((one) => [one.date, one.on]), [["2016-05-10", "guns"], ["2016-05-18", "him"], ["2016-05-26", "people"]]);
  assert.deepEqual(robots(plain.world), { Sentinel: 2550, Warden: 850 }); assert.ok(heldNow(play(without, "2016-05-18").world, "2016-05-18")); assert.ok(lost(without, YORKSHIRE) > 0 && lost(without, LONDON) > 0); assert.equal(words(plain.events).length, 0);
  // Her door is hers alone: one who isn't at it, or isn't his, changes nothing.
  const picked = demand(must(putOnWeb(start(), DANA.name, { class: "police", level: WORLD, place: "" }, { date }))); assert.deepEqual(play(picked).events, plain.events); assert.deepEqual(race(play(picked).world), race(plain.world));
});
test("local: warned the day before, and nothing is lost in her town or borough", () => {
  const leeds = demand(inside(start(), LOCAL, "Leeds")), { world, events } = play(leeds);
  assert.deepEqual(robots(world), { Sentinel: 2550, Warden: 1000 }, "those in Leeds are safe, and those with him in Hackney aren't");
  assert.deepEqual(words(events).map((one) => one.date), ["2016-05-09", "2016-05-25"]); assert.ok(words(events).every(isPrivateLifeEvent)); assert.deepEqual(words(events)[0].knownBy, ["Dana Holt"]); assert.match(words(events)[0].description, /Warden will be somewhere else/);
  assert.ok(events.filter((one) => !isPrivateLifeEvent(one)).every((one) => !/Dana|warn/i.test(`${one.title} ${one.description}`)), "no news of her");
  assert.ok(lost(leeds, YORKSHIRE) < lost(without, YORKSHIRE)); assert.equal(lost(leeds, LONDON), lost(without, LONDON));
  assert.deepEqual(robots(play(demand(inside(start(), LOCAL, "Hackney"))).world), { Sentinel: 3000, Warden: 850 }); assert.deepEqual(robots(play(demand(inside(start(), LOCAL, "Hackney, London"))).world), { Sentinel: 3000, Warden: 850 }, "as his own home is said");
  assert.deepEqual(race(world).held, race(plain.world).held, "she has nobody out");
});
test("regional: arrested, he's out the same day, and nothing is lost in all her region", () => {
  const made = demand(inside(start(), REGIONAL, "London")), { world, events } = play(made);
  assert.deepEqual(race(world).held, { from: "2016-05-18", until: "2016-05-18" }); assert.equal(heldNow(play(made, "2016-05-18").world, "2016-05-18"), null); assert.ok(events.some((one) => one.title === "Rowan Marsh is arrested, and out the same day"));
  assert.equal(lost(made, LONDON), 0); assert.equal(lost(made, YORKSHIRE), lost(without, YORKSHIRE));
  // Another region's does nothing for him in Hackney; and one there only now has him out today.
  assert.deepEqual(race(play(demand(inside(start(), REGIONAL, "Leeds"))).world).held, race(plain.world).held);
  const held = play(without, "2016-05-18").world, out = play(inside(held, REGIONAL, "London"), "2016-05-19", "2016-05-18"); assert.equal(heldNow(out.world, "2016-05-19"), null); assert.ok(out.events.some((one) => one.title === "Rowan Marsh is out" && one.date === "2016-05-19"));
});
test("national: he isn't arrested there, nothing of his is lost, and a warrant is lost for good", () => {
  const { world, events } = play(demand(inside(start(), NATIONAL, GB)));
  assert.ok(!race(world).hits.some((one) => one.on === "him")); assert.equal(race(world).held, undefined); assert.deepEqual(robots(world), { Sentinel: 3000, Warden: 1000 }); assert.ok(events.some((one) => one.title === "Soldiers come for his robots and find none")); assert.ok(events.some((one) => one.title === "Police find nobody at New Dawn's marches")); assert.deepEqual(race(world).hits.map((one) => [one.on, Boolean(one.missed)]).filter(([, missed]) => missed), [["people", true]], "a hit on the marches that found nobody is kept as one, and the soldiers' is not");
  const abroad = play(demand(start({ at: "France" })), "2016-05-18").world; assert.ok(race(abroad).hits.at(-1).warrant);
  // (Refused by now, so that the warrant is all that is left of it.)
  const back = (w) => ({ ...w, person: { ...w.person, at: GB } }), refused = play(abroad, "2016-06-04", "2016-05-18").world; assert.equal(wantedOn(back(refused), "2016-06-04"), "2016-06-05"); assert.equal(wantedOn(back(inside(refused, NATIONAL, GB)), "2016-06-04"), "");
  const gone = inside(abroad, NATIONAL, GB);
  const next = play(gone, "2016-05-19", "2016-05-18"); assert.match(words(next.events)[0].description, /warrant for him in the United Kingdom is lost/); assert.equal(race(next.world).hits.at(-1).lost, "2016-05-19");
  const kept = normalizeVotes(JSON.parse(JSON.stringify(next.world.votes))).at(-1).race; assert.equal(kept.hits.at(-1).lost, "2016-05-19"); assert.equal(race(play(back({ ...next.world, web: undefined }), "2016-05-21", "2016-05-19").world).held, undefined, "and it stays lost");
  assert.equal(play(back(inside(abroad, NATIONAL, "France")), "2016-05-19", "2016-05-18").world.votes.at(-1).race.held.from, "2016-05-19", "another country's does nothing");
});
test("the world: no warrant anywhere, and the same however the days are cut", () => {
  const made = demand(inside(start({ at: "France" }), WORLD, "")), whole = play(made).world; assert.ok(!race(whole).hits.some((one) => one.warrant)); assert.equal(voteThatStops(made, { from: "2016-05-10", beats: [] })?.name === "The police come for you", false);
  const cut = play(play(play(made, "2016-05-09").world, "2016-05-12", "2016-05-09").world, "2016-05-30", "2016-05-12").world; assert.deepEqual(race(cut), race(whole)); assert.deepEqual(robots(cut), robots(whole));
  assert.equal(doorAt(inside(start(), LOCAL, "Hackney, London"), "police", placeFrom("Hackney", GB)).level, LOCAL);
});
