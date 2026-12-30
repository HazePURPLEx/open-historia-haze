// Run the tests: node --test src/runtime/recap.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { fileCharacterReply, withMoneyIn, withMoneyOut } from "./character.js";
import { buildRecap, monthMove, recapFor, recapTitle, withRecap, withVotesTold } from "./recap.js";
import { normalizeSchedule, settleSchedule, withPlan } from "./schedule.js";
import { addGameDays } from "./gameDates.js";
import { tidyDiary } from "./tidyLife.js";

const person = (values) => ({ stats: [{ key: "intellect", label: "Intellect", kind: "number" }, { key: "charm", label: "Charm", kind: "number" }], values });

const before = {
  person: person({ intellect: 40, charm: 27 }),
  character: { ledger: [{ date: "2016-01-01", text: "Allowance", amount: 100 }] },
  circle: { people: [{ name: "Dr Petrie", group: "people", notes: "Tutor" }, { name: "Tom", group: "friend" }] },
  household: { log: { nights: [{ name: "Mia", date: "2015-12-30" }] } },
  schedule: withPlan(withPlan({
    settings: { home: "Oxford" },
    entries: [{ kind: "work", what: "Lectures", every: "weekdays", builds: "intellect +1" }],
    away: [{ date: "2016-01-05", until: "2016-01-06", where: "Barcelona", why: "holiday" }],
  }, { date: "2016-01-01", part: "evening", what: "Dinner", with: "Tom" }), { date: "2016-01-04", what: "Tutorial", with: "Dr Petrie" }),
};

const afterSkip = () => {
  const settled = settleSchedule(before, "2016-01-01", "2016-01-08", {
    lines: ["plan | date: 2016-01-04 | what: Tutorial | status: missed | outcome: He overslept."],
  });
  return {
    ...settled.world,
    person: person({ intellect: 41, charm: 27 }),
    character: { ledger: [...before.character.ledger, { date: "2016-01-08", text: "Hostel, Barcelona", amount: -120 }, { date: "2016-01-08", text: "Rose Media, 7 days", amount: 300 }] },
    circle: { people: [{ name: "Dr Petrie", group: "people", notes: "Tutor; annoyed he missed it" }, { name: "Tom", group: "friend" }] },
    household: { log: { nights: [...before.household.log.nights, { name: "Mia", date: "2016-01-03" }, { name: "Mia", date: "2016-01-07" }] } },
  };
};

test("a week's recap: where he was, his plans, routines, stats, money, people and nights", () => {
  const recap = buildRecap({ before, after: afterSkip(), from: "2016-01-01", to: "2016-01-08" });
  assert.equal(recap.days, 7);
  assert.deepEqual(recap.places, [{ where: "Oxford", days: 5, away: false }, { where: "Barcelona", days: 2, away: true }]);
  // Today's plan is the period's too; the tutorial the skip answered as missed.
  assert.deepEqual(recap.plans.map((plan) => `${plan.what}: ${plan.status}`), ["Dinner: done", "Tutorial: missed"]);
  assert.equal(recap.plans[1].outcome, "He overslept.");
  assert.deepEqual(recap.stats, [{ stat: "Intellect", from: 40, to: 41, change: 1 }]);
  assert.deepEqual([recap.money.in, recap.money.out], [300, 120]);
  assert.equal(recap.money.lines[0].text, "Rose Media, 7 days");
  // Dr Petrie's record changed; Tom he had dinner with; nobody else.
  assert.deepEqual(recap.people.sort(), ["Dr Petrie", "Tom"]);
  assert.deepEqual(recap.nights, [{ name: "Mia", count: 2 }]);
  // Five weekdays, two of them in Barcelona.
  assert.ok(recap.routines.some((row) => row.what === "Lectures" && row.sessions === 3));
});

test("kept with his schedule, one a period, the newest twelve; nothing when no day passed or nothing happened", () => {
  const recap = buildRecap({ before, after: afterSkip(), from: "2016-01-01", to: "2016-01-08" });
  let schedule = withRecap(before.schedule, recap);
  schedule = withRecap(schedule, recap);
  assert.equal(normalizeSchedule(schedule).recaps.length, 1);
  assert.equal(recapFor(schedule, "2016-01-01", "2016-01-08").days, 7);
  assert.equal(recapFor(schedule, "2016-01-08", "2016-01-15"), null);
  for (let week = 0; week < 14; week += 1) {
    const from = `2016-0${1 + Math.floor(week / 4)}-0${1 + (week % 4)}`;
    schedule = withRecap(schedule, { ...recap, from, to: `2016-0${1 + Math.floor(week / 4)}-1${week % 4}` });
  }
  assert.equal(normalizeSchedule(schedule).recaps.length, 12);
  assert.equal(buildRecap({ before, after: before, from: "2016-01-08", to: "2016-01-08" }), null);
  assert.equal(buildRecap({ before: {}, after: {}, from: "2016-01-01", to: "2016-01-08" }), null);
  // A save without recaps reads as none.
  assert.deepEqual(normalizeSchedule({}).recaps, []);
});

test("its title follows the period's length", () => {
  assert.equal(recapTitle(7), "Your week");
  assert.equal(recapTitle(14), "Your fortnight");
  assert.equal(recapTitle(30), "Your month");
  assert.equal(recapTitle(90), "Your 90 days");
  assert.equal(recapTitle(365), "Your year"); assert.equal(recapTitle(4017), "Your 4,017 days");
});

test("his businesses, his press and what waits for him, off the two worlds", () => {
  const company = (bank, value) => ({ ledger: [], businesses: [{ id: "c", name: "Z Corpo", status: "running", account: true, bank, value }], builds: [{ id: "r", name: "Regent", size: "robot", mark: 2, status: value > 1e6 ? "ready" : "building" }] });
  const venture = (values) => ({ ventures: [{ id: "v", name: "Z-Call", kind: "app", owner: "Z Corpo", ...values }] });
  const was = { character: company(5000, 1e6), ventures: venture({ stage: "building", audience: 0 }), deals: { deals: [{ id: "d", with: "Booking.com", status: "accepted", signed: "2016-01-01", pay: { rate: 0.25 } }], press: [{ id: "p", kind: "interview", outlet: "BBC", size: "national", status: "waiting" }, { id: "q", kind: "interview", outlet: "Gazette", size: "local", status: "waiting" }] } };
  const now = { character: company(17000, 1.2e6), ventures: venture({ stage: "launched", audience: 4000, earned: 900 }), deals: {
    deals: [{ id: "d", with: "Booking.com", status: "accepted", signed: "2016-01-01", venture: "Z-Call", brought: 3991, earned: 997.75, pay: { rate: 0.25 } }, { id: "e", with: "TUI", status: "talking", ready: true }],
    press: [{ id: "p", kind: "interview", outlet: "BBC", size: "national", status: "refused" }, { id: "q", kind: "interview", outlet: "Gazette", size: "local", status: "out", verdict: "good", users: 12, fame: 1, venture: "Z-Call", headline: "Boy and mask" }, { id: "m", kind: "moment", size: "cover", status: "asked", outlet: "A national magazine's cover" }],
    offers: [{ id: "o", kind: "slice", who: "The Halloran Fund", what: "Z Corpo", percent: 10, money: 900000, status: "offered", until: "2016-02-28" }], floats: [{ company: "Z Corpo", base: 1, marked: 1, price: 0.88, history: [{ date: "2016-01-01", price: 0.8 }, { date: "2016-02-01", price: 0.88 }] }] } };
  const { business } = buildRecap({ before: was, after: now, from: "2016-01-01", to: "2016-02-01" });
  assert.deepEqual(business.ventures, [{ name: "Z-Call", users: 4000, change: 4000, unit: "active users", earned: 900, launched: true }]);
  assert.deepEqual(business.companies, [{ name: "Z Corpo", bank: 17000, bankChange: 12000, worth: 1200000, worthChange: 200000, price: 0.88, priceChange: 10 }]);
  assert.deepEqual(business.news.map((row) => [row.what, row.went, row.users, row.paid]), [["BBC", "Said no", 0, 0], ["Gazette", "Went well", 12, 0], ["Booking.com", "", 3991, 997.75], ["Regent Mark 2", "Finished", 0, 0]]);
  assert.deepEqual(business.waiting.map((row) => [row.tab, row.who, row.kind]), [["investors", "The Halloran Fund", "invest"], ["press", "A national magazine's cover", "invite"], ["deals", "TUI", "sign"]]);
  assert.deepEqual(recapFor(withRecap({}, { from: "2016-01-01", to: "2016-02-01", days: 31, business }), "2016-01-01", "2016-02-01").business, business, "kept as it is");
  assert.equal(buildRecap({ before: was, after: was, from: "2016-01-01", to: "2016-02-01" }), null, "nothing moved, nothing told");
});

test("somebody he has never met, who only got on with her own life, isn't one whose life touched his", () => {
  const card = (name, more = {}) => ({ name, group: "people", role: "Head of MI5", ...more }), deed = { deeds: [{ date: "2016-01-08", text: "Briefed the Prime Minister" }], lastSeen: "2016-01-08" };
  const was = { circle: { people: [card("Valeria"), card("Nell", { met: "At his table" }), card("Tom", { group: "friend" }), card("Harriet")] } };
  const now = { circle: { people: [card("Valeria", deed), card("Nell", { met: "At his table", ...deed }), card("Tom", { group: "friend", ...deed }), card("Harriet", { ...deed, feels: "curious about him" }), card("New Face")] } };
  assert.deepEqual(buildRecap({ before: was, after: now, from: "2016-01-01", to: "2016-01-08" }).people.sort(), ["Harriet", "Nell", "New Face", "Tom"]);
});

test("bills he had nothing left to pay with are told, even where nothing was paid at all", () => {
  const broke = buildRecap({ before: { person: person({}) }, after: { person: person({}) }, unpaid: 207.13, from: "2016-01-08", to: "2016-01-15" });
  assert.deepEqual([broke.money.in, broke.money.out, broke.money.unpaid, broke.money.lines.length], [0, 0, 207.13, 0]);
  assert.equal(normalizeSchedule({ recaps: [broke] }).recaps[0].money.unpaid, 207.13);
  // (And what his space research took meanwhile: only beside a bill that stayed.)
  const both = (unpaid) => buildRecap({ before: { person: person({}) }, after: { person: person({}) }, unpaid, research: 13699, from: "2016-01-08", to: "2016-01-15" })?.money;
  assert.equal(normalizeSchedule({ recaps: [{ from: "2016-01-08", to: "2016-01-15", days: 7, money: both(729) }] }).recaps[0].money.research, 13699); assert.equal("research" in (both(0) || {}), false);
  assert.equal("unpaid" in buildRecap({ before, after: afterSkip(), from: "2016-01-01", to: "2016-01-08" }).money, false);
});

test("the six largest sums, and what the smaller ones come to, so that they add up", () => {
  const ledger = [100, -60, -50, -40, -30, -20, -10, -5].map((amount, at) => ({ date: "2016-01-08", text: `Line ${at}`, amount }));
  const { money } = buildRecap({ before: { character: { ledger: [] } }, after: { character: { ledger } }, from: "2016-01-01", to: "2016-01-08" });
  assert.deepEqual(money.more, { count: 2, amount: -15 });
  assert.equal(money.lines.reduce((sum, line) => sum + line.amount, 0) + money.more.amount, money.in - money.out);
  assert.deepEqual(normalizeSchedule({ recaps: [{ from: "2016-01-01", to: "2016-01-08", days: 7, money }] }).recaps[0].money.more, money.more);
  assert.deepEqual([recapTitle(1), recapTitle(3)], ["Your day", "Your 3 days"]);
});

test("what is paid by the month is one row, however many months went by", () => {
  const ledger = ["2016-02-01", "2016-03-01", "2016-04-01"].map((date) => ({ date, text: "Building the Crown", amount: -100 }));
  const { money } = buildRecap({ before: { character: { ledger: [] } }, after: { character: { ledger } }, from: "2016-01-01", to: "2016-04-01" });
  assert.deepEqual(money.lines.map(({ text, amount, times }) => [text, amount, times]), [["Building the Crown", -300, 3]]); assert.equal(money.out, 300);
  assert.equal(normalizeSchedule({ recaps: [{ from: "2016-01-01", to: "2016-04-01", days: 91, money }] }).recaps[0].money.lines[0].times, 3);
});

test("the days of a month that were over before a skip aren't counted in it, though that month is one row by then", () => {
  const day = (date) => ({ date, where: "London", items: [], nights: [], status: "done", note: "" }), before = { schedule: { diary: ["2017-10-04", "2017-10-05", "2017-10-06"].map(day) } };
  const after = { schedule: { diary: [{ date: "2017-10-31", month: "2017-10", where: "London 28 days", items: [], nights: [], status: "done", note: "", spent: [{ where: "London", away: false, days: 28 }] }, day("2017-11-01")] } };
  assert.deepEqual(buildRecap({ before, after, from: "2017-10-06", to: "2017-11-01" }).places, [{ where: "London", days: 26, away: false }]);
});

test("one cost paid from his bank and in cash is one line of the week", () => {
  const ledger = [{ date: "2016-01-08", text: "Café: running costs, 7 days", amount: -100 }, { date: "2016-01-08", text: "Café: running costs, 7 days", amount: 0, cash: -50 }];
  const { money } = buildRecap({ before: { character: { ledger: [] } }, after: { character: { ledger } }, from: "2016-01-01", to: "2016-01-08" });
  assert.deepEqual(money.lines.map((line) => line.amount), [-150]); assert.equal(money.out, 150);
});
test("what one of his identities took in is a line of its own, in none of his sums (B-402)", () => {
  const his = { settings: { fortuneStat: "Fortune" }, identities: [{ id: "e", name: "The Emperor", fortune: 100, cash: 0 }], ledger: [] };
  const start = { person: { stats: [{ key: "fortune", label: "Fortune", kind: "number", prefix: "£" }], values: { fortune: 5000 } }, countryStats: {}, character: his };
  const into = (world, more) => withMoneyIn(world, "Rowan", { date: "2020-01-31", ...more }).world;
  let end = into(start, { amount: 11825, text: "Turf: Hackney", to: "The Emperor", cash: true });
  end = into(end, { amount: 500, text: "A favour", to: "The Emperor" });
  end = into(end, { amount: 40, text: "A bet" });
  const recap = buildRecap({ before: start, after: end, from: "2020-01-01", to: "2020-01-31" });
  assert.deepEqual(recap.theirs, [{ name: "The Emperor", amount: 12325 }]);
  assert.equal(recap.money.in, 40);
  assert.deepEqual(recap.money.lines.map((line) => line.text), ["A bet"]);
  // His own money moved into it, or out of it, is nothing it took in.
  const moved = fileCharacterReply(start, "[CHARACTER] identity money | name: The Emperor | amount: 300 | from: him", { player: "Rowan", date: "2020-01-31" }).world;
  assert.equal(moved.character.identities[0].fortune, 400);
  assert.equal(moved.character.ledger.some((line) => line.theirs || line.gave), false);
  // What a business of that man's costs him is told beside it (B-577).
  const paid = withMoneyOut(end, "Rowan", { amount: 90, text: "The bar: running costs, 7 days", date: "2020-01-31", from: "The Emperor" }).world;
  const both = normalizeSchedule(withRecap({}, buildRecap({ before: start, after: paid, from: "2020-01-01", to: "2020-01-31" }))).recaps[0];
  assert.deepEqual(both.theirs, [{ name: "The Emperor", amount: 12325, out: 90 }]);
  assert.equal(both.money.out, 0);
  // Alone, it still makes a recap, and it's kept with the others.
  const alone = buildRecap({ before: start, after: into(start, { amount: 10, text: "Turf", to: "The Emperor", cash: true }), from: "2020-01-01", to: "2020-01-31" });
  assert.equal(alone.money, null);
  assert.deepEqual(normalizeSchedule(withRecap({}, alone)).recaps[0].theirs, [{ name: "The Emperor", amount: 10 }]);
  assert.equal(buildRecap({ before, after: afterSkip(), from: "2016-01-01", to: "2016-01-08" }).theirs, undefined);
});

test("a year's skip counts his days by place, though the diary has put the old months together (B-546)", () => {
  const days = Array.from({ length: 366 }, (_, n) => ({ date: addGameDays("2016-01-01", n + 1), where: "London", items: ["Work"], ...(n >= 40 && n < 45 ? { status: "away", note: "Paris: a break" } : {}) }));
  const schedule = tidyDiary({ settings: { home: "London" }, diary: days }, "2017-01-01");
  assert.ok(schedule.diary.length < 366);
  const recap = buildRecap({ after: { schedule }, from: "2016-01-01", to: "2017-01-01" });
  assert.deepEqual(recap.places, [{ where: "London", days: 361, away: false }, { where: "Paris", days: 5, away: true }]);
});

test("what he sold between two skips is in the next one's summary, in none of its sums (B-553)", () => {
  const line = (date, text, amount) => ({ date, text, amount }), at = (ledger, schedule = {}) => ({ character: { ledger }, schedule });
  const first = [line("2016-01-08", "Rent", -100)], one = buildRecap({ before: at([]), after: at(first), from: "2016-01-01", to: "2016-01-08" });
  assert.equal(one.seen, 1); assert.equal(one.money.earlier, undefined);
  // (A second rent on the same day is a line of its own: how many there were is what counts, not what they say.)
  const between = [...first, line("2016-01-08", "Sold Night Owl", 180000), line("2016-01-08", "Rent", -100)], schedule = withRecap({}, one);
  const two = buildRecap({ before: at(between, schedule), after: at([...between, line("2016-01-15", "Tax on what you sold", -54214)], schedule), from: "2016-01-08", to: "2016-01-15" });
  assert.deepEqual([two.money.in, two.money.out], [0, 54214]);
  assert.deepEqual(two.money.earlier.lines.map(({ text, amount }) => [text, amount]), [["Sold Night Owl", 180000], ["Rent", -100]]);
  // Told once, and kept.
  const kept = withRecap(schedule, two), after = [...between, line("2016-01-15", "Tax on what you sold", -54214)];
  assert.deepEqual(normalizeSchedule(kept).recaps.at(-1).money.earlier, two.money.earlier);
  assert.equal(buildRecap({ before: at(after, kept), after: at([...after, line("2016-01-22", "Food", -30)], kept), from: "2016-01-15", to: "2016-01-22" }).money.earlier, undefined);
});

test("a vote he lost is put into the summary once the period's days are gone through (B-555)", () => {
  const race = { kind: "council", country: "United Kingdom", date: "2016-02-19", begun: "2016-01-08", title: "Councillor for Hackney", who: "Rowan Marsh", him: true, town: "Hackney", sides: [{ name: "Rowan Marsh", start: 10 }, { name: "Labour Party", short: "Labour", start: 40 }, { name: "Others", start: 50, rest: true }] };
  const open = { id: "race:1", race, pushes: [] }, counted = { ...open, result: { date: "2016-02-19", side: "Labour Party", shares: { "Rowan Marsh": 10, "Labour Party": 40, Others: 50 } } }, period = { from: "2016-02-12", to: "2016-02-19" };
  const mine = { people: ["Clem"], days: 7, ...period }, schedule = withRecap({}, mine);
  const told = recapFor(withVotesTold({ schedule, votes: [counted] }, { votes: [open] }, period).schedule, period.from, period.to);
  assert.deepEqual(told.votes.map(({ name, won, his, stood }) => [name, won, his, stood]), [["Hackney council seat", "Labour", "lost", true]]);
  assert.deepEqual(told.people, ["Clem"], "the rest of it stays as it was");
  assert.equal(recapFor(withVotesTold({ votes: [counted] }, { votes: [open] }, period).schedule, period.from, period.to).votes.length, 1, "with nothing else to tell it's still told");
  const same = { schedule, votes: [counted] };
  assert.equal(withVotesTold(same, same, period), same);
});

test("what a business spent on new locations is told apart from how it did (B-569)", () => {
  const cafe = (audience, more) => ({ ventures: { ventures: [{ id: "v", name: "Corner Coffee", kind: "cafe", stage: "growing", audience, sites: 3, staff: 18, quality: 60, sale: 6, ...more }] } });
  const before = cafe(2400, { history: [{ date: "2016-01-08", audience: 2400, earned: 4000 }] });
  const after = cafe(3200, { sites: 4, last: { opened: 60000, days: 24 }, history: [{ date: "2016-01-08", audience: 2400, earned: 4000 }, { date: "2016-02-01", audience: 3200, earned: -45000 }] });
  const told = (now, from, to) => normalizeSchedule(withRecap({}, buildRecap({ before, after: now, from, to }))).recaps.at(-1).business.ventures[0];
  const row = told(after, "2016-01-08", "2016-02-07");
  assert.equal(row.earned, -45000);
  assert.equal(row.opened, 60000);
  // One of an earlier skip is not told again.
  const quiet = buildRecap({ before: after, after: { ventures: { ventures: [{ ...after.ventures.ventures[0], audience: 3210 }] } }, from: "2016-02-07", to: "2016-02-08" });
  assert.equal(quiet.business.ventures[0].opened, undefined);
});

test("what his Fortune moved by says since when, where the last skip was longer than a month (B-578)", () => {
  const ledger = [{ date: "2017-05-01", amount: 7 }, { date: "2017-09-01", amount: 5 }, { date: "2018-06-01", amount: 1000 }, { date: "2018-06-01", amount: -10 }];
  assert.deepEqual(monthMove(ledger, "2018-06-01", { from: "2017-06-01", to: "2018-06-01" }), { moved: 995, since: "2017-06-01" });
  assert.deepEqual(monthMove(ledger, "2018-06-01", { from: "2018-05-02", to: "2018-06-01" }), { moved: 990, since: "" });
  // A month and more after the long one it is the month again.
  assert.deepEqual(monthMove([...ledger, { date: "2018-07-05", amount: 3 }], "2018-07-05", { from: "2017-06-01", to: "2018-06-01" }), { moved: 3, since: "" });
  assert.deepEqual(monthMove([], "2018-06-01"), { moved: 0, since: "" });
});

// The long test games, 29 December 2026: home after sixteen years, "You had £505bn … and have £3.75tn now", and right under it "Fortune -£1,667,007,350,484".
test("home from an Earth that stood still, his fortune is told from what he held as he stopped it, and the money adds up to it", () => {
  const holds = (fortune) => ({ ...person({}), stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune } });
  const space = (stopped) => ({ on: "2041-01-02", age: { colonies: [{ id: "colony-1", name: "Ares", place: "mars", people: 6 }], ...(stopped ? { stopped: { since: "2041-01-02", round: 3, with: [], had: 505 } } : {}) } });
  const old = [{ date: "2040-12-30", text: "Sold a firm", amount: 20 }, { date: "2046-04-01", text: "What space brings", amount: 1500 }, { date: "2057-05-01", text: "What space brings", amount: 2000 }], tax = { date: "2057-06-01", text: "Tax", amount: -1667 };
  const start = { person: holds(5417), character: { ledger: old }, hisSpace: space(true) }, home = { person: holds(3750), character: { ledger: [...old, tax] }, hisSpace: space(false) }, days = { from: "2041-01-02", to: "2057-06-01" };
  const back = buildRecap({ before: start, after: home, ...days }), [fortune] = back.stats; assert.deepEqual([fortune.from, fortune.to, fortune.change], [505, 3750, 3245]);
  assert.equal(Math.round(back.money.in - back.money.out), 3245); assert.equal(back.money.earlier, undefined);
  assert.deepEqual(back.money.lines.map(({ text, amount }) => [text, amount]), [["What space brings", 3500], ["Tax", -1667], ["Everything before 1 April 2046", 1412]]);
  // (The game writes it before it sets the Earth going: it is told by the skip that this is the way home.)
  const written = buildRecap({ before: start, after: { ...home, hisSpace: space(true) }, home: true, ...days }); assert.deepEqual(written.stats, back.stats); assert.deepEqual(written.money, back.money);
  // Another skip up there, with the Earth still stopped, is told as it always was.
  const on = buildRecap({ before: start, after: { ...home, hisSpace: space(true) }, ...days }); assert.equal(on.stats[0].change, -1667); assert.deepEqual(on.money.lines.map(({ text }) => text), ["Tax"]);
});

test("Your week says how many credits, the money of space, he has more or less", () => {
  const world = { ...before, hisSpace: { age: { credits: 1200 } } }, later = (credits) => ({ ...afterSkip(), hisSpace: { age: { credits } } }), said = (after) => buildRecap({ before: world, after, from: "2016-01-01", to: "2016-01-08" });
  assert.equal(said(later(3700)).credits, 2500); assert.equal(said(later(200)).credits, -1000); assert.equal("credits" in said(later(1200)), false);
});
