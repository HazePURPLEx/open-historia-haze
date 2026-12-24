/*! Open Historia — what a life of years does to his records: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/longLife.test.js   (docs/integration/long-life/README.md)
import test from "node:test";
import assert from "node:assert/strict";
import { CHARACTER_MOST, normalizeCharacter } from "./character.js";
import { fileCharacterReply } from "./character.js";
import { CIRCLE_MOST, advisorCircleBlock, circleText, normalizeCircle, skipCircleBlock, toldCircle } from "./circle.js";
import { DEALS_MOST, normalizeDeals } from "./deals.js";
import { publicPart } from "./investors.js";
import { keepLive } from "./keepLive.js";
import { syncPeople, togetherDays } from "./people.js";
import { normalizeSchedule, SCHEDULE_MOST } from "./schedule.js";
import { VENTURES_MOST, normalizeVentures, stageNow } from "./ventures.js";

const many = (count, make) => Array.from({ length: count }, (_, index) => make(index));
const day = (index) => `${2016 + Math.floor(index / 336)}-${String((Math.floor(index / 28) % 12) + 1).padStart(2, "0")}-${String((index % 28) + 1).padStart(2, "0")}`;

test("a full list lets go of what is over, the oldest first, and never of what counts", () => {
  const rows = [{ n: 1, at: 0 }, { n: 2, at: 1 }, { n: 3, at: 2 }, { n: 4, at: 1 }, { n: 5, at: 0 }, { n: 6, at: 1 }], left = (most) => keepLive(rows, most, (row) => row.at).map((row) => row.n);
  assert.deepEqual([left(6), left(5), left(4), left(3), left(2), left(1)], [[1, 2, 3, 4, 5, 6], [1, 3, 4, 5, 6], [1, 3, 5, 6], [1, 3, 5], [1, 5], [1, 5]]);
  assert.equal(keepLive(rows, 6, () => 1), rows);
});

test("an investor he took in 2016 still has his shares after a hundred offers more", () => {
  const offers = [{ id: "o-1", kind: "slice", who: "Halden Capital", what: "Northline", percent: 12, share: 12, money: 900000, status: "accepted", date: "2016-02-02" }, ...many(100, (index) => ({ id: `o-${index + 2}`, kind: "slice", who: "Cobalt Row", what: "Northline", percent: 5, money: 5000, status: "gone", date: day(index) }))];
  const kept = normalizeDeals({ offers });
  assert.equal(kept.offers.length, 40);
  assert.equal(kept.offers[0].who, "Halden Capital");
  assert.equal(publicPart(kept, { name: "Northline", stake: 80 }), 8);
});

test("a deal that still pays is kept however many he has talked about since", () => {
  const talk = (index, status) => ({ id: `d-${index}`, with: `Firm ${index}`, status });
  const { deals } = normalizeDeals({ deals: [{ id: "tilbury", with: "Port of Tilbury", status: "accepted", pay: { amount: 40000, every: "month" }, signed: "2016-05-05" }, ...many(30, (index) => talk(index, "declined")), ...many(30, (index) => talk(100 + index, "talking"))] });
  assert.equal(deals.length, DEALS_MOST.deals);
  assert.equal(deals[0].id, "tilbury");
  assert.equal(deals.filter((deal) => deal.status === "talking").length, 30, "and what is still talked about before what came to nothing");
});

test("a new job, course, enemy, routine or business is never refused for the ones that are over", () => {
  const sheet = normalizeCharacter({ jobs: [...many(CHARACTER_MOST.jobs, (index) => ({ name: `Employer ${index}`, status: index ? "left" : "working" })), { name: "The Observatory", status: "working" }],
    studies: [...many(CHARACTER_MOST.studies, (index) => ({ name: `Course ${index}`, status: "finished" })), { name: "Night school", status: "attending" }],
    rivals: [...many(CHARACTER_MOST.rivals, (index) => ({ name: `Enemy ${index}`, status: "ended" })), { name: "Vince Tully", status: "at war" }],
    businesses: [...many(CHARACTER_MOST.businesses, (index) => ({ name: `Firm ${index}`, status: "sold" })), { name: "Northline", status: "running" }] });
  assert.deepEqual([sheet.jobs.at(-1).name, sheet.jobs[0].name, sheet.jobs.length], ["The Observatory", "Employer 0", CHARACTER_MOST.jobs]);
  assert.deepEqual([sheet.studies.at(-1).name, sheet.rivals.at(-1).name, sheet.businesses.at(-1).name], ["Night school", "Vince Tully", "Northline"]);
  const { entries } = normalizeSchedule({ entries: [...many(SCHEDULE_MOST.entries, (index) => ({ id: `e-${index}`, kind: "routine", what: `Old ${index}`, every: "Mon", active: false })), { id: "gym", kind: "routine", what: "Gym", every: "Tue" }] });
  assert.equal(entries.at(-1).what, "Gym");
  const { ventures } = normalizeVentures({ ventures: [...many(VENTURES_MOST.ventures, (index) => ({ id: `v-${index}`, name: `App ${index}`, kind: "app", stage: "closed" })), { id: "wave", name: "Wave", kind: "app", stage: "growing" }] });
  assert.deepEqual([ventures.length, ventures.at(-1).name], [VENTURES_MOST.ventures, "Wave"]);
});

test("the hundred and twenty-first person he meets has a card, and the AI is told of no more people than before", () => {
  const people = [...many(150, (index) => ({ name: `Person ${String.fromCharCode(65 + (index % 26))}${index}`, group: "people", stage: "met", lastSeen: day(index) })), { name: "Priya Nair", group: "people", stage: "girlfriend" }, { name: "Tom Ashby", group: "circle" }];
  const circle = normalizeCircle({ people });
  assert.equal(circle.people.length, 152);
  const told = toldCircle(circle, "I ring Person A0");
  assert.equal(told.people.length, CIRCLE_MOST.told);
  for (const name of ["Priya Nair", "Tom Ashby", "Person A0", "Person T149"]) assert.ok(told.people.some((one) => one.name === name), name);
  assert.ok(!told.people.some((one) => one.name === "Person B1"), "one he has not seen since the start");
  for (const block of [advisorCircleBlock(circle, { date: "2018-01-01" }), skipCircleBlock(circle, { date: "2018-01-01", to: "2018-02-01" })]) assert.equal(block.split("\n").filter((line) => /^- (?:Person|Priya|Tom)/.test(line)).length <= CIRCLE_MOST.told, true);
  // Up to that many, everybody, as it was.
  const few = normalizeCircle({ people: people.slice(0, 120) });
  assert.equal(toldCircle(few), few);
  assert.equal(circleText(toldCircle(few)), circleText(few));
});

test("last seen is the last day they were together, by the plans that came off and the nights kept", () => {
  const world = { circle: { people: [{ id: "c-1", name: "Priya Nair", group: "people", stage: "girlfriend", lastSeen: "2016-05-03" }, { id: "c-2", name: "Tom Ashby", group: "circle" }] },
    schedule: { plans: [{ id: "p-1", date: "2016-05-13", what: "Dinner", with: "Priya Nair and Tom Ashby", status: "done" }, { id: "p-2", date: "2018-09-01", what: "Lunch", with: "Priya Nair", status: "missed" }, { id: "p-3", date: "2019-01-01", what: "Supper", with: "Priya Nair", status: "planned" }] },
    household: { girlfriends: [{ name: "Priya Nair" }], log: { columns: [], rows: [{ name: "Priya Nair", times: 100, counts: {}, lastNight: "2018-02-03" }], nights: [] } } };
  assert.deepEqual([...togetherDays(world)], [["priya nair", "2018-02-03"], ["tom ashby", "2016-05-13"]]);
  const { people } = syncPeople(world, { date: "2018-02-05" }).circle;
  assert.equal(people.find((one) => one.name === "Priya Nair").lastSeen, "2018-02-03");
  assert.equal(people.find((one) => one.name === "Tom Ashby").lastSeen, "", "the AI is told no day of somebody it had none for");
});

test("a business that loses people every month is not called growing", () => {
  assert.deepEqual([stageNow({ stage: "growing" }, -38), stageNow({ stage: "big" }, -1), stageNow({ stage: "growing" }, 0), stageNow({ stage: "growing" }, 12), stageNow({ stage: "building" }, 0), stageNow({ stage: "fading" }, -5), stageNow(null, 0)], ["shrinking", "shrinking", "growing", "growing", "building", "fading", ""]);
});

test("a thing he buys is worth what it cost him, unless the line says otherwise", () => {
  const world = { person: { name: "Rowan Marsh", values: { fortune: 90000 } }, character: { settings: { fortuneStat: "fortune" } } };
  const worth = (line) => { const out = fileCharacterReply(world, line, { player: "Rowan Marsh", date: "2016-05-05" }); return out.world.character.possessions.at(-1); };
  assert.deepEqual([worth("[CHARACTER] item add | name: Black car | category: Vehicles | price: 28000").value, worth("[CHARACTER] item add | name: Old chair | category: Other | price: 40 | value: 900").value], [28000, 900]);
  const chairs = worth("[CHARACTER] item add | name: Dining chair | category: Other | price: 600 | quantity: 6");
  assert.deepEqual([chairs.value, chairs.quantity], [100, 6]);
});
