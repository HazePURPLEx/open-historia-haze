/*! Open Historia — his women in fame, the law, an army and science, level by level © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/fourDoors.test.js
// Each against the same game without her (docs/integration/the-architect/fame-law-army-science.md).
import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeDeals } from "./deals.js";
import { runDays } from "./countryDays.js";
import { addGameDays, diffGameDays } from "./gameDates.js";
import { gripOf } from "./grip.js";
import { withRecord } from "./household.js";
import { withMovementIn } from "./movements.js";
import { fileParagonReply } from "./paragonsLedger.js";
import { movePersonStat } from "./person.js";
import { pressComing, throwParty } from "./press.js";
import { withStand } from "./races.js";
import { provinceTable } from "./regions/provinces.js";
import { paceOf } from "./science.js";
import { priceOf } from "./space/program.js";
import { heldNow } from "./standoff.js";
import { LOCAL, NATIONAL, placeFrom, putOnWeb, REGIONAL, withJob, WORLD } from "./theWeb.js";
import { normalizeVentures, settleVentures, venturesOwners } from "./ventures.js";
import { normalizeVotes } from "./votes.js";
import { landOf } from "./warLand.js";

const player = "Rowan Marsh", GB = "United Kingdom", date = "2016-05-05", at = { date, player, beats: [] };
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const PEOPLE = ["Dana Holt", "Mara Venn"].map((name) => ({ id: name.toLowerCase().replace(" ", "-"), name, group: "people", born: "1984-05-02" }));
const start = (person = {}) => {
  let { world } = withMovementIn({
    regionOwnershipOverrides, character: { born: "1990-01-01" }, household: {}, circle: { people: PEOPLE },
    person: { name: player, home: GB, at: GB, stats: [{ key: "publicProfile", label: "Public profile", value: 20 }], values: { publicProfile: 20 }, ...person }, schedule: { settings: { home: "Hackney, London" } },
    politicalActors: { byPolity: { [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties: [], leader: { name: "David Cameron", title: "Prime Minister" }, government: { approval: { percent: 40 } } } } },
  }, { name: "New Dawn", place: "Leeds" }, { date });
  for (let i = 0; i < 5; i += 1) world = fileParagonReply(world, `[LEDGER] movement update | name: New Dawn | grew: huge | why: rally ${i}`, { date }).world;
  const robots = (name, count, job) => ({ name, does: "Guards", size: "robot", mark: 3, status: "ready", count, worker: true, ...(job ? { job } : {}) });
  return { ...world, character: { ...world.character, builds: [robots("Sentinel", 3000), robots("Warden", 1000, { what: "Waiting there", place: "Leeds" })] } };
};
const must = (done) => { assert.equal(done.problem, ""); return done.world; };
const her = (world, door, level, said = "Hackney", who = "Dana Holt") => { const on = must(putOnWeb(world, who, { class: door, level, place: placeFrom(said, GB) }, { date })); return must(withJob({ ...on, household: withRecord(on.household, "lovers", { name: who, status: "ongoing", firstNight: date }) }, who, "open", { date })); };
const both = (world, door, level, said) => her(her(world, door, level, said), door, level, said, "Mara Venn");
const demand = (world) => withStand(world, { for: "rule", country: GB }, at).world;
const play = (world, to = "2016-05-30", from = date) => runDays(world, { from, to, beats: [] });
const race = (world) => world.votes.findLast((entry) => entry.race?.kind === "rule").race;
const robots = (world) => Object.fromEntries(world.character.builds.map((one) => [one.name, one.count]));
const seized = (world) => race(world).hits.find((one) => one.on === "guns").date;
const words = (events) => events.filter((one) => one.title === "A word from Dana Holt").map((one) => one.description);

// --- Fame -----------------------------------------------------------------------------------------------------------------------------------------
test("fame: his parties draw more where she is, and nowhere else", () => {
  // (How it goes is by its id: the same night each time.)
  const night = (world) => { const set = throwParty(world, {}, { date, player }), [one] = pressComing({ ...set, deals: { ...set.deals, press: set.deals.press.map((each) => ({ ...each, id: "p1" })) } }, "2016-05-20"); return [one.guests, one.connections]; };
  const [guests] = night(start());
  assert.equal(night(her(start(), "fame", LOCAL))[0], guests * 1.5);
  assert.equal(night(both(start(), "fame", LOCAL))[0], guests * 1.75, "a second makes it half as strong again");
  assert.deepEqual(night(her(start(), "fame", LOCAL, "Leeds")), night(start()));
  assert.deepEqual(night(her(start(), "law", WORLD)), night(start()), "another door does nothing for it");
});
test("fame: what makes him known counts 10% more in her region and 30% in her country, and what takes it away no more than before", () => {
  const after = (world, by) => { let now = world; for (let i = 0; i < 10; i += 1) now = movePersonStat(now, "Public profile", by).world; return now.person.values.publicProfile + (now.person.owed?.publicProfile || 0); };
  const near = (got, want) => assert.ok(Math.abs(got - want) < 0.02, `${got} is not ${want}`);
  near(after(start(), 2), 40); near(after(her(start(), "fame", REGIONAL), 2), 42); near(after(her(start(), "fame", NATIONAL), 2), 46); near(after(both(start(), "fame", NATIONAL), 2), 49);
  near(after(her(start(), "fame", LOCAL), 2), 40); near(after(her(start(), "fame", NATIONAL), -1), 10);
});
test("fame: what he launches starts bigger with a national door, and he is known abroad as at home with the world's", () => {
  const launch = (world) => { const has = { ...world, ventures: normalizeVentures({ ventures: [{ id: "app", name: "Marsh Maps", kind: "app", stage: "building", quality: 92, launch: "2016-05-10", owner: player }] }) }; return settleVentures(has.ventures, date, "2016-05-11", { owners: venturesOwners(has, player) }).ventures.ventures[0].audience; };
  const plain = launch(start());
  assert.ok(plain > 1000); assert.equal(launch(her(start(), "fame", REGIONAL)), plain); assert.ok(Math.abs(launch(her(start(), "fame", NATIONAL)) / plain - 1.3) < 0.02);
  const known = (world, country) => gripOf(world, country, { date, player, people: [] }).rows.find((row) => row.key === "known").got, big = { values: { publicProfile: 80 } };
  assert.ok(known(start(big), "France") < known(start(big), GB)); assert.equal(known(her(start(big), "fame", NATIONAL), "France"), known(start(big), "France"));
  assert.equal(known(her(start(big), "fame", WORLD), "France"), known(start(big), "France") * 2, "half of his name crosses a border, and with her all of it");
});

// --- The law --------------------------------------------------------------------------------------------------------------------------------------
test("law: held, he's out in half the time where she is; without her as long as ever", () => {
  const days = (world) => { const now = play(demand(world), "2016-06-30").world, { held } = race(now); return diffGameDays(held.from, held.until); };
  // (Nobody behind him, or the crowds halve it too.)
  const alone = { ...start(), character: { ...start().character, movements: [] } }, plain = days(alone);
  assert.ok(plain >= 2); assert.equal(days(her(alone, "law", LOCAL)), Math.ceil(plain / 2)); assert.equal(days(her(alone, "law", LOCAL, "Leeds")), plain);
});
test("law: what was seized comes back a week after, in her region, once, and she tells him", () => {
  const made = demand(start()), plain = play(made).world, day = seized(plain), taken = robots(play(made, day).world);
  assert.ok(taken.Sentinel < 3000 && taken.Warden < 1000); assert.deepEqual(robots(plain), taken);
  const hers = demand(her(start(), "law", REGIONAL)), week = addGameDays(day, 7);
  assert.deepEqual(robots(play(hers, addGameDays(week, -1)).world), taken);
  const done = play(hers, addGameDays(week, 1));
  assert.deepEqual(robots(done.world), { Sentinel: 3000, Warden: taken.Warden }, "Leeds is not her region");
  assert.equal(words(done.events).length, 1); assert.match(words(done.events)[0], /Sentinel (are|is) yours again/);
  // Saved and read again, and the demand called off: nothing comes back twice.
  const saved = { ...done.world, votes: normalizeVotes(JSON.parse(JSON.stringify(done.world.votes))) }, off = withStand(saved, { do: "withdraw", for: "rule", country: GB }, { ...at, date: week });
  assert.deepEqual(robots(off.world), { Sentinel: 3000, Warden: 1000 });
  // A skip in two parts comes to the same.
  const half = play(hers, day).world; assert.deepEqual(robots(play(half, addGameDays(week, 1), day).world), robots(done.world));
});
test("law: a contract they tear up stands, in her country", () => {
  const deal = { id: "d1", with: GB, status: "accepted", signed: "2016-01-01", starts: "2016-01-01", state: { country: GB, does: "hospitals", size: "huge" } };
  // (Two hundred robots: with thousands of them they never get as far as his contracts.)
  const has = (world) => ({ ...world, character: { ...world.character, builds: world.character.builds.slice(0, 1).map((one) => ({ ...one, count: 200 })) }, deals: normalizeDeals({ deals: [deal] }) }), done = (world) => play(demand(has(world)), "2016-06-03");
  const plain = done(start()), hers = done(her(start(), "law", NATIONAL));
  assert.equal(plain.world.deals.deals[0].status, "off"); assert.equal(hers.world.deals.deals[0].status, "accepted");
  assert.ok(hers.events.some((one) => /has to honour its contract/.test(one.title)));
  assert.equal(done(her(start(), "law", REGIONAL)).world.deals.deals[0].status, "off");
});
test("law: another country's warrant for him falls the day after, with the world's door", () => {
  // (He lives in Paris, and it is Britain that wants him.)
  const abroad = (world) => ({ ...world, person: { ...world.person, at: "France" }, schedule: { settings: { home: "Paris" } } }), warrant = (world) => race(play(demand(abroad(world)), "2016-06-30").world).hits.find((one) => one.warrant);
  const plain = warrant(start()); assert.ok(plain && !plain.lost);
  const hers = warrant(her(start(), "law", WORLD)); assert.equal(hers.lost, addGameDays(hers.date, 1));
  assert.equal(warrant(her(start(), "law", NATIONAL)).lost, undefined);
  // His own country's is no other country's.
  const here = race(play(demand({ ...her(start(), "law", WORLD), person: { ...start().person, at: "France" } }), "2016-06-30").world).hits.find((one) => one.warrant);
  assert.ok(here && !here.lost);
});

// --- An army --------------------------------------------------------------------------------------------------------------------------------------
test("army: soldiers never seize his robots in her country; a region's door doesn't stop them", () => {
  assert.deepEqual(robots(play(demand(her(start(), "army", NATIONAL))).world), { Sentinel: 3000, Warden: 1000 });
  assert.ok(robots(play(demand(her(start(), "army", REGIONAL))).world).Sentinel < 3000);
});
test("army: the friends of a country he attacks come a month later with the world's door, and nobody else's do", () => {
  // Three countries side by side, and one bound to come to another's help.
  const square = (id, x, y, owner) => ({ properties: { id, name: `${owner} ${id}`, owner }, geometry: { type: "Polygon", coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] } }), rows = [];
  for (let x = 0; x < 12; x += 1) for (let y = 0; y < 3; y += 1) rows.push(square(`${x}-${y}`, x, y, x < 5 ? "Big" : x < 8 ? "Small" : "Friend"));
  const land = landOf({ features: rows }, [["Bigton", 1.5], ["Smallton", 6.5], ["Friendton", 10.5]].map(([name, lng]) => ({ name, lng, lat: 1.5, population: 1000, capital: true }))), army = (size) => ({ size, quality: 50, reach: 10, condition: 100, called: 0 });
  const begins = (world, more) => runDays({ ...world, regionOwnershipOverrides: Object.fromEntries(rows.map(({ properties }) => [properties.id, properties.owner])), regionSovereigntyOverrides: {}, forces: { Big: army(100), Small: army(20), Friend: army(60) }, agreements: [{ id: "t", type: "mutual_defense", status: "active", title: "The Pact", parties: ["Small", "Friend"] }], wars: [{ id: "w", title: "The War", status: "active", sideA: ["Big"], sideB: ["Small"], startedDate: date, ...more }] }, { from: date, to: addGameDays(date, 1), land }).world.wars[0].fight.came.find((one) => one.who === "Friend").from;
  const his = { his: true }, world = start();
  assert.equal(diffGameDays(begins(world, his), begins(her(world, "army", WORLD), his)), 30); assert.equal(diffGameDays(begins(world, his), begins(both(world, "army", WORLD), his)), 45);
  assert.equal(begins(her(world, "army", NATIONAL), his), begins(world, his)); assert.equal(begins(her(world, "army", WORLD), {}), begins(world, {}), "a war of somebody else's");
});

// --- Science ------------------------------------------------------------------------------------------------------------------------------------
const research = { settings: {}, tree: [{ name: "Better Solar", tier: 2 }, { name: "Quiet Motors", tier: 2 }], research: [{ tech: "Better Solar", started: date }, { tech: "Quiet Motors", started: date }], labs: [{ name: "Leeds Works", quality: 25, location: "Leeds" }] };
const pace = (world, project = { tech: "Better Solar" }) => paceOf(research, project, { world, player }).perDay;
test("science: her lab works for him on what has no lab of his, one for each of them", () => {
  const plain = pace(start()), hers = her(start(), "science", LOCAL, "Cambridge");
  assert.ok(Math.abs(pace(hers) / plain - 1.25) < 0.01); assert.equal(pace(hers, { tech: "Quiet Motors" }), pace(start(), { tech: "Quiet Motors" }), "she has one lab");
  assert.ok(pace(both(start(), "science", LOCAL, "Cambridge"), { tech: "Quiet Motors" }) > pace(start(), { tech: "Quiet Motors" }));
  assert.equal(pace(hers, { tech: "Better Solar", lab: "Leeds Works" }), pace(start(), { tech: "Better Solar", lab: "Leeds Works" }));
});
test("science: research goes 10, 15 and 20% faster where she reaches", () => {
  const leeds = { tech: "Better Solar", lab: "Leeds Works" }, by = (level, said) => Math.round((pace(her(start(), "science", level, said), leeds) / pace(start(), leeds)) * 100);
  assert.deepEqual([by(REGIONAL, "Leeds"), by(REGIONAL, "Hackney"), by(NATIONAL, "Hackney"), by(WORLD, "Hackney")], [110, 100, 115, 120]);
  assert.equal(Math.round((pace(both(start(), "science", WORLD), leeds) / pace(start(), leeds)) * 100), 130);
});
test("science: with the world's door, going up on others' rockets costs him nothing; what goes up still does", () => {
  const plain = priceOf.probe(start(), "moon", {}, date), hers = priceOf.probe(her(start(), "science", WORLD), "moon", {}, date);
  assert.ok(hers > 0 && hers < plain); assert.equal(priceOf.probe(her(start(), "science", NATIONAL), "moon", {}, date), plain);
  assert.ok(priceOf.satellites(her(start(), "science", WORLD), 4, date) < priceOf.satellites(start(), 4, date));
});

test("she stops working for him, and all of it stops with her", () => {
  const quit = (world) => ({ ...world, web: { ...world.web, women: world.web.women.map((one) => ({ ...one, job: "" })) } });
  assert.equal(pace(quit(her(start(), "science", WORLD))), pace(start()));
  assert.ok(robots(play(demand(quit(her(start(), "army", NATIONAL)))).world).Sentinel < 3000);
  assert.equal(heldNow(start(), date), null);
});
