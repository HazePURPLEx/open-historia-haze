/*! Open Historia — an Undo puts everything back, and nothing else © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/undoWhole.test.js
// Each thing is done as the game does it, saved, undone, and the whole save is held against what it was.
import assert from "node:assert/strict";
import { test } from "node:test";
import { sumsOf, withSumsBegun } from "./countrySums.js";
import { normalizeWorldState } from "./gameState.js";
import { withNewLeaders } from "./leadersChanged.js";
import { withAnswer } from "./net/program.js";
import { sendGift, sendMoney } from "./phoneLife.js";
import { withText, withTextLeft } from "./phoneTexts.js";
import { describeRecordChanges, recordChangeFor, undoRecordChange, withRecordChange } from "./recordChanges.js";
import { withSatellites } from "./space/program.js";
import { counted, withYourStatsBegun, yourStatRows } from "./yourStats.js";

const DAY = "2016-02-06", HIM = "Rowan Marsh", HER = "Dana Holt", UK = "United Kingdom", when = { date: DAY, round: 3, player: HIM };
const saved = (world) => JSON.parse(JSON.stringify(normalizeWorldState(JSON.parse(JSON.stringify(world)))));
const start = (more = {}) => saved(withYourStatsBegun({
  person: { name: HIM, home: UK, at: UK, stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }, ...yourStatRows()], values: { fortune: 9e6 } },
  character: { born: "1990-01-01", settings: { fortuneStat: "fortune" } }, household: {}, schedule: { settings: { home: "Hackney, London" } },
  circle: { people: [{ id: "dana", name: HER, group: "people", born: "1984-05-02" }, { id: "mara", name: "Mara Venn", group: "people", born: "1986-05-02" }] }, ...more,
}));
const does = (world, id, change) => { const done = change(world), next = "world" in done && !done.person ? done.world : done; assert.equal(done.problem || "", ""); return saved(withRecordChange(world, next, { id, source: "You", ...when })); };
const back = (world, id) => { const done = undoRecordChange(world, id); assert.equal(done.blocked || "", ""); return saved(done.world); };
// A list or a setting left empty, or at what it always is, is nothing.
const told = (value) => {
  if (Array.isArray(value)) return value.length ? value.map(told) : undefined;
  if (!value || typeof value !== "object") return value === "" ? undefined : value ?? undefined;
  const rows = Object.entries(value).filter(([key]) => !["recordChanges", "fade", "began", "often"].includes(key)).map(([key, one]) => [key, told(one)]).filter(([, one]) => one !== undefined);
  return rows.length ? Object.fromEntries(rows) : undefined;
};
const asItWas = (now, was) => assert.deepEqual(told(now), told(was));
const talk = (world) => (world.phone?.threads || []).flatMap((thread) => thread.messages.map((one) => one.text));
const text = (world, from, words) => saved({ ...world, phone: withText(world.phone, { author: HER }, { from, text: words, date: DAY, round: 3 }) });

test("money and a gift taken back are gone from the texts, with the answer they got and nothing else that was said", () => {
  const before = start();
  const sent = does(before, "sent", (now) => sendMoney(now, HIM, { to: HER, amount: 500, prefix: "£", ...when }));
  assert.equal(talk(sent).length, 1); assert.ok(recordChangeFor(sent, { id: "sent" }).notes.includes("Sent to Dana Holt: £500"));
  asItWas(back(sent, "sent"), before);
  const spoken = text(text(text(before, "player", "Are you up?"), "them", "Always"), "player", "Good"), gift = does(spoken, "gift", (now) => sendGift(now, HIM, { to: HER, item: "Perfume", price: 85, ...when }));
  asItWas(back(text(gift, "them", "I love it!"), "gift"), spoken);
  const later = text(text(text(gift, "them", "I love it!"), "player", "See you at eight"), "them", "Don't be late");
  assert.deepEqual(talk(back(later, "gift")), ["Are you up?", "Always", "Good", "See you at eight", "Don't be late"]);
  // Two the same: the first goes with the later one, and one undone alone leaves the other.
  const two = does(sent, "again", (now) => sendMoney(now, HIM, { to: HER, amount: 500, prefix: "£", ...when }));
  assert.equal(talk(back(two, "again")).length, 1); asItWas(back(two, "sent"), before);
});

test("somebody he hadn't met is not met again, and nobody else's card is touched", () => {
  const before = start(), sent = does(before, "sent", (now) => sendGift(now, HIM, { to: HER, item: "Perfume", price: 85, ...when }));
  assert.notDeepEqual(sent.circle.people[0], before.circle.people[0]); assert.deepEqual(sent.circle.people[1], before.circle.people[1]);
  assert.deepEqual(back(sent, "sent").circle, before.circle);
});

test("the day a bar was last built goes back, but not over a day something else has built it since", () => {
  const built = (world, date) => saved(counted(world, { stat: "leadership", by: 2, why: "Running the club", date }).world), day = (world) => world.person.yours.last.leadership;
  const before = built(start(), "2016-01-10"); assert.equal(day(before), "2016-01-10");
  const cafe = { id: "v-1", name: "Mill Lane", kind: "cafe", stage: "building", quality: 50, price: 6, staff: 2 };
  const done = does(before, "cafe", (now) => ({ ...now, ventures: { ventures: [cafe] } })); assert.equal(day(done), DAY); asItWas(back(done, "cafe"), before);
  assert.equal(day(back(built(done, "2016-02-08"), "cafe")), "2016-02-08"); assert.equal(day(back(built(done, DAY), "cafe")), DAY);
});

test("a satellite taken back never went up: its rocket is off the map, and one before it is still there", () => {
  const before = start(), one = does(before, "one", (now) => withSatellites(now, HIM, { job: "internet", many: 1, name: "Red Kite" }, when)), two = does(one, "two", (now) => withSatellites(now, HIM, { job: "watch", many: 1, name: "Barn Owl" }, when));
  assert.equal(two.strikes.length, 2); assert.deepEqual(back(two, "two").strikes, one.strikes); assert.deepEqual(back(two, "one").strikes || [], before.strikes || []);
});

test("a new leader taken back leaves the country's numbers as they were", () => {
  const actors = (name) => ({ schemaVersion: 1, byPolity: { [UK]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, leader: { name, title: "Prime Minister" }, government: { approval: 42, stability: 80, headOfGovernment: name, rulingPartyIds: [] }, parties: [] } } });
  const begun = saved(withSumsBegun(start({ politicalActors: actors("David Cameron") }), UK, DAY)), before = saved({ ...begun, countrySums: [{ ...begun.countrySums[0], now: { ...begun.countrySums[0].now, leader: 14, trust: 50 } }] });
  const done = saved(withNewLeaders(before, does(before, "one", (now) => ({ ...now, politicalActors: actors(HIM) })), { date: DAY }));
  assert.notDeepEqual(sumsOf(done, UK).now, sumsOf(before, UK).now); assert.deepEqual(sumsOf(back(done, "one"), UK), sumsOf(before, UK));
});

test("each answer on the Net is taken back whole", () => {
  const net = { sites: [{ id: "site-1", town: "London", country: UK, lng: -0.12, lat: 51.5, since: "2016-01-01" }], ais: ["c"], on: DAY, countries: [{ name: "France", held: { cameras: "", banks: "chaos", news: "control" }, coming: [], notice: 100, caught: { system: "banks", since: DAY, on: "2016-02-20", how: "" } }] };
  const before = start({ net, character: { born: "1990-01-01", settings: { fortuneStat: "fortune" }, ais: [{ id: "c", name: "Atlas", tier: "core", count: 1 }] } }); assert.ok(before.net.countries[0].caught);
  for (const answer of ["hold", "quiet", "let go"]) { const done = does(before, answer, (now) => withAnswer(now, { country: "France", answer }, { date: DAY })); assert.notDeepEqual(done.net, before.net); asItWas(back(done, answer), before); }
});

test("a gift waits for its thanks, and waiting or read and left it is undone alike", () => {
  const before = start(), sent = does(before, "gift", (now) => sendGift(now, HIM, { to: HER, item: "Perfume", price: 85, ...when }));
  assert.equal(sent.phone.threads[0].messages.at(-1).waits, true);
  asItWas(back(sent, "gift"), before);
  const left = { ...sent, phone: withTextLeft(sent.phone, HER) };
  assert.equal(left.phone.threads[0].messages.at(-1).waits, undefined);
  asItWas(back(left, "gift"), before);
  // And a later change says nothing of a gift being sent again, only because it waits no more.
  assert.deepEqual(describeRecordChanges(sent, left, {}).sections, []);
});
