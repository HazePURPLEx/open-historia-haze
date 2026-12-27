/*! Open Historia — the people up there who want something of their own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fortuneOf } from "../../character.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { settleSpace, spaceMoved } from "../program.js";
import { choicesOf, choiceSaid, withChoice } from "./choices.js";
import { colonyBy, growthOf, moneyOf, withColony, withDistrict, withKind, withRunner, withSettlers } from "./colony.js";
import { FACTIONS, TOLD } from "./dials.js";
import { answersOf, factionBy, factionsOf, giftFor, holderOf, leftWith, monthOfFaction, WANTS, winBack, withFactionAnswer, withGift, withWonBack } from "./factions.js";
import { regionBrings, regionsOf } from "./galaxy.js";
import { galaxyPrompt, MESSAGE_MOST, sheetOf } from "./galaxyAdvisor.js";
import { monthOfAge } from "./money.js";
import { withOrders } from "./orders.js";
import { asksOf, withAnswer } from "./programmes.js";
import { ageOf, withAge } from "./record.js";
import { spaceLine } from "./spaceLine.js";

const HIM = "Zed Smith", DAY = "2030-01-01", json = (value) => JSON.parse(JSON.stringify(value));
const game = ({ business = "", age = null, bases = [] } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 4e11 } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases, ...(business ? { business: { since: business } } : {}), ...(age ? { age } : {}) },
});
const city = (world = game(), { name = "Ares", place = "mars", people = 80000, since = "2028-01-01" } = {}) => { const made = withColony(world, { name, place, people }, since); return { ...made, world: withAge(made.world, (age) => ({ colonies: age.colonies.map((one) => (one.id === made.id ? { ...one, run: "robots", plots: ["homes", "homes", "works", "farm", "lab", "garrison", "shipyard"].map((what, at) => ({ at, what, since, on: since })) } : one)) })) }; };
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
  const carried = run(game({ business: "2029-06-01" }), DAY, "2031-01-01"); assert.equal(factionsOf(carried).length, 0, "a business alone begins no record");
  const { world } = city(game({ business: "2029-06-01" })), first = run(world, DAY, "2030-03-01"); assert.deepEqual(factionsOf(first).map(({ kind }) => kind), ["city"]);
  const later = run(first, "2030-03-01", "2034-01-01"), all = factionsOf(later); assert.deepEqual(all.map(({ kind }) => kind), ["city", "company"]); assert.ok(diffGameDays(all[0].since, all[1].since) >= FACTIONS.apart);
  // People who never saw the Earth: sixty years after they came, and a region goes to the nearest of them.
  const old = withAge(game(), () => ({ regions: { 12: { begun: "1969-01-01", at: 0 }, 13: { begun: "1969-02-01", at: 0 }, 40: { begun: "2029-01-01", at: 0 } } })), stars = run(old, DAY, "2030-02-01"); assert.equal(one(stars).kind, "stars"); assert.deepEqual(one(stars).of, ["r12"]);
  assert.deepEqual(one(run(stars, "2030-02-01", "2031-02-01")).of, ["r12", "r13"]);
  const full = withAge(world, () => ({ factions: Array.from({ length: 12 }, (_, n) => ({ id: `faction-${n + 1}`, kind: "company", name: `C${n}`, since: "2020-01-20", of: ["orbit"], mood: 60, asked: "2030-01-01" })) })); assert.equal(factionsOf(run(full, DAY, "2033-01-01")).length, 12);
  // Countries whose own programmes have come as far as a base on the Moon, two of them at least.
  let next = withAge(game(), () => ({ countries: { given: ["Japan", "India", "France"].flatMap((country) => ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Ion Engine"].map((name) => ({ country, name, on: "2020-01-01" }))) }, colonies: [] }));
  next = run(city(next, { people: 40 }).world, DAY, "2036-01-01"); const group = factionsOf(next).find(({ kind }) => kind === "countries"); assert.ok(group && group.of.length >= 2 && group.of.length <= FACTIONS.countries.together, JSON.stringify(factionsOf(next)));
});
test("a year in one skip, in months and by the day is the very same record and money; and so with a strike and a warning in it", () => {
  const { world } = city(game({ business: "2028-06-01" })), end = "2031-01-01";
  for (const start of [world, faction(world, { mood: 31, no: ["council", "trade", "taxes"].map((what) => ({ what, on: "2029-06-20" })), since: "2024-01-20" }), faction(world, { mood: 20, struck: "2029-01-20", no: ["council", "trade", "taxes"].map((what) => ({ what, on: "2029-06-20" })), since: "2024-01-20" })]) {
    const once = run(start, DAY, end); for (const step of [30, 7, 1]) { const cut = run(start, DAY, end, step); assert.deepEqual(json(cut.hisSpace), json(once.hisSpace)); assert.ok(Math.abs(fortuneOf(cut, HIM) - fortuneOf(once, HIM)) < 0.05); }
  }
});
test("they ask for one thing at a time, each answer says what it does, and does it", () => {
  const { world } = city(), start = faction(world, { asked: "2027-01-01" }), asked = run(start, DAY, "2030-01-21"), wish = wishes(asked)[0], when = { date: "2030-01-22" };
  assert.equal(wish.want, "council"); assert.equal(choiceSaid(wish), "The people of Ares want a council of their own"); assert.ok(!wish.stops); assert.equal(wishes(run(asked, "2030-01-21", "2035-01-21")).length, 1);
  const how = answersOf(asked, one(asked), "council", when.date); assert.deepEqual(Object.keys(how), ["give", "trade", "no"]); assert.ok(Object.values(how).every(({ does }) => does.length > 10)); assert.ok(how.trade.gets > 0);
  const given = withChoice(asked, HIM, wish.id, "give", when).world, traded = withChoice(asked, HIM, wish.id, "trade", when).world, refused = withChoice(asked, HIM, wish.id, "no", when).world, was = one(asked).mood;
  assert.equal(one(given).mood, was + FACTIONS.gives); assert.equal(one(traded).mood, was + FACTIONS.trades); assert.equal(one(refused).mood, was - FACTIONS.refuses); assert.equal(fortuneOf(traded, HIM) - fortuneOf(asked, HIM) > 0, true); assert.equal(fortuneOf(refused, HIM), fortuneOf(asked, HIM));
  const makes = (now) => moneyOf(now, colonyBy(now, "colony-1"), when.date).makes, born = (now) => growthOf(now, colonyBy(now, "colony-1"), when.date).born, plain = withAge(given, (age) => ({ factions: age.factions.map((row) => ({ ...row, mood: 60 })) }));
  assert.ok(Math.abs(makes(plain) / makes(asked) - 0.95) < 1e-9); assert.ok(Math.abs(born(plain) / born(asked) - 1.1) < 1e-9); assert.ok(makes(given) > makes(asked), "happy people bring more");
  for (const now of [given, traded, refused]) { assert.equal(wishes(now).length, 0); assert.ok(withChoice(now, HIM, wish.id, "give", when).problem); assert.equal(wishes(run(now, when.date, "2031-06-01")).length, 0); }
  assert.ok(spaceMoved(asked.hisSpace, given.hisSpace).some((line) => line.includes("a council of their own"))); assert.ok(spaceMoved(asked.hisSpace, refused.hisSpace).some((line) => line.includes("no to a council")));
});
test("every wish of every kind can be given, traded and refused, and none of them ever costs him what he has built", () => {
  for (const kind of Object.keys(WANTS)) for (const key of Object.keys(WANTS[kind])) for (const answer of ["give", "trade", "no"]) {
    const { world } = city(), of = { company: ["orbit"], countries: ["Japan", "India"], city: ["colony-1"], stars: ["colony-1"] }[kind], start = faction(world, { kind, name: "The Tycho Pact", of, wants: key, on: "2029-12-20", asked: "2029-12-20", ...(key === "go" ? { goes: "2030-12-21", mood: 15 } : {}) }), done = withChoice(withAge(start, () => ({ choices: { open: [{ id: "x", kind: "faction", on: "2029-12-20", about: "faction-1", name: "x", want: key, says: "x" }] } })), HIM, "x", answer, { date: DAY });
    assert.ok(!done.problem, done.problem); assert.equal(one(done.world).wants, ""); assert.equal(one(done.world).has.includes(key), answer === "give" || (answer === "trade" && key !== "go")); assert.equal(ageOf(done.world).colonies.length, 1); assert.equal(colonyBy(done.world, "colony-1").people, 80000); assert.equal(colonyBy(done.world, "colony-1").plots.length, 7);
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
  assert.equal(one(on).strike, addGameDays("2030-01-20", FACTIONS.strikeDays)); assert.equal(moneyOf(on, colony(), "2030-01-21").makes, 0); assert.ok(moneyOf(on, colony(), "2030-05-01").makes > 0); assert.equal(one(run(on, "2030-01-21", "2030-04-21")).strike, "");
});
test("nobody goes in the skip they say it in, however long; and by the day they said they stay if they think better of him", () => {
  const { world } = city(), sour = { since: "2020-01-20", struck: "2028-06-20", asked: DAY, mood: 17, no: ["council", "trade", "taxes"].map((what) => ({ what, on: "2029-06-20" })) }, start = faction(world, sour), long = run(start, DAY, "2036-01-01");
  assert.equal(wishes(long)[0].want, "go"); assert.equal(wishes(long)[0].stops, true); assert.equal(one(long).left, ""); assert.equal(one(run(long, "2036-01-01", "2036-01-03")).left, "2036-01-02");
  const said = run(start, DAY, "2030-02-01"), { goes } = one(said); assert.equal(goes, addGameDays("2030-01-20", FACTIONS.notice));
  assert.equal(one(run(said, "2030-02-01", goes)).left, goes); const glad = withAge(said, (age) => ({ factions: age.factions.map((row) => ({ ...row, mood: 80, no: [] })) })), kept = run(glad, "2030-02-01", goes); assert.equal(one(kept).left, ""); assert.equal(one(kept).goes, ""); assert.equal(wishes(kept).length, 0);
});
test("what has gone its own way is theirs: some trade and no costs, nothing of it his to order; and it can be won back", () => {
  const { world } = city(), start = faction(world, { left: "2029-06-20", mood: 20 }), colony = colonyBy(start, "colony-1"), had = moneyOf(world, colony, DAY), now = moneyOf(start, colony, DAY), when = { date: DAY };
  assert.ok(Math.abs(now.makes / had.makes - FACTIONS.left) < 1e-9); assert.equal(now.costs, 0); assert.equal(withKind(start, "shipyard", DAY).length, 0);
  for (const done of [withDistrict(start, HIM, { colony: "colony-1", at: 6, what: "park" }, when), withRunner(start, "colony-1", "robots", when), withSettlers(start, HIM, { colony: "colony-1" }, when)]) assert.ok(/themselves|reach/.test(done.problem), done.problem);
  assert.ok(withWonBack(start, HIM, "faction-1", when).problem.includes("time")); const day = { date: "2030-07-01" }, { costs } = winBack(start, one(start), day.date); assert.ok(costs > 0);
  const back = withWonBack(start, HIM, "faction-1", day).world; assert.equal(one(back).left, ""); assert.equal(Math.round(fortuneOf(start, HIM) - fortuneOf(back, HIM)), costs); assert.ok(!withRunner(back, "colony-1", "robots", day).problem);
  const glad = faction(world, { left: "2029-06-20", mood: 58 }); assert.equal(winBack(glad, one(glad), day.date).costs, 0);
  const region = faction(withAge(game(), () => ({ regions: { 12: { begun: "1969-01-01", at: 0 } }, galaxy: { grown: 12e6, pace: 1, wait: 0, to: 0, brings: 0 } })), { kind: "stars", of: ["r12"], left: "2029-06-20" }), free = withAge(region, () => ({ factions: [] })); assert.ok(regionBrings(region, regionsOf(region)[0], DAY) < regionBrings(free, regionsOf(free)[0], DAY)); assert.equal(holderOf(region, "r12").id, "faction-1");
});
test("a present once a year; a company and a group pay by themselves", () => {
  const { world } = city(), start = faction(world), gift = withGift(start, HIM, "faction-1", { date: DAY }); assert.equal(one(gift.world).mood, 60 + FACTIONS.gift); assert.ok(withGift(gift.world, HIM, "faction-1", { date: "2030-06-01" }).problem); assert.equal(giftFor(gift.world, one(gift.world), "2031-01-02").from, "");
  const both = faction(faction(game(), { kind: "company", name: "The Moon Carriers", of: ["moon"], since: "2020-01-20" }), { kind: "countries", name: "The Tycho Pact", of: ["Japan", "India"], since: "2028-01-20" }), rows = monthOfAge(both, DAY).filter((row) => row.faction); assert.equal(rows.length, 2); assert.equal(rows[1].amount, 18e6); assert.equal(monthOfFaction(both, one(both), DAY), rows[0].amount);
});
test("not a word of them is told to any AI", () => {
  const { world } = city(game({ business: "2028-06-01" })), warned = run(faction(world, { since: "2020-01-20", struck: "2028-06-20", mood: 17, no: ["council", "trade", "taxes"].map((what) => ({ what, on: "2029-06-20" })) }), DAY, "2030-02-01");
  assert.ok(ageOf(warned).told.some(({ what }) => what === "warned")); for (const text of [spaceLine(warned, HIM, { date: "2030-02-01", from: DAY }), sheetOf(warned, HIM, "2030-02-01")]) assert.ok(!/people of Ares|leave you|council/i.test(text), text);
});
test("switched on, the factions are told of inside the limits, and nobody who left is said to be his; and he can answer them by chat", () => {
  const { world } = city(), told = { factions: true }, when = { date: DAY };
  assert.equal(TOLD.factions, false); assert.equal(spaceLine(world, HIM, { date: DAY, ...told }), spaceLine(world, HIM, { date: DAY })); assert.equal(galaxyPrompt(world, HIM, DAY, "", "", told), galaxyPrompt(world, HIM, DAY));
  const asking = faction(world, { wants: "taxes", on: DAY, asked: DAY }), gone = faction(world, { left: "2028-06-20", mood: 20 }), line = spaceLine(asking, HIM, { date: DAY, ...told });
  assert.match(line, /the people of Ares, content, asking him for taxes of their own/); assert.ok(line.length <= 900); assert.match(galaxyPrompt(asking, HIM, DAY, "", "", told), /\[SPACE\] faction \|[^]*Factions: The people of Ares/);
  assert.match(spaceLine(gone, HIM, { date: DAY, ...told }), /on their own since 20 June 2028/); assert.ok(!/He has [^.]*Ares/.test(spaceLine(gone, HIM, { date: DAY, ...told })));
  const many = withAge(world, () => ({ factions: Array.from({ length: 12 }, (_, n) => ({ id: `faction-${n}`, kind: "countries", name: `The Very Long Named League of ${n}`, since: "2020-01-20", of: ["Japan", "India"], mood: 45, wants: "say", on: DAY })) }));
  const names = "Tell me of Tau Ceti, Epsilon Eridani, Proxima Centauri, Star Gates, A Thousand Doors, The Far Door, Shields and Warp Three", most = galaxyPrompt(many, HIM, DAY, names, "A Twenty Letter Name", told);
  assert.ok(most.length <= MESSAGE_MOST, String(most.length)); assert.match(most, /Factions: /); assert.ok(spaceLine(many, HIM, { date: DAY, ...told }).length <= 900);
  const said = (from, order) => { const done = withOrders(from, HIM, `[SPACE] faction | ${order}`, when); return { ...done.answers[0], world: done.world }; };
  assert.deepEqual(json(said(asking, "name: Ares | do: give").world), json(withFactionAnswer(asking, HIM, "faction-1", "give", when).world)); assert.equal(one(said(asking, "name: the people of Ares | do: refuse").world).no.length, 1);
  assert.equal(one(said(gone, "name: Ares | do: win back").world).left, ""); assert.equal(one(said(asking, "name: Ares | do: present").world).gift, DAY);
  for (const order of ["name: Ares | do: shout", "name: Bob | do: give", "do: give"]) assert.equal(said(asking, order).done, false);
});
test("Undo takes every press back whole, his money with it", () => {
  const { world } = city(), asking = withAge(faction(world, { wants: "taxes", on: DAY, asked: DAY }), () => ({ choices: { open: [{ id: "x", kind: "faction", on: DAY, about: "faction-1", name: "x", want: "taxes", says: "x" }] } })), gone = faction(world, { left: "2028-06-20", mood: 20 }), when = { date: DAY };
  for (const [before, press] of [...["give", "trade", "no"].map((answer) => [asking, (now) => withChoice(now, HIM, "x", answer, when)]), [asking, (now) => withGift(now, HIM, "faction-1", when)], [gone, (now) => withWonBack(now, HIM, "faction-1", when)]]) {
    const next = press(before); assert.ok(!next.problem, next.problem); const undone = undoRecordChange(withRecordChange(before, next.world, { id: "c1", source: "player", date: DAY, player: HIM }), "c1");
    assert.equal(undone.blocked, ""); assert.deepEqual(json(undone.world.hisSpace), json(before.hisSpace)); assert.equal(fortuneOf(undone.world, HIM), fortuneOf(before, HIM));
  }
});
