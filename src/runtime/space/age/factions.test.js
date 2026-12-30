/*! Open Historia — the people up there who want something of their own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { settleSpace, spaceMoved } from "../program.js";
import { choicesOf, choiceSaid, withChoice } from "./choices.js";
import { colonyBy, growthOf, moneyOf, withColony, withDistrict, withKind, withSettlers } from "./colony.js";
import { FACTION_DIALS as DIAL, TOLD } from "./dials.js";
import { flowOf, flowsAt, storeAt } from "./economy.js";
import { answersOf, factionBy, factionsOf, giftFor, factionAt, headsFor, nextWish, leftWith, monthOfFaction, WANTS, winBack, withFactionAnswer, withGift, withWonBack } from "./factions.js";
import { starsIn } from "./farStars.js";
import { governorAt, holderOfPost, postOf, withPost } from "./governed.js";
import { feelsForgotten, presentFor, withGovernor, withPresent } from "./governors.js";
import { worldsRound } from "./stars.js";
import { regionBrings, regionsOf } from "./galaxy.js";
import { GOODS_MOST, GOODS_ORDERS } from "./goodsTold.js";
import { galaxyPrompt, MESSAGE_MOST, sheetOf } from "./galaxyAdvisor.js";
import { monthOfAge } from "./money.js";
import { withOrders } from "./orders.js";
import { asksOf, withAnswer } from "./programmes.js";
import { ageOf, withAge } from "./record.js";
import { spaceLine } from "./spaceLine.js";

const HIM = "Zed Smith", DAY = "2030-01-01", json = (value) => JSON.parse(JSON.stringify(value));
const game = ({ business = "", age = {}, bases = [] } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 4e11 } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases, ...(business ? { business: { since: business } } : {}), ...(age ? { age: { credits: 4e8, ...age } } : {}) },
});
const city = (world = game(), { name = "Ares", place = "mars", people = 80000, since = "2028-01-01" } = {}) => { const made = withColony(world, { name, place, people }, since); return { ...made, world: withPost(withAge(made.world, (age) => ({ colonies: age.colonies.map((one) => (one.id === made.id ? { ...one, plots: ["homes", "homes", "works", "farm", "lab", "garrison", "shipyard"].map((what, at) => ({ at, what, since, on: since })) } : one)) })), place, () => ({ run: "robots", since })) }; };
const faction = (world, more = {}) => withAge(world, (age) => ({ factions: [...age.factions, { id: `faction-${age.factions.length + 1}`, kind: "city", name: "Ares", since: "2028-01-20", of: ["colony-1"], mood: 60, ...more }] }));
const run = (from, start, end, step = 9999) => { let next = from, at = start; while (at < end) { const day = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = settleSpace(next, HIM, at, day).world; at = day; } return next; };
const wishes = (world) => choicesOf(world).open.filter(({ kind }) => kind === "faction"), one = (world) => factionsOf(world)[0];
// Lives on by the month, whatever else asks turned down, and these answered so.
const lives = (start, from, to, answer, each = null) => { let next = start, at = from; while (at < to) { const day = addGameDays(at, 30); const done = settleSpace(next, HIM, at, day); next = done.world; at = day; each?.(next, at, done.ofAge); for (const ask of asksOf(next)) next = withAnswer(next, ask.id, "no", { date: at }).world; for (const wish of wishes(next)) if (answer) { const said = withChoice(next, HIM, wish.id, answer, { date: at }); assert.ok(!said.problem, said.problem); next = said.world; } } return next; };

test("nobody comes about where there is nothing for them to come of, and such a game is saved as it was", () => {
  const start = game({ bases: [{ id: "base-1", name: "Halley", place: "moon", site: "Peary Crater", left: "2029-10-20", since: "2029-10-24", people: 4, engine: "rocket", adds: [] }] }), later = run(start, DAY, "2032-01-01");
  assert.equal(factionsOf(later).length, 0); assert.ok(!JSON.stringify(later).includes("faction"));
  assert.equal(settleSpace({ hisSpace: { craft: [] } }, HIM, DAY, "2031-01-01").world.hisSpace.age, undefined);
});
test("each of the four comes of something he did, one after another and never more than twelve", () => {
  const carried = run(game({ business: "2029-06-01", age: null }), DAY, "2031-01-01"); assert.equal(factionsOf(carried).length, 0, "a business alone begins no record");
  const { world } = city(game({ business: "2029-06-01" })), first = run(world, DAY, "2030-03-01"); assert.deepEqual(factionsOf(first).map(({ kind }) => kind), ["city"]);
  const later = run(first, "2030-03-01", "2034-01-01"), all = factionsOf(later); assert.deepEqual(all.map(({ kind }) => kind), ["city", "company"]); assert.ok(diffGameDays(all[0].since, all[1].since) >= DIAL.apart);
  // People who never saw the Earth: sixty years after they came, and a region goes to the nearest of them.
  const old = withAge(game(), () => ({ regions: { 12: { begun: "1969-01-01", at: 0 }, 13: { begun: "1969-02-01", at: 0 }, 40: { begun: "2029-01-01", at: 0 } } })), stars = run(old, DAY, "2030-02-01"); assert.equal(one(stars).kind, "stars"); assert.deepEqual(one(stars).of, ["r12"]);
  assert.deepEqual(one(run(stars, "2030-02-01", "2031-02-01")).of, ["r12", "r13"]);
  const full = withAge(world, () => ({ factions: Array.from({ length: 12 }, (_, n) => ({ id: `faction-${n + 1}`, kind: "company", name: `C${n}`, since: "2020-01-20", of: ["orbit"], mood: 60, asked: "2030-01-01" })) })); assert.equal(factionsOf(run(full, DAY, "2033-01-01")).length, 12);
  // Countries whose own programmes have come as far as a base on the Moon, two of them at least.
  let next = withAge(game(), () => ({ countries: { given: ["Japan", "India", "France"].flatMap((country) => ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Ion Engine"].map((name) => ({ country, name, on: "2020-01-01" }))) }, colonies: [] }));
  next = run(city(next, { people: 40 }).world, DAY, "2036-01-01"); const group = factionsOf(next).find(({ kind }) => kind === "countries"); assert.ok(group && group.of.length >= 2 && group.of.length <= DIAL.countries.together, JSON.stringify(factionsOf(next)));
});
test("a year in one skip, in months and by the day is the very same record and money; and so with a strike and a warning in it", () => {
  const { world } = city(game({ business: "2028-06-01" })), end = "2031-01-01";
  for (const start of [world, faction(world, { mood: 31, no: ["council", "trade", "taxes"].map((what) => ({ what, on: "2029-06-20" })), since: "2024-01-20" }), faction(world, { mood: 20, struck: "2029-01-20", no: ["council", "trade", "taxes"].map((what) => ({ what, on: "2029-06-20" })), since: "2024-01-20" })]) {
    const once = run(start, DAY, end); for (const step of [30, 7, 1]) { const cut = run(start, DAY, end, step); assert.deepEqual(json(cut.hisSpace), json(once.hisSpace)); assert.ok(Math.abs(spaceHolds(cut, HIM) - spaceHolds(once, HIM)) < 0.05); }
  }
});
test("they ask for one thing at a time, each answer says what it does, and does it", () => {
  const { world } = city(), start = faction(world, { asked: "2027-01-01", fed: "2029-06-01" }), asked = run(start, DAY, "2030-01-21"), wish = wishes(asked)[0], when = { date: "2030-01-22" };
  assert.equal(wish.want, "council"); assert.equal(choiceSaid(wish), "The people of Ares want a council of their own"); assert.ok(!wish.stops); assert.equal(wishes(run(asked, "2030-01-21", "2035-01-21")).length, 1);
  const how = answersOf(asked, one(asked), "council", when.date); assert.deepEqual(Object.keys(how), ["give", "trade", "no"]); assert.ok(Object.values(how).every(({ does }) => does.length > 10)); assert.ok(how.trade.gets > 0);
  const given = withChoice(asked, HIM, wish.id, "give", when).world, traded = withChoice(asked, HIM, wish.id, "trade", when).world, refused = withChoice(asked, HIM, wish.id, "no", when).world, was = one(asked).mood;
  assert.equal(one(given).mood, was + DIAL.gives); assert.equal(one(traded).mood, was + DIAL.trades); assert.equal(one(refused).mood, was - DIAL.refuses); assert.equal(spaceHolds(traded, HIM) - spaceHolds(asked, HIM) > 0, true); assert.equal(spaceHolds(refused, HIM), spaceHolds(asked, HIM));
  const makes = (now) => moneyOf(now, colonyBy(now, "colony-1"), when.date).makes, born = (now) => growthOf(now, colonyBy(now, "colony-1"), when.date).born, plain = withAge(given, (age) => ({ factions: age.factions.map((row) => ({ ...row, mood: 60 })) }));
  assert.ok(Math.abs(makes(plain) / makes(asked) - 0.95) < 1e-9); assert.ok(Math.abs(born(plain) / born(asked) - 1.1) < 1e-9); assert.ok(makes(given) > makes(asked), "happy people bring more");
  for (const now of [given, traded, refused]) { assert.equal(wishes(now).length, 0); assert.ok(withChoice(now, HIM, wish.id, "give", when).problem); assert.equal(wishes(run(now, when.date, "2031-06-01")).length, 0); }
  assert.ok(spaceMoved(asked.hisSpace, given.hisSpace).some((line) => line.includes("a council of their own"))); assert.ok(spaceMoved(asked.hisSpace, refused.hisSpace).some((line) => line.includes("no to a council")));
});
test("goods of the four lines: by the size of what is theirs, out of his store first, and again after some years", () => {
  const { world } = city(), start = faction(world, { asked: "2027-01-01" }), asked = run(start, DAY, "2030-01-21"), wish = wishes(asked)[0], row = one(asked), when = { date: "2030-01-22" }, need = flowOf(asked, colonyBy(asked, "colony-1"), "2030-01-20")[row.line].need;
  assert.equal(row.wants, "goods"); assert.ok(Math.abs(row.loads / need - 1) < 0.05, `${row.loads} of ${need}`); assert.match(choiceSaid(wish), /^The people of Ares want [\d,]+ loads of [a-z ]+$/);
  const full = withAge(asked, (age) => ({ goods: { ...age.goods, sun: { ...age.goods.sun, [row.line]: row.loads + 40 } } })), bare = withAge(asked, () => ({ goods: {} })), press = (now, answer) => withChoice(now, HIM, wish.id, answer, when).world, paid = (now, answer) => spaceHolds(press(now, answer), HIM) - spaceHolds(now, HIM);
  assert.equal(paid(full, "give"), 0); assert.equal(storeAt(press(full, "give"), "sun", when.date)[row.line], 40); assert.ok(paid(full, "trade") > 0); assert.ok(paid(bare, "give") < 0); assert.ok(paid(bare, "trade") > paid(bare, "give")); assert.equal(paid(full, "no"), 0); assert.equal(storeAt(press(full, "no"), "sun", when.date)[row.line], row.loads + 40);
  const given = press(full, "give"); assert.equal(one(given).fed, when.date); assert.ok(!one(given).line && !one(given).loads); assert.ok(spaceMoved(full.hisSpace, given.hisSpace).some((line) => line.includes("the goods they asked for")));
  assert.equal(nextWish(given, one(given), when.date).key, "council"); assert.equal(nextWish(given, one(given), "2035-06-01").key, "goods");
  const all = withAge(given, (age) => ({ factions: age.factions.map((each) => ({ ...each, has: ["council", "trade", "taxes"] })) })); assert.equal(nextWish(all, one(all), "2034-01-01"), null); assert.equal(nextWish(all, one(all), "2035-06-01").key, "goods");
});
test("while they stop work their goods stop too, and those who left live by their own and trade a part of what they have over", () => {
  const { world } = city(), more = withAge(world, (age) => ({ colonies: age.colonies.map((row) => ({ ...row, plots: row.plots.map((plot) => (plot.what === "homes" || plot.what === "works" ? { ...plot, what: "farm" } : plot)) })) })), flow = (now) => flowOf(now, colonyBy(now, "colony-1"), DAY), plain = flow(more); assert.ok(plain.people.made > plain.people.need * 1.2, JSON.stringify(plain.people));
  const strike = faction(more, { strike: "2030-03-01", struck: "2029-12-20" }); assert.equal(flow(strike).people.made, plain.people.need); assert.equal(flow(strike).energy.made, plain.energy.made); assert.deepEqual(flowsAt(strike, "sun", DAY).people, flow(strike).people);
  const left = faction(more, { left: "2029-06-20" }), now = flow(left); assert.equal(now.people.need, 0); assert.ok(Math.abs(now.people.made - (plain.people.made - plain.people.need) * DIAL.left) < 1e-9); assert.deepEqual(now.energy, { made: 0, need: 0 });
  const poor = withAge(faction(world, { left: "2029-06-20" }), () => ({ goods: { sun: { short: { people: 100, building: 100, ships: 100 } } } })), later = run(poor, DAY, "2033-01-01"); assert.ok(colonyBy(later, "colony-1").people > 80000); assert.ok(!ageOf(later).told.some(({ what }) => what === "hungry"));
});
test("a town that goes hungry for a year speaks for itself, and going short counts against him", () => {
  const { world } = city(game(), { people: 3000 }), hungry = withAge(world, (age) => ({ colonies: age.colonies.map((row) => ({ ...row, hungry: 13 })) })); assert.equal(factionsOf(run(world, DAY, "2030-02-01")).length, 0);
  assert.equal(one(settleSpace(hungry, HIM, "2030-01-19", "2030-01-21").world)?.kind, "city");
  const start = faction(world), short = withAge(start, () => ({ goods: { sun: { short: { people: 60 } } } })); assert.equal(headsFor(short, one(short), DAY), headsFor(start, one(start), DAY) - Math.round(DIAL.short * 0.6));
});
test("every wish of every kind can be given, traded and refused, and none of them ever costs him what he has built", () => {
  for (const kind of Object.keys(WANTS)) for (const key of Object.keys(WANTS[kind])) for (const answer of ["give", "trade", "no"]) {
    const { world } = city(), of = { company: ["orbit"], countries: ["Japan", "India"], city: ["colony-1"], stars: ["colony-1"] }[kind], start = faction(world, { kind, name: "The Tycho Pact", of, wants: key, on: "2029-12-20", asked: "2029-12-20", ...(WANTS[kind][key].goods ? { line: "people", loads: 300 } : {}), ...(key === "go" ? { goes: "2030-12-21", mood: 15 } : {}) }), done = withChoice(withAge(start, () => ({ choices: { open: [{ id: "x", kind: "faction", on: "2029-12-20", about: "faction-1", name: "x", want: key, says: "x" }] } })), HIM, "x", answer, { date: DAY });
    assert.ok(!done.problem, done.problem); assert.equal(one(done.world).wants, ""); assert.equal(WANTS[kind][key].goods ? Boolean(one(done.world).fed) : one(done.world).has.includes(key), answer === "give" || (answer === "trade" && key !== "go")); assert.equal(ageOf(done.world).colonies.length, 1); assert.equal(colonyBy(done.world, "colony-1").people, 80000); assert.equal(colonyBy(done.world, "colony-1").plots.length, 7);
  }
});
test("refused everything, they strike first, then say a year before that they will go, and only then go; and nothing of his is hurt", () => {
  const { world } = city(), rows = [], end = lives(faction(world, { since: DAY }), DAY, "2045-01-01", "no", (now, at, all) => { rows.push(...all.filter(({ id }) => id === "faction-1")); for (const wish of wishes(now)) if (wish.want === "go") assert.equal(wish.stops, true); });
  const on = (what) => rows.find((row) => row.what === what)?.on, gone = on("left"); assert.ok(on("strike") < on("warned") && on("warned") < gone, JSON.stringify(rows)); assert.ok(diffGameDays(on("warned"), gone) >= 366); assert.ok(diffGameDays(DAY, gone) >= 5 * 365);
  assert.ok(leftWith(end, "colony-1")); assert.equal(ageOf(end).colonies.length, 1); assert.ok(colonyBy(end, "colony-1").people > 80000);
});
test("left alone for thirty years, with nothing given and nothing refused, nobody ever goes or stops work", () => {
  const { world } = city(), far = city(world, { name: "Halo", place: "p:tau-ceti:3", since: "1960-01-01", people: 9000 }).world, end = run(far, DAY, "2060-01-01", 365); assert.ok(factionsOf(end).length >= 2); assert.ok(factionsOf(end).every(({ left, struck, goes }) => !left && !struck && !goes));
});
test("on strike they bring nothing for a season, and then work again", () => {
  const { world } = city(), start = faction(world, { mood: 25, asked: DAY, struck: "2027-01-20", no: [{ what: "council", on: "2029-06-20" }, { what: "trade", on: "2029-06-20" }] }), on = run(start, DAY, "2030-01-21"), colony = () => colonyBy(on, "colony-1");
  assert.equal(one(on).strike, addGameDays("2030-01-20", DIAL.strikeDays)); assert.equal(moneyOf(on, colony(), "2030-01-21").makes, 0); assert.ok(moneyOf(on, colony(), "2030-05-01").makes > 0); assert.equal(one(run(on, "2030-01-21", "2030-04-21")).strike, "");
});
test("nobody goes in the skip they say it in, however long; and by the day they said they stay if they think better of him", () => {
  const { world } = city(), sour = { since: "2020-01-20", struck: "2028-06-20", asked: DAY, mood: 17, no: ["council", "trade", "taxes"].map((what) => ({ what, on: "2029-06-20" })) }, start = faction(world, sour), long = run(start, DAY, "2036-01-01");
  assert.equal(wishes(long)[0].want, "go"); assert.equal(wishes(long)[0].stops, true); assert.equal(one(long).left, ""); assert.equal(one(run(long, "2036-01-01", "2036-01-03")).left, "2036-01-02");
  const said = run(start, DAY, "2030-02-01"), { goes } = one(said); assert.equal(goes, addGameDays("2030-01-20", DIAL.notice));
  assert.equal(one(run(said, "2030-02-01", goes)).left, goes); const glad = withAge(said, (age) => ({ factions: age.factions.map((row) => ({ ...row, mood: 80, no: [] })) })), kept = run(glad, "2030-02-01", goes); assert.equal(one(kept).left, ""); assert.equal(one(kept).goes, ""); assert.equal(wishes(kept).length, 0);
});
test("what has gone its own way is theirs: some trade and no costs, nothing of it his to order; and it can be won back", () => {
  const { world } = city(), start = faction(world, { left: "2029-06-20", mood: 20 }), colony = colonyBy(start, "colony-1"), had = moneyOf(world, colony, DAY), now = moneyOf(start, colony, DAY), when = { date: DAY };
  assert.ok(Math.abs(now.makes / had.makes - DIAL.left) < 1e-9); assert.equal(now.costs, 0); assert.equal(withKind(start, "shipyard", DAY).length, 0);
  for (const done of [withDistrict(start, HIM, { colony: "colony-1", at: 6, what: "park" }, when), withGovernor(start, "mars", "robots", when), withSettlers(start, HIM, { colony: "colony-1" }, when)]) assert.ok(/themselves|reach/.test(done.problem), done.problem);
  assert.ok(withWonBack(start, HIM, "faction-1", when).problem.includes("time")); const day = { date: "2030-07-01" }, { costs } = winBack(start, one(start), day.date); assert.ok(costs > 0);
  const back = withWonBack(start, HIM, "faction-1", day).world; assert.equal(one(back).left, ""); assert.equal(Math.round(spaceHolds(start, HIM) - spaceHolds(back, HIM)), costs); assert.ok(!withGovernor(back, "mars", "", day).problem);
  const two = faction(start, { kind: "company", name: "C", of: ["orbit"] }), after = withWonBack(two, HIM, "faction-1", day).world; assert.equal(ageOf(after).factions[1], ageOf(two).factions[1], "the others are saved as they were");
  const glad = faction(world, { left: "2029-06-20", mood: 58 }); assert.equal(winBack(glad, one(glad), day.date).costs, 0);
  const region = faction(withAge(game(), () => ({ regions: { 12: { begun: "1969-01-01", at: 0 } }, galaxy: { grown: 12e6, pace: 1, wait: 0, to: 0, brings: 0 } })), { kind: "stars", of: ["r12"], left: "2029-06-20" }), free = withAge(region, () => ({ factions: [] })); assert.ok(regionBrings(region, regionsOf(region)[0], DAY) < regionBrings(free, regionsOf(free)[0], DAY)); assert.equal(factionAt(region, "r12").id, "faction-1");
});
test("a leader from among them: one who grew up there governs instead, and then they don't ask for it", () => {
  const { world } = city(), start = faction(world, { kind: "stars", wants: "lead", on: DAY, asked: DAY }), led = withChoice(withAge(start, () => ({ choices: { open: [{ id: "x", kind: "faction", on: DAY, about: "faction-1", name: "x", want: "lead", says: "x" }] } })), HIM, "x", "give", { date: DAY }).world;
  assert.ok(governorAt(start, "mars").ai); assert.match(governorAt(led, "mars").run, /^local:/); assert.ok(headsFor(led, one(led), DAY) > headsFor(start, one(start), DAY));
  const local = withGovernor(start, "mars", governorAt(led, "mars").run, { date: DAY }).world, asks = { ...one(local), wants: "", has: ["earth", "laws", "alone"], fed: DAY }; assert.equal(nextWish(local, asks, DAY), null); assert.equal(nextWish(start, asks, DAY).key, "lead");
});
test("a find two of his colonies want: the one who speaks for itself thinks better of him for getting it, and worse for losing it", () => {
  const { world } = city(), two = withColony(faction(world), { name: "Tharsis", place: "mars", people: 900 }, "2028-01-01"), find = { id: "rich:x", kind: "rich", on: DAY, about: "colony-1", name: "Ares", other: { id: two.id, name: "Tharsis" }, find: "gold" }, start = withAge(two.world, () => ({ choices: { open: [find] } })), mood = (answer) => one(withChoice(start, HIM, "rich:x", answer, { date: DAY }).world).mood;
  assert.deepEqual(["colony-1", "share", two.id].map(mood), [60 + DIAL.argued.given, 60 + DIAL.argued.shared, 60 + DIAL.argued.lost]);
});
test("a present once a year; a company and a group pay by themselves", () => {
  const { world } = city(), start = faction(world), gift = withGift(start, HIM, "faction-1", { date: DAY }); assert.equal(one(gift.world).mood, 60 + DIAL.gift); assert.ok(withGift(gift.world, HIM, "faction-1", { date: "2030-06-01" }).problem); assert.equal(giftFor(gift.world, one(gift.world), "2031-01-02").from, "");
  const both = faction(faction(game(), { kind: "company", name: "The Moon Carriers", of: ["moon"], since: "2020-01-20" }), { kind: "countries", name: "The Tycho Pact", of: ["Japan", "India"], since: "2028-01-20" }), rows = monthOfAge(both, DAY).filter((row) => row.faction); assert.equal(rows.length, 2); assert.equal(rows[1].amount, 18e6); assert.equal(monthOfFaction(both, one(both), DAY), rows[0].amount);
});
test("switched off, not a word of them is told to any AI", () => {
  const { world } = city(game({ business: "2028-06-01" })), warned = run(faction(world, { since: "2020-01-20", struck: "2028-06-20", mood: 17, no: ["council", "trade", "taxes"].map((what) => ({ what, on: "2029-06-20" })) }), DAY, "2030-02-01");
  assert.ok(ageOf(warned).told.some(({ what }) => what === "warned")); for (const text of [spaceLine(warned, HIM, { date: "2030-02-01", from: DAY, factions: false }), sheetOf(warned, HIM, "2030-02-01", { factions: false })]) assert.ok(!/people of Ares|leave you|council/i.test(text), text);
});
test("switched on, the factions are told of inside the limits, and nobody who left is said to be his; and he can answer them by chat", () => {
  const { world } = city(), told = { factions: true }, when = { date: DAY };
  assert.equal(TOLD.factions, true); assert.equal(spaceLine(world, HIM, { date: DAY, factions: false }), spaceLine(world, HIM, { date: DAY }), "with none, nothing is added"); assert.equal(galaxyPrompt(world, HIM, DAY, "", "", { factions: false }), galaxyPrompt(world, HIM, DAY));
  const asking = faction(world, { wants: "taxes", on: DAY, asked: DAY }), gone = faction(world, { left: "2028-06-20", mood: 20 }), line = spaceLine(asking, HIM, { date: DAY, ...told });
  assert.match(line, /the people of Ares, content, asking him for taxes of their own/); assert.ok(line.length <= 900); assert.match(galaxyPrompt(asking, HIM, DAY, "", "", told), /\[SPACE\] faction \|[^]*Factions: The people of Ares/);
  assert.match(spaceLine(gone, HIM, { date: DAY, ...told }), /on their own since 20 June 2028/); assert.ok(!/He has [^.]*Ares/.test(spaceLine(gone, HIM, { date: DAY, ...told })));
  const those = withAge(world, () => ({ regions: { 1: { begun: "2020-01-01", at: 0 }, 12: { begun: "2020-01-01", at: 0 } }, factions: [{ id: "faction-1", kind: "governor", post: "r12", name: "Ada Vane", since: "2027-01-20", of: ["r12"], mood: 40, wants: "goods", line: "people", loads: 40, on: DAY }] })), theirs = withAge(those, (age) => ({ factions: [{ ...age.factions[0], wants: "", left: "2028-06-20" }] }));
  assert.match(spaceLine(those, HIM, { date: DAY, ...told }), /people in 2 of [^]*the followers of Ada Vane in The Core 12, restless, asking him for 40 loads of [a-z ]+\./); assert.match(spaceLine(theirs, HIM, { date: DAY, ...told }), /people in 1 of [^]*the followers of Ada Vane in The Core 12, on their own since/);
  const many = withAge(world, () => ({ factions: Array.from({ length: 12 }, (_, n) => ({ id: `faction-${n}`, kind: "countries", name: `The Very Long Named League of ${n}`, since: "2020-01-20", of: ["Japan", "India"], mood: 45, wants: "say", on: DAY })) }));
  const names = "Tell me of Tau Ceti, Epsilon Eridani, Proxima Centauri, Star Gates, A Thousand Doors, The Far Door, Shields and Warp Three", most = galaxyPrompt(many, HIM, DAY, names, "A Twenty Letter Name", told);
  assert.ok(most.length <= MESSAGE_MOST + GOODS_ORDERS.length + GOODS_MOST + 2, String(most.length)); assert.match(most, /Factions: /); assert.ok(spaceLine(many, HIM, { date: DAY, ...told }).length <= 900);
  const said = (from, order) => { const done = withOrders(from, HIM, `[SPACE] faction | ${order}`, when); return { ...done.answers[0], world: done.world }; };
  assert.deepEqual(json(said(asking, "name: Ares | do: give").world), json(withFactionAnswer(asking, HIM, "faction-1", "give", when).world)); assert.equal(one(said(asking, "name: the people of Ares | do: refuse").world).no.length, 1);
  assert.equal(one(said(gone, "name: Ares | do: win back").world).left, ""); assert.equal(one(said(asking, "name: Ares | do: present").world).gift, DAY);
  for (const order of ["name: Ares | do: shout", "name: Bob | do: give", "do: give"]) assert.equal(said(asking, order).done, false);
});
test("Undo takes every press back whole, his money with it", () => {
  const { world } = city(), asking = withAge(faction(world, { wants: "taxes", on: DAY, asked: DAY }), () => ({ choices: { open: [{ id: "x", kind: "faction", on: DAY, about: "faction-1", name: "x", want: "taxes", says: "x" }] } })), gone = faction(world, { left: "2028-06-20", mood: 20 }), when = { date: DAY };
  for (const [before, press] of [...["give", "trade", "no"].map((answer) => [asking, (now) => withChoice(now, HIM, "x", answer, when)]), [asking, (now) => withGift(now, HIM, "faction-1", when)], [gone, (now) => withWonBack(now, HIM, "faction-1", when)]]) {
    const next = press(before); assert.ok(!next.problem, next.problem); const undone = undoRecordChange(withRecordChange(before, next.world, { id: "c1", source: "player", date: DAY, player: HIM }), "c1");
    assert.equal(undone.blocked, ""); assert.deepEqual(json(undone.world.hisSpace), json(before.hisSpace)); assert.equal(spaceHolds(undone.world, HIM), spaceHolds(before, HIM));
  }
});

// --- Whoever governs a sector and is forgotten ---------------------------------------------------------------------------------------------------
const YEAR1 = "2030-01-01";
// Region 12 begun long ago, a colony of his round a star of it, a colony on Mars, and somebody who governs the region.
const sector = (more = {}, { since = YEAR1 } = {}) => {
  const place = `${starsIn(12)[0].key}`, far = withColony(game(), { name: "Farreach", place: worldsRound(place)[0].key, people: 20000 }, since), home = withColony(far.world, { name: "Ares", place: "mars", people: 20000 }, since);
  return { far: far.id, home: home.id, world: withPost(withAge(home.world, () => ({ regions: { 12: { begun: since, at: 0 } }, galaxy: { grown: 12e6, pace: 14, wait: 6802775, to: 0, brings: 0 }, goods: { [starsIn(12)[0].key]: { people: 1e9, building: 1e9, ships: 1e9 } } })), "r12", () => ({ run: "local:somebody", who: { name: "Ada Vane", good: "people", keen: false, born: "2015-01-01" }, since, loyal: 60, ...more })) };
};
test("the governor of a sector he forgets: less loyal after eight years, then with those they govern a faction, said a year before they go, and never with the Sun's own worlds", () => {
  const { world, far, home } = sector(), told1 = [], end = lives(world, YEAR1, "2062-01-01", "no", (now, at, all) => told1.push(...all.filter(({ id, what }) => factionBy(now, id)?.kind === "governor" || what === "left"))), on = (what) => told1.find((row) => row.what === what)?.on, now = factionsOf(end).find(({ kind }) => kind === "governor");
  assert.ok(now && now.left, JSON.stringify(factionsOf(end))); assert.deepEqual([...now.of].sort(), [far, "r12"].sort()); assert.ok(!leftWith(end, home)); assert.ok(leftWith(end, far) && leftWith(end, "r12"));
  assert.ok(diffGameDays(YEAR1, on("faction")) > DIAL.governor.quiet); assert.ok(on("faction") < on("warned") && on("warned") < on("left")); assert.ok(diffGameDays(on("warned"), on("left")) >= 366); assert.match(told1.find(({ what }) => what === "faction").says, /^The followers of Ada Vane: they govern the /);
  const when = { date: "2062-01-01" }, back = withWonBack(end, HIM, now.id, when); if (!back.problem) assert.ok(holderOfPost(back.world, "r12").loyal >= DIAL.governor.thanks);
});
test("a present now and then, or a yes, and it never comes to that; and what they have of him makes them content again", () => {
  const { world } = sector(); assert.ok(!feelsForgotten(world, "r12", "2037-12-01")); assert.ok(feelsForgotten(world, "r12", "2038-01-02"));
  let next = world, at = YEAR1; while (at < "2060-01-01") { const day = addGameDays(at, 7 * 365); next = settleSpace(next, HIM, at, day).world; at = day; const gave = withPresent(next, HIM, "r12", { date: at }); assert.ok(!gave.problem, gave.problem); assert.ok(withPresent(gave.world, HIM, "r12", { date: at }).problem); next = gave.world; }
  assert.ok(!factionsOf(next).some(({ kind }) => kind === "governor")); assert.ok(holderOfPost(next, "r12").loyal >= 80);
  const cross = withAge(sector({ loyal: 20 }).world, () => ({ factions: [{ id: "faction-1", kind: "governor", post: "r12", name: "Ada Vane", since: "2029-06-20", of: ["r12"], mood: 40 }] })), day = { date: "2030-02-01" }, liked = withGift(cross, HIM, "faction-1", day).world; assert.equal(giftFor(cross, one(cross), day.date).costs, presentFor(cross, "r12", day.date).costs); assert.ok(withPresent(liked, HIM, "r12", day).problem); assert.equal(postOf(liked, "r12").loyal, 20 + DIAL.governor.thanks); assert.equal(postOf(liked, "r12").seen, day.date);
  assert.ok(headsFor(liked, one(liked), day.date) > headsFor(cross, one(cross), day.date)); const calm = settleSpace(withPost(liked, "r12", () => ({ loyal: 80 })), HIM, day.date, "2032-02-01").world; assert.equal(factionsOf(calm).filter(({ kind }) => kind === "governor").length, 0);
  const other = withPost(cross, "r12", () => ({ run: "robots", who: null, loyal: null })); assert.ok(headsFor(other, one(other), day.date) > headsFor(cross, one(cross), day.date), "an AI has nothing against him");
});
test("a forgotten governor in one skip, by the month and by the day is the very same record", () => {
  const { world } = sector({ loyal: 26, since: "2020-01-01" }), end = "2031-06-01", once = run(world, YEAR1, end); assert.ok(factionsOf(once).some(({ kind }) => kind === "governor"));
  for (const step of [30, 1]) assert.deepEqual(json(run(world, YEAR1, end, step).hisSpace), json(once.hisSpace));
});
test("with nothing of his up there nobody takes a side, in one skip as by the day", () => {
  const start = "2060-01-01", end = "2060-03-01", science = { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) }, world = { science, hisSpace: { on: start, bases: [], age: { on: start, tree: { found: ["Orbital Dock", "Antimatter Engine", "Warp One"].map((name) => ({ name, on: "2050-01-01" })) } } }, person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e6 } }, character: { settings: { fortuneStat: "fortune" } } };
  const once = run(world, start, end), daily = run(world, start, end, 1); assert.deepEqual(factionsOf(once), []); assert.deepEqual(factionsOf(daily), []);
});
